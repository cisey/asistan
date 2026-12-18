import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";
import {extname} from "node:path";
import {createHash} from "node:crypto";

const BASE="https://backup.asistan.test",password="Uzun deneme parola 493";
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".mjs":"text/javascript"};
const account={emailAddress:"fixture@example.test"};
const row={id:"renew-01",type:"homeRenewal",category:"mobile",name:"Özel deneme hattı",due:"2027-04-03",amount:100};
const state=()=>({files:[],fault:"",reads:0,writes:0});

async function mock(context,store){
 await context.route(BASE+"/**",async route=>{
  const u=new URL(route.request().url()),p=u.pathname==="/"?"/index.html":u.pathname;
  if(p==="/renewal-config.js")return route.fulfill({contentType:mime[".js"],body:`export const OAUTH={clientId:"fixture.apps.googleusercontent.com",origin:"${BASE}",acceptanceOnly:false,documentsOnly:true};`});
  try{return route.fulfill({body:await readFile("."+p),contentType:mime[extname(p)]||"application/octet-stream"});}catch{return route.fulfill({status:404});}
 });
 await context.route("https://accounts.google.com/gsi/client",route=>route.fulfill({contentType:mime[".js"],body:`window.google={accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient:c=>({requestAccessToken:()=>c.callback({access_token:"fixture",expires_in:3600})})}}};`}));
 await context.route("https://www.googleapis.com/**",async route=>{
  const req=route.request(),u=new URL(req.url()),leaf=u.pathname.split("/").at(-1);
  expect(req.headers().authorization).toBe("Bearer fixture");
  if(leaf==="about")return route.fulfill({json:{user:account}});
  if(req.method()==="POST"){
   expect(u.searchParams.get("ignoreDefaultVisibility")).toBe("true");store.writes++;
   if(store.fault==="upload")return route.fulfill({status:503,json:{}});
   const [,meta,body]=req.postData().split("\r\n\r\n");
   const data=JSON.parse(meta.split("\r\n")[0]),payload=body.split("\r\n")[0];
   expect(data.appProperties.kind).toBe("asistan-backup-pending");
   expect(payload).not.toMatch(/Özel deneme hattı|renew-01|2027-04-03/);
   const file={id:"backup_"+store.writes,appProperties:data.appProperties,ownedByMe:true,shared:false,trashed:false,mimeType:"application/json",createdTime:new Date().toISOString(),size:String(Buffer.byteLength(payload))};
   const item={file,payload};store.files.push(item);return route.fulfill({json:file});
  }
  if(leaf==="files"){
   const q=u.searchParams.get("q")||"";
   if(q.includes("asistan-document"))return route.fulfill({json:{files:store.docs||[]}});
   return route.fulfill({json:{files:store.files.filter(x=>x.file.appProperties.kind==="asistan-backup").map(x=>x.file)}});
  }
  const item=store.files.find(x=>x.file.id===leaf);
  if(!item)return route.fulfill({status:404,json:{}});
  if(u.searchParams.get("alt")==="media"){
   store.reads++;
   let payload=item.payload;
   if(store.fault==="mismatch"&&item.file.appProperties.kind==="asistan-backup-pending")payload=payload.replace("asistan","bsistan");
   return route.fulfill({body:payload,contentType:"application/json"});
  }
  if(req.method()==="PATCH"){
   expect(item.file.appProperties.kind).toBe("asistan-backup-pending");
   item.file.appProperties=req.postDataJSON().appProperties;
  }
  return route.fulfill({json:item.file});
 });
}
async function seed(page,records){
 await page.goto(BASE+"/#settings");
 page.once("dialog",d=>d.accept());
 await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:"fixture.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,records}))});
 await expect(page.locator("#notice")).toContainText(records.length+" kayıt eklendi");
}
async function connect(page){
 const url=BASE+"/renewals.html#drive-yedek";
 if(page.url()===url)await page.reload();else await page.goto(url);
 await page.getByRole("button",{name:"Google Drive’a bağlan"}).click();
 await expect(page.getByText("Bağlı hesap: fixture@example.test")).toBeVisible();
 await expect(page.getByRole("button",{name:"Şifreli Drive yedeği al"})).toBeEnabled();
}
async function enterPassword(page,{fresh=false,pass=password}={}){
 const box=page.getByRole("dialog",{name:fresh?"Yedek parolası oluştur":"Yedek parolasını gir"});
 await box.getByLabel("Yedek parolası",{exact:true}).fill(pass);
 if(fresh)await box.getByLabel("Parolayı tekrar yaz").fill(pass);
 await box.getByRole("button",{name:fresh?"Şifrele":"Şifreyi aç",exact:true}).click();
}
async function saveBackup(page){
 await page.getByRole("button",{name:"Şifreli Drive yedeği al"}).click();await enterPassword(page,{fresh:true});
}

test("Yeni cihaz, özel Drive yedeği ve elle indirilen dosyadan geri döner; PDF yeniden yüklenmez",async({browser})=>{
 const store=state(),contexts=[];
 const context=async()=>{const c=await browser.newContext({serviceWorkers:"block",viewport:{width:360,height:800}});contexts.push(c);await mock(c,store);return c;};
 try{
  const a=await context(),pa=await a.newPage();
  await seed(pa,[row]);await connect(pa);await saveBackup(pa);
  await expect(pa.locator("#drive-backup-status")).toContainText("Drive’dan geri okunup doğrulandı");
  expect(store.reads).toBe(1);
  const key=createHash("sha256").update("asistan-document:"+row.id).digest("hex");
  await pa.getByRole("button",{name:"Şifreli dosyayı hazırla",exact:true}).click();
  const link=pa.getByRole("link",{name:"Şifreli dosyayı indir",exact:true});
  await expect(link).toHaveAttribute("download",/\.asistan\.json$/);
  await expect(link).toHaveAttribute("href",/^blob:/);
  store.docs=[{id:"fake_pdf_01",ownedByMe:true,shared:false,trashed:false,mimeType:"application/pdf",appProperties:{kind:"asistan-document",key,type:"phone"}}];
  const pw=await (await context()).newPage();
  await connect(pw);
  await pw.getByRole("button",{name:"Geri yüklemeyi önizle"}).click();
  const seen=[];pw.once("dialog",dialog=>{seen.push(dialog.message());return dialog.accept();});
  await enterPassword(pw);
  await expect(pw.locator("#drive-backup-status")).toContainText("1 kayıt eklendi");
  expect(seen[0]).toContain("1 yeni");
  await expect(pw.locator("#vault-list")).toContainText("Özel deneme hattı");
  expect(store.writes).toBe(1);
  const c=await context(),pc=await c.newPage();await pc.goto(BASE+"/#settings");
  await expect(pc.getByRole("heading",{name:"Veri ve yedekleme"})).toBeVisible();
  await c.setOffline(true);
  const restore=pc.getByLabel("Yedekten geri yükle",{exact:true});
  await restore.setInputFiles({name:"Drive’dan indirilen.asistan.json",mimeType:"application/json",buffer:Buffer.from(store.files[0].payload)});
  pc.once("dialog",d=>d.accept());
  await enterPassword(pc);await expect(pc.locator("#notice")).toContainText("1 kayıt eklendi");
  await pc.getByRole("button",{name:"Ana sayfa",exact:true}).click();
  await expect(pc.getByText(row.name,{exact:true})).toBeVisible();
 }finally{for(const c of contexts)await c.close();}
});

test("Boş cihaz, yanlış parola, yarım yükleme ve bozuk okuma sağlam yedeğe dokunmaz; çakışma ezilmez",async({browser})=>{
 const store=state(),a=await browser.newContext({serviceWorkers:"block"}),b=await browser.newContext({serviceWorkers:"block"});
 try{
  await mock(a,store);await mock(b,store);
  const pa=await a.newPage();
  await seed(pa,[{...row,amount:250}]);await connect(pa);await saveBackup(pa);
  await expect(pa.locator("#drive-backup-status")).toContainText("Drive’dan geri okunup doğrulandı");
  const earlier=store.files[0].payload;
  store.fault="upload";await saveBackup(pa);await expect(pa.locator("#drive-backup-status")).toContainText("tamamlanamadı");
  store.fault="mismatch";await saveBackup(pa);await expect(pa.locator("#drive-backup-status")).toContainText("uyuşmuyor");
  expect(store.files[0].payload).toBe(earlier);
  expect(store.files.filter(x=>x.file.appProperties.kind==="asistan-backup")).toHaveLength(1);
  store.fault="";
  const pb=await b.newPage();await connect(pb);
  await pb.getByRole("button",{name:"Şifreli Drive yedeği al"}).click();
  await expect(pb.locator("#drive-backup-status")).toContainText("Boş yedek oluşturulmadı");
  await seed(pb,[row]);await connect(pb);
  await pb.getByRole("button",{name:"Geri yüklemeyi önizle"}).click();await enterPassword(pb,{pass:"Bu parola yanlış 123"});
  await expect(pb.locator("#drive-backup-status")).toContainText("Parola yanlış");
  await pb.getByRole("button",{name:"Geri yüklemeyi önizle"}).click();
  const messages=[];pb.once("dialog",d=>{messages.push(d.message());return d.accept();});await enterPassword(pb);
  await expect(pb.locator("#drive-backup-status")).toContainText("1 çakışmada bu cihazdaki kayıt korundu");
  expect(messages[0]).toContain("100 → 250");
  await pb.getByRole("link",{name:"Ev",exact:true}).click();
  await expect(pb.locator(".record-homeRenewal")).toContainText("100");
  await expect(pb.locator(".record-homeRenewal")).not.toContainText("250");
 }finally{await a.close();await b.close();}
});

test("Yerel şifreli yedek gerçek dosya olarak iner ve ağ kapalıyken yüklenir",async({page,browser})=>{
 const origin=new URL((await page.request.get("/")).url()).origin;
 await seedLocal(page,origin);
 await page.getByRole("button",{name:"Şifreli yedeği hazırla",exact:true}).click();
 await enterPassword(page,{fresh:true});
 const downloaded=page.waitForEvent("download",{timeout:8000});
 await page.getByRole("link",{name:"Şifreli dosyayı indir",exact:true}).click();
 const file=await downloaded;expect(file.suggestedFilename()).toMatch(/\.asistan\.json$/);
 const bytes=await readFile(await file.path());expect(bytes.toString()).not.toContain(row.name);
 const c=await browser.newContext();
 try{
  const dest=await c.newPage();await dest.goto(origin+"/#settings");
  await expect(dest.getByRole("heading",{name:"Veri ve yedekleme"})).toBeVisible();
  await c.setOffline(true);
  await dest.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:file.suggestedFilename(),mimeType:"application/json",buffer:bytes});
  dest.once("dialog",d=>d.accept());await enterPassword(dest);
  await expect(dest.locator("#notice")).toContainText("1 kayıt eklendi");
 }finally{await c.close();}
});

async function seedLocal(page,origin){
 await page.goto(origin+"/#settings");page.once("dialog",d=>d.accept());
 await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:"demo.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,records:[row]}))});
 await expect(page.locator("#notice")).toContainText("1 kayıt eklendi");
}
