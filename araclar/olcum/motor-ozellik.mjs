// motor-ozellik.mjs <kol> <maç> <tohum>: birbirinin aynı iki takım, birinde tek özellik ya da hat artar. kol: yok · oz:pas:5 · hat:D:2 (K D O F hep)
const [,, kol, N, tohum] = process.argv, u = p => import(new URL('../../src/' + p, import.meta.url));
const T = await u('core/taktik.js'), DU = await u('core/dunya.js'), M = await u('mac/motor.js'), OZ = await u('data/ozellikler.js');
let s = (+tohum * 2654435761) >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const D = DU.dunyaUret(20261023, (await u('data/turetilmis.js')).default), L = D.ligler.tr.kulupler.map(i => [i, DU.kulupGucu(D, i)]).sort((a, b) => b[1] - a[1]), id = L[Math.floor(L.length / 2)][0];
const O = D.kulupler[id].oyuncular.map(i => D.oyuncular[i]); for (const o of O) { delete o.sakat; delete o.ceza; o.kondisyon = 100; }
const dz = '4-3-3', y = T.asistanKur(O, dz), g = T.gorevSec(y.ilk11.map(i => D.oyuncular[i]));
const H = { K: ['KL'], D: ['SĞB', 'SLB', 'STP'], O: ['DOS', 'MOS', 'OOS', 'SĞO', 'SLO'], F: ['SF', 'SĞK', 'SLK'] };
const kopya = (o, yer, f) => { const c = structuredClone(o); if (f) f(c, yer); c.ca = DU.yetenekHesapla(c.oz, c.mevki); return c; };
const [ne, ar, mik] = kol.split(':'), d = +(mik ?? 2);
const f = ne === 'oz' ? (c, yer) => { if (OZ.KALECI_OZ.includes(ar) && c.mevki !== 'KL') return; c.oz[ar] = Math.min(20, c.oz[ar] + d); } : ne === 'hat' ? (c, yer) => { if (ar === 'hep' || H[ar].includes(yer)) for (const k in c.oz) if (c.mevki === 'KL' || !OZ.KALECI_OZ.includes(k)) c.oz[k] = Math.min(20, c.oz[k] + d); } : null;
const kur = h => { const yer = T.DIZILIS[dz].map(x => x[0]), on = h ? '_b' : '_a'; const xi = y.ilk11.map((i, n) => { const c = kopya(D.oyuncular[i], yer[n], h && f); c.id += on; return c; }), yd = y.yedek.map(i => { const c = kopya(D.oyuncular[i], D.oyuncular[i].mevki, h && f); c.id += on; return c; }); const q = {}; for (const k in g) q[k] = typeof g[k] === 'string' ? g[k] + on : g[k]; return { xi, dizilis: dz, yedek: yd, gorev: q, zihniyet: 'dengeli', pres: 'orta', talimat: {}, rol: {} }; };
let gf = 0, ga = 0, p = 0, pr = 0, xf = 0, xa = 0, k2 = 0, sf = 0, sa = 0; const n = +N; const ca = x => x.xi.reduce((a, o) => a + o.ca, 0) / 11; const dca = ca(kur(true)) - ca(kur(false));
for (let i = 0; i < n; i++) { const e = i % 2, a = kur(true), b = kur(false), m = M.motorKur({ takimlar: e ? [b, a] : [a, b], rnd }); m.adlar?.('a', 'b'); m.baslat(0); m.sonucaGit(); const q = m.sonuc(), A = q.skor[e], B = q.skor[1 - e]; gf += A; ga += B; k2 += (A - B) ** 2; p += A > B ? 3 : A === B ? 1 : 0; pr += B > A ? 3 : A === B ? 1 : 0; xf += q.xg[e]; xa += q.xg[1 - e]; sf += q.sut[e]; sa += q.sut[1 - e]; }
console.log(JSON.stringify({ kol, n, dca: +dca.toFixed(2), gf, ga, k2, p, pr, xf: +xf.toFixed(1), xa: +xa.toFixed(1), sf, sa }));
