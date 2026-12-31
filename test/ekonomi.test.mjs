/* Ekonomi dizgini (4.35): yıldız değeri 450 milyona koşmaz, yapay zekâ kulübünün bütçesi biriken parayla katlanmaz, menajerin biriktirdiği devreder, küçük pazar büyük lig gibi harcamaz. */
import assert from 'node:assert';
import { dunyaUret, degerHesapla, EKO } from '../src/core/dunya.js';
import { kulupleriGuncelle } from '../src/core/evrim.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(5, (await import('../src/data/turetilmis.js')).default); assert.equal(EKO, 2);
const dg = (ca, pa = ca, yas = 25, lig = 'en') => degerHesapla({ ca, pa, yas, mevki: 'SF' }, lig);
assert.ok(dg(200) < 330e6 && dg(190) < 290e6 && dg(190, 200, 20) < 300e6, `yıldız tavanı: ${dg(190) / 1e6}`); assert.ok(dg(190) > 230e6, 'rekor yine rekor');
for (let c = 100; c < 200; c += 5) assert.ok(dg(c + 5) > dg(c), 'iyi oyuncu her zaman daha değerli');
assert.ok(Math.abs(dg(150) / dg(140) - Math.exp(0.45)) < 0.02, 'tavanın altında değerler eskisi gibi');
const L = D.ligler.en.kulupler, med = l => { const v = D.ligler[l].kulupler.map(k => D.kulupler[k].butce).sort((a, b) => a - b); return v[v.length >> 1]; }, ilk = med('en');
for (const l of ['tn', 'eg', 'dz', 'za']) assert.ok(med(l) < med('tr') * 0.25, `${l} pazarı küçük: ${med(l) / 1e6}`);
// tek taban: en küçük ligde de ortanca kulüp birkaç oyuncu alabilir; yeni sezonda da böyle, sıralama itibara göre kalır
const kod = Object.keys(D.ligler).filter(l => D.ligler[l].kulupler.length > 9), dar = kod.map(l => [l, med(l)]).sort((x, y) => x[1] - y[1]); assert.ok(kod.length >= 25 && dar[0][1] >= 2e6, `en dar lig ${dar[0]}`);
{ const D2 = structuredClone(D); for (const K of Object.values(D2.kulupler)) K.butce = 0; kulupleriGuncelle(D2, null, rng(2)); for (const l of kod) { const v = D2.ligler[l].kulupler.map(k => D2.kulupler[k].butce).sort((x, y) => x - y); assert.ok(v[v.length >> 1] >= 1.5e6, `${l} yeni sezon ${v[v.length >> 1] / 1e6}`); } }
const [a, b] = [L[8], L[9]]; for (const k of L) D.kulupler[k].butce = 400e6;
const s = Object.fromEntries(Object.entries(D.ligler).map(([l, x]) => [l, x.kulupler])); kulupleriGuncelle(D, s, rng(1), a);
assert.ok(med('en') < ilk * 1.4, `biriken 400 milyon bütçeyi katlamaz: ${ilk / 1e6} → ${med('en') / 1e6}`); assert.ok(D.kulupler[a].butce - D.kulupler[b].butce > 100e6, 'menajerin parası devreder');
console.log(`ekonomi testi tamam · yıldız ${dg(190) / 1e6} M · ortanca ${ilk / 1e6} → ${med('en') / 1e6} M`);
