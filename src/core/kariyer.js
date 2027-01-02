/* Serbest kariyer döngüsü: sezon sonu (tablolar, krallar, kupalar, düşme/çıkma, yönetim kararı, iş teklifleri)
   ve yeni sezona geçiş (dünya evrimi + yaz transfer dönemi + yeni fikstür ve kupalar). Sonsuza kadar döner. */
import { sezonArsivle } from './arsiv.js';
import { T, A, sira as SR, paraYazi } from './metin.js';
import { sonUyari, uyariGecerli, uyariKoy, uyariSil } from './sonUyari.js';
import { ligOdulleri, menajerKarnesi } from './oduller.js';
import { ulkePuaniYaz } from './ulkePuani.js';
import { rng, hash, clamp } from './rng.js';
import { kulupGucu } from './dunya.js';
import { LIG_SIRASI } from '../data/ligler.js';
import * as SZ from './sezon.js';
import { altLigKur, altKod, altMi, altKadroHazirla, dusmeCikma, DEGISEN } from './altlig.js';
import { yasla, kulupleriGuncelle, kullanilanIsimler, haber } from './evrim.js';
import { transferDonemi, pencereAc, pencereBitir, YONERGE_VARSAYILAN, cikisDegerlendir, tavsiyeDegerlendir } from './sd.js';
import { ekipSezonSonu } from './ekip.js';
import { kupalariKur, ULUSAL, AVRUPA, KITA, kupaBilgi } from './kupa.js';
import { sayacSifirla } from './finans.js';
import { ffpSezonSonu, ffpTahsil } from './ffp.js';
import { pencereTarih, pencereUlke } from '../data/pencereler.js';
import { taksitOde, taksitMiras, taksitBenim } from './sd.js';
import { akademiTasi } from './akademi.js';
const ulke = (D, kar) => pencereUlke(String(D.kulupler[kar?.kulup]?.lig || '').replace(/\d+$/, '').slice(0, 2) || null);

/* kurmaca 2. lig sezonu: kadrosuz kulüpler güç düzeyiyle oynar */
function altLigSezonu(D, ak, r) {
  if (!D.ligler[ak]) return [];
  const ids = D.ligler[ak].kulupler, P = Object.fromEntries(ids.map(id => [id, { id, p: 0, av: 0, a: 0 }]));
  for (const ev of ids) for (const dep of ids) {
    if (ev === dep) continue;
    const s = SZ.hizliSkor(D, ev, dep, r);
    P[ev].a += s[0]; P[dep].a += s[1]; P[ev].av += s[0] - s[1]; P[dep].av += s[1] - s[0];
    if (s[0] > s[1]) P[ev].p += 3; else if (s[0] < s[1]) P[dep].p += 3; else { P[ev].p++; P[dep].p++; }
  }
  return Object.values(P).sort((a, b) => b.p - a.p || b.av - a.av || b.a - a.a);
}

export function menajerItibari(kar, D) {
  if (kar.itibar == null) kar.itibar = clamp(Math.round(30 + (D.kulupler[kar.kulup]?.itibar ?? 50) * 0.4), 10, 90);
  return kar.itibar;
}
const yon = kar => ({ ...(kar.sd || YONERGE_VARSAYILAN), onay: false });   // transfer kararı tamamen sportif direktörde

/* sezon sonu özeti (bir kez hesaplanır, kariyerde saklanır) */
/* tarihçeye yazılacak kısa ödül kaydı (kulüp adlarıyla; oyuncu ileride başka kulübe gitse de o sezonun kulübü kalır) */
function odulKisa(D, O, kar) {
  const k = x => x && { id: x.id, ad: x.ad, kulup: D.kulupler[x.kulup]?.ad || '', mevki: x.mevki, gol: x.gol, asist: x.asist };
  return { oyuncu: k(O.oyuncu), genc: k(O.genc), onbir: (O.onbir || []).map(k),
    menajer: O.menajer && { kulup: D.kulupler[O.menajer.kulup]?.ad || '', sira: O.menajer.sira, ben: O.menajer.kulup === kar?.kulup && !kar?.issiz, ad: O.menajer.kulup === kar?.kulup && !kar?.issiz ? kar.menajer : null } };
}

/* sezon sonunda koltuk kararı. 4.37: önceden son uyarı almamış menajer hiçbir yoldan (sıra, güven, küme düşme) kovulmaz; uyarı gelir.
   Sezon ortasında verilen süre dolmadıysa da böyledir. Mektupta yazan en az sırayı tutan ve beklentinin en çok 3 altında bitiren kovulmaz */
export function kovulmaKarari(kar, { sira, n, bek, dustu, ilkSezon, kupa, yil }) {
  const w = sonUyari(kar), guven = kar.iliski?.guven, geri = sira - bek;          // gün gün kariyerde yönetim güveni de söz sahibi
  const kotuLig = geri >= (ilkSezon ? 7 : 5);
  const guvenBitti = guven != null && guven < 12 && !kupa && geri > -2 && (!w || (w.tur === 'ara' && sira > w.hedef && geri > 3));
  const dusus = dustu && geri > 3 && (bek <= n - 6 || (guven ?? 50) < 30);        // beklenti zaten alttaysa düşen menajerle devam edilir
  const kotu = (kotuLig && !kupa) || guvenBitti, kredi = kotu && !dustu && krediVar(kar, yil);   // son üç sezonun başarısı
  const kov = !kar.issiz && uyariGecerli(kar) && (dusus || (kotu && !kredi));
  return { kotuLig, guvenBitti, dusus, kredi, kov, uyari: !kar.issiz && (dusus || kotu) && !kov };
}

export function sezonSonu(S) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon;
  SZ.ilerle(sz, D);
  pencereBitir(D);                                            // açık kalan transfer dönemi (güvenlik)
  const r = rng((sz.tohum ^ 0x5eed) >>> 0);
  const ligler = {};
  for (const lk of LIG_SIRASI) {
    const t = SZ.tablo(sz, false, lk);
    const gk = SZ.krallik(sz, D, 'gol', lk, 1)[0], ak = SZ.krallik(sz, D, 'asist', lk, 1)[0];
    const alt = sz.ligler?.[altKod(lk)] ? SZ.tablo(sz, false, altKod(lk)).map(x => ({ id: x.id })) : altLigSezonu(D, altKod(lk), r);   // menajerin 2. ligi gerçekten oynandı
    ligler[lk] = {
      sira: t.map(x => x.id), puan: t.map(x => x.p),
      sampiyon: t[0].id, ikinci: t[1].id, dusen: alt.length ? t.slice(-DEGISEN).map(x => x.id) : [], cikan: alt.slice(0, DEGISEN).map(x => x.id), altSira: alt.map(x => x.id), altSampiyon: alt[0]?.id || null,
      golKrali: gk ? { id: gk.id, ad: `${gk.o.ad} ${gk.o.soyad}`, kulup: gk.o.kulup, n: gk.x } : null,
      asistKrali: ak ? { id: ak.id, ad: `${ak.o.ad} ${ak.o.soyad}`, kulup: ak.o.kulup, n: ak.x } : null,
      odul: ligOdulleri(sz, D, lk, t.map(x => x.id), sz.beklenti || {}),
    };
  }
  if (!ligler[sz.lig] && sz.ligler?.[sz.lig]) {                     // menajer 2. ligde
    const t = SZ.tablo(sz, false, sz.lig), gk = SZ.krallik(sz, D, 'gol', sz.lig, 1)[0], ak = SZ.krallik(sz, D, 'asist', sz.lig, 1)[0];
    ligler[sz.lig] = { sira: t.map(x => x.id), puan: t.map(x => x.p), sampiyon: t[0].id, ikinci: t[1].id, dusen: [], cikan: [], altSira: [], alt2: true,
      golKrali: gk ? { id: gk.id, ad: `${gk.o.ad} ${gk.o.soyad}`, kulup: gk.o.kulup, n: gk.x } : null, asistKrali: ak ? { id: ak.id, ad: `${ak.o.ad} ${ak.o.soyad}`, kulup: ak.o.kulup, n: ak.x } : null,
      odul: ligOdulleri(sz, D, sz.lig, t.map(x => x.id), sz.beklenti || {}) };
  }
  const L = ligler[sz.lig], n = L.sira.length, sira = L.sira.indexOf(kar.kulup) + 1, bek = sz.beklenti?.[kar.kulup] ?? Math.ceil(n / 2);
  const altta = altMi(sz.lig), fark = bek - sira, dustu = !altta && !!D.ligler[altKod(sz.lig)] && sira > n - DEGISEN, cikti = altta && sira <= DEGISEN;
  const ilkSezon = !(kar.gecmis || []).some(g => g.kid === kar.kulup);           // yönetim ilk sezonda daha sabırlı
  const kupalar = Object.fromEntries(Object.values(sz.kupalar || {}).map(k => [k.kod, k.sampiyon || null]));
  const benimKupa = Object.entries(kupalar).filter(([, id]) => id === kar.kulup).map(([k]) => k);
  const { kotuLig, guvenBitti, dusus, kredi, kov, uyari } = kovulmaKarari(kar, { sira, n, bek, dustu, ilkSezon, kupa: !!benimKupa.length, yil: sz.yil });
  const kovuldu = !!kar.issiz || kov;
  const mi = menajerItibari(kar, D);
  const kupaItibar = benimKupa.reduce((s, k) => s + (k === 'ucl' ? 14 : k === 'lib' ? 10 : k === 'uel' ? 8 : k === 'kik' ? 8 : k === 'cnc' || k === 'ipek' ? 6 : k === 'savana' ? 5 : k === 'uecl' ? 5 : 4), 0);
  const yeniItibar = clamp(Math.round(mi + fark * 1.6 + (sira === 1 ? (altta ? 4 : 8) : 0) + (sira <= 4 ? 2 : 0) + (cikti ? 3 : 0) - (dustu ? 4 : 0) - (kovuldu ? 6 : 0) + kupaItibar), 5, 100);
  const kupaYazi = T(benimKupa.map(k => kupaBilgi(k).ad).join(' ve '), benimKupa.map(k => A(kupaBilgi(k).ad)).join(T(' ve ', ' and ')));
  let karar = kar.issiz?.neden === 'milli' ? T('Sezonu kulüpsüz, milli takımla geçirdin. İstersen gelen kulüp tekliflerinden birini kabul et ya da yalnız milli takımla devam et.', 'You spent the season without a club, in charge of your national team. Accept one of the club offers or carry on with the national team only.')
    : kar.issiz ? T(`Sezonu işsiz tamamladın (${D.kulupler[kar.issiz.eski]?.ad || ''} ile yollar ${kar.issiz.neden === 'istifa' ? 'istifanla' : 'görevden alınmanla'} ayrılmıştı). Yeni sezon için gelen teklifleri değerlendir.`, `You finished the season out of work (you left ${D.kulupler[kar.issiz.eski]?.ad || ''} after ${kar.issiz.neden === 'istifa' ? 'resigning' : 'being sacked'}). Consider the offers for the new season.`)
    : dusus && kov ? T('Takım küme düştü. Yönetim yollarımızı ayırdı.', 'The team was relegated. The board has parted ways with you.')
    : uyari && dustu ? T(`Takım küme düştü. Yönetim seninle devam ediyor ama bu son uyarı: yeni sezonda ${D.ligler[altKod(sz.lig)].ad} sahnesindeyiz, hedefin gerisinde kalırsak yollar ayrılır.`, `The team was relegated. The board is keeping you on, but this is a final warning: next season we play in the ${A(D.ligler[altKod(sz.lig)].ad)}, and if we fall short of the target you will be out.`)
    : uyari && !kredi ? T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik${kotuLig ? '' : ' ve yönetimin güveni tükendi'}. Bu son uyarı: gelecek sezon hedefin gerisinde kalırsak yollar ayrılır.`, `The target was ${SR(bek)}; we finished ${SR(sira)}${kotuLig ? '' : ' and the board has lost faith'}. This is a final warning: fall well short again next season and you will be out.`)
    : uyari ? T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik. Yönetim son yıllardaki başarını unutmadı: bu son uyarı. Gelecek sezon hedefin gerisinde kalırsak yollar ayrılır.`, `The target was ${SR(bek)}; we finished ${SR(sira)}. The board has not forgotten your recent success, so this is a final warning. Fall well short again next season and you will be out.`)
    : guvenBitti && !kotuLig ? T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik ama yönetimin güveni tükendi. Yollarımızı ayırdık.`, `The target was ${SR(bek)}; we finished ${SR(sira)}, but the board has lost faith. We have parted ways.`)
    : kovuldu ? T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik. Yönetim yollarımızı ayırdı.`, `The target was ${SR(bek)}; we finished ${SR(sira)}. The board has parted ways with you.`)
    : dustu ? T(`Takım küme düştü ama yönetim sana güveniyor: hedef hemen geri dönmek. Yeni sezonda yerimiz: ${D.ligler[altKod(sz.lig)].ad}.`, `The team was relegated, but the board still trusts you: the aim is an immediate return. Next season we play in the ${D.ligler[altKod(sz.lig)].ad}.`)
    : cikti ? T(`Üst lige çıktık! ${sira === 1 ? 'Şampiyon olarak ' : ''}${D.ligler[sz.lig].ust ? D.ligler[D.ligler[sz.lig].ust].ad : 'üst lig'} bizi bekliyor; yönetim bütçeyi artırıyor.`, `Promoted! ${sira === 1 ? 'As champions, ' : ''}the ${D.ligler[sz.lig].ust ? D.ligler[D.ligler[sz.lig].ust].ad : 'top flight'} awaits; the board is raising the budget.`)
    : kotuLig ? T(`Ligde beklentinin (${bek}.) gerisinde kaldık ama ${kupaYazi} zaferi koltuğu kurtardı.`, `We fell short of the league target (${SR(bek)}), but winning the ${kupaYazi} saved your job.`)
    : sira === 1 ? T('Şampiyonluk! Yönetim çok mutlu, bütçe artıyor.', 'Champions! The board is delighted and the budget is going up.')
    : fark >= 3 ? T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik. Yönetim memnun.`, `The target was ${SR(bek)}; we finished ${SR(sira)}. The board is pleased.`)
    : fark >= -2 ? T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik. Yönetim yeterli buldu.`, `The target was ${SR(bek)}; we finished ${SR(sira)}. The board is satisfied.`)
    : T(`Beklenti ${bek}. sıraydı, ${sira}. bitirdik. Yönetim gelecek sezon daha fazlasını bekliyor.`, `The target was ${SR(bek)}; we finished ${SR(sira)}. The board expects more next season.`);
  if (benimKupa.length && !kotuLig) karar += T(` Üstelik ${kupaYazi} kazandık! 🏆`, ` And we won the ${kupaYazi}! 🏆`);
  const teklifler = teklifUret(D, kar, yeniItibar, kovuldu, r, ligler);
  return { issiz: !!kar.issiz, milliYalniz: kar.issiz?.neden === 'milli' && !!kar.milli, yil: sz.yil, sezon: sz.sezon, ligler, kupalar, benimKupa, benim: { kulup: kar.kulup, lig: sz.lig, sira, n, beklenti: bek, puan: L.puan[sira - 1] }, kovuldu, uyari, ...(uyari ? { uyariNeden: { neden: dusus ? 'dusme' : kotuLig ? 'sira' : 'guven', sira, bek, ...(kredi ? { kredi: 1 } : {}) } } : {}), su: 1, karar, itibar: yeniItibar, teklifler };
}

/* menajerin bu kulüpteki son üç sezonundan kalan kredi: lig şampiyonluğu 2 (2. ligde 1), kıta kupası 2, öteki kupa 1, beklentinin 4+ sıra üstü 1.
   Koruma için 3 puan gerekir: iki şampiyonluk ya da bir şampiyonluk ve bir kupa. Geçen sezon uyarı aldıysa koruma yoktur */
const KITA_KUPA = new Set(['ucl', 'uel', 'uecl', 'lib', 'cnc', 'ipek', 'savana', 'kik']);
export function basariKredisi(kar, yil) {
  let k = 0;
  for (const g of (kar.gecmis || []).filter(g => g.kid === kar.kulup && !g.ayrilis && g.yil >= yil - 3 && g.yil < yil)) {
    if (g.sira === 1) k += altMi(g.lig) ? 1 : 2;
    for (const x of g.kupalar || []) k += KITA_KUPA.has(x) ? 2 : 1;
    if (g.bek && g.bek - g.sira >= 4) k += 1;
  }
  return k;
}
export const uyarili = (kar, yil) => (kar.gecmis || []).some(g => g.kid === kar.kulup && g.yil === yil - 1 && g.uyari);
export const krediVar = (kar, yil) => basariKredisi(kar, yil) >= 3 && !uyarili(kar, yil);

function teklifUret(D, kar, mi, kovuldu, r, ligler) {
  const dusenler = new Set(Object.values(ligler).flatMap(l => l.dusen));
  const havuz = LIG_SIRASI.flatMap(lk => D.ligler[lk].kulupler).filter(id => id !== kar.kulup && !dusenler.has(id)).map(id => D.kulupler[id]);
  const uygun = havuz.filter(K => K.itibar <= mi + 6), adet = kovuldu ? 3 : (r() < 0.55 ? r.int(1, 2) : 0);
  const sec = [];
  const agirlik = K => Math.max(0.2, 12 - Math.abs(K.itibar - mi * 0.95) / 3);
  const kalan = uygun.slice();
  while (sec.length < adet && kalan.length) {
    const t = kalan.reduce((s, K) => s + agirlik(K), 0); let u = r() * t, i = 0;
    while (i < kalan.length - 1 && u > agirlik(kalan[i])) { u -= agirlik(kalan[i]); i++; }
    sec.push(kalan.splice(i, 1)[0].id);
  }
  if (kovuldu && sec.length < 2) sec.push(...havuz.sort((a, b) => a.itibar - b.itibar).slice(0, 2 - sec.length).map(K => K.id));
  return sec;
}

/* yeni sezon: tarihçe, düşme/çıkma, kulüp değişikliği, evrim, yaz transferleri, fikstür ve kupalar */
export function yeniSezon(S, ozet, { yeniKulup = null, tetikler = [], canli = false } = {}) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon;
  const r = rng((sz.tohum ^ hash('yeni' + sz.yil)) >>> 0);
  const milliYalniz = kar.issiz?.neden === 'milli' && !yeniKulup;   // kulüpsüz milli takım menajeri: yer tutan kulübün işleri SD'de kalır
  altLigKur(D);
  // oyuncuların sezon istatistiği kariyerlerine
  const ids = new Set([...Object.keys(sz.gol || {}), ...Object.keys(sz.asist || {}), ...Object.keys(sz.mac || {})]);
  for (const id of ids) { const o = D.oyuncular[id]; if (o) (o.kariyer ||= []).push({ s: sz.yil, k: o.kulup, m: sz.mac?.[id] || 0, g: sz.gol?.[id] || 0, a: sz.asist?.[id] || 0, sg: o.sakatGun || 0 }); }
  for (const o of Object.values(D.oyuncular)) if (o.sakatGun) { if (!ids.has(o.id)) (o.kariyer ||= []).push({ s: sz.yil, k: o.kulup, m: 0, g: 0, a: 0, sg: o.sakatGun }); o.sakatGun = 0; }
  for (const o of Object.values(D.oyuncular)) if (o.kariyer?.length > 15) o.kariyer = o.kariyer.slice(-15);
  try { ulkePuaniYaz(D, sz); } catch (e) { console.warn('ülke puanı', e); }
  sezonArsivle(D, sz, ozet);                                  // kalıcı arşiv: tam tablolar, krallıklar, kulüp sezon özetleri
  // tarihçe
  (D.tarihce ||= []).unshift({ yil: ozet.yil, sezon: ozet.sezon, ligler: Object.fromEntries(Object.entries(ozet.ligler).map(([lk, l]) => [lk, {
    kupa: ULUSAL[lk] && ozet.kupalar?.[ULUSAL[lk].kod] ? D.kulupler[ozet.kupalar[ULUSAL[lk].kod]]?.ad : null,
    sampiyon: D.kulupler[l.sampiyon].ad, ikinci: D.kulupler[l.ikinci].ad, ...(l.odul ? { odul: odulKisa(D, l.odul, kar) } : {}), dusen: l.dusen.map(id => D.kulupler[id].ad), cikan: l.cikan.map(id => D.kulupler[id].ad), golKrali: l.golKrali && { ad: l.golKrali.ad, kulup: D.kulupler[l.golKrali.kulup]?.ad ?? '', n: l.golKrali.n } }])),
    avrupa: Object.fromEntries(Object.keys(AVRUPA).map(k => [k, ozet.kupalar?.[k] ? D.kulupler[ozet.kupalar[k]]?.ad : null])),
    ...(ozet.kupalar?.kik ? { kik: D.kulupler[ozet.kupalar.kik]?.ad } : {}),
    ...(Object.keys(KITA).some(k => ozet.kupalar?.[k]) ? { kita: Object.fromEntries(Object.keys(KITA).map(k => [k, ozet.kupalar?.[k] ? D.kulupler[ozet.kupalar[k]]?.ad : null])) } : {}) });
  if (D.tarihce.length > 250) D.tarihce.length = 250;
  D.sonSampiyon = Object.fromEntries(['ucl', 'lib', 'cnc', 'ipek', 'savana'].map(k => [k, ozet.kupalar?.[k] || null]));   // Kıtalar Arası Kupa'ya gidecekler
  if (!ozet.issiz) (kar.gecmis ||= []).unshift({ yil: ozet.yil, kulup: D.kulupler[kar.kulup].ad, kid: kar.kulup, lig: ozet.benim.lig, sira: ozet.benim.sira, n: ozet.benim.n, puan: ozet.benim.puan, bek: ozet.benim.beklenti, ...(ozet.uyari ? { uyari: 1 } : {}), kovuldu: ozet.kovuldu, kupalar: ozet.benimKupa || [], karne: menajerKarnesi(sz, kar.kulup), menajerOdul: ozet.ligler[ozet.benim.lig]?.odul?.menajer?.kulup === kar.kulup });
  if (!ozet.issiz && ozet.ligler[ozet.benim.lig]?.odul?.menajer?.kulup === kar.kulup) (kar.oduller ||= []).push({ yil: ozet.yil, tur: 'menajer', lig: ozet.benim.lig, kulup: D.kulupler[kar.kulup].ad });
  if (ozet.benim.sira === 1 && !ozet.issiz) (kar.kupalar ||= []).push({ yil: ozet.yil, lig: ozet.benim.lig, kulup: D.kulupler[kar.kulup].ad });
  for (const k of ozet.issiz ? [] : ozet.benimKupa || []) (kar.kupalar ||= []).push({ yil: ozet.yil, kupa: k, kulup: D.kulupler[kar.kulup].ad });
  kar.itibar = ozet.itibar;
  for (const [lk, l] of Object.entries(ozet.ligler)) haber(D, { tur: 'sampiyon', lig: lk, kulup: l.sampiyon, yil: ozet.yil });
  try { ffpSezonSonu(S); } catch (e) { console.warn('ffp', e); }   // Finans kurulu: kadro maliyeti ve futbol kazancı (kulüp değişmeden, eski sezonla)
  // düşme / çıkma
  const kullanilan = kullanilanIsimler(D);
  const siralar = {};
  for (const lk of LIG_SIRASI) {
    const l = ozet.ligler[lk];
    dusmeCikma(D, lk, l.sira, l.altSira, r, kullanilan);
    siralar[lk] = l.sira; if (l.altSira.length) siralar[altKod(lk)] = l.altSira;
  }
  // kulüp değişikliği
  const oncekiKulup = kar.kulup, eskiKulup = ozet.issiz ? null : kar.kulup, donus = !!kar.issiz;   // donus: kulüpsüzdü; eski kulübüne dönse de arada yapılan alımlar onun değil
  if (yeniKulup && yeniKulup !== kar.kulup) { kar.kulup = yeniKulup; kar.taktik = null; kar.kond = {}; kar.liste = []; kar.cikis = []; kar.iliski = null; }
  kar.issiz = null; kar.basvurular = []; kar.isPazari = null; akademiTasi(D, kar);
  if (!D.ligler[D.kulupler[kar.kulup].lig]) throw new Error('Kulüp oynanabilir bir ligde değil');
  if (altMi(D.kulupler[kar.kulup].lig)) altKadroHazirla(D, D.kulupler[kar.kulup].lig, r, kullanilan);   // menajer 2. ligde: rakiplere kadro
  if (ozet.uyari && kar.kulup === oncekiKulup && !donus) uyariKoy(kar, { tur: 'sezon', ...(ozet.uyariNeden || { neden: 'sira', sira: ozet.benim.sira, bek: ozet.benim.beklenti }) }); else uyariSil(kar);   // yeni sezona son uyarıyla ya da temiz girilir; kulüp değişince uyarı kalmaz
  // evrim
  D.sezon += 1;
  try {
    const K = D.kulupler[kar.kulup]; if (kar.kulup !== oncekiKulup || donus) { if (eskiKulup) taksitBenim(D, eskiKulup); taksitMiras(D, kar.kulup); K.butce = Math.max(0, K.butce); }   // geldiği kulübün eski eksisi ona kalmaz; aşağıda eksiye düşerse kendi taksidindendir
    if (K.butce < 0 && K.ffpCeza) K.butce = Math.min(0, K.butce + K.ffpCeza);              // mali kural cezasından kalan eksi ertesi yaz silinir
    const od = taksitOde(D).filter(t => t.alici === kar.kulup || t.satan === kar.kulup); if (od.length) kar.taksitBildirim = od;
    if (K.butce < 0) K.butce = Math.min(0, K.butce + od.reduce((s, t) => s + (t.miras && t.alici === kar.kulup ? t.tutar : 0), 0));   // önceki yönetimin alımı eksiye düşüremez; menajerin kendi borcu devreder
  } catch (e) { console.warn('taksit', e); }
  for (const o of Object.values(D.oyuncular)) delete o.sariSay;   // sarı kart sayımı sezonla sıfırlanır (cezalar devreder)
  const rapor = yasla(D, r);
  const devir = kulupleriGuncelle(D, siralar, r, kar.issiz ? null : kar.kulup); delete kar.devirBildirim;
  if (devir?.kesilen >= 1e5 && kar.kulup === oncekiKulup && !donus) kar.devirBildirim = devir;   // yeni geldiği kulübün parası onun biriktirdiği değil
  ekipSezonSonu(D, siralar, r);                               // diğer kulüplerin teknik ekipleri
  sayacSifirla(D);                                            // sezon hesapları (satış, alım, ödül) sıfırdan
  try { ffpTahsil(D); } catch (e) { console.warn('ffp', e); }   // CFCB cezaları yeni bütçeden düşer, maaş bütçesi uzlaşma şartına çekilir
  // yaz transfer dönemi
  const kul = milliYalniz ? null : { kulup: kar.kulup, yon: yon(kar), dizilis: kar.taktik?.dizilis, tavsiye: takipListesi(kar), cikis: cikisListesi(kar) };
  pencereBitir(D);                                            // önceki dönem açık kaldıysa kapanır
  const tr = canli                                            // canlı: 1 Temmuz – 1 Eylül gün gün; değilse tek seferde (testler, eski akış)
    ? { ...pencereAc(D, { pencere: 'yaz', r, tetikler, kullanici: kul, ...pencereTarih('yaz', D.sezon, ulke(D, kar)) }), gercekCikis: [], canli: true }
    : transferDonemi(D, { pencere: 'yaz', r, tetikler, kullanici: kul });
  listeGuncelle(kar, tr.rapor); gercekGundem(D, kar, tr);
  kar.sdRapor = { yil: D.sezon, pencere: 'yaz', liste: tr.rapor, genc: rapor.genc.filter(o => o.kulup === kar.kulup).map(o => o.id) };
  kar.bekleyen = tr.bekleyen;
  // yeni fikstür ve kupalar (katılım geçen sezonun sıralarına göre)
  kar.sezon = SZ.serbestKur(D, D.kulupler[kar.kulup].lig, kar.kulup, (sz.tohum * 31 + 7) >>> 0);
  const katilim = Object.fromEntries(LIG_SIRASI.map(lk => [lk, ozet.ligler[lk].sira.filter(id => D.kulupler[id].lig === lk)]));
  katilim.kupaGalibi = Object.fromEntries(LIG_SIRASI.map(lk => [lk, ULUSAL[lk] ? ozet.kupalar?.[ULUSAL[lk].kod] || null : null]));
  kupalariKur(kar.sezon, D, { katilim, r });
  kar.sezonSonu = null;
  return { rapor, tr };
}

/* kış transfer dönemi: senin ocak ayındaki ilk maçından önce bir kez */
export function kisGerekli(sz) {
  if (sz?.tur !== 'serbest' || sz.v < 2 || sz.kis) return false;
  const sm = SZ.siradaki(sz);
  return !!sm && sm.zaman >= `${sz.yil + 1}-01-01`;
}
export function kisDonemi(S, tetikler = [], { canli = false } = {}) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon;
  const r = rng((sz.tohum ^ hash('kis' + sz.yil)) >>> 0);
  SZ.ilerle(sz, D, `${sz.yil + 1}-01-01`);
  const kul = kar.issiz ? null : { kulup: kar.kulup, yon: yon(kar), dizilis: kar.taktik?.dizilis, tavsiye: takipListesi(kar), cikis: cikisListesi(kar) };
  pencereBitir(D);
  const tr = canli                                            // canlı: 2 Ocak – 1 Şubat gün gün
    ? { ...pencereAc(D, { pencere: 'kis', r, tetikler, kullanici: kul, ...pencereTarih('kis', sz.yil, ulke(D, kar)) }), gercekCikis: [], canli: true }
    : transferDonemi(D, { pencere: 'kis', r, tetikler, kullanici: kul });
  listeGuncelle(kar, tr.rapor); gercekGundem(D, kar, tr);
  sz.kis = true;
  kar.sdRapor = { yil: D.sezon, pencere: 'kis', liste: tr.rapor, genc: [] };
  kar.bekleyen = tr.bekleyen;
  return tr;
}

/* teknik direktörün tavsiye listesi: SD'nin takibe aldıkları transfer döneminde önce denenir */
export const takipListesi = kar => (kar.liste || []).filter(x => x.karar === 'liste' && !x.sonuc).map(x => x.pid);
/* gerçek dünya gündemi: kulübümüz gerçekte biriyle yollarını ayırdı ya da kiraladıysa ve bu dönem olmadıysa satış/kiralık listesine;
   gerçekte transfer ettiği oyuncu bu dönem gelmediyse takip listesine girer (sonraki dönem SD yine dener) */
export function gercekGundem(D, kar, tr) {
  const K = D.kulupler[kar.kulup]; if (!K) return;
  for (const x of tr.gercekCikis || []) {
    const o = D.oyuncular[x.pid]; if (!o || o.kulup !== K.id) continue;
    const l = (kar.cikis ||= []).find(y => y.pid === o.id && !y.sonuc);
    if (l) { l.gercek = true; continue; }
    const e = cikisDegerlendir(D, K, o, x.tur);
    e.gercek = true; e.ozet = T(`Gerçek dünyada kulübümüz ${o.soyad} ile ${x.tur === 'sat' ? 'yollarını ayırdı' : 'kiralık anlaşma yaptı'}. Bu dönem olmadı; ${x.tur === 'sat' ? 'göndereceğim ilk isimlerden biri' : 'kiralık göndermek için uğraşıyorum'}.`, `In the real world our club ${x.tur === 'sat' ? 'parted ways with' : 'agreed a loan for'} ${o.soyad}. It didn't happen this window; ${x.tur === 'sat' ? 'he is one of the first I will move on' : 'I am working on loaning him out'}.`);
    kar.cikis.push(e);
  }
  for (const r of tr.rapor.filter(r => r.gercek && r.tur === 'olmadi' && !r.cikis)) {
    const o = D.oyuncular[r.pid]; if (!o || o.kulup === K.id || (kar.liste || []).some(y => y.pid === o.id && !y.sonuc)) continue;
    const e = tavsiyeDegerlendir(D, K, o, kar.sd || YONERGE_VARSAYILAN, kar.taktik?.dizilis);
    Object.assign(e, { karar: 'liste', gercek: true, ozet: T(`Gerçek dünyada kulübümüz bu oyuncuyu transfer etti. Bu dönem olmadı (${r.neden}); gündemimizde, takipteyim.`, `In the real world our club signed this player. It didn't happen this window (${r.neden}); he is on our agenda and I'm tracking him.`) });
    (kar.liste ||= []).push(e);
  }
  if ((kar.cikis || []).length > 30) kar.cikis = kar.cikis.slice(-30);
  if ((kar.liste || []).length > 40) kar.liste = kar.liste.slice(-40);
}
export const cikisListesi = kar => (kar.cikis || []).filter(x => !x.sonuc).map(x => ({ pid: x.pid, tur: x.tur }));
export function listeGuncelle(kar, rapor) {
  for (const x of rapor.filter(r => r.cikis)) {                       // satış / kiralık önerileri
    const l = (kar.cikis || []).find(y => y.pid === x.pid && !y.sonuc); if (!l) continue;
    if (x.tur !== 'olmadi') { l.sonuc = 'tamam'; l.sonucNeden = T(x.neden[0].toLocaleUpperCase('tr'), x.neden[0].toUpperCase()) + x.neden.slice(1) + (x.ucret ? ` (${paraYazi(x.ucret)}).` : '.'); }
    else { l.deneme = (l.deneme || 0) + 1; l.sonNeden = x.neden; if (l.deneme >= 2) { l.sonuc = 'olmadi'; l.sonucNeden = T(`İki dönemde de olmadı (${x.neden}). Listeden çıkardım.`, `It didn't happen in either window (${x.neden}). Removed from the list.`); } }
  }
  for (const x of rapor.filter(r => r.tavsiye)) {
    const l = (kar.liste || []).find(y => y.pid === x.pid && y.karar === 'liste' && !y.sonuc); if (!l) continue;
    if (x.tur === 'gelen') { l.sonuc = 'geldi'; l.sonucNeden = T('Transfer tamamlandı.', 'Transfer completed.'); }
    else { l.deneme = (l.deneme || 0) + 1; l.sonNeden = x.neden; if (l.deneme >= 2) { l.sonuc = 'olmadi'; l.sonucNeden = T(`İki dönemde de olmadı (${x.neden}). Listeden çıkardım.`, `It didn't happen in either window (${x.neden}). Removed from the list.`); } }
  }
  for (const b of kar.bekleyen || []) { const l = (kar.liste || []).find(y => y.pid === b.pid && !y.sonuc); if (l) l.sonNeden = T('Büyük transfer: onayını bekliyor.', 'Major transfer: awaiting your approval.'); }
}

/* yeni kariyer yaz kampında başlar (CM/FM gibi 1 Temmuz): yaz transfer dönemi açık, başkanla tanışma, hazırlık haftaları.
   Yalnız Serbest Sezon kulüp kariyerinde ve hiç maç oynanmamışken; Challenge sezon ortasında devralır. */
export function yazKampi(S) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon;
  if (!sz || sz.tur !== 'serbest' || kar.issiz || D.pencere || SZ.benimMaclar(sz).some(m => m.s)) return false;
  const { bas, son } = pencereTarih('yaz', D.sezon, ulke(D, kar)); if (!kar.gun || kar.gun <= bas) return false;
  const eski = kar.gun, r = rng((D.tohum ^ 0x7a3) >>> 0);
  const kul = { kulup: kar.kulup, yon: yon(kar), dizilis: kar.taktik?.dizilis, tavsiye: takipListesi(kar), cikis: cikisListesi(kar) };
  const tr = pencereAc(D, { pencere: 'yaz', r, tetikler: [], kullanici: kul, bas, son });
  listeGuncelle(kar, tr.rapor);
  kar.sdRapor = { yil: D.sezon, pencere: 'yaz', liste: tr.rapor, genc: [] };
  kar.gun = bas; if (kar.hd) kar.hd.raporGun = bas;
  for (const p of kar.posta || []) if (p.gun === eski) p.gun = bas;
  for (const h of kar.haberler || []) if (h.gun === eski) h.gun = bas;
  return true;
}
