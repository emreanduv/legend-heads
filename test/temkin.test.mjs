/* Güç farkında temkin (4.38.1): belirgin zayıf kulüp maça savunmada başlar. Her kulüpte aynı; menajerin elle seçtiği zihniyete dokunmaz.
   Skora etkisi burada denenmez: az maçta şans payı etkiden büyük; binlerce maçlık ölçüm docs/olcu-4.38.1.md'de. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hocaTaktik, temkinliTaktik, hocaAl, ANLAYIS } from '../src/core/hocalar.js';
import { dunyaUret } from '../src/core/dunya.js';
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
console.log('temkin testi tamam');
