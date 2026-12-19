import { OAUTH } from "./renewal-config.js?v=4";
import { DRIVE_SCOPE, TYPES, PrivateDrive, addDays, localDate, calendarLink, checkPdf, dateValid, isCommitment, renewalTiming } from "./renewal-core.js?v=6";
import {readPDFDate} from "./pdf-date.js?v=5";
import {initDemo,samplePDF} from "./renewal-demo.js?v=5";
import {setupDriveBackup} from "./drive-backup.js?v=2";
import { setupVault } from "./renewal-vault.js?v=6";
const $=id=>document.getElementById(id);
const status=message=>{$("renewal-status").textContent=message;};
const el=(name,text)=>{const n=document.createElement(name);if(text)n.textContent=text;return n;};
const form=$("renewal-form"),type=$("renewal-type"),label=$("renewal-label"),file=$("renewal-pdf"),date=$("renewal-end"),confirmed=$("renewal-confirm");
const edit=$("renewal-editor"),editForm=$("edit-form"),editType=$("edit-type"),editSave=$("edit-save");
let editing, editingBusy=false, archiveBusy=false, automaticDate="";
for(const [key,title] of Object.entries(TYPES)){const option=el("option",title);option.value=key;type.append(option);editType.append(option.cloneNode(true));}
function offer(prefix){$(prefix+"-offer").hidden=!isCommitment($(prefix+"-type").value);}
function fields(prefix){return {operator:$(prefix+"-operator").value,plan:$(prefix+"-plan").value,fee:$(prefix+"-fee").value};}
type.onchange=()=>offer("renewal");editType.onchange=()=>offer("edit");
const configReady=Boolean(isSecureContext && location.origin===OAUTH.origin && /^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(OAUTH.clientId));
const pilot=OAUTH.acceptanceOnly!==false;
const documentsOnly=OAUTH.documentsOnly===true&&!pilot;
let vault,driveBackup;
const sampleLabel="Asistan OAuth denemesi";
if(configReady&&pilot){$("pilot-intro").hidden=false;$("workspace").hidden=true;}
let drive, expires, session=0, listEpoch=0, extraction=0, saving=false, client;
$("theme").onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("asistan-theme",n);}catch{}};
try{document.documentElement.dataset.theme=localStorage.getItem("asistan-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}catch{}
function logout(message){
  const pendingWrite=saving||editingBusy||archiveBusy||vault?.busy||driveBackup?.busy;archiveBusy=false;
  session++;extraction++;clearTimeout(expires);drive?.clear();drive=undefined;saving=false;automaticDate="";form.querySelector("[type=submit]").disabled=false;edit.close();editForm.reset();editing=undefined;editingBusy=false;editSave.disabled=false;
  if(documentsOnly){vault?.close();driveBackup?.close();}
  else if(pilot){
    $("pilot-workspace").hidden=true;$("pilot-save").disabled=true;$("pilot-record").replaceChildren();
  }else{
    $("workspace").hidden=true;$("renewal-list").replaceChildren();$("archived-list").replaceChildren();$("archive-panel").hidden=true;form.reset();offer("renewal");$("file-note").textContent="PDF’nin metni cihazında okunur.";
  }
  $("disconnect").hidden=true;$("connect").disabled=!client;$("account").textContent="Bağlı Google hesabı yok.";status(message+(pendingWrite?" Devam eden işlem tamamlanmış olabilir; aynı hesapla bağlanıp Drive listesini kontrol et.":""));
}
function handle(error,gen){if(gen!==session)return;if(error?.status===401)logout(error.message);else status(error.message||"İşlem tamamlanamadı.");}
async function list(){
  const conn=drive,gen=session,currentList=++listEpoch;if(!conn)return;
  const target=$("renewal-list");target.replaceChildren(el("p","Drive kayıtları yükleniyor…"));
  try{
    const rows=await conn.list();if(gen!==session||currentList!==listEpoch)return;
    target.replaceChildren();$("archived-list").replaceChildren();
    const active=rows.filter(x=>!x.archived), archived=rows.filter(x=>x.archived);
    const panels=Object.create(null);
    for(const [key,title] of [["late","Süresi geçen"],["soon","Yaklaşan · 30 gün"],["later","Daha sonra"]]){
      const area=el("div");area.append(el("h3",title));panels[key]=area;
    }
    for(const row of active){const timing=renewalTiming(row.date);panels[timing.group].append(renderRecord(row,conn,gen,timing));}
    for(const panel of Object.values(panels))if(panel.children.length>1)target.append(panel);
    if(!active.length)target.append(el("p","Henüz etkin özel kayıt yok."));
    $("archive-panel").hidden=!archived.length;$("archive-summary").textContent="Arşiv ("+archived.length+")";
    for(const row of archived)$("archived-list").append(renderRecord(row,conn,gen));

  }catch(e){if(gen===session&&currentList===listEpoch){target.replaceChildren();handle(e,gen);}}
}
function renderRecord(row,conn,gen,timing){
  const card=el("article");card.className="renewal-row";
  card.append(el("h4",TYPES[row.type]+(row.label?" · "+row.label:"")),el("span","Bitiş: "+row.date.split("-").reverse().join(".")));
  if(timing){const n=el("span",timing.label);n.className="timing timing-"+timing.group;card.append(n);}
  const detail=[row.operator,row.plan,row.feeKurus===null?"":new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"}).format(row.feeKurus/100)+"/ay"].filter(Boolean).join(" · ");
  if(detail)card.append(el("p",detail));
  const actions=el("div");actions.className="actions";
  if(row.hasPDF){
    const button=el("button","PDF bağlantısını göster");button.type="button";
    button.onclick=async()=>{button.disabled=true;try{
      const href=await conn.open(row.id);if(gen!==session)return;
      const a=el("a","PDF’yi Drive’da aç");a.href=href;a.target="_blank";a.rel="noopener noreferrer";button.replaceWith(a);a.focus();
    }catch(e){handle(e,gen);}finally{button.disabled=false;}};
    actions.append(button);
  }
  if(!row.archived){
    for(const [n,title] of [[0,"Takvim’e ekle"],[30,"30 gün önce"],[7,"7 gün önce"]]){
      const a=el("a",title);a.href=calendarLink(row.type,row.date,n);a.target="_blank";a.rel="noopener noreferrer";actions.append(a);
    }
    const change=el("button","Düzenle");change.type="button";change.onclick=()=>beginEdit(row);actions.append(change);
  }
  const move=el("button",row.archived?"Arşivden çıkar":"Arşivle");move.type="button";
  move.onclick=async()=>{
    if(archiveBusy)return;
    if(!row.archived&&!window.confirm("Bu kayıt arşive taşınacak. Drive dosyası silinmez; arşivden çıkarabilirsin."))return;
    move.disabled=true;archiveBusy=true;
    try{
      await conn.archive(row,!row.archived);
      if(gen===session){status(row.archived?"Kayıt arşivden çıkarıldı.":"Kayıt arşive taşındı; dosya silinmedi.");await list();}
    }catch(e){handle(e,gen);}
    finally{if(gen===session)archiveBusy=false;move.disabled=false;}
  };
  actions.append(move);card.append(actions);return card;
}
function beginEdit(row){
  if(!drive||editingBusy)return;
  editing=row;editType.value=row.type;$("edit-label").value=row.label;$("edit-date").value=row.date;
  for(const key of ["operator","plan"])$("edit-"+key).value=row[key];
  $("edit-fee").value=row.feeKurus===null?"":String(row.feeKurus/100);
  offer("edit");$("edit-status").textContent="";edit.showModal();
}
$("close-edit").onclick=()=>{if(!editingBusy)edit.close();};
edit.addEventListener("cancel",e=>{if(editingBusy)e.preventDefault();});
editForm.onsubmit=async e=>{
  e.preventDefault();
  const gen=session,conn=drive,row=editing;if(!conn||!row||editingBusy)return;
  editingBusy=true;editSave.disabled=true;$("edit-status").textContent="Güncelleniyor…";
  try{
    await conn.edit(row,{type:editType.value,date:$("edit-date").value,label:$("edit-label").value,...fields("edit")});
    if(gen===session){edit.close();status("Özel kayıt güncellendi.");await list();}
  }catch(e){if(gen===session){if(e.status===401)logout(e.message);else $("edit-status").textContent=e.message;}}
  finally{if(gen===session){editingBusy=false;editSave.disabled=false;}}
};
async function pilotList(){
  const conn=drive,gen=session,target=$("pilot-record"),save=$("pilot-save");
  save.disabled=true;target.replaceChildren(el("p","Örnek kayıt aranıyor…"));
  try{
    const rows=await conn.list();if(gen!==session)return;
    const sample=rows.find(item=>item.hasPDF&&item.label===sampleLabel);
    target.replaceChildren();
    if(!sample){save.disabled=false;return;}
    const open=el("button","Örnek PDF bağlantısını doğrula");open.type="button";
    open.onclick=async()=>{
      open.disabled=true;
      try{
        const href=await conn.open(sample.id);if(gen!==session)return;
        const link=el("a","Örnek PDF’yi Drive’da aç");link.href=href;link.target="_blank";link.rel="noopener noreferrer";
        open.replaceWith(link);link.focus();
      }catch(error){handle(error,gen);}
      finally{open.disabled=false;}
    };
    target.append(el("p","Örnek PDF özel bir Drive kaydı olarak bulundu."),open);
  }catch(error){if(gen===session){target.replaceChildren();handle(error,gen);}}
}
$("pilot-save").onclick=async()=>{
  const conn=drive,gen=session,button=$("pilot-save");
  if(!pilot||!conn||saving||button.disabled)return;
  saving=true;button.disabled=true;status("Sahte PDF hazırlanıyor…");
  try{
    const pdf=samplePDF(addDays(localDate(),30));
    const suggested=await readPDFDate(pdf,()=>gen===session);
    if(gen!==session)return;
    if(!suggested)throw Error("Örnek PDF’nin tarihi doğrulanamadı.");
    await conn.save({type:"casco",date:suggested,label:sampleLabel,file:pdf,sample:true});
    if(gen!==session)return;
    status("Örnek PDF Drive’a kaydedildi.");await pilotList();
  }catch(error){
    handle(error,gen);
    if(gen===session)$("pilot-record").replaceChildren(el("p","Yeniden denemeden önce bağlantıyı kesip geri bağlanarak Drive listesini kontrol et."));
  }finally{if(gen===session)saving=false;}
};
function installGoogle(){
  if(!configReady){$("workspace").remove();edit.remove();initDemo();return;}
  $("account").textContent="Google bağlantısı hazırlanıyor…";
  const script=el("script");script.src="https://accounts.google.com/gsi/client";script.async=true;
  script.onerror=()=>{$("account").textContent="Google giriş bileşeni yüklenemedi. Sayfayı yenileyip tekrar dene.";};
  script.onload=()=>{
    try{
      client=window.google.accounts.oauth2.initTokenClient({
        client_id:OAUTH.clientId,scope:DRIVE_SCOPE,include_granted_scopes:false,
        error_callback:()=>{logout("Giriş penceresi kapanmış veya engellenmiş. Tekrar deneyebilirsin.");},
        callback:async response=>{
          if(response.error||!response.access_token||!window.google.accounts.oauth2.hasGrantedAllScopes(response,DRIVE_SCOPE)){logout(response.error==="client_user_mismatch"?"Bu bağlantıyı yalnızca Google projesini oluşturan hesap kullanabilir.":"Drive izni verilmedi.");return;}
          const conn=new PrivateDrive(response.access_token),gen=++session;drive=conn;
          try{
            const email=await conn.account();if(gen!==session){conn.clear();return;}
            const ttl=Number(response.expires_in);
            if(!Number.isFinite(ttl)||ttl<=0)throw Error("Google oturumu doğrulanamadı.");
            expires=setTimeout(()=>{if(gen===session)logout("Google oturumu sona erdi. Yeniden bağlan.");},Math.min(ttl,3600)*1000);
            $("account").textContent="Bağlı hesap: "+email;
            $("disconnect").hidden=false;
            if(pilot){$("pilot-workspace").hidden=false;status("Bağlı hesabı kontrol et. Yalnız örnek PDF kullanılabilir.");await pilotList();}
            else if(documentsOnly){status("");driveBackup.open(conn);await vault.open(conn);}
            else{$("workspace").hidden=false;status("Dosya eklemeden önce hesabı kontrol et.");await list();}
          }catch(e){if(gen===session)logout(e.message);}
        }
      });
      $("connect").disabled=false;$("account").textContent="Bağlı Google hesabı yok.";
    }catch{$("account").textContent="Google giriş bileşeni başlatılamadı.";}
  };
  document.head.append(script);
}
$("connect").disabled=true;
$("connect").onclick=()=>{if(!client)return;logout("");$("connect").disabled=true;try{client.requestAccessToken({prompt:"select_account"});}catch{logout("Google giriş penceresi açılamadı.");}};
$("disconnect").onclick=()=>logout("Bağlantı kesildi. Drive’daki dosyalar silinmedi.");
$("reload-records").onclick=list;
date.addEventListener("input",()=>{confirmed.checked=false;automaticDate="";extraction++;});
file.addEventListener("change",async()=>{
  const job=++extraction,pdf=file.files[0],note=$("file-note");confirmed.checked=false;
  if(automaticDate&&date.value===automaticDate)date.value="";
  automaticDate="";
  if(!pdf){note.textContent="PDF seçilmedi.";return;}
  try{await checkPdf(pdf);}catch(e){if(job===extraction){file.value="";note.textContent=e.message;}return;}
  note.textContent="PDF’de bitiş tarihi aranıyor…";
  try{
    const suggestion=await readPDFDate(pdf,()=>job===extraction);
    if(job!==extraction)return;
    if(suggestion){
      if(!date.value){date.value=suggestion;automaticDate=suggestion;}
      note.textContent="PDF’de önerilen bitiş tarihi: "+suggestion.split("-").reverse().join(".")+". Lütfen doğrula.";
    }else note.textContent="Tek ve açık bir bitiş tarihi bulunmadı. Tarihi elle gir.";
  }catch{if(job===extraction)note.textContent="PDF metni okunamadı. Tarihi elle gir.";}
});
form.addEventListener("submit",async event=>{
  event.preventDefault();const conn=drive,gen=session;if(pilot||documentsOnly||!conn||saving||!confirmed.checked||!dateValid(date.value))return;
  saving=true;const b=$("renewal-save");b.disabled=true;status("Özel Drive kaydı oluşturuluyor…");
  try{
    await conn.save({type:type.value,date:date.value,label:label.value,...fields("renewal"),file:file.files[0]});
    if(gen!==session)return;
    extraction++;automaticDate="";form.reset();offer("renewal");$("file-note").textContent="PDF’nin metni cihazında okunur.";status("Özel Drive kaydı oluşturuldu.");await list();
  }catch(e){handle(e,gen);}
  finally{if(gen===session){saving=false;b.disabled=false;}}
});
offer("renewal");
if(configReady&&(pilot||documentsOnly)){$("workspace").remove();edit.remove();}
if(configReady&&documentsOnly){vault=setupVault({status,handle:error=>handle(error,session)});driveBackup=setupDriveBackup({onRestored:()=>vault.refresh()});}
if(!configReady||!documentsOnly)$("vault").remove();
installGoogle();
