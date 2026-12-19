import {mergePreview} from "./secure-backup.js?v=3";

const el=(tag,text="")=>Object.assign(document.createElement(tag),{textContent:text});
const button=(text,type="button")=>Object.assign(el("button",text),{type});
let activeDialog;
export function cancelBackupDialog(){activeDialog?.close();}
export function askBackupPassword({newPassword=false}={}){
 return new Promise((resolve,reject)=>{
  if(activeDialog){reject(Error("Önce açık yedek işlemini kapat."));return;}
  const modal=el("dialog"),form=el("form"),heading=el("h2",newPassword?"Yedek parolası oluştur":"Yedek parolasını gir");
  heading.id="encrypted-backup-password-title";modal.setAttribute("aria-labelledby",heading.id);
  const message=el("p",newPassword?"En az 12 karakterlik uzun, benzersiz bir parola kullan. Asistan parolayı saklamaz; kaybedersen yedek açılamaz.":"Parola yalnız bu cihazda şifreyi açmak için kullanılır.");
  const input=Object.assign(el("input"),{type:"password",required:true,minLength:12,maxLength:256,autocomplete:newPassword?"new-password":"current-password"});
  const first=el("label","Yedek parolası");first.append(input);
  form.append(heading,message,first);
  const second=Object.assign(el("input"),{type:"password",required:true,minLength:12,maxLength:256,autocomplete:"new-password"});
  if(newPassword){const again=el("label","Parolayı tekrar yaz");again.append(second);form.append(again);}
  const controls=el("div");controls.className="actions";
  const cancel=button("Vazgeç"),go=button(newPassword?"Şifrele":"Şifreyi aç","submit");go.className="primary";
  cancel.onclick=()=>modal.close();controls.append(cancel,go);form.append(controls);
  const report=el("p");report.setAttribute("role","status");form.append(report);
  let value=null;form.onsubmit=e=>{
   e.preventDefault();
   if(!input.value.trim()||(newPassword&&input.value!==second.value)){report.textContent=newPassword?"Parolalar eşleşmiyor veya parola boş.":"Parola boş olamaz.";return;}
   value=input.value;modal.close();
  };
  modal.addEventListener("close",()=>{input.value="";second.value="";modal.remove();activeDialog=null;resolve(value);},{once:true});
  modal.append(form);document.body.append(modal);activeDialog=modal;modal.showModal();input.focus();
 });
}
export function confirmEncryptedRestore(decoded,current){
 const plan=mergePreview(current,decoded.records);
 const lines=[
  "Yedek: "+new Date(decoded.created).toLocaleString("tr-TR"),
  decoded.records.length+" kayıt: "+plan.added+" yeni, "+plan.unchanged+" aynı, "+plan.conflicts+" çakışma.",
  "Mevcut kayıtlar silinmez veya ezilmez. Daha önce sildiğin kayıtlar yedekteyse geri gelebilir."
 ];
 if(plan.mileageConflicts.length)lines.push("Uyarı: Birleştirme sonrası "+plan.mileageConflicts.length+" araçta tarih/km çelişkisi var; yakıt özetini kontrol et.");
 if(plan.examples.length){
  lines.push("Çakışanlar (mevcut → yedek):");
  for(const item of plan.examples)lines.push("• "+item.title.slice(0,65)+(item.differences.length?" — "+item.differences.join("; "):" — ayrıntılar farklı"));
  lines.push("Diğer sürümler şifreli yedekte kalır. Hiçbiri üzerine yazılmaz.");
 }
 return {plan,accepted:window.confirm(lines.join("\n")+"\n\nYeni kayıtlar eklensin mi?")};
}
export function encryptedDownloadLink(text,filename){
 const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
 const link=el("a","Şifreli dosyayı indir");link.href=url;link.download=filename;link.className="atlas-link";
 return {link,dispose:()=>URL.revokeObjectURL(url)};
}
export const encryptedFilename=()=> "Asistan-sifreli-yedek-"+new Date().toISOString().slice(0,19).replaceAll(":","-")+".asistan.json";
