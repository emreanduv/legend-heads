/* Tam Sürüm (yalnız iOS / Android): tek seferlik uygulama içi satın alma, 1,99 $ — reklam yok, abonelik yok.
   Ücretsiz: ilk sezonun ilk yarısı (Serbest Sezon). Tam sürüm: devre arasından sonrası, sonraki sezonlar ve Challenge Modu.
   Steam (masaüstü) ve web sürümü satın alınmış sayılır. Mağaza eklentisi: @capgo/native-purchases (Malazgirt Akıncıları ile aynı). */
const ANAHTAR = 'cbm.tam';
export const URUN = 'com.championchess.manager.tamsurum';
const eklenti = () => (typeof window !== 'undefined' && window.Capacitor?.Plugins?.NativePurchases) || null;

export function mobil() {
  try { const p = window.Capacitor?.getPlatform?.(); return p === 'ios' || p === 'android'; } catch { return false; }
}
export function tamMi() {
  if (!mobil()) return true;
  try { return localStorage.getItem(ANAHTAR) === '1'; } catch { return false; }
}
function ac() { try { localStorage.setItem(ANAHTAR, '1'); } catch { /* depolama yok */ } }

export async function fiyat() {
  const P = eklenti(); if (!P) return null;
  try { const r = await P.getProducts({ productIdentifiers: [URUN], productType: 'inapp' }); return r?.products?.[0]?.priceString || null; } catch { return null; }
}
export async function satinAl() {
  const P = eklenti(); if (!P) return false;
  try { const r = await P.purchaseProduct({ productIdentifier: URUN, productType: 'inapp', quantity: 1 }); if (r?.transactionId) { ac(); return true; } } catch { /* iptal ya da hata */ }
  return false;
}
export async function geriYukle() {
  const P = eklenti(); if (!P) return false;
  try {
    try { await P.restorePurchases(); } catch { /* bazı sürümlerde yok */ }
    const r = await P.getPurchases({ productType: 'inapp' });
    const ok = (r?.purchases || []).some(x => x.productIdentifier === URUN && (x.purchaseState === undefined || x.purchaseState === 'PURCHASED' || x.purchaseState === '1'));
    if (ok) ac();
    return ok;
  } catch { return false; }
}

/* ücretsiz bölüm bitti mi? (her kariyere aynı kural) */
export function ucretsizBitti(kar) {
  if (tamMi()) return false;
  const sz = kar?.sezon; if (!sz) return false;
  if (sz.tur === 'challenge') return true;
  const ilkYil = Math.min(sz.yil ?? Infinity, ...(kar.gecmis || []).map(g => g.yil).filter(y => y != null));
  if (sz.yil != null && sz.yil > ilkYil) return true;                         // ikinci sezon ve sonrası
  const lig = sz.maclar.filter(m => !m.kupa && (m.ev === sz.kulup || m.dep === sz.kulup));
  return lig.filter(m => m.s).length >= Math.ceil(lig.length / 2);           // ilk yarının son lig maçı oynandı
}
