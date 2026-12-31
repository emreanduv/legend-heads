/* Rakip hoca bizi okur (core/okuma.js): yalnız oynanmış maçlardan, hocanın gücüne göre; küçük değişiklik önlemi boşa çıkarır; önlem yokken motor birebir aynıdır. */
import assert from 'node:assert/strict';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik, asistanKur, DIZILIS } from '../src/core/taktik.js';
import { hocaAl } from '../src/core/hocalar.js';
import { izYaz, hocaOkur, onlemAl, onlemMotor, okumaSatir, okurluk, OKUR } from '../src/core/okuma.js';
import { oturmaAl, haftalikOturma, ekolPay, oturmaMotor, sahayaCik, EKOL_TAM, EKOL_GUC } from '../src/core/oturma.js';
import { cozumle, raporOku } from '../src/mac/cozumleme.js';
import { raporKur } from '../src/core/sezon.js';
import { motorKur } from '../src/mac/motor.js';
import { DILK } from '../src/core/metin.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = [...D.ligler.tr.kulupler, ...D.ligler.it.kulupler], A = { ...rakipTaktik(D, L[1]), zihniyet: 'dengeli', pres: 'orta', oyun: {} };
const kar = { kulup: L[1] }, R = L.filter(k => k !== L[1]), sev = i => R.filter(k => okurluk(hocaAl(D, kar, k)) === i), [zayif, orta, iyi] = [0, 1, 2].map(i => sev(i)[0]);
assert.ok([0, 1, 2].every(i => sev(i).length >= 4), 'her türden hoca var'); assert.equal(okurluk(hocaAl(D, kar, iyi)), 2);
{ const h = hocaAl(D, kar, iyi), yeni = Array.from({ length: 30 }, (_, n) => okurluk({ ...h, n })); assert.ok(new Set(yeni).size === 3, 'hoca değişince okuma gücü de değişir'); }
// liste boşken ve az maçta kimse okumaz; 4 aynı maçta iyi, 6 aynı maçta orta hoca okur; zayıf hoca hiç
const say = n => { const k = { kulup: L[1] }; for (let i = 0; i < n; i++) izYaz(k, A, 0, [20, 55, 25]); return k; }, var_ = (k, h) => !!hocaOkur(D, k, h);
assert.deepEqual([0, 3, 4, 5, 6, 8].map(n => [zayif, orta, iyi].map(h => +var_(say(n), h)).join('')), ['000', '000', '001', '001', '011', '011']);
assert.equal(hocaOkur(D, { ...say(8), kulup: L[2] }, iyi), null, 'kulüp değişince eski kulübün maçları sayılmaz'); assert.equal(hocaOkur(D, { kulup: L[1], iz: { kulup: L[1], L: 5 } }, iyi), null, 'bozuk kayıt');
{ const k = say(12); assert.equal(k.iz.L.length, 8); assert.equal(JSON.stringify(hocaOkur(D, JSON.parse(JSON.stringify(k)), iyi)), JSON.stringify(hocaOkur(D, k, iyi))); for (let i = 0; i < 3; i++) izYaz(k, { ...A, pres: 'yuksek' }, 0, null); assert.ok(!var_(k, iyi) && !var_(k, orta), 'düzeni değiştiren takım okunamaz'); }
// kanat: ortalaması belirgin ve genişlik sabitse
const kn = (b, g = {}) => { const k = { kulup: L[1] }; b.forEach((x, i) => izYaz(k, { ...A, pres: ['orta', 'yuksek', 'dusuk'][i % 3], oyun: typeof g === 'function' ? g(i) : g }, 0, x)); return hocaOkur(D, k, iyi); };
{ const o = kn(Array(5).fill([60, 25, 15])); assert.deepEqual([o.duzen, o.kanat.yan, o.kanat.pay], [null, 0, 60]); assert.equal(kn(Array(5).fill([10, 30, 60])).kanat.yan, 2); assert.equal(kn(Array(5).fill([33, 34, 33])), null);
  assert.equal(kn([[95, 5, 0], [90, 10, 0], [20, 60, 20], [25, 60, 15], [20, 50, 30]]), null, 'iki uç maç yetmez'); assert.equal(kn(Array(5).fill([60, 25, 15]), i => ({ genis: i % 2 })), null, 'genişliği değişen takım'); }
// rapor: aynı çıkarsak uyarır ve çaresini yazar; değişince artı; iki dilde
const o = (() => { const k = { kulup: L[1] }; for (let i = 0; i < 6; i++) izYaz(k, A, 0, [15, 25, 60]); return hocaOkur(D, k, iyi); })(), F = 0;
{ const s = okumaSatir(o, A, F); assert.deepEqual(s.map(x => x[0]), ['-', '-']); assert.match(s[0][1], /son 5 maçın hepsinde .* çıktık.*boşa çıkarır; ya da ısrar et: ekolün büyüdükçe/); assert.match(s[1][1], /%60 kadarı sağ kanattan/);
  assert.deepEqual(okumaSatir(o, { ...A, pres: 'yuksek' }, F).map(x => x[0]), ['+', '-']); assert.deepEqual(okumaSatir(o, { ...A, oyun: { genis: 1 } }, F).map(x => x[0]), ['-', '+']); assert.deepEqual(okumaSatir(null, A, F), []);
  DILK.en = true; const e = okumaSatir(o, A, F).map(x => x[1].replace(o.hoca, '')).join(' '); DILK.en = false; assert.ok(!/[şğıİçö]|undefined/.test(e), e); assert.match(e, /Or stick with it: as your identity grows/); }
// motor
const P = (t, x) => ({ ...t, xi: t.ilk11.map(k => D.oyuncular[k]), yedek: t.yedek.map(k => D.oyuncular[k]), gorev: {}, ...x }), on = onlemMotor(o), kur = (onlem, t = A, s = 5) => { const M = motorKur({ takimlar: [P(t), P(rakipTaktik(D, iyi), { onlem })], rnd: rng(s) }); M.devreBekle = false; M.adlar('A', 'B'); M.benim = 0; M.baslat(0); return M; };
assert.equal(onlemMotor(null), null); const top = M => M.players.filter(p => p.team === 1).reduce((x, p) => x + p.a.kap, 0), adim = (M, n = 40) => { for (let i = 0; i < n; i++) M.adim(1 / 30); };
{ const a = kur(undefined), b = kur(null); a.sonucaGit(); b.sonucaGit(); assert.deepEqual(a.sonuc(), b.sonuc()); const c = kur({ guc: 0.03, dz: '9-9', z: 'dengeli', p: 'orta' }); c.sonucaGit(); assert.deepEqual({ ...c.sonuc(), onlem: 0 }, { ...a.sonuc(), onlem: 0 }, 'tutmayan önlem maçı değiştirmez'); }
{ const M = kur(on), x = top(M), g = on.guc * 11; adim(M); assert.ok(Math.abs(top(M) - x - g) < 1e-6, 'okunan düzende önlem işler');
  M.T[0].pres = 'yuksek'; adim(M); assert.ok(Math.abs(top(M) - x) < 1e-6, 'pres değişince biter'); M.T[0].pres = 'orta'; adim(M); assert.ok(Math.abs(top(M) - x - g) < 1e-6);
  M.dizilisDegis(0, A.dizilis === '4-4-2' ? '3-5-2' : '4-4-2'); adim(M); assert.ok(Math.abs(top(M) - x) < 1e-6, 'diziliş değişince biter'); }
// maç sonu: "Neden böyle oldu?" her durumda yazar, kayıttan da okunur
for (const [t, y] of [[A, '-'], [{ ...A, pres: 'yuksek', oyun: { genis: 1 } }, '+']]) { const M = kur(on, t); M.sonucaGit(); const s = M.sonuc(), m = { s: s.skor, goller: [] }, rap = JSON.parse(JSON.stringify(raporKur(s)));
  for (const z of [cozumle(s, 0), cozumle(raporOku(m, rap), 0)]) assert.ok(z.some(q => q.y === y && /Rakip hoca/.test(q.tr) && /Their manager/.test(q.en)), JSON.stringify(z)); assert.ok(!cozumle(s, 1).some(q => /Rakip hoca/.test(q.tr)), 'yalnız okunan takıma yazılır'); }
// ekol: aynı dizilişte ısrar edince büyür, önlemi söndürür; diziliş değişince birden silinmez; kadro üstünlüğü de söndürür
{ const k = say(8), hf = (T, n) => { for (let i = 0; i < n; i++) haftalikOturma(k, T); }; k.oturma = { taze: 1, kulup: L[1], d: {}, s: {} }; assert.equal(ekolPay(k, A), 0); sahayaCik(k, A); assert.equal(ekolPay(k, A), 0);
  const g0 = onlemAl(D, k, iyi, A, 0).guc; assert.equal(g0, OKUR[2].guc, 'yeni ve denk takım tam önlemi görür'); assert.ok(onlemAl(D, k, iyi, A, -12).guc < g0 * 0.6 && onlemAl(D, k, iyi, A, 9).guc === g0, 'güçlü kadro söndürür, zayıf kadro söndürmez');
  // ısrar eden ilk sezonda net kaybetmez: 12 haftada yarıya, 24 haftada sıfıra iner
  hf(A, 12); assert.ok(Math.abs(onlemAl(D, k, iyi, A, 0).guc / g0 - 0.5) < 0.02); hf(A, 12); assert.equal(onlemAl(D, k, iyi, A, 0).guc, 0, '24 haftada önlem söner'); hf(A, 100); assert.equal(ekolPay(k, A), 1); assert.ok(Math.abs(oturmaMotor(k.oturma, A)[A.dizilis] - EKOL_GUC) < 1e-9, 'ekolün küçük artısı');
  { const h = say(8); h.oturma = JSON.parse(JSON.stringify(k.oturma)); h.oturma.ek = { ...h.oturma.ek, n: h.oturma.ek.n * 0.1 }; const x = onlemAl(D, h, iyi, A, -12); assert.ok(x.etkisiz && x.kadro, 'kadro söndürdü'); const y = okumaSatir(x, A, -12)[0][1]; assert.ok(/kadromuz onlardan güçlü/.test(y) && !/ezbere/.test(y), y); }   // sebep doğru söylenir
  const o2 = onlemAl(D, k, iyi, A, 5); assert.ok(o2.etkisiz && o2.guc === 0 && !o2.kadro); const sat = okumaSatir(o2, A, 5); assert.equal(sat.length, 1); assert.ok(sat[0][0] === '+' && /bozamıyorlar/.test(sat[0][1])); DILK.en = true; assert.ok(/cannot break our game/.test(okumaSatir(o2, A, 5)[0][1])); DILK.en = false;
  { const M = kur(onlemMotor(o2)); M.sonucaGit(); const z = cozumle(M.sonuc(), 0); assert.ok(z.some(q => q.y === '+' && /bozamadı/.test(q.tr)), JSON.stringify(z)); }
  const B = { ...A, dizilis: A.dizilis === '3-5-2' ? '5-3-2' : '3-5-2' }; hf(B, 3); assert.equal(ekolPay(k, B), 0); assert.ok(ekolPay(k, A) > 0.85, 'kısa deneme ekolü silmez'); hf(B, 40); assert.equal(k.oturma.ek.dz, B.dizilis); assert.ok(ekolPay(k, A) === 0);
  k.oturma.kapali = 1; assert.equal(onlemAl(D, k, iyi, A, 0), null, 'alışkanlık kapalıysa önlem de yok'); }
{ const k = { kulup: L[1], gecmis: [{ kid: L[1] }, { kid: L[1] }, { kid: L[2] }] }; oturmaAl(k, A); assert.equal(Math.round(ekolPay(k, A) * EKOL_TAM), 80, 'eski kayıtta kulüpteki sezonlar sayılır'); assert.deepEqual(JSON.parse(JSON.stringify(k.oturma.ek)), k.oturma.ek); }
// güncelleme yeni diziliş denenirken gelirse geçmiş sezonlar kaybolmaz: hangi diziliş oturursa ona bir kez yazılır
for (const don of [false, true]) { const B = { ...A, dizilis: A.dizilis === '3-5-2' ? '5-3-2' : '3-5-2' }, k = { kulup: L[1], gecmis: [{ kid: L[1] }, { kid: L[1] }], oturma: { kulup: L[1], d: { [A.dizilis]: 100 }, s: oturmaAl({ kulup: L[1] }, A).s } }, son = don ? A : B;
  assert.equal(ekolPay(k, B), 0); k.oturma = JSON.parse(JSON.stringify(k.oturma)); for (let i = 0; i < 9; i++) haftalikOturma(k, son); const n = Math.round(ekolPay(k, son) * EKOL_TAM); assert.ok(n >= 80 && n <= 90, `geçmiş sezonlar oturunca sayılır (${n})`); assert.equal(k.oturma.ek.bek, undefined, 'bir kez'); }
// Emre'nin düzenine yakın: tek 4-3-3, iki yönlü orta sahalar, önde kalan üç hücumcu; maç planı ile rakip önlemi aynı maçta. Plan zihniyeti değiştirince önlem düşer, taktiğe dönünce yeniden işler, geri alınca iz kalmaz
{ const kd = D.kulupler[L[1]].oyuncular.map(x => D.oyuncular[x]), t = { ...A, ...asistanKur(kd, '4-3-3'), dizilis: '4-3-3' }, rol = {}, talimat = {}; t.ilk11.forEach((id, i) => { const y = DIZILIS['4-3-3'][i][0]; if (D.oyuncular[id].mevki === 'MOS') rol[id] = 'b2b'; if (['MOS', 'DOS', 'SĞK', 'SLK', 'SF'].includes(y)) talimat[id] = { ileri: 1 }; });
  const k = { kulup: L[1] }, T = { ...t, rol, talimat }; for (let i = 0; i < 6; i++) izYaz(k, T, 0, null); const on2 = onlemMotor(onlemAl(D, k, iyi, T, 0)); assert.equal(on2.dz, '4-3-3');
  const plan = { onde: { dk: 60, is: 'savunma' }, geride: { dk: 60, is: 'hucum' }, sonra: { dk: 85, is: '' } }, yap = p => { const M = motorKur({ takimlar: [P(T, { plan: p }), P(rakipTaktik(D, iyi), { onlem: on2 })], rnd: rng(21) }); M.devreBekle = false; M.adlar('A', 'B'); M.benim = 0; M.baslat(0); return M; }, git = (M, dk) => { let i = 0; while (M.clock < dk * 60 && !M.bitti && i++ < 3e5) { if (M.devreArasi) M.devreDevam(); M.adim(1 / 30); } };
  const M = yap(plan); git(M, 58); const rk = M.players.filter(p => p.team === 1 && !p.gk), ort = () => rk.reduce((x, p) => x + p.a.kap, 0), once = ort(), say = rk.length; M.skor[0] = M.skor[1] + 2; git(M, 62); assert.equal(M.T[0].zihniyet, 'savunma'); assert.equal(M.dz[0], '4-3-3');
  if (rk.every(p => M.players.includes(p) && p.girdi == null)) assert.ok(Math.abs(once - ort() - on2.guc * say) < 1e-6, 'plan zihniyeti değiştirince önlem boşa çıkar');
  M.planGeri(0); assert.equal(M.T[0].zihniyet, 'dengeli'); git(M, 64); M.sonucaGit(); assert.ok(M.bitti && M.sonuc().skor.every(Number.isFinite)); const s = cozumle(M.sonuc(), 0); assert.ok(s.every(x => !/undefined|NaN/.test(x.tr + x.en))); }
assert.ok(OKUR.every(x => !x.guc || x.guc <= 0.1)); console.log('rakip okuması testi tamam ·', [0, 1, 2].map(i => sev(i).length).join('/'), 'zayıf/orta/iyi');
