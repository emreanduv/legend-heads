// motor-lig.mjs <dünya> <kol> <tekrar> <tohum> [src]: ligi gerçek motorda baştan sona oynatır, JSON satırı yazar. dünya: yeni-tr, yeni-en… ya da DOK klasöründeki kayıt dökümü. kol: taban duz evsiz oyunsuz yedeksiz dz433 dz442
import fs from 'node:fs';
const [,, dunya, kol, N, tohum, SRC = '../../src'] = process.argv, u = p => import(new URL(SRC + '/' + p, import.meta.url));
const T = await u('core/taktik.js'), DU = await u('core/dunya.js'), M = await u('mac/motor.js'), OZ = await u('data/ozellikler.js');
let s = (+tohum * 2654435761) >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let D, lig;
if (dunya.startsWith('yeni-')) { D = DU.dunyaUret(20261023, (await u('data/turetilmis.js')).default); lig = D.ligler[dunya.slice(5)].kulupler; }
else { D = JSON.parse(fs.readFileSync(new URL(`${process.env.DOK || './'}${dunya}.json`, import.meta.url))); lig = Object.keys(D.kulupler); D.ligler = {}; }
for (const id of lig) for (const i of D.kulupler[id].oyuncular) { const o = D.oyuncular[i]; delete o.sakat; delete o.ceza; delete o.milliTurnuva; o.kondisyon = 100; }
// kollar
if (kol === 'duz') for (const id of lig) for (const i of D.kulupler[id].oyuncular) { const o = D.oyuncular[i]; const v = Math.max(1, Math.min(20, o.ca * 0.085 / 1.04 + 3)); for (const k in o.oz) if (o.mevki === 'KL' || !OZ.KALECI_OZ.includes(k)) o.oz[k] = v; }
const guc = {}, tak = {};
for (const id of lig) { let t = T.rakipTaktik(D, id); if (kol === 'dz433' || kol === 'dz442') { const y = T.asistanKur(D.kulupler[id].oyuncular.map(i => D.oyuncular[i]), kol === 'dz433' ? '4-3-3' : '4-4-2'); t = { ...t, ...y, ...T.gorevSec(y.ilk11.map(i => D.oyuncular[i])), rol: {} }; }
  tak[id] = t; guc[id] = t.ilk11.reduce((a, i) => a + D.oyuncular[i].ca, 0) / 11; }
const paket = (id, r) => { const t = tak[id]; return { xi: t.ilk11.map(i => D.oyuncular[i]), dizilis: t.dizilis, yedek: t.yedek.map(i => D.oyuncular[i]), gorev: { kaptan: t.kaptan, penalti: t.penalti, korner: t.korner, serbest: t.serbest }, zihniyet: t.zihniyet, pres: t.pres, talimat: {}, rol: t.rol || {}, duran: t.duran || null, oyun: kol === 'oyunsuz' ? undefined : T.oyunAl(t, guc[r] - guc[id]), ozel: {}, yardimci: D.kulupler[id].ekip?.yardimci ?? 10 }; };
for (let n = 0; n < +N; n++) { const R = []; for (const a of lig) for (const b of lig) { if (a === b) continue;
  const x = paket(a, b), y = paket(b, a); if (kol !== 'evsiz') { x.ev = { k: 1, g: 0.055 }; y.ev = { g: -0.035 }; }
  if (kol === 'yedeksiz') { x.yedek = []; y.yedek = []; }
  const m = M.motorKur({ takimlar: [x, y], rnd }); m.adlar?.('a', 'b'); m.baslat(0); m.sonucaGit(); const q = m.sonuc(); R.push([a, b, q.skor[0], q.skor[1], +q.xg[0].toFixed(2), +q.xg[1].toFixed(2), q.sut[0], q.sut[1], q.isabet[0], q.isabet[1], Math.round(q.topla[0])]); }
  console.log(JSON.stringify({ dunya, kol, tohum: +tohum + n, guc, R })); }
