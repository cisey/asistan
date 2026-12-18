import {test,expect} from "@playwright/test";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname} from "node:path";

test("Pages .html yönlendirmeli olsa da kontrollü Chrome ana sayfayı tekrar açar",async({page,context})=>{
 const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".png":"image/png",".svg":"image/svg+xml",".webmanifest":"application/manifest+json"};
 const server=createServer(async(req,res)=>{
   const p=new URL(req.url,"http://localhost").pathname;
   if(p==="/index.html"||p==="/rehber.html"){res.writeHead(308,{Location:p==="/index.html"?"/":"/rehber"});res.end();return;}
   const file=p==="/"||p==="/asistan-ac"?"index.html":p==="/rehber"?"rehber.html":p.slice(1);
   try{const data=await readFile(file);res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream","Cache-Control":"no-store"});res.end(data);}
   catch{res.writeHead(404).end();}
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const origin="http://127.0.0.1:"+server.address().port;
 try{
   await page.goto(origin+"/asistan-ac#home");
   await expect(page.getByRole("heading",{name:"Kişisel Asistan"})).toBeVisible();
   await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:8000});
   await page.goto(origin+"/#car");
   await expect(page.getByRole("heading",{name:"Araç Asistanı"})).toBeVisible();
   await context.setOffline(true);
   const offline=await context.newPage();
   await offline.goto(origin+"/#home");
   await expect(offline.getByRole("heading",{name:"Kişisel Asistan"})).toBeVisible();
   await offline.getByRole("link",{name:"Kullanım rehberi"}).click();
   await expect(offline.getByRole("heading",{name:"Kullanım rehberi"})).toBeVisible();
 }finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
});
