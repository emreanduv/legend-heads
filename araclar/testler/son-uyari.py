#!/usr/bin/env python3
"""Son uyarı (4.37), gerçek tarayıcı: sezon ortası uyarısı (tam otomatik ve 3 saniyede ilerle okunmadan geçmez, Hepsini okundu say yetmez, kayıt ve yeniden açılış), kulüp ekranları,
6 lig maçından sonra kovulma, sezon sonu uyarısı, yeni sezon mektubundaki sıra, uyarı alanı olmayan eski kayıtta bekleyen kovulma kararı, dört yazı boyunda taşma. KARE=klasör ekran görüntüsü alır."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ProcessPoolExecutor
import kontrast as K
from playwright.sync_api import sync_playwright
KADEME = ("kucuk", "orta", "buyuk", "cokbuyuk")
TASMA = """() => { const S = [], g = document.documentElement; if (g.scrollWidth > innerWidth + 1) S.push('sayfa yana taşıyor ' + g.scrollWidth + '/' + innerWidth);
  const L = [...document.querySelectorAll('.son-uyari,.pst-oku,.pst-oku .btn,.ss-karar')]; if (!L.length) S.push('uyarı yok');
  for (const e of L) { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1 || !r.width) S.push('ekran dışı: ' + e.textContent.trim().slice(0, 40)); if (e.scrollWidth > e.clientWidth + 2) S.push('yazı taşıyor: ' + e.textContent.trim().slice(0, 40)); }
  return S }"""
TR = __import__("re").compile("[çğışÇĞİŞ]")
KUR = """(hafta) => { const S = CBM.S, k = S.kariyer, z = k.sezon; k.iliski.guven = 3; for (const m of z.maclar) { if (m.kupa) { if (m.ev === k.kulup || m.dep === k.kulup) m.benim = false; continue } if (m.hafta <= hafta && !m.s) m.s = m.ev === k.kulup ? [0, 3] : m.dep === k.kulup ? [3, 0] : [1, 1] } }"""
def calis(a):
    adres, (w, h), dil, kad = a; B = []; say = 0
    def ok(k, m): B.append(m) if not k else None
    with sync_playwright() as p:
        tel = w < 1000
        def sayfa():
            b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {})); pg = b.new_page(viewport={"width": w, "height": h}, has_touch=tel, is_mobile=tel, reduced_motion="reduce", locale="tr-TR"); pg.set_default_timeout(60000); pg.on("pageerror", lambda e: B.append("JS: " + str(e)[:200]))
            pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.on("dialog", lambda d: d.accept())
            pg.add_init_script(K.HAZIRLIK + f";try{{ localStorage.setItem('mranduvYaziBoyutu', '{kad}') }} catch (e) {{}}"); return b, pg
        b, pg = sayfa(); ev = pg.evaluate
        def yap(x, v=None, ms=150): ev("([a,v]) => __yap(a,v)", [x, v]); pg.wait_for_timeout(ms)
        kapat = lambda: ev("() => { CBM.UI.modal = null; CBM.render() }"); gun = lambda: ev("CBM.S.kariyer.gun")
        bekleyen = lambda: ev("CBM.S.kariyer.posta.filter(p => p.zorunlu && !p.cevaplandi && p.eylem?.act === 'uyariOkudum').length")
        def gorunur(ad):   # Devam'dan sonra düğme kaydırmadan ekranda
            pg.wait_for_timeout(700); r = ev("() => { const r = document.querySelector('[data-act=uyariOkudum]')?.getBoundingClientRect(); return r ? [Math.round(r.top), Math.round(r.bottom), innerHeight] : null }"); ust = ev("() => { const r = document.querySelector('.pst-oku')?.getBoundingClientRect(); return r ? [Math.round(r.top), innerHeight] : null }")
            ok(ust and -2 <= ust[0] < ust[1] * .6, f"{ad}: mektup ekranda başlamıyor {ust}"); ok(r and (r[1] <= r[2] or h < 700 or kad in ("buyuk", "cokbuyuk")), f"{ad}: düğme ekran dışında {r}")
        def bak(ad, sec=None):
            nonlocal say; say += 1; B.extend(f"{ad}: {x}" for x in ev(TASMA))
            if sec and dil == "en": t = " ".join(pg.locator(sec).all_inner_texts()); ok(not TR.search(t.replace(ev("CBM.S.kariyer.menajer"), "")), f"{ad}: Türkçe kaldı: {t[:160]}")
            if K.KARE: os.makedirs(K.KARE, exist_ok=True); pg.screenshot(path=os.path.join(K.KARE, f"{w}-{dil}-{kad}-{ad}.png"), full_page=True)
        def ac(): pg.wait_for_function("window.CBM && window.CBM.S.D"); pg.wait_for_timeout(900)
        def kur():
            pg.goto(adres); ac(); yap("dilSec", dil, 900); kapat(); yap("yeniMod", "serbest", 200); ev("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", ev("[...document.querySelectorAll('[data-act=yeniKulup]')][4].dataset.v"), 200); yap("baslat", None, 1200); pg.wait_for_function("!!CBM.S.kariyer"); kapat()
        kur()
        # sezon ortası: ay başında kovulma yerine mektup gelir
        ev("() => { const k = CBM.S.kariyer; k.gecmis = [1, 2].map(i => ({ kid: k.kulup, lig: k.sezon.lig, yil: k.sezon.yil - i, sira: 5, kupalar: [] })); for (const p of k.posta) { p.cevaplandi = true; p.okundu = true } }")
        ev(KUR, 12); ev("() => { const k = CBM.S.kariyer; k.gun = k.sezon.yil + '-08-30'; CBM.render() }"); ev("() => localStorage.setItem('cbm.otoDevam', '3')"); yap("hepsiAc", "1", 300); kapat()
        for _ in range(8):
            if ev("!!CBM.S.kariyer.sonUyari"): break
            ev("() => { const k = CBM.S.kariyer; k.iliski.guven = 3; for (const p of k.posta) if (p.zorunlu) p.cevaplandi = true }"); yap("macaKadar", None, 500); kapat()
        ok(ev("CBM.S.kariyer.sonUyari?.tur") == "ara" and not ev("!!CBM.S.kariyer.issiz"), "sezon ortası uyarısı gelmedi"); ok(bekleyen() == 1, f"mektup {bekleyen()}")
        ev("() => { const p = CBM.S.kariyer.posta.find(p => p.eylem?.act === 'uyariOkudum'); for (const q of CBM.S.kariyer.posta) if (q !== p && q.zorunlu) q.cevaplandi = true }"); yap("devam", None, 300); ok(ev("CBM.UI.ekran") == "posta", "mektup açılmadı"); gorunur("ara"); ev("() => scrollTo(0, 0)"); yap("devam", None, 300); gorunur("ara, ikinci Devam"); bak("mektup-ara", ".pst-oku")
        g = gun(); yap("devam", None, 300); yap("macaKadar", None, 300); yap("postaHepsi", None, 200); yap("macaKadar", None, 300); ok(gun() == g and bekleyen() == 1, "okunmadan gün ilerledi")
        yap("nav", "genel", 200); bak("genel", ".son-uyari"); yap("kulup", ev("CBM.S.kariyer.kulup"), 200); bak("kulup", ".son-uyari")
        if kad == "orta": yap("nav", "genel", 200); pg.wait_for_timeout(4500); ok(gun() == g and bekleyen() == 1, "3 saniyede ilerle uyarıyı beklemedi")
        yap("farkli", None, 300); yap("yuvaSec", "1", 200); ev("document.querySelector('[data-act=mdAdTamam]').click()"); pg.wait_for_timeout(1200)
        pg.reload(); ac(); ok(ev("!!CBM.S.kariyer.sonUyari") and bekleyen() == 1, "kayıttan sonra uyarı kayboldu")
        ev("() => localStorage.setItem('cbm.otoDevam', '0')"); yap("devam", None, 400); pg.click("[data-act=uyariOkudum]"); pg.wait_for_timeout(200); ok(bekleyen() == 0, "okudum yazılmadı"); ok(pg.locator("[data-act=uyariOkudum]").count() == 0, "düğme kaldı")
        # süre dolmadan kovulmaz, 6 lig maçı sonra kovulabilir
        def aybasi(ay): ev("(ay) => { const k = CBM.S.kariyer; k.gun = k.sezon.yil + ay; CBM.render() }", ay); gg = gun(); [(ev("() => { const k = CBM.S.kariyer; if (k.iliski) k.iliski.guven = 3; for (const p of k.posta) if (p.zorunlu) p.cevaplandi = true }"), yap("macaKadar", None, 400), kapat()) for _ in range(3) if gun()[5:7] == gg[5:7]]
        ev(KUR, 17); aybasi("-09-30"); ok(not ev("!!CBM.S.kariyer.issiz"), "5 maçta kovuldu")
        ev(KUR, 18); aybasi("-10-31"); ok(ev("CBM.S.kariyer.issiz?.neden") == "kovuldu", f"6 maçtan sonra kovulmadı {gun()}"); ok(ev("!CBM.S.kariyer.sonUyari"), "kovulunca uyarı kaldı")
        # sezon sonu: uyarısız kariyer, eski sürümden kalmış kovulma kararıyla
        b.close(); b, pg = sayfa(); ev = pg.evaluate; kur()
        ok(not ev("!!CBM.S.kariyer.issiz"), "ikinci kariyer kurulmadı"); ev(KUR, 99); ev("() => { const k = CBM.S.kariyer; for (const p of k.posta) { p.cevaplandi = true; p.okundu = true } k.gun = (k.sezon.yil + 1) + '-06-05' }"); yap("nav", "sezonsonu", 900)
        ev(KUR, 99); yap("nav", "sezonsonu", 500); ok(ev("!!CBM.S.kariyer.sezonSonu?.uyari"), "sezon sonunda uyarı yok")   # yeni açılan kupa turları da oynanmış sayılır
        ev("() => { const z = CBM.S.kariyer.sezonSonu; z.kovuldu = true; z.uyari = false; delete z.su; delete z.uyariNeden; CBM.render() }"); pg.wait_for_timeout(300); oz = ev("(({kovuldu, uyari, su}) => ({kovuldu, uyari: !!uyari, su}))(CBM.S.kariyer.sezonSonu)")
        ok(oz == {"kovuldu": False, "uyari": True, "su": 1}, f"eski karar {oz}"); ok(pg.locator("[data-act=sezonBitir][data-v='']").count() == 1, "kulüpte kal düğmesi yok"); bak("sezon-sonu", ".ss-karar")
        ev("document.querySelector(\"[data-act=sezonBitir][data-v='']\").click()"); pg.wait_for_function("!CBM.S.kariyer.sezonSonu", timeout=120000); pg.wait_for_timeout(1200); kapat(); ok(bekleyen() == 1 and ev("CBM.S.kariyer.sonUyari?.tur") == "sezon", "yeni sezon mektubu yok")
        ev("() => { const P = CBM.S.kariyer.posta, p = P.find(p => p.eylem?.act === 'uyariOkudum'); for (const q of P) if (q !== p && q.zorunlu) q.cevaplandi = true }"); yap("devam", None, 300); gorunur("sezon"); bak("mektup-sezon", ".pst-oku"); t = pg.locator(".pst-metin").inner_text(); bk = ev("CBM.S.kariyer.sezon.beklenti[CBM.S.kariyer.kulup]")
        ok((f"beklentisi: {bk}. sıra" if dil == "tr" else f"new season: {bk}") in t, f"mektuptaki sıra {bk} değil"); g = gun(); yap("macaKadar", None, 300); ok(gun() == g, "sezon mektubu okunmadan ilerledi"); pg.click("[data-act=uyariOkudum]"); pg.wait_for_timeout(200); yap("devam", None, 800); ok(gun() > g or ev("CBM.UI.ekran") == "posta", "okununca ilerlemedi")
        yap("nav", "genel", 200); kapat(); bak("genel-sezon", ".son-uyari"); b.close()
    return w, dil, kad, say, B
if __name__ == "__main__":
    v, adres = K.sunucu(); hata = 0
    try:
        with ProcessPoolExecutor(int(os.environ.get("IS", "4")), max_tasks_per_child=1) as h:
            E = ((320, 568), (390, 844), (844, 390), (1280, 800)); E = E[1:2] if os.environ.get("TEK") else E
            for w, dil, kad, n, B in h.map(calis, [(adres, b, d, k) for b in E for d in ("tr", "en") for k in (KADEME[1:2] if os.environ.get("TEK") else KADEME)]):
                print(f"== {w} {dil} {kad}: {n} ekran, {len(B)} bulgu", flush=True); hata += len(B); [print("  ", x) for x in B]
    finally: v.kill()
    print("hata =", hata); sys.exit(1 if hata else 0)
