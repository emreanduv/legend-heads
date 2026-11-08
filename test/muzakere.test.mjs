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
console.log('görüşme testi tamam');
