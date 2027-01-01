# 4.37.1 ölçüsü, koddan önce

Durum: **taslak**. Motor kodu değişmedi. Kod, kafa şutlarının kaynağı sayıldıktan sonra yazılır.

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
