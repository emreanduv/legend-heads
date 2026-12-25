/* Modern maç görünümü: maçı yine CBM'in motoru oynatır; Kaptan Mecit 3 (Godot web derlemesi, www/modern/) aynı maçı
   3B stadyumda, gerçek hareketli oyuncularla çizer. Köprü: iframe penceresine her karede durum yazılır (km3/motor/dis_mac.gd).
   3B hazır olana kadar ve açılamazsa (WebGL2 yok, dosya yok) klasik görünüm sürer. */
import { kkIsaret } from '../core/karaKutu.js';
const SAC = ['#2a1a10', '#1b120c', '#3b2414', '#5a3a1e', '#141010', '#6b4a2a', '#c9a46a'];

/* varsayılan açı Menajer (FM2010'un 3B maç görünümü: yan tribünün yükseğinden çapraz, Emre Ara 2026); oyuncunun son seçtiği açı
   hatırlanır. Eski varsayılan Taktik'te kalanlar bir kez Menajer'e geçer, sonra seçtikleri kalır. */
const KAM_SAY = 7;
function kamOku() {
  try {
    let v = parseInt(localStorage.getItem('cbm-kamera'), 10);
    if (!localStorage.getItem('cbm-kamera-fm')) { localStorage.setItem('cbm-kamera-fm', '1'); if (!(v >= 0) || v === 5) { v = 6; localStorage.setItem('cbm-kamera', '6'); } }
    return v >= 0 && v < KAM_SAY ? v : 6;
  } catch (e) { return 6; }
}
export function modernAc({ kok, M, KIT, TAKIM, dil = 'tr', ipucu = null, tekrarda = null, hiz = null }) {
  /* iOS WebGL bağlamını bellek sıkışınca ya da uygulama arka plana gidince düşürebiliyor. Godot o an "WebGL context lost,
     please reload the page" uyarısı açıyordu (Emre, 19 Kas 2026). Uyarı susturulur, kayıp yakalanır: 3B pencere temizlenip
     bir kez yeniden kurulur, olmazsa maç klasik görünümde sürer. Kapanırken GPU belleği hemen bırakılır (loseContext). */
  let ifr = null, kayip = false, yeniden = 0;
  function olustur() {
    ifr = document.createElement('iframe');
    ifr.className = 'km3-ifr'; ifr.title = '3B stadyum'; ifr.setAttribute('aria-hidden', 'true'); ifr.tabIndex = -1;
    ifr.src = `modern/index.html?cbm=1&dil=${dil === 'en' ? 'en' : 'tr'}`;
    kayip = false;
    kkIsaret({ m3b: 'aciliyor' });
    kok.prepend(ifr);
  }
  function koru(w) {                                            // iframe'in penceresine bir kez: uyarıyı sustur, kaybı dinle
    if (!w || w.__cbmKoru) return;
    try {
      w.__cbmKoru = 1;
      w.alert = () => { kayip = true; };
      w.addEventListener('webglcontextlost', () => { kayip = true; }, true);
    } catch (e) { /* */ }
  }
  function acilmadi(w) {                                        // Godot açılış hatası (ör. "program.name=id"): durum kutusunda yazı
    try { const n = w?.document?.getElementById('status-notice'); return !!(n && n.textContent.trim() && n.offsetParent !== null); } catch (e) { return false; }
  }
  function temizle() {
    if (!ifr) return;
    try { const c = ifr.contentWindow?.document?.getElementById('canvas'); const g = c && (c.getContext('webgl2') || c.getContext('webgl')); g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) { /* */ }
    try { ifr.src = 'about:blank'; } catch (e) { /* */ }
    ifr.remove(); ifr = null;
  }
  olustur();
  const oyuncular = [...M.players];                            // sabit sıra: dizideki yeri köprüdeki numarası
  const once = oyuncular.map(p => ({ o: p.o, gk: p.gk, kc: p.kc || 0, dalis: null, disari: false }));
  let kutOnce = 0, kutGol = null, onceTop = null, agTop = null, vurusOnce = 0;
  let hazir = false, kuruldu = false, kapali = false, kamera = kamOku(), bekleme = 0, son = '';
  const bekleyen = [];
  const no = (p, i) => p.o?.no ?? (i % 11) + 1;
  const sac = p => SAC[Math.abs([...String(p.o?.id ?? p.ad ?? '')].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) % SAC.length];
  const kurulum = () => JSON.stringify({
    ev: { kisa: TAKIM[0].kisa, ad: TAKIM[0].ad, c1: KIT[0].shirt, c2: KIT[0].shorts },
    dep: { kisa: TAKIM[1].kisa, ad: TAKIM[1].ad, c1: KIT[1].shirt, c2: KIT[1].shorts },
    oy: oyuncular.map((p, i) => [p.team, no(p, i), p.gk ? 1 : 0, p.skin || '#e2b48c', sac(p)]),
  });
  function pencere() { try { return ifr?.contentWindow || null; } catch (e) { return null; } }
  /* her karede: oyuncular, top, skor, saat; yeni olaylar (vuruş, kaleci uçuşu, değişiklik, kırmızı kart, gol) */
  function yayinla(dt) {
    if (kapali) return false;
    let w = pencere(); koru(w);
    if (kayip || (!hazir && acilmadi(w))) {
      if (document.hidden) return false;                        // arka plandayken bekle, dönünce kur
      temizle(); kok.classList.remove('km3-hazir'); hazir = false; kuruldu = false; son = ''; bekleme = 0;
      if (yeniden++ >= 1) { kapat(); return false; }            // ikinci kez de düştüyse bu maç klasik görünümde
      olustur(); return false;
    }
    if (!hazir) {
      bekleme += dt;
      if (w && w.__cbmHazir) { hazir = true; kok.classList.add('km3-hazir'); ipucu?.(); kkIsaret({ m3b: 'acik' }); }
      else { if (bekleme > 25) kapat(); return false; }            // 25 sn'de açılmadıysa klasik görünümle sürer
    }
    if (!kuruldu) { w.__cbmKurulum = kurulum(); kuruldu = true; }
    const sahada = new Set(M.players), b = M.ball, k = [];
    oyuncular.forEach((p, i) => {
      const s = once[i];
      if (!sahada.has(p)) { k.push(-99, -99, 0, 0); if (!s.disari) { s.disari = true; bekleyen.push(['atildi', i]); } return; }
      k.push(+p.x.toFixed(2), +p.y.toFixed(2), +p.vx.toFixed(2), +p.vy.toFixed(2));
      if (p.o !== s.o || p.gk !== s.gk) { s.o = p.o; s.gk = p.gk; bekleyen.push(['degisiklik', i, no(p, i), p.skin || '#e2b48c', sac(p), p.gk ? 1 : 0]); }
      if (p.dalis && p.dalis !== s.dalis) { bekleyen.push(['uc', i, (p.dalis.y - p.y) * (p.team === 0 ? 1 : -1) >= 0 ? 1 : -1]); } s.dalis = p.dalis || null;
    });
    /* vuruş: yalnız motor topa gerçekten vurduğunda (top alma / kontrol vuruş sayılmaz; eskiden topuk gibi görünüyordu) */
    if ((M.vurusSay || 0) !== vurusOnce) { vurusOnce = M.vurusSay || 0; const i = oyuncular.indexOf(M.sonVuran); if (i >= 0 && sahada.has(M.sonVuran)) bekleyen.push(['vurus', i, Math.min(1, Math.hypot(b.vx, b.vy) / 28)]); }
    /* gol sevinci yalnız top çizgiyi geçtikten sonra ve VAR iptal etmediyse; tekrarda da top ağlara girince başlar */
    if (M.kutlama > kutOnce + 1) kutGol = M.goller[M.goller.length - 1] || null;
    kutOnce = M.kutlama;
    const sevinc = M.kutlama > 0 && kutGol && M.goller.includes(kutGol) && (!tekrarda?.() || b.x < 0 || b.x > 105);
    const tb = topGorsel(b, dt);
    const kare = { k, b: tb, s: M.skor, dk: String(M.saatYazi()).replace(/'/g, ''),
      h: +(hiz?.() ?? 1).toFixed(2), yon0: M.sagaMi(0) ? 1 : -1, d: M.bitti ? 'bitti' : sevinc ? 'gol' + kutGol.t : 'oyun' };
    const metin = JSON.stringify(kare);
    if (metin !== son) { w.__cbmKare = metin; son = metin; }
    if (bekleyen.length) { w.__cbmOlay = (w.__cbmOlay || []).concat(bekleyen.splice(0)); }
    w.__cbmKamera = kamera;
    return true;
  }
  /* motor golde topu çizginin hemen arkasında durdurur; 3B'de top ağlara gidip filelere çarpar, sonra düşer */
  function topGorsel(b, dt) {
    const dondu = (b.x < 0 || b.x > 105) && b.vx === 0 && b.vy === 0;
    if (dondu && onceTop && !agTop) agTop = { ...onceTop, x: b.x };
    if (!dondu) agTop = null;
    if (agTop) {
      const T = agTop, d = Math.min(dt, 0.05), arka = b.x < 0 ? -2.0 : 107.0;
      T.x += T.vx * d; T.y += T.vy * d; T.z = Math.min(2.3, Math.max(0.11, T.z + T.vz * d)); T.vz -= 9.8 * d;
      if ((arka < 0 && T.x < arka) || (arka > 0 && T.x > arka)) { T.x = arka; T.vx *= -0.12; T.vy *= 0.3; T.vz = Math.min(T.vz, 0); }
      T.y = Math.min(37.3, Math.max(30.7, T.y)); if (T.z <= 0.11) { T.vx *= 0.9; T.vy *= 0.9; T.vz = 0; }
      return [T.x, T.y, T.z, T.vx, T.vy].map(v => +v.toFixed(2));
    }
    onceTop = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz || 0 };
    return [+b.x.toFixed(2), +b.y.toFixed(2), +b.z.toFixed(2), +b.vx.toFixed(2), +b.vy.toFixed(2)];
  }
  function olay(tur, takim) {                                  // motor olayı: gol, düdük
    if (tur === 'gol') { const g = M.goller[M.goller.length - 1]; if (g) bekleyen.push(['gol', g.t]); }
    else if (tur === 'devre' || tur === 'bitti') bekleyen.push(['duduk', tur === 'bitti' ? 3 : 2]);
  }
  function kameraDegistir() { kamera = (kamera + 1) % KAM_SAY; try { localStorage.setItem('cbm-kamera', String(kamera)); } catch (e) { /* tarayıcı belleği yok */ } return ['Yayın', 'Tele', 'Dinamik', 'Saha kenarı', 'Yakın', 'Taktik', 'Menajer'][kamera]; }
  function kapat() { kapali = true; kok.classList.remove('km3-hazir'); temizle(); kkIsaret({ m3b: null }); }
  function topEkran() { try { const t = ifr?.contentWindow?.__kmTop; return Array.isArray(t) ? t : null; } catch (e) { return null; } }   // KM3 topun ekrandaki yerini (0–1) yazar
  return { yayinla, olay, kameraDegistir, kapat, topEkran, get hazir() { return hazir && !kapali; } };
}
