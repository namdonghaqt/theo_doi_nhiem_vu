import assert from "node:assert/strict";
import {dataView,mutate,overview,validateUserDraft,validateNewPassword} from "../supabase/functions/ndh-v18/domain.mjs";
import {exportWord} from "../supabase/functions/ndh-v18/word.mjs";
const admin={id:1,username:"admin",display:"Quản trị",role:"admin",active:1,must_change:0,unit_id:null,auth_id:"hidden",auth_email:"hidden",legacy_admin:true};
const s={organization:"Đảng ủy phường Nam Đông Hà",public_summary:false,highwater:1,users:[admin],units:[],unit_groups:[],programs:[],documents:[],tasks:[],evidence:[],logs:[],branding:[],branding_layout:[],sessions:[]};
const mk=(r,d)=>mutate(s,admin,r,d);
mk("unit-group",{name:"Nhóm Một",sort_order:1});mk("unit-group",{name:"Nhóm Hai",sort_order:2});
mk("unit",{name:"Đơn vị Một",group_id:s.unit_groups[0].id,sort_order:1});mk("unit",{name:"Đơn vị Hai",group_id:s.unit_groups[1].id,sort_order:1});
mk("program",{title:"Chương trình thử",code:"2027"});mk("document",{number:"VB1",title:"Thử",authority:"Bí thư Đảng ủy",issuer:"Đảng ủy",issued:"2026-12-01"});
mk("task",{program_id:s.programs[0].id,title:"Nhiệm vụ một",unit_id:s.units[0].id,document_id:s.documents[0].id,grp:"Khối Đảng",status:"Chưa thực hiện",progress:0});
mk("task",{program_id:s.programs[0].id,title:"Nhiệm vụ hai",unit_id:s.units[1].id,document_id:s.documents[0].id,grp:"Khối Đảng",status:"Chưa thực hiện",progress:0});
const e={id:99,username:"cb",display:"Cập nhật",role:"editor",active:1,must_change:0,unit_id:s.units[0].id};s.users.push(e);
assert.equal(dataView(s,e).tasks.length,1);assert.equal(dataView(s,e).tasks[0].title,"Nhiệm vụ một");assert.equal(dataView(s,e).users,undefined);
assert.throws(()=>mutate(s,e,"task",{id:s.tasks[0].id,status:"Đang thực hiện",progress:10}),/Không tìm thấy/);
assert.throws(()=>mutate(s,e,"unit-group",{name:"Sai",sort_order:1}),/quản trị/);
assert.throws(()=>mk("document",{id:s.documents[0].id,delete:true}),/liên kết/);
mutate(s,e,"task",{id:s.tasks[1].id,status:"Đang thực hiện",progress:30});
assert.equal(s.tasks[1].progress,30);
assert.deepEqual(overview(s),{enabled:false});mk("public-settings",{enabled:true});assert.equal(overview(s).counts.total,2);
assert(!JSON.stringify(dataView(s,admin)).includes('"auth_id"'));assert(!JSON.stringify(dataView(s,admin)).includes('"auth_email"'));
assert.throws(()=>exportWord(s,e,{kind:"tasks",group_id:s.unit_groups[1].id}),/quyền/);
const b=exportWord(s,e,{kind:"report"});assert.equal(new Uint8Array(await b.arrayBuffer())[0],80);
console.log("PASS: danh mục, nhiệm vụ, văn bản, quyền đơn vị, xóa an toàn, Word.");

// Password-policy regression tests for all roles.
for(const valid of ["Ab7!qR9#s","a1234567!","ĐôngHà9!X"])assert.doesNotThrow(()=>validateNewPassword(valid));
for(const invalid of ["namdongha","Ab7!qR9#","Ab7!qR9#sT","",null,123456789])assert.throws(()=>validateNewPassword(invalid),/đúng 9 ký tự/);
console.log("PASS: mật khẩu đúng 9 ký tự, không dùng lại mật khẩu mặc định.");
