#!/usr/bin/env python3
"""Okunurluk denetimi (G154): menülerde, kariyer ekranlarında ve MAÇ SIRASINDA (skor, taktik, devre arası, maç sonu) her yazı,
gerçekte üstünde durduğu zemine göre ölçülür. Aydınlık ve koyu tema; dik telefon, yatay telefon ve bilgisayar.
Normal yazı en az 4,5:1, büyük/kalın en az 3:1. Gradyan zeminde bütün renk durakları, yarı saydam panelde hem parlak hem karanlık
sahne denenir; en kötüsü sayılır. Tuvale çizilen yazılar (forma numarası, pano, dev ekran) ölçülmez, gözle bakılır.
Kullanım: npm ci && python3 araclar/testler/kontrast.py   (KARE=klasör: ekran görüntüleri). Sorun varsa ya da maç ölçülemezse çıkış 1."""
import os, sys, socket, subprocess, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KARE = os.environ.get("KARE")
SAY, METIN = ([] if os.environ.get("SAYIM") else None), (set() if os.environ.get("METIN") else None)   # geliştirme: ekran başına yazı sayısı ve bütün metinler
CHROME = next((y for y in ("/opt/pw-browsers/chromium",) if os.path.exists(y)), None)
OLC = r"""(kap) => {
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4 }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]) };
  const renkler = s => [...String(s).matchAll(/(rgba?|color)\((?:srgb )?([^)]+)\)/g)].map(m => { const p = m[2].split(/[ ,\/]+/).filter(Boolean).map(Number), k = m[1] === 'color' ? 255 : 1; return [p[0]*k,p[1]*k,p[2]*k,p.length>3?p[3]:1] });
  const kar = (u,a) => [0,1,2].map(i => u[i]*u[3]+a[i]*(1-u[3]));
  const ara = (alt,ust,o) => [0,1,2].map(i => ust[i]*o+alt[i]*(1-o));
  const tek = l => l.filter((v,i) => l.findIndex(o => o.join() === v.join()) === i).slice(0,64);
  /* Yazının ve zemininin ekrandaki olası [zemin, yazı] çiftleri; altında yeterli dolgu yoksa null (yazı doğrudan sahnede).
     Üst öğelerin saydamlığı (opacity) da işlenir: soluk yazı, soluk hâliyle ölçülür. */
  function ciftler(el, yazi) {
    const kat = []; let ort = 0;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e), k = [], o = +cs.opacity;
      if (/url\(/.test(cs.backgroundImage)) return null;
      const kok = e === document.body || e === document.documentElement;
      if (e.querySelector(':scope > canvas')) break;   // altı çizilen sahne: rengi bilinmez, parlak ve karanlık denenir
      if (!kok) {
        const c = renkler(cs.backgroundColor)[0]; if (c && c[3] > 0) k.push([c]);
        if (/gradient/.test(cs.backgroundImage) && cs.backgroundClip !== 'text') k.push(renkler(cs.backgroundImage));
      }
      kat.push([o, k]); for (const x of k) ort = 1-(1-ort)*(1-o*Math.min(...x.map(y => y[3]))); if (ort > .985) break;
    }
    if (ort < .5) return null;
    kat.reverse();
    const in_ = (i, alt) => {   // i. katmandan içeri: alt = altındaki renk
      const [o, k] = kat[i]; let z = [alt]; for (const x of k) z = tek(z.flatMap(a => x.map(u => kar(u,a))));
      const s = z.flatMap(b => i === kat.length-1 ? [[b, kar(yazi,b)]] : in_(i+1, b));
      return o < 1 ? s.map(([b,y]) => [ara(alt,b,o), ara(alt,y,o)]) : s;
    };
    return [[255,255,255],[0,0,0]].flatMap(a => in_(0, a));
  }
  const oranBul = (el, renk) => { const c = ciftler(el, renk); return c && Math.min(...c.map(([b,y]) => { const a = lum(y), z = lum(b); return (Math.max(a,z)+.05)/(Math.min(a,z)+.05) })); };
  const sorun = [], gor = new Set(); let olculen = 0, icte = 0;
  function bak(el, t, cs, renk, cizgi, px) {
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return;
    for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || e.disabled) return; }
    const y = renkler(renk)[0]; if (!y || y[3] === 0) return;
    let oran = oranBul(el, y); if (oran == null) return; olculen++;
    if (el.closest(kap) && !el.closest('.rh-kart')) icte++;   // hedef alanın kendi yazısı (menü kabuğu ve rehber kartı sayılmaz)
    if (cizgi) oran = Math.max(oran, oranBul(el, cizgi));   // konturlu yıldız: dolgu ya da kontur zeminden ayrılıyorsa okunur
    const esik = px >= 24 || (+cs.fontWeight >= 700 && px >= 18.66) ? 3 : 4.5;
    if (oran < esik) { let k = el; while (k && !k.id) k = k.parentElement; sorun.push(`${oran.toFixed(2)} < ${esik}  #${k ? k.id : '?'} .${String(el.className.baseVal ?? el.className).slice(0,24) || el.parentElement.className + '>' + el.tagName}  "${t.slice(0,40)}"  ${renk}`) }
  }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), el = n.parentElement; if (!t || !el || gor.has(el) || /^(SCRIPT|STYLE|OPTION|NOSCRIPT|TEXTAREA|TITLE|DESC)$/i.test(el.tagName)) continue;
    if (!/[^\p{Extended_Pictographic}\u200d\ufe0f\s]/u.test(t)) continue;   // yalnız renkli emoji: kendi rengiyle çizilir
    gor.add(el);
    const cs = getComputedStyle(el), svg = el.closest('svg');
    if (svg && svg.getAttribute('aria-hidden') === 'true') continue;          // logo ve süs çizimi
    const kon = parseFloat(cs.webkitTextStrokeWidth) > 0 ? renkler(cs.webkitTextStrokeColor)[0] : null;
    bak(el, t, cs, svg ? cs.fill : cs.color, kon, parseFloat(cs.fontSize) * (svg ? Math.abs(el.getScreenCTM().d) : 1));
  }
  for (const el of document.querySelectorAll('input,select,textarea')) {     // kutuların içi metin düğümü değildir, ayrıca ölçülür
    if (/^(checkbox|radio|range|file|hidden|color)$/.test(el.type)) continue;
    const t = el.tagName === 'SELECT' ? el.selectedOptions[0]?.text : el.value || el.placeholder; if (!t) continue;
    const cs = el.value ? getComputedStyle(el) : getComputedStyle(el, '::placeholder'); bak(el, t, cs, cs.color, null, parseFloat(cs.fontSize));
  }
  return { olculen, icte, sorun };
}"""
# Maç, gerçek saati beklemeden kare kare ilerletilir: requestAnimationFrame maçın döngüsünü kuyruğa alır, __ilerle(n) n kareyi 50 ms arayla oynatır.
HAZIRLIK = r"""(() => {
  const raf = window.requestAnimationFrame.bind(window), K = []; let t = 0;
  window.__elle = false;
  window.requestAnimationFrame = f => window.__elle ? K.push(f) : raf(x => { t = Math.max(t, x); f(x); });
  window.__ilerle = (n, dur) => { for (let i = 0; i < n; i++) { if (dur && document.querySelector(dur)) return true; t += 50; for (const f of K.splice(0)) f(t); } return !!(dur && document.querySelector(dur)); };
  window.__yap = (a, v) => { const b = document.createElement('button'); b.dataset.act = a; if (v != null) b.dataset.v = v; b.hidden = true; document.getElementById('app').append(b); b.click(); b.remove(); };
  Math.random = (() => { let s = 20261226; return () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; })();
  try { if (!sessionStorage.k) { sessionStorage.k = 1; localStorage.setItem('mranduv.dil', 'tr'); } } catch (e) { }
})()"""
MENU = "menu gercek hakkinda rehber ayarlar kayitlar editor arsiv milliler kulupler tarihce yol".split()
KARIYER = ("genel posta haberler kadro taktik fikstur lig kupalar kulupler gercek antrenman tarz finans sd analist dinamik transferler istatistik "
           "tarihce isler milli duzen scout teknikEkip kadroBildir ara milliler turkFutbolu camia arsiv millitakim kayitlar editor ayarlar rehber hakkinda yol yedek").split()

# Rozet aileleri: beyaz ya da koyu yazılı küçük etiketler. Türleri (ör. .yr.uel) stil dosyasından bulunur; ekranda o an çıkmayanlar da çizilip ölçülür.
ROZET = "yr pst-k tag mv mnot fm stat mrl bilgi sans tv-d tk-d tk-u sr-c karne kyt-rozet scr chip lg hb-kat ms-pill pst-z-r pst-cvp fo sakat-r ceza-r sari-r kd-r gd-rozet o-imza o-izle o-unut u1 u2 u3 u4 btn tb sp sec mbtn".split()
ROZET_CIZ = r"""aile => {
  const tur = new Map(aile.map(a => [a, new Set([''])]));
  const gez = L => { for (const k of L) { if (k.selectorText) for (const m of k.selectorText.matchAll(/((?:\.[\w-]+)+)/g)) { const c = m[1].slice(1).split('.'); for (const a of aile) if (c.length > 1 && c.includes(a)) tur.get(a).add(c.filter(x => x !== a).join(' ')); } if (k.cssRules?.length) gez(k.cssRules); } };
  for (const s of document.styleSheets) gez(s.cssRules);
  const d = document.createElement('div'); d.id = 'rozetler'; d.className = 'content'; let n = 0;
  for (const [a, T] of tur) for (const t of T) { if (!t && /^(tag|mv|mnot|fm|tk-d|tk-u|sec)$/.test(a)) continue;   /* zemini yalnız tür sınıfından gelir, yalın kullanılmaz */
    const e = document.createElement('span'); e.className = (/^u\d$/.test(a) ? 'tk-u ' : '') + a + ' ' + t; e.textContent = 'Ab1'; const p = document.createElement(a === 'mbtn' ? 'div' : 'p'); if (a === 'fo') p.className = 'tk-aday'; if (a === 'mbtn') p.className = 'mac'; p.style.position = 'static'; e.style.position = 'relative'; e.style.inset = 'auto'; p.append(e); d.append(p); }
  document.querySelector('#app .frame').append(d);
  for (const e of d.querySelectorAll('span')) if (e.getClientRects().length && getComputedStyle(e).fontSize !== '0px') n++;   // bu boyda gizlenen tür ölçülmez
  return n;
}"""
# Ekranın kendi alanındaki (.content) en az yazı sayısı: ölçülen en düşüğün yaklaşık yarısı. Boş ya da yarım çizilen ekran kırmızı olur.
EN_AZ = dict(menu=10, genel=45, posta=16, haberler=40, kadro=33, taktik=165, fikstur=105, lig=110, kupalar=30, kulupler=70, gercek=3, antrenman=70, tarz=45, finans=55, sd=48, analist=14, dinamik=90,
             transferler=6, istatistik=60, tarihce=20, isler=60, milli=72, duzen=12, scout=9, teknikEkip=45, turkFutbolu=40, yedek=150, kadroBildir=140, ara=12, milliler=260, camia=12, arsiv=4, millitakim=32,
             kayitlar=20, editor=100, ayarlar=33, rehber=40, hakkinda=15, yol=5, sezonsonu=200)

# Taktik tahtası: hiçbir dizilişte bir oyuncunun yazısı başka oyuncunun yazısının altında kalmaz.
ETIKET = r"""async () => { const { DIZILIS } = await import('/src/core/taktik.js'), k = [];
  const T = CBM.S.kariyer.taktik, eski = T.dizilis;
  for (const dz of Object.keys(DIZILIS)) { T.dizilis = dz; CBM.render();
    document.querySelectorAll('.tk-yer').forEach(e => { e.querySelector('b').textContent = 'Uzunsoyadlıoğlu'; const s = e.querySelector('small'); if (s) s.innerHTML = '99 ' + s.querySelector('.yildiz').outerHTML; const i = e.querySelector('i'); i.innerHTML = i.firstChild.nodeValue + '<span class="tk-im"> ©🧩🎯</span>'; });   // en geniş hâl
    const Y = [...document.querySelectorAll('.tk-yer')].map(e => [...e.children].map(c => c.getBoundingClientRect()).filter(r => r.width));
    if (Y.length !== 11) k.push(dz + ': ' + Y.length + ' oyuncu');
    Y.forEach((A, i) => Y.forEach((B, j) => { if (j > i) for (const a of A) for (const b of B) { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 1 && y > 1) k.push(`${dz}: ${DIZILIS[dz][i][0]}/${DIZILIS[dz][j][0]} ${Math.round(x)}x${Math.round(y)} px üst üste`); } })); }
  T.dizilis = eski; CBM.render(); return k; }"""

# İngilizce arayüzde Türkçe kalan yazı: adlarda geçmeyen günlük sözlerden biri görünürse hata (iki dilli dil seçimi ve ortak vitrin penceresi dışında).
# sözlükten çıkarılan Türkçe kelimeler: Türkçe kaynakta geçip İngilizcede geçmeyen, oyuncu ve kulüp adı da olmayanlar (yeni yazılan her metin kendiliğinden denetlenir)
SOZLUK = r"""async () => { const Z = await import('/src/ui/sozluk-en.js'), H = await import('/src/data/names/havuz.js'), tok = s => String(s).toLocaleLowerCase('tr').match(/\p{L}+/gu) || [], ad = new Set(['mecit', 'var', 'boy', 'beni', 'suef', 'keskin', 'metin' /* soyadı */, 'edin' /* oyuncu adı; dünya kurulduktan sonra üretilen gençte de çıkar */, 'net' /* İngilizcesi de net */, 'arar' /* Suudi Arabistan'da şehir */]), tr = new Set(), en = new Set(), D = CBM.S.D;
  for (const d of Object.values(H.DIL)) for (const L of Object.values(d)) if (Array.isArray(L)) L.forEach(x => tok(x).forEach(w => ad.add(w)));   /* ad havuzu: sonradan üretilen gençte ve hocada da çıkar */
  for (const o of Object.values(D.oyuncular)) tok(o.ad + ' ' + o.soyad).forEach(w => ad.add(w));
  for (const k of Object.values(D.kulupler)) tok(Z.tam(k.ad) + ' ' + Z.sehirEn(k.sehir)).forEach(w => ad.add(w));
  for (const [k, v] of Object.entries(Z.EN)) { if (k === v) continue; tok(k).forEach(w => tr.add(w)); (String(v).toLowerCase().match(/\p{L}+/gu) || []).forEach(w => en.add(w)); }
  window.__trk = new Set([...tr].filter(w => w.length > 2 && !en.has(w) && !en.has(w.replace(/ı/g, 'i')) && !ad.has(w))); return window.__trk.size; }"""
TURKCE = r"""() => { const k = /(^|[^\p{L}'’])(ve|ile|bir|bu|için|yok|maç|maçı|maçın|maçlar|oyuncu|oyuncusu|kulüp|kulüpler|takım|takımı|takımlar|sezon|sezonu|sonu|devre|uzatmalara|soyunma|sahada|çıkacak|girecek|kadro|yedek|yedekler|kupa|kupası|ligi|hafta|sakat|sözleşme|sözleşmesi|değil|sonra|önce|değişiklik|değişikliği|kaydet|gelen|giden|kiralık|asist|yıl|puan|bütçe|görüşme|beklenti|itibar|oynayamayacaklar|otomatik|cezalı|ceza|isabetli|elendi|yeniden)(?=$|[^\p{L}])/iu, o = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const e = n.parentElement, t = n.nodeValue.trim(); if (t && t !== 'VE' /* Venezuela */ && (k.test(t) || window.__trk && (t.replace(/@\S+/g, '') /* kullanıcı adı çevrilmez */.toLocaleLowerCase('tr').match(/\p{L}+/gu) || []).some(w => window.__trk.has(w)) && !/^(?:Olay şeridi|Ücretsiz bölüm|Yaşam Rehberi|Dönen Sofra|(?:Kervan|Kurt|Tamga|Yokuş) Yolu)/.test(t)) && !/Deneme/.test(t) && !e.closest('script,style,textarea,[data-ceviri="yok"],.vtPerde')) o.add('Türkçe kaldı: ' + t.slice(0, 90));
    if (/€\s?[\d.,]+ ?B(?!\p{L})/u.test(t) && !e.closest('script,style')) o.add('bin "B" kaldı, İngilizcede milyar okunur: ' + t.slice(0, 90));
    if (/\d\s?(?:[MBKmk]|milyon|bin)?\s?€(?!\s?[\d.])|€\s?[\d.,]+\s?(?:M|milyon|bin)(?!\p{L})/u.test(t) && !e.closest('script,style')) o.add('para Türkçe biçimde kaldı: ' + t.slice(0, 90)); }   /* çevrilmez işaretli alan da bakılır */
  return [...o]; }"""

def kos(ayar):
    adres, tema, boy, dil = ayar; cikti = []; mac = {}
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": CHROME} if CHROME else {}))
        tel = boy["width"] < 1000
        pg = b.new_page(viewport=boy, locale="tr-TR", has_touch=tel, is_mobile=tel, reduced_motion="reduce")
        pg.set_default_timeout(60000)
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort())
        pg.add_init_script(HAZIRLIK)
        pg.on("dialog", lambda d: d.accept())
        def yap(a, v=None, ms=60): pg.evaluate("([a,v]) => __yap(a,v)", [a, v]); pg.wait_for_timeout(ms)
        def kare(ad):
            if KARE: pg.screenshot(path=os.path.join(KARE, f"{dil}-{tema}-{boy['width']}-{ad.replace(' ', '_').replace('/', '-')}.png"))
        def olc(ad, foto=False, kap=".content", az=0):
            """kap içindeki yazı sayısını döndürür; bulgu bütün sayfadan toplanır"""
            s = pg.evaluate(OLC, kap); cikti.append((ad, s["olculen"], s["sorun"]))
            if dil == "en": cikti.append((ad, 0, pg.evaluate(TURKCE)))
            if foto: kare(ad)
            if SAY is not None: SAY.append((ad, s["icte"]))
            if METIN is not None: METIN.update(pg.evaluate("[...document.querySelectorAll('body *')].flatMap(e => /SCRIPT|STYLE/.test(e.tagName) || e.closest('svg[aria-hidden]') ? [] : [...e.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim()).map(n => e.tagName.toLowerCase() + (e.closest('[data-ceviri=yok]') ? '!' : '') + '\\t' + n.nodeValue.trim().replace(/\\s+/g, ' ')))"))
            if s["icte"] < az: eksik(f"{ad} ({s['icte']} yazı, en az {az})")
            return s["icte"]
        def eksik(ad): cikti.append((ad, 0, [ad + " ölçülemedi"]))
        def ekran(ad, e, foto=False):
            """ekranın kendi alanı dolu mu? sınırı olmayan yeni ekran da hatadır"""
            n = olc(ad, foto); az = EN_AZ.get(e)
            if pg.evaluate("CBM.UI.ekran") != e: eksik(f"{ad} (açılan: {pg.evaluate('CBM.UI.ekran')})")
            elif az is None and SAY is not None: pass
            elif az is None or n < az: eksik(f"{ad} ({n} yazı, en az {az})")
        def pencere(ad, kap, en_az, foto=False):
            """hedef pencere gerçekten görünür ve üstte olmalı"""
            var = pg.evaluate("""k => { const e = document.querySelector(k), r = e?.getBoundingClientRect(); if (!r || r.width < 100 || r.height < 60) return false;
              for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .5) return false; }
              return e.contains(document.elementFromPoint(Math.min(innerWidth - 2, r.left + r.width / 2), Math.max(1, Math.min(innerHeight - 2, (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2)))) }""", kap)
            n = olc(ad, foto, kap)
            if not var or n < en_az: eksik(f"{ad} (görünür: {var}, {n} yazı, en az {en_az})")
        def modal(ad, m, en_az=3):
            pg.evaluate("m => { CBM.UI.modal = m; CBM.render() }", m); pg.wait_for_timeout(60); pencere("pencere " + ad, ".kyt-kutu", en_az, ad == "yuvaSec")
            pg.evaluate("() => { CBM.UI.modal = null; CBM.render() }")
        pg.goto(adres); pg.wait_for_function("window.CBM && document.querySelector('[data-act=dilSec], .content')")
        if dil == "en":
            pg.wait_for_function("window.CBM.S.D"); assert pg.evaluate(SOZLUK) > 1000
        pg.evaluate("t => { localStorage.setItem('cbm.tema', t); document.documentElement.dataset.tema = t }", tema); olc("dil", True)
        yap("dilSec", dil, 1200); pencere("karşılama", ".kyt-kutu", 3, True); yap("mdKapat"); ekran("ana menü", "menu", True)
        yap("temaSec", tema)
        assert pg.evaluate("document.documentElement.dataset.tema") == tema
        for e in MENU: yap("nav", e, 120); ekran("menü/" + e, e)
        yap("menu", "oyun"); olc("menü/Oyun ▾"); yap("menu", "oyun")
        n = pg.evaluate(ROZET_CIZ, ROZET); m = olc("rozet aileleri", True, "#rozetler"); pg.evaluate("document.getElementById('rozetler').remove()")
        if n < 90 or m < n: eksik(f"rozet aileleri ({m}/{n})")
        yap("nav", "ayarlar"); pg.evaluate("document.querySelector('.ay-d [data-act=ayT]:not(.on)').click()"); pg.wait_for_timeout(100)
        n = olc("kaydedilmemiş değişiklik", True, ".ay-onay.var")
        if n < 4: eksik(f"kaydedilmemiş değişiklik ({n} yazı)")
        yap("nav", "genel"); pencere("ayardan çıkış sorusu", ".kyt-kutu", 4); yap("aySorAt")
        yap("vitrin", None, 300); pencere("Oyunlarımız", ".vtKutu", 20, True); pg.evaluate("Vitrin.kapat()")
        for m in ("serbest", "milli", "challenge"):
            yap("yeniMod", m, 250); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); pg.wait_for_timeout(250); olc("yeni kariyer " + m, m == "serbest", az={"serbest": 55, "milli": 180, "challenge": 3}[m])
        yap("yeniMod", "serbest", 300); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }")
        yap("yeniKulup", pg.evaluate("document.querySelector('[data-act=yeniKulup]').dataset.v"), 200); olc("yeni kariyer seçili", True, az=70)
        yap("baslat", None, 1500); pg.wait_for_function("!!CBM.S.kariyer"); pencere("ilk kayıt", ".kyt-kutu", 12, True); yap("mdKapat")
        def gez(on):
            for e in KARIYER:
                yap("nav", e, 90); ekran(on + e, e, on == "kariyer/" and e in ("genel", "taktik", "kadro", "lig", "posta", "ayarlar", "transferler"))
                if e in ("genel",): yap("genelAc"); olc(on + e + " açık"); yap("genelAc")
        gez("kariyer/")
        # yedek takım ekranındaki "Kiradaki oyuncularımız" paneli yeni kariyerde boştur: üç oyuncu kiraya verilip kış döneminde ölçülür
        pg.evaluate('''() => { const D = CBM.S.D, k = CBM.S.kariyer, K = D.kulupler[k.kulup], E = Object.values(D.kulupler).find(x => x.lig === K.lig && x.id !== K.id); window._pen = D.pencere;
            for (const id of K.oyuncular.slice(-3)) { K.oyuncular = K.oyuncular.filter(x => x !== id); E.oyuncular.push(id); Object.assign(D.oyuncular[id], { kulup: E.id, kiralik: { sahip: K.id, donus: D.sezon + 1, b: 0, g: 0, t: k.gun } }); }
            D.pencere = { pencere: 'kis', rezerve: [], slot: [] }; CBM.render() }''')
        yap("nav", "yedek", 150); pg.evaluate("() => document.querySelector('[data-act=kirGeri]')?.closest('.pnl').scrollIntoView({ block: 'center' })"); pencere("kiradaki oyuncular", ".pnl:has([data-act=kirGeri])", 9); pg.evaluate("() => { if (window._pen) CBM.S.D.pencere = window._pen; else delete CBM.S.D.pencere }")
        # ekran içi sekmeler: her ekranda seçilebilen sekme/süzgeç düğmeleri birer kez basılır
        for e, acts in (("transferler", "trSekme"), ("kupalar", "kupaSec"), ("camia", "camiaSekme"), ("arsiv", "arsivSekme"), ("scout", "scSekme"), ("duzen", "duzenSekme"),
                        ("istatistik", "istSek"), ("kadro", "grup"), ("taktik", "zihniyet"), ("taktik", "dtTip"), ("posta", "postaFiltre"), ("haberler", "haberFiltre"), ("gercek", "gdSekme")):
            yap("nav", e, 80)
            for v in pg.evaluate("a => [...new Set([...document.querySelectorAll(`[data-act=${a}]`)].map(x => x.dataset.v))].slice(0, 12)", acts):
                yap(acts, v, 60); olc(f"{e}/{v}", az=3)
        for m in ("kulup", "lig", "oyun"): yap("menu", m); olc("açılır menü " + m); yap("menu", m)
        yap("nav", "taktik"); k = pg.evaluate(ETIKET); cikti.append(("taktik etiketi", len(k), k))
        yap("grup", "tum")   # süzgeç açık kalırsa sonraki turlarda kadro ekranı eksik ölçülür
        yap("nav", "taktik"); yap("slot", pg.evaluate("document.querySelector('[data-act=slot]')?.dataset.v"), 100); pencere("taktik oyuncu seçme", ".tk-sec", 20, True); yap("nav", "kadro")
        for v in pg.evaluate("() => { const D = CBM.S.D, K = CBM.S.kariyer.kulup, L = Object.values(D.oyuncular); return [L.find(o => o.kulup === K).id, L.find(o => o.kulup && o.kulup !== K).id] }"):
            yap("oyuncu", v, 100); olc("oyuncu kartı", True, az=100)
        yap("mzkAc", str(v), 100); pencere("transfer görüşmesi", ".kyt-kutu", 8, True); yap("mdKapat")
        # görüşmenin öbür aşamaları: taksitli teklif, sözleşme, uzatma, opsiyonlu ve opsiyonsuz kiralık (tutarlar bin ve milyonlu)
        biz = pg.evaluate("Object.values(CBM.S.D.oyuncular).find(o => o.kulup === CBM.S.kariyer.kulup).id"); ops = {"bedel": 4700000, "kira": 275000}
        for ad, m in (("taksitli teklif", {"asama": "teklif", "ucret": 4700000, "taksit": 3}), ("sözleşme", {"asama": "sozlesme", "ucret": 850000, "taksit": 2, "maas": 22000, "yil": 3, "rol": "rotasyon", "imza": 180000}),
                      ("uzatma", {"pid": biz, "asama": "uzat", "maas": 22000, "yil": 2}), ("kiralık opsiyonlu", {"asama": "sozlesme", "kiralik": True, "ucret": 0, "maas": 22000, "yil": 1, "rol": "ilk11", "ops": ops, "opsiyon": True}),
                      ("kiralık opsiyonsuz", {"asama": "sozlesme", "kiralik": True, "ucret": 0, "maas": 22000, "yil": 1, "rol": "ilk11", "ops": ops, "opsiyon": False})):
            modal("görüşme " + ad, {"tip": "muzakere", "pid": v, **m}, 8)
        pg.evaluate("p => { CBM.S.D.oyuncular[p].kiralik = { sahip: '-', donus: 0, opsiyon: 850000 } }", biz); yap("oyuncu", biz, 100); olc("oyuncu kartı, opsiyonlu kiralık", True, az=100)
        if not pg.evaluate("!!document.querySelector('[data-act=opsiyon]')"): eksik("opsiyon paneli")
        pg.evaluate("p => { delete CBM.S.D.oyuncular[p].kiralik }", biz)
        # takım rengi üstündeki yazılar: bütün kulüplerin kart başlığı, çipi ve rozeti
        yap("kulup", pg.evaluate("CBM.S.kariyer.kulup"), 100); olc("kulüp kartı", True, az=36)
        for v in pg.evaluate("() => { const g = new Set(); return Object.values(CBM.S.D.kulupler).filter(k => !g.has(k.renk1) && g.add(k.renk1)).map(k => k.id) }"):
            pg.evaluate("v => __yap('kulup', v)", v); olc("kulüp rengi")
        ort = {"baslik": "Deneme başlığı", "metin": "Deneme açıklaması, iki cümle.", "tamam": "Tamam"}
        for t in ("ad", "yuvaSec", "kaydetSor", "ayarSor", "onay", "tam", "puan", "bilgi"):
            modal(t, {**ort, "tip": t, "deger": "Kayıt", "n": 2, "liste": [], "ust": "Ücretsiz bölüm bitti", "fiyat": "₺199,99", "mesaj": "Bağlantı kurulamadı", "evet": "Puan ver", "oneri": "Öner", "sonra": "Sonra"})
        modal("onay tehlike", {**ort, "tip": "onay", "tehlike": True}); yap("kisayollar"); pencere("kısayollar", ".kyt-kutu", 8); yap("mdKapat")
        yap("kaydet", None, 80); yap("mdKapat"); yap("istifa"); pencere("istifa", ".kyt-kutu", 4); yap("mdKapat")
        # maç gününe kadar ilerle
        for i in range(60):
            if pg.evaluate("CBM.UI.ekran") == "maconu": break
            yap("macaKadar", None, 150)
            z = pg.evaluate("() => { const x = [...document.querySelectorAll('.pst-oku [data-act]:not([disabled])')].find(b => !/^(nav|postaAc|devam|sil|macaKadar|oyuncu|kulup)$/.test(b.dataset.act)); return [CBM.UI.ekran, x && [x.dataset.act, x.dataset.v]] }")
            if i < 6: olc("ilerleme " + z[0])
            if z[0] == "posta" and z[1]: yap(z[1][0], z[1][1], 80); yap("mdKapat"); yap("basinKapat")
            elif z[0] == "basin": olc("basın toplantısı", True, az=12); yap("basinAsistan"); olc("basın sonucu"); yap("basinKapat")
            elif z[0] not in ("maconu",): yap("devam", None, 80); yap("mdKapat") if pg.evaluate("CBM.UI.ekran") != "maconu" else None
        n = olc("maç önü", True)
        if pg.evaluate("CBM.UI.ekran") != "maconu" or n < 20: eksik("maç önü")
        yap("postaHepsi")
        for _ in range(8):   # okunmamış mesaj ya da basın toplantısı araya girebilir
            if pg.evaluate("CBM.UI.modal?.tip") == "macsec": break
            yap("basinAsistan"); yap("basinKapat"); yap("mdKapat"); yap("postaHepsi"); pg.evaluate("() => { CBM.UI.ekran = 'maconu'; CBM.render() }"); yap("devam", None, 100)
        pencere("maç günü penceresi", ".kyt-kutu", 8, True)
        yap("konusma", pg.evaluate("document.querySelector('[data-act=konusma]')?.dataset.v")); olc("maç önü konuşması")
        h = pg.evaluate("document.querySelector('.kyt-kutu [data-act=mac][data-v^=\"izle\"], [data-act=mac][data-v^=\"izle\"]').dataset.v")
        pg.evaluate("localStorage.setItem('cbm-canli','1'); localStorage.setItem('cbm-izleme','onemli'); localStorage.setItem('cbm.ip.fm','1'); window.__elle = true")
        yap("mac", h, 400); M = lambda m, ek="": pg.evaluate("s => document.querySelector(s).click()", f"#macKok [data-m={m}]{ek}")
        pg.evaluate("__ilerle(4)")
        def macOlc(ad, kap, en_az):
            """top bilgi şeridinin altındayken şerit bilerek solar; dokununca geri gelen (okunan) hâli ölçülür"""
            pg.evaluate("document.querySelector('.mac .top')?.classList.remove('saydam')"); pg.wait_for_timeout(450)
            var = pg.evaluate("s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().width > 0 }", "#macKok " + kap)
            n = olc("maç/" + ad, True, "#macKok"); mac[ad] = n
            if not var or n < en_az: eksik("maç/" + ad)
        macOlc("başlangıç", ".ov", 6)
        M("basla"); pg.evaluate("__ilerle(200)"); macOlc("HUD", ".skor", 12)
        if not pg.evaluate("!!document.querySelector('.canli:not([hidden]) tbody tr')"): eksik("maç/canlı puan durumu")
        for s in ("", "yorum", "goal", "kart", "kirmizi", "var", "ofsayt", "penalti"):
            pg.evaluate("s => { const e = document.querySelector('.mac .strip'); e.className = 'strip ' + s; e.textContent = 'Olay şeridi ' + s }", s); macOlc("şerit " + s, ".strip", 12)
        pg.evaluate("() => { for (const s of ['.tekrar', '.tekrar-r', '.atla-r']) document.querySelector('.mac ' + s).hidden = false; document.querySelector('.mac .tekrar b').textContent = '23. dk Deneme'; }")
        macOlc("tekrar", ".tekrar", 14); pg.evaluate("() => { for (const s of ['.tekrar', '.tekrar-r', '.atla-r']) document.querySelector('.mac ' + s).hidden = true }")
        M("b2"); pg.evaluate("__ilerle(40)"); macOlc("öbür kamera", ".skor", 12); M("b2")
        # skor tablosu rakibe göre renk değiştirir: bütün kulüplerin forma renkleri denenir
        n = pg.evaluate("""async () => { const p = await import('/src/ui/parca.js'); window.__r = [...new Set(Object.values(CBM.S.D.kulupler).flatMap(k => [k.renk1, k.renk2]))];
          window.__skor = i => document.querySelectorAll('.mac .skor .t').forEach((e, j) => { const z = p.chipZemin(window.__r[(i + j) % window.__r.length]); e.style.background = z; e.style.color = p.inkFor(z); }); return window.__r.length }""")
        for i in range(0, n, 2): pg.evaluate("i => __skor(i)", i); olc("maç/forma rengi")
        M("degisiklik"); macOlc("oyuncu değişikliği", ".dgp", 40); M("dgCik", "[data-v='3']"); M("dgGir", "[data-v='1']"); macOlc("değişiklik seçili", ".dgp .dg-s.on", 40)
        M("asistan"); macOlc("asistan", ".dgp", 40); M("asistan"); M("dgKapat")
        var = False
        for _ in range(60):
            if pg.evaluate("__ilerle(400, '.mac .devre:not([hidden])')"): var = True; break
        if not var: eksik("maç/devre arası")
        else:
            macOlc("devre arası", ".devre .istat", 40); M("zih", "[data-v=hucum]"); M("konus", "[data-v=ovgu]"); macOlc("devre arası konuşma", ".devre em", 40)
            M("dvDegis"); macOlc("devre arası değişiklik", ".dgp", 40); M("dgKapat"); M("ikinciYari")
        pg.evaluate("__ilerle(100)"); macOlc("ikinci yarı", ".skor", 12)
        M("sonuc"); pg.evaluate("__ilerle(4)"); macOlc("maç sonu", ".ov .istat", 40)
        for v in "01": M("sonSekme", f"[data-v='{v}']"); macOlc("maç sonu notlar " + v, ".son-oy", 40)
        pg.evaluate("window.__elle = false"); M("bitir"); pg.wait_for_timeout(1500)
        for _ in range(2): olc("maçtan sonra", True); yap("basinAsistan"); olc("maçtan sonra basın"); yap("basinKapat"); yap("mdKapat")
        yap("nav", "fikstur", 100); r = pg.evaluate("[...document.querySelectorAll('[data-act=macRapor]')].at(-1)?.dataset.v")
        if r: yap("macRapor", r, 100)
        if not r or olc("maç raporu", True) < 20: eksik("maç raporu")
        gez("maç sonrası/")
        # sezon sonu: kalan maçlar oyunun kendi hızlı sonucu ile oynatılır
        pg.evaluate("""async () => { const SZ = await import('/src/core/sezon.js'), { rng } = await import('/src/core/rng.js'), { kisGerekli, kisDonemi } = await import('/src/core/kariyer.js'), S = CBM.S, D = S.D, sz = S.kariyer.sezon;
          for (let i = 0, m; i < 90 && (m = SZ.siradaki(sz)); i++) { if (kisGerekli(sz)) kisDonemi(S, []); const r = rng(sz.tohum ^ i), k = SZ.hizliSkor(D, m.ev, m.dep, r); SZ.sonucIsle(sz, D, m.id, k, [...SZ.golleriDagit(D, m.ev, k[0], r, 0), ...SZ.golleriDagit(D, m.dep, k[1], r, 1)]); }
          CBM.UI.modal = null; CBM.UI.ekran = 'sezonsonu'; CBM.render(); CBM.UI.modal = null; CBM.render(); }"""); pg.wait_for_timeout(300)
        ekran("sezon sonu", "sezonsonu", True)
        if not pg.evaluate("document.querySelectorAll('.ss-lig .yr').length > 3"): eksik("sezon sonu kupa rozetleri")
        gez("sezon sonrası/")
        b.close()
    return tema, boy, dil, mac, cikti

def sunucu():
    """kaynağı derlemeden açar (vite geliştirme sunucusu); window.CBM yalnız burada vardır"""
    with socket.socket() as s: s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
    v = subprocess.Popen(["node", os.path.join("node_modules", "vite", "bin", "vite.js"), "--port", str(port), "--strictPort", "--host", "127.0.0.1"], cwd=KOK, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    adres = f"http://127.0.0.1:{port}/"
    for _ in range(120):
        try: urllib.request.build_opener(urllib.request.ProxyHandler({})).open(adres, timeout=2).read(); return v, adres
        except OSError: time.sleep(.25)
    v.kill(); sys.exit("vite açılmadı: önce npm ci")

if __name__ == "__main__":
    v, adres = sunucu(); hata = 0; gorulen = set()
    ayar = [(adres, t, {"width": w, "height": h}, "tr") for t in ("acik", "koyu") for w, h in ((390, 844), (844, 390), (1366, 768))]
    ayar += [(adres, "acik", {"width": 390, "height": 844}, "en"), (adres, "koyu", {"width": 1280, "height": 800}, "en")]
    if os.environ.get("YALNIZ"): ayar = [a for a in ayar if f"{a[1]}-{a[2]['width']}-{a[3]}" in os.environ["YALNIZ"].split(",")]
    try:
        with ThreadPoolExecutor(2) as h:
            for tema, boy, dil, mac, cikti in h.map(kos, ayar):
                print(f"== {dil} {tema} {boy['width']}x{boy['height']}: {sum(c[1] for c in cikti)} yazı ölçüldü, {len(cikti)} ekran, maçta {sum(mac.values())} yazı / {len(mac)} durum", flush=True)
                if len(mac) < 20: hata += 1; print("  HATA: maç ekranı ölçülemedi")
                for ad, _, s in cikti:
                    for x in s:
                        hata += 1
                        if (tema, x) not in gorulen: gorulen.add((tema, x)); print(f"  {ad}: {x}")
    finally: v.kill()
    for y, v in ((os.environ.get("SAYIM"), SAY), (os.environ.get("METIN"), METIN)):
        if y: open(y, "w").write("\n".join(map(str, sorted(v))))
    print("ayrı bulgu =", len(gorulen), " hata =", hata); sys.exit(1 if hata else 0)
