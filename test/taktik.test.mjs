/* Diziliş + değişiklik denetimi: her dizilişle maçlar, 5 değişiklik sınırı */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { rakipTaktik, asistanKur, gorevSec, DIZILIS_SIRA, DIZILIS } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K), tr = D.ligler.tr.kulupler;
const sira = tr.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const takimKur = (kid, dz) => { const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]); const t = dz ? asistanKur(O, dz) : rakipTaktik(D, kid);
  const xi = t.ilk11.map(id => D.oyuncular[id]); return { xi, dizilis: t.dizilis, yedek: t.yedek.map(id => D.oyuncular[id]), gorev: gorevSec(xi), zihniyet: 'dengeli', pres: 'orta' }; };
const n = +(process.argv[2] || 4);
for (const dz of DIZILIS_SIRA) {
  let g = [0, 0], sut = [0, 0], deg = 0, ilk = 0;
  for (let i = 0; i < n; i++) {
    const M = motorKur({ takimlar: [takimKur(sira[4], dz), takimKur(sira[5], null)] }); M.adlar('EV', 'DEP'); M.baslat(0); M.sonucaGit();
    const s = M.sonuc(); g[0] += s.skor[0]; g[1] += s.skor[1]; sut[0] += s.sut[0]; sut[1] += s.sut[1]; deg += M.degisiklik[0].sayi + M.degisiklik[1].sayi;
    if (M.degisiklik.some(d => d.sayi > 5 || d.an.size > 3)) throw new Error('değişiklik sınırı aşıldı');
  }
  console.log(dz.padEnd(8), 'gol', g.map(x => (x / n).toFixed(1)).join('-'), 'şut', sut.map(x => (x / n).toFixed(1)).join('-'), 'değişiklik/maç', (deg / n).toFixed(1));
}
// elle değişiklik ve sınır
const M = motorKur({ takimlar: [takimKur(sira[0], '4-3-3'), takimKur(sira[1], '4-4-2')] }); M.benim = 0; M.baslat(0);
let ok = 0; for (let i = 0; i < 7; i++) { const c = M.players.find(p => p.team === 0 && !p.gk && p.i === 1 + i); if (M.degistir(0, c, M.yedek[0][0])) ok++; }
console.log('aynı anda 7 deneme →', ok, 'değişiklik kabul (beklenen 5)');
