import {test,expect} from "@playwright/test";

test("İlk kurulum güncelleme sayılmaz; HTTP önbelleği olmadan çevrimdışı kayıt açılır",async({page,context})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Kişisel Asistan"})).toBeVisible();
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>navigator.serviceWorker.controller||new Promise(resolve=>navigator.serviceWorker.addEventListener("controllerchange",()=>resolve(true),{once:true}))).then(()=>true));
 await expect(page.locator("#updateState")).not.toContainText("Yeni sürüm hazır");
 const missing=await page.evaluate(async()=>{
  const visited=new Set(),missing=[];
  async function check(url){
   if(visited.has(url))return;visited.add(url);
   const cached=await caches.match(url);
   if(!cached){missing.push(url);return;}
   const code=await cached.text();
   for(const match of code.matchAll(/from\s*["'](\.\/[^"']+)["']/g)){
    await check(new URL(match[1],url).href);
   }
  }
  await check(document.querySelector('script[type="module"]').src);
  return missing;
 });
 expect(missing).toEqual([]);
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Araç adı").fill("Çevrimdışı deneme aracı");
 await dialog.getByLabel("Başlangıç kilometresi").fill("100");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
 const cdp=await context.newCDPSession(page);
 await cdp.send("Network.clearBrowserCache");
 await page.close();
 await context.setOffline(true);
 const offline=await context.newPage();
 await offline.goto("/#car");
 await expect(offline.getByRole("heading",{name:"Çevrimdışı deneme aracı"})).toBeVisible();
 await expect(offline.getByRole("heading",{name:"Yazlık lastikler"})).toBeVisible();
 await offline.getByRole("link",{name:"Kullanım rehberi",exact:true}).click();
 await expect(offline.getByRole("heading",{name:"Kullanım rehberi",exact:true})).toBeVisible();
 expect(await offline.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
