# Asistan Yenilemeler önizlemesi

**Bu dal yayına alınmadı.** Kesin ve ayrı site adresi seçilmeden, OAuth ve gerçek hesap kabulü bitmeden gerçek poliçe kullanmayın. Google seçicisi tek kullanıcılık test için yapılandırılır. Ek ücret, Cloud Billing, üçüncü taraf PDF işleme veya Gmail erişimi yoktur.

## Bir kez Google Cloud kurulumu

1. Google Cloud Console’da Asistan için proje oluşturun; **faturalandırma hesabı bağlamayın**, ücretsiz deneme başlatmayın. Kurulum bir ödeme isterse durun.
2. Projede **Google Drive API**’yi etkinleştirin. Takvim API’si gerekmez.
3. **Google Auth Platform** içindeki **Branding** adını ve destek/geliştirici iletişim e-postasını girin. **Audience** → **External** → **Testing**, yalnızca sahibin kendisini test kullanıcısı ekleyin. İkinci bir Google hesabıyla kabul testini yapmak için kontrollü test hesabı geçici olarak eklenebilir; ardından kaldırılır.
4. **Data Access**’te yalnızca `https://www.googleapis.com/auth/drive.file` seçin. Bu, uygulamanın oluşturduğu/açtığı dosyalarla sınırlıdır. Google Drive `about.get` aynı izinle bağlı hesabı gösterir. Gmail erişimi, ek kimlik izinleri ve Calendar yazma izni yoktur.
5. **Clients** → **Create client** → **Web application**. **Authorized JavaScript origins** alanına Asistan’ın ayrı HTTPS adresini (şu an https://cisey.pages.dev) yalnızca şema ve alan adı olarak girin. Yönlendirme URI’si gerekmez. Google alan adı doğrulaması isterse resmi doğrulama adımını tamamlayın.
6. Yalnızca kamuya açık **Client ID** ve seçilen adresi `renewal-config.js` içindeki `clientId` ve `origin` alanlarına koyun. **Client secret’ı koda veya sohbete koymayın.** Ayarlar boşsa veya adres eşleşmiyorsa uygulama Google bağlantısı başlatmaz.

## Kabul

- Bir sahte PDF’yi yükleyin. Tarih önerisi varsa kontrol kutusunu işaretlemeden kaydetmeye çalışın. Taranmış/şifreli/belirsiz belgelerde elle tarih girin.
- Drive’da dosyanın genel erişiminin **Kısıtlı** olduğunu doğrulayın. Aynı hesapla başka cihazdan Yenilemeler’e girişte kaydı ve PDF’yi açın.
- İkinci hesapla Asistan’da ilk hesabın kaydının görünmediğini ve aynı PDF bağlantısının Drive tarafından açılmadığını doğrulayın. Sonra ikinci test kullanıcısını kaldırın.
- Takvim bağlantısını açıp yalnızca genel başlık ve tarih aktarıldığını kontrol edin. Etkinlik, Google Takvim’de kaydedilmeden kurulmaz. Bildirimi Takvim ayarlarında doğrulayın.
- Asistan’dan ayrılınca veya oturum kesilince erişim anahtarı tarayıcının kalıcı depolamasına yazılmaz. Kapsamı Google Hesabı ayarından tamamen kaldırabilirsiniz.
- Site adresi değişirse mevcut Araç/Ev kayıtları yeni tarayıcı alanına otomatik taşınmaz. Önce eski adresten JSON yedeğini alın, sonra yeni adrese yükleyin. Drive yenilemeleri ayrı saklanır ve yerel JSON yedeğine girmez.

## İşleyiş ve sınırlar

PDF metni yerelde okunur; en çok ilk sekiz sayfada açıkça etiketlenmiş tek tarih önerilir. OCR yoktur. Belgeler ve kısa kayıt adları özel Drive dosyalarıdır. Uygulama paylaşım izni oluşturmaz; paylaşılmış dosyaları listede göstermez. Drive’da sonradan paylaşım açarsanız erişim kapsamı değişir. Takvim etkinliğini özel takvimde kaydedin.

PDF.js dosyaları npm `pdfjs-dist@6.5.438` paketinin `build/pdf.min.mjs` ve `build/pdf.worker.min.mjs` dağıtımlarıdır. Aynı siteden yüklenir, PDF üçüncü taraf işleme servisine gitmez. Apache-2.0 metni `vendor/PDFJS-LICENSE`; proje MIT lisansı bu bağımlılığa uygulanmaz.

[Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) · [Drive yetki kapsamları](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
