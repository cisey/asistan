export const types={
vehicle:{title:"Araç",fields:[["name","Araç adı","text",1],["odometer","Başlangıç kilometresi","number",1]]},
fuel:{title:"Yakıt",fields:[["vehicle","Araç","vehicle",1],["date","Tarih","date",1],["odometer","Kilometre","number",1],["liters","Litre","number",1],["amount","Toplam tutar (TL)","number",1],["full","Depo tamamen doldu","checkbox"],["name","İstasyon","text"]]},
service:{title:"Araç bakımı",fields:[["vehicle","Araç","vehicle",1],["name","İşlem","text",1],["date","Tarih","date",1],["odometer","Kilometre","number",1],["amount","Tutar (TL)","number"],["due","Sonraki bakım tarihi","date"],["dueKm","Sonraki bakım kilometresi","number"]]},
carExpense:{title:"Araç gideri",fields:[["vehicle","Araç","vehicle",1],["name","Gider adı","text",1],["date","Tarih","date",1],["amount","Tutar (TL)","number",1],["due","Yenileme / son tarih","date"]]},
bill:{title:"Fatura",fields:[["name","Fatura türü","text",1],["date","Fatura tarihi","date",1],["amount","Tutar (TL)","number",1],["due","Son ödeme tarihi","date"],["paid","Ödendi","checkbox"]]},
subscription:{title:"Abonelik",fields:[["name","Abonelik adı","text",1],["amount","Ödeme tutarı (TL)","number",1],["due","Sonraki ödeme tarihi","date",1],["cycle","Ödeme sıklığı","cycle",1]]},
item:{title:"Ev eşyası",fields:[["name","Eşya adı","text",1],["detail","Marka / model / seri numarası","text"],["date","Alış tarihi","date"],["amount","Alış fiyatı (TL)","number"],["due","Garanti bitişi","date"]]},
homeService:{title:"Ev bakımı",fields:[["name","Bakım adı","text",1],["date","Son bakım tarihi","date"],["amount","Tutar (TL)","number"],["due","Sonraki bakım tarihi","date"]]}
};
export const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function validate(r,all=[]){
 if(!r||typeof r!=="object"||typeof r.id!=="string"||!r.id||!Object.hasOwn(types,r.type))throw Error("Geçersiz kayıt.");
 for(const [key,label,kind,required] of types[r.type].fields){
 const v=r[key];if(v===undefined||v===null||v===""){if(required)throw Error(label+" zorunlu.");continue;}
 if(kind==="number"&&(typeof v!=="number"||!Number.isFinite(v)||v<0||v>1e12||(key==="liters"&&v<=0)))throw Error(label+" geçersiz.");
 if(kind==="date"&&!validDate(v))throw Error(label+" geçersiz.");
 if(kind==="checkbox"&&typeof v!=="boolean")throw Error(label+" geçersiz.");
 if(kind==="vehicle"&&!all.some(x=>x.type==="vehicle"&&x.id===v))throw Error("Araç bulunamadı.");
 if(kind==="cycle"&&!["monthly","yearly"].includes(v))throw Error("Ödeme sıklığı geçersiz.");
 if(kind==="text"&&(typeof v!=="string"||v.length>500||!v.trim()))throw Error(label+" geçersiz.");
 }
 return r;
}
export function backupRecords(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.records)||raw.records.length>50000)throw Error("Yedek biçimi desteklenmiyor.");
 const ids=new Set();for(const r of raw.records){validate(r,raw.records);if(ids.has(r.id))throw Error("Tekrarlı kayıt kimliği.");ids.add(r.id);}
 return raw.records.map(r=>Object.fromEntries([["id",r.id],["type",r.type],...types[r.type].fields.filter(([k])=>Object.hasOwn(r,k)).map(([k])=>[k,r[k]])]));
}
export function consumption(records,vehicle){
 const rows=records.filter(r=>r.type==="fuel"&&r.vehicle===vehicle).sort((a,b)=>a.odometer-b.odometer||a.date.localeCompare(b.date));
 let base=null,liters=0,cost=0,km=0,total=0,totalCost=0;
 for(const r of rows){
 if(base!==null){liters+=r.liters;cost+=r.amount;}
 if(r.full){if(base!==null&&r.odometer>base){km+=r.odometer-base;total+=liters;totalCost+=cost;}base=r.odometer;liters=0;cost=0;}
 }
 return km?{km,liters:total,per100:total/km*100,costPerKm:totalCost/km}:null;
}
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
export function monthly(records,keys,month){return records.filter(r=>keys.includes(r.type)&&r.date?.startsWith(month)).reduce((s,r)=>s+(r.amount||0),0);}
