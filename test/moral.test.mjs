/* Moral (4.37.1): övgü tekrarlandıkça azalır, hak edilmemişse ters teper; "Mükemmel" nadirdir; rakip kulüp aynı eki kendi sonuçlarından alır. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import * as IL from '../src/core/iliski.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, ben = L[0], rak = L[3], gunE = (g, n) => new Date(Date.parse(g) + n * 864e5).toISOString().slice(0, 10);
const kar = { kulup: ben, gun: '2026-08-10' }; IL.iliskiHazirla(kar, D); const pid = D.kulupler[ben].oyuncular[0], o = D.oyuncular[pid];
// kayıttaki moral değişmez, yalnız yeni kazanç uçta azalır
kar.moral[pid] = 19; IL.moralEkle(kar, pid, 0); assert.equal(kar.moral[pid], 19); IL.moralEkle(kar, pid, 2); assert.ok(kar.moral[pid] < 19.5); IL.moralEkle(kar, pid, -2); assert.ok(kar.moral[pid] <= 17.6, 'düşüş tam işler');
// haftalık övgü: her seferinde daha az
{ o.form = [7.2, 7.1, 7.3]; const d = []; let g = kar.gun; for (let i = 0; i < 5; i++) { kar.moral[pid] = 13; d.push(IL.gorus(kar, D, pid, 'ovgu', g, 1).d); g = gunE(g, 7); } assert.ok(d[0] === 2.5 && d[1] < d[0] && d[2] < d[1] && d[4] <= d[2], d.join()); assert.ok(d[4] < 0.7, d.join());
  kar.moral[pid] = 13; assert.ok(IL.gorus(kar, D, pid, 'ovgu', gunE(g, 200), 1).d === 2.5, 'uzun aradan sonra övgü yeniden işler');
  o.form = [5.8, 6, 5.9]; kar.moral[pid] = 13; assert.ok(IL.gorus(kar, D, pid, 'ovgu', gunE(g, 400), 1).d < 0, 'kötü oynayanı övmek ters teper'); }
// aynı konuşma üst üste etkisini yitirir, değişince yenilenir
{ const k = { kulup: ben, moral: {}, gun: kar.gun }, e = []; for (let i = 0; i < 4; i++) { const r = IL.konusmaEtkisi(k, D, { id: 'm' + i, ev: ben, dep: rak }, 'beklenti'); e.push(r.etki); k.konusmaSon = { tur: 'beklenti', n: r.n, sm: 'm' + i }; } if (e[0] > 0) assert.ok(e[1] < e[0] && e[3] < e[1], e.join()); }
// rakip: kazanan yükselir, kaybeden düşer; ek bizimkiyle aynı ölçüde
{ const mac = k => ({ kulup: ben, gun: '2026-10-12', sezon: { maclar: [0, 1, 2, 3, 4, 5].map(i => ({ id: 'x' + i, ev: rak, dep: L[5 + i], zaman: gunE('2026-09-05', i * 7) + 'T19:00', s: k })) } }), ids = D.kulupler[rak].oyuncular.slice(0, 11);
  const g = IL.rakipEk(D, mac([2, 0]), rak, ids), m = IL.rakipEk(D, mac([0, 2]), rak, ids), b = IL.rakipEk(D, { kulup: ben, gun: '2026-08-10', sezon: { maclar: [] } }, rak, ids);
  assert.ok(g.moral > 14 && g.moral < 18 && m.moral < 11, `${g.moral} ${m.moral}`); assert.equal(b.moral, 13); assert.ok(g.oBonus[ids[0]] > 0 && m.oBonus[ids[0]] < 0 && Object.keys(g.oBonus).length === 11); console.log('rakip morali: kazanan', g.moral.toFixed(1), 'kaybeden', m.moral.toFixed(1)); }
// aynı sonuçlar, aynı oyuncular: rakibin morali bizim kulübün kuralıyla birebir aynı çıkar (kazanırken, kaybederken, oynamayan, gol atan)
for (const S of [[[2, 0], [3, 1], [1, 0], [2, 1], [4, 0], [1, 1]], [[0, 2], [1, 3], [0, 1], [1, 1], [0, 3], [1, 2]], [[2, 0], [0, 1], [1, 1], [3, 0], [0, 2], [2, 1]]]) {
  const K = D.kulupler[rak].oyuncular.slice(0, 18), no = id => +id.slice(1), k = { kulup: rak, gun: '2026-09-05' }; IL.iliskiHazirla(k, D);
  const maclar = S.map((s, i) => ({ id: 'e' + i, ev: rak, dep: L[5 + i], zaman: gunE('2026-09-05', i * 7) + 'T19:00', s, goller: Array.from({ length: s[0] }, (_, j) => ({ t: 0, id: K[9 - j % 2], dk: 10 + j })), rap: { s: 1, a: K.slice(0, 11 + i % 3).map(no), b: [], k: [] } }));
  maclar.forEach((m, i) => { if (i) IL.haftalikIliski(k, D); IL.macSonuIliski(k, D, m, m.s, K.slice(0, 11 + i % 3)); });
  const r = IL.rakipEk(D, { kulup: ben, gun: gunE('2026-09-05', 35), sezon: { maclar } }, rak, K);
  for (const id of K) assert.ok(Math.abs(r.oBonus[id] - (IL.moralAl(k, id) - 13) * 0.005) < 1e-9, `${id}: rakip ${r.oBonus[id]} biz ${(IL.moralAl(k, id) - 13) * 0.005}`); }
// her hafta ilk 11'i öven, maçlarını kazanan takım: "herkes Mükemmel" nadir
{ const k = { kulup: ben, gun: '2026-08-10' }; IL.iliskiHazirla(k, D); const K = D.kulupler[ben].oyuncular.slice(0, 11), sonuc = 'GGBGGMGGGBGGGMGGBGGGGBGMGGGBGGGGBG'; let muk = 0, top = 0;
  [...sonuc].forEach((s, h) => { k.gun = gunE('2026-08-10', h * 7); for (const id of K) D.oyuncular[id].form = [7, 7, 7]; K.forEach(id => IL.gorus(k, D, id, 'ovgu', k.gun, 1)); const M = K.map(id => IL.moralAl(k, id)); top += M.reduce((a, b) => a + b) / 11; if (M.filter(v => v > 17).length >= 9) muk++;
    IL.macSonuIliski(k, D, { id: 'h' + h, ev: ben, dep: L[1 + h % 17], goller: [] }, s === 'G' ? [2, 0] : s === 'B' ? [1, 1] : [0, 1], K); IL.haftalikIliski(k, D); });
  console.log('34 maçta herkes Mükemmel', muk, 'ortalama moral', (top / 34).toFixed(1)); assert.ok(muk <= 3, `herkes Mükemmel ${muk}/34`); }
// kornerci: eski kayıtta seçim değişmez, yalnız öneri çıkar; elle seçilen yardımcı kadroyu kursa da kalır
{ const TK = await import('../src/core/taktik.js'), bekBul = t => t.ilk11.find(i => D.oyuncular[i].mevki === 'SĞB'), kl = L.find(k => { const t = TK.rakipTaktik(D, k); return bekBul(t) && t.korner !== bekBul(t); }), T = TK.rakipTaktik(D, kl), bek = bekBul(T), E = { ...T, korner: bek };
  assert.equal(TK.taktikHazirla(D, kl, E).korner, bek); assert.ok(TK.kornerciOneri(D, E)); assert.equal(TK.kornerciOneri(D, { ...E, gorevElle: { korner: true } }), null);
  const g = TK.gorevSec(T.ilk11.map(i => D.oyuncular[i])); assert.equal(TK.gorevKoru({ ...E, gorevElle: { korner: true } }, T.ilk11, g).korner, bek); assert.equal(TK.gorevKoru(E, T.ilk11, g).korner, g.korner); }
console.log('moral testi tamam');
