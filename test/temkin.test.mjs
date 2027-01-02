/* Güç farkında temkin (4.38.1): belirgin zayıf kulüp maça savunmada başlar. Her kulüpte aynı; menajerin elle seçtiği zihniyete dokunmaz.
   Motorda işe yaradığı da denenir: zayıf takım geriye yaslanınca güçlü takım daha az gol atar. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hocaTaktik, temkinliTaktik, hocaAl, ANLAYIS } from '../src/core/hocalar.js';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { rakipTaktik } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
import TUR from '../src/data/turetilmis.js';
const D = dunyaUret(20261023, TUR), L = D.ligler.tr.kulupler, kar = {}, T0 = { dizilis: '4-4-2', zihniyet: 'dengeli', pres: 'orta' };
for (const id of L) {
  const a = ANLAYIS[hocaAl(D, kar, id)?.anlayis]; if (!a) continue;
  assert.equal(hocaTaktik(D, kar, id, T0, 0).zihniyet, a.zihniyet); assert.equal(hocaTaktik(D, kar, id, T0, 30).zihniyet, a.zihniyet, 'güçlü kulüp kendi oyununu oynar');
  assert.equal(hocaTaktik(D, kar, id, T0, -12).zihniyet, 'savunma'); const c = hocaTaktik(D, kar, id, T0, -25); assert.deepEqual([c.zihniyet, c.pres], ['savunma', 'dusuk']);
}
assert.equal(temkinliTaktik(T0, -11), T0); assert.equal(temkinliTaktik(T0, -12).zihniyet, 'savunma');
for (const z of ['hucum', 'savunma']) { const t = { ...T0, zihniyet: z }; assert.equal(temkinliTaktik(t, -40), t, 'elle seçilen zihniyet değişmez'); }
assert.equal(temkinliTaktik({ ...T0, pres: 'yuksek' }, -40).pres, 'yuksek', 'elle seçilen baskı değişmez');
assert.match(readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), /ayar\?\.hepsi && !S\.kariyer\.taktikElle\) \{ const t = temkinliTaktik/, 'menajerin takımında yalnız tam yardımcıda');
/* motor: ligin en güçlüsü en zayıfına karşı, aynı tohumlar */
const S = [...L].sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a)), paket = (id, z) => { const t = rakipTaktik(D, id); return { xi: t.ilk11.map(i => D.oyuncular[i]), dizilis: t.dizilis, yedek: t.yedek.map(i => D.oyuncular[i]), gorev: { kaptan: t.kaptan, penalti: t.penalti, korner: t.korner, serbest: t.serbest }, rol: t.rol, zihniyet: 'dengeli', pres: 'orta', ...z }; };
const N = +(process.argv[2] || 60), gol = z => { let g = 0; for (let i = 0; i < N; i++) { const m = motorKur({ takimlar: [paket(S[i % 3], {}), paket(S[S.length - 1 - i % 3], z)], rnd: rng(7000 + i) }); m.adlar('a', 'b'); m.baslat(0); m.sonucaGit(); g += m.sonuc().skor[0]; } return g / N; };
const a = gol({}), b = gol({ zihniyet: 'savunma', pres: 'dusuk' }); console.log(`güçlü takımın golü: dengeli rakibe ${a.toFixed(2)}, savunmadaki rakibe ${b.toFixed(2)}`); assert.ok(b < a, 'geriye yaslanan zayıf takım daha az gol yer');
console.log('temkin testi tamam');
