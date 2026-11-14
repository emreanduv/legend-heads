/* İstatistikler: yarım sezon simüle edilince gol, kart, ev/deplasman ve seri hesapları dolu olmalı */
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { ligIstatistik, kulupIstatistik } from '../src/core/istatistik.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(5, K), kulup = D.ligler.tr.kulupler[0];
const sz = SZ.serbestKur(D, 'tr', kulup, 77); SZ.ilerle(sz, D, '2027-02-01T00:00:00Z');
const L = ligIstatistik(sz, D, 'tr');
if (!L.gol.length || !L.sari.length || !L.ev[0].o || !L.dep[0].o || !L.seri.yenilmez) throw new Error('istatistik boş');
const X = kulupIstatistik(sz, D, D.ligler.tr.kulupler[3]);
if (!X.some(x => x.sari) || !X.some(x => x.gol)) throw new Error('kulüp istatistiği boş');
console.log('istatistik testi tamam', L.gol[0].x, 'gol,', L.sari[0].x, 'sarı');
