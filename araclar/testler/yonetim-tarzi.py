#!/usr/bin/env python3
"""Yönetim tarzı (4.38), gerçek tarayıcı: yeni kariyerde seçim, tarzların etkisi, "Bana sor" kadro önerisi, eski kariyerde hiçbir şeyin değişmemesi,
tam otomatikte Devam'ın maça gitmesi; telefon, yatay ve masaüstünde dört yazı boyunda taşma. KARE=klasör ekran görüntüsü alır. Sorun varsa çıkış 1."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ProcessPoolExecutor
import kontrast as K
from playwright.sync_api import sync_playwright
KADEME = ("kucuk", "orta", "buyuk", "cokbuyuk")
TASMA = """() => { const S = [], g = document.documentElement; if (g.scrollWidth > innerWidth + 1) S.push('sayfa yana taşıyor ' + g.scrollWidth + '/' + innerWidth);
  for (const e of document.querySelectorAll('.yt-i,.yt-kart,.yt-i .sp,.hp-p .btn,.hp-p,.dk-p,.dk-p .sp,.dk-p .btn,.dk-n li')) { const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > innerWidth + 1 || r.left < -1) S.push('ekran dışı: ' + e.textContent.trim().slice(0, 40)); if (e.scrollWidth > e.clientWidth + 2) S.push('yazı taşıyor: ' + e.textContent.trim().slice(0, 40)); }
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
        def yap(x, v=None, ms=120): ev("([a,v]) => __yap(a,v)", [x, v]); pg.wait_for_timeout(ms)
        kapat = lambda: ev("() => { CBM.UI.modal = null; CBM.render() }")
        def bak(ad):
            nonlocal say; say += 1; L = ev(TASMA); B.extend(f"{ad}: {x}" for x in L)
            if K.KARE and (L or kad in ("orta", "cokbuyuk")): os.makedirs(K.KARE, exist_ok=True); pg.screenshot(path=os.path.join(K.KARE, f"{w}-{dil}-{kad}-{ad}.png"), full_page=True)
        pg.goto(adres); pg.wait_for_function("window.CBM && window.CBM.S.D && document.querySelector('[data-act=dilSec]')"); yap("dilSec", dil, 900); kapat()
        def yeni(tarz=None, sira=0):
            yap("yeniMod", "serbest", 200); ev("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", ev("i => document.querySelectorAll('[data-act=yeniKulup]')[i].dataset.v", sira), 200)
            sec = ev("[...document.querySelectorAll('[data-act=yeniTarz].on')].map(e => e.dataset.v).join()"); ok(sec == "tam", f"yeni kariyerde hazır seçim Tam otomatik değil: {sec}"); bak("yeni")
            if tarz: pg.click(f"[data-act=yeniTarz][data-v={tarz}]")
            yap("baslat", None, 1200); pg.wait_for_function("!!CBM.S.kariyer"); kapat()
        yeni(); k = lambda: ev("({ ...CBM.S.kariyer.ayar, sd: CBM.S.kariyer.sd, kadro: CBM.S.kariyer.otoKadro })")
        x = k(); ok(x["basin"] == "yardimci" and x["hepsi"] and x["kadro"] and x["sd"]["satis"] == "yrd", f"Tam otomatik işlenmedi {x}")
        bas = lambda: pg.inner_text(".ph h2"); yap("nav", "tarz"); ok(pg.locator("[data-act=tarzGeri]").count() == 0, "yeni kariyerde dönülecek eski seçim olmaz"); ok(("Fully automatic" if dil == "en" else "Tam otomatik") in bas(), "başlık " + bas()); bak("tarz")
        for e in ("genel", "sd", "antrenman", "ayarlar"): yap("nav", e); bak(e)
        yap("nav", "tarz"); pg.click('[data-act=tarzIs][data-v="basin:ben"]'); ok(("Mixed" if dil == "en" else "Karma") in bas() and k()["basin"] == "ben", "satır değişince Karma olmadı"); bak("ozel")
        pg.click("[data-act=tarzSec][data-v=elle]"); x = k(); ok(not x.get("hepsi") and not x["kadro"] and x["sd"]["alim"] == "ben" and x["sd"]["sozlesme"] == "menajer", "Tam manuel işlenmedi"); pg.wait_for_selector("[data-act=tarzGeri]"); pg.click("[data-act=tarzGeri]"); ok(k()["basin"] == "ben" and k()["hepsi"], "geri dönüş olmadı")
        if kad == "orta":                 # davranış: dil ve ekran boyu başına bir kez
            pg.click("[data-act=tarzSec][data-v=tam]"); diz = ev("() => { __yap('dizilis', '4-3-3'); return CBM.S.kariyer.taktik.dizilis }")
            for _ in range(3): yap("nav", "genel"); yap("devam", None, 2500); kapat()
            d = ev("({ e: CBM.UI.ekran, g: CBM.S.kariyer.gun, m: CBM.S.kariyer.sezon.maclar.filter(m => !m.s && (m.ev === CBM.S.kariyer.kulup || m.dep === CBM.S.kariyer.kulup)).map(m => m.zaman).sort()[0].slice(0, 10), z: (CBM.S.kariyer.posta || []).filter(p => p.zorunlu && !p.cevaplandi).length, d: CBM.S.kariyer.taktik.dizilis })")
            ok(d["e"] == "maconu" and d["g"] == d["m"] and d["z"] == 0, f"Tam otomatikte Devam ilk resmî maça varmadı {d}"); ok(d["d"] == diz == "4-3-3", f"diziliş değişti {diz} {d['d']}")
            # Bana sor: öneri çıkar, onaysız kadro değişmez
            ev("() => { const S = CBM.S; S.kariyer.taktik.ilk11.slice(3, 6).forEach(i => { S.D.oyuncular[i].kondisyon = 45; (S.kariyer.kond ||= {})[i] = 45 }) }"); yap("tarzIs", "kadro:sor"); once = ev("CBM.S.kariyer.taktik.ilk11.join()"); yap("nav", "maconu", 300)
            ok(pg.locator("[data-act=oneriGec]").count() == 1, "kadro önerisi çıkmadı"); ok(ev("CBM.S.kariyer.taktik.ilk11.join()") == once, "onaysız kadro değişti"); bak("oneri")
            if pg.locator("[data-act=oneriGec]").count(): pg.click(".dk-o [data-act=asistan]"); pg.wait_for_timeout(200); ok(ev("CBM.S.kariyer.taktik.ilk11.join()") != once and pg.locator("[data-act=oneriGec]").count() == 0, "Uygula kadroyu kurmadı")
            # Diri Kadro: kulvar seçimi, tek maçlık yedek ağırlıklı kadro, gerekçeler; kendin kuruyorsan maçtan sonra eski on birin döner
            yap("nav", "tarz"); pg.click('[data-act=diri][data-v="milli:yedek"]'); pg.click('[data-act=diri][data-v="guclu:0"]'); d = ev("CBM.S.kariyer.diri"); ok(d["kulvar"]["milli"] == "yedek" and d["guclu"] == 0, f"kulvar seçimi yazılmadı {d}"); bak("kulvar")
            ev("() => { const S = CBM.S; for (const i of S.D.kulupler[S.kariyer.kulup].oyuncular) { S.D.oyuncular[i].kondisyon = 100; (S.kariyer.kond ||= {})[i] = 100 } }"); yap("tarzIs", "kadro:ben"); yap("nav", "maconu", 300); yap("asistan", None, 200); onbir = ev("CBM.S.kariyer.taktik.ilk11.slice()"); pg.click('[data-act=diriMac][data-v=yedek]'); pg.wait_for_timeout(300); y = ev("CBM.S.kariyer.taktik.ilk11.slice()"); n = len(set(y) - set(onbir)); ok(7 <= n <= 9 and ev("CBM.S.kariyer.taktik.dizilis") == "4-3-3", f"yedek ağırlıklı {n} değişiklik")
            ok(pg.locator(".dk-n li").count() >= 1 and pg.locator("[data-act=diriMac][data-v=yedek].on").count() == 1, "gerekçeler ya da seçili düğme yok"); bak("yedek"); pg.click("[data-act=diriMac][data-v=dengeli]"); pg.click("[data-act=diriMac][data-v=yedek]"); ok(ev("CBM.S.kariyer.diri.mac.once.ilk11.slice()") == onbir, "eski on bir saklanmadı")
            # tam manuel: kadroya dokunmadan maç oynanır
            yap("tarzSec", "elle"); sm = ev("document.querySelector('[data-act=mac][data-v^=\"hizli:\"]')?.dataset.v"); yap("mac", sm, 6000); ok(ev("CBM.S.kariyer.sezon.maclar.some(m => m.s && (m.ev === CBM.S.kariyer.kulup || m.dep === CBM.S.kariyer.kulup))"), "tam manuelde maç oynanmadı"); kapat(); yap("macaKadar", None, 1500); kapat(); z = ev("[CBM.S.kariyer.diri.mac, CBM.S.kariyer.taktik.ilk11.slice()]"); ok(z[0] is None and len(set(z[1]) & set(onbir)) >= 8, f"maçtan sonra eski on bir dönmedi {z[0]} {len(set(z[1]) & set(onbir))}")
            # eski kariyer: alanlar silinir, yüklenir; seçim değişmez, bir haber gelir
            ev("() => { const a = CBM.S.kariyer; a.ayar = { basin: 'ben', oto: 'mac' }; a.otoKadro = false; a.sd = { oncelik: 'oto', politika: 'dengeli', onay: false, sozlesme: 'menajer' }; a.posta = a.posta.filter(p => p.anahtar !== 'yonetim-tarzi') }")
            yap("kaydet", None, 300); ev("() => { CBM.UI.modal = null; CBM.render() }"); yap("farkli", None, 300); yap("yuvaSec", "1", 200); ev("document.querySelector('[data-act=mdAdTamam]').click()"); pg.wait_for_timeout(2500); pg.reload(); pg.wait_for_function("window.CBM && window.CBM.S.D && CBM.S.kariyer"); pg.wait_for_timeout(1500); kapat(); x = k()
            ok(x["basin"] == "ben" and x["oto"] == "mac" and not x["kadro"] and x["sd"]["sozlesme"] == "menajer" and not x["sd"].get("satis") and not x.get("hepsi"), f"eski seçimler değişti {x}")
            n = ev("CBM.S.kariyer.posta.filter(p => p.anahtar === 'yonetim-tarzi').length"); ok(n == 1, f"haber sayısı {n}")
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
