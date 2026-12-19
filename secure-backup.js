import {backupRecords,mergeBackup,sameRecord,types} from "./model.js?v=23";

export const BACKUP_FORMAT="asistan-encrypted-v1";
export const MAX_BACKUP_FILE=24*1024*1024;
export const MAX_DRIVE_BACKUP=4_900_000;
const PLAINTEXT_MAX=16*1024*1024;
const ITERATIONS=600000;
const utf8=new TextEncoder();
const decode=new TextDecoder("utf-8",{fatal:true});
const aad=utf8.encode(BACKUP_FORMAT+"|PBKDF2-SHA256|"+ITERATIONS+"|AES-256-GCM");
const passwordError=()=>Error("Parola yanlış veya yedek dosyası bozuk. Mevcut kayıtlar değiştirilmedi.");

function passwordBytes(password){
 if(typeof password!=="string"||password.length<12||password.length>256||!password.trim())throw Error("Yedek parolası 12–256 karakter olmalı.");
 return utf8.encode(password);
}
async function backupKey(password,salt,use){
 const bytes=passwordBytes(password);
 try{
  const input=await crypto.subtle.importKey("raw",bytes,"PBKDF2",false,["deriveKey"]);
  return await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:ITERATIONS},input,{name:"AES-GCM",length:256},false,[use]);
 }finally{bytes.fill(0);}
}
function encode64(bytes){
 let s="";for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(s);
}
function decode64(s,min,max){
 if(typeof s!=="string"||s.length>4*Math.ceil(max/3)||s.length<4*Math.ceil(min/3)||s.length%4!==0||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw passwordError();
 let bytes;
 try{bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0));}catch{throw passwordError();}
 if(bytes.length<min||bytes.length>max)throw passwordError();
 return bytes;
}
function dateOK(s){
 if(typeof s!=="string"||s.length!==24)return false;
 const t=new Date(s);return Number.isFinite(+t)&&t.toISOString()===s;
}
export async function encryptBackup(records,password){
 const checked=backupRecords({version:1,records});
 if(!checked.length)throw Error("Boş kayıtlar şifreli yedek olarak kaydedilmez.");
 const clear=utf8.encode(JSON.stringify({version:1,records:checked,created:new Date().toISOString()}));
 try{
  if(clear.length>PLAINTEXT_MAX)throw Error("Bu yedek şifrelemek için çok büyük.");
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await backupKey(password,salt,"encrypt");
  const ciphertext=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad,tagLength:128},key,clear);
  return JSON.stringify({format:BACKUP_FORMAT,kdf:"PBKDF2-SHA256",iterations:ITERATIONS,cipher:"AES-256-GCM",salt:encode64(salt),iv:encode64(iv),ciphertext:encode64(new Uint8Array(ciphertext))});
 }finally{clear.fill(0);}
}
export function parseBackup(text){
 if(typeof text!=="string"||text.length>MAX_BACKUP_FILE)throw Error("Yedek dosyası çok büyük.");
 try{return JSON.parse(text);}catch{throw Error("Yedek okunamadı. Doğru dosyayı seç.");}
}
export function checkEnvelope(e){
 if(e?.format!==BACKUP_FORMAT||e.kdf!=="PBKDF2-SHA256"||e.iterations!==ITERATIONS||e.cipher!=="AES-256-GCM")throw Error("Bu şifreli yedek biçimi desteklenmiyor.");
 const salt=decode64(e.salt,16,16),iv=decode64(e.iv,12,12),ciphertext=decode64(e.ciphertext,17,PLAINTEXT_MAX+16);
 return {salt,iv,ciphertext};
}
export async function decryptBackup(envelope,password){
 const {salt,iv,ciphertext}=checkEnvelope(envelope);
 const key=await backupKey(password,salt,"decrypt");
 let bytes;
 try{
  bytes=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:aad,tagLength:128},key,ciphertext));
  const value=JSON.parse(decode.decode(bytes));
  const records=backupRecords(value);
  if(!dateOK(value.created)||!records.length)throw passwordError();
  return {created:value.created,records};
 }catch{throw passwordError();}
 finally{bytes?.fill(0);}
}

export function mergePreview(current,incoming){
 const plan=mergeBackup(current,incoming),byId=new Map(current.map(r=>[r.id,r])),conflicts=[];
 for(const incomingRow of incoming){
  const here=byId.get(incomingRow.id);if(!here||sameRecord(here,incomingRow))continue;
  const fields=types[incomingRow.type].fields.map(([field,label])=>[field,label]);
  const differences=fields.filter(([field])=>here[field]!==incomingRow[field]).slice(0,3).map(([field,label])=>{
   const val=x=>x==null?"boş":String(x).slice(0,75);
   return label+": "+val(here[field])+" → "+val(incomingRow[field]);
  });
  conflicts.push({title:incomingRow.name||types[incomingRow.type].title,differences});
  if(conflicts.length===5)break;
 }
 return {...plan,examples:conflicts};
}
