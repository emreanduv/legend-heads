#!/usr/bin/env python3
"""Yeni kariyerin ilk kaydı (4.37), gerçek tarayıcı ve gerçek IndexedDB: baştan kaydet, hemen kapat, aç, yuvadan yükle; dolu yuva; on yuva dolu; dolu disk;
açık kariyerin kaydedilmemiş ilerlemesi. Kullanım: npm ci && python3 araclar/testler/ilk-kayit.py   Sorun varsa çıkış 1."""
import os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K
from playwright.sync_api import sync_playwright
hata = []
def ok(k, m): print(("tamam  " if k else "HATA   ") + m); hata.append(m) if not k else None

def kos(adres, dil):
    en = dil == "en"
    with sync_playwright() as p, tempfile.TemporaryDirectory() as dz:
        def ac():
            c = p.chromium.launch_persistent_context(dz, viewport={"width": 390, "height": 844}, locale="tr-TR", reduced_motion="reduce", **({"executable_path": K.CHROME} if K.CHROME else {}))
            pg = c.pages[0]; pg.set_default_timeout(60000); pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.on("dialog", lambda d: d.accept())
            pg.add_init_script(K.HAZIRLIK); pg.goto(adres); pg.wait_for_function("window.CBM && window.CBM.S.D"); pg.wait_for_timeout(400)
            if pg.query_selector("[data-act=dilSec]"): pg.evaluate("d => __yap('dilSec', d)", dil); pg.wait_for_timeout(900)
            pg.evaluate("() => { CBM.UI.modal = null; CBM.render() }"); return c, pg
        yap = lambda pg, a, v=None, ms=150: (pg.evaluate("([a,v]) => __yap(a,v)", [a, v]), pg.wait_for_timeout(ms))
        modal = lambda pg: pg.evaluate("CBM.UI.modal?.tip || null")
        depo = lambda pg, k: pg.evaluate("""k => new Promise(r => { const q = indexedDB.open('cbm4', 1); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get(k); g.onsuccess = () => { q.result.close(); r(g.result ?? null) } } })""", k)
        def yeni(pg, sira=0):
            yap(pg, "yeniMod", "serbest", 200); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap(pg, "yeniKulup", pg.evaluate("i => document.querySelectorAll('[data-act=yeniKulup]')[i].dataset.v", sira)); yap(pg, "baslat", None, 300)
        el = lambda pg: [x for x in depo(pg, "kayitlar") or [] if x["tur"] != "oto"]      # kariyer açılınca bir de otomatik kayıt düşer: ayrı üç dosyada
        TOST = "() => [...document.querySelectorAll('.kyt-tost')].some(e => e.textContent.startsWith('💾 Kaydedildi') || /^💾 Saved/.test(e.textContent))"; bildirim = lambda pg: pg.wait_for_function(TOST)

        c, pg = ac(); yeni(pg); pg.wait_for_function("CBM.UI.modal?.tip === 'ilkKayit'"); pg.wait_for_timeout(400)
        ad = pg.input_value("#ilkAd"); ok(len(ad) > 4 and "/" in ad and pg.locator(".kyt-yuvalar.ilk .kyt-y").count() == 10 and pg.locator(".kyt-y.y-on").get_attribute("data-v") == "1", f"{dil}: ekran açılır, ad hazır ({ad}), on yuva, ilk boş seçili")
        kul = pg.evaluate("CBM.S.kariyer.kulup"); pg.click("[data-act=ilkKaydet]"); bildirim(pg); L = el(pg); ok(len(L) == 1 and L[0]["yuva"] == 1 and L[0]["ad"] == ad and depo(pg, "yuva:" + L[0]["id"])["kariyer"]["kulup"] == kul, f"{dil}: bildirim çıktığında kayıt diskte, 1. yuvada")
        c.close()                                                 # hemen kapat
        c, pg = ac(); yap(pg, "nav", "kayitlar", 400); yap(pg, "kytYukle", L[0]["id"], 2500); ok(pg.evaluate("[CBM.S.kariyer?.kulup, CBM.S.kariyer?.slot?.ad]") == [kul, ad], f"{dil}: kapatıp açınca yuvadan yüklenir, kariyer yuvasına bağlı")
        yap(pg, "kaydet", None, 1500); ok([x["yuva"] for x in el(pg)] == [1], f"{dil}: Kaydet aynı yuvayı günceller")

        pg.evaluate("CBM.S.kariyer.degisti = true"); yeni(pg, 1); ok(modal(pg) == "kaydetSor" and pg.evaluate("CBM.S.kariyer.kulup") == kul, f"{dil}: eski kariyerde ilerleme varsa önce sorulur")
        yap(pg, "mdKapat"); ok(pg.evaluate("[CBM.S.kariyer.kulup, CBM.S.kariyer.degisti]") == [kul, True], f"{dil}: Vazgeç eski kariyeri korur")
        yap(pg, "baslat"); pg.click("[data-act=mdKaydetDevam]"); pg.wait_for_function("CBM.UI.modal?.tip === 'ilkKayit'"); pg.wait_for_timeout(400); yeni_k = pg.evaluate("CBM.S.kariyer.kulup"); ok(yeni_k != kul and depo(pg, "yuva:" + L[0]["id"])["kariyer"]["kulup"] == kul and pg.locator(".kyt-y.y-on").get_attribute("data-v") == "2", f"{dil}: Kaydet eskisini yuvasına yazar, yeni kariyer 2. yuvayı önerir")

        pg.fill("#ilkAd", "GS"); yap(pg, "ilkSec", "1"); ok(pg.input_value("#ilkAd") == "GS", f"{dil}: yuva seçince yazılan ad durur"); pg.click("[data-act=ilkKaydet]"); m = pg.evaluate("CBM.UI.modal"); ok(m["is"] == "ilkUstune" and ad in m["metin"], f"{dil}: dolu yuva onay ister, eski kaydın adı yazar")
        yap(pg, "mdKapat"); ok(modal(pg) == "ilkKayit" and el(pg)[0]["ad"] == ad, f"{dil}: Vazgeç seçime döner, kayıt durur")
        pg.click("[data-act=ilkKaydet]"); pg.click("[data-act=mdOnay]"); bildirim(pg); E = el(pg); ok([(x["yuva"], x["ad"]) for x in E] == [(1, "GS")], f"{dil}: onayla yalnız o yuvanın üstüne yazılır")

        pg.evaluate("""async () => { const q = await new Promise(r => { const o = indexedDB.open('cbm4', 1); o.onsuccess = () => r(o.result) }); const t = q.transaction('kv', 'readwrite'), s = t.objectStore('kv'), g = s.get('kayitlar');
          g.onsuccess = () => { const L = g.result, a = L.find(x => x.yuva === 1), y = s.get('yuva:' + a.id); y.onsuccess = () => { for (let n = 2; n <= 10; n++) { const m = { ...a, id: 'dolu' + n, yuva: n, ad: 'Kayıt ' + n }; L.push(m); s.put({ ...y.result, meta: m }, 'yuva:dolu' + n); } s.put(L, 'kayitlar'); } }; await new Promise(r => t.oncomplete = r); q.close(); }""")
        pg.evaluate("CBM.S.kariyer.degisti = false"); once = el(pg); yeni(pg, 2); pg.wait_for_function("CBM.UI.modal?.tip === 'ilkKayit'"); pg.wait_for_timeout(400)
        ok(pg.locator(".kyt-y.dolu").count() == 10 and pg.locator(".kyt-y.y-on").count() == 0 and pg.locator("[data-act=ilkKaydet]").is_disabled(), f"{dil}: on yuva doluysa seçim ister, kendiliğinden seçmez")
        pg.evaluate("""() => { const e = IDBObjectStore.prototype.put; window.__geri = () => { IDBObjectStore.prototype.put = e }; IDBObjectStore.prototype.put = function (v, k) { if (String(k).startsWith('yuva:')) throw new DOMException('dolu', 'QuotaExceededError'); return e.call(this, v, k) } }""")
        pg.evaluate("document.querySelectorAll('.kyt-tost').forEach(e => e.remove())"); yap(pg, "ilkSec", "5"); pg.click("[data-act=ilkKaydet]"); pg.click("[data-act=mdOnay]"); pg.wait_for_selector(".ilk-h"); ok(not pg.evaluate(TOST) and el(pg) == once, f"{dil}: dolu diskte uyarı çıkar, 'Kaydedildi' yazmaz, on kayıt durur")
        yap(pg, "mdKapat"); ok(modal(pg) is None and pg.evaluate("CBM.UI.ekran === 'genel' && !CBM.S.kariyer.slot && CBM.S.kariyer.degisti"), f"{dil}: kaydetmeden de kariyer açılır, kaydedilmemiş görünür"); pg.evaluate("__geri()")
        c.close()

if __name__ == "__main__":
    v, adres = K.sunucu()
    try:
        for d in ("tr", "en"): kos(adres, d)
    finally: v.kill()
    print("hata =", len(hata)); sys.exit(1 if hata else 0)
