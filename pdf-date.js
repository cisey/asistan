import {checkPdf,proposedDate} from "./renewal-core.js?v=6";
export async function readPDFDate(pdf,isCurrent=()=>true){
  await checkPdf(pdf);
  if(!isCurrent())return "";
  const lib=await import("./vendor/pdf.min.mjs");
  if(!isCurrent())return "";
  lib.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdf.worker.min.mjs",import.meta.url).href;
  const task=lib.getDocument({data:await pdf.arrayBuffer(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,enableXfa:false,useWasm:false,stopAtErrors:true});
  let timer;
  try{
    const work=(async()=>{
      const doc=await task.promise;const pages=[];
      for(let i=1;i<=Math.min(doc.numPages,8);i++){if(!isCurrent())return "";const page=await doc.getPage(i);const t=await page.getTextContent();pages.push(t.items.map(x=>typeof x.str==="string"?x.str:"").join(" "));}
      return proposedDate(pages.join("\n"));
    })();
    return await Promise.race([work,new Promise(resolve=>{timer=setTimeout(()=>resolve(""),8000);})]);
  }finally{clearTimeout(timer);await task.destroy().catch(()=>{});}
}
