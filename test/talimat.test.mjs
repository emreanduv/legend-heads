/* Bireysel talimat: bütün takıma "daha az / daha çok şut" verilince yalnız o takımın şutları değişmeli. Aynı tohumlu maçlar kıyaslanır.
   Ölçüm (320 eşli maç): "daha çok" maç başına şutu ve uzaktan şutu artırır. Az maçla toplam şut gürültülüdür, bu yüzden burada uzaktan şuta (20 m+) bakılır. node test/talimat.test.mjs [maç] */
import assert from 'node:assert/strict';
import { dunyaUret } from '../src/core/dunya.js';
import { asistanKur, gorevSec } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(11, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler;
const kur = (kid, tl) => { const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]), t = asistanKur(O, '4-3-3'), xi = t.ilk11.map(id => D.oyuncular[id]);
  return { xi, dizilis: '4-3-3', yedek: t.yedek.map(id => D.oyuncular[id]), gorev: gorevSec(xi), zihniyet: 'dengeli', pres: 'orta', talimat: Object.fromEntries(xi.map(o => [o.id, tl])) }; };
const n = +(process.argv[2] || 14), sonuc = {};
for (const [ad, tl] of [['az', { sut: -1 }], ['normal', {}], ['cok', { sut: 1 }]]) {
  let sut = 0, uzak = 0; for (let i = 0; i < n; i++) { const M = motorKur({ rnd: rng(1000 + i), takimlar: [kur(L[(i * 7 + 3) % L.length], tl), kur(L[(i * 7 + 4 + i % 5) % L.length], {})] }); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit();
    sut += M.istat.sut[0]; uzak += M.istat.sutlar.filter(s => s[0] === 0 && Math.hypot(105 - s[1], 34 - s[2]) > 20).length; }
  sonuc[ad] = { sut, uzak };
}
console.log(n, 'maç', JSON.stringify(sonuc));
assert.ok(sonuc.cok.uzak >= sonuc.normal.uzak + n * 0.25 && sonuc.cok.uzak >= sonuc.az.uzak + n * 0.25, 'daha çok şut: uzaktan şut artmalı');
assert.ok(sonuc.cok.sut > sonuc.az.sut, 'daha çok şut, daha az şuttan fazla şut getirmeli');
console.log('talimat testi tamam');
