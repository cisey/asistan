import test from "node:test";
import assert from "node:assert/strict";
import {backupRecords,reminders,reminderCalendarUrl,monthly,homeCostTypes,validate} from "../model.js";

const record={id:"p",type:"homeRenewal",category:"mobile",name:"Özel kısa ad",due:"2027-12-31",amount:400,detail:"Yedekte kalır"};
test("yerel taahhüt hatırlatılır ve yedekten tam döner; ödenmiş gider sayılmaz",()=>{
 assert.deepEqual(backupRecords({version:1,records:[record]}),[record]);
 assert.equal(reminders([record],"2027-12-30")[0].days,1);
 assert.equal(monthly([record],homeCostTypes,"2027-12"),0);
 assert.throws(()=>validate({...record,due:""}),/zorunlu/);
 assert.throws(()=>validate({...record,category:"casco"}),/geçersiz/);
});
test("Takvim taslağının tüm gün aralığı yıl sonunda taşar ve özel ad açık onaya bağlıdır",()=>{
 const plain=new URL(reminderCalendarUrl(record));
 assert.equal(plain.origin,"https://calendar.google.com");
 assert.equal(plain.searchParams.get("dates"),"20271231/20280101");
 assert.equal(plain.searchParams.get("text"),"Hatırlatma: Cep telefonu taahhüdü");
 assert.equal(new URL(reminderCalendarUrl(record,true)).searchParams.get("text"),"Hatırlatma: Cep telefonu taahhüdü · Özel kısa ad");
 assert.deepEqual([...plain.searchParams.keys()],["action","text","dates"]);
 assert.equal(reminderCalendarUrl({...record,due:undefined}),null);
});
