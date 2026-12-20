/* Tribün sesi (İzle modu) — Kaptan Mecit 3'ün tribün sesi: kayıt yok, telif yok; kalabalık klipleri KM3'ün kendi sentezi (tribunKlip.js).
   Katmanlar: kalabalık mırıltısı (döngü) + bas gürleme — oyunun gerginliğine göre yükselip alçalır.
   Her tribün kendi takımı için: ev sahibi ana tribünde, deplasman köşede (solda). Kendiliğinden tezahürat ve alkış, hücumdayken ve öndeyken sıklaşır.
   Olaylar: düdük, kaçan pozisyonda "ooo", gol (atanın tribünü coşar, öbürü 25 sn susar), kurtarış ve kornerde alkış,
   faul/ofsayt/sarı kartta ıslık, kırmızı kartta ve iptal edilen golde yuh. Açık/kapalı tercihi cihazda saklanır. */
import { KLIP } from './tribunKlip.js';
const ANAHTAR = 'cbm4.tribunSes';
/* G150: tek kaynak Ayarlar › Ses efektleri (ortak SesAyar). Eski 'cbm4.tribunSes' kaydı bir kez taşınır ve silinir:
   yoksa maçta kapatılıp Ayarlar'dan yeniden açılan efektler eski "0" yüzünden sessiz kalıyordu (ChatGPT incelemesi, KM PR #80). */
let gocBitti = false;
/* açılışta (Ayarlar ilk kez çizilmeden) main.js çağırır; maç başında da güvence olarak çağrılır */
export function goc() {
  if (gocBitti || !window.SesAyar) return; gocBitti = true;
  try {
    if (localStorage.getItem(ANAHTAR) === '0') {
      const v = JSON.parse(localStorage.getItem('mranduv_ses_ayar') || '{}');
      if (typeof v.efekt !== 'boolean') SesAyar.ayarla('efekt', false);   // SesAyar'dan önceki kapatma korunur
    }
    localStorage.removeItem(ANAHTAR);
  } catch (e) { /* depolama yok */ }
}
export function sesTercihi() { if (window.SesAyar) { goc(); return SesAyar.efekt(); } try { const v = localStorage.getItem(ANAHTAR); return v == null ? true : v === '1'; } catch (e) { return true; } }
export function sesTercihiYaz(v) { if (window.SesAyar) { goc(); try { SesAyar.ayarla('efekt', !!v); } catch (e) { /* */ } return; } try { localStorage.setItem(ANAHTAR, v ? '1' : '0'); } catch (e) { /* depolama yok */ } }

export function tribunSesi() {
  let ctx = null, ana = null, gurultu = null, katman = null, acik = sesTercihi(), calisiyor = false;
  let yogun = 0.25, sutBekle = null, kapali = false;
  const buf = {}, taraf = [{ src: [], t: 12, hey: 0, sus: 0 }, { src: [], t: 20, hey: 0, sus: 0 }], PAN = [0.25, -0.7];
  let ugultu = null, sutTaraf = 0;
  function ugultuBaslat() {                                   // kalabalık mırıltısı: döngü (mp3 baş/son boşluğu atlanır)
    if (ugultu || !buf.ugultu || !ctx) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf.ugultu; s.loop = true; s.loopStart = 0.06; s.loopEnd = buf.ugultu.duration - 0.06;
    g.gain.value = 0.3; s.connect(g).connect(ana); s.start(0, 0.06); ugultu = { s, g };
  }
  /* tek klip: ad, ses (0–1), pan (−1 sol … 1 sağ), gecikme (sn), perde */
  function klip(ad, v = 1, pan = 0, gecikme = 0, perde = 1) {
    if (!hazir() || !buf[ad]) return null;
    const t = ctx.currentTime + gecikme, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[ad]; s.playbackRate.value = perde; g.gain.value = v;
    let son = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); son = p; }
    s.connect(g); son.connect(ana); s.start(t, 0.03); return s;
  }
  /* taraf (0 ev, 1 deplasman) tribünü bir tezahürat / alkış / ıslık / yuh başlatır; aynı tribün aynı anda tek şey söyler, ıslık ve yuh öncekini keser */
  function taraftar(t, tur, gecikme = 0) {
    if (!hazir() || t == null || t < 0 || t > 1) return;
    const T = taraf[t], kes = tur === 'islik' || tur === 'yuh', simdi = ctx.currentTime;
    if (!kes && (T.mesgul || 0) > simdi + gecikme) return;
    if (kes) for (const s of T.src) try { s.stop(simdi + gecikme); } catch (e) { /* bitmiş */ }
    if (tur === 'tezahurat') tur = Math.random() < 0.55 ? 'tezahurat1' : 'tezahurat2';
    const v = (t === 0 ? 0.55 : 0.4) * (tur === 'alkis' ? 0.8 : 1), perde = (t === 0 ? 1 : 0.94) * (0.97 + Math.random() * 0.06);
    const s = klip(tur, v, PAN[t], gecikme, perde); if (!s) return;
    T.src = [s]; T.mesgul = simdi + gecikme + (buf[tur]?.duration || 2) / perde; T.t = 16 + Math.random() * 14;
  }
  const kur = () => {
    if (ctx) return true;
    if (kapali) return false;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; return false; }
    const n = ctx.sampleRate * 3, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let son = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; son = son * 0.86 + w * 0.14; d[i] = w * 0.55 + son * 1.6; } }   // beyaz + pembe karışımı: kalabalık dokusu
    gurultu = b;
    ana = ctx.createGain(); ana.gain.value = acik ? 0.9 : 0;
    const kmp = ctx.createDynamicsCompressor(); kmp.threshold.value = -14; kmp.knee.value = 10; kmp.ratio.value = 4; kmp.attack.value = 0.01; kmp.release.value = 0.25;   // golde patlama kırpılmasın
    ana.connect(kmp).connect(ctx.destination);
    const katmanKur = (tip, f, q, v, lfoHz) => {
      const s = ctx.createBufferSource(); s.buffer = gurultu; s.loop = true;
      const fl = ctx.createBiquadFilter(); fl.type = tip; fl.frequency.value = f; fl.Q.value = q;
      const g = ctx.createGain(); g.gain.value = v;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = lfoHz; lg.gain.value = v * 0.35; lfo.connect(lg).connect(g.gain);   // nefes alan kalabalık
      s.connect(fl).connect(g).connect(ana); s.start(0, Math.random() * 2); lfo.start();
      return { g, v, fl };
    };
    katman = { bas: katmanKur('lowpass', 200, 0.7, 0.06, 0.07) };
    for (const [ad, b64] of Object.entries(KLIP)) {             // klipleri bir kez çöz
      try {
        const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const bitti = b => { buf[ad] = b; if (ad === 'ugultu') ugultuBaslat(); };
        const p = ctx.decodeAudioData(u.buffer, bitti, () => {}); if (p?.then) p.then(bitti).catch(() => {});
      } catch (e) { /* çözülemezse o ses çalmaz */ }
    }
    if (!dinliyor) { dinliyor = true; document.addEventListener('visibilitychange', gorunurluk); addEventListener('pageshow', gorunurluk); addEventListener('focus', gorunurluk);
      for (const ev of DOKUNUS) addEventListener(ev, dokunus, { capture: true, passive: true }); }
    ctx.onstatechange = () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) setTimeout(canlandir, 120); };
    return true;
  };
  /* Arka plandan dönüş (WhatsApp'a bakıp gelince): iOS ses motorunu "interrupted" bırakır, kendiliğinden açılmaz.
     Görünür olunca yeniden başlatmayı dene; olmazsa ilk dokunuşta aç; o da olmazsa motoru baştan kur. */
  const DOKUNUS = ['touchend', 'pointerdown', 'mousedown', 'keydown'];
  let dinliyor = false;
  const gerekli = () => ctx && !kapali && calisiyor && acik && !document.hidden;
  const canlandir = () => { if (!gerekli() || ctx.state === 'running') return; try { const p = ctx.resume?.(); p?.catch?.(() => {}); } catch (e) { /* */ } };
  const yenidenKur = () => {                                   // iOS bazen motoru kalıcı bozar: kapat, baştan kur, sesi geri getir
    const eski = ctx; ctx = null; katman = null; ugultu = null; taraf.forEach(T => { T.src = []; T.mesgul = 0; });
    try { eski?.close?.(); } catch (e) { /* */ }
    if (kur()) { try { ctx.resume?.(); } catch (e) { /* */ } ana.gain.value = acik ? 0.9 : 0; if (buf.ugultu) ugultuBaslat(); }
  };
  const dokunus = () => { tamir(); if (!gerekli() || ctx.state === 'running') return; canlandir(); setTimeout(() => { if (gerekli() && ctx.state !== 'running') yenidenKur(); }, 300); };
  /* Arka plandan dönünce yalnız resume yetmiyor: iOS motoru "running" gösterip sessiz bırakabiliyor (Emre, 17 Kas 2026).
     Gizlenen motor dönüşte baştan kurulur; o an kurulamazsa (ses kapalı, mola) ilk fırsatta kurulur. */
  let bozuk = false;
  const tamir = () => { if (!bozuk || !ctx || kapali || !calisiyor || !acik || document.hidden) return; bozuk = false; yenidenKur(); };
  const gorunurluk = () => { if (!ctx) return; if (document.hidden) { bozuk = true; try { ctx.suspend?.(); } catch (e) { /* */ } } else { tamir(); canlandir(); setTimeout(canlandir, 400); setTimeout(canlandir, 1200); } };
  const hazir = () => !kapali && acik && calisiyor && kur() && ctx.state !== 'closed';
  /* tek seferlik gürültü dalgası: süre, en yüksek ses, filtre, atak, pan (−1 sol … 1 sağ), frekans kayması */
  function dalga(d, v, f, tip = 'bandpass', atak = 0.15, q = 0.8, pan = 0, f2 = null, gecikme = 0) {
    if (!hazir()) return;
    const t = ctx.currentTime + gecikme, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = gurultu; s.loop = true; fl.type = tip; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + atak); g.gain.setTargetAtTime(0.0001, t + atak + d * 0.35, d * 0.3);
    let son = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); son = p; }
    s.connect(fl).connect(g); son.connect(ana); s.start(t, Math.random() * 2); s.stop(t + d + 1.2);
  }
  function ton(f, d, v, tip = 'sine', gecikme = 0, f2 = null) {
    if (!hazir()) return;
    const t = ctx.currentTime + gecikme, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ana); o.start(t); o.stop(t + d + 0.05);
  }
  function duduk(n = 1, uzun = false) {
    if (!hazir()) return;
    for (let i = 0; i < n; i++) {
      const son = i === n - 1, d = son && (uzun || n > 1) ? 0.8 : 0.3, t = ctx.currentTime + i * 0.45;
      const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 2750; l.frequency.value = 33; lg.gain.value = 110; l.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.02); g.gain.setValueAtTime(0.05, t + d - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ana); o.start(t); l.start(t); o.stop(t + d + 0.02); l.stop(t + d + 0.02);
    }
  }
  const alkis = (n, aralik, v = 0.09, gecikme = 0, pan = 0) => { for (let i = 0; i < n; i++) dalga(0.07, v * (0.8 + Math.random() * 0.4), 1900, 'highpass', 0.004, 0.7, pan, null, gecikme + i * aralik + Math.random() * 0.02); };
  const davul = (gecikme = 0) => { ton(78, 0.32, 0.22, 'sine', gecikme, 48); dalga(0.05, 0.05, 500, 'lowpass', 0.003, 0.7, 0, null, gecikme); };
  function uygula(v) {
    acik = v;
    if (v) tamir();
    if (v && calisiyor && kur()) { ctx.resume?.(); ana.gain.setTargetAtTime(0.9, ctx.currentTime, 0.25); }
    else if (ctx && ana) ana.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  }
  /* G150: açık maçta Ayarlar › Ses efektleri değişirse tribün de hemen uyar (ChatGPT incelemesi, KM PR #90) */
  const sesAyarDinle = (e) => { const d = e && e.detail; if (!d || d.anahtar !== 'efekt' || kapali || d.efekt === acik) return; uygula(!!d.efekt); try { API.degisince?.(); } catch (er) { /* */ } };
  try { window.addEventListener('mranduv-sesayar', sesAyarDinle); } catch (e) { /* pencere yok */ }
  const API = {
    get acik() { return acik; },
    baslat() { calisiyor = true; if (!acik) return; tamir(); if (kur()) { ctx.resume?.(); ana.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4); } },
    ac(v) { uygula(v); sesTercihiYaz(v); },
    degisince: null,   // açık maçta Ayarlar › Ses efektleri değişince düğmeyi tazelemek için (egik.js)
    /* her karede: gerginlik 0–1 (top kaleye yaklaştıkça artar), ev sahibi hücumda mı, tekrar oynuyor mu */
    guncelle(dt, gerginlik, evHucum, tekrar, fark = 0) {
      if (!hazir() || !katman) return;
      const hedef = tekrar ? 0.18 : 0.22 + gerginlik * (evHucum ? 0.75 : 0.45);
      yogun += (hedef - yogun) * Math.min(1, dt * 1.6);
      const t = ctx.currentTime;
      katman.bas.g.gain.setTargetAtTime(katman.bas.v * (0.7 + yogun * 0.9), t, 0.4);
      if (ugultu) ugultu.g.gain.setTargetAtTime(0.16 + yogun * 0.7, t, 0.35);
      if (sutBekle != null) { sutBekle -= dt; if (sutBekle <= 0) { sutBekle = null; klip('ooo', 0.75, PAN[sutTaraf] * 0.5); } }   // kaçtı: "ooo"
      if (tekrar) return;
      /* tribün coşkusu: hücumdayken ve öndeyken yükselir; kendiliğinden tezahürat ve alkış sıklaşır */
      taraf[0].hey = Math.max(0, Math.min(1, (evHucum ? gerginlik : 0) + 0.15 * fark)); taraf[1].hey = Math.max(0, Math.min(1, (!evHucum ? gerginlik : 0) - 0.15 * fark));
      for (let k = 0; k < 2; k++) { const T = taraf[k]; T.t -= dt * (1 + 2.5 * T.hey); if (T.t <= 0) { taraftar(k, T.hey > 0.5 && Math.random() < 0.5 ? 'alkis' : 'tezahurat'); T.t = Math.max(T.t, 6); } }
    },
    olay(tur, v = {}) {
      if (tur === 'gol' || tur === 'penGol') { try { window.Titresim?.orta(); } catch { /* */ } }   // G110: ses kapalı olsa da gol titreşimi (iPhone dahil)
      if (!hazir()) return;
      const t = v.t, karsi = t == null ? null : 1 - t;
      if (tur === 'basla' || tur === 'devre2') { duduk(1, true); taraftar(0, 'alkis', 0.3); taraftar(1, 'alkis', 0.5); }
      else if (tur === 'devre') { duduk(2); taraftar(0, 'alkis', 0.6); }
      else if (tur === 'bitti') { duduk(3); const k = v.evKazandi ? 0 : v.depKazandi ? 1 : null; if (k != null) { taraftar(k, 'tezahurat', 1.2); taraftar(1 - k, 'islik', 1.4); } else taraftar(0, 'alkis', 1.2); }
      else if (tur === 'faul') { duduk(1); taraftar(karsi, 'islik'); }                 // faule uğrayanın taraftarı ıslıklar
      else if (tur === 'ofsayt') { duduk(1); taraftar(t, 'islik'); }                   // ofsayta düşenin taraftarı ıslıklar
      else if (tur === 'kart') { duduk(1); taraftar(t, 'islik'); }
      else if (tur === 'kirmizi') { duduk(2, true); taraftar(t, 'yuh'); taraftar(karsi, 'alkis', 1.2); }
      else if (tur === 'var') { if (t != null) { taraftar(t, 'yuh'); taraftar(karsi, 'alkis', 1.2); } else dalga(2, 0.04, 520, 'bandpass', 0.6); }   // gol iptali
      else if (tur === 'penalti') { duduk(1, true); taraftar(t, 'alkis'); taraftar(karsi, 'islik', 0.4); }
      else if (tur === 'korner') taraftar(t, 'alkis');
      else if (tur === 'sut') { sutBekle = 0.95; sutTaraf = t ?? 0; }
      else if (tur === 'kurtaris') { sutBekle = null; klip('ooo', 0.7, PAN[karsi ?? 0] * 0.5); taraftar(t, 'alkis', 0.5); }
      else if (tur === 'penGol' || tur === 'penKacti') { const k = v.ev ? 0 : 1; if (tur === 'penGol') { klip('gol', 0.6, PAN[k] * 0.6); } else klip('ooo', 0.8); }
      else if (tur === 'gol') {
        sutBekle = null; const k = v.ev ? 0 : 1;
        klip('gol', k === 0 ? 1 : 0.7, PAN[k] * 0.6); davul(1.6); davul(1.85); davul(2.4); davul(2.65);
        taraftar(k, 'tezahurat', 2.4); taraf[1 - k].t = Math.max(taraf[1 - k].t, 25);   // atanın tribünü tezahürata geçer, öbürü susar
      }
    },
    durdur() { calisiyor = false; if (ctx && ana) ana.gain.setTargetAtTime(0, ctx.currentTime, 0.3); },
    kapat() { if (kapali) return; kapali = true; calisiyor = false; try { window.removeEventListener('mranduv-sesayar', sesAyarDinle); } catch (e) { /* */ } document.removeEventListener('visibilitychange', gorunurluk); removeEventListener('pageshow', gorunurluk); removeEventListener('focus', gorunurluk); for (const ev of DOKUNUS) removeEventListener(ev, dokunus, { capture: true }); dinliyor = false; if (ctx) { const c = ctx; ctx = null; setTimeout(() => c.close?.(), 400); } },
  };
  return API;
}
