/* İngilizcede Türkçe ad kalmaz: her kulüp, şehir, stat ve ülke dışı yer adı İngilizce yazılır (Türkiye'nin kendi şehirleri dışında) */
import assert from 'node:assert';
globalThis.localStorage = { getItem: () => 'en', setItem() {} };
const { dunyaUret } = await import('../src/core/dunya.js'), { tam, sehirEn, kulupEn, EN } = await import('../src/ui/sozluk-en.js'), { metinCevir } = await import('../src/ui/ceviri.js');
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), TR = /[ğışİŞĞ]|Stad[ıi](?!\p{L})|(?<!\p{L})(Yıldız|Şimşek|Sarı|Kırmızı|Beyaz|Siyah|Mavi|Yeşil|Lacivert|Bordo|Mor|Gri|Altın|Turuncu)(?!\p{L})/u;
const YERLI = new Set(Object.values(D.kulupler).filter(k => k.lig === 'tr').map(k => k.sehir));
const TURKCE_YER = ['Kahire', 'Tunus', 'Cezayir', 'Fas', 'Londra', 'Köln', 'Münih', 'Pekin', 'Seul', 'Venedik', 'Valensiya', 'Şikago', 'Lahey', 'Kazablanka', 'Merakeş', 'Riyad', 'Cidde', 'Süveyş', 'Gize', 'Meksiko', 'Strazburg'];
for (const k of Object.values(D.kulupler)) {
  const e = tam(k.ad), s = sehirEn(k.sehir), st = k.stad?.ad ? tam(k.stad.ad) : '', yerli = YERLI.has(k.sehir);
  assert.ok(!/ (Yıldızları|Şimşekleri|Arıları|Keçileri)$/.test(e) && e !== k.ad, 'kulüp çevrilmedi: ' + k.ad);
  for (const x of [e, s, st]) { const y = yerli ? x.replace(k.sehir, '') : x; assert.ok(!TR.test(y.replace(/^Diyarbakır/, '')), `Türkçe kaldı: ${x} (${k.ad})`); for (const t of TURKCE_YER) assert.ok(!new RegExp(`(^|\\s)${t}(\\s|$)`).test(x), `Türkçe yer adı: ${x}`); }
}
for (const [a, b] of [['🏆 Şampiyon: Milano Siyah-Mavi', '🏆 Champions: Milan Black-Blue'], ['Lig aşaması 26. · elendi', 'League phase: 26th · knocked out'], ['Ankara Spor', 'Ankara SC'], ['Ren Ligi · Köln', 'Rhine League · Cologne'], ['👔 Serbest kariyer', '👔 Free season']]) assert.equal(metinCevir(a), b);
for (const [k, v] of Object.entries(EN)) assert.ok(typeof v === 'string' && v.length, 'boş çeviri: ' + k);
{ const { baskaDilde, DILK } = await import('../src/core/metin.js'), tr = 'Patron, sağlık ekibinden haber var. Oyuncu bir hafta yok, yerine bir isim bul.', en = 'Boss, news from the medical team. Your player is out for a week.';
  DILK.en = true; assert.ok(baskaDilde(tr) && !baskaDilde(en) && !baskaDilde('') && !baskaDilde(null)); DILK.en = false; assert.ok(baskaDilde(en) && !baskaDilde(tr)); }
console.log('İngilizce ad testi tamam');
