/* Derbi ne demek, ülkeye göre değişir (Emre, 16 Kas 2026):
   - Türkiye: derbi, ülkenin dört büyük kulübü arasındaki maçtır (aynı şehirden olmaları gerekmez). Büyük bir kulüple aynı
     şehirdeki küçük bir kulübün maçı derbi sayılmaz.
   - İngiltere ve ötekiler: aynı şehrin iki kulübü (şehir derbisi).
   - İspanya, Almanya, Fransa, Hollanda, Portekiz, İtalya: ayrıca en büyük kulüpler arasındaki maç "klasik" (büyük maç) sayılır.
   "Büyükler" dünyanın kuruluşunda bir kez, kulüplerin tarihsel itibarına göre seçilir ve D.buyukler'de saklanır (bir sezon
   kötü giden büyük kulüp büyük olmaktan çıkmaz). */
const BUYUK_SAYI = { tr: 4, es: 2, de: 2, fr: 2, nl: 3, pt: 3, it: 3 };
export const ulkeKod = K => (K?.lig || '').replace(/\d+$/, '').slice(0, 2);

export function buyukler(D, u) {
  D.buyukler ||= {};
  if (!D.buyukler[u] && BUYUK_SAYI[u]) D.buyukler[u] = Object.values(D.kulupler).filter(K => ulkeKod(K) === u).sort((a, b) => (b.itibar ?? 0) - (a.itibar ?? 0)).slice(0, BUYUK_SAYI[u]).map(K => K.id);
  return D.buyukler[u] || [];
}
/* { tur: 'buyuk' | 'sehir', ad } ya da null */
export function derbiMi(D, a, b) {
  const x = D.kulupler[a], y = D.kulupler[b];
  if (!x || !y || a === b) return null;
  const u = ulkeKod(x);
  if (u !== ulkeKod(y)) return null;
  const B = buyukler(D, u), ikisiBuyuk = B.includes(a) && B.includes(b);
  if (u === 'tr') return ikisiBuyuk ? { tur: 'buyuk', ad: 'derbi' } : null;
  if (x.sehir && x.sehir === y.sehir) return { tur: 'sehir', ad: x.sehir };
  if (ikisiBuyuk) return { tur: 'buyuk', ad: 'klasik' };
  return null;
}
