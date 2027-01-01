/* Gerçek adla arama: veride gerçek ad yoktur, yalnız sözcüklerinin özeti vardır. Aynı sadeleştirme ve FNV, kadro_turet.py ile birebir.
   Oyuncuda özet veriyle gelir (o.ara); kulüpte kimliğinden okunur (data/kulupOzet.js) ve kayda yazılmaz. */
const sade = s => String(s || '').replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i').toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/œ/g, 'oe')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
export const katlaG = s => sade(s).filter(t => t.length >= 2);
/* kısaltma noktalı ya da boşluklu da yazılabilir (A.B. → ab) */
export const birlesik = s => { const b = sade(s).join(''); return b.length >= 2 ? b : ''; };
