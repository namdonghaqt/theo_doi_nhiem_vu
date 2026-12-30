export const EDITORS = ['admin','editor'];
export const UPDATE_FIELDS = ['status','progress','completed','result','evidence','note'];
export const must=(ok,msg,status=400)=>{if(!ok)throw Object.assign(new Error(msg),{status})};
export const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const isObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v,max=30000)=>typeof v==='string'&&v.length<=max;
const date=v=>v==null||v===''||(str(v,10)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v);
const taskText=['content','source','doc','domain','deadlineText','deliverable','person','priority','reporting','extension','evidence','result','note','createdAt','updatedAt'];
export function validateState(s){
  must(isObject(s)&&s.schema===1&&['tasks','units','logs','watchers','rules'].every(k=>Array.isArray(s[k])),'Cấu trúc dữ liệu không hợp lệ.');
  must(s.tasks.length<=10000&&s.units.length<=1000&&s.logs.length<=50000&&s.watchers.length<=1000&&s.rules.length<=5000,'Dữ liệu vượt giới hạn thử nghiệm.');
  const ids=new Set(),names=new Set(),tasks=new Set(),codes=new Set();
  for(const u of s.units){must(isObject(u)&&str(u.id,100)&&u.id&&str(u.name,300)&&u.name.trim()&&str(u.group,200)&&u.group.trim()&&!ids.has(u.id)&&!names.has(u.name.toLowerCase().trim()),'Danh mục đơn vị không hợp lệ hoặc trùng.');ids.add(u.id);names.add(u.name.toLowerCase().trim());}
  for(const t of s.tasks){
    must(isObject(t)&&str(t.id,100)&&t.id&&str(t.code,100)&&t.code&&!tasks.has(t.id)&&!codes.has(t.code)&&ids.has(t.owner)&&str(t.content)&&t.content.trim()&&str(t.source,300)&&t.source.trim(),'Mã, nội dung hoặc đơn vị nhiệm vụ không hợp lệ.');
    must(Array.isArray(t.co||[])&&(t.co||[]).every(i=>ids.has(i)&&i!==t.owner),'Đơn vị phối hợp không hợp lệ.');
    must(taskText.every(k=>t[k]==null||str(t[k]))&&['docDate','assigned','due','completed','originalDue'].every(k=>date(t[k])),'Thông tin/ ngày nhiệm vụ không hợp lệ.');
    must(['new','doing','done'].includes(t.status)&&Number.isFinite(t.progress)&&t.progress>=0&&t.progress<=100,'Trạng thái hoặc tiến độ không hợp lệ.');
    must(t.status==='done'?(t.progress===100&&t.completed&&str(t.result)&&t.result.trim()):(t.progress<100&&!t.completed),'Hoàn thành phải có tiến độ 100%, ngày và kết quả; chưa hoàn thành không nhập ngày hoàn thành.');
    tasks.add(t.id);codes.add(t.code);
  }
  must(s.watchers.every(x=>str(x,300))&&s.rules.every(r=>isObject(r)&&str(r.id,100)),'Phân công theo dõi không hợp lệ.');
  return s;
}
export function visible(state,p){
  if(EDITORS.includes(p.role)||p.role==='leader'||(p.role==='viewer'&&!p.unit_id))return state;
  const tasks=state.tasks.filter(t=>t.owner===p.unit_id||(t.co||[]).includes(p.unit_id));
  const ids=new Set(tasks.map(t=>t.id));
  return {...state,tasks,logs:state.logs.filter(l=>ids.has(l.taskId)),watchers:[],rules:[]};
}
export function applyWrite(current,incoming,p,now=new Date().toISOString(),newId=()=>crypto.randomUUID()){
  must(p.active===true,'Tài khoản chưa được cấp quyền.',403);
  must(isObject(incoming)&&Array.isArray(incoming.tasks),'Dữ liệu không hợp lệ.');
  let next;
  if(EDITORS.includes(p.role)){
    next={schema:incoming.schema,tasks:incoming.tasks,units:incoming.units,watchers:incoming.watchers,rules:incoming.rules,logs:current.logs};
    validateState(next);
  } else if(p.role==='unit'&&p.unit_id){
    const scope=visible(current,p), offered=new Map(incoming.tasks.map(t=>[t.id,t]));
    must(offered.size===incoming.tasks.length&&scope.tasks.length===incoming.tasks.length&&scope.tasks.every(t=>offered.has(t.id)), 'Không được tạo/xóa nhiệm vụ.',403);
    const replacements=new Map();
    for(const t of scope.tasks){
      const proposed=offered.get(t.id);
      must(isObject(proposed),'Dữ liệu nhiệm vụ không hợp lệ.');
      if(t.owner!==p.unit_id){must(equal(proposed,t),'Không được sửa nhiệm vụ chỉ phối hợp.',403);continue;}
      const keys=new Set([...Object.keys(t),...Object.keys(proposed)]);
      for(const k of keys)if(!UPDATE_FIELDS.includes(k)&&k!=='updatedAt')must(equal(t[k],proposed[k]),'Không được thay đổi nội dung giao, chủ trì, thời hạn hoặc căn cứ.',403);
      const candidate={...t};for(const k of UPDATE_FIELDS)if(Object.hasOwn(proposed,k))candidate[k]=proposed[k];
      if(!equal(candidate,t))replacements.set(t.id,{...candidate,updatedAt:now});
    }
    next={...current,tasks:current.tasks.map(t=>replacements.get(t.id)||t)};
    validateState(next);
  }else throw Object.assign(new Error('Tài khoản chỉ có quyền xem.'),{status:403});
  const before=new Map(current.tasks.map(t=>[t.id,t])),after=new Map(next.tasks.map(t=>[t.id,t]));
  const logs=[];
  const log=(t,action,detail)=>logs.push({id:newId(),at:now,actor:p.display_name||p.email||p.id,actorId:p.id,taskId:t?.id||'',code:t?.code||'',action,detail});
  for(const t of next.tasks){
    const old=before.get(t.id);
    if(!old){t.createdAt=now;t.updatedAt=now;log(t,'Giao nhiệm vụ mới',t.content.slice(0,500));}
    else if(!equal(old,t)){
      must((old.due||'')===(t.due||'')||(str(t.extension)&&t.extension.trim()&&t.extension!==old.extension),'Thay đổi thời hạn phải có căn cứ mới.');
      if(old.originalDue!=null)t.originalDue=old.originalDue;else t.originalDue=old.due||'';
      t.createdAt=old.createdAt||now;t.updatedAt=now;
      log(t,'Cập nhật nhiệm vụ','Tiến độ: '+old.progress+'% → '+t.progress+'%; trạng thái: '+old.status+' → '+t.status+((old.due||'')!==(t.due||'')?'; hạn: '+(old.due||'—')+' → '+(t.due||'—')+'; căn cứ: '+t.extension:''));
    }
  }
  for(const t of current.tasks)if(!after.has(t.id))log(t,'Xóa nhiệm vụ',t.content.slice(0,500));
  if(['units','watchers','rules'].some(k=>!equal(current[k],next[k])))log(null,'Cập nhật danh mục/phân công','Thay đổi cấu hình theo dõi');
  return {...next,logs:[...logs,...current.logs]};
}
