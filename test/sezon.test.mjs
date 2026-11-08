/* Sezon denetimi: Serbest Sezon tam tur, Challenge (gerçek maç dosyası varsa) */
import fs from 'node:fs';
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { rng } from '../src/core/rng.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(3, K), lig = 'tr', kid = D.ligler[lig].kulupler[0];
// serbest
const sz = SZ.serbestKur(D, lig, kid, 99), n = D.ligler[lig].kulupler.length;
const r = rng(5);
let sayac = 0;
for (let m = SZ.siradaki(sz); m; m = SZ.siradaki(sz)) { SZ.sonucIsle(sz, D, m.id, SZ.hizliSkor(D, m.ev, m.dep, r), []); sayac++; }
SZ.ilerle(sz, D);
const t = SZ.tablo(sz);
const ligMac = sz.maclar.filter(m => m.lig === lig);
if (ligMac.length !== n * (n - 1)) throw new Error('fikstür eksik ' + ligMac.length);
for (const lk of Object.keys(sz.ligler)) { const k = sz.ligler[lk].length; if (sz.maclar.filter(m => m.lig === lk).length !== (k > 22 ? k * (k - 1) / 2 : k * (k - 1))) throw new Error('fikstür eksik ' + lk); }
if (sz.maclar.some(m => !m.s)) throw new Error('oynanmamış maç');
if (t.some(x => x.o !== 2 * (n - 1))) throw new Error('herkes aynı sayıda oynamadı');
const gol = ligMac.reduce((a, m) => a + m.s[0] + m.s[1], 0) / ligMac.length;
console.log('serbest: maç', ligMac.length, 'tüm ligler', sz.maclar.length, 'gol kralı', SZ.krallik(sz, D, 'gol', lig, 1).map(x => x.o.soyad + ' ' + x.x)[0], 'benim', sayac, 'gol/maç', gol.toFixed(2), 'şampiyon', D.kulupler[t[0].id].ad, t[0].p, 'puan · ben', t.find(x => x.id === kid).sira + '.');
// challenge (yerel gerçek maç dosyası)
const dosya = process.env.GM || '/home/claude/emreanduv.github.io/veri/gercek-dunya/v1/maclar-tr.json';
if (fs.existsSync(dosya) && Object.values(D.kulupler).some(k => k.tsdb)) {
  const g = JSON.parse(fs.readFileSync(dosya, 'utf8'));
  const es = SZ.eslestir(D, lig); console.log('eşleşen kulüp', Object.keys(es).length, '/', n);
  const c = SZ.challengeKur(D, lig, kid, g);
  console.log('challenge: devralma', c.devralma, 'başlangıç', JSON.stringify(c.baslangic), 'maç', c.maclar.length, 'benim kalan', SZ.benimMaclar(c).filter(m => m.benim).length, 'oynanabilir', SZ.oynanabilir(c, SZ.siradaki(c)));
  const m = SZ.siradaki(c); SZ.sonucIsle(c, D, m.id, [3, 0], []);
  console.log('karne', JSON.stringify(SZ.karne(c)));
} else console.log('challenge testi atlandı (tsdb eşleme yok)');
