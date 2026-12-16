# Bağımsız denetim bulgu takibi — 0.11
Kaynak denetim: af478fc7f84ac2b31e77d4d5931af523475aef2b; 44/44 model, 10/11 Chromium. Pages başarılı, browser CI başarısız.
| Bulgu | Yapılan | Durum |
|---|---|---|
| ASA-01 | Birleştirme varsayılan, boş yedek ikinci onay, aynı IndexedDB transaction içinde önceki veri kümesi ayrı recovery store'da, geri al ile takas. Tek kopya; tarayıcı silinirse kaybolur. | CI ve bağımsız tekrar bekliyor |
| ASA-02 | İsteğe bağlı sıra, belirsiz tam dolum grupları dışlanır, UI uyarısı. Eski aynı km testi açık sıra ile aynı beklentiyi koruyor; yeni belirsizlik regresyonları var. | Model kontrolü geçti, bağımsız tekrar bekliyor |
| ASA-03 | Birleşimde tarih/km çelişkisi bildiriliyor; kayıtlar korunur, etkilenen aracın tüm yakıt istatistiği geçici gizlenir (muhafazakâr). | Model kontrolü geçti, bağımsız tekrar bekliyor |
| ASA-04 | Yedekten geri yükle etiketiyle seçici, eski replace akışı açıkça seçilir. Beklentiler korunur. | CI bekliyor |
| ASA-05 | README ve arayüzde same-origin, hassas belge uyarısı. Ayrı origin sağlanmadı. | Açık |
| ASA-06 | Erken vade onayı belirginleştirildi; otomatik geri alma yok. | Kısmi, tekrar bekliyor |
| ASA-07 | aria-labelledby ve klavye odak testi. | CI bekliyor |
Fiziksel cihaz kurulumu, disk doluluğu ve doğal kota/temizlik, Excel davranışı doğrulanmadı. DB v2 yükseltmesinde eski sekmeler kapanmalı; veri deposu adı değişmedi. Ücretli servis yok.

## 0.12 ara doğrulama
0.11 CI 49810034793: model başarılı, Chromium 12/13; ASA-04 birleştirme ve ASA-07 odak testi geçti, ASA-01 ikinci onay senaryosu başarısız (yalnız bir native dialog görüldü). 0.12 ikinci onayı gerçek uygulama dialog'una taşıdı; test hem iptali hem tam silme ve kurtarmayı kontrol ediyor, beklentiler gevşetilmedi. Yedek işlemi sırasında focus refresh engellendi, seçim dosya okunmadan yakalanıyor. v1→v2 veri koruma ve ilk onay iptal senaryoları eklendi. Yeni CI ve bağımsız doğrulama açık.

## 0.13 ara doğrulama
0.12 CI 49810570643: 49 model geçti, Chromium 14/15. ASA-01 boş paket iptal/silme/kurtarma ve v1→v2 yükseltme testleri geçti. Tek başarısızlık eski yakıt testinin iki dialog eşlemesi. Editör seçicisi #editor ile sınırlandı, bütün beklentiler korundu. ASA-02/03 için iki kullanıcı arayüzü regresyonu eklendi. Başlangıçta DB açılamazsa boş verilerle gezinme engellendi. Yeni CI ve bağımsız doğrulama bekliyor.

## 0.14
0.13 CI 49811388266 başarılı (49 model, 17 Chromium). ASA-06: yeni ödemelerde önceki abonelik bilgisi kaydedilir, son ödeme ve değiştirilmemiş abonelik için tek IndexedDB transaction ile geri alma; eski ödemelere tahmini geri alma yok. İlişkili ödeme düzenleme kapatıldı; geçmişten silme ayrı ve vade geri alınmaz. ASA-05: ayrı origin sağlanmadı; hassas belge saklama uyarısı sürüyor. 53 model kontrolü geçti; yeni CI ve bağımsız denetim bekliyor.

## İkinci bağımsız denetim ve 0.15
Denetlenen SHA 6ee2ce4763f43d63aacdb6e52a7c30cd30a891c0: bağımsız raporda 53/53 Node, 18/18 Chromium, üç mutasyon farkı doğrulandı; CI 49811905397 ve Pages 49811902929 başarılı, 10/10 canlı dosya eşleşti. ASA-01/02/03/04/06/07 bağımsız kapandı. ASA-05 açık (ayrı origin yok), hassas evrak için kabul yok. ASA-08 son fiyat: eşit tarih/km için benzersiz pozitif sıra zorunlu, yoksa fiyat boş ve açıklama var. ASA-09 bölüm geçişinde yeniden çizilen seçili düğmeye odak döner. 56 model assertion araç ortamında geçti. 2 yeni hedefli Chromium senaryosu; CI ve hedefli bağımsız kabul bekliyor. Fiziksel mobil, doğal kota/disk, Excel açık.

## 0.16
0.15 CI 49813743093: Node 56/56, Chromium 19/20. ASA-08 tarayıcı kabulü geçti; ek 7 model vakası ve iki geçici mutasyon (sıralamayı kaldırma ve belirsizlik kontrolünü kaldırma) beklenen farkı gösterdi. ASA-09 Ev Tab testi başarısız: seçili düğmeden sonraki özet odaklanmadı. Aynı hash için ikinci çizimi ve değişmeyen kayıtlarda focus refresh çizimini engelleyen düzeltme eklendi; neden hipotezi CI/bağımsız kabul bekliyor. Önceki test beklentileri aynen korundu, yinelenen hash ve geri gezinme testi eklendi. 21 Chromium senaryosu. TARGETED_ACCEPTANCE_REQUEST.md hazır. ASA-05 açık.

## 1.0 son kabul durumu
Bağımsız hedefli rapor, 16 Aralık 2026, v0.16 63ac4726d3709dffbaea268fc0a79a6a51a3731c: ASA-08 ve ASA-09 kapandı. Önceki ASA-01/02/03/04/06/07 kapalı, ASA-05 açık. 8/9 kapalı. 56/56 Node, 21/21 Chromium, 10/10 canlı eşleşme; CI 49814163663 ve Pages 49814162248 başarılı. Hassas olmayan kişisel kayıtlar için kabul. Fiziksel cihaz, doğal kota/disk ve Excel doğrulanmadı. 1.0 yalnız sürüm metadata değişiklikleri; yeni CI/Pages sonucu ayrı.
