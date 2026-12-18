import { addDays,dateValid,localDate } from "./renewal-core.js?v=4";
import { readPDFDate } from "./pdf-date.js?v=2";
const $=id=>document.getElementById(id);
export function samplePDF(end){
  const text=end.split("-").reverse().join(".");
  const stream="BT /F1 12 Tf 72 690 Td (ORNEK KASKO - GERCEK BELGE DEGIL) Tj 0 -24 Td (Bitis Tarihi: "+text+") Tj ET";
  let s="%PDF-1.4\n";const offsets=[];
  const bodies=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Count 1 /Kids [3 0 R] >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  for(const [i,b] of bodies.entries()){offsets.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`;}
  const p=s.length;
  s+="xref\n0 6\n0000000000 65535 f \n"+offsets.map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${p}\n%%EOF\n`;
  return new Blob([s],{type:"application/pdf"});
}
export function initDemo(){
  $("demo").hidden=false;$("demo-connection").hidden=true;
  const today=localDate(), format=date=>date.split("-").reverse().join(".");
  $("demo-phone").textContent="Örnek cep telefonu · Örnek Operatör · 20 GB · 299 ₺/ay · Bitiş: "+format(addDays(today,12));
  $("demo-internet").textContent="Örnek ev interneti · Örnek Operatör · 100 Mbps · 449 ₺/ay · Bitiş: "+format(addDays(today,40));
  const date=$("demo-date"),check=$("demo-confirm"),form=$("demo-form"),status=$("demo-status"),btn=$("demo-read");
  date.oninput=()=>{check.checked=false;};
  btn.onclick=async()=>{
    btn.disabled=true;status.textContent="Yerleşik örnek PDF okunuyor…";form.hidden=false;form.reset();
    try{const suggested=await readPDFDate(samplePDF(addDays(today,18)));date.value=suggested;status.textContent=suggested?"Örnek PDF’den önerilen tarih: "+format(suggested)+".":"Örnek tarih okunamadı; elle girerek deneyebilirsin.";}
    catch{status.textContent="Örnek PDF okunamadı; elle tarih girebilirsin.";}
    finally{btn.disabled=false;}
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if(!dateValid(date.value)||!check.checked)return;
    $("demo-result").textContent="Deneme kaydı: Kasko · "+format(date.value)+". Yalnız bu ekran için; hiçbir yere kaydedilmedi.";status.textContent="";
  };
}
