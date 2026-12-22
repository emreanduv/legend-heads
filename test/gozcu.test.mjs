// G155 (21 Ara 2026): ortak çekirdekler Ayarlar yazısını değişmediyse yeniden yazmaz.
// Aksi halde kendi MutationObserver'larını tetikleyip boşta saniyede ~60 kez döner (Malazgirt 58 → 20 kare/sn dersi).
// Bu üç dosya KM (kaptan-mecit www/) ve emreanduv-tamga-yolu ortak/ ile birebir aynıdır.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const dosyalar = ['public/ses-ayar.js', 'public/grafik-ayar.js', 'public/bildirim-ortak.js'];
let n = 0;
for (const d of dosyalar) {
  const k = readFileSync(new URL('../' + d, import.meta.url), 'utf8');
  assert.match(k, /textContent !== v\) el\.textContent = v/, `${d}: G155 korumalı yazma (yaz) yok`);
  // Ayarlar satırını tazeleyen yerde korumasız x.d.textContent = ... kalmamalı
  assert.doesNotMatch(k, /x\.d\.textContent\s*=/, `${d}: Ayarlar satırına korumasız yazma kaldı`);
  n++;
}

// Davranış: koruma fonksiyonu aynı yazıyı yeniden atamaz (atama sayacıyla)
const yazKod = 'var yaz = function (el, v) { if (el && el.textContent !== v) el.textContent = v; };';
let atama = 0;
const el = { _t: 'Müzik: Açık', get textContent() { return this._t; }, set textContent(v) { atama++; this._t = v; } };
const ctx = { el }; vm.createContext(ctx); vm.runInContext(yazKod + ' yaz(el, "Müzik: Açık"); yaz(el, "Müzik: Açık"); yaz(el, "Müzik: Kapalı");', ctx);
assert.equal(atama, 1, 'değişmeyen yazı yeniden yazıldı');
n++;
console.log(`gozcu.test: ${n} madde ✓`);
