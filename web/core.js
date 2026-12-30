(function(root){
  'use strict';
  const DAY=86400000;
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).reduce((a,p)=>(a[p.type]=p.value,a),{}); 
  const dateISO=()=>{const p=today();return p.year+'-'+p.month+'-'+p.day};
  function days(a,b){if(!a||!b)return null;const x=Date.parse(a+'T00:00:00Z'),y=Date.parse(b+'T00:00:00Z');return Number.isFinite(x)&&Number.isFinite(y)?Math.round((x-y)/DAY):null;}
  function addDays(a,n){return new Date(Date.parse(a+'T00:00:00Z')+n*DAY).toISOString().slice(0,10)}
  function validDate(v){return !v||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v)}
  function status(t,now=dateISO()){if(t.status==='done')return 'done';let d=days(t.due,now);if(d===null)return 'nodue';if(d<0)return 'over';if(d<=7)return 'soon';return 'active'}
  function stats(tasks,now=dateISO()){const z={total:tasks.length,done:0,over:0,soon:0,active:0,nodue:0,late:0,lateDays:0,overDays:0};for(const t of tasks){const s=status(t,now);z[s]++;if(s==='done'&&t.due&&t.completed&&days(t.completed,t.due)>0){z.late++;z.lateDays+=days(t.completed,t.due)}if(s==='over')z.overDays+=days(now,t.due)}z.rate=z.total?z.done/z.total*100:0;z.score=z.total?Math.max(0,z.rate-100*(2*z.late+z.lateDays/10+3*z.over+z.overDays/10)/z.total):0;return z}
  function norm(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim()}
  function filter(tasks,f,unitName,now=dateISO()){let q=norm(f.q);return tasks.filter(t=>{
    let s=status(t,now),hay=norm([t.code,t.content,t.source,t.doc,t.domain,t.owner&&unitName(t.owner),...(t.co||[]).map(unitName),t.person,t.result,t.evidence].join(' '));
    if(q&&!hay.includes(q))return false;if(f.status&&(f.status==='urgent'?s!=='over'&&s!=='soon':f.status==='late'?!(s==='done'&&days(t.completed,t.due)>0):s!==f.status))return false;
    if(f.source&&t.source!==f.source||f.unit&&t.owner!==f.unit&&!(t.co||[]).includes(f.unit)||f.domain&&t.domain!==f.domain||f.doc&&t.doc!==f.doc||f.person&&t.person!==f.person)return false;
    const field=f.dateField||'due',v=String(t[field]||'').slice(0,10);if(f.from&&(!v||v<f.from)||f.to&&(!v||v>f.to))return false;return true
  }).sort((a,b)=>f.sort==='updated'?String(b.updatedAt).localeCompare(String(a.updatedAt)):f.sort==='code'?String(a.code).localeCompare(String(b.code)):f.sort==='unit'?unitName(a.owner).localeCompare(unitName(b.owner),'vi'):((a.due||'9999').localeCompare(b.due||'9999')||String(a.code).localeCompare(String(b.code))))}
  function validateTask(t){if(!t.content?.trim())throw Error('Chưa nhập nội dung nhiệm vụ.');if(!t.owner)throw Error('Chưa chọn đơn vị chủ trì.');if(!t.source)throw Error('Chưa chọn nguồn giao.');for(const k of ['docDate','assigned','due','completed','originalDue'])if(!validDate(t[k]))throw Error('Ngày không hợp lệ: '+k);if(!['new','doing','done'].includes(t.status))throw Error('Trạng thái không hợp lệ.');if(!Number.isFinite(t.progress)||t.progress<0||t.progress>100)throw Error('Tiến độ phải từ 0 đến 100%.');if(t.status==='done'&&(!t.completed||!t.result?.trim()))throw Error('Nhiệm vụ hoàn thành phải có ngày và nội dung kết quả.');if(t.status!=='done'&&t.completed)throw Error('Chỉ nhập ngày hoàn thành khi đã hoàn thành.');return true}
  const prefix=s=>({'Bí thư Đảng ủy':'BT','Phó Bí thư Thường trực':'PBTT','Phó Bí thư, Chủ tịch UBND phường':'PCT','Thường trực Đảng ủy':'TT','Ban Thường vụ Đảng ủy':'BTV','Ban Chấp hành Đảng bộ phường':'BCH','Tỉnh ủy / cấp trên':'CT'})[s]||'K';
  function nextCode(tasks,source,year=dateISO().slice(0,4)){const p='NV-'+prefix(source)+'-'+year+'-';let n=0;for(const t of tasks)if(t.code?.startsWith(p))n=Math.max(n,Number(t.code.slice(p.length))||0);return p+String(n+1).padStart(3,'0')}
  const API={dateISO,days,addDays,validDate,status,stats,norm,filter,validateTask,nextCode};
  if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.Core=API;
})(typeof globalThis!=='undefined'?globalThis:this);
