# Asistan Yenilemeler önizlemesi

**Canlı adres: https://cisey.pages.dev/renewals.** Aşağıdaki eski önizleme ve örnek kabul adımları tarihçe niteliğindedir. Kesin ve ayrı site adresi seçilmeden, OAuth ve gerçek hesap kabulü bitmeden gerçek poliçe kullanmayın. Google seçicisi tek kullanıcılık test için yapılandırılır. Ek ücret, Cloud Billing, üçüncü taraf PDF işleme veya Gmail erişimi yoktur.

## Bir kez Google Cloud kurulumu

1. Google Cloud Console’da Asistan için proje oluşturun; **faturalandırma hesabı bağlamayın**, ücretsiz deneme başlatmayın. Kurulum bir ödeme isterse durun.
2. Projede **Google Drive API**’yi etkinleştirin. Takvim API’si gerekmez.
3. **Google Auth Platform** içindeki **Branding** adını ve destek/geliştirici iletişim e-postasını girin. **Audience** bölümünde Google sunuyorsa **Personal** (yalnız proje sahibi) kullanın. Bu seçenek yoksa **External → Testing** seçip yalnızca kendi hesabınızı test kullanıcısı ekleyin. [Google OAuth kişisel kullanım seçenekleri](https://support.google.com/cloud/answer/15544987?hl=en).
4. **Data Access**’te yalnızca `https://www.googleapis.com/auth/drive.file` seçin. Bu, uygulamanın oluşturduğu/açtığı dosyalarla sınırlıdır. Google Drive `about.get` aynı izinle bağlı hesabı gösterir. Gmail erişimi, ek kimlik izinleri ve Calendar yazma izni yoktur.
5. **Clients** → **Create client** → **Web application**. **Authorized JavaScript origins** alanına Asistan’ın ayrı HTTPS adresini (şu an https://cisey.pages.dev) yalnızca şema ve alan adı olarak girin. Yönlendirme URI’si gerekmez. Google alan adı doğrulaması isterse resmi doğrulama adımını tamamlayın.
6. Yalnızca kamuya açık **Client ID** ve seçilen adresi `renewal-config.js` içindeki `clientId` ve `origin` alanlarına koyun. **Client secret’ı koda veya sohbete koymayın.** Ayarlar boşsa veya adres eşleşmiyorsa uygulama Google bağlantısı başlatmaz.

## Kabul

- Bir sahte PDF’yi yükleyin. Tarih önerisi varsa kontrol kutusunu işaretlemeden kaydetmeye çalışın. Taranmış/şifreli/belirsiz belgelerde elle tarih girin.
- Drive’da dosyanın genel erişiminin **Kısıtlı** olduğunu doğrulayın. Aynı hesapla başka cihazdan Yenilemeler’e girişte kaydı ve PDF’yi açın.
- İkinci hesapla **Personal** modu OAuth girişini reddetmeli. İlk hesabın örnek PDF bağlantısını ikinci hesapla ayrıca açmayı denediğinizde Drive erişim vermemeli. **Testing** modunda ikinci test hesabı geçici olarak eklenirse, ilk hesabın kaydı onun panelinde görünmemeli; sonra hesabı test listesinden kaldırın.
- Takvim bağlantısını açıp yalnızca genel başlık ve tarih aktarıldığını kontrol edin. Etkinlik, Google Takvim’de kaydedilmeden kurulmaz. Bildirimi Takvim ayarlarında doğrulayın.
- Asistan’dan ayrılınca veya oturum kesilince erişim anahtarı tarayıcının kalıcı depolamasına yazılmaz. Kapsamı Google Hesabı ayarından tamamen kaldırabilirsiniz.
- Site adresi değişirse mevcut Araç/Ev kayıtları yeni tarayıcı alanına otomatik taşınmaz. Önce eski adresten JSON yedeğini alın, sonra yeni adrese yükleyin. Drive yenilemeleri ayrı saklanır ve yerel JSON yedeğine girmez.

## Demo, düzenleme ve arşiv

Google ayarı yoksa sayfa yalnızca yerleşik sahte poliçe ve örnek taahhütleri gösterir; PDF seçme, Google ve Takvim erişimi açılmaz. Örnek PDF gerçek metin okuyucusuyla taranır, onaylanan deneme kaydı yalnız ekranda kalır.

Etkin kayıtlar süresi geçen, 30 gün içinde bitecek ve daha sonra bitecekler olarak ayrılır; gün hesabı İstanbul saatine göredir. Telefon ve internet kayıtlarında operatör, paket ve aylık ücret isteğe bağlıdır. Telefon numarası alınmaz. PDF’nin kendisi düzenlemede değişmez. Arşivleme dosyayı silmez; arşivden çıkarılabilir. Vazgeçilen arşiv işlemi Drive’a yazılmaz. Düzenlemeden önce sunucudaki son değer okunur; bu bir atomik cihazlar-arası düzenleme kilidi değildir, aynı kaydı iki cihazda aynı anda düzenlemeyin. Takvime önceden elle kaydedilmiş etkinlikler sonradan otomatik düzenlenmez.

Cloudflare sayfa üstbilgisi sadece Yenilemeler sayfasında Google izin penceresi için COOP same-origin-allow-popups etkinleştirir. Canlı yanıtta korunduğunu gerçek kabulden önce doğrulayın. [Google başlık ve CSP yönergesi](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid#cross_origin_opener_policy)

## İşleyiş ve sınırlar

PDF metni yerelde okunur; en çok ilk sekiz sayfada açıkça etiketlenmiş tek tarih önerilir. OCR yoktur. Belgeler ve kısa kayıt adları özel Drive dosyalarıdır. Uygulama paylaşım izni oluşturmaz; paylaşılmış dosyaları listede göstermez. Drive’da sonradan paylaşım açarsanız erişim kapsamı değişir. Takvim etkinliğini özel takvimde kaydedin.

PDF.js dosyaları npm `pdfjs-dist@6.5.438` paketinin `build/pdf.min.mjs` ve `build/pdf.worker.min.mjs` dağıtımlarıdır. Aynı siteden yüklenir, PDF üçüncü taraf işleme servisine gitmez. Apache-2.0 metni `vendor/PDFJS-LICENSE`; proje MIT lisansı bu bağımlılığa uygulanmaz.

[Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) · [Drive yetki kapsamları](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)

## Kişisel hesap kabulü — 19 Aralık 2026
Bu adayda bağlantı yalnız `https://cisey.pages.dev` üzerinde ve `acceptanceOnly:true` ile çalışır. Yenilemeler’de kendi dosyanı seçemezsin. Düğme yalnız uygulamanın ürettiği, gerçek veri içermeyen PDF’yi okur ve açıkça tıklarsan Drive’a deneme dosyası yazar. Başka cihazda aynı hesapla yeniden bağlanınca aynı örnek bulunmalı. Drive bağlantısını kontrol et, paylaşımın **Kısıtlı** olduğunu gör ve izin verilmemiş başka bir hesapta doğrudan PDF bağlantısının reddedildiğini doğrula. Paylaşım açma. Yalnız gerçek hesap kabulünden ve tek kayıt kaynağı akışından sonra kullanıcı PDF seçimi değerlendirilecek.

## Özel PDF belgeleri (tek kayıt kaynağı)
Araç’ta trafik/kasko veya Ev’de DASK/konut/telefon/internet kaydı oluştur. Yenilemeler’de aynı Google hesabıyla bağlan, yerel kaydı seç ve PDF’yi yükle. Tutar ve hatırlatmalar yerel kayıtta, belge özel Drive’da kalır. Yerel bitiş tarihini yalnız ayrı düğme ve onayla değiştir. Dosya adı geneldir; yerel etiket, tutar, not ve tarih Drive dosya üstverisine gönderilmez. Aynı hesapla PDF başka cihazda açılır, ancak Araç/Ev verisini otomatik eşitlemez. JSON yedeği PDF’leri içermez.

## Şifreli Drive yedeği
Asistan’ın Drive hesabı ve dar `drive.file` izni değişmez. Şifreleme tarayıcıda AES-256-GCM ve PBKDF2-SHA256 ile yapılır. Parola kaydedilmez; Drive’a yalnız şifreli JSON gider. Doğrulama, yeni yüklenen geçici dosyanın özel olduğunu ve Drive’dan geri okunan içeriğin birebir eşleştiğini kontrol eder. Ardından yalnız yeni dosya doğrulanmış yedeğe dönüştürülür; eskiler otomatik silinmez. Boş cihaz ve 4,9 MB üstü Drive yüklemesi reddedilir. Daha büyük yedekler Yedek ekranından yerel şifreli dosya olarak indirilebilir.
 
Geri yükleme mevcut kayıtların üzerine yazmaz; tarih, ekleme ve çakışmalar yazmadan önce gösterilir. İndirilen şifreli dosya Yedek ekranından internetsiz açılabilir. Yerel bilgilerin yanı sıra mevcut Drive PDF’lerinin bağlantı kimliği korunur ama PDF dosyaları şifreli JSON’a gömülmez. Başka bir Google hesabı kullanarak gerçek belgeye kabul testi yapılmaz; yalnız sahte kayıtlar kullanılır.
