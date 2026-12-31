#!/usr/bin/env python3
"""Yazı boyutu taraması: okunurluk denetiminin (kontrast.py) gezdiği bütün ekranlar, pencereler ve maç, dört yazı boyunda gezilir.
Aranan: ekran dışına taşan yazı ya da düğme, kesilen yazı, üst üste binen yazı, kutusuna sığmayan düğme, 11 px'ten küçük yazı;
Çok büyük'te dokunmatikte 44 px'ten alçak düğme. Orta (oyunun kendi görünümü) aynı düzende zaten aynı bulguyu veriyorsa sayılmaz.
Kullanım: npm ci && python3 araclar/testler/yazi-boyutu.py
  YALNIZ=375x667-tr,1366x768-en   KADEME=buyuk,cokbuyuk   KARE=klasör (ekran görüntüleri)   IS=4 (aynı anda kaç tarayıcı)   Bulgu varsa çıkış 1."""
import os, re, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K
TASMA = r"""(kap) => {
  const B = window.__tas ||= { gor: new Set(), kulup: 0 }, tel = matchMedia('(pointer:coarse)').matches, cb = document.documentElement.dataset.yazi === 'cokbuyuk';
  const im = (window.CBM?.UI.ekran || '') + '|' + document.body.innerText.replace(/\d+/g, '0'), icte0 = 9999;
  if (B.gor.has(im) || (CBM?.UI.ekran === 'kulup' && ++B.kulup > 6)) return { olculen: 0, icte: icte0, sorun: [] }; B.gor.add(im);
  const S = [], ek = (t, e, m) => { let k = e; const ad = x => x.tagName.toLowerCase() + '.' + String(x.className.baseVal ?? x.className).trim().split(/\s+/).filter(c => !/^(on|benim)$/.test(c)).slice(0, 2).join('.'); S.push(`${t} ${k.parentElement ? ad(k.parentElement) + '>' : ''}${ad(k)} "${(e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 34)}" ${m}`); };
  const W = document.documentElement.clientWidth, Z = window.__cbmZoom || 1, stil = new Map(), cs = e => { let s = stil.get(e); if (!s) stil.set(e, s = getComputedStyle(e)); return s; };
  const gorunur = e => { if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; return true; };
  if (document.documentElement.scrollWidth > W + 1) S.push(`SAYFA yana taşıyor ${document.documentElement.scrollWidth - W} px`);
  const T = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let icte = 0, n; const el = new Map();
  while ((n = w.nextNode())) { const e = n.parentElement; if (!n.nodeValue.trim() || /^(SCRIPT|STYLE|OPTION|NOSCRIPT|TEXTAREA|TITLE|DESC)$/i.test(e.tagName) || e.closest('svg') || !gorunur(e)) continue; if (!el.has(e)) el.set(e, []); el.get(e).push(n); }
  for (const [e, L] of el) {
    if (e.closest(kap)) icte++;
    const px = parseFloat(cs(e).fontSize); if (px > 0 && px < 10.9) ek('KÜÇÜK YAZI', e, px);
    const r = document.createRange(), R = []; for (const n of L) { r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) R.push(q); } if (!R.length) continue;
    const sol = Math.min(...R.map(q => q.left)), sag = Math.max(...R.map(q => q.right)), ust = Math.min(...R.map(q => q.top)), alt = Math.max(...R.map(q => q.bottom));
    let kay = false, g = { sol, sag, ust, alt }, kesik = false, sabit = null;
    for (let p = e; p && p !== document.body; p = p.parentElement) { const c = cs(p), b = p.getBoundingClientRect(); if (/fixed|sticky/.test(c.position)) sabit ||= p;
      const ox = c.overflowX, oy = c.overflowY;
      if (/auto|scroll/.test(ox)) { kay = true; g.sol = Math.max(g.sol, b.left); g.sag = Math.min(g.sag, b.right); }
      else if (/hidden|clip/.test(ox)) { g.sol = Math.max(g.sol, b.left); g.sag = Math.min(g.sag, b.right); if (!kay && !kesik) { const f = Math.max(sag - b.right, b.left - sol); if (f > 2) { if (c.textOverflow === 'ellipsis') { const o = p.clientWidth / Math.max(1, p.scrollWidth); if (o < .6) { kesik = true; ek('ÇOK KISALAN', p, `%${Math.round(o * 100)} görünüyor`); } else kesik = true; } else { kesik = true; ek('KESİK', e, `yanda ${Math.round(f)} px`); } } } }
      if (/auto|scroll/.test(oy)) { g.ust = Math.max(g.ust, b.top); g.alt = Math.min(g.alt, b.bottom); if (kay === false) kay = null; }
      else if (/hidden|clip/.test(oy) && kay === false) { const lc = c.webkitLineClamp, f = Math.max(alt - b.bottom, b.top - ust); if (f > (parseFloat(cs(e).fontSize) * .3) && !(lc && lc !== 'none')) { kay = null; ek('KESİK', e, `üst/altta ${Math.round(f)} px`); } }
      if (c.position === 'fixed') break; }
    if (kay !== true && !kesik && (sag > W + 1.5 || sol < -1.5)) ek('EKRAN DIŞI', e, `${Math.round(Math.max(sag - W, -sol))} px`);
    if (g.sag - g.sol > 1 && g.alt - g.ust > 1) for (const q of R) { const x0 = Math.max(q.left, g.sol), x1 = Math.min(q.right, g.sag), pay = Math.max(0, (q.height - px * 1.0) / 2), y0 = Math.max(q.top + pay, g.ust), y1 = Math.min(q.bottom - pay, g.alt); if (x1 - x0 > 1 && y1 - y0 > 1) T.push({ e, x0, x1, y0, y1, sabit }); }
  }
  T.sort((a, b) => a.y0 - b.y0); const cift = new Set();
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length && T[j].y0 < T[i].y1 - 3; j++) { const a = T[i], b = T[j]; if (a.e === b.e || a.sabit !== b.sabit || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (x < 4 || y < 4) continue;
    const mx = (Math.max(a.x0, b.x0) + x / 2), my = (Math.max(a.y0, b.y0) + y / 2), ort = document.elementFromPoint(mx, my); if (ort && my > 0 && my < innerHeight && !(ort.contains(a.e) || a.e.contains(ort)) && !(ort.contains(b.e) || b.e.contains(ort))) continue;   // ikisi de başka bir şeyin altında
    if ([a, b].some(t => { for (let p = t.e; p; p = p.parentElement) if (cs(p).position === 'absolute' && +cs(p).zIndex > 0) return true; })) { const p = a.e.closest('.tk-saha') && b.e.closest('.tk-saha'); if (!p) continue; }
    const k = [a.e, b.e]; if (cift.has(a.e) && cift.has(b.e)) continue; cift.add(a.e); cift.add(b.e); ek('ÜST ÜSTE', a.e, `<> "${(b.e.innerText || '').trim().slice(0, 24)}" ${Math.round(x)}x${Math.round(y)}`); }
  for (const b of document.querySelectorAll('button,.btn,select,input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]),[role=button]')) {
    if (!gorunur(b)) continue; const r = b.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const c = cs(b);
    if (b.tagName !== 'INPUT' && b.tagName !== 'SELECT' && c.overflowX === 'visible' && b.scrollWidth > b.clientWidth + 2 && b.innerText?.trim()) ek('DÜĞMEYE SIĞMIYOR', b, `${b.scrollWidth - b.clientWidth} px`);
    if (b.tagName !== 'INPUT' && b.tagName !== 'SELECT' && c.display !== 'inline' && c.overflowY === 'visible' && b.scrollHeight > b.clientHeight + 4 && b.innerText?.trim()) ek('DÜĞMEYE SIĞMIYOR', b, `boyuna ${b.scrollHeight - b.clientHeight} px`);
    if (tel && cb && r.height * Z < 43.5 && !b.matches('.ad-b, span')) ek('ALÇAK DÜĞME', b, `${Math.round(r.height)} px`);
    let kay = false; for (let p = b.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(cs(p).overflowX)) { kay = true; break; }
    if (!kay && (r.right > W + 1.5 || r.left < -1.5)) ek('EKRAN DIŞI düğme', b, `${Math.round(Math.max(r.right - W, -r.left))} px`);
  }
  return { olculen: el.size, icte: Math.max(icte, 1) + 9000, sorun: S };
}"""
BOYLAR = [(375, 667), (440, 956), (834, 1194), (1366, 768), (1024, 600)]
KADEME = ("orta", "kucuk", "buyuk", "cokbuyuk")

def calis(a):
    adres, (w, h), dil, kad = a
    K.OLC, K.TURKCE = TASMA, "() => []"
    if K.KARE: K.KARE = os.path.join(K.KARE, f"{kad}-{w}x{h}"); os.makedirs(K.KARE, exist_ok=True)
    K.HAZIRLIK += f";try{{ if (!sessionStorage.yz) {{ sessionStorage.yz = 1; localStorage.setItem('mranduvYaziBoyutu', '{kad}'); }} }} catch (e) {{}}"
    _, _, _, mac, cikti = K.kos((adres, "acik", {"width": w, "height": h}, dil))
    return (w, h), dil, kad, len(mac), len(cikti), [(ad, x) for ad, _, s in cikti for x in s]

def anahtar(x): return re.sub(r'"[^"]*"|\d+', "", x)

if __name__ == "__main__":
    yal = os.environ.get("YALNIZ"); yal = yal and yal.split(","); sec = os.environ.get("KADEME", "kucuk,buyuk,cokbuyuk").split(",")
    v, adres = K.sunucu(); hata = 0
    isler = [(adres, b, d, k) for b in BOYLAR for d in ("tr", "en") if not yal or f"{b[0]}x{b[1]}-{d}" in yal for k in KADEME if k == "orta" or k in sec]
    try:
        with ProcessPoolExecutor(int(os.environ.get("IS", "4")), max_tasks_per_child=1) as h:
            temel = {}
            for b, dil, kad, mac, ekran, S in h.map(calis, isler):
                if kad == "orta":
                    temel = {anahtar(x) for _, x in S}; print(f"== {b[0]}x{b[1]} {dil} orta: {ekran} ekran, maçta {mac} durum (karşılaştırma tabanı, {len(temel)} tür)", flush=True); yeni = {}
                    kucuk = [x for _, x in S if x.startswith(("KÜÇÜK", "SAYFA")) or "ölçülemedi" in x]
                    for x in sorted(set(kucuk)): hata += 1; print("  ", x)
                    continue
                yeni = {}
                for ad, x in S:
                    k = anahtar(x)
                    if k not in temel or x.startswith(("KÜÇÜK", "SAYFA", "ALÇAK")) or "ölçülemedi" in x: yeni.setdefault(k, []).append((ad, x))
                print(f"== {b[0]}x{b[1]} {dil} {kad}: {ekran} ekran, maçta {mac} durum, {len(yeni)} bulgu", flush=True); hata += len(yeni)
                if mac < 20: hata += 1; print("   HATA: maç ekranı ölçülemedi")
                for L in yeni.values(): print(f"   {L[0][0]}: {L[0][1]}" + (f"  (+{len(L) - 1})" if len(L) > 1 else ""))
    finally: v.kill()
    print("hata =", hata); sys.exit(1 if hata else 0)
