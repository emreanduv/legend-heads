#!/usr/bin/env python3
"""Arama (4.38), gerçek tarayıcı: kulüp, kadrosu, kişi, pazardan göreve getirme, boş sonuç, kulüp süzgeci; bütün menü ekranlarında yazısı kesilen açılır kutu.
Telefon, yatay ve masaüstünde dört yazı boyu, TR ve EN. KARE=klasör ekran görüntüsü alır. Sorun varsa çıkış 1."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ProcessPoolExecutor
import kontrast as K
from playwright.sync_api import sync_playwright
KADEME = ("kucuk", "orta", "buyuk", "cokbuyuk")
TASMA = """() => { const S = [], g = document.documentElement, c = document.createElement('canvas').getContext('2d'); if (g.scrollWidth > innerWidth + 1) S.push('sayfa yana taşıyor ' + g.scrollWidth + '/' + innerWidth);
  for (const e of document.querySelectorAll('select')) { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || !e.selectedOptions.length) continue;
    if (r.right > innerWidth + 1 || r.left < -1) S.push('kutu ekran dışı: ' + e.value);
    const t = e.selectedOptions[0].textContent.trim(); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;   // ok işareti kutunun yaklaşık 18 pikseli
    const yer = r.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - 2 - (s.appearance === 'none' ? 0 : 18), en = c.measureText(t).width;
    if (en > yer + 1) S.push(`kutuda yazı kesik (${Math.round(en)}/${Math.round(yer)}): ${t.slice(0, 30)}`); }
  for (const e of document.querySelectorAll('.ara-ki,.ara-kl,#araSonuc .btn')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1 || e.scrollWidth > e.clientWidth + 2)) S.push('arama satırı taşıyor: ' + e.textContent.trim().slice(0, 40)); }
  return [...new Set(S)] }"""
def calis(a):
    adres, (w, h), dil, kad = a; B = []; say = 0
    def ok(k, m): B.append(m) if not k else None
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {})); tel = w < 1000
        pg = b.new_page(viewport={"width": w, "height": h}, has_touch=tel, is_mobile=tel, reduced_motion="reduce", locale="tr-TR"); pg.set_default_timeout(60000); pg.on("pageerror", lambda e: B.append("JS: " + str(e)[:200]))
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.on("dialog", lambda d: d.accept())
        pg.add_init_script(K.HAZIRLIK + f";try{{ localStorage.setItem('mranduvYaziBoyutu', '{kad}') }} catch (e) {{}}")
        ev = pg.evaluate
        def yap(x, v=None, ms=120): ev("([a,v]) => __yap(a,v)", [x, v]); pg.wait_for_timeout(ms)
        kapat = lambda: ev("() => { CBM.UI.modal = null; CBM.render() }")
        def bak(ad):
            nonlocal say; say += 1; L = ev(TASMA); B.extend(f"{ad}: {x}" for x in L)
            if K.KARE and (L or ad.startswith("ara") and kad in ("orta", "cokbuyuk")): os.makedirs(K.KARE, exist_ok=True); pg.screenshot(path=os.path.join(K.KARE, f"{w}-{dil}-{kad}-{ad}.png"), full_page=True)
        def yaz(q): pg.fill("#araKutu", q); pg.wait_for_timeout(350); return pg.inner_text("#araSonuc")
        en = dil == "en"
        pg.goto(adres); pg.wait_for_function("window.CBM && window.CBM.S.D && document.querySelector('[data-act=dilSec]')"); yap("dilSec", dil, 900); kapat()
        yap("yeniMod", "serbest", 200); ev("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", ev("document.querySelector('[data-act=yeniKulup]').dataset.v"), 200); yap("baslat", None, 1200); pg.wait_for_function("!!CBM.S.kariyer"); kapat()
        yap("nav", "ara", 200); bak("ara-bos")
        k = ev("(() => { const D = CBM.S.D, K = D.kulupler[D.ligler.de.kulupler[1]]; return [K.id, K.ad] })()"); yaz(k[1]); bak("ara-kulup")
        d = pg.locator(f"#araSonuc [data-act=kadroAc][data-v='{k[0]}']"); ok(d.count() == 1, "Kadrosu kısayolu yok"); d.first.click(); pg.wait_for_timeout(200); ok(ev("CBM.UI.ekran") == "kadro", "Kadrosu kadroyu açmadı")
        yap("nav", "ara", 200); ok("🌍" in pg.content() and pg.locator("#araSonuc [data-act=milliGor][data-v=DE]").count() == 0, "eski sonuç"); yaz("germany" if not en else "almanya"); ok(pg.locator("#araSonuc [data-act=milliGor][data-v=DE]").count() == 1, "ülke öbür dilde bulunmadı")
        t = yaz("qqxxzz"); ok(("manager" if en else "teknik direktör") in t, "boş sonuç ne aranacağını söylemiyor"); bak("ara-yok")
        # kişi: bizim fizyoterapist (bilgi), pazardan gelebilecek bir kondisyoner (göreve getir)
        f = ev("CBM.S.D.kulupler[CBM.S.kariyer.kulup].personel?.fizyo?.ad"); ok(bool(f), "ekip kurulmamış"); t = yaz(f or "xx"); ok(("Physio" if en else "Fizyoterapist") in t, f"ekip kişisi bulunmadı {t[:120]}"); bak("ara-kisi")
        ev("CBM.S.D.kulupler[CBM.S.kariyer.kulup].butce = 9e8"); bulundu = None
        for harf in ("ma", "ka", "al", "de", "se", "be", "an", "mi", "ro", "pa"):
            yaz(harf)
            if pg.locator("#araSonuc [data-act=pzBas]").count(): bulundu = harf; break
        ok(bulundu, "pazardan aday bulunmadı")
        if bulundu:
            bak("ara-aday"); v = pg.locator("#araSonuc [data-act=pzBas]").first.get_attribute("data-v"); n = ev("(CBM.S.kariyer.pzAlinan || []).length"); pg.locator("#araSonuc [data-act=pzBas]").first.click(); pg.wait_for_timeout(400)
            ok(ev("(CBM.S.kariyer.pzAlinan || []).length") == n + 1 and pg.locator(".bildirim").count() == 1 and ev("CBM.UI.ekran") == "ara", f"göreve getirme işlemedi {v}"); ok(pg.locator(f"#araSonuc [data-v='{v}']").count() == 0, "alınan kişi hâlâ aday")
        pg.select_option("[data-araf=kulup]", k[0]); yap("araAyrinti", None, 300); n = ev("CBM.S.D.kulupler[%r].oyuncular.length" % k[0]); ok(pg.locator("table.ara-tb").last.locator("tbody tr").count() == n, "kulüp süzgeci"); bak("ara-ayrinti")
        for e in ev("[...new Set([...document.querySelectorAll('[data-act=nav]')].map(e => e.dataset.v))]") + ["pazar", "scout", "teknikEkip", "sd", "taktik", "antrenman", "ayarlar", "takip", "analist", "macPlani", "tarz", "hazirlik", "milliler", "millitakim"]:
            yap("nav", e, 90); kapat(); bak(e)
        b.close()
    return w, dil, kad, say, B
if __name__ == "__main__":
    v, adres = K.sunucu(); hata = 0
    try:
        with ProcessPoolExecutor(int(os.environ.get("IS", "4")), max_tasks_per_child=1) as h:
            for w, dil, kad, n, B in h.map(calis, [(adres, b, d, k) for b in ((320, 568), (390, 844), (844, 390), (1280, 800), (1920, 1080)) for d in ("tr", "en") for k in KADEME]):
                print(f"== {w} {dil} {kad}: {n} ekran, {len(B)} bulgu", flush=True); hata += len(B); [print("  ", x) for x in B]
    finally: v.kill()
    print("hata =", hata); sys.exit(1 if hata else 0)
