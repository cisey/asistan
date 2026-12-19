import {test,expect} from "@playwright/test";
import path from "node:path";
import {readFile} from "node:fs/promises";
const fixture="https://asistan.test";
const pdf=(description="Policy Bitis Tarihi: 18.03.2027")=>{
  const stream="BT /F1 12 Tf 72 690 Td ("+description+") Tj ET";
  let s="%PDF-1.4\n";const offsets=[0];
  const bodies=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Count 1 /Kids [3 0 R] >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  for(const [i,b] of bodies.entries()){offsets.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`;}
  const p=s.length;
  s+="xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${p}\n%%EOF\n`;
  return Buffer.from(s);
};
async function fakeSite(context,identity,db,acceptanceOnly=false,documentsOnly=false){
  const mime={".html":"text/html",".css":"text/css",".js":"text/javascript",".mjs":"text/javascript",".png":"image/png"};
  await context.route(fixture+"/**",async route=>{
    const url=new URL(route.request().url());let pathname=url.pathname==="/"?"/index.html":url.pathname;
    if(pathname==="/renewal-config.js"&&identity!=="demo")return route.fulfill({contentType:"text/javascript",body:`export const OAUTH={clientId:"fake-client.apps.googleusercontent.com",origin:"${fixture}",acceptanceOnly:${acceptanceOnly},documentsOnly:${documentsOnly}}`});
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
      if(documentsOnly){expect(Object.keys(json.appProperties).sort()).toEqual(["key","kind","type"]);expect(json.appProperties.kind).toBe("asistan-document");expect(json.name).not.toContain("Örnek hat");}
      if(acceptanceOnly){expect(json.name).toMatch(/^Asistan deneme - /);expect(data).toContain("GERCEK BELGE DEGIL");}
      const item={id:"example_pdf",ownedByMe:true,shared:false,mimeType:json.mimeType,appProperties:json.appProperties};
      db[identity].push(item);
      return r.fulfill({json:item});
    }
    if(u.pathname.endsWith("/example_pdf")){
      const item=db[identity][0];
      if(!item)return r.fulfill({status:404,json:{}});
      if(method==="PATCH"){
        const patch=r.request().postDataJSON();
        expect(patch.trashed).toBeUndefined();
        item.appProperties={...item.appProperties,...patch.appProperties};
      }
      return r.fulfill({json:item});
    }
    return r.fulfill({json:{files:db[identity]}});
  });
}
test("private PDF from two Google-account fixtures, local date, consent and safe Calendar link",async({browser})=>{
  const db={first:[],second:[]};
  const a=await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:844},isMobile:true,hasTouch:true});const b=await browser.newContext({serviceWorkers:"block",viewport:{width:430,height:900},isMobile:true,hasTouch:true});
  try{
    await fakeSite(a,"first",db);await fakeSite(b,"second",db);
    const page=await a.newPage();await page.goto(fixture+"/renewals.html");
    await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(page.getByText("Bağlı hesap: first@example.test")).toBeVisible();
    expect(await page.evaluate(()=>window.testScope)).toBe("https://www.googleapis.com/auth/drive.file");
    const entry=page.getByRole("form",{name:"Yeni kayıt"});
    await entry.getByLabel("Tür",{exact:true}).selectOption("casco");
    await entry.getByLabel("Kısa ad (isteğe bağlı)").fill("DUMMY-SENSITIVE LABEL");
    await entry.getByLabel(/PDF \(isteğe bağlı/).setInputFiles({name:"dummy.pdf",mimeType:"application/pdf",buffer:pdf()});
    await expect(entry.getByLabel("Bitiş tarihi",{exact:true})).toHaveValue("2027-03-18",{timeout:15000});
    await entry.getByLabel(/PDF \(isteğe bağlı/).setInputFiles({name:"dummy-unclear.pdf",mimeType:"application/pdf",buffer:pdf("No labelled date")});
    await expect(entry.getByText(/Tek ve açık bir bitiş tarihi/)).toBeVisible();
    await expect(entry.getByLabel("Bitiş tarihi",{exact:true})).toHaveValue("");
    await entry.getByLabel("Bitiş tarihi",{exact:true}).fill("2027-03-18");
    await entry.getByLabel(/PDF \(isteğe bağlı/).setInputFiles({name:"dummy-unclear-2.pdf",mimeType:"application/pdf",buffer:pdf("No labelled date")});
    await expect(entry.getByText(/Tek ve açık bir bitiş tarihi/)).toBeVisible();
    await expect(entry.getByLabel("Bitiş tarihi",{exact:true})).toHaveValue("2027-03-18");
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
    const changed=page.getByRole("button",{name:"Düzenle"});await changed.click();
    const editor=page.getByRole("dialog",{name:"Yenilemeyi düzenle"});
    await editor.getByLabel("Bitiş tarihi",{exact:true}).fill("2027-03-20");
    await editor.getByRole("button",{name:"Değişiklikleri kaydet"}).click();
    await expect(page.getByText("Bitiş: 20.03.2027")).toBeVisible();
    page.once("dialog",d=>d.dismiss());await page.getByRole("button",{name:"Arşivle",exact:true}).click();
    expect(db.first[0].appProperties.archived).toBe("0");
    page.once("dialog",d=>d.accept());await page.getByRole("button",{name:"Arşivle",exact:true}).click();
    await expect(page.getByText("Henüz etkin özel kayıt yok.")).toBeVisible();
    await page.getByText("Arşiv (1)",{exact:true}).click();
    await page.getByRole("button",{name:"Arşivden çıkar"}).click();
    await expect(page.getByRole("heading",{name:/DUMMY/})).toBeVisible();
    await page.getByRole("button",{name:"Bağlantıyı kes"}).click();
    await expect(page.getByRole("heading",{name:/DUMMY/})).toHaveCount(0);
    expect(await page.evaluate(()=>Object.values(localStorage).some(x=>x.includes("mock-first")))).toBe(false);
    const other=await b.newPage();await other.goto(fixture+"/renewals.html");
    await other.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(other.getByText("Henüz etkin özel kayıt yok.")).toBeVisible();
    expect(db.second).toHaveLength(0);
  }finally{await a.close();await b.close();}
});


test("blank configuration permits the built-in demo only, with no Google requests or persisted records",async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:360,height:800},serviceWorkers:"block"});
  try{
    await fakeSite(ctx,"demo",{demo:[]});
    const requests=[];
    await ctx.route(/google\.com|googleapis\.com/,r=>{requests.push(r.request().url());return r.abort();});
    const page=await ctx.newPage();await page.goto(fixture+"/renewals.html");
    await expect(page.getByRole("heading",{name:"Güvenli deneme"})).toBeVisible();
    await expect(page.locator("input[type=file]")).toHaveCount(0);
    await expect(page.getByRole("button",{name:"Google Drive’a bağlan"})).toHaveCount(0);
    await expect(page.getByText(/Örnek cep telefonu/)).toBeVisible();
    await expect(page.getByText(/Örnek ev interneti/)).toBeVisible();
    await page.getByRole("button",{name:"Örnek kasko PDF’sini oku"}).click();
    await expect(page.getByText(/Örnek PDF’den önerilen tarih/)).toBeVisible({timeout:15000});
    await page.getByRole("button",{name:"Deneme kaydı oluştur"}).click();
    await expect(page.getByText(/Yalnız bu ekran için/)).toHaveCount(0);
    await page.getByLabel("Örnek tarihi kontrol ettim.").check();
    await page.getByRole("button",{name:"Deneme kaydı oluştur"}).click();
    await expect(page.getByText(/Yalnız bu ekran için/)).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.reload();
    await expect(page.getByText(/Yalnız bu ekran için/)).toHaveCount(0);
    expect(requests).toHaveLength(0);
  }finally{await ctx.close();}
});

test("Gerçek bağlantı adayı yalnız yerleşik sahte PDF alır ve tekrar açar",async({browser})=>{
  const context=await browser.newContext({serviceWorkers:"block",viewport:{width:360,height:800}});
  const db={first:[]};
  try{
    await fakeSite(context,"first",db,true);
    const page=await context.newPage();
    await page.goto(fixture+"/renewals.html");
    await expect(page.getByRole("heading",{name:"Google Drive bağlantı denemesi"})).toBeVisible();
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(page.getByText("Bağlı hesap: first@example.test")).toBeVisible();
    expect(db.first).toHaveLength(0);
    await page.getByRole("button",{name:"Örnek PDF’yi Drive’a kaydet"}).click();
    await expect(page.getByText("Örnek PDF özel bir Drive kaydı olarak bulundu.")).toBeVisible();
    expect(db.first).toHaveLength(1);
    await expect(page.getByRole("button",{name:"Örnek PDF’yi Drive’a kaydet"})).toBeDisabled();
    await page.getByRole("button",{name:"Örnek PDF bağlantısını doğrula"}).click();
    await expect(page.getByRole("link",{name:"Örnek PDF’yi Drive’da aç"})).toHaveAttribute("href","https://drive.google.com/file/d/example_pdf/view");
    await page.getByRole("button",{name:"Bağlantıyı kes"}).click();
    await expect(page.getByRole("link",{name:"Örnek PDF’yi Drive’da aç"})).toHaveCount(0);
    await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(page.getByText("Örnek PDF özel bir Drive kaydı olarak bulundu.")).toBeVisible();
    expect(db.first).toHaveLength(1);
  }finally{await context.close();}
});

test("Gerçek PDF kasası yerel kaydı çoğaltmaz ve yalnız onaylanan tarihi değiştirir",async({browser})=>{
  const context=await browser.newContext({serviceWorkers:"block",viewport:{width:360,height:800}});
  const db={first:[]};
  try{
    await fakeSite(context,"first",db,false,true);
    const page=await context.newPage();
    await page.goto(fixture+"/#house");
    await page.getByRole("button",{name:"+ Poliçe ve taahhüt"}).click();
    const modal=page.locator("#editor");
    await modal.getByRole("combobox",{name:"Tür",exact:true}).selectOption("mobile");
    await modal.getByRole("textbox",{name:"Kısa ad",exact:true}).fill("Örnek hat");
    await modal.getByLabel("Bitiş tarihi",{exact:true}).fill("2027-03-01");
    await modal.getByLabel(/Tutar/).fill("299");
    await modal.getByRole("button",{name:"Kaydet",exact:true}).click();
    await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
    await page.goto(fixture+"/renewals.html");
    await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(page.getByRole("heading",{name:"Özel PDF belgeleri"})).toBeVisible();
    await expect(page.getByRole("form",{name:"Yeni kayıt"})).toHaveCount(0);
    await page.getByRole("combobox",{name:"Mevcut yerel kayıt"}).selectOption({label:"Cep telefonu taahhüdü · Örnek hat · Eski ev"});
    await page.getByLabel(/PDF belgesi/).setInputFiles({name:"synthetic.pdf",mimeType:"application/pdf",buffer:pdf()});
    await expect(page.getByLabel("Yerel kayda uygulanacak tarih")).toHaveValue("2027-03-18");
    expect(db.first).toHaveLength(0);
    await page.getByRole("button",{name:"PDF’yi Drive’a kaydet",exact:true}).click();
    await expect(page.locator("#renewal-status")).toContainText("Yerel tarih otomatik değiştirilmedi.");
    await expect(page.locator("#vault-list")).toContainText("01.03.2027");
    expect(db.first).toHaveLength(1);
    await page.once("dialog",d=>d.accept());
    await page.getByRole("button",{name:"Bu tarihi yerel kayda uygula"}).click();
    await expect(page.locator("#vault-list")).toContainText("18.03.2027");
    await page.getByRole("button",{name:"PDF bağlantısını doğrula",exact:true}).click();
    await expect(page.getByRole("link",{name:"PDF’yi Drive’da aç",exact:true})).toHaveAttribute("href","https://drive.google.com/file/d/example_pdf/view");
    await page.goto(fixture+"/#home");
    const card=page.locator(".card").filter({hasText:"Örnek hat"});
    await expect(card).toHaveCount(1);await expect(card).toContainText("18.03.2027");
    expect(db.first).toHaveLength(1);
  }finally{await context.close();}
});

test("Araç tarihleri ayrı saklanır ve ekspertiz PDF’si araca bağlanır",async({browser})=>{
  const context=await browser.newContext({serviceWorkers:"block",viewport:{width:360,height:800}});
  const db={first:[]};
  try{
    await fakeSite(context,"first",db,false,true);
    const page=await context.newPage();
    await page.goto(fixture+"/#car");
    await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
    const form=page.locator("#editor");
    await expect(form.getByLabel("Kilometre kayıt tarihi")).toHaveValue(/^\d{4}-\d\d-\d\d$/);
    await expect(form.getByLabel("Satın alma tarihi")).toHaveValue("");
    await form.getByLabel("Araç adı").fill("Deneme otomobili");
    await form.getByLabel("Başlangıç kilometresi").fill("42600");
    await form.getByLabel("Kilometre kayıt tarihi").fill("2026-12-19");
    await form.getByLabel("Satın alma tarihi").fill("2024-05-30");
    await form.getByRole("button",{name:"Kaydet",exact:true}).click();
    await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
    await page.reload();
    const card=page.locator(".record-vehicle").filter({hasText:"Deneme otomobili"});
    await expect(card).toContainText("KM tarihi: 19.12.2026");
    await expect(card).toContainText("Satın alma tarihi: 30.05.2024");
    await card.getByRole("button",{name:"Ekspertiz PDF’si",exact:true}).click();
    await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
    await expect(page.getByRole("combobox",{name:"Mevcut yerel kayıt"}).locator("option:checked")).toHaveText("Ekspertiz raporu · Deneme otomobili");
    await page.getByLabel(/PDF belgesi/).setInputFiles({name:"expert.pdf",mimeType:"application/pdf",buffer:pdf()});
    await expect(page.getByText("Ekspertiz PDF’si hazır.",{exact:false})).toBeVisible();
    await expect(page.getByLabel("Yerel kayda uygulanacak tarih")).toBeHidden();
    await page.getByRole("button",{name:"PDF’yi Drive’a kaydet",exact:true}).click();
    await expect(page.locator("#vault-list")).toContainText("Ekspertiz raporu");
    expect(db.first[0].appProperties.type).toBe("inspectionReport");
    expect(Object.keys(db.first[0].appProperties).sort()).toEqual(["key","kind","type"]);
  }finally{await context.close();}
});
