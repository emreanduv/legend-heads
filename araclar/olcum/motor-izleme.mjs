// motor-izleme.mjs <dünya> <kol> <tekrar> <tohum> [src]: menajerin maçları farklı oynama yollarında. kol: hizli izleyrd izleel atla60 izleyrd+konus hizli+tak izleyrd+tak otur50 otur0 ekol kond85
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
const sira = [...lig].sort((a, b) => guc[b] - guc[a]), orta = sira.length >> 1, kulupler = dunya === 'Y1' ? ['tr-riz'] : [sira[0], sira[orta], sira[sira.length - 1]];
const oyna = (x, y, b) => {
  const m = M.motorKur({ takimlar: [x, y], rnd }); m.adlar?.('a', 'b'); m.menajer = b;
  const [yol, ek] = kol.split('+');
  if (ek === 'tak') m.asistanTaktik[b] = true;
  if (yol === 'hizli') { m.baslat(0); m.sonucaGit(); return m; }
  m.asistan[b] = yol !== 'izleel'; m.devreBekle = true; m.izleyici = true; m.yonetici = b; m.benim = -1; m.baslat(0);
  let n = 0, ara = 0;
  while (!m.bitti && n++ < 2e6) {
    if (yol === 'atla60' && m.clock >= 3600) { m.devreBekle = false; m.izleyici = false; m.atlandi = true; m.devreDevam(); while (!m.bitti && n++ < 2e6) m.adim(1 / 60); break; }
    m.adim(1 / 60);
    if (m.devreArasi && ++ara > 60) { ara = 0; if (ek === 'konus' && !m.konusuldu?.[b]) { const f = m.skor[b] - m.skor[1 - b]; m.devreKonusma(b, f > 0 ? 'ovgu' : 'elestiri'); } m.devreDevam(); }
  }
  return m;
};
const EK = { otur50: { otur: -0.05 }, otur0: { otur: -0.1 }, ekol: { otur: 0.03 }, kond85: { kond: 85 } }[kol];
const S = {}; for (const k of kulupler) S[k] = { n: 0, p: 0, gf: 0, ga: 0, p2: 0, deg: 0 };
for (let n = 0; n < +N; n++) for (const k of kulupler) for (const r of lig) { if (r === k) continue; for (const b of [0, 1]) {
  const ben = paket(k, r), rak = paket(r, k); if (EK?.otur) ben.otur = { [ben.dizilis]: EK.otur }; if (EK?.kond) ben.kond = Object.fromEntries(tak[k].ilk11.map(i => [i, EK.kond]));
  const T2 = b ? [rak, ben] : [ben, rak]; T2[0].ev = { k: 1, g: 0.055 }; T2[1].ev = { g: -0.035 };
  const q = oynaK(T2, b).sonuc(), f = q.skor[b], a = q.skor[1 - b], p = f > a ? 3 : f === a ? 1 : 0, s = S[k]; s.n++; s.p += p; s.p2 += p * p; s.gf += f; s.ga += a; } }
function oynaK(t, b) { return EK ? (() => { const m = M.motorKur({ takimlar: t, rnd }); m.adlar?.('a', 'b'); m.menajer = b; m.baslat(0); m.sonucaGit(); return m; })() : oyna(t[0], t[1], b); }
for (const k of kulupler) console.log(JSON.stringify({ dunya, kol, tohum: +tohum, kulup: k, guc: +guc[k].toFixed(1), ...S[k] }));
