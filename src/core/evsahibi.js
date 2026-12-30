/* Ev sahibi avantajı (4.33): menajerin izlediği ya da hızlı oynattığı maçta seyirci, stat ve son iç saha maçları üzerinden gelir.
   Öteki maçların skor hesabında ev avantajı zaten vardır (sezon.js hizliSkor); burada aynı oran motora taşınır.
   k ≈ 1 orta karar tribündür. Tarafsız sahada (tek maçlık final) avantaj yoktur, hazırlık maçında yarımdır. */
import { biletDurum } from './finans.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const EV_GUC = 0.055, DEP_GUC = 0.035;
export const tarafsizMi = f => !!f && (f.tarafsiz || (f.asama === 'final' && !f.ayak));
/* son beş iç saha maçından alınan puanın payı (0–1); üç maçtan azsa null */
export function icSahaFormu(sz, kid) {
  const L = (sz?.maclar || []).filter(m => m.s && m.ev === kid && !tarafsizMi(m)).sort((a, b) => a.zaman < b.zaman ? 1 : -1).slice(0, 5);
  return L.length < 3 ? null : L.reduce((s, m) => s + (m.s[0] > m.s[1] ? 3 : m.s[0] === m.s[1] ? 1 : 0), 0) / (L.length * 3);
}
/* { k, seyirci, doluluk (yüzde), form } ya da null (tarafsız saha) */
export function evAvantaj(D, kar, evId, fikstur = null) {
  const K = D.kulupler[evId]; if (!K?.stad?.kapasite || tarafsizMi(fikstur)) return null;
  const b = biletDurum(D, K, kar), boy = clamp(Math.log(Math.max(1, b.seyirci) / 5000) / Math.log(12), 0, 1), form = fikstur ? icSahaFormu(kar?.sezon, evId) : null;
  const k = clamp(0.55 + 0.35 * b.doluluk + 0.3 * boy + (form == null ? 0 : (form - 0.5) * 0.3), 0.5, 1.35) * (fikstur ? 1 : 0.5);
  return { k: Math.round(k * 100) / 100, seyirci: b.seyirci, doluluk: Math.round(b.doluluk * 100), form };
}
/* motora: [ev, deplasman] paketlerine işlenir */
export const evUygula = (takimlar, a) => { if (a) { takimlar[0].ev = { ...a, g: EV_GUC * a.k }; takimlar[1].ev = { g: -DEP_GUC * a.k }; } return takimlar; };
