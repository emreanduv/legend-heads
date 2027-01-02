/* Çift dokunuş kuralı: serbest vuruş, korner, taç, aut atışı, santra ve penaltıyı kullanan, başka oyuncu dokunmadan topa ikinci kez dokunamaz. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler;
const P = id => { const t = rakipTaktik(D, id); return { ...t, xi: t.ilk11.map(i => D.oyuncular[i]), yedek: t.yedek.map(i => D.oyuncular[i]), gorev: {} }; };
const kur = s => { const M = motorKur({ takimlar: [P(L[s % L.length]), P(L[(s + 5) % L.length])], rnd: rng(900 + s) }); M.adlar('A', 'B'); M.devreBekle = false; M.baslat(0); return M; };
const ADIM = 1 / 60, uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* kullanış: vuruştan sonra topun sahibi, yeni uçuşun sahibi ya da topla yürüyen yine kullanan ise kural çiğnenmiştir. Kural motorun kendi işaretinden değil, olan bitenden okunur */
function izle(M, k, tip, ihlal) {
  const yer = { x: M.ball.x, y: M.ball.y }; let ucus = M.ucus?.from === k ? M.ucus : null, cikti = !!ucus;
  for (let n = 0; n < 60 * 20 && !M.bitti; n++) {
    M.adim(ADIM);
    if (M.duran || M.bekle || M.son !== k) return true;            // oyun durdu ya da başkası dokundu
    if (M.ucus?.from === k) { if (ucus && M.ucus !== ucus) ihlal.push(`${tip}: ikinci vuruş`); ucus = M.ucus; cikti = true; if (ihlal.length) return true; }
    else if (M.poss === k) { if (cikti) { ihlal.push(`${tip}: topu geri aldı`); return true; } if (uzak(M.ball, yer) > 1.5) { ihlal.push(`${tip}: topu sürdü`); return true; } }
  }
  return true;
}
/* 1. olağan maçlar: altı kullanışın hepsi */
const say = { santra: 0, serbest: 0, korner: 0, tac: 0, aut: 0, penalti: 0 }, ihlal = {};
for (let s = 0; s < 14; s++) {
  const M = kur(s); let once = M.duran, bek = false, ilk = true, n = 0;
  while (!M.bitti && n++ < 2e5) {
    let tip = null;
    if (ilk) { tip = 'santra'; ilk = false; } else { once = M.duran; bek = !!M.bekle; M.adim(ADIM); if (once && !M.duran && !M.bekle && M.son) tip = once.tip; else if (bek && !M.bekle && !M.duran && M.poss && Math.hypot(M.ball.x - 52.5, M.ball.y - 34) < 1) tip = 'santra'; }
    if (!tip || !(tip in say)) continue;
    const k = M.poss || M.ucus?.from; if (!k) continue;             // korner kalabalıkta hemen temas gördü
    say[tip]++; const x = []; izle(M, k, tip, x); if (x.length) (ihlal[tip] ||= []).push(...x);
  }
}
console.log('kullanış', say, 'ihlal', Object.fromEntries(Object.entries(ihlal).map(([k, v]) => [k, v.length])));
assert.deepEqual(ihlal, {});
for (const t of ['santra', 'serbest', 'korner', 'tac', 'aut']) assert.ok(say[t] >= 10, `${t} yeterince görülmedi: ${say[t]}`);

/* 2. kurulmuş durum: top kullananın ayağına geri gelir, yakında kimse yoktur. Penaltıda top direkten döner; kullanan dokunmaz, başka oyuncu gelince oyun sürer */
const DONUS = { santra: [52.5, 34], serbest: [70, 30], korner: [104.5, 0.5], tac: [60, 0.3], aut: [5.5, 34], penalti: [94, 34] };
for (const tip of Object.keys(DONUS)) for (let s = 0; s < 6; s++) {
  const M = kur(40 + s); for (let i = 0; i < 200; i++) M.adim(ADIM);
  const sag = M.sagaMi(0), [dx, dy] = DONUS[tip], x = sag ? dx : 105 - dx, y = sag ? dy : 68 - dy, q0 = M.players.filter(p => p.team === 0), k = tip === 'aut' ? q0.find(p => p.gk) : q0.find(p => p.rol === 'SF');
  if (tip === 'santra') M.baslat(0);
  else { M.bekle = null; M.poss = null; M.ucus = null; Object.assign(M.ball, { x, y, z: 0, vx: 0, vy: 0, vz: 0 }); k.x = x - (sag ? 0.5 : -0.5); k.y = y; M.duran = { tip, takim: 0, x, y, uygulayan: k, sure: 0 }; }
  let n = 0, kim; while (n++ < 900 && !(M.ucus && !M.duran)) M.adim(ADIM);
  kim = M.ucus?.from; assert.ok(kim, `${tip}: vuruş yapılmadı`);
  if (tip === 'penalti') { assert.equal(M.ucus.tip, 'sut'); assert.ok(M.ucus.penalti); }
  for (const p of M.players) if (p !== kim) { p.x = kim.x > 52.5 ? 20 + (p.y % 8) : 85 - (p.y % 8); p.vx = p.vy = 0; }   // herkes uzakta
  const onde = sag ? 1 : -1; Object.assign(M.ball, { x: Math.min(103, Math.max(2, kim.x + onde * 4)), y: Math.min(65, Math.max(3, kim.y)), z: 0, vx: -onde * 4, vy: 0, vz: 0 }); M.ucus = null; kim.kc = 0;
  let ikinci = false; for (n = 0; n < 60 * 15 && M.son === kim && !M.duran && !M.bekle; n++) { M.adim(ADIM); if (M.son === kim && (M.poss === kim || M.ucus?.from === kim)) { ikinci = true; break; } }
  assert.ok(!ikinci, `${tip}: kullanan dönen topa ikinci kez dokundu`); assert.ok(n < 60 * 15, `${tip}: top ortada kaldı, kimse gelmedi`);
  assert.equal(M.goller.length, 0);
}
console.log('çift dokunuş testi tamam');
