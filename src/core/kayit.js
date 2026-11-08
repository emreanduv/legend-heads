/* Kayıt: dünya tohumdan yeniden üretildiği için yalnız kariyer bilgisi (ve ileride değişiklikler) saklanır. */
const ANAHTAR = 'cbm4.kariyer';
export function kariyerOku() {
  try { const k = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); return k && k.surum === 1 && Number.isFinite(k.tohum) && k.kulup ? k : null; } catch (e) { return null; }
}
export function kariyerYaz(k) { try { localStorage.setItem(ANAHTAR, JSON.stringify(k)); return true; } catch (e) { return false; } }
export function kariyerSil() { try { localStorage.removeItem(ANAHTAR); } catch (e) { /* depolama yok */ } }

/* Kariyerin başladığı türetilmiş veri anlık görüntüsü: oyun güncellense de kayıtlı dünya değişmesin.
   İki kıtanın verisi localStorage için büyük (1,5 MB üstü): IndexedDB'de durur, açılışta belleğe alınır (kaynakYukle).
   Eski sürümlerin localStorage'daki kopyası ilk açılışta taşınır. */
import { depoOku, depoYaz, depoSil } from './depo.js';
const KAYNAK = 'cbm4.kaynak';
let bellek;   // undefined: henüz yüklenmedi
const eski = () => { try { return JSON.parse(localStorage.getItem(KAYNAK) || 'null'); } catch (e) { return null; } };
export async function kaynakYukle() {
  if (bellek !== undefined) return bellek;
  let k = null;
  try { k = await depoOku(KAYNAK); } catch (e) { /* depo yok */ }
  if (!k) { k = eski(); if (k) { try { if (await depoYaz(KAYNAK, k)) localStorage.removeItem(KAYNAK); } catch (e) { /* taşınamadı: localStorage'da kalır */ } } }
  bellek = k;
  return k;
}
export function kaynakOku() { return bellek !== undefined ? bellek : eski(); }
export function kaynakYaz(k) {
  bellek = k;
  depoYaz(KAYNAK, k).then(ok => { if (ok) { try { localStorage.removeItem(KAYNAK); } catch (e) { /* */ } } else { try { localStorage.setItem(KAYNAK, JSON.stringify(k)); } catch (e) { /* dolu */ } } }).catch(() => {});
  return true;
}
export function kaynakSil() { bellek = null; depoSil(KAYNAK).catch(() => {}); try { localStorage.removeItem(KAYNAK); } catch (e) { /* depolama yok */ } }
