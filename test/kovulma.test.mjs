/* 4.37: hiçbir menajer son uyarı almadan kovulmaz (sıra, güven, küme düşme, sezon ortası); uyarıdan sonra da kötü giden kovulur */
import assert from 'node:assert/strict';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { sezonSonu, kovulmaKarari, yeniSezon, basariKredisi, krediVar, uyarili } from '../src/core/kariyer.js';
import { gorevdenAlinmaKontrol, uyariTazele, istifaEt } from '../src/core/is.js';
import { sonUyari, uyariKoy, uyariMektubu, enAzSira, kalanMac, uyariSatiri, SURE } from '../src/core/sonUyari.js';
import { postaEkle, zorunluBekleyen, hepsiOkundu, cevapla } from '../src/core/posta.js';
import { yeniSezonTakvim } from '../src/core/gunluk.js';
import { altLigKur } from '../src/core/altlig.js';
const D0 = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), id = [...D0.ligler.tr.kulupler].sort((x, y) => kulupGucu(D0, y) - kulupGucu(D0, x))[1], n = D0.ligler.tr.kulupler.length;
altLigKur(D0); const sz0 = SZ.serbestKur(D0, 'tr', id, 7), yil = sz0.yil;
const g = (k, x = {}) => ({ kid: id, lig: 'tr', yil: yil - k, sira: 5, kupalar: [], ...x }), samp = k => g(k, { sira: 1 });
/* menajer kulübü istenen sırada bitirsin: bütün maçlara skor yazılır */
const kos = (gecmis, sira, guven = 40, w = null, don = false) => { const D = structuredClone(D0), sz = structuredClone(sz0), dizi = sz.ligler.tr.filter(k => k !== id); dizi.splice(sira - 1, 0, id);
  for (const m of sz.maclar) { const a = dizi.indexOf(m.ev), b = dizi.indexOf(m.dep); m.s = a < 0 ? [1, 0] : a < b ? [2, 0] : [0, 2]; }
  const S = { D, kariyer: { menajer: 'Deneme', kulup: id, ...(w ? { sonUyari: w } : {}), gun: `${yil + 1}-05-30`, itibar: 60, gecmis, iliski: { guven, taraftar: 50, soyunma: 50 }, sezon: sz } }; const o = sezonSonu(S); return don ? { S, o } : o; };
const kotu = 12, b0 = sz0.beklenti[id], W = { kulup: id, tur: 'sezon', neden: 'sira', sira: 12, bek: b0 }, samps = [samp(1), samp(2)];
// 1) uyarısız kovulma 0: her sıra, güven ve geçmiş
{ let den = 0, uy = 0; for (const h of [[], [samp(1)], samps, [g(1), g(2)], [g(1, { uyari: 1 }), samp(2), samp(3)]]) for (const gu of [3, 25, 60]) for (let s = 1; s <= n; s++) { const o = kos(h, s, gu); den++; uy += !!o.uyari; assert.ok(!o.kovuldu, `uyarısız kovuldu: sıra ${s}, güven ${gu}`); }
  assert.ok(uy > 20); console.log(`uyarısız ${den} sezon sonu: kovulma 0, son uyarı ${uy}`); }
// 2) ölçüt tutunca uyarı; iyi sezonda yok; kupa kazandıranın kredisi mektuba yazılır
assert.ok(kos([], kotu).uyari); assert.match(kos([], kotu).karar, /son uyarı/); assert.ok(!kos(samps, 3).uyari); assert.equal(kos(samps, kotu).uyariNeden.kredi, 1); assert.equal(kos([], n, 20).uyariNeden.neden, 'dusme'); assert.match(kos([], n, 20).karar, /son uyarı/);
// 3) uyarılı menajer yine kötüyse kovulur: sıra ve küme düşme; yazılan en az sıra koltuğa yeter
assert.ok(kos([g(1, { uyari: 1 })], kotu, 40, W).kovuldu, 'uyarıdan sonra kötü'); assert.ok(kos([g(1, { uyari: 1 })], n, 20, W).kovuldu, 'uyarıdan sonra küme düşme');
{ const o = kos([g(1, { uyari: 1 })], b0 + 4, 5, W); assert.ok(!o.kovuldu && !o.uyari, 'yazılan en az sıra yeter'); }
assert.ok(!kos([g(1)], kotu, 40, { ...W, kulup: 'baska' }).kovuldu, 'başka kulübün uyarısı sayılmaz');
// 4) ara uyarısı: süre dolmadıysa sezon sonunda da kovma yok, dolduysa var
{ const ara = m => ({ kulup: id, tur: 'ara', neden: 'sira', sira: 12, bek: b0, hedef: b0 + 3, mac: m }), top = sz0.maclar.filter(m => !m.kupa && (m.ev === id || m.dep === id)).length;
  const a = kos([g(1)], kotu, 40, ara(top - SURE + 1)); assert.ok(!a.kovuldu && a.uyari, 'süre dolmadı'); assert.ok(kos([g(1)], kotu, 40, ara(top - SURE)).kovuldu, 'süre doldu'); }
// 5) sezon ortası: önce uyarı, en az 6 lig maçı, sonra kovulma; sıra düzelirse kalkar
const orta = (x, h) => { const D = structuredClone(D0), sz = structuredClone(sz0); const S = { D, kariyer: { menajer: 'Deneme', kulup: id, gun: `${yil}-12-20`, itibar: 60, gecmis: x, iliski: { guven: 3 }, sezon: sz } }; S.oyna = (kac, kazan) => { const L = sz.maclar.filter(m => m.lig === 'tr' && !m.kupa); for (const m of L) if (m.hafta <= kac && !m.s) m.s = m.ev === id ? (kazan ? [5, 0] : [0, 3]) : m.dep === id ? (kazan ? [0, 5] : [3, 0]) : [1, 1]; }; S.oyna(h); return S; };
{ const S = orta([g(1), g(2)], 15), kar = S.kariyer, P = []; const po = m => { P.push(m); postaEkle(kar, m); };
  assert.equal(gorevdenAlinmaKontrol(S, po), null, 'ilkinde kovulmaz'); assert.ok(!kar.issiz); assert.equal(sonUyari(kar).tur, 'ara'); assert.equal(P.length, 1); assert.equal(kalanMac(kar), SURE);
  // mektup okunup onaylanmadan gün ilerlemez; "hepsini okundu say" yetmez
  assert.equal(zorunluBekleyen(kar).length, 1); hepsiOkundu(kar); assert.equal(zorunluBekleyen(kar).length, 1); cevapla(kar, p => p.eylem?.act === 'uyariOkudum'); assert.equal(zorunluBekleyen(kar).length, 0);
  S.oyna(15 + SURE - 1); assert.equal(kalanMac(kar), 1); assert.equal(gorevdenAlinmaKontrol(S, po), null, '5 maçta kovulmaz'); assert.equal(P.length, 1, 'ikinci mektup yok'); assert.match(uyariSatiri(kar), /^Uyarı geldiğinde \d+\. sıradaydık/); assert.match(P[0].metin, /Ligde \d+\. sıradayız/);
  S.oyna(15 + SURE); assert.ok(gorevdenAlinmaKontrol(S, po), '6 maç sonra kovulur'); assert.equal(kar.issiz.neden, 'kovuldu'); assert.ok(!kar.sonUyari); }
{ const S = orta([g(1), g(2)], 15), kar = S.kariyer; gorevdenAlinmaKontrol(S, m => postaEkle(kar, m)); assert.ok(!uyariTazele(S)); S.oyna(34, true); assert.ok(uyariTazele(S, m => postaEkle(kar, m)), 'sıra düzelince kalkar'); assert.ok(!kar.sonUyari && !zorunluBekleyen(kar).length); }
{ const S = orta(samps, 15); assert.equal(gorevdenAlinmaKontrol(S), null); assert.ok(!S.kariyer.sonUyari, 'kredili menajer sezon sonuna kalır'); }
{ const S = orta([g(1)], 15); gorevdenAlinmaKontrol(S); assert.ok(S.kariyer.sonUyari); istifaEt(S); assert.ok(!S.kariyer.sonUyari, 'istifa siler'); }
// 6) yeni sezona geçiş: uyarı ve mektup yeni beklentiyle gelir; kulüp değişince ve iyi sezondan sonra kalkar
{ const { S, o } = kos([], kotu, 40, null, true); const y = structuredClone({ S, o }), r = yeniSezon(S, o, { canli: true }); yeniSezonTakvim(S, o, r.tr); const kar = S.kariyer, b = kar.sezon.beklenti[id], en = enAzSira(kar), z = zorunluBekleyen(kar);
  assert.equal(z.length, 1); assert.ok(z[0].metin.includes(`beklentisi: ${b}. sıra`) && z[0].metin.includes(`en az: ${en}. sıra`), z[0].metin); assert.equal(en, Math.min(kar.sezon.kulupler.length - 3, b + 4));
  kar.sezon.beklenti[id] = b + 2; assert.equal(enAzSira(kar), Math.min(kar.sezon.kulupler.length - 3, b + 6), 'hedef değişirse en az sıra da değişir');
  yeniSezon(y.S, y.o, { yeniKulup: D0.ligler.tr.kulupler.find(k => k !== id && y.o.ligler.tr.sira.indexOf(k) < 10) }); assert.ok(!y.S.kariyer.sonUyari, 'kulüp değişince uyarı yok'); }
{ const { S, o } = kos([g(1, { uyari: 1 })], 1, 60, W, true); yeniSezon(S, o, {}); assert.ok(!S.kariyer.sonUyari, 'iyi sezon uyarıyı kaldırır'); }
{ const { S, o } = kos([], n, 20, null, true); const r = yeniSezon(S, o, { canli: true }); yeniSezonTakvim(S, o, r.tr); assert.equal(S.kariyer.sezon.lig, 'tr2'); const z = zorunluBekleyen(S.kariyer); assert.equal(z.length, 1, 'küme düşen menajer 2. ligde uyarılı başlar'); assert.match(z[0].metin, /küme düştük/); assert.equal(enAzSira(S.kariyer), Math.min(S.kariyer.sezon.kulupler.length, S.kariyer.sezon.beklenti[id] + 4)); }
// 6b) bütün durumlar: lig boyu × beklenti × bitiş × güven × uyarı türü. Mektupta yazan sırayı ya da beklentiyi tutan hiç kovulmaz; beklentinin en çok 3 altında kovulma 0
{ let den = 0, kovulan = 0, dus = 0; for (const lig of ['tr', 'tr2']) for (const N of [16, 18, 20, 24]) for (let bek = 1; bek <= N; bek++) for (let s = 1; s <= N; s++) for (const gu of [3, 25, 60]) for (const ilk of [false, true]) for (const tur of [null, 'sezon', 'ara']) {
    const sezon = { lig, kulupler: Array(N).fill('x'), beklenti: { [id]: bek }, maclar: Array(SURE).fill({ s: [0, 1], ev: id, dep: 'x' }) }, k = { kulup: id, gecmis: ilk ? [] : [g(1)], iliski: { guven: gu }, sezon };
    if (tur) k.sonUyari = { kulup: id, tur, neden: 'sira', sira: N, bek, ...(tur === 'ara' ? { mac: 0, hedef: Math.max(bek, Math.min(N - 3, bek + (ilk ? 5 : 3))) } : {}) };
    const dustu = lig === 'tr' && s > N - 3, o = kovulmaKarari(k, { sira: s, n: N, bek, dustu, ilkSezon: ilk, kupa: false, yil }), ne = `${lig} ${N}'lik lig, beklenti ${bek}, bitiş ${s}, güven ${gu}, uyarı ${tur}`; den++;
    if (!tur) assert.ok(!o.kov, 'uyarısız: ' + ne);
    if (o.kov) { kovulan++; if (dustu) dus++; assert.ok(s > bek + 3, '±3 içinde: ' + ne); assert.ok(s > enAzSira(k), 'yazılan sırayı tuttu: ' + ne); }
    if (tur && !dustu && s >= bek + 7) assert.ok(o.kov, 'kötü bitiren kovulmadı: ' + ne); }
  assert.ok(kovulan > 1000 && dus > 100); console.log(`bütün durumlar: ${den} hesap, kovulan ${kovulan} (küme düşen ${dus}); sözünü tutan ve ±3 içinde kovulan 0`); }
// 7) zincir: her yıl kötü bitiren ikinci yılın sonunda gider, şampiyonlukları olsa da
for (const bas of [[], samps, [samp(1), samp(2), samp(3)]]) { let h = bas, w = null, son = 0; for (let y = 1; y <= 3 && !son; y++) { const o = kos(h, kotu, 40, w); if (o.kovuldu) son = y; else { w = o.uyari ? W : null; h = [g(1, { sira: kotu, bek: b0, ...(o.uyari ? { uyari: 1 } : {}) }), ...h.map(k => ({ ...k, yil: k.yil - 1 }))]; } } assert.equal(son, 2); }
const kar = x => ({ kulup: id, gecmis: x }); assert.equal(basariKredisi(kar([samp(1), g(2, { kupalar: ['ucl'] })]), yil), 4); assert.ok(uyarili(kar([g(1, { uyari: 1 })]), yil) && !krediVar(kar([g(1, { uyari: 1 }), samp(2), samp(3)]), yil));
console.log('kovulma testi tamam');
