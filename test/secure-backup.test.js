import test from "node:test";
import assert from "node:assert/strict";
import {encryptBackup,decryptBackup,parseBackup,mergePreview,checkEnvelope} from "../secure-backup.js";
const password="deneme uzun parola 486";
const r={id:"record1",type:"homeRenewal",category:"mobile",name:"Özel kayıt adı",due:"2027-06-15",amount:100};
test("Şifreli zarf verileri saklar, her dosya için yeni salt/IV üretir ve bozulmayı reddeder",async()=>{
 const a=parseBackup(await encryptBackup([r],password)),b=parseBackup(await encryptBackup([r],password));
 assert.notEqual(a.salt,b.salt);assert.notEqual(a.iv,b.iv);
 assert.doesNotMatch(JSON.stringify(a),/Özel kayıt adı|2027-06-15|record1/);
 assert.deepEqual((await decryptBackup(a,password)).records,[r]);
 await assert.rejects(decryptBackup(a,"uzun ancak yanlış parola"),/Parola yanlış/);
 const suffix=a.ciphertext[0]==="A"?"B":"A";
 await assert.rejects(decryptBackup({...a,ciphertext:suffix+a.ciphertext.slice(1)},password),/Parola yanlış/);
 assert.throws(()=>checkEnvelope({...a,iterations:2_000_000}),/desteklenmiyor/);
 await assert.rejects(encryptBackup([],password),/Boş/);
});
test("Birleştirme yalnız yeni kayıtları ekler, farklı değerleri önizlemede gösterir",()=>{
 const b={...r,amount:250},newRow={...r,id:"record2"};
 const result=mergePreview([r],[b,newRow]);
 assert.deepEqual(result.records,[r,newRow]);assert.equal(result.added,1);assert.equal(result.conflicts,1);
 assert.match(result.examples[0].differences.join(" "),/100 → 250/);
});
