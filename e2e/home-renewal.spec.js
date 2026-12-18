import {test,expect} from "@playwright/test";

test("360px: yerel taahhüt hatırlatmaya ve JSON yedeğine girer; Takvim adı seçime bağlıdır",async({page,browser})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto("/#house");
 await page.getByRole("button",{name:"+ Poliçe ve taahhüt",exact:true}).click();
 const editor=page.locator("#editor");
 await editor.getByRole("combobox",{name:"Tür",exact:true}).selectOption("mobile");
 await editor.getByLabel("Kısa ad",{exact:true}).fill("Örnek ikinci hat");
 await editor.getByLabel("Bitiş tarihi",{exact:true}).fill("2027-12-31");
 await editor.getByLabel(/Tutar/).fill("400");
 await editor.getByLabel(/Not/).fill("Örnek not");
 await editor.getByRole("button",{name:"Kaydet",exact:true}).click();
 await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
 await page.getByRole("button",{name:"Ana sayfa",exact:true}).click();
 const entry=page.locator(".card").filter({hasText:"Örnek ikinci hat"});
 await expect(entry).toContainText("31.12.2027");
 await entry.getByText("Takvim’e ekle",{exact:true}).click();
 const link=entry.getByRole("link",{name:"Google Takvim taslağını aç"});
 const params=async()=>new URL(await link.getAttribute("href")).searchParams;
 expect((await params()).get("text")).toBe("Hatırlatma: Cep telefonu taahhüdü");
 await entry.getByRole("checkbox",{name:"Kısa adı Takvim başlığına ekle"}).check();
 expect((await params()).get("text")).toContain("Örnek ikinci hat");
 expect((await params()).has("details")).toBe(false);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole("button",{name:"Yedek",exact:true}).click();
 const download=page.waitForEvent("download");
 await page.getByRole("button",{name:"JSON yedeğini indir"}).click();
 const file=await (await download).path();
 const fresh=await browser.newContext();
 try{
  const other=await fresh.newPage();
  await other.goto(new URL("/#settings",page.url()).href);
  other.once("dialog",d=>d.accept());
  await other.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles(file);
  await expect(other.locator("#notice")).toContainText("1 kayıt eklendi");
  await other.getByRole("button",{name:"Ev",exact:true}).click();
  await expect(other.getByLabel("Kayıt türü")).toBeHidden();
  await other.getByText("Filtrele / Ara",{exact:true}).click();
  await other.getByLabel("Kayıt türü").selectOption("homeRenewal");
  const card=other.locator(".record-homeRenewal").filter({hasText:"Örnek ikinci hat"});
  await expect(card).toContainText("400");await expect(card).toContainText("Örnek not");
 }finally{await fresh.close();}
});

test("Araç'ta + Lastik kısayolu doğru bölüme ve takma formuna gider",async({page})=>{
 await page.goto("/#car");
 await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const editor=page.locator("#editor");
 await editor.getByLabel("Araç adı").fill("Deneme aracı");
 await editor.getByLabel("Başlangıç kilometresi").fill("100");
 await editor.getByRole("button",{name:"Kaydet",exact:true}).click();
 await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
 await page.getByRole("button",{name:"Rapor ve hesaplayıcı",exact:true}).click();
 await page.getByRole("button",{name:"+ Lastik",exact:true}).click();
 await expect(page.getByLabel("Kayıt türü")).toHaveValue("tire");
 await expect(page.getByRole("heading",{name:"Lastikler",exact:true})).toBeFocused();
 await page.locator(".tire-card").filter({hasText:"Yazlık lastikler"}).getByRole("button",{name:"Takma kaydet"}).click();
 await expect(editor.getByLabel(/Takma ücreti/)).toBeVisible();
});
