/* Bizde oynanan maçlar. sz.mac oyuncunun bütün kulüplerdeki sezon toplamıdır; yönetim hedefi, süre memnuniyeti ve gelişim ise yalnız bizim maçlarımıza bakar.
   Kayıt: sz.biz = { k: kulüp, n: { oyuncu: maç }, g: { oyuncu: o yokken oynadığımız maç } }. Eski kayıtta ilk çağrıda bugünkü kadrodan kurulur. */
const oynanan = (sz, bas = '') => (sz.maclar || []).filter(m => m.s && (m.ev === sz.kulup || m.dep === sz.kulup) && (m.zaman || '').slice(0, 10) >= bas).length;
function defter(sz, D) {
  if (sz.biz?.k === sz.kulup) return sz.biz;
  const n = {}, g = {}, eski = Object.keys(sz.mac || {}).length > 0;
  // eski kayıt: bu kış gelen oyuncunun eski kulübündeki maçları ayrılamaz; ocaktan bu yana oynadığımız maç sayısı üst sınırdır
  const kis = new Set(eski && sz.yil ? (D.haberler || []).filter(h => h.tur === 'transfer' && h.d === 'kis' && h.s === D.sezon && h.to === sz.kulup).map(h => h.o?.id) : []), son = kis.size ? oynanan(sz, `${sz.yil + 1}-01-01`) : 0, hepsi = kis.size ? oynanan(sz) : 0;
  for (const id of D.kulupler[sz.kulup]?.oyuncular || []) { const m = sz.mac?.[id] || 0, k = kis.has(id); g[id] = k ? hepsi - son : 0; if (m) n[id] = k ? Math.min(m, son) : m; }
  return sz.biz = { k: sz.kulup, n, g, ...(eski ? { e: 1 } : {}) };
}
/* maçta oynayanlar: toplam sayaç ve (bizim maçımızsa) bizim sayaç */
export function macSay(sz, D, kid, ids) {
  const b = kid === sz.kulup ? defter(sz, D) : null; sz.mac ||= {};
  for (const id of ids) { sz.mac[id] = (sz.mac[id] || 0) + 1; if (b) b.n[id] = (b.n[id] || 0) + 1; }
}
export const bizimMac = (sz, D, id) => sz ? defter(sz, D).n[id] || 0 : 0;
/* sonradan gelen oyuncuya, o yokken oynanan maçlar yazılmaz (haftalık çağrılır) */
export function gelenleriYaz(sz, D) { const b = defter(sz, D), t = oynanan(sz); for (const id of D.kulupler[sz.kulup]?.oyuncular || []) if (b.g[id] == null) b.g[id] = t; }
/* kiralıktan dönen: kirada geçen maçlarımız düşülür. Eski kayıtta kaçını bizde oynadığı bilinmiyorsa 0 sayılır, süresi dönüşünden başlar */
export function kiradanDondu(sz, D, id, gittigi) { const b = defter(sz, D); if (b.e && b.n[id] == null) { b.g[id] = oynanan(sz); return; } b.g[id] = (b.g[id] || 0) + oynanan(sz, gittigi || '9999'); }
/* { n: oynadığı, top: oynayabileceği } */
export function sure(sz, D, id) { const b = defter(sz, D); return { n: b.n[id] || 0, top: Math.max(0, oynanan(sz) - (b.g[id] || 0)) }; }
/* 21 yaş ve altı oyuncularımızın bizdeki toplam maçı (yönetimin altyapı hedefi) */
export const gencMac = (sz, D) => sz ? (D.kulupler[sz.kulup]?.oyuncular || []).reduce((s, id) => s + (D.oyuncular[id]?.yas <= 21 ? bizimMac(sz, D, id) : 0), 0) : 0;
