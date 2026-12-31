/* 4.37: kovulma kararı son üç sezona bakar. İki şampiyonluktan sonra tek kötü sezon uyarıdır; üst üste ikinci kötü sezon ve küme düşme ayrıdır; kredisiz menajer eskisi gibi kovulur */
import assert from 'node:assert/strict';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { sezonSonu, basariKredisi, krediVar, uyarili } from '../src/core/kariyer.js';
import { gorevdenAlinmaKontrol } from '../src/core/is.js';
import { altLigKur } from '../src/core/altlig.js';
const D0 = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), id = [...D0.ligler.tr.kulupler].sort((x, y) => kulupGucu(D0, y) - kulupGucu(D0, x))[1], n = D0.ligler.tr.kulupler.length;
altLigKur(D0); const sz0 = SZ.serbestKur(D0, 'tr', id, 7), yil = sz0.yil;
const g = (k, x = {}) => ({ kid: id, lig: 'tr', yil: yil - k, sira: 5, kupalar: [], ...x }), samp = k => g(k, { sira: 1 });
/* menajer kulübü istenen sırada bitirsin: bütün maçlara skor yazılır */
const kos = (gecmis, sira, guven = 40) => { const D = structuredClone(D0), sz = structuredClone(sz0), dizi = sz.ligler.tr.filter(k => k !== id); dizi.splice(sira - 1, 0, id);
  for (const m of sz.maclar) { const a = dizi.indexOf(m.ev), b = dizi.indexOf(m.dep); m.s = a < 0 ? [1, 0] : a < b ? [2, 0] : [0, 2]; }
  return sezonSonu({ D, kariyer: { kulup: id, gun: `${yil + 1}-05-30`, itibar: 60, gecmis, iliski: { guven, taraftar: 50, soyunma: 50 }, sezon: sz } }); };
const kotu = 12;
{ const o = kos([], kotu); assert.equal(o.benim.sira, kotu); assert.ok(o.kovuldu && !o.uyari, 'kredisi olmayan kovulur'); }
{ const o = kos([samp(1), samp(2)], kotu, 5); assert.ok(!o.kovuldu && o.uyari, 'iki şampiyonluktan sonra tek kötü sezon uyarıdır'); assert.match(o.karar, /uyarı/); }
assert.ok(kos([samp(1)], kotu).kovuldu, 'tek şampiyonluk yetmez'); assert.ok(kos([g(1, { sira: 1, kupalar: ['tk'] })], kotu).uyari, 'şampiyonluk ve kupa yeter');
assert.ok(kos([g(1, { uyari: 1 }), samp(2), samp(3)], kotu).kovuldu, 'üst üste ikinci kötü sezon'); assert.ok(kos([samp(4), samp(5), g(1), g(2), g(3)], kotu).kovuldu, 'üç sezondan eskisi sayılmaz');
assert.ok(kos([{ ...samp(1), kid: 'x' }, { ...samp(2), kid: 'x' }], kotu).kovuldu, 'başka kulüpteki başarı sayılmaz');
{ const o = kos([samp(1), samp(2)], n); assert.ok(o.kovuldu && !o.uyari, 'küme düşme ayrı'); }
{ const o = kos([samp(1), samp(2)], 3); assert.ok(!o.kovuldu && !o.uyari, 'iyi sezonda uyarı yok'); }
{ const b = sz0.beklenti[id], o = kos([g(1, { uyari: 1 }), samp(2), samp(3)], b + 4, 5); assert.ok(!o.kovuldu, 'uyarı mektubundaki en az sıra koltuğa yeter'); }
// zincir: iki şampiyonluktan sonra her yıl kötü bitiren menajer kovulur; kredi tek sezonu korur, üç yılı değil. Kredisiz menajer ilk kötü sezonda gider
{ const zincir = bas => { let h = bas; for (let y = 1; y <= 3; y++) { const o = kos(h, kotu); if (o.kovuldu) return y; h = [g(1, { sira: kotu, bek: sz0.beklenti[id], ...(o.uyari ? { uyari: 1 } : {}) }), ...h.map(k => ({ ...k, yil: k.yil - 1 }))]; } return 0; };
  assert.equal(zincir([samp(1), samp(2)]), 2, 'uyarıdan sonraki kötü sezon'); assert.equal(zincir([samp(1), samp(2), samp(3)]), 2, 'üç şampiyonluk da ikinci kötü sezonu kurtarmaz'); assert.equal(zincir([]), 1); }
const kar = x => ({ kulup: id, gecmis: x }); assert.equal(basariKredisi(kar([samp(1), g(2, { kupalar: ['ucl'] })]), yil), 4); assert.ok(uyarili(kar([g(1, { uyari: 1 })]), yil) && !krediVar(kar([g(1, { uyari: 1 }), samp(2), samp(3)]), yil));
// sezon ortası: kredisi olan menajer kovulmaz, olmayan eskisi gibi
{ const ort = x => { const D = structuredClone(D0), sz = structuredClone(sz0); for (const m of sz.maclar) if (m.hafta <= 15 && m.lig === 'tr') m.s = m.ev === id ? [0, 3] : m.dep === id ? [3, 0] : [1, 1]; return gorevdenAlinmaKontrol({ D, kariyer: { kulup: id, gun: `${yil}-12-20`, itibar: 60, gecmis: x, iliski: { guven: 3 }, sezon: sz } }); };
  assert.equal(ort([samp(1), samp(2)]), null); console.log('sezon ortası kredisiz:', ort([g(1), g(2)]) ? 'kovuldu' : 'kovulmadı'); }
console.log('kovulma testi tamam');
