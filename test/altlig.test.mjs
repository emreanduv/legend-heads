/* Oynanabilir 2. lig: 2. ligde başla, sezon fikstürü oynanır, ilk 3 çıkar; menajer üst ligde devam eder */
import { dunyaUret } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as SZ from '../src/core/sezon.js';
import { altLigKur, altKadroHazirla } from '../src/core/altlig.js';
import { sezonSonu, yeniSezon } from '../src/core/kariyer.js';
import { kullanilanIsimler } from '../src/core/evrim.js';
import { rng } from '../src/core/rng.js';
import { kupalariKur } from '../src/core/kupa.js';
const D = dunyaUret(5, T); altLigKur(D);
altKadroHazirla(D, 'tr2', rng(3), kullanilanIsimler(D));
import { kulupGucu } from '../src/core/dunya.js';
const L = D.ligler.tr2.kulupler, kulup = L.slice().sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a))[0];
if (L.some(id => D.kulupler[id].hafif || D.kulupler[id].oyuncular.length < 18)) throw new Error('2. lig kadroları yok');
const S = { D, kariyer: { kulup, menajer: 'Test', sezon: null, sd: { oncelik: 'oto', politika: 'dengeli', onay: false } } };
S.kariyer.sezon = SZ.serbestKur(D, 'tr2', kulup, 99); kupalariKur(S.kariyer.sezon, D, { r: rng(5) });
const sz = S.kariyer.sezon, benim = sz.maclar.filter(m => m.benim && !m.kupa);
if (benim.length !== (L.length - 1) * 2 || !sz.ligler.tr2) throw new Error('2. lig fikstürü yok: ' + benim.length);
// menajerin maçlarını da hızlı simle oynat (test)
for (const m of sz.maclar) if (m.benim) m.benim = false;
const oz = sezonSonu(S);
const t = SZ.tablo(sz, false, 'tr2'), sira = t.findIndex(r => r.id === kulup) + 1;
console.log('2. lig sırası', sira, '/', t.length, '·', oz.karar.slice(0, 80));
if (!oz.ligler.tr.cikan.every(id => t.slice(0, 3).some(r => r.id === id))) throw new Error('çıkanlar gerçek tablodan değil');
yeniSezon(S, oz, {});
const yeniLig = D.kulupler[kulup].lig;
if ((sira <= 3) !== (yeniLig === 'tr')) throw new Error('çıkma işlenmedi ' + yeniLig);
if (S.kariyer.sezon.lig !== yeniLig || !S.kariyer.sezon.maclar.some(m => m.benim)) throw new Error('yeni sezon kurulmadı');
console.log('alt lig testi tamam · yeni lig', yeniLig, '· maç', S.kariyer.sezon.maclar.filter(m => m.benim && !m.kupa).length);
// küme düşme: beklentisi zaten alt sıralar olan kulüp düşerse menajer 2. ligde devam eder
{
  const D2 = dunyaUret(7, T); altLigKur(D2);
  const L2 = D2.ligler.tr.kulupler.slice().sort((a, b) => kulupGucu(D2, a) - kulupGucu(D2, b)), zayif = L2[0];
  const S2 = { D: D2, kariyer: { kulup: zayif, menajer: 'Test', sezon: null, sd: { oncelik: 'oto', politika: 'dengeli', onay: false }, iliski: { guven: 60, taraftar: 50 } } };
  S2.kariyer.sezon = SZ.serbestKur(D2, 'tr', zayif, 7); kupalariKur(S2.kariyer.sezon, D2, { r: rng(5) });
  for (const m of S2.kariyer.sezon.maclar) if (m.benim) { m.benim = false; if (!m.kupa) { const evMi = m.ev === zayif; m.s = evMi ? [0, 3] : [3, 0]; m.goller = []; } }
  const o2 = sezonSonu(S2); console.log('düşen menajer:', o2.kovuldu ? 'kovuldu' : 'devam', '·', o2.karar.slice(0, 70));
  if (!o2.kovuldu) { yeniSezon(S2, o2, {}); if (D2.kulupler[zayif].lig !== 'tr2' || S2.kariyer.sezon.lig !== 'tr2' || !S2.kariyer.sezon.maclar.some(m => m.benim)) throw new Error('düşen kulüp 2. ligde başlamadı'); console.log('küme düşme testi tamam'); }
}
