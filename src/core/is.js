/* Menajerin iş hayatı (FM gibi): istifa, görevden alınma, işsizlik, iş başvurusu, teklif ve emeklilik.
   Yalnız Serbest Sezon'da. İşsizken kariyerin bağlı olduğu eski kulübün maçlarını yapay zekâ oynar, dünya akmaya devam eder. */
import { menajerKarnesi } from './oduller.js';
import { rng, hash, clamp } from './rng.js';
import { LIG_SIRASI } from '../data/ligler.js';
import * as SZ from './sezon.js';
import { krediVar } from './kariyer.js';
import { sonUyari, uyariGecerli, uyariKoy, uyariSil, uyariMektubu, kalktiMektubu, ligMac, DUSEN } from './sonUyari.js';
import { gunEkle } from './takvim.js';
import { T, A as AD, sira as SR, gunAy, paraYazi } from './metin.js';
import { taksitBorcu, taksitMiras, taksitBenim } from './sd.js';
import { akademiTasi } from './akademi.js';

const ad = (D, id) => D.kulupler[id]?.ad || '—';
export const isAktif = kar => kar?.sezon?.tur === 'serbest' && kar.sezon.v >= 2;

/* kulübün o anki lig durumu (geçmişe yazmak için) */
function anlikDurum(D, kar) {
  const sz = kar.sezon, K = D.kulupler[kar.kulup], lig = K?.lig;
  const t = SZ.tablo(sz, false, sz.ligler ? lig : null), i = t.findIndex(r => r.id === kar.kulup);
  return { sira: i + 1, n: t.length, puan: t[i]?.p ?? 0, o: t[i]?.o ?? 0, lig };
}
function gecmiseYaz(D, kar, ayrilis) {
  const d = anlikDurum(D, kar); uyariSil(kar);                  // uyarı kulübe bağlıdır: istifa, kovulma, kulüp değişikliği siler
  (kar.gecmis ||= []).unshift({ karne: menajerKarnesi(kar.sezon, kar.kulup), yil: kar.sezon.yil, kulup: ad(D, kar.kulup), kid: kar.kulup, lig: d.lig, sira: d.sira, n: d.n, puan: d.puan, mac: d.o, ayrilis, gun: kar.gun, kupalar: [] });
}
/* kulübün kalan maçları yapay zekâya (ya da yeni menajere) geçer */
export function maclariBirak(sz, kid) { for (const m of sz.maclar) if (!m.s && (m.ev === kid || m.dep === kid)) m.benim = false; sz.kulup = null; }   // yeni kupa eşleşmeleri de 'benim' sayılmasın
function maclariAl(sz, kid) { for (const m of sz.maclar) m.benim = !m.s && (m.ev === kid || m.dep === kid) ? true : (m.s ? m.benim : false); }

export function istifaEt(S) {
  const D = S.D, kar = S.kariyer; if (!isAktif(kar) || kar.issiz) return false;
  gecmiseYaz(D, kar, 'istifa');
  taksitBenim(D, kar.kulup); kar.issiz = { gun: kar.gun, neden: 'istifa', eski: kar.kulup, borc: 1 }; akademiTasi(D, kar);
  maclariBirak(kar.sezon, kar.kulup);
  kar.itibar = clamp((kar.itibar ?? 40) - 3, 5, 100);
  bosIsleriTazele(S, true);
  return true;
}
export function gorevdenAl(S, gerekce) {
  const D = S.D, kar = S.kariyer; if (!isAktif(kar) || kar.issiz) return false;
  gecmiseYaz(D, kar, 'kovuldu');
  taksitBenim(D, kar.kulup); kar.issiz = { gun: kar.gun, neden: 'kovuldu', eski: kar.kulup, gerekce, borc: 1 }; akademiTasi(D, kar);
  maclariBirak(kar.sezon, kar.kulup);
  kar.itibar = clamp((kar.itibar ?? 40) - 5, 5, 100);
  bosIsleriTazele(S, true);
  return true;
}
/* haftalık: sezon ortasında verilen uyarı, sıra istenen yere gelince kalkar (sezon uyarısı sezon sonunda kalkar) */
export function uyariTazele(S, posta) {
  const kar = S.kariyer, w = sonUyari(kar); if (!w || w.tur !== 'ara' || !isAktif(kar)) return false;
  const d = anlikDurum(S.D, kar); if (!d.sira || d.sira > w.hedef) return false;
  uyariSil(kar); posta?.(kalktiMektubu(kar)); return true;
}
/* yönetim sabrı: ay başında güven çok düşük ve tablo beklentinin çok gerisindeyse önce son uyarı verilir; en az SURE lig maçından sonra düzelmemişse sezon ortasında görevden alır */
export function gorevdenAlinmaKontrol(S, posta) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon; if (!isAktif(kar) || kar.issiz || !kar.iliski) return null;
  const d = anlikDurum(D, kar), bek = sz.beklenti?.[kar.kulup]; if (!bek || d.o < 10) return null;
  const ilkSezon = !(kar.gecmis || []).some(g => g.kid === kar.kulup), w = sonUyari(kar);
  if (kar.iliski.guven < (ilkSezon ? 8 : 12) && d.sira > bek + (ilkSezon ? 5 : w?.tur === 'sezon' ? 4 : 3)) {
    if (krediVar(kar, sz.yil)) return null;                      // son yılların başarısı: sezon ortasında kovmaz, kararı sezon sonuna bırakır
    if (!w) { uyariKoy(kar, { tur: 'ara', neden: 'sira', sira: d.sira, bek, hedef: Math.max(bek, Math.min(d.n - DUSEN, bek + (ilkSezon ? 5 : 3))), mac: ligMac(sz, kar.kulup) }); posta?.(uyariMektubu(kar)); return null; }
    if (!uyariGecerli(kar) || (w.tur === 'ara' && d.sira <= w.hedef)) return null;
    const g = T(`Ligde ${d.sira}. sıradayız; sezon öncesi beklenti ${bek}. sıraydı. Son uyarıdan sonra da tablo düzelmedi.`, `We are ${SR(d.sira)} in the league; the pre-season target was ${SR(bek)}. Things have not improved since the final warning.`);
    gorevdenAl(S, g); return g;
  }
  return null;
}

/* boş işler: beklentinin gerisinde kalan kulüpler hocalarıyla yollarını ayırır (ayda bir yenilenir) */
export function bosIsleriTazele(S, zorla = false) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon; if (!isAktif(kar)) return [];
  const ay = (kar.gun || '').slice(0, 7);
  if (!zorla && kar.isPazari?.ay === ay) return kar.isPazari.liste;
  const r = rng((hash('is' + ay + kar.kulup) ^ sz.tohum) >>> 0), liste = [];
  for (const lk of LIG_SIRASI) {
    const t = SZ.tablo(sz, false, lk);
    for (const x of t) {
      if (x.id === kar.kulup && !kar.issiz) continue;
      const bek = sz.beklenti?.[x.id] ?? 10, kotu = x.o >= 6 ? x.sira - bek : 0;
      const p = kotu >= 6 ? 0.45 : kotu >= 4 ? 0.22 : kotu >= 2 ? 0.07 : 0.012;
      if (r() < p) liste.push({ kulup: x.id, neden: kotu >= 2 ? T(`ligde ${x.sira}. sırada, beklenti ${bek}.`, `${x.sira}th in the league, expected ${bek}th`) : T('yönetim yeni bir proje istiyor', 'the board wants a new project') });
    }
  }
  if (kar.issiz && liste.length < 4) {                        // işsiz menajere her zaman birkaç seçenek
    const it = kar.itibar ?? 40;
    const aday = LIG_SIRASI.flatMap(lk => D.ligler[lk].kulupler).filter(id => id !== kar.issiz.eski && !liste.some(x => x.kulup === id))
      .sort((a, b) => Math.abs((D.kulupler[a].itibar ?? 50) - it * 0.9) - Math.abs((D.kulupler[b].itibar ?? 50) - it * 0.9));
    for (const id of aday.slice(0, 12)) { if (liste.length >= 5) break; if (r() < 0.5) liste.push({ kulup: id, neden: T('teknik direktör arıyor', 'looking for a manager') }); }
  }
  kar.isPazari = { ay, liste: liste.slice(0, 14) };
  return kar.isPazari.liste;
}

/* başvuru: kulüp birkaç gün içinde cevap verir; kabul ederse teklif gelir, menajer imzalarsa göreve başlar */
export function basvur(S, kid) {
  const D = S.D, kar = S.kariyer;
  if (!isAktif(kar) || !D.kulupler[kid] || kid === kar.kulup && !kar.issiz) return 'Bu kulübe başvurulamaz.';
  if (!LIG_SIRASI.includes(D.kulupler[kid].lig)) return 'Sezon ortasında yalnız birinci lig kulüplerine başvurabilirsin.';
  const B = kar.basvurular ||= [];
  if (B.some(b => b.kulup === kid && !b.sonuc)) return 'Bu kulübe zaten başvurdun; cevap bekleniyor.';
  if (B.filter(b => !b.sonuc).length >= 3) return 'Aynı anda en fazla 3 başvuru yapabilirsin.';
  const g = 2 + (hash(kid + kar.gun) % 4);
  B.push({ kulup: kid, gun: kar.gun, cevap: gunEkle(kar.gun, g) });
  if (B.length > 20) kar.basvurular = B.slice(-20);
  return null;
}
export function basvuruIsle(S, posta) {
  const D = S.D, kar = S.kariyer; if (!isAktif(kar)) return;
  const bos = new Set((kar.isPazari?.liste || []).map(x => x.kulup)), it = kar.itibar ?? 40;
  for (const b of kar.basvurular || []) {
    if (b.sonuc || b.cevap > kar.gun) continue;
    const K = D.kulupler[b.kulup]; if (!K) { b.sonuc = 'red'; continue; }
    const p = clamp(0.2 + (it - (K.itibar ?? 50)) / 35 + (bos.has(b.kulup) ? 0.3 : -0.2) + (kar.issiz ? 0.06 : 0), 0.02, 0.93);
    const kabul = (hash(b.kulup + b.gun + 'cvp') % 1000) / 1000 < p;
    b.sonuc = kabul ? 'teklif' : 'red';
    if (kabul) { b.son = gunEkle(kar.gun, 7); const borc = taksitBorcu(D, K.id);
      posta({ kat: 'yonetim', onem: 2, baslik: T(`${K.ad} sana iş teklif etti`, `${AD(K.ad)} offer you the job`), metin: T(`Başkan ve yönetim kurulu görüşmeden sonra seni teknik direktör olarak istiyor.\n\nKulüp: ${K.ad} (${D.ligler[K.lig]?.ad || ''})\nTransfer bütçesi: yaklaşık ${paraYazi(K.butce || 0)}${borc ? `\nEski transferlerden kalan taksit borcu: ${paraYazi(borc)}` : ''}\n\nTeklif ${b.son} tarihine kadar geçerli.${kar.issiz ? '' : `\n\nKabul edersen ${ad(D, kar.kulup)} ile yolların ayrılır.`}`,
        `After the interview, the chairman and the board want you as their manager.\n\nClub: ${AD(K.ad)} (${AD(D.ligler[K.lig]?.ad || '')})\nTransfer budget: about ${paraYazi(K.butce || 0)}${borc ? `\nInstalments still owed on earlier transfers: ${paraYazi(borc)}` : ''}\n\nThe offer is valid until ${gunAy(b.son)}.${kar.issiz ? '' : `\n\nIf you accept, you will leave ${AD(ad(D, kar.kulup))}.`}`), zorunlu: true, eylem: { act: 'isKabul', v: b.kulup, etiket: T('✍️ Sözleşmeyi imzala', '✍️ Sign the contract') }, eylem2: { act: 'isRed', v: b.kulup, etiket: T('✖ Teklifi reddet', '✖ Decline offer') } });
    } else posta({ kat: 'yonetim', onem: 1, baslik: T(`${K.ad} başvuruna olumsuz cevap verdi`, `${AD(K.ad)} turn down your application`), metin: T(`${K.ad} yönetimi şu an başka adaylarla ilerlemeye karar verdi. ${(K.itibar ?? 50) > it + 8 ? 'Kulübün beklentisi şimdiki itibarının üstünde.' : 'Teknik direktörlük koltuğu dolu ya da kulüp değişiklik düşünmüyor.'}`, `The ${AD(K.ad)} board have decided to go with other candidates. ${(K.itibar ?? 50) > it + 8 ? "The club's expectations are above your current reputation." : 'The post is filled, or the club is not planning a change.'}`) });
  }
  for (const b of kar.basvurular || []) if (b.sonuc === 'teklif' && b.son && b.son < kar.gun) { b.sonuc = 'sure'; for (const p of kar.posta || []) if (p.zorunlu && p.eylem?.act === 'isKabul' && p.eylem.v === b.kulup) p.cevaplandi = true; }
}
/* teklifi kabul: yeni kulüpte göreve başla (sezon ortasında da) */
export function isKabul(S, kid) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon;
  if (!isAktif(kar) || !D.kulupler[kid]) return 'Teklif geçersiz.';
  const b = (kar.basvurular || []).find(x => x.kulup === kid && x.sonuc === 'teklif');
  if (!b) return 'Bu kulübün geçerli bir teklifi yok.';
  if (!kar.issiz) { gecmiseYaz(D, kar, 'ayrildi'); maclariBirak(sz, kar.kulup); taksitBenim(D, kar.kulup); }
  b.sonuc = 'imza'; if (kid !== kar.issiz?.eski || kar.issiz.borc) taksitMiras(D, kid);   // borc: ayrılırken kendi taksitleri işaretlendi (4.36); daha eski kayıtta aynı kulübe dönüşte işaret konmaz
  kar.kulup = kid; kar.issiz = null; kar.taktik = null; kar.kond = {}; kar.liste = []; kar.cikis = []; kar.iliski = null; kar.ekipBaz = null; kar.ekipKarar = {}; akademiTasi(D, kar);
  const lig = D.kulupler[kid].lig;
  sz.kulup = kid; if (sz.ligler?.[lig]) { sz.lig = lig; sz.kulupler = sz.ligler[lig]; }
  maclariAl(sz, kid);
  kar.basla = { gun: kar.gun, kulup: kid };
  return null;
}
export function emekliOl(S) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.emekli) return false;
  if (isAktif(kar) && !kar.issiz) gecmiseYaz(D, kar, 'emekli');
  kar.emekli = { gun: kar.gun || new Date().toISOString().slice(0, 10), itibar: kar.itibar };
  return true;
}
/* işsizken günün durumu: sezon (ligler) bitince sezon sonu */
export function issizDurum(S) {
  const sz = S.kariyer.sezon;
  const son = sz.maclar.filter(m => !m.kupa && m.zaman).reduce((a, m) => m.zaman > a ? m.zaman : a, '');
  if (!sz.maclar.some(m => !m.s && !m.kupa) || (son && S.kariyer.gun > son.slice(0, 10))) return { tip: 'sezonsonu', yazi: 'Sezon sonu' };
  return { tip: 'issiz', yazi: 'İşsiz · iş arıyorsun' };
}
