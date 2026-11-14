/* Sözleşme maddeleri: madde isteklilik verir, imza parası bütçeden düşer, serbest kalma bedeli ödenince oyuncu gider, satıştan pay gelir */
import { dunyaUret } from '../src/core/dunya.js';
import * as MZ from '../src/core/muzakere.js';
import { transferEt } from '../src/core/sd.js';
import { talipBul } from '../src/core/soylenti.js';
import { rng } from '../src/core/rng.js';
import { iliskiHazirla } from '../src/core/iliski.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(5, K), kulup = D.ligler.tr.kulupler[6], B = D.kulupler[kulup];
const S = { D, kariyer: { kulup, gun: '2026-07-10' } }; iliskiHazirla(S.kariyer, D);
const o = D.oyuncular[B.oyuncular.slice().sort((a, b) => D.oyuncular[b].ca - D.oyuncular[a].ca)[0]];
if (!(MZ.maddeEtkisi(o, { imza: o.sozlesme.maas * 20, sk: 1.5, prim: 0.1 }, o.sozlesme.maas) > 0.12)) throw new Error('madde etkisiz');
// uzatma: cömert maddelerle kabul, imza parası bütçeden
B.butce = Math.max(B.butce, 5e6); o.sozlesme.bitis = D.sezon + 1; const once = B.butce;
let c; for (let m = 1.0; m < 2.2 && c?.tur !== 'kabul'; m += 0.15) c = MZ.uzatmaTeklif(S, o.id, { maas: Math.round(o.sozlesme.maas * m), yil: 3, imza: 200000, sk: 1.5, prim: 0.1 });
if (c.tur !== 'kabul' || !o.sozlesme.sk || !o.sozlesme.prim || B.butce !== once - 200000) throw new Error('uzatma maddeleri işlenmedi ' + c.tur);
// serbest kalma: bir yaz boyunca haftalar
o.sozlesme.sk = o.deger; let gitti = null; for (let d = Date.parse('2026-07-06'); d < Date.parse('2027-09-01') && !gitti; d += 7 * 864e5) { const r = MZ.serbestKalmaHaftalik(S, new Date(d).toISOString().slice(0, 10), talipBul, rng); if (r.length) gitti = r[0]; }
if (!gitti || o.kulup === kulup) throw new Error('serbest kalma bedeli hiç ödenmedi'); console.log(gitti.baslik);
// satıştan pay: genç oyuncuyu sat, sonra alıcı kulüp başkasına satsın
const g = D.oyuncular[B.oyuncular.find(id => D.oyuncular[id].yas <= 22 && D.oyuncular[id].kulup === kulup)];
const A1 = D.kulupler[D.ligler.en.kulupler[3]], A2 = D.kulupler[D.ligler.es.kulupler[2]];
transferEt(D, g, A1, 5e6, 20000); if (g.satisPay?.kulup !== kulup) throw new Error('pay maddesi konmadı');
const b0 = B.butce; transferEt(D, g, A2, 20e6, 50000);
if (B.butce !== b0 + 3e6) throw new Error('pay ödenmedi ' + (B.butce - b0));
const p = MZ.payOdemeleri(S); if (!p.length) throw new Error('pay postası yok');
console.log('sözleşme testi tamam ·', c.metin.slice(0, 60), '·', p[0].baslik);
