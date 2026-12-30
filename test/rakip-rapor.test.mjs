/* Rakip raporu: tutarlı, iki dilli, uygulanınca yalnız takım/rakip talimatı değişir, maçtan sonra menajerin kendi talimatı döner.
   Önerinin işe yaradığı da ölçülür (sayı verilirse o kadar maç; varsayılan kısa koşu yalnız belirgin zararı yakalar). */
import assert from 'node:assert';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { rakipTaktik, taktikHazirla, oyunOner, oyunAl } from '../src/core/taktik.js';
import { hocaTaktik } from '../src/core/hocalar.js';
import { rakipRapor, karsilikUygula, karsilikGeri, karsilikVar, macTaktigi } from '../src/core/rakipRapor.js';
import { DILK } from '../src/core/metin.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = [...D.ligler.tr.kulupler, ...D.ligler.it.kulupler], B = {}, al = k => B[k] ||= rakipTaktik(D, k), f = (a, b) => kulupGucu(D, b, true) - kulupGucu(D, a, true);
const yan = new Set(), oneri = new Set();
for (let i = 0; i < 24; i++) { const a = L[i], b = L[(i * 7 + 3) % L.length]; if (a === b) continue; const F = f(a, b), rt = hocaTaktik(D, {}, b, al(b), F), kar = { kulup: a, sezon: { gol: {}, asist: {} } }, g = D.oyuncular[rt.ilk11.at(-1)]; kar.sezon.gol[g.id] = 9;
  DILK.en = false; const R = rakipRapor(D, kar, al(a), rt, F), R2 = rakipRapor(D, kar, al(a), rt, F); assert.deepEqual(R, R2, 'aynı maçta aynı rapor'); DILK.en = true; const E = rakipRapor(D, kar, al(a), rt, F); DILK.en = false;
  yan.add(R.zayif.b); R.oneri.neden.forEach(x => oneri.add(x.replace(/^\S+ (yakından|topla)/, '$1')));
  assert.ok(R.tehlike.length <= 3 && R.tehlike.every(x => rt.ilk11.includes(x.id) && x.neden.length), 'tehlikeli oyuncular rakibin ilk 11’inden'); assert.ok(R.tehlike.some(x => x.id === g.id && /9 gol/.test(x.neden.join())), 'golcü raporda');
  assert.ok(!/undefined|NaN|null/.test(JSON.stringify([R.not, R.tehlike.map(x => x.neden), R.oneri.neden]))); assert.ok(!/[şğı]|öne al/.test(E.oneri.neden.concat(E.not.map(x => x[1])).join(' ').replace(/\S*[şğı]\S*(?=[.:]| no time)/g, '')), 'İngilizce rapor');
  assert.equal(R.oneri.oyun.hat, 1); assert.notEqual(R.oneri.oyun.genis, F > -6 ? 1 : 2, 'ölçümde işe yaramayan öneri verilmez');
  // uygula / geri al
  const T0 = taktikHazirla(D, a, { ...al(a), oyun: { tempo: 1 }, ozel: { eski: { sert: 1 } } }), T1 = karsilikUygula(kar, T0, 'm1', R.oneri);
  assert.ok(karsilikVar(kar, 'm1') && !karsilikVar(kar, 'm2')); assert.deepEqual([T1.ilk11, T1.yedek, T1.dizilis, T1.zihniyet, T1.pres], [T0.ilk11, T0.yedek, T0.dizilis, T0.zihniyet, T0.pres], 'kadroya dokunmaz'); assert.equal(karsilikUygula(kar, T1, 'm1', R.oneri), T1, 'iki kez uygulanmaz');
  assert.deepEqual(macTaktigi(kar, T1, undefined), T0, 'hazırlık maçına taşmaz'); assert.deepEqual(macTaktigi(kar, T1, 'm2'), T0); assert.equal(macTaktigi(kar, T1, 'm1'), T1); assert.ok(karsilikVar(kar, 'm1'), 'asıl maç için durur');
  assert.deepEqual([macTaktigi({}, T1, 'm1'), macTaktigi(null, T1)], [T1, T1]);
  assert.ok(rakipRapor(D, {}, al(a), rt, F, 81).not.some(x => /kondisyon %81/.test(x[1]))); assert.ok(!R.not.some(x => /yorgun/.test(x[1])), 'dinlenmiş rakibe yorgun denmez');
  const k2 = JSON.parse(JSON.stringify(kar)), kaydet = JSON.parse(JSON.stringify(T1)); assert.deepEqual(karsilikGeri(k2, kaydet), JSON.parse(JSON.stringify(T0)), 'kayıttan sonra da geri döner'); assert.ok(!k2.karsilik);
  const el = karsilikGeri(kar, { ...T1, oyun: { hat: -1 } }); assert.deepEqual([el.oyun, el.ozel], [{ hat: -1 }, T0.ozel], 'elle değişen alan kalır'); }
assert.equal(karsilikGeri({}, 5), 5); assert.ok(yan.size >= 2 && oneri.size >= 3, 'raporlar maçtan maça değişir');
const n = +(process.argv[2] || 12), bas = +(process.argv[3] || 0); let q = [0, 0], d = [];
for (let i = bas; i < bas + n; i++) { const a = L[(i * 5 + 1) % L.length], b = L[(i * 11 + 6) % L.length]; if (a === b) continue; const F = f(a, b), rt = hocaTaktik(D, {}, b, al(b), F), R = rakipRapor(D, {}, al(a), rt, F);
  const x = [[oyunOner(F), {}], [R.oneri.oyun, R.oneri.ozel]].map(([oyun, ozel], j) => { const P = (t, o, z) => ({ ...t, xi: t.ilk11.map(k => D.oyuncular[k]), yedek: t.yedek.map(k => D.oyuncular[k]), gorev: {}, oyun: o, ozel: z }), M = motorKur({ takimlar: [P(al(a), oyun, ozel), P(rt, rt.oyun, {})], rnd: rng(70000 + i) }); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); const s = M.skor; q[j] += s[0] > s[1] ? 3 : s[0] === s[1] ? 1 : 0; return M.istat.xg[0] - M.istat.xg[1]; }); d.push(x[1] - x[0]); }
const o = d.reduce((x, y) => x + y, 0) / d.length, sh = Math.sqrt(d.reduce((x, y) => x + (y - o) ** 2, 0) / (d.length - 1) / d.length);
console.log(`öneri etkisi · ${d.length} maç · gol beklentisi farkı ${o.toFixed(2)} ± ${sh.toFixed(2)} · puan ${q.map(x => (x / d.length).toFixed(2)).join(' → ')}`);
assert.ok(o + 2.5 * sh > 0, 'öneri takımı zayıflatıyor'); console.log('rakip raporu testi tamam');
