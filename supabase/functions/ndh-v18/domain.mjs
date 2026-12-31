export const ROLES=["admin","editor","viewer"],GROUPS=["Khối Đảng","Khối HĐND","Khối UBND","Khối MTTQVN","Khác"],STATES=["Chưa thực hiện","Đang thực hiện","Chờ duyệt","Hoàn thành","Yêu cầu bổ sung"],AUTHORITIES=["Bí thư Đảng ủy","Phó Bí thư Đảng ủy","Thường trực Đảng ủy","Ban Thường vụ Đảng ủy","Ban Chấp hành Đảng bộ","Nguồn khác"];
export const must=(v,msg="Dữ liệu không hợp lệ.",status=400)=>{if(!v)throw Object.assign(Error(msg),{status})};
export const validateNewPassword=pw=>must(typeof pw==="string"&&Array.from(pw).length===9&&pw!=="namdongha","Mật khẩu mới phải đúng 9 ký tự và khác mật khẩu mặc định.");
export const today=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10),now=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,19);
export const text=(v,max=200,required=false)=>{v=v??"";must(typeof v==="string"&&v.trim().length<=max&&(!required||v.trim().length),"Kiểm tra thông tin bắt buộc.");return v.trim()};
export const num=(v,min=1,max=2147483647)=>{must((typeof v==="number"||typeof v==="string"&&v.trim()!=="")&&Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max,"Giá trị số không hợp lệ.");return Number(v)};
export const day=v=>{v=text(v,10);must(!v||/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v+"T00:00:00Z"))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v,"Ngày không hợp lệ.");return v};
export const norm=s=>s.normalize("NFKC").toLocaleLowerCase("vi").trim().replace(/\s+/g," ");
export const find=(xs,id)=>xs.find(x=>x.id===id);
const get=(xs,id)=>{let x=find(xs,num(id));must(x,"Không tìm thấy mục.",404);return x};
const remove=(xs,id)=>xs.splice(xs.findIndex(x=>x.id===id),1);
export const next=(s)=>++s.highwater;
export const log=(s,u,action,description)=>{s.logs.unshift({id:next(s),created:now(),actor:u.username,action,description});s.logs=s.logs.slice(0,2000)};
const scoped=(u,t)=>u.role==="admin"||t.unit_id===u.unit_id;
const task=(s,u,id)=>{let t=get(s.tasks,id);must(scoped(u,t),"Không tìm thấy nhiệm vụ.",404);return t};
const unit=(s,id,required=true)=>{if(!id&&!required)return null;let x=find(s.units,text(id,100,true));must(x&&x.active,"Đơn vị chủ trì không hợp lệ.");return x};
const doc=(s,id)=>id?get(s.documents,id).id:null;
const ord=xs=>[...xs].sort((a,b)=>a.sort_order-b.sort_order||a.name.localeCompare(b.name,"vi")||String(a.id).localeCompare(String(b.id)));
export const profile=(s,u)=>({id:u.id,display:u.display,username:u.username,role:u.role,unit_id:u.unit_id,unit_name:find(s.units,u.unit_id)?.name||"",must_change:u.must_change});
export function dataView(s,u){
 const admin=u.role==="admin",tasks=s.tasks.filter(t=>scoped(u,t)),ids=new Set(tasks.map(t=>t.id));
 const groups=ord(s.unit_groups),units=groups.flatMap(g=>ord(s.units.filter(x=>x.group_id===g.id)).map(x=>({...x,group_name:g.name}))).filter(x=>admin||x.id===u.unit_id);
 const people=s.users.filter(x=>x.unit_id&&(admin||x.unit_id===u.unit_id)).map(x=>({id:x.id,name:x.display,unit_id:x.unit_id,unit:find(s.units,x.unit_id)?.name,role:x.role,active:x.active}));
 const res={organization:s.organization,tasks:tasks.map(t=>({...t,program:find(s.programs,t.program_id)?.title||"",unit_name:find(s.units,t.unit_id)?.name||"",lead_unit:find(s.units,t.unit_id)?.name||"",document_number:find(s.documents,t.document_id)?.number||"",authority:find(s.documents,t.document_id)?.authority||"",owner:t.assignee_id?find(s.users,t.assignee_id)?.display||t.owner||"":t.owner||"",has_assignment:!!t.assignee_id||!!t.owner})),programs:s.programs.filter(p=>admin||tasks.some(t=>t.program_id===p.id)),documents:s.documents.filter(d=>admin||tasks.some(t=>t.document_id===d.id)),people,units,groups:GROUPS,states:STATES,authorities:AUTHORITIES,evidence:s.evidence.filter(e=>ids.has(e.task_id)).map(({file_id,...e})=>e),branding:s.branding.map(({file_id,mime,...x})=>x),branding_layout:s.branding_layout,unit_target:Math.max(78,s.units.length)};
 if(admin)Object.assign(res,{unit_groups:groups,users:s.users.map(({auth_id,auth_email,cccd_token,...x})=>({...x,linked:!!x.unit_id,unit_name:find(s.units,x.unit_id)?.name||""})),logs:s.logs.slice(0,200),public_summary:s.public_summary});
 return res;
}
export function overview(s){
 if(!s.public_summary)return {enabled:false};
 let c={total:s.tasks.length,done:0,over:0,soon:0,active:0,risk:0,nodue:0,review:0,revise:0,new_done:0,documents:s.documents.length,unlinked_documents:s.documents.filter(d=>!s.tasks.some(t=>t.document_id===d.id)).length};
 const ts=Date.parse(today()+"T00:00:00Z"),days=d=>d?Math.round((Date.parse(d+"T00:00:00Z")-ts)/86400000):null,weekly=Array.from({length:4},(_,i)=>{const end=new Date(ts-(3-i)*7*86400000),start=new Date(+end-6*86400000);return {label:start.toISOString().slice(5,10).split("-").reverse().join("/")+"–"+end.toISOString().slice(5,10).split("-").reverse().join("/"),count:0}});
 for(const t of s.tasks){if(t.status==="Hoàn thành"){c.done++;let age=days(t.completed_on);if(age!==null&&age<=0&&age>=-27)weekly[3-Math.floor(-age/7)].count++;if(age!==null&&age<=0&&age>=-6)c.new_done++}else{if(t.status==="Chờ duyệt")c.review++;if(t.status==="Yêu cầu bổ sung")c.revise++;const d=days(t.deadline);if(d===null){c.nodue++;c.active++}else if(d<0)c.over++;else if(d<=7)c.soon++;else{c.active++;if(d<=15)c.risk++}}}
 return {enabled:true,counts:c,weekly,updated:now(),demo:false}
}
const adminRoutes=new Set(["document","program","task-batch","review","public-settings","branding-layout","branding","settings","unit-group","unit","user"]);
export function validateUserDraft(s,u,d,digest){
 const old=d.id?get(s.users,d.id):null,display=text(d.display,150,true),role=text(d.role,20,true);
 must(ROLES.includes(role),"Quyền không hợp lệ.");
 const globalAdmin=old&&old.role==="admin"&&!old.unit_id&&role==="admin";
 const un=unit(s,d.unit_id,!globalAdmin);if(d.group_id)must(un&&un.group_id===num(d.group_id),"Đơn vị không thuộc nhóm.");
 const identity=text(d.cccd,12),phone=text(d.phone,20);if(identity)must(/^\d{12}$/.test(identity),"CCCD phải gồm 12 chữ số.");
 if(phone)must(/^(?:0\d{9,10}|\+84\d{9,10})$/.test(phone),"Số điện thoại không hợp lệ.");
 const token=identity?digest:old?.cccd_token||null,last4=identity?identity.slice(-4):old?.cccd_last4||"";
 if(un)must(token&&phone,"Cần CCCD và điện thoại.");
 if(old?.unit_id&&old.unit_id!==un?.id)must(d.transfer_unit===true,"Cần xác nhận chuyển đơn vị.");
 const active=d.active!==false?1:0;
 if(old?.id===u.id)must(active&&role==="admin"&&d.reset_default!==true,"Không khóa, hạ quyền hoặc reset tài khoản đang đăng nhập.");
 if(old?.legacy_admin)must(active&&role==="admin"&&!un,"Không thay đổi tài khoản quản trị gốc.");
 if(old?.role==="admin"&&old.active&&(!active||role!=="admin"))must(s.users.filter(x=>x.active&&x.role==="admin").length>1,"Cần giữ ít nhất một quản trị viên.");
 must(!token||!s.users.some(x=>x.id!==old?.id&&x.cccd_token===token),"CCCD đã có tài khoản.");
 return {old,patch:{display,role,unit_id:un?.id||null,active,cccd_token:token,cccd_last4:last4,phone}}
}
export function checkMutation(s,u,route,d){
 must(u.active,"Tài khoản đã bị khóa.",403);
 must(!u.must_change,"Cần đổi mật khẩu trước khi sử dụng.",403);
 if(adminRoutes.has(route))must(u.role==="admin","Cần quyền quản trị.",403);else must(u.role!=="viewer","Tài khoản chỉ xem.",403);
 must(d&&typeof d==="object"&&!Array.isArray(d),"Yêu cầu không hợp lệ.");
}
export function mutate(s,u,route,d){
 checkMutation(s,u,route,d);let result={ok:true},detail="",action="";
 switch(route){
 case "document":{
  const old=d.id?get(s.documents,d.id):null;
  if(d.delete===true){must(old,"Chọn văn bản.");must(!s.tasks.some(t=>t.document_id===old.id),"Văn bản còn nhiệm vụ liên kết; chuyển hoặc bỏ gắn trước khi xóa.");remove(s.documents,old.id);action="Xóa văn bản giao nhiệm vụ";detail=old.number;break}
  const v={id:old?.id||next(s),number:text(d.number,100,true),issued:day(d.issued),authority:text(d.authority,80,true),title:text(d.title,500,true),notes:text(d.notes,2000)};must(AUTHORITIES.includes(v.authority),"Nguồn giao không hợp lệ.");if(old)Object.assign(old,v);else s.documents.push(v);action="Lưu văn bản giao nhiệm vụ";detail=v.number;break}
 case "program":{
  const old=d.id?get(s.programs,d.id):null;if(d.delete===true){must(old&&!s.tasks.some(t=>t.program_id===old.id),"Chương trình còn nhiệm vụ hoặc không tồn tại.");remove(s.programs,old.id);action="Xóa chương trình";detail=old.title;break}
  const v={id:old?.id||next(s),title:text(d.title,250,true),code:text(d.code,100),description:text(d.description,2000),start:day(d.start),deadline:day(d.deadline)};
  must(!v.start||!v.deadline||v.start<=v.deadline,"Hạn kết thúc không được trước ngày bắt đầu.");must(!s.programs.some(p=>p.id!==old?.id&&(norm(p.title)===norm(v.title)||v.code&&norm(p.code)===norm(v.code))),"Tên hoặc mã chương trình đã tồn tại.");
  if(old)Object.assign(old,v);else s.programs.push(v);action="Lưu chương trình";detail=v.title;break}
 case "unit-group":{
  const old=d.id?get(s.unit_groups,d.id):null;if(d.delete===true){must(old&&!s.units.some(x=>x.group_id===old.id),"Nhóm còn đơn vị trực thuộc hoặc không tồn tại.");remove(s.unit_groups,old.id);action="Xóa nhóm";detail=old.name;break}
  const name=text(d.name,150,true),sort_order=num(d.sort_order,1,999999);must(!s.unit_groups.some(x=>x.id!==old?.id&&norm(x.name)===norm(name)),"Trùng tên nhóm.");
  if(old)Object.assign(old,{name,sort_order});else s.unit_groups.push({id:next(s),name,sort_order});action="Lưu nhóm đơn vị";detail=name;break}
 case "unit":{
  const old=d.id?unit(s,d.id):null;if(d.delete===true){must(old&&!s.users.some(x=>x.unit_id===old.id)&&!s.tasks.some(t=>t.unit_id===old.id),"Đơn vị còn người dùng hoặc nhiệm vụ liên kết.");remove(s.units,old.id);action="Xóa đơn vị";detail=old.name;break}
  const name=text(d.name,150,true),group_id=get(s.unit_groups,d.group_id).id,sort_order=num(d.sort_order,1,999999);must(!s.units.some(x=>x.id!==old?.id&&norm(x.name)===norm(name)),"Trùng tên đơn vị.");
  if(old)Object.assign(old,{name,group_id,sort_order});else s.units.push({id:"DV-"+crypto.randomUUID(),name,group_id,sort_order,active:1});action="Lưu đơn vị";detail=name;break}
 case "task":{
  const old=d.id?task(s,u,d.id):null;
  if(u.role!=="admin"){must(old&&!["Hoàn thành","Chờ duyệt"].includes(old.status),"Không thể cập nhật nhiệm vụ.",403);must(["Chưa thực hiện","Đang thực hiện","Yêu cầu bổ sung"].includes(d.status),"Trạng thái không được phép.");Object.assign(old,{status:d.status,progress:d.status==="Chưa thực hiện"?0:Math.min(99,num(d.progress??0,0,100)),notes:text(d.notes,2000),updated:now()});action="Cập nhật nhiệm vụ";detail=old.title;break}
  const p=get(s.programs,d.program_id),un=unit(s,d.unit_id),title=text(d.title,250,true),status=text(d.status,40,true),grp=text(d.grp,50,true);
  must(STATES.includes(status)&&GROUPS.includes(grp),"Trạng thái hoặc khối không hợp lệ.");
  let assignee=null,owner="",chosen=d.user_id;
  if(chosen==="@legacy"){must(old?.unit_id===un.id&&old?.owner,"Không có phân công cũ.");assignee=old.assignee_id;owner=old.owner}
  else if(chosen){let x=get(s.users,chosen);must(x.active&&["admin","editor"].includes(x.role)&&x.unit_id===un.id,"Chọn người dùng đúng đơn vị và quyền.");assignee=x.id;owner=x.display}
  let score=d.score===""||d.score==null?null:Number(d.score);must(score===null||Number.isFinite(score)&&score>=0&&score<=100,"Điểm 0–100.");
  const completed=day(d.completed_on);must(!completed||completed<=today(),"Ngày hoàn thành không được trong tương lai.");
  const v={id:old?.id||next(s),program_id:p.id,title,document_id:doc(s,d.document_id),unit_id:un.id,assignee_id:assignee,owner,grp,deadline:day(d.deadline),completed_on:status==="Hoàn thành"?completed:"",status,progress:status==="Hoàn thành"?100:status==="Chưa thực hiện"?0:Math.min(99,num(d.progress??0,0,100)),score,notes:text(d.notes,2000),updated:now()};
  if(old)Object.assign(old,v);else s.tasks.unshift(v);action="Lưu nhiệm vụ";detail=title;break}
 case "task-batch":{
  const program_id=get(s.programs,d.program_id).id,title=text(d.title,250,true),document_id=doc(s,d.document_id),deadline=day(d.deadline),grp=d.grp||"Khác",un=unit(s,d.unit_id,false);must(GROUPS.includes(grp),"Khối không hợp lệ.");
  const us=s.users.filter(x=>x.active&&x.unit_id&&["admin","editor"].includes(x.role)&&(!un||un.id===x.unit_id));must(us.length,"Không có người dùng phù hợp.");let created=0,duplicates=0;
  for(const x of us){if(s.tasks.some(t=>t.program_id===program_id&&t.title===title&&t.assignee_id===x.id)){duplicates++;continue} s.tasks.unshift({id:next(s),program_id,title,document_id,unit_id:x.unit_id,assignee_id:x.id,owner:x.display,grp,deadline,completed_on:"",status:STATES[0],progress:0,score:null,notes:"",updated:now()});created++}
  result={ok:true,created,duplicates,skipped:duplicates,unassigned:0};action="Giao nhiệm vụ hàng loạt";detail=title;break}
 case "review":{
  const x=get(s.evidence,d.id);must(x.status==="Chờ duyệt","Minh chứng không còn chờ duyệt.");const t=get(s.tasks,x.task_id),decision=text(d.decision,40,true),review=text(d.review,1000),completed=day(d.completed_on);must(["Đã duyệt","Yêu cầu bổ sung"].includes(decision)&&(!completed||completed<=today())&&(decision!=="Yêu cầu bổ sung"||review),"Kiểm tra kết quả xét duyệt.");
  Object.assign(x,{status:decision,review});t.status=s.evidence.some(e=>e.task_id===t.id&&e.status==="Chờ duyệt")?"Chờ duyệt":decision==="Đã duyệt"?"Hoàn thành":"Yêu cầu bổ sung";t.progress=t.status==="Hoàn thành"?100:Math.min(99,t.progress);t.completed_on=t.status==="Hoàn thành"?completed:"";t.updated=now();action="Xét duyệt minh chứng";detail=t.title;break}
 case "public-settings":must(typeof d.enabled==="boolean","Trạng thái không hợp lệ.");s.public_summary=d.enabled;action="Cấu hình tổng quan";detail=d.enabled?"Hiện số liệu tổng hợp":"Ẩn số liệu tổng hợp";break;
 case "settings":s.organization=text(d.organization,200,true);action="Cấu hình đơn vị";detail=s.organization;break;
 case "branding-layout":{
  const slot=num(d.slot,1,3);must(slot!==3||s.branding.some(x=>x.slot===3),"Chưa có ảnh.");must(["contain","cover"].includes(d.fit),"Chế độ khung ảnh không hợp lệ.");const v={slot,fit:d.fit,zoom:num(d.zoom,50,300),x:num(d.x,0,100),y:num(d.y,0,100)};s.branding_layout=s.branding_layout.filter(x=>x.slot!==slot);s.branding_layout.push(v);action="Điều chỉnh khung ảnh";detail=String(slot);break}
 default:must(false,"Không tìm thấy chức năng.",404);
 }
 log(s,u,action,detail);return result;
}
