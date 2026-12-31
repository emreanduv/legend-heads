/* Kayıt: dünya tohumdan yeniden üretildiği için yalnız kariyer bilgisi (ve ileride değişiklikler) saklanır.
   Dört kıtanın fikstürüyle kariyer kaydı sezon içinde 3 MB'ı geçebilir; localStorage (iOS'ta ~5 MB) dolabilir.
   Bu yüzden her kayıt IndexedDB'ye de yazılır; açılışta ikisinden yenisi alınır (kariyerYukle). localStorage'a
   sığmazsa oradaki eski kopya silinir ki açılışta eski kayıt yüklenmesin. */
const ANAHTAR = 'cbm4.kariyer';
const gecerli = k => k && k.surum === 1 && Number.isFinite(k.tohum) && k.kulup ? k : null;
let kariyerBellek;   // undefined: henüz yüklenmedi
const yerelOku = () => { try { return gecerli(JSON.parse(localStorage.getItem(ANAHTAR) || 'null')); } catch (e) { return null; } };
export async function kariyerYukle() {
  const d = gecerli(await depoOkuKesin(ANAHTAR));   // okunamazsa hata: eski localStorage kopyası yeni dünyayla açılmasın
  const y = yerelOku();
  kariyerBellek = d && y ? ((d._t || 0) >= (y._t || 0) ? d : y) : (d || y);
  return kariyerBellek;
}
export function kariyerOku() { return kariyerBellek !== undefined ? kariyerBellek : yerelOku(); }
/* Yaşayan dünya ile kariyer tek işlemde yazılır (4.36): ayrı yazılınca dünya takılıp kariyer ilerliyor, açılışta takvim 2030, dünya 2028 kalıyordu.
   Dünya sıradayken ya da son yazma olmadıysa tek başına kariyer yazılmaz; ikisi sonraki dünya kaydında birlikte gider. */
let bekleyen = 0, yazilamadi = false;
export const dunyaBekler = () => bekleyen > 0 || yazilamadi;
export function dunyaSiraya(sira, k, D, sure) {
  bekleyen++;
  return sira.then(async () => { k._t = Date.now(); const ok = await depoYazCok([['dunya', D], [ANAHTAR, k]], sure); yazilamadi = !ok; if (ok) kariyerBellek = k; return ok; }).finally(() => { bekleyen--; });
}
export const kayitDinle = { f: null };   // tek başına kariyer yazımının sonucu (uyarı için)
export function kariyerYaz(k) {
  if (!k) return false;
  k._t = Date.now(); kariyerBellek = k;
  if (k.sezon?.tur === 'serbest' && dunyaBekler()) return false;
  let yerel = false;
  /* büyük kariyer (sezon içinde 1 MB'ı geçer) localStorage'ı doldurup küçük ayarları yazılamaz bırakıyordu: o zaman yalnız IndexedDB */
  try { const j = JSON.stringify(k); if (j.length > 1e6) throw new Error('büyük'); localStorage.setItem(ANAHTAR, j); yerel = true; } catch (e) { /* yalnız depoda durur */ }
  let depo = false;
  const t = k._t;
  /* yereldeki eski kopya ancak yenisi depoya inince silinir: iki yerde birden kopya kalmadığı an olmasın */
  try { depoYaz(ANAHTAR, k).then(ok => { if (ok && !yerel && kariyerBellek === k && k._t === t) try { localStorage.removeItem(ANAHTAR); } catch (e) { /* */ } if (ok || !yerel) kayitDinle.f?.(ok); }).catch(() => {}); depo = true; } catch (e) { /* depo yok */ }
  return yerel || depo;
}
export function kariyerSil() { kariyerBellek = null; yazilamadi = false; try { localStorage.removeItem(ANAHTAR); } catch (e) { /* depolama yok */ } depoSil(ANAHTAR).catch(() => {}); }

/* Kariyerin başladığı türetilmiş veri anlık görüntüsü: oyun güncellense de kayıtlı dünya değişmesin.
   İki kıtanın verisi localStorage için büyük (1,5 MB üstü): IndexedDB'de durur, açılışta belleğe alınır (kaynakYukle).
   Eski sürümlerin localStorage'daki kopyası ilk açılışta taşınır. */
import { depoOku, depoOkuKesin, depoYaz, depoYazCok, depoSil } from './depo.js';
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
