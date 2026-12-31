/* Yüksek presin bedeli: ofsayt tuzağı yalnız yüksek preste bozulur, yavaş ve yorgun savunmada daha sık; yardımcı ve maç özeti bunu söyler. Puan dengesi uzun ölçümle bakıldı, burada yönler sınanır */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { motorKur } from '../src/mac/motor.js';
import { cozumle, raporOku } from '../src/mac/cozumleme.js';
import { oneriler } from '../src/mac/yardimci.js';
import { raporKur } from '../src/core/sezon.js';
import { macRiski } from '../src/core/saglik.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler;
const kur = (i, pres, hiz, kond = 100) => { const xi = [ilk11(D, L[i % 9]), ilk11(D, L[9 + i % 8])].map((x, t) => x.map(o => ({ ...o, oz: { ...o.oz, ...(hiz ? { hiz: t ? 16 : hiz } : {}) } })));
  const M = motorKur({ takimlar: xi.map((x, t) => ({ xi: x, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: t ? 'orta' : pres, ...(t ? {} : { kond: Object.fromEntries(x.map(o => [o.id, kond])) }) })), rnd: rng(900 + i) }); M.adlar('A', 'B'); M.baslat(0); return M; };
const topla = (n, ...a) => { let k = 0, s = null; for (let i = 0; i < n; i++) { const M = kur(i, ...a); M.sonucaGit(); s = M.sonuc(); assert.equal(s.arka[0], 0, 'orta pres yapan rakibin tuzağı bozulmaz'); k += s.arka[1]; } return k; };
const orta = topla(3, 'orta'), dusuk = topla(3, 'dusuk'), yuksek = topla(6, 'yuksek'); console.log({ orta, dusuk, yuksek });
assert.deepEqual([orta, dusuk], [0, 0], 'bedel yalnız yüksek preste'); assert.ok(yuksek >= 3, 'yüksek preste arkaya kaçılır');
{ const b = (...a) => { const M = kur(1, ...a); return M.tuzakBozma(M.players.find(p => p.team === 1 && p.rol === 'SF'), 0); };
  assert.equal(b('orta'), 0); assert.ok(b('yuksek', 12) > b('yuksek', 16) + 0.1 && b('yuksek', 16) > b('yuksek', 20) + 0.1, 'yavaş savunmada daha sık'); assert.ok(b('yuksek', 16, 55) > b('yuksek', 16, 100) + 0.2, 'yorgun savunmada daha sık'); assert.ok(b('yuksek', 1, 40) <= 0.9); }
// sakatlık çarpanı: yalnız yüksek preste ve yorgunken %30 daha çok
{ const r = (pres, kond) => { const M = kur(1, pres, 0, kond); M.hava.w = 0; const p = M.players.find(p => p.team === 0 && !p.gk); p.kond = kond / 100; return M.sakatRiski(p) / macRiski(p.o, p.kond); };
  for (const [p, k, b] of [['orta', 60, 1], ['dusuk', 60, 1], ['yuksek', 90, 1], ['yuksek', 60, 1.3]]) assert.ok(Math.abs(r(p, k) - b) < 1e-9, `${p} preste kondisyon ${k}: çarpan ${b}`); }
// maçın içi de bu riski kullanır (macRiski doğrudan çağrılırsa pres, bakım ve hava payı kaybolur): risk sıfırsa kimse, çok yüksekse hemen sakatlanır
for (const [risk, var_] of [[0, false], [1e6, true]]) { const M = kur(5, 'yuksek', 0, 60); let sorulan = 0; M.sakatRiski = () => { sorulan++; return risk; }; for (let k = 0; k < 90 * 60 && M.clock < 20 * 60; k++) M.adim(1 / 30); assert.ok(sorulan > 0, 'sakatRiski hiç sorulmadı'); assert.equal(M.players.some(p => p.sakat) || M.degisiklik[0].sayi + M.degisiklik[1].sayi > 0, var_, `sakatRiski ${risk}`); }
// yardımcı ve özet
{ const M = kur(1, 'yuksek'); while (M.clock < 25 * 60) M.adim(1 / 60); M.istat.arka[1] = 0; assert.ok(!oneriler(M, 0).some(o => o.id === 'p:arka')); M.istat.arka[1] = 3; M.skor = [0, 0];
  const o = oneriler(M, 0).find(o => o.id === 'p:arka'); assert.ok(o && /3 kez/.test(o.tr) && /3 times/.test(o.en)); assert.deepEqual(o.eylem, ['pres', 'orta']); }
const S = { skor: [0, 1], xg: [.6, 1.4], topla: [50, 50], sut: [9, 9], isabet: [4, 4], goller: [], kirmizi: [0, 0], arka: [0, 3] };
assert.ok(cozumle(S, 0).some(x => x.y === '-' && /Yüksek presin bedeli.*3 kez/.test(x.tr))); assert.ok(cozumle(S, 1).some(x => x.y === '+' && /3 times/.test(x.en)));
assert.ok(!cozumle({ ...S, arka: undefined }, 0).some(x => /pres/.test(x.tr)), 'eski kayıtta satır çıkmaz');
{ const M = kur(2, 'yuksek', 6); M.sonucaGit(); const s = M.sonuc(); s.arka = [0, 4]; const R = raporKur(s); assert.deepEqual(raporOku({ s: s.skor, goller: s.goller }, R).arka, [0, 4], 'rapor saklar'); s.arka = [0, 0]; assert.equal(raporKur(s).i.ark, undefined, 'boşsa yer kaplamaz'); }
console.log('pres testi tamam');
