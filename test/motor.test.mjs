/* Maç motoru denetimi (ekransız): node test/motor.test.mjs [maç sayısı] */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { motorKur } from '../src/mac/motor.js';
const D = dunyaUret(20261023, (await import('../src/data/turetilmis.js')).default);
const n = +(process.argv[2] || 20);
function oyna(a, b) {
  const r = { g: [0, 0, 0], gol: [0, 0], sut: [0, 0], isabet: [0, 0], korner: [0, 0], faul: [0, 0], ofsayt: [0, 0], xg: [0, 0], top: 0, pas: [0, 0], ip: [0, 0], pen: 0, kafa: 0, asist: 0 };
  const tur = {};
  for (let i = 0; i < n; i++) {
    const M = motorKur({ xi: [ilk11(D, a), ilk11(D, b)] }); M.baslat(0); M.sonucaGit(); const s = M.sonuc();
    for (const k of ['sut', 'isabet', 'korner', 'faul', 'ofsayt', 'xg', 'pas']) { r[k][0] += s[k][0]; r[k][1] += s[k][1]; }
    r.ip[0] += s.isabetliPas[0]; r.ip[1] += s.isabetliPas[1];
    r.gol[0] += s.skor[0]; r.gol[1] += s.skor[1]; r.top += s.topla[0];
    r.g[s.skor[0] > s.skor[1] ? 0 : s.skor[0] === s.skor[1] ? 1 : 2]++;
    for (const g of s.goller) { if (g.penalti) r.pen++; if (g.asist) r.asist++; }
    for (const o of s.olaylar) tur[o.tur || 'x'] = (tur[o.tur || 'x'] || 0) + 1;
  }
  const f = (x, k = 1) => (x / n).toFixed(k);
  console.log(`${D.kulupler[a].kisa}(${kulupGucu(D, a)}) - ${D.kulupler[b].kisa}(${kulupGucu(D, b)}) · G/B/M ${r.g.join('/')} · gol ${f(r.gol[0])}-${f(r.gol[1])} · xG ${f(r.xg[0], 2)}-${f(r.xg[1], 2)} · şut ${f(r.sut[0])}-${f(r.sut[1])} · isabet ${f(r.isabet[0])}-${f(r.isabet[1])} · korner ${f(r.korner[0])}-${f(r.korner[1])} · faul ${f(r.faul[0])}-${f(r.faul[1])} · ofs ${f(r.ofsayt[0])}-${f(r.ofsayt[1])} · pas ${f(r.pas[0], 0)}/${f(r.ip[0], 0)} · top %${f(r.top)} · pen ${r.pen} asist ${r.asist}`);
  return tur;
}
const tr = D.ligler.tr.kulupler;
const sira = tr.map(id => [id, kulupGucu(D, id)]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
const t0 = Date.now();
const z = sira.length - 1, o = Math.floor(z / 2);
oyna(sira[0], sira[z]); oyna(sira[z], sira[0]); oyna(sira[0], sira[1]); const tur = oyna(sira[o], sira[o + 1]);
console.log('olay türleri (son eşleşme):', JSON.stringify(tur));
console.log(((Date.now() - t0) / (4 * n)).toFixed(0), 'ms/maç');
