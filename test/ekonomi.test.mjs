/* Ekonomi dizgini (4.35): yıldız değeri 450 milyona koşmaz, yapay zekâ kulübünün bütçesi biriken parayla katlanmaz, menajerin biriktirdiği devreder, küçük pazar büyük lig gibi harcamaz. */
import assert from 'node:assert';
import { dunyaUret, degerHesapla, EKO, kulupTaban, ekEsas, kulupGucu } from '../src/core/dunya.js';
import { kulupleriGuncelle, menajerDevri } from '../src/core/evrim.js';
import { surprizGunluk } from '../src/core/surpriz.js';
import { gorusmeTutar, yonetimleGorus } from '../src/core/finans.js';
import { gorus } from '../src/core/camia.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(5, (await import('../src/data/turetilmis.js')).default); assert.equal(EKO, 2);
const dg = (ca, pa = ca, yas = 25, lig = 'en') => degerHesapla({ ca, pa, yas, mevki: 'SF' }, lig);
assert.ok(dg(200) < 330e6 && dg(190) < 290e6 && dg(190, 200, 20) < 300e6, `yıldız tavanı: ${dg(190) / 1e6}`); assert.ok(dg(190) > 230e6, 'rekor yine rekor');
for (let c = 100; c < 200; c += 5) assert.ok(dg(c + 5) > dg(c), 'iyi oyuncu her zaman daha değerli');
assert.ok(Math.abs(dg(150) / dg(140) - Math.exp(0.45)) < 0.02, 'tavanın altında değerler eskisi gibi');
const L = D.ligler.en.kulupler, med = l => { const v = D.ligler[l].kulupler.map(k => D.kulupler[k].butce).sort((a, b) => a - b); return v[v.length >> 1]; }, ilk = med('en');
for (const l of ['tn', 'eg', 'dz', 'za']) assert.ok(med(l) < med('tr') * 0.3, `${l} pazarı küçük: ${med(l) / 1e6}`);
// bütün liglere tek taban: en küçük pazarda da ortanca kulübün bütçesi oynanır düzeyde; on yeni sezonda hiçbir ligde başlangıcın yarısının altına inmez
const kod = Object.keys(D.ligler).filter(l => D.ligler[l].kulupler.length > 9), bas = Object.fromEntries(kod.map(l => [l, med(l)])); assert.ok(kod.length >= 25); for (const l of kod) assert.ok(bas[l] >= 3e6, `${l} başlangıç ${bas[l] / 1e6}`);
{ const D2 = structuredClone(D), m2 = l => { const v = D2.ligler[l].kulupler.map(k => D2.kulupler[k].butce).sort((a, b) => a - b); return v[v.length >> 1]; }; for (let y = 0; y < 10; y++) { for (const K of Object.values(D2.kulupler)) K.butce = 0; kulupleriGuncelle(D2, null, rng(2 + y)); for (const l of kod) assert.ok(m2(l) >= bas[l] / 2, `${l} ${y + 1}. yaz: ${bas[l] / 1e6} → ${m2(l) / 1e6}`); } }
const [a, b] = [L[8], L[9]]; for (const k of L) D.kulupler[k].butce = 400e6;
const s = Object.fromEntries(Object.entries(D.ligler).map(([l, x]) => [l, x.kulupler])); kulupleriGuncelle(D, s, rng(1), a);
assert.ok(med('en') < ilk * 1.4, `biriken 400 milyon bütçeyi katlamaz: ${ilk / 1e6} → ${med('en') / 1e6}`); assert.ok(D.kulupler[a].butce - D.kulupler[b].butce > kulupTaban(D.kulupler[a]) * 0.25, 'menajerin parası devreder');
// menajerin devri: bir yazlık bütçeye kadar %35 (eskisi gibi), üstü %10, toplam en çok yarım yazlık bütçe
assert.equal(menajerDevri(10e6, 10e6), 3.5e6); assert.equal(menajerDevri(20e6, 10e6), 4.5e6); assert.equal(menajerDevri(110e6, 10e6), 5e6); for (let x = 0; x < 20e6; x += 5e6) assert.ok(menajerDevri(x + 5e6, 10e6) > menajerDevri(x, 10e6));
// başkanın eklediği para kasa büyüdükçe büyümez: yıldız transferinde yalnız eksik kalan, yönetim görüşmesinde en çok bir buçuk yazlık bütçenin yüzdesi
{ const D0 = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), id = [...D0.ligler.tr.kulupler].sort((x, y) => kulupGucu(D0, y) - kulupGucu(D0, x))[0], yazlik = kulupTaban(D0.kulupler[id]); let yildiz = 0, yardim = 0;
  const dene = (tarz, kasa, t) => { const D3 = structuredClone(D0), K = D3.kulupler[id]; K.butce = kasa; K.maasButcesi *= 4; K.itibar = 95; K.oyuncular = K.oyuncular.slice(0, 26); (K.camia ||= {}).baskan = { ad: 'Deneme', tarz }; K.alimSezon = 0; D3.pencere = { pencere: 'yaz', bas: '2026-07-01', rezerve: [] };
    const S3 = { D: D3, kariyer: { kulup: id } }; let x = null; for (let g = t * 100; g < t * 100 + 100 && !x; g++) x = surprizGunluk(S3, new Date(Date.UTC(2027, 0, 1 + g)).toISOString().slice(0, 10), () => {});
    return x?.tur !== 'yildiz' ? null : { pid: x.pid, ek: K.butce + K.alimSezon - kasa, bedel: K.alimSezon + (D3.taksitler || []).filter(t => t.alici === id).reduce((s, t) => s + t.tutar / (1 + t.oran) ** (t.sezon - D3.sezon), 0) }; };
  for (const [tarz, oran] of [['populist', 0.5], ['vizyoner', 0.35]]) for (let t = 0; t < 5; t++) { const z = dene(tarz, 400e6, t); if (!z) continue; yildiz++;
    assert.ok(Math.abs(z.ek) < 5, `${tarz}: kasa yeterken ek para yok, ${z.ek / 1e6}`);
    const eksik = Math.round(yazlik * oran * 0.8), y = dene(tarz, Math.round(z.bedel) - eksik, t); assert.ok(y && y.pid === z.pid && Math.abs(y.ek - eksik) < 5e4, `${tarz}: yalnız eksik kalan ${eksik / 1e6}, eklenen ${y?.ek / 1e6}`); yardim++;
    const f = dene(tarz, Math.round(z.bedel - yazlik * oran * 1.2), t); assert.ok(!f || f.pid !== z.pid, 'üst sınırdan çok eksikse alınmaz'); }
  assert.ok(yildiz >= 3 && yardim >= 3, `yıldız ${yildiz}, yardım ${yardim}`);
  const K = D0.kulupler[id]; K.butce = yazlik; const dar = gorusmeTutar(K, 'yukari'); assert.ok(Math.abs(dar - yazlik * 0.3) < 5e5, 'olağan kasada %30'); K.butce = yazlik * 20; assert.equal(ekEsas(K), yazlik * 1.5); assert.equal(gorusmeTutar(K, 'yukari'), 0, 'dolu kasaya ek yok'); assert.ok(gorusmeTutar(K, 'asagi') < dar * 1.6, 'dolu kasada katlanmaz'); }
// Türkiye'nin en güçlü kulübü şampiyon olsa ve kasada 300 milyon biriktirse de yeni sezon bütçesi lig ortancasının 8 katını geçmez; kasası boş kalan da yazlık bütçesini alır
{ const D4 = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), tr = [...D4.ligler.tr.kulupler].sort((x, y) => kulupGucu(D4, y) - kulupGucu(D4, x)), kat = kasa => { const X = structuredClone(D4); X.kulupler[tr[0]].butce = kasa; kulupleriGuncelle(X, { tr }, rng(3), tr[0]); const v = tr.map(k => X.kulupler[k].butce).sort((x, y) => x - y); return X.kulupler[tr[0]].butce / v[v.length >> 1]; };
  const [bos, dolu] = [kat(0), kat(300e6)]; console.log(`ortancanın katı: boş kasa ${bos.toFixed(1)}, 300 milyon ${dolu.toFixed(1)}`); assert.ok(dolu > bos + 1 && dolu < 8, `${bos} → ${dolu}`); assert.ok(bos > 2); }
// bütün ek paralar üst üste istense de (Avrupa katılım parası, hedef görüşmesi, yıldız parası, ek bütçe) yaz bütçesi ortancanın 8 katını geçmez: ayrı ayrı sınırlıyken 13 kata çıkıyordu
{ const D5 = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), tr = [...D5.ligler.tr.kulupler].sort((x, y) => kulupGucu(D5, y) - kulupGucu(D5, x)), K = D5.kulupler[tr[0]]; K.butce = 900e6; kulupleriGuncelle(D5, { tr }, rng(3), K.id);
  const v = tr.map(k => D5.kulupler[k].butce).sort((x, y) => x - y), orta = v[v.length >> 1]; let kabul = 0, ret = 0, en = 0;
  for (const bas of [K.butce + 18.6e6, 20e6]) for (let g = 1; g < 28; g++) { K.butce = bas; const kar = { kulup: K.id, sezon: { tur: 'serbest', yil: 2027, maclar: [], beklenti: { [K.id]: 4 }, ligler: { tr } }, iliski: { yonetim: 95, taraftar: 95, soyunma: 95 } }, S = { D: D5, kariyer: kar };
    if (bas > 100e6) { assert.ok(yonetimleGorus(S, 'yukari').hata); assert.equal(kar.sezon.beklenti[K.id], 4); } else assert.ok(!yonetimleGorus(S, 'yukari').hata);
    for (const [ay, t] of [['07', 'yildiz'], ['08', 'butce']]) { kar.gun = `2027-${ay}-${String(g).padStart(2, '0')}`; const once = K.butce; gorus(S, t); if (K.butce > once) kabul++; else ret++; if (bas > 100e6) assert.equal(K.butce, once, 'dolu kasaya ek yok'); }
    en = Math.max(en, K.butce); }
  console.log(`bütün ek paralarla en çok ${(en / orta).toFixed(1)} kat`); assert.ok(kabul > 5 && en / orta < 8, `${kabul} kabul, ${en / orta} kat`); }
console.log(`ekonomi testi tamam · yıldız ${dg(190) / 1e6} M · ortanca ${ilk / 1e6} → ${med('en') / 1e6} M`);
