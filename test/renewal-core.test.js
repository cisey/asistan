import test from 'node:test';
import assert from 'node:assert/strict';
import {dateValid, proposedDate, calendarLink, checkPdf, PrivateDrive} from '../renewal-core.js';
test('Yalnız etiketli ve benzersiz bitiş tarihi önerilir',()=>{
  assert.equal(proposedDate('Başlangıç 4.1.2026 POLİÇE BİTİŞ TARİHİ: 5.2.2027'), '2027-02-05');
  assert.equal(proposedDate('20.02.2027 · 15.12.2026'), '');
  assert.equal(proposedDate('Bitiş tarihi: 30.02.2027'), '');
  assert.equal(proposedDate('Bitiş tarihi: 04.03.2027; Bitiş tarihi: 09.03.2027'), '');
  assert.equal(dateValid('2028-02-29'),true);
});
test('Takvim URL’si yalnız genel başlık/tarih içerir, 30 gün yıl sınırını aşar',()=>{
  const u=new URL(calendarLink('casco','2027-01-14',30));
  assert.equal(u.searchParams.get('dates'),'20261215/20261216');
  assert.deepEqual([...u.searchParams.keys()],['action','text','dates']);
  assert.equal(u.hostname,'calendar.google.com');
});
test('Yalnız geçerli boyut ve PDF imzalı dosya kabul edilir',async()=>{
  await checkPdf(new Blob(['%PDF-1.4\n']));
  await assert.rejects(checkPdf(new Blob(['not a pdf'])),/PDF/);
});
test('Drive yalnız doğru kapsam ve özel mülkiyeti bekleyen dosyaları listeler',async t=>{
  const seen=[]; const base={id:'abcdef',mimeType:'application/pdf',ownedByMe:true,shared:false,appProperties:{kind:'asistan-renewal',type:'casco',end:'2027-01-01'}};
  t.mock.method(globalThis,'fetch',async (u, init)=>{seen.push([u,init]);return Response.json({files:[base,{...base,id:'shared',shared:true},{...base,id:'wrongAcct',ownedByMe:false}]});});
  const db=new PrivateDrive('ephemeral');const rows=await db.list();assert.deepEqual(rows.map(x=>x.id),['abcdef']);assert.equal(seen[0][1].credentials,'omit');assert.equal(seen[0][1].cache,'no-store');assert.equal(seen[0][1].headers.Authorization,'Bearer ephemeral');
  db.clear();await assert.rejects(db.list(),/sona erdi/);assert.equal(seen.length,1);
});

test('Drive senkron düzenlemede eski sürüm üzerine yazılmaz ve arşiv geri alınabilir',async t=>{
  let patchCount=0;
  const item={id:'example_record',mimeType:'application/json',ownedByMe:true,shared:false,appProperties:{kind:'asistan-renewal',type:'phone',end:'2027-01-01',rev:'starting'}};
  t.mock.method(globalThis,'fetch',async (url, init)=>{
    if(init.method==='PATCH'){
      patchCount++;
      const patch=JSON.parse(init.body);
      assert.equal(patch.trashed,undefined);
      item.appProperties={...item.appProperties,...patch.appProperties};
      for(const [k,v] of Object.entries(item.appProperties))assert.ok(Buffer.byteLength(k+v,'utf8')<=124);
    }
    return Response.json(url.pathname.endsWith('/files')?{files:[item]}:item);
  });
  const drive=new PrivateDrive('ephemeral'),[initial]=await drive.list();
  const edited=await drive.edit(initial,{type:'internet',date:'2027-05-15',label:'Örnek İnternet',operator:'Türk Operatör',plan:'💬'.repeat(30),fee:'549,90'});
  assert.equal(edited.plan,'💬'.repeat(25));assert.equal(edited.feeKurus,54990);
  await assert.rejects(drive.archive(initial,true),/Kayıt değişmiş/);
  assert.equal(patchCount,1);
  const archived=await drive.archive(edited,true);assert.equal(archived.archived,true);
  assert.equal(archived.feeKurus,54990);
  assert.equal((await drive.archive(archived,false)).archived,false);
});

test("Ortak başlangıç/bitiş başlığı ve yan yana tarihlerde tahmin edilmez",()=>{
  assert.equal(proposedDate("Başlangıç / Bitiş Tarihi: 18.12.2025 18.12.2026"),"");
  assert.equal(proposedDate("Başlangıç tarihi ve Bitiş Tarihi: 18.12.2025"),"");
  assert.equal(proposedDate("Bitiş tarihi: 18.12.2025 – 18.12.2026"),"");
  assert.equal(proposedDate("Başlangıç Tarihi: 18.12.2025 Bitiş Tarihi: 18.12.2026"),"2026-12-18");
});
