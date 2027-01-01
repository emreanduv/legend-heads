# 4.37.1 ölçüsü, koddan önce

Durum: **taslak**. Motor kodu değişmedi. Bantlar, gerçek oranların kaynağı doğrulanınca sayıyla yazılır; karar koşusundan sonra değişmez.

## Kusur
Çıplak motorda (9c002ed, 60 maç, iki taraf 4-3-3) gollerin %61'i, şutların %55'i kafayla. 4.36.1'de de benzer (20 maçta 29/46).

## Geçme ölçüsü
| Ölçü | Bant |
|---|---|
| Kafa golünün payı | gerçek veriden, bekliyor |
| Kafa şutunun payı | gerçek veriden, bekliyor |
| Korner başına gol | gerçek veriden, bekliyor |
| Stoper golünün payı | gerçek veriden, bekliyor |
| Maç başı gol, beraberlik, puan yayılımı | 4.37.0'ın bandı |
| Gol beklentisi ile gerçek gol farkı (kafa ve ayak ayrı) | bekliyor |
| 5+ fark ve 4+ gol beklentisi sıklığı | gerçek veriden, bekliyor |

Yön denetimi:
- İyi kafacı, kötü kafacıdan daha çok kafa golü atar.
- Duran top antrenmanı ve duran top planı gol getirmeye devam eder.
- Aynı kadroyla 4-3-3, başka dizilişlere göre 4.37.0'daki yerinden geriye düşmez.
- Düzeltme iki takıma da aynı işler.

Ekrandaki gol beklentisi yalnız rapordur, golü topun uçuşu belirler. Bu yüzden önce kafa şutunun sayısı ve isabeti düzelir, gol beklentisi sonra yeniden ölçülür.
