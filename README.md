# Champion Battle Manager 4 (alfa)

Yeni çekirdek: web, mobil (Capacitor) ve masaüstü (Electron / Steam) aynı kaynaktan.

## Çalıştırma
```
npm install
npm run dev      # geliştirme: http://localhost:5173
npm run build    # dağıtım: dist/
npm test         # kurmaca dünya üreticisi denetimi
```
`dist/index.html` internetsiz de açılır (yazı tipleri pakette). Yalnız 🌍 Gerçek Dünya sekmesi internet ister.

## Klasörler
- `src/core/` — oyun çekirdeği (arayüzden bağımsız): `rng.js` tohumlu rastgele, `dunya.js` kurmaca dünya üretici, `kayit.js` kariyer kaydı
- `src/data/` — kurmaca ligler/kulüpler, isim havuzları, oyuncu özellikleri ve mevkiler
- `src/mac/` — maç günü: 👁 izle = eğik yayın kamerası + maç motoru (`egik.js`, `motor.js`); 🎮 oyna = Kaptan Mecit motoru (`km/kaptanmecit.html`, `km.js`), gerçek ilk 11 ve kulüp renkleriyle
- `src/ui/` — FM2010 çizgisindeki ekranlar ve stiller, `gercek.js` Gerçek Dünya sekmesi

## Türetilmiş dünya
`src/data/turetilmis.js` — Winning Eleven usulü: kulüp ve kadrolar gerçek liglerden türetilir, adlar değişir (Lukaku → Lakaka). Kaynak: emreanduv.github.io `veri/cbm/v1/dunya.json` (haftalık). Güncellemek için: `npm run veri` sonra `npm run build`. Kariyer başlarken veri kayda alınır; oyun güncellense de kayıtlı dünya değişmez.

## Kurallar
- Oyundaki ligler, kulüpler ve oyuncular kurmacadır: adlar gerçekten türetilir ama gerçek adın aynısı kullanılmaz; arma, logo, fotoğraf yok; yetenek puanları oyunun kendi tahmini.
- Gerçek veri yalnız Gerçek Dünya sekmesinde, açık kaynaktan (TheSportsDB → emreanduv.github.io), yazı olarak; arma/logo/fotoğraf yok.
- Ücretli servis yok.

Bir Mr. Anduv! yapımıdır.
