# Legend Heads (Efsane Kafalar)

<!-- mr-anduv:bas -->
> **Keloğlan efsanelere karşı kafa topu oyunu. iOS ve Android.**
>
> [Gizlilik](https://emreanduv.github.io/legend-heads/) · [Bütün oyunlarımız](https://emreanduv.github.io/)
>
> Fiyat: 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm), reklamsız. *Bir Mr. Anduv! yapımıdır.*
<!-- mr-anduv:son -->

Mr. Anduv! imzalı 1'e 1 kafa topu oyunu. Anadolu'nun kel kahramanı Keloğlan, 8 efsaneye karşı 40 maç oynar: Zeus, Herkül, Poseidon, Anubis, Ra, Thor, Gılgamış ve final patronu Tepegöz. Reklamsız, internetsiz, veri toplamaz.

## Klasörler
- `www/index.html` → Oyunun tamamı (tek dosya, HTML5 canvas, yazı tipleri gömülü, internetsiz çalışır)
- `www/paket.js` → Mr. Anduv! ortak test önerileri paketi (rehber, Nasıl Oynanır, puan ver, paylaş, bize yaz, verilerimi sil); eklentiler `@capacitor-community/in-app-review` ve `@capacitor/share`
- `prototip.html` → İlk oynanabilir prototip (Keloğlan vs Zeus, tek maç)
- `android/` → Android Studio projesi (Capacitor, paket `com.anduv.legendheads`, yatay kilitli)
- `ios/` → Xcode projesi (Capacitor, yatay kilitli)
- `assets/` → İkon 1024, Android ön plan ikonu, açılış ekranı, Google Play öne çıkan görsel
- `store/` → Mağaza metinleri, form cevapları, gizlilik politikası, ekran görüntüleri
- `araclar/` → Görsel ve ekran görüntüsü üretici (`python3 araclar/gorseller.py`, Playwright gerekir)
- `.github/workflows/` → Topçular ve Hisar'daki gibi: iOS'u App Store Connect'e (TestFlight) yükler, Android `.aab` paketini üretir

## Bilgisayarda deneme
`www/index.html` dosyasını tarayıcıda aç. Ya da:
```
npm install
npm run serve        # http://localhost:8080
```

## Oyunu değiştirince
`www/index.html` içinde düzenle, sonra `npx cap sync`. GitHub'a gönderince iş akışlarını Actions sekmesinden elle başlat.

## Oyun ayarları (www/index.html)
- `OPP` → efsaneler: ad, stadyum, tema, süper vuruş (`style`: straight, zigzag, wave, lob; hız, renk, sersemletme süresi), spiker cümleleri
- `levelCfg` → 5 maçlık seri: 3. maç "Bereket maçı" (bol güçlendirme), 5. maç Final (90 saniye)
- `setOpponent` → zorluk: rakibin hızı, süper bar dolumu, vuruş/zıplama isteği, savunma eğilimi (maç numarası arttıkça zorlaşır)
- `THEMES` → stadyum renkleri, simge yapı (tapınak, arena, kemerler, piramit, uzun ev, zigurat, mağara) ve efektler
- Yıldız: kazan = 1, iki farkla kazan = 2, iki farkla ve gol yemeden = 3

## Mağazaya çıkış (Hisar ve Topçular ile aynı yol)
- **iOS:** App Store Connect'te Bundle ID `com.anduv.legendheads` ile uygulama kaydı aç. GitHub → Actions → "iOS (App Store Connect / TestFlight)" → Run workflow. Depoda `ASC_KEY_P8` secret'ı olmalı (Hisar'daki Apple anahtarının aynısı).
- **Android:** Actions → "Android (Google Play paketi)" → Run workflow. Çıkan `.aab` `builds` dalına ve Artifacts'a konur, `imza-anahtari/` içindeki yükleme anahtarıyla imzalanır.
- Formlar: `store/form-cevaplari.md`, metinler: `store/magaza-metinleri.md`.
