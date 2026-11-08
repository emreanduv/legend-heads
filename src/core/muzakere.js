/* Menajerin kendi transfer görüşmeleri — klasik menajerlik düzeni:
   teklif → kulübün cevabı (kabul / karşı teklif / ret / satılık değil) → oyuncuyla sözleşme görüşmesi (maaş, süre, rol) → transfer.
   Transfer dönemleri: yaz 1 Temmuz – 31 Ağustos, kış 1 – 31 Ocak. Dönem dışında anlaşılan transfer, dönem açıldığı gün tamamlanır.
   Kendi oyuncuna sözleşme uzatma; sözleşmesinin son yılındaki oyuncu yenilemezse sezon sonunda bedelsiz ayrılır.
   Sonuçlar belirlenimcidir (aynı teklif aynı cevabı alır): kayıt yükleyip yeniden denemek işe yaramaz.
   Sportif direktör yerinde durur: menajer isterse transferleri ona bırakır (temsilci), isterse kendisi yürütür. */
import { istenenUcret, gelmeIhtimali, transferEt } from './sd.js';
import { maasHesapla, yuvarla } from './dunya.js';
import { kurallariUygula, adayKurali } from './kural.js';
import { numaraVer, haber } from './evrim.js';
import { hash, clamp } from './rng.js';
import { T, A, paraYazi } from './metin.js';

export const ROLLER = [['yildiz', 'Takımın yıldızı'], ['ilk11', 'İlk 11 oyuncusu'], ['rotasyon', 'Rotasyon oyuncusu'], ['yedek', 'Yedek'], ['genc', 'Gelecek vaat eden genç']];
const ROL_SIRA = { yildiz: 0, ilk11: 1, rotasyon: 2, yedek: 3, genc: 3 };
const kadro = (D, K) => K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
const ilk11 = (D, K) => new Set(kadro(D, K).sort((a, b) => b.ca - a.ca).slice(0, 11).map(o => o.id));
const maasToplam = (D, K) => kadro(D, K).reduce((s, o) => s + (o.sozlesme?.maas || 0), 0);

/* ---------- transfer dönemleri ---------- */
export function pencereAcik(gun) { const md = String(gun).slice(5, 10); return (md >= '07-01' && md <= '08-31') || (md >= '01-01' && md <= '01-31'); }
export function sonrakiPencere(gun) {
  const y = +String(gun).slice(0, 4), md = String(gun).slice(5, 10);
  if (pencereAcik(gun)) return gun;
  return md > '08-31' ? `${y + 1}-01-01` : `${y}-07-01`;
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
export function teklifYap(S, pid, ucret, { kiralik = false } = {}) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], K = D.kulupler[kar.kulup];
  if (!o || o.kulup === K.id) return { tur: 'hata', metin: T('Bu oyuncu zaten senin.', 'This player is already yours.') };
  const k = kayit(kar, pid), kapali = gorusmeDurumu(kar, pid, kar.gun);
  if (kapali) return { tur: 'ret', metin: T(`Kulübü artık bu oyuncu için görüşmek istemiyor. ${kapali.slice(8)}.${kapali.slice(5, 7)} sonrasında yeniden dene.`, `His club no longer wants to discuss this player. Try again after ${kapali}.`) };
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
    return { tur: 'kabul', ucret: 0, kiralik: true, metin: T(`${satan.ad} sezon sonuna kadar kiralamayı kabul etti; maaşını sen ödeyeceksin.`, `${A(satan.ad)} agreed to a season-long loan; you will pay his wages.`) };
  }
  if (ucret > K.butce) return { tur: 'hata', metin: T('Transfer bütçen bu teklife yetmiyor.', 'Your transfer budget does not cover this bid.') };
  const satan = o.kulup ? D.kulupler[o.kulup] : null;
  const cevap = (() => {
    if (satan) {
      const yildiz = ilk11(D, satan).has(o.id);
      if (yildiz && satan.lig.slice(0, 2) === K.lig.slice(0, 2) && satan.itibar > K.itibar * 1.1 && ucret < istenen * 1.8)
        return { tur: 'ret', satilmaz: true, metin: T(`${satan.ad}: "Yıldızımızı ligdeki bir rakibe satmayız." Satılık değil.`, `${A(satan.ad)}: "We do not sell our star to a league rival." Not for sale.`) };
      if (satan.oyuncular.length <= 18) return { tur: 'ret', metin: T(`${satan.ad} kadrosu dar olduğu için oyuncu satmıyor.`, `${A(satan.ad)} will not sell with such a small squad.`) };
    }
    if (ucret >= istenen) return { tur: 'kabul', ucret, metin: T(`${satan ? satan.ad : 'Kulübü'} ${para(ucret)} teklifini kabul etti. Şimdi oyuncuyla sözleşme görüş.`, `${satan ? A(satan.ad) : 'His club'} accepted your ${para(ucret)} bid. Now agree personal terms.`) };
    if (ucret >= istenen * 0.75) return { tur: 'karsi', ucret: istenen, metin: T(`${satan ? satan.ad : 'Kulübü'} teklifi yetersiz buldu; ${para(istenen)} istiyor.`, `${satan ? A(satan.ad) : 'His club'} turned the bid down and wants ${para(istenen)}.`) };
    return { tur: 'ret', metin: T(`${satan ? satan.ad : 'Kulübü'} teklifi görüşmeye bile değer bulmadı.`, `${satan ? A(satan.ad) : 'His club'} did not consider the bid worth discussing.`) };
  })();
  if (cevap.tur !== 'kabul') { k.ret++; if (k.ret >= 3) { k.kapali = gunSonra(kar.gun, 14); k.ret = 0; } }
  else k.ret = 0;
  return cevap;
}

/* ---------- 2) oyuncuyla sözleşme ---------- */
export function sozlesmeTeklif(S, pid, { maas, yil, rol, ucret = 0, kiralik = false }) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], K = D.kulupler[kar.kulup];
  const ister = istenenMaas(D, o, K), bekl = beklenenRol(D, o, K);
  if (!kiralik && maasToplam(D, K) + maas > K.maasButcesi * 1.1) return { tur: 'hata', metin: T('Maaş bütçen bu sözleşmeye yetmiyor.', 'Your wage budget does not cover this contract.') };
  // isteklilik: kulübün çekiciliği (itibar, forma şansı, karakter) + maaş + rol
  let p = gelmeIhtimali(D, o, K);
  p += clamp((maas / ister - 1) * 0.9, -0.4, 0.25);
  const rf = ROL_SIRA[bekl] - ROL_SIRA[rol];                            // verilen rol beklenenden yüksekse artı
  p += rf > 0 ? 0.08 * rf : rf < 0 ? 0.15 * rf : 0;
  if (o.yas >= 30) p += (yil <= 2 ? 0.05 : -0.06 * (yil - 2)); else if (o.yas <= 23 && yil >= 4) p += 0.04;
  if (kiralik) p += 0.1;
  const zar = (hash(`${pid}|${K.id}|${D.sezon}`) % 1000) / 1000 * 0.16 - 0.08;   // oyuncuya özgü sabit sapma
  p += zar;
  if (p >= 0.55) {
    const sonuc = tamamla(S, pid, { maas, yil, rol, ucret, kiralik });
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
    sahip.oyuncular = sahip.oyuncular.filter(x => x !== o.id); kurallariUygula(D, sahip);
    K.oyuncular.push(o.id); o.kulup = K.id; o.kiralik = { sahip: sahip.id, numara: o.numara, donus: D.sezon + 1 };
    numaraVer(D, K, o); kurallariUygula(D, K);
    haber(D, { tur: 'transfer', d: pencereAdi(kar.gun), kiralik: true, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: sahip.id, to: K.id, ucret: 0 });
  } else {
    if (K.butce < a.ucret) return T('Bütçe artık yetmiyor; anlaşma bozuldu.', 'The budget no longer covers it; the deal collapsed.');
    transferEt(D, o, K, a.ucret, a.maas, { pencere: pencereAdi(kar.gun) });
    o.sozlesme = { bitis: D.sezon + a.yil, maas: a.maas };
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
export function uzatmaTeklif(S, pid, { maas, yil }) {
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
  if (p >= 0.55) { o.sozlesme = { bitis: D.sezon + yil, maas }; k.ret = 0; return { tur: 'kabul', metin: T(`${o.soyad} yeni sözleşmeyi imzaladı: ${D.sezon + yil} yazına kadar, haftalık ${para(maas)}.`, `${o.soyad} signed the new contract: until summer ${D.sezon + yil}, ${para(maas)} a week.`) }; }
  k.ret++; if (k.ret >= 3) { k.kapali = gunSonra(kar.gun, 21); k.ret = 0; }
  if (p >= 0.38) { const yeni = yuvarla(Math.max(maas * 1.08, ister * (1 + (0.55 - p)))); return { tur: 'karsi', maas: yeni, metin: T(`Menajeri haftalık ${para(yeni)} istiyor.`, `His agent wants ${para(yeni)} a week.`) }; }
  return { tur: 'ret', metin: T('Oyuncu teklifini geri çevirdi.', 'The player turned your offer down.') };
}

/* ---------- yardımcılar ---------- */
function gunSonra(g, n) { return new Date(Date.parse(g + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
export const para = v => paraYazi(Math.round(v || 0));
