import test from "node:test";import assert from "node:assert/strict";import {consumption,validate,backupRecords,monthly,validDate,nextDue,paySubscription,reminders,meterSummary,tripCost,annualSeries,validateAttachment,recordMatches,checkStorageSize,costBreakdown,sameRecord,verifyExpected,verifySnapshot,validateMileage,reminderStatus,csvCell,recordsCsv,latestFuelPrice,latestKm,fuelIntervals,mergeBackup,backupSummary,mileageConflicts,fuelAmbiguity,undoPaymentPlan,canUndoPayment} from "../model.js";
const v={id:"v",type:"vehicle",name:"Araç",odometer:100};
const fuel=(id,odometer,liters,full,amount=100)=>({id,type:"fuel",vehicle:"v",date:"2026-12-16",odometer,liters,full,amount});
test("first fill alone is not consumption",()=>assert.equal(consumption([fuel("a",100,40,true)],"v"),null));
test("partial fill included only in completed intervals",()=>assert.deepEqual(consumption([fuel("a",100,40,true),fuel("b",300,10,false),fuel("c",600,25,true),fuel("d",700,10,false)],"v"),{km:500,liters:35,per100:7,costPerKm:0.4}));
test("vehicle isolation",()=>assert.equal(consumption([fuel("a",100,40,true),fuel("b",600,35,true)],"other"),null));
test("bad numeric record rejected",()=>assert.throws(()=>validate(fuel("a",100,-1,true),[v])));
test("foreign vehicle rejected",()=>assert.throws(()=>validate(fuel("a",100,20,true),[])));
test("backup duplicate rejected",()=>assert.throws(()=>backupRecords({version:1,records:[v,v]})));
test("backup valid",()=>assert.deepEqual(backupRecords({version:1,records:[v]}),[v]));
test("calendar date",()=>{assert.equal(validDate("2026-02-30"),false);assert.equal(validDate("2026-12-16"),true);});
test("month totals",()=>assert.equal(monthly([fuel("a",100,10,true,350)],["fuel"],"2026-12"),350));
test("January 31 retains anchor after February",()=>{const s={id:"s",type:"subscription",name:"Test",amount:100,due:"2027-01-31",cycle:"monthly"};const first=paySubscription(s,"2027-01-31");assert.equal(first.next.due,"2027-02-28");assert.equal(paySubscription(first.next,"2027-02-28").next.due,"2027-03-31");assert.equal(first.payment.period,"2027-01-31");});
test("annual leap-day clamp",()=>assert.equal(nextDue("2024-02-29","yearly",29),"2025-02-28"));
test("bad subscription anchor",()=>assert.throws(()=>validate({id:"s",type:"subscription",name:"Test",amount:100,due:"2027-01-31",cycle:"monthly",anchor:32})));
test("maintenance superseded and overdue km",()=>{const old={id:"o",type:"service",vehicle:"v",name:"Yağ",date:"2026-01-01",odometer:100,dueKm:200};const newer={...old,id:"n",date:"2026-02-01",odometer:200,dueKm:300};const rs=reminders([v,old,newer,fuel("a",350,20,true)],"2026-12-16");assert.equal(rs.length,1);assert.equal(rs[0].km,-50);assert.equal(rs[0].urgent,true);});
test("paid bills excluded",()=>assert.equal(reminders([{type:"bill",paid:true,due:"2026-01-01"}]).length,0));
test("meter consumption and resets",()=>{const a={type:"meter",category:"gas",name:"Ev",date:"2026-01-01",reading:100};const b={...a,date:"2026-02-01",reading:130};assert.equal(meterSummary([a,b])[0].usage,30);assert.equal(meterSummary([a,{...b,reading:10}])[0].usage,null);});
test("trip calculation",()=>assert.deepEqual(tripCost(500,6,50),{liters:30,cost:1500}));
test("negative trip inputs rejected",()=>assert.throws(()=>tripCost(-5,6,50)));
test("annual monthly sums",()=>assert.deepEqual(annualSeries([fuel("a",100,20,true,200)],["fuel"],"2026"),[0,0,0,0,0,0,0,0,0,0,0,200]));
test("same odometer full fills retained for next completed interval",()=>assert.deepEqual(consumption([{...fuel("a",100,40,true),order:1},{...fuel("b",100,5,true),order:2},fuel("c",600,30,true)],"v"),{km:500,liters:35,per100:7,costPerKm:0.4}));

test("attachment backup preserved",()=>{const a={name:"fatura.pdf",mime:"application/pdf",data:"JVBERi0xLjQK"};const r={id:"b",type:"bill",name:"Su",date:"2026-12-16",amount:50,attachment:a};assert.deepEqual(backupRecords({version:1,records:[r]})[0].attachment,a);});
test("attachment type mismatch rejected",()=>assert.throws(()=>validateAttachment({name:"bad.pdf",mime:"application/pdf",data:"aGVsbG8="},"bill")));
test("unsafe attachment names rejected",()=>assert.throws(()=>validateAttachment({name:"../fatura.pdf",mime:"application/pdf",data:"JVBERi0xLjQK"},"bill")));
test("unsupported attachment record type rejected",()=>assert.throws(()=>validateAttachment({name:"a.pdf",mime:"application/pdf",data:"JVBERi0xLjQK"},"vehicle")));
test("backup storage cap",()=>assert.throws(()=>checkStorageSize([{data:"x".repeat(5000000)}])));
test("filter matches Turkish text and month",()=>{const r={type:"bill",name:"İnternet",date:"2026-12-16",amount:500};assert.equal(recordMatches(r,"internet","2026-12"),true);assert.equal(recordMatches(r,"internet","2026-11"),false);assert.equal(recordMatches(r,"elektrik",""),false);});
test("cost breakdown excludes non-cost records",()=>assert.deepEqual(costBreakdown([{type:"bill",amount:50,date:"2026-12-16"},{type:"subscription",amount:60,date:"2026-12-16"}],["bill","payment"],"2026-12"),[{type:"bill",amount:50},{type:"payment",amount:0}]));

test("record comparison handles property order",()=>assert.equal(sameRecord({id:"a",attachment:{name:"x",data:"y"}},{attachment:{data:"y",name:"x"},id:"a"}),true));
test("stale change and deleted record rejected",()=>{assert.throws(()=>verifyExpected({id:"a",name:"new"},{id:"a",name:"old"}));assert.throws(()=>verifyExpected(undefined,{id:"a"}));});
test("new id accepted only when absent",()=>{verifyExpected(undefined,undefined);assert.throws(()=>verifyExpected({id:"a"},undefined));});
test("restore snapshot detects change",()=>{assert.throws(()=>verifySnapshot([{id:"a",name:"new"}],[{id:"a",name:"old"}]));assert.throws(()=>verifySnapshot([{id:"a"}],[]));verifySnapshot([{id:"b"},{id:"a"}],[{id:"a"},{id:"b"}]);});
test("mileage rejects inconsistent past and future readings",()=>{const a={id:"a",vehicle:"v",date:"2026-01-01",odometer:100};const b={id:"b",vehicle:"v",date:"2026-03-01",odometer:300};const r={id:"c",vehicle:"v",date:"2026-02-01",odometer:200};validateMileage(r,[a,b]);assert.throws(()=>validateMileage({...r,odometer:99},[a,b]));assert.throws(()=>validateMileage({...r,odometer:301},[a,b]));});
test("same day mileage does not assume ordering",()=>validateMileage({id:"a",vehicle:"v",date:"2026-01-01",odometer:100},[{id:"b",vehicle:"v",date:"2026-01-01",odometer:110}]));
test("due mileage status",()=>assert.equal(reminderStatus({days:null,km:0}),"Bakım kilometresi geldi"));

test("CSV quoting, Turkish decimals and spreadsheet formula defense",()=>{assert.equal(csvCell(12.5),'"12,5"');assert.equal(csvCell('a;"b"'),'"a;""b"""');assert.equal(csvCell("=1+1"),'"\'=1+1"');assert.equal(csvCell("  @SUM(1)"),'"\'  @SUM(1)"');});
test("CSV retains vehicle name and omits attachment payload",()=>{const csv=recordsCsv([{id:"f",type:"fuel",vehicle:"v",amount:123.4,liters:5,attachment:{name:"a.pdf",data:"SECRET"}}],[{id:"v",type:"vehicle",name:"Honda City"}]);assert.equal(csv.startsWith("\uFEFF"),true);assert.equal(csv.includes('"Honda City"'),true);assert.equal(csv.includes('"123,4"'),true);assert.equal(csv.includes("SECRET"),false);});
test("latest fuel price isolated per vehicle",()=>{assert.equal(latestFuelPrice([fuel("a",100,20,true,1000),{...fuel("b",200,10,true,200),vehicle:"x"}],"v"),50);assert.equal(latestFuelPrice([],"v"),null);});
test("independent mileage record updates vehicle mileage",()=>{const r={id:"m",type:"mileage",vehicle:"v",date:"2026-12-16",odometer:350};validate(r,[v]);assert.equal(latestKm([v,r],"v"),350);});

test("fuel intervals report completed segments only",()=>{const result=fuelIntervals([fuel("a",100,40,true),fuel("b",300,10,false),fuel("c",600,25,true),fuel("d",700,5,false),fuel("e",1000,27,true),fuel("f",1200,8,false)],"v");assert.equal(result.length,2);assert.equal(result[0].per100,7);assert.equal(result[1].per100,8);assert.equal(result[0].km,500);assert.equal(result[1].km,400);});
test("intervals exclude other vehicles and unfinished segments",()=>assert.deepEqual(fuelIntervals([fuel("a",100,40,true),fuel("b",300,10,false),{...fuel("c",600,25,true),vehicle:"x"}],"v"),[]));

test("merge preserves current conflicts and adds new records",()=>{const current=[v,{id:"b",type:"bill",name:"Su",date:"2026-12-16",amount:100}];const result=mergeBackup(current,[v,{...current[1],amount:200},{id:"x",type:"shopping",name:"Süt"}]);assert.equal(result.added,1);assert.equal(result.unchanged,1);assert.equal(result.conflicts,1);assert.equal(result.records.find(r=>r.id==="b").amount,100);});
test("merge rejects invalid incoming backup",()=>assert.throws(()=>mergeBackup([v],[{id:"bad",type:"fuel"}])));
test("backup strips empty optional values without losing false or zero",()=>{const r={id:"b",type:"bill",name:"Su",date:"2026-12-16",amount:0,paid:false,due:null};assert.deepEqual(backupRecords({version:1,records:[r]})[0],{id:"b",type:"bill",name:"Su",date:"2026-12-16",amount:0,paid:false});});
test("backup summary counts records and document metadata",()=>{const s=backupSummary([v,{id:"a",type:"bill",attachment:{name:"a.pdf"}}]);assert.equal(s.count,2);assert.equal(s.vehicles,1);assert.equal(s.documents,1);assert.equal(s.bytes>0,true);});
test("backup UTF-8 size counts multibyte characters",()=>{const a=backupSummary([{name:"a"}]),b=backupSummary([{name:"ş"}]),c=backupSummary([{name:"🚗"}]);assert.equal(b.bytes-a.bytes,1);assert.equal(c.bytes-a.bytes,3);});

test("ambiguous mixed fills are excluded regardless of array order",()=>{const a=fuel("a",100,40,true),b=fuel("b",600,20,true),c=fuel("c",600,5,false);assert.equal(consumption([a,b,c],"v"),null);assert.equal(consumption([a,c,b],"v"),null);assert.equal(fuelAmbiguity([a,b,c],"v"),1);assert.equal(consumption([a,{...b,order:2},{...c,order:1}],"v").per100,5);assert.equal(consumption([a,{...b,order:1},{...c,order:2}],"v").per100,4);});
test("ambiguous full fills do not invent a sequence",()=>{const a=fuel("a",100,40,true),b=fuel("b",100,5,true),c=fuel("c",600,30,true);assert.equal(consumption([a,b,c],"v"),null);assert.equal(consumption([b,a,c],"v"),null);});
test("merge surfaces contradictory mileage without deleting records or reversing intervals",()=>{const a={...fuel("a",1500,20,true),date:"2026-01-03"},b={...fuel("b",2000,20,true),date:"2026-01-01"};const merged=mergeBackup([v,a],[v,b]);assert.deepEqual(merged.mileageConflicts,["v"]);assert.equal(merged.records.length,3);assert.deepEqual(fuelIntervals(merged.records,"v"),[]);});
test("valid chronological records and same-day odometer changes are allowed",()=>assert.deepEqual(mileageConflicts([fuel("a",100,20,true),fuel("b",200,20,true)]),[]));
test("dolum order must be positive integer",()=>assert.throws(()=>validate({...fuel("a",100,20,true),order:0},[v])));

const subUndo={id:"sub-u",type:"subscription",name:"İnternet",amount:500,due:"2027-01-31",cycle:"monthly"};
test("undo latest subscription payment restores original anchor and due",()=>{const {payment,next}=paySubscription(subUndo,"2027-01-15");const plan=undoPaymentPlan(payment,[next,payment]);assert.deepEqual(plan.subscription,subUndo);assert.equal(plan.paymentId,payment.id);});
test("undo refuses older payment, edited subscription and missing subscription",()=>{const first=paySubscription(subUndo,"2027-01-15"),second=paySubscription(first.next,"2027-02-15");assert.equal(canUndoPayment(first.payment,[second.next,first.payment,second.payment]),false);assert.equal(canUndoPayment(first.payment,[{...first.next,amount:999},first.payment]),false);assert.equal(canUndoPayment(first.payment,[first.payment]),false);});
test("undo metadata survives JSON backup and cannot be mismatched",()=>{const {payment,next}=paySubscription(subUndo,"2027-01-15");const saved=backupRecords({version:1,records:[payment,next]});assert.deepEqual(undoPaymentPlan(saved[0],saved).subscription,subUndo);assert.throws(()=>backupRecords({version:1,records:[{...payment,amount:1},next]}));});
test("legacy payment has no inferred undo",()=>{const {payment,next}=paySubscription(subUndo,"2027-01-15");delete payment.undo;assert.equal(canUndoPayment(payment,[payment,next]),false);});

test("latest fuel price follows explicit fill order independently of input order",()=>{const a={...fuel("a",500,10,true,500),order:1},b={...fuel("b",500,10,false,600),order:2};assert.equal(latestFuelPrice([a,b],"v"),60);assert.equal(latestFuelPrice([b,a],"v"),60);});
test("latest fuel price is unavailable when equal date and km have missing or duplicate order",()=>{const a={...fuel("a",500,10,true,500),order:1},b=fuel("b",500,10,false,600);assert.equal(latestFuelPrice([a,b],"v"),null);assert.equal(latestFuelPrice([b,a],"v"),null);assert.equal(latestFuelPrice([a,{...b,order:1}],"v"),null);});
test("older ambiguous fills do not hide a uniquely latest fuel price",()=>{const a=fuel("a",500,10,true,500),b=fuel("b",500,10,false,600),c=fuel("c",600,10,true,700);assert.equal(latestFuelPrice([b,c,a],"v"),70);});
