import {test,expect} from "@playwright/test";
test("vehicle records, fuel, backup restore and offline reopen",async({page,context})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Araç adı").fill("Deneme otomobili");
 await dialog.getByLabel("Başlangıç kilometresi").fill("100");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.getByRole("heading",{name:"Deneme otomobili"})).toBeVisible();
 async function fuel(km,liters,amount,station){
  await page.getByRole("heading",{name:"Yakıt",exact:true}).locator("..").getByRole("button").click();
  await dialog.getByLabel("Kilometre",{exact:true}).fill(String(km));
  await dialog.getByLabel("Litre",{exact:true}).fill(String(liters));
  await dialog.getByLabel("Toplam tutar (TL)").fill(String(amount));
  await dialog.getByLabel("Depo tamamen doldu").check();
  await dialog.getByLabel("İstasyon").fill(station);
  await dialog.getByRole("button",{name:"Kaydet"}).click();
  await expect(page.getByRole("heading",{name:station})).toBeVisible();
 }
 await fuel(100,40,2000,"İlk dolum");
 await fuel(600,35,1750,"İkinci dolum");
 await expect(page.getByText("7 L/100 km",{exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByText("7 L/100 km",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Yedek",exact:true}).click();
 const downloadPromise=page.waitForEvent("download");
 await page.getByRole("button",{name:"JSON yedeğini indir"}).click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toMatch(/^asistan-.*\.json$/);
 const file=await download.path();
 page.once("dialog",d=>d.accept());
 await page.getByLabel('Yedekten geri yükle',{exact:true}).setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from('{"version":1,"records":[{}]}')});
 await expect(page.locator("#notice")).toContainText("Yükleme başarısız");
 page.removeAllListeners("dialog");
 page.once("dialog",d=>d.accept());
 await page.getByLabel("Geri yükleme yöntemi").selectOption("replace");
 await page.getByLabel('Yedekten geri yükle',{exact:true}).setInputFiles(file);
 await expect(page.locator("#notice")).toContainText("Yedek geri yüklendi");
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBeTruthy();
 await context.setOffline(true);
 await page.reload();
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 await expect(page.getByText("7 L/100 km",{exact:true})).toBeVisible();
});
test("subscription payment is persisted and next due is clamped",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Ev",exact:true}).click();
 await page.getByRole("heading",{name:"Abonelik",exact:true}).locator("..").getByRole("button").click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Abonelik adı").fill("İnternet");
 await dialog.getByLabel("Ödeme tutarı (TL)").fill("500");
 await dialog.getByLabel("Sonraki ödeme tarihi").fill("2027-01-31");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.getByRole("heading",{name:"İnternet",exact:true})).toBeVisible();
 page.once("dialog",d=>d.accept());
 await page.getByRole("button",{name:"Ödeme kaydet"}).click();
 await expect(page.locator("#notice")).toContainText("Ödeme kaydedildi");
 await expect(page.getByText(/Sonraki ödeme tarihi: 28\.02\.2027/)).toBeVisible();
 await expect(page.getByText(/Ödenen vade: 31\.01\.2027/)).toBeVisible();
 await page.reload();
 await expect(page.getByText(/Ödenen vade: 31\.01\.2027/)).toBeVisible();
});

test("document attachment survives reload, download and filters",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Ev",exact:true}).click();
 await page.getByRole("heading",{name:"Fatura",exact:true}).locator("..").getByRole("button").click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Fatura türü").fill("Elektrik");
 await dialog.getByLabel("Fatura tarihi").fill("2026-12-16");
 await dialog.getByLabel("Tutar (TL)").fill("450");
 await dialog.locator('input[name=attachmentFile]').setInputFiles({name:"fatura.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.4\n")});
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.getByRole("heading",{name:"Elektrik",exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole("button",{name:"Belge indir"})).toBeVisible();
 const pending=page.waitForEvent("download");
 await page.getByRole("button",{name:"Belge indir"}).click();
 expect((await pending).suggestedFilename()).toBe("fatura.pdf");
 await page.getByText("Filtrele / Ara",{exact:true}).click();
 await page.getByLabel("Ara",{exact:true}).fill("su");
 await expect(page.getByRole("heading",{name:"Elektrik",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Filtreleri temizle"}).click();
 await expect(page.getByRole("heading",{name:"Elektrik",exact:true})).toBeVisible();
});

test("stale edits and deletion cannot silently overwrite another tab",async({page,context})=>{
 await page.goto("/#house");
 await page.getByRole("heading",{name:"Fatura",exact:true}).locator("..").getByRole("button").click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Fatura türü").fill("Su");
 await dialog.getByLabel("Tutar (TL)").fill("100");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 const card=page.getByRole("heading",{name:"Su",exact:true}).locator("..");
 await expect(card).toBeVisible();
 await card.getByRole("button",{name:"Düzenle"}).click();
 const second=await context.newPage();
 await second.goto("/#house");
 const other=second.getByRole("heading",{name:"Su",exact:true}).locator("..");
 await other.getByRole("button",{name:"Ödendi işaretle",exact:true}).click();
 await expect(other.getByRole("button",{name:"Ödenmedi işaretle",exact:true})).toBeVisible();
 await dialog.getByLabel("Tutar (TL)").fill("999");
 page.once("dialog",d=>d.accept());
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.locator("#notice")).toContainText("başka bir sekmede");
 await dialog.getByRole("button",{name:"Kapat"}).click();
 await page.reload();
 await expect(card.getByText(/100 ₺/)).toBeVisible();
 await expect(card.getByRole("button",{name:"Ödenmedi işaretle",exact:true})).toBeVisible();
});

test("compact mobile vehicle screen has distinct accents and no redundant selector",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/#car");
 await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Araç adı").fill("Honda City");
 await dialog.getByLabel("Başlangıç kilometresi").fill("72944");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.getByText("72.944 km",{exact:true})).toBeVisible();
 await expect(page.getByLabel("Seçili araç")).toHaveCount(0);
 await expect(page.locator(".metric.tone-blue")).toBeVisible();
 await expect(page.locator(".metric.tone-orange")).toBeVisible();
 const dimensions=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,bottom:document.querySelector(".tone-green").getBoundingClientRect().bottom,nav:document.querySelector("nav").getBoundingClientRect().height}));
 expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
 expect(dimensions.nav).toBeLessThanOrEqual(60);
 expect(dimensions.bottom).toBeLessThan(450);
 await page.getByRole("button",{name:"+ Ekle",exact:true}).first().click();
 await dialog.getByLabel("Araç adı").fill("İkinci araç");
 await dialog.getByLabel("Başlangıç kilometresi").fill("10");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.getByLabel("Seçili araç")).toBeVisible();
 await page.getByRole("button",{name:"Temayı değiştir"}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme",/light|dark/);
});

test("home modules are directly clickable and version is visible",async({page})=>{
 await page.goto("/");
 await expect(page.getByText("Sürüm 1.2.3",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:/Araç Asistanı/}).click();
 await expect(page.getByRole("heading",{name:"Araç Asistanı",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Ana sayfa",exact:true}).click();
 await page.getByRole("button",{name:/Ev Asistanı/}).click();
 await expect(page.getByRole("heading",{name:"Ev Asistanı",exact:true})).toBeVisible();
});

test("quick entry and separate reports remain accessible on compact screens",async({page})=>{
 await page.setViewportSize({width:320,height:720});
 await page.goto("/#car");
 await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const dialog=page.locator("#editor");
 await dialog.getByLabel("Araç adı").fill("Test");
 await dialog.getByLabel("Başlangıç kilometresi").fill("100");
 await dialog.getByRole("button",{name:"Kaydet"}).click();
 await page.getByRole("button",{name:"+ Yakıt ekle",exact:true}).click();
 await expect(dialog.getByRole("heading",{name:"Yakıt ekle",exact:true})).toBeVisible();
 await dialog.getByRole("button",{name:"Kapat"}).click();
 await expect(page.getByText("Yolculuk maliyeti hesapla",{exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Rapor ve hesaplayıcı",exact:true}).click();
 await expect(page.getByText("Yolculuk maliyeti hesapla",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Kayıtlar",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Yakıt",exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.getByRole("button",{name:"Ev",exact:true}).click();
 await page.getByRole("button",{name:"+ Fatura ekle",exact:true}).click();
 await expect(dialog.getByRole("heading",{name:"Fatura ekle",exact:true})).toBeVisible();
 await dialog.getByRole("button",{name:"Kapat"}).click();
 await page.getByRole("button",{name:"Rapor ve tüketim",exact:true}).click();
 await expect(page.getByText("Yıllık gider raporu",{exact:true})).toBeVisible();
});

test("manual mileage and CSV export keep records available",async({page})=>{
 await page.goto("/#car");await page.getByRole("button",{name:"+ Ekle",exact:true}).click();
 const dialog=page.locator("#editor");await dialog.getByLabel("Araç adı").fill("Test otomobil");await dialog.getByLabel("Başlangıç kilometresi").fill("100");await dialog.getByRole("button",{name:"Kaydet"}).click();
 await page.getByRole("button",{name:"Kilometre kaydet",exact:true}).click();await dialog.getByLabel("Kilometre",{exact:true}).fill("500");await dialog.getByLabel("Not",{exact:true}).fill("Sakarya gezisi öncesi");await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.locator(".metric.tone-green .stat")).toHaveText("500 km");
 await page.getByRole("button",{name:"Kilometre kaydet",exact:true}).click();await dialog.getByLabel("Kilometre",{exact:true}).fill("750");await dialog.getByLabel("Not",{exact:true}).fill("Sakarya gezisi dönüşü");await dialog.getByRole("button",{name:"Kaydet"}).click();
 await expect(page.locator(".metric.tone-green .stat")).toHaveText("750 km");
 await page.reload();
 const before=page.locator(".record-mileage").filter({hasText:"Sakarya gezisi öncesi"});
 const after=page.locator(".record-mileage").filter({hasText:"Sakarya gezisi dönüşü"});
 await expect(before).toContainText("500 km");await expect(after).toContainText("750 km");
 await page.getByRole("button",{name:"Yedek",exact:true}).click();
 const pending=page.waitForEvent("download");await page.getByRole("button",{name:"Tüm kayıtları CSV indir",exact:true}).click();const file=await pending;expect(file.suggestedFilename()).toMatch(/\.csv$/);
 await page.reload();await page.getByRole("button",{name:"Araç",exact:true}).click();await expect(page.locator(".metric.tone-green .stat")).toHaveText("750 km");
});

test("install assets and guidance available",async({page,request})=>{
 await page.goto("/#settings");await expect(page.getByRole("heading",{name:"Ana ekrana kur"})).toBeVisible();
 const manifest=await (await request.get("/manifest.webmanifest")).json();
 for(const size of [192,512]){const icon=manifest.icons.find(x=>x.sizes===size+"x"+size);expect(icon).toBeTruthy();const result=await request.get("/"+icon.src.replace("./",""));expect(result.ok()).toBeTruthy();const png=await result.body();expect(png.readUInt32BE(16)).toBe(size);expect(png.readUInt32BE(20)).toBe(size);}
});
test("fuel report and Atlas route link available",async({page})=>{
 await page.goto("/#car");await page.getByRole("button",{name:"+ Ekle",exact:true}).click();const dialog=page.locator("#editor");await dialog.getByLabel("Araç adı").fill("Test");await dialog.getByLabel("Başlangıç kilometresi").fill("100");await dialog.getByRole("button",{name:"Kaydet"}).click();
 for(const [km,liters] of [[100,40],[600,35]]){await page.getByRole("button",{name:"+ Yakıt ekle",exact:true}).click();await dialog.getByLabel("Kilometre",{exact:true}).fill(String(km));await dialog.getByLabel("Litre",{exact:true}).fill(String(liters));await dialog.getByLabel("Toplam tutar (TL)").fill(String(liters*50));await dialog.getByLabel("Depo tamamen doldu").check();await dialog.getByRole("button",{name:"Kaydet"}).click();await expect(dialog).not.toBeVisible();}
 await page.getByRole("button",{name:"Rapor ve hesaplayıcı",exact:true}).click();await page.getByText("Yakıt tüketim geçmişi",{exact:true}).click();await expect(page.locator(".fuel-interval")).toContainText("7 L/100 km");await page.getByText("Yolculuk maliyeti hesapla",{exact:true}).click();await expect(page.getByRole("link",{name:"Türkiye Atlası ile rota planla"})).toHaveAttribute("href","https://cisey.github.io/turkiye-atlasi/");
});

test("merge backup adds records without replacing conflicting data",async({page})=>{
 await page.goto("/#house");await page.getByRole("button",{name:"+ Fatura ekle",exact:true}).click();const dialog=page.locator("#editor");await dialog.getByLabel("Fatura türü").fill("Su");await dialog.getByLabel("Tutar (TL)").fill("100");await dialog.getByRole("button",{name:"Kaydet"}).click();await expect(page.getByRole("heading",{name:"Su",exact:true})).toBeVisible();
 const rows=await page.evaluate(async()=>{const db=await import("/db.js?v=16");return db.all();});
 await page.getByRole("button",{name:"Yedek",exact:true}).click();await page.getByLabel("Geri yükleme yöntemi").selectOption("merge");
 const incoming={version:1,records:[{...rows[0],amount:999},{id:"new-item",type:"shopping",name:"Süt"}]};
 page.once("dialog",d=>d.accept());await page.getByLabel('Yedekten geri yükle',{exact:true}).setInputFiles({name:"merge.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(incoming))});
 await expect(page.locator("#notice")).toContainText("1 kayıt eklendi");await page.getByRole("button",{name:"Ev",exact:true}).click();await expect(page.getByRole("heading",{name:"Su",exact:true}).locator("..")).toContainText("100 ₺");await expect(page.getByRole("heading",{name:"Süt",exact:true})).toBeVisible();
});

test("empty replacement has second confirmation and durable local recovery with downloads blocked",async({browser})=>{
 const context=await browser.newContext({acceptDownloads:false});const page=await context.newPage();await page.goto("/#house");
 await page.getByRole("button",{name:"+ Fatura ekle",exact:true}).click();const dialog=page.getByRole("dialog",{name:"Fatura ekle"});await dialog.getByLabel("Fatura türü").fill("Su");await dialog.getByLabel("Tutar (TL)").fill("100");await dialog.getByRole("button",{name:"Kaydet"}).click();await expect(page.getByRole("heading",{name:"Su",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Yedek",exact:true}).click();const mode=page.getByLabel("Geri yükleme yöntemi");await expect(mode).toHaveValue("merge");await mode.selectOption("replace");
 const empty={name:"empty.json",mimeType:"application/json",buffer:Buffer.from('{"version":1,"records":[]}')};const input=page.getByLabel("Yedekten geri yükle",{exact:true});
 page.once("dialog",d=>d.accept());await input.setInputFiles(empty);const second=page.getByRole("dialog",{name:"Boş yedek uyarısı"});await expect(second).toBeVisible();await second.getByRole("button",{name:"Vazgeç",exact:true}).click();await expect(second).not.toBeVisible();await expect(input).toBeEnabled();
 await page.getByRole("button",{name:"Ev",exact:true}).click();await expect(page.getByRole("heading",{name:"Su",exact:true})).toBeVisible();await page.getByRole("button",{name:"Yedek",exact:true}).click();await page.getByLabel("Geri yükleme yöntemi").selectOption("replace");
 const accept=d=>d.accept();page.on("dialog",accept);await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles(empty);await expect(second).toBeVisible();await second.getByRole("button",{name:"Tüm kayıtları kaldır",exact:true}).click();await expect(page.locator("#notice")).toContainText("Yedek geri yüklendi");await expect.poll(()=>page.evaluate(async()=>{const db=await import("/db.js?v=16");return (await db.all()).length;})).toBe(0);await page.reload();await page.getByRole("button",{name:"Önceki veri kümesini geri al"}).click();await expect(page.locator("#notice")).toContainText("Önceki veri kümesi geri getirildi");page.off("dialog",accept);await page.getByRole("button",{name:"Ev",exact:true}).click();await expect(page.getByRole("heading",{name:"Su",exact:true}).locator("..")).toContainText("100 ₺");await context.close();
});
test("record dialog accessible name and keyboard focus return",async({page})=>{await page.goto("/#house");const button=page.getByRole("button",{name:"+ Fatura ekle",exact:true});await button.focus();await page.keyboard.press("Enter");await expect(page.getByRole("dialog",{name:"Fatura ekle"})).toBeVisible();await page.keyboard.press("Escape");await expect(button).toBeFocused();});

test("v1 IndexedDB migrates to v2 without losing records",async({page})=>{
 await page.route("**/migration-fixture",route=>route.fulfill({contentType:"text/html",body:"<!doctype html><title>Migration fixture</title>"}));
 await page.goto("/migration-fixture");
 await page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open("cisey-asistan-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("records",{keyPath:"id"});r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,tx=db.transaction("records","readwrite");tx.objectStore("records").put({id:"legacy-v",type:"vehicle",name:"Eski araç",odometer:72944});tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>reject(tx.error);};}));
 await page.goto("/#car");await expect(page.getByRole("heading",{name:"Eski araç",exact:true})).toBeVisible();await expect(page.locator(".metric.tone-green .stat")).toHaveText("72.944 km");
 const schema=await page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open("cisey-asistan-v1");r.onsuccess=()=>{const db=r.result;resolve({version:db.version,stores:[...db.objectStoreNames]});db.close();};r.onerror=()=>reject(r.error);}));
 expect(schema).toEqual({version:2,stores:["records","recovery"]});
 await page.reload();await expect(page.getByRole("heading",{name:"Eski araç",exact:true})).toBeVisible();
});
test("restore first confirmation cancellation keeps data",async({page})=>{
 await page.goto("/#house");await page.getByRole("button",{name:"+ Fatura ekle",exact:true}).click();const dialog=page.getByRole("dialog",{name:"Fatura ekle"});await dialog.getByLabel("Fatura türü").fill("Elektrik");await dialog.getByLabel("Tutar (TL)").fill("150");await dialog.getByRole("button",{name:"Kaydet"}).click();await expect(page.getByRole("heading",{name:"Elektrik",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Yedek",exact:true}).click();await page.getByLabel("Geri yükleme yöntemi").selectOption("replace");
 page.once("dialog",d=>d.dismiss());const input=page.getByLabel("Yedekten geri yükle",{exact:true});await input.setInputFiles({name:"empty.json",mimeType:"application/json",buffer:Buffer.from('{"version":1,"records":[]}')});await expect(input).toHaveValue("");await expect(page.getByRole("dialog",{name:"Boş yedek uyarısı"})).not.toBeVisible();
 await page.getByRole("button",{name:"Ev",exact:true}).click();await expect(page.getByRole("heading",{name:"Elektrik",exact:true})).toBeVisible();
});

test("ambiguous imported fuel records are not reported until the user specifies order",async({page})=>{
 await page.goto("/#settings");
 const vehicle={id:"v",type:"vehicle",name:"Test otomobil",odometer:1000};
 const base={id:"f1",type:"fuel",vehicle:"v",date:"2026-01-01",odometer:1000,liters:40,amount:2000,full:true,name:"Başlangıç"};
 const full={...base,id:"f2",date:"2026-01-02",odometer:1500,liters:20,amount:1000,name:"Tam dolum"};
 const partial={...full,id:"f3",liters:5,amount:250,full:false,name:"Kısmi dolum"};
 page.once("dialog",d=>d.accept());
 await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:"fuel.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,records:[vehicle,base,full,partial]}))});
 await expect(page.locator("#notice")).toContainText("4 kayıt eklendi");
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 await expect(page.getByText(/Bazı dolumların sırası belirsiz/)).toBeVisible();
 await expect(page.locator(".metric.tone-blue .stat")).toHaveText("—");
 for(const [name,order] of [["Kısmi dolum","1"],["Tam dolum","2"]]){
  await page.getByRole("heading",{name,exact:true}).locator("..").getByRole("button",{name:"Düzenle"}).click();
  const editor=page.locator("#editor");await editor.getByLabel("Aynı gün ve km için dolum sırası (isteğe bağlı)").fill(order);
  await editor.getByRole("button",{name:"Kaydet"}).click();await expect(editor).not.toBeVisible();
 }
 await expect(page.locator(".metric.tone-blue .stat")).toHaveText("5 L/100 km");
 await expect(page.getByText(/Bazı dolumların sırası belirsiz/)).toHaveCount(0);
});
test("merge exposes contradictory chronology and retains both fuel records",async({page})=>{
 await page.goto("/#settings");
 const vehicle={id:"v",type:"vehicle",name:"Test otomobil",odometer:1000};
 const fuel={id:"a",type:"fuel",vehicle:"v",date:"2026-01-03",odometer:1500,liters:20,amount:1000,full:true,name:"Sonraki tarih"};
 const upload=async(records,expected)=>{
  const confirmation=page.waitForEvent("dialog").then(async d=>{const message=d.message();await d.accept();return message;});
  await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:"merge.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,records}))});
  const message=await confirmation;if(expected)expect(message).toContain(expected);
 };
 await upload([vehicle,fuel]);await expect(page.locator("#notice")).toContainText("2 kayıt eklendi");
 await upload([vehicle,{...fuel,id:"b",date:"2026-01-01",odometer:2000,name:"Önceki tarih"}],"tarih/km çelişkisi");
 await expect(page.locator("#notice")).toContainText("Kilometre geçmişini kontrol edin");
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 await expect(page.getByText(/Tarih ve kilometre çelişkisi var/)).toBeVisible();
 await expect(page.locator(".metric.tone-blue .stat")).toHaveText("—");
 await expect(page.getByRole("heading",{name:"Sonraki tarih",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Önceki tarih",exact:true})).toBeVisible();
});

test("undo latest subscription payment restores due atomically and older payment cannot be undone",async({page})=>{
 await page.goto("/#house");await page.getByRole("button",{name:"+ Abonelik ekle",exact:true}).click();
 const dialog=page.locator("#editor");await dialog.getByLabel("Abonelik adı").fill("İnternet");await dialog.getByLabel("Ödeme tutarı (TL)").fill("500");await dialog.getByLabel("Sonraki ödeme tarihi").fill("2027-01-31");await dialog.getByRole("button",{name:"Kaydet"}).click();
 const accept=d=>d.accept();page.on("dialog",accept);
 await page.getByRole("button",{name:"Ödeme kaydet",exact:true}).click();await expect(page.getByText(/Sonraki ödeme tarihi: 28\.02\.2027/)).toBeVisible();
 await page.getByRole("button",{name:"Ödeme kaydet",exact:true}).click();await expect(page.getByText(/Sonraki ödeme tarihi: 31\.03\.2027/)).toBeVisible();
 await expect(page.getByRole("button",{name:"Ödemeyi geri al",exact:true})).toHaveCount(1);
 await page.getByRole("button",{name:"Ödemeyi geri al",exact:true}).click();await expect(page.getByText(/Sonraki ödeme tarihi: 28\.02\.2027/)).toBeVisible();
 await expect(page.getByText(/Ödenen vade: 28\.02\.2027/)).toHaveCount(0);
 await page.reload();await expect(page.getByText(/Ödenen vade: 31\.01\.2027/)).toBeVisible();
 await page.getByRole("button",{name:"Ödemeyi geri al",exact:true}).click();await expect(page.getByText(/Sonraki ödeme tarihi: 31\.01\.2027/)).toBeVisible();
 await expect(page.getByRole("button",{name:"Ödemeyi geri al",exact:true})).toHaveCount(0);page.off("dialog",accept);
});

test("trip calculator uses explicit latest fuel order and leaves ambiguous price blank",async({page})=>{
 await page.goto("/#settings");
 const v={id:"v",type:"vehicle",name:"Test otomobil",odometer:500};
 const a={id:"a",type:"fuel",vehicle:"v",date:"2026-01-01",odometer:500,liters:10,amount:500,full:true,order:1,name:"İlk dolum"};
 const b={...a,id:"b",amount:600,order:2,name:"Son dolum"};
 page.once("dialog",d=>d.accept());await page.getByLabel("Yedekten geri yükle",{exact:true}).setInputFiles({name:"fuel.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,records:[v,a,b]}))});
 await expect(page.locator("#notice")).toContainText("3 kayıt eklendi");
 await page.getByRole("button",{name:"Araç",exact:true}).click();
 const report=page.getByRole("button",{name:"Rapor ve hesaplayıcı",exact:true});await report.click();
 await page.getByText("Yolculuk maliyeti hesapla",{exact:true}).click();
 await expect(page.getByLabel("Yakıt fiyatı (TL/L)",{exact:true})).toHaveValue("60");
 await page.getByLabel("Mesafe (km)",{exact:true}).fill("100");await page.getByLabel("Tüketim (L/100 km)",{exact:true}).fill("8");await expect(page.getByText("8 L · 480 ₺",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Kayıtlar",exact:true}).click();
 await page.getByRole("heading",{name:"Son dolum",exact:true}).locator("..").getByRole("button",{name:"Düzenle"}).click();
 const editor=page.locator("#editor");await editor.getByLabel("Aynı gün ve km için dolum sırası (isteğe bağlı)").fill("");await editor.getByRole("button",{name:"Kaydet"}).click();await expect(editor).not.toBeVisible();
 await report.click();await page.getByText("Yolculuk maliyeti hesapla",{exact:true}).click();
 await expect(page.getByLabel("Yakıt fiyatı (TL/L)",{exact:true})).toHaveValue("");await expect(page.getByText(/Son yakıt fiyatı belirlenemedi/)).toBeVisible();
 await page.getByLabel("Mesafe (km)",{exact:true}).fill("100");await page.getByLabel("Tüketim (L/100 km)",{exact:true}).fill("8");await page.getByLabel("Yakıt fiyatı (TL/L)",{exact:true}).fill("60");await expect(page.getByText("8 L · 480 ₺",{exact:true})).toBeVisible();
});
test("car and home report controls retain keyboard focus and sequential tab order",async({page})=>{
 await page.goto("/#car");await page.getByRole("button",{name:"+ Ekle",exact:true}).click();const editor=page.locator("#editor");await editor.getByLabel("Araç adı").fill("Test");await editor.getByLabel("Başlangıç kilometresi").fill("100");await editor.getByRole("button",{name:"Kaydet"}).click();await expect(editor).not.toBeVisible();
 for(const [module,label,summary] of [["Araç","Rapor ve hesaplayıcı","Yolculuk maliyeti hesapla"],["Ev","Rapor ve tüketim","Yıllık gider raporu"]]){
  await page.getByRole("button",{name:module,exact:true}).click();
  const reports=page.getByRole("button",{name:label,exact:true}),records=page.getByRole("button",{name:"Kayıtlar",exact:true});
  await reports.focus();await page.keyboard.press("Enter");await expect(reports).toBeFocused();await expect(reports).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("Tab");await expect(page.getByText(summary,{exact:true})).toBeFocused();
  await page.keyboard.press("Shift+Tab");await expect(reports).toBeFocused();await page.keyboard.press("Shift+Tab");await expect(records).toBeFocused();
  await page.keyboard.press("Space");await expect(records).toBeFocused();await expect(records).toHaveAttribute("aria-pressed","true");await page.keyboard.press("Tab");await expect(reports).toBeFocused();
 }
});

test("duplicate hash notification does not destroy focused report controls",async({page})=>{
 await page.goto("/#house");
 const reports=page.getByRole("button",{name:"Rapor ve tüketim",exact:true});
 await reports.focus();await page.keyboard.press("Enter");await expect(reports).toBeFocused();
 await page.evaluate(()=>window.dispatchEvent(new HashChangeEvent("hashchange")));
 await expect(reports).toBeFocused();
 await page.keyboard.press("Tab");await expect(page.getByText("Yıllık gider raporu",{exact:true})).toBeFocused();
 await page.evaluate(()=>window.dispatchEvent(new HashChangeEvent("hashchange")));
 await expect(page.getByText("Yıllık gider raporu",{exact:true})).toBeFocused();
 await page.getByRole("button",{name:"Ana sayfa",exact:true}).click();
 await expect(page).toHaveURL(/#home$/);
 await page.goBack();await expect(page).toHaveURL(/#house$/);
 await expect(reports).toHaveAttribute("aria-pressed","true");
});
