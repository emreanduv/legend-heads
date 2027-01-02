/* Menajerin kendi transfer görüşmeleri — klasik menajerlik düzeni:
   teklif → kulübün cevabı (kabul / karşı teklif / ret / satılık değil) → oyuncuyla sözleşme görüşmesi (maaş, süre, rol) → transfer.
   Transfer dönemleri: menajerin ülkesinin gerçek takvimi (data/pencereler.js). Dönem dışında anlaşılan transfer, dönem açıldığı gün tamamlanır.
   Kendi oyuncuna sözleşme uzatma; sözleşmesinin son yılındaki oyuncu yenilemezse sezon sonunda bedelsiz ayrılır.
   Sonuçlar belirlenimcidir (aynı teklif aynı cevabı alır): kayıt yükleyip yeniden denemek işe yaramaz.
   Sportif direktör yerinde durur: menajer isterse transferleri ona bırakır (temsilci), isterse kendisi yürütür. */
import { uyum } from './taktik.js';
import { pencereTarih, pencereAcikMi } from '../data/pencereler.js';
import { istenenUcret, gelmeIhtimali, transferEt, ilkTaksit, kiraMaasi } from './sd.js';
import { maasHesapla, yuvarla, ligItibar } from './dunya.js';
import { OZELLIK } from '../data/ozellikler.js';
import { kurallariUygula, adayKurali } from './kural.js';
import { akademiEngeli } from './akademi.js';
import { numaraVer, haber } from './evrim.js';
import { hash, clamp } from './rng.js';
import { raporYaz } from './scout.js';
import { opsiyonSart } from './opsiyon.js';
import { T, A, paraYazi } from './metin.js';

export const ROLLER = [['yildiz', 'Takımın yıldızı'], ['ilk11', 'İlk 11 oyuncusu'], ['rotasyon', 'Rotasyon oyuncusu'], ['yedek', 'Yedek'], ['genc', 'Gelecek vaat eden genç']];
const ROL_SIRA = { yildiz: 0, ilk11: 1, rotasyon: 2, yedek: 3, genc: 3 };
const kadro = (D, K) => K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
const ilk11 = (D, K) => new Set(kadro(D, K).sort((a, b) => b.ca - a.ca).slice(0, 11).map(o => o.id));
const maasToplam = (D, K) => kadro(D, K).reduce((s, o) => s + (o.sozlesme?.maas || 0), 0);

/* ---------- transfer dönemleri ---------- */
export function pencereAcik(gun) { return pencereAcikMi(gun); }   // menajerin ülkesinin gerçek takvimi (data/pencereler.js)
export function sonrakiPencere(gun) {
  const y = +String(gun).slice(0, 4), md = String(gun).slice(5, 10);
  if (pencereAcik(gun)) return gun;
  return [pencereTarih('kis', y - 1), pencereTarih('yaz', y), pencereTarih('kis', y)].find(p => p.bas > gun)?.bas || `${y + 1}-01-01`;
}

/* oyuncunun yeni kulüpte bekleyeceği rol (kadrodaki sırasına göre) */
export function beklenenRol(D, o, K) {
  const L = kadro(D, K).filter(x => x.id !== o.id && x.mevki !== 'KL' === (o.mevki !== 'KL')).map(x => x.ca).sort((a, b) => b - a);
  const sira = L.filter(c => c > o.ca).length, ust = o.mevki === 'KL' ? [0, 1, 2] : [2, 10, 16];
  if (o.yas <= 21 && o.pa - o.ca >= 15 && sira > ust[1]) return 'genc';
  return sira <= ust[0] ? 'yildiz' : sira <= ust[1] ? 'ilk11' : sira <= ust[2] ? 'rotasyon' : 'yedek';
}
export function istenenMaas(D, o, K) { return Math.max(maasHesapla(o, K), Math.round((o.sozlesme?.maas || 0) * (o.kulup ? 1.1 : 0.9))); }

/* görüşme kaydı: aynı oyuncu için üç geri çevrilen tekliften sonra kulüp iki hafta masaya oturmaz */
function kayit(kar, pid) { kar.muzakere ||= {}; return (kar.muzakere[pid] ||= { ret: 0, kapali: null, anlasma: null }); }
export function gorusmeDurumu(kar, pid, gun) { const k = kar.muzakere?.[pid]; return k?.kapali && k.kapali > gun ? k.kapali : null; }

/* ---------- 1) kulübe teklif ---------- */
export function teklifYap(S, pid, ucret, { kiralik = false, taksit = 1 } = {}) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], K = D.kulupler[kar.kulup];
  if (!o || o.kulup === K.id) return { tur: 'hata', metin: T('Bu oyuncu zaten senin.', 'This player is already yours.') };
  const k = kayit(kar, pid), kapali = gorusmeDurumu(kar, pid, kar.gun);
  if (kapali) return { tur: 'ret', metin: T(`Kulübü artık bu oyuncu için görüşmek istemiyor. ${kapali.slice(8)}.${kapali.slice(5, 7)} sonrasında yeniden dene.`, `His club no longer wants to discuss this player. Try again after ${kapali}.`) };
  const ak = akademiEngeli(S.D, o, K, T); if (ak) return { tur: 'ret', metin: ak };   // Akademi modu: serbest ve yurt dışındaki oyuncu da
  if (o.kiralik) return { tur: 'ret', metin: T('Oyuncu başka bir kulüpten kiralık oynuyor; şu an transferi mümkün değil.', 'The player is on loan from another club and cannot be signed now.') };
  if (!o.kulup) {                                                      // serbest ya da yurt dışında: bonservis yok / yurt dışı kulübüyle anlaşma
    if (o.durum === 'serbest') return { tur: 'kabul', ucret: 0, kiralik: false, metin: T('Oyuncu serbest: bonservis bedeli yok. Sözleşme görüşmesine geçebilirsin.', 'The player is a free agent: no transfer fee. You can open contract talks.') };
  }
  const kr = adayKurali(D, K, o); if (!kr.ok) return { tur: 'ret', metin: kr.neden };
  const istenen = istenenUcret(D, o);
  if (kiralik) {
    const satan = o.kulup ? D.kulupler[o.kulup] : null;
    if (!satan) return { tur: 'ret', metin: T('Yurt dışındaki kulübü oyuncuyu kiralamıyor.', 'His club abroad will not loan him out.') };
    if (ilk11(D, satan).has(o.id)) return { tur: 'ret', metin: T(`${satan.ad} ilk 11 oyuncusunu kiralık vermiyor.`, `${A(satan.ad)} will not loan out a first-team regular.`) };
    if (satan.oyuncular.length <= 20) return { tur: 'ret', metin: T(`${satan.ad} kadrosu dar olduğu için kiralık vermiyor.`, `${A(satan.ad)} has too small a squad to loan players out.`) };
    return { tur: 'kabul', ucret: 0, kiralik: true, opsiyon: opsiyonSart(D, o), metin: T(`${satan.ad} sezon sonuna kadar kiralamayı kabul etti; maaşını sen ödeyeceksin.`, `${A(satan.ad)} agreed to a season-long loan; you will pay his wages.`) };
  }
  if (ilkTaksit(ucret, taksit) > K.butce) return { tur: 'hata', metin: taksit > 1 ? T('Transfer bütçen bu teklifin peşinatına yetmiyor.', 'Your transfer budget does not cover the down payment.') : T('Transfer bütçen bu teklife yetmiyor; taksitli ödemeyi dene.', 'Your transfer budget does not cover this bid; try paying in instalments.') };
  const satan = o.kulup ? D.kulupler[o.kulup] : null;
  const cevap = (() => {
    if (satan) {
      const yildiz = ilk11(D, satan).has(o.id);
      if (yildiz && satan.lig.slice(0, 2) === K.lig.slice(0, 2) && satan.itibar > K.itibar * 1.1 && ucret < istenen * 1.8)
        return { tur: 'ret', satilmaz: true, metin: T(`${satan.ad}: "Yıldızımızı ligdeki bir rakibe satmayız." Satılık değil.`, `${A(satan.ad)}: "We do not sell our star to a league rival." Not for sale.`) };
      if (satan.oyuncular.length <= 18) return { tur: 'ret', metin: T(`${satan.ad} kadrosu dar olduğu için oyuncu satmıyor.`, `${A(satan.ad)} will not sell with such a small squad.`) };
    }
    if (ucret >= istenen) return { tur: 'kabul', ucret, taksit, metin: T(`${satan ? satan.ad : 'Kulübü'} ${para(ucret)} teklifini kabul etti. Şimdi oyuncuyla sözleşme görüş.`, `${satan ? A(satan.ad) : 'His club'} accepted your ${para(ucret)} bid. Now agree personal terms.`) };
    if (ucret >= istenen * 0.75) return { tur: 'karsi', ucret: istenen, metin: T(`${satan ? satan.ad : 'Kulübü'} teklifi yetersiz buldu; ${para(istenen)} istiyor.`, `${satan ? A(satan.ad) : 'His club'} turned the bid down and wants ${para(istenen)}.`) };
    return { tur: 'ret', metin: T(`${satan ? satan.ad : 'Kulübü'} teklifi görüşmeye bile değer bulmadı.`, `${satan ? A(satan.ad) : 'His club'} did not consider the bid worth discussing.`) };
  })();
  if (cevap.tur !== 'kabul') { k.ret++; if (k.ret >= 3) { k.kapali = gunSonra(kar.gun, 14); k.ret = 0; } }
  else k.ret = 0;
  return cevap;
}

/* ---------- 2) oyuncuyla sözleşme ---------- */
/* sözleşme maddeleri (FM'deki gibi): imza parası (bir kez, transfer bütçesinden), serbest kalma bedeli (değerin katı;
   düşük madde oyuncuyu ikna eder ama başka kulübün kapıyı çalmasını kolaylaştırır), maç primi (maaşın yüzdesi, oynadığı her resmî maçta).
   Dönen: isteklilik artışı ve imza parası */
export const SK_SEC = [[0, 'Yok'], [1.5, '1,5× değer'], [2.5, '2,5× değer'], [4, '4× değer']];
export const PRIM_SEC = [[0, 'Yok'], [0.05, 'Maaşın %5'], [0.1, '%10'], [0.2, '%20']];
export function maddeEtkisi(o, { imza = 0, sk = 0, prim = 0 }, maas) {
  const k = o.kisilik || {}; let p = 0;
  p += Math.min(0.12, imza / Math.max(1, maas * 52) * 0.6);
  if (sk) p += sk <= 1.5 ? 0.08 : sk <= 2.5 ? 0.04 : 0.01; else if ((k.hir ?? 11) >= 14) p -= 0.03;   // hırslı oyuncu kapının açık kalmasını ister
  p += Math.min(0.08, prim * 0.45);
  return p;
}
const maddeler = (o, sk, prim) => ({ ...(sk ? { sk: yuvarla(o.deger * sk) } : {}), ...(prim ? { prim } : {}) });
export function sozlesmeTeklif(S, pid, { maas, yil, rol, ucret = 0, kiralik = false, imza = 0, sk = 0, prim = 0, taksit = 1, opsiyon = false }) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], K = D.kulupler[kar.kulup];
  const ak = akademiEngeli(S.D, o, K, T); if (ak) return { tur: 'hata', metin: ak };
  const ops = kiralik && opsiyon ? opsiyonSart(D, o) : null;
  if (ops && ops.bedel == null) return { tur: 'hata', metin: ops.neden };
  if (ops && K.butce < ops.kira) return { tur: 'hata', metin: T('Transfer bütçen kiralama bedeline yetmiyor.', 'Your transfer budget does not cover the loan fee.') };
  const ister = istenenMaas(D, o, K), bekl = beklenenRol(D, o, K);
  if (!kiralik && maasToplam(D, K) + maas > K.maasButcesi * 1.1) return { tur: 'hata', metin: T('Maaş bütçen bu sözleşmeye yetmiyor.', 'Your wage budget does not cover this contract.') };
  // isteklilik: kulübün çekiciliği (itibar, forma şansı, karakter) + maaş + rol
  let p = gelmeIhtimali(D, o, K);
  p += clamp((maas / ister - 1) * 0.9, -0.4, 0.25);
  const rf = ROL_SIRA[bekl] - ROL_SIRA[rol];                            // verilen rol beklenenden yüksekse artı
  p += rf > 0 ? 0.08 * rf : rf < 0 ? 0.15 * rf : 0;
  if (o.yas >= 30) p += (yil <= 2 ? 0.05 : -0.06 * (yil - 2)); else if (o.yas <= 23 && yil >= 4) p += 0.04;
  if (kiralik) p += 0.1; else p += maddeEtkisi(o, { imza, sk, prim }, maas);
  if (!kiralik && imza && K.butce < ilkTaksit(ucret, taksit) + imza) return { tur: 'hata', metin: T('Bütçen bonservis ve imza parasına yetmiyor.', 'Your budget does not cover the fee plus the signing-on fee.') };
  const zar = (hash(`${pid}|${K.id}|${D.sezon}`) % 1000) / 1000 * 0.16 - 0.08;   // oyuncuya özgü sabit sapma
  p += zar;
  if (p >= 0.55) {
    const sonuc = tamamla(S, pid, { maas, yil, rol, ucret, taksit, kiralik, ...(kiralik ? (ops ? { opsiyon: ops.bedel, kira: ops.kira } : {}) : { imza, ...maddeler(o, sk, prim) }) });
    return { tur: 'kabul', ...sonuc };
  }
  if (p >= 0.38) {
    const yeni = yuvarla(Math.max(maas * 1.1, ister * (1 + (0.55 - p))));
    return { tur: 'karsi', maas: yeni, metin: T(`Menajeri ${para(yeni)}/hafta ve ${rolAd(rf < 0 ? bekl : rol)} rolü isterse imzalayacağını söylüyor.`, `His agent says he will sign for ${para(yeni)} a week and the ${rolAd(rf < 0 ? bekl : rol)} role.`) };
  }
  return { tur: 'ret', metin: T('Oyuncu kulübüne gelmek istemiyor.', 'The player does not want to join your club.') };
}
const adi = o => [o.ad, o.soyad].filter(Boolean).join(' ');
const rolAd = r => (ROLLER.find(x => x[0] === r) || ['', r])[1];

/* anlaşma: dönem açıksa hemen, değilse dönem açıldığında */
function tamamla(S, pid, sart) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid];
  const ne = sonrakiPencere(kar.gun);
  if (ne !== kar.gun && !pencereAcik(kar.gun)) {
    (kar.anlasmalar ||= []).push({ pid, ...sart, kulup: o.kulup || null, gun: ne });
    return { metin: T(`Anlaşma tamam! ${adi(o)}, transfer dönemi açıldığında (${ne.slice(8)}.${ne.slice(5, 7)}.${ne.slice(0, 4)}) kadrona katılacak.`, `Deal done! ${adi(o)} will join when the window opens (${ne}).`), bekliyor: ne };
  }
  uygula(S, { pid, ...sart, kulup: o.kulup || null });
  return { metin: T(`${adi(o)} imzayı attı ve kadrona katıldı!`, `${adi(o)} has signed and joined your squad!`) };
}
function uygula(S, a) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[a.pid], K = D.kulupler[kar.kulup];
  if (!o || (o.kulup || null) !== (a.kulup || null)) return T(`${o ? `${adi(o)}` : 'Oyuncu'} bu arada başka bir kulübe gitti; anlaşma bozuldu.`, `${o ? `${adi(o)}` : 'The player'} moved elsewhere in the meantime; the deal collapsed.`);
  if (a.kiralik) {
    const sahip = D.kulupler[o.kulup];
    if (a.kira) {
      if (K.butce < a.kira) return T('Bütçe artık kiralama bedeline yetmiyor; anlaşma bozuldu.', 'The budget no longer covers the loan fee; the deal collapsed.');
      K.butce -= a.kira; K.alimSezon = (K.alimSezon || 0) + a.kira; sahip.butce += a.kira; sahip.satisSezon = (sahip.satisSezon || 0) + a.kira;
    }
    sahip.oyuncular = sahip.oyuncular.filter(x => x !== o.id); kurallariUygula(D, sahip);
    K.oyuncular.push(o.id); o.kulup = K.id; o.kiralik = { sahip: sahip.id, numara: o.numara, donus: D.sezon + 1, ...(a.opsiyon != null ? { opsiyon: a.opsiyon } : {}) }; kiraMaasi(o, a.maas);
    numaraVer(D, K, o); kurallariUygula(D, K);
    haber(D, { tur: 'transfer', d: pencereAdi(kar.gun), kiralik: true, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: sahip.id, to: K.id, ucret: 0 });
  } else {
    const pes = ilkTaksit(a.ucret, a.taksit || 1);
    if (K.butce < pes) return T('Bütçe artık yetmiyor; anlaşma bozuldu.', 'The budget no longer covers it; the deal collapsed.');
    if (K.butce < pes + (a.imza || 0)) return T('Bütçe artık yetmiyor; anlaşma bozuldu.', 'The budget no longer covers it; the deal collapsed.');
    transferEt(D, o, K, a.ucret, a.maas, { pencere: pencereAdi(kar.gun), taksit: a.taksit || 1 });
    if (a.imza) { K.butce -= a.imza; K.alimSezon = (K.alimSezon || 0) + a.imza; }
    o.sozlesme = { bitis: D.sezon + a.yil, maas: a.maas, ...(a.sk ? { sk: a.sk } : {}), ...(a.prim ? { prim: a.prim } : {}) };
  }
  if (a.rol === 'yildiz' || a.rol === 'ilk11') (kar.soz ||= {})[o.id] = { gun: kar.gun, kalan: 8, oynadi: 0 };   // forma sözü tutulmazsa morali bozulur
  if (kar.muzakere) delete kar.muzakere[o.id];
  return null;
}
const pencereAdi = gun => String(gun).slice(5, 7) === '01' ? 'kis' : 'yaz';

/* günlük: zamanı gelen anlaşmaları tamamla → posta mesajları */
export function anlasmalariIsle(S, gun) {
  const kar = S.kariyer, L = kar.anlasmalar || [], cik = [];
  if (!L.length) return cik;
  kar.anlasmalar = L.filter(a => {
    if (a.gun > gun) return true;
    const o = S.D.oyuncular[a.pid], hata = uygula(S, a);
    cik.push(hata ? { onem: 2, baslik: T('Transfer bozuldu', 'Transfer collapsed'), metin: hata }
      : { onem: 2, baslik: T(`${adi(o)} kadronda`, `${adi(o)} has joined`), metin: T(`Transfer dönemi açıldı; ${adi(o)} ${a.kiralik ? 'kiralık olarak ' : ''}kadrona katıldı.`, `The window has opened; ${adi(o)} joined your squad${a.kiralik ? ' on loan' : ''}.`) });
    return false;
  });
  return cik;
}

/* ---------- kendi oyuncuna sözleşme uzatma ---------- */
export function uzatmaTeklif(S, pid, { maas, yil, imza = 0, sk = 0, prim = 0 }) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], K = D.kulupler[kar.kulup];
  if (!o || o.kulup !== K.id || o.kiralik) return { tur: 'hata', metin: T('Bu oyuncuyla sözleşme görüşemezsin.', 'You cannot negotiate with this player.') };
  const k = kayit(kar, pid), kapali = gorusmeDurumu(kar, pid, kar.gun);
  if (kapali) return { tur: 'ret', metin: T('Oyuncu bir süre sözleşme konuşmak istemiyor.', 'The player does not want to talk about a contract for a while.') };
  const ister = Math.max(maasHesapla(o, K), Math.round(o.sozlesme.maas * 1.08));
  const kalan = o.sozlesme.bitis - D.sezon;
  if (kalan >= 3 && maas < ister * 1.15) return { tur: 'ret', metin: T('Sözleşmesinin bitmesine daha çok var; şimdilik yeni sözleşme istemiyor.', 'His contract still has years to run; he does not want a new deal yet.') };
  const moral = kar.moral?.[pid] ?? 12;
  let p = 0.5 + (moral - 12) / 30 + clamp((maas / ister - 1) * 0.9, -0.4, 0.25) + (K.itibar - 50) / 120;
  p -= ((o.kisilik?.sad ?? 11) - 11) / 50;                              // sadakati düşük oyuncu zorlar
  if (o.yas >= 30) p += yil <= 2 ? 0.05 : -0.06 * (yil - 2);
  p += (hash(`${pid}|uzat|${D.sezon}`) % 1000) / 1000 * 0.16 - 0.08;
  p += maddeEtkisi(o, { imza, sk, prim }, maas);
  if (imza && K.butce < imza) return { tur: 'hata', metin: T('Transfer bütçen imza parasına yetmiyor.', 'Your transfer budget does not cover the signing-on fee.') };
  if (p >= 0.55) { if (imza) { K.butce -= imza; K.alimSezon = (K.alimSezon || 0) + imza; } o.sozlesme = { bitis: D.sezon + yil, maas, ...maddeler(o, sk, prim) }; k.ret = 0; return { tur: 'kabul', metin: T(`${o.soyad} yeni sözleşmeyi imzaladı: ${D.sezon + yil} yazına kadar, haftalık ${para(maas)}.`, `${o.soyad} signed the new contract: until summer ${D.sezon + yil}, ${para(maas)} a week.`) }; }
  k.ret++; if (k.ret >= 3) { k.kapali = gunSonra(kar.gun, 21); k.ret = 0; }
  if (p >= 0.38) { const yeni = yuvarla(Math.max(maas * 1.08, ister * (1 + (0.55 - p)))); return { tur: 'karsi', maas: yeni, metin: T(`Menajeri haftalık ${para(yeni)} istiyor.`, `His agent wants ${para(yeni)} a week.`) }; }
  return { tur: 'ret', metin: T('Oyuncu teklifini geri çevirdi.', 'The player turned your offer down.') };
}

/* ---------- yardımcılar ---------- */
function gunSonra(g, n) { return new Date(Date.parse(g + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
export const para = v => paraYazi(Math.round(v || 0));

/* ---------- gözlem (klasik menajerlikteki scout raporu) ----------
   Kendi ülkendeki ligler ve kendi kadron bilinir; başka ülkedeki oyuncunun özellikleri scout gönderilene kadar
   aralık olarak görünür (scout ne kadar iyiyse aralık o kadar dar). Rapor bir hafta sürer. */
/* bilgi yüzdesi (FM'deki gibi): kendi kadron ve scout raporu %100; kendi ülkenin ligleri iyi bilinir; başka ülkelerde
   büyük ligler ve tanınmış oyuncular daha çok bilinir; scout ekibi ne kadar iyiyse bilgi o kadar geniştir. */
export function bilgiYuzde(S, o) {
  const kar = S.kariyer; if (!kar || !o) return 100;
  if (o.kulup === kar.kulup || kar.gozlem?.[o.id]) return 100;
  const D = S.D, benim = D.kulupler[kar.kulup]?.lig?.slice(0, 2), lig = o.kulup ? D.kulupler[o.kulup]?.lig : null;
  if (lig && lig.slice(0, 2) === benim) return 80;
  const sc = D.kulupler[kar.kulup]?.ekip?.scout ?? 8;
  return clamp(Math.round(8 + sc * 1.6 + (lig ? ligItibar(lig) * 22 : 0) + Math.max(0, o.ca - 120) * 0.25), 5, 70);
}
export function bilinir(S, o) { return bilgiYuzde(S, o) >= 80; }
export function belirsizlik(S, o) {
  const sc = S.D.kulupler[S.kariyer.kulup]?.ekip?.scout ?? 8, b = o ? bilgiYuzde(S, o) : 40;
  return clamp(Math.round((22 - sc) / 4 + (60 - b) / 25), 1, 6);
}
/* scout raporu: artılar, eksiler, kadrodaki yeri ve öneri (imza at / izlemeye devam / unut) */
export function scoutRaporu(S, o) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar?.kulup]; if (!K || !o || o.kulup === kar.kulup) return null;
  const kl = o.mevki === 'KL', gr = kl ? ['kaleci', 'zihinsel', 'fiziksel'] : ['teknik', 'zihinsel', 'fiziksel'];
  const L = gr.flatMap(g => OZELLIK[g]).map(([k, ad]) => [ad, o.oz[k] ?? 10]).sort((a, b) => b[1] - a[1]);
  const ayni = K.oyuncular.map(id => D.oyuncular[id]).filter(x => x && (x.mevki === o.mevki || uyum(x, o.mevki) >= 0.85)).map(x => x.ca * (x.mevki === o.mevki ? 1 : uyum(x, o.mevki))).sort((a, b) => b - a);   // o mevkide oynayabilenler
  const ilk = ayni[0] ?? 0, ikinci = ayni[1] ?? 0;
  const yer = o.ca >= ilk + 3 ? 'ilk' : o.ca >= ikinci ? 'rotasyon' : 'yedek', umut = o.yas <= 21 && o.pa >= ilk + 6;
  const pahali = o.deger > K.butce * 1.15, oneri = (yer === 'ilk' || umut) && !pahali ? 'imza' : yer === 'yedek' && !umut ? 'unut' : 'izle';
  return { oneri, yer, umut, pahali, arti: L.slice(0, 3), eksi: L.slice(-2).reverse(), deger: o.deger };
}
export const ONERI = { imza: ['✅', 'İmza at', 'Sign him'], izle: ['👀', 'İzlemeye devam', 'Keep watching'], unut: ['✖️', 'Unut', 'Forget him'] };
export function raporMetni(S, o, R) {
  const yer = { ilk: T('ilk 11\'imize hemen girer', 'would walk into our first XI'), rotasyon: T('rotasyonda süre alır', 'would be a rotation option'), yedek: T('bizde yedek kalır', 'would be a backup for us') }[R.yer];
  return T(`Öneri: ${ONERI[R.oneri][0]} ${ONERI[R.oneri][1]}\n\nArtıları: ${R.arti.map(([a, v]) => `${a} (${v})`).join(', ')}\nEksileri: ${R.eksi.map(([a, v]) => `${a} (${v})`).join(', ')}\n\n${adi(o)} ${yer}.${R.umut ? ' Genç ve potansiyeli yüksek; yıllar içinde takımın yıldızı olabilir.' : ''}${R.pahali ? ' Ancak bonservisi bütçemizin üstünde.' : ''}`,
    `Recommendation: ${ONERI[R.oneri][0]} ${ONERI[R.oneri][2]}\n\nStrengths: ${R.arti.map(([a, v]) => `${A(a)} (${v})`).join(', ')}\nWeaknesses: ${R.eksi.map(([a, v]) => `${A(a)} (${v})`).join(', ')}\n\n${adi(o)} ${yer}.${R.umut ? ' He is young with high potential and could become our star.' : ''}${R.pahali ? ' His fee is above our budget, though.' : ''}`);
}
/* özelliğin görünen aralığı: gerçek değer aralığın içinde, yeri oyuncuya özgü sabit */
export function ozAralik(S, o, k) {
  const v = o.oz[k], w = belirsizlik(S, o), kay = hash(`${o.id}|${k}`) % (w + 1);
  let lo = v - kay, hi = lo + w;
  if (lo < 1) { hi += 1 - lo; lo = 1; } if (hi > 20) { lo -= hi - 20; hi = 20; }
  return [Math.max(1, lo), hi];
}
export function gozlemIste(S, pid) {
  const kar = S.kariyer; kar.gozlemIstek ||= {};
  if (kar.gozlem?.[pid] || kar.gozlemIstek[pid]) return false;
  if (Object.keys(kar.gozlemIstek).length >= 5) return null;                        // aynı anda en çok 5 görev
  kar.gozlemIstek[pid] = gunSonra(kar.gun, 7);
  return kar.gozlemIstek[pid];
}
export function gozlemleriIsle(S, gun) {
  const kar = S.kariyer, cik = [];
  for (const [pid, g] of Object.entries(kar.gozlemIstek || {})) {
    if (g > gun) continue;
    delete kar.gozlemIstek[pid];
    const o = S.D.oyuncular[pid]; if (!o) continue;
    (kar.gozlem ||= {})[pid] = gun;
    const R = scoutRaporu(S, o);
    try { raporYaz(S, o, 'istek'); } catch (e) { /* arşiv */ }
    cik.push({ onem: 1, baslik: T(`Scout raporu: ${adi(o)}${R ? ' · ' + ONERI[R.oneri][0] + ' ' + ONERI[R.oneri][1] : ''}`, `Scout report: ${adi(o)}${R ? ' · ' + ONERI[R.oneri][0] + ' ' + ONERI[R.oneri][2] : ''}`), metin: (R ? raporMetni(S, o, R) + '\n\n' : '') + T(`Oyuncunun bütün özellikleri artık kartında.`, `All his attributes are now on his profile.`), eylem: { act: 'oyuncu', v: pid, etiket: T('👤 Oyuncuya git', '👤 View player') } });
  }
  const anahtar = Object.keys(kar.gozlem || {});
  if (anahtar.length > 300) for (const pid of anahtar.slice(0, anahtar.length - 300)) delete kar.gozlem[pid];   // kayıt şişmesin
  return cik;
}

/* ---------- sözleşmesi bitenler: Ocak'ta uyarı; "sözleşmeleri ben yönetirim" seçiliyse yenilenmeyen oyuncu yazın bedelsiz gider ---------- */
export function sozlesmeUyarisi(S, gun) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup];
  if (gun.slice(5) !== '01-03' || !K) return null;
  const L = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !o.kiralik && o.sozlesme.bitis <= D.sezon + 1).sort((a, b) => b.ca - a.ca);
  if (!L.length) return null;
  const ben = kar.sd?.sozlesme === 'menajer';
  return { onem: 2, baslik: T(`Sözleşmesi bu sezon biten ${L.length} oyuncu`, `${L.length} players out of contract this summer`),
    metin: T(`${L.slice(0, 10).map(o => `• ${adi(o)} (${o.yas})`).join('\n')}${L.length > 10 ? `\n… ve ${L.length - 10} oyuncu daha` : ''}\n\n${ben ? 'Sözleşmeleri sen yönetiyorsun: yenilemediğin oyuncular 30 Haziran\'da bedelsiz ayrılır. Oyuncunun kartından "Sözleşme uzatmayı görüş".' : 'Sözleşmeleri şu an sportif direktör yenileyecek. İstersen bir oyuncunun kartından kendin görüşebilirsin.'}`,
      `${L.slice(0, 10).map(o => `• ${adi(o)} (${o.yas})`).join('\n')}${L.length > 10 ? `\n… and ${L.length - 10} more` : ''}\n\n${ben ? 'You manage contracts: players you do not renew leave on a free on 30 June. Use "Negotiate a contract extension" on a player\'s profile.' : 'The director of football will renew contracts for now. You can negotiate yourself from a player\'s profile.'}`) };
}

/* ---------- scout keşfi: her ayın başında scout'lar "geleceğin yıldızı olabilir" raporu getirir ----------
   19 yaş ve altı, potansiyeli bugünkü yeteneğinin çok üstünde gençler; raporu gelen oyuncunun özellikleri ve potansiyeli açılır.
   Scout ne kadar iyiyse o kadar çok ve o kadar iyi aday bulur. */
export function kesifRaporu(S, gun) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup];
  if (!K || String(gun).slice(8) !== '01') return null;
  const sc = K.ekip?.scout ?? 8, hedef = Object.values(D.kulupler).filter(k => k.lig === K.lig).reduce((m, k) => Math.max(m, k.oyuncular.length ? k.oyuncular.reduce((t, id) => t + (D.oyuncular[id]?.ca || 0), 0) / k.oyuncular.length : 0), 0);
  kar.kesif ||= [];
  const bilinen = new Set(kar.kesif);
  const aday = Object.values(D.oyuncular).filter(o => o.yas <= 19 && o.kulup && o.kulup !== K.id && !o.kiralik && !bilinen.has(o.id) && o.pa - o.ca >= 30 && o.pa >= hedef * 0.95
    && (hash(`${o.id}|${K.id}|${gun.slice(0, 7)}`) % 20) < 6 + sc / 2)
    .sort((a, b) => (b.pa + (b.cevher ? 8 : 0)) - (a.pa + (a.cevher ? 8 : 0)))
    .slice(0, sc >= 15 ? 3 : sc >= 10 ? 2 : 1);
  if (!aday.length) return null;
  let sdye = 0; for (const o of aday) { kar.kesif.push(o.id); (kar.gozlem ||= {})[o.id] = gun; try { if (raporYaz(S, o, 'kesif')?.sdye) sdye++; } catch (e) { /* arşiv */ } }
  if (kar.kesif.length > 200) kar.kesif = kar.kesif.slice(-200);
  const satir = o => `• ${adi(o)} (${o.yas}, ${S.D.kulupler[o.kulup]?.ad || ''})`;
  return { onem: 1, baslik: T('Scout raporu: geleceğin yıldızı olabilir', 'Scout report: a future star?'),
    metin: T(`Scout'larımız bu ay şu gençleri izledi; bugünkü özellikleri sıradan görünse de potansiyelleri çok yüksek:\n${aday.map(satir).join('\n')}\n\nOyuncunun kartında potansiyeli artık görünüyor. Gençler forma buldukça hızla gelişir.${sdye ? `\n\n🧑‍💼 ${sdye > 1 ? 'Bu oyuncular' : 'Bu oyuncu'} sportif direktörün takip listesine kendiliğinden eklendi.` : ''}`,
      `Our scouts watched these youngsters this month; their current attributes look ordinary, but their potential is very high:\n${aday.map(satir).join('\n')}\n\nTheir potential is now visible on their profiles. Young players improve quickly when they play.${sdye ? '\n\n🧑‍💼 Added to the DoF shortlist automatically.' : ''}`),
    oyuncular: aday.map(o => [o.id, adi(o)]) };
}

/* ---------- serbest kalma bedeli: transfer döneminde güçlü bir kulüp bedeli öderse oyuncu görüşmesiz gider ---------- */
export function serbestKalmaHaftalik(S, gun, talipBul, rng) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup]; if (!K || !pencereAcik(gun)) return [];
  const cik = [], r = rng(hash('sk' + kar.kulup + gun) >>> 0);
  for (const id of [...K.oyuncular]) {
    const o = D.oyuncular[id], sk = o?.sozlesme?.sk; if (!sk || o.kiralik) continue;
    const ucuz = o.deger / sk;                                   // bedel değerine ne kadar yakınsa o kadar cazip
    if (r() > 0.02 + 0.3 * ucuz * ucuz) continue;               // 1,5× → haftada ~%15, 4× → ~%4
    const kid = talipBul(D, o, r), A = kid && D.kulupler[kid]; if (!A || A.butce < sk) continue;
    transferEt(D, o, A, sk, Math.max(maasHesapla(o, A), Math.round(o.sozlesme.maas * 1.3)), { pencere: pencereAdi(gun) });
    cik.push({ kat: 'sd', onem: 2, baslik: T(`${A.ad}, ${adi(o)} için serbest kalma bedelini ödedi`, `${A.ad} have triggered ${adi(o)}'s release clause`),
      metin: T(`${A.ad}, ${adi(o)} için sözleşmesindeki ${para(sk)} serbest kalma bedelini yatırdı. Oyuncu kulüple anlaştı ve ayrıldı; bedel transfer bütçemize eklendi.`, `${A.ad} paid the ${para(sk)} release clause in ${adi(o)}'s contract. He agreed terms and has left; the fee has gone into our transfer budget.`) });
  }
  return cik;
}
/* sonraki satıştan pay: eski oyuncumuz satıldıysa haber */
export function payOdemeleri(S) {
  const D = S.D, kar = S.kariyer, cik = [];
  for (const x of D.payOdeme || []) {
    if (x.kulup !== kar.kulup || x.bildirildi) continue; x.bildirildi = true;
    const o = D.oyuncular[x.pid], A = D.kulupler[x.alici];
    cik.push({ kat: 'sd', onem: 1, baslik: T(`Sonraki satıştan pay: ${para(x.tutar)}`, `Sell-on fee: ${para(x.tutar)}`),
      metin: T(`Eski oyuncumuz ${o ? adi(o) : ''} ${A?.ad || 'başka bir kulübe'} transfer oldu. Sözleşmedeki %${Math.round(x.oran * 100)} sonraki satıştan pay maddesiyle ${para(x.tutar)} transfer bütçemize geldi.`,
        `Our former player ${o ? adi(o) : ''} has moved to ${A?.ad || 'another club'}. Thanks to the ${Math.round(x.oran * 100)}% sell-on clause, ${para(x.tutar)} has come into our transfer budget.`) });
  }
  return cik;
}
/* maç primleri: oynayan oyuncuların primi gider olarak yazılır */
export function primOde(D, K, oynayan) {
  let t = 0; for (const id of oynayan || []) { const o = D.oyuncular[id]; if (o?.sozlesme?.prim && o.kulup === K.id) t += Math.round(o.sozlesme.maas * o.sozlesme.prim); }
  if (t) K.primSezon = (K.primSezon || 0) + t;
  return t;
}
