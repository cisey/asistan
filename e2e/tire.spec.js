import {test,expect} from "@playwright/test";

test("360px: yazlık ve kışlık setlerin tarihleri ve takma ücretleri ayrı kalır",async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto("/");
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Araç adı").fill("Deneme otomobili");
 await dialog.getByLabel("Başlangıç kilometresi").fill("100");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 const summer=page.locator(".tire-card").filter({has:page.getByRole("heading",{name:"Yazlık lastikler",exact:true})});
 const winter=page.locator(".tire-card").filter({has:page.getByRole("heading",{name:"Kışlık lastikler",exact:true})});
 async function purchase(card,date){
  await card.getByRole("button",{name:"Satın alma kaydet"}).click();
  await dialog.getByLabel("Satın alma tarihi").fill(date);
  await dialog.getByRole("button",{name:"Kaydet"}).click();
  await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
 }
 async function fit(card,date,fee){
  await card.getByRole("button",{name:"Takma kaydet"}).click();
  await dialog.getByLabel("Takma tarihi").fill(date);
  await dialog.getByLabel(/Takma ücreti/).fill(fee);
  await dialog.getByRole("button",{name:"Kaydet"}).click();
  await expect(page.locator("#notice")).toHaveText("Kaydedildi.");
 }
 await purchase(summer,"2025-05-10");await purchase(winter,"2025-11-02");
 await fit(summer,"2026-05-01","750");await fit(winter,"2026-11-02","800");await fit(summer,"2027-05-01","950");
 await page.reload();
 await expect(summer).toContainText("10.05.2025");
 await expect(winter).toContainText("02.11.2025");
 await summer.getByText("Geçmiş (3)",{exact:true}).click();
 await expect(summer).toContainText("750");await expect(summer).toContainText("950");
 await expect(summer).not.toContainText("800");
 await expect(summer.getByText(/01\.05\.2026.*750/)).toBeVisible();
 await expect(summer.getByText(/01\.05\.2027.*950/)).toBeVisible();
 await winter.getByText("Geçmiş (2)",{exact:true}).click();
 await expect(winter.getByText(/02\.11\.2026.*800/)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
