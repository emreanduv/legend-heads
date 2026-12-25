/* Kara kutu (Emre, 25 Ara 2026: "devre arasından sonra Devam'a bastım, attı beni oyundan"). iPhone bellek sıkışınca oyunun
   web görünümünü kapatıp yeniden açar; JS bunu göremez. Maç sürerken birkaç saniyede bir küçük bir iz yazılır (ekran, dakika,
   devre arası mı, depolama doluluğu). Açılışta önceki iz "maç sürüyordu" diyorsa ve yeniyse oyun beklenmedik kapanmıştır:
   oyuncuya söylenir, isterse izi hata raporuyla gönderir. İz yalnız cihazda durur, hiçbir yere kendiliğinden gönderilmez. */
const A = 'cbm.kk';
let onceki = null;
try { onceki = JSON.parse(localStorage.getItem(A) || 'null'); } catch (e) { onceki = null; }
let sonD = {}; const ek = {};
export function kkYaz(d) { sonD = d || {}; if (sonD.mac && ek.adim === 'hazirlik') delete ek.adim;   // maç ekranı açıldı: artık mac alanı izler
 try { localStorage.setItem(A, JSON.stringify({ t: Date.now(), ...sonD, ...ek })); } catch (e) { /* */ } }
/* anında iz: 4 sn beklemeden yazılır (3B görünüm açılırken iOS birkaç saniyede kapatabiliyor). m3b: 'aciliyor' | 'acik' | null */
export function kkIsaret(o) { Object.assign(ek, o); kkYaz(sonD); }
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => kkIsaret({ kapandi: 1 }));   // oyuncu kendisi kapattı: kesinti sayılmaz
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) kkIsaret({ kapandi: 0 }); });
/* önceki oturum maçın ortasında, son 15 dakika içinde kesildiyse iz; değilse null */
export function kkKesinti() { return (onceki?.mac || onceki?.m3b || onceki?.adim) && !onceki?.kapandi && Date.now() - (onceki.t || 0) < 15 * 60e3 ? onceki : null; }
export function kkTemizle() { onceki = null; }
export async function depoDurum() {
  let ls = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls += k.length + (localStorage.getItem(k) || '').length; } } catch (e) { /* */ }
  let es = null; try { es = await navigator.storage?.estimate?.(); } catch (e) { /* */ }
  // kayıt dağılımı (Emre, 25 Ara 2026: rapor IDB 611 MB dedi, neyin doldurduğu görünmüyordu): elle / sığmayan / otomatik / listede olmayan
  let kyt = null;
  try {
    const { depoAnahtarlar, depoOku } = await import('./depo.js');
    const an = await depoAnahtarlar(), l = (await depoOku('kayitlar')) || [], ad = new Set(l.map(x => 'yuva:' + x.id)), yv = an.filter(k => k.startsWith('yuva:'));
    kyt = { an: an.length, el: l.filter(x => x.tur !== 'oto' && !x.fazla).length, fz: l.filter(x => x.tur !== 'oto' && x.fazla).length, oto: l.filter(x => x.tur === 'oto').length, art: yv.filter(k => !ad.has(k)).length };
  } catch (e) { /* */ }
  return { ls: Math.round(ls / 1024), idb: es?.usage ? Math.round(es.usage / 1048576) : null, kyt };
}
