# Asistan — bağımsız teknik denetim talebi

Depo: https://github.com/cisey/asistan
Canlı uygulama: https://cisey.github.io/asistan/
Dal: main. Denetime başlanırken tam commit SHA kaydedilmeli; denetim sırasında kod değiştirilmemeli.

Amaç: kişisel kullanım için ücretsiz, sunucusuz, Türkçe mobil uygulama. Gerçek kullanıcı verileri kullanılmamalı; sentetik kayıtlar ile test edilmelidir.

## Denetim kapsamı
- Tüm mevcut model ve Chromium testlerini bağımsız çalıştır. Testleri değiştirme, atlama veya kolaylaştırma.
- IndexedDB eşzamanlı yazma/silme, eski sekmeler, geri yükleme ve birleştirme; çakışma, bozuk yedek, kapasite hatası, geri alma.
- Tam/kısmi depo, aynı km ve tarih, geçmiş kayıt, çok araç, maliyet ve istatistik hesapları.
- Abonelik vade ilerletme, çift ödeme, fatura, sayaç sıfırlama, hatırlatmalar.
- XSS, CSV formül enjeksiyonu, belge dosyası ve yedek doğrulaması, kişisel veri gizliliği.
- Service worker: ilk kurulum, eski sürümden güncelleme, offline, GitHub Pages alt yolu, çok sekme ve cache kapsamı. Gerçek cihaz kurulumu ile otomatik test ayrılmalı.
- 320/390 px ve masaüstü, açık/koyu tema, erişilebilirlik ve uzun kayıtlar.
- Mimari, lisans ve ücretsiz bağımlılıklar. Atlas bağlantısı yalnız elle mesafe aktarımıdır.

## Rapor
ASISTAN_BAGIMSIZ_DENETIM.md: commit, ortam, çalıştırılan komutlar, gerçek sonuçlar, tekrarlanabilir bulgular ve öncelik (kritik/yüksek/orta/düşük), öneri, doğrulanamayanlar. Başarılı CI tek başına yeterli değildir. Ücretli servis kullanma, commit veya push yapma.
