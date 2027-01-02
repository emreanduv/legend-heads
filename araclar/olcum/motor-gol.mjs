// motor-gol.mjs <maç> <tohum> [src] [dizilis] [lig]: goller nereden geliyor? Ligi gerçek motorda oynatır (eksiksiz lig = 1 sezon), sayıları tek JSON satırı yazar. kaynak: 0 açık oyun, 1 korner ortasına kafa, 2 korner sonrası, 3 seken topa kafa
const [,, N = '306', tohum = '1', SRC = '../../src', DZ = '', LIG = 'tr'] = process.argv, u = p => import(new URL(SRC + '/' + p, import.meta.url));
const T = await u('core/taktik.js'), DU = await u('core/dunya.js'), M = await u('mac/motor.js'), { rng } = await u('core/rng.js');
const D = DU.dunyaUret(20261023, (await u('data/turetilmis.js')).default), lig = D.ligler[LIG].kulupler, rnd = rng(+tohum * 7919);
const tak = {}, guc = {};
for (const id of lig) { for (const i of D.kulupler[id].oyuncular) { const o = D.oyuncular[i]; delete o.sakat; delete o.ceza; delete o.milliTurnuva; o.kondisyon = 100; }
  let t = T.rakipTaktik(D, id); if (DZ) { const y = T.asistanKur(D.kulupler[id].oyuncular.map(i => D.oyuncular[i]), DZ); t = { ...t, ...y, ...T.gorevSec(y.ilk11.map(i => D.oyuncular[i])) }; }
  tak[id] = t; guc[id] = t.ilk11.reduce((a, i) => a + D.oyuncular[i].ca, 0) / 11; }
const paket = id => { const t = tak[id]; return { xi: t.ilk11.map(i => D.oyuncular[i]), dizilis: t.dizilis, yedek: t.yedek.map(i => D.oyuncular[i]), gorev: { kaptan: t.kaptan, penalti: t.penalti, korner: t.korner, serbest: t.serbest }, zihniyet: t.zihniyet, pres: t.pres, oyun: t.oyun }; };
const es = []; for (const a of lig) for (const b of lig) if (a !== b) es.push([a, b]);
for (let i = es.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [es[i], es[j]] = [es[j], es[i]]; }
const S = { mac: 0, gol: 0, pen: 0, xg: 0, kor: 0, x: 0, f3: 0, f5: 0, xg4: 0, sut: [0, 0, 0, 0], sutK: 0, golK: 0, golS: [0, 0, 0, 0], xgK: 0, xgA: 0, asist: 0, asistK: 0, uzak: 0, golUzak: 0, isabet: 0, mevki: {}, asMevki: {}, pas: 0, faul: 0, sifirSut: 0, kuvF: 0 };
const G = {}, As = {}, P = {}; for (const id of lig) P[id] = 0;
const mv = o => o.mevki === 'KL' ? 'KL' : o.mevki === 'STP' ? 'STP' : /B$/.test(o.mevki) ? 'BEK' : /OS$|O$/.test(o.mevki) ? 'ORTA' : 'HUCUM';
for (let n = 0; n < +N; n++) { const [a, b] = es[n % es.length], x = paket(a), y = paket(b); x.ev = { k: 1, g: 0.055 }; y.ev = { g: -0.035 };
  const m = M.motorKur({ takimlar: [x, y], rnd }); m.adlar?.('a', 'b'); m.baslat(0); m.sonucaGit(); const [g0, g1] = m.skor, I = m.istat, f = Math.abs(g0 - g1), ky = I.dbg.kaynak || [];
  S.mac++; S.gol += g0 + g1; S.xg += I.xg[0] + I.xg[1]; S.kor += I.korner[0] + I.korner[1]; S.x += !f; S.f3 += f >= 3; S.f5 += f >= 5; S.xg4 += (I.xg[0] >= 4) + (I.xg[1] >= 4); S.isabet += I.isabet[0] + I.isabet[1]; S.pas += I.pas[0] + I.pas[1]; S.sifirSut += (I.sut[0] === 0) + (I.sut[1] === 0);
  P[a] += g0 > g1 ? 3 : f ? 0 : 1; P[b] += g1 > g0 ? 3 : f ? 0 : 1;
  I.sutlar.forEach((s, i) => { const k = ky[i]; if (k == null) { S.pen++; return; } S.sut[k]++; const gol = s[4] === 2; if (s[5]) { S.sutK++; S.golK += gol; S.xgK += s[3]; } else { S.xgA += s[3]; if (Math.hypot(105 - s[1], 34 - s[2]) > 20) { S.uzak++; S.golUzak += gol; } } if (gol) { S.golS[k]++; } });
  for (const g of m.goller) { const o = g.id && D.oyuncular[g.id], q = g.aid && D.oyuncular[g.aid]; if (o && !g.kk) { S.mevki[mv(o)] = (S.mevki[mv(o)] || 0) + 1; G[o.id] = (G[o.id] || 0) + 1; } if (q) { S.asist++; S.asMevki[mv(q)] = (S.asMevki[mv(q)] || 0) + 1; As[q.id] = (As[q.id] || 0) + 1; } } }
const enCok = (H, k) => lig.map(id => Math.max(0, ...D.kulupler[id].oyuncular.filter(i => k(mv(D.oyuncular[i]))).map(i => H[i] || 0)));
console.log(JSON.stringify({ ...S, stpGol: enCok(G, v => v === 'STP'), savAs: enCok(As, v => v === 'STP' || v === 'BEK'), enGol: Math.max(...Object.values(G)), enAs: Math.max(0, ...Object.values(As)), puan: lig.map(id => [Math.round(guc[id] * 10) / 10, P[id]]) }));
