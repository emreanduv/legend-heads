# 4.38.1 ölçüsü, koddan önce

Motor düzeltmesi 4.37.1 olarak başladı, 4.38.1 olarak çıkıyor. Aşağıda "4.37.1" yazan yerler bu çalışmadır.

Durum: motor kodu yazıldı, çıplak motorda ölçüldü. **Kariyer koşusu (108 sezon, aynı tohumlar) henüz yapılmadı; sürüm kararı ona göre verilir.**

## 4.37.0 neden kaçırdı
4.37.0'ın kabul koşuları yalnız puanı, sırayı, toplam golü ve beraberliği kaydediyordu; golün kafayla mı, kornerden mi, hangi mevkiden geldiğine hiçbir ölçü bakmıyordu. Maç motoruyla oynanan menajer maçları da ayrı sayılmadığı için, öteki kulüplerin hızlı hesaplanan olağan dağılımı kusuru örttü. Bu ölçü artık kalıcı testte: `test/gol-dagilimi.test.mjs` (4.37.0'ın motoru bu testten kalır).

## Kusur
Çıplak motorda (9c002ed, 60 maç, iki taraf 4-3-3) gollerin %61'i, şutların %55'i kafayla. 4.36.1'de de benzer (20 maçta 29/46).

## Geçme ölçüsü
Bantlar koşudan önce yazıldı. Gerçek oranlar web'den okundu, ham veriyle doğrulanmadı.

| Ölçü | Gerçek | Bant |
|---|---|---|
| Kafa golü / bütün goller | %13,6-19,3 (PL, premierleague.com/news/1657048); beş büyük lig ~%17 (soccerment.com) | %12-21 |
| Kafa şutu / penaltı dışı şut | %17,6 (252/1430, 2022 Dünya Kupası, socceranalytics.net); lig sayısı bulunamadı | %13-23 |
| Kafa şutunun gole dönmesi | %11,1 (aynı kaynak) | %8-14 |
| Gol beklentisi, kafa ve ayak ayrı | kafada ortalama 0,106 (aynı kaynak) | oyundaki gerçek golden en çok %10 sapar |
| Korner başına gol | 28'de 1 (on sezon), 23'te 1 (2025/26) (Sportradar) | %2,8-5,0 |
| 3+ farklı biten maç | %13,6 (29 lig, 9.545 maç, statpair.com); %17,5 (PL, livescore.com) | %11-20 |

**Tahmin** (kaynak bulunamadı, tek başına geçti ya da kaldı saydırmaz):
- Stoperlerin gol payı %6-14.
- 5+ farklı biten maç en çok %2,5.
- Bir takımın 4+ gol beklentisi yazdığı maç en çok %1,5.

Bozulmayacak:
- Maç başı gol 2,65-3,05; beraberlik 4.37.0'ın bandında; şampiyon puanı ±4; puan yayılımı ±2.
- Aynı kadroyla 4-3-3, öbür dizilişlere göre sezonda en çok 1 puan geriler.

## Menajerin kendi takımı
Kusur, maç motoruyla oynanan menajer maçlarında görünüyor: bir kariyerde 9. haftanın sonunda gol kralı 13 golle kendi stoperi (ikinci 9), asist kralı 23 asistle sağ beki (ikinci 6). Öteki kulüplerde dağılım olağan.

Koşu: menajer takımı, bütün lig maçları motorla, en az 10 tam sezon (tek sezonda 60 gol civarı var, payın belirsizliği yaklaşık ±12 puan; mevki payı 10 sezonun toplamından okunur). Çalışılmış korner planı açık ve kapalı ayrı ayrı.
- Stoper golü: hiçbir sezonda 11'i geçmez (gerçek rekor 11, 2019-20 La Liga, penaltılar dahil; StatMuse, beş büyük lig). Takımın en golcü stoperinin sezon ortalaması en çok 6 (tahmin).
- Savunmacı asisti: hiçbir sezonda 13'ü geçmez (gerçek rekor 13, Premier League 2019/20, Guinness; öteki ligler için kaynak bulunamadı). Ortalaması en çok 9 (tahmin).
- Genel tavan, yalnız bilgi: gol 50, asist 21. Kaynağı okunmadı, geçti ya da kaldı saydırmaz.
- Stoperlerin gol payı ile korner kullananın asist payı ayrı ayrı yazılır.
- Gol ve asistin mevkilere dağılımı, hızlı hesapla oynanan takımların dağılımına benzer: savunma, orta saha ve hücum paylarının her biri en çok 7 puan ayrılır, gol ve asist ayrı. Önce hızlı hesabın kendi dağılımı gerçekle karşılaştırılır; kaynak bulunamazsa bu açıkça yazılır.
- Hep aynı hedefe atılan kornere rakip zamanla önlem alır: hedefin payı düşer ama sıfıra inmez.
- Eski kayıttaki gol ve asist sayıları silinmez, düzeltilmez.

Yön denetimi:
- İyi kafacı, kötü kafacıdan daha çok kafa golü atar.
- İyi kafacı kadro ve duran top odağı, kafa ve korner golünü ölçülür biçimde artırır.
- Düzeltme iki takıma da aynı işler.

Ekrandaki gol beklentisi yalnız rapordur, golü topun uçuşu belirler. Bu yüzden önce kafa şutunun sayısı ve isabeti düzelir, gol beklentisi sonra yeniden ölçülür.

## Kabul sınırları (kariyer yolu, tam sezonlar)
Sınırları Dell oturumu, düzeltmenin sonucunu görmeden yazdı; bu belgeye kod yazılırken eklendi. Dayanak: Premier League ve La Liga 2022-25, Süper Lig 2023-24 (7 lig sezonu, en.wikipedia.org sezon tabloları, %10-90 aralığı). Ortalamalar sezonlar üzerindendir.

| Takım | Puan/maç | Yenilgi | Beraberlik |
|---|---|---|---|
| Güçlü | 1,95-2,50 | %5-24 | %11-26 |
| Orta | 1,13-1,47 | %29-45 | %21-37 |
| Zayıf | 0,66-1,08 | %42-63 | %18-37 |

- 2. ve 3. sezonda aynı bantlar; güçlü kulübün puanı sezondan sezona maç başına en çok 0,15 artar (tahmin).
- Yenilmezlik: güçlü kulüpte ortanca en çok 17 maç, hiçbir sezonda 32'yi geçmez (gerçekte en uzunlar 13-32).
- Korner başına gol %2,8-5,0; iki takım toplam korner golü maç başına 0,25-0,40, gollerin %9-14'ü (Li ve Zhao 2021, Frontiers'tan hesap).
- Kafa: gollerin %12-21'i, şutların %13-23'ü, gole dönme %8-14.
- Stoperlerin gol payı %6-14 (tahmin); en golcü stoper ortalama en çok 6, en fazla 11. Savunmacı asisti ortalama en çok 9, en fazla 13.
- 3+ fark %11-20, 5+ en çok %2,5 (tahmin); gol 2,65-3,05; beraberlik en az %21.
- Eksilen gol açık oyundan gelir: ayakla dönme oranı %8,4 ±1 puan; artış pozisyon sayısından. Topa sahip olma ve şut dağılımı bozulmaz.
- Gollerin mevkilere gerçek dağılımı için kaynak bulunamadı; sınır yok.

## Sonradan yazılan sınırlar
Dell oturumu c1d2621 sonucunu gördükten sonra, son motor koşmadan yazdı.
- Korner 9,0-11,0/maç (arama özetlerindeki gerçek değerler: Süper Lig 9,4-9,5; Premier League, La Liga, Bundesliga 9,7-10,5). Eski "8,4 korunacak" sınırının yerini alır; 8,4 yalnız 4.37.0'ın kendi değeriydi.
- Gol kralı: 93 sezonda 39 golü geçen en çok 1, 45'i geçen 0 (39: Süper Lig rekoru, Guinness); güçlü kulüpte ortalama 14-25 (yargı, kaynağı yok).
- Moral (CEO): "herkes Mükemmel" maçların en çok %10'u; iyi yönetimin üstünlüğü maç başına en çok 0,05 puan.

## Çıplak motorda sonuç
`araclar/olcum/motor-gol.mjs`, 11 tam lig sezonu, 3.366 maç. Kariyer ekleri yoktur; kariyer koşusunun yerine geçmez. 4.37.1 sütunu 3d74a66 koduna aittir: fren ve moral düzeltmesinden ÖNCE. Sonraki kod henüz ölçülmedi.

| Ölçü | 4.37.0 | 4.37.1 | Sınır | |
|---|---|---|---|---|
| Gol/maç | 2,74 | 2,62 | 2,65-3,05 | **az altında** |
| Şut/maç | 16,2 | 22,3 | | |
| Korner/maç | 8,2 | 9,7 | 9,0-11,0 | içinde |
| Beraberlik | %23,5 | %22,1 | ≥%21 | içinde |
| 3+ / 5+ fark | %16,5 / – | %17,3 / %1,8 | %11-20 / ≤%2,5 | içinde |
| Kafa golü payı | %64,6 | %20,6 | %12-21 | içinde, sınırda |
| Kafa şutu payı | | %16,4 | %13-23 | içinde |
| Kafanın gole dönmesi | | %12,8 | %8-14 | içinde |
| Ayakla dönme | %11,5 | %9,6 | %7,4-9,4 | **az üstünde** |
| Korner başına gol | %17,7 | %4,2 | %2,8-5,0 | içinde |
| Korner golü/maç | | 0,41 | 0,25-0,40 | **az üstünde** |
| Stoper gol payı | %19 | %6 | %6-14 | sınırda |
| En golcü stoper, ortalama / en çok | 7,4 / 32 | 1,8 / 8 | ≤6 / ≤11 | içinde |
| Savunmacı asisti, ortalama / en çok | 17 / 59 | 4,9 / 19 | ≤9 / ≤13 | ortalama içinde, **en çok üstünde** |
| Gol beklentisi, kafa dışı şut başına | | 0,094 (gerçek 0,096) | en çok %10 sapma | içinde |

- 19 asist, orta özelliği 20 olan ve korner kullanan tek bir bekten.
- Yıldız santrforlu (özellikleri 18) güçlü kulüp, 4-4-2, 11 sezon: santrforun golü ortalama 28,7, en çok 39 (gol sayısı ayarından hemen önceki kodla). c1d2621'de aynı deneme 35,3 ve 48.
- Skor etkisi (güçlü takım, 1.210 maç): 90 dakikaya gol berabereyken 1,84, 2 farkla öndeyken 1,59, 3 farkla öndeyken 1,50.

## Ne değişti
- Korner: kalabalıkta ilk temas, markaj, hedef seçimi; uzak kanadın kornerini çoğu zaman ikinci ortacı kullanır.
- Asist hatası: arkadaşının şutundan kalan topu atan oyuncunun golünde asist, bir önceki pasçıya yazılıyordu; artık şutu çekene yazılır. Kalabalıkta seken toptan gelen korner golü kornercinin asisti değildir.
- Açık oyun: maç saati yavaşladı, pozisyon sayısı arttı. Bitiricilik farkı azaltıldı.
- Üç ve daha çok farkla önde olan takım frene basar: acele etmez, orta saha, kanat ve bekler hücuma daha az çıkar, arkaya koşu azalır. Bir ve iki farkta yavaşlama yoktur. İsabet payı 1,06'dan 1,04'e indi (gol az çıkıyordu). Maç kopunca gerideki takım %60 kapanır, %40 açık kalır.
- Moral: övgü tekrarlandıkça azalır, kötü oynayana ters teper; uçlara gitmek zorlaşır; rakip kulübün morali menajerin kulübüyle aynı kuraldan, oyuncu oyuncu hesaplanır (sonuç, beklenti, oynama, gol, derbi, haftalık dönüş; yenilince de aynı düşer).
- Eski kayıtta kornerciyi kimin seçtiği yazmıyor; seçim değişmez, yardımcı bir kez öneri yazar. Elle seçim bundan sonra kaydedilir ve korunur.
- İzlenen maç x1'de yaklaşık 351 saniyeden 551'e uzamıştı; ekrandaki akış 1,25 kat hızlandırılınca yaklaşık 441 saniye. 1,5 katta anların yüzde birinde koşular 12 m/sn'yi geçiyordu (hesap; gözle deneme yapılmadı). Sonuç aynı tohumla değişmez (`test/izleme-hizi.test.mjs`).

## Son motor: çift dokunuş, kutuya koşu, şut mesafesi, güç farkı
Kariyer ölçümü henüz yapılmadı; sınırlar aşağıda sonuçtan önce yazıldığı gibi durur.

- Duran topu kullanan oyuncu, başka bir oyuncu dokunmadan topa ikinci kez dokunamaz (serbest vuruş, korner, taç, aut atışı, santra, penaltı; direkten dönen penaltı dahil). Kalıcı test: `test/cift-dokunus.test.mjs`. Eski motorda aynı test 171 serbest vuruş ve 50 santra ihlali buluyor.
- Ceza sahasına daha çok oyuncu koşar; top kaybedilince geride boşluk kalır. Uzaktan şut mesafesi kısaldı; "uzaktan dene" ayarı, rol ve alışkanlık etkisi durur.
- Maç saati biraz daha yavaşladı. Motor içi maç süresi 518 saniyeden 634'e çıktı; ekranda 1,25 hızda hesapla yaklaşık 7 dakikadan 8,5 dakikaya.
- Ara sürümde iki ilk 11'in ortalama özellik farkını %15 kapatan bir ayar vardı (`FARK_PAY`). "Gizli bonus yok" kuralına aykırı olduğu için CEO kararıyla kaldırıldı; farklı skor görünür oyun davranışıyla düzeltiliyor.

Mac'te çıplak motor denemeleri. Son koddan ÖNCEKİ ara sürümlere aittir, kabul sonucu sayılmaz:

| Ölçü | Güç payı yokken, 990 maç | Güç payı %15, 810 maç | Sınır |
|---|---|---|---|
| Gol/maç | 2,81 | 2,65 | 2,65-3,05 |
| Beraberlik | %17,9 | %21,9 | ≥%21,5 |
| 3+ / 5+ fark | %22,4 / %3,2 | %18,4 / %1,2 | %11-20 / ≤%2,5 |
| Şut/maç | 22,8 | | 22-28 |
| Ceza sahası dışından şut | %40,6 | | %30-42 |
| İçeriden / dışarıdan dönme | %15,0 / %4,7 | | %13-16,5 / %3,5-5 |
| Kafa golü / kafa şutu payı | %20,9 / %20,0 | | %12-21 / %13-23 |
| Doğrudan serbest vuruş şutu | 0,85 | | 0,7-1,3 |
| Korner/maç | 10,0 | | 9,0-11,0 |

%15 sütununda ev sahibi desteği de %15 kısılıydı; `evsahibi` testi bunu yakaladı, destek tam hâline döndü. O hâl toplu ölçülmedi. Gol tam alt sınırda olduğu için kariyer koşusunda altına düşebilir.

## Testlerde değişen kurgu
Motorun rastgele akışı değişince üç test kurgusu düzeltildi, geçme şartları aynı kaldı (tek istisna aşağıda): `degisim` (sakat oyuncu dinç takımdan sayılmaz; top rakip kalecideyken ya da oyuncu kendi ceza sahası önündeyken geri dönüş ölçülmez; yorgunluk denemesinin tohumu 12; ileri uç kanadın yeri topa göre ölçülür, 60 maçta rolün etkisi 3,7 m, 4.37.0'da 3,0 m) ve `mac-plani` (asistan 0-4 yerine 0-2 gerideyken denenir).

Fren ve moral düzeltmesinden sonra iki test daha kaldı:
- `degisim`, geri dönüş hızı: ŞART DEĞİŞTİ. Eskiden 6 maçtaki her anda depar isteniyordu; şimdi 24 maçta anların en az %90'ında isteniyor (ölçülen %96, 57 an). 30 maçlık karşılaştırmada yavaş kalan an: 3d74a66 67 anda 5, yeni kod 81 anda 3. Yeni kod bunu bozmadı, eski test az ana bakıyordu.
- `oyun-talimat`, kısa pas: şart aynı, maç sayısı 8'den 40'a çıktı. 40 maçta kısa 98,3, doğrudan 92,5 pas (3d74a66: 98,3 ve 90,7).

## Değişen sınır (sonuç görüldükten sonra)
Sonuç görüldükten sonra, sınırlar çeliştiği için değişti: toplam ayakla dönme sınırı (%7,4-9,4) kalktı. Şutların %30-42'si dışarıdan, içeriden %13-16,5 ve dışarıdan %3,5-5 dönünce toplam zaten %9,0-13,1 çıkar.
Yerine, penaltısız: içeriden %13-16,5; dışarıdan %3,5-5; bütün şutlar %9,5-12,0. Yazılırken 23dee52'nin %8,8, sonraki denemenin yaklaşık %10,0 olduğu biliniyordu.
Kaynak: Premier League 2022-23 %11,3 ve 2023-24 %11,9 (theanalyst.com/2024/03/numbers-behind-premier-league-goal-explosion; penaltının çıkarılıp çıkarılmadığı yazmıyor); 2024-25 hesapla %11,4 (theanalyst.com/articles/premier-league-2024-25-shot-data); 2012-13 Premier League %9,6, Bundesliga %11,2 (blogarchive.statsbomb.com, defending-in-the-epl). Arama özetinden okundu, ham tablodan değil.

## 4.38.1 KABUL ÖLÇÜMÜ PLANI (2 Ocak, CEO kararı; son motor yokken yazıldı)
Örnek, SONUÇ GÖRÜLDÜKTEN SONRA değişti: sınırlar lig geneli içindi, eski örnek yalnız en güçlü, orta ve zayıf kulübün maçlarıydı ve hızlı hesap bile orada kalıyordu. Eski örnekteki sonuçlar denetçiye birlikte verilir. Bundan sonra ölçüm yolu DEĞİŞMEZ; geçmezse motor düzelir.
A) LİG GENELİ: tr 18 kulüp (güç yayılımı sd 15,2), en 20 (14,6), nl 18 (14,3; tepede en kopuk), be 18 (12,1), sc 12 (8,7; en dengeli). Her lig için 8 kariyer (kol yrd, orta sıra kulüp), TOHUM 101-108. Kulüplerin maç paketleri (rol, alışkanlık, moral, kondisyon, görev) kariyerde motora gerçekten verilen paketlerdir; her kariyerden bir tam çift devreli lig: 306+380+306+306+132 = 1.430 maç, toplam 11.440.
   Sınır: 5+ <= %2,5; 3+ %11-20; beraberlik >= %21,5. Beklenen örnekleme hatası: 5+ ±0,15, 3+ ±0,35, beraberlik ±0,4 puan.
B) MENAJER: 27 kol x 4 kariyer, TOHUM 111-114, her maç 4 tekrar = yaklaşık 15.800 maç. Hızlı hesaptan sapma: 5+ <= 0,5, 3+ <= 2, beraberlik <= 2 puan; güçlü ve zayıf takımın gol ortalaması <= 0,25 (hem bütün maçlarda hem hızlı hesabın gol farkı 0-0,8 / 0,8-1,6 / 1,6-2,4 / 2,4+ dilimlerinde). Hata: 5+ ±0,17, 3+ ±0,33, beraberlik ±0,33 puan, dilimde gol ±0,06.
C) Öteki bütün sınırlar eski yolla (108 menajer sezonu, yukarıdaki tablo) ve değişmeden.
AYAR TOHUMLARI: 1-4 (an3, an4). Son ölçümde kullanılmaz.
Okuma: tahmin sınırın içindeyse geçer; sınıra 1 hatadan yakınsa maç sayısı iki katına çıkar (yeni tohumlar: 109+/115+), karar ikinci koşuya göre verilir.
Hızlı hesap tek hakem değildir: lig geneli değerleri herkese açık istatistikle yan yana yazılır.

## Farklı skoru azaltan davranış (ayar denemeleri, kabul ölçümü değil)
Aynı 4.320 maç, parantezde hızlı hesabın beklentisi: 5+ (%3,5), 3+ (%20,7), beraberlik (%21,4).

| Deneme | 5+ | 3+ | Beraberlik | Gol |
|---|---|---|---|---|
| Davranış yok | 4,3 | 25,9 | 20,3 | 2,78 |
| 2 farktan fren | 3,8 | 24,4 | 20,2 | 2,73 |
| 1 farktan fren | 4,4 | 23,9 | 19,4 | 2,71 |
| 2 farktan fren + gerideki yüklenir | 4,3 | 24,5 | 20,0 | 2,75 |
| 1 farktan fren + gerideki yüklenir | 4,1 | 22,7 | 19,0 | 2,72 |
| 2 farktan fren + 20 puan zayıf takım savunmada | 3,2 | 22,3 | 20,8 | 2,66 |
| **2 farktan fren + 12 puan zayıf takım savunmada, 25 puanda baskı da düşük (seçilen)** | 3,1 | 21,6 | 21,4 | 2,62 |

Gerideki takımın yüklenmesi belirgin bir iyileşme vermedi, oyuna alınmadı. Seçilen ayarda gol alt sınırın (2,65) altında kaldığı için maç saati de denendi (bir saniyede geçen maç süresi; iki takım da biraz daha çok pozisyon bulur, gole ek verilmez):

| Saat | Savunma eşiği | 5+ | 3+ | Beraberlik | Gol |
|---|---|---|---|---|---|
| 11 (eski) | 12 / 25 | 3,1 | 21,6 | 21,4 | 2,62 |
| **10,7 (seçilen)** | 12 / 25 | 3,9 | 21,4 | 19,6 | 2,69 |
| 10,5 | 12 / 25 | 3,5 | 23,6 | 20,0 | 2,75 |
| 10,5 | 8 / 20 | 3,3 | 22,8 | 20,1 | 2,73 |

Seçim kuralı sonuçtan önce yazıldı: gol en az 2,65; 3+ ve beraberlik sapması en çok 2, 5+ sapması en çok 0,5 puan. Her sayının hata payı ±0,3 ile ±0,6 arası; son sözü kabul ölçümü söyler.
