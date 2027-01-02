# Plan: kadro verisindeki kusurlar ve fikirler

Gerçekçilik (4.37.1) bitmeden hiçbiri kodlanmaz. Her madde önce ölçülür, sayısı buraya yazılır, sonra değişir. Veri, puan, metin ve ekran yalnız kendi kaynaklarımızdan gelir.

## 4.38'in ilk işi: oyun dünyasının gerçekçiliği

4.37.1 TestFlight'a çıktıktan sonra başlar. Sıra: ölç, hedef bantla farkını tablo yap, CEO'ya gönder, cevaptan sonra değiştir.

| Ölçü | Bugünkü dünya | Hedef bant | Kaynak |
|---|---|---|---|
| Yaş dağılımı | ölçülmedi | | |
| Kadro genişliği | ölçülmedi | | |
| Yabancı oranı | ölçülmedi | | |
| Maaş seviyesi | ölçülmedi | | |
| Bonservis seviyesi | ölçülmedi | | |
| Sözleşme süresi | ölçülmedi | | |
| Altyapıdan çıkan oyuncu oranı | ölçülmedi | | |
| Kariyer geçmişi | ölçülmedi | | |
| Gurbetçi payı | ölçülmedi | | |

- Kaynak yalnız herkese açık genel futbol istatistikleri; her ölçünün kaynağı tabloya yazılır. Kaynağı bulunamayan ölçü "kaynak yok" diye işaretlenir. Başka bir oyunun verisi, puanı ya da kadrosu kullanılmaz, toplu ortalaması da alınmaz.
- Gerçek kişi adı ya da tanınacak biçimde bozulmuş ad eklenmez. Var olan adlar kalır, eski kayıtlar bozulmaz, 10 kayıt yuvası aynı kalır.
- Hedef bantlar değişiklikten önce yazılır, sonuç görüldükten sonra gevşetilmez.
- Yılda iki kez tazelenir: ocak ve ağustos transfer dönemlerinden sonra aynı ölçüm yeniden koşar.
- Kaptan Mecit'teki karşılığını Dell oturumu yapar.

## 4.38 adayı: kendi verimizdeki kusurlar

Bulgular 2026-27 Türkiye ligindeki 517 oyuncunun elle taranmasından; bu depoda henüz yeniden ölçülmedi.

| # | Kusur | Yapılacak | Önce ölçülecek |
|---|---|---|---|
| 1 | Yetenek neredeyse yalnız piyasa değeri ve yaştan geliyor; çok milli maçı olan, değeri düşük oyuncular haksız düşük, bazı yaşı ilerlemiş oyuncular haksız yüksek | Milli maç sayısı, oynadığı ligler ve ün daha çok tartılır; işaretler birbirini tutmuyorsa puan uca gitmez, ortaya çekilir | Yetenek ile milli maç, lig düzeyi ve ün arasındaki uyum; en çok ayrışan 30 oyuncu |
| 2 | Ayak bilgisi eksik ya da yanlış; bazı sol bekler sağ ayaklı görünüyor (bu ligde en az 10 oyuncu) | Kaynakta yoksa "bilinmiyor" sayılır, mevkiye göre seçilir; kaynakta olan değişmez | Lig başına sol bek ve sol kanatta sağ ayak oranı |
| 3 | Değer verisi zayıf kulüpler topluca düşük | Geçen sezonun lig sırası düzeltici olur | İlk 16 ortalaması ile lig sırası arasındaki fark |

Farklı skorlu maçlarla ilgisi olabilir: rakip kadro gücü bu gözle de okunur. Kulüplerin kadro adları değişmez. Eski kayıtlardaki oyuncuların puanı değişmez, düzeltme yeni kariyerde gelir.

## 4.38: arama harfleri

Arama Türkçe harfleri iki yönde eşler: "isik", "ISIK", "Işık" ve "ışık" aynı sonucu verir; ğ/g, ş/s, ç/c, ö/o, ü/u de böyledir. Yabancı aksanlar da aynıdır: "andre" ile "André" birbirini bulur.

- Büyük-küçük İ/I/ı/i için ayrı test yazılır. Testte uydurma adlar kullanılır.
- Aynı eşleme oyundaki bütün arama kutularında geçerlidir.
- Kaptan Mecit'te arama varsa aynısı orada da yapılır.

## 4.38: teklifler tek kartta
- Aynı oyuncuya gelen transfer teklifleri tek kartta toplanır, en iyi teklif üsttedir.
- "Hepsini reddet" ve "Fiyat söyle" tek dokunuştur.
- "Otomatik" açıksa yardımcı, menajerin koyduğu alt fiyata göre yanıtlar ve tek satır özet verir.
- Önce bugün sezon başında kaç ayrı ileti çıktığı ölçülür, sonuç o sayıyla karşılaştırılır. Ölçüm henüz yapılmadı.
- Kaptan Mecit'te teklif kutusu varsa aynısı orada da yapılır.
- 4.37.1 çıkmadan kodlanmaz.

## 4.39 ve sonrası: fikirler, bizdeki durumuyla

| Fikir | Bizde |
|---|---|
| Kişiliğin görünür etkisi | Var: gelişime, morale ve soyunma odasına işliyor, oyuncu ekranında yorumu yazıyor. Atlandı |
| Yetiştiği ülke ya da kulüp kuralı | Var: `src/core/kural.js`. Atlandı |
| Ayrıntılı sözleşme maddeleri | Kısmen: imza parası, serbest kalma bedeli, prim ve kiralıkta satın alma opsiyonu var. Eksik olanlar 4.39'da konuşulur |
| Editörde kulüp kadrosunu tek tabloda görme | Kısmen: mevki, ad ve yaş aynı tabloda; puan sütunu yok. 4.39'da eklenir |

Kaptan Mecit'te aynı üç kusur aranır; işler TestFlight'tan 7 gün sonra başlar.
