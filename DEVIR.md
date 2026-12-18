# Devir / durum — 16 Aralık 2026

İlk çalışan aday: ortak ana sayfa, araç seçimi, yakıt ve bakım kayıtları, araç giderleri, faturalar, abonelikler, ev eşyası ve bakım. CRUD, IndexedDB, JSON yedekleme ve tarih özeti. Tema ve PWA kabuğu.

Veri GitHub'a gönderilmez; ancak tarayıcı depolaması şifreli kasa değildir ve yedekler açık JSON içerir. Başka sekmeden eşzamanlı değişiklikler, geri yükleme, çevrimdışı güncelleme ve gerçek cihaz testleri henüz doğrulanmadı. Service worker ilk yükleme sonrası çalışır; platforma göre kurulum değişir.

İlham: [LubeLogger](https://github.com/hargata/lubelog) (yakıt, bakım); [Homebox](https://github.com/sysadminsmedia/homebox) (envanter, bakım). Bu sürümde üçüncü taraf kodu alınmadı.

Sonraki: tarayıcı kabul testleri, veri bütünlüğü (eşzamanlı düzenleme), kilometre doğrulama, tekrarlı ödemeler, kilometre bazlı bakım uyarıları, grafikler, lastik/sayaç kayıtları, ek dosyalar, PWA PNG ikonları. CI ve lisans ayrıca doğrulanacak.

İkinci commit: yakıt hesaplama hassasiyeti düzeltildi, araç bağlantısı aynı yazma işlemi içinde doğrulanıyor, çift gönderim engeli ve pencere odağına dönünce güncelleme eklendi. Gerçek tarayıcı denetimi bekliyor.

## Aşama 2
Araç resmî işlemleri, lastikler, km/tarih hatırlatmaları, seyahat maliyeti, yıllık grafik; ev sayaçları, alışveriş, abonelik ödeme geçmişi ve vade ilerletme eklendi. Abonelik ödemesi ile vade tek işlemde kaydedilir; silinen ödeme vadesi otomatik geri alınmaz. Yıllık grafik kayıtlı giderleri gösterir (fatura tahakkuku dahil). Sayaç düşüşünde tüketim tahmini yapılmaz. Hatırlatmalar uygulama içinde; arka plan bildirimi yok. Aynı adlı bakımın yeni tarihli kaydı eski uyarının yerine geçer. Gerçek tarayıcı/çevrimdışı ve IndexedDB işlem testleri bekliyor. İlk CI başarılı (49780755783). Yeni model assertion'ları araç ortamında çalıştırıldı: 19/19.

Tarayıcı kabul testleri CI'a eklendi: 390 px Chromium, araç/yakıt kayıtları, yenileme, geçersiz yedek, geri yükleme, çevrimdışı yeniden açılış ve abonelik ödeme/vade kontrolü. Playwright yalnız geliştirme/test bağımlılığı; uygulama harici kitaplık yüklemez. Sonuç henüz doğrulanmadı.

## Aşama 3
Ana sayfa araç/ev aylık gideri ve yaklaşan işlem sayısı, tür/ay/metin filtreleri, yıl karşılaştırması, aylık gider dağılımı eklendi. Fatura ve garanti belgeleri için kayıt başına bir PNG/JPEG/WebP/PDF eki (1 MiB) ve JSON yedek uyumu eklendi; belgeler yalnız indirilir, önizleme yok. Toplam seri hale getirilmiş kayıt boyutu 5 milyon karakterle sınırlıdır. Dosya başlığı kontrolü zararlı içerik taraması değildir. PWA önbelleği v3; sürüm tutarlılığı için kabuk önbellek öncelikli, güncelleme için tüm uygulama sekmelerinin kapanması gerekebilir. Eski 19 testin CI sonucu başarılı (49783814905); yeni 26 model assertion kontrolü araç ortamında geçti. Chromium CI ve Pages canlı görüntüleme henüz doğrulanmadı.

CI bulgusu: 49783920516 çalışmasında model testi başarılı; tarayıcı işi Playwright 1.56.1'in ubuntu-26.04 desteği olmadığından kurulumda durdu (testler çalışmadı). Runner ubuntu-24.04 olarak sabitlendi, hiçbir test kaldırılmadı. Belge ve filtre tarayıcı senaryosu eklendi. Yeni CI sonucu açık.

## Aşama 4
CI 49784385054: 26 model ve üç Chromium senaryosu başarılı. Yazma/silme/abonelik/geri yükleme işlemleri aynı IndexedDB transaction içinde güncel kaydı beklenen sürümle karşılaştırır; eski sekme sessizce üstüne yazamaz. Geri yükleme onay sonrası değişen veri setini reddeder. Yeni kilometre girişlerinde tarih sırasına göre tutarlılık kontrolü (aynı gün için sıra varsayılmaz). Fatura ve alışveriş için hızlı durum değişimi, tüm hatırlatmaları açma, doğrudan düzenleme, araç km ön doldurma. 33 model assertion geçti; ek eşzamanlı sekme Chromium senaryosu yazıldı, CI sonucu açık. Eski yedeklerde kilometre geçmişi değiştirilmez. Gerçek cihaz ve canlı Pages doğrulaması bekliyor.

## Mobil tasarım — kullanıcı geri bildirimi
Üst menü tek satır, kart ve bölüm aralıkları azaltıldı. Araç mavi, ev yeşil, yedek mor; tüketim mavi, yakıt maliyeti turuncu, aylık gider mor, kilometre yeşil. Tek araçta gereksiz seçim alanı gizlendi; birden fazla araçta seçim korunuyor. Araç kartı eylemleri yatay yerleşimde, kilometre Türkçe biçimde. IndexedDB şeması ve kayıtlar değişmedi. PWA önbelleği v5. 390 px düzen ve iki araç senaryosu CI'a eklendi; sonuç bekleniyor.

## Mobil güncelleme ve ana sayfa
CI 49788288464 başarılı. Kullanıcı ekranında eski sürüm görünüyordu; cache-first worker eski sayfayı tutabildiğinden v6'da yeni worker tüm varlıkları önbelleğe aldıktan sonra aktive oluyor, dosya URL'leri sürümlendi, sürüm ve manuel güncelleme kontrolü eklendi. Açık kayıt formu otomatik yenilenmez. Ana sayfa modül kartlarının tamamı tıklanabilir, ayrı Aç düğmesi ve tekrar eden açıklama kaldırıldı. Veritabanı adı/şeması değişmedi. Canlı Pages erişimi araçtan doğrulanamadı; yeni CI sonucu açık.

## Sürüm 0.7 — kayıt odaklı mobil görünüm
Önceki CI 49792851374 başarılı. Kullanıcının telefon görüntüsü kompakt renkli tasarımın ulaştığını gösterdi. Araç ve ev modüllerinde hızlı ekleme düğmeleri, kayıt ve rapor görünümleri ayrıldı. Varsayılan kayıt ekranı; raporlar ve yol hesabı ayrı düğmeden açılır. 320 px hızlı ekleme ve rapor erişimi senaryosu eklendi. IndexedDB adı/şeması değişmedi. Yeni CI sonucu henüz doğrulanmadı.

## Sürüm 0.8
CI 49793660668 başarılı. Excel uyumlu UTF-8 BOM / noktalı virgüllü CSV (formül enjeksiyonuna karşı metin hücreleri korunur); tüm kayıtlar, filtreli kayıtlar ve yıllık giderler dışa aktarılabilir. CSV belge içeriği taşımaz, JSON tam yedek olarak kalır. Bağımsız km kaydı, son yakıt fiyatı ile hesaplayıcı ön doldurma, liste başına 20 kayıt ve daha fazla göster eklendi. 37 model assertion başarılı; yeni tarayıcı senaryosu ve CI sonucu açık. DB şeması korunur.

## Sürüm 0.9
CI 49795753981 başarılı. 192/512 PNG kurulum ikonları, Apple touch icon, desteklenen tarayıcıda kurulum isteği ve manuel kurulum açıklaması, son 12 tamamlanmış depo aralığının tüketim grafiği eklendi. Atlas bağlantısı rota planlayıcıya yönlendirir; mesafe elle girilir, diğer depolar değiştirilmedi, otomatik veri aktarımı yoktur. 39 model assertion başarılı; 2 ek tarayıcı senaryosu CI'a eklendi. PWA gerçek cihaz kurulum testi ve bağımsız denetim bekliyor.

## Sürüm 0.10 — yedek güvenliği
CI 49796403348 başarılı; kullanıcı 0.9 canlı ekranını gösterdi. JSON birleştirme mevcut kaydı korur, yalnız yeni kimlik ekler ve çakışmayı bildirir. Tam geri yükleme öncesi eski kayıtların JSON indirmesi başlatılır (dosyanın diske kaydedildiği garanti edilemez). Yedek özeti, son indirme isteği ve kalıcı depolama isteği eklendi. Yedekler şifreli değildir. 44 model assertion geçti; yeni birleştirme tarayıcı testi eklendi. AUDIT_REQUEST.md hazır; bağımsız denetim yapılmadı. DB adı/şeması değişmedi.

## 0.11 — bağımsız denetim düzeltmeleri
ASA-01–07 için [takip tablosu](AUDIT_TRACKER.md). 49 model assertion başarılı; Chromium ve yeni DB v2 migration bağımsız doğrulama bekliyor. 0.10 denetiminde browser CI 10/11; bunu başarı kabul etmiyoruz. Kayıtlar korunur; eski sekmeler yükseltmeyi bloke edebilir, tümünü kapatıp tekrar açın. ASA-05 ayrı origin açık.

## 0.12
0.11 CI: 49 model geçti, 12/13 browser; ikinci onay testi kırmızı. Boş yedek onayı artık uygulama dialog'u; gerçek iptal, silme, engellenen indirme altında kurtarma testleri korunur. v1→v2 kayıt koruma testi eklendi. Yeni CI açık.

## 0.13
0.12 CI 14/15 browser; tek sorun eski editör seçicisi. Yeni ikinci onay ve v1→v2 migration geçti. Seçici düzeltildi, iki yakıt regresyon senaryosu eklendi. Başlangıç DB hatasında boş uygulama gösterilmez. Yeni CI bekliyor.

## 0.14
0.13 CI başarılı. Güvenli son abonelik ödemesi geri alma, yedek metadata doğrulama ve model/tarayıcı testleri eklendi. 53 model kontrolü araç ortamında geçti. Origin yalıtımı açık; hassas veri için kullanılmamalı. İkinci bağımsız denetim bekliyor.

## 0.15
İkinci bağımsız denetimde 0.14 hassas olmayan kişisel kayıtlar için kabul edildi (53/53 Node, 18/18 Chromium). ASA-08 ve ASA-09 düzeltmeleri eklendi. 56 model assertion geçti; yeni 20 Chromium senaryosu CI bekliyor. ASA-05 açık, veri şeması değişmedi. Genel üçüncü denetim yerine hedefli kabul önerildi.

## 0.16
0.15 CI 56/56 Node ve 19/20 Chromium. ASA-08 geçti, ASA-09 Ev Tab testi kırmızı. 0.16 gereksiz yeniden çizimleri engeller; test gevşetilmedi, 21. senaryo eklendi. Hedefli kabul talimatı hazır. Yeni CI bekliyor. DB yapısı değişmedi.

## 1.0 — kararlı sürüm
Hedefli bağımsız kabul (v0.16): 56/56 Node, 21/21 Chromium, 10/10 canlı dosya, ASA-08/09 kapandı. ASA-05 açık. İş mantığı ve DB şeması aynen korundu; yalnız sürüm etiketleri, cache adı, paket sürümü ve belgeler değişti. [Sürüm notları](RELEASE_NOTES.md). Yeni SHA için CI ve Pages ayrıca doğrulanacak.

## Alt bilgi bağlantıları
Ana proje sayfası bağlantısı alt bilgiye eklendi. Mevcut depo bağlantısı ve README’deki canlı uygulama adresi korundu. Daha önce kurulmuş uygulamaların yeni alt bilgiyi alabilmesi için yalnızca PWA kabuk önbelleğinin anahtarı yenilendi; uygulama sürümü ve verileri değişmedi.

## 19 Aralık 2026 — 1.1.1 ve 1.2
- **1.1.1:** PWA’nın çevrimdışı dosya listesi ile uygulama ve veritabanı modüllerinin sürümleri eşitlendi. İlk kurulum güncelleme sayılmaz. Kayıt formu yeni işleme başlarken eski durum mesajını temizler; veritabanı işlemleri değişmedi.
- **1.2:** Ev’de yerel Poliçe ve taahhüt; Ana sayfa hatırlatmaları ve JSON yedeğiyle çalışır. İsteğe bağlı tutar, ödenmiş gider sayılmaz. Araç ekranında seçili aracın Lastikler bölümüne kısayol var.
- Takvim bağlantısı yalnızca kullanıcı tıklarsa tüm gün taslağı açar. Varsayılan olarak ad, not ve tutarı göndermez; kısa ad ayrıca seçilebilir. Takvim kaydı ve bildirim kullanıcı tarafından ayarlanır.
- Tarih, tutar ve hatırlatmalarda asıl kayıt Araç/Ev’dir; trafik ve kasko Araç’ta kalır. Yenilemeler’in gelecekteki rolü özel PDF saklama ve tarih okuma yardımıdır. Google ayarı kapalı; gerçek hesap ve ikinci hesapla erişim reddi doğrulanmadan hassas PDF kullanılmaz.

**1.2.1:** Araç ve Ev filtreleri kapalı başlar; etkin filtre varsa başlık belirtir. Görüntülenen tarihler gün.ay.yıl biçimindedir (yedek ve veri biçimi değişmedi). Form alanları 16 px, işlem bildirimleri üst menünün altındadır.
