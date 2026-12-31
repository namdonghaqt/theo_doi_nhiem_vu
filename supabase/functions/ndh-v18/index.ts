import {must,ROLES,text,num,day,norm,find,next,log,now,today,dataView,profile,overview,validateUserDraft,checkMutation,mutate} from "./domain.mjs";
import {exportWord} from "./word.mjs";
const url=Deno.env.get("SUPABASE_URL");
function key(modern,legacy){const raw=Deno.env.get(modern);if(raw){try{const v=JSON.parse(raw).default;if(typeof v==="string"&&v)return v}catch{}}const v=Deno.env.get(legacy);if(!v)throw Error("Missing server credentials");return v}
const service=key("SUPABASE_SECRET_KEYS","SUPABASE_SERVICE_ROLE_KEY"),anon=key("SUPABASE_PUBLISHABLE_KEYS","SUPABASE_ANON_KEY");
const jwt=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const dbHead={apikey:service,...(service.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+service}),"Content-Type":"application/json"};
const adminHead={apikey:service,...(jwt?{Authorization:"Bearer "+jwt}:service.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+service}),"Content-Type":"application/json"};
const originAllowed="https://namdonghaqt.github.io";
const cors=(origin)=>({...(origin===originAllowed?{"Access-Control-Allow-Origin":origin}:{}),"Vary":"Origin","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"content-type,authorization,apikey,x-client-info","Access-Control-Expose-Headers":"Content-Disposition","Access-Control-Max-Age":"600"});
const send=(status,b,o)=>new Response(JSON.stringify(b),{status,headers:{...cors(o),"Content-Type":"application/json; charset=utf-8"}});
const reqdb=async(path,method="GET",data,extra={})=>{const r=await fetch(url+"/rest/v1/"+path,{method,headers:{...dbHead,...extra},...(data===undefined?{}:{body:JSON.stringify(data)})});must(r.ok,"Không truy cập được dữ liệu.",502);const b=await r.text();return b?JSON.parse(b):null};
async function load(){let rows=await reqdb("ndh_v18_state?singleton=eq.true&select=revision,state");must(Array.isArray(rows)&&rows.length===1,"Hệ thống chưa khởi tạo.",503);return rows[0]}
async function commit(row){const rows=await reqdb("ndh_v18_state?singleton=eq.true&revision=eq."+row.revision+"&select=revision","PATCH",{revision:row.revision+1,state:row.state},{"Prefer":"return=representation"});must(rows?.length===1,"Dữ liệu vừa được cập nhật. Làm mới và thử lại.",409)}
const hex=(a)=>Array.from(a instanceof Uint8Array?a:new Uint8Array(a),b=>b.toString(16).padStart(2,"0")).join("");
const digest=async(s)=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
async function identityToken(s,cccd){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(s.pepper),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return hex(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(cccd)))}
async function json(req){const max=15*1024*1024;must(!(Number(req.headers.get("content-length"))>max),"Yêu cầu quá lớn.",413);const rd=req.body?.getReader();must(rd,"Thiếu dữ liệu.");const chunks=[];let len=0;while(true){const {done,value}=await rd.read();if(done)break;len+=value.length;if(len>max){await rd.cancel();must(false,"Yêu cầu quá lớn.",413)}chunks.push(value)}const b=new Uint8Array(len);let p=0;for(const c of chunks){b.set(c,p);p+=c.length}let d;try{d=JSON.parse(new TextDecoder().decode(b))}catch{must(false,"JSON không hợp lệ.")}must(d&&typeof d==="object"&&!Array.isArray(d),"Yêu cầu không hợp lệ.");return d}
async function authLogin(email,password){let r=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:anon,"Content-Type":"application/json"},body:JSON.stringify({email,password})});if(!r.ok)return null;return r.json()}
async function authAdmin(method,path,data){const r=await fetch(url+"/auth/v1/admin/users"+path,{method,headers:adminHead,...(data===undefined?{}:{body:JSON.stringify(data)})});must(r.ok,"Không cập nhật được xác thực tài khoản. Liên hệ quản trị.",502);const b=await r.text();return b?JSON.parse(b):null}
async function authUser(row,req){const b=req.headers.get("Authorization")||"";if(!/^Bearer [a-f0-9]{64}$/.test(b))return null;const token=await digest(b.slice(7));const sess=row.state.sessions.find((x)=>x.token===token&&x.expires>Date.now());if(!sess)return null;const u=find(row.state.users,sess.uid);if(!u?.active||u.role!=="admin"&&!row.state.units.some((x)=>x.id===u.unit_id&&x.active))return null;return {u,token}}
const revoke=(s,id)=>{s.sessions=s.sessions.filter((x)=>x.uid!==id)};
const tokenNew=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
async function login(row,d){
 const s=row.state,name=text(d.username,250,true),password=d.password,role=d.role||"";must(typeof password==="string"&&password.length>0&&password.length<=1000,"Thông tin đăng nhập không hợp lệ.");
 must(!role||ROLES.includes(role),"Loại tài khoản không hợp lệ.");
 let token=null;if(/^\d{12}$/.test(name))token=await identityToken(s,name);
 const direct=s.users.find((x)=>x.active&&(x.username.toLowerCase()===name.toLowerCase()||(x.legacy_admin&&x.auth_email.toLowerCase()===name.toLowerCase())||token&&x.cccd_token===token));
 const matches=s.users.filter((x)=>x.active&&norm(x.display)===norm(name));
 const u=direct||(matches.length===1?matches[0]:null);
 if(!u){await new Promise(r=>setTimeout(r,350));must(false,"Thông tin đăng nhập hoặc loại tài khoản không đúng.",401)}
 const a=await authLogin(u.auth_email,password);must(a?.user?.id===u.auth_id&&(!role||u.role===role),"Thông tin đăng nhập hoặc loại tài khoản không đúng.",401);
 must(u.role==="admin"||s.units.some((x)=>x.id===u.unit_id&&x.active),"Tài khoản chưa gắn đơn vị.",403);
 const raw=tokenNew();s.sessions=s.sessions.filter((x)=>x.expires>Date.now()).slice(-1000);s.sessions.push({uid:u.id,token:await digest(raw),expires:Date.now()+8*3600000});await commit(row);
 return {user:profile(s,u),token:raw,csrf:""};
}
function decode(content,filename){must(typeof content==="string"&&content.length<=14*1024*1024,"Tệp quá lớn.");let bytes;try{bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0))}catch{must(false,"Tệp không hợp lệ.");throw Error()};must(bytes.length>0&&bytes.length<=10*1024*1024,"Tối đa 10 MB.");let mime="";const sig=Array.from(bytes.slice(0,12));if(sig.slice(0,5).join()==="37,80,68,70,45")mime="application/pdf";else if(sig.slice(0,8).join()==="137,80,78,71,13,10,26,10")mime="image/png";else if(sig.slice(0,3).join()==="255,216,255")mime="image/jpeg";else if(sig.slice(0,4).join()==="82,73,70,70"&&sig.slice(8,12).join()==="87,69,66,80")mime="image/webp";must(mime,"Chỉ nhận PDF, PNG, JPG, WEBP hợp lệ.");if(filename){const ext=filename.split(".").pop()?.toLowerCase();must(({pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp"})[ext||""]===mime,"Phần mở rộng không khớp loại tệp.")}return {mime,size:bytes.length}}
async function storeFile(content,mime){let id=crypto.randomUUID();await reqdb("ndh_v18_files","POST",{id,content,mime},{Prefer:"return=minimal"});return id}
async function eraseFile(id){try{await reqdb("ndh_v18_files?id=eq."+id,"DELETE",undefined,{Prefer:"return=minimal"})}catch{/* orphan inaccessible; maintenance can clean */}}
async function getFile(id,origin,name){const rs=await reqdb("ndh_v18_files?id=eq."+id+"&select=content,mime");must(rs.length===1,"Không tìm thấy tệp.",404);return new Response(Uint8Array.from(atob(rs[0].content),c=>c.charCodeAt(0)),{headers:{...cors(origin),"Content-Type":name?"application/octet-stream":rs[0].mime,...(name?{"Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(name)}:{})}})}
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin");
 try{
  must(!origin||origin===originAllowed,"Nguồn truy cập không được phép.",403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors(origin)});
  const U=new URL(req.url),route=U.pathname.replace(/\/+$/,"").split("/").pop()||"";
  const row=await load(),s=row.state;
  if(req.method==="GET"&&route==="public-overview")return send(200,overview(s),origin);
  if(req.method==="POST"&&route==="login")return send(200,await login(row,await json(req)),origin);
  const session=await authUser(row,req);
  if(req.method==="GET"&&route==="session")return send(200,{user:session?profile(s,session.u):null,csrf:""},origin);
  must(session,"Vui lòng đăng nhập.",401);const u=session.u;
  if(req.method==="POST"&&route==="logout"){s.sessions=s.sessions.filter((x)=>x.token!==session.token);await commit(row);return send(200,{ok:true},origin)}
  if(req.method==="POST"&&route==="password"){const d=await json(req),old=d.old,pw=d.new;must(typeof old==="string"&&old.length>0&&old.length<=1000&&typeof pw==="string"&&pw.length<=1000,"Mật khẩu không hợp lệ.");must(pw.length>=12&&pw!=="namdongha","Mật khẩu mới tối thiểu 12 ký tự, khác mật khẩu mặc định.");const a=await authLogin(u.auth_email,old);must(a?.user?.id===u.auth_id,"Mật khẩu hiện tại không đúng.");await authAdmin("PUT","/"+u.auth_id,{password:pw});u.must_change=0;revoke(s,u.id);log(s,u,"Đổi mật khẩu","Tài khoản cá nhân");await commit(row);return send(200,{ok:true},origin)}
  must(!u.must_change,"Cần đổi mật khẩu mặc định trước khi sử dụng.",403);
  if(req.method==="GET"&&route==="data")return send(200,dataView(s,u),origin);
  if(req.method==="GET"&&route==="file"){const e=find(s.evidence,num(U.searchParams.get("id"))),t=e&&find(s.tasks,e.task_id);must(t&&(u.role==="admin"||t.unit_id===u.unit_id),"Không tìm thấy minh chứng.",404);return getFile(e.file_id,origin,e.name)}
  if(req.method==="GET"&&route==="photo"){const x=s.branding.find((z)=>z.slot===num(U.searchParams.get("slot"),1,3));must(x,"Không tìm thấy ảnh.",404);return getFile(x.file_id,origin)}
  must(req.method==="POST","Không tìm thấy chức năng.",404);const d=await json(req);
  if(route==="export-word"){const b=exportWord(s,u,d);return new Response(b,{headers:{...cors(origin),"Content-Type":"application/vnd.openxmlformats-officedocument.wordprocessingml.document","Content-Disposition":"attachment; filename="+({tasks:"danh_sach_nhiem_vu.docx",documents:"van_ban_giao_nhiem_vu.docx",report:"bao_cao_tien_do.docx"})[d.kind]}})}
  checkMutation(s,u,route,d);
  if(route==="user"){
   const old=d.id?find(s.users,num(d.id)):null;
   if(d.delete===true){must(old&&!old.legacy_admin&&old.id!==u.id,"Không thể xóa tài khoản quản trị gốc hoặc đang đăng nhập.");must(old.role!=="admin"||!old.active||s.users.filter((x)=>x.active&&x.role==="admin").length>1,"Cần giữ ít nhất một quản trị viên.");let n=0;for(const t of s.tasks)if(t.assignee_id===old.id){t.owner=old.display;t.assignee_id=null;n++}s.users=s.users.filter((x)=>x.id!==old.id);revoke(s,old.id);log(s,u,"Xóa người dùng",old.username+"; giữ "+n+" nhiệm vụ");await commit(row);try{await authAdmin("DELETE","/"+old.auth_id)}catch{/* no access after deletion from state */}return send(200,{ok:true,retained_tasks:n},origin)}
   must(!d.id||old,"Không tìm thấy người dùng.");const cccd=text(d.cccd,12),hash=cccd?await identityToken(s,cccd):null;const {patch}=validateUserDraft(s,u,d,hash);
   if(old){Object.assign(old,patch);if(d.reset_default===true){must(!old.legacy_admin,"Quản trị gốc đổi mật khẩu của chính mình.");old.must_change=1}if(old.id!==u.id)revoke(s,old.id);log(s,u,d.reset_default===true?"Reset mật khẩu":"Cập nhật tài khoản",old.username);await commit(row);if(d.reset_default===true)await authAdmin("PUT","/"+old.auth_id,{password:"namdongha"});return send(200,{ok:true},origin)}
   const username="cb-"+crypto.randomUUID().replaceAll("-","").slice(0,24),email=username+"@accounts.invalid";
   const a=await authAdmin("POST","",{email,password:"namdongha",email_confirm:true});must(a?.id,"Không tạo được tài khoản.",502);
   const x={id:next(s),username,auth_id:a.id,auth_email:email,legacy_admin:false,must_change:1,...patch};s.users.push(x);log(s,u,"Tạo tài khoản",username);try{await commit(row)}catch(err){try{await authAdmin("DELETE","/"+a.id)}catch{}throw err}return send(200,{ok:true},origin);
  }
  if(route==="evidence"){
   const t=find(s.tasks,num(d.task_id));must(t&&(u.role==="admin"||u.unit_id===t.unit_id),"Không tìm thấy nhiệm vụ.",404);must(t.status!=="Hoàn thành"||u.role==="admin","Nhiệm vụ đã hoàn thành.");const name=text(d.name,220,true).split(/[\\/]/).pop();const info=decode(d.content,name),file_id=await storeFile(d.content,info.mime);
   s.evidence.unshift({id:next(s),task_id:t.id,name,size:info.size,created:now(),actor:u.display,status:"Chờ duyệt",review:"",file_id});Object.assign(t,{status:"Chờ duyệt",progress:Math.min(99,t.progress),completed_on:"",updated:now()});log(s,u,"Nộp minh chứng",name);try{await commit(row)}catch(err){await eraseFile(file_id);throw err}return send(200,{ok:true},origin);
  }
  if(route==="branding"){
   const slot=num(d.slot,1,3),old=s.branding.find((x)=>x.slot===slot);s.branding=s.branding.filter((x)=>x.slot!==slot);s.branding_layout=s.branding_layout.filter((x)=>x.slot!==slot);
   if(d.remove===true){log(s,u,"Gỡ ảnh nhận diện",String(slot));await commit(row);if(old)await eraseFile(old.file_id);return send(200,{ok:true},origin)}
   const caption=text(d.caption,120,true),info=decode(d.content);must(info.mime.startsWith("image/"),"Chỉ nhận ảnh.");const file_id=await storeFile(d.content,info.mime);s.branding.push({slot,caption,updated:now(),file_id,mime:info.mime});log(s,u,"Cập nhật ảnh nhận diện",caption);try{await commit(row)}catch(err){await eraseFile(file_id);throw err}if(old)await eraseFile(old.file_id);return send(200,{ok:true},origin);
  }
  const result=mutate(s,u,route,d);await commit(row);return send(200,result,origin);
 }catch(e){const err=e;return send(err.status||500,{error:err.status?err.message:"Lỗi xử lý. Vui lòng thử lại hoặc báo quản trị."},origin)}
});
