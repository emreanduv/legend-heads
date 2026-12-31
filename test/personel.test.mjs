/* Özelliğe göre personel arama (4.35): süzgeç, küçük kulübe gelmeme, bütçe, baş isim ve ek eleman, seçilen kişinin yerinde kalması. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import { personelHazirla, ekipDegerlendir, beklenenPuan, ekipSezonSonu } from '../src/core/ekip.js';
import { ekipKur, uyeler, uyeCikar } from '../src/core/teknikEkip.js';
import { OZ, ara, adaylar, basYap, ekYap, basMaliyet, gelirMi } from '../src/core/personelPazari.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(9, T), L = [...D.ligler.tr.kulupler].sort((a, b) => D.kulupler[b].itibar - D.kulupler[a].itibar), K = D.kulupler[L[0]], kucuk = D.kulupler[L.at(-1)];
const S = { D, kariyer: { kulup: K.id, gun: '2026-08-10', iliski: { guven: 60 }, sezon: { tur: 'serbest', kulup: K.id, maclar: [], kulupler: [] } } }, kar = S.kariyer;
ekipKur(S); K.butce = 50e6; K.ekip.kondisyoner = 10; personelHazirla(D, K);
for (const oz of Object.keys(OZ)) { const R = ara(S, oz, 15); assert.ok(R.length >= 1, `${oz} 15+ aday var`); assert.ok(R.every(a => a.oz[oz] >= 15)); }
assert.deepEqual(ara(S, 'kondisyon', 15).map(a => a.id), ara(S, 'kondisyon', 15).map(a => a.id), 'aynı dönemde aynı adaylar');
const n0 = adaylar(S).length, a = ara(S, 'kondisyon', 13).find(x => x.gelir), eski = K.personel.kondisyoner.ad, mal = basMaliyet(S, a, 'kondisyon'), b0 = K.butce;
K.butce = mal - 1; assert.equal(basYap(S, a.id, 'kondisyon').ok, false, 'bütçe yetmez'); K.butce = b0;
assert.ok(basYap(S, a.id, 'kondisyon').ok); assert.equal(b0 - K.butce, mal); assert.equal(K.ekip.kondisyoner, a.oz.kondisyon); assert.equal(K.personel.kondisyoner.ad, a.ad); assert.notEqual(a.ad, eski);
assert.equal(basYap(S, a.id, 'kondisyon').ok, false, 'aynı aday iki kez alınmaz'); assert.equal(adaylar(S).length, n0 - 1);
K.ekip.kondisyoner -= 1; personelHazirla(D, K); assert.equal(K.personel.kondisyoner.ad, a.ad, 'puanı oynasa da kişi aynı'); K.ekip.kondisyoner += 1; personelHazirla(D, K);
const e = ara(S, 'kondisyon', 10).find(x => x.gelir), once = K.ekip.kondisyoner; assert.ok(ekYap(S, e.id, 'kondisyon').ok);
assert.equal(K.ekip.kondisyoner, Math.min(20, once + 1), 'ek eleman +1'); assert.equal(K.personel.kondisyoner.ad, a.ad); const u = uyeler(K).find(x => x.ad === e.ad); assert.equal(u.puan, e.oz.kondisyon);
uyeCikar(S, u.id); assert.equal(K.ekip.kondisyoner, once, 'ek gidince geri');
assert.equal(ekYap(S, ara(S, 'taktik', 8)[0].id, 'taktik').ok, false, 'yardımcının ek elemanı yok');
assert.ok(adaylar(S).some(x => !gelirMi(kucuk, x)), `küçük kulübe (${beklenenPuan(kucuk)}) en iyiler gelmez`);
kar.kulup = kucuk.id; const z = adaylar(S).find(x => !gelirMi(kucuk, x)); kucuk.butce = 1e9; assert.equal(basYap(S, z.id, z.as).ok, false); kar.kulup = K.id;
ekipDegerlendir(S, 'yaz'); assert.equal(K.personel.kondisyoner.ad, a.ad, 'yönetim bu sezon dokunmaz'); ekipSezonSonu(D, {}, rng(2)); personelHazirla(D, K); assert.equal(K.personel.kondisyoner.ad, a.ad);
// aynı şartta yönetim kendi getirdiği pahalı ismi küçültür, menajerin bu sezon seçtiğine dokunmaz
for (const [kim, degisir] of [['yonetim', true], ['menajer', false]]) { K.butce = -1e6; kar.ekipKarar = {}; K.ekip.kondisyoner = 20; K.personel.kondisyoner = { ...K.personel.kondisyoner, ad: 'Deneme Hoca', puan: 20, bas: D.sezon, kim };
  ekipDegerlendir(S, 'yaz'); assert.equal(K.personel.kondisyoner.ad !== 'Deneme Hoca', degisir, `${kim}: yönetim kararı`); assert.equal(K.ekip.kondisyoner !== 20, degisir); }
K.butce = 50e6;
const ilk = adaylar(S)[0].id; kar.gun = '2027-01-15'; assert.notEqual(adaylar(S)[0].id, ilk, 'ocakta yeni adaylar');
console.log('personel arama testi tamam ·', a.ad, a.oz.kondisyon, `${(mal / 1e6).toFixed(2)} M`);
