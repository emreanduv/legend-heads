/* Ortak HTML parçaları */
import { DILK } from '../core/metin.js';
export const MASCOT=`<svg viewBox="0 0 124 124" class="mascot" aria-hidden="true"><rect x="3" y="3" width="118" height="118" rx="30" fill="#f6efe1"/><rect x="11" y="11" width="102" height="102" rx="24" fill="#3e9a4c"/><circle cx="62" cy="56" r="33" fill="#f6efe1"/><g transform="translate(62 58) scale(1)" fill="#1d2b38"><g transform="rotate(45)"><rect x="-3" y="-27" width="6" height="40" rx="2"/><rect x="-11" y="12" width="22" height="5" rx="2"/><rect x="-2.5" y="17" width="5" height="10" rx="2"/></g><g transform="rotate(-45)"><rect x="-3" y="-27" width="6" height="40" rx="2"/><rect x="-11" y="12" width="22" height="5" rx="2"/><rect x="-2.5" y="17" width="5" height="10" rx="2"/></g></g><path d="M30 92h64l-7 15H37z" fill="#d33a2e"/><text x="62" y="104" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">CHAMPION</text></svg>`;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// G154: takım renginin üstüne beyaz mı koyu mu? Algı formülü yerine WCAG kontrastı en yüksek olan seçilir (turuncu/kırmızı zeminde beyaz 3,8'de kalıyordu).
const _kn = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const _L = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * _kn(n >> 16 & 255) + 0.7152 * _kn(n >> 8 & 255) + 0.0722 * _kn(n & 255); };
// Ne beyaz ne koyu yazı 4,5'i tutmuyorsa (saf kırmızı gibi) takım rengi biraz koyulaştırılır; renk kimliği kalır, yazı okunur.
export function chipZemin(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
  let n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  for (let i = 0; i < 12; i++) {
    const h = '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), L = _L(h);
    if (Math.max(1.05 / (L + 0.05), (L + 0.05) / 0.0573) >= 4.6) return h;
    r *= 0.94; g *= 0.94; b *= 0.94;
  }
  return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
export function inkFor(hex) { const L = _L(hex); return (L + 0.05) / 0.0573 >= 1.05 / (L + 0.05) ? '#14171b' : '#ffffff'; }
// Oyuncu/kulüp kartı başlığı: zemin takım rengi, yazı ona göre; ikinci renk altta tam, yazının altından geçen çapraz şeritte okunurluğu bozmayacak kadar.
export function kartRenk(k) {
  const z = chipZemin(k.renk1), y = inkFor(z), K = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const a = K(z), b = K(/^#[0-9a-f]{6}$/i.test(k.renk2 || '') ? k.renk2 : z), Ly = _L(y); let s = z;
  for (let p = 1; p > 0; p -= 0.05) {
    const h = '#' + a.map((v, i) => Math.round(v + (b[i] - v) * p).toString(16).padStart(2, '0')).join(''), L = _L(h);
    if ((Math.max(L, Ly) + 0.05) / (Math.min(L, Ly) + 0.05) >= 4.55) { s = h; break; }
  }
  return `--k1:${z};--k2:${k.renk2};--k3:${s};--ky:${y};--kg:${y === '#ffffff' ? '#0005' : 'transparent'}`;
}
/* Koyu panelde takım rengiyle yazı: okunana kadar beyaza doğru açılır (parlaklık en az 0,3). */
export function acikYazi(hex) {
  let c = [16, 8, 0].map(s => parseInt(hex.slice(1), 16) >> s & 255), h = hex;
  for (let i = 0; i < 20 && _L(h) < 0.3; i++) { c = c.map(v => v + (255 - v) * 0.12); h = '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); }
  return h;
}
export const tchip = (k, kisa, lg) => `<span class="tchip${lg ? ' lg' : ''}"${k.id ? ` data-kl="${esc(k.id)}"` : ''} style="background:${chipZemin(k.renk1)};color:${inkFor(chipZemin(k.renk1))};--c2:${k.renk2}">${esc(kisa ? k.kisa : k.ad)}</span>`;
export const rozet = (k, lg) => `<div class="badge${lg ? ' lg' : ''}" style="background:linear-gradient(135deg,${k.renk1} 0 55%,${k.renk2} 55%);color:${inkFor(chipZemin(k.renk1))}"><span style="transform:translateY(-3px);background:${chipZemin(k.renk1)};padding:0 3px;border-radius:3px">${esc(k.kisa)}</span></div>`;

/* Para: €12,5 M · €850 B · €4.500 */
export function para(v) {
  if (v < 0) return '−' + para(-v);
  if (DILK.en) {   // "B" İngilizcede milyar okunur: bin k, milyon m; çevirici buna dokunmaz
    if (v >= 1e6) return '€' + (v / 1e6).toLocaleString('en-GB', { maximumFractionDigits: v >= 1e7 ? 0 : 1 }) + 'm';
    return v >= 1e4 ? '€' + Math.round(v / 1e3).toLocaleString('en-GB') + 'k' : '€' + Math.round(v).toLocaleString('en-GB');
  }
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
