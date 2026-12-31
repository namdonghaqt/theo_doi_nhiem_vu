import assert from "node:assert/strict";
import {dataView,overview,today,validateUserDraft,checkMutation,userOrder} from "../supabase/functions/ndh-v18/domain.mjs";
import {exportWord} from "../supabase/functions/ndh-v18/word.mjs";
const a={id:1,role:"admin",username:"admin",display:"Admin",active:1,must_change:0,unit_id:null};
const makeUser=(id,unit_id,sort_order)=>({id,role:"editor",username:"cb-"+id,display:"Người "+id,active:1,must_change:0,unit_id,cccd_token:"tok"+id,cccd_last4:"1234",phone:"0901234567",...(sort_order?{sort_order}:{})});
const us=[makeUser(9,"u1",2),makeUser(10,"u1",1),makeUser(11,"u2",1),makeUser(12,"u3",1),makeUser(13,"u1")];
const current=Number(today().slice(0,4));
const s={organization:"Đảng ủy",public_summary:true,users:[...us,a],
unit_groups:[{id:3,name:"Nhóm B",sort_order:2},{id:2,name:"Nhóm A",sort_order:1}],
units:[{id:"u2",name:"Chi bộ 1",group_id:2,sort_order:2,active:1},{id:"u3",name:"Đơn vị B",group_id:3,sort_order:1,active:1},{id:"u1",name:"Văn phòng Đảng ủy",group_id:2,sort_order:1,active:1},{id:"u4",name:"Đơn vị chưa có việc",group_id:2,sort_order:3,active:1}],
programs:[{id:20,title:"Chương trình"}],documents:[],evidence:[],branding:[],branding_layout:[],logs:[],tasks:[
{id:30,title:"Nhiệm vụ mật",unit_id:"u1",program_id:20,status:"Hoàn thành",deadline:current+"-01-01"},
{id:31,title:"Không công khai",unit_id:"u2",program_id:20,status:"Đang thực hiện",deadline:current+"-12-30"},
{id:32,title:"Nhiệm vụ cũ",unit_id:"u3",program_id:20,status:"Chưa thực hiện",deadline:(current-1)+"-12-30"},
{id:33,title:"Chưa hạn",unit_id:"u1",program_id:20,status:"Chưa thực hiện",deadline:""}
]};
const saved=JSON.stringify(s);
let v=dataView(s,a);
assert.deepEqual(v.users.map(x=>x.id),[1,10,9,13,11,12]);
assert.equal(v.users.find(x=>x.id===13).sort_order,3);
assert(!("cccd_token" in v.users[1]));
assert.equal(JSON.stringify(s),saved);
const cur=overview(s,{year:String(current)});
assert.deepEqual(cur.options.years,[current,current-1,current-2].map(String));
assert.equal(cur.counts.total,2);
assert.equal(cur.groups[0].name,"Nhóm A");
assert.deepEqual(cur.groups[0].units.map(x=>[x.name,x.total]),[["Văn phòng Đảng ủy",1],["Chi bộ 1",1],["Đơn vị chưa có việc",0]]);
assert.equal(cur.groups.reduce((n,g)=>n+g.total,0),cur.counts.total);
assert(cur.groups.every(g=>g.total===g.units.reduce((n,x)=>n+x.total,0)));
const filtered=overview(s,{year:String(current),group:"2"});
assert.equal(filtered.groups.length,1);assert.equal(filtered.groups[0].units.length,3);assert.equal(filtered.counts.total,2);
assert.equal(overview(s).counts.total,4);
assert.equal(overview(s,{year:String(current-1)}).counts.total,1);
assert.equal(overview(s,{year:String(current-2)}).counts.total,0);
for(const secret of ["Nhiệm vụ mật","Không công khai","cb-","Người 9","0901234567","tok9"])assert(!JSON.stringify(cur).includes(secret));
s.public_summary=false;assert.deepEqual(overview(s),{enabled:false});s.public_summary=true;
const draft={id:9,display:us[0].display,role:"editor",unit_id:"u1",group_id:"2",phone:"0901234567",sort_order:"1"};
assert.equal(validateUserDraft(s,a,draft,null).patch.sort_order,1);
assert.throws(()=>validateUserDraft(s,a,{...draft,sort_order:"0"},null),/Giá trị số/);
assert.throws(()=>validateUserDraft(s,a,{...draft,sort_order:"1.5"},null),/Giá trị số/);
assert.equal(validateUserDraft(s,a,{...draft,sort_order:undefined},null).patch.sort_order,2);
const legacy=validateUserDraft(s,a,{...draft,id:13,display:"Người 13",sort_order:undefined},null);assert.equal(legacy.patch.sort_order,3);
assert.throws(()=>checkMutation(s,us[0],"user",draft),/Cần quyền quản trị/);
const editor=dataView(s,us[0]);assert.deepEqual(editor.units.map(x=>x.id),["u1"]);assert.equal(editor.tasks.length,2);assert(!editor.users);
const report=new TextDecoder().decode(await (await exportWord(s,a,{kind:"report"})).arrayBuffer());
for(const name of ["Nhóm A","Văn phòng Đảng ủy","Chi bộ 1","Đơn vị chưa có việc","Nhóm B","Đơn vị B","Times New Roman"])assert(report.includes(name));
const scoped=new TextDecoder().decode(await (await exportWord(s,us[0],{kind:"report"})).arrayBuffer());
assert(scoped.includes("Văn phòng Đảng ủy"));for(const name of ["Chi bộ 1","Đơn vị B","Nhóm B"])assert(!scoped.includes(name));
assert.equal(JSON.stringify(s),saved);
console.log("PASS v1.10: năm tự động, nhóm/đơn vị kể cả số 0, thứ tự người dùng, quyền và Word.");
