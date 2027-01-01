/* Diri Kadro (4.38): varsayılan eskisiyle birebir; kulvar ve güvenlik kuralları; kaleci dahil 7-8 değişiklik; diziliş, sakat ve cezalı korunur;
   kondisyonerin isabeti puanına bağlı; gerekçedeki her sayı oyundakiyle aynı. */
import assert from 'node:assert';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { asistanKur, DIZILIS } from '../src/core/taktik.js';
import * as DK from '../src/core/diriKadro.js';
import * as YT from '../src/core/yonetimTarzi.js';
import { T, DILK } from '../src/core/metin.js';
import V from '../src/data/turetilmis.js';
const D = dunyaUret(11, V), LIG = [...D.ligler.tr.kulupler].sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a)); let toplamNot = 0, kisi = 0;
const GUN = '2026-11-20', mac = (x = {}) => ({ id: 'm9', ev: null, dep: LIG[17], zaman: GUN + 'T19:00', ...x });
for (const kid of [LIG[0], LIG[8], LIG[17]]) {
  const K = D.kulupler[kid], O = K.oyuncular.map(i => D.oyuncular[i]), ben = m => ({ ...m, ev: kid });
  O.forEach((o, i) => { o.kondisyon = 100 - (i * 7) % 35; o.moral = 13; o.form = [6 + (i % 5) * 0.4]; }); O[3].sakat = { tur: 'kas', donus: '2027-01-01' }; O[4].ceza = 1;
  const enIyi = asistanKur(O, '4-3-3').ilk11, rap = { n: enIyi.map(id => [0, id, 7]), k: [], d: [] }, kar = { kulup: kid, gun: GUN, sezon: { kulup: kid, mac: {}, maclar: [['a', '11-11'], ['b', '11-14'], ['c', '11-17']].map(([id, g]) => ({ id, ev: kid, dep: LIG[5], zaman: `2026-${g}T19:00`, s: [1, 0], rap })) } };
  const gecerli = R => { assert.equal(R.dizilis, '4-3-3'); assert.equal(R.ilk11.length, 11); assert.equal(new Set([...R.ilk11, ...R.yedek]).size, R.ilk11.length + R.yedek.length); assert.equal(D.oyuncular[R.ilk11[DIZILIS['4-3-3'].findIndex(y => y[0] === 'KL')]].mevki, 'KL');
    for (const id of [...R.ilk11, ...R.yedek]) assert(id && !D.oyuncular[id].sakat && !(D.oyuncular[id].ceza > 0), 'oynayamaz');
    for (const n of R.notlar) { const o = D.oyuncular[n.o]; toplamNot++; assert(!R.ilk11.includes(n.o) && enIyi.includes(n.o), 'not, kulübedeki as oyuncu için'); const k = n.metin.match(/%(\d+)/); if (k) assert.equal(+k[1], Math.round(o.kondisyon), n.metin);
      const y = n.metin.match(/son (\d+) günde (\d+) maç/); if (y) assert.deepEqual([+y[1], +y[2]], [9, 3], n.metin); const f = n.metin.match(/ortalaması (\d),(\d)/); if (f) assert.equal(`${f[1]}.${f[2]}`, o.form[0].toFixed(1)); assert(!/undefined|NaN/.test(n.metin)); } return R; };
  /* varsayılan birebir eski */
  const eski = asistanKur(O, '4-3-3', undefined, { gunluk: true, yardimci: K.ekip?.yardimci }), yeni = gecerli(DK.kadroKur(D, kar, '4-3-3', ben(mac()))); assert.deepEqual([yeni.ilk11, yeni.yedek], [eski.ilk11, eski.yedek], 'ayar yokken kadro aynı');
  DK.kadroKur(D, kar, '4-3-3', ben(mac()), { tur: 'yedek' });   // maç sayacı ilk okumada kurulur (sure.js)
  const once = JSON.stringify(kar), fark = R => R.ilk11.filter(id => !yeni.ilk11.includes(id)).length;
  /* yedek ağırlıklı */
  const Y = gecerli(DK.kadroKur(D, kar, '4-3-3', ben(mac()), { tur: 'yedek' })), kl = id => D.oyuncular[id].mevki === 'KL', klY = Y.ilk11.find(kl), sagKl = O.filter(o => o.mevki === 'KL' && !o.sakat && !(o.ceza > 0)).length;
  console.log(kid, 'yedek', fark(Y), 'dengeli', fark(DK.kadroKur(D, kar, '4-3-3', ben(mac()), { tur: 'dengeli' })), 'kadro', O.length); assert(fark(Y) >= (O.length >= 24 ? 7 : 5) && fark(Y) <= 8, 'yedek ağırlıklı değişiklik ' + fark(Y)); if (sagKl > 1) assert.notEqual(klY, yeni.ilk11.find(kl), 'kaleci de dinlenir');
  { const L = DK.notSatirlari(D, Y.notlar); assert(L.length && L.length <= Y.notlar.length && L.filter(x => /yedekler ağırlıkta/.test(x)).length <= 1); for (const n of Y.notlar) assert(L.some(x => x.includes(D.oyuncular[n.o].soyad || D.oyuncular[n.o].ad)), 'her dinlenen yazılır'); }
  assert(Y.yedek.some(id => enIyi.includes(id)), 'kulübede as oyuncu da var');
  const B = gecerli(DK.kadroKur(D, kar, '4-3-3', ben(mac()), { tur: 'dengeli' })); assert(fark(B) <= 6); assert.equal(JSON.stringify(kar), once, 'kurmak kaydı değiştirmez');
  kar.diri = { kim: 'kond' }; gecerli(DK.kadroKur(D, kar, '4-3-3', ben(mac()))); delete kar.diri; delete O[3].sakat; delete O[4].ceza; kisi++;
}
/* kulvar ve güvenlik */
{ const kid = LIG[8], kar = { kulup: kid }, k = m => { const x = DK.karar(D, kar, { id: 'm9', ev: kid, dep: LIG[17], ...m }); return x.v + '/' + x.neden; };
  assert.deepEqual([{}, { kupa: 'tr-k' }, { kupa: 'ucl' }, { kupa: 'lib' }, { kupa: 'kik' }].map(DK.kulvar), ['lig', 'milli', 'avrupa', 'avrupa', 'super']); assert.equal(DK.kulvar(null), 'hazirlik');
  assert.equal(k({}), 'as/kulvar'); for (const x of ['milli', 'avrupa', 'super']) assert(DK.diriYaz(kar, x, 'yedek')); assert(!DK.diriYaz(kar, 'milli', 'yok') && !DK.diriYaz(kar, 'yok', 'as'));
  assert.equal(k({ kupa: 'tr-k', asama: 'r32' }), 'yedek/kulvar'); assert.equal(k({ kupa: 'tr-k', asama: 'ceyrek' }), 'as/cf'); assert.equal(k({ kupa: 'kik', asama: 'ceyrek' }), 'yedek/kulvar'); assert.equal(k({ kupa: 'kik', asama: 'final' }), 'as/cf');
  assert.equal(k({ kupa: 'tr-k', asama: 'r32', dep: LIG[0] }), 'dengeli/guclu'); DK.diriYaz(kar, 'guclu', false); assert.equal(k({ kupa: 'tr-k', asama: 'r32', dep: LIG[0] }), 'yedek/kulvar'); DK.diriYaz(kar, 'cf', false); assert.equal(k({ kupa: 'tr-k', asama: 'yari' }), 'yedek/kulvar');
  kar.diri.mac = { id: 'm9', v: 'dengeli' }; assert.equal(k({}), 'dengeli/mac'); assert.equal(k({ id: 'm10' }), 'as/kulvar', 'yalnız o maç'); }
/* kondisyonerin isabeti puanına bağlı ve aynı gün değişmez */
{ const O = Object.values(D.oyuncular).slice(0, 2000), hata = p => O.reduce((t, o) => t + Math.abs(DK.tahmin({ id: o.id, kondisyon: 70 }, p, GUN) - 70), 0) / O.length; assert.equal(hata(20), 0); assert(hata(15) > 1 && hata(10) > hata(15) * 1.7 && hata(3) > hata(10)); assert.equal(DK.tahmin(O[0], 8, GUN), DK.tahmin(O[0], 8, GUN)); }
/* Yönetim tarzı satırı aynı kaydı kullanır; hazırlık varsayılanı eskisi gibi */
{ const S = { D, kariyer: { kulup: LIG[3], otoKadro: true } }; YT.isYaz(S, 'kadro', 'kond'); assert.equal(YT.isAl(S, 'kadro'), 'kond'); assert(S.kariyer.otoKadro); YT.isYaz(S, 'kadro', 'ben'); assert(!S.kariyer.otoKadro); YT.isYaz(S, 'kadro', 'yrd'); assert.equal(YT.isAl(S, 'kadro'), 'yrd');
  const H = { n: { a: 3, b: 0 } }, L = [{ id: 'a', ca: 120 }, { id: 'b', ca: 90 }]; assert.equal([...L].sort(DK.hazSira({}, H))[0].id, 'b'); assert.equal([...L].sort(DK.hazSira({ diri: { kulvar: { hazirlik: 'as' } } }, H))[0].id, 'a'); }
assert(toplamNot > 10); console.log('diri kadro testi tamam ·', toplamNot, 'gerekçe ·', kisi, 'kulüp');
