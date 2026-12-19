import test from "node:test";
import assert from "node:assert/strict";
import {backupRecords,GENERAL_HOME_ID,homeRecords,LEGACY_HOME_ID,reminders,paySubscription,subscriptionScopeUpdates,undoPaymentPlan} from "../model.js";
const wrap=records=>({version:1,records});
const subscription={id:"music",type:"subscription",name:"Müzik",amount:30,due:"2027-04-04",cycle:"monthly"};
const lease={id:"lease",type:"homeRenewal",category:"lease",name:"Yeni konut",due:"2027-08-04",amount:20000};
const phone={id:"phone",type:"homeRenewal",category:"mobile",name:"Örnek hat",due:"2027-05-04",homeId:GENERAL_HOME_ID};
test("Genel survives backup independently of archived homes; a lease belongs to a home",()=>{
 const archived={type:"homeProfile",id:LEGACY_HOME_ID,name:"Eski ev",archived:true};
 const rows=backupRecords(wrap([archived,phone,lease]));
 assert.deepEqual(homeRecords(rows,GENERAL_HOME_ID),[phone]);
 assert.deepEqual(homeRecords(rows,LEGACY_HOME_ID),[lease]);
 assert.deepEqual(reminders(rows,"2027-01-01").map(x=>x.r.id),[phone.id]);
 assert.throws(()=>backupRecords(wrap([{...lease,homeId:GENERAL_HOME_ID}])),/eve ait/);
 assert.throws(()=>backupRecords(wrap([{...archived,id:GENERAL_HOME_ID}])),/ayrı ev/);
});
test("moving a subscription preserves payment IDs, values and undo, even with multiple paid periods",()=>{
 const first=paySubscription(subscription,"2027-04-04"),second=paySubscription(first.next,"2027-05-04");
 const general={...second.next,homeId:GENERAL_HOME_ID}, old=[second.next,first.payment,second.payment];
 const moved=subscriptionScopeUpdates(second.next,general,old);
 assert.deepEqual(moved.map(x=>[x.id,x.amount,x.date]),old.slice(1).map(x=>[x.id,x.amount,x.date]));
 const rows=backupRecords(wrap([general,...moved]));
 assert.equal(undoPaymentPlan(moved[1],rows).subscription.homeId,GENERAL_HOME_ID);
 const back={...general};delete back.homeId;
 assert.deepEqual(subscriptionScopeUpdates(general,back,rows),old.slice(1));
});
