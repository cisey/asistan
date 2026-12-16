# Asistan 1.0 — sınırlı kapsamlı kararlı sürüm

16 Aralık 2026. Hassas olmayan kişisel kayıtlar için kabul. Uygulama hassas evrak kasası değildir.

## Kabul edilen temel
- Bağımsız hedefli kabul raporu: ASISTAN_HEDEFLI_KABUL.md, 16 Aralık 2026 (kullanıcının sunduğu rapor).
- Denetlenen v0.16 kaynak commit: 63ac4726d3709dffbaea268fc0a79a6a51a3731c.
- Node 56/56, Chromium 21/21, dört sözdizimi kontrolü; canlı kaynak 10/10 bayt eşleşmesi. ASA-08 ve ASA-09 bağımsız kapandı.
- [CI](https://github.com/cisey/asistan/actions/runs/49814163663), [Pages](https://github.com/cisey/asistan/actions/runs/49814162248), denetlenen SHA için başarılı.
- 1.0 paketinde iş mantığı, veri tabanı şeması ve CSS değişmedi. Yalnız görünür sürüm, cache adı, paket sürüm bilgisi, sürüm metni test beklentisi ve belgeler değişti. Yeni commit CI ve Pages sonuçları ayrıca doğrulanmalı.

## Kullanım
Araç: yakıt, kilometre, bakım, lastik, muayene/sigorta/MTV, giderler, yolculuk hesabı, tüketim geçmişi. Ev: faturalar, abonelik ve ödeme geri alma, sayaç, eşya, bakım, alışveriş. Yerel JSON yedekleme, birleştirme, kurtarma ve CSV dışa aktarımı. Açık/koyu tema, çevrimdışı uygulama kabuğu.

## Açık sınırlar
ASA-05: aynı cisey.github.io origin içindeki diğer uygulamalarla güvenlik yalıtımı yoktur; hassas evrak yüklemeyin. JSON ve IndexedDB şifreli kasa değildir. Yerel kurtarma tek kopyadır ve tarayıcı temizliğinde kaybolabilir. Harici JSON yedeği alın. Fiziksel Android/iOS kurulum, doğal kota/disk doluluğu ve Excel davranışı bağımsız doğrulanmadı. Uygulama kapalıyken sistem bildirimi, otomatik senkronizasyon veya Atlas rota aktarımı yoktur.

## Geçiş
Eski veriler aynı IndexedDB adı ve sürümünde kalır. Mevcut sekmeyi kapatıp yeniden açın, gerekiyorsa güncelleme düğmesini kullanın. Tarayıcı verilerini silmeyin. Önce mevcut JSON yedeğini dışarı alın.
