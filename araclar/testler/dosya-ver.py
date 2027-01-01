#!/usr/bin/env python3
"""Kayıt dosyası: dışarı ver → sil → geri al, gerçek tarayıcıda; uygulama kabuğunun her cevabında oyuncuya ne söylendiği; paket dosyaları.
Kullanım: npm ci && python3 araclar/testler/dosya-ver.py   Sorun varsa çıkış 1. Gerçek kaydetme penceresi burada sınanmaz (simülatör ve cihaz işi)."""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K
from playwright.sync_api import sync_playwright
hata = []
def ok(k, m): print(("tamam  " if k else "HATA   ") + m); hata.append(m) if not k else None

def kos(adres, dil):
    en = dil == "en"
    with sync_playwright() as p, tempfile.TemporaryDirectory() as dz:
        b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {})); pg = b.new_page(viewport={"width": 1194, "height": 834}, locale="tr-TR", reduced_motion="reduce", accept_downloads=True)
        pg.set_default_timeout(60000); pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.add_init_script(K.HAZIRLIK)
        pg.goto(adres); pg.wait_for_function("window.CBM && window.CBM.S.D"); pg.wait_for_timeout(400)
        if pg.query_selector("[data-act=dilSec]"): pg.evaluate("d => __yap('dilSec', d)", dil); pg.wait_for_timeout(900)
        yap = lambda a, v=None, ms=300: (pg.evaluate("([a,v]) => __yap(a,v)", [a, v]), pg.wait_for_timeout(ms))
        yap("yeniMod", "serbest"); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", pg.evaluate("document.querySelector('[data-act=yeniKulup]').dataset.v")); yap("baslat")
        pg.wait_for_function("CBM.UI.modal?.tip === 'ilkKayit'"); pg.wait_for_timeout(400); pg.fill("#ilkAd", "Işık Yedeği"); pg.click("[data-act=ilkKaydet]"); pg.wait_for_function("!CBM.UI.modal && CBM.S.kariyer.slot"); pg.wait_for_timeout(600)
        sil_tost = lambda: pg.evaluate("document.querySelectorAll('.kyt-tost').forEach(e => e.remove())")
        tost = lambda: pg.evaluate("[...document.querySelectorAll('.kyt-tost')].map(e => e.textContent).join(' | ')")
        kim = pg.evaluate("CBM.S.kariyer.slot.id"); kul = pg.evaluate("CBM.S.kariyer.kulup"); yap("nav", "kayitlar", 500); sil_tost()
        with pg.expect_download() as d: pg.click(f"[data-act=kytDisa][data-v='{kim}']")
        yol = os.path.join(dz, d.value.suggested_filename); d.value.save_as(yol); pg.wait_for_function(f"[...document.querySelectorAll('.kyt-tost')].some(e => e.textContent.includes('{'started' if en else 'başlatıldı'}'))"); t = tost()
        ok(yol.endswith(".cbm") and os.path.getsize(yol) > 1000 and open(yol, "rb").read(2) == b"\x1f\x8b", f"{dil}: tarayıcıda dosya iner ({os.path.basename(yol)}, {os.path.getsize(yol) // 1024} KB)")
        ok(("started" if en else "başlatıldı") in t and ("saved" if en else "kaydedildi") not in t, f"{dil}: tarayıcıda bittiği söylenmez: {t}")
        yap("kytSil", kim); pg.click("[data-act=mdOnay]"); pg.wait_for_timeout(700); ok(not pg.evaluate("i => (CBM.UI.kayitlar||[]).some(x => x.id === i)", kim), f"{dil}: kayıt silindi")
        pg.set_input_files("#kytDosya", yol); pg.wait_for_function("(CBM.UI.kayitlar||[]).some(x => x.tur !== 'oto' && x.ad.includes('Işık'))"); y = pg.evaluate("CBM.UI.kayitlar.find(x => x.tur !== 'oto' && x.ad.includes('Işık')).id")
        yap("kytYukle", y, 2500); ok(pg.evaluate("CBM.S.kariyer.kulup") == kul, f"{dil}: dosyadan geri alınan kayıt yüklenir, kulüp aynı")
        # kabuk: her cevap için oyuncuya söylenen
        pg.evaluate("""() => { window.__cevap = 'kaydedildi'; window.__istek = []; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: () => window.__cevap !== 'eski', Plugins: { Dosya: { ver: async x => { __istek.push([x.ad, x.veri.length, x.yol]); if (__cevap === 'olmadi') throw new Error('x'); if (__cevap === 'mesgul') throw Object.assign(new Error('x'), { code: 'MESGUL' }); return { durum: __cevap } } } } }; document.addEventListener('click', e => { if (e.target.download) window.__blob = 1 }, true) }""")
        yap("nav", "kayitlar", 500)
        soz = {"kaydedildi": ("kaydedildi", " saved"), "belirsiz": ("iOS bildirmedi", "did not say"), "paylasildi": ("gönderildi", " sent"), "vazgecildi": ("vazgeçtin", "cancelled"), "mesgul": ("Önce onu kapat", "Close it first"), "olmadi": ("Yeniden dene", "Try again"), "eski": ("Uygulamayı güncelle", "Update the app")}
        kay = lambda: pg.evaluate("JSON.stringify([(CBM.UI.kayitlar||[]).map(x => [x.id, x.tur, x.ad, x.slot, x.zaman ?? x.t]), CBM.S.kariyer.kulup, CBM.S.D.gun])"); once = kay()
        bitti = lambda: (pg.wait_for_function("CBM.UI.modal || [...document.querySelectorAll('.kyt-tost')].some(e => !/hazırlanıyor|Preparing/.test(e.textContent))"), pg.wait_for_timeout(50))   # dosyanın hazırlanması makineye göre değişir: süre değil sonuç beklenir
        for c, (tr, e) in soz.items():
            sil_tost(); pg.evaluate("c => { __cevap = c; CBM.UI.modal = null; CBM.render() }", c); yap("kytDisa", y, 0); bitti()
            if c != "eski": ok(pg.evaluate("CBM.UI.modal?.is") == "dosyaKaydet" and not pg.evaluate("__istek.length"), f"{dil}: dosya hazır, pencere dokunuşu bekliyor") if c == "kaydedildi" else None; yap("mdDiger" if c in ("paylasildi", "belirsiz") else "mdOnay", None, 0) if c != "eski" else None; bitti(); pg.evaluate("__istek = []")
            m = pg.evaluate("CBM.UI.modal?.metin || ''"); t = m or tost()
            ok((e if en else tr) in t and (bool(m) == (c in ("olmadi", "eski", "belirsiz"))) and (c == "kaydedildi" or not t.endswith(" saved" if en else " kaydedildi")), f"{dil}: {c} → {t}")
        ok(kay() == once, f"{dil}: hiçbir cevap (başarısızlık da) kayıt listesini ve açık kariyeri değiştirmez")
        ok(not pg.evaluate("window.__blob"), f"{dil}: uygulamada blob bağlantısına hiç düşülmez")
        # paketler aynı yoldan
        pg.evaluate("() => { __cevap = 'kaydedildi'; CBM.UI.modal = null; localStorage.setItem('__x', '1') }")
        pk = os.path.join(dz, "p.cbmpaket.json"); yap("nav", "editor", 600)
        if pg.query_selector("#paketDosya"):
            oid, K_ = pg.evaluate("(() => { const k = Object.keys(CBM.S.D.kulupler)[0]; return [CBM.S.D.kulupler[k].oyuncular[0], k] })()")
            json.dump({"tur": "cbm-paket", "surum": 1, "ad": "Deneme paketi", "kulupler": {K_: {"ad": "Deneme Spor"}}, "oyuncular": {}}, open(pk, "w")); pg.set_input_files("#paketDosya", pk); pg.wait_for_timeout(800)
            print("       paket penceresi:", pg.evaluate("CBM.UI.modal?.metin || ''") or tost())
            pg.evaluate("() => { CBM.UI.modal = null; __istek = []; CBM.render() }"); yap("pkIndir", "0", 0); bitti(); yap("mdOnay", None, 500); yap("pkKmIndir", "0", 0); pg.wait_for_function("CBM.UI.modal"); yap("mdOnay", None, 500); I = pg.evaluate("__istek"); ok([a.split(".", 1)[1] for a, *_ in I] == ["cbmpaket.json", "kmpaket.txt"], f"{dil}: paket dosyaları aynı yoldan verilir {I}")
        b.close()

if __name__ == "__main__":
    v, adres = K.sunucu()
    try:
        for d in ("tr", "en"): kos(adres, d)
    finally: v.kill()
    print("hata =", len(hata)); sys.exit(1 if hata else 0)
