import test from "node:test";
import assert from "node:assert/strict";
import {backupRecords,carCostTypes,monthly,recordMatches,recordsCsv,tireHistory,validate} from "../model.js";
const v={id:"v",type:"vehicle",name:"Araç",odometer:0},w={...v,id:"w"};
const row=(id,date,attrs={})=>({id,type:"tire",vehicle:"v",category:"summer",date,...attrs});
const purchase=row("buy","2025-04-01",{tireAction:"purchase"});
const legacy=row("old","2025-04-02",{name:"Mevcut kayıt",odometer:800,amount:200});
const fit=row("fit","2025-04-03",{tireAction:"fit",amount:650});
const winter=row("winter","2025-04-04",{tireAction:"fit",category:"winter",amount:450});
const recent=row("recent","2026-04-03",{tireAction:"fit",amount:900});
const other=row("another","2026-04-09",{tireAction:"fit",vehicle:"w"});
test("tire history keeps both seasons and cars separate, and does not reinterpret old purchases",()=>{
 const data=[v,w,purchase,legacy,fit,winter,recent,other];
 const h=tireHistory(data,"v","summer");
 assert.equal(h.purchase,purchase);assert.equal(h.fitting,recent);
 assert.deepEqual(h.history.map(r=>r.id),["recent","fit","old","buy"]);
 assert.deepEqual(tireHistory(data,"v","winter").history,[winter]);
 assert.equal(tireHistory(data,"w","summer").fitting,other);
});
test("backups keep typed and legacy events and fees are counted once",()=>{
 const original=[v,purchase,legacy,fit,winter,recent];
 const restored=backupRecords({version:1,records:original});
 assert.deepEqual(restored,original);
 assert.equal(monthly(restored,carCostTypes,"2025-04"),1300);
 assert.equal(monthly(restored,carCostTypes,"2026-04"),900);
 assert.match(recordsCsv(restored),/Takma/);
 assert.equal(recordMatches(fit,"takma","2025-04"),true);
});
test("new records accept unknown purchase cost/date must be valid; old validation and vehicle link remain",()=>{
 assert.equal(validate(purchase,[v]),purchase);
 assert.throws(()=>validate({...fit,date:"2026-02-30"},[v]),/geçersiz/);
 assert.throws(()=>validate({...fit,tireAction:"transfer"},[v]),/geçersiz/);
 assert.throws(()=>validate({...fit,amount:-1},[v]),/geçersiz/);
 assert.throws(()=>validate(fit,[w]),/Araç bulunamadı/);
 assert.throws(()=>validate({...legacy,name:""},[v]),/zorunlu/);
});
