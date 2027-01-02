#!/usr/bin/env python3
"""iCloud eşitleme, sahte kabukla gerçek tarayıcıda: kapalı gelir; açılınca başka cihazın kaydı ezilmez, sorulur; seçilmeyen ayrı kayıt olur.
Kullanım: npm ci && python3 araclar/testler/bulut.py   Sorun varsa çıkış 1. Gerçek iCloud hesabı burada sınanmaz (iki cihaz işi)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K
from playwright.sync_api import sync_playwright
hata = []
def ok(k, m): print(("tamam  " if k else "HATA   ") + m); hata.append(m) if not k else None
KABUK = """() => { window.__dosya = {}; window.__yaz = 0; window.__bekle = false; window.__bozuk = false; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: () => true, Plugins: { Bulut: {
  durum: async () => ({ var: true }), yaz: async x => { __yaz++; __dosya[x.ad] = x.veri }, sil: async x => { delete __dosya[x.ad] },
  oku: async x => __bekle || (__bozuk && x.ad.endsWith('.gz')) ? {} : __dosya[x.ad] ? { veri: __dosya[x.ad] } : { yok: true } } } } }"""

def kos(adres, dil):
    en = dil == "en"
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {})); pg = b.new_page(viewport={"width": 1194, "height": 834}, locale="tr-TR", reduced_motion="reduce")
        pg.set_default_timeout(60000); pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.add_init_script(K.HAZIRLIK)
        pg.goto(adres); pg.wait_for_function("window.CBM && window.CBM.S.D"); pg.wait_for_timeout(400); pg.evaluate(KABUK)
        if pg.query_selector("[data-act=dilSec]"): pg.evaluate("d => __yap('dilSec', d)", dil); pg.wait_for_timeout(900)
        yap = lambda a, v=None, ms=300: (pg.evaluate("([a,v]) => __yap(a,v)", [a, v]), pg.wait_for_timeout(ms))
        yap("yeniMod", "serbest"); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", pg.evaluate("document.querySelector('[data-act=yeniKulup]').dataset.v")); yap("baslat")
        pg.wait_for_function("CBM.UI.modal?.tip === 'ilkKayit'"); pg.wait_for_timeout(400); pg.fill("#ilkAd", "Birinci"); pg.click("[data-act=ilkKaydet]"); pg.wait_for_function("!CBM.UI.modal && CBM.S.kariyer.slot"); pg.wait_for_timeout(600)
        gizle = "window.dispatchEvent(new Event('pagehide'))"
        ayar = lambda v: (yap("nav", "ayarlar", 500), pg.evaluate("v => { CBM.UI.ayarTaslak = { bulut: v } }", v), pg.evaluate("__yap('ayUygula')"))
        kayit = lambda: pg.evaluate("(CBM.UI.kayitlar||[]).filter(x => x.tur !== 'oto').map(x => x.ad)")
        # kapalı gelir
        pg.evaluate(gizle); pg.wait_for_timeout(1500); ok(pg.evaluate("__yaz") == 0, f"{dil}: kapalı gelir, iCloud'a hiçbir şey yazılmaz")
        yap("nav", "kayitlar", 500); ok(not pg.query_selector("[data-act=bulutElle]") and ("sync is off" if en else "eşitleme kapalı") in pg.inner_text("#app"), f"{dil}: Kayıtlar ekranı kapalı olduğunu söyler")
        yap("nav", "ayarlar", 500); ok(("off by default" if en else "Kapalı gelir") in pg.inner_text("#app"), f"{dil}: Ayarlar'da kapalı geldiği yazar")
        # başka cihazın kaydı
        pg.evaluate("""async () => { const B = await import('/src/core/bulut.js'); const k = JSON.parse(JSON.stringify(CBM.S.kariyer)), D = CBM.S.D; B.bulutAyarla(true); const c = localStorage.getItem('cbm.cihaz'); localStorage.setItem('cbm.cihaz', 'oteki'); localStorage.setItem('cbm.bulutYazilan', '1');
          k.menajer = 'Öteki Cihaz'; k.slot = null; await B.bulutYaz({ kariyer: k, dunya: D, kaynak: null }, { kulupAd: 'Öteki Kulüp', sezon: '2031-32', hafta: 7, menajer: 'Öteki Cihaz' }, true);
          c ? localStorage.setItem('cbm.cihaz', c) : localStorage.removeItem('cbm.cihaz'); localStorage.removeItem('cbm.bulutYazilan'); B.bulutAyarla(false); __yaz = 0; window.__ilk = { ...__dosya } }""")
        ok(pg.evaluate("Object.keys(__dosya).length") == 2, f"{dil}: iCloud'da başka cihazın kaydı hazır")
        ayar("1"); pg.wait_for_function("CBM.UI.modal?.is === 'bulutYukle'"); m = pg.evaluate("CBM.UI.modal.metin")
        ok("Öteki Kulüp" in m and "2031-32" in m and pg.evaluate("CBM.S.D.kulupler[CBM.S.kariyer.kulup].ad") in m, f"{dil}: iki kayıt kulüp, sezon ve tarihle gösterilir: {m}")
        pg.screenshot(path=os.path.join(os.environ.get("KARE", "/tmp"), f"bulut-{dil}.png")) if os.environ.get("KARE") else None
        yap("mdKapat"); pg.evaluate(gizle); pg.wait_for_timeout(1500); ok(pg.evaluate("__yaz") == 0 and not pg.evaluate("CBM.UI.modal"), f"{dil}: “Şimdi değil” denince üstüne yazılmaz, aynı oturumda yeniden sorulmaz")
        pg.evaluate("__bozuk = true"); yap("nav", "kayitlar"); pg.evaluate("__yap('bulutElle')"); pg.wait_for_function("CBM.UI.modal?.diger === 'bulutBurasi'"); pg.evaluate("__yap('mdDiger')"); pg.wait_for_function("CBM.UI.modal?.tip === 'bilgi'")
        ok(pg.evaluate("__yaz") == 0 and len(kayit()) == 1, f"{dil}: kopyası alınamayan iCloud kaydının üstüne yazılmaz"); pg.evaluate("__bozuk = false"); yap("mdKapat")
        # bu cihazdakiyle devam
        pg.evaluate("__yap('bulutElle')"); pg.wait_for_function("CBM.UI.modal?.diger === 'bulutBurasi'"); ad = pg.evaluate("CBM.S.kariyer.menajer"); pg.evaluate("__yap('mdDiger')"); pg.wait_for_function("__yaz >= 2")
        ok(pg.evaluate("CBM.S.kariyer.menajer") == ad and ("Career from iCloud" if en else "iCloud'daki kariyer") in kayit(), f"{dil}: bu cihazdakiyle devam, iCloud'daki ayrı kayıt oldu {kayit()}")
        # iCloud'dakini yükle
        pg.evaluate("__dosya = { ...__ilk }; localStorage.removeItem('cbm.bulutGorulen'); localStorage.removeItem('cbm.bulutYazilan'); __yaz = 0"); yap("nav", "kayitlar"); pg.evaluate("__yap('bulutElle')"); pg.wait_for_function("CBM.UI.modal?.is === 'bulutYukle'"); pg.evaluate("__yap('mdOnay')"); pg.wait_for_function("CBM.S.kariyer?.menajer === 'Öteki Cihaz'"); pg.wait_for_timeout(1500)
        ok(("Career on this device" if en else "Bu cihazdaki kariyer") in kayit() and "Birinci" in kayit(), f"{dil}: iCloud'daki yüklendi, bu cihazdaki ayrı kayıt oldu {kayit()}")
        y = pg.evaluate("CBM.UI.kayitlar.filter(x => x.tur !== 'oto').map(x => x.yuva)"); ok(len(set(y)) == len(y) and all(1 <= n <= 10 for n in y), f"{dil}: 10 yuva düzeni bozulmadı {y}")
        # henüz inmemiş dosya
        pg.evaluate("__yaz = 0; __bekle = true"); pg.evaluate(gizle); pg.wait_for_timeout(1500); ok(pg.evaluate("__yaz") == 0, f"{dil}: inmemiş iCloud kaydının üstüne yazılmaz")
        pg.evaluate("__bekle = false"); pg.evaluate(gizle); pg.wait_for_timeout(2500); ok(pg.evaluate("__yaz") == 2, f"{dil}: inince yazma sürer")
        ayar("0"); pg.wait_for_timeout(500); pg.evaluate("__yaz = 0"); pg.evaluate(gizle); pg.wait_for_timeout(1500); ok(pg.evaluate("__yaz") == 0, f"{dil}: kapatınca yazılmaz")
        b.close()

if __name__ == "__main__":
    v, adres = K.sunucu()
    try:
        for d in ("tr", "en"): kos(adres, d)
    finally: v.kill()
    print("hata =", len(hata)); sys.exit(1 if hata else 0)
