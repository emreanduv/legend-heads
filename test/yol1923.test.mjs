/* 1923 Yolu denetimi (G151): rakip sırası tırmanır, final en güçlü, yenilgide yol ilerlemez, 38'de kilit, uzatma/penaltı */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { uzatmaPenalti } from '../src/core/kupa.js';
import * as Y from '../src/core/yol1923.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(3, K);
let ok = true; const bak = (ad, k) => { console.log((k ? 'GEÇTİ ' : 'KALDI ') + ad); if (!k) ok = false; };

const H = Y.havuz(D);
bak(`havuz dolu (${H.length} kulüp)`, H.length > 100);
bak('havuzda alt lig yok', H.every(id => !/^[a-z]{2}2$/.test(D.kulupler[id].lig)));
const ben = H[Math.floor(H.length / 2)];
const g = i => kulupGucu(D, Y.rakip(D, ben, i));
const ort = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += g(i); return s / (b - a); };
bak('rakipler tırmanır (ilk 50 < 900-950 < son 50)', ort(0, 50) < ort(900, 950) && ort(900, 950) < ort(1872, 1922));
bak('kendi kulübün hiç rakip olmaz', Array.from({ length: Y.TOPLAM }, (_, i) => Y.rakip(D, ben, i)).every(r => r !== ben));
bak('final en güçlü kulübe karşı', Y.rakip(D, ben, Y.TOPLAM - 1) === H[H.length - 1]);
bak('en güçlü kulüple oynayanın finali ikinci güçlü', Y.rakip(D, H[H.length - 1], Y.TOPLAM - 1) === H[H.length - 2]);
bak('rakip tohumlu (her seferinde aynı)', Y.rakip(D, ben, 500) === Y.rakip(D, ben, 500));
bak('zorluk 0-37 Kolay, 38 Orta, 760 Zor', Y.zorluk(37) === 0 && Y.zorluk(38) === 1 && Y.zorluk(759) === 1 && Y.zorluk(760) === 2);

// sonuç kuralları
bak('galibiyet geçer', Y.gectiMi([2, 1], null));
bak('yenilgi geçmez', !Y.gectiMi([0, 1], null));
bak('uzatmada kazanan geçer', Y.gectiMi([1, 1], { uzatma: [1, 0] }));
bak('penaltıda kaybeden geçmez', !Y.gectiMi([1, 1], { uzatma: [0, 0], pen: [3, 4] }));
const y = Y.yeni(ben);
Y.isle(y, 'x', [0, 2], null); bak('yenilgide aynı maç (i değişmez)', y.i === 0 && y.oyn === 1 && y.gal === 0);
Y.isle(y, 'x', [3, 0], null); bak('galibiyette sıradaki maç', y.i === 1 && y.gal === 1);

// 38 kuralı
const z = Y.yeni(ben);
bak('yeni yolda kilit yok', !Y.kilit(z, false) && Y.sinir(z) === 38);
z.i = 37; bak('38. maç oynanır', !Y.kilit(z, false));
z.i = 38; bak('39. maçta kilit (Tam Sürüm yok)', Y.kilit(z, false));
bak('Tam Sürüm varsa kilit yok', !Y.kilit(z, true));
const e = { ...Y.yeni(ben), i: 40 }; bak('40\'taki eski kayıt 76\'da durur', Y.sinir(e) === 76);
e.i = 80; bak('sınır bir kez yazılır, büyümez', Y.sinir(e) === 76);

// simülasyon: ilk maçlar Kolay, eşitlikte mutlaka bir kazanan
const s = Y.yeni(H[H.length - 1]);
let gecti = 0, eslik = 0;
for (let k = 0; k < 60; k++) { const x = Y.simule(D, s, SZ, uzatmaPenalti, 'deneme' + k); if (x.gecti) gecti++; if (x.skor[0] === x.skor[1]) { eslik++; if (!x.uz) ok = false; } }
bak(`en güçlü kulüp ilk maçlarda çoğunlukla geçer (${gecti}/60)`, gecti >= 45);
bak(`beraberlikte uzatma/penaltı (${eslik} beraberlik)`, ok);
bak('son 12 sonuç tutulur', s.son.length === 12);
process.exit(ok ? 0 : 1);
