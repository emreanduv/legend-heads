#!/usr/bin/env python3
"""Pencere taraması: oyundaki pencereler gerçekten açılır; her pencerede her düğmeye, kutuya ve seçime oyuncu ulaşabilir mi, bakılır.
Ulaşılır: ekranda görünüyor ve üstünde başka şey yok, ya da parmakla kaydırılabilen (overflow auto/scroll) bir kutunun içinde ve kaydırınca öyle oluyor.
Mümkün olan pencere kendi düğmesiyle açılır; koşulu zor olanlar (kopuk kayıt, tam sürüm, puan) oyunun kendi alanlarıyla kurulur.
Kullanım: npm ci && python3 araclar/testler/pencere.py
  YALNIZ=375x667-en,1366x768-tr   KADEME=orta,cokbuyuk   KARE=klasör   IS=4. Ulaşılamayan düğme ya da açılmayan pencere varsa çıkış 1."""
import os, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K
from playwright.sync_api import sync_playwright
BOYLAR = [(375, 667), (390, 844), (844, 390), (1024, 600), (1366, 768)]
KADEME = ("orta", "buyuk", "cokbuyuk")
ULAS = r"""kap => {
  const k = document.querySelector(kap); if (!k) return { yok: true };
  const L = [...k.querySelectorAll('button,input,select,textarea,a[href]')].filter(e => e.type !== 'hidden' && e.getClientRects().length), S = [];
  const disi = e => { const r = e.getBoundingClientRect(); return r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1; };
  const kutu = (e, y) => { for (let p = e.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p), o = y ? c.overflowY : c.overflowX; if (/auto|scroll/.test(o) && (y ? p.scrollHeight > p.clientHeight + 1 : p.scrollWidth > p.clientWidth + 1)) return p; if (c.position === 'fixed') return null; } return null; };
  for (const e of L) {
    const ad = (e.innerText || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40), saklar = [];
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) saklar.push([p, p.scrollTop, p.scrollLeft]);
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    for (const [p, t, l] of saklar) { const c = getComputedStyle(p); if (!/auto|scroll/.test(c.overflowY)) p.scrollTop = t; if (!/auto|scroll/.test(c.overflowX)) p.scrollLeft = l; }   // oyuncu kaydıramıyorsa sayılmaz
    const r = e.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (disi(e)) S.push(`EKRAN DIŞI "${ad}" alt ${Math.round(r.bottom)}/${innerHeight}`);
    else if (!e.disabled && !(u && (e.contains(u) || u.contains(e) && u.closest(kap) || e.closest('label')?.contains(u)))) S.push(`ALTTA KALIYOR "${ad}" <${u?.className || u?.tagName}>`);
  }
  if (k.getBoundingClientRect().top < -1) S.push('PENCERENİN BAŞI ekranın üstünde');
  k.scrollTop = 0; return { n: L.length, S, kay: k.scrollHeight > k.clientHeight + 1 };
}"""

def calis(a):
    adres, (w, h), dil, kad = a; bulgu = []; say = [0, 0]
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": K.CHROME} if K.CHROME else {})); tel = w < 1000
        pg = b.new_page(viewport={"width": w, "height": h}, has_touch=tel, is_mobile=tel, reduced_motion="reduce", locale="tr-TR"); pg.set_default_timeout(60000)
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith((adres, "data:", "blob:")) else r.abort()); pg.on("dialog", lambda d: d.accept())
        pg.add_init_script(K.HAZIRLIK + f";try{{ if (!sessionStorage.yz) {{ sessionStorage.yz = 1; localStorage.setItem('mranduvYaziBoyutu', '{kad}'); }} }} catch (e) {{}}")
        def yap(x, v=None, ms=60): pg.evaluate("([a,v]) => __yap(a,v)", [x, v]); pg.wait_for_timeout(ms)
        def kapat(): pg.evaluate("() => { CBM.UI.modal = null; CBM.UI.slot = null; CBM.render() }")
        def bak(ad, kap=".kyt-kutu", en_az=1):
            s = pg.evaluate(ULAS, kap); say[0] += 1
            if s.get("yok") or s["n"] < en_az: bulgu.append(f"{ad}: AÇILMADI ({s.get('n', 0)} düğme)"); return
            say[1] += s["n"]
            if K.KARE and (s["S"] or s["kay"]): os.makedirs(K.KARE, exist_ok=True); pg.screenshot(path=os.path.join(K.KARE, f"{w}x{h}-{dil}-{kad}-{ad}.png".replace(" ", "_")))
            bulgu.extend(f"{ad}: {x}" for x in s["S"])
        def modal(ad, m): pg.evaluate("m => { CBM.UI.modal = m; CBM.render() }", m); bak(ad); kapat()
        pg.goto(adres); pg.wait_for_function("window.CBM && window.CBM.S.D && document.querySelector('[data-act=dilSec]')"); bak("dil seçimi", ".dil-perde", 2)
        yap("dilSec", dil, 900); bak("karşılama"); kapat()
        yap("vitrin", None, 300); bak("Oyunlarımız", ".vtKutu"); pg.evaluate("Vitrin.kapat()")
        yap("nav", "ayarlar"); pg.evaluate("document.querySelector('.ay-d [data-act=ayT]:not(.on)').click()"); yap("nav", "menu"); bak("ayardan çıkış", en_az=2); yap("aySorAt")
        yap("verilerimiSil"); bak("bütün verileri sil", en_az=2); kapat()
        yap("yeniMod", "serbest", 200); pg.evaluate("() => { CBM.UI.ekran = 'yeni'; CBM.render() }"); yap("yeniKulup", pg.evaluate("document.querySelector('[data-act=yeniKulup]').dataset.v"), 150)
        yap("baslat", None, 1200); pg.wait_for_function("!!CBM.S.kariyer"); bak("ilk kayıt", en_az=13); kapat(); pg.evaluate("() => { CBM.S.kariyer.menajer = 'Menajer'; CBM.UI.adSoruldu = false }"); yap("devamKariyer", None, 150); bak("menajer adı", en_az=2); kapat()
        for ad, act, n in (("kısayollar", "kisayollar", 1), ("istifa", "istifa", 2), ("emekli", "emekli", 2), ("yeniden başlat", "yenidenBaslat", 2), ("menajer adını değiştir", "menajerAdi", 2), ("yuva seçimi", "farkli", 11)):
            yap(act, None, 200); bak(ad, en_az=n); kapat()
        yap("farkli", None, 200); yap("yuvaSec", "1", 100); bak("yuvaya ad ver", en_az=2); pg.evaluate("document.querySelector('[data-act=mdAdTamam]').click()"); pg.wait_for_timeout(500)
        yap("farkli", None, 200); yap("yuvaSec", "1", 100); bak("üstüne yaz", en_az=2); kapat()
        yap("nav", "kayitlar", 300); z = pg.evaluate("document.querySelector('[data-act=kytSil]')?.dataset.v")
        if z: yap("kytSil", z); bak("kayıt sil", en_az=2); kapat(); yap("kytAdlandir", z); bak("kayıt adı", en_az=2); kapat()
        else: bulgu.append("kayıt sil: AÇILMADI")
        yap("nav", "genel"); kapat(); pg.evaluate("() => { CBM.S.kariyer.degisti = true }"); yap("anaMenu", None, 150); bak("kaydedilmemiş ilerleme", en_az=3); kapat()
        yap("nav", "taktik"); yap("slot", pg.evaluate("document.querySelector('[data-act=slot]')?.dataset.v"), 100); bak("oyuncu seçme", ".tk-sec", 8); kapat()
        # görüşmeler: kendi düğmeleriyle; kulübün cevabı beklenmeden sözleşme aşaması da oyunun kurduğu alanlarla açılır
        biz, on = pg.evaluate("() => { const k = CBM.S.kariyer.kulup, L = Object.values(CBM.S.D.oyuncular); return [L.find(o => o.kulup === k).id, L.find(o => o.kulup && o.kulup !== k && o.deger > 5e6).id] }")
        yap("mzkAc", f"{biz}:uzat"); bak("sözleşme uzatma", en_az=10)
        s = pg.evaluate("() => { const k = document.querySelector('.kyt-kutu'); k.scrollTop = 9999; const a = k.scrollTop; __yap('mzk', 'maas:2'); return [a, document.querySelector('.kyt-kutu').scrollTop] }")
        if s[1] < s[0] - 40: bulgu.append(f"sözleşme uzatma: + basınca başa dönüyor {s}")
        kapat(); yap("mzkAc", on + ":"); bak("transfer teklifi", en_az=9); yap("mzk", "taksit:4"); bak("dört taksitli teklif", en_az=9); yap("mzk", "gonder", 100); bak("teklifin cevabı")
        kapat(); yap("mzkAc", on + ":kiralik", 100); bak("kiralık cevabı"); kapat()
        uzun = ("Kulübü bu bedelle bırakmaya hazır, şimdi oyuncuyla konuş. " if dil == "tr" else "The club will let him go for this fee; now talk to the player. ") * 2
        for ad, m in (("kabul edilen teklifin sözleşmesi", {"asama": "sozlesme", "ucret": 4700000, "taksit": 3, "maas": 22000, "yil": 3, "rol": "rotasyon", "imza": 180000, "mesaj": uzun, "sonuc": "kabul"}),
                      ("opsiyonlu kiralık", {"asama": "sozlesme", "kiralik": True, "ucret": 0, "maas": 22000, "yil": 1, "rol": "ilk11", "ops": {"bedel": 4700000, "kira": 275000}, "opsiyon": True, "mesaj": uzun, "sonuc": "kabul"})): modal(ad, {"tip": "muzakere", "pid": on, **m})
        kopuk = ("Bu kayıtta sezon ile dünya birbirini tutmuyor; oyun yarıda kapanmış olabilir. " if dil == "tr" else "In this save the season and the world do not match; the game may have closed half way. ") * 5
        ort = {"baslik": "Kariyerin yarım kalmış", "metin": kopuk, "tamam": "Son tam kayda dön"}
        for ad, m in (("yarım kalan kariyer", {"tip": "onay", "is": "boyle", "diger": "kopukAc", "digerYazi": "Bu hâliyle aç", **ort}), ("tam sürüm", {"tip": "tam", "ust": kopuk[:160], "fiyat": "₺199,99", "mesaj": "Bağlantı kurulamadı, biraz sonra yeniden dene."}),
                      ("puan", {"tip": "puan", **ort, "metin": kopuk[:200], "evet": "Puan ver", "oneri": "Önerim var", "sonra": "Sonra"}), ("bilgi", {"tip": "bilgi", **ort}),
                      ("maç günü", {"tip": "macsec", "sm": "x", "metin": "Rakip: Deneme", "konusmalar": [["a", "Sakin olun, oyununuzu oynayın"], ["b", "Bugün kazanmak zorundayız"], ["c", "Taraftar için oynayın"], ["d", "Baskı yok, keyif alın"]], "secili": "a", "tepki": kopuk[:120]})): modal(ad, m)
        b.close()
    return (w, h), dil, kad, say, bulgu

if __name__ == "__main__":
    yal = os.environ.get("YALNIZ"); yal = yal and yal.split(","); sec = os.environ.get("KADEME", ",".join(KADEME)).split(","); v, adres = K.sunucu(); hata = 0
    isler = [(adres, b, d, k) for b in BOYLAR for d in ("tr", "en") if not yal or f"{b[0]}x{b[1]}-{d}" in yal for k in sec]
    try:
        with ProcessPoolExecutor(int(os.environ.get("IS", "4")), max_tasks_per_child=1) as h:
            for b, dil, kad, (p, n), B in h.map(calis, isler):
                print(f"== {b[0]}x{b[1]} {dil} {kad}: {p} pencere, {n} düğme, {len(B)} bulgu", flush=True); hata += len(B)
                for x in B: print("  ", x)
                if p < 28: hata += 1; print("   HATA: pencerelerin hepsi açılmadı")
    finally: v.kill()
    print("hata =", hata); sys.exit(1 if hata else 0)
