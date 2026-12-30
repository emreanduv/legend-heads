/* Taktik alışkanlığı: eski kayıt cezasız başlar, haftalarla oturur, unutulur, rakibe de uygulanır, kapatılabilir; oturmuş taktik motoru değiştirmez.
   Etkinin yönü ve boyu da ölçülür (sayı verilirse o kadar maç). */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik, taktikHazirla, DIZILIS } from '../src/core/taktik.js';
import * as O from '../src/core/oturma.js';
import { gunEkle } from '../src/core/takvim.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, a = L[1], b = L[6];
const T = { ...taktikHazirla(D, a, rakipTaktik(D, a)), dizilis: '4-3-3', zihniyet: 'hucum', pres: 'yuksek', oyun: { hat: 1 } };
// eski kayıt: alan yok → kullanılan taktik oturmuş, motora sıfır
let kar = { kulup: a }; assert.deepEqual(O.oturmaPuan(kar, T), { d: 100, s: 100, top: 100 }); assert.equal(O.oturmaMotor(kar.oturma, T)['4-3-3'], 0); assert.ok(!kar.oturma.taze);
// yeni diziliş: benzeyen daha yüksekten başlar, haftalarla 100'e çıkar, geri dönüş kolaydır
const Y = { ...T, dizilis: '3-5-2' }, Z = { ...T, dizilis: '4-3-3 Hücum' };
assert.ok(O.dizilisPuan(kar.oturma, '4-3-3 Hücum') > O.dizilisPuan(kar.oturma, '3-5-2')); const p0 = O.oturmaPuan(kar, Y).top; assert.ok(p0 < 80);
let onceki = p0, hafta = 0; while (O.oturmaPuan(kar, Y).top < 100) { O.haftalikOturma(kar, Y); const p = O.oturmaPuan(kar, Y).top; assert.ok(p > onceki, 'her hafta artar'); onceki = p; hafta++; } assert.ok(hafta >= 3 && hafta <= 7, `haftalarla oturur (${hafta})`);
assert.ok(O.oturmaPuan(kar, T).top > 85, 'eski taktik birkaç haftada unutulmaz'); for (let i = 0; i < 60; i++) O.haftalikOturma(kar, Y); assert.ok(O.oturmaPuan(kar, T).d < 60, 'uzun sürede unutulur'); assert.deepEqual(Object.keys(kar.oturma.d), ['3-5-2'], 'kayıt şişmez');
// tarz: komşu seçenek uzaktakinden kolay
kar = { kulup: a }; O.oturmaAl(kar, T); assert.ok(O.tarzPuan(kar.oturma, { ...T, zihniyet: 'dengeli' }) > O.tarzPuan(kar.oturma, { ...T, zihniyet: 'savunma' })); assert.ok(O.tarzPuan(kar.oturma, { ...T, oyun: null }) < 100);
// ikinci taktik yarı hızla çalışılır
{ const k2 = { kulup: a }, k3 = { kulup: a }; O.oturmaAl(k2, T); O.oturmaAl(k3, T); for (let i = 0; i < 4; i++) { O.haftalikOturma(k2, T, Y); O.haftalikOturma(k3, T); } assert.ok(O.toplamPuan(k2.oturma, Y) > O.toplamPuan(k3.oturma, Y) + 5); assert.equal(O.oturmaPuan(k2, T).top, 100); }
// yeni görev: ilk resmî maça kadar serbest; kulüp değişince de öyle
kar = { kulup: a, oturma: { taze: 1 } }; assert.equal(O.oturmaPuan(kar, Y).top, 100); O.haftalikOturma(kar, T); assert.ok(kar.oturma.taze); O.sahayaCik(kar, Y); assert.ok(!kar.oturma.taze); assert.equal(O.oturmaPuan(kar, Y).top, 100); assert.ok(O.oturmaPuan(kar, T).top < 100);
kar.oturma.kapali = 1; kar.kulup = b; O.oturmaAl(kar, T); assert.ok(kar.oturma.taze && kar.oturma.kapali && kar.oturma.kulup === b); assert.equal(O.oturmaMotor(kar.oturma, T), null, 'kapalıyken motora gitmez');
// rakip: tam kadro dizilişi oturmuş; hoca yeniyse haftalarla öğrenir, zorunlu farklı diziliş eksik kalır
const R = rakipTaktik(D, b), g = '2026-10-05', r = (T, gun) => O.toplamPuan(O.rakipOturma(D, b, T, { hocaGun: gun, gun: g }), T);
assert.equal(r(R, null), 100); assert.ok(r(R, g) < 50 && r(R, gunEkle(g, -14)) > r(R, g)); assert.equal(r(R, gunEkle(g, -70)), 100); assert.ok(r({ ...R, dizilis: R.dizilis[0] === '3' ? '4-4-2' : '3-5-2' }, null) < 90);
// motor: tam oturmuş taktik birebir aynı maç; diziliş maçta değişirse yenisinin alışkanlığı işler, geri dönünce aynen geri gelir
const P = (t, x) => ({ ...t, xi: t.ilk11.map(k => D.oyuncular[k]), yedek: t.yedek.map(k => D.oyuncular[k]), gorev: {}, ...x }), A = rakipTaktik(D, a);
const oyna = (x, s = 5, sabit = 0) => { const M = motorKur({ takimlar: [P(A, x), P(R)], rnd: rng(s) }); M.adlar('A', 'B'); if (sabit) { M.izleyici = true; M.yonetici = 0; } M.baslat(0); M.sonucaGit(); return M; };   // sabit: takımı menajer yönetir, maçta diziliş değişmez
assert.deepEqual(oyna({}, 5, 1).sonuc(), oyna({ otur: O.oturmaMotor({ d: { [A.dizilis]: 100 }, s: Object.fromEntries(O.tarz(A).map(p => [p, 100])) }, A) }, 5, 1).sonuc());
{ const dz2 = A.dizilis === '4-4-2' ? '3-5-2' : '4-4-2', M = motorKur({ takimlar: [P(A, { otur: { [A.dizilis]: 0, [dz2]: -0.05 } }), P(R)], rnd: rng(3) }), t = () => M.players.filter(p => p.team === 0).reduce((s, p) => s + p.a.pas, 0), x = t(); M.dizilisDegis(0, dz2); assert.ok(Math.abs(x - 0.55 - t()) < 1e-9); M.dizilisDegis(0, A.dizilis); assert.ok(Math.abs(x - t()) < 1e-9); }
assert.equal(O.GUC, 0.1, 'güç ölçümle seçildi: değişirse eşli maçlarla yeniden ölç'); assert.ok(Object.values(O.oturmaMotor({ d: {}, s: {} }, T)).every(v => v <= 0 && v >= -0.1) && Object.keys(DIZILIS).length === 34);
const n = +(process.argv[2] || 5), dv = []; for (let i = 0; i < n; i++) { const f = M => M.istat.xg[0] - M.istat.xg[1]; dv.push(f(oyna({ otur: { [A.dizilis]: -0.3 } }, 700 + i)) - f(oyna({}, 700 + i))); }
const o = dv.reduce((x, y) => x + y, 0) / n, sh = Math.sqrt(dv.reduce((x, y) => x + (y - o) ** 2, 0) / (n - 1) / n); assert.ok(o < 2.5 * sh, 'alışılmamış taktik takımı güçlendiriyor'); console.log(`taktik alışkanlığı testi tamam · 3-5-2'ye geçiş ${p0} puandan ${hafta} haftada oturdu`);
