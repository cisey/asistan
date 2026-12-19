import {encryptBackup,decryptBackup,parseBackup} from "./secure-backup.js?v=3";
import {askBackupPassword,cancelBackupDialog,confirmEncryptedRestore,encryptedDownloadLink} from "./backup-ui.js?v=3";

const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
export function setupDriveBackup({onRestored}){
 const section=document.getElementById("drive-backup"),main=document.getElementById("drive-backup-details"),
 list=document.getElementById("drive-backup-list"),save=document.getElementById("drive-backup-save"),
 refresh=document.getElementById("drive-backup-refresh"),status=document.getElementById("drive-backup-status");
 let conn,epoch=0,busy=false,items=[],prepared=null;
 const say=text=>{status.textContent=text;};
 function draw(){
  save.disabled=refresh.disabled=busy||!conn;
  list.replaceChildren();
  if(!items.length){list.append(el("p","Doğrulanmış Drive yedeği listelenmedi."));return;}
  for(const item of items){
   const row=el("article","");row.className="renewal-row";
   row.append(el("strong",new Date(item.created).toLocaleString("tr-TR")+" · "+Math.ceil(item.size/1024)+" KB"));
   const restore=el("button","Geri yüklemeyi önizle");restore.type="button";restore.disabled=busy;
   restore.onclick=()=>operate(async(current,gen)=>{
    const {payload}=await current.readBackup(item.id);if(gen!==epoch)return;
    const password=await askBackupPassword();if(password===null||gen!==epoch)return;
    say("Yedeğin şifresi bu cihazda açılıyor…");
    const decoded=await decryptBackup(parseBackup(payload),password);
    if(gen!==epoch)return;
    const db=await import("./db.js?v=24"),original=await db.all();
    if(gen!==epoch)return;
    const {plan,accepted}=confirmEncryptedRestore(decoded,original);
    if(!accepted||gen!==epoch){say("Geri yükleme iptal edildi. Kayıtlar değişmedi.");return;}
    if(plan.added)await db.merge(decoded.records,original);
    if(gen!==epoch)return;
    say(plan.added+" kayıt eklendi. "+plan.conflicts+" çakışmada bu cihazdaki kayıt korundu.");
    if(plan.added)await onRestored();
   });
   const copy=el("button","Şifreli dosyayı hazırla");copy.type="button";copy.disabled=busy;
   copy.onclick=()=>operate(async(current,gen)=>{
    const {payload}=await current.readBackup(item.id);if(gen!==epoch)return;
    prepared?.dispose();
    prepared={id:item.id,...encryptedDownloadLink(payload,"Asistan-sifreli-yedek-"+new Date(item.created).toISOString().slice(0,19).replaceAll(":","-")+".asistan.json")};
    say("Dosya hazır. Şifreli dosyayı indir bağlantısına dokun.");
   });
   const actions=el("div","");actions.className="actions";actions.append(restore,prepared?.id===item.id?prepared.link:copy);row.append(actions);list.append(row);
  }
 }
 async function operate(job){
  if(!conn||busy)return;
  const current=conn,gen=epoch;busy=true;draw();say("");
  try{await job(current,gen);}catch(error){if(gen===epoch)say(error.message||"Yedek işlemi tamamlanamadı.");}
  finally{if(gen===epoch){busy=false;draw();}}
 }
 async function update(current,gen){
  const found=await current.backups();if(gen===epoch)items=found;
 }
 save.onclick=()=>operate(async(current,gen)=>{
  const db=await import("./db.js?v=24"),rows=await db.all();if(gen!==epoch)return;
  if(!rows.length)throw Error("Bu cihazda kayıt yok. Boş yedek oluşturulmadı.");
  const password=await askBackupPassword({newPassword:true});if(password===null||gen!==epoch)return;
  say("Kayıtlar cihazda şifreleniyor…");
  const payload=await encryptBackup(rows,password);if(gen!==epoch)return;
  say("Şifreli dosya Drive’a yazılıyor ve geri okunuyor…");
  const item=await current.saveBackup(payload);if(gen!==epoch)return;
  items=[item,...items.filter(x=>x.id!==item.id)];
  say("Yedek Drive’dan geri okunup doğrulandı: "+rows.length+" kayıt. Eski yedekler korundu.");
 });
 refresh.onclick=()=>operate(async(current,gen)=>{
  await update(current,gen);if(gen===epoch)say(items.length+" özel yedek bulundu.");
 });
 return {
  get busy(){return busy;},
  close(){epoch++;conn=null;busy=false;items=[];prepared?.dispose();prepared=null;section.hidden=true;cancelBackupDialog();say("");draw();},
  open(connection){
   conn=connection;epoch++;section.hidden=false;draw();
   if(location.hash==="#drive-yedek")main.open=true;
   operate(update);
  }
 };
}
