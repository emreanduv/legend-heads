/* Bilet fiyatı (G132): fiyat ↑ → doluluk ↓, taraftar tepkisi; maç anındaki fiyat yazılır, fark bütçeye işlenir */
import { dunyaUret } from '../src/core/dunya.js';
import { BILET, biletDurum, biletMac, sezonHesap } from '../src/core/finans.js';
const K0 = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K0), tr = D.ligler.tr.kulupler.map(id => D.kulupler[id]).sort((a, b) => b.itibar - a.itibar);
const buyuk = tr[0], kucuk = tr[tr.length - 1];
const hata = m => { throw new Error(m); };
for (const K of [buyuk, kucuk]) {
  const kar = { kulup: K.id, iliski: { taraftar: 55 } }, L = BILET.map(([k]) => biletDurum(D, K, kar, k));
  for (let i = 1; i < L.length; i++) { if (L[i].fiyat <= L[i - 1].fiyat) hata('fiyat artmıyor'); if (L[i].doluluk > L[i - 1].doluluk) hata('pahalıda doluluk artıyor'); if (L[i].taraftar > L[i - 1].taraftar) hata('pahalıda taraftar daha mutlu'); }
  if (L.some(x => x.seyirci > K.stad.kapasite)) hata('kapasite aşıldı');
  console.log(K.ad, K.itibar, L.map(x => `${x.kademe} ${x.fiyat}€ %${Math.round(x.doluluk * 100)} ${(x.gelir / 1e6).toFixed(2)}M ${x.taraftar}`).join(' | '));
}
{ const kb = { kulup: buyuk.id, iliski: { taraftar: 55 } }, kk = { kulup: kucuk.id, iliski: { taraftar: 55 } };
  const oran = (K, kar) => biletDurum(D, K, kar, 'cok').gelir / biletDurum(D, K, kar, 'normal').gelir;
  if (!(oran(buyuk, kb) > oran(kucuk, kk))) hata('büyük kulüp fiyata daha az duyarlı olmalı'); }
// taraftar nabzı talebi oynatır
{ const a = biletDurum(D, kucuk, { kulup: kucuk.id, iliski: { taraftar: 90 } }), b = biletDurum(D, kucuk, { kulup: kucuk.id, iliski: { taraftar: 20 } }); if (!(a.doluluk > b.doluluk)) hata('nabız talebi etkilemiyor'); }
// maç kaydı: iki maç farklı fiyatla, sezon hesabı o fiyatları korur
{ const K = buyuk, kar = { kulup: K.id, iliski: { taraftar: 55 }, sezon: { yil: D.sezon, maclar: [] } };
  const S = { D, kariyer: kar }, b0 = K.butce;
  const mac = i => ({ id: 'b' + i, ev: K.id, dep: tr[1].id, lig: true, s: [1, 0] });
  kar.bilet = 'cok'; const r1 = biletMac(D, kar, mac(1)); kar.sezon.maclar.push(mac(1));
  kar.bilet = 'halk'; const r2 = biletMac(D, kar, mac(2)); kar.sezon.maclar.push(mac(2));
  if (!(r1.fark > 0 && r2.fark < 0)) hata('fark işareti yanlış');
  if (K.butce !== b0 + r1.fark + r2.fark) hata('bütçeye işlenmedi');
  if (!(kar.iliski.taraftar > 55 - 1.3 - 0.01 && r1.taraftar < 0 && r2.taraftar > 0)) hata('taraftar tepkisi yanlış');
  const h = sezonHesap(S, K.id); if (h.gelir.bilet !== Math.round(r1.B.gelir + r2.B.gelir)) hata(`sezon bilet geliri ${h.gelir.bilet} ≠ ${r1.B.gelir + r2.B.gelir}`);
  if (biletMac(D, kar, { ...mac(3), ev: tr[1].id, dep: K.id })) hata('deplasmanda bilet yazıldı'); }
console.log('bilet testi tamam');
