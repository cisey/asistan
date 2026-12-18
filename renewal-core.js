export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
export const MAX_PDF = 12 * 1024 * 1024;
export const TYPES = Object.freeze({traffic:"Trafik sigortası",casco:"Kasko",dask:"DASK",home:"Konut sigortası",phone:"Cep telefonu taahhüdü",internet:"Ev interneti taahhüdü"});
const LABELS = /(?:poli[cç]e\s+)?biti[sş](?:\s+tarihi)?|(?:teminat|sigorta|taahh[uü]t)\s+sonu|ge[cç]erlilik\s+sonu|sona\s+erme\s+tarihi|vade\s+(?:sonu|biti[sş]i)/giu;
export function dateValid(s) {
  if(!/^20\d{2}-\d\d-\d\d$/.test(s)) return false;
  const d=new Date(s+"T00:00:00Z");return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
export function proposedDate(text) {
  const input = String(text).normalize("NFC").toLocaleLowerCase("tr-TR").replace(/\s+/gu," ").slice(0,300000);
  const found = new Set();
  for(const label of input.matchAll(LABELS)) {
    const after=input.slice(label.index+label[0].length);
    // Only an explicitly labelled, immediately following date is trusted as a suggestion.
    const m=/^\s*[:：-]?\s*(?:(20\d\d)[./-](\d{1,2})[./-](\d{1,2})|(\d{1,2})[./-](\d{1,2})[./-](20\d\d))(?!\d)/u.exec(after);
    if(!m) continue;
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
const fields="id,mimeType,ownedByMe,shared,appProperties";
export class DriveError extends Error {
  constructor(status){super(status===401?"Google oturumu sona erdi. Yeniden bağlan.":status===403?"Google erişim izni vermedi veya kullanım sınırı doldu.":status===404?"Dosya bulunamadı veya erişim izni yok.":"Google Drive işlemi tamamlanamadı. Sonucu listeyi yenileyerek kontrol et.");this.status=status;}
}
function record(file){
  const p=file?.appProperties;
  if(!file||!ID.test(file.id||"")||file.ownedByMe!==true||file.shared!==false||(file.mimeType!=="application/pdf"&&file.mimeType!=="application/json")||
     p?.kind!==prop||!Object.hasOwn(TYPES,p.type||"")||!dateValid(p.end))return null;
  return {id:file.id,hasPDF:file.mimeType==="application/pdf",type:p.type,date:p.end,label:typeof p.label==="string"?p.label.slice(0,35):""};
}
export class PrivateDrive {
  #token;
  constructor(token){if(!token)throw Error("Google Drive’a bağlan.");this.#token=token;}
  clear(){this.#token="";}
  async #request(base,path,query={},init={}){
    if(!this.#token)throw new DriveError(401);
    const u=new URL(path,base);u.search=new URLSearchParams(query);
    const r=await fetch(u,{...init,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(30000),headers:{...init.headers,Authorization:"Bearer "+this.#token}});
    if(!r.ok)throw new DriveError(r.status);
    return r.json();
  }
  async account(){
    const {user}=await this.#request(drive,"about",{fields:"user(emailAddress)"});
    if(typeof user?.emailAddress!=="string"||!user.emailAddress.includes("@"))throw Error("Google hesabı doğrulanamadı.");
    return user.emailAddress;
  }
  async list(){
    const items=[],seen=new Set();let pageToken="";
    do{
      const r=await this.#request(drive,"files",{q:`trashed = false and 'me' in owners and appProperties has { key='kind' and value='${prop}' }`,spaces:"drive",corpora:"user",pageSize:100,fields:"nextPageToken,files("+fields+")",...(pageToken?{pageToken}:{})});
      if(!Array.isArray(r.files))throw Error("Drive listesi doğrulanamadı.");
      for(const f of r.files){const item=record(f);if(item)items.push(item);}
      pageToken=r.nextPageToken||"";
      if(pageToken&&(typeof pageToken!=="string"||seen.has(pageToken)||seen.size>=100))throw Error("Drive listesi tamamlanamadı.");
      if(pageToken)seen.add(pageToken);
    }while(pageToken);
    return items.sort((a,b)=>a.date.localeCompare(b.date));
  }
  async save({type,date,label="",file}){
    if(!Object.hasOwn(TYPES,type)||!dateValid(date))throw Error("Tür ve bitiş tarihi gerekli.");
    if(file)await checkPdf(file);
    const note=Array.from(String(label).trim().slice(0,35)).slice(0,30).join("");
    const mime=file?"application/pdf":"application/json";
    const meta={name:TYPES[type]+" "+date+(file?".pdf":".json"),mimeType:mime,appProperties:{kind:prop,type,end:date,label:note}};
    const boundary="asistan-"+crypto.randomUUID();
    const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`,file||"{}",`\r\n--${boundary}--\r\n`]);
    const result=record(await this.#request(uploads,"files",{uploadType:"multipart",ignoreDefaultVisibility:"true",fields},{method:"POST",headers:{"Content-Type":`multipart/related; boundary=${boundary}`},body}));
    if(!result)throw Error("Drive kaydının özel olduğu doğrulanamadı; Drive paylaşım ayarını kontrol et.");
    return result;
  }
  async open(id){
    if(!ID.test(id))throw Error("Geçersiz dosya.");
    const item=record(await this.#request(drive,"files/"+encodeURIComponent(id),{fields}));
    if(!item?.hasPDF)throw Error("Bu PDF’nin sana ait özel bir dosya olduğu doğrulanamadı.");
    return "https://drive.google.com/file/d/"+id+"/view";
  }
}
