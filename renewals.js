import { OAUTH } from "./renewal-config.js";
import { DRIVE_SCOPE, TYPES, PrivateDrive, calendarLink, proposedDate, checkPdf, dateValid } from "./renewal-core.js";
const $=id=>document.getElementById(id);
const status=message=>{$("renewal-status").textContent=message;};
const el=(name,text)=>{const n=document.createElement(name);if(text)n.textContent=text;return n;};
const form=$("renewal-form"),type=$("renewal-type"),label=$("renewal-label"),file=$("renewal-pdf"),date=$("renewal-end"),confirmed=$("renewal-confirm");
for(const [key,title] of Object.entries(TYPES)){const option=el("option",title);option.value=key;type.append(option);}
const configReady=Boolean(isSecureContext && location.origin===OAUTH.origin && /^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(OAUTH.clientId));
let drive, expires, session=0, listEpoch=0, extraction=0, saving=false, client;
$("theme").onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("asistan-theme",n);}catch{}};
try{document.documentElement.dataset.theme=localStorage.getItem("asistan-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}catch{}
function logout(message){
  session++;extraction++;clearTimeout(expires);drive?.clear();drive=undefined;saving=false;$("renewal-save").disabled=false;
  $("workspace").hidden=true;$("renewal-list").replaceChildren();form.reset();$("file-note").textContent="PDF’nin metni cihazında okunur.";
  $("disconnect").hidden=true;$("connect").disabled=!client;$("account").textContent="Bağlı Google hesabı yok.";status(message);
}
function handle(error,gen){if(gen!==session)return;if(error?.status===401)logout(error.message);else status(error.message||"İşlem tamamlanamadı.");}
async function list(){
  const conn=drive,gen=session,currentList=++listEpoch;if(!conn)return;
  const target=$("renewal-list");target.replaceChildren(el("p","Drive kayıtları yükleniyor…"));
  try{
    const rows=await conn.list();if(gen!==session||currentList!==listEpoch)return;
    target.replaceChildren();
    for(const row of rows){
      const card=el("article");card.className="renewal-row";
      card.append(el("h3",TYPES[row.type]+(row.label?" · "+row.label:"")),el("span","Bitiş: "+row.date.split("-").reverse().join(".")));
      const actions=el("div");actions.className="actions";
      if(row.hasPDF){
        const button=el("button","PDF bağlantısını göster");button.type="button";
        button.onclick=async()=>{button.disabled=true;try{
          const href=await conn.open(row.id);if(gen!==session)return;
          const a=el("a","PDF’yi Drive’da aç");a.href=href;a.target="_blank";a.rel="noopener noreferrer";button.replaceWith(a);a.focus();
        }catch(e){handle(e,gen);}finally{button.disabled=false;}};
        actions.append(button);
      }
      for(const [n,title] of [[0,"Takvim’e ekle"],[30,"30 gün önce"],[7,"7 gün önce"]]){
        const a=el("a",title);a.href=calendarLink(row.type,row.date,n);a.target="_blank";a.rel="noopener noreferrer";actions.append(a);
      }
      card.append(actions);target.append(card);
    }
    if(!rows.length)target.append(el("p","Henüz özel kayıt yok."));
  }catch(e){if(gen===session&&currentList===listEpoch){target.replaceChildren();handle(e,gen);}}
}
function installGoogle(){
  if(!configReady){$("account").textContent="Google Drive bağlantısı henüz yapılandırılmadı.";return;}
  $("account").textContent="Google bağlantısı hazırlanıyor…";
  const script=el("script");script.src="https://accounts.google.com/gsi/client";script.async=true;
  script.onerror=()=>{$("account").textContent="Google giriş bileşeni yüklenemedi. Sayfayı yenileyip tekrar dene.";};
  script.onload=()=>{
    try{
      client=window.google.accounts.oauth2.initTokenClient({
        client_id:OAUTH.clientId,scope:DRIVE_SCOPE,include_granted_scopes:false,
        error_callback:()=>{logout("Giriş penceresi kapanmış veya engellenmiş. Tekrar deneyebilirsin.");},
        callback:async response=>{
          if(response.error||!response.access_token||!window.google.accounts.oauth2.hasGrantedAllScopes(response,DRIVE_SCOPE)){logout("Drive izni verilmedi.");return;}
          const conn=new PrivateDrive(response.access_token),gen=++session;drive=conn;
          try{
            const email=await conn.account();if(gen!==session){conn.clear();return;}
            const ttl=Number(response.expires_in);
            if(!Number.isFinite(ttl)||ttl<=0)throw Error("Google oturumu doğrulanamadı.");
            expires=setTimeout(()=>{if(gen===session)logout("Google oturumu sona erdi. Yeniden bağlan.");},Math.min(ttl,3600)*1000);
            $("account").textContent="Bağlı hesap: "+email;
            $("disconnect").hidden=false;$("workspace").hidden=false;status("Dosya eklemeden önce hesabı kontrol et.");await list();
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
date.addEventListener("input",()=>{confirmed.checked=false;extraction++;});
file.addEventListener("change",async()=>{
  const job=++extraction,pdf=file.files[0],note=$("file-note");confirmed.checked=false;
  if(!pdf){note.textContent="PDF seçilmedi.";return;}
  try{await checkPdf(pdf);}catch(e){if(job===extraction){file.value="";note.textContent=e.message;}return;}
  note.textContent="PDF’de bitiş tarihi aranıyor…";
  let task;
  try {
    const lib=await import("./vendor/pdf.min.mjs");
    if(job!==extraction)return;
    lib.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdf.worker.min.mjs",location.href).href;
    task=lib.getDocument({data:await pdf.arrayBuffer(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,enableXfa:false,useWasm:false,stopAtErrors:true});
    const work=(async()=>{
      const doc=await task.promise;const pages=[];
      for(let i=1;i<=Math.min(doc.numPages,8);i++){if(job!==extraction)return "";const page=await doc.getPage(i);const t=await page.getTextContent();pages.push(t.items.map(x=>typeof x.str==="string"?x.str:"").join(" "));}
      return proposedDate(pages.join("\n"));
    })();
    let timer;const suggestion=await Promise.race([work,new Promise(resolve=>{timer=setTimeout(()=>resolve(""),8000);})]).finally(()=>clearTimeout(timer));
    if(job!==extraction)return;
    if(suggestion){
      if(!date.value)date.value=suggestion;
      note.textContent="PDF’de önerilen bitiş tarihi: "+suggestion.split("-").reverse().join(".")+". Lütfen doğrula.";
    }else note.textContent="Tek ve açık bir bitiş tarihi bulunmadı. Tarihi elle gir.";
  }catch{if(job===extraction)note.textContent="PDF metni okunamadı. Tarihi elle gir.";}
  finally{if(task)await task.destroy().catch(()=>{});}
});
form.addEventListener("submit",async event=>{
  event.preventDefault();const conn=drive,gen=session;if(!conn||saving||!confirmed.checked||!dateValid(date.value))return;
  saving=true;const b=$("renewal-save");b.disabled=true;status("Özel Drive kaydı oluşturuluyor…");
  try{
    await conn.save({type:type.value,date:date.value,label:label.value,file:file.files[0]});
    if(gen!==session)return;
    extraction++;form.reset();$("file-note").textContent="PDF’nin metni cihazında okunur.";status("Özel Drive kaydı oluşturuldu.");await list();
  }catch(e){handle(e,gen);}
  finally{if(gen===session){saving=false;b.disabled=false;}}
});
installGoogle();
