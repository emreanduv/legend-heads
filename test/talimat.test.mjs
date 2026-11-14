/* Bireysel talimat: herkese "daha çok şut" ve "daha az şut" verilince şut sayısı değişmeli */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { asistanKur, gorevSec } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K), tr = D.ligler.tr.kulupler;
const sira = tr.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const kur = (kid, tl) => { const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]); const t = asistanKur(O, '4-3-3'); const xi = t.ilk11.map(id => D.oyuncular[id]);
  return { xi, dizilis: '4-3-3', yedek: t.yedek.map(id => D.oyuncular[id]), gorev: gorevSec(xi), zihniyet: 'dengeli', pres: 'orta', talimat: Object.fromEntries(xi.map(o => [o.id, tl])) }; };
const n = +(process.argv[2] || 6), sonuc = {};
for (const [ad, tl] of [['az', { sut: -1 }], ['normal', {}], ['cok', { sut: 1 }]]) {
  let s = 0; for (let i = 0; i < n; i++) { const M = motorKur({ rnd: rng(1000 + i), takimlar: [kur(sira[3], tl), kur(sira[6], {})] }); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); s += M.istat.dbg.k_sut || 0; } console.log(ad, s);
  sonuc[ad] = s / n;
}
console.log('şut/maç', sonuc);
if (!(sonuc.cok > sonuc.az)) throw new Error('şut talimatı etkisiz');
console.log('talimat testi tamam');
