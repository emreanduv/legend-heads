/* Satın alma opsiyonlu kiralık (4.35): bedel baştan yazılır ve değer artsa da değişmez, kira peşin ödenir, son üç maçta zorunlu soru gelir,
   kullanılınca para gerçek sahibine gider ve oyuncu yazın dönmez; kullanılmazsa kulübüne döner. */
import assert from 'node:assert';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as MZ from '../src/core/muzakere.js';
import { opsiyonSart, opsiyonIsle, opsiyonKullan, opsiyonBirak, opsiyonlular, ikiTutar, taksitOzet } from '../src/core/opsiyon.js';
import { zorunluBekleyen } from '../src/core/posta.js';
import { transferDonemi, taksitOde, taksitBorcu, tavsiyeDegerlendir } from '../src/core/sd.js';
import * as SZ from '../src/core/sezon.js';
import { altLigKur } from '../src/core/altlig.js';
import { kupalariKur } from '../src/core/kupa.js';
import { isKabul, istifaEt } from '../src/core/is.js';
import { yeniSezonTakvim } from '../src/core/gunluk.js';
import { sezonSonu, yeniSezon } from '../src/core/kariyer.js';
import { kulupleriGuncelle } from '../src/core/evrim.js';
import { paraYazi, DILK } from '../src/core/metin.js';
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
// görüşmede artırılan maaş kiralık süresince gerçekten ödenir; dönünce eski sözleşmesi geçer, satın alınırsa kiralıkta aldığından aza imza atmaz
assert.equal(zorunluBekleyen(kar).length, 1); const [b0, b1] = B.o.kiralik.maas, [c0, c1] = C.o.kiralik.maas; assert.ok(b1 > b0 * 1.2 && B.o.sozlesme.maas === b1 && C.o.sozlesme.maas === c1, `kiralık maaşı ${b0} → ${b1}`);
{ const g = c1 * 3; C.o.sozlesme.maas = C.o.kiralik.maas[1] = g; const x = structuredClone(S); x.D.kulupler[ben].butce = 1e9; assert.ok(opsiyonKullan(x, C.o.id).ok); assert.ok(x.D.oyuncular[C.o.id].sozlesme.maas >= g, 'satın alınırken maaşı düşmez'); C.o.sozlesme.maas = C.o.kiralik.maas[1] = c1; }
K.butce = C.o.kiralik.opsiyon * 0.5; assert.ok(opsiyonKullan(S, C.o.id, 3).ok, 'taksitle yarı parayla alınır'); assert.equal(zorunluBekleyen(kar).length, 0); assert.ok(D.taksitler.some(t => t.pid === C.o.id && t.satan === C.sahip.id));
D.sezon += 1; transferDonemi(D, { pencere: 'yaz', r: rng(3), kullanici: { kulup: ben } });
assert.ok(!K.oyuncular.includes(B.o.id), 'kullanılmayan opsiyon: oyuncu döner'); assert.equal(B.o.sozlesme.maas, b0, 'dönünce eski maaşı'); assert.ok(!A.sahip.oyuncular.includes(A.o.id) || !K.oyuncular.includes(A.o.id), 'alınan iki kulüpte birden olmaz');
const x = D.oyuncular[D.kulupler[D.ligler.es.kulupler[3]].oyuncular[5]]; x.sozlesme.bitis = D.sezon + 1; assert.ok(opsiyonSart(D, x).neden, 'sözleşmesi bitene opsiyon yazılmaz');
// soru açıkken opsiyon başka yoldan düşerse: "yok" cevabı soruyu da kapatır
{ const o = B.o, eski = { ...o }; o.kulup = ben; K.oyuncular.push(o.id); o.kiralik = { sahip: B.sahip.id, donus: D.sezon + 1, opsiyon: 2e6 }; kar.posta = []; for (const m of maclar) m.s = null; for (const m of maclar.slice(0, 3)) m.s = [1, 0];
  opsiyonIsle(S, '2028-05-04'); assert.equal(zorunluBekleyen(kar).length, 1); delete o.kiralik.opsiyon; assert.equal(opsiyonKullan(S, o.id).ok, false); assert.equal(zorunluBekleyen(kar).length, 0, 'opsiyon yoksa soru kapanır'); }
{ const [g, v] = ikiTutar(1.04e6, 0.9995e6 + 5e3); assert.notEqual(g, v); assert.deepEqual(ikiTutar(5e6, 1e6), ['5 milyon €', '1 milyon €']); assert.equal(paraYazi(-14e6), '−14 milyon €'); }
// sportif direktörün "çok pahalı" gerekçesinde eksi bütçe iki dilde de düzgün yazılır
{ const b = K.butce, o = D.oyuncular[D.kulupler[D.ligler.es.kulupler[0]].oyuncular[0]]; K.butce = -12.5e6; const tr = JSON.stringify(tavsiyeDegerlendir(D, K, o)); DILK.en = true; const en = JSON.stringify(tavsiyeDegerlendir(D, K, o)); DILK.en = false; K.butce = b; assert.ok(tr.includes('−€12,5 M'), tr); assert.ok(en.includes('−€12.5m'), en); }
// 3 taksitle alınan oyuncunun parası iki yaz sonra tam ödenmiştir: bütçe yetmezse eksi silinmez, sonraki sezona devreder
{ const D2 = dunyaUret(11, T), K2 = D2.kulupler[ben], sahip = D2.kulupler[D2.ligler.es.kulupler[4]], o = D2.oyuncular[sahip.oyuncular[6]], S2 = { D: D2, kariyer: { kulup: ben, gun: '2027-05-05', sezon: { tur: 'serbest', kulup: ben, maclar: [], mac: {}, gol: {} }, posta: [] } };
  sahip.oyuncular = sahip.oyuncular.filter(x => x !== o.id); K2.oyuncular.push(o.id); o.kulup = ben; o.kiralik = { sahip: sahip.id, donus: D2.sezon + 1, opsiyon: 50e6 }; K2.butce = 21e6;
  const oz = taksitOzet(D2, K2, 50e6); assert.ok(opsiyonKullan(S2, o.id, 3).ok); assert.ok(Math.abs(oz.pesin + taksitBorcu(D2, ben) - oz.toplam) <= 3 && oz.toplam > 50e6 && 21e6 - K2.butce === oz.pesin, 'düğmenin yanındaki toplam = gerçekten ödenen'); const borc = taksitBorcu(D2, ben); assert.ok(borc > 29e6, `borç ${borc}`); let devreden = K2.butce, odenen = 0;
  for (let y = 0; y < 2; y++) { D2.sezon++; const once = K2.butce, L = taksitOde(D2).filter(t => t.alici === ben), t = L.reduce((s, x) => s + x.tutar, 0); odenen += t; assert.equal(K2.butce, once - t); const eksi = K2.butce;
    const B2 = structuredClone(D2); B2.kulupler[ben].butce = 0; kulupleriGuncelle(B2, null, rng(4), ben); kulupleriGuncelle(D2, null, rng(4), ben); const taban = B2.kulupler[ben].butce;
    assert.ok(eksi < 0 || y, 'ilk yaz bütçe yetmez'); assert.ok(Math.abs(K2.butce - (taban + (eksi > 0 ? eksi * 0.35 : eksi))) <= 5e5, `yaz ${y + 1}: ${eksi / 1e6} + ${taban / 1e6} → ${K2.butce / 1e6}`); }
  assert.equal(odenen, borc, 'ödenen = borç'); assert.equal(taksitBorcu(D2, ben), 0); }
// ilk sezonu oynanmış ortak dünya: her durum kopyasından başlar (sezonu her seferinde yeniden oynatmak testi uzatıyordu)
const KUR = (() => { const D3 = dunyaUret(5, T), a = D3.ligler.tr.kulupler[4], kar = { kulup: a, menajer: 'Test', gun: '2026-10-01', sezon: null, posta: [], sd: { oncelik: 'oto', politika: 'dengeli', onay: false } }; altLigKur(D3); kar.sezon = SZ.serbestKur(D3, 'tr', a, 99); kupalariKur(kar.sezon, D3, { r: rng(5) }); for (const m of kar.sezon.maclar) m.benim = false; const S3 = { D: D3, kariyer: kar }; SZ.ilerle(kar.sezon, D3, '2027-07-01'); return S3; })();
// yazın kasanın kesilen bölümü bildirilir: devreden + kesilen = kasa; kesinti yoksa ya da kulüp yeniyse ileti yok
{ const dene = (kasa, yeniKulup, en) => { const S3 = structuredClone(KUR), D3 = S3.D, kar3 = S3.kariyer, y = yeniKulup ? D3.ligler.tr.kulupler[5] : kar3.kulup, oz = sezonSonu(S3); D3.taksitler = []; D3.kulupler[y].butce = kasa; const { tr } = yeniSezon(S3, oz, { yeniKulup: yeniKulup ? y : null, canli: true }), d = kar3.devirBildirim; DILK.en = en; yeniSezonTakvim(S3, oz, tr); DILK.en = false; assert.equal(kar3.devirBildirim, undefined); return [d, kar3.posta.filter(p => p.anahtar?.startsWith('devir-'))]; };
  const [d, p] = dene(307e6, false, false), [, e] = dene(307e6, false, true); assert.ok(d.devreden > 0 && Math.abs(d.devreden + d.kesilen - 307e6) < 1); assert.equal(p.length, 1); assert.ok(p[0].metin.includes(`kasandan ${paraYazi(d.devreden)} yeni sezona devretti; ${paraYazi(d.kesilen)} yeni bütçeye katılmadı`), p[0].metin); assert.ok(/€[\d.]+m of your budget carried over; €[\d.]+m was not added/.test(e[0].metin), e[0].metin); console.log(p[0].metin);
  assert.equal(dene(0, false, false)[1].length, 0); assert.equal(dene(-5e6, false, false)[1].length, 0); assert.equal(dene(307e6, true, false)[1].length, 0); }
// işsiz kalıp yazın aynı kulübe dönen menajere eski borç kalmaz
{ const son = (kid, degis, issiz) => { const S3 = structuredClone(KUR), D3 = S3.D, kar3 = S3.kariyer, [a, b] = D3.ligler.tr.kulupler.slice(4, 6); if (issiz) kar3.issiz = { neden: 'istifa', eski: a, gun: '2027-03-01' };
    const oz = sezonSonu(S3), y = degis ? b : a; D3.kulupler[y].butce = 0; (D3.taksitler ||= []).push({ alici: y, satan: D3.ligler.es.kulupler[0], pid: 'x', ad: 'x', tutar: kid, sezon: D3.sezon + 1, kalan: 1, oran: 0 });
    yeniSezon(S3, oz, { yeniKulup: degis ? b : issiz ? a : null, canli: true }); assert.equal(kar3.kulup, y); return D3.kulupler[y].butce; };
  for (const [ad, x, y, kalir] of [['işsizken dönen', false, true, false]]) { const f = son(0, x, y) - son(80e6, x, y); assert.ok(Math.abs(f - (kalir ? 80e6 : 0)) <= 1e6, `${ad}: fark ${f / 1e6} M`); } }
// eski yönetimin taksiti (miras): sezon içinde ya da yazın geçen menajerin bütçesini iki yaz boyunca eksiye düşüremez; kendi aldığının borcu durur. Mali kural cezasının eksisi ertesi yaz silinir
{ const oyna = ({ yol, eski = 0, kendi = 0, ceza = 0, yil = 2 }) => { const S3 = structuredClone(KUR), D3 = S3.D, kar3 = S3.kariyer, [a, b] = D3.ligler.tr.kulupler.slice(4, 6); const y = ['kalan', 'dönen', 'yazın dönen', 'gidip gelen'].includes(yol) ? a : b, K3 = D3.kulupler[y], yaz = (tutar, ad) => { for (const n of [1, 2]) (D3.taksitler ||= []).push({ alici: y, satan: D3.ligler.es.kulupler[0], pid: ad, ad, tutar, sezon: D3.sezon + n, kalan: 3 - n, oran: 0 }); };
    const gec = k => { kar3.basvurular = [{ kulup: k, sonuc: 'teklif' }]; assert.equal(isKabul(S3, k), null); };
    if (y === a && yol !== 'kalan') { yaz(kendi, 'Kendi Alımım'); kendi = 0; if (yol === 'gidip gelen') gec(b); else assert.ok(istifaEt(S3)); yaz(eski, 'Eski Alım'); if (yol !== 'yazın dönen') gec(a); eski = 0; }
    if (eski) yaz(eski, 'Eski Alım'); if (yol === 'içinde') gec(b); if (kendi) yaz(kendi, 'Kendi Alımım');
    const cik = [], posta = [], fark = [];   // fark: aynı dünyanın taksitsiz ve cezasız kopyasına göre (M €)
    for (let i = 0; i < yil; i++) { for (const m of kar3.sezon.maclar) m.benim = false; const oz = sezonSonu(S3), ops = () => ({ yeniKulup: i ? null : yol === 'yazın' ? b : yol === 'yazın dönen' ? a : null, canli: true }); if (!i || !ceza) K3.butce = 0; if (ceza && !i) K3.ffp = { ...(K3.ffp || {}), gecmis: K3.ffp?.gecmis || [], odenecek: ceza };
      const R = structuredClone(S3), KR = R.D.kulupler[y]; R.D.taksitler = (R.D.taksitler || []).filter(t => t.alici !== y); if (KR.ffp) delete KR.ffp.odenecek; delete KR.ffpCeza; KR.butce = 0; yeniSezon(R, structuredClone(oz), ops());
      const { tr } = yeniSezon(S3, oz, ops()); cik.push(K3.butce); fark.push(Math.round((KR.butce - K3.butce) / 1e6)); DILK.en = !!i; yeniSezonTakvim(S3, oz, tr); DILK.en = false; posta.push(kar3.posta.find(p => /taksitleri|instalments/.test(p.baslik))?.metin || ''); kar3.posta = []; }
    assert.equal(kar3.kulup, y); return { cik, posta, fark }; };
  const yakin = (x, B, ad) => assert.ok(x.fark.every((f, i) => Math.abs(f - B[i]) <= 1), `${ad}: ${x.fark} (beklenen ${B})`);
  const y = oyna({ yol: 'yazın', eski: 80e6 }); yakin(y, [0, 0], 'yazın geçen, eski yönetimin taksiti');
  assert.ok(/Senden önceki alımlar.*\n• Eski Alım.*1 taksit kaldı/.test(y.posta[0]) && !y.posta[0].includes('Ödediklerimiz'), y.posta[0]); assert.ok(/before you arrived.*\n• Eski Alım.*last instalment/.test(y.posta[1]) && !y.posta[1].includes('We paid'), y.posta[1]);
  const k = oyna({ yol: 'içinde', eski: 80e6, kendi: 60e6 }); yakin(k, [60, 60], 'sezon içinde geçen: eski yönetimin taksiti kalmaz, kendi aldığının borcu durur');
  assert.ok(/Ödediklerimiz:\n• Kendi Alımım.*\n\nSenden önceki/.test(k.posta[0]), k.posta[0]); assert.ok(/We paid:\n• Kendi Alımım.*last instalment/.test(k.posta[1]), k.posta[1]);
  // gidip aynı kulübe dönen menajerin kendi borcu silinmez; o yokken yapılan alımın taksiti ona yazılmaz
  for (const yol of ['dönen', 'gidip gelen', 'yazın dönen']) { const g = oyna({ yol, eski: 80e6, kendi: 60e6, yil: 1 }); yakin(g, [60], yol); assert.ok(/Ödediklerimiz:\n• Kendi Alımım.*\n\nSenden önceki.*\n• Eski Alım/.test(g.posta[0]), `${yol}: ${g.posta[0]}`); }
  const c = oyna({ yol: 'kalan', ceza: 90e6, kendi: 60e6 }); assert.ok(c.cik[0] < -90e6); yakin(c, [150, Math.round(-(c.cik[0] + 90e6) / 1e6) + 60], 'kulüpte kalan: ceza eksisi ertesi yaz silinir, taksit eksisi devreder'); }
console.log('opsiyon testi tamam ·', al.map(a => `${(bedel / 1e6).toFixed(1)}`)[0], 'M opsiyon');
