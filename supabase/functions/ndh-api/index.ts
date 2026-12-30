// Deployment uses verify_jwt=false; only login and public branding GET are unauthenticated.
import { EDITORS, must, visible, applyWrite } from "./policy.mjs";
import { extract } from "./ai.mjs";
import {checkBranding,publicBrand,requireBrandAdmin} from "./branding.mjs";

const url = Deno.env.get("SUPABASE_URL")!;
function primaryKey(newEnv: string, legacyEnv: string): string {
  const raw=Deno.env.get(newEnv);
  if(raw){try{const key=JSON.parse(raw).default;if(typeof key==="string"&&key)return key;}catch{/* legacy fallback */}}
  const key=Deno.env.get(legacyEnv);if(!key)throw Error("Missing Supabase server credentials.");return key;
}
const service = primaryKey("SUPABASE_SECRET_KEYS","SUPABASE_SERVICE_ROLE_KEY");
const anon = primaryKey("SUPABASE_PUBLISHABLE_KEYS","SUPABASE_ANON_KEY");
const allowed = new Set((Deno.env.get("NDH_ALLOWED_ORIGINS") || "https://namdonghaqt.github.io").split(",").map(s=>s.trim()));
const dbHeaders = {apikey:service,...(service.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+service}),"Content-Type":"application/json"};
const authHeaders = {apikey:anon,"Content-Type":"application/json"};
const headers = (origin: string | null) => ({
  "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff",
  "Vary":"Origin", ...(origin&&allowed.has(origin)?{"Access-Control-Allow-Origin":origin}:{}),
  "Access-Control-Allow-Methods":"GET,POST,PUT,OPTIONS","Access-Control-Allow-Headers":"content-type,authorization,apikey,x-client-info",
  "Access-Control-Max-Age":"600"
});
const send = (status: number, body: unknown, origin: string | null) => new Response(JSON.stringify(body),{status,headers:headers(origin)});
async function db(path: string,body?: unknown){
  const r=await fetch(url+"/rest/v1/"+path,{method:body===undefined?"GET":"POST",headers:dbHeaders,...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!r.ok)throw Object.assign(new Error("Không truy cập được cơ sở dữ liệu. Kiểm tra cấu hình máy chủ."),{status:502});
  return r.json();
}
async function profile(id: string,email: string){
  const rows=await db("ndh_profiles?select=id,display_name,role,unit_id,active&id=eq."+encodeURIComponent(id));
  const p=rows[0];
  must(p?.active===true,"Tài khoản chưa được quản trị viên cấp quyền hoặc đã bị khóa.",403);
  return {...p,email};
}
async function authenticated(req:Request){
  const token=req.headers.get("Authorization")||"";
  must(/^Bearer \S+$/.test(token),"Chưa đăng nhập.",401);
  const r=await fetch(url+"/auth/v1/user",{headers:{...authHeaders,Authorization:token}});
  must(r.ok,"Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.",401);
  const user=await r.json();
  return profile(user.id,user.email);
}
async function body(req:Request,max:number){
  if(Number(req.headers.get("content-length"))>max)throw Object.assign(new Error("Yêu cầu quá lớn."),{status:413});
  const reader=req.body?.getReader();
  must(reader,"Thiếu dữ liệu.");
  let size=0;const chunks:Uint8Array[]=[];
  while(true){const {done,value}=await reader!.read();if(done)break;size+=value.length;if(size>max){await reader!.cancel();throw Object.assign(new Error("Yêu cầu quá lớn."),{status:413});}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw Object.assign(new Error("JSON không hợp lệ."),{status:400});}
}
async function load(){
  const rows=await db("ndh_state?select=revision,state&singleton=eq.true");
  must(rows.length===1,"Chưa khởi tạo dữ liệu 77 đầu mối.",503);
  return rows[0];
}
Deno.serve(async(req:Request)=>{
  const origin=req.headers.get("origin");
  try{
    must(!origin||allowed.has(origin),"Nguồn truy cập không được phép.",403);
    if(req.method==="OPTIONS")return new Response(null,{status:204,headers:headers(origin)});
    const path=new URL(req.url).pathname.replace(/\/+$/,"");
    const route=path.split("/").slice(-2).join("/");
    if(route==="api/branding"&&req.method==="GET"){
      const rows=await db("ndh_branding?select=revision,logo,office,landscape&singleton=eq.true");
      must(rows.length===1,"Chưa khởi tạo ảnh nhận diện.",503);
      return send(200,publicBrand(rows[0]),origin);
    }
    if(route==="api/login"&&req.method==="POST"){
      const b=await body(req,16384);
      must(typeof b.username==="string"&&b.username.length<=250&&typeof b.password==="string"&&b.password.length<=1000,"Thông tin đăng nhập không hợp lệ.");
      const r=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:authHeaders,body:JSON.stringify({email:b.username.trim(),password:b.password})});
      must(r.ok,"Email hoặc mật khẩu không đúng; hoặc tài khoản chưa được xác nhận.",401);
      const d=await r.json(),p=await profile(d.user.id,d.user.email);
      return send(200,{token:d.access_token,user:p.display_name||p.email,role:p.role,unit_id:p.unit_id,expires:d.expires_at},origin);
    }
    const p=await authenticated(req);
    if(route==="api/branding"&&req.method==="PUT"){
      requireBrandAdmin(p);
      const b=await body(req,1100000),assets=checkBranding(b);
      const r=await fetch(url+"/rest/v1/ndh_branding?singleton=eq.true&revision=eq."+b.revision+"&select=revision,logo,office,landscape",{
        method:"PATCH",headers:{...dbHeaders,Prefer:"return=representation"},
        body:JSON.stringify({...assets,revision:b.revision+1,updated_at:new Date().toISOString(),updated_by:p.id})
      });
      must(r.ok,"Không lưu được ảnh nhận diện.",502);
      const rows=await r.json();
      must(rows.length===1,"Ảnh vừa được thay đổi. Làm mới trước khi lưu lại.",409);
      return send(200,publicBrand(rows[0]),origin);
    }
    if(route==="api/state"&&req.method==="GET"){
      const row=await load();return send(200,{revision:row.revision,state:visible(row.state,p)},origin);
    }
    if(route==="api/state"&&req.method==="PUT"){
      const b=await body(req,12*1024*1024),row=await load();
      must(Number.isSafeInteger(b.revision)&&b.revision===row.revision,"Dữ liệu đã được người khác cập nhật. Bấm Làm mới rồi thử lại.",409);
      const next=applyWrite(row.state,b.state,p);
      const changes=next.logs.slice(0,next.logs.length-row.state.logs.length).map((l:Record<string,unknown>)=>({id:l.id,taskId:l.taskId,action:l.action}));
      const revision=await db("rpc/ndh_commit",{p_revision:row.revision,p_state:next,p_actor:p.id,p_changes:changes});
      must(revision!==null,"Dữ liệu vừa được cập nhật. Làm mới rồi thử lại.",409);
      return send(200,{revision,state:visible(next,p)},origin);
    }
    if(route==="api/extract"&&req.method==="POST"){
      must(EDITORS.includes(p.role),"Chỉ Văn phòng và chuyên viên được sử dụng AI.",403);
      must(Deno.env.get("OPENAI_API_KEY"),"Máy chủ chưa cấu hình OPENAI_API_KEY.",503);
      const b=await body(req,15*1024*1024);
      const row=await load(),ids=new Set(Array.isArray(b.tasks)?b.tasks.map((t:Record<string,unknown>)=>t.code):[]);
      must(ids.size<=150,"Tối đa 150 nhiệm vụ đối chiếu.");
      const names=new Map(row.state.units.map((u:Record<string,unknown>)=>[u.id,u.name]));
      b.units=row.state.units.filter((u:Record<string,unknown>)=>u.active!==false).map((u:Record<string,unknown>)=>u.name);
      b.tasks=row.state.tasks.filter((t:Record<string,unknown>)=>ids.has(t.code)).map((t:Record<string,unknown>)=>({code:t.code,content:t.content,doc:t.doc,owner:names.get(t.owner),due:t.due,status:t.status,progress:t.progress}));
      must(await db("rpc/ndh_claim_ai",{p_actor:p.id}),"Đã đạt giới hạn AI thử nghiệm (5 lượt/giờ mỗi tài khoản, 30 lượt/ngày toàn hệ thống).",429);
      return send(200,await extract(b),origin);
    }
    if(route==="api/logout"&&req.method==="POST"){
      await fetch(url+"/auth/v1/logout?scope=local",{method:"POST",headers:{...authHeaders,Authorization:req.headers.get("Authorization")!}});
      return send(200,{ok:true},origin);
    }
    return send(404,{error:"Không tìm thấy chức năng."},origin);
  }catch(e){
    const err=e as {status?:number,message?:string};
    return send(err.status||500,{error:err.status?err.message:"Lỗi máy chủ. Vui lòng thử lại hoặc báo quản trị viên."},origin);
  }
});
