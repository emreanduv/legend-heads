/* İzleme hızı yalnız ekrandaki akışı değiştirir: aynı tohumla her hızda aynı maç oynanır. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, P = id => { const t = rakipTaktik(D, id); return { ...t, xi: t.ilk11.map(i => D.oyuncular[i]), yedek: t.yedek.map(i => D.oyuncular[i]), gorev: {} }; };
const oyna = (kat, s) => { const M = motorKur({ takimlar: [P(L[s]), P(L[s + 4])], rnd: rng(s) }); M.adlar('A', 'B'); M.devreBekle = false; M.baslat(0); let acc = 0, kare = 0; while (!M.bitti && kare++ < 4e5) { acc += 1 / 50 * kat; while (acc > 1 / 60 && !M.bitti) { M.adim(1 / 60); acc -= 1 / 60; } } return [JSON.stringify(M.sonuc()), kare / 50]; };
for (const s of [1, 2]) { const [a, sa] = oyna(1, s); for (const k of [1.25, 1.5, 4]) { const [b, sb] = oyna(k, s); assert.equal(b, a, `${k} kat hızda sonuç değişti`); assert.ok(Math.abs(sb - sa / k) < 1); } console.log(`tohum ${s}: 1 kat ${sa.toFixed(0)} sn, 1,25 kat ${(sa / 1.25).toFixed(0)} sn, sonuç aynı`); }
assert.match(readFileSync(new URL('../src/mac/egik.js', import.meta.url), 'utf8'), /IZLE = 1\.25/);
console.log('izleme hızı testi tamam');
