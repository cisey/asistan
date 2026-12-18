import {MAX_DRIVE_BACKUP,checkEnvelope,parseBackup} from "./secure-backup.js?v=1";
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
export const MAX_PDF = 12 * 1024 * 1024;
export const TYPES = Object.freeze({traffic:"Trafik sigortası",casco:"Kasko",dask:"DASK",home:"Konut sigortası",phone:"Cep telefonu taahhüdü",internet:"Ev interneti taahhüdü"});
const LABELS = /(?:poli[cç]e\s+)?biti[sş](?:\s+tarihi)?|(?:teminat|sigorta|taahh[uü]t)\s+sonu|ge[cç]erlilik\s+sonu|sona\s+erme\s+tarihi|vade\s+(?:sonu|biti[sş]i)/giu;
export function dateValid(s) {
  if(!/^20\d{2}-\d\d-\d\d$/.test(s)) return false;
  const d=new Date(s+"T00:00:00Z");return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
const DATE_AT_START=/^\s*[:：-]?\s*(?:(20\d\d)[./-](\d{1,2})[./-](\d{1,2})|(\d{1,2})[./-](\d{1,2})[./-](20\d\d))(?!\d)/u;
const SHARED_DATE_LABEL=/ba[sş]lang[ıi][cç](?:\s+tarihi)?(?:\s*(?:[/|&,–—-]|ve|ile))*\s*$/u;
export function proposedDate(text) {
  const input = String(text).normalize("NFC").toLocaleLowerCase("tr-TR").replace(/\s+/gu," ").slice(0,300000);
  const found = new Set();
  for(const label of input.matchAll(LABELS)) {
    const start=input.slice(Math.max(0,label.index-64),label.index);
    if(SHARED_DATE_LABEL.test(start))return "";
    const after=input.slice(label.index+label[0].length);
    // Only an explicitly labelled, single date is suggested.
    const m=DATE_AT_START.exec(after);
    if(!m) continue;
    const tail=after.slice(m[0].length).replace(/^\s*(?:[\/|;,–—-]|ve\b|ile\b)?\s*/u,"");
    if(DATE_AT_START.test(tail))return "";
    const p=n=>n.padStart(2,"0");
    const value=m[1]?`${m[1]}-${p(m[2])}-${p(m[3])}`:`${m[6]}-${p(m[5])}-${p(m[4])}`;
    if(dateValid(value)) found.add(value);
  }
  return found.size===1?[...found][0]:"";
}
export function addDays(date, days) {
  if(!dateValid(date))throw Error("Geçersiz tarih.");
  const d=new Date(date+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);
}
export function calendarLink(type,date,days=0) {
  if(!Object.hasOwn(TYPES,type)||![0,7,30].includes(days))throw Error("Geçersiz hatırlatma.");
  const start=addDays(date,-days);
  const next=new Date(start+"T00:00:00Z");next.setUTCDate(next.getUTCDate()+1);
  const yyyy=s=>s.replaceAll("-","");
  const u=new URL("https://calendar.google.com/calendar/render");
  u.search=new URLSearchParams({action:"TEMPLATE",text:TYPES[type]+(days?` yenileme · ${days} gün kaldı`:" bitişi"),dates:yyyy(start)+"/"+yyyy(next.toISOString().slice(0,10))});
  return u.href;
}
export async function checkPdf(file) {
  if(!file||file.size<5||file.size>MAX_PDF||new TextDecoder().decode(await file.slice(0,5).arrayBuffer())!=="%PDF-") throw Error("En fazla 12 MiB boyutunda geçerli bir PDF seç.");
}
const ID=/^[a-zA-Z0-9_-]{6,160}$/;
const drive="https://www.googleapis.com/drive/v3/";
const uploads="https://www.googleapis.com/upload/drive/v3/";
const prop="asistan-renewal";
const fields="id,mimeType,ownedByMe,shared,trashed,appProperties";
export const DOCUMENT_TYPES=Object.freeze({...TYPES,inspectionReport:"Ekspertiz raporu"});
const docKind="asistan-document";
const recordKey=/^[a-f0-9]{64}$/;
export async function documentKey(id){
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("asistan-document:"+id)));
  return Array.from(digest,n=>n.toString(16).padStart(2,"0")).join("");
}
function documentRecord(f){
  const p=f?.appProperties;
  if(!f||!ID.test(f.id||"")||f.ownedByMe!==true||f.shared!==false||f.trashed===true||f.mimeType!=="application/pdf"||
     p?.kind!==docKind||!recordKey.test(p.key||"")||!Object.hasOwn(DOCUMENT_TYPES,p.type||""))return null;
  return {id:f.id,key:p.key,type:p.type};
}
const backupKind="asistan-backup",pendingBackupKind="asistan-backup-pending";
const backupFields=fields+",createdTime,size";
function backupRecord(f,kind){
  const size=Number(f?.size),created=f?.createdTime,revision=f?.appProperties?.rev;
  if(!f||!ID.test(f.id||"")||f.ownedByMe!==true||f.shared!==false||f.trashed!==false||f.mimeType!=="application/json"||
     f.appProperties?.kind!==kind||!ID.test(revision||"")||!Number.isInteger(size)||size<1||size>MAX_DRIVE_BACKUP||
     typeof created!=="string"||!Number.isFinite(Date.parse(created)))return null;
  return {id:f.id,size,created,revision};
}
export class DriveError extends Error {
  constructor(status){super(status===401?"Google oturumu sona erdi. Yeniden bağlan.":status===403?"Google erişim izni vermedi veya kullanım sınırı doldu.":status===404?"Dosya bulunamadı veya erişim izni yok.":"Google Drive işlemi tamamlanamadı. Sonucu listeyi yenileyerek kontrol et.");this.status=status;}
}
function record(file){
  const p=file?.appProperties;
  if(!file||!ID.test(file.id||"")||file.ownedByMe!==true||file.shared!==false||file.trashed===true||(file.mimeType!=="application/pdf"&&file.mimeType!=="application/json")||
     p?.kind!==prop||!Object.hasOwn(TYPES,p.type||"")||!dateValid(p.end))return null;
  const offer=isCommitment(p.type);
  return {id:file.id,hasPDF:file.mimeType==="application/pdf",type:p.type,date:p.end,label:readText(p.label),operator:offer?readText(p.operator):"",plan:offer?readText(p.plan):"",feeKurus:offer&&/^\d{1,8}$/.test(p.fee||"")?Number(p.fee):null,archived:p.archived==="1",revision:typeof p.rev==="string"?p.rev:""};
}
export function isCommitment(type){return type==="phone"||type==="internet";}
function readText(value){return typeof value==="string"?Array.from(value.normalize("NFC").trim()).slice(0,25).join(""):"";}
export function monthlyFee(value){
  const text=String(value??"").trim().replace(",",".");
  if(!text)return null;
  const m=/^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(text);
  if(!m)throw Error("Aylık ücreti geçerli bir TL tutarı olarak yaz.");
  return Number(m[1])*100+Number((m[2]||"").padEnd(2,"0"));
}
export function localDate(now=new Date()){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const byType=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  return byType.year+"-"+byType.month+"-"+byType.day;
}
export function renewalTiming(date,today=localDate()){
  if(!dateValid(date)||!dateValid(today))throw Error("Tarih geçersiz.");
  const days=(Date.parse(date+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/86400000;
  return {days,group:days<0?"late":days<=30?"soon":"later",label:days<0?(-days)+" gün geçti":days===0?"Bugün bitiyor":days+" gün kaldı"};
}
function newProperties({type,date,label="",operator="",plan="",fee},archived=false){
  if(!Object.hasOwn(TYPES,type)||!dateValid(date))throw Error("Tür ve bitiş tarihi gerekli.");
  const offer=isCommitment(type), feeKurus=offer?monthlyFee(fee):null;
  return {kind:prop,type,end:date,label:readText(label),operator:offer?readText(operator):"",plan:offer?readText(plan):"",fee:feeKurus===null?"":String(feeKurus),archived:archived?"1":"0",rev:crypto.randomUUID()};
}
export class PrivateDrive {
  #token;
  constructor(token){if(!token)throw Error("Google Drive’a bağlan.");this.#token=token;}
  clear(){this.#token="";}
  async #request(base,path,query={},init={},raw=false){
    if(!this.#token)throw new DriveError(401);
    const u=new URL(path,base);u.search=new URLSearchParams(query);
    const r=await fetch(u,{...init,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(30000),headers:{...init.headers,Authorization:"Bearer "+this.#token}});
    if(!r.ok)throw new DriveError(r.status);
    return raw?r:r.json();
  }
  async account(){
    const {user}=await this.#request(drive,"about",{fields:"user(emailAddress)"});
    if(typeof user?.emailAddress!=="string"||!user.emailAddress.includes("@"))throw Error("Google hesabı doğrulanamadı.");
    return user.emailAddress;
  }
  async list(){return (await this.#listKind(prop,record)).sort((a,b)=>a.date.localeCompare(b.date));}
  async documents(){return this.#listKind(docKind,documentRecord);}
  async #listKind(kind,parse,requestedFields=fields){
    const items=[],seen=new Set();let pageToken="";
    do{
      const r=await this.#request(drive,"files",{q:`trashed = false and 'me' in owners and appProperties has { key='kind' and value='${kind}' }`,spaces:"drive",corpora:"user",pageSize:100,fields:"nextPageToken,files("+requestedFields+")",...(pageToken?{pageToken}:{})});
      if(!Array.isArray(r.files))throw Error("Drive listesi doğrulanamadı.");
      for(const f of r.files){const item=parse(f);if(item)items.push(item);}
      pageToken=r.nextPageToken||"";
      if(pageToken&&(typeof pageToken!=="string"||seen.has(pageToken)||seen.size>=100))throw Error("Drive listesi tamamlanamadı.");
      if(pageToken)seen.add(pageToken);
    }while(pageToken);
    return items;
  }
  async save({type,date,label="",operator="",plan="",fee,file,sample=false}){
    const attrs=newProperties({type,date,label,operator,plan,fee});
    if(file)await checkPdf(file);
    const mime=file?"application/pdf":"application/json";
    const meta={name:(sample?"Asistan deneme - ":"")+TYPES[type]+" "+date+(file?".pdf":".json"),mimeType:mime,appProperties:attrs};
    const boundary="asistan-"+crypto.randomUUID();
    const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`,file||"{}",`\r\n--${boundary}--\r\n`]);
    const result=record(await this.#request(uploads,"files",{uploadType:"multipart",ignoreDefaultVisibility:"true",fields},{method:"POST",headers:{"Content-Type":`multipart/related; boundary=${boundary}`},body}));
    if(!result)throw Error("Drive kaydının özel olduğu doğrulanamadı; Drive paylaşım ayarını kontrol et.");
    return result;
  }
  async backups(){
    return (await this.#listKind(backupKind,f=>backupRecord(f,backupKind),backupFields)).sort((a,b)=>Date.parse(b.created)-Date.parse(a.created));
  }
  async #backupMetadata(id,kind){
    if(!ID.test(id))throw Error("Geçersiz Drive yedeği.");
    const item=backupRecord(await this.#request(drive,"files/"+encodeURIComponent(id),{fields:backupFields}),kind);
    if(!item)throw Error("Bu dosyanın sana ait özel bir yedek olduğu doğrulanamadı.");
    return item;
  }
  async #backupText(item){
    const reply=await this.#request(drive,"files/"+encodeURIComponent(item.id),{alt:"media"},{},true);
    const reader=reply.body?.getReader();
    if(!reader)throw Error("Drive yedeği okunamadı.");
    let length=0;const utf8=new TextDecoder("utf-8",{fatal:true});let text="";
    try{
      while(true){
        const {done,value}=await reader.read();if(done)break;
        length+=value.length;
        if(length>item.size||length>MAX_DRIVE_BACKUP){await reader.cancel();throw Error("Drive yedeğinin boyutu eşleşmedi.");}
        text+=utf8.decode(value,{stream:true});
      }
      if(length!==item.size)throw Error("Drive yedeği eksik indirildi.");
      return text+utf8.decode();
    }finally{reader.releaseLock();}
  }
  async readBackup(id){
    const item=await this.#backupMetadata(id,backupKind),payload=await this.#backupText(item);
    return {item,payload};
  }
  async saveBackup(payload){
    const size=new TextEncoder().encode(payload).length;
    if(size>MAX_DRIVE_BACKUP)throw Error("Bu yedek Drive için 4,9 MB sınırını aşıyor. Yedek ekranından şifreli dosya olarak indir.");
    checkEnvelope(parseBackup(payload));
    const rev=crypto.randomUUID(),boundary="asistan-"+crypto.randomUUID();
    const name="Asistan-sifreli-yedek-"+new Date().toISOString().slice(0,19).replaceAll(":","-")+".asistan.json";
    const meta={name,mimeType:"application/json",appProperties:{kind:pendingBackupKind,rev}};
    const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n`,payload,`\r\n--${boundary}--\r\n`]);
    const created=backupRecord(await this.#request(uploads,"files",{uploadType:"multipart",ignoreDefaultVisibility:"true",fields:backupFields},{method:"POST",headers:{"Content-Type":`multipart/related; boundary=${boundary}`},body}),pendingBackupKind);
    if(!created||created.size!==size||created.revision!==rev)throw Error("Yeni yedek özel olarak doğrulanamadı. Önceki yedeklere dokunulmadı.");
    const checked=await this.#backupMetadata(created.id,pendingBackupKind);
    if(checked.revision!==rev||checked.size!==size||await this.#backupText(checked)!==payload)throw Error("Drive’dan geri okunan dosya yüklenen yedekle uyuşmuyor. Önceki yedeklere dokunulmadı.");
    const promoted=backupRecord(await this.#request(drive,"files/"+encodeURIComponent(created.id),{fields:backupFields},{
      method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({appProperties:{kind:backupKind,rev}})
    }),backupKind);
    if(!promoted||promoted.id!==created.id||promoted.revision!==rev||promoted.size!==size)throw Error("Yedeğin son durumu doğrulanamadı. Listeyi yenile.");
    return promoted;
  }
  async saveDocument({type,key,file}){
    if(!Object.hasOwn(DOCUMENT_TYPES,type)||!recordKey.test(key))throw Error("Önce yerel bir poliçe veya taahhüt seç.");
    await checkPdf(file);
    const meta={name:"Asistan - "+DOCUMENT_TYPES[type]+" - "+crypto.randomUUID().slice(0,8)+".pdf",mimeType:"application/pdf",appProperties:{kind:docKind,type,key}};
    const boundary="asistan-"+crypto.randomUUID();
    const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`,file,`\r\n--${boundary}--\r\n`]);
    const item=documentRecord(await this.#request(uploads,"files",{uploadType:"multipart",ignoreDefaultVisibility:"true",fields},{method:"POST",headers:{"Content-Type":`multipart/related; boundary=${boundary}`},body}));
    if(!item)throw Error("Drive dosyasının kısıtlı paylaşımı doğrulanamadı. Drive’da paylaşımı kontrol et.");
    return item;
  }
  async openDocument(id){
    if(!ID.test(id))throw Error("Geçersiz dosya.");
    const item=documentRecord(await this.#request(drive,"files/"+encodeURIComponent(id),{fields}));
    if(!item)throw Error("Bu dosyanın sana ait, özel bir PDF olduğu doğrulanamadı.");
    return "https://drive.google.com/file/d/"+id+"/view";
  }
  async #owned(id){
    if(!ID.test(id))throw Error("Geçersiz dosya.");
    const item=record(await this.#request(drive,"files/"+encodeURIComponent(id),{fields}));
    if(!item)throw Error("Bu kayıt sana ait özel bir dosya olarak doğrulanamadı.");
    return item;
  }
  async #change(expected, getPatch){
    const current=await this.#owned(expected.id);
    if(JSON.stringify(current)!==JSON.stringify(expected))throw Error("Kayıt değişmiş. Önce listeyi yenile; eski bilgi üzerine yazılmadı.");
    const patch=getPatch(current);
    const saved=record(await this.#request(drive,"files/"+encodeURIComponent(current.id),{fields},{
      method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(patch)
    }));
    if(!saved)throw Error("Özel Drive kaydı doğrulanamadı. Listeyi yenile.");
    return saved;
  }
  async edit(expected,values){
    return this.#change(expected,old=>{
      if(old.archived)throw Error("Önce kaydı arşivden çıkar.");
      const appProperties=newProperties(values);
      return {name:TYPES[values.type]+" "+values.date+(old.hasPDF?".pdf":".json"),appProperties};
    });
  }
  async archive(expected, archived){
    return this.#change(expected,()=>({appProperties:{archived:archived?"1":"0",rev:crypto.randomUUID()}}));
  }
  async open(id){
    if(!(await this.#owned(id)).hasPDF)throw Error("Bu kayıtta PDF yok.");
    return "https://drive.google.com/file/d/"+id+"/view";
  }
}
