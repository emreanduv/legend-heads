/* Sezon ödülleri: tam sezon simüle edilince her ligde yılın oyuncusu, genç, menajer ve 11 çıkmalı */
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { ligOdulleri, menajerKarnesi } from '../src/core/oduller.js';
import { kupalariKur } from '../src/core/kupa.js';
import { LIG_SIRASI } from '../src/data/ligler.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(5, K), kulup = D.ligler.tr.kulupler[0];
const sz = SZ.serbestKur(D, 'tr', kulup, 77); SZ.ilerle(sz, D);
for (const lk of LIG_SIRASI) {
  const t = SZ.tablo(sz, false, lk), O = ligOdulleri(sz, D, lk, t.map(x => x.id), sz.beklenti || {});
  if (!O?.oyuncu || O.onbir.length !== 11 || !O.menajer) throw new Error('ödül eksik ' + lk);
  if (lk === 'tr') console.log(lk, 'oyuncu', O.oyuncu.ad, O.oyuncu.mevki, O.oyuncu.gol + 'g', '· genç', O.genc?.ad, '· menajer', D.kulupler[O.menajer.kulup].ad, O.menajer.sira + '/' + O.menajer.beklenti, '· 11', O.onbir.map(x => x.mevki).join(' '));
}
const k = menajerKarnesi(sz, D.ligler.en.kulupler[0]); console.log('karne', k); if (k.g + k.b + k.m < 30) throw new Error('karne eksik');
console.log('ödül testi tamam');
