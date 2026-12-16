# Devir / durum — 16 Aralık 2026

İlk çalışan aday: ortak ana sayfa, araç seçimi, yakıt ve bakım kayıtları, araç giderleri, faturalar, abonelikler, ev eşyası ve bakım. CRUD, IndexedDB, JSON yedekleme ve tarih özeti. Tema ve PWA kabuğu.

Veri GitHub'a gönderilmez; ancak tarayıcı depolaması şifreli kasa değildir ve yedekler açık JSON içerir. Başka sekmeden eşzamanlı değişiklikler, geri yükleme, çevrimdışı güncelleme ve gerçek cihaz testleri henüz doğrulanmadı. Service worker ilk yükleme sonrası çalışır; platforma göre kurulum değişir.

İlham: [LubeLogger](https://github.com/hargata/lubelog) (yakıt, bakım); [Homebox](https://github.com/sysadminsmedia/homebox) (envanter, bakım). Bu sürümde üçüncü taraf kodu alınmadı.

Sonraki: tarayıcı kabul testleri, veri bütünlüğü (eşzamanlı düzenleme), kilometre doğrulama, tekrarlı ödemeler, kilometre bazlı bakım uyarıları, grafikler, lastik/sayaç kayıtları, ek dosyalar, PWA PNG ikonları. CI ve lisans ayrıca doğrulanacak.

İkinci commit: yakıt hesaplama hassasiyeti düzeltildi, araç bağlantısı aynı yazma işlemi içinde doğrulanıyor, çift gönderim engeli ve pencere odağına dönünce güncelleme eklendi. Gerçek tarayıcı denetimi bekliyor.
