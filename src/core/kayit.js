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
/* Yaşayan dünya ile kariyer tek işlemde yazılır ve ortak sıra numarası (_kn) taşır (4.35.1). Eskiden her küçük değişiklik ayrı bir kariyer
   yazması yolluyordu; yavaş diskte 90'dan çoğu üst üste bekliyor, dünya onların arkasında kalıyordu: oyun kapanınca diskte dünya aylarca,
   uzun kariyerde yıllarca geride kalıyordu. Artık aynı anda en çok bir yazma sürer, bir tanesi bekler; bekleyen, sırası gelince son hâli yazar.
   Dünya sıradayken ya da son yazma olmadıysa tek başına kariyer yazılmaz; ikisi sonraki dünya kaydında birlikte gider. */
let bekleyen = 0, yazilamadi = false, siradaki = null, kirli = false;
/* dünya yazılırken kariyer ayrıca değişti mi: yalnız o zaman ardından bir kez daha yazılır (yavaş diskte boşuna yazma sırayı uzatıyordu) */
export const kariyerKirli = () => kirli;
const silinen = new WeakSet();
export const dunyaBekler = () => bekleyen > 0 || yazilamadi;
/* bu dünyanın henüz başlamamış kaydı zaten sırada mı: yenisi eklenmez, o başlayınca o anki hâl yazılır */
export const siradaMi = (k, D) => siradaki?.k === k && siradaki.D === D;
export function dunyaSiraya(sira, k, D, sure) {
  bekleyen++; const is = siradaki = { k, D };
  return sira.catch(() => {}).then(async () => {               // önceki iş hatayla bittiyse de kayıt sürer
    if (siradaki === is) siradaki = null;
    if (silinen.has(k)) return true;                          // sıradayken silinen kariyer geri gelmesin
    k._t = Date.now(); k._kn = D._kn = Math.max(k._kn || 0, D._kn || 0) + 1; k._kg = k.gun || ''; kirli = false;
    const ok = await depoYazCok([['dunya', D], [ANAHTAR, k]], sure); yazilamadi = !ok; if (ok) kariyerBellek = k; return ok;
  }).finally(() => { bekleyen--; });
}
/* otomatik kayıt da birikmez: başlamamış biri sıradaysa yenisi eklenmez, başlayınca o anki hâli yazar */
let otoBekler = false;
export const otoSirada = () => otoBekler;
export function otoSiraya(sira, is) { otoBekler = true; return sira.catch(() => {}).then(() => { otoBekler = false; return is(); }); }
export const kayitDinle = { f: null };   // tek başına kariyer yazımının sonucu (uyarı için)
/* kariyer ile dünya birbirini tutuyor mu: '' tutuyor · 'sezon' ayrı sezondalar, açılırsa oyun ilerlemez · 'gun' aynı sezonda ama biri geride.
   Numara 4.35.1'den önceki kayıtta yok; orada dünyanın son günü (D.bugun) kariyerin gününe bakar. Yeni sezonda ilk gün geçene kadar D.bugun geçen sezonda kalır */
export function kopukMu(k, D) {
  if (k?.sezon?.tur !== 'serbest' || !D) return '';
  if (k.sezon.yil && k.sezon.yil !== D.sezon) return 'sezon';
  if (k._kn && D._kn) { if (k._kn !== D._kn) return 'gun'; if (k._kg === (k.gun || '')) return ''; }   // numara aynı ama gün ilerlemiş: araya numarayı bilmeyen eski sürüm girmiş, güne bakılır
  if (!k.gun || !D.bugun) return '';
  const fark = Math.round((Date.parse(k.gun) - Date.parse(D.bugun)) / 864e5), oynandi = (k.sezon.maclar || []).some(m => m.benim && m.s);
  if (oynandi) return fark !== 1 ? 'gun' : '';                 // dünya her gün ilerler: tutan kayıtta tam bir gün geridedir
  /* yeni sezonda ilk gün geçene kadar D.bugun geçen sezonun son gününde kalır (takvim yılı liglerinde iki ay önce): o ara kopukluk değildir */
  return fark < 0 || (fark > 1 && (D.bugun >= `${D.sezon}-06-10` || k.gun > (D.pencere?.bas || `${D.sezon}-08-01`))) ? 'gun' : '';
}
let planli = false;
export function kariyerYaz(k) {
  if (!k) return false;
  k._t = Date.now(); kariyerBellek = k;
  if (k.sezon?.tur !== 'serbest') return tekYaz(k);
  /* "kariyerYaz(…); dunyaKaydet();" sırası çok yerde var: hemen yazılırsa kariyer dünyadan önce diske iner, dünya yazılamazsa ileri geçer.
     Aynı adımda dünya da sıraya girdiyse kariyer onunla birlikte gider */
  if (dunyaBekler()) kirli = true;
  else if (!planli) { planli = true; queueMicrotask(() => { planli = false; if (kariyerBellek && !dunyaBekler()) tekYaz(kariyerBellek); }); }
  return true;
}
let ucan = false, tekrar = false;
function tekYaz(k) {
  if (ucan) { tekrar = true; return true; }                   // süren yazma bitince son hâl bir kez yazılır
  let yerel = false;
  /* büyük kariyer (sezon içinde 1 MB'ı geçer) localStorage'ı doldurup küçük ayarları yazılamaz bırakıyordu: o zaman yalnız IndexedDB */
  try { const j = JSON.stringify(k); if (j.length > 1e6) throw new Error('büyük'); localStorage.setItem(ANAHTAR, j); yerel = true; } catch (e) { /* yalnız depoda durur */ }
  const t = k._t; ucan = true;
  /* yereldeki eski kopya ancak yenisi depoya inince silinir: iki yerde birden kopya kalmadığı an olmasın */
  depoYaz(ANAHTAR, k).catch(() => false).then(ok => {
    ucan = false; if (ok && !yerel && kariyerBellek === k && k._t === t) try { localStorage.removeItem(ANAHTAR); } catch (e) { /* */ }
    if (ok || !yerel) kayitDinle.f?.(ok);
    const y = tekrar; tekrar = false; if (y && kariyerBellek && !(kariyerBellek.sezon?.tur === 'serbest' && dunyaBekler())) tekYaz(kariyerBellek);
  });
  return true;
}
export function kariyerSil(k) { if (k) silinen.add(k); kariyerBellek = null; tekrar = false; yazilamadi = false; try { localStorage.removeItem(ANAHTAR); } catch (e) { /* depolama yok */ } depoSil(ANAHTAR).catch(() => {}); }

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
