# Ölçüm: maç motoru kadro gücünü puana ne kadar çeviriyor? (Dell, 31 Aralık 2026)

**Sonuç:** Menajerin maçları gerçek motorda, rakiplerin kendi maçları hızlı formülde (`sezon.js` `hizliSkor`) hesaplanıyor. Gerçek liglere göre motor takımları fazla eşitliyor, formül fazla ayırıyor. Güçlü kadronun menajeri bu yüzden beklentinin altında kalıyor. Motorda en belirgin tek kusur: **Pas ve Vizyon artınca takım kötüleşiyor.**

Kaynak: 4.36 (`src` e67d607). Motor ekransız, `M.sonucaGit()` ile; herkes sağlam ve %100 kondisyonla. Yaklaşık 115 bin maç.

## 1. Hangisi gerçeğe yakın?

Maç başına puan 34 maça ölçeklendi. Gerçek: openfootball (kamu malı), 2021-24, 7 lig, 21 sezon. Türkiye satırı ayrı eklendi: açık kaynakta (openfootball/europe, CC0) 2021-22 ve 2022-23 yok, 2025-26 yarım; 2024-25'te 4 maç eksik, hükmen sonuçlar dâhil.

| | Şampiyon | 4. | Orta | Sondan 3. | Son | Yayılım (std) | Gol/maç | Beraberlik |
|---|---|---|---|---|---|---|---|---|
| **Gerçek ligler** | 81,8 | 63,9 | 43,2 | 29,9 | 21,4 | **16,5** | 2,83 | %25 |
| Türkiye (2020-21, 2023-24, 2024-25) | 84,1 | 57,4 | 43,0 | 34,0 | 17,8 | 15,6 | 2,80 | %26 |
| Motor (5 dünya x 8 sezon) | 69-77 | 57-59 | 45-48 | 32-35 | 24-28 | **10,8-13,6** | 2,77-3,02 | %23-25 |
| Formül (5 dünya x 200) | 83-92 | 62-70 | 45-47 | 25-27 | 15-19 | **18,5-20,1** | 2,84-2,91 | %20-21 |

İkisi de ortaya gelmeli. Formülde `42` böleni 50-54 yapılınca yayılım 17,1-16,3 olur (gol 2,77-2,74, beraberlik %22). Yalnız bölen denendi.

## 2. Güç farkı gole ne kadar geçiyor?

log(gol) = a + b × güç farkı. Formülde b = 1/42 = 0,0238.

| Dünya | b (±0,0006) | Formüle oranı |
|---|---|---|
| Rize kariyeri, 6. sezon (8. bitiren) | 0,0069 | %29 |
| Yeni Türkiye ligi | 0,0085 | %36 |
| Yeni İngiltere ligi | 0,0091 | %38 |
| 10 sezonluk kariyer | 0,0101 | %42 |
| 5 sezonluk kariyer | 0,0106 | %45 |

xG'deki eğim gol eğiminin üçte biri ile yarısı kadar: güçlü takım daha iyi bitiriyor ama yeterince fazla ve iyi pozisyon üretemiyor.

## 3. Tek tek kapatınca (Rize / yeni Türkiye)

| Kapatılan ya da sabitlenen | b |
|---|---|
| Taban | 0,0069 / 0,0085 |
| İç saha avantajı yok | 0,0069 / 0,0079 |
| Otomatik oyun talimatı yok | 0,0072 / 0,0088 |
| Yedek (değişiklik) yok | 0,0072 / 0,0072 |
| Herkes 4-3-3 | 0,0069 / 0,0091 |
| Herkes 4-4-2 | 0,0105 / 0,0103 |
| Bütün özellikler oyuncunun CA'sına eşit | 0,0110 / 0,0079 |

İç saha, talimat ve yedekler neden değil. 4-4-2'de güç daha çok geçiyor; nedeni araştırılmadı.

## 4. Hangi hat, hangi özellik?

Birbirinin aynı iki 4-3-3 takımı, 1000'er maç, taraf her maç değişiyor; gol farkı/maç, hata ±0,05.

| Bir hatta her özellik +2 | CA artışı | Ölçülen | Formül |
|---|---|---|---|
| Kaleci | 2,3 | +0,15 | +0,14 |
| Savunma | 9,0 | +0,45 | +0,55 |
| Orta saha | 6,6 | +0,23 | +0,40 |
| Hücum | 6,6 | +0,28 | +0,40 |
| Bütün takım | 24,5 | +0,77 | +1,57 |

Bütün takımda tek özellik +5:

- **Kötüleştiren:** Vizyon −0,24 (takımın şutu 7,6 → 6,7), Pas −0,15 (şut 7,6 → 7,1).
- **Ağırlığına göre fazla iş yapan:** Top sürme +0,36 (şut 9,3), Hızlanma +0,30, Refleks +0,26, Zıplama +0,21.
- **Etkisi ölçülemeyen, CA ağırlığı yüksek olan:** Karar alma, Markaj, Hız, Soğukkanlılık, Topsuz oyun, Çeviklik, Denge, Agresiflik.
- **Motorun hiç okumadığı:** Çalışkanlık, Takım oyunu, Liderlik (`motor.js` `OZ` listesinde yok). Mevkiye göre CA'nın %3-15'i; bek, ön libero, orta saha ve kanat orta sahada %14-15.

## 5. Pas ve Vizyon neden ters çalışıyor?

`motor.js`'te bu iki özellik pasın **seçilme** puanındaki başarı tahminini yükseltiyor:

- satır 388: `ps = 0.97 - … + p.a.pas * 0.05`
- satır 413: `ps = 0.8 + p.a.viz * 0.12 + p.a.pas * 0.06 - …`

Oyuncu pası şuta ve top sürmeye göre daha çok seçiyor. Vizyonun gerçekleşen pasta karşılığı yok; Pas yalnız `pasAt` içinde sapmayı azaltıyor.

Deney (6'şar sezon, kopya kaynakta; oyuna girecek çözüm değil, nedeni sınamak için):

| | b (Rize / yeni Türkiye) | Yayılım | Gol/maç | Beraberlik |
|---|---|---|---|---|
| Taban | 0,0069 / 0,0085 | 10,8 / 11,6 | 2,84 / 2,99 | %25 / %23 |
| İki terim seçimden çıkarıldı | 0,0091 / 0,0106 | 12,2 / 14,0 | 2,87 / 3,01 | %25 / %22 |
| Özellik ölçeği x1,5 (`st`: 10 yerine 6,7) | 0,0103 / 0,0122 | 13,8 / 15,7 | 2,90 / 3,13 | %25 / %22 |
| İkisi birlikte | 0,0132 / 0,0133 | **14,4 / 16,2** | 2,99 / 3,20 | %21 / %21 |

## 6. Oynama yolu, yorgunluk, taktik alışkanlığı, kart (1 Ocak eki)

Menajer takımı (Rize kariyeri; yeni Türkiye liginin en güçlü, orta ve en zayıf takımı) bütün lige karşı, kol başına 1632 maç. Fark "Sonuca git"e göre, 34 maçlık puan; hata ±1,6.

| Kol | Puan farkı |
|---|---|
| İzlenen maç, değişikliği yardımcı yapar | −0,6 (fark yok) |
| 60. dakikaya kadar izle, sonra "Sonuca git" | −0,6 (izlenenle birebir aynı skorlar) |
| İzlenen maç, yardımcı kapalı ve menajer hiç değişiklik yapmıyor | **−4,8** |
| "Dizilişi de değiştirebilir" açık: "Sonuca git" / izlenen | −1,8 / −3,4 (geçersiz, yerine şu ölçüm: 7936 eşli maç, +0,023 ± 0,012 puan/maç) |
| Devre arası konuşması (öndeyse övgü, değilse eleştiri) | −1,3 (ölçülemedi) |
| İlk 11 maça %85 kondisyonla çıkıyor, rakip %100 | **−9,5** |
| Taktik alışkanlığı 50 / 0 puan | **−5,9 / −10,4** |
| Tam ekol (+0,03) | −1,1 (ölçülemedi) |

- "Sonuca git" ile yardımcılı izleme eşdeğer: aynı tohumla 24 öbeğin 13'ünde toplam skorlar birebir aynı.
- Yardımcıya diziliş izni vermek kazandırmıyor, büyük olasılıkla biraz kaybettiriyor. (Geçersiz, yerine şu ölçüm: 7936 eşli maç, +0,023 ± 0,012 puan/maç.)
- Kart kapatılınca b = 0,0080 / 0,0069, maç içi yorgunluk kapatılınca 0,0072 / 0,0084 (taban 0,0069 / 0,0085; 6'şar sezon). İkisi de güç farkının kaybolma nedeni değil.
- Hızlı formül kondisyonu ve alışkanlığı görmez, menajerin maçı görür. İki yolu eşitlerken bu da sayılmalı: yorgun kadroyla çıkılan maçlar iki hesabı ayrıca ayırır.

## 7. Öneri

1. Pas ve Vizyon sonucu iyileştirsin: isabet, savunmayı yaran pas, alıcının önüne düşme. Seçimi tek başına şişirmesin.
2. CA'da ağırlığı olan her özelliğin motorda ölçülebilir karşılığı olsun; olmayanın ağırlığı insin (o zaman bütün CA'lar değişir, eski kayıtlar düşünülmeli).
3. Ölçeği artırmak yayılımı gerçeğe yaklaştırıyor ama golü artırıp beraberliği azaltıyor; gol 2,8 ve beraberlik %25 korunarak ayarlanmalı.
4. Formülün böleni 50-54'e çekilsin, sonra iki yol aynı kadroyla karşılaştırılsın (kabul: en çok 4 puan).

## Sınırlar

- 1-5. bölümlerde yorgunluk birikimi, moral, taktik alışkanlığı ve sakatlık yok; 6. bölüm bunların birkaçını tek tek ölçer. Kabul ölçümü gerçek sezon akışıyla yapılmalı.
- Tek özellik ölçümleri tek kadroda ve 4-3-3'te; 0,10'un altındaki farklar şans payı içinde.
- Deneyler 6 sezonluk; yayılımın kendi oynaklığı büyük.

Araçlar: `araclar/olcum/motor-lig.mjs`, `araclar/olcum/motor-ozellik.mjs`, `araclar/olcum/motor-izleme.mjs`.
