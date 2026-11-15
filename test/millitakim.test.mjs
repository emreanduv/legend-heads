/* Milli takım menajerliği: teklif, takvim (hazırlık/eleme/turnuva), maçlar motorda, grup tablosu, federasyon güveni */
import { dunyaUret } from '../src/core/dunya.js';
import * as MT from '../src/core/millitakim.js';
const K = (await import('../src/data/turetilmis.js')).default;
const uy = process.argv[2] || 'TR', bitis = process.argv[3] || '2028-08-01';
const D = dunyaUret(5, K), kulup = D.ligler.tr.kulupler[0];
const S = { D, kariyer: { kulup, gun: '2026-08-01', itibar: 60, sezon: { yil: 2026 } } };
const L = MT.teklifListesi(D, S.kariyer, 60, 'TR');
console.log('teklifler:', L.acik.map(x => `${x.uy}(${x.sira}.,${x.gerek})`).join(' '), '| ulaşılamaz:', L.sonraki.map(x => `${x.uy}(${x.gerek})`).join(' '));
MT.goreveBasla(S, uy, S.kariyer.gun);
if (S.kariyer.milli.kadro.length !== 26) throw new Error('kadro 26 değil: ' + S.kariyer.milli.kadro.length);
const P = [];
let g = S.kariyer.gun, oynanan = 0, t0 = Date.now();
while (g < bitis && S.kariyer.milli) {
  S.kariyer.gun = g; S.kariyer.sezon.yil = +g.slice(0, 4) - (+g.slice(5, 7) < 8 ? 1 : 0);
  let x; while ((x = MT.bekleyen(S)) && S.kariyer.milli) { const { sonuc, benIdx } = MT.hizliOyna(S, x); const n = MT.sonucIsle(S, x, sonuc, benIdx, p => P.push(p)); oynanan++; console.log(x.gun, x.tur.padEnd(8), (x.asama || '').padEnd(12), `${MT.ulkeAd(uy)} ${x.s[0]}-${x.s[1]} ${MT.ulkeAd(x.rak)}`, x.uz ? JSON.stringify(x.uz) : '', 'güven', S.kariyer.milli?.guven ?? '-', n); }
  MT.gunluk(S, g, p => P.push(p));
  g = new Date(Date.parse(g + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
}
const m = S.kariyer.milli || S.kariyer.milliGecmis?.at(-1);
console.log('maç', oynanan, 'süre', Date.now() - t0, 'ms');
console.log('posta:', P.map(p => p.baslik).join(' | '));
console.log('geçmiş:', JSON.stringify((S.kariyer.milli || {}).gecmis || m.ozet));
if (S.kariyer.milli?.eleme) console.log('eleme tablosu:', MT.elemeTablo(S.kariyer.milli.eleme).map(t => `${t.uy} ${t.p}`).join(', '));
if (!oynanan) throw new Error('hiç maç oynanmadı');
console.log('milli takım testi tamam');
