# Akıllı Ekip: tasarım (4.38, 4.39, 4.40)

Durum: CEO onayladı (1 Ocak 2027), kod yazılmadı; 4.37 kapanınca başlar. Satır numaraları 4.37 dalının 6544952 commit'indendir.

Amaç: sportif direktör (SD), yardımcı antrenör ve kondisyoner menajerin iyiliğine çalışsın, gerekçesini söylesin, önden düşünsün. Kararı Yönetim tarzı ayarı sınırlar.

## Kararlar (CEO üçünü de onayladı)

1. **Adayla ve adaysız maç denemesi tam motorla yapılmasın.** Ölçtüm: TR liginde bir kulübün bir orta saha ya da forvetini yaklaşık 15 CA daha iyisiyle değiştirmek 600 eşli maçta maç başına +0,065 ± 0,072 puan verdi. Fark bu kadar maçta bile gürültüden ayrılmıyor. Ayırmak için (hata ±0,05) yaklaşık 1200 çift maç gerekir; maç başına 0,7 saniyeyle bu Mac'te bile yarım saate yakın sürer. Kısa deneme oyuncuya rastgele sayı gösterirdi. Karar: 4.37 böleniyle, yeni ilk 11'in gücünü `golBeklenti` formülüne verip kalan fikstürde beklenen puanı hesaplamak; gürültü oyuncuya sayı diye gösterilmez. Anında biter, her seferinde aynı sonucu verir. Eksiği: sisteme uyumu görmez; onu yardımcının mevki ve rol uyumu puanı söyler.
2. **Eşli 5 sezon tek başına hüküm vermez.** Eşli maç farkının sapması 1,75 puan; 34 maçlık sezonda yaklaşık 10 puan, 5 sezonun ortalamasında ±4,6 puan hata kalır. Karar: 5 sezon × 3 lig × 3 güç × 4 tohum = 180 sezon, hata yaklaşık ±0,8 puan. Sınır, ölçümden önce: puan farkının alt ucu sezon başına −2'nin altına inmez.
3. **Kendi oyuncunun potansiyeli.** Kadro ekranı bunu zaten yıldızla gösteriyor. Karar: ekip, menajerin ekranda gördüğünden fazlasını bilmez; kendi kadroda ekrandaki yıldız, başkasında scout tahmini.

## Bugün ne var

| Parça | Yaptığı | Yer |
|---|---|---|
| SD ihtiyaç listesi | Dizilişteki her yer: kalite, yaş, derinlik | `sd.js:65` |
| SD görüşü | Artı, eksi ve uyarılarla "listeye aldım / almıyorum" | `sd.js:686` |
| SD satış ve kiralık görüşü | Kim gidince ne olur, en az fiyat | `sd.js:386` |
| Yardımcının ilk 11'i | Yetenek, mevki, kondisyon, form, moral | `taktik.js:153` |
| Yardımcının maç içi önerisi | Ölçülen veriden cümle, Uygula / Geç | `mac/yardimci.js` |
| Rakip raporu | Zayıf ve güçlü bölge, önerilen karşılık | `rakipRapor.js` |
| Aylık kulüp raporu | Her birimden özet, bekleyen kararlar | `kulupRaporu.js` |
| Hepsini yardımcıya bırak | Basın, kadro, antrenman, sözleşme, hazırlık | `main.js`, `hepsiAc` |

Ses ve veri hazır; eksik olan bunları birleştiren ortak akıl.

## Ne eksik

| İlke | Eksik |
|---|---|
| 1 Seni tanır | Yalnız elle seçilen üç yönerge var (öncelik, politika, büyük transferde onay). Kararlardan öğrenen bir şey yok. |
| 2 Gerekçeli konuşur | SD "ne" ve "neden" diyor; riski ayrı söylemiyor, başka seçenek sunmuyor. Yardımcı kurduğu ilk 11'in gerekçesini hiç yazmıyor. |
| 3 Önden düşünür | Biten sözleşme uyarısı yılda bir kez, 3 Ocak'ta. Fikstür yığılmasına bakan yok. Oyuncunun hangi günler oynadığı tutulmuyor, "3 günde 2 maç" bugün yazılamaz. |
| 4 Birbiriyle konuşur | SD yardımcıya ve kondisyonere sormuyor. Yalnız uzun sakatlık SD'ye gidiyor. |
| 5 Sonucundan öğrenir | Öneri kaydı ve karne yok. Yönetimin personel kararı birkaç göstergeye bakıyor. |
| 6 Sihirbaz değil | Aşağıdaki kusurlar. |
| 7 Yetki | Ayarlar dağınık: `ayar.basin`, `otoKadro`, `sd.onay`, `sd.sozlesme`. |

### 6. ilkeye aykırı bulunan kusurlar

1. SD gerçek potansiyeli (`o.pa`) okuyor: aday puanında `sd.js:127`, görüşünde `sd.js:709`.
2. Scout raporunun "İmza at" önerisi gerçek yetenek ve potansiyelden çıkıyor (`muzakere.js:230`); scout puanı öneriyi etkilemiyor. Aynı raporun yıldızları ise puana göre yanılıyor (`scout.js:31`).
3. SD gizli sakatlık eğilimini okuyup sayı yazıyor: "sezonda 8–11 maç kaçırabilir". Elle hesabım, maç ve antrenman riskinden bu oyuncu için yaklaşık 6 maç; en riskli oyuncuda yazan 16–21, hesap yaklaşık 7. Koşuyla doğrulanmadı, ama iki sayı birbirini tutmuyor.
4. Yardımcının puanı 17'den sonra fark yaratmıyor (`taktik.js:155`, tavan 1,2). Kondisyonerin puanı ilk 11 seçimine hiç girmiyor.
5. Rakip kulüpler ilk 11'i form, kondisyon ve morale bakmadan kuruyor (`taktik.js:243`); rakibin bütün takımına tek bir kondisyon değeri veriliyor. Aynı akıl onlarda yok.

## Ortak yapı

Yeni dosya `src/core/ekipAkli.js`. Her öneri aynı kalıpta:

| Alan | İçerik |
|---|---|
| kim, konu | SD, yardımcı, kondisyoner; sözleşme, kadro, transfer… |
| ne | Tek cümle öneri |
| neden | En çok üç madde; her sayı metin olarak değil, kaynağı ve değeriyle saklanır |
| risk | Ters gidebilecek tek şey |
| başka | En yakın ikinci seçenek, yoksa "başka uygun seçenek yok" |
| güven | Emin / sanırım / emin değilim; personel puanı ve bilgi yüzdesinden |
| son gün, yetki | Ne zamana kadar; Yardımcım / Bana sor / Ben |

- **Tek bilgi kapısı:** ekip oyuncu verisini yalnız `gorunen(S, o)` üzerinden okur. Kendi kadroda ekrandaki değer, başkasında scout tahmini. `ekipAkli.js`, SD görüşü ve scout raporu `o.pa` ya da sakatlık eğilimi okursa test kalır.
- **Sayı denetimi:** sayılar kaynağıyla saklandığı için test her öneriyi oyundan yeniden hesaplar. CEO'nun ölçütü en az %90; testin hedefi %100.
- **Personel puanı:** aynı veriye bakılır, isabet puana göre değişir. Zayıf ekip yanılır ve daha sık "emin değilim" der; bilerek aleyhe iş yapmaz.
- **Rakipler:** günlük seçim, karşımıza çıkan rakipte de form, kondisyon ve kendi yardımcısının puanıyla yapılır. Öteki maçlar formülle oynandığı için orada ilk 11 kurulmaz.
- **Cihaz:** internet ve dil modeli yok. Hesap yalnız gün geçerken yapılır. Hedefler: haftalık tarama telefonda 50 ms altında, kayda eklenen yer 50 KB altında; ikisi de ölçülecek.

## 4.38: gerekçe, öngörü, yetki

Yönetim tarzı ve Diri Kadro ile aynı sürüm.

| Öngörü | Ne zaman söyler | Veri |
|---|---|---|
| Biten sözleşme | 12 ay kala özet, 6 ay kala acil | var |
| Yaşlanan mevki | İlk 11'de 32+ (kaleci 34+) ve arkasında uygun genç yoksa | var |
| Yorgunluk | Kondisyon 80 altı ya da 7 günde 3 maç | maç günleri yeni tutulacak |
| Fikstür yığılması | Önümüzdeki 10 günde 3+ maç | var |
| Nakit açığı | Gelecek taksit ve maaş bütçeyi aşıyorsa | var |
| Yabancı kontenjanı | Transferden önce, kadro dışı kalacak biri varsa | var |
| Yaklaşan kupa | Maçtan 7 gün önce, kulvarın kadro tercihiyle | var |

Eşikler başlangıç değeridir, ölçümle ayarlanır.

- **Haftada en çok bir özet,** en önemli üç madde. Acil olan (uzun sakatlık, son günü yaklaşan karar) hemen gelir. Aynı konu bir şey değişmeden yeniden yazılmaz. Özet, bugünkü ayrı haftalık postaların üstüne eklenmez; ekip postaları onun içine girer.
- **Yetki:** Yardımcım'da yapar ve özete yazar; Bana sor'da tek dokunuşla onay; Ben'de yalnız uyarır. Oyuncu transferi de buna uyar: Tam otomatikte SD kendisi alır ve özete yazar, Yarı yarıya'da sorar. Diziliş değişmez; kulüp değişimi, milli takım teklifi, sezon sonu kararı ve gerçek parayla satın alma her tarzda menajere sorulur.
- Kusurların hepsi (1-5) burada düzelir. 1 bütün kulüplerin alımını değiştirir, bu yüzden ayrı commit ve ayrı ölçüm olur.
- Gerideyken çift forvet konusu da bu sürümde.

Sıra: bilgi kapısı ve kusurlar → öneri kalıbı → Yönetim tarzı → Diri Kadro → öngörü ve haftalık özet → ölçüm.

## 4.39: seni tanır, birbiriyle konuşur

- **Öğrenilen alışkanlıklar:** diziliş, oyun tarzı, bedelsiz ve opsiyonlu kiralık, genç, yerli oyuncu, bütçenin ne kadarını verdiği, kupa önceliği. Ayar her zaman tahminden önce gelir.
- Bir alışkanlık en az beş benzer karardan sonra yazılır ve kanıtını gösterir: "son 8 alımının 6'sı bedelsiz".
- **"Senden öğrendiklerim"** listesi: her satır düzeltilir ya da silinir; silinen, yeni kararlar birikmeden geri gelmez. Kulüp değişince kişisel alışkanlık kalır, kulübe bağlı olan sıfırlanır.
- **Danışma:** SD alımdan önce yardımcıya mevki ve rol uyumunu, kondisyonere yaş, kondisyon ve bilinen sakatlık geçmişini sorar. Aynı fikirdelerse tek satır; değillerse iki görüş yan yana, karar menajerin.

## 4.40: karne ve Ekibine sor

- **Karne:** her öneri kabul ya da ret ile deftere girer. Sezon sonunda ölçülebilenler değerlendirilir: önerilen oyuncu oynadı mı, sözleşme boşa gitti mi, dinlendirilen sakatlandı mı. Sonuç üç türlü: tuttu, tutmadı, belli değil. Reddedilen öneride "olsaydı" diye sayı uydurulmaz.
- **Ekibine sor:** kimi satalım, neden kaybettik, kim dinlensin. Hazır sorular, aynı öneri kalıbı.
- MrAnduvOS'ta Bilig ileride bu gerekçeyi sohbetle anlatabilir; kararı o vermez, ayrı fazdır.

## Kabul

1. Eşli ölçüm: eski ekip ve yeni ekip, aynı kulüp ve tohum (yukarıdaki 2. nokta). Puan, bütçe ve sakatlık günü kötüleşmesin.
2. 18'lik ekip 10'luktan ölçülür biçimde iyi olsun; üç yönetim tarzı arasında haksız fark olmasın.
3. Dünya dengesi: şampiyon, son sıra, gol ve beraberlik 4.37'nin kabul sınırlarında kalsın.
4. Gerekçedeki her sayı oyunla tutsun; tutmayan kusur sayılır.
5. Eski kayıt ayarlarını koruyarak açılsın; 10 yuva ve 3 otomatik kayıt değişmesin.
6. TR ve EN, dört yazı boyutu, taşma yok. Özgün ad ve metin.

## Kaptan Mecit karşılığı

Lig kariyerinde aynı öneri kalıbı, haftalık özet ve yetki ayarı; öğrenme ve karne sonraki sürümlerde. Dosya yerini ve tarihi Dell yazar.
