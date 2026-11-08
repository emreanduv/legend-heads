/* VR "Maçı izle": Champion Battle Manager maç motoru (izleme modu) — gerçek kadrolardan türetilmiş kulüpler, yapay zekâ dizilişleri. */
import { dunyaUret } from '../core/dunya.js';
import TURETILMIS from '../data/turetilmis.js';
import { motorKur } from '../mac/motor.js';
import { rakipTaktik } from '../core/taktik.js';
import { LIG_SIRASI } from '../data/ligler.js';

let D = null;
/* forma çakışması (maket sahada figürler küçük, eşik 170): deplasman ikinci rengine, o da yakınsa beyaz/siyaha geçer (Kaptan Mecit'teki kural) */
const rgb = h => { const n = parseInt(String(h).replace('#', ''), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const uzak = (a, b) => { const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b); return Math.hypot(r1 - r2, g1 - g2, b1 - b2); };
function formalar(e, d) {
  const a = { c1: e.renk1, c2: e.renk2 }; let b = { c1: d.renk1, c2: d.renk2 };
  if (uzak(a.c1, b.c1) < 170) b = { c1: d.renk2, c2: d.renk1 };
  if (uzak(a.c1, b.c1) < 170) b = { c1: '#f4f4f4', c2: '#222222' };
  if (uzak(a.c1, b.c1) < 170) b = { c1: '#222222', c2: '#f4f4f4' };
  return [a, b];
}
const paket = id => {
  const t = rakipTaktik(D, id), o = i => D.oyuncular[i];
  return { xi: t.ilk11.map(o), dizilis: t.dizilis, yedek: t.yedek.map(o).filter(Boolean), gorev: { kaptan: t.kaptan, penalti: t.penalti, korner: t.korner, serbest: t.serbest }, zihniyet: 'dengeli', pres: 'orta' };
};
/* rastgele bir ligden rastgele iki kulüp */
export function ligler() {
  D ||= dunyaUret(20261023, TURETILMIS);
  return LIG_SIRASI.map(k => ({ kod: k, ad: D.ligler[k].ad, kulupler: D.ligler[k].kulupler.map(id => { const K = D.kulupler[id]; return { id, ad: K.ad, kisa: K.kisa, c1: K.renk1 }; }) }));
}
export function izleMac(olay = () => {}, lig = null, evId = null, depId = null) {
  D ||= dunyaUret(20261023, TURETILMIS);
  lig ||= LIG_SIRASI[Math.floor(Math.random() * LIG_SIRASI.length)];
  const L = D.ligler[lig].kulupler.slice();
  const a = evId && L.includes(evId) ? evId : L[Math.floor(Math.random() * L.length)];
  const kalan = L.filter(x => x !== a);
  const b = depId && kalan.includes(depId) ? depId : kalan[Math.floor(Math.random() * kalan.length)];
  const T = [paket(a), paket(b)];
  const M = motorKur({ takimlar: T, olay, hiz: 18 });
  const ev = D.kulupler[a], dep = D.kulupler[b];
  M.adlar(ev.kisa, dep.kisa); M.baslat(0);
  const [fa, fb] = formalar(ev, dep);
  return { M, ev: { ad: ev.ad, kisa: ev.kisa, ...fa, dz: T[0].dizilis }, dep: { ad: dep.ad, kisa: dep.kisa, ...fb, dz: T[1].dizilis }, lig: D.ligler[lig].ad };
}

/* ---------- teknik alan (VR): ev sahibi takımı sen yönetirsin ---------- */
import { uyum, DIZILIS } from '../core/taktik.js';
export const VR_DIZILIS = ['4-4-2', '4-3-3', '4-2-3-1', '4-1-4-1', '4-4-2 Elmas', '4-3-3 Hücum', '4-5-1', '3-5-2', '3-4-3', '3-4-2-1', '5-3-2', '5-4-1', '5-2-3'];
export function yonetici(M) { M.izleyici = true; M.yonetici = 0; M.asistan[0] = true; }
export function zihniyetYap(M, v) { if (!['savunma', 'dengeli', 'hucum'].includes(v)) return false; M.T[0].zihniyet = v; return true; }
export function dizilisYap(M, dz) { return DIZILIS[dz] ? M.dizilisDegis(0, dz, '', '🧑‍💼 ') : false; }
/* en yorgun saha oyuncusu çıkar, yedeklerden o yere en uygun olan girer */
export function degisiklikYap(M) {
  if (!M.degistirebilir(0)) return null;
  const cikan = M.players.filter(p => p.team === 0 && !p.gk && p.atildi == null).sort((a, b) => (a.sakat ? -1 : 0) - (b.sakat ? -1 : 0) || a.kond - b.kond)[0];
  if (!cikan) return null;
  const giren = M.yedek[0].filter(o => o.mevki !== 'KL').sort((a, b) => uyum(b, cikan.rol) * b.ca - uyum(a, cikan.rol) * a.ca)[0];
  if (!giren) return null;
  const ad = cikan.ad;
  return M.degistir(0, cikan, giren, true, '🧑‍💼 teknik alan') ? { cikan: ad, giren: giren.soyad } : null;
}
