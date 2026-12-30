/* Ev sahibi avantajı: seyirci, stat ve iç saha formundan gelir; tarafsız sahada yoktur; motora iki takım için ters yönde girer; özet sonuçla çelişmez */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { evAvantaj, evUygula, icSahaFormu, EV_GUC, DEP_GUC } from '../src/core/evsahibi.js';
import { rakipTaktik } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { cozumle, raporOku } from '../src/mac/cozumleme.js';
import { raporKur } from '../src/core/sezon.js';
import * as MT from '../src/core/millitakim.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, f = { kupa: null };
const hep = L.map(k => evAvantaj(D, null, k, f)); for (const a of hep) assert.ok(a.k >= 0.5 && a.k <= 1.35 && a.seyirci > 0 && a.doluluk > 0 && a.doluluk <= 100);
const o = hep.reduce((s, a) => s + a.k, 0) / hep.length; assert.ok(o > 0.85 && o < 1.15, 'ortalama tribün 1 dolayında: ' + o);
{ const K = D.kulupler[L[0]], e = K.stad.kapasite; K.stad.kapasite = 60000; const b = evAvantaj(D, null, L[0], f).k; K.stad.kapasite = 6000; const c = evAvantaj(D, null, L[0], f).k; K.stad.kapasite = e; assert.ok(b > c + 0.1, 'büyük stat daha çok iter');
  const kar = x => ({ kulup: L[0], bilet: x }); assert.ok(evAvantaj(D, kar('halk'), L[0], f).k > evAvantaj(D, kar('cok'), L[0], f).k, 'pahalı bilet tribünü boşaltır'); }
const sz = r => ({ maclar: Array.from({ length: 5 }, (_, i) => ({ ev: L[0], dep: L[1], zaman: '2026-09-0' + (i + 1), s: r })) });
assert.equal(icSahaFormu(sz([2, 0]), L[0]), 1); assert.equal(icSahaFormu({ maclar: sz([2, 0]).maclar.slice(3) }, L[0]), null); assert.ok(evAvantaj(D, { sezon: sz([2, 0]) }, L[0], f).k > evAvantaj(D, { sezon: sz([0, 2]) }, L[0], f).k + 0.2, 'iç saha formu');
assert.equal(evAvantaj(D, null, L[0], { asama: 'final' }), null, 'final tarafsız sahada'); assert.ok(evAvantaj(D, null, L[0], { asama: 'final', ayak: 1 })); assert.ok(evAvantaj(D, null, L[0]).k < evAvantaj(D, null, L[0], f).k * 0.6, 'hazırlık maçında yarım');
const P = id => { const t = rakipTaktik(D, id); return { ...t, xi: t.ilk11.map(x => D.oyuncular[x]), yedek: [], gorev: {} }; };
{ const a = hep[0], T = evUygula([P(L[0]), P(L[1])], a), M = motorKur({ takimlar: T, rnd: rng(5) }), N = motorKur({ takimlar: [P(L[0]), P(L[1])], rnd: rng(5) }); const fk = t => M.players.find(p => p.team === t).a.pas - N.players.find(p => p.team === t).a.pas;
  assert.ok(Math.abs(fk(0) - EV_GUC * a.k) < 1e-9 && Math.abs(fk(1) + DEP_GUC * a.k) < 1e-9); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); const s = M.sonuc(); assert.deepEqual(s.ev, { k: a.k, n: a.seyirci, d: a.doluluk }); assert.deepEqual(raporOku({ s: s.skor, goller: s.goller }, raporKur(s)).ev, s.ev);
  N.adlar('A', 'B'); N.baslat(0); N.sonucaGit(); assert.equal(N.sonuc().ev, undefined); assert.equal(raporKur(N.sonuc()).i.ev, undefined); }
const S = (skor, xg) => ({ skor, xg, topla: [50, 50], sut: [9, 9], isabet: [4, 4], goller: [], kirmizi: [0, 0], ev: { k: 1.1, n: 38000, d: 82 } }), bul = (s, t, x) => cozumle(s, t, x).filter(z => /38[.,]000/.test(z.tr + z.en));
assert.match(bul(S([2, 0], [2, 1]), 0)[0].tr, /tribünün desteği arkamızdaydı \(38\.000 kişi, doluluk %82\)/); assert.match(bul(S([2, 0], [2, 1]), 1)[0].en, /crowd was behind them \(38,000/); assert.match(bul(S([0, 1], [1, 2]), 1)[0].tr, /Deplasmanda.*kazandık/); assert.equal(bul(S([0, 1], [1, 2]), 0).length, 0, 'evde kaybedince tribün övülmez'); assert.equal(bul(S([2, 0], [2, 1]), 0, { devre: true }).length, 0);
// ölçülmüş güç (1752 maçta ev %46,6): sayı değişirse yeniden ölçülmeden geçmez
assert.ok(EV_GUC >= 0.05 && EV_GUC <= 0.06 && DEP_GUC >= 0.03 && DEP_GUC <= 0.04, 'ev avantajının gücü ölçülen aralıkta');
// milli maç: tarafsız sahada kimseye avantaj yok, kendi evinde ev sahibine, deplasmanda rakibe
{ const S = { D, kariyer: { kulup: L[0], gun: '2026-08-01', itibar: 60, sezon: { yil: 2026 } } }; MT.goreveBasla(S, 'TR', S.kariyer.gun); const x = { ...S.kariyer.milli.maclar[0] }, ev = y => MT.macHazirla(S, { ...x, ...y }).takimlar.map(t => t.ev?.g);
  assert.deepEqual(ev({ ev: true, tarafsiz: true }), [undefined, undefined], 'tarafsız saha'); assert.deepEqual(ev({ ev: true, tarafsiz: false }), [EV_GUC, -DEP_GUC]); assert.deepEqual(ev({ ev: false, tarafsiz: false }), [EV_GUC, -DEP_GUC]); assert.equal(MT.macHazirla(S, { ...x, ev: false, tarafsiz: false }).benIdx, 1); }
console.log('ev sahibi testi tamam · ortalama', o.toFixed(2));
