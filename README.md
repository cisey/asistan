# Asistan 1.2.1

Kişisel yaşam yönetimi için sunucusuz, Türkçe, mobil öncelikli uygulama. İlk modüller Araç ve Ev Asistanı.

🌐 **Canlı site:** [https://cisey.pages.dev/](https://cisey.pages.dev/)

Veriler cihazdaki IndexedDB içinde tutulur; GitHub'a gönderilmez. Cihazlar arası otomatik eşitleme yoktur. Düzenli JSON yedeği alın.

- [Geliştirme durumu ve devir notları](DEVIR.md)
- [Yenilemeler: önizleme, kurulum ve kabul](YENILEMELER-KURULUM.md)
- [Yol haritası](ROADMAP.md)

## Kullanım
Araç ve ev kayıtları, hatırlatmalar, gider raporları ve yedekleme.

- **Ev → Poliçe ve taahhüt:** DASK, konut sigortası, cep telefonu ve internet sözleşmelerinin bitişini yerelde kaydedin. Trafik sigortası ve kasko tarihleri Araç’ta kalır.
- **Ana sayfa → Hatırlatmalar → Takvim’e ekle:** Google Takvim taslağı açar; otomatik kayıt veya bildirim oluşturmaz. Kısa ad yalnız seçilirse aktarılır.
- **Araç → + Lastik:** Seçili aracın yazlık ve kışlık setlerine gider.

Tarih, tutar ve hatırlatmanın ana kaydı Araç/Ev’dedir; JSON yedeğiyle taşınır. Yenilemeler şimdilik sahte PDF ile denemedir. Gerçek Drive erişimi açıldığında amaç, aynı tarihleri ikinci kez girmek değil, özel PDF’yi saklamak ve tarihi okumaya yardımcı olmaktır.

Uygulamada tutulan kişisel bilgiler sunucuya yüklenmez; yedekleri özel saklayın. Belgeler kayıt başına 1 MiB, toplam veri 5 milyon JSON karakteri ile sınırlıdır.

## Test
`npm test` model testlerini çalıştırır. Tarayıcı kabul testleri GitHub Actions üzerinde Chromium ile yürütülür.

## Lisans
[MIT](LICENSE). PDF.js ayrı Apache-2.0 lisansıyla dağıtılır: [üçüncü taraf lisansı](vendor/PDFJS-LICENSE).

## Gizlilik ve kurtarma
Yerel kayıtlar site adresine ve tarayıcıya bağlıdır. Yeni adrese geçerken eski adresten JSON yedeği alıp yeni adreste geri yükleyin. Yerel yedek şifrelenmez; hassas evrak saklamayın. Yerel tek kurtarma kopyası harici yedek yerine geçmez. [Denetim takip tablosu](AUDIT_TRACKER.md).

Yeni abonelik ödemeleri, abonelik değişmediyse en son ödemeden başlayarak geri alınabilir. Eski ödeme kayıtları otomatik geri alınamaz.

## Sürüm kabulü
[Denetim takibi](AUDIT_TRACKER.md) · [Son hedefli kabul talimatı](TARGETED_ACCEPTANCE_REQUEST.md). v0.16 bağımsız hedefli kabulü başarılı; 1.0 hassas olmayan kişisel kayıtlar için kararlı sürüm olarak hazırlanmıştır. Canlı adres ayrı bir origin üzerindedir; hassas PDF için gerçek Google hesabı kabulü tamamlanmadı. [1.0 sürüm notları](RELEASE_NOTES.md). Yeni yayın CI/Pages sonuçları ayrı değerlendirilir.
