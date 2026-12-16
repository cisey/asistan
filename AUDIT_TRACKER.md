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
