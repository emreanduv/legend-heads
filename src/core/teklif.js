/* 📩 Gelen teklifler (FM'deki gibi): söylenti → resmî teklif → senin kararın.
   - Transfer döneminde bir kulübün SD'si bizim oyuncumuzu almak isterse doğrudan almaz, teklif yapar (dene → bekleyen 'teklif').
   - Söylentisi çıkan oyuncuya söylentideki kulüp dönem içinde gerçek teklif yapar; dönem dışında (Eylül–Aralık, Şubat–Mayıs)
     "dönem açılınca" anlaşması için teklif gelir.
   - Cevap: Kabul (dönem açıksa hemen, değilse dönem açıldığında), Pazarlık (karşı teklif; kulüp artırır ya da çekilir), Ret.
     Menajer yanıt verene kadar oyun ilerlemez (FM gibi). Oyuncu da konuşur: kendisini isteyen büyük kulübe gidemezse morali bozulabilir.
   Durum kar.teklifler'de (son 30 kayıt). */
import { rng, hash, clamp } from './rng.js';
import { T, A, paraYazi } from './metin.js';
import { transferEt, istenenUcret, gelmeIhtimali, ilk11 } from './sd.js';
import { maasHesapla, kulupGucu, ligItibar } from './dunya.js';
import { moralEkle } from './iliski.js';
import { postaEkle, cevapla } from './posta.js';

const OT = o => `${o.ad} ${o.soyad}`.trim();
const K = (D, id) => A(D.kulupler[id]?.ad) || '—';
const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const pencereAcikMi = D => !!D.pencere;
const SURE = 4;

const liste = kar => (kar.teklifler ||= []);
export const acikTeklifler = kar => (kar.teklifler || []).filter(t => t.durum === 'bekliyor');
export const bulTeklif = (kar, id) => (kar.teklifler || []).find(t => t.id === id);
const ustKulup = (D, kid) => kulupGucu(D, kid) * (0.85 + ligItibar(D.kulupler[kid].lig) * 0.25);

/* yeni teklif → posta */
export function teklifEkle(S, { pid, kulup, ucret, maas = null, kaynak = 'sd', donemDisi = false, tur = 0 }, posta = m => postaEkle(S.kariyer, m)) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], Kl = D.kulupler[kulup];
  if (!o || !Kl || o.kulup !== kar.kulup || kulup === kar.kulup) return null;
  if (acikTeklifler(kar).some(t => t.pid === pid && t.kulup === kulup)) return null;
  const deger = istenenUcret(D, o);
  const t = { id: `t${hash(pid + kulup + kar.gun + '#' + (kar.teklifler?.length || 0)) >>> 0}`.slice(0, 12),   // pazarlıktaki yeni teklif aynı gün gelir: kimlik ayrı olmalı (yoksa mail yazılmaz, teklif sessizce düşerdi)
    pid, kulup, ucret: Math.round(ucret / 5e4) * 5e4, maas: maas || Math.max(maasHesapla(o, Kl), Math.round(o.sozlesme.maas * 1.1)), deger, gun: kar.gun, son: gunEkle(kar.gun, SURE), durum: 'bekliyor', kaynak, donemDisi, tur };
  liste(kar).unshift(t); if (kar.teklifler.length > 30) kar.teklifler.length = 30;
  t.kaynak = kaynak;
  if (kar.sd?.satis === 'yrd') sdTeklifCevabi(S, t, posta); else teklifPostasi(S, t, posta);
  return t;
}
/* Yönetim tarzı → gelen teklifler: Yardımcım. SD'nin kuralı: ilk 11'deki, ilk 14'teki ya da yerine adam olmayan oyuncu ancak değerinin çok üstünde
   satılır; öbürleri değerine yakın teklifle gider, düşük teklifte bir kez pazarlık edilir. Yalnız ekranda görünen bilgiyi kullanır. */
export function sdTeklifKarari(S, t) {
  const D = S.D, kar = S.kariyer, B = D.kulupler[kar.kulup], o = D.oyuncular[t.pid], oran = t.ucret / Math.max(1, t.deger);
  const O = B.oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((a, b) => b.ca - a.ca), sira = O.indexOf(o);
  const ayni = O.filter(x => x !== o && x.mevki === o.mevki && !x.sakat).length, satista = (kar.cikis || []).some(x => x.pid === o.id && !x.sonuc);
  if (O.length <= 20) return { k: 'red', neden: T('kadromuz dar, kimseyi bırakamayız', 'our squad is thin and we cannot let anyone go') };
  if (satista && oran >= 0.8) return { k: 'kabul', neden: T('onu sen satışa çıkarmıştın', 'you had put him up for sale') };
  const kilit = sira < 14 || ilk11(D, B).has(o.id) || ayni < 1;
  if (kilit) return oran >= 1.5 ? { k: 'kabul', neden: T('önemli bir oyuncu ama teklif değerinin çok üstünde', 'he is important, but the bid is far above his value') }
    : { k: 'red', neden: ayni < 1 ? T('mevkisinde yerine oynayacak kimse yok', 'nobody else in the squad plays his position') : T('takımın önemli oyuncularından', 'he is one of our key players') };
  if (oran >= 0.95) return { k: 'kabul', neden: T('ilk planda değil ve teklif değerini karşılıyor', 'he is not a first choice and the bid matches his value') };
  return t.tur < 1 ? { k: 'pazarlik' } : { k: 'red', neden: T('teklif değerinin altında kaldı', 'the bid stayed below his value') };
}
function sdTeklifCevabi(S, t, posta) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[t.pid], x = sdTeklifKarari(S, t), sessiz = [];
  const sonuc = teklifCevap(S, t.id, x.k, m => (x.k === 'pazarlik' ? posta : m => sessiz.push(m))(m));
  const cekildi = x.k === 'pazarlik' && t.durum === 'cekildi';
  if (x.k === 'pazarlik' && !cekildi) return;                            // yükselen teklif kendi cevabını yazdı
  const oldu = x.k === 'kabul' && ['tamam', 'anlasti'].includes(t.durum);
  posta({ kat: 'sd', onem: 1, ref: { oyuncu: o.id }, baslik: oldu ? T(`🧑‍💼 ${OT(o)} için ${K(D, t.kulup)} teklifini kabul ettim`, `🧑‍💼 I accepted ${K(D, t.kulup)}'s bid for ${OT(o)}`) : T(`🧑‍💼 ${OT(o)} için ${K(D, t.kulup)} teklifi kapandı`, `🧑‍💼 ${K(D, t.kulup)}'s bid for ${OT(o)} is closed`),
    metin: `${T(`Hocam, teklif ${paraYazi(t.ucret)}, oyuncunun değeri ${paraYazi(t.deger)}.`, `Boss, the bid was ${paraYazi(t.ucret)} and his value is ${paraYazi(t.deger)}.`)}${x.neden ? ` ${T('Nedenim', 'My reason')}: ${x.neden}.` : ''}\n\n${[sonuc, ...sessiz.map(m => m.metin)].filter((a, i, L) => a && L.indexOf(a) === i).join('\n\n')}`,
    eylem: { act: 'nav', v: 'tarz', etiket: T('🎛️ Bu işi kim yapsın?', '🎛️ Who handles this?') } });
}
/* teklif maili: karar verilmeden oyun ilerlemez (zorunlu) */
function teklifPostasi(S, t, posta) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[t.pid], Kl = D.kulupler[t.kulup], pid = t.pid, kulup = t.kulup, kaynak = t.kaynak, donemDisi = t.donemDisi, deger = t.deger || istenenUcret(D, o);
  if (!o || !Kl) return;
  const istek = gelmeIhtimali(D, o, Kl), buyuk = ustKulup(D, kulup) > ustKulup(D, kar.kulup) * 1.05;
  const oyuncuSoz = istek >= 0.62 ? T(`${OT(o)} bu teklifi duyunca heyecanlandı; gitmek istiyor.`, `${OT(o)} is excited by the offer and wants to go.`)
    : istek <= 0.35 ? T(`${OT(o)} kulübünde mutlu, gitmeye pek niyeti yok.`, `${OT(o)} is happy here and has little interest in leaving.`)
    : T(`${OT(o)} kararsız; menajerin fikrini bekliyor.`, `${OT(o)} is undecided and waiting for your view.`);
  const oran = t.ucret / Math.max(1, deger);
  const sdSoz = oran >= 1.15 ? T('Bu, piyasa değerinin epey üstünde; kaçırılmayacak bir teklif.', 'This is well above his market value; hard to turn down.')
    : oran >= 0.95 ? T('Piyasa değerine yakın, makul bir teklif.', 'A fair offer, close to his market value.')
    : T('Piyasa değerinin altında; pazarlık payı var.', 'Below his market value; there is room to negotiate.');
  posta({ kat: 'sd', onem: 2, ref: { oyuncu: pid }, anahtar: `teklif-${t.id}`, teklif: t.id, zorunlu: true,   // FM gibi: karar verilmeden oyun ilerlemez
    baslik: T(`📩 Resmî teklif: ${K(D, kulup)} → ${OT(o)} (${paraYazi(t.ucret)})`, `📩 Official bid: ${K(D, kulup)} for ${OT(o)} (${paraYazi(t.ucret)})`),
    metin: T(`Hocam, ${K(D, kulup)} ${OT(o)} için resmî teklif yaptı${kaynak === 'soylenti' ? ' (haftalardır konuşulan ilgi resmîleşti)' : ''}.\n\n• Bonservis: ${paraYazi(t.ucret)}\n• Piyasa değeri: ${paraYazi(deger)}\n• Oyuncuya önerilen maaş: ${paraYazi(t.maas)}/hafta\n${donemDisi ? '• Transfer, dönem açılınca tamamlanır.\n' : ''}\n${sdSoz} ${oyuncuSoz}${buyuk ? '' : ''}\n\nKarar senin: sen yanıt verene kadar oyun ilerlemez.`,
      `Boss, ${K(D, kulup)} have made an official bid for ${OT(o)}${kaynak === 'soylenti' ? ' (the interest we have been hearing about is now official)' : ''}.\n\n• Fee: ${paraYazi(t.ucret)}\n• Market value: ${paraYazi(deger)}\n• Wage offered to the player: ${paraYazi(t.maas)}/week\n${donemDisi ? '• The move would go through when the window opens.\n' : ''}\n${sdSoz} ${oyuncuSoz}\n\nThe decision is yours: the game will not move on until you reply.`),
    eylem: { act: 'teklif', v: `${t.id}:kabul`, etiket: T('✅ Kabul et', '✅ Accept') },
    eylem2: { act: 'teklif', v: `${t.id}:pazarlik`, etiket: T('💬 Pazarlık: daha fazla iste', '💬 Negotiate: ask for more') },
    eylem3: { act: 'teklif', v: `${t.id}:red`, etiket: T('❌ Reddet', '❌ Reject') } });
}

/* transferi yap (dönem açıkken) */
function tamamla(S, t, posta) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[t.pid], Kl = D.kulupler[t.kulup];
  if (!o || !Kl || o.kulup !== kar.kulup) { t.durum = 'dustu'; return false; }
  const bilgi = { pencere: D.pencere?.pencere };
  transferEt(D, o, Kl, t.ucret, t.maas, bilgi);
  if (D.pencere) D.pencere.rezerve = [...new Set([...(D.pencere.rezerve || []), o.id])];
  t.durum = 'tamam';
  if (kar.soylenti) delete kar.soylenti[o.id];
  posta({ kat: 'sd', onem: 2, ref: { oyuncu: o.id }, baslik: T(`✍️ ${OT(o)} ${K(D, t.kulup)} yolcusu`, `✍️ ${OT(o)} joins ${K(D, t.kulup)}`),
    metin: T(`${OT(o)} ${paraYazi(t.ucret)} bonservisle ${K(D, t.kulup)} kulübüne transfer oldu. Bedel transfer bütçemize eklendi.${bilgi.oyuncuPayi ? ` Uluslararası 2027 transfer kuralı gereği bonservisin %5'i (${paraYazi(bilgi.oyuncuPayi)}) oyuncuya ödendi.` : ''}`, `${OT(o)} has joined ${K(D, t.kulup)} for ${paraYazi(t.ucret)}. The fee has been added to our transfer budget.${bilgi.oyuncuPayi ? ` Under the 2027 international transfer rules 5% of the fee (${paraYazi(bilgi.oyuncuPayi)}) went to the player.` : ''}`) });
  return true;
}

/* menajerin cevabı → bildirim metni */
export function teklifCevap(S, id, cevap, posta = m => postaEkle(S.kariyer, m)) {
  const D = S.D, kar = S.kariyer, t = bulTeklif(kar, id);
  for (const p of kar.posta || []) if (p.teklif === id) { p.cevaplandi = true; p.okundu = true; }
  if (!t || t.durum !== 'bekliyor') return T('Bu teklif artık geçerli değil.', 'This offer is no longer valid.');
  const o = D.oyuncular[t.pid], Kl = D.kulupler[t.kulup];
  if (!o || o.kulup !== kar.kulup) { t.durum = 'dustu'; return T('Oyuncu artık kadroda değil.', 'The player is no longer in the squad.'); }
  for (const p of kar.posta || []) if (p.teklif === id) { p.cevaplandi = true; p.okundu = true; }
  const r = rng(hash(id + cevap + kar.gun) >>> 0), istek = gelmeIhtimali(D, o, Kl);
  if (cevap === 'kabul') {
    if (r() > istek + 0.25) { t.durum = 'oyuncuRed'; moralEkle(kar, o.id, 0.5); return T(`Teklifi kabul ettin ama ${OT(o)} ${K(D, t.kulup)} ile anlaşmadı: kulübünde kalmak istiyor.`, `You accepted, but ${OT(o)} did not agree terms with ${K(D, t.kulup)}: he wants to stay.`); }
    if (pencereAcikMi(D)) { tamamla(S, t, posta); return T(`Anlaşma tamam: ${OT(o)} ${paraYazi(t.ucret)} karşılığında ${K(D, t.kulup)} kulübüne gitti.`, `Deal done: ${OT(o)} joins ${K(D, t.kulup)} for ${paraYazi(t.ucret)}.`); }
    t.durum = 'anlasti';
    return T(`Anlaşma tamam: ${OT(o)} transfer dönemi açılınca ${K(D, t.kulup)} kulübüne gidecek (${paraYazi(t.ucret)}).`, `Agreed: ${OT(o)} will join ${K(D, t.kulup)} when the window opens (${paraYazi(t.ucret)}).`);
  }
  if (cevap === 'red') {
    t.durum = 'red';
    const k = o.kisilik || {};
    if (istek >= 0.6 && (k.hir ?? 11) >= 13) { moralEkle(kar, o.id, -2); return T(`Teklifi reddettin. ${OT(o)} bu karara çok kırıldı; gitmek istiyordu. Onunla konuşmak isteyebilirsin.`, `You rejected the bid. ${OT(o)} is very upset; he wanted to go. You may want to talk to him.`); }
    moralEkle(kar, o.id, istek < 0.4 ? 0.5 : -0.3);
    if (kar.iliski && ustKulup(D, kar.kulup) >= ustKulup(D, t.kulup)) kar.iliski.taraftar = clamp(kar.iliski.taraftar + 1, 0, 100);
    return T(`${K(D, t.kulup)} kulübünün teklifini reddettin. ${OT(o)} kadroda kalıyor.`, `You rejected ${K(D, t.kulup)}'s bid. ${OT(o)} stays.`);
  }
  // pazarlık: kulüp artırır ya da çekilir
  t.tur++;
  const iste = Math.round(Math.max(t.ucret * 1.25, t.deger * 1.15) / 5e4) * 5e4;
  const sinir = t.deger * (1.1 + (ustKulup(D, t.kulup) / Math.max(1, ustKulup(D, kar.kulup)) - 1) * 0.8) * (t.kaynak === 'soylenti' ? 1.15 : 1);
  const butce = Kl.butce + (t.donemDisi ? Kl.butce * 0.3 : 0);
  const ok = t.tur <= 2 && iste <= sinir * (0.9 + r() * 0.35) && iste <= butce * 1.1;
  if (!ok) { t.durum = 'cekildi'; return T(`${K(D, t.kulup)} ${paraYazi(iste)} isteğini fazla buldu ve masadan kalktı.`, `${K(D, t.kulup)} found your ${paraYazi(iste)} demand too high and walked away.`); }
  const yeni = Math.round(Math.min(iste, t.ucret + (iste - t.ucret) * (0.6 + r() * 0.4)) / 5e4) * 5e4;
  t.durum = 'yenilendi';
  teklifEkle(S, { pid: t.pid, kulup: t.kulup, ucret: yeni, maas: t.maas, kaynak: t.kaynak, donemDisi: t.donemDisi, tur: t.tur }, posta);
  const yt = acikTeklifler(kar).find(x => x.pid === t.pid && x.kulup === t.kulup); if (yt) yt.tur = t.tur;
  return T(`${K(D, t.kulup)} teklifini ${paraYazi(yeni)}'ya çıkardı. Yeni teklif gelen kutunda.`, `${K(D, t.kulup)} raised their bid to ${paraYazi(yeni)}. The new offer is in your inbox.`);
}

/* günlük: süresi dolan teklifler, dönem açılınca anlaşmalar, söylentiden teklife */
export function teklifGunluk(S, bugun, posta) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz) return;
  for (const t of acikTeklifler(kar)) if (t.son <= bugun && !(kar.posta || []).some(p => p.teklif === t.id)) { t.son = gunEkle(bugun, SURE); teklifPostasi(S, t, posta); }   // eski kayıtlarda maili yazılmamış teklif: önce sorulur
  for (const t of acikTeklifler(kar)) if (t.son <= bugun) {
    if ((kar.posta || []).some(p => p.teklif === t.id && p.zorunlu && !p.cevaplandi)) { t.son = gunEkle(bugun, 1); continue; }   // yanıt bekleyen teklif kendiliğinden düşmez: karar menajerin
    t.durum = 'sure';
    for (const p of kar.posta || []) if (p.teklif === t.id) p.cevaplandi = true;
    const o = D.oyuncular[t.pid];
    if (o) posta({ kat: 'sd', onem: 1, ref: { oyuncu: o.id }, baslik: T(`SD, ${K(D, t.kulup)} teklifini reddetti`, `DoF rejected ${K(D, t.kulup)}'s bid`), metin: T(`Hocam, ${OT(o)} için gelen ${paraYazi(t.ucret)} teklifine cevap vermediğin için reddettim. Oyuncu kadroda kalıyor.`, `Boss, you did not reply to the ${paraYazi(t.ucret)} bid for ${OT(o)}, so I turned it down. He stays.`) });
  }
  if (pencereAcikMi(D)) for (const t of (kar.teklifler || []).filter(x => x.durum === 'anlasti')) tamamla(S, t, posta);
  // söylenti → teklif
  const B = D.kulupler[kar.kulup]; if (!B) return;
  const acik = pencereAcikMi(D), md = bugun.slice(5), sezonIci = (md >= '09-05' && md <= '12-20') || (md >= '02-05' && md <= '05-20');
  const r = rng(hash('tklf' + kar.kulup + bugun) >>> 0);
  for (const [pid, x] of Object.entries(kar.soylenti || {})) {
    const o = D.oyuncular[pid]; if (!o || o.kulup !== kar.kulup || x.teklif) continue;
    const Kl = D.kulupler[x.kulup]; if (!Kl) continue;
    const p = acik ? 0.09 : sezonIci && new Date(bugun + 'T12:00:00Z').getUTCDay() === 1 ? 0.22 : 0;
    if (!p || r() >= p) continue;
    const deger = istenenUcret(D, o), ucret = deger * (0.8 + r() * 0.35);
    if (ucret > Kl.butce * (acik ? 1.05 : 1.4)) { x.teklif = 'butce'; continue; }
    x.teklif = bugun;
    teklifEkle(S, { pid, kulup: x.kulup, ucret, kaynak: 'soylenti', donemDisi: !acik }, posta);
  }
}

/* ---------- sportif direktörün sezon içi sözleşme işleri (FM'deki gibi): Ekim–Mayıs her ayın başında, sözleşmesi bu yaz
   bitecek oyuncularla masaya oturur. Kadroda tutulmak istenen oyuncu kabul ederse sözleşme uzar; reddederse yazın bedelsiz
   gidebilir (Ocak'ta satmak menajerin elindedir). Tutulmak istenmeyenler için menajere haber verilir.
   "Sözleşmeleri ben yönetirim" seçiliyse SD yalnız hatırlatır. ---------- */
export function sdSozlesmeAylik(S, bugun, posta) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar?.kulup]; if (!K || kar.issiz) return;
  const ay = +bugun.slice(5, 7); if (!(ay >= 10 || ay <= 5)) return;
  if (kar.sd?.sozlesme === 'menajer') return;
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !o.kiralik).sort((a, b) => b.ca - a.ca), hedef = kulupGucu(D, K.id);
  const r = rng(hash('sdsoz' + K.id + bugun) >>> 0);
  const aday = O.filter(o => o.sozlesme.bitis <= D.sezon + 1 && !(o.uzatma?.sezon === D.sezon && (o.uzatma.karar !== 'red' || o.uzatma.deneme >= 2 || o.uzatma.gun > gunEkle(bugun, -55)))).slice(0, 2);
  for (const o of aday) {
    const i = O.indexOf(o);
    const ister = (i < 18 && o.yas <= 32) || (o.yas <= 23 && o.pa >= hedef * 0.95) || (o.mevki === 'KL' && i < 22 && o.yas <= 35);
    if (!ister) {
      o.uzatma = { sezon: D.sezon, karar: 'birak', gun: bugun };
      posta({ kat: 'sd', onem: 1, ref: { oyuncu: o.id }, baslik: T(`SD: ${OT(o)} ile yollar yazın ayrılacak`, `DoF: ${OT(o)} will leave in the summer`),
        metin: T(`Hocam, ${OT(o)} (${o.yas}) sözleşmesi bu yaz bitiyor. ${o.yas > 32 ? 'Yaşı ilerledi' : 'Kadrodaki yeri geride kaldı'}; sözleşmesini uzatmayı düşünmüyorum. Yazın bedelsiz ayrılacak. Satmak ya da kiralamak istersen dönem açılınca söylemen yeter; tutmak istersen sözleşme görüşmesini sen yapabilirsin.`,
          `Boss, ${OT(o)} (${o.yas}) is out of contract this summer. ${o.yas > 32 ? 'He is getting on' : 'He has slipped down the pecking order'}, so I do not plan to renew. He will leave on a free. Tell me if you want to sell or loan him when the window opens, or negotiate an extension yourself.`) });
      continue;
    }
    const k = o.kisilik || {}, fazla = o.ca > hedef * 1.1, deneme = (o.uzatma?.sezon === D.sezon ? o.uzatma.deneme || 1 : 0) + 1;
    const p = clamp(0.78 + ((k.sad ?? 11) - 11) / 30 - ((k.hir ?? 11) - 11) / 40 - (fazla ? 0.3 : 0) + (deneme > 1 ? 0.15 : 0), 0.12, 0.95);
    if (r() < p) {
      const yil = Math.max(o.yas <= 24 ? 4 : o.yas <= 29 ? 3 : o.yas <= 31 ? 2 : 1, o.sozlesme.bitis + 1 - D.sezon);   // en az bir yaz uzar: 32 yaş üstünde "uzadı" denip aynı yaz bitiyordu
      const maas = Math.round(Math.max(o.sozlesme.maas * (deneme > 1 ? 1.25 : 1.1), maasHesapla(o, K)) / 500) * 500;
      if (kar.sd?.sozlesme === 'sor') {                          // Yönetim tarzı → sözleşme: Bana sor
        o.uzatma = { sezon: D.sezon, karar: 'sor', gun: bugun, yil, maas };
        posta({ kat: 'sd', onem: 2, zorunlu: true, anahtar: `imza-${o.id}-${bugun}`, ref: { oyuncu: o.id, imza: o.id }, baslik: T(`✍️ İmza bekliyor: ${OT(o)}`, `✍️ Ready to sign: ${OT(o)}`),
          metin: T(`Hocam, ${OT(o)} (${o.yas}) ile anlaştım; imza için onayını bekliyorum.\n\n• Yeni sözleşme: ${D.sezon + yil} yazına kadar\n• Haftalık maaş: ${paraYazi(maas)} (şimdi ${paraYazi(o.sozlesme.maas)})\n• Kadrodaki sırası: ${i + 1}\n\nOnaylamazsan sözleşmesi bu yaz biter ve bedelsiz ayrılır; istersen masaya kendin oturabilirsin.`,
            `Boss, I have agreed terms with ${OT(o)} (${o.yas}) and need your approval to sign.\n\n• New contract: until summer ${D.sezon + yil}\n• Weekly wage: ${paraYazi(maas)} (now ${paraYazi(o.sozlesme.maas)})\n• Squad ranking: ${i + 1}\n\nIf you turn it down his contract runs out this summer and he leaves on a free; you can still negotiate with him yourself.`),
          eylem: { act: 'imza', v: `${o.id}:evet`, etiket: T('✅ Onayla', '✅ Approve') }, eylem2: { act: 'imza', v: `${o.id}:hayir`, etiket: T('❌ Reddet', '❌ Turn down') } });
        continue;
      }
      o.sozlesme = { ...o.sozlesme, bitis: D.sezon + yil, maas };
      o.uzatma = { sezon: D.sezon, karar: 'tamam', gun: bugun };
      posta({ kat: 'sd', onem: 1, ref: { oyuncu: o.id }, baslik: T(`✍️ Sözleşme uzadı: ${OT(o)}`, `✍️ New contract: ${OT(o)}`),
        metin: T(`Hocam, ${OT(o)} ile anlaştık: sözleşmesi ${D.sezon + yil} yazına kadar uzadı, haftalık maaşı ${paraYazi(maas)}.${deneme > 1 ? ' İlk teklifi reddetmişti; maaşı artırınca imzaladı.' : ''}`,
          `Boss, we have agreed terms with ${OT(o)}: his contract now runs to summer ${D.sezon + yil} at ${paraYazi(maas)} a week.${deneme > 1 ? ' He turned down our first offer; he signed once we raised the wage.' : ''}`) });
    } else {
      o.uzatma = { sezon: D.sezon, karar: 'red', gun: bugun, deneme };
      posta({ kat: 'sd', onem: 2, ref: { oyuncu: o.id }, baslik: T(`⚠️ ${OT(o)} sözleşme teklifimizi reddetti`, `⚠️ ${OT(o)} rejected our contract offer`),
        metin: T(`Hocam, ${OT(o)} ile masaya oturdum ama ${deneme > 1 ? 'artırdığımız teklifi de' : 'teklifimizi'} reddetti${fazla ? '; kendini daha büyük bir kulüpte görüyor' : ''}. ${deneme > 1 ? 'Böyle giderse yazın bedelsiz gidecek. Ocak\'ta gelen bir teklifi değerlendirmek mantıklı olabilir.' : 'Birkaç ay sonra daha iyi bir teklifle yeniden deneyeceğim.'}`,
          `Boss, I sat down with ${OT(o)} but he rejected ${deneme > 1 ? 'even our improved offer' : 'our offer'}${fazla ? '; he sees himself at a bigger club' : ''}. ${deneme > 1 ? 'At this rate he will leave on a free; it may be wise to consider January bids.' : 'I will try again in a few months with a better offer.'}`) });
    }
  }
}
/* SD'nin hazırladığı sözleşmeye menajerin cevabı */
export function imzaCevap(S, pid, evet) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[pid], u = o?.uzatma;
  cevapla(kar, p => p.ref?.imza === pid);
  if (!o || o.kulup !== kar.kulup || u?.karar !== 'sor') return T('Bu sözleşme artık geçerli değil.', 'This contract is no longer on the table.');
  if (!evet) { o.uzatma = { sezon: u.sezon, karar: 'birak', gun: kar.gun }; return T(`${OT(o)} ile sözleşme uzatılmadı.`, `${OT(o)}'s contract was not renewed.`); }
  o.sozlesme = { ...o.sozlesme, bitis: u.sezon + u.yil, maas: u.maas }; o.uzatma = { sezon: u.sezon, karar: 'tamam', gun: kar.gun };
  return T(`${OT(o)} imzaladı: ${o.sozlesme.bitis} yazına kadar, haftalık ${paraYazi(u.maas)}.`, `${OT(o)} signed until summer ${o.sozlesme.bitis} at ${paraYazi(u.maas)} a week.`);
}
