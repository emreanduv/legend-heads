#!/usr/bin/env python3
"""Otomatik devam denemesi: 3 saniye ayarında oyuncunun eliyle açtığı hiçbir ekranda gün ilerlemez, ekran değişmez; genel bakışta ilerler.
Ekran listesi menülerden okunur (MENULER), yeni eklenen ekran kendiliğinden denenir. Zaman sanal ilerletilir, bekleme yoktur.
Kullanım: npm ci && python3 araclar/testler/oto-devam.py   (KARE=klasör: ekran görüntüleri). Hata varsa çıkış 1."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K
from playwright.sync_api import sync_playwright
KARE = os.environ.get("KARE"); hata = []
def bak(ad, tamam, ek=""):
    if not tamam: hata.append(ad)
    print(("✓ " if tamam else "✗ ") + ad, ek, flush=True)
v, adres = K.sunucu()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {}))
        for dil, w, h in (("tr", 390, 844), ("en", 1366, 768)):
            pg = b.new_page(viewport={"width": w, "height": h}, reduced_motion="reduce"); pg.set_default_timeout(60000); pg.clock.install()
            pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort())
            pg.add_init_script(K.HAZIRLIK); pg.on("dialog", lambda d: d.accept())
            def yap(a, x=None, ms=100): pg.evaluate("([a,v]) => __yap(a,v)", [a, x]); pg.clock.run_for(ms)
            def hal(): return pg.evaluate("() => ({ gun: CBM.S.kariyer.gun, e: CBM.UI.ekran, p: CBM.UI.p, sec: CBM.UI.postaSec || null, m: CBM.UI.modal?.tip || null, y: document.querySelector('.devam .oto-sn')?.textContent || '' })")
            def sus(): pg.evaluate("() => { CBM.UI.modal = null; for (const x of CBM.S.kariyer.posta || []) { x.okundu = true; delete x.zorunlu; } CBM.render() }")
            def bekle(ad, ilerler=False):
                a = hal(); pg.clock.run_for(10000); z = hal(); ay = all(a[k] == z[k] for k in ("gun", "e", "p", "sec"))
                if ilerler: bak(ad, not ay, f"{a['gun']} {a['e']} → {z['gun']} {z['e']}")
                elif not ay: bak(ad, False, f"{a} → {z}")
                return ay
            pg.goto(adres); pg.clock.run_for(1500); pg.wait_for_function("window.CBM && document.querySelector('[data-act=dilSec]')")
            yap("dilSec", dil, 1500); yap("mdKapat"); yap("yeniMod", "serbest", 300); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); pg.clock.run_for(300)
            yap("yeniKulup", pg.evaluate("document.querySelector('[data-act=yeniKulup]').dataset.v"), 300); yap("baslat", None, 2000); pg.wait_for_function("!!CBM.S.kariyer"); yap("mdKapat")
            pg.evaluate("() => localStorage.setItem('cbm.otoDevam', '3')"); yap("nav", "genel"); sus()
            bekle(f"{dil}: Devam'a hiç basılmadan otomatik başlamaz") and bak(f"{dil}: Devam'a hiç basılmadan otomatik başlamaz", True)
            yap("devam"); yap("nav", "genel"); sus(); bekle(f"{dil}: genel bakışta ilerler", True); sus()
            ekranlar = pg.evaluate("() => { const L = new Set(); for (const m of ['kulup', 'lig', 'oyun']) { __yap('menu', m); document.querySelectorAll('.ddm [data-act=nav]').forEach(b => L.add(b.dataset.v)); __yap('menu', m); } L.delete('genel'); return [...L]; }")
            oy, kl, ma = pg.evaluate("() => { const S = CBM.S, k = S.kariyer.kulup; return [S.D.kulupler[k].oyuncular[0], Object.keys(S.D.kulupler).find(x => x !== k), S.kariyer.sezon.maclar?.[0]?.id] }")
            isler = [("nav", e) for e in ekranlar] + [("oyuncu", oy), ("kulup", kl), ("araAc", None), ("macRapor", ma)]; dur = 0
            for a, x in isler:
                yap("nav", "genel"); sus(); yap(a, x)
                if pg.evaluate("CBM.UI.ekran") == "genel": bak(f"{dil}: {a} {x} açılmadı", False); continue
                pg.evaluate("document.activeElement?.blur()"); dur += bekle(f"{dil}: {a} {x} ekranında bekler")
                if a == "oyuncu":
                    y = hal()["y"]; bak(f"{dil}: düğmede beklemede yazar", ("beklemede" if dil == "tr" else "paused") in y.lower(), y)
                    if KARE: pg.screenshot(path=os.path.join(KARE, f"oto-{dil}-{w}.png"))
            bak(f"{dil}: elle açılan ekranlarda durur", dur == len(isler) and len(isler) > 30, f"{dur}/{len(isler)}")
            # karttan geri: en az tam süre bekler, sonra sürer
            yap("nav", "genel"); sus(); pg.clock.run_for(2500); yap("oyuncu", oy); pg.clock.run_for(9000); a = hal()["gun"]; yap("geri", None, 2500); bak(f"{dil}: karttan dönünce tam süre bekler", hal()["gun"] == a and hal()["e"] == "genel"); bekle(f"{dil}: karttan dönünce sürer", True)
            # dokunma sayacı baştan başlatır
            yap("nav", "genel"); sus(); a = hal()
            for o in ("wheel", "keydown", "pointerdown", "touchmove"): pg.clock.run_for(2000); pg.evaluate("o => document.body.dispatchEvent(new Event(o, { bubbles: true }))", o)
            bak(f"{dil}: dokundukça beklenir", hal()["gun"] == a["gun"] and hal()["e"] == "genel")
            # elle açılan ekranda Devam'a basınca yeniden işler
            sus(); yap("nav", "kadro"); yap("devam"); sus(); bekle(f"{dil}: Devam'a basınca yeniden başlar", True)
            # akış: gelen kutusunu Devam açarsa sayaç orada da sürer
            yap("nav", "genel"); sus(); pg.evaluate("() => { (CBM.S.kariyer.posta ||= []).slice(0, 3).forEach(x => { x.okundu = false }) }"); yap("devam"); a = hal()
            bak(f"{dil}: Devam mesajı açar", a["e"] == "posta"); bekle(f"{dil}: Devam'ın açtığı ekranda sürer", True); pg.close()
finally: v.kill()
print("hata =", len(hata)); sys.exit(1 if hata else 0)
