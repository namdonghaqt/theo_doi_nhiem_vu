import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const html=fs.readFileSync(new URL("../web/index.html",import.meta.url),"utf8");
const js=fs.readFileSync(new URL("../web/app.js",import.meta.url),"utf8");
const css=fs.readFileSync(new URL("../web/style.css",import.meta.url),"utf8");
const mockEls=new Map();
function element(id){if(!mockEls.has(id)){mockEls.set(id,{id,value:"",hidden:false,innerHTML:"",textContent:"",disabled:false,dataset:{},addEventListener(){},classList:{add(){},remove(){},contains(){return false}},querySelectorAll(){return []},querySelector(){return element("inner")},setAttribute(){},reset(){},close(){},showModal(){}})}return mockEls.get(id)}
const context=vm.createContext({document:{querySelector:element,querySelectorAll:()=>[],addEventListener(){}},localStorage:{removeItem(){}},sessionStorage:{getItem(){return ""},setItem(){},removeItem(){}},URL,URLSearchParams,console,setTimeout,clearTimeout,FormData,fetch:()=>Promise.reject(new Error("offline"))});
vm.runInContext(js.replace(/\(async\(\)=>\{try\{let d=await api\("\/api\/session"\);[\s\S]*?\}\)\(\);\s*$/,""),context);
const run=s=>vm.runInContext(s,context);
run('user={role:"admin"};D={programs:[{id:1,title:"A"}],documents:[{id:2,number:"01",title:"Mẫu",issued:"2026-12-01"}],authorities:["Nguồn khác"],units:[],users:[],unit_target:22}');
assert(run('appMenus()[0][1].map(x=>x[0]).join()')==="dashboard,programs,tasks");
for(const role of ["editor","viewer"]){run('user.role='+JSON.stringify(role));assert(run('appMenus()[0][1].map(x=>x[0]).indexOf("programs")<appMenus()[0][1].map(x=>x[0]).indexOf("tasks")'))}
assert.equal(run("publicFilters.year"),run("calendarYear()"));
const out=run('publicGroupReport({enabled:true,groups:[{name:"Nhóm A",total:3,done:1,units:[{name:"<Đơn vị>",total:3,done:1}]}],counts:{total:3,done:1}})');
assert(out.includes("hierarchy-group"));assert(out.includes("hierarchy-unit"));assert(out.includes("&lt;Đơn vị&gt;"));
run('user={role:"admin"};D={unit_groups:[{id:2,name:"Nhóm A"}],units:[{id:"u1",name:"Văn phòng",group_id:2,group_name:"Nhóm A"},{id:"u2",name:"Chi bộ",group_id:2,group_name:"Nhóm A"}],tasks:[{id:1,unit_id:"u1",status:"Hoàn thành",grp:"Khác"}],programs:[],authorities:[],users:[]}');
const r=run('report()');assert(r.includes("Nhóm A"));assert(r.includes("Văn phòng"));assert(r.includes("Chi bộ"));assert(r.includes("hierarchy-total"));
assert(run('orderField(2)').includes('name="sort_order"'));assert(run('accounts()').includes("Thứ tự"));
assert(js.indexOf("nav-logo")<js.indexOf('class="role-tag"'));
assert(css.includes('font-family:"Times New Roman",Times,serif'));assert(/Phiên bản 1\.(?:10|11|12)/.test(html));
console.log("PASS v1.10 UI: năm mặc định, dòng nhóm/đơn vị, thứ tự, logo, font.");
