/* Korneri ya da penaltıyı kullanan takımın kalecisi kendi kalesinde kalmalı (TestFlight 4.30.0: rakip yarı sahaya çıkıyor, boş kaleye gol yiyordu) */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { asistanKur, gorevSec } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K), tr = D.ligler.tr.kulupler;
const sira = tr.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const kur = kid => { const t = asistanKur(D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]), '4-3-3'), xi = t.ilk11.map(id => D.oyuncular[id]);
  return { xi, dizilis: '4-3-3', yedek: t.yedek.map(id => D.oyuncular[id]), gorev: gorevSec(xi), zihniyet: 'hucum', pres: 'orta' }; };
const n = +(process.argv[2] || 6);
let korner = 0, enUzak = 0, gol = 0, donusGol = 0, bosKale = 0;
for (let i = 0; i < n; i++) {
  let M, son = null;
  const uzaklik = t => { const k = M.players.find(p => p.gk && p.team === t); return k ? (M.sagaMi(t) ? k.x : 105 - k.x) : 0; };   // kendi kale çizgisine
  M = motorKur({ rnd: rng(900 + i), takimlar: [kur(sira[2]), kur(sira[6])], olay: (m, tip, t) => {
    if (tip === 'korner') { korner++; son = { t, s: M.clock }; }
    if (tip === 'gol') { gol++; if (son && t !== son.t && M.clock - son.s < 60) { donusGol++; if (uzaklik(son.t) > 20) bosKale++; } }
  } });
  M.adlar('A', 'B'); M.baslat(0);
  for (let g = 0; g < 2e6 && !M.bitti; g++) { M.adim(1 / 60); if (['korner', 'penalti'].includes(M.duran?.tip)) enUzak = Math.max(enUzak, uzaklik(M.duran.takim)); }
}
console.log({ mac: n, korner, gol, enUzak: +enUzak.toFixed(1), donusGol, bosKale });
if (!korner) throw new Error('korner oynanmadı, ölçüm boş');
if (enUzak > 16) throw new Error(`korneri ya da penaltıyı kullanan takımın kalecisi kalesinden ${enUzak.toFixed(1)} m uzakta`);
if (bosKale) throw new Error('korner dönüşünde kalecisi dışarıdayken gol yendi');
