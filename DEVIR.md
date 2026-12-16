# Devir / durum — 16 Aralık 2026

İlk çalışan aday: ortak ana sayfa, araç seçimi, yakıt ve bakım kayıtları, araç giderleri, faturalar, abonelikler, ev eşyası ve bakım. CRUD, IndexedDB, JSON yedekleme ve tarih özeti. Tema ve PWA kabuğu.

Veri GitHub'a gönderilmez; ancak tarayıcı depolaması şifreli kasa değildir ve yedekler açık JSON içerir. Başka sekmeden eşzamanlı değişiklikler, geri yükleme, çevrimdışı güncelleme ve gerçek cihaz testleri henüz doğrulanmadı. Service worker ilk yükleme sonrası çalışır; platforma göre kurulum değişir.

İlham: [LubeLogger](https://github.com/hargata/lubelog) (yakıt, bakım); [Homebox](https://github.com/sysadminsmedia/homebox) (envanter, bakım). Bu sürümde üçüncü taraf kodu alınmadı.

Sonraki: tarayıcı kabul testleri, veri bütünlüğü (eşzamanlı düzenleme), kilometre doğrulama, tekrarlı ödemeler, kilometre bazlı bakım uyarıları, grafikler, lastik/sayaç kayıtları, ek dosyalar, PWA PNG ikonları. CI ve lisans ayrıca doğrulanacak.

İkinci commit: yakıt hesaplama hassasiyeti düzeltildi, araç bağlantısı aynı yazma işlemi içinde doğrulanıyor, çift gönderim engeli ve pencere odağına dönünce güncelleme eklendi. Gerçek tarayıcı denetimi bekliyor.

## Aşama 2
Araç resmî işlemleri, lastikler, km/tarih hatırlatmaları, seyahat maliyeti, yıllık grafik; ev sayaçları, alışveriş, abonelik ödeme geçmişi ve vade ilerletme eklendi. Abonelik ödemesi ile vade tek işlemde kaydedilir; silinen ödeme vadesi otomatik geri alınmaz. Yıllık grafik kayıtlı giderleri gösterir (fatura tahakkuku dahil). Sayaç düşüşünde tüketim tahmini yapılmaz. Hatırlatmalar uygulama içinde; arka plan bildirimi yok. Aynı adlı bakımın yeni tarihli kaydı eski uyarının yerine geçer. Gerçek tarayıcı/çevrimdışı ve IndexedDB işlem testleri bekliyor. İlk CI başarılı (49780755783). Yeni model assertion'ları araç ortamında çalıştırıldı: 19/19.

Tarayıcı kabul testleri CI'a eklendi: 390 px Chromium, araç/yakıt kayıtları, yenileme, geçersiz yedek, geri yükleme, çevrimdışı yeniden açılış ve abonelik ödeme/vade kontrolü. Playwright yalnız geliştirme/test bağımlılığı; uygulama harici kitaplık yüklemez. Sonuç henüz doğrulanmadı.
