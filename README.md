# Asistan 1.5

Kişisel yaşam yönetimi için sunucusuz, Türkçe, mobil öncelikli uygulama. İlk modüller Araç ve Ev Asistanı.

🌐 **Canlı site:** [https://cisey.pages.dev/](https://cisey.pages.dev/)

Veriler cihazdaki IndexedDB içinde tutulur; GitHub'a gönderilmez. Cihazlar arası otomatik eşitleme yoktur. Düzenli JSON yedeği alın.

- [Geliştirme durumu ve devir notları](DEVIR.md)
- [Yenilemeler: önizleme, kurulum ve kabul](YENILEMELER-KURULUM.md)
- [Yol haritası](ROADMAP.md)

## Kullanım
[Telefon için kullanım rehberini aç](https://cisey.pages.dev/rehber). Asistan ve Yenilemeler ekranlarının altında da “Kullanım rehberi” bağlantısı bulunur.

Araç ve ev kayıtları, hatırlatmalar, gider raporları ve yedekleme.

- **Ev → Poliçe ve taahhüt:** DASK, konut sigortası, cep telefonu ve internet sözleşmelerinin bitişini yerelde kaydedin. Trafik sigortası ve kasko tarihleri Araç’ta kalır.
- **Ana sayfa → Hatırlatmalar → Takvim’e ekle:** Google Takvim taslağı açar; otomatik kayıt veya bildirim oluşturmaz. Kısa ad yalnız seçilirse aktarılır.
- **Araç → Düzenle:** Kilometre kayıt tarihini ve satın alma tarihini ayrı girin. Araç kartındaki “Ekspertiz” raporu özel Drive’da saklar.
- **Araç → + Lastik:** Seçili aracın yazlık ve kışlık setlerine gider.

Tarih, tutar ve hatırlatmanın ana kaydı Araç/Ev’dedir; JSON yedeğiyle taşınır. Yenilemeler, aynı tarihi ikinci kez girmeden, mevcut bir Araç/Ev kaydına özel Drive PDF’si bağlar. Tarih önerisi tarayıcıda hazırlanır ve ancak ayrıca onaylanırsa yerel kayda yazılır.

Uygulamada tutulan kişisel bilgiler sunucuya yüklenmez; yedekleri özel saklayın. Belgeler kayıt başına 1 MiB, toplam veri 5 milyon JSON karakteri ile sınırlıdır.

## Birden fazla ev
**Ev → + Ev ekle** ile her adres için ayrı kayıt, sayaç, gider ve poliçe listesi tut. Eski kayıtlar **Eski ev** altında kalır. Evler silinmeden arşivlenebilir; arşivdeki evin hatırlatmaları ana sayfada görünmez. Evler ve kayıt ilişkileri yedeğe dâhil edilir.

**Genel** bir ev değildir: telefon taahhüdü, kişisel abonelik ve alışveriş burada saklanabilir. Eski kayıtlar otomatik taşınmaz; uygun kayıtlarda **Düzenle → Kayıt yeri** seçeneğini kullan. Kira sözleşmesinin bitiş tarihi, ilgili eve **Poliçe ve taahhüt → Kira sözleşmesi** ile eklenir.

## Şifreli yedek
- **Yedek → Şifreli yedeği hazırla:** Bir parola belirle; dosyayı cihaz dışında sakla. Aynı ekrandaki **Yedekten geri yükle** şifreli dosyayı internet olmadan açabilir.
- **Yedek → Drive yedeklerini aç:** Kişisel Google hesabına bağlan; kayıtları cihazda şifreleyip özel Drive’a yükle. Başarı yalnız dosya geri okunup doğrulanınca gösterilir. Eski yedekler otomatik silinmez. Drive yükleme sınırı şifreli dosya için 4,9 MB; daha büyük dosyada yerel şifreli indirmeyi kullan.
- **Geri yükleme:** Tarihi, yeni ve çakışan kayıtları yazmadan önce gösterir. Cihazdaki kayıt önceliklidir; farklı sürüm Drive yedeğinde kalır. Daha önce silinen kayıtlar eski yedekteyse yeniden eklenebilir. Parolayı kaybedersen o şifreli dosya açılamaz.
- Yerel kayıt ve yerel ekler yedeklenir. Drive’daki poliçe/ekspertiz PDF’leri yedeğin içine kopyalanmaz; kayıt kimliği geri gelince aynı hesaptaki mevcut belgelerle yeniden eşleşir. Bu bir eşitleme değildir.

## Test
`npm test` model testlerini çalıştırır. Tarayıcı kabul testleri GitHub Actions üzerinde Chromium ile yürütülür.

## Lisans
[MIT](LICENSE). PDF.js ayrı Apache-2.0 lisansıyla dağıtılır: [üçüncü taraf lisansı](vendor/PDFJS-LICENSE).

## Gizlilik ve kurtarma
Yerel kayıtlar site adresine ve tarayıcıya bağlıdır. Yeni adrese geçerken eski adresten JSON yedeği alıp yeni adreste geri yükleyin. Normal JSON yedeği şifrelenmez; hassas evrak saklamayın. Yerel tek kurtarma kopyası harici yedek yerine geçmez. [Denetim takip tablosu](AUDIT_TRACKER.md).

Yeni abonelik ödemeleri, abonelik değişmediyse en son ödemeden başlayarak geri alınabilir. Eski ödeme kayıtları otomatik geri alınamaz.

## Sürüm kabulü
[Denetim takibi](AUDIT_TRACKER.md) · [Son hedefli kabul talimatı](TARGETED_ACCEPTANCE_REQUEST.md). v0.16 bağımsız hedefli kabulü başarılı; 1.0 hassas olmayan kişisel kayıtlar için kararlı sürüm olarak hazırlanmıştır. Canlı adres ayrı bir origin üzerindedir. Android’de örnek PDF kendi hesabında açıldı; ikinci hesap hem uygulamaya girişte hem dosya bağlantısında reddedildi. Yeni gerçek PDF ekranı için önce kişisel veri içermeyen bir belgeyle deneme yapın. [1.0 sürüm notları](RELEASE_NOTES.md). Yeni yayın CI/Pages sonuçları ayrı değerlendirilir.
