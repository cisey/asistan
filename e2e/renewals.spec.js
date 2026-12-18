import {test,expect} from "@playwright/test";
import path from "node:path";
import {readFile} from "node:fs/promises";
const fixture="https://asistan.test";
const pdf=()=>{
  const stream="BT /F1 12 Tf 72 690 Td (Policy Bitis Tarihi: 18.03.2027) Tj ET";
  let s="%PDF-1.4\n";const offsets=[0];
  const bodies=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Count 1 /Kids [3 0 R] >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  for(const [i,b] of bodies.entries()){offsets.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`;}
  const p=s.length;
  s+="xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${p}\n%%EOF\n`;
  return Buffer.from(s);
};
async function fakeSite(context,identity,db){
  const mime={".html":"text/html",".css":"text/css",".js":"text/javascript",".mjs":"text/javascript",".png":"image/png"};
  await context.route(fixture+"/**",async route=>{
    const url=new URL(route.request().url());let pathname=url.pathname==="/"?"/index.html":url.pathname;
    if(pathname==="/renewal-config.js")return route.fulfill({contentType:"text/javascript",body:`export const OAUTH={clientId:"fake-client.apps.googleusercontent.com",origin:"${fixture}"}`});
    if(pathname==="/sw.js")return route.fulfill({status:404});
    try{const body=await readFile(path.join(process.cwd(),pathname.slice(1)));return route.fulfill({body,contentType:mime[path.extname(pathname)]||"application/octet-stream"});}
    catch{return route.fulfill({status:404});}
  });
  await context.route("https://accounts.google.com/gsi/client",r=>r.fulfill({contentType:"text/javascript",body:`
    window.google={accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient:(config)=>{
      window.testScope=config.scope;
      return {requestAccessToken:()=>config.callback({access_token:${JSON.stringify("mock-"+identity)},expires_in:3600})};
    }}}};`}));
  await context.route("https://www.googleapis.com/**",r=>{
    const u=new URL(r.request().url()),head=r.request().headers(),method=r.request().method();
    expect(head.authorization).toBe("Bearer mock-"+identity);
    if(u.pathname.endsWith("/about"))return r.fulfill({json:{user:{emailAddress:identity+"@example.test"}}});
    if(method==="POST"){
      expect(u.pathname).toBe("/upload/drive/v3/files");expect(u.searchParams.get("ignoreDefaultVisibility")).toBe("true");
      const data=r.request().postData();
      const json=JSON.parse(data.split("\r\n\r\n")[1].split("\r\n")[0]);
      expect(data.includes("%PDF-1.4")).toBe(true);
      const item={id:"example_pdf",ownedByMe:true,shared:false,mimeType:json.mimeType,appProperties:json.appProperties};
      db[identity].push(item);
      return r.fulfill({json:item});
    }
    if(u.pathname.endsWith("/example_pdf")){
      const item=db[identity][0];return item?r.fulfill({json:item}):r.fulfill({status:404,json:{}});
    }
    return r.fulfill({json:{files:db[identity]}});
  });
}
test("private PDF from two Google-account fixtures, local date, consent and safe Calendar link",async({browser})=>{
  const db={first:[],second:[]};
  const a=await browser.newContext({serviceWorkers:"block"});const b=await browser.newContext({serviceWorkers:"block"});
  try{
    await fakeSite(a,"first",db);await fakeSite(b,"second",db);
    const page=await a.newPage();await page.goto(fixture+"/renewals.html");
    await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(page.getByText("Bağlı hesap: first@example.test")).toBeVisible();
    expect(await page.evaluate(()=>window.testScope)).toBe("https://www.googleapis.com/auth/drive.file");
    await page.getByLabel("Tür",{exact:true}).selectOption("casco");
    await page.getByLabel("Kısa ad (isteğe bağlı)").fill("DUMMY-SENSITIVE LABEL");
    await page.getByLabel(/PDF \(isteğe bağlı/).setInputFiles({name:"dummy.pdf",mimeType:"application/pdf",buffer:pdf()});
    await expect(page.getByLabel("Bitiş tarihi",{exact:true})).toHaveValue("2027-03-18",{timeout:15000});
    await page.getByRole("button",{name:"Özel Drive kaydı oluştur"}).click();
    expect(db.first.length).toBe(0);
    await page.getByLabel("Bitiş tarihini kontrol ettim.").check();
    await page.getByRole("button",{name:"Özel Drive kaydı oluştur"}).click();
    await expect(page.getByRole("heading",{name:"Kasko · DUMMY-SENSITIVE LABEL"})).toBeVisible();
    await page.getByRole("button",{name:"PDF bağlantısını göster"}).click();
    await expect(page.getByRole("link",{name:"PDF’yi Drive’da aç"})).toHaveAttribute("href","https://drive.google.com/file/d/example_pdf/view");
    const calendar=new URL(await page.getByRole("link",{name:"30 gün önce"}).getAttribute("href"));
    expect(calendar.searchParams.get("dates")).toBe("20270216/20270217");
    expect(calendar.href).not.toContain("DUMMY");
    await page.getByRole("button",{name:"Bağlantıyı kes"}).click();
    await expect(page.getByRole("heading",{name:/DUMMY/})).toHaveCount(0);
    expect(await page.evaluate(()=>Object.values(localStorage).some(x=>x.includes("mock-first")))).toBe(false);
    const other=await b.newPage();await other.goto(fixture+"/renewals.html");
    await other.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(other.getByText("Henüz özel kayıt yok.")).toBeVisible();
    expect(db.second).toHaveLength(0);
  }finally{await a.close();await b.close();}
});
