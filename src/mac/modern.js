/* Modern maç görünümü: maçı yine CBM'in motoru oynatır; Kaptan Mecit 3 (Godot web derlemesi, www/modern/) aynı maçı
   3B stadyumda, gerçek hareketli oyuncularla çizer. Köprü: iframe penceresine her karede durum yazılır (km3/motor/dis_mac.gd).
   3B hazır olana kadar ve açılamazsa (WebGL2 yok, dosya yok) klasik görünüm sürer. */
const SAC = ['#2a1a10', '#1b120c', '#3b2414', '#5a3a1e', '#141010', '#6b4a2a', '#c9a46a'];

export function modernAc({ kok, M, KIT, TAKIM, dil = 'tr', ipucu = null }) {
  const ifr = document.createElement('iframe');
  ifr.className = 'km3-ifr'; ifr.title = '3B stadyum'; ifr.setAttribute('aria-hidden', 'true'); ifr.tabIndex = -1;
  ifr.src = `modern/index.html?cbm=1&dil=${dil === 'en' ? 'en' : 'tr'}`;
  kok.prepend(ifr);
  const oyuncular = [...M.players];                            // sabit sıra: dizideki yeri köprüdeki numarası
  const once = oyuncular.map(p => ({ o: p.o, gk: p.gk, kc: p.kc || 0, dalis: null, disari: false }));
  let hazir = false, kuruldu = false, kapali = false, kamera = 0, bekleme = 0, son = '';
  const bekleyen = [];
  const no = (p, i) => p.o?.no ?? (i % 11) + 1;
  const sac = p => SAC[Math.abs([...String(p.o?.id ?? p.ad ?? '')].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) % SAC.length];
  const kurulum = () => JSON.stringify({
    ev: { kisa: TAKIM[0].kisa, ad: TAKIM[0].ad, c1: KIT[0].shirt, c2: KIT[0].shorts },
    dep: { kisa: TAKIM[1].kisa, ad: TAKIM[1].ad, c1: KIT[1].shirt, c2: KIT[1].shorts },
    oy: oyuncular.map((p, i) => [p.team, no(p, i), p.gk ? 1 : 0, p.skin || '#e2b48c', sac(p)]),
  });
  function pencere() { try { return ifr.contentWindow; } catch (e) { return null; } }
  /* her karede: oyuncular, top, skor, saat; yeni olaylar (vuruş, kaleci uçuşu, değişiklik, kırmızı kart, gol) */
  function yayinla(dt) {
    if (kapali) return false;
    const w = pencere();
    if (!hazir) {
      bekleme += dt;
      if (w && w.__cbmHazir) { hazir = true; kok.classList.add('km3-hazir'); ipucu?.(); }
      else { if (bekleme > 25) kapat(); return false; }            // 25 sn'de açılmadıysa klasik görünümle sürer
    }
    if (!kuruldu) { w.__cbmKurulum = kurulum(); kuruldu = true; }
    const sahada = new Set(M.players), b = M.ball, k = [];
    oyuncular.forEach((p, i) => {
      const s = once[i];
      if (!sahada.has(p)) { k.push(-99, -99, 0, 0); if (!s.disari) { s.disari = true; bekleyen.push(['atildi', i]); } return; }
      k.push(+p.x.toFixed(2), +p.y.toFixed(2), +p.vx.toFixed(2), +p.vy.toFixed(2));
      if (p.o !== s.o || p.gk !== s.gk) { s.o = p.o; s.gk = p.gk; bekleyen.push(['degisiklik', i, no(p, i), p.skin || '#e2b48c', sac(p), p.gk ? 1 : 0]); }
      const kc = p.kc || 0; if (kc > s.kc + 0.05 && M.son === p) bekleyen.push(['vurus', i, Math.min(1, Math.hypot(b.vx, b.vy) / 28)]); s.kc = kc;
      if (p.dalis && p.dalis !== s.dalis) { bekleyen.push(['uc', i, (p.dalis.y - p.y) * (p.team === 0 ? 1 : -1) >= 0 ? 1 : -1]); } s.dalis = p.dalis || null;
    });
    const gol = M.goller[M.goller.length - 1];
    const kare = { k, b: [+b.x.toFixed(2), +b.y.toFixed(2), +b.z.toFixed(2), +b.vx.toFixed(2), +b.vy.toFixed(2)], s: M.skor, dk: String(M.saatYazi()).replace(/'/g, ''),
      yon0: M.sagaMi(0) ? 1 : -1, d: M.bitti ? 'bitti' : M.kutlama > 0 && gol ? 'gol' + gol.t : 'oyun' };
    const metin = JSON.stringify(kare);
    if (metin !== son) { w.__cbmKare = metin; son = metin; }
    if (bekleyen.length) { w.__cbmOlay = (w.__cbmOlay || []).concat(bekleyen.splice(0)); }
    w.__cbmKamera = kamera;
    return true;
  }
  function olay(tur, takim) {                                  // motor olayı: gol, düdük
    if (tur === 'gol') { const g = M.goller[M.goller.length - 1]; if (g) bekleyen.push(['gol', g.t]); }
    else if (tur === 'devre' || tur === 'bitti') bekleyen.push(['duduk', tur === 'bitti' ? 3 : 2]);
  }
  function kameraDegistir() { kamera = (kamera + 1) % 5; return ['Yayın', 'Tele', 'Dinamik', 'Saha kenarı', 'Yakın'][kamera]; }
  function kapat() { kapali = true; kok.classList.remove('km3-hazir'); try { ifr.src = 'about:blank'; } catch (e) { /* */ } ifr.remove(); }
  return { yayinla, olay, kameraDegistir, kapat, get hazir() { return hazir && !kapali; } };
}
