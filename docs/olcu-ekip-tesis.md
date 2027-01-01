# Otomatik teknik ekip ve tesis: ölçü, koddan önce

Durum: **taslak**. Kod yazılmadı, hiçbir koşu yapılmadı. Aşağıdaki "bugün" bilgileri kaynaktan okundu (8fd0fcd). Koda, sezonlar geçtikçe büyüyen avantajın ölçümü bitmeden başlanmaz.

Sürümler: politikaya bakan ekip **4.38**; pazardan seçim ve otomatik tesis **4.39**. Otomatik tesis, rakiplere aynı kuralla yatırım gelmeden çıkmaz. Ölçüm ekip dengesizliğini doğrularsa düzeltmesi 4.38'e girer ve iki tarafa aynı kural uygulanır. Tercih edilen yol, yalnız bizimkini kırpmak değil rakiplere de sorun görünce değiştirme hakkı vermektir; lig ölçüleri bozulmamalı.

## Bugün
- Otomatik ekip değişikliği **bedava**: `ekipDegerlendir` bütçeden hiçbir şey düşmez. Menajer aynı işi personel aramasından yapınca tazminat ve bir yıllık maaş farkı öder (`basMaliyet`).
- Otomatik değişiklik tek seferde 2-5 puan, beklenenin 5 üstüne kadar. Rakip ekipler sezonda bir kez, çoğunlukla 1 puan oynar.
- Personel pazarında **sportif direktör adayı yok** (`OZ` beş görev). Sportif direktör için pazara aday türü eklenmeli.
- Rakip kulüplerin tesisi yatırımla yükselmez, seviyesi itibardan hesaplanır.
- Yatırım yapılan tesisin seviyesi kayda yazılır ve ondan sonra **itibarla birlikte yükselmez**. Hızla büyüyen kulüpte yatırım yapmış olmak, yapmamaktan kötü çıkabilir.

## Koşu düzeni
- Tam otomatik, 5 sezon, 3 kulüp (güçlü, orta, zayıf), 24 tohum: 72 eşli kariyer. Saat sabit, tohum aynı.
- 4.38 kolları: taban / politika. 4.39 kolları: taban / pazar / pazar + tesis (rakipler dahil). Her madde ayrı görülür.
- **Öneri, CEO kararı bekliyor:** karşılaştırma tabanı, büyüyen avantaj düzeltildikten sonraki sürümdür. Nedenin bir parçası bedava ekip yükselmesi çıkarsa "bugünkünden kötü olmasın" eski, şişkin seviyeye göre aranmaz.

## Geçme ölçüsü
1. **Ekip:** 5. sezon sonunda altı görevin ortalaması tabandan en çok 0,5 puan düşük.
2. **Tesis:** 5. sezon sonunda iki tesisin seviyesi de tabandan düşük değil. Yatırım yapmış kulübün seviyesi, hiç yapmamış olsaydı itibarının vereceği seviyenin altına inmez.
3. **Para:** ekip ya da tesis harcamasından sonra kasası eksiye düşen kariyer 0; tabanda olmayan mali ceza 0.
4. **Avantaj:** 3-5. sezonda beklenen puandan fark ("fazla") tabandan en çok 1 puan yüksek, farkın %95 üst sınırı 3'ün altında. Ortalama 1 ile 2 arasında çıkarsa bir kez 72 kariyer daha eklenir ve karar 144'ün toplamıyla verilir.
5. **Denklik:** bizimle benzer itibardaki rakiplerin ekip ve tesis ortalamasıyla aramızdaki fark, 5 sezonda tabandakinden en çok 0,5 fazla açılır.
6. **Politika etkisi:** öne alınan görevler Dengeli'den en az 1 puan yüksek, öbür görevler en çok 1 puan düşük.

## Kurallar (testle denetlenir, ihlal 0)
- Gelen kişi personel pazarındaki bir adaydır, kulübe gelir ve bütçeye uyar. Uygun aday yoksa değişiklik yapılmaz.
- Mektupta neden o kişi olduğu bir cümleyle yazar.
- Menajerin o sezon seçtiği kişiye dokunulmaz. Yönetim tarzında ekip "Ben" ise hiçbir şey değişmez.
- Otomatik tesis yatırımı sezonda en çok bir kez, transfer dönemi kapandıktan sonra ve harcamadan sonra kasada en az yatırım bedeli kadar para kalıyorsa yapılır. Güven sınırı elle istemekle aynıdır. Şartlar uymuyorsa istek hiç yapılmaz, böylece menajerin o sezonki hakkı yanmaz.
- Otomatik; kredi, stadyum ya da mağaza istemez.
- Eski kayıtta tesis "Ben", yeni kariyerde Otomatik başlar.

## Politika → öncelik
| Transfer politikası | Ekip | Tesis |
|---|---|---|
| Genç, Harika çocuk, Altyapıdan | antrenör, scout | altyapı |
| Yıldız, Al-parlat-sat | scout, sportif direktör | antrenman |
| Diri Kadro açık | kondisyoner, fizyoterapist | antrenman |
| Öbürleri | bugünkü sıra | seviyesi düşük olan |
