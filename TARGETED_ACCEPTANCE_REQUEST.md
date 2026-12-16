# Asistan — hedefli son kabul

Kaynak kodu sürümü: 0.16. Denetime başlamadan tam SHA'yı kaydet, kaynak değişikliklerini ve CI sonuçlarını ayır. Önceki bağımsız denetim: v0.14, 6ee2ce4763f43d63aacdb6e52a7c30cd30a891c0. 0.15 ara commit: a0be1cf4fbfcbb52a97e05c090942f16d1f28f56 (56 Node başarılı, 19/20 Chromium, yakıt fiyatı geçti, Ev odak Tab testi başarısız).

## ASA-08 (yakıt fiyatı)
- Aynı araç/gün/km, 10 L 500 TL sıra 1 ve 10 L 600 TL sıra 2: iki dizi sırasında da 60 TL/L; 100 km ve 8 L/100 km → 480 TL.
- Sıra eksik veya tekrar ise otomatik fiyat alanı boş ve açıklama görünür; elle giriş çalışır.
- En güncel tekil dolum, daha eski belirsiz dolumlar ve farklı araç kayıtları ayrımı.
- Sıra sıralamasını veya belirsizlik kontrolünü geçici kopyada kaldıran mutasyonun başarısız olduğunu doğrula.

## ASA-09 (klavye)
- Araç ve Ev: Rapor düğmesine Enter, ardından Tab ilk rapor özetine; Shift+Tab seçili düğmeye, sonra Kayıtlar; Space ile geri dönüş; Tab ile rapor düğmesine.
- Aynı hash için art arda bildirim ve değişmeyen veri ile pencereye yeniden odaklanma, mevcut odak ve görünümü bozmamalı. Gerçek farklı hash ile tarayıcı geri/ileri gezinmesi çalışmalı.
- Orijinal 0.15'te Ev Tab senaryosu kırmızıydı. 0.16'da aynı görünümün gereksiz tekrar çizimini önleme ve değişmeyen kayıtlarla focus refresh yapmama eklendi; sebep hipotezini bağımsız doğrula. Önceki test beklentileri değiştirilmedi.

## Kabul sınırı
Tüm Node ve Chromium testlerini değişiklik yapmadan çalıştır. Başarılı CI tek başına bağımsız kabul değildir. Canlı Pages sürümünü ayrı doğrula. Ücretli servis, gerçek kişisel veri, commit/push yok. Rapor: ASISTAN_HEDEFLI_KABUL.md. ASA-05 ayrı origin açık; hassas evrak için kabul yok. Fiziksel Android/iOS, doğal kota/disk, Excel doğrulanmadıysa açık tut. Genel üçüncü denetim gerekmez.
