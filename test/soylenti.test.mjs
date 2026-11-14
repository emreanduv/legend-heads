/* Söylentiler: bir sezonluk pazartesiler boyunca bizim oyuncumuz ve ligden söylentiler çıkmalı; cevap morali değiştirmeli */
import { dunyaUret } from '../src/core/dunya.js';
import { soylentiHaftalik, soylentiCevap } from '../src/core/soylenti.js';
import { moralAl } from '../src/core/iliski.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K), kulup = D.ligler.tr.kulupler[8];
const kar = { kulup, moral: {}, iliski: { taraftar: 50, guven: 50 } };
let biz = 0, lig = 0, posta = null; const ornek = [];
for (let d = Date.parse('2026-07-06'); d < Date.parse('2027-05-30'); d += 7 * 864e5) {
  const g = new Date(d).toISOString().slice(0, 10), x = soylentiHaftalik(D, kar, g);
  if (x.posta) { biz++; posta ||= x.posta; } lig += x.haberler.length; if (ornek.length < 3) ornek.push(...x.haberler.map(h => h.baslik));
}
console.log('bizim oyuncu söylentisi', biz, '· toplam haber', lig); console.log(ornek.slice(0, 3).join('\n'));
if (!biz || lig < 10) throw new Error('söylenti çıkmıyor');
const pid = posta.ref.oyuncu, once = moralAl(kar, pid); console.log(soylentiCevap(kar, D, pid, 'degil'), once, '→', moralAl(kar, pid));
console.log('söylenti testi tamam');
