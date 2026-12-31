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
const fields=run('taskDocumentFields({},true)');for(const k of ["document_number","document_issued","document_issuer","document_title","document_authority","document_id","document_mode"])assert(fields.includes('name="'+k+'"'));
const rendered=run('publicDashboard({enabled:true,counts:{total:4,done:2,active:0,soon:1,over:1,documents:1},weekly:[],groups:[{name:"<Nhóm>",total:4,done:2,active:0,soon:1,over:1}],filters:{filtered:false}})');
assert(rendered.includes("Báo cáo tổng hợp theo nhóm đơn vị"));assert(rendered.includes("&lt;Nhóm&gt;"));assert(!rendered.includes("<Nhóm>"));
for(const k of ["public-year","public-period","public-program","public-group","info-units","public-filter-submit","public-filter-reset"])assert(html.includes('id="'+k+'"'));
assert.equal((html.match(/class="brand-footer"/g)||[]).length,2);assert.equal((html.match(/class="brand-flag"/g)||[]).length,2);assert(css.includes('font-family:"Times New Roman"'));assert(!html.includes('data-public-page="journal"'));
console.log("PASS v1.9 UI: menu, bộ lọc, biểu mẫu văn bản, bảng nhóm, chống chèn HTML, nhận diện.");
