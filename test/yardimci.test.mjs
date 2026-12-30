/* Kulübe önerileri: maçı değiştirmez (aynı tohum, aynı sonuç), hepsi uygulanabilir eylemdir, gerçek duruma dayanır */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { rakipTaktik, gorevSec, DIZILIS } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { oneriler, olcum, sonuclar, cevapAcik } from '../src/mac/yardimci.js';
const K = (await import('../src/data/turetilmis.js')).default, D = dunyaUret(11, K);
const sira = D.ligler.tr.kulupler.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const kur = id => { const t = rakipTaktik(D, id), xi = t.ilk11.map(i => D.oyuncular[i]); return { xi, dizilis: t.dizilis, yedek: t.yedek.map(i => D.oyuncular[i]), gorev: gorevSec(xi), zihniyet: 'dengeli', pres: 'orta' }; };
const tohum = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const oyna = (s, bak, uygula) => {
  const M = motorKur({ takimlar: [kur(sira[8]), kur(sira[2])], rnd: tohum(s) }); M.yonetici = 0; M.adlar('EV', 'DEP'); M.baslat(0); const g = []; let sonDk = -1, o = null;
  for (let n = 0; !M.bitti && n < 2e6; n++) { M.adim(1 / 60); const dk = Math.floor(M.clock / 60); if (dk === sonDk) continue; sonDk = dk; if (bak) for (const x of oneriler(M, 0)) { g.push(x);
    const [a, b, c] = x.eylem; if (a === 'dizilis' && !DIZILIS[b]) throw new Error('bilinmeyen diziliş ' + b); if (a === 'degistir' && (b.team !== 0 || (c && !M.yedek[0].includes(c)))) throw new Error('uygulanamaz değişiklik');
    if (!x.tr || !x.en || /undefined|NaN/.test(x.tr + x.en)) throw new Error('bozuk metin: ' + x.tr);
    if (uygula) { o = olcum(M); if (a === 'degistir' && c) M.degistir(0, b, c); else if (a === 'dizilis') M.dizilisDegis(0, b); else if (a !== 'degistir') M.T[0][a] = b; break; } } }
  if (o) { const s = sonuclar(M, o, 0); if ([...s.sut, ...s.gol].some(v => v < 0)) throw new Error('eksi ölçüm'); }
  return [JSON.stringify([M.skor, M.istat.sut, M.istat.xg, M.goller.map(x => x.dk)]), g, M]; };
let n = 0; const tur = new Set();
for (const s of [1, 2, 3]) { const [a] = oyna(s, false), [b, g] = oyna(s, true); if (a !== b) throw new Error('öneriye bakmak maçı değiştirdi'); n += g.length; g.forEach(x => tur.add(x.eylem[0])); }
for (const s of [4, 5]) { const [, g, M] = oyna(s, true, true); if (M.degisiklik[0].sayi > 5) throw new Error('hak aşıldı'); g.forEach(x => tur.add(x.eylem[0])); }
if (!n) throw new Error('hiç öneri çıkmadı'); console.log('kulübe önerileri tamam ·', n, 'öneri ·', [...tur].join(', '));
/* Y / N: öneri görünmüyorken (değişiklik penceresi, tekrar, penaltılar, maç sonu) tuş cevap vermez */
if (!cevapAcik({ tekrar: null, pencere: null, bitti: false, penalti: null, gizli: false })) throw new Error('Y/N görünen öneriye cevap vermeli');
for (const k of ['tekrar', 'pencere', 'bitti', 'penalti', 'gizli']) if (cevapAcik({ [k]: {} })) throw new Error('Y/N görünmeyen öneriye cevap verdi: ' + k);
