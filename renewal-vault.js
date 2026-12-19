import {DOCUMENT_TYPES,checkPdf,dateValid,documentKey} from "./renewal-core.js?v=6";
import {readPDFDate} from "./pdf-date.js?v=5";

import {homeProfiles, recordHomeId} from "./model.js?v=23";

const typeFor=r=>r.type==="vehicle"?"inspectionReport":r.type==="official"&&["traffic","casco"].includes(r.category)?r.category:r.type==="homeRenewal"?({dask:"dask",home:"home",mobile:"phone",internet:"internet"})[r.category]:null;
const fmt=date=>date.split("-").reverse().join(".");
const element=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
export function setupVault({status,handle}){
  const $=id=>document.getElementById(id),section=$("vault"),entry=$("vault-entry"),select=$("vault-row"),file=$("vault-file"),save=$("vault-save"),datePanel=$("vault-date-entry"),date=$("vault-date"),apply=$("vault-apply"),note=$("vault-suggestion"),list=$("vault-list");
  let names=new Map(),conn,db,epoch=0,request=0,items=new Map(),selected,pdf,saving=false,applying=false,held=null;
  function controls(){
    select.disabled=saving||applying;
    file.disabled=!selected||saving||applying||!!held;
    save.disabled=!pdf||!selected||saving||applying||!!held;
    apply.disabled=!selected||!dateValid(date.value)||saving||applying;
  }
  function resetFile(){
    request++;pdf=null;file.value="";date.value="";datePanel.hidden=true;note.textContent="";controls();
  }
  function close(){
    epoch++;conn=null;items=new Map();selected=null;saving=false;applying=false;held=null;resetFile();
    section.hidden=true;select.replaceChildren();list.replaceChildren();
  }
  function label(r){return DOCUMENT_TYPES[typeFor(r)]+(r.name?" · "+r.name:"")+(r.type==="homeRenewal"&&names.has(recordHomeId(r))?" · "+names.get(recordHomeId(r)):"");}
  async function loadLocal(gen){
    try{
      db=await import("./db.js?v=23");
      const rows=await db.all(),next=new Map();
      for(const r of rows){if(typeFor(r))next.set(await documentKey(r.id),r);}
      if(gen!==epoch)return;
      const target=new URLSearchParams(location.hash.slice(1)).get("ekspertiz");
      const requested=target?await documentKey(target):"";
      if(gen!==epoch)return;
      const retained=select.value||requested;items=next;names=new Map(homeProfiles(rows).map(h=>[h.id,h.name]));
      select.replaceChildren(new Option("Yerel kayıt seç…",""));
      for(const [key,r] of items)select.add(new Option(label(r),key));
      select.value=items.has(retained)?retained:"";selected=items.get(select.value);
      entry.hidden=!items.size;
      if(!items.size)status("Bu cihazda uygun yerel kayıt yok. Drive’daki mevcut belgelerini yine açabilirsin.");
    }catch{
      if(gen===epoch){entry.hidden=true;status("Yerel kayıtlar okunamadı. Drive’daki mevcut belgelerini yine açabilirsin.");}
    }
    controls();
  }
  async function loadDocs(gen){
    const current=conn;
    list.replaceChildren(element("p","Belgeler yükleniyor…"));
    try{
      const documents=await current.documents();if(gen!==epoch)return;
      list.replaceChildren();
      if(!documents.length){list.append(element("p","Henüz belge yok."));return;}
      const counts=new Map();
      for(const doc of documents){
        const local=items.get(doc.key),num=(counts.get(doc.key)||0)+1;counts.set(doc.key,num);
        const article=element("article","");article.className="renewal-row";
        article.append(element("h4",local?label(local):DOCUMENT_TYPES[doc.type]),element("p",local?"Belge "+num+(local.due?" · Yerel bitiş: "+fmt(local.due):""):"Bu kayıt bu cihazda yok. PDF yine Drive’da açılabilir."));
        const button=element("button","PDF bağlantısını doğrula");button.type="button";
        button.onclick=async()=>{
          button.disabled=true;
          try{
            const href=await current.openDocument(doc.id);if(gen!==epoch)return;
            const link=element("a","PDF’yi Drive’da aç");link.href=href;link.target="_blank";link.rel="noopener noreferrer";
            button.replaceWith(link);link.focus();
          }catch(error){if(gen===epoch)handle(error);}
          finally{button.disabled=false;}
        };
        article.append(button);list.append(article);
      }
    }catch(error){if(gen===epoch){list.replaceChildren();handle(error);}}
  }
  select.onchange=()=>{selected=items.get(select.value);resetFile();};
  date.oninput=controls;
  file.onchange=async()=>{
    const job=++request,gen=epoch,picked=file.files[0];
    pdf=null;date.value="";datePanel.hidden=true;note.textContent="";controls();
    if(!selected||!picked||held)return;
    try{await checkPdf(picked);}catch(error){if(gen===epoch&&job===request){note.textContent=error.message;file.value="";}return;}
    if(gen!==epoch||job!==request)return;
    pdf=picked;controls();
    if(typeFor(selected)==="inspectionReport"){note.textContent="Ekspertiz PDF’si hazır. Yerel araç veya kilometre tarihi değiştirilmez.";return;}
    note.textContent="PDF’de bitiş tarihi aranıyor…";
    let result="";
    try{result=await readPDFDate(picked,()=>job===request&&gen===epoch);}catch{}
    if(gen!==epoch||job!==request)return;
    datePanel.hidden=false;
    date.value=result;
    note.textContent=(result?"Önerilen bitiş: "+fmt(result)+". Belgeden kontrol et.":"Tek ve açık bir tarih bulunamadı; istersen elle gir.")+
      (selected?.due?" Mevcut yerel tarih: "+fmt(selected.due)+".":"");
    controls();
  };
  apply.onclick=async()=>{
    const gen=epoch,snapshot=selected,chosen=date.value,key=select.value;
    if(!snapshot||typeFor(snapshot)==="inspectionReport"||!dateValid(chosen)||applying||saving||!db)return;
    if(!window.confirm("Yerel kayıttaki bitiş tarihi "+fmt(chosen)+" olarak değişsin mi?"))return;
    applying=true;controls();
    try{
      await db.put({...snapshot,due:chosen},snapshot);
      if(gen!==epoch)return;
      selected={...snapshot,due:chosen};items.set(key,selected);note.textContent="Yerel bitiş tarihi "+fmt(chosen)+" olarak kaydedildi.";datePanel.hidden=true;
      await loadDocs(gen);
    }catch(error){if(gen===epoch)note.textContent=error.message+" Gerekiyorsa Araç veya Ev bölümünden düzenle.";}
    finally{if(gen===epoch){applying=false;controls();}}
  };
  save.onclick=async()=>{
    const gen=epoch,current=conn,doc=pdf,r=selected,key=select.value;
    if(!current||!doc||!r||!key||applying||saving||held)return;
    saving=true;controls();status("PDF Google Drive’a kaydediliyor…");
    try{
      await current.saveDocument({type:typeFor(r),key,file:doc});
      if(gen!==epoch)return;
      pdf=null;file.value="";
      status("PDF özel Drive dosyası olarak kaydedildi. Yerel tarih otomatik değiştirilmedi.");
      await loadDocs(gen);
    }catch(error){
      if(gen===epoch){held=true;handle(error);if(gen===epoch)note.textContent="Tekrar yüklemeden önce bağlantıyı kesip geri bağlanarak Drive listesini kontrol et.";}
    }finally{if(gen===epoch){saving=false;controls();}}
  };
  return {get busy(){return saving||applying;},close,async refresh(){
    if(!conn||saving||applying)return;const gen=epoch;await loadLocal(gen);if(gen===epoch)await loadDocs(gen);
  },async open(connection){
    close();
    conn=connection;const gen=epoch;entry.hidden=true;section.hidden=false;
    await loadLocal(gen);if(gen===epoch)await loadDocs(gen);
  }};
}
