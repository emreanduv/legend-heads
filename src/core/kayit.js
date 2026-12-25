/* Kayıt: dünya tohumdan yeniden üretildiği için yalnız kariyer bilgisi (ve ileride değişiklikler) saklanır.
   Dört kıtanın fikstürüyle kariyer kaydı sezon içinde 3 MB'ı geçebilir; localStorage (iOS'ta ~5 MB) dolabilir.
   Bu yüzden her kayıt IndexedDB'ye de yazılır; açılışta ikisinden yenisi alınır (kariyerYukle). localStorage'a
   sığmazsa oradaki eski kopya silinir ki açılışta eski kayıt yüklenmesin. */
const ANAHTAR = 'cbm4.kariyer';
const gecerli = k => k && k.surum === 1 && Number.isFinite(k.tohum) && k.kulup ? k : null;
let kariyerBellek;   // undefined: henüz yüklenmedi
const yerelOku = () => { try { return gecerli(JSON.parse(localStorage.getItem(ANAHTAR) || 'null')); } catch (e) { return null; } };
export async function kariyerYukle() {
  let d = null; try { d = gecerli(await depoOku(ANAHTAR)); } catch (e) { /* depo yok */ }
  const y = yerelOku();
  kariyerBellek = d && y ? ((d._t || 0) >= (y._t || 0) ? d : y) : (d || y);
  return kariyerBellek;
}
export function kariyerOku() { return kariyerBellek !== undefined ? kariyerBellek : yerelOku(); }
export function kariyerYaz(k) {
  if (!k) return false;
  k._t = Date.now(); kariyerBellek = k;
  let yerel = false;
  /* büyük kariyer (sezon içinde 1 MB'ı geçer) localStorage'ı doldurup küçük ayarları yazılamaz bırakıyordu: o zaman yalnız IndexedDB */
  try { const j = JSON.stringify(k); if (j.length > 1e6) throw new Error('büyük'); localStorage.setItem(ANAHTAR, j); yerel = true; } catch (e) { try { localStorage.removeItem(ANAHTAR); } catch (e2) { /* */ } }
  let depo = false;
  try { depoYaz(ANAHTAR, k).catch(() => {}); depo = true; } catch (e) { /* depo yok */ }
  return yerel || depo;
}
export function kariyerSil() { kariyerBellek = null; try { localStorage.removeItem(ANAHTAR); } catch (e) { /* depolama yok */ } depoSil(ANAHTAR).catch(() => {}); }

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
