export const choices={homeRenewal:[["dask","DASK"],["home","Konut sigortası"],["mobile","Cep telefonu taahhüdü"],["internet","Ev interneti taahhüdü"],["lease","Kira sözleşmesi"],["other","Diğer"]],tireAction:[["purchase","Satın alma"],["fit","Takma"]],official:[["inspection","Muayene"],["traffic","Trafik sigortası"],["casco","Kasko"],["mtv","MTV"],["other","Diğer"]],tire:[["summer","Yazlık"],["winter","Kışlık"],["allseason","Dört mevsim"]],meter:[["electric","Elektrik (kWh)"],["water","Su (m³)"],["gas","Doğalgaz (m³)"]],cycle:[["monthly","Aylık"],["yearly","Yıllık"]]};
export const tireActionLabel=action=>choices.tireAction.find(([id])=>id===action)?.[1];
export function tireHistory(records,vehicle,category){
 const history=records.filter(r=>r.type==="tire"&&r.vehicle===vehicle&&r.category===category).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
 return {purchase:history.find(r=>r.tireAction==="purchase"),fitting:history.find(r=>r.tireAction==="fit"),history};
}
export const LEGACY_HOME_ID="asistan-eski-ev";
export const GENERAL_HOME_ID="asistan-genel";
export const generalHomeRecordTypes=["subscription","homeRenewal","payment","shopping"];
export const canPlaceInGeneral=r=>["subscription","shopping","payment"].includes(r.type)||(r.type==="homeRenewal"&&r.category==="mobile");
export const homeRecordTypes=["bill","subscription","homeRenewal","payment","item","homeService","meter","shopping"];
export const recordHomeId=r=>r.homeId??LEGACY_HOME_ID;
export function homeProfiles(rows){
 const homes=rows.filter(r=>r.type==="homeProfile");
 if(!homes.some(r=>r.id===LEGACY_HOME_ID))homes.unshift({id:LEGACY_HOME_ID,type:"homeProfile",name:"Eski ev"});
 return homes;
}
export const homeScopes=rows=>[...homeProfiles(rows),{id:GENERAL_HOME_ID,name:"Genel"}];
export const homeRecords=(rows,id)=>rows.filter(r=>homeRecordTypes.includes(r.type)&&recordHomeId(r)===id);
export function validateHomeLink(r,rows){
 if(homeRecordTypes.includes(r.type)&&r.homeId!==undefined&&r.homeId!==LEGACY_HOME_ID&&r.homeId!==GENERAL_HOME_ID&&!rows.some(h=>h.id===r.homeId&&h.type==="homeProfile"))throw Error("Bu kaydın evi bulunamadı.");
}
export const types={
homeProfile:{title:"Ev",fields:[["name","Ev adı","text",1],["archived","Arşivle (ana sayfada hatırlatma gösterme)","checkbox"]]},
vehicle:{title:"Araç",fields:[["name","Araç adı","text",1],["odometer","Başlangıç kilometresi","number",1],["kmDate","Kilometre kayıt tarihi","date"],["purchaseDate","Satın alma tarihi","date"]]},
mileage:{title:"Kilometre kayıtları",fields:[["vehicle","Araç","vehicle",1],["date","Tarih","date",1],["odometer","Kilometre","number",1],["name","Not","text"]]},
fuel:{title:"Yakıt",fields:[["vehicle","Araç","vehicle",1],["date","Tarih","date",1],["odometer","Kilometre","number",1],["liters","Litre","number",1],["amount","Toplam tutar (TL)","number",1],["full","Depo tamamen doldu","checkbox"],["order","Aynı gün ve km için dolum sırası (isteğe bağlı)","number"],["name","İstasyon","text"]]},
service:{title:"Araç bakımı",fields:[["vehicle","Araç","vehicle",1],["name","İşlem","text",1],["date","Tarih","date",1],["odometer","Kilometre","number",1],["amount","Tutar (TL)","number"],["due","Sonraki bakım tarihi","date"],["dueKm","Sonraki bakım kilometresi","number"]]},
carExpense:{title:"Araç gideri",fields:[["vehicle","Araç","vehicle",1],["name","Gider adı","text",1],["date","Tarih","date",1],["amount","Tutar (TL)","number",1],["due","Yenileme / son tarih","date"]]},
bill:{title:"Fatura",fields:[["name","Fatura türü","text",1],["date","Fatura tarihi","date",1],["amount","Tutar (TL)","number",1],["due","Son ödeme tarihi","date"],["paid","Ödendi","checkbox"]]},
subscription:{title:"Abonelik",fields:[["name","Abonelik adı","text",1],["amount","Ödeme tutarı (TL)","number",1],["due","Sonraki ödeme tarihi","date",1],["cycle","Ödeme sıklığı","cycle",1],["anchor","Ödeme günü (1–31, isteğe bağlı)","number"]]},
homeRenewal:{title:"Poliçe ve taahhüt",fields:[["category","Tür","homeRenewal",1],["name","Kısa ad","text",1],["due","Bitiş tarihi","date",1],["amount","Tutar (TL, isteğe bağlı)","number"],["detail","Not (isteğe bağlı)","text"]]},
item:{title:"Ev eşyası",fields:[["name","Eşya adı","text",1],["detail","Marka / model / seri numarası","text"],["date","Alış tarihi","date"],["amount","Alış fiyatı (TL)","number"],["due","Garanti bitişi","date"]]},
official:{title:"Muayene, sigorta ve MTV",fields:[["vehicle","Araç","vehicle",1],["category","İşlem türü","official",1],["date","İşlem tarihi","date",1],["amount","Tutar (TL)","number"],["due","Son tarih / yenileme","date"],["name","Açıklama","text"]]},
tire:{title:"Lastik geçmişi",fields:[["vehicle","Araç","vehicle",1],["category","Lastik türü","tire",1],["name","Marka / model / işlem","text",1],["date","Tarih","date",1],["odometer","Kilometre","number",1],["amount","Tutar (TL)","number"],["tireAction","Lastik işlemi","tireAction"]]},
meter:{title:"Sayaç okumaları",fields:[["category","Sayaç türü","meter",1],["name","Sayaç adı","text",1],["date","Okuma tarihi","date",1],["reading","Sayaç değeri","number",1]]},
payment:{title:"Abonelik ödeme geçmişi",fields:[["name","Abonelik","text",1],["date","Ödeme tarihi","date",1],["amount","Tutar (TL)","number",1],["period","Ödenen vade","date",1]]},
shopping:{title:"Alışveriş listesi",fields:[["name","İhtiyaç","text",1],["detail","Miktar / not","text"],["paid","Alındı","checkbox"]]},
homeService:{title:"Ev bakımı",fields:[["name","Bakım adı","text",1],["date","Son bakım tarihi","date"],["amount","Tutar (TL)","number"],["due","Sonraki bakım tarihi","date"]]}
};
for(const type of homeRecordTypes)types[type].fields.push(["homeId","Ev","homeLink"]);
export const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function validate(r,all=[]){
 if(!r||typeof r!=="object"||Array.isArray(r)||typeof r.id!=="string"||!r.id.trim()||r.id.length>512||!Object.hasOwn(types,r.type))throw Error("Geçersiz kayıt.");
 for(const [key,label,kind,required] of types[r.type].fields){
 const v=r[key];if(v===undefined||v===null||v===""){if(required&&!(r.type==="tire"&&r.tireAction&&["name","odometer"].includes(key)))throw Error(label+" zorunlu.");continue;}
 if(kind==="number"&&(typeof v!=="number"||!Number.isFinite(v)||v<0||v>1e12||(key==="liters"&&v<=0)))throw Error(label+" geçersiz.");
 if(kind==="date"&&!validDate(v))throw Error(label+" geçersiz.");
 if(kind==="checkbox"&&typeof v!=="boolean")throw Error(label+" geçersiz.");
 if(kind==="vehicle"&&!all.some(x=>x.type==="vehicle"&&x.id===v))throw Error("Araç bulunamadı.");
 if(Object.hasOwn(choices,kind)&&!choices[kind].some(([id])=>id===v))throw Error(label+" geçersiz.");
 if(key==="order"&&(!Number.isInteger(v)||v<1||v>9999))throw Error("Dolum sırası 1–9999 arasında tam sayı olmalı.");
 if(key==="anchor"&&(!Number.isInteger(v)||v<1||v>31))throw Error("Ödeme günü 1–31 arasında olmalı.");
 if(["odometer","dueKm"].includes(key)&&!Number.isInteger(v))throw Error(label+" tam sayı olmalı.");
 if(kind==="text"&&(typeof v!=="string"||v.length>500||!v.trim()))throw Error(label+" geçersiz.");
 }
 if(r.id===GENERAL_HOME_ID)throw Error("Genel için ayrı ev kaydı oluşturulamaz.");
 if(r.homeId===GENERAL_HOME_ID&&!canPlaceInGeneral(r))throw Error("Bu kayıt belirli bir eve ait olmalı.");
 if(r.id===LEGACY_HOME_ID&&r.type!=="homeProfile")throw Error("Ev kimliği geçersiz.");
 if(r.homeId!==undefined&&(!homeRecordTypes.includes(r.type)||typeof r.homeId!=="string"||!r.homeId.trim()||r.homeId.length>512))throw Error("Ev kimliği geçersiz.");
 if(r.type==="service"&&r.dueKm!==undefined&&r.dueKm<r.odometer)throw Error("Sonraki bakım kilometresi mevcut kilometreden küçük olamaz.");
 if(r.date&&r.due&&r.due<r.date&&["service","official","homeService","item"].includes(r.type))throw Error("Sonraki tarih işlem tarihinden önce olamaz.");
 if(r.attachment!==undefined)validateAttachment(r.attachment,r.type);
 if(r.undo!==undefined)validatePaymentUndo(r);
 return r;
}
export function backupRecords(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.records)||raw.records.length>50000)throw Error("Yedek biçimi desteklenmiyor.");
 checkStorageSize(raw.records);
 const ids=new Set();for(const r of raw.records){validate(r,raw.records);validateHomeLink(r,raw.records);if(ids.has(r.id))throw Error("Tekrarlı kayıt kimliği.");ids.add(r.id);}
 return raw.records.map(r=>Object.fromEntries([["id",r.id],["type",r.type],...types[r.type].fields.filter(([k])=>Object.hasOwn(r,k)&&r[k]!==null&&r[k]!=="").map(([k])=>[k,r[k]]),...(r.attachment?[["attachment",{name:r.attachment.name,mime:r.attachment.mime,data:r.attachment.data}]]:[]),...(r.undo?[["undo",subscriptionSnapshot(r.undo)]]:[])]));
}
export function mileageConflicts(records){
 const groups=new Map(),bad=new Set();
 for(const r of records){if(!r.vehicle||!r.date||!Number.isFinite(r.odometer))continue;if(!groups.has(r.vehicle))groups.set(r.vehicle,[]);groups.get(r.vehicle).push(r);}
 for(const [id,rs] of groups){rs.sort((a,b)=>a.date.localeCompare(b.date)||a.odometer-b.odometer);let max=-1;for(const r of rs){if(r.odometer<max)bad.add(id);max=Math.max(max,r.odometer);}}
 return [...bad];
}
export function fuelAmbiguity(records,vehicle){
 const groups=new Map();for(const r of records.filter(r=>r.type==="fuel"&&r.vehicle===vehicle)){const key=r.date+":"+r.odometer;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
 return [...groups.values()].filter(g=>g.length>1&&g.some(r=>r.full)&&(!g.every(r=>Number.isInteger(r.order)&&r.order>0)||new Set(g.map(r=>r.order)).size!==g.length)).length;
}
export function fuelIntervals(records,vehicle){
 // A contradictory mileage history makes every interval for this vehicle untrustworthy.
 if(mileageConflicts(records).includes(vehicle))return [];
 const rows=records.filter(r=>r.type==="fuel"&&r.vehicle===vehicle).sort((a,b)=>a.odometer-b.odometer||a.date.localeCompare(b.date)||(a.order??0)-(b.order??0));
 let base=null,liters=0,cost=0;const intervals=[];
 for(let i=0;i<rows.length;){
  let j=i+1;while(j<rows.length&&rows[j].date===rows[i].date&&rows[j].odometer===rows[i].odometer)j++;
  const group=rows.slice(i,j);i=j;
  if(group.length>1&&group.some(r=>r.full)&&(!group.every(r=>Number.isInteger(r.order)&&r.order>0)||new Set(group.map(r=>r.order)).size!==group.length)){base=null;liters=0;cost=0;continue;}
  for(const r of group){if(base){liters+=r.liters;cost+=r.amount;}if(r.full){if(base&&r.odometer===base.odometer)continue;if(base&&r.odometer>base.odometer){const km=r.odometer-base.odometer;intervals.push({from:base.date,to:r.date,km,liters,cost,per100:liters*100/km,costPerKm:cost/km});}base=r;liters=0;cost=0;}}
 }
 return intervals;
}
export function consumption(records,vehicle){
 const result=fuelIntervals(records,vehicle).reduce((s,r)=>({km:s.km+r.km,liters:s.liters+r.liters,cost:s.cost+r.cost}),{km:0,liters:0,cost:0});
 return result.km?{km:result.km,liters:result.liters,per100:result.liters*100/result.km,costPerKm:result.cost/result.km}:null;
}
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
export function monthly(records,keys,month){return records.filter(r=>keys.includes(r.type)&&r.date?.startsWith(month)).reduce((s,r)=>s+(r.amount||0),0);}

export const carCostTypes=["fuel","service","carExpense","official","tire"];
export const homeCostTypes=["bill","item","homeService","payment"];
export function nextDue(due,cycle,anchor=Number(due.slice(8))){
 if(!validDate(due)||!["monthly","yearly"].includes(cycle)||!Number.isInteger(anchor)||anchor<1||anchor>31)throw Error("Geçersiz vade.");
 const [y,m]=due.split("-").map(Number),next=new Date(Date.UTC(y,m-1+(cycle==="monthly"?1:12),1));
 const year=next.getUTCFullYear(),month=next.getUTCMonth(),last=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 return new Date(Date.UTC(year,month,Math.min(anchor,last))).toISOString().slice(0,10);
}
export function paySubscription(s,date){
 if(s.type!=="subscription"||!validDate(date))throw Error("Geçersiz ödeme.");
 validate(s);
 const anchor=s.anchor??Number(s.due.slice(8));
 const payment={id:"payment:"+s.id+":"+s.due,type:"payment",name:s.name,date,amount:s.amount,period:s.due,...(s.homeId===undefined?{}:{homeId:s.homeId}),undo:subscriptionSnapshot(s)};
 return {payment,next:{...s,anchor,due:nextDue(s.due,s.cycle,anchor)}};
}
export function latestKm(records,id){return records.reduce((max,r)=>r.id===id||r.vehicle===id?Math.max(max,r.odometer||0):max,0);}
export function reminderCalendarUrl(r,includeName=false){
 if(!validDate(r?.due)||!Object.hasOwn(types,r.type))return null;
 const start=new Date(r.due);start.setUTCDate(start.getUTCDate()+1);
 const next=start.toISOString().slice(0,10);if(!validDate(next))return null;
 const category=choices[r.type]?.find(([id])=>id===r.category)?.[1];
 const label=category||types[r.type].title;
 const name=includeName&&typeof r.name==="string"?r.name.trim().slice(0,80):"";
 const url=new URL("https://calendar.google.com/calendar/render");
 url.search=new URLSearchParams({action:"TEMPLATE",text:"Hatırlatma: "+label+(name?" · "+name:""),dates:[r.due,next].map(s=>s.replaceAll("-","")).join("/")});
 return url.href;
}
export function reminders(records,date=today()){
 const groups=new Map(),others=[];
 const archives=new Set(records.filter(r=>r.type==="homeProfile"&&r.archived).map(r=>r.id));
 for(const r of records){
  if(homeRecordTypes.includes(r.type)&&archives.has(recordHomeId(r)))continue;
  if(["service","homeService","official"].includes(r.type)){
   const key=JSON.stringify([r.type,r.type==="homeService"?recordHomeId(r):r.vehicle||"",r.category||r.name?.trim().toLocaleLowerCase("tr-TR")||""]);
   const old=groups.get(key);
   if(!old||(r.date||"")>(old.date||"")||(r.date===old.date&&(r.odometer||0)>(old.odometer||0)))groups.set(key,r);
  }else others.push(r);
 }
 return [...others,...groups.values()].filter(r=>!r.paid&&(r.due||r.dueKm!==undefined)).map(r=>{
  const days=r.due?Math.round((Date.parse(r.due)-Date.parse(date))/86400000):null;
  const km=r.dueKm!==undefined?r.dueKm-latestKm(records,r.vehicle):null;
  const urgent=(days!==null&&days<=0)||(km!==null&&km<=0);
  const soon=urgent||(days!==null&&days<=30)||(km!==null&&km<=1000);
  return {r,days,km,urgent,soon};
 }).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||Number(b.soon)-Number(a.soon)||(a.days??Infinity)-(b.days??Infinity)||(a.km??Infinity)-(b.km??Infinity));
}
export function meterSummary(records){
 const groups=new Map();for(const r of records.filter(r=>r.type==="meter")){const key=JSON.stringify([r.category,r.name.trim().toLocaleLowerCase("tr-TR")]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
 return [...groups.values()].map(group=>{group.sort((a,b)=>b.date.localeCompare(a.date));const [last,prev]=group;return {name:last.name,category:last.category,date:last.date,previous:prev?.date,usage:prev&&last.date>prev.date&&last.reading>=prev.reading?last.reading-prev.reading:null};});
}
export function tripCost(km,per100,price){if(![km,per100,price].every(x=>Number.isFinite(x)&&x>=0))throw Error("Geçersiz yol bilgisi.");const liters=km*per100/100;return {liters,cost:liters*price};}
export function annualSeries(records,keys,year){return Array.from({length:12},(_,i)=>monthly(records,keys,year+"-"+String(i+1).padStart(2,"0")));}

export const attachmentTypes=["bill","item","homeService","service","official","carExpense","tire"];
export const documentMimes={"image/png":"png","image/jpeg":"jpg","image/webp":"webp","application/pdf":"pdf"};
export function validateAttachment(a,type){
 if(!attachmentTypes.includes(type)||!a||typeof a!=="object"||typeof a.name!=="string"||!a.name.trim()||a.name.length>200||/[\\/\u0000-\u001f\u007f]/.test(a.name)||!Object.hasOwn(documentMimes,a.mime)||typeof a.data!=="string"||a.data.length>1398104||a.data.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(a.data))throw Error("Belge geçersiz veya 1 MiB sınırını aşıyor.");
 const prefixes={"image/png":"iVBORw0KGgo","image/jpeg":"/9j/","image/webp":"UklGR","application/pdf":"JVBERi0"};
 if(!a.data.startsWith(prefixes[a.mime]))throw Error("Belge türü ile içeriği uyuşmuyor.");
}
export function checkStorageSize(rows){if(JSON.stringify(rows).length>5000000)throw Error("Yerel kayıt/yedek sınırı doldu. Önce yedek alın ve gereksiz belgeleri kaldırın.");}
export function recordMatches(r,query="",month="",vehicleName=""){
 if(month&&r.date&&!r.date.startsWith(month))return false;
 if(month&&!r.date)return false;
 const hay=[r.name,r.detail,r.date,r.due,r.amount,r.odometer,tireActionLabel(r.tireAction),vehicleName,types[r.type]?.title,choices[types[r.type]?.fields.find(([k])=>k==="category")?.[2]]?.find(([id])=>id===r.category)?.[1]].filter(x=>x!==undefined).join(" ").toLocaleLowerCase("tr-TR");
 return query.trim().toLocaleLowerCase("tr-TR").split(/\s+/).every(x=>hay.includes(x));
}
export function costBreakdown(records,keys,month){return keys.map(type=>({type,amount:monthly(records,[type],month)}));}

export function sameRecord(a,b){
 if(a===b)return true;
 if(!a||!b)return false;
 const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 return canonical(a)===canonical(b);
}
export function verifyExpected(current,expected){
 if(!sameRecord(current,expected))throw Error("Kayıt başka bir sekmede değiştirildi veya silindi. Ekranı yenileyip tekrar deneyin.");
}
export function verifySnapshot(current,expected){
 if(current.length!==expected.length)throw Error("Yedekleme sırasında kayıtlar değişti. Tekrar deneyin.");
 const byId=new Map(current.map(r=>[r.id,r]));
 for(const r of expected)verifyExpected(byId.get(r.id),r);
}
export function validateMileage(r,all){
 if(!r.vehicle||r.odometer===undefined||!r.date)return;
 const others=all.filter(x=>x.id!==r.id&&x.vehicle===r.vehicle&&x.date&&typeof x.odometer==="number");
 if(others.some(x=>(x.date<r.date&&x.odometer>r.odometer)||(x.date>r.date&&x.odometer<r.odometer)))throw Error("Kilometre, önceki veya sonraki tarihli kayıtlarla uyuşmuyor. Tarih ve kilometreyi kontrol edin.");
}
export function reminderStatus(entry){
 const parts=[];
 if(entry.days!==null)parts.push(entry.days===0?"Bugün":entry.days<0?(-entry.days)+" gün gecikti":entry.days+" gün kaldı");
 if(entry.km!==null)parts.push(entry.km===0?"Bakım kilometresi geldi":entry.km<0?(-entry.km)+" km geçti":entry.km+" km kaldı");
 return parts.join(" · ");
}

export function csvCell(value){
 let s=value===undefined||value===null?"":typeof value==="number"?String(value).replace(".",","):String(value);
 if(typeof value==="string"&&/^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
export function recordsCsv(records,all=records){
 const header=["Kayıt türü","Ad","Araç","Tarih","Tutar (TL)","Kilometre","Litre","Son tarih","Sonraki bakım km","Kategori","Durum","Tam depo","Dolum sırası","Ödeme sıklığı","Ödenen vade","Sayaç değeri","Not","Belge adı","Kayıt kimliği","Lastik işlemi"];
 const vehicleNames=new Map(all.filter(r=>r.type==="vehicle").map(r=>[r.id,r.name]));
 const rows=records.map(r=>{const categoryKind=types[r.type]?.fields.find(([k])=>k==="category")?.[2];return [types[r.type]?.title||r.type,r.name,vehicleNames.get(r.vehicle)||"",r.date,r.amount,r.odometer,r.liters,r.due,r.dueKm,choices[categoryKind]?.find(([id])=>id===r.category)?.[1],typeof r.paid==="boolean"?(r.paid?"Evet":"Hayır"):"",typeof r.full==="boolean"?(r.full?"Evet":"Hayır"):"",r.order,choices.cycle.find(([id])=>id===r.cycle)?.[1],r.period,r.reading,r.detail,r.attachment?.name,r.id,tireActionLabel(r.tireAction)];});
 return "\uFEFF"+[header,...rows].map(row=>row.map(csvCell).join(";")).join("\r\n")+"\r\n";
}
export function latestFuelPrice(records,vehicle){
 const rows=records.filter(x=>x.type==="fuel"&&x.vehicle===vehicle&&x.liters>0).sort((a,b)=>b.date.localeCompare(a.date)||b.odometer-a.odometer);
 if(!rows.length)return null;
 const latest=rows[0],group=rows.filter(r=>r.date===latest.date&&r.odometer===latest.odometer);
 if(group.length>1){
  if(!group.every(r=>Number.isInteger(r.order)&&r.order>0)||new Set(group.map(r=>r.order)).size!==group.length)return null;
  group.sort((a,b)=>b.order-a.order);
 }
 return group[0].amount/group[0].liters;
}

export function mergeBackup(current,incoming){
 const checked=backupRecords({version:1,records:incoming}),map=new Map(current.map(r=>[r.id,r]));
 let added=0,unchanged=0,conflicts=0;
 for(const r of checked){if(!map.has(r.id)){map.set(r.id,r);added++;}else if(sameRecord(map.get(r.id),r)){unchanged++;}else conflicts++;}
 const records=backupRecords({version:1,records:[...map.values()]});
 return {records,added,unchanged,conflicts,mileageConflicts:mileageConflicts(records)};
}
export function backupSummary(records){
 let bytes=0;for(const char of JSON.stringify({version:1,records})){const cp=char.codePointAt(0);bytes+=cp<=127?1:cp<=2047?2:cp<=65535?3:4;}
 return {count:records.length,vehicles:records.filter(r=>r.type==="vehicle").length,documents:records.filter(r=>r.attachment).length,bytes};
}

function subscriptionSnapshot(s){return Object.fromEntries([["id",s.id],["type",s.type],...types.subscription.fields.filter(([k])=>s[k]!==undefined&&s[k]!==null&&s[k]!=="").map(([k])=>[k,s[k]])]);}
export function validatePaymentUndo(p){
 const s=p.undo;
 if(p.type!=="payment"||!s||typeof s!=="object"||s.type!=="subscription"||!sameRecord(s,subscriptionSnapshot(s)))throw Error("Ödeme geri alma bilgisi geçersiz.");
 validate(s);
 if(p.id!=="payment:"+s.id+":"+s.due||p.name!==s.name||p.period!==s.due||p.amount!==s.amount||p.homeId!==s.homeId)throw Error("Ödeme geri alma bilgisi kayıtla uyuşmuyor.");
}
export function subscriptionScopeUpdates(previous,next,records){
 if(previous?.type!=="subscription"||next.type!=="subscription"||recordHomeId(previous)===recordHomeId(next))return [];
 const scope=r=>{const updated={...r};if(next.homeId===undefined)delete updated.homeId;else updated.homeId=next.homeId;return updated;};
 return records.filter(p=>p.type==="payment"&&p.undo?.id===previous.id).map(p=>({...scope(p),undo:scope(p.undo)}));
}
export function undoPaymentPlan(p,records){
 if(!p?.undo)throw Error("Bu eski ödeme için geri alma bilgisi yok.");
 validate(p,records);
 verifyExpected(records.find(x=>x.id===p.id),p);
 const {next}=paySubscription(p.undo,p.date);
 const current=records.find(x=>x.id===p.undo.id);
 if(!sameRecord(current,next))throw Error("Abonelik değişmiş veya sonraki ödeme yapılmış. Otomatik geri alınamaz.");
 if(records.some(x=>x.type==="payment"&&x.id!==p.id&&x.undo?.id===p.undo.id&&x.period>=p.period))throw Error("Sonraki ödeme kaydı var.");
 return {subscription:subscriptionSnapshot(p.undo),paymentId:p.id};
}
export function canUndoPayment(p,records){try{undoPaymentPlan(p,records);return true;}catch{return false;}}
