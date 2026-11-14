/* Scout: bilgi yüzdesi (kendi kadro 100, kendi ülke 80, yurt dışı daha az), rapor önerisi ve gözlem sonrası tam bilgi */
import { dunyaUret } from '../src/core/dunya.js';
import * as MZ from '../src/core/muzakere.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(5, K), kulup = D.ligler.tr.kulupler[4];
const S = { D, kariyer: { kulup, gun: '2026-09-01', gozlem: {} } };
const ben = D.oyuncular[D.kulupler[kulup].oyuncular[0]], yerli = D.oyuncular[D.kulupler[D.ligler.tr.kulupler[0]].oyuncular[0]];
const yab = Object.values(D.oyuncular).find(o => o.kulup && D.kulupler[o.kulup].lig === 'en');
if (MZ.bilgiYuzde(S, ben) !== 100 || MZ.bilgiYuzde(S, yerli) !== 80 || !(MZ.bilgiYuzde(S, yab) < 80)) throw new Error('bilgi yüzdesi yanlış');
if (MZ.bilinir(S, yab)) throw new Error('yabancı bilinmemeli');
const [lo, hi] = MZ.ozAralik(S, yab, 'bit'); if (!(lo <= yab.oz.bit && yab.oz.bit <= hi && hi > lo)) throw new Error('aralık yanlış');
MZ.gozlemIste(S, yab.id); const r = MZ.gozlemleriIsle(S, '2026-09-09');
if (!r.length || MZ.bilgiYuzde(S, yab) !== 100 || !/Öneri|Recommendation/.test(r[0].metin)) throw new Error('scout raporu gelmedi');
const say = { imza: 0, izle: 0, unut: 0 }; for (const id of D.ligler.tr.kulupler.flatMap(k => D.kulupler[k].oyuncular)) { const x = MZ.scoutRaporu(S, D.oyuncular[id]); if (x) say[x.oneri]++; }
if (!say.imza || !say.izle || !say.unut) throw new Error('öneriler tek tip');
console.log('scout testi tamam', MZ.bilgiYuzde({ D, kariyer: { kulup, gozlem: {} } }, yab), JSON.stringify(say), r[0].baslik);
