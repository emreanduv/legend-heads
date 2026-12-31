/* yazi-boyutu.js v1 — Mr. Anduv! ortak çekirdek: Yazı boyutu (31 Aralık 2026)
 * Emre'nin kuralı: bütün oyun ve uygulamalarda dört kademeli yazı boyutu: Küçük / Orta / Büyük / Çok büyük.
 * Birebir kopyalanır; <head> içinde, oyunun betiklerinden önce yüklenir (açılışta yazı zıplamasın).
 *
 * Ne yapar:
 *  - <html> üstüne iki çarpan koyar: --yazi (metin) ve --yazi-b (24 px ve üstü başlıklar, yarı oranda büyür);
 *    ayrıca data-yazi="kucuk|orta|buyuk|cokbuyuk". Orta = 1 = oyunun kendi görünümü ve varsayılan.
 *  - CSS'te: font-size:calc(13px*var(--yazi)). 12 px ve altı: max(11px,calc(12px*var(--yazi))).
 *    Toplu çeviri: champion battle deposundaki araclar/yazi-boyutu.mjs. :root{--yazi:1;--yazi-b:1} yedeği de yazılır.
 *  - Tuval (canvas) yazısı: 13 * YaziBoyutu.oran()
 *  - Android'de WebView sistemin yazı ölçeğini her boya kendisi uygular. Bu ölçek ölçülür ve çarpandan düşülür: yazı iki kez
 *    büyümez. Oyuncu henüz seçim yapmadıysa sistem ölçeğine en yakın kademeyle başlanır. (iPhone'da web yazısı sistemden etkilenmez.)
 *
 * Kullanım: YaziBoyutu.secim() · ayarla('buyuk') · oran([kademe]) · buyukOran([kademe]) · KADEME · etiket(kademe, en) · sistem() · stil(kademe)
 *           window 'mranduv-yazi' olayı: kademe ya da sistem ölçeği değişti. "Verilerimi sil" ile (yerel kayıt silinince) Orta'ya döner. */
(function () {
  'use strict';
  if (window.YaziBoyutu) return;
  var K = 'mranduvYaziBoyutu', KADEME = ['kucuk', 'orta', 'buyuk', 'cokbuyuk'], ORAN = { kucuk: 0.9, orta: 1, buyuk: 1.15, cokbuyuk: 1.3 };
  var AD = { kucuk: ['Küçük', 'Small'], orta: ['Orta', 'Medium'], buyuk: ['Büyük', 'Large'], cokbuyuk: ['Çok büyük', 'Extra large'] };
  var olcek = 1, son = '';
  function kayitli() { try { var v = localStorage.getItem(K); return KADEME.indexOf(v) >= 0 ? v : null; } catch (e) { return null; } }
  function secim() { return kayitli() || (olcek >= 1.22 ? 'cokbuyuk' : olcek >= 1.07 ? 'buyuk' : olcek <= 0.93 ? 'kucuk' : 'orta'); }
  /* sistem yazısı en büyük kademeden de büyükse ve oyuncu seçim yapmadıysa sistemin boyu korunur, yazı küçülmez */
  function serbest(k) { return !k && olcek > ORAN.cokbuyuk && !kayitli(); }
  function oran(k) { return serbest(k) ? olcek : ORAN[k || secim()] || 1; }
  function buyukOran(k) { return serbest(k) ? olcek : 1 + (oran(k) - 1) / 2; }
  function stil(k) { return '--yazi:' + +(oran(k) / olcek).toFixed(4) + ';--yazi-b:' + +(buyukOran(k) / olcek).toFixed(4); }   // örnek satırı o kademede çizmek için
  function uygula() {
    var H = document.documentElement, k = secim(), im = k + olcek;
    H.style.setProperty('--yazi', String(+(oran() / olcek).toFixed(4)));
    H.style.setProperty('--yazi-b', String(+(buyukOran() / olcek).toFixed(4)));
    H.setAttribute('data-yazi', k);
    if (son && son !== im) try { window.dispatchEvent(new CustomEvent('mranduv-yazi', { detail: { kademe: k, oran: oran() } })); } catch (e) {}
    son = im;
  }
  function ayarla(k) { if (KADEME.indexOf(k) < 0) return; try { localStorage.setItem(K, k); } catch (e) {} uygula(); }
  /* sistemin yazı ölçeği: aynı yazı sayfada ve tuvalde ölçülür (tuvale sistem ölçeği uygulanmaz) */
  function olc() {
    if (!/Android/i.test(navigator.userAgent || '') || !document.body) return;
    try {
      var e = document.createElement('span'); e.textContent = 'MMMMMMMMMM';
      e.style.cssText = 'position:absolute!important;left:0;top:0;display:inline-block!important;width:auto!important;max-width:none!important;padding:0!important;border:0!important;transform:none!important;visibility:hidden;white-space:nowrap!important;letter-spacing:0!important;font:400 40px monospace!important';   // oyunun kendi stili ölçümü bozmasın
      document.body.appendChild(e); var w = e.offsetWidth; e.remove();   // offsetWidth: sayfa yakınlaştırması (zoom) sistem yazısı sanılmaz
      var x = document.createElement('canvas').getContext('2d'); x.font = '400 40px monospace'; var c = x.measureText('MMMMMMMMMM').width;
      var y = w > 0 && c > 0 ? Math.round(w / c * 100) / 100 : 1; if (Math.abs(y - 1) < 0.03) y = 1;
      y = Math.max(0.5, Math.min(3, y)); if (y !== olcek) { olcek = y; uygula(); }
    } catch (e2) {}
  }
  uygula();
  if (document.body) olc(); else document.addEventListener('DOMContentLoaded', olc);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) olc(); });   // ayar değiştirip oyuna dönünce
  window.YaziBoyutu = { KADEME: KADEME, secim: secim, ayarla: ayarla, oran: oran, buyukOran: buyukOran, uygula: uygula, stil: stil, sistem: function () { return olcek; },
    etiket: function (k, en) { return (AD[k || secim()] || AD.orta)[en ? 1 : 0]; }, surum: 1 };
})();
