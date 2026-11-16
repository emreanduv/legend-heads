/* Kulüp finansı ve yönetimle görüşme (klasik menajerlik düzeni).
   - Sezon hesapları: bilet ve yayın gelirleri, kupa ödülleri, transfer satışları; maaşlar ve transfer alımları.
     Satışlar ve ödüller transfer bütçesine işlenir (oyunun bütçe düzeniyle aynı); bilet ve yayın gelirleri maaşları karşılar.
   - Bütçe aktarımı: transfer bütçesinden maaş bütçesine (ya da tersi), yıllık karşılık 52 hafta.
   - Sezon öncesi yönetimle görüşme: hedefi yükselt (daha çok bütçe) ya da düşür (daha az bütçe); sezon başına bir kez, ilk lig maçına kadar. */
import { kanun } from './duzen.js';
import { LIG_ITIBAR, LIG_DEGER, yuvarla } from './dunya.js';
import { clamp } from './rng.js';
import { T } from './metin.js';

const kadro = (D, K) => K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
const lk2 = lk => String(lk).slice(0, 2);

/* sezon sayaçları (transfer ve ödül akışı) yeni sezonda sıfırlanır */
export function sayacSifirla(D) { for (const K of Object.values(D.kulupler)) { delete K.cezaSezon; delete K.seyircisizSezon; delete K.satisSezon; delete K.alimSezon; delete K.odulSezon; delete K.primSezon; } }

/* bu sezonun hesabı (bugüne kadar) */
export function sezonHesap(S) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, K = D.kulupler[kar.kulup];
  const it = LIG_ITIBAR[lk2(K.lig)] ?? 0.6, dg = LIG_DEGER[lk2(K.lig)] ?? 0.5;
  const oynanan = (sz?.maclar || []).filter(m => m.s && (m.ev === K.id || m.dep === K.id));
  const ev = oynanan.filter(m => m.ev === K.id && !m.notr);
  const kn = kanun(D, K);
  const doluluk = clamp(0.5 + K.itibar / 220 + kn.seyirciK, 0.45, 0.99);
  const fiyat = Math.round((10 + K.itibar * 0.45) * (0.5 + dg * 0.6));
  const bilet = Math.round(Math.max(0, ev.length - (K.seyircisizSezon || 0)) * K.stad.kapasite * doluluk * fiyat);
  const ligMac = oynanan.filter(m => m.lig && !m.kupa).length;
  const ligToplam = Math.max(1, (sz?.maclar || []).filter(m => m.lig && !m.kupa && (m.ev === K.id || m.dep === K.id)).length);
  const yayin = Math.round(kn.yayinK * 70e6 * it ** 3 * (0.6 + K.itibar / 250) * ligMac / ligToplam);
  const basla = sz ? `${sz.yil}-07-01` : null, gun = kar.gun || basla;
  const hafta = basla ? Math.max(0, Math.round((Date.parse(gun) - Date.parse(basla)) / 6048e5)) : 0;
  const haftalik = kadro(D, K).reduce((s, o) => s + (o.sozlesme?.maas || 0), 0);
  const maas = haftalik * Math.min(52, hafta);
  const gelir = { bilet, yayin, odul: K.odulSezon || 0, satis: K.satisSezon || 0 };
  const gider = { maas, prim: K.primSezon || 0, alim: K.alimSezon || 0, ceza: K.cezaSezon || 0 };
  const top = o => Object.values(o).reduce((a, b) => a + b, 0);
  return { gelir, gider, net: top(gelir) - top(gider), ev: ev.length, doluluk, fiyat, haftalik, hafta };
}

/* bütçe aktarımı: miktar (euro) transferden maaşa (+) ya da maaştan transfere (−) */
export function butceAktar(S, miktar) {
  const D = S.D, K = D.kulupler[S.kariyer.kulup];
  const haftalik = Math.round(Math.abs(miktar) / 52);
  if (miktar > 0) {
    if (K.butce < miktar) return T('Transfer bütçesi yetmiyor.', 'Not enough transfer budget.');
    K.butce -= miktar; K.maasButcesi += haftalik; return null;
  }
  const odenen = kadro(D, K).reduce((s, o) => s + (o.sozlesme?.maas || 0), 0);
  if (K.maasButcesi - haftalik < odenen) return T('Maaş bütçesi ödenen maaşların altına inemez.', 'The wage budget cannot drop below the wages you pay.');
  K.maasButcesi -= haftalik; K.butce += Math.abs(miktar); return null;
}

/* yönetimle görüşme: 'yukari' (hedef 2 sıra yukarı, bütçe +%30) · 'asagi' (hedef 2 sıra aşağı, bütçe −%25) */
export function gorusmeDurumu(S) {
  const kar = S.kariyer, sz = kar.sezon, K = S.D.kulupler[kar.kulup];
  if (!sz || sz.tur !== 'serbest' || kar.issiz) return { acik: false };
  if (sz.yonetimGorusme) return { acik: false, yapildi: sz.yonetimGorusme };
  const ligBasladi = sz.maclar.some(m => m.lig === K.lig && m.s);
  return { acik: !ligBasladi, hedef: sz.beklenti?.[K.id], n: sz.ligler?.[K.lig]?.length || 18 };
}
export function yonetimleGorus(S, yon) {
  const kar = S.kariyer, sz = kar.sezon, K = S.D.kulupler[kar.kulup], g = gorusmeDurumu(S);
  if (!g.acik) return { hata: T('Bu sezon yönetimle bütçe görüşmesi artık yapılamaz.', 'Budget talks with the board are no longer possible this season.') };
  const h = g.hedef ?? Math.ceil(g.n / 2);
  if (yon === 'yukari') {
    if (h <= 1) return { hata: T('Hedef zaten şampiyonluk.', 'The target is already the title.') };
    sz.beklenti[K.id] = Math.max(1, h - 2); K.butce = yuvarla(K.butce * 1.3); K.maasButcesi = yuvarla(K.maasButcesi * 1.05);
  } else if (yon === 'asagi') {
    sz.beklenti[K.id] = Math.min(g.n - 3, h + 2); K.butce = yuvarla(K.butce * 0.75);
  } else return { hata: '?' };
  sz.yonetimGorusme = yon;
  return { metin: yon === 'yukari'
    ? T(`Yönetim kabul etti: hedef ${sz.beklenti[K.id]}. sıra, transfer bütçesi %30, maaş bütçesi %5 arttı. Sezon sonunda bu hedefle değerlendirileceksin.`, `The board agreed: target ${sz.beklenti[K.id]}th place; transfer budget up 30%, wage budget up 5%. You will be judged against this target.`)
    : T(`Yönetim kabul etti: hedef ${sz.beklenti[K.id]}. sıra, transfer bütçesi %25 azaldı.`, `The board agreed: target ${sz.beklenti[K.id]}th place; transfer budget cut by 25%.`) };
}
