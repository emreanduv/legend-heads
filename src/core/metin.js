/* Oyun metinlerinin dili. Mesaj, haber ve basın metinleri üretildikleri anda seçili dilde yazılır.
   T(tr, en): Türkçe ya da İngilizce. A(s): ad (kulüp, lig, kupa, stat, ülke) seçili dile. */
import { EN, kulupEn, KALIP } from '../ui/sozluk-en.js';
export const DILK = { en: false };
export const T = (tr, en) => (DILK.en && en != null ? en : tr);
/* saklanmış bir metin seçili dilden başka dilde mi yazılmış? (kariyer ortasında dil değişince eski mesajlar yazıldığı dilde kalır) */
const IZ = [/(^|\s)(the|and|your|you|with|from|will|have|has|this|that|for|are|our)(?=[\s,.!?]|$)/gi, /(^|\s)(ve|bir|bu|için|ile|ama|değil|kadar|sonra|daha|çok|olarak|oyuncu|kulüp|maç|patron|hocam)(?=[\s,.!?]|$)/gi];
export const baskaDilde = s => { const [e, t] = IZ.map(r => (String(s ?? '').match(r) || []).length); return DILK.en ? t > e : e > t; };
export const A = s => { if (!DILK.en || s == null) return s; return EN[s] ?? kulupEn(s) ?? s; };
/* C(s): kalıplarla birlikte tam çeviri (aşama adları, '3. hafta' gibi) */
export const C = s => { if (!DILK.en || s == null) return s; const a = EN[s] ?? kulupEn(s); if (a != null) return a; for (const [re, f] of KALIP) { if (!f) continue; const m = s.match(re); if (m) { const r = f(...m); if (r != null) return r; } } return s; };
const AY = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const sira = n => { const k = n % 100; return n + (k >= 11 && k <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
export const SAYI_EN = n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
/* tarih: '2026-08-14' → "14 Ağustos" / "14 August" */
export const gunAy = iso => { const d = new Date(iso + 'T12:00:00Z'); return DILK.en ? `${d.getUTCDate()} ${AY[d.getUTCMonth()]}` : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' }); };
export const paraYazi = v => v < 0 ? '−' + paraYazi(-v) : DILK.en ? (v >= 1e6 ? `€${(v / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })}m` : `€${Math.round(v / 1e3)}k`) : (v >= 1e6 ? `${(v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyon €` : `${Math.round(v / 1e3)} bin €`);
