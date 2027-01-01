# Transfer politikası (4.38): ölçü, koddan önce

Durum: **kabul edildi** (1 Ocak 2027). Kod yazılmadı, hiçbir koşu yapılmadı. Karar koşusundan sonra eşik değişmez; deneme koşusundan sonra değişirse eskisi ve nedeni buraya yazılır.

## Koşu düzeni
- Taban: Dengeli (bugünkü davranış). Aynı tohum ve kulüp, yalnız politika farklı. Rakiplerin politikası değişmez.
- 12 seçenek, 3 kulüp (güçlü, orta, zayıf), 12 tohum, 5 sezon; üstüne yalnız ilk sezon için 12 tohum daha. Nedeni: kariyerler arası oynama ilk sezonda 8,9, 3-5. sezon ortalamasında 5,7 puan. Politikalar eşit olsa bile "4 puandan fazla geçen var" yanlış alarmı ilk sezonda 36 kariyerle yaklaşık %18, 72 kariyerle %2,5 (eşleşme yok sayılarak). Aralık kariyer üstünden hesaplanır; aynı kariyerin sezonları bağımsız değildir.
- Dünya tohumu saatten geldiği için eşli koşuda saat sabitlenir.
- Yerli için ES ve EN'de ikişer kulüplük ayrı küçük koşu; orada yalnız 3. ve 4. maddeye bakılır.
- Önce 2 tohumla deneme (gürültü ve süre), karar koşusu başka tohumlarla.
- "Yalnız bunlar" ve karma için ayrı koşu: Yerli+Genç, Kiralık+Bedelsiz, Yıldız+Hazır tecrübe.
- Sezonlar geçtikçe büyüyen avantajın nedeni düzelmeden karar koşusu yapılmaz.

## Tür tanımları (pay sayımı için)
| Tür | Sayılan alım |
|---|---|
| Yıldız | ilk 11'in en iyi üçüne girecek |
| Harika çocuk | 20 yaş ve altı, scout tahmini kulüp seviyesinin üstünde |
| Genç yetenek | 24 yaş ve altı |
| Hazır tecrübe | 28-33 yaş ve ilk 11'e girecek |
| Bonservisi elinde | bonservis 0, kiralık değil |
| Yerli | `kural.js` tanımı; listesi olmayan ligde (ES, FR) ligin ülkesi |
| Kiralık | kiralık, satın alma opsiyonlu |
| Al-parlat-sat | 23 yaş ve altı, yeniden satış için alınan |
| Altyapıdan | dışarıdan alım yerine altyapı oyuncusu |

## Geçme ölçüsü
1. **Para:** alımdan sonra kasası eksiye düşen kariyer 0; Dengeli eşinde olmayan mali ceza 0.
2. **Kadro:** pencere kapanınca en az 22 oyuncu ve 2 kaleci. Resmî maç günü 18'den az oynayabilir oyuncu, Dengeli eşinden fazla değil. 11 çıkaramayan maç 0.
3. **Öncelik ver:** türün alımlardaki payı Dengeli'den en az 20 puan yüksek, farkın %95 alt sınırı 10'un üstünde. Uygun adayı olmayan pencere ayrı sayılır. Altyapıdan: dışarıdan alım en az yarıya iner, altyapı oyuncularının süresi artar.
4. **Yalnız bunlar:** tür dışı alım 0; tek istisna 5. madde.
5. **Acil istisna:** yalnız tam otomatikte, 18 oynayabilir oyuncunun ya da 2 kalecinin altında. Her birinin mektubu olur, sayısı yazılır.
6. **Puan:** beklenen puandan fark ("fazla") ile ölçülür, ham puan da tabloya yazılır. Hiçbir politika ikinciden 3, Dengeli'den 4 puandan fazla önde değil (ilk sezon ve 3-5. sezon ortalaması). Otomatik, Dengeli'den en çok 2 puan geride. Geride kalanların farkı da tabloya yazılır.
7. **Al-parlat-sat:** 5 sezonluk net transfer geliri Dengeli'den yüksek.
8. **Gerileme:** eski kayıtta Dengeli, Gençlere yatırım ve Hemen sonuç aynı tohumla aynı alımları yapar (eski kayıtta gerçek dünya transferleri de bugünkü gibi). Ayarına hiç dokunulmamış eski kayıt Dengeli kalır; Otomatik yalnız yeni kariyerde varsayılandır.

Gizli potansiyelin okunmaması (`gorunen()`) ayrı commit ve ayrı ölçümdür; 8. madde ondan sonraki sürüme göre denetlenir. Avantajın neden büyüdüğünü arayan ölçüm bitmeden 4.38'e girmez.

## Karara bağlananlar
- Gerçek dünyadaki transferler: "Öncelik ver"de gelir, "Yalnız bunlar"da tür dışıysa gelmez. Seçeneğin açıklamasında tek cümleyle yazar.
- Karma düzen 4.38'de. Hazır düzenden bir iş değişince adı "Karma" görünür (bugün "Özel").
- Yönetim tarzında her işte en az Otomatik ve elle bulunur; üçüncü seçenek yalnız davranışı gerçekten farklıysa konur. Gelen teklif, kiralık opsiyonu ve federasyon oylamasında kararı bugün "Bana sor" ile menajer verir: elle seçeneği odur, aynı işi yapan ikinci bir "Ben yaparım" eklenmez.
