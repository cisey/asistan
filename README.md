# Asistan 1.0

Kişisel yaşam yönetimi için sunucusuz, Türkçe, mobil öncelikli uygulama. İlk modüller Araç ve Ev Asistanı.

🌐 **Canlı site:** [https://cisey.github.io/asistan/](https://cisey.github.io/asistan/)

Veriler cihazdaki IndexedDB içinde tutulur; GitHub'a gönderilmez. Cihazlar arası otomatik eşitleme yoktur. Düzenli JSON yedeği alın.

- [Geliştirme durumu ve devir notları](DEVIR.md)
- [Yenilemeler: önizleme, kurulum ve kabul](YENILEMELER-KURULUM.md)
- [Yol haritası](ROADMAP.md)

## Kullanım
Araç ve ev kayıtları, hatırlatmalar, gider raporları ve yedekleme. Uygulamada tutulan kişisel bilgiler sunucuya yüklenmez; yedekleri özel saklayın. Belgeler kayıt başına 1 MiB, toplam veri 5 milyon JSON karakteri ile sınırlıdır.

## Test
`npm test` model testlerini çalıştırır. Tarayıcı kabul testleri GitHub Actions üzerinde Chromium ile yürütülür.

## Lisans
[MIT](LICENSE). Bu sürümde dış projelerden kaynak kod alınmamıştır.

## Gizlilik ve kurtarma
Aynı cisey.github.io origin'indeki diğer sayfalar tarayıcı depolamasına erişebilir; /asistan/ güvenlik sınırı değildir. Hassas belge saklamayın. Ayrı origin önerilir. Yerel tek kurtarma kopyası harici yedek yerine geçmez. [Denetim takip tablosu](AUDIT_TRACKER.md).

Yeni abonelik ödemeleri, abonelik değişmediyse en son ödemeden başlayarak geri alınabilir. Eski ödeme kayıtları otomatik geri alınamaz.

## Sürüm kabulü
[Denetim takibi](AUDIT_TRACKER.md) · [Son hedefli kabul talimatı](TARGETED_ACCEPTANCE_REQUEST.md). v0.16 bağımsız hedefli kabulü başarılı; 1.0 hassas olmayan kişisel kayıtlar için kararlı sürüm olarak hazırlanmıştır. Hassas evrak için ayrı origin henüz yok. [1.0 sürüm notları](RELEASE_NOTES.md). Yeni yayın CI/Pages sonuçları ayrı değerlendirilir.
