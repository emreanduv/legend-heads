/* Oyun takvimi: kariyer gün gün ilerler (FM'deki gibi). Tarihler 'YYYY-MM-DD' (UTC) dizgisi olarak tutulur. */
export const gunAl = z => String(z || '').slice(0, 10);
const ms = g => Date.parse(g + 'T12:00:00Z');
export const gunEkle = (g, n) => new Date(ms(g) + n * 864e5).toISOString().slice(0, 10);
export const gunFark = (a, b) => Math.round((ms(b) - ms(a)) / 864e5);
export const haftaGunu = g => new Date(ms(g)).getUTCDay();          // 0 pazar, 1 pazartesi … 6 cumartesi
export const ayBasi = g => g.slice(8, 10) === '01';
import { DILK } from './metin.js';
export function gunYazi(g, uzun = false) {
  if (!g) return '';
  return new Date(ms(g)).toLocaleDateString(DILK.en ? 'en-GB' : 'tr-TR', uzun ? { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'UTC' } : { day: 'numeric', month: 'short', weekday: 'short', timeZone: 'UTC' });
}
export const gunKisa = g => g ? new Date(ms(g)).toLocaleDateString(DILK.en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';
