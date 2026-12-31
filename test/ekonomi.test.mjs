/* Ekonomi dizgini (4.35): yıldız değeri 450 milyona koşmaz, yapay zekâ kulübünün bütçesi biriken parayla katlanmaz, menajerin biriktirdiği devreder, küçük pazar büyük lig gibi harcamaz. */
import assert from 'node:assert';
import { dunyaUret, degerHesapla, EKO, kulupTaban, ekEsas, kulupGucu } from '../src/core/dunya.js';
import { kulupleriGuncelle, menajerDevri } from '../src/core/evrim.js';
import { surprizGunluk, hediyeGerek, hediyeYazlar } from '../src/core/surpriz.js';
import { taksitOde, taksitBorcu } from '../src/core/sd.js';
import { ffpCezaDogar, ffpHesap } from '../src/core/ffp.js';
import { kuralDurumu, kapsamOf } from '../src/core/kural.js';
import * as SZ from '../src/core/sezon.js';
import { kupalariKur } from '../src/core/kupa.js';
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
{ const D0 = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), id = [...D0.ligler.tr.kulupler].sort((x, y) => kulupGucu(D0, y) - kulupGucu(D0, x))[0], yazlik = kulupTaban(D0.kulupler[id]); let yildiz = 0, yardim = 0, agir = 0;
  const dene = (tarz, kasa, t) => { const D3 = structuredClone(D0), K = D3.kulupler[id]; K.butce = kasa; K.maasButcesi *= 4; K.itibar = 95; K.oyuncular = K.oyuncular.slice(0, 26); (K.camia ||= {}).baskan = { ad: 'Deneme', tarz }; K.alimSezon = 0; D3.pencere = { pencere: 'yaz', bas: '2026-07-01', rezerve: [] };
    const S3 = { D: D3, kariyer: { kulup: id } }; let x = null; for (let g = t * 100; g < t * 100 + 100 && !x; g++) x = surprizGunluk(S3, new Date(Date.UTC(2027, 0, 1 + g)).toISOString().slice(0, 10), () => {});
    return x?.tur !== 'yildiz' ? null : { pid: x.pid, maas: D3.oyuncular[x.pid].sozlesme.maas, ek: K.butce + K.alimSezon - kasa, bedel: K.alimSezon + (D3.taksitler || []).filter(t => t.alici === id).reduce((s, t) => s + t.tutar / (1 + t.oran) ** (t.sezon - D3.sezon), 0) }; };
  for (const [tarz, oran] of [['populist', 0.5], ['vizyoner', 0.35]]) for (let t = 0; t < 5; t++) { const z = dene(tarz, 400e6, t); if (!z) continue; yildiz++;
    assert.ok(Math.abs(z.ek) < 5, `${tarz}: kasa yeterken ek para yok, ${z.ek / 1e6}`);
    const K1 = structuredClone(D0.kulupler[id]); K1.itibar = 95; const gerek = hediyeGerek(D0, K1, Math.round(z.bedel / 5e4) * 5e4, z.maas, 3), eksik = Math.round(yazlik * oran * 0.8), kasa = gerek - eksik;
    const y = dene(tarz, kasa, t), sonra = hediyeYazlar(D0, K1, gerek, z.bedel, 3);   // sonraki yazları kaldırmayan pahalı yıldız hiç alınmaz
    if (sonra) { assert.ok(y && y.pid === z.pid && Math.abs(y.ek - eksik) < 2e5, `${tarz}: yalnız eksik kalan ${eksik / 1e6}, eklenen ${y?.ek / 1e6}`); yardim++; } else { assert.ok(!y || y.pid !== z.pid, 'sonraki yaz eksiye düşürecek yıldız alınmaz'); agir++; }
    const f = dene(tarz, Math.round(gerek - yazlik * oran * 1.2), t); assert.ok(!f || f.pid !== z.pid, 'üst sınırdan çok eksikse alınmaz'); }
  assert.ok(yildiz >= 3 && yardim + agir >= 3, `yıldız ${yildiz}, yardım ${yardim}, ağır ${agir}`); console.log(`hediye: ${yildiz} yıldız, ${yardim} ek kaynakla, ${agir} sonraki yaz yüzünden yok`);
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
// iki yaz üst üste 300 milyonluk satış (yarısı ertesi yaza taksitli): satış parası o sezon menajerde kalır, üçüncü yaz kuraldan sonra kasa ortancanın en çok 8 katı
{ const D6 = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), tr = [...D6.ligler.tr.kulupler].sort((x, y) => kulupGucu(D6, y) - kulupGucu(D6, x)), K = D6.kulupler[tr[0]], kat = [];
  for (let y = 0; y < 3; y++) { D6.sezon++; taksitOde(D6); kulupleriGuncelle(D6, { tr }, rng(3 + y), K.id); const v = tr.map(k => D6.kulupler[k].butce).sort((x, z) => x - z); kat.push(K.butce / v[v.length >> 1]);
    if (y < 2) { K.butce += 150e6; (D6.taksitler ||= []).push({ alici: D6.ligler.en.kulupler[0], satan: K.id, pid: 'x', ad: 'x', tutar: 150e6, sezon: D6.sezon + 1, kalan: 1, oran: 0 }); } }
  console.log(`iki yaz büyük satış: ${kat.map(x => x.toFixed(1)).join(' → ')} kat`); assert.ok(kat[2] > 2 && Math.max(...kat) <= 8, `${kat}`); }
// Rize, kış: kasada 175 milyon, 105 milyon bekleyen taksit. Hediye yıldız borca sokmaz: borç yokken gelen sürpriz borç varken ancak karşılanabiliyorsa gelir, izleyen yazlarda kasa eksiye düşmez
{ const D7 = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), id = D7.ligler.tr.kulupler.find(k => /Rize/.test(D7.kulupler[k].ad)), tr = D7.ligler.tr.kulupler; let borclu = 0, borcsuz = 0; assert.ok(id);
  const kos = (kasa, borc, t) => { const X = structuredClone(D7), K = X.kulupler[id]; K.butce = kasa; K.maasButcesi *= 6; K.itibar = 95; K.guc = 9; const yb = kapsamOf(X, K); let n = 0; K.oyuncular = K.oyuncular.filter(p => !yb(X.oyuncular[p]) || n++ < 8);   // on yıl şampiyon olmuş Rize, yabancıda yer var
    (K.camia ||= {}).baskan = { ad: 'Deneme', tarz: 'populist' }; X.pencere = { pencere: 'kis', bas: '2027-01-02', rezerve: [] };
    X.taksitler = borc ? [{ alici: id, satan: tr[0], pid: 'x', ad: 'x', tutar: borc, sezon: X.sezon + 1, kalan: 1, oran: 0 }] : [];
    let x = null; for (let g = t * 60; g < t * 60 + 60 && !x; g++) x = surprizGunluk({ D: X, kariyer: { kulup: id } }, new Date(Date.UTC(2027, 0, 3 + g)).toISOString().slice(0, 10), () => {});
    if (x) { const o = X.oyuncular[x.pid]; if (o.defter) assert.ok(K.butce - taksitBorcu(X, id) - o.sozlesme.maas * 52 > 0, 'bütün taksitler ve maaş düşülünce pay kalır'); const d = kuralDurumu(X, K); if (d) assert.ok(d.sayi <= d.sinir && !K.oyuncular.some(p => X.oyuncular[p].kadroDisi && !D7.oyuncular[p].kadroDisi), 'hediye kimseyi listeden çıkarmaz'); }
    for (let y = 0; y < 4; y++) { X.sezon++; taksitOde(X); assert.ok(K.butce >= 0, `${y + 1}. yaz kasa ${K.butce / 1e6}`); kulupleriGuncelle(X, { tr: [...tr.filter(k => k !== id), id] }, rng(4 + y), id); }
    return x?.tur === 'yildiz'; };
  for (let t = 0; t < 8; t++) { borcsuz += kos(600e6, 0, t); borclu += kos(175e6, 105e6, t); } console.log(`Rize: borçsuz ${borcsuz}/8 yıldız, 105 milyon borçla ${borclu}/8`); assert.ok(borcsuz >= 3 && borclu === 0); }
// finansal kural: sınırın altındaki kulüpte alım sınırı aştırıyorsa yapılmaz; üç yıllık zarar da sayılır
{ const D8 = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), id = [...D8.ligler.en.kulupler].sort((x, y) => kulupGucu(D8, y) - kulupGucu(D8, x))[0], K = D8.kulupler[id], kar = { kulup: id, sezon: SZ.serbestKur(D8, 'en', id, 99) }; kupalariKur(kar.sezon, D8, { r: rng(5) });
  const S8 = { D: D8, kariyer: kar }, h = ffpHesap(S8, K), bos = 0.7 * (h.gelir + h.satisKar) - h.kadroMaliyet; assert.ok(bos > 0);
  assert.equal(ffpCezaDogar(S8, K, bos * 4 * 0.9, 0, 4), false); assert.equal(ffpCezaDogar(S8, K, bos * 4 * 1.1, 0, 4), true); assert.equal(ffpCezaDogar(S8, K, 0, bos / 52 * 1.1, 4), true);
  K.ffp = { gecmis: [{ yil: kar.sezon.yil - 1, sonuc: -90e6 - h.sonuc }], ihlal: [] }; assert.equal(ffpCezaDogar(S8, K, 1e6, 0, 4), true, 'üç yıllık zarar'); }
// hediye: bekleyen borç bire bir sayılır, başkan en çok yazlık bütçenin yarısını (popülist) ekler; sınırın bir tık altında aynı oyuncu alınmaz
{ const D9 = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), id = D9.ligler.tr.kulupler.find(k => /Rize/.test(D9.kulupler[k].ad)); let n = 0;
  const hazir = (kasa, borc) => { const X = structuredClone(D9), K = X.kulupler[id]; K.butce = kasa; K.maasButcesi *= 6; K.itibar = 95; K.guc = 9; const yb = kapsamOf(X, K); let a = 0; K.oyuncular = K.oyuncular.filter(p => !yb(X.oyuncular[p]) || a++ < 8); (K.camia ||= {}).baskan = { ad: 'Deneme', tarz: 'populist' }; X.pencere = { pencere: 'yaz', bas: '2026-07-01', rezerve: [] };
    X.taksitler = borc ? [{ alici: id, satan: D9.ligler.tr.kulupler[0], pid: 'x', ad: 'x', tutar: borc, sezon: X.sezon + 1, kalan: 1, oran: 0 }] : []; return [X, K]; };
  const kos = (kasa, borc, t) => { const [X, K] = hazir(kasa, borc); let x = null; for (let g = t * 60; g < t * 60 + 60 && !x; g++) x = surprizGunluk({ D: X, kariyer: { kulup: id } }, new Date(Date.UTC(2026, 6, 2 + g)).toISOString().slice(0, 10), () => {}); return x && { ...x, bedel: X.oyuncular[x.pid].defter?.bedel || 0, maas: X.oyuncular[x.pid].sozlesme.maas, ek: K.butce + K.alimSezon - kasa }; };
  for (let t = 0; t < 8; t++) { const z = kos(900e6, 0, t); if (z?.tur !== 'yildiz') continue; const [X0, K0] = hazir(0, 0), [X1, K1] = hazir(0, 30e6), ust = Math.round(kulupTaban(K0) * 0.5 / 1e5) * 1e5, g0 = hediyeGerek(X0, K0, z.bedel, z.maas, 3), g1 = hediyeGerek(X1, K1, z.bedel, z.maas, 3); assert.equal(g1 - g0, 30e6, 'bekleyen borç bire bir');
    if (!hediyeYazlar(X1, K1, g1, z.bedel, 3)) continue; n++;
    const y = kos(g1 - ust, 30e6, t); assert.ok(y?.pid === z.pid && Math.abs(y.ek - ust) < 5, `üst sınırda alınır, ek ${y?.ek / 1e6}`);
    assert.notEqual(kos(g1 - ust - 1e4, 30e6, t)?.pid, z.pid, 'üst sınırın altında alınmaz'); assert.equal(kos(g1 - ust - 1e4, 0, t)?.pid, z.pid, 'borç yoksa aynı kasa yeter'); }
  assert.ok(n >= 2, `sınır ${n} kez denendi`); }
// küçük 2. lig: kasası boş her kulüp başkandan ek bütçe isteyebilir; kasası dolu olan isteyemez. Hedef düğmesi 0 paraya hedef yükseltmez
{ const { altLigKur } = await import('../src/core/altlig.js'), DA = dunyaUret(5, (await import('../src/data/turetilmis.js')).default); altLigKur(DA); const L2 = Object.values(DA.kulupler).filter(K => DA.ligler[K.lig]).sort((x, y) => kulupTaban(x) - kulupTaban(y)); let verdi = 0; assert.ok(kulupTaban(L2[0]) < 2e5);
  const kur = K => ({ D: DA, kariyer: { kulup: K.id, gun: '2027-08-01', sezon: { tur: 'serbest', yil: 2027, maclar: [], beklenti: { [K.id]: 6 }, ligler: { [K.lig]: DA.ligler[K.lig].kulupler } }, iliski: { yonetim: 95, taraftar: 95, soyunma: 95 } } });
  for (const K of L2) { K.butce = 0; const m = gorus(kur(K), 'butce'); assert.ok(m && !/önce onu|Önce onu/.test(m.metin), `${K.ad}: ${m?.metin}`); if (m.ok) { verdi++; assert.ok(K.butce >= 5e4 && K.butce <= kulupTaban(K) * 2.1, `${K.ad} ${K.butce}`); }
    K.butce = kulupTaban(K) * 2; const S = kur(K); assert.ok(/Önce onu/.test(gorus(S, 'butce').metin)); }
  assert.ok(verdi > 100, `${verdi}`);
  for (const K of [L2[0], L2[L2.length - 1]]) for (const b of [0, 1000, -1000, -40e6]) { K.butce = b; const S = kur(K), h = yonetimleGorus(S, 'yukari'), art = K.butce - b; assert.equal(!!h.hata, art === 0); assert.equal(S.kariyer.sezon.beklenti[K.id], art ? 4 : 6); assert.equal(S.kariyer.sezon.yonetimGorusme, art ? 'yukari' : undefined); } }
console.log(`ekonomi testi tamam · yıldız ${dg(190) / 1e6} M · ortanca ${ilk / 1e6} → ${med('en') / 1e6} M`);
