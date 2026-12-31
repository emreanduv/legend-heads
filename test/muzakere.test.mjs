// Menajerin transfer ve sözleşme görüşmeleri: kulüp cevabı, sözleşme, dönem dışı anlaşma, uzatma
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as MZ from '../src/core/muzakere.js';
const D = dunyaUret(11, T);
const ben = D.ligler.tr.kulupler.sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a))[0];
const S = { D, kariyer: { kulup: ben, gun: '2026-08-10', sezon: { tur: 'serbest' }, moral: {} } };
const K = D.kulupler[ben]; K.butce = 200e6; K.maasButcesi *= 3;
const say = { kabul: 0, karsi: 0, ret: 0, hata: 0 }, soz = { kabul: 0, karsi: 0, ret: 0, hata: 0 };
const adaylar = D.ligler.es.kulupler.flatMap(id => D.kulupler[id].oyuncular).slice(0, 120).map(id => D.oyuncular[id]);
let alinan = 0;
for (const o of adaylar) {
  const c1 = MZ.teklifYap(S, o.id, Math.round(o.deger * 0.5)); say[c1.tur]++;
  if (c1.tur === 'ret' && !c1.satilmaz && MZ.gorusmeDurumu(S.kariyer, o.id, S.kariyer.gun)) throw new Error('tek retle görüşme kapandı');
  const c2 = MZ.teklifYap(S, o.id, Math.round(o.deger * 2.2)); say[c2.tur]++;
  if (c2.tur === 'kabul') {
    const sart = { maas: Math.round(MZ.istenenMaas(D, o, K) * 1.2), yil: 3, rol: MZ.beklenenRol(D, o, K), ucret: c2.ucret };
    const s = MZ.sozlesmeTeklif(S, o.id, sart); soz[s.tur]++;
    if (s.tur === 'kabul') { alinan++; if (o.kulup !== ben) throw new Error('dönem içinde transfer hemen olmalı'); if (o.sozlesme.bitis !== D.sezon + 3) throw new Error('sözleşme süresi'); }
    if (alinan >= 5) break;
  }
}
console.log('kulüp cevapları', JSON.stringify(say), '· sözleşme', JSON.stringify(soz), '· alınan', alinan);
if (!alinan) throw new Error('hiç transfer olmadı');
// aynı teklif aynı cevabı alır (belirlenimci)
const o2 = D.oyuncular[D.kulupler[D.ligler.it.kulupler[5]].oyuncular[3]];
const a = MZ.teklifYap(S, o2.id, o2.deger * 3), sart = { maas: MZ.istenenMaas(D, o2, K), yil: 2, rol: 'yedek', ucret: a.ucret };
// dönem dışı: anlaşma bekler, dönem açılınca tamamlanır
S.kariyer.gun = '2026-10-15';
if (a.tur === 'kabul') {
  const s = MZ.sozlesmeTeklif(S, o2.id, { ...sart, maas: sart.maas * 1.3 });
  if (s.tur === 'kabul') {
    if (o2.kulup === ben || !s.bekliyor || s.bekliyor !== '2027-01-01') throw new Error('dönem dışı anlaşma beklemeli: ' + s.bekliyor);
    if (MZ.anlasmalariIsle(S, '2026-12-31').length) throw new Error('erken tamamlandı');
    const m = MZ.anlasmalariIsle(S, '2027-01-01');
    if (m.length !== 1 || o2.kulup !== ben) throw new Error('dönem açılınca tamamlanmadı');
    console.log('dönem dışı anlaşma:', m[0].baslik);
  } else console.log('dönem dışı denemesi: oyuncu', s.tur);
}
// kiralık: ilk 11 oyuncusu kiralanmaz
const sat = D.kulupler[D.ligler.de.kulupler[0]], yildiz = sat.oyuncular.map(id => D.oyuncular[id]).sort((x, y) => y.ca - x.ca)[0];
if (MZ.teklifYap(S, yildiz.id, 0, { kiralik: true }).tur !== 'ret') throw new Error('yıldız kiralandı');
// sözleşme uzatma
const benim = K.oyuncular.map(id => D.oyuncular[id]).find(o => !o.kiralik);
benim.sozlesme.bitis = D.sezon + 1;
const u = MZ.uzatmaTeklif(S, benim.id, { maas: Math.round(benim.sozlesme.maas * 1.4), yil: 3 });
console.log('uzatma:', u.tur, u.metin);
if (u.tur === 'kabul' && benim.sozlesme.bitis !== D.sezon + 3) throw new Error('uzatma yazılmadı');
// gözlem: başka ülkedeki oyuncu aralıkla görünür, gerçek değer aralığın içinde; scout raporu bir hafta sonra
const yab = D.oyuncular[D.kulupler[D.ligler.en.kulupler[2]].oyuncular[4]];
if (MZ.bilinir(S, yab)) throw new Error('yabancı oyuncu bilinmemeli');
for (const k of Object.keys(yab.oz)) { const [a, b] = MZ.ozAralik(S, yab, k); if (yab.oz[k] < a || yab.oz[k] > b || a < 1 || b > 20) throw new Error('aralık yanlış ' + k); }
S.kariyer.gun = '2026-09-01';
const g = MZ.gozlemIste(S, yab.id); if (g !== '2026-09-08') throw new Error('gözlem tarihi ' + g);
if (MZ.gozlemleriIsle(S, '2026-09-07').length) throw new Error('erken rapor');
if (MZ.gozlemleriIsle(S, '2026-09-08').length !== 1 || !MZ.bilinir(S, yab)) throw new Error('rapor gelmedi');
// takım konuşması
const IL = await import('../src/core/iliski.js');
const sm = { ev: ben, dep: D.ligler.tr.kulupler.sort((a, b) => kulupGucu(D, a) - kulupGucu(D, b))[0] };
const km = IL.konusmaEtkisi(S.kariyer, D, sm, 'sakin'), kb = IL.konusmaEtkisi(S.kariyer, D, sm, 'motive');
console.log('favori maç konuşması: sakin', km.etki, '· motive', kb.etki);
if (!(km.etki > kb.etki)) throw new Error('favoriyken sakinleştirmek daha iyi olmalı');
// sözleşmeleri menajer yönetiyorsa yenilenmeyen oyuncu bedelsiz ayrılır
const SD = await import('../src/core/sd.js');
const { rng } = await import('../src/core/rng.js');
const biten = K.oyuncular.map(id => D.oyuncular[id]).find(o => !o.kiralik && o.id !== benim.id); biten.sozlesme.bitis = D.sezon;
SD.sozlesmeler(D, rng(3), { kullanici: { kulup: ben, yon: { sozlesme: 'menajer' } }, rapor: [] });
if (biten.kulup === ben) throw new Error('yenilenmeyen oyuncu kadroda kaldı');
// finans: bütçe aktarımı ve yönetimle görüşme
const FN = await import('../src/core/finans.js');
const SZ2 = await import('../src/core/sezon.js');
S.kariyer.sezon = SZ2.serbestKur(D, 'tr', ben, 77); S.kariyer.gun = '2026-07-20';
K.butce = Math.max(K.butce, 2e6);   // aktarım denemesi için yeterli bütçe
const b0 = K.butce, m0 = K.maasButcesi;
if (FN.butceAktar(S, 1e6) || K.butce !== b0 - 1e6 || K.maasButcesi !== m0 + Math.round(1e6 / 52)) throw new Error('aktarım');
const g0 = FN.gorusmeDurumu(S); if (!g0.acik) throw new Error('görüşme açık olmalı');
if (g0.hedef <= 1 && !FN.yonetimleGorus(S, 'yukari').hata) throw new Error('şampiyonluk hedefi yükseltilemez');
const y = FN.yonetimleGorus(S, 'asagi'); if (y.hata || S.kariyer.sezon.beklenti[ben] !== Math.min(g0.n - 3, g0.hedef + 2)) throw new Error('görüşme hedefi');
if (!FN.yonetimleGorus(S, 'yukari').hata) throw new Error('ikinci görüşme engellenmeli');
// eksi bütçede de "arttı" artırır, "azaldı" azaltır
for (const [yon, bek] of [['yukari', -14e6], ['asagi', -25e6]]) { delete S.kariyer.sezon.yonetimGorusme; S.kariyer.sezon.beklenti[ben] = 6; const b = K.butce; K.butce = -20e6; if (FN.yonetimleGorus(S, yon).hata || K.butce !== bek) throw new Error(`eksi bütçe ${yon}: ${K.butce}`); K.butce = b; }
const h = FN.sezonHesap(S); console.log('finans: hafta', h.hafta, 'maaş', h.gider.maas, 'alım', h.gider.alim, 'satış', h.gelir.satis);
// gençler: forma süresi gelişimi hızlandırır; scout keşif raporu
const EV = await import('../src/core/evrim.js');
const genc = Object.values(D.oyuncular).find(o => o.yas <= 19 && o.pa - o.ca >= 25);
const ort = mac => { let t = 0; for (let i = 0; i < 300; i++) { const k = structuredClone(genc); EV.gelisim(k, K, false, rng(1000 + i), mac); t += k.ca - genc.ca; } return t / 300; };
const az = ort(1), cok = ort(30); console.log('genç gelişimi: 1 maç', az.toFixed(1), '· 30 maç', cok.toFixed(1));
if (!(cok > az * 1.4)) throw new Error('forma süresi gelişimi etkilemiyor');
const kr = MZ.kesifRaporu(S, '2026-10-01'); console.log('keşif:', kr ? kr.metin.split('\n').slice(1, 3).join(' | ') : 'yok');
if (kr) { const id = S.kariyer.kesif[0]; if (!MZ.bilinir(S, D.oyuncular[id])) throw new Error('keşfedilen oyuncu bilinmeli'); if (MZ.kesifRaporu(S, '2026-10-02')) throw new Error('ay başı dışında rapor'); }
console.log('görüşme testi tamam');
