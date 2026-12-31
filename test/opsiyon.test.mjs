/* Satın alma opsiyonlu kiralık (4.35): bedel baştan yazılır ve değer artsa da değişmez, kira peşin ödenir, son üç maçta zorunlu soru gelir,
   kullanılınca para gerçek sahibine gider ve oyuncu yazın dönmez; kullanılmazsa kulübüne döner. */
import assert from 'node:assert';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as MZ from '../src/core/muzakere.js';
import { opsiyonSart, opsiyonIsle, opsiyonKullan, opsiyonBirak, opsiyonlular, ikiTutar } from '../src/core/opsiyon.js';
import { zorunluBekleyen } from '../src/core/posta.js';
import { transferDonemi, taksitOde, taksitBorcu } from '../src/core/sd.js';
import { kulupleriGuncelle } from '../src/core/evrim.js';
import { paraYazi } from '../src/core/metin.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(11, T), ben = [...D.ligler.tr.kulupler].sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a))[0], K = D.kulupler[ben];
const maclar = Array.from({ length: 6 }, (_, i) => ({ ev: ben, dep: 'x', zaman: `2027-05-0${i + 1}`, benim: true }));
const S = { D, kariyer: { kulup: ben, gun: '2026-08-10', sezon: { tur: 'serbest', kulup: ben, kupalar: {}, maclar, mac: {}, gol: {} }, moral: {}, posta: [] } }, kar = S.kariyer;
K.butce = 100e6; K.maasButcesi *= 3;
const al = [];
for (const o of ['es', 'it', 'de', 'pt'].flatMap(l => D.ligler[l].kulupler).flatMap(k => D.kulupler[k].oyuncular).map(i => D.oyuncular[i])) {
  if (al.length >= 3) break; const c = MZ.teklifYap(S, o.id, 0, { kiralik: true }); if (c.tur !== 'kabul' || c.opsiyon.bedel == null || c.opsiyon.bedel < 1e6) continue;
  const sahip = D.kulupler[o.kulup], b0 = K.butce, s0 = sahip.butce, s = MZ.sozlesmeTeklif(S, o.id, { maas: MZ.istenenMaas(D, o, K) * 1.3, yil: 1, rol: 'ilk11', kiralik: true, opsiyon: true });
  if (s.tur !== 'kabul') continue;
  assert.equal(o.kiralik.opsiyon, c.opsiyon.bedel, 'bedel kayda geçer'); assert.equal(b0 - K.butce, c.opsiyon.kira, 'kira bütçeden düşer'); assert.equal(sahip.butce - s0, c.opsiyon.kira, 'kirayı sahibi alır'); al.push({ o, sahip });
}
assert.equal(al.length, 3, 'üç opsiyonlu kiralık');
const [A, B, C] = al;
opsiyonIsle(S, '2027-04-20'); assert.equal(zorunluBekleyen(kar).length, 0, 'altı maç varken sorulmaz');
for (const m of maclar.slice(0, 3)) m.s = [1, 0];
opsiyonIsle(S, '2027-05-04'); opsiyonIsle(S, '2027-05-05'); assert.equal(zorunluBekleyen(kar).length, 3, 'her oyuncu bir kez sorulur');
const bedel = A.o.kiralik.opsiyon; A.o.deger *= 3; K.butce = bedel - 1;
assert.equal(opsiyonKullan(S, A.o.id).ok, false, 'para yetmezse alınmaz'); assert.ok(A.o.kiralik && zorunluBekleyen(kar).length === 3, 'soru açık kalır');
K.butce = bedel * 2; const s1 = A.sahip.butce; assert.ok(opsiyonKullan(S, A.o.id).ok);
assert.equal(K.butce, bedel, 'değer artsa da yazılan bedel'); assert.equal(A.sahip.butce - s1, bedel, 'para sahibine'); assert.ok(!A.o.kiralik && A.o.kulup === ben && A.o.sozlesme.bitis > D.sezon + 1);
assert.equal(K.oyuncular.filter(x => x === A.o.id).length, 1); assert.ok(!A.sahip.oyuncular.includes(A.o.id), 'tek kulüpte');
assert.ok(opsiyonBirak(S, B.o.id)); assert.ok(B.o.kiralik && !opsiyonlular(D, kar).includes(B.o));
assert.equal(zorunluBekleyen(kar).length, 1);
K.butce = C.o.kiralik.opsiyon * 0.5; assert.ok(opsiyonKullan(S, C.o.id, 3).ok, 'taksitle yarı parayla alınır'); assert.equal(zorunluBekleyen(kar).length, 0); assert.ok(D.taksitler.some(t => t.pid === C.o.id && t.satan === C.sahip.id));
D.sezon += 1; transferDonemi(D, { pencere: 'yaz', r: rng(3), kullanici: { kulup: ben } });
assert.ok(!K.oyuncular.includes(B.o.id), 'kullanılmayan opsiyon: oyuncu döner'); assert.ok(!A.sahip.oyuncular.includes(A.o.id) || !K.oyuncular.includes(A.o.id), 'alınan iki kulüpte birden olmaz');
const x = D.oyuncular[D.kulupler[D.ligler.es.kulupler[3]].oyuncular[5]]; x.sozlesme.bitis = D.sezon + 1; assert.ok(opsiyonSart(D, x).neden, 'sözleşmesi bitene opsiyon yazılmaz');
// soru açıkken opsiyon başka yoldan düşerse: "yok" cevabı soruyu da kapatır
{ const o = B.o, eski = { ...o }; o.kulup = ben; K.oyuncular.push(o.id); o.kiralik = { sahip: B.sahip.id, donus: D.sezon + 1, opsiyon: 2e6 }; kar.posta = []; for (const m of maclar) m.s = null; for (const m of maclar.slice(0, 3)) m.s = [1, 0];
  opsiyonIsle(S, '2028-05-04'); assert.equal(zorunluBekleyen(kar).length, 1); delete o.kiralik.opsiyon; assert.equal(opsiyonKullan(S, o.id).ok, false); assert.equal(zorunluBekleyen(kar).length, 0, 'opsiyon yoksa soru kapanır'); }
{ const [g, v] = ikiTutar(1.04e6, 0.9995e6 + 5e3); assert.notEqual(g, v); assert.deepEqual(ikiTutar(5e6, 1e6), ['5 milyon €', '1 milyon €']); assert.equal(paraYazi(-14e6), '−14 milyon €'); }
// 3 taksitle alınan oyuncunun parası iki yaz sonra tam ödenmiştir: bütçe yetmezse eksi silinmez, sonraki sezona devreder
{ const D2 = dunyaUret(11, T), K2 = D2.kulupler[ben], sahip = D2.kulupler[D2.ligler.es.kulupler[4]], o = D2.oyuncular[sahip.oyuncular[6]], S2 = { D: D2, kariyer: { kulup: ben, gun: '2027-05-05', sezon: { tur: 'serbest', kulup: ben, maclar: [], mac: {}, gol: {} }, posta: [] } };
  sahip.oyuncular = sahip.oyuncular.filter(x => x !== o.id); K2.oyuncular.push(o.id); o.kulup = ben; o.kiralik = { sahip: sahip.id, donus: D2.sezon + 1, opsiyon: 50e6 }; K2.butce = 21e6;
  assert.ok(opsiyonKullan(S2, o.id, 3).ok); const borc = taksitBorcu(D2, ben); assert.ok(borc > 29e6, `borç ${borc}`); let devreden = K2.butce, odenen = 0;
  for (let y = 0; y < 2; y++) { D2.sezon++; const once = K2.butce, L = taksitOde(D2).filter(t => t.alici === ben), t = L.reduce((s, x) => s + x.tutar, 0); odenen += t; assert.equal(K2.butce, once - t); const eksi = K2.butce;
    const B2 = structuredClone(D2); B2.kulupler[ben].butce = 0; kulupleriGuncelle(B2, null, rng(4), ben); kulupleriGuncelle(D2, null, rng(4), ben); const taban = B2.kulupler[ben].butce;
    assert.ok(eksi < 0 || y, 'ilk yaz bütçe yetmez'); assert.ok(Math.abs(K2.butce - (taban + (eksi > 0 ? eksi * 0.35 : eksi))) <= 5e5, `yaz ${y + 1}: ${eksi / 1e6} + ${taban / 1e6} → ${K2.butce / 1e6}`); }
  assert.equal(odenen, borc, 'ödenen = borç'); assert.equal(taksitBorcu(D2, ben), 0); }
console.log('opsiyon testi tamam ·', al.map(a => `${(bedel / 1e6).toFixed(1)}`)[0], 'M opsiyon');
