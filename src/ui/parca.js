/* Ortak HTML parçaları */
export const MASCOT=`<svg viewBox="0 0 124 124" class="mascot" aria-hidden="true"><rect x="3" y="3" width="118" height="118" rx="30" fill="#f6efe1"/><rect x="11" y="11" width="102" height="102" rx="24" fill="#3e9a4c"/><circle cx="62" cy="56" r="33" fill="#f6efe1"/><g transform="translate(62 58) scale(1)" fill="#1d2b38"><g transform="rotate(45)"><rect x="-3" y="-27" width="6" height="40" rx="2"/><rect x="-11" y="12" width="22" height="5" rx="2"/><rect x="-2.5" y="17" width="5" height="10" rx="2"/></g><g transform="rotate(-45)"><rect x="-3" y="-27" width="6" height="40" rx="2"/><rect x="-11" y="12" width="22" height="5" rx="2"/><rect x="-2.5" y="17" width="5" height="10" rx="2"/></g></g><path d="M30 92h64l-7 15H37z" fill="#d33a2e"/><text x="62" y="104" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">CHAMPION</text></svg>`;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function inkFor(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#14171b' : '#ffffff'; }
export const tchip = (k, kisa, lg) => `<span class="tchip${lg ? ' lg' : ''}" style="background:${k.renk1};color:${inkFor(k.renk1)};--c2:${k.renk2}">${esc(kisa ? k.kisa : k.ad)}</span>`;
export const rozet = (k, lg) => `<div class="badge${lg ? ' lg' : ''}" style="background:linear-gradient(135deg,${k.renk1} 0 55%,${k.renk2} 55%);color:${inkFor(k.renk1)}"><span style="transform:translateY(-3px)">${esc(k.kisa)}</span></div>`;

/* Para: €12,5 M · €850 B · €4.500 */
export function para(v) {
  if (v >= 1e6) return '€' + (v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: v >= 1e7 ? 0 : 1 }) + ' M';
  if (v >= 1e4) return '€' + Math.round(v / 1e3).toLocaleString('tr-TR') + ' B';
  return '€' + Math.round(v).toLocaleString('tr-TR');
}
export const haftalik = v => para(v) + '/hf';

/* Yıldız: 0,5 – 5 */
export function yildizHtml(n, renk = 'var(--gold)') {
  let s = '';
  for (let i = 1; i <= 5; i++) s += n >= i ? '★' : n >= i - .5 ? '<span class="yarim">★</span>' : '<span class="bos">★</span>';
  return `<span class="yildiz" style="--y:${renk}" aria-label="${n} yıldız">${s}</span>`;
}

/* Özellik değeri rengi (FM tarzı): 1–5 soluk, 6–10 koyu, 11–15 yeşil, 16–20 turuncu */
export const ozRenk = v => v >= 16 ? 'r4' : v >= 11 ? 'r3' : v >= 6 ? 'r2' : 'r1';

export const tarih = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
