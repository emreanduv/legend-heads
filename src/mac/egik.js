/* Maç günü — eğik yayın kamerası. İki mod:
   izle : maç kendi kendine oynanır (hız x1/x2/x4, sonuca git)
   oyna : kendi takımını yönetirsin — yön tuşları/WASD koş, X pas (topsuzken oyuncu değiştir), Z şut (topsuzken top kapma), P duraklat.
   Telefonda: sol yarıda sanal kol, sağ altta PAS ve ŞUT düğmeleri.
   Oyuncu güçleri gerçek özelliklerden gelir: hız, top sürme, pas, bitiricilik, top kapma, kaleci refleksi. */
import { dikkat, uygunYedek } from './degisim.js';
import { motorKur, L, WD, KALE_Y0, KALE_Y1 } from './motor.js';
import { stadyumKur, stadyumCiz, ledKur, ledTuval, ledCiz } from './stadyum.js';
import { tribunSesi } from './tribunSes.js';
import { otoDegTercihi, otoDegTercihiYaz, otoTaktikTercihi, otoTaktikTercihiYaz, atlaNot } from './tercih.js';
import { anlatimKur } from './anlatim.js';
import { kulubeKur } from './kulube.js';
import { cozumle, cozumHtml } from './cozumleme.js';
import { istatPencere } from './macIstat.js';
import { talimatHtml, talimatVer } from './talimatPencere.js';
import { inkFor, chipZemin, acikYazi } from '../ui/parca.js';
import { HAVA_IKON, HAVA_AD } from '../core/hava.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Panolar: yalnız "MR. ANDUV!" ve App Store ya da Google Play'de herkese açık ürünlerimiz. Sosyal ağ, müzik hizmeti, site ya da başka marka adı yazılmaz (test/pano). */
export const PANO_ANA = ['MR. ANDUV!', '#141414', '#f3d35a'];
export const PANO_URUN = [['KAPTAN MECİT', '#c8102e', '#ffffff'], ['CHAMPION BATTLE MANAGER', '#2e9e44', '#ffffff'], ['KERVAN YOLU', '#1a2b20', '#f2b632'], ['MALAZGİRT AKINCILARI', '#7a1f3d', '#f2c230'],
  ['KURT YOLU', '#1d2b38', '#ffffff'], ['TAMGA YOLU', '#3a2412', '#e8b04a'], ['KARAGÖZ İLE HACİVAT', '#1c130d', '#e0b048'], ['YOKUŞ YOLU', '#1d3157', '#f3c04d'],
  ['YEL KANADI', '#0b1620', '#2fe3cf'], ['DÖNEN SOFRA', '#a83e20', '#fff0d6'], ['NUTUK SALONU', '#132545', '#ffffff'], ['YAŞAM REHBERİ', '#14171a', '#e9d8a6']];
/* ürünler karışık sırada döner; her dört üründen sonra bir MR. ANDUV! */
export function adPool() {
  const a = PANO_URUN.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.flatMap((x, i) => i % 4 ? [x] : [PANO_ANA, x]);
}

/* Renk yardımcıları */
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const fark = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const parlak = h => { const [r, g, b] = rgb(h); return (r * 299 + g * 587 + b * 114) / 1000; };
const yaziRengi = inkFor;   // G154: takım rengi üstünde kontrastı yüksek olan (siyah/beyaz)
const koyu = (h, k = .55) => '#' + rgb(h).map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('');
function formalar(ev, dep) {
  const f = (s, o) => ({ shirt: s, shorts: fark(s, o) < 40 ? koyu(s) : o, sock: s });
  const a = f(ev.renk1, ev.renk2);
  let bs = dep.renk1, bo = dep.renk2;
  if (fark(bs, a.shirt) < 120) { [bs, bo] = [dep.renk2, dep.renk1]; if (fark(bs, a.shirt) < 120) { bs = parlak(a.shirt) > 150 ? '#1e2329' : '#f1f1ec'; bo = dep.renk1; } }
  const b = f(bs, bo);
  a.gk = '#2e9a4a'; b.gk = fark('#e8a020', b.shirt) < 90 ? '#7a3fb0' : '#e8a020';
  if (fark(a.gk, b.shirt) < 90 || fark(a.gk, a.shirt) < 90) a.gk = '#1f8fb8';
  const renkler = [a.shirt, b.shirt, a.gk, b.gk];            // hakem formasu: iki takımdan ve kalecilerden en ayrık renk
  const hk = ['#1b1d20', '#e9d23a', '#d8343d', '#25b4c4', '#e7ecef'].map(c => [c, Math.min(...renkler.map(r => fark(c, r)))]).sort((x, y) => y[1] - x[1])[0][0];
  a.hakem = { shirt: hk, shorts: '#15171a', sock: '#15171a' };
  return [a, b];
}

/* ---------- maçın akışı: baskı (momentum) + xG yarışı ----------
   s.akis: dakika başına [yarı, dakika, baskı farkı (ev − dep), xG ev, xG dep] (motor.js akisOrnek). Baskı topun hangi üçte birlikte
   kimde olduğundan, sivri uçlar şutların xG'sinden gelir; düzgünleştirilir. Üstte ev sahibinin, altta deplasmanın rengi. */
function gorunurRenk(c, yedek) { return parlak(c) < 70 ? yedek : c; }
export function akisGrafik(s, kit, adlar, { kucuk = false } = {}) {
  const A = s.akis || []; if (A.length < 3) return '';
  const n = A.length, W = 400, Hm = kucuk ? 34 : 64, Hx = kucuk ? 0 : 84, ust = kucuk ? 0 : 16, alt = kucuk ? 0 : 18, H = ust + Hm + (Hx ? 14 + Hx : 0) + alt;
  const r0 = gorunurRenk(kit[0].shirt, '#cfd6cc'), r1 = gorunurRenk(kit[1].shirt, '#9aa6b4');
  const x = i => (i + 0.5) / n * W;
  // baskı: dakikanın baskı farkı + şut sivri ucu, üstel düzgünleştirme
  let e = 0; const m = A.map(a => (e = e * 0.62 + (a[2] + (a[3] - a[4]) * 2.4) * 0.38));
  const mx = Math.max(0.6, ...m.map(Math.abs)), orta = ust + Hm / 2, bw = Math.max(1, W / n - 0.6);
  let svg = m.map((v, i) => { const h = Math.abs(v) / mx * (Hm / 2 - 1); return h < 0.4 ? '' : `<rect x="${(x(i) - bw / 2).toFixed(1)}" y="${(v > 0 ? orta - h : orta).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${v > 0 ? r0 : r1}" opacity=".9"/>`; }).join('');
  svg += `<line x1="0" x2="${W}" y1="${orta}" y2="${orta}" stroke="rgba(255,255,255,.25)" stroke-width="1"/>`;
  // devre çizgileri
  for (let i = 1; i < n; i++) if (A[i][0] !== A[i - 1][0]) { const xx = (x(i - 1) + x(i)) / 2; svg += `<line x1="${xx}" x2="${xx}" y1="${ust}" y2="${H - alt}" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 3"/>`; }
  if (!kucuk) {
    svg += `<text x="0" y="11" fill="#c9cfc6" font-size="${yz(11)}" font-weight="600">Baskı</text>`;
    // xG yarışı: birikimli adım çizgisi + gol işaretleri
    const y0 = ust + Hm + 14, c = [0, 0], nok = [[], []], son = [0, 0];
    A.forEach((a, i) => { for (const t of [0, 1]) { const once = c[t]; c[t] += a[3 + t]; nok[t].push(`${(i / n * W).toFixed(1)},${once}`, `${(i / n * W).toFixed(1)},${c[t]}`); } });
    for (const t of [0, 1]) { nok[t].push(`${W},${c[t]}`); son[t] = s.xg ? +s.xg[t] : c[t]; }   // etiket: maçın gerçek xG'si (dakika yuvarlamasından bağımsız)
    const xm = Math.max(1, son[0], son[1]) * 1.08, yy = v => (y0 + Hx - v / xm * Hx).toFixed(1);
    for (const t of [0, 1]) svg += `<polyline fill="none" stroke="${t ? r1 : r0}" stroke-width="2.2" points="${nok[t].map(p => { const [a, b] = p.split(','); return `${a},${yy(+b)}`; }).join(' ')}"/>`;
    const yari = d => d <= 45 ? 1 : d <= 90 ? 2 : d <= 105 ? 3 : 4;
    for (const g of s.goller || []) {
      const dk = g.dk + (g.ek || 0), hy = g.ek ? yari(g.dk) : yari(g.dk);
      let i = A.findIndex(a => a[0] === hy && a[1] >= dk); if (i < 0) i = A.findLastIndex(a => a[0] === hy); if (i < 0) continue;
      let cv = 0; for (let k = 0; k <= i; k++) cv += A[k][3 + g.t];
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${yy(cv)}" r="4.2" fill="${g.t ? r1 : r0}" stroke="#fff" stroke-width="1.4"/>`;
    }
    svg += `<text x="0" y="${y0 - 3}" fill="#c9cfc6" font-size="${yz(11)}" font-weight="600">xG yarışı</text>`;
    svg += `<text x="${W}" y="${y0 - 3}" text-anchor="end" font-size="${yz(11)}" font-weight="700"><tspan fill="${acikYazi(r0)}">${esc(adlar[0])} ${son[0].toFixed(2)}</tspan><tspan fill="#c9cfc6"> · </tspan><tspan fill="${acikYazi(r1)}">${son[1].toFixed(2)} ${esc(adlar[1])}</tspan></text>`;
    const etk = [[0, "1'"], [A.findIndex(a => a[0] === 2), "46'"], [n - 1, A[n - 1][1] + "'"]].filter(([i]) => i > 0 || i === 0);
    for (const [i, t] of etk) svg += `<text x="${Math.min(W - 12, x(i)).toFixed(1)}" y="${H - 4}" fill="#8f978d" font-size="${yz(11)}" text-anchor="${i === 0 ? 'start' : 'middle'}">${t}</text>`;
  }
  return `<div class="akis${kucuk ? ' kucuk' : ''}"${kucuk ? '' : ' data-baslik="Maçın akışı"'}><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Maçın akışı">${svg}</svg></div>`;
}

/* tuvale ve çizime yazılan yazılar da Yazı boyutu ayarını izler; 11'in altına inmez */
const yz = n => Math.max(11, Math.round(n * (window.YaziBoyutu?.oran() || 1) * 10) / 10);
/* maç hızı: son izlenen maçta seçilen hız sonraki maçlarda da geçerli (x1 / x2 / x4) */
function izlemeOku() { try { return localStorage.getItem('cbm-izleme') === 'onemli' ? 'onemli' : 'tam'; } catch (e) { return 'tam'; } }
const izlemeYazi = (v, en) => v === 'onemli' ? (en ? '🎬 Highlights' : '🎬 Önemli anlar') : (en ? '🎬 Full match' : '🎬 Tam maç');
function hizOku() { try { const v = +localStorage.getItem('cbm-hiz'); return [1, 2, 4].includes(v) ? v : 1; } catch (e) { return 1; } }
export function macAc({ kok, ev, dep, evXI, depXI, takimlar = null, yonetici = 0, mod = 'izle', benim = -1, uzatmaFark = null, bitince, cikis, gorunum = 'klasik', dil = 'tr', canli = null, moral = null, hava = null, basSaat = 20 }) {
  const TAKIM = [ev, dep];
  const KIT = formalar(ev, dep);
  const oyna = mod === 'oyna' && benim >= 0;

  /* ---------- DOM ---------- */
  const dokunmatik = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
  kok.innerHTML = `<div class="mac${dokunmatik ? ' dokunmatik' : ''}">
    <canvas></canvas><div class="vig"></div>
    <div class="top">
      <div class="skorK"><div class="skor" aria-label="Skor"><div class="clk">0'</div><div class="hv" hidden></div>
        <div class="t" style="background:${chipZemin(KIT[0].shirt)};color:${yaziRengi(chipZemin(KIT[0].shirt))}"><b>${esc(ev.kisa)}</b><span class="s1">0</span></div>
        <div class="t" style="background:${chipZemin(KIT[1].shirt)};color:${yaziRengi(chipZemin(KIT[1].shirt))}"><span class="s2">0</span><b>${esc(dep.kisa)}</b></div></div><div class="akisCanli" title="Maçın akışı: üstte ${esc(ev.kisa)}, altta ${esc(dep.kisa)} baskısı"></div></div>
      <div class="ctrls">${oyna ? '' : `<button class="mbtn" data-m="hiz" type="button">Hız x${hizOku()}</button><button class="mbtn" data-m="izleme" type="button" title="Tam maç / yalnız önemli anlar">${izlemeYazi(izlemeOku(), dil === 'en')}</button><button class="mbtn" data-m="sonuc" type="button">Sonuca git</button>`}<button class="mbtn" data-m="mi" type="button" aria-label="Maç istatistikleri" title="Maç istatistikleri">📈</button>${yonetici >= 0 && takimlar ? '<button class="mbtn deg" data-m="degisiklik" type="button">🔁 Değişiklik</button><button class="mbtn as-d" data-m="asistan" type="button">🤖</button>' : ''}${canli ? '<button class="mbtn" data-m="tablo" type="button" aria-label="Canlı puan durumu" title="Canlı puan durumu">📊</button>' : ''}${gorunum === 'modern' ? '<button class="mbtn km3-kam" data-m="kamera" type="button" aria-label="Kamera">🎥</button>' : ''}<button class="mbtn ses-d" data-m="ses" type="button" aria-label="Tribün sesi">🔊</button>${gorunum === 'modern' ? '' : `<button class="mbtn" data-m="b2" type="button" title="2B saha / yayın kamerası">${(() => { try { return localStorage.getItem('cbm-2b') !== '0'; } catch (e) { return true; } })() ? (dil === 'en' ? '🎥 3D' : '🎥 Yayın') : '🗺 2B'}</button>`}<button class="mbtn" data-m="dur" type="button">Duraklat</button></div>
    </div>
    <div class="bot"><div class="tl"><div class="fill"></div><span style="left:6px">BŞ</span><span style="left:calc(50% - 8px)">İY</span><span style="right:6px">MS</span></div>
      <div class="strip">Maç başlamak üzere</div></div>
    ${oyna ? `<div class="dokun"><div class="kol"><i></i></div><button class="tus pas" type="button">PAS<small>X</small></button><button class="tus sut" type="button">ŞUT<small>Z</small></button></div>` : ''}
    <div class="tekrar-r" hidden aria-label="Tekrar">R</div>
    <div class="atla-r" hidden>${dil === 'en' ? '⏩ Next highlight' : '⏩ Sonraki önemli an'}</div>
    ${canli ? `<div class="canli" hidden><div class="cb">${dil === 'en' ? 'Live table' : 'Canlı puan durumu'}</div><div class="ck"><table><thead><tr><th></th><th></th><th class="ad"></th><th>${dil === 'en' ? 'Pld' : 'O'}</th><th>${dil === 'en' ? 'F' : 'A'}</th><th>${dil === 'en' ? 'A' : 'Y'}</th><th>${dil === 'en' ? 'Pts' : 'P'}</th></tr></thead><tbody></tbody></table></div><div class="cd"></div></div>` : ''}
    <div class="tekrar" hidden><span>TEKRAR</span><b></b><button class="mbtn" data-m="tekrarGec" type="button">Geç ▶︎</button></div>
    <div class="devre ov2" hidden></div>
    <div class="ov"><h1>${esc(ev.ad)} – ${esc(dep.ad)}</h1>
      <div class="sub">${oyna ? (dokunmatik ? 'Ekranın sol yarısında parmağını kaydır: koş · PAS · ŞUT<br>Topsuzken PAS oyuncu değiştirir, ŞUT top kapar.' : 'Yön tuşları / WASD koş · X pas · Z şut · P duraklat<br>Topsuzken X oyuncu değiştirir, Z top kapar.') : 'Maç kendi kendine oynanır, kamera topu takip eder.'}</div>
      <div class="row"><button class="mbtn big" data-m="basla" type="button">${oyna ? '🎮 Maça çık' : '▶︎ Maçı başlat'}</button>${oyna ? '' : '<button class="mbtn" data-m="sonuc" type="button">⏩ Sonucu gör</button>'}<button class="mbtn" data-m="cik" type="button">Vazgeç</button></div>
      <div class="row"><button class="mbtn ses-ov" data-m="ses" type="button">🔊 Tribün sesi: açık</button>${yonetici >= 0 && takimlar ? '<button class="mbtn as-ov" data-m="asistan" type="button"></button><button class="mbtn as-ov" data-m="asTaktik" type="button"></button>' : ''}</div>
      ${yonetici >= 0 && takimlar && !oyna ? '<div class="dv-not atla-not" data-ceviri="yok"></div>' : ''}
      ${uzatmaFark != null ? '<div class="dv-not">Eleme maçı: eşitlikte 2×15 dakika uzatma (+1 değişiklik hakkı), sonra penaltılar.</div>' : ''}
      <div class="sig">Bir Mr. Anduv! yapımıdır.</div></div>
  </div>`;
  const $ = s => kok.querySelector(s);
  const cv = $('canvas'), ctx = cv.getContext('2d');
  let W = 0, H = 0, F = 1, DPR = 1;
  /* sayfa kaymış ya da yakınlaşmışsa (iOS) maç katmanı görünen alana oturtulur; yoksa döndürene kadar kayık kalıyordu */
  const html = typeof document !== 'undefined' ? document.documentElement : null; html?.classList?.add('arena-on'); try { window.scrollTo?.(0, 0); } catch (e) { /* yok */ }
  function oturt() {
    const v = window.visualViewport; if (!v || !kok.style) return;
    const z = window.__cbmZoom || 1;   // tarayıcıda Ekran ölçeği (CSS zoom): görünen alan yakınlaştırmaya bölünür
    const yer = { left: v.offsetLeft / z + 'px', top: v.offsetTop / z + 'px', width: v.width / z + 'px', height: v.height / z + 'px', right: 'auto', bottom: 'auto' };
    for (const k in yer) if (kok.style[k] !== yer[k]) kok.style[k] = yer[k];
  }
  oturt();
  let KL = null;                                               // kulübe paneli (aşağıda kurulur)
  function resize() { oturt(); KL?.yerlestir(); DPR = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); F = Math.max(W, H * 1.35) * 0.82; }
  /* telefon döndürülünce (iOS'ta 'resize' yeni boyuttan önce gelebiliyor) boyut gecikmeli ve her karede yeniden denetlenir */
  const resizeGec = () => { resize(); setTimeout(resize, 120); setTimeout(resize, 400); };
  window.addEventListener('resize', resizeGec); window.addEventListener('orientationchange', resizeGec); window.visualViewport?.addEventListener('resize', resizeGec); window.visualViewport?.addEventListener('scroll', oturt); resize();
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- kamera ---------- */
  const cam = { tx: 52.5, ty: 30, yaw: 0.42, tilt: 0.6, R: 44 };
  const ISIK = basSaat < 18 ? { ad: 'gunduz', gok: ['#3d7fd6', '#b9d6f2'], cim: ['#4a8f33', '#55a03b'], dis: '#3a6a2a', ufuk: 'rgba(255,255,255,.10)', ton: '', vinyet: 0.16 }
    : basSaat < 20 ? { ad: 'gunbatimi', gok: ['#2b3a66', '#f08a4b'], cim: ['#41802e', '#4a8c34'], dis: '#30561f', ufuk: 'rgba(255,170,100,.22)', ton: 'rgba(255,140,60,.11)', vinyet: 0.24 }
    : { ad: 'gece', gok: ['#050a1c', '#101a33'], cim: ['#3f7f2d', '#468a32'], dis: '#2d5a22', ufuk: 'rgba(255,245,220,.06)', ton: '', vinyet: 0.30 };
  let genis = 1;                                               // 1: bütün stadyum (açılış planı), 0: yayın kamerası
  function updCam() {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), ct = Math.cos(cam.tilt), s = Math.sin(cam.tilt);
    cam.fx = sy * ct; cam.fy = cy * ct; cam.fz = -s; cam.rx = cy; cam.ry = -sy; cam.ux = sy * s; cam.uy = cy * s; cam.uz = ct;
    cam.px = cam.tx - cam.fx * cam.R; cam.py = cam.ty - cam.fy * cam.R; cam.pz = -cam.fz * cam.R;
  }
  function P(x, y, z) {
    const vx = x - cam.px, vy = y - cam.py, vz = z - cam.pz;
    const d = vx * cam.fx + vy * cam.fy + vz * cam.fz; if (d < 0.5) return null;
    const X = vx * cam.rx + vy * cam.ry, Y = vx * cam.ux + vy * cam.uy + vz * cam.uz, s = F / d;
    return { x: W / 2 + X * s, y: H * 0.52 - Y * s, s, d };
  }
  function quad(pts, fill) {
    const q = pts.map(p => P(p[0], p[1], p[2] || 0)); if (q.some(v => !v)) return;
    ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }

  /* ---------- saha çizgileri ---------- */
  function dens(pts, step = 2.5) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; const n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / step)); for (let k = 0; k < n; k++) o.push([a + (c - a) * k / n, b + (d - b) * k / n]); } o.push(pts[pts.length - 1]); return o; }
  function arc(cx, cy, r, a0, a1, n = 40) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
  const LINES = [dens([[0, 0], [L, 0], [L, WD], [0, WD], [0, 0]], 3), dens([[L / 2, 0], [L / 2, WD]], 3), arc(L / 2, 34, 9.15, 0, Math.PI * 2, 64),
    dens([[0, 13.84], [16.5, 13.84], [16.5, 54.16], [0, 54.16]]), dens([[L, 13.84], [L - 16.5, 13.84], [L - 16.5, 54.16], [L, 54.16]]),
    dens([[0, 24.84], [5.5, 24.84], [5.5, 43.16], [0, 43.16]]), dens([[L, 24.84], [L - 5.5, 24.84], [L - 5.5, 43.16], [L, 43.16]]),
    arc(11, 34, 9.15, -0.927, 0.927, 20), arc(L - 11, 34, 9.15, Math.PI - 0.927, Math.PI + 0.927, 20)];
  const SPOTS = [[11, 34], [L - 11, 34], [L / 2, 34]];

  /* ---------- stadyum (Kaptan Mecit mimarisi) ve LED panolar ---------- */
  const STAD = stadyumKur(ev, dep), LED = ledKur(adPool()), boards = [];
  for (let x = -6; x < 111; x += 6.5) boards.push({ tl: [x, 71, 0.95], tr: [x + 6.5, 71, 0.95], bl: [x, 71, 0], len: 6.5 });
  for (let y = 70; y > -2; y -= 6) boards.push({ tl: [110, y, 0.95], tr: [110, y - 6, 0.95], bl: [110, y, 0], len: 6 });
  for (let y = -2; y < 70; y += 6) boards.push({ tl: [-5, y, 0.95], tr: [-5, y + 6, 0.95], bl: [-5, y, 0], len: 6 });
  const ledBilgi = () => { const m = Math.floor(M.clock / 60); return { gol: M.kutlama > 0, skor: M.skor, dk: M.saatYazi(),
    ev: { kisa: ev.kisa, renk1: KIT[0].shirt, renk2: KIT[0].shorts }, dep: { kisa: dep.kisa, renk1: KIT[1].shirt, renk2: KIT[1].shorts } }; };
  function drawBoard(bd, i, B) {
    const a = P(...bd.tl), b = P(...bd.tr), c = P(...bd.bl); if (!a || !b || !c || a.d < 2 || b.d < 2) return;
    if (Math.max(a.x, b.x) < -20 || Math.min(a.x, b.x) > W + 20) return;
    const cvs = ledTuval(LED, i, B); ledCiz(LED, i, B);
    const S = 100, len = bd.len * S, h = 0.95 * S;
    ctx.setTransform(DPR * (b.x - a.x) / len, DPR * (b.y - a.y) / len, DPR * (c.x - a.x) / h, DPR * (c.y - a.y) / h, DPR * a.x, DPR * a.y);
    ctx.drawImage(cvs, 0, 0, len, h);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  /* ---------- motor ---------- */
  const evEl = $('.strip');
  let hizli = false, running = false, paused = false, speed = hizOku(), bitisGosterildi = false;
  const SES = tribunSesi();
  /* tribün hali (Kaptan Mecit 3'teki gibi): her tribün kendi takımı için — golde atanın taraftarı zıplar, öbürü yıkılır; hücumda hücum edenin taraftarı kıpırdanır */
  const TH = { hucum: 0, ger: 0 };
  function tribunHal() {
    if (M.kutlama > 0) { const t = M.goller[M.goller.length - 1]?.t ?? 0; return { ev: t === 0 ? 1 : 0, dep: t === 1 ? 1 : 0, uzgunEv: t === 1 ? 1 : 0, uzgunDep: t === 0 ? 1 : 0 }; }
    const k = TH.ger * 0.3; return { ev: TH.hucum === 0 ? k : 0, dep: TH.hucum === 1 ? k : 0, uzgunEv: 0, uzgunDep: 0 };
  }
  function sesDugme() { for (const b of (kok.querySelectorAll?.('[data-m="ses"]') || [])) { b.textContent = b.classList.contains('ses-ov') ? `${SES.acik ? '🔊' : '🔇'} Tribün sesi: ${SES.acik ? 'açık' : 'kapalı'}` : SES.acik ? '🔊' : '🔇'; b.title = SES.acik ? 'Tribün sesini kapat' : 'Tribün sesini aç'; } }
  sesDugme();
  SES.degisince = sesDugme;
  /* yardımcının iki ayrı izni: oyuncu değişikliği; diziliş ve zihniyet. Düğme şu an ne olduğunu yazar */
  const asYazi = () => M.asistan[yonetici] ? '🤖 Oyuncu değişikliği: yardımcı yapar' : '🤖 Oyuncu değişikliği: sen yaparsın';
  const atYazi = () => M.asistanTaktik[yonetici] ? '📐 Dizilişi de değiştirebilir: açık' : '📐 Dizilişi de değiştirebilir: kapalı';
  const atla_ = () => '⏩ ' + atlaNot(dil === 'en', { ad: dil === 'en' ? 'Skip to result' : 'Sonuca gidersen', kural: !!M.T[yonetici].deg, elle: !!M.degisiklik[yonetici].elle, taktik: !!M.asistanTaktik[yonetici] });
  function asistanDugme() {
    const a = !!M.asistan[yonetici], k = !!M.asistanTaktik[yonetici];
    for (const b of (kok.querySelectorAll?.('[data-m="asistan"]') || [])) { b.textContent = b.classList.contains('as-d') ? '🤖' : asYazi(); b.classList.toggle('on', a); b.title = a ? 'Değişiklikleri yardımcı antrenör yapıyor (yorgunluk, sakatlık, maç notu, skor). Kapatmak için tıkla.' : 'Değişiklikleri sen yapıyorsun. Yardımcı antrenöre bırakmak için tıkla.'; }
    for (const b of (kok.querySelectorAll?.('.atla-not') || [])) b.textContent = atla_();
    for (const b of (kok.querySelectorAll?.('[data-m="asTaktik"]') || [])) { b.textContent = atYazi(); b.classList.toggle('on', k); b.title = k ? 'Yardımcın skora göre dizilişi ve zihniyeti kendisi değiştirir. Kapatmak için tıkla.' : 'Dizilişini ve zihniyetini yalnız sen değiştirirsin. Yardımcına izin vermek için tıkla.'; }
  }
  function evt(t, tur = '', takim = null) {
    if (hizli) return; evEl.textContent = t; evEl.classList.remove('yorum'); evEl.style?.setProperty?.('--tk', takim === 0 || takim === 1 ? KIT[takim].shirt : 'transparent'); evEl.classList.toggle('goal', tur === 'gol');
    if (tur) AN?.olay(tur, takim); for (const k of ['kart', 'kirmizi', 'var', 'ofsayt', 'penalti']) evEl.classList.toggle(k, tur === k);
    if (tur) SES.olay(tur, tur === 'gol' ? { ev: M.goller[M.goller.length - 1]?.t === 0 } : tur === 'bitti' ? { evKazandi: M.penaltilar ? M.penaltilar.gol[0] > M.penaltilar.gol[1] : M.skor[0] > M.skor[1], depKazandi: M.penaltilar ? M.penaltilar.gol[1] > M.penaltilar.gol[0] : M.skor[1] > M.skor[0] } : tur === 'penGol' || tur === 'penKacti' ? { ev: M.penaltilar?.at[0] > M.penaltilar?.at[1] } : { t: takim });
    MD?.olay(tur, takim);
    if (tur === 'gol') tekrarIste = true;
    if (tur === 'sakat' && M.sonSakat?.team === yonetici && takimlar && yonetici >= 0 && !M.asistan[yonetici]) sakatPanelIste = true;
    if (tur === 'degisiklik' && $('.dgp')) degCiz(); if (tur && tur !== 'basla') KL?.guncelle(true);
  }
  /* maç istatistikleri penceresi: maç oynanırken açılınca oyun durur */
  let miOnce = null, miSekme = 'genel', miTakim = yonetici >= 0 ? yonetici : 0, miDurdurdu = false;
  function miCiz() {
    const d = $('.mip'); if (!d) return;
    d.innerHTML = istatPencere({ s: M.sonuc(), adlar: [ev.kisa || ev.ad, dep.kisa || dep.ad], renk: [chipZemin(KIT[0].shirt), chipZemin(KIT[1].shirt)], dil, esc, sekme: miSekme, takim: miTakim, dk: M.saatYazi(), talimat: yonetici >= 0 && takimlar && !M.bitti && !M.penaltilar ? () => talimatHtml({ M, t: yonetici, en: dil === 'en', esc }) : null });
  }
  function miAc(sek) {
    if (sek) miSekme = sek; else if (miSekme === 'talimat') miSekme = 'genel';
    if ($('.mip') || $('.dgp') || tekrar) return;
    miOnce = document.activeElement; miDurdurdu = running && !paused && !M.devreArasi; if (miDurdurdu) durdur(true);
    const d = document.createElement('div'); d.className = 'mip'; $('.mac').appendChild(d); miCiz(); d.querySelector('[data-m=miKapat]')?.focus();
  }
  function miKapat() { const d = $('.mip'); if (!d) return; d.remove(); if (miDurdurdu && paused) durdur(false); miDurdurdu = false; (miOnce?.isConnected && miOnce !== document.body && miOnce.offsetParent ? miOnce : [...kok.querySelectorAll('[data-m=mi]')].find(b => b.offsetParent))?.focus(); miOnce = null; }
  let sakatPanelIste = false, AN = null, izleme = oyna ? 'tam' : izlemeOku(), atla = false, kritikT = 0;
  const M = motorKur({ xi: [evXI, depXI], takimlar, olay: (m, tur, t) => evt(m, tur, t), uzatmaFark, hava });
  if (yonetici >= 0 && takimlar) { M.asistan[yonetici] = otoDegTercihi(); M.menajer = yonetici; M.asistanTaktik[yonetici] = otoTaktikTercihi(); }
  AN = anlatimKur({ M, adlar: [ev.kisa || ev.ad, dep.kisa || dep.ad], dil });   // anlatım satırı
  /* kulübe: bilgisayarda, kendi maçında; dar ekranda eski düzen */
  if (yonetici >= 0 && takimlar && !oyna && kok.appendChild) {
    KL = kulubeKur({ kok, M, t: yonetici, dil, esc, renk: [chipZemin(KIT[0].shirt), chipZemin(KIT[1].shirt)], adlar: [ev.kisa || ev.ad, dep.kisa || dep.ad], bilgi: m => evt(m), degisti: () => zihTaze(),
      degisiklikAc: (cikan, giren) => {
        if (!running || M.bitti || M.penaltilar || tekrar) return;
        if (!$('.dgp')) { if (M.devreArasi) { $('.devre').hidden = true; degPanel(true); } else degPanel(); }
        const c = M.players.filter(p => p.team === yonetici).indexOf(cikan), g = giren ? M.yedek[yonetici].indexOf(giren) : -1;
        dgSecim = { cik: c >= 0 ? c : null, gir: g >= 0 ? g : null }; degCiz();
      } });
  }
  function yorumYaz(t, takim) { if (hizli || !t) return; evEl.textContent = t; evEl.classList?.remove?.('goal', 'kart', 'kirmizi', 'var', 'ofsayt', 'penalti'); evEl.classList?.add?.('yorum'); evEl.style?.setProperty?.('--tk', takim === 0 || takim === 1 ? KIT[takim].shirt : 'transparent'); }
  if (typeof window !== 'undefined' && window.__CBM_TEST) window.__M = M;   // yalnız otomatik testler
  M.devreBekle = true;                                        // devre arası: menajer ekranı, değişiklik, taktik
  M.izleyici = true; M.yonetici = yonetici;
  M.adlar(ev.kisa, dep.kisa);
  asistanDugme();
  M.benim = oyna ? benim : -1;
  const players = M.players, ball = M.ball, ref = M.ref;
  /* Modern: aynı maç Kaptan Mecit 3'ün 3B stadyumunda çizilir (hazır olana kadar klasik görünüm) */
  const MD = null;   // Modern (3B) görünüm kaldırıldı (Emre, 25 Ara 2026); maç hep Klasik çizilir
  const dirOf = t => M.sagaMi(t) ? 1 : -1;
  const inp = { k: new Set(), joy: null };
  let ctlT = 0;
  function girisYonu() {                                      // ekran yönü → saha yönü
    let ix = 0, iy = 0;
    if (inp.k.has('ArrowLeft') || inp.k.has('a')) ix -= 1; if (inp.k.has('ArrowRight') || inp.k.has('d')) ix += 1;
    if (inp.k.has('ArrowUp') || inp.k.has('w')) iy += 1; if (inp.k.has('ArrowDown') || inp.k.has('s')) iy -= 1;
    if (inp.joy) { ix += inp.joy.x; iy += inp.joy.y; }
    const m = Math.hypot(ix, iy); if (m < 0.15) return null;
    const fl = Math.hypot(cam.fx, cam.fy), fx = cam.fx / fl, fy = cam.fy / fl;
    const wx = ix * cam.rx + iy * fx, wy = ix * cam.ry + iy * fy, n = Math.hypot(wx, wy);
    return [wx / n, wy / n, Math.min(1, m)];
  }
  function adim(dt) {
    if (oyna) {
      if (ctlT > 0) ctlT -= dt;
      if (M.poss && M.poss.team === benim) M.ctl = M.poss;
      else if (!M.ctl || ctlT <= 0) { M.oyuncuDegistir(false); ctlT = 0.6; }
      M.giris = girisYonu();
    }
    M.adim(dt);
    if (!hizli) kaydet();
    if (M.devreArasi && !devreGosterildi && !hizli && !$('.dgp')) devreAc();   // değişiklik paneli açıksa devre ekranı onu kapatmasın
    else if (!M.devreArasi && devreGosterildi && !$('.dgp')) devreGosterildi = false;   // uzatma öncesi arada yeniden açılsın
    if (M.bitti && !bitisGosterildi) endMatch();
  }
  /* ---------- tekrar: son saniyeler halka kayıtta; gol olunca maçın izlendiği hızın yarısında yeniden oynatılır, ekranda kırmızı R ---------- */
  const KAYIT_N = 330, kayitlar = [], NESNE = [...players, ref];
  let kayitI = 0, tekrarIste = false, tekrar = null, devreGosterildi = false;
  function anlik() {
    const a = new Float32Array(6 + NESNE.length * 5);
    a[0] = ball.x; a[1] = ball.y; a[2] = ball.z; a[3] = ball.vx; a[4] = ball.vy; a[5] = ball.vz;
    NESNE.forEach((p, i) => { const k = 6 + i * 5; a[k] = p.x; a[k + 1] = p.y; a[k + 2] = p.vx; a[k + 3] = p.vy; a[k + 4] = p.ph; });
    return a;
  }
  function uygulaAnlik(a) {
    ball.x = a[0]; ball.y = a[1]; ball.z = a[2]; ball.vx = a[3]; ball.vy = a[4]; ball.vz = a[5];
    NESNE.forEach((p, i) => { const k = 6 + i * 5; p.x = a[k]; p.y = a[k + 1]; p.vx = a[k + 2]; p.vy = a[k + 3]; p.ph = a[k + 4]; });
  }
  function kaydet() { kayitlar[kayitI % KAYIT_N] = anlik(); kayitI++; }
  function tekrarBasla() {
    const n = Math.min(kayitI, 270);                            // golden önceki ~4,5 saniye
    if (n < 30) return;
    const kareler = []; for (let i = kayitI - n; i < kayitI; i++) kareler.push(kayitlar[i % KAYIT_N]);
    for (let i = 0; i < 40; i++) kareler.push(kareler[kareler.length - 1]);        // ağ sallanırken biraz bekle
    const g = M.goller[M.goller.length - 1];
    tekrar = { kareler, i: 0, canli: anlik(), poss: M.poss };
    M.poss = null;
    $('.tekrar').hidden = false; $('.tekrar-r').hidden = false;
    $('.tekrar span').textContent = `TEKRAR · ${speed === 1 ? 'AĞIR ÇEKİM' : 'x' + speed / 2}`;
    $('.tekrar b').textContent = g ? `GOL! ${g.ad}${g.penalti ? ' (penaltı)' : ''}${g.asist ? ` · asist ${g.asist}` : ''}` : 'GOL!';
  }
  function tekrarBitir() {
    if (!tekrar) return;
    uygulaAnlik(tekrar.canli); M.poss = tekrar.poss; tekrar = null;
    $('.tekrar').hidden = true; $('.tekrar-r').hidden = true;
  }
  /* ---------- devre arası oyuncu tablosu : her oyuncunun kondisyonu, morali ve devre notu.
     Moral kariyerdeki gerçek moraldir; takım konuşmasından sonra etkisi ok ile görünür. Kondisyon maçtaki gerçek yorgunluk. ---------- */
  const MORAL_Y = v => (dil === 'en' ? (v <= 5 ? 'Very poor' : v <= 8 ? 'Poor' : v <= 11 ? 'Okay' : v <= 14 ? 'Good' : v <= 17 ? 'Very good' : 'Superb') : (v <= 5 ? 'Çok kötü' : v <= 8 ? 'Kötü' : v <= 11 ? 'Vasat' : v <= 14 ? 'İyi' : v <= 17 ? 'Çok iyi' : 'Mükemmel'));
  function devreOyuncular() {
    if (!(yonetici >= 0 && takimlar)) return '';
    const L = M.players.filter(p => p.team === yonetici && p.o && p.atildi == null);
    if (!L.length) return '';
    const etki = M.konusmaEtki?.[yonetici] ?? 0, ok = etki > 0.004 ? '<i class="y">▲</i>' : etki < 0 ? '<i class="a">▼</i>' : '';
    const en = dil === 'en';
    return `<div class="dv-oy"><table><thead><tr><th></th><th class="ad">${en ? 'Player' : 'Oyuncu'}</th><th>${en ? 'Cond' : 'Kond.'}</th><th>${en ? 'Morale' : 'Moral'}</th><th>${en ? 'Rat' : 'Not'}</th></tr></thead><tbody>${L.map(p => {
      const k = Math.round(p.kond * 100), mv = moral ? moral(p.o.id) : 13, n = M.not(p);
      return `<tr${p.sakat ? ' class="sak"' : ''}><td class="mv">${esc(p.o.mevki || '')}</td><td class="ad">${esc(p.ad)}${p.sakat ? ' ✚' : ''}</td><td><span class="kb"><b style="width:${k}%" class="${k < 70 ? 'd' : k < 82 ? 'o' : ''}"></b></span>${k}%</td><td class="ml ${mv <= 8 ? 'kotu' : mv <= 11 ? 'orta' : 'iyi'}">${MORAL_Y(mv)}${ok}</td><td class="nt ${n >= 7.5 ? 'cok' : n >= 6.8 ? 'iyi' : n < 6 ? 'zayif' : ''}">${n.toFixed(1)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }
  /* ---------- maç sonu oyuncu notları : iki takımın da her oyuncusu, oyuna girip çıkanlar dahil;
     gol, asist, kart, giriş/çıkış dakikası, kondisyon ve maç notu. Menajerin takımı açık gelir, öbür takım sekmeyle ---------- */
  const yuzde = v => dil === 'en' ? v + '%' : '%' + v;
  let sonSekme = yonetici >= 0 ? yonetici : 0;
  function sonSatirlar(t) {
    const say = (id, L) => L.filter(x => x === id).length;
    const golId = M.goller.filter(g => g.t === t && !g.kk).map(g => g.id), asId = M.goller.filter(g => g.t === t).map(g => g.aid);
    const kart = id => { const k = M.kartlar.filter(x => x[0] === t && x[1] === id).map(x => x[2]); return k.includes('K') ? '🟥' : k.includes('S') ? '🟨' : ''; };
    const ols = (id, gir, cik) => `${'⚽'.repeat(say(id, golId))}${say(id, asId) ? '<i class="as">A' + (say(id, asId) > 1 ? say(id, asId) : '') + '</i>' : ''}${kart(id)}${gir != null ? `<i class="gir">▲${gir}'</i>` : ''}${cik != null ? `<i class="cik">▼${cik}'</i>` : ''}`;
    const D = (M.degisimler || []).map((d, i) => ({ d, o: (M.cikanlar?.[d[0]] || [])[(M.degisimler.slice(0, i).filter(x => x[0] === d[0])).length] })).filter(x => x.d[0] === t);
    const satir = [];
    /* oyundan çıkanlar, yerine girenin hemen üstünde (art arda değişiklikte zincir boyunca); dönüş: o oyuncunun giriş dakikası */
    const cikanEkle = inId => { const x = D.find(y => y.d[2] === inId); if (!x) return; const gir = cikanEkle(x.d[1]); satir.push({ mv: x.o?.mevki || '', ad: x.o?.soyad || '?', ol: ols(x.d[1], gir ?? null, x.d[3]), k: null, n: x.d[4] }); return x.d[3]; };
    for (const p of M.players.filter(p => p.team === t && p.o)) {
      if (p.girdi != null) cikanEkle(p.o.id);
      satir.push({ mv: p.o.mevki || '', ad: p.ad, ol: ols(p.o.id, p.girdi ?? null, null), k: Math.round(p.kond * 100), n: M.not(p), sak: p.sakat });
    }
    return satir;
  }
  function sonOyuncular() {
    const en = dil === 'en', t = sonSekme, L = sonSatirlar(t);
    if (!L.length) return '';
    const enIyi = Math.max(...L.map(x => x.n));
    return `<div class="son-oy"><div class="son-sek">${[0, 1].map(i => `<button class="mbtn ${i === t ? 'on' : ''}" data-m="sonSekme" data-v="${i}" type="button">${esc(TAKIM[i]?.kisa || (i ? dep.ad : ev.ad))}</button>`).join('')}</div>
      <div class="dv-oy"><table><thead><tr><th></th><th class="ad">${en ? 'Player' : 'Oyuncu'}</th><th class="ol"></th><th>${en ? 'Cond' : 'Kond.'}</th><th>${en ? 'Rat' : 'Not'}</th></tr></thead><tbody>${L.map(x =>
        `<tr class="${x.k == null ? 'cikti' : ''}${x.sak ? ' sak' : ''}"><td class="mv">${esc(x.mv)}</td><td class="ad">${esc(x.ad)}${x.n === enIyi ? ' <i class="yz">★</i>' : ''}${x.sak ? ' ✚' : ''}</td><td class="ol">${x.ol}</td><td>${x.k == null ? '' : `<span class="kb"><b style="width:${x.k}%" class="${x.k < 70 ? 'd' : x.k < 82 ? 'o' : ''}"></b></span>${x.k}%`}</td><td class="nt ${x.n >= 7.5 ? 'cok' : x.n >= 6.8 ? 'iyi' : x.n < 6 ? 'zayif' : ''}">${x.n.toFixed(1)}</td></tr>`).join('')}</tbody></table></div></div>`;
  }
  /* ---------- devre arası ---------- */
  /* kulübe panelinden de değişebilir: düğmeler hep M.T'yi gösterir */
  function zihTaze() { for (const b of kok.querySelectorAll('.devre [data-m=zih]')) b.classList.toggle('on', b.dataset.v === M.T[yonetici].zihniyet); }
  /* neden böyle oldu: yardımcının ölçülerden çıkardığı üç satır (yalnız kendi maçında) */
  const neden = (s, devre) => yonetici >= 0 && takimlar ? cozumHtml(cozumle(s, yonetici, { devre }), dil === 'en', esc) : '';
  function devreAc() {
    devreGosterildi = true;
    const s = M.sonuc(), g = s.goller;
    const sat = (a, b, c) => `<tr><td>${a}</td><th>${b}</th><td>${c}</td></tr>`;
    const zih = yonetici >= 0 && M.T?.[yonetici] ? `<div class="dv-zih"><span>Zihniyet</span>${[['savunma', '🛡️ Savunma'], ['dengeli', '⚖️ Dengeli'], ['hucum', '⚔️ Hücum']].map(([v, a]) => `<button class="mbtn ${M.T[yonetici].zihniyet === v ? 'on' : ''}" data-m="zih" data-v="${v}" type="button">${a}</button>`).join('')}</div>` : '';
    const d = $('.devre');
    const uz = M.half >= 3;
    d.innerHTML = `<div class="dv-ic"><h2>${uz ? 'Uzatmalara gidiliyor' : 'Devre arası'}</h2><div class="sonskor"><span>${esc(ev.ad)}</span><b>${s.skor[0]} – ${s.skor[1]}</b><span>${esc(dep.ad)}</span></div>
      <div class="sub">${g.map(x => `⚽ ${esc(x.ad)} ${x.dk}${x.ek ? '+' + x.ek : ''}'${x.penalti ? ' (P)' : ''} <small>(${esc(TAKIM[x.t].kisa)})</small>`).join(' · ') || (uz ? 'Normal sürede gol yok.' : 'İlk yarıda gol yok.')}</div>
      ${neden(s, !uz)}
      <table class="istat">${sat(yuzde(s.topla[0]), 'Topla oynama', yuzde(s.topla[1]))}${sat(s.sut[0], 'Şut', s.sut[1])}${sat(s.isabet[0], 'İsabetli şut', s.isabet[1])}${sat(s.korner[0], 'Korner', s.korner[1])}${sat(s.faul[0], 'Faul', s.faul[1])}${sat(s.sari?.[0] ?? 0, '🟨 Sarı kart', s.sari?.[1] ?? 0)}${s.kirmizi && (s.kirmizi[0] || s.kirmizi[1]) ? sat(s.kirmizi[0], '🟥 Kırmızı kart', s.kirmizi[1]) : ''}${sat(s.xg[0].toFixed(2), 'Gol beklentisi', s.xg[1].toFixed(2))}</table>
      ${akisGrafik(s, KIT, [ev.kisa || ev.ad, dep.kisa || dep.ad])}
      ${devreOyuncular()}
      ${zih}
      ${yonetici >= 0 && takimlar && !uz ? `<div class="dv-zih dv-konus"><span>Konuşma</span>${M.konusuldu?.[yonetici] ? `<em>“${esc(M.konusmaTepki || '')}”</em>` : [['ovgu', '👏 Harika gidiyorsunuz'], ['elestiri', '😠 Bu oyun yetmez!'], ['sakin', '🧠 Sakin kalın, plana sadık'], ['yok', '🤐 Sessiz']].map(([v, a]) => `<button class="mbtn" data-m="konus" data-v="${v}" type="button">${a}</button>`).join('')}</div>` : ''}
      <div class="row"><button class="mbtn" data-m="mi" type="button">📈 Maç istatistikleri</button>${yonetici >= 0 && takimlar ? '<button class="mbtn" data-m="dvDegis" type="button">🔁 Oyuncu değişikliği</button>' : ''}<button class="mbtn as-ov" data-m="asistan" type="button"></button><button class="mbtn as-ov" data-m="asTaktik" type="button"></button><button class="mbtn big" data-m="ikinciYari" type="button">▶︎ ${uz ? 'Uzatmaları başlat' : 'İkinci yarıyı başlat'}</button></div>
      <div class="dv-not">${uz ? `2×15 dakika uzatma: her takıma +1 değişiklik hakkı (toplam ${M.hak.sayi}) ve +1 değişiklik arası. Eşitlik bozulmazsa penaltılar.` : `İkinci yarıda takımlar taraf değiştirir. Devre arasındaki değişiklikler ${M.hak.ara} değişiklik arasından sayılmaz.`} Kalan hak: <b>${M.kalanHak(yonetici)}</b>.</div></div>`;
    if (!(yonetici >= 0 && takimlar)) d.querySelectorAll('.as-ov').forEach(b => b.remove()); else asistanDugme();
    d.hidden = false;
  }
  function tusPas() { if (!running || paused) return; if (M.poss === M.ctl && M.ctl) { M.pas(); ctlT = 1; } else { M.oyuncuDegistir(true); ctlT = 1.2; } }
  function tusSut() { if (!running || paused) return; M.sut(); }
  function sonuc() { return M.sonuc(); }
  function endMatch() {
    bitisGosterildi = true; running = false; hizli = false;
    updHud(true);
    const s = sonuc(), g = s.goller;
    const sat = (a, b, c) => `<tr><td>${a}</td><th>${b}</th><td>${c}</td></tr>`;
    const ts = s.toplamSkor || s.skor, uzY = s.uz ? `<div class="sub">${s.uz.pen ? `Uzatmalar sonunda ${ts[0]}-${ts[1]} · penaltılar <b>${s.uz.pen[0]}-${s.uz.pen[1]}</b>` : `Uzatmalarda ${ts[0]}-${ts[1]}`} · 90 dakika ${s.skor[0]}-${s.skor[1]}</div>` : '';
    const ben = yonetici >= 0 && takimlar ? sonSatirlar(yonetici).sort((a, b) => b.n - a.n)[0] : null;   // oyundan çıkanlar da sayılır (alttaki tabloyla aynı liste)
    $('.ov').innerHTML = `<h1>Maç sona erdi</h1><div class="sonskor"><span>${esc(ev.ad)}</span><b>${ts[0]} – ${ts[1]}</b><span>${esc(dep.ad)}</span></div>${uzY}
      <div class="sub">${g.map(x => `⚽ ${esc(x.ad)} ${x.dk}${x.ek ? '+' + x.ek : ''}'${x.penalti ? ' (P)' : ''} <small>(${esc(TAKIM[x.t].kisa)})</small>`).join(' · ') || 'Gol sesi çıkmadı.'}</div>
      ${neden(s, false)}
      <table class="istat">${sat(yuzde(s.topla[0]), 'Topla oynama', yuzde(s.topla[1]))}${sat(s.sut[0], 'Şut', s.sut[1])}${sat(s.isabet[0], 'İsabetli şut', s.isabet[1])}${sat(s.korner[0], 'Korner', s.korner[1])}${sat(s.faul[0], 'Faul', s.faul[1])}${sat(s.ofsayt?.[0] ?? 0, 'Ofsayt', s.ofsayt?.[1] ?? 0)}${sat(s.sari?.[0] ?? 0, '🟨 Sarı kart', s.sari?.[1] ?? 0)}${s.kirmizi && (s.kirmizi[0] || s.kirmizi[1]) ? sat(s.kirmizi[0], '🟥 Kırmızı kart', s.kirmizi[1]) : ''}${sat(s.xg[0].toFixed(2), 'Gol beklentisi', s.xg[1].toFixed(2))}${sat(s.degisiklik[0], 'Değişiklik', s.degisiklik[1])}</table>
      ${akisGrafik(s, KIT, [ev.kisa || ev.ad, dep.kisa || dep.ad])}
      ${ben ? `<div class="sub">⭐ Takımında maçın en iyisi: <b>${esc(ben.ad)}</b> (${ben.n.toFixed(1)})</div>` : ''}
      ${sonOyuncular()}
      <div class="row"><button class="mbtn" data-m="mi" type="button">📈 Maç istatistikleri</button><button class="mbtn big" data-m="bitir" type="button">Devam</button></div><div class="sig">Bir Mr. Anduv! yapımıdır.</div>`;
    $('.ov').hidden = false;
  }

  /* ---------- çizim ---------- */
  function drawPlayer(p, f) {
    const h = P(p.x, p.y, 1.8); if (!h) return;
    const ux = (h.x - f.x) / 1.8, uy = (h.y - f.y) / 1.8, s = f.s;
    const kit = p.team === 2 ? KIT[0].hakem : KIT[p.team];
    const shirt = p.gk ? kit.gk : kit.shirt;
    const sh = P(p.x + 0.55, p.y + 0.4, 0);
    ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath();
    ctx.ellipse(sh ? (sh.x * 0.6 + f.x * 0.4) : f.x, sh ? (sh.y * 0.6 + f.y * 0.4) : f.y, 0.6 * s, 0.24 * s, 0, 0, 6.283); ctx.fill();
    if (p === M.ctl && oyna) { ctx.strokeStyle = '#f3d35a'; ctx.lineWidth = Math.max(1.5, 0.09 * s); ctx.beginPath(); ctx.ellipse(f.x, f.y, 0.85 * s, 0.34 * s, 0, 0, 6.283); ctx.stroke(); }
    const spd = Math.hypot(p.vx, p.vy), sw = Math.sin(p.ph) * Math.min(1, spd / 2.5);
    const at = (k, o) => [f.x + ux * k + o * s, f.y + uy * k];
    const seg = (a, b, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    ctx.lineCap = 'round';
    const hip = at(0.88, 0);
    seg(hip, at(0.02, 0.2 * sw), kit.sock, 0.15); seg(hip, at(0.02, -0.2 * sw), kit.sock, 0.15);
    seg(at(0.08, 0.2 * sw), at(0.02, 0.2 * sw), '#111', 0.17); seg(at(0.08, -0.2 * sw), at(0.02, -0.2 * sw), '#111', 0.17);
    seg(at(0.74, 0), at(0.98, 0), kit.shorts, 0.36);
    seg(at(1.38, 0.17), at(0.98, 0.24 - 0.12 * sw), shirt, 0.12); seg(at(1.38, -0.17), at(0.98, -0.24 + 0.12 * sw), shirt, 0.12);
    seg(at(1.02, 0), at(1.4, 0), shirt, 0.44);
    const hd = at(1.62, 0);
    ctx.fillStyle = p.skin; ctx.beginPath(); ctx.arc(hd[0], hd[1], Math.max(1, 0.13 * s), 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(20,14,10,.75)'; ctx.beginPath(); ctx.arc(hd[0], hd[1] - 0.04 * s, Math.max(0.8, 0.12 * s), Math.PI, 0); ctx.fill();
    if ((p === M.ctl && oyna) || (p === M.poss && p.team !== 2 && !oyna)) {   // isim etiketi
      const eb = yz(Math.max(11, Math.min(15, 0.5 * s))), eh = eb + 1; ctx.font = `600 ${eb}px "Barlow Condensed",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(0,0,0,.55)'; const tw = ctx.measureText(p.ad).width + 8; ctx.fillRect(hd[0] - tw / 2, hd[1] - 0.25 * s - eh, tw, eh);
      ctx.fillStyle = p === M.ctl && oyna ? '#f3d35a' : '#fff'; ctx.fillText(p.ad, hd[0], hd[1] - 0.25 * s - 1);
    }
  }
  function drawFlag(p, f) {                                   // yan hakem bayrağı: ofsaytta havada
    const up = p.bayrak > 0, el = P(p.x + (p.yan === 1 ? 0.25 : -0.25), p.y, up ? 1.45 : 0.95), uc = P(p.x + (p.yan === 1 ? 0.25 : -0.25), p.y, up ? 2.5 : 0.35); if (!el || !uc) return;
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = Math.max(1, 0.05 * f.s); ctx.beginPath(); ctx.moveTo(el.x, el.y); ctx.lineTo(uc.x, uc.y); ctx.stroke();
    const w = Math.max(3, 0.28 * f.s), h = Math.max(2, 0.2 * f.s);
    ctx.fillStyle = '#f2c230'; ctx.fillRect(uc.x, uc.y, w / 2, h); ctx.fillStyle = '#d3302a'; ctx.fillRect(uc.x + w / 2, uc.y, w / 2, h);
  }
  function drawBall() {
    const g = P(ball.x, ball.y, 0), b = P(ball.x, ball.y, ball.z + 0.11); if (!g || !b) return;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(g.x + 0.1 * g.s, g.y, Math.max(1.4, 0.16 * g.s), Math.max(.8, 0.07 * g.s), 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fbfbf6'; ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(1.8, 0.15 * b.s), 0, 6.283); ctx.fill();
  }
  function drawGoal(side) {
    const x = side === 0 ? 0 : L, bx = side === 0 ? -2 : L + 2, y0 = 30.34, y1 = 37.66, h = 2.44;
    const ln = (a, b, c, w) => { const p = P(...a), q = P(...b); if (!p || !q) return; ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * (p.s + q.s) / 2); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); };
    const net = 'rgba(235,235,230,.32)';
    for (let y = y0; y <= y1 + 0.01; y += 0.6) { ln([bx, y, 0], [bx, y, h * 0.8], net, 0.02); ln([x, y, h], [bx, y, h * 0.8], net, 0.02); }
    for (let z = 0; z <= h * 0.8 + 0.01; z += 0.5) ln([bx, y0, z], [bx, y1, z], net, 0.02);
    for (let xx = 0; xx <= 2.01; xx += 0.5) { const X = x + (bx - x) * xx / 2; ln([X, y0, 0], [X, y0, h - (h * 0.2) * xx / 2], net, 0.02); ln([X, y1, 0], [X, y1, h - (h * 0.2) * xx / 2], net, 0.02); }
    ln([x, y0, 0], [x, y0, h], '#fff', 0.12); ln([x, y1, 0], [x, y1, h], '#fff', 0.12); ln([x, y0, h], [x, y1, h], '#fff', 0.12);
  }
  /* ---------- saha kenarı (Emre, 25 Ara 2026: "köşe bayrakları, yedek kulübeleri, soyunma odasına giden tüneller"):
     dört köşe bayrağı, karşı tarafta panoların önünde iki yedek kulübesi (ev solda, deplasman sağda) ve teknik alan
     çizgileri, ortada soyunma odası tünelinin ağzı. Hepsi oyuncularla birlikte uzaklığa göre sıralanıp çizilir. ---------- */
  const KENAR = [];
  for (const [x, y] of [[0, 0], [L, 0], [0, WD], [L, WD]]) KENAR.push({ tip: 'korner', x, y });
  for (const t of [0, 1]) KENAR.push({ tip: 'kulube', t, x0: t === 0 ? L / 2 - 15 : L / 2 + 5, x1: t === 0 ? L / 2 - 5 : L / 2 + 15 });
  KENAR.push({ tip: 'tunel', x0: L / 2 - 2.2, x1: L / 2 + 2.2 });
  const ciz = (pts, fill, kenar) => {
    const q = pts.map(v => P(v[0], v[1], v[2] || 0)); if (q.some(v => !v)) return;
    ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (kenar) { ctx.strokeStyle = kenar; ctx.lineWidth = 1; ctx.stroke(); }
  };
  function drawKenar(k) {
    if (k.tip === 'korner') {
      const a = P(k.x, k.y, 0), b = P(k.x, k.y, 1.5); if (!a || !b) return;
      ctx.strokeStyle = '#f4f4ee'; ctx.lineWidth = Math.max(1, 0.05 * a.s); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      const d = k.x === 0 ? 0.55 : -0.55, sal = Math.sin(performance.now() / 260 + k.x + k.y) * 0.08;
      ciz([[k.x, k.y, 1.5], [k.x + d, k.y + sal, 1.36], [k.x, k.y, 1.12]], '#f2c230', 'rgba(150,40,20,.7)');
      return;
    }
    if (k.tip === 'kulube') {
      const { x0, x1 } = k, yo = WD + 1.3, ya = WD + 2.6, h = 1.8, renk = KIT[k.t].shirt, yan = KIT[k.t].shorts;
      // teknik alan: kulübenin bir metre önünden dokunma çizgisinin bir metre gerisine kesik beyaz çizgi
      ctx.strokeStyle = 'rgba(250,250,245,.55)'; ctx.setLineDash([4, 4]);
      { const q = [[x0 - 1, yo], [x0 - 1, WD + 0.6], [x1 + 1, WD + 0.6], [x1 + 1, yo]].map(v => P(v[0], v[1], 0)); if (!q.some(v => !v)) { ctx.lineWidth = Math.max(1, 0.08 * q[1].s); ctx.beginPath(); q.forEach((v, i) => i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y)); ctx.stroke(); } }
      ctx.setLineDash([]);
      ciz([[x0, ya, 0], [x1, ya, 0], [x1, ya, h], [x0, ya, h]], '#1c2228');                                  // arka duvar
      for (let i = 0; i < 8; i++) {                                                                       // koltuklar ve oturan yedekler
        const x = x0 + 0.7 + i * (x1 - x0 - 1.4) / 7;
        ciz([[x - 0.45, ya - 0.1, 0.5], [x + 0.45, ya - 0.1, 0.5], [x + 0.45, ya - 0.1, 1.05], [x - 0.45, ya - 0.1, 1.05]], renk);
        if (i % 3 !== 2) { const g = P(x, ya - 0.35, 0.75), b2 = P(x, ya - 0.35, 1.25); if (g && b2) { ctx.fillStyle = yan; ctx.beginPath(); ctx.ellipse(g.x, (g.y + b2.y) / 2, Math.max(1.4, 0.2 * g.s), Math.max(1.6, Math.abs(g.y - b2.y) / 2), 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#d9a37c'; ctx.beginPath(); ctx.arc(b2.x, b2.y, Math.max(1.2, 0.13 * b2.s), 0, 6.283); ctx.fill(); } }
      }
      ciz([[x0, yo, h * 0.72], [x0, ya, h], [x0, ya, 0], [x0, yo, 0]], 'rgba(190,215,235,.22)', 'rgba(220,235,245,.5)');   // yan camlar
      ciz([[x1, yo, h * 0.72], [x1, ya, h], [x1, ya, 0], [x1, yo, 0]], 'rgba(190,215,235,.22)', 'rgba(220,235,245,.5)');
      ciz([[x0, yo, h * 0.72], [x1, yo, h * 0.72], [x1, ya, h], [x0, ya, h]], 'rgba(200,225,240,.30)', 'rgba(230,240,248,.65)');   // şeffaf çatı
      { const a = P(x0, yo, h * 0.72), b = P(x1, yo, h * 0.72); if (a && b) { ctx.strokeStyle = renk; ctx.lineWidth = Math.max(1.5, 0.12 * a.s); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
      return;
    }
    // tünel: panoların önünde, iki yanı ev ve deplasman renginde, içi karanlık ağız; üstünde kısa sundurma
    const { x0, x1 } = k, yo = WD + 1.0, ya = WD + 3.2, h = 2.5;
    ciz([[x0 - 0.3, ya, 0], [x1 + 0.3, ya, 0], [x1 + 0.3, ya, h + 0.2], [x0 - 0.3, ya, h + 0.2]], '#0b0e12');            // karanlık iç
    ciz([[x0, yo, 0], [x0, ya, 0], [x0, ya, h], [x0, yo, h]], KIT[0].shirt, 'rgba(0,0,0,.35)');
    ciz([[x1, yo, 0], [x1, ya, 0], [x1, ya, h], [x1, yo, h]], KIT[1].shirt, 'rgba(0,0,0,.35)');
    ciz([[x0, yo, h], [x1, yo, h], [x1, ya, h + 0.2], [x0, ya, h + 0.2]], '#3a4248', 'rgba(255,255,255,.25)');
    { const a = P(x0, yo, h), b = P(x1, yo, h), c = P(x0, yo, 0), d2 = P(x1, yo, 0); if (a && b && c && d2) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, 0.07 * a.s); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(d2.x, d2.y); ctx.stroke(); } }
    ciz([[x0 - 1.2, yo - 0.2, 0], [x1 + 1.2, yo - 0.2, 0], [x1 + 0.4, ya, 0], [x0 - 0.4, ya, 0]], 'rgba(70,40,30,.35)');   // tünel önündeki halı
  }
  function render(t) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5); sky.addColorStop(0, ISIK.gok[0]); sky.addColorStop(1, ISIK.gok[1]);   // maç saatine göre gök (KM3'teki gibi)
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (let gx = -60; gx < 160; gx += 10) for (let gy = -70; gy < 110; gy += 10) quad([[gx, gy], [gx + 10.05, gy], [gx + 10.05, gy + 10.05], [gx, gy + 10.05]], ISIK.dis);   // parça parça: kameranın arkasında kalan köşe tüm zemini silmesin
    const N = 18, x0 = -4, x1 = L + 4, sw = (x1 - x0) / N;
    for (let i = 0; i < N; i++) quad([[x0 + i * sw, -4], [x0 + (i + 1) * sw, -4], [x0 + (i + 1) * sw, WD + 3], [x0 + i * sw, WD + 3]], i % 2 ? ISIK.cim[0] : ISIK.cim[1]);
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(250,250,245,.88)';
    for (const pl of LINES) {
      let prev = P(pl[0][0], pl[0][1], 0);
      for (let i = 1; i < pl.length; i++) { const q = P(pl[i][0], pl[i][1], 0); if (prev && q) { ctx.lineWidth = Math.max(1, 0.12 * (prev.s + q.s) / 2); ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } prev = q; }
    }
    ctx.fillStyle = 'rgba(250,250,245,.9)';
    for (const s of SPOTS) { const p = P(s[0], s[1], 0); if (p) { ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.max(1, .2 * p.s), Math.max(.7, .11 * p.s), 0, 0, 6.283); ctx.fill(); } }
    { const B = ledBilgi(); stadyumCiz(ctx, STAD, P, W, H, [cam.px, cam.py], tribunHal(), B); boards.forEach((bd, i) => drawBoard(bd, i, B)); }
    const objs = [];
    for (const p of players) { const f = P(p.x, p.y, 0); if (f) objs.push([f.d, 0, p, f]); }
    { const f = P(ref.x, ref.y, 0); if (f) objs.push([f.d, 0, ref, f]); }
    for (const y of M.yan || []) { const f = P(y.x, y.y, 0); if (f) objs.push([f.d, 3, y, f]); }
    { const f = P(ball.x, ball.y, 0); if (f) objs.push([f.d - 0.3, 1, null, f]); }
    for (let s = 0; s < 2; s++) { const f = P(s === 0 ? -1 : L + 1, 34, 0); if (f) objs.push([f.d, 2, s, f]); }
    for (const k of KENAR) { const f = P(k.tip === 'korner' ? k.x : (k.x0 + k.x1) / 2, k.tip === 'korner' ? k.y : WD + 2, 0); if (f) objs.push([f.d, 4, k, f]); }
    objs.sort((a, b) => b[0] - a[0]);
    for (const o of objs) { if (o[1] === 0) drawPlayer(o[2], o[3]); else if (o[1] === 1) drawBall(); else if (o[1] === 3) { drawPlayer(o[2], o[3]); drawFlag(o[2], o[3]); } else if (o[1] === 4) drawKenar(o[2]); else drawGoal(o[2]); }
    const hz = ctx.createLinearGradient(0, 0, 0, H * 0.35); hz.addColorStop(0, ISIK.ufuk); hz.addColorStop(1, 'rgba(255,245,220,0)');
    ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H * 0.35);
    isikCiz();
  }
  /* ---------- maç saati ışığı (Modern/KM3'ten; Emre, 25 Ara 2026: "klasikteki çizimleri moderndekine benzetelim"):
     başlama saati 18'den önce gündüz, 18–19 gün batımı, 20 ve sonrası gece. Gecede dört köşe projektörünün ışık havuzu
     çime düşer ve kenarlar kararır; gün batımında sıcak bir ton, gündüzde açık gök ve parlak çim. ---------- */
  function isikCiz() {
    if (ISIK.ad === 'gece') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [x, y] of [[-8, -10], [L + 8, -10], [-8, WD + 10], [L + 8, WD + 10]]) {
        const f = P(x, y, 0), m = P(x < 0 ? 20 : L - 20, y < 0 ? 16 : WD - 16, 0); if (!f || !m) continue;
        const r = Math.hypot(m.x - f.x, m.y - f.y) * 1.6, g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r);
        g.addColorStop(0, 'rgba(255,250,235,.10)'); g.addColorStop(1, 'rgba(255,250,235,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }
    if (ISIK.ton) { ctx.fillStyle = ISIK.ton; ctx.fillRect(0, 0, W, H); }
    const v = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.hypot(W, H) * 0.62);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${ISIK.vinyet})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  /* ---------- hava (G131): yağmur çizgileri ya da kar taneleri ekranın önünde; ıslak zemin hafif koyulaşır ---------- */
  const DAMLA = Array.from({ length: 320 }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 1000) / 1000, 0.6 + ((i * 31) % 40) / 100]);
  function havaCiz(t) {
    const Hv = M.hava, tur = Hv.tur, w = Hv.w;
    if (w > 0.02 && !Hv.kar) { ctx.fillStyle = `rgba(14,22,36,${(0.16 * w).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }   // ıslaklık: sahne biraz kararır
    if (tur !== 'yagmur' && tur !== 'saganak' && tur !== 'kar') return;
    const kar = tur === 'kar', n = kar ? 140 : tur === 'saganak' ? 320 : 150, sn = (t || 0) / 1000, Y = H;
    ctx.save(); ctx.lineCap = 'round';
    if (kar) ctx.fillStyle = 'rgba(245,248,255,.85)'; else { ctx.strokeStyle = tur === 'saganak' ? 'rgba(200,215,235,.42)' : 'rgba(200,215,235,.32)'; ctx.lineWidth = 1.1; ctx.beginPath(); }
    for (let i = 0; i < n; i++) {
      const [a, b, h] = DAMLA[i];
      if (kar) { const y = ((b + sn * 0.06 * h) % 1) * Y, x = ((a + Math.sin(sn * 0.8 + i) * 0.01) % 1) * W; ctx.beginPath(); ctx.arc(x, y, 1.2 + h * 1.4, 0, 6.283); ctx.fill(); }
      else { const hz = tur === 'saganak' ? 1.9 : 1.4, y = ((b + sn * hz * h) % 1) * Y, x = ((a + sn * 0.12 * h) % 1) * W, l = (tur === 'saganak' ? 22 : 15) * h; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.18, y - l); }
    }
    if (!kar) ctx.stroke();
    ctx.restore();
  }
  /* ---------- 2B saha: bütün saha üstten, numaralı oyuncu yuvarlakları (Klasik görünümün varsayılanı) ---------- */
  let ikiB = (() => { try { const v = localStorage.getItem('cbm-2b'); if (v == null && localStorage.getItem('cbm.gorunum') === 'modern') return false; return v !== '0'; } catch (e) { return true; } })();   // Modern'i seçmiş oyuncu 3B'ye en yakın Yayın kamerasıyla başlar
  let altPay = 64, seritPay = 0;
  function render2B() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#1b3a1c'; ctx.fillRect(0, 0, W, H);
    altPay += ((H > W ? Math.max(64, seritPay) : 64) - altPay) * 0.3;   // dik telefonda yardımcının ya da planın şeridi çıkınca saha yumuşakça yukarı toplanır
    const dik = H > W, ust = dik ? Math.max(118, hudAlt + 8) : 118, alt = altPay, yan = 10;   // dar telefonda düğmeler üç sıra olur: saha onların altından başlar
    const aw = W - yan * 2, ah = H - ust - alt;
    const uz = dik ? ah : aw, en = dik ? aw : ah;                // sahanın uzun kenarı ekranın uzun kenarına
    const k = Math.min(uz / (L + 6), en / (WD + 6));
    const ox = dik ? W / 2 : W / 2, oy = dik ? ust + ah / 2 : ust + ah / 2;
    const Q = (x, y) => dik ? [ox + (y - WD / 2) * k, oy + (x - L / 2) * k] : [ox + (x - L / 2) * k, oy + (y - WD / 2) * k];
    // çim şeritleri
    for (let i = 0; i < 12; i++) { const a0 = Q(i * L / 12, 0), a1 = Q((i + 1) * L / 12, WD); ctx.fillStyle = i % 2 ? '#3d7a2c' : '#448533'; ctx.fillRect(Math.min(a0[0], a1[0]), Math.min(a0[1], a1[1]), Math.abs(a1[0] - a0[0]), Math.abs(a1[1] - a0[1])); }
    ctx.strokeStyle = 'rgba(250,250,245,.85)'; ctx.lineWidth = Math.max(1, k * 0.14); ctx.lineCap = 'round';
    for (const pl of LINES) { ctx.beginPath(); pl.forEach((q, i) => { const [x, y] = Q(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
    for (const sd of [0, 1]) { const x = sd ? L : 0, d = sd ? 1.6 : -1.6, a = Q(x, KALE_Y0), b = Q(x + d, KALE_Y1); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); }
    let r = Math.max(9, Math.min(14, k * 1.5));
    const yuv = (p, dolgu, kenar, yazi, no) => { const [x, y] = Q(p.x, p.y); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 1.5, y + 1.5, r, 0, 6.283); ctx.fill();
      ctx.fillStyle = dolgu; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.strokeStyle = kenar; ctx.stroke();
      if (no) { ctx.fillStyle = yazi; ctx.font = `700 ${Math.round(r * 1.05)}px "Barlow Condensed",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(no, x, y + 0.5); }
      return [x, y]; };
    { const r0 = r; r = r0 * 0.6; for (const y of M.yan || []) yuv(y, '#f2c230', '#111', '#111', ''); r = r0; }
    { const r0 = r; r = r0 * 0.7; yuv(ref, '#f2c230', '#111', '#111', ''); r = r0; }   // hakem küçük ve sarı: siyah formalı takımla karışmasın
    let tasiyan = null;
    for (const p of players) { const kit = KIT[p.team], d = p.gk ? kit.gk : kit.shirt; const xy = yuv(p, d, p === M.poss ? '#f3d35a' : 'rgba(255,255,255,.9)', yaziRengi(d), String(p.i + 1)); if (p === M.poss) tasiyan = [p, xy]; }
    if (tasiyan) { const [p, [x, y]] = tasiyan; const eb = yz(13); ctx.font = `600 ${eb}px "Barlow Condensed",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; const tw = ctx.measureText(p.ad).width + 8; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - tw / 2, y - r - eb - 5, tw, eb + 3); ctx.fillStyle = '#fff'; ctx.fillText(p.ad, x, y - r - 3); }
    const [bx, by] = Q(ball.x, ball.y), bz = Math.min(6, ball.z || 0);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(bx + 1, by + 1, Math.max(3, r * 0.42), 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - bz * k * 0.25, Math.max(3, r * 0.42) * (1 + bz * 0.05), 0, 6.283); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.stroke();
  }
  function ikiBDugme() { for (const b of (kok.querySelectorAll?.('[data-m="b2"]') || [])) b.textContent = ikiB ? (dil === 'en' ? '🎥 3D' : '🎥 Yayın') : '🗺 2B'; }

  /* ---------- HUD ---------- */
  let clkT = 0;
  const clkEl = $('.clk'), hvEl = $('.hv'), s1 = $('.s1'), s2 = $('.s2'), tlf = $('.fill'), canliEl = $('.akisCanli');
  let lastMin = -1;
  function updHud(z) {
    const m = Math.floor(M.clock / 60);
    /* saat: oyun sırasında dakika:saniye (52:31), uzatma dakikalarında 45:00 +1:23; devre arası, bitiş ve penaltıda kısa yazı */
    const SIN = [0, 45, 90, 105, 120][M.half] || 90, sn = Math.floor(M.clock), ss = x => String(x).padStart(2, '0');
    const yazi = M.bitti || M.penaltilar || M.devreArasi ? M.saatYazi() : m >= SIN ? `${SIN}:00 +${Math.floor((sn - SIN * 60) / 60)}:${ss((sn - SIN * 60) % 60)}` : `${m}:${ss(sn % 60)}`;
    if (m !== lastMin && canliEl) canliEl.innerHTML = akisGrafik({ akis: M.akisSimdi() }, KIT, [], { kucuk: true });   // canlı baskı şeridi, dakikada bir
    if (m !== lastMin || z) { cizgiIsaret(); canliCiz(z); KL?.guncelle(z); }
    // G155: saniye hanesi hızlı oyunda her karede değişir; göz okuyamaz, DOM boşuna yorulur: dakika değişmedikçe en çok saniyede 5 kez
    const simdi = performance.now(), saatVakti = simdi - clkT >= 200 || M.bitti || M.devreArasi || M.penaltilar;
    if (m !== lastMin || z || (yazi !== clkEl.textContent && saatVakti)) { lastMin = m; clkT = simdi; clkEl.textContent = yazi;
      // G155: başlık ve zaman çizgisi yalnız değişince yazılır (her saniye aynı değeri yazıp yeniden düzen tetikliyordu)
      const bas = ['', 'İlk yarı', 'İkinci yarı', 'Uzatma · ilk yarı', 'Uzatma · ikinci yarı'][M.half] + (M.penaltilar ? ' · penaltılar' : ''); if (clkEl.title !== bas) clkEl.title = bas;
      const gen = Math.min(100, M.clock / (M.uzatmaVar ? 7200 : 5400) * 100).toFixed(1) + '%'; if (tlf.style.width !== gen) tlf.style.width = gen; }
    if (hvEl && hvEl.dataset.t !== M.hava.tur) { const t = M.hava.tur; hvEl.dataset.t = t; hvEl.hidden = t === 'acik'; hvEl.textContent = HAVA_IKON[t]; hvEl.title = HAVA_AD[t][dil === 'en' ? 1 : 0]; }   // G131
    // G155: skor her karede yeniden yazılıyordu (saniyede 120 DOM değişikliği, 60 yeniden düzen); yalnız değişince yazılır
    const y1 = M.penaltilar ? `${M.skor[0]} (${M.penaltilar.gol[0]})` : String(M.skor[0]), y2 = M.penaltilar ? `(${M.penaltilar.gol[1]}) ${M.skor[1]}` : String(M.skor[1]);
    if (s1.textContent !== y1) s1.textContent = y1;
    if (s2.textContent !== y2) s2.textContent = y2;
  }

  /* ---------- önemli anlar : pozisyon yokken maç ekranda hızla akar,
     top son üçte bire girince, şut, korner, penaltı, tehlikeli serbest vuruş ve gol sevincinde seçilen hıza döner ---------- */
  /* izleme hızı: yalnız ekrandaki akış, maçın sonucu değişmez (motor hep aynı adımla ilerler). 1,5'te koşular 12 m/sn'ye çıkıp hızlandırılmış film gibi duruyordu; tekrar ağır çekimde kalır */
  const IZLE = 1.25, ATLA_K = 14, atlaEl = $('.atla-r');
  const ileri = (t, x) => (M.sagaMi(t) ? x : L - x);
  function kritikMi() {
    if (M.kutlama > 0 || M.ucus?.tip === 'sut' || M.penaltilar || M.clock < 20) return true;
    const D = M.duran; if (D && (D.tip === 'penalti' || D.tip === 'korner' || (D.tip === 'serbest' && ileri(D.takim, D.x) > L - 38))) return true;
    const p = M.poss || M.son; return !!p && p.team < 2 && ileri(p.team, ball.x) > L - 30;   // top kaleye 30 m'den yakın
  }
  function onemliGuncelle(dt) {
    if (izleme !== 'onemli' || hizli) { if (atla) { atla = false; if (atlaEl) atlaEl.hidden = true; } return; }
    if (kritikMi()) kritikT = 2.8; else kritikT -= dt;
    const yeni = kritikT <= 0; if (yeni !== atla) { atla = yeni; if (atlaEl) atlaEl.hidden = !atla; }
  }

  /* ---------- maç içi canlı puan durumu : aynı günün öbür maçlarının skorları gol dakikalarıyla
     maçın saatine göre işlenir (o maçlar gerçekte oynandı, sonuçları kayıtlı); sıralar gol oldukça değişir ---------- */
  const canliEl2 = $('.canli'); let canliAcik = false, canliDk = -1, canliKaydi = -1e9;
  canliEl2?.querySelector?.('.ck')?.addEventListener('scroll', () => { if (!canliOtoKaydir) canliKaydi = performance.now(); }, { passive: true });
  let canliOtoKaydir = false;
  /* panel düğme sırasının hemen altından başlar (dik ekranda düğmeler iki sıra olur; panel hiçbir düğmenin üstüne binmez) */
  function canliYerlestir() {
    if (!canliEl2 || canliEl2.hidden || KL?.acik()) return;
    const c = $('.ctrls')?.getBoundingClientRect?.(), k = kok.getBoundingClientRect?.();
    if (c && k) { const ust = c.bottom - k.top + 8; canliEl2.style.top = ust + 'px'; canliEl2.style.maxHeight = Math.max(150, k.height - ust - 150) + 'px'; }
  }
  if (typeof addEventListener === 'function') addEventListener('resize', () => canliYerlestir());
  if (canliEl2) { let v = null; try { v = localStorage.getItem('cbm-canli'); } catch (e) { /* */ } canliAcik = v ? v === '1' : (window.innerWidth || 0) >= 900; canliEl2.hidden = !canliAcik; }
  function canliSirala(T) { return Object.values(T).sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || String(a.id).localeCompare(String(b.id))); }
  function canliCiz(zorla) {
    if (!canli || !canliEl2 || !(canliAcik || KL?.acik())) return;
    canliYerlestir();
    const dk = Math.floor(M.clock / 60); if (!zorla && dk === canliDk) return; canliDk = dk;
    const T = {}; for (const id of canli.ids) T[id] = { id, o: 0, p: 0, a: 0, y: 0 };
    const isle = (e, d, a, b) => { for (const [id, x, y] of [[e, a, b], [d, b, a]]) { const r = T[id]; if (!r) continue; r.o++; r.a += x; r.y += y; r.p += x > y ? 3 : x === y ? 1 : 0; } };
    for (const m of canli.once) isle(...m);
    const once = new Map(canliSirala(T).map((r, i) => [r.id, i + 1]));
    const oynuyor = new Set([canli.ev, canli.dep]), skorlar = [];
    for (const m of canli.bugun) {
      const g = [0, 0], gl = m.g.length ? m.g : [0, 1].flatMap(t => Array.from({ length: m.s[t] }, (_, i) => [t, Math.round((i + 1) * 90 / (m.s[t] + 1))]));
      for (const [t, d] of gl) if (d <= dk + (M.bitti ? 99 : 0)) g[t]++;
      isle(m.ev, m.dep, g[0], g[1]); oynuyor.add(m.ev); oynuyor.add(m.dep); skorlar.push([m.ev, g[0], g[1], m.dep]);
    }
    isle(canli.ev, canli.dep, M.skor[0], M.skor[1]);
    const S2 = canliSirala(T);
    /* bütün lig: parmakla kayar; oyuncu kaydırmadıysa kendi takımı görünür yerde tutulur */
    canliEl2.querySelector('tbody').innerHTML = S2.map((r, k) => {
      const i = k + 1, f = (once.get(r.id) || i) - i;
      return `<tr class="${r.id === canli.ben ? 'ben' : ''}"><td>${i}</td><td class="ok ${f > 0 ? 'y' : f < 0 ? 'a' : ''}">${f > 0 ? '▲' : f < 0 ? '▼' : ''}</td><td class="ad">${esc(canli.ad(r.id))}${oynuyor.has(r.id) ? '<i></i>' : ''}</td><td>${r.o}</td><td>${r.a}</td><td>${r.y}</td><td><b>${r.p}</b></td></tr>`;
    }).join('');
    const ck = canliEl2.querySelector('.ck'), ben = ck?.querySelector('tr.ben');
    if (ck && ben && performance.now() - canliKaydi > 6000) { canliOtoKaydir = true; ck.scrollTop = Math.max(0, ben.offsetTop - ck.clientHeight / 2 + ben.offsetHeight / 2); requestAnimationFrame(() => { canliOtoKaydir = false; }); }
    canliEl2.querySelector('.cd').innerHTML = skorlar.map(([e, a, b, d]) => `<span>${esc(canli.ad(e))} <b>${a}-${b}</b> ${esc(canli.ad(d))}</span>`).join('');
  }

  /* ---------- zaman çizgisi: gol, kart ve oyuncu değişikliği dakikasında işaret  ---------- */
  const tlEl = $('.tl'); let isaretImza = '';
  function cizgiIsaret() {
    if (!tlEl || typeof document === 'undefined' || !tlEl.querySelectorAll || !tlEl.appendChild) return;
    const top = M.uzatmaVar ? 120 : 90, yer = d => Math.min(98.5, Math.max(1.5, (d - 0.5) / top * 100));
    const liste = [...M.goller.map(g => ['gol', g.t, g.dk, g.ad]), ...M.kartlar.map(k => [k[2] === 'S' ? 'sari' : 'kirmizi', k[0], k[3], '']), ...(M.degisimler || []).map(d => ['deg', d[0], d[3], ''])];
    const imza = liste.map(x => x.slice(0, 3).join(':')).join('|'); if (imza === isaretImza) return; isaretImza = imza;
    for (const e of tlEl.querySelectorAll('.tlm')) e.remove();
    for (const [tur, t, dk, ad] of liste) {
      const i = document.createElement('i'); i.className = `tlm ${tur} t${t}`; i.style.left = yer(dk) + '%'; i.style.setProperty('--tk', KIT[t]?.shirt || '#fff');
      i.title = `${dk}' ${tur === 'gol' ? '⚽ ' + ad : tur === 'deg' ? '🔁' : tur === 'sari' ? '🟨' : '🟥'} · ${TAKIM[t]?.kisa || ''}`; tlEl.appendChild(i);
    }
  }

  /* ---------- üst bilgi alanı top altındayken saydam (Emre, Aralık 2026: top üst taraftayken oyun görünmüyordu) ---------- */
  const ustEl = $('.top'); let hudAlt = 0, hudOlc = 0, hudDokun = 0, hudSay = false;
  ustEl?.addEventListener('pointerdown', () => { hudDokun = performance.now(); });
  function hudSaydam(t) {
    if (!ustEl) return;
    if (t - hudOlc > 500) { hudOlc = t; const a = ustEl.getBoundingClientRect(), c = cv.getBoundingClientRect(); hudAlt = a.bottom - c.top; const s = $('.yrd'), b = s && !s.hidden ? s.getBoundingClientRect() : null; seritPay = b?.height ? c.bottom - b.top + 8 : 0; }
    let g = null;
    if (MD) { const k = MD.hazir && MD.topEkran(); if (k && k[0] >= 0) g = { y: k[1] * (cv.clientHeight || H) }; }   // Modern: KM3'ün kamerasından
    else g = P(ball.x, ball.y, ball.z || 0);
    const altinda = !!g && running && !M.devreArasi && !paused && g.y < hudAlt + 24 && t - hudDokun > 3000;
    if (altinda !== hudSay) { hudSay = altinda; ustEl.classList.toggle('saydam', altinda); }
  }

  /* ---------- döngü ---------- */
  let last = performance.now(), acc = 0, raf = 0, kapali = false;
  function frame(t) {
    if (kapali) return;
    oturt(); if (cv.clientWidth !== W || cv.clientHeight !== H) resize();
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    let a;
    if (tekrar) {                                               // tekrar: maçı izlediğin hızın yarısında (x4 → x2, x2 → x1, x1 → ağır çekim)
      if (!paused) { tekrar.i += dt * 60 * speed * 0.5; }
      const k = Math.min(tekrar.kareler.length - 1, Math.floor(tekrar.i));
      uygulaAnlik(tekrar.kareler[k]);
      if (tekrar.i >= tekrar.kareler.length - 1) tekrarBitir();
      a = Math.min(1, dt * 4);
    } else {
      if (tekrarIste) { tekrarIste = false; if (!hizli && running) tekrarBasla(); }
      if (sakatPanelIste && !tekrar) { sakatPanelIste = false; if (!hizli && running && !$('.dgp')) { if (M.devreArasi) { $('.devre').hidden = true; degPanel(true); } else degPanel(); const i = M.players.filter(p => p.team === yonetici).indexOf(M.sonSakat); if (i >= 0) { dgSecim.cik = i; degCiz(); } } }
      if (running && !paused && !tekrar && !M.devreArasi) {
        onemliGuncelle(dt);
        acc += dt * speed * (oyna ? 1 : IZLE) * (atla ? ATLA_K : 1);
        while (acc > 1 / 60 && running && !tekrarIste && !sakatPanelIste && !M.devreArasi) { adim(1 / 60); acc -= 1 / 60; if (atla && kritikMi()) { atla = false; kritikT = 2.8; acc = Math.min(acc, 1 / 60); if (atlaEl) atlaEl.hidden = true; } }
        updHud(); if (!hizli && !atla) yorumYaz(AN?.tik(dt * Math.min(speed, 2)), AN?.takim());
      }
      else if (M.devreArasi && running && !paused) { adim(dt); acc = 0; }      // devre arasında oyuncular yerlerine yürür
      const sp = Math.hypot(ball.vx, ball.vy);
      a = Math.min(1, dt * (1.7 * Math.pow(speed, 0.6) + sp * 0.09 + (M.ucus?.tip === 'sut' ? 3 : 0) + (M.kutlama > 0 ? 3 : 0)));
    }
    const sutta = M.ucus?.tip === 'sut' || M.kutlama > 0 || tekrar;
    const tx = !tekrar && M.poss ? ball.x + dirOf(M.poss.team) * 7 : ball.x + ball.vx * (sutta ? 0.15 : 0.35);
    // dik ekranda (telefon) kamera topu karşı taç çizgisine kadar izler; yatayda eski kadraj
    const ty = H > W ? clamp(ball.y * 0.9 + 34 * 0.1 - 3, 0, 52) : clamp(ball.y * 0.75 + 34 * 0.25 - 6, 8, 50);
    /* açılış planı: maç öncesi, devre arası ve maç sonunda kamera bütün stadyumu gösterir; golde biraz geri çekilir */
    const hedefG = (!running || M.devreArasi || M.bitti) && !tekrar ? 1 : M.kutlama > 0 && !tekrar ? 0.3 : 0;
    genis += (hedefG - genis) * Math.min(1, dt * (hedefG > genis ? 1.2 : 0.75));
    const gx = clamp(tx, 3, 102) * (1 - genis) + 52.5 * genis, gy = ty * (1 - genis) + 30 * genis;
    cam.tx += (gx - cam.tx) * Math.max(a, genis > 0.02 ? dt * 2 : 0); cam.ty += (gy - cam.ty) * Math.max(a, genis > 0.02 ? dt * 2 : 0);
    cam.R = 44 + genis * 84; cam.tilt = 0.6 - genis * 0.29;
    if (running && !hizli) {                                  // tribün: top kaleye yaklaştıkça gerginlik artar
      const sag = L - ball.x, sol = ball.x, d = Math.min(sag, sol), sagdaKale = sag < sol;
      const hucumEden = M.poss ? M.poss.team : (sagdaKale === !M.ters ? 0 : 1);
      const ger = M.devreArasi || paused || M.bitti ? 0 : clamp(1 - d / 32, 0, 1);
      SES.guncelle(dt, ger, hucumEden === 0, !!tekrar, M.skor[0] - M.skor[1]);
      TH.hucum = hucumEden; TH.ger = tekrar ? 0 : ger;
    }
    updCam(); if (!(MD && MD.yayinla(dt))) { if (ikiB && !MD && !oyna) render2B(); else render(t); havaCiz(t); }
    hudSaydam(t);
    raf = requestAnimationFrame(frame);
  }
  function startMatch() {
    SES.baslat();
    lastMin = -1; M.baslat(0); running = true; paused = false; $('.ov').hidden = true;
    if (oyna) evt('Hakem düdüğü çaldı · sarı halkalı oyuncu sende'); updHud(true);
    let ip = '1'; try { ip = localStorage.getItem('cbm.ip.fm'); localStorage.setItem('cbm.ip.fm', '1'); } catch (e) { /* */ }
    if (!ip && !oyna) setTimeout(() => evt(dil === 'en' ? `💡 New: 🎬 highlights or full match${canli ? ' · 📊 live table' : ''} · commentary below` : `💡 Yeni: 🎬 önemli anlar ya da tam maç${canli ? ' · 📊 canlı puan durumu' : ''} · altta anlatım`), 2500);
  }
  function sonucaGit() {                                        // kalan dakikaları ekrana çizmeden oyna
    if (!running) startMatch();
    SES.durdur();
    tekrarBitir(); $('.devre').hidden = true; M.devreBekle = false; M.izleyici = false; M.atlandi = true; M.devreDevam(); $('.dgp')?.remove();
    hizli = true; let n = 0; while (!M.bitti && n++ < 2e6) M.adim(1 / 60); endMatch();
  }
  function durdur(v) { if (!running) return; paused = v ?? !paused; if (paused) SES.durdur(); else SES.baslat(); const b = $('[data-m=dur]'); if (b) b.textContent = paused ? 'Devam' : 'Duraklat'; if (paused) evt('Duraklatıldı'); }

  const geriKanca = () => { if (running && !paused && !hizli) durdur(true); };   // G158: Android geri tuşu maçta molayı açar (main.js GeriTusu)
  window.cbmMacGeri = geriKanca;
  /* ---------- olaylar ---------- */
  const ak = new AbortController(), sg = { signal: ak.signal };   // maç kapanınca tüm dinleyiciler gider (yoksa eski maçın bitince'si yeni skoru yazar)
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && running && !paused && !hizli) durdur(true); }, sg);   // G128: arka plana gidince (bildirim, arama, kilit ekranı) maç kendiliğinden duraklar
  kok.addEventListener('click', e => {
    const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
    if (m === 'basla') startMatch();
    else if (m === 'dur') durdur();
    else if (m === 'mi') miAc(e.target.closest('[data-m]').dataset.v);
    else if (m === 'miTal') { const v = e.target.closest('[data-v]').dataset.v, g = $('.mi-g'), y = g?.scrollTop || 0; if (talimatVer(M.T[yonetici], v)) KL?.talimatOlc?.(); miCiz(); $('.mi-g').scrollTop = y; $(`.mip [data-m=miTal][data-v="${v}"]`)?.focus({ preventScroll: true }); }
    else if (m === 'miKapat') miKapat();
    else if (m === 'miSekme' || m === 'miTakim') { const v = e.target.closest('[data-v]').dataset.v; if (m === 'miSekme') miSekme = v; else miTakim = +v; miCiz(); $(`.mip [data-m=${m}].on`)?.focus(); }
    else if (m === 'kamera' && MD) evt('🎥 ' + MD.kameraDegistir());
    else if (m === 'b2') { ikiB = !ikiB; try { localStorage.setItem('cbm-2b', ikiB ? '1' : '0'); } catch (er) { /* */ } ikiBDugme(); evt(ikiB ? (dil === 'en' ? '🗺 2D pitch: the whole match from above' : '🗺 2B saha: bütün maç üstten') : (dil === 'en' ? '🎥 Broadcast camera' : '🎥 Yayın kamerası')); }
    else if (m === 'ses') { SES.ac(!SES.acik); if (SES.acik && running && !paused && !hizli) SES.baslat(); sesDugme(); }
    else if (m === 'hiz') { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; e.target.textContent = 'Hız x' + speed; try { localStorage.setItem('cbm-hiz', String(speed)); } catch (er) { /* tarayıcı belleği yok */ } }
    else if (m === 'izleme') { izleme = izleme === 'onemli' ? 'tam' : 'onemli'; try { localStorage.setItem('cbm-izleme', izleme); } catch (er) { /* */ } e.target.textContent = izlemeYazi(izleme, dil === 'en'); evt(dil === 'en' ? (izleme === 'onemli' ? '🎬 Highlights: quiet spells fly by' : '🎬 Full match: all 90 minutes') : (izleme === 'onemli' ? '🎬 Önemli anlar: pozisyonlar arası hızlı geçer' : '🎬 Tam maç: 90 dakikanın hepsi')); }
    else if (m === 'tablo' && canliEl2) { canliAcik = !canliAcik; canliEl2.hidden = !canliAcik; try { localStorage.setItem('cbm-canli', canliAcik ? '1' : '0'); } catch (er) { /* */ } canliCiz(true); }
    else if (m === 'sonSekme') { sonSekme = +e.target.closest('[data-v]').dataset.v; const k = $('.son-oy'); if (k) k.outerHTML = sonOyuncular(); }
    else if (m === 'sonuc') sonucaGit();
    else if (m === 'bitir') { const so = sonuc(); kapat(); setTimeout(() => bitince?.(so), 450); }   // önce 3B görünüm (Godot belleği) boşalsın, sonra büyük kayıt: iPhone'da ikisi üst üste binince oyun kapanıyordu
    else if (m === 'cik') { kapat(); cikis?.(); }
    else if (m === 'degisiklik') degPanel();
    else if (m === 'asTaktik') { const a = !M.asistanTaktik[yonetici]; M.asistanTaktik[yonetici] = a; otoTaktikTercihiYaz(a); asistanDugme(); degCiz(); evt(a ? '📐 Yardımcın artık dizilişi ve zihniyeti de değiştirebilir' : '📐 Diziliş ve zihniyet sende; yardımcın yalnız önerir'); KL?.guncelle(true); }
    else if (m === 'asistan') { const a = !M.asistan[yonetici]; M.asistan[yonetici] = a; otoDegTercihiYaz(a); asistanDugme(); degCiz(); evt(a ? '🤖 Değişiklikleri artık yardımcı antrenör yapacak' : '🤖 Değişiklikler artık sende'); }
    else if (m === 'dgKapat') { $('.dgp').remove(); if (dgDurdurdu) durdur(false); dgDurdurdu = false; if (M.devreArasi) { devreGosterildi = false; devreAc(); } }
    else if (m === 'ikinciYari') { $('.devre').hidden = true; $('.dgp')?.remove(); if (paused) durdur(false); M.devreDevam(); updHud(true); }
    else if (m === 'dvDegis') { $('.devre').hidden = true; degPanel(true); }
    else if (m === 'konus') { const k = M.devreKonusma(yonetici, e.target.closest('[data-v]').dataset.v); M.konusmaTepki = k.tepki; (M.konusmaEtki ||= {})[yonetici] = k.etki; devreGosterildi = false; devreAc(); }
    else if (m === 'zih') { const v = e.target.closest('[data-v]').dataset.v; if (KL) KL.ver('zihniyet', v); else M.T[yonetici].zihniyet = v; zihTaze(); }
    else if (m === 'tekrarGec') tekrarBitir();
    else if (m === 'dgCik') { dgSecim.cik = +e.target.closest('[data-v]').dataset.v; degCiz(); }
    else if (m === 'dgOner') { const [c, g] = e.target.closest('[data-v]').dataset.v.split(':'); dgSecim = { cik: +c, gir: g === '' ? null : +g }; degCiz(); }
    else if (m === 'dgGir') { dgSecim.gir = +e.target.closest('[data-v]').dataset.v; degCiz(); }
    else if (m === 'dgOnay') {
      const t = yonetici, cik = M.players.filter(p => p.team === t)[dgSecim.cik], gir = M.yedek[t][dgSecim.gir];
      if (cik && gir && M.degistir(t, cik, gir, true)) { dgSecim = { cik: null, gir: null }; degCiz(); }
    }
  }, sg);
  /* ---------- oyuncu değişikliği paneli (5 hak, 3 ara) ---------- */
  let dgSecim = { cik: null, gir: null }, dgDurdurdu = false;
  const MVKSA = { KL: 'KL', SĞB: 'SĞB', STP: 'STP', SLB: 'SLB', DOS: 'DOS', MOS: 'MOS', SĞO: 'SĞO', SLO: 'SLO', OOS: 'OOS', SĞK: 'SĞK', SLK: 'SLK', SF: 'SF' };
  function degPanel(devre = false) {
    if (!running) return;
    if (devre) dgDurdurdu = false;
    else if (!paused) { durdur(true); dgDurdurdu = true; } else dgDurdurdu = false;
    dgSecim = { cik: null, gir: null };
    const d = document.createElement('div'); d.className = 'dgp'; kok.querySelector('.mac').appendChild(d); degCiz();
  }
  function degCiz() {
    const d = $('.dgp'); if (!d) return;
    const t = yonetici, sahada = M.players.filter(p => p.team === t), yedek = M.yedek[t], dg = M.degisiklik[t];
    const kond = k => `<span class="kd" style="--k:${Math.round(k * 100)}%;--r:${k > 0.75 ? '#2b7d36' : k > 0.55 ? '#8c6a0c' : '#b5342a'}">${Math.round(k * 100)}%</span>`;
    const yildiz = ca => '★'.repeat(Math.max(1, Math.min(5, Math.round(ca / 34))));
    const sakatlar = sahada.filter(p => p.sakat), en = dil === 'en', X = dikkat(M, t), rz = new Map(), cikan = sahada[dgSecim.cik], onerilen = cikan ? uygunYedek(M, t, cikan) : null;
    /* dikkat isteyen üç oyuncu, her birine uygun bir yedek: tek dokunuşla ikisi de seçilir */
    const kart = [['yorgun', '😮‍💨', 'En yorgun', 'Most tired', p => `${en ? '' : '%'}${Math.round(p.kond * 100)}${en ? '%' : ''}`], ['etkisiz', '📉', 'En etkisiz', 'Least effective', p => en ? M.not(p).toFixed(1) : M.not(p).toFixed(1).replace('.', ',')], ['kart', '🟨', 'Kart riski', 'Card risk', () => en ? 'one yellow' : 'sarısı var']]
      .filter(([k]) => X[k]).map(([k, im, a, b, f]) => { const p = X[k], g = uygunYedek(M, t, p); rz.set(p, (rz.get(p) || '') + im); return `<button class="dg-d" data-m="dgOner" data-v="${sahada.indexOf(p)}:${g ? yedek.indexOf(g) : ''}" type="button"><b>${im} ${en ? b : a}</b><span>${esc(p.ad)} · ${f(p)}</span><small>${g ? `→ ${esc(g.soyad)} (${MVKSA[g.mevki]})` : en ? 'no suitable substitute' : 'uygun yedek yok'}</small></button>`; }).join('');
    d.innerHTML = `<div class="dg-ic">${sakatlar.length ? `<div class="dg-sakat">🩹 ${sakatlar.map(p => esc(p.ad)).join(', ')} sakatlandı${M.degistirebilir(t) ? ' — değiştirmen gerekiyor' : '; değişiklik hakkın kalmadığı için sahada topallayarak devam ediyor'}.</div>` : ''}<div class="dg-bas"><b>🔁 Oyuncu değişikliği</b><span>${M.degistirebilir(t) ? `Kalan hak <b>${M.kalanHak(t)}</b>/${M.hak.sayi} · ara <b>${M.kalanAra(t)}</b>/${M.hak.ara}${M.uzatmaVar ? ' · uzatma +1' : uzatmaFark != null ? ' · uzatmada +1' : ''}` : 'Değişiklik hakkı kalmadı'}</span></div>
      <div class="dg-as"><button class="mbtn as-ov ${M.asistan[t] ? 'on' : ''}" data-m="asistan" type="button">${asYazi()}</button><small>${M.asistan[t] ? 'Yardımcı antrenör yorgunluğa, sakatlığa, maç notuna ve skora bakarak değişiklik yapar; sen de istediğin an değişiklik yapabilirsin.' : 'Sakatlıkta ve yorgunlukta kararı sen verirsin.'}</small></div>
      <div class="dg-as"><button class="mbtn as-ov ${M.asistanTaktik[t] ? 'on' : ''}" data-m="asTaktik" type="button">${atYazi()}</button><small>${M.asistanTaktik[t] ? 'Yardımcın skora göre dizilişi ve zihniyeti kendisi değiştirir. Maç planın yine önce gelir.' : 'Diziliş ve zihniyet sende; yardımcın yalnız önerir.'}</small></div>
      <small class="atla-not" data-ceviri="yok">${atla_()}</small>
      ${kart ? `<div class="dg-dk" data-ceviri="yok">${kart}</div>` : ''}
      <div class="dg-iki"><div><div class="dg-b">Sahada · çıkacak</div>${sahada.map((p, i) => `<button class="dg-s ${dgSecim.cik === i ? 'on' : ''} ${p.sakat ? 'sakat' : ''}" data-m="dgCik" data-v="${i}" type="button"><i>${MVKSA[p.rol]}</i><span>${p.sakat ? '🩹 ' : ''}${p.sari ? '🟨 ' : ''}${(rz.get(p) || '').replace('🟨', '')}${esc(p.ad)}</span><small class="nt" title="Maç notu">${M.not(p).toFixed(1)}</small>${kond(p.kond)}</button>`).join('')}</div>
      <div><div class="dg-b">Yedekler · girecek</div>${yedek.length ? yedek.map((o, i) => `<button class="dg-s ${dgSecim.gir === i ? 'on' : ''}" data-m="dgGir" data-v="${i}" type="button"><i>${o.mevki}</i><span>${o === onerilen ? '✔︎ ' : ''}${esc(o.soyad)}</span><small>${yildiz(o.ca)}</small>${kond(Math.min(1, (o.kondisyon ?? 100) / 100))}</button>`).join('') : '<p class="dg-yok">Yedek kalmadı</p>'}</div></div>
      <div class="dg-alt"><button class="mbtn big" data-m="dgOnay" type="button" ${dgSecim.cik != null && dgSecim.gir != null && M.degistirebilir(t) ? '' : 'disabled'}>Değişikliği yap</button><button class="mbtn" data-m="dgKapat" type="button">Maça dön</button></div></div>`;
  }
  const ANA = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  function tusAsagi(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'Escape' && $('.mip')) { miKapat(); e.preventDefault(); return; }
    if ($('.mip')) {                                          // pencere açıkken klavye pencerede kalır: Tab son düğmeden başa döner, maç tuşları çalışmaz
      const B = [...$('.mip').querySelectorAll('button,select')].filter(b => !b.disabled && b.offsetParent), i = B.indexOf(document.activeElement);
      if (k === 'Tab' && B.length) { B[(i + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus(); e.preventDefault(); }
      return;
    }
    if (k === 'p' || k === 'Escape') { durdur(); e.preventDefault(); return; }
    if (!oyna && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && (k === 'y' || k === 'n') && KL?.cevap(k === 'y', { tekrar, pencere: $('.dgp') })) { e.preventDefault(); return; }   // yardımcının önerisi: Y uygula, N geç
    if (!oyna) return;
    if (ANA.includes(k) || 'wasd'.includes(k) && k.length === 1) { inp.k.add(k); e.preventDefault(); }
    if (k === 'x' && !e.repeat) { tusPas(); e.preventDefault(); }
    if (k === 'z' && !e.repeat) { tusSut(); e.preventDefault(); }
  }
  function tusYukari(e) { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; inp.k.delete(k); }
  window.addEventListener('keydown', tusAsagi); window.addEventListener('keyup', tusYukari);
  window.addEventListener('blur', () => inp.k.clear(), sg);
  if (oyna) {                                                   // dokunmatik: sol yarıda kol, sağda tuşlar
    const kol = $('.kol'), top = $('.kol i'); let kid = null, ox = 0, oy = 0;
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || e.clientX > W * 0.55 || kid !== null) return;
      kid = e.pointerId; ox = e.clientX; oy = e.clientY; kol.style.left = ox + 'px'; kol.style.top = oy + 'px'; kol.classList.add('on'); inp.joy = { x: 0, y: 0 };
    });
    window.addEventListener('pointermove', e => {
      if (e.pointerId !== kid) return;
      let dx = e.clientX - ox, dy = e.clientY - oy; const m = Math.hypot(dx, dy), R = 46; if (m > R) { dx *= R / m; dy *= R / m; }
      inp.joy = { x: dx / R, y: -dy / R }; top.style.transform = `translate(${dx}px,${dy}px)`;
    }, sg);
    const birak = e => { if (e.pointerId !== kid) return; kid = null; inp.joy = null; kol.classList.remove('on'); top.style.transform = ''; };
    window.addEventListener('pointerup', birak, sg); window.addEventListener('pointercancel', birak, sg);
    $('.tus.pas').addEventListener('pointerdown', e => { e.preventDefault(); tusPas(); });
    $('.tus.sut').addEventListener('pointerdown', e => { e.preventDefault(); tusSut(); });
  }
  function kapat() {
    kapali = true; cancelAnimationFrame(raf); SES.kapat(); ak.abort(); MD?.kapat();
    if (window.cbmMacGeri === geriKanca) window.cbmMacGeri = null;
    window.removeEventListener('resize', resizeGec); window.removeEventListener('orientationchange', resizeGec); window.visualViewport?.removeEventListener('resize', resizeGec); window.visualViewport?.removeEventListener('scroll', oturt); html?.classList?.remove('arena-on'); if (kok.style) for (const k of ['left', 'top', 'width', 'height', 'right', 'bottom']) kok.style[k] = ''; window.removeEventListener('keydown', tusAsagi); window.removeEventListener('keyup', tusYukari);
    kok.innerHTML = '';
  }

  raf = requestAnimationFrame(frame);
  return { kapat, M };
}
