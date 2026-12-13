/* Futbol kuralları (ekransız): penaltı ve kale vuruşu anında ceza sahası ve 9,15 m; penaltıda savunan kaleci çizgide. node test/kural.test.mjs */
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { motorKur, L } from '../src/mac/motor.js';
const D = dunyaUret(20261023, (await import('../src/data/turetilmis.js')).default);
const tr = D.ligler.tr.kulupler;
const say = { pen: 0, penIhlal: 0, gkIhlal: 0, aut: 0, autIhlal: 0 };
const rel = (sag, x, y) => sag ? [x, y] : [L - x, 68 - y];
for (let m = 0; m < 30; m++) {
  const M = motorKur({ xi: [ilk11(D, tr[m % tr.length]), ilk11(D, tr[(m + 3) % tr.length])] });
  M.baslat(0); M.devreBekle = false; M.devreDevam();
  let n = 0, onceki = null;
  while (!M.bitti && n++ < 2e6) {
    if (M.devreBekle) { M.devreBekle = false; M.devreDevam(); }
    const d = M.duran;
    M.adim(1 / 60);
    if (d && !M.duran && (d.tip === 'penalti' || d.tip === 'aut')) {
      const P = M.players, kick = d.uygulayan;
      const kt = d.tip === 'penalti' ? d.takim : 1 - d.takim;
      const sag = d.x > L / 2;
      const [sx, sy] = rel(sag, d.x, d.y);
      d.tip === 'penalti' ? say.pen++ : say.aut++;
      for (const q of P) {
        if (q === kick) continue;
        if (q.gk) { if (d.tip === 'penalti' && q.team !== d.takim && Math.abs(rel(sag, q.x, q.y)[0] - (L - 0.3)) > 0.05) say.gkIhlal++; continue; }
        if (d.tip === 'aut' && q.team === d.takim) continue;
        const [rx, ry] = rel(sag, q.x, q.y);
        const kutu = rx > L - 16.5 && Math.abs(ry - 34) < 20.16, yakin = Math.hypot(rx - sx, ry - sy) < 9.1;
        if (kutu || yakin) d.tip === 'penalti' ? say.penIhlal++ : say.autIhlal++;
      }
    }
  }
}
console.log('CBM KURAL', JSON.stringify(say));
if (say.penIhlal || say.gkIhlal || say.autIhlal) process.exit(1);
