# 4.37.1 ölçüsü, koddan önce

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

## Çıplak motorda sonuç
`araclar/olcum/motor-gol.mjs`, 11 tam lig sezonu, 3.366 maç. Kariyer ekleri (moral, antrenman, plan) yoktur; sayılar kariyer koşusunun yerine geçmez.

| Ölçü | 4.37.0 | 4.37.1 | Sınır | |
|---|---|---|---|---|
| Gol/maç | 2,74 | 2,63 | 2,65-3,05 | **altında** |
| Şut/maç | 16,2 | 22,3 | | |
| Korner/maç | 8,2 | 9,7 | 8,4 korunacaktı | **üstünde** |
| Beraberlik | %23,5 | %21,9 | ≥%21 | içinde |
| 3+ / 5+ fark | %16,5 / – | %19,2 / %2,6 | %11-20 / ≤%2,5 | 3+ içinde, **5+ kıl payı üstünde** |
| Kafa golü payı | %64,6 | %18,5 | %12-21 | içinde |
| Kafa şutu payı | | %15,7 | %13-23 | içinde |
| Kafanın gole dönmesi | | %12,1 | %8-14 | içinde |
| Ayakla dönme | %11,5 | %10,0 | %7,4-9,4 | **biraz üstünde** |
| Korner başına gol | %17,7 | %4,1 | %2,8-5,0 | içinde |
| Korner golü/maç | | 0,39 | 0,25-0,40 | içinde |
| Stoper gol payı | %19 | %5 | %6-14 | **altında** |
| En golcü stoper, ortalama / en çok | 7,4 / 32 | 1,7 / 9 | ≤6 / ≤11 | içinde |
| Savunmacı asisti, ortalama / en çok | 17 / 59 | 6,2 / 31 | ≤9 / ≤13 | ortalama içinde, **en çok üstünde** |

- 31 asist tek oyuncudan: lig kurulumunda orta özelliği 20 olan ve korner kullanan bir sağ bek. Öteki 17 kulüpte en yüksek sezon 15 asist.
- Yön denetimi (400'er maç, kadronun kafa özelliği -4 / aynı / +4): kafa şutu evde 1,50 / 1,67 / 1,99, deplasmanda 1,59 / 1,81 / 2,06. Kafa golü evde 0,172 / 0,188 / 0,223, deplasmanda 0,158 / 0,223 / 0,228; gol farkı bu maç sayısında kesin değil. Duran top odağının etkisi ölçülmedi.
- **İzlenen maç uzadı:** x1 hızda yaklaşık 351 saniyeden 545 saniyeye (altı maçlık örnekler). Şut sayısı, topun oyunda kaldığı süre artırılarak yükseldi.
