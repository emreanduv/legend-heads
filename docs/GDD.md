# Legend Heads — Oyun Tasarım Belgesi (GDD)

**Version:** 1.0 · **Updated:** 2026-12-06 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

Tek sayfa: oyun bütün olarak. Kurallar önce evrendedir (emreanduv/emreanduv-tamga-yolu `evren/`), bu belge oyuna özgü olanı tutar. Sayılar koddadır; burada yalnız özet.

## Summary
Keloğlan dünyanın efsanelerine meydan okur: Olimpos'tan Valhalla'ya, sonra yurda dönüş ve final patronu Tepegöz. Koş, zıpla, kafayı vur; süper bar dolunca KEL PARILTISI.

| | |
|---|---|
| Genre and camera | 1'e 1 kafa topu (arcade futbol) |
| Audience | Her yaş, gündelik oyuncu; Türkçe + İngilizce |
| Platforms and input | iOS, Android, (Steam, Quest uygun olanlarda) · Dokunmatik; klasik kumanda; WASD/oklar |
| Session | Maç ~1 dk; 1923 maç |
| Engine | Web (tuval) tek dosya + Capacitor; ayrıca `unity/` ve `unreal/` iskeleti (G115) |
| Scope | Yayında / yayına hazırlanıyor; 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm) |
| References | Kafa topu oyunları; dünya mitolojileri (konuk/rakip olarak, saygıyla) |

## Pillars
1. **Bir maç bir dakika.** Kısa, sık oynanır; altın gol beraberliği bozar.
2. **Her efsanenin imzası.** Kendi stadyumu ve süper vuruşu.
3. **Dış efsane konuk.** Saygıyla rakip; kendi efsanelerimiz final yolunda.

## Core loop
```
maç → gol/süper vuruş → yıldız → sıradaki efsane
```

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Süper vuruşlar | implemented | MVP | Her efsaneye özel | — |
| Güçlendirmeler | implemented | MVP | Nazar, çay, simit, lokum | — |
| Spiker | implemented | MVP | Esprili yorumlar | — |
| Panolar | implemented | MVP | Mr. Anduv! ortak pano seti | — |
| Dil sorusu ve rehber | implemented | MVP | İlk açılışta dil; ilk karşılaşmada ipucu kartı; Nasıl Oynanır (Standart 1-2, 9) | — |
| Puan, paylaş, bize yaz, verilerimi sil | implemented | MVP | Test geri bildirim standardı (Standart 3-6) | — |
| Ses koruyucu, ekran uyanık, kayıt eşitleme, bildirim | implemented | MVP | Ortak çekirdek dosyalar (G75, G84, G90, G109) | — |
| Oyun hissi (his.js) | implemented | later | Yumuşak sarsıntı, vuruş duraklaması (G117) | — |

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-06 | Fiyat: ücretsiz indirme + ilk bölüm sonunda oyun içinde tek seferlik Tam Sürüm 1,99 $ | Peşin ücret; reklam | Önce dene, sonra al; reklamsız kalır (Emre, 17 ve 30 Kas 2026) | Tam Sürüm, mağaza |
| D-002 | 2026-12-06 | Mr. Anduv! evreninde yaşar: Türk / Türk-İslam kaynağı, ortak karakterler, 1923 ve imza | Bağımsız tema | Her ürün ötekinin kapısı (EVREN.md) | İçerik, metin, çizim |
| D-003 | 2026-12-06 | Önce evren ve kurallarımız, sonra yardımcılar (ChatGPT, Gemini, gamedev tarifleri) | — | HUKUK.md 15. madde | Bütün işler |

## Open questions
- **Risks:** Test geri bildirimi gelince bu belgede ilgili satır güncellenir.

## Change log
**1.0 (2026-12-06):** ilk tek sayfalık belge, mağaza metni ve koddan (gamedev game-docs, G118).
