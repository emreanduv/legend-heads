/* İzle modu stadyumu — Kaptan Mecit'in stadyum mimarisiyle aynı:
   sahaya yakın, dik, iki katlı tribünler; katlar arasında camlı loca kuşağı; kapalı (yuvarlatılmış) köşeler;
   çelik makaslı çatı ve saçak boyunca projektör sırası; doğu kale arkasında tek parça dev tribün;
   dönen LED panolar (canlı skor, gol anında GOOOL); gol sevincinde bütün tribünler hareketli.
   Koordinatlar motorunkiyle aynı: x 0..105 (uzunluk), y 0..68 (en), z yukarı (metre). */
import { L, WD } from './motor.js';
import { inkFor } from '../ui/parca.js';

/* iç kenar (pano arkası): güneyde tribün yok (kamera o yanda) */
/* tarayıcı dışında (ekransız testler) çizim yapılmaz: boş tuval */
const bosCtx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {}, width: 0 }), set: (t, k, v) => { t[k] = v; return true; } });
const tuval = (w, h) => { if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } const ctx = bosCtx(); return { width: w, height: h, getContext: () => ctx }; };
const IX0 = -7, IX1 = L + 7, IY1 = WD + 5.6, IY0 = -5.6;
const STD = {
  low: [0, 1.2, 13, 9], vip: [13.3, 9.2, 12.6], up: [14, 12.6, 30, 26], back: [30, 26, 29.5], roof: [31, 29.5, 3, 31], fasc: [3, 29.7, 31.7],
  wall: { tier: [0, 1.2, 36, 30], back: [36, 30, 33], roof: [37, 33, 5, 34.6], fasc: [5, 33.2, 35.2] },
};

/* KM3 tribün tonları: koyu koltuk, beton kat arası, siyah ışıklı bant, koyu çatı ve saçak */
const RENK = { koltuk: '#2a3540', beton: '#3a4146', on: '#343b40', bant: '#121619', cati: '#20262b', arka: '#2c3338', sacak: '#1a1f23' };

function halka() {
  const P = [];
  const seg = (side, ax, ay, bx, by, nx, ny, n) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; P.push({ side, arc: false, a: [ax + (bx - ax) * t0, ay + (by - ay) * t0], b: [ax + (bx - ax) * t1, ay + (by - ay) * t1], n: [nx, ny] }); } };
  const arc = (side, cx, cy, a0, a1, n) => { for (let i = 0; i < n; i++) P.push({ side, arc: true, c: [cx, cy], t0: a0 + (a1 - a0) * i / n, t1: a0 + (a1 - a0) * (i + 1) / n }); };
  seg('W', IX0, IY0, IX0, IY1, -1, 0, 4);
  arc('NW', IX0, IY1, Math.PI, Math.PI / 2, 3);
  seg('N', IX0, IY1, IX1, IY1, 0, 1, 4);
  arc('NE', IX1, IY1, Math.PI / 2, 0, 3);
  seg('E', IX1, IY1, IX1, IY0, 1, 0, 4);
  return P;
}
function uclar(p, o) {
  if (!p.arc) return [[p.a[0] + p.n[0] * o, p.a[1] + p.n[1] * o], [p.b[0] + p.n[0] * o, p.b[1] + p.n[1] * o]];
  return [[p.c[0] + Math.cos(p.t0) * o, p.c[1] + Math.sin(p.t0) * o], [p.c[0] + Math.cos(p.t1) * o, p.c[1] + Math.sin(p.t1) * o]];
}
function bant(p, o1, h1, o2, h2) { const [a1, b1] = uclar(p, o1), [a2, b2] = uclar(p, o2); return [[a1[0], a1[1], h1], [b1[0], b1[1], h1], [b2[0], b2[1], h2], [a2[0], a2[1], h2]]; }

/* stadyumu kur: dörtgen katmanları + seyirci sıra şeritleri (her sıra önceden çizilmiş görüntü) */
export function stadyumKur(ev, dep) {
  const ring = halka();
  const cols = [ev.renk1, ev.renk2, dep.renk1, dep.renk2, '#e8e8e8', '#2a2a2a', '#3b5b8c', '#7a7a7a', '#c9a227', '#d33a2e', '#4a4f55'];
  const K = { roof: [], upper: [], vip: [], lower: [], fasc: [], lights: [], truss: [], strips: { up: [], low: [] } };
  const duvar = p => p.side === 'E';
  for (const p of ring) {
    if (duvar(p)) {
      const W = STD.wall;
      K.roof.push({ q: bant(p, W.roof[0], W.roof[1], W.roof[2], W.roof[3]), c: RENK.cati }, { q: bant(p, W.back[0], W.back[1], W.back[0], W.back[2]), c: RENK.arka });
      K.upper.push({ q: bant(p, ...W.tier), c: RENK.koltuk });
      K.lower.push({ q: bant(p, 0, 0, 0, W.tier[1]), c: RENK.on });
      K.fasc.push({ q: bant(p, W.fasc[0], W.fasc[1], W.fasc[0], W.fasc[2]), c: RENK.sacak, p, o: W.fasc[0], h: W.fasc[1], W });
      continue;
    }
    const [l1, lh1, l2, lh2] = STD.low, [u1, uh1] = STD.up, R = STD.roof, B = STD.back, V = STD.vip, F = STD.fasc;
    K.roof.push({ q: bant(p, R[0], R[1], R[2], R[3]), c: RENK.cati }, { q: bant(p, B[0], B[1], B[0], B[2]), c: RENK.arka });
    K.upper.push({ q: bant(p, ...STD.up), c: RENK.koltuk });
    K.vip.push({ q: bant(p, V[0], V[1], V[0], V[2]), c: RENK.bant, p, o: V[0], h: (V[1] + V[2]) / 2 }, { q: bant(p, l2, lh2, u1, uh1), c: RENK.beton });
    K.lower.push({ q: bant(p, l1, lh1, l2, lh2), c: RENK.koltuk }, { q: bant(p, 0, 0, 0, l1 + lh1), c: RENK.on });
    K.fasc.push({ q: bant(p, F[0], F[1], F[0], F[2]), c: RENK.sacak, p, o: F[0], h: F[1], W: STD });
  }
  /* loca camlarında ışık, saçakta projektör, çatı altında makas */
  for (const v of K.vip) {
    if (!v.p) continue; const [a, b] = uclar(v.p, v.o - 0.3), n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
    v.win = []; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; v.win.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, v.h]); }
  }
  for (const f of K.fasc) {
    const [a, b] = uclar(f.p, f.o - 0.05), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(len / 3.4));
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; K.lights.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, f.h - 0.15]); }
    if (!f.p.arc) {
      const R = f.W.roof, k = Math.max(1, Math.floor(len / 6)), [fa, fb] = uclar(f.p, R[2]), [ba, bb] = uclar(f.p, R[0]);
      for (let i = 0; i <= k; i++) {
        const t = i / k, F0 = [fa[0] + (fb[0] - fa[0]) * t, fa[1] + (fb[1] - fa[1]) * t, R[3] - 0.6], B0 = [ba[0] + (bb[0] - ba[0]) * t, ba[1] + (bb[1] - ba[1]) * t, R[1] - 0.6];
        K.truss.push([F0, B0]);
        if (i < k) { const t2 = (i + 1) / k; K.truss.push([F0, [ba[0] + (bb[0] - ba[0]) * t2, ba[1] + (bb[1] - ba[1]) * t2, R[1] - 1.8]]); }
      }
    }
  }
  /* seyirci sıra şeritleri: deplasman seyircisi kuzeybatı köşesinde (batı tribününün kuzey yarısı ve köşe yayı) */
  /* seyirci (Kaptan Mecit 3'teki gibi): yuvarlak baş + saç + omuz silüeti, 0,62 m arayla sık dizilim, %90 dolu, koridor yok */
  const ppm = 20, IH = 22, NP = 6, skins = ['#f1c9a5', '#e0ac7e', '#c68a5a', '#8d5a3b', '#f5d6b8'], saclar = ['#1d1612', '#2b1d14', '#3a2a1c', '#5a3f22', '#9a7a4a', '#b9b2a6'];
  const renk = dep => dep ? (Math.random() < 0.8 ? 2 + (Math.random() < 0.3 ? 1 : 0) : 4 + Math.floor(Math.random() * 7))
    : (Math.random() < 0.8 ? (Math.random() < 0.7 ? 0 : 1) : 4 + Math.floor(Math.random() * 7));
  const tonla = (h, k) => { if (!/^#[0-9a-f]{6}$/i.test(h)) return h; const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const kisi = (g, x, renkH, ten, sac) => {
    const m = ppm, ust = 0.1 * m, r = 0.125 * m, bx = x, by = ust + 0.19 * m, ow = 0.22 * m, oy = ust + 0.33 * m;
    g.fillStyle = renkH; g.beginPath(); g.moveTo(bx - ow, IH); g.lineTo(bx - ow, oy + 0.09 * m); g.quadraticCurveTo(bx - ow, oy, bx - ow * 0.45, oy - 0.01 * m);
    g.lineTo(bx + ow * 0.45, oy - 0.01 * m); g.quadraticCurveTo(bx + ow, oy, bx + ow, oy + 0.09 * m); g.lineTo(bx + ow, IH); g.closePath(); g.fill();
    g.fillStyle = ten; g.beginPath(); g.arc(bx, by, r, 0, 6.283); g.fill();
    g.fillStyle = sac; g.beginPath(); g.arc(bx, by, r, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill();
  };
  const desen = (wpx, depMi) => { const out = []; for (let q = 0; q < NP; q++) {
    const c = tuval(Math.max(4, wpx), IH); const g = c.getContext('2d');
    for (let x = 0.3 * ppm; x < wpx; x += 0.62 * ppm) { if (Math.random() > 0.9) continue; const ci = renk(depMi(x / wpx)), jx = x + (Math.random() * 2 - 1) * 0.08 * ppm;
      kisi(g, jx, tonla(cols[ci], 0.8 + Math.random() * 0.25), skins[Math.floor(Math.random() * skins.length)], saclar[Math.floor(Math.random() * saclar.length)]); }
    if (g.createLinearGradient) { g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, 0, IH); gr.addColorStop(0, 'rgba(255,255,255,.06)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(0, 0, wpx, IH); g.globalCompositeOperation = 'source-over'; }
    out.push(c); } return out; };
  const siralar = ([o1, h1, o2, h2]) => { const rows = Math.max(1, Math.round((o2 - o1) / 0.82)), out = [];
    for (let r = rows - 1; r >= 0; r--) { const f = (r + 0.5) / rows; out.push([r, o1 + (o2 - o1) * f, h1 + (h2 - h1) * f]); } return out; };
  for (const sd of ['W', 'N', 'E']) {
    const ps = ring.filter(p => p.side === sd);
    const katlar = sd === 'E' ? [['up', STD.wall.tier]] : [['up', STD.up], ['low', STD.low]];
    for (const [key, prof] of katlar) {
      const A = uclar(ps[0], prof[0])[0], B = uclar(ps[ps.length - 1], prof[0])[1], len = Math.hypot(B[0] - A[0], B[1] - A[1]), wpx = Math.round(len * ppm);
      const pats = desen(wpx, sd === 'W' ? t => t > 0.55 : () => false);
      for (const [r, o, h] of siralar(prof)) {
        const a = uclar(ps[0], o)[0], b = uclar(ps[ps.length - 1], o)[1];
        K.strips[key].push({ a, b, z: h, len, n: Math.max(1, Math.ceil(len / 10)), r, img: pats[r % NP], m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], depT: sd === 'W' ? 0.55 : 2 });
      }
      /* köşe yayları: batı NW yayını (deplasman), kuzey NE yayını üstlenir */
      const yay = sd === 'W' ? 'NW' : sd === 'N' ? 'NE' : null; if (!yay) continue;
      const ypats = desen(Math.round(len * ppm), () => yay === 'NW');
      for (const ap of ring.filter(p => p.side === yay)) for (const [r, o, h] of siralar(prof)) {
        const [a, b] = uclar(ap, o), l = Math.hypot(b[0] - a[0], b[1] - a[1]), sw = Math.max(4, Math.round(l * ppm));
        K.strips[key].push({ a, b, z: h, len: l, n: 1, r, img: ypats[(r + 3) % NP], sx: Math.floor(Math.random() * Math.max(1, wpx - sw)), sw, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], depT: yay === 'NW' ? -1 : 2 });
      }
    }
  }
  /* çatıda iki skor ekranı (KM3): kuzey çatının iki ucunda, sahaya bakar */
  K.ekran = [14, L - 14 - 16].map(x => ({ tl: [x, IY1 + 27, 39], tr: [x + 16, IY1 + 27, 39], bl: [x, IY1 + 27, 32], cv: null, key: '' }));
  return K;
}

function skorEkranlari(g, K, proj, B) {
  for (const E of K.ekran || []) {
    const a = proj(...E.tl), b = proj(...E.tr), c = proj(...E.bl); if (!a || !b || !c) continue;
    if (!E.cv) E.cv = tuval(320, 140);
    const key = `${B.skor?.join('-')}|${B.dk}|${B.gol ? Math.floor(performance.now() / 333) % 2 : 'n'}`;
    if (E.key !== key) { E.key = key; const x = E.cv.getContext('2d'), w = 320, h = 140, F = "'Barlow Condensed','Arial Narrow',system-ui,sans-serif";
      x.fillStyle = B.gol && Math.floor(performance.now() / 333) % 2 ? '#7a140e' : '#0b0f12'; x.fillRect(0, 0, w, h);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f3d35a'; x.shadowColor = 'rgba(243,211,90,.7)'; x.shadowBlur = 10;
      x.font = `800 ${B.gol ? 74 : 64}px ${F}`; x.fillText(B.gol ? 'GOOOL!' : `${B.ev.kisa} ${B.skor[0]}-${B.skor[1]} ${B.dep.kisa}`, w / 2, h * 0.44, w - 20);
      x.shadowBlur = 0; x.font = `700 28px ${F}`; x.fillStyle = '#e8e8e8'; x.fillText(B.gol ? `${B.ev.kisa} ${B.skor[0]}-${B.skor[1]} ${B.dep.kisa}` : B.dk, w / 2, h * 0.84);
      x.fillStyle = 'rgba(0,0,0,.35)'; for (let yy = 2; yy < h; yy += 4) x.fillRect(0, yy, w, 1); }
    g.save(); g.transform((b.x - a.x) / 320, (b.y - a.y) / 320, (c.x - a.x) / 140, (c.y - a.y) / 140, a.x, a.y);
    g.fillStyle = '#05070a'; g.fillRect(-8, -8, 336, 156); g.drawImage(E.cv, 0, 0); g.restore();
    const ay = proj(E.bl[0] + 8, E.bl[1], 0.5 * (E.bl[2] + 29)), by = proj(E.bl[0] + 8, E.bl[1], E.bl[2]);
    if (ay && by) { g.strokeStyle = '#2c3338'; g.lineWidth = Math.max(1, 0.5 * by.s); g.beginPath(); g.moveTo(by.x, by.y); g.lineTo(ay.x, ay.y); g.stroke(); }
  }
}

/* ışıma: yumuşak radyal leke (bir kez çizilir, her lambada ölçeklenerek kullanılır) */
const ISILTI = {};
function isilti(c) {
  if (ISILTI[c]) return ISILTI[c]; const t = tuval(64, 64), g = t.getContext('2d');
  if (g.createRadialGradient) { const n = parseInt(c.slice(1), 16), rgb = `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${rgb},.75)`); gr.addColorStop(0.35, `rgba(${rgb},.28)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  return (ISILTI[c] = t);
}

/* çizim: pr(x,y,z) -> {x,y,s,d} | null (CSS pikseli); W,H tuval boyu; cam [x,y]; th: tribün hali { ev, dep, uzgunEv, uzgunDep } (0–1) */
export function stadyumCiz(g, K, pr, W, H, cam, th, B = null) {
  if (th === true) th = { ev: 1, dep: 1, uzgunEv: 0, uzgunDep: 0 }; else if (!th) th = { ev: 0, dep: 0, uzgunEv: 0, uzgunDep: 0 };
  const cel = th.ev > 0.05 || th.dep > 0.05 || th.uzgunEv > 0 || th.uzgunDep > 0;
  const yakin = 2.5;
  const proj = (x, y, z) => { const p = pr(x, y, z); return p && p.d > yakin ? p : null; };
  const poly = (pts, col) => {
    const q = pts.map(p => proj(p[0], p[1], p[2])); if (q.some(v => !v)) return;
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const v of q) { mnx = Math.min(mnx, v.x); mxx = Math.max(mxx, v.x); mny = Math.min(mny, v.y); mxy = Math.max(mxy, v.y); }
    if (mxx < 0 || mnx > W || mxy < 0 || mny > H) return;
    g.beginPath(); g.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length; i++) g.lineTo(q[i].x, q[i].y); g.closePath(); g.fillStyle = col; g.fill();
  };
  const uzak = o => { let x = 0, y = 0; for (const p of o.q) { x += p[0]; y += p[1]; } return -Math.hypot(x / o.q.length - cam[0], y / o.q.length - cam[1]); };
  const sirali = a => { const k = a.map(o => [uzak(o), o]); k.sort((u, v) => u[0] - v[0]); return k.map(x => x[1]); };
  const tt = performance.now() / 1000;
  for (const o of sirali(K.roof)) poly(o.q, o.c);
  g.strokeStyle = 'rgba(120,128,138,.55)'; g.lineWidth = 1; g.beginPath();
  for (const [A, B] of K.truss) { const a = proj(...A), b = proj(...B); if (a && b) { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); } }
  g.stroke();
  /* seyirci şeritleri: her dilim kameraya döner (billboard). Kale arkası gibi yandan görülen tribünlerde insanlar
     daralıp karton gibi incelmez; uzaktan yakına çizildiği için öndekiler arkadakilerin önünde kalır. */
  const seritler = list => {
    const s = list.slice().sort((u, v) => Math.hypot(v.m[0] - cam[0], v.m[1] - cam[1]) - Math.hypot(u.m[0] - cam[0], u.m[1] - cam[1]));
    for (const S of s) {
      const ax = S.a[0], ay = S.a[1], bx = S.b[0], by = S.b[1]; const n = cel ? Math.max(S.n, 18) : S.n;
      const img = S.img, sx0 = S.sx || 0, sw = (S.sw || img.width) / n, ih = img.height, uzunA = Math.hypot(ax - cam[0], ay - cam[1]) > Math.hypot(bx - cam[0], by - cam[1]);
      for (let kk = 0; kk < n; kk++) {
        const k = uzunA ? kk : n - 1 - kk, t0 = k / n, t1 = (k + 1) / n;
        const A = proj(ax + (bx - ax) * t0, ay + (by - ay) * t0, S.z + 0.05), B = proj(ax + (bx - ax) * t1, ay + (by - ay) * t1, S.z + 0.05); if (!A || !B) continue;
        if (Math.max(A.x, B.x) < -2 * A.s || Math.min(A.x, B.x) > W + 2 * A.s || Math.max(A.y, B.y) < 0 || Math.min(A.y, B.y) - 2 * A.s > H) continue;
        const dep = (k + 0.5) / n > (S.depT ?? 2), hey = dep ? th.dep : th.ev, uz = dep ? th.uzgunDep : th.uzgunEv;
        const zip = hey > 0.01 ? Math.max(0, Math.sin(tt * (6.5 + (k * 7 + S.r) % 5 * 0.4) + S.r * 1.3 + k * 2.1)) * 0.45 * hey : -uz * 0.16;
        const m = Math.min(16, Math.max(1, Math.ceil(Math.abs(B.y - A.y) / 3))), ssw = sw / m, dx = (B.x - A.x) / m, dyy = (B.y - A.y) / m, ms = (S.len || 10) / n / m;
        for (let jj = 0; jj < m; jj++) {
          const j = uzunA ? jj : m - 1 - jj, f = (j + 0.5) / m, sl = A.s + (B.s - A.s) * f, w = Math.max(Math.abs(dx), ms * sl) + 0.6, cx = A.x + dx * (j + 0.5), y = A.y + dyy * (j + 0.5);
          const Hh = 1.1 * sl; g.drawImage(img, sx0 + k * sw + j * ssw, 0, ssw, ih, cx - w / 2, y - Hh - zip * sl, w, Hh);
        }
      }
    }
  };
  for (const o of sirali(K.upper)) poly(o.q, o.c);
  seritler(K.strips.up);
  for (const o of sirali(K.vip)) {
    poly(o.q, o.c);
    if (o.win) for (const w of o.win) { const q = proj(...w); if (!q) continue; const ww = Math.max(1.5, 2.2 * q.s), hh = Math.max(1, 0.7 * q.s);
      g.drawImage(isilti('#ffd98a'), q.x - ww * 1.1, q.y - hh * 2, ww * 2.2, hh * 4); g.fillStyle = '#ffeec4'; g.fillRect(q.x - ww / 2, q.y - hh / 2, ww, hh); }
  }
  for (const o of sirali(K.lower)) poly(o.q, o.c);
  seritler(K.strips.low);
  for (const o of sirali(K.fasc)) poly(o.q, o.c);
  /* çatı saçağında projektör şeridi (KM3): her lambanın çevresinde ışıma, altında hafif ışık konisi */
  const LS = []; for (const l of K.lights) { const q = proj(...l); if (q && q.x > -40 && q.x < W + 40 && q.y > -40 && q.y < H) LS.push(q); }
  const IS = isilti('#fff6e0'); for (const q of LS) { const w = Math.max(6, 4.2 * q.s), h = Math.max(4, 2.2 * q.s); g.drawImage(IS, q.x - w / 2, q.y - h / 2, w, h); }
  g.fillStyle = '#ffffff'; for (const q of LS) { const w = Math.max(1.5, 1.6 * q.s), h = Math.max(1, 0.38 * q.s); g.fillRect(q.x - w / 2, q.y - h / 2, w, h); }
  if (B) skorEkranlari(g, K, proj, B);
}

/* ===================== LED panolar =====================
   Koyu LED zemin, nokta ızgarası, solda renk şeridi, marka kutusu; 7 sn'de bir sırayla döner (Mr. Anduv! pano kuralı).
   Aralara kendi panomuz (CHAMPION BATTLE) ve canlı skor girer; gol anında hepsi GOOOL yanar. */
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16 & 255) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000; };
export function ledKur(havuz) { return { pool: havuz.map(([ad, bg, fg]) => ({ ad, bg, fg })), cv: [], key: [], t0: performance.now() / 1000, T: 7 }; }
export function ledTuval(LD, i, bilgi) { let c = LD.cv[i]; if (!c) { c = LD.cv[i] = tuval(480, 40); LD.key[i] = null; ledCiz(LD, i, bilgi); } return c; }
export function ledCiz(LD, i, B) {
  const c = LD.cv[i]; if (!c) return;
  const now = performance.now() / 1000 - LD.t0, goal = B.gol, tt = now - i * 0.14, k = Math.max(0, Math.floor(tt / LD.T)), ph = tt - k * LD.T, flip = goal ? 1 : Math.min(1, Math.max(0, ph) / 0.55);
  const P = LD.pool, n = P.length + 2, j = (i * 5 + k * 3) % n, it = goal ? { gol: 1 } : j === P.length ? { own: 1 } : j === P.length + 1 ? { score: 1 } : P[j];
  const key = goal ? 'g' + (Math.floor(now * 3) % 2) : k + '|' + Math.round(flip * 10) + (it.score ? '|' + B.skor.join('-') + B.dk : '');
  if (LD.key[i] === key) return; LD.key[i] = key;
  const g = c.getContext('2d'), w = c.width, h = c.height, F = 'system-ui,-apple-system,Segoe UI,Arial,sans-serif', FC = "'Barlow Condensed','Arial Narrow'," + F;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05100e'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(0, h / 2); g.scale(1, Math.max(0.04, flip)); g.translate(0, -h / 2);
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
  const glow = (t, x, y, size, al) => { g.font = `800 ${size}px ${FC}`; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,210,63,.75)'; g.shadowBlur = 9; g.fillStyle = '#ffd23f'; g.fillText(t, x, y); g.shadowBlur = 0; };
  if (it.gol) {
    g.fillStyle = Math.floor(now * 3) % 2 ? '#c3271c' : '#05100e'; g.fillRect(0, 0, w, h);
    glow('GOOOL!', w * 0.27, h / 2 + 1, 36, 'center'); g.font = `900 24px ${F}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(`${B.ev.kisa} ${B.skor[0]}-${B.skor[1]} ${B.dep.kisa}`, w * 0.72, h / 2 + 1);
  } else if (it.own) {
    rr(4, 4, w - 8, h - 8, 6); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#173b40'); gr.addColorStop(1, '#0b1e22'); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.5; g.strokeStyle = '#ed713c'; g.stroke();
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(w / 2 - 128, h / 2, 11, 0, 6.283); g.fill(); g.fillStyle = '#1d1d1d'; g.beginPath(); g.arc(w / 2 - 128, h / 2, 4, 0, 6.283); g.fill();
    g.font = `900 27px ${F}`; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('CHAMPION BATTLE', w / 2 - 108, h / 2 + 1);
  } else if (it.score) {
    rr(4, 4, w - 8, h - 8, 6); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d3f2f'); gr.addColorStop(1, '#0f2a1f'); g.fillStyle = gr; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#2fa45f'; g.stroke();
    const kit = (T, x) => { const gk = g.createLinearGradient(x, 0, x + 60, 0); gk.addColorStop(0, T.renk1); gk.addColorStop(0.78, T.renk1); gk.addColorStop(0.78, T.renk2); gk.addColorStop(1, T.renk2);
      rr(x, 9, 60, 22, 5); g.fillStyle = gk; g.fill(); g.font = `900 15px ${F}`; g.fillStyle = inkFor(T.renk1); g.textAlign = 'center'; g.fillText(T.kisa, x + 24, h / 2 + 1, 44); };
    kit(B.ev, 78); glow(`${B.skor[0]}-${B.skor[1]}`, w / 2 - 10, h / 2 + 1, 30, 'center'); kit(B.dep, w / 2 + 40); glow(`${B.dk}`, w - 60, h / 2 + 1, 24, 'center');
  } else {
    const bg = it.bg, strip = lum(bg) > 225 ? it.fg : bg;
    g.fillStyle = strip; g.fillRect(4, 4, 8, h - 8); g.fillRect(w - 12, 4, 8, h - 8);
    let fz = 28; g.font = `900 ${fz}px ${F}`; while (g.measureText(it.ad).width > w - 90 && fz > 14) { fz--; g.font = `900 ${fz}px ${F}`; }
    const tw = g.measureText(it.ad).width, cw = Math.min(w - 40, tw + 60);
    rr(w / 2 - cw / 2, 3, cw, h - 6, 6); g.fillStyle = bg; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke();
    g.fillStyle = it.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.ad, w / 2, h / 2 + 1);
    g.shadowColor = strip; g.shadowBlur = 14; g.fillRect(w / 2 - cw / 2 + 8, h - 7, cw - 16, 1); g.shadowBlur = 0;
  }
  g.restore();
  if (flip < 1) { g.fillStyle = `rgba(255,255,255,${0.35 * (1 - flip)})`; g.fillRect(0, 0, w, h); }
  g.fillStyle = 'rgba(5,16,14,.42)'; for (let x = 3; x < w; x += 4) g.fillRect(x, 0, 1, h); for (let y = 3; y < h; y += 4) g.fillRect(0, y, w, 1);
  const gl = g.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, 'rgba(255,255,255,.08)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  g.fillStyle = '#0b1e22'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2);
}
