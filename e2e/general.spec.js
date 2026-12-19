import {test,expect} from "@playwright/test";
test("Genel arşivden bağımsızdır, kira eve bağlıdır ve abonelik geçmişi kaybolmaz",async({page,browser})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto("/#settings");
 const legacy=[
  {id:"phone",type:"homeRenewal",category:"mobile",name:"Aile hattı",due:"2027-01-07"},
  {id:"sub",type:"subscription",name:"Kişisel abonelik",amount:99,due:"2026-10-11",cycle:"monthly"}
 ];
 page.once("dialog",d=>d.accept());
 await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:"asistan.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,records:legacy}))});
 await expect(page.locator("#notice")).toContainText("2 kayıt eklendi");
 await page.getByRole("button",{name:"Ev",exact:true}).click();
 const picker=page.getByRole("combobox",{name:"Seçili ev"});
 const editor=page.locator("#editor"),save=async()=>{await editor.getByRole("button",{name:"Kaydet",exact:true}).click();await expect(page.locator("#notice")).toHaveText("Kaydedildi.");};
 await expect(picker).toHaveValue("asistan-eski-ev");
 const sub=page.locator(".record-subscription").filter({hasText:"Kişisel abonelik"});
 page.once("dialog",d=>d.accept());
 await sub.getByRole("button",{name:"Ödeme kaydet",exact:true}).click();
 await expect(page.locator(".record-payment")).toHaveCount(1);
 await sub.getByRole("button",{name:"Düzenle",exact:true}).click();
 await editor.locator('[name="recordScope"]').selectOption("asistan-genel");
 await save();
 await expect(picker).toHaveValue("asistan-genel");
 await expect(page.locator(".record-payment")).toHaveCount(1);
 await expect(page.getByRole("button",{name:"Ödemeyi geri al",exact:true})).toBeEnabled();
 page.once("dialog",d=>d.accept());
 await page.getByRole("button",{name:"Ödemeyi geri al",exact:true}).click();
 await expect(page.locator(".record-payment")).toHaveCount(0);
 await expect(sub).toContainText("11.10.2026");
 await expect(page.getByRole("button",{name:"Evi düzenle",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"+ Poliçe ve taahhüt",exact:true}).click();
 await expect(editor.locator('select[name="category"] option')).toHaveText(["Cep telefonu taahhüdü"]);
 await editor.locator("#close").click();
 await picker.selectOption("asistan-eski-ev");
 await page.locator(".record-homeRenewal").filter({hasText:"Aile hattı"}).getByRole("button",{name:"Düzenle",exact:true}).click();
 await editor.locator('[name="recordScope"]').selectOption("asistan-genel");
 await save();
 await expect(page.locator(".record-homeRenewal")).toContainText("Aile hattı");
 await picker.selectOption("asistan-eski-ev");
 await page.getByRole("button",{name:"+ Poliçe ve taahhüt",exact:true}).click();
 await editor.getByRole("combobox",{name:"Tür",exact:true}).selectOption("lease");
 await editor.getByLabel("Kısa ad").fill("Kira 2027");
 await editor.getByLabel("Bitiş tarihi").fill("2027-05-22");
 await save();
 await expect(page.locator(".record-homeRenewal")).toContainText("Kira 2027");
 await page.getByRole("button",{name:"Evi düzenle",exact:true}).click();
 await editor.getByRole("checkbox",{name:/Arşivle/}).check();
 await save();
 await page.getByRole("button",{name:"Ana sayfa",exact:true}).click();
 await expect(page.locator(".card").filter({hasText:"Aile hattı · Genel"})).toBeVisible();
 await expect(page.getByText("Kira 2027")).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole("button",{name:"Yedek",exact:true}).click();
 const file=page.waitForEvent("download");
 await page.getByRole("button",{name:"JSON yedeğini indir",exact:true}).click();
 const fresh=await browser.newContext();
 try{
  const target=await fresh.newPage();
  await target.goto("/#settings");
  target.once("dialog",d=>d.accept());
  await target.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles(await (await file).path());
  await expect(target.locator("#notice")).toContainText("4 kayıt eklendi");
  await target.getByRole("button",{name:"Ev",exact:true}).click();
  const restored=target.getByRole("combobox",{name:"Seçili ev"});
  await restored.selectOption("asistan-genel");
  await expect(target.locator(".record-homeRenewal")).toContainText("Aile hattı");
  await restored.selectOption("asistan-eski-ev");
  await expect(target.locator(".record-homeRenewal")).toContainText("Kira 2027");
 }finally{await fresh.close();}

});
