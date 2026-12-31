/* 4.37: kadro gücü maçta karşılığını verir. CA'da ağırlığı olan her özelliği motor okur; Pas ve Vizyon pasın seçilme puanını şişirmez; bütün takıma +3 açık fark getirir; hızlı formülün puan dağılımı gerçek lig bandında kalır */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dunyaUret, kulupGucu, golBeklenti } from '../src/core/dunya.js';
import { asistanKur, gorevSec, DIZILIS } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
import { TUM, KALECI_OZ } from '../src/data/ozellikler.js';
const kod = readFileSync(new URL('../src/mac/motor.js', import.meta.url), 'utf8'), liste = kod.match(/const OZ = \[([^\]]+)\]/)[1];
for (const k of TUM) { assert.ok(liste.includes(`'${k}'`), `${k} motorun özellik listesinde yok`); assert.match(kod, new RegExp(`\\.a\\.${k}\\b`), `${k} CA'da sayılıyor ama motor okumuyor`); }
const secim = kod.slice(kod.indexOf('function secenekler(p)'), kod.indexOf('function karar(p)')); assert.ok(secim.length > 2000); assert.doesNotMatch(secim, /ps = [^;]*\.a\.(pas|viz)/, 'pasör özelliği pasın seçilme puanını şişirmesin');
const D = dunyaUret(20261023, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, id = [...L].sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a))[8], O = D.kulupler[id].oyuncular.map(i => D.oyuncular[i]);
for (const o of O) { delete o.sakat; delete o.ceza; o.kondisyon = 100; }
const y = asistanKur(O, '4-3-3'), g = gorevSec(y.ilk11.map(i => D.oyuncular[i]));
const kur = (ek, on) => { const c = i => { const o = structuredClone(D.oyuncular[i]); o.id += on; for (const k in o.oz) if (o.mevki === 'KL' || !KALECI_OZ.includes(k)) o.oz[k] = Math.min(20, o.oz[k] + ek); return o; };
  return { xi: y.ilk11.map(c), dizilis: '4-3-3', yedek: y.yedek.map(c), gorev: Object.fromEntries(Object.entries(g).map(([k, v]) => [k, typeof v === 'string' ? v + on : v])), zihniyet: 'dengeli', pres: 'orta', talimat: {}, rol: {} }; };
let fark = 0, gol = 0; const N = 30; for (let i = 0; i < N; i++) { const e = i % 2, a = kur(3, '_b'), b = kur(0, '_a'), M = motorKur({ takimlar: e ? [b, a] : [a, b], rnd: rng(900 + i) }); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); const s = M.sonuc().skor; fark += s[e] - s[1 - e]; gol += s[0] + s[1]; }
console.log(`+3 kadro: maç başına ${(fark / N).toFixed(2)} gol fark, ${(gol / N).toFixed(2)} gol`); assert.ok(fark / N > 0.9 && fark / N < 3.4, `${fark / N}`);
/* hızlı formül: 40 sezon, gerçek ligler yayılım 16,5 · gol 2,8 · beraberlik %25 */
{ const r = rng(7), G = L.map(i => kulupGucu(D, i)), p = x => { let k = 0, t = Math.exp(-x), s = t, z = r(); while (z > s && k < 9) { k++; t *= x / k; s += t; } return k; }; let yay = 0, top = 0, ber = 0, n = 0;
  for (let c = 0; c < 40; c++) { const P = G.map(() => 0); G.forEach((a, i) => G.forEach((b, j) => { if (i === j) return; const [h, d] = golBeklenti(a - b), x = p(h), z = p(d); top += x + z; ber += x === z; n++; P[i] += 3 * (x > z) + (x === z); P[j] += 3 * (z > x) + (x === z); })); const m = P.reduce((a, b) => a + b) / P.length; yay += Math.sqrt(P.reduce((a, b) => a + (b - m) ** 2, 0) / P.length) / 40; }
  console.log(`formül: yayılım ${yay.toFixed(1)}, gol ${(top / n).toFixed(2)}, beraberlik %${Math.round(100 * ber / n)}`); assert.ok(yay > 15 && yay < 18.2 && top / n > 2.65 && top / n < 3 && ber / n > 0.2); }
console.log('motor güç testi tamam');
