/* Kulüp finansı ve yönetimle görüşme (klasik menajerlik düzeni).
   - Sezon hesapları: bilet ve yayın gelirleri, kupa ödülleri, transfer satışları; maaşlar ve transfer alımları.
     Satışlar ve ödüller transfer bütçesine işlenir (oyunun bütçe düzeniyle aynı); bilet ve yayın gelirleri maaşları karşılar.
   - Bütçe aktarımı: transfer bütçesinden maaş bütçesine (ya da tersi), yıllık karşılık 52 hafta.
   - Sezon öncesi yönetimle görüşme: hedefi yükselt (daha çok bütçe) ya da düşür (daha az bütçe); sezon başına bir kez, ilk lig maçına kadar. */
import { kanun } from './duzen.js';
import { LIG_ITIBAR, LIG_DEGER, yuvarla, ligItibar, EKO, GELIR_ORAN, ekEsas, ekYer } from './dunya.js';
import { clamp } from './rng.js';
import { T, paraYazi } from './metin.js';

const kadro = (D, K) => K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
const lk2 = lk => String(lk).slice(0, 2);

/* sezon sayaçları (transfer ve ödül akışı) yeni sezonda sıfırlanır */
export function sayacSifirla(D) { for (const K of Object.values(D.kulupler)) { delete K.cezaSezon; delete K.seyircisizSezon; delete K.satisSezon; delete K.alimSezon; delete K.odulSezon; delete K.primSezon; delete K.satisKarSezon; delete K.biletGelirSezon; delete K.biletMacSezon; } }

/* bilet fiyatı (G132): menajer kulübünün iç saha bilet kademesi. Talep fiyatla düşer; büyük kulübün taraftarı fiyata daha az duyarlı
   (esneklik 1,3 − itibar/150: itibar 100 → 0,63, itibar 40 → 1,03). Stat dolunca talep fazlası satılamaz; taraftar nabzı talebi biraz oynatır.
   Her iç saha maçında: gelir maç anındaki fiyatla yazılır, normal fiyata göre farkı transfer bütçesine işlenir, taraftar fiyata tepki verir. */
export const BILET = [['halk', 0.6], ['ucuz', 0.8], ['normal', 1], ['yuksek', 1.25], ['cok', 1.5]];
export const biletAd = k => ({ halk: T('Halk bileti', 'Fan price'), ucuz: T('İndirimli', 'Discounted'), normal: T('Normal', 'Standard'), yuksek: T('Yüksek', 'High'), cok: T('Çok yüksek', 'Premium') })[k] || k;
const biletCarpan = k => (BILET.find(b => b[0] === k) || BILET[2])[1];
function biletTemel(D, K) {
  const dg = LIG_DEGER[lk2(K.lig)] ?? 0.5, kn = kanun(D, K);
  const talep = 0.5 + K.itibar / 220 + kn.seyirciK;
  const fiyat = Math.round((10 + K.itibar * 0.45) * (0.5 + dg * 0.6) * (EKO === 2 ? 1 + Math.max(0, K.itibar - 80) / 40 : 1));   // ekonomi 2: büyük kulüpte loca ve kombine primi (gerçek: Galatasaray maç başı ~2,3 milyon €, Arsenal ~5 milyon €)
  return { talep, fiyat };
}
export function biletDurum(D, K, kar = null, kademe = null) {
  const { talep, fiyat: temel } = biletTemel(D, K);
  const benim = kar && kar.kulup === K.id, k = kademe || (benim && kar.bilet) || 'normal', c = biletCarpan(k);
  const nabiz = benim ? ((kar.iliski?.taraftar ?? 55) - 55) / 300 : 0;   // taraftar %85 → +0,1 talep, %25 → −0,1
  const esnek = clamp(1.3 - (K.itibar || 0) / 150, 0.55, 1.15);
  const doluluk = clamp((talep + (c === 1 ? 0 : nabiz)) * Math.pow(c, -esnek) + (c === 1 ? nabiz : 0), c === 1 ? 0.45 : 0.15, 0.99);
  const fiyat = Math.round(temel * c), seyirci = Math.round(K.stad.kapasite * doluluk);
  const taraftar = Math.round((1 - c) * 2.5 * 10) / 10 + (doluluk < 0.55 ? -0.5 : 0);   // maç başına taraftar nabzı: halk bileti +1, çok yüksek −1,25; yarısı boş tribün −0,5
  return { kademe: k, carpan: c, temel, fiyat, doluluk, seyirci, gelir: seyirci * fiyat, taraftar };
}
/* iç saha maçı oynandı: geliri yaz, farkı bütçeye işle, taraftar tepkisi. Dönüş: {fark, taraftar} */
export function biletMac(D, kar, m) {
  const K = D.kulupler[kar.kulup]; if (!K || m.ev !== K.id || m.notr || m.milli) return null;
  const B = biletDurum(D, K, kar), N = biletDurum(D, K, kar, 'normal');
  K.biletGelirSezon = (K.biletGelirSezon || 0) + B.gelir; K.biletMacSezon = (K.biletMacSezon || 0) + 1;
  const fark = B.gelir - N.gelir; if (fark) K.butce += fark;
  const I = kar.iliski; if (I && B.taraftar) I.taraftar = clamp(I.taraftar + B.taraftar, 0, 100);
  return { fark, taraftar: B.taraftar, B };
}

/* bu sezonun hesabı (bugüne kadar) */
export function sezonHesap(S, kid) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, K = D.kulupler[kid ?? kar.kulup];
  const it = LIG_ITIBAR[lk2(K.lig)] ?? 0.6, dg = LIG_DEGER[lk2(K.lig)] ?? 0.5;
  const oynanan = (sz?.maclar || []).filter(m => m.s && (m.ev === K.id || m.dep === K.id));
  const ev = oynanan.filter(m => m.ev === K.id && !m.notr);
  const kn = kanun(D, K);
  const Bd = biletDurum(D, K, kar), doluluk = Bd.doluluk, fiyat = Bd.fiyat, macGelir = K.stad.kapasite * doluluk * fiyat;
  const yazN = Math.min(K.biletMacSezon || 0, ev.length), yazG = K.biletGelirSezon || 0;   // G132: oynanan maçlar o günkü fiyatla yazıldı
  const bilet = Math.round(Math.max(0, yazG + (ev.length - yazN) * macGelir - (K.seyircisizSezon || 0) * (yazN ? yazG / yazN : macGelir)));
  const ligMac = oynanan.filter(m => m.lig && !m.kupa).length;
  const ligToplam = Math.max(1, (sz?.maclar || []).filter(m => m.lig && !m.kupa && (m.ev === K.id || m.dep === K.id)).length);
  const yayin = Math.round(kn.yayinK * yayinSezon(D, K) * ligMac / ligToplam);
  const basla = sz ? `${sz.yil}-07-01` : null, gun = kar.gun || basla;
  const hafta = basla ? Math.max(0, Math.round((Date.parse(gun) - Date.parse(basla)) / 6048e5)) : 0;
  const haftalik = kadro(D, K).filter(o => !(o.kiralik && o.kulup !== K.id)).reduce((s, o) => s + (o.sozlesme?.maas || 0), 0);   // kiralık giden oyuncunun maaşını alan kulüp öder
  const maas = haftalik * Math.min(52, hafta);
  const ticari = Math.round(ticariSezon(D, K, bilet / Math.max(1, ev.length) * Math.max(1, Math.round(ligToplam / 2))) * ligMac / ligToplam);
  const gelir = { bilet, yayin, ticari, odul: K.odulSezon || 0, satis: K.satisSezon || 0 };
  const gider = { maas, prim: K.primSezon || 0, alim: K.alimSezon || 0, ceza: K.cezaSezon || 0 };
  const top = o => Object.values(o).reduce((a, b) => a + b, 0);
  const evTop = Math.max(1, Math.round(ligToplam / 2)), biletTam = Math.round(evTop * K.stad.kapasite * doluluk * fiyat);
  const tam = biletTam + Math.round(kn.yayinK * yayinSezon(D, K)) + Math.round(ticariSezon(D, K, biletTam));   // sezonun tamamında beklenen (bilet + yayın + ticari)
  return { gelir, gider, net: top(gelir) - top(gider), ev: ev.length, doluluk, fiyat, haftalik, hafta, ilerleme: ligMac / ligToplam, tam };
}

/* sezonluk yayın geliri: üst liglerde gerçek 2025-26 dağıtımına göre (ligin en çok ve en az alan kulübü arasında, kulübün
   ligdeki itibar sırasıyla). Kaynaklar: TFF dağıtımı (CNBC-e, Mayıs 2026: şampiyon 885,6 milyon TL ≈ 16,6 milyon €, en düşük
   228,8 milyon TL); Premier League (şampiyon £177,4 milyon, küme düşen ~160 milyon € TV + paraşüt), LaLiga (şampiyon ~155 milyon €),
   Bundesliga (şampiyon ~83,4 milyon €), Serie A (şampiyon 80–100 milyon €), Ligue 1 (yeni dönemde şampiyon ~12–30 milyon €).
   Alt sınırlar ve diğer ligler tahmindir; 2. ligler ve tabloda olmayan ligler eski formülle (lig itibarı). */
const YAYIN = { en: [205e6, 130e6], es: [155e6, 45e6], it: [90e6, 28e6], de: [83e6, 30e6], fr: [30e6, 6e6], tr: [16.6e6, 4.3e6] };
export function yayinSezon(D, K) {
  const Y = YAYIN[K.lig];
  if (!Y) return 70e6 * ligItibar(K.lig) ** 3 * (0.6 + K.itibar / 250);
  const L = (D.ligler[K.lig]?.kulupler || []).map(id => D.kulupler[id]).filter(Boolean).sort((a, b) => (b.itibar ?? 0) - (a.itibar ?? 0));
  const i = Math.max(0, L.findIndex(x => x.id === K.id)), n = Math.max(2, L.length);
  const t = Math.pow(i / (n - 1), 0.7);                       // üstler arasında fark daha büyük
  return Y[0] - (Y[0] - Y[1]) * t;
}

/* ticari gelir (sponsorluk, forma, ürün): ekonomi 2'de kulübün gerçek maaş/gelir oranından türer (UEFA: Süper Lig %88, Premier League
   ~%68, Bundesliga %55…). Kulübün sezon başı maaş hedefi K.maas0 / oran = toplam gelir; bilet ve yayın dışındaki kısım ticari. */
export function ticariSezon(D, K, biletSezon = 0) {
  if (EKO !== 2 || !K.maas0) return 0;
  const oran = GELIR_ORAN[String(K.lig).slice(0, 2)] ?? 0.7;
  return Math.max(K.maas0 * 0.05, K.maas0 / oran - yayinSezon(D, K) - biletSezon);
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

/* yönetimle görüşme: 'yukari' (hedef 2 sıra yukarı, bütçe +%30) · 'asagi' (hedef 2 sıra aşağı, bütçe −%25).
   Yüzde, kasadaki paranın en çok bir buçuk yazlık bütçelik bölümünden hesaplanır; düğmede tutar yazar */
export const gorusmeTutar = (K, yon) => { const t = (K.butce > 0 ? ekEsas(K) : -K.butce) * (yon === 'yukari' ? 0.3 : 0.25); return yuvarla(yon === 'yukari' ? Math.min(t, ekYer(K)) : t); };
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
  const h = g.hedef ?? Math.ceil(g.n / 2), tutar = gorusmeTutar(K, yon);
  if (yon === 'yukari') {
    if (h <= 1) return { hata: T('Hedef zaten şampiyonluk.', 'The target is already the title.') };
    if (tutar < 1e5) return { hata: ekYer(K) < 1e5 ? T('Kasada bu yaz için yeterince para var; yönetim ek bütçe vermiyor.', 'There is already enough money for this summer; the board will not add to the budget.') : T('Yönetim şu an bu görüşmede ek bütçe vermiyor.', 'The board is not offering any extra budget in these talks right now.') };
    sz.beklenti[K.id] = Math.max(1, h - 2); K.butce += tutar; K.maasButcesi = yuvarla(K.maasButcesi * 1.05);
  } else if (yon === 'asagi') {
    sz.beklenti[K.id] = Math.min(g.n - 3, h + 2); K.butce -= tutar;
  } else return { hata: '?' };
  sz.yonetimGorusme = yon;
  return { metin: yon === 'yukari'
    ? T(`Yönetim kabul etti: hedef ${sz.beklenti[K.id]}. sıra, transfer bütçesi ${paraYazi(tutar)}, maaş bütçesi %5 arttı. Sezon sonunda bu hedefle değerlendirileceksin.`, `The board agreed: target ${sz.beklenti[K.id]}th place; transfer budget up ${paraYazi(tutar)}, wage budget up 5%. You will be judged against this target.`)
    : T(`Yönetim kabul etti: hedef ${sz.beklenti[K.id]}. sıra, transfer bütçesi ${paraYazi(tutar)} azaldı.`, `The board agreed: target ${sz.beklenti[K.id]}th place; transfer budget cut by ${paraYazi(tutar)}.`) };
}
