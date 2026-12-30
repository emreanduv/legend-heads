/* "Neden böyle oldu": ilk satır skorla çelişmez, rakamlar motorun ölçtükleridir, iki dilde de boş ya da bozuk metin yoktur */
import assert from 'node:assert';
import { cozumle, cozumHtml, raporOku } from '../src/mac/cozumleme.js';
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { motorKur } from '../src/mac/motor.js';
import { raporKur } from '../src/core/sezon.js';
import { rng } from '../src/core/rng.js';
const s = (skor, xg, ek = {}) => ({ skor, xg, topla: [50, 50], sut: [9, 9], isabet: [4, 4], bolge: [[30, 40, 30], [30, 40, 30]], goller: [], kirmizi: [0, 0], topKapma: [5, 5], araya: [5, 5], ...ek });
const L = (x, t = 0, o) => cozumle(x, t, o);
assert.match(L(s([2, 0], [2, .5]))[0].tr, /galibiyeti hak ettik/); assert.match(L(s([2, 0], [.5, 2]))[0].tr, /az fırsatı iyi kullandık/); assert.match(L(s([0, 1], [2, .5]))[0].tr, /bitiremedik/); assert.match(L(s([0, 1], [.5, 2]))[0].en, /clearer chances/);
assert.match(L(s([1, 0], [1.4, .2]), 0, { devre: true })[0].tr, /öne geçmeyi/); assert.match(L(s([0, 2], [.4, 2]), 1)[0].tr, /galibiyeti hak ettik/, 'bakış açısı deplasman');
assert.match(L(s([0, 1], [.4, 1.5], { bolge: [[30, 40, 30], [52, 28, 20]] })).map(x => x.tr).join(), /%52 kadarı bizim sağ kanattan/, 'rakibin solu bizim sağımızdır');
assert.match(L(s([0, 1], [.9, 1], { kirmizi: [1, 0] })).map(x => x.tr).join(), /10 kişi kaldık/); assert.match(L(s([1, 2], [1, 1], { goller: [{ t: 1, dk: 82 }] })).map(x => x.tr).join(), /Son 15 dakikada gol yedik/);
/* rövanş: m.uz.toplam iki maçın toplamıdır; rapor bu maçın skorunu yorumlar */
{ const R = { i: { xg: [2, .5], topla: [50, 50], sut: [9, 5], isabet: [4, 1] }, k: [] }, ro = (m, t = 0) => L(raporOku({ goller: [], ...m }, R), t)[0].tr;
  assert.match(ro({ s: [2, 0], uz: { uzatma: [0, 0], toplam: [2, 2], pen: [4, 3] } }), /galibiyeti hak ettik/, '0-2 / 2-0, penaltı'); assert.match(ro({ s: [2, 0], uz: { uzatma: [0, 0], toplam: [2, 2], pen: [4, 3] } }, 1), /Rakip bizden daha net/);
  assert.match(ro({ s: [1, 1], uz: { uzatma: [1, 0], toplam: [2, 1] } }), /galibiyeti hak ettik/, 'uzatma golü sayılır'); assert.match(ro({ s: [1, 1], uz: { uzatma: [0, 0], toplam: [1, 1], pen: [1, 3] } }), /Kazanmaya daha yakın/); }
/* kırmızı kart: dakikası yazılır, etkisi iddia edilmez */
{ const k = (dk, t = 0) => L(s([1, 2], [1, 1], { kirmizi: t ? [0, 1] : [1, 0], kartlar: [[t, 'a', 'K', dk], [t, 'b', 'S', 88]] }));
  assert.ok(k(23).some(x => x.tr === '23. dakikada 10 kişi kaldık.' && x.en === 'We went down to 10 men in minute 23.')); assert.ok(k(81).some(x => x.tr === '81. dakikada 10 kişi kaldık.')); assert.ok(k(30, 1).some(x => x.tr === 'Rakip 30. dakikada 10 kişi kaldı.'));
  assert.ok(![...k(23), ...k(81), ...k(30, 1), ...L(s([1, 0], [1.4, .4], { topla: [38, 62] }))].some(x => /denge|alan açtı|hızlı çık|balance|space|on the break/.test(x.tr + x.en)), 'ölçülmeyen söylenmez'); }
assert.deepEqual([cozumle(null, 0), cozumle(s([1, 0], [1, 0]), -1), cozumHtml([], false, x => x)], [[], [], '']);
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), K = D.ligler.tr.kulupler;
for (let i = 0; i < 6; i++) { const xi = [ilk11(D, K[i]), ilk11(D, K[i + 8])], M = motorKur({ xi, takimlar: xi.map(x => ({ xi: x, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta' })), rnd: rng(40 + i) });
  M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); const so = M.sonuc(), R = raporKur(so), m = { s: so.skor, goller: so.goller, ev: K[i], dep: K[i + 8] };
  for (const t of [0, 1]) for (const [x, ad] of [[so, 'canlı'], [raporOku(m, R), 'rapor'], [raporOku(m, { ...R, i: { ...R.i, bol: undefined } }), 'eski kayıt']]) { const Z = cozumle(x, t); assert.ok(Z.length >= 1 && Z.length <= 3, ad); for (const z of Z) for (const y of [z.tr, z.en]) assert.ok(y.length > 15 && !/undefined|NaN|null|\bInfinity/.test(y), ad + ': ' + y); assert.ok(!/[çğışöüİ]/.test(Z.map(z => z.en).join('')), 'İngilizcede Türkçe harf'); }
  if (!i) console.log(cozumle(so, 0).map(z => z.tr).join(' ')); }
assert.equal(raporOku({ s: [1, 0] }, { i: {} }), undefined);
console.log('çözümleme testi tamam');
