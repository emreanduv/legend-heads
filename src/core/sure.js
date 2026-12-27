/* Bizde oynanan maçlar. sz.mac oyuncunun bütün kulüplerdeki sezon toplamıdır; yönetim hedefi, süre memnuniyeti ve gelişim ise yalnız bizim maçlarımıza bakar.
   Kayıt: sz.biz = { k: kulüp, n: { oyuncu: maç }, g: { oyuncu: o yokken oynadığımız maç } }. Eski kayıtta ilk çağrıda bugünkü kadrodan kurulur. */
const oynanan = (sz, bas = '') => (sz.maclar || []).filter(m => m.s && (m.ev === sz.kulup || m.dep === sz.kulup) && (m.zaman || '').slice(0, 10) >= bas).length;
function defter(sz, D) {
  if (sz.biz?.k === sz.kulup) return sz.biz;
  const n = {}, g = {}; for (const id of D.kulupler[sz.kulup]?.oyuncular || []) { g[id] = 0; if (sz.mac?.[id]) n[id] = sz.mac[id]; }
  return sz.biz = { k: sz.kulup, n, g };
}
/* maçta oynayanlar: toplam sayaç ve (bizim maçımızsa) bizim sayaç */
export function macSay(sz, D, kid, ids) {
  const b = kid === sz.kulup ? defter(sz, D) : null; sz.mac ||= {};
  for (const id of ids) { sz.mac[id] = (sz.mac[id] || 0) + 1; if (b) b.n[id] = (b.n[id] || 0) + 1; }
}
export const bizimMac = (sz, D, id) => sz ? defter(sz, D).n[id] || 0 : 0;
/* sonradan gelen oyuncuya, o yokken oynanan maçlar yazılmaz (haftalık çağrılır) */
export function gelenleriYaz(sz, D) { const b = defter(sz, D), t = oynanan(sz); for (const id of D.kulupler[sz.kulup]?.oyuncular || []) if (b.g[id] == null) b.g[id] = t; }
/* kiralıktan dönen: kirada geçen maçlarımız düşülür */
export function kiradanDondu(sz, D, id, gittigi) { const b = defter(sz, D); b.g[id] = (b.g[id] || 0) + oynanan(sz, gittigi || '9999'); }
/* { n: oynadığı, top: oynayabileceği } */
export function sure(sz, D, id) { const b = defter(sz, D); return { n: b.n[id] || 0, top: Math.max(0, oynanan(sz) - (b.g[id] || 0)) }; }
/* 21 yaş ve altı oyuncularımızın bizdeki toplam maçı (yönetimin altyapı hedefi) */
export const gencMac = (sz, D) => sz ? (D.kulupler[sz.kulup]?.oyuncular || []).reduce((s, id) => s + (D.oyuncular[id]?.yas <= 21 ? bizimMac(sz, D, id) : 0), 0) : 0;
