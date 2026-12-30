/* Maç planı: kural seçimi, motorun uygulaması, yardımcıya önceliği, geri alma; plan yokken maç birebir aynı. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik } from '../src/core/taktik.js';
import { planAl, planYaz, planMotor, kuralBul, planiVar, taktikOzu, ikinciCalisilir } from '../src/core/macPlani.js';
import { oneriler } from '../src/mac/yardimci.js';
import { motorKur } from '../src/mac/motor.js';
import { DILK } from '../src/core/metin.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, A = rakipTaktik(D, L[1]), R = rakipTaktik(D, L[6]);
// kayıt: kapalı başlar, bozuk değer düzelir
const kar = {}; assert.equal(planAl(kar, A).acik, false); assert.equal(planMotor(kar, A), null); planYaz(kar, A, 'acik'); planYaz(kar, A, 'onde:dk', '70'); planYaz(kar, A, 'onde:is', 'iki'); planYaz(kar, A, 'iki:dizilis', '5-4-1');
assert.deepEqual([kar.plan.acik, kar.plan.onde, kar.plan.iki.dizilis], [true, { dk: 70, is: 'iki' }, '5-4-1']); assert.equal(ikinciCalisilir(kar, A).dizilis, '5-4-1');
{ const k = { plan: { acik: true, onde: { dk: 71, is: 'x' }, iki: { dizilis: '9-9', pres: 3 } } }, p = planAl(k, A); assert.deepEqual([p.onde.dk, p.onde.is, p.iki.dizilis, p.iki.pres], [75, 'savunma', A.dizilis, 'orta']); }
planYaz(kar, A, 'iki', { ...taktikOzu(A), dizilis: '5-4-1', zihniyet: 'savunma', oyun: null }); assert.deepEqual(planMotor(kar, A, 10).iki.oyun, { pas: 1, tempo: -1 }, 'otomatik talimat rakibe göre');
// kural seçimi
const p = { onde: { dk: 70, is: 'savunma' }, geride: { dk: 60, is: 'hucum' }, sonra: { dk: 80, is: 'dengeli' } };
assert.deepEqual([[1, 69], [1, 70], [-1, 60], [0, 79], [0, 80], [1, 85]].map(x => kuralBul(p, ...x)), [null, 'onde', 'geride', null, 'sonra', 'onde']); const p2 = { ...p, sonra: { dk: 80, is: '' } }; assert.deepEqual([planiVar(p2, 0), planiVar(p2, 1), planiVar(p, 0), planiVar(null, 1)], [false, true, true, false]);
// motor
const P = (t, x) => ({ ...t, xi: t.ilk11.map(k => D.oyuncular[k]), yedek: t.yedek.map(k => D.oyuncular[k]), gorev: {}, ...x }), kur = (plan, s = 11) => { const M = motorKur({ takimlar: [P(A, { plan }), P(R)], rnd: rng(s) }); M.devreBekle = false; M.adlar('A', 'B'); M.benim = 0; M.baslat(0); return M; };
{ const a = kur(undefined), b = kur(null); a.sonucaGit(); b.sonucaGit(); assert.deepEqual(a.sonuc(), b.sonuc()); }
const adim = (M, dk) => { let i = 0; while (Math.floor(M.clock / 60) < dk && !M.bitti && i++ < 3e5) { if (M.devreArasi) M.devreDevam(); M.adim(1 / 30); } };
const M = kur(planMotor(kar, A)), ilk = M.dz[0]; adim(M, 62); M.skor[0] = 3; M.skor[1] = 0; assert.equal(M.dz[0], ilk, 'dakikası gelmeden değişmez'); adim(M, 71);
assert.equal(M.dz[0], '5-4-1'); assert.equal(M.T[0].zihniyet, 'savunma'); assert.ok(M.olaylar.some(o => /Maç planı devrede · Öndeysek, \d+\. dakika: 2\. taktiğe geç \(5-4-1\)/.test(o.metin)), 'ekranda yazar');
assert.ok(!oneriler(M, 0).some(o => ['zihniyet', 'pres', 'dizilis'].includes(o.eylem[0])), 'yardımcı planla çakışmaz');
M.T[0].zihniyet = 'hucum'; adim(M, 74); assert.equal(M.T[0].zihniyet, 'hucum', 'menajerin sonraki emri ezilmez');
M.T[0].zihniyet = 'savunma'; const oncesi = [M.dz[0], M.T[0].pres, M.T[0].oyun]; M.skor[1] = 9; adim(M, 76); assert.equal(M.T[0].zihniyet, 'hucum'); assert.deepEqual([M.dz[0], M.T[0].pres, M.T[0].oyun], oncesi, 'hücum kuralı yalnız zihniyeti değiştirir'); assert.equal(M.dz[0], '5-4-1'); assert.ok(!/5-4-1/.test(M.planBilgi[0].tr), 'değişmeyen diziliş bildirimde yazmaz'); assert.equal(M.planBilgi[0].kural, 'geride', 'skor dönünce yeni kural'); assert.ok(M.planBilgi[0].en && !/[şğıİ]/.test(M.planBilgi[0].en));
M.planGeri(0); assert.equal(M.planVar(0), false); const dz = M.dz[0]; M.skor[0] = 20; adim(M, 80); assert.equal(M.dz[0], dz, 'bırakılan plan geri gelmez');
// geri alma: plandan sonra elle değişen alan kalır, planın bıraktıkları geri döner
{ const G = kur(planMotor(kar, A)); adim(G, 62); const o = { zihniyet: G.T[0].zihniyet, pres: G.T[0].pres, oyun: G.T[0].oyun }; G.skor[0] = 9; adim(G, 71); assert.equal(G.dz[0], '5-4-1'); G.T[0].pres = 'yuksek'; G.planGeri(0);
  assert.deepEqual([G.dz[0], G.T[0].zihniyet, G.T[0].oyun, G.T[0].pres], [ilk, o.zihniyet, o.oyun, 'yuksek']); }
{ const G = kur(planMotor(kar, A)); adim(G, 62); G.skor[0] = 9; adim(G, 71); G.dizilisDegis(0, '3-5-2'); G.planGeri(0); assert.equal(G.dz[0], '3-5-2', 'elle seçilen diziliş kalır'); assert.equal(G.T[0].zihniyet, 'dengeli'); }
// planın kapsadığı skorda otomatik asistan taktiğe karışmaz: aynı maçta plan yokken karışır (dakikası gelmemiş kural da sayılır)
{ const as = plan => { let n = 0; for (const s of [31, 32, 33]) { const N = kur(plan, s); N.asistan[0] = N.asistanTaktik[0] = true; adim(N, 57); N.skor[0] = 0; N.skor[1] = 4; adim(N, 84); n += N.dzSay[0]; } return n; };
  const gec = { onde: { dk: 85, is: '' }, geride: { dk: 85, is: 'hucum' }, sonra: { dk: 85, is: '' } }; assert.ok(as(null) > 0, 'plansız asistan dizilişi değiştirir'); assert.equal(as(gec), 0, 'planlı skorda asistan susar'); assert.ok(as({ ...gec, geride: gec.onde, onde: gec.geride }) > 0, 'planın kapsamadığı skorda asistan çalışır'); }
// asistan açıkken de plan önce gelir; sona sarılan maçta da çalışır
{ const N = kur({ ...p, onde: { dk: 46, is: 'hucum' }, geride: { dk: 46, is: 'hucum' }, sonra: { dk: 46, is: 'hucum' } }, 21); N.asistan[0] = true; N.sonucaGit(); assert.equal(N.dz[0], A.dizilis); assert.equal(N.T[0].zihniyet, 'hucum'); assert.equal(N.dzSay[0], 0); }
DILK.en = false; console.log('maç planı testi tamam');
