import test from "node:test";
import assert from "node:assert/strict";
import {backupRecords,homeProfiles,homeRecords,LEGACY_HOME_ID,reminders,paySubscription,undoPaymentPlan} from "../model.js";

const old={id:"s1",type:"subscription",name:"Ev interneti",amount:350,cycle:"monthly",due:"2027-01-09"};
const newHome={id:"h2",type:"homeProfile",name:"Yeni kiralık ev",archived:false};
const modern={...old,id:"s2",amount:460,homeId:newHome.id};
test("address-less records remain in Eski ev; paid records and subscription stay in the same home after restore",()=>{
 const {payment,next}=paySubscription(modern,modern.due);
 const restored=backupRecords({version:1,records:[old,newHome,next,payment]});
 assert.deepEqual(homeRecords(restored,LEGACY_HOME_ID),[old]);
 assert.deepEqual(homeRecords(restored,newHome.id),[next,payment]);
 assert.deepEqual(undoPaymentPlan(payment,restored).subscription,modern);
 assert.throws(()=>backupRecords({version:1,records:[modern]}),/evi bulunamadı/);
});
test("same maintenance names in two homes get separate reminders; archives keep records",()=>{
 const first={id:"m1",type:"homeService",name:"Kombi",date:"2026-12-01",due:"2027-01-12"};
 const second={...first,id:"m2",homeId:newHome.id,date:"2026-12-03",due:"2027-01-17"};
 const rows=[first,second,newHome];
 assert.equal(reminders(rows,"2027-01-01").length,2);
 rows[2]={...newHome,archived:true};
 assert.deepEqual(reminders(rows,"2027-01-01").map(x=>x.r.id),["m1"]);
 assert.deepEqual(homeRecords(rows,newHome.id),[second]);
 assert.equal(homeProfiles(rows)[0].name,"Eski ev");
});
