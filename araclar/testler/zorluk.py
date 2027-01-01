#!/usr/bin/env python3
"""Zorluk (4.37), gerçek tarayıcı: yeni kariyerde seçim, Ayarlar'dan değişim, eski kariyerde bir kez sorulan soru (Esc, Devam, otomatik devam, yeniden açılış),
telefon ve masaüstünde dört yazı boyunda taşma. KARE=klasör ekran görüntüsü alır. Sorun varsa çıkış 1."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ProcessPoolExecutor
import kontrast as K
from playwright.sync_api import sync_playwright
KADEME = ("kucuk", "orta", "buyuk", "cokbuyuk")
TASMA = """() => { const S = [], g = document.documentElement; if (g.scrollWidth > innerWidth + 1) S.push('sayfa yana taşıyor ' + g.scrollWidth + '/' + innerWidth);
  const L = [...document.querySelectorAll('.zr,.zr b,.zr small,.ay-sat[data-ceviri] .sp')]; if (!L.length) S.push('seçim yok');
  for (const e of L) { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1 || !r.width) S.push('ekran dışı: ' + e.textContent.trim().slice(0, 40)); if (e.scrollWidth > e.clientWidth + 2) S.push('yazı taşıyor: ' + e.textContent.trim().slice(0, 40)); if (e.matches('button.zr') && r.height < 44) S.push('dokunma alanı küçük'); }
  const k = document.querySelector('.kyt-kutu'); if (k) { k.scrollTop = 1e5; const a = [...k.querySelectorAll('.zr')].at(-1)?.getBoundingClientRect(); if (a && a.bottom > innerHeight + 1) S.push('son seçenek erişilmiyor'); k.scrollTop = 0; }
  return S }"""
def calis(a):
    adres, (w, h), dil, kad = a; B = []; say = 0
    def ok(k, m): B.append(m) if not k else None
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {})); tel = w < 1000
        pg = b.new_page(viewport={"width": w, "height": h}, has_touch=tel, is_mobile=tel, reduced_motion="reduce", locale="tr-TR"); pg.set_default_timeout(60000); pg.on("pageerror", lambda e: B.append("JS: " + str(e)[:200]))
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.on("dialog", lambda d: d.accept())
        pg.add_init_script(K.HAZIRLIK + f";try{{ localStorage.setItem('mranduvYaziBoyutu', '{kad}') }} catch (e) {{}}")
        ev = pg.evaluate
        def yap(x, v=None, ms=150): ev("([a,v]) => __yap(a,v)", [x, v]); pg.wait_for_timeout(ms)
        kapat = lambda: ev("() => { CBM.UI.modal = null; CBM.render() }"); modal = lambda: ev("CBM.UI.modal?.tip || null"); zor = lambda: ev("CBM.S.kariyer.zorluk || null")
        def bak(ad):
            nonlocal say; say += 1; L = ev(TASMA); B.extend(f"{ad}: {x}" for x in L)
            if K.KARE: os.makedirs(K.KARE, exist_ok=True); pg.screenshot(path=os.path.join(K.KARE, f"{w}-{dil}-{kad}-{ad}.png"), full_page=ad != "soru")
        def ac(): pg.wait_for_function("window.CBM && window.CBM.S.D"); pg.wait_for_timeout(900)
        pg.goto(adres); ac(); yap("dilSec", dil, 900); kapat()
        yap("yeniMod", "milli", 300); ev("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); bak("milli")
        yap("yeniMod", "serbest", 200); ev("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", ev("document.querySelector('[data-act=yeniKulup]').dataset.v"), 200)
        ok(pg.locator(".zr.on").get_attribute("data-v") == "gercekci", "Gerçekçi önden seçili değil"); bak("yeni")
        yap("baslat", None, 1200); pg.wait_for_function("!!CBM.S.kariyer"); kapat(); ok(zor() == "gercekci" and modal() is None, f"yeni kariyer {zor()} {modal()}")
        yap("nav", "ayarlar"); bak("ayarlar"); pg.click('[data-act=ayT][data-v="zorluk:rahat"]'); ok(zor() == "gercekci", "kaydetmeden değişti"); pg.click("[data-act=ayUygula]"); pg.wait_for_timeout(200); ok(zor() == "rahat", "Ayarlar'dan değişmedi")
        # eski kariyer: alan yok, kaydedilir, uygulama kapanıp açılır
        ev("() => { delete CBM.S.kariyer.zorluk }"); yap("farkli", None, 300); yap("yuvaSec", "1", 200); ev("document.querySelector('[data-act=mdAdTamam]').click()"); pg.wait_for_timeout(1500); yap("nav", "genel", 300); ok(modal() == "zorlukSor", f"soru çıkmadı {modal()}")
        ev("() => localStorage.setItem('cbm.otoDevam', '3')")
        for tur in (1, 2):                                        # cevap verilmeden kapatılınca ikinci açılışta yine sorulur
            pg.reload(); ac(); yap("nav", "genel", 300); ok(modal() == "zorlukSor", f"{tur}. açılışta soru yok: {modal()}")
            if tur == 1: bak("soru")
            g = ev("CBM.S.kariyer.gun"); pg.keyboard.press("Escape"); yap("mdKapat"); ev("window.GeriTusu?.bas?.()"); ok(modal() == "zorlukSor", "soru cevapsız kapandı")
            yap("hepsiAc", "1", 300); kapat(); yap("devam", None, 400); yap("macaKadar", None, 400); ok(ev("CBM.S.kariyer.gun") == g and modal() == "zorlukSor", "cevapsız gün ilerledi")
            if kad == "orta": pg.wait_for_timeout(4500); ok(ev("CBM.S.kariyer.gun") == g and modal() == "zorlukSor" and zor() is None, "3 saniyede ilerle soruyu beklemedi")
        pg.click("[data-act=zorlukSec][data-v=rahat]" if dil == "tr" else "[data-act=zorlukSec][data-v=gercekci]"); pg.wait_for_timeout(300); sec = "rahat" if dil == "tr" else "gercekci"; ok(zor() == sec and modal() is None, f"cevap yazılmadı {zor()} {modal()}")
        yap("devam", None, 1500); ok(zor() == sec, "seçim durmadı"); ev("() => localStorage.setItem('cbm.otoDevam', '0')"); pg.wait_for_timeout(800); pg.reload(); ac(); yap("nav", "genel", 300); ok(zor() == sec and modal() != "zorlukSor", "cevaptan sonra yeniden soruldu")
        b.close()
    return w, dil, kad, say, B
if __name__ == "__main__":
    v, adres = K.sunucu(); hata = 0
    try:
        with ProcessPoolExecutor(int(os.environ.get("IS", "4")), max_tasks_per_child=1) as h:
            for w, dil, kad, n, B in h.map(calis, [(adres, b, d, k) for b in ((320, 568), (390, 844), (844, 390), (1280, 800)) for d in ("tr", "en") for k in KADEME]):
                print(f"== {w} {dil} {kad}: {n} ekran, {len(B)} bulgu", flush=True); hata += len(B); [print("  ", x) for x in B]
    finally: v.kill()
    print("hata =", hata); sys.exit(1 if hata else 0)
