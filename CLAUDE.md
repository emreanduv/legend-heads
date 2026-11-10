
## Test geri bildirim standardı (Mr. Anduv!, bütün oyun ve uygulamalar)

Emre'nin kuralı: Google Play kapalı testinde ücretli test ekibinin (Testers Community) ve diğer test kullanıcılarının verdiği her geri bildirim **bu repodaki oyuna/uygulamaya da, bundan sonra yapılacak her yeni oyun/uygulamaya da** uygulanır. Yeni bir geri bildirim gelince bu listeye eklenir ve bütün repolara yayılır.

Kaynak rapor: Malazgirt Akıncıları, Kasım 2026 (çökme yok; aşağıdaki öneriler). Örnek uygulama: emreanduv/malazgirt-akincilari, `www/js/oyun.js` içindeki "AKINCI REHBERİ, PUAN, PAYLAŞ, GÖRÜŞ (1.6)" bölümü, `www/index.html` (#coach, #scrHelp, #rateBox, #toast), `store/surum-1.6.md`.

Her oyun/uygulamada olması gerekenler:
1. **Adım adım rehber (onboarding):** Yeni bir öğe/ekran/mekanik ilk kez karşılaşıldığında kısa bir ipucu kartı (oyunlarda bir an ağır çekim). İlk "nasıl oynanır" ipucu oyuncu gerçekten yapana kadar kalsın. Görülen ipuçları cihazda saklanır; güncellemeyle gelen eski kullanıcıya bildiği temel ipuçları gösterilmez.
2. **Yardım / "Nasıl Oynanır" ekranı:** Ana menüden, moladan ve Ayarlar'dan açılır; bütün ipuçları; "Rehberi baştan göster" düğmesi.
3. **Uygulama içi puan:** `@capacitor-community/in-app-review` (Google Play In-App Review, iOS SKStoreReview). Anlamlı bir başarıdan sonra kibarca sor ("Puan ver / Önerim var / Sonra"), en çok 2 kez, başarısızlıktan sonra asla; Ayarlar'da her zaman "★ Puan ver". Steam/Quest/web'de gizli.
4. **Paylaş:** `@capacitor/share`; ana menüde "Arkadaşına öner", başarı ekranında "…paylaş" (mağaza bağlantısıyla), yoksa navigator.share, yoksa panoya kopyala.
5. **Görüş bildir:** Ayarlar → "Bize yaz": sürüm, platform ve ilerleme bilgisiyle hazır e-posta (emreanduvart@gmail.com).
6. **Verilerimi sil:** Ayarlar'da iki dokunuşla onaylanan silme; gizlilik politikasında e-postayla silme talebi (30 gün) ve hangi verinin neden işlendiği (Meta DUC şartı).
7. **ASO:** Kısa açıklama ve uzun açıklamanın ilk 2-3 satırı aranan kelimeleri taşır (oyunun türü + konusu + öne çıkan özellik); yenilikler metni her sürümde güncellenir; App Store notlarında emoji yok.
8. **Mağaza başvurusu cevapları:** Kalıp metin değil, gerçek süreç ve testten sonra yapılan değişiklikler yazılır (örnek: malazgirt-akincilari `store/surum-1.6.md`).

Yayın sırası: incelemedeki/testteki mağazada gönderilen sürüme onay gelene kadar dokunulmaz; onay gelince güncel sürüm yüklenir. Yayında olan mağazaya güncel sürüm hemen gönderilir. Derlemeler her zaman bütün değişiklikleri içeren daldan (main) alınır.

### Yayın güvenliği (oyunlar artık mağazada; geri giden sürüm kabul edilemez)
- Mağazaya/TestFlight'a/Play'e/Steam'e/Quest'e giden her derleme **yalnız `main` dalından** alınır. Başka dalda yapılan iş önce `main`'e birleştirilir, sonra derlenir.
- Her derleme iş akışının başında bir **yayın öncesi kontrol** betiği çalışır (örnek: emreanduv/malazgirt-akincilari `araclar/yayin-kontrol.sh`): dal `main` mi, yukarıdaki standart özelliklerin hepsi kodda var mı, "Bir Mr. Anduv! yapımıdır." ana ekranda mı, sürüm numarası son yayınlanandan (`store/SON-SURUM`) küçük mü. Biri tutmazsa derleme durur. Bu repoda yoksa ilk işte eklenir.
- Derlemeden önce depoyu güncelle (`git fetch`), başka bir oturumun son değişikliklerini ezme; birleştirmeden önce farkı kontrol et.
- Mağaza incelemesine göndermeden önce derleme TestFlight / kapalı testte cihazda açılıp yeni özellikler gözle doğrulanır.
- Yayınlanan her sürümden sonra `store/SON-SURUM` güncellenir.

### Reklam panoları (Mr. Anduv! marka tutarlılığı)
Herhangi bir oyunda/uygulamada reklam ya da reklam panosu varsa **yalnız Mr. Anduv! ortak pano seti** kullanılır: Kaptan Mecit 3 `km3/veri/takimlar.json` → `"panolar"` (Champion Battle Manager ile aynı). Aynı metinler, aynı zemin/yazı renkleri; panolar 7 saniyede bir döner (`(i*5 + tur*3) % n`). Başka marka, kurum ya da uydurma marka yok. Listeye yeni oyun/hesap eklenince bütün repolarda güncellenir. Bu repoda: `www/index.html` → `PANOLAR` ve `drawBoards()`.

### Klasik kumanda (Gameboy modu) standardı
Kendi kumandasını yazmadan önce en son çalışan sürüm kopyalanır, sıfırdan yazılmaz. Altın örnek (Emre en iyi bunu buldu): emreanduv/emreanduv-tamga-yolu `index.html` (#kabuk, #cerceve, #kontrol): ekran en üstte tam genişlikte, neredeyse kare; kumanda kalan alanda ortada; oklar CSS üçgen. Diğer örnek uygulamalar: DOM/canvas oyunlarda emreanduv/legend-heads `www/kumanda.js`, Phaser oyunlarda emreanduv/kurt-yolu `src/kumanda.js`. iPhone'da denenip onaylanmış kurallar:
- Yerleşim JS ile piksel olarak hesaplanır; `vh`, `cqw/cqh`, `transform` ve dolguya güvenilmez (WebKit'te oyun taşıyor). Güvenli alan (çentik/saat) bir ölçüm kutusuyla `env(safe-area-inset-*)`'ten okunur. Döndürme ve yeniden boyutlanmada birkaç kez yeniden ölçülür.
- Dik ekranda ekran ve kumanda tek parça konsol gibi ortalanır; kumanda küçük ve sıkı (≈220–240 px yükseklik, yön haçı ≈120–132 px, A/B ≈62–66 px). Oyun ekranı mümkün olan en büyük boyda: yatay oyunlarda sahne dik ekranda daha uzun ve yakın kamera topu/oyuncuyu izler; dikey oyunlarda klasik modda ekran boyu kumandaya göre seçilir.
- Yan ekranda yön haçı solda, A/B sağda, oyun ortada; kenar panelleri ince (≈150–190 px).
- Ok işaretlerine `&#xFE0E;` eklenir (iPhone ◀ ▶'yı mavi emojiye çeviriyor).
- Uygulama dik ve yatay iki yönü de destekler (Info.plist ve AndroidManifest). Klasik kumanda kapalıyken oyunun desteklemediği yönde "telefonu çevir ya da klasik kumandayı aç" perdesi çıkar.
- Odak çerçevesi kamera kaymasını ve düğmenin kendi boyunu hesaba katar. Menülerde yön tuşları gezer, A basar, B geri, MENÜ mola. Gerçek oyun kumandası (Gamepad API) ve klavye de çalışır. Ayar varsayılan olarak kapalı, Ayarlar'dan açılır; ilk açılışta ipucu kartı.
- Her oyunun kabuğu kendi temasında (renk, yazı, logo); "Bir Mr. Anduv! yapımıdır." kumandada da görünür.
