/* Arama (4.38): kulüp özetle, ülke iki dilde, kişiler, pazar kısayolu, boş sonuç; arama kulüplerin kaydına hiçbir şey yazmaz. Gerçek ad kullanılmaz. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import OZET, { GENEL } from '../src/data/kulupOzet.js';
import { katlaG, birlesik } from '../src/core/gercekAra.js';
import { hash } from '../src/core/rng.js';
import { DILK } from '../src/core/metin.js';
import { araSonuc, araEkran, kulupUyar } from '../src/ui/ara.js';
import { kisiler } from '../src/core/kisiAra.js';
import { personelHazirla, personelAdi, ROLLER } from '../src/core/ekip.js';
import { camiaHazirla, baskanAdi } from '../src/core/camia.js';
import { ekipKur } from '../src/core/teknikEkip.js';
import { hocaAl } from '../src/core/hocalar.js';
import { adaylar, basYap } from '../src/core/personelPazari.js';

/* tablo yalnız sayı içerir; her kulübün kimliği oyunda vardır */
const ts = new Set(Object.values(T.ligler).flatMap(l => l.kulupler.map(k => k.tsdb))), KY = Object.keys(OZET);
assert.ok(KY.every(k => ts.has(+k)) && Object.values(OZET).every(L => L.length && L.every(Number.isInteger)) && GENEL.every(Number.isInteger));
assert.ok(KY.length >= ts.size * 0.9, `özeti olan kulüp ${KY.length}/${ts.size}`);
for (const l of Object.values(T.ligler)) for (const k of l.kulupler) assert.ok(!('ara' in k), 'özet veri dosyasına karışmış');
/* kısaltma: noktalı, boşluklu, bitişik aynı özete düşer */
assert.deepEqual([birlesik('Ö.Ğ.'), birlesik('ö ğ'), birlesik('OG')], ['og', 'og', 'og']); assert.deepEqual(katlaG('Ö.Ğ. Deneme-Şehir'), ['deneme', 'sehir']);
{ const k = { tsdb: 'deneme' }; OZET.deneme = ['uydurma', 'kulubu', 'uk'].map(hash); GENEL.length;
  assert.ok(kulupUyar(k, 'Uydurma') && kulupUyar(k, 'uydurma kulübü') && kulupUyar(k, 'U.K.') && !kulupUyar(k, 'uydurma başka') && !kulupUyar(k, '') && !kulupUyar({}, 'uydurma')); delete OZET.deneme; }

const D = dunyaUret(9, T), K = D.kulupler[D.ligler.tr.kulupler[3]], R = D.kulupler[D.ligler.de.kulupler[2]];
const S = { D, kariyer: { kulup: K.id, menajer: 'Deneme', gun: '2026-08-10', iliski: { guven: 60 }, sezon: { tur: 'serbest', kulup: K.id, maclar: [], kulupler: [] } } }, kar = S.kariyer;
ekipKur(S); personelHazirla(D, K); camiaHazirla(D, K); K.butce = 80e6;
const once = JSON.stringify(D.kulupler), L = kisiler(S);
/* gerçek kulüp özetiyle bulunur, sonuçta yalnız oyundaki ad görünür: sözcük yerine özeti bilinen uydurma ad konur */
{ OZET[R.tsdb] = [...(OZET[R.tsdb] || []), hash('zzdeneme')]; const h = araSonuc(S, 'ZZ-Deneme'.replace('-', '')); OZET[R.tsdb].pop(); assert.ok(h.includes(`data-v="${R.id}"`) && h.includes('kadroAc') && !/zzdeneme/i.test(h)); }
/* ülke iki dilde, iki arayüzde */
for (const en of [false, true]) { DILK.en = en; for (const [q, u] of [['almanya', 'DE'], ['germany', 'DE'], ['ingiltere', 'EN'], ['england', 'EN'], ['türkiye', 'TR']]) assert.ok(araSonuc(S, q).includes(`data-act="milliGor" data-v="${u}"`), `${q} ${en}`); }
DILK.en = false;
/* kişiler: ekranlarda görünen adlarla aynı */
const ara = ad => araSonuc(S, ad);
for (const [ad, gorev] of [[hocaAl(D, kar, R.id).ad, 'Teknik direktör'], [baskanAdi(D, R), 'Başkan'], [personelAdi(D, R, 'sd'), 'Sportif direktör'], [K.personel.fizyo.ad, 'Fizyoterapist'], [K.camia.baskan.ad, 'Başkan'], [K.uyeler[0].ad, '']]) { const h = ara(ad); assert.ok(h.includes(ad) && h.includes(gorev), `${gorev} bulunmadı`); }
assert.equal(JSON.stringify(D.kulupler), once, 'arama kulüp kaydını değiştirdi');
{ const R2 = structuredClone(R), ad = Object.keys(ROLLER).map(r => personelAdi(D, R2, r)), b = baskanAdi(D, R2); personelHazirla(D, R2); assert.deepEqual(Object.keys(ROLLER).map(r => R2.personel[r].ad), ad, 'personel adı sonradan kurulanla aynı değil'); assert.equal(camiaHazirla(D, R2).baskan.ad, b); }
assert.ok(!L.some(x => x.kulup === K.id && x.gorev.includes('Teknik direktör')), 'bizim kulüpte hoca menajerdir');
/* pazar adayı: kısayol var; göreve gelince aday olmaktan çıkar; kulüpsüz menajerde aday yok */
const a = adaylar(S).find(x => x.oz[x.as] <= 9 && x.as === 'kondisyon'), h = ara(a.ad); assert.ok(h.includes(`data-act="pzBas" data-v="${a.id}:kondisyon"`) && h.includes('pzEk'));
assert.ok(basYap(S, a.id, 'kondisyon').ok); { const h2 = ara(a.ad); assert.ok(!h2.includes('pzBas" data-v="' + a.id) && h2.includes('Kondisyoner')); }
assert.ok(!kisiler({ D, kariyer: { ...kar, issiz: true } }).some(x => x.aday));
assert.ok(/teknik direktör, başkan/.test(ara('qqxxzz')));
/* kulüp süzgeci */
{ const UI = { araF: { kulup: R.id, lig: 'tr' }, araAyrinti: true }, e = araEkran(S, UI), id = [...e.matchAll(/data-act="oyuncu" data-v="(\w+)"/g)].map(x => x[1]); assert.ok(id.length === R.oyuncular.length && id.every(x => R.oyuncular.includes(x))); assert.ok(e.includes(`value="${R.id}" selected`)); }
const t = performance.now(); kar.gun = '2026-08-11'; kisiler(S); console.log('arama testi tamam ·', KY.length, 'kulüp özeti ·', L.length, 'kişi ·', Math.round(performance.now() - t), 'ms');
