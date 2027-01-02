/* Günlük akış (FM'deki gibi gün gün): her "Devam" bir gün ilerletir.
   O gün dünyada oynanan maçlar, iyileşmeler, kondisyon, antrenman, haftalık/aylık raporlar, transfer dönemi ve haberler burada işlenir.
   Kullanıcının kendi maçı olan günde ilerleme durur (maç önü ekranı). Dönen: o gün gelen kutusuna düşen mesajlar. */
import { oynayamaz, yarismaGeri } from './kural.js';
import { surprizGunluk } from './surpriz.js';
import { kulupRaporu, sakatlikBildir } from './kulupRaporu.js';
import { ekipKur, ekipKurPostasi } from './teknikEkip.js';
import * as SZ from './sezon.js';
import { kulupGucu, ekonomiAyarla, GELIR_ORAN } from './dunya.js';
import { rng, hash, clamp } from './rng.js';
import { iyilestir, sakatla, sakatlikUret, macRiski, donusYazi } from './saglik.js';
import { gunAl, gunEkle, gunFark, haftaGunu, ayBasi, gunYazi } from './takvim.js';
import { postaEkle } from './posta.js';
import { kornerciOneri } from './taktik.js';
import { gecmisOzet } from './gecmis.js';
/* transfer raporunda gelen her oyuncunun geçmişi: son kulübü, maç/gol, önceki kulüpler, A milli */
const gelGecmis = (D, gel, en = false) => { const L = gel.map(x => D.oyuncular[x.pid]).filter(Boolean).map(o => { const z = gecmisOzet(D, o, en); return z ? `\n• ${OT(o)}: ${z}` : ''; }).join(''); return L ? (en ? '\n\nTheir background:' : '\n\nGelenlerin geçmişi:') + L : ''; };
import { haberEkle, macHaberleri, sakatlikHaberleri, transferHaberleri, haberSuz, seri } from './haberUret.js';
import { ANTRENMAN, antrenmanAl, iliskiHazirla, moralAl, moralEkle, moralYazi, takimMorali, seviyeYazi, haftalikIliski, huzursuzlukHaftalik, macSonuIliski, sozTakip, taraftarPaylas, beklenen } from './iliski.js';
import { ek, tek } from './dil.js';
import { TESIS, tesisGunluk, tesisYazi } from './tesis.js';
import { soylentiHaftalik, talipBul } from './soylenti.js';
import { dinamikHaftalik } from './dinamik.js';
import { agabeyHaftalik } from './agabey.js';
import { alYazi } from './aliskanlik.js';
import { MEVKI } from '../data/ozellikler.js';
import { hocalarHaftalik } from './hocalar.js';
import { haftalikOturma } from './oturma.js';
import { ikinciCalisilir } from './macPlani.js';
import { macTaktigi } from './rakipRapor.js';
import { gelisimHaftalik, gelisimRaporu, progAl, YOGUN } from './gelisim.js';
import { takipHaftalik } from './takip.js';
import { beklenti } from './beklenti.js';
import { ekipDegerlendir, kondEk, riskCarpani } from './ekip.js';
import { issizDurum, basvuruIsle, bosIsleriTazele, gorevdenAlinmaKontrol, uyariTazele } from './is.js';
import { sonUyari, uyariMektubu } from './sonUyari.js';
import { milliIlerle } from './milli.js';
import * as MT from './millitakim.js';
import { pencereIsle } from './pencere.js';
import { hazirlikGunluk } from './hazirlik.js';
import { kiralikPosta } from './kiralik.js';
import { sure, gelenleriYaz, bizimMac } from './sure.js';
import { yedekHaftalik, yedekPosta, yedekOran } from './yedek.js';
import { pencereTarih, pencereUlke } from '../data/pencereler.js';
import { teklifGunluk, sdSozlesmeAylik } from './teklif.js';
import { yonetimSezonSonu } from './yonetim.js';
import { duzenGunluk, duzenMacSonrasi } from './duzen.js';
import { scoutHaftalik, agHaftalik } from './scout.js';
import { macSonrasiCamia, aylikCamia, sezonSonuCamia } from './camia.js';
import { opsiyonIsle } from './opsiyon.js';
import { anlasmalariIsle, gozlemleriIsle, sozlesmeUyarisi, kesifRaporu, serbestKalmaHaftalik, payOdemeleri, primOde } from './muzakere.js';
import { sezonHesap, biletMac } from './finans.js';
import { ffpAylik, ffpPostalari } from './ffp.js';
import { uyrukBilgi, LIG_UYRUK } from '../data/names/havuz.js';
import { T, A as AD, C, sira as siraEn, DILK, paraYazi } from './metin.js';

const K = (D, id) => AD(D.kulupler[id]?.ad) || '—';
const OT = o => `${o.ad} ${o.soyad}`.trim();
const MV = m => DILK.en ? ({ KL: 'GK', SĞB: 'RB', STP: 'CB', SLB: 'LB', DOS: 'DM', MOS: 'CM', OOS: 'AM', SĞO: 'RM', SLO: 'LM', SĞK: 'RW', SLK: 'LW', SF: 'ST' })[m] || m : m;

/* ---------- başlangıç / eski kayıt uyumu ---------- */
export function takvimHazirla(S, { yeniKariyer = false } = {}) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon; if (!sz) return;
  iliskiHazirla(kar, D);
  kar.posta ||= []; kar.haberler ||= []; kar.hd ||= {}; kar.antrenman ||= 'denge';
  if (kar.gun) return;
  const bm = SZ.benimMaclar(sz), oyn = bm.filter(m => m.benim && m.s), sm = SZ.siradaki(sz);
  const bugunGercek = new Date().toISOString().slice(0, 10);
  if (oyn.length) kar.gun = oyn.reduce((a, m) => gunAl(m.zaman) > a ? gunAl(m.zaman) : a, '');
  else if (sm && sz.tur === 'challenge') kar.gun = sm.zaman ? gunEkle(gunAl(sm.zaman), -1) : bugunGercek;   // devraldığın maçtan bir gün önce
  else if (sm) {
    const ilkAcik = sz.maclar.filter(m => !m.s && m.zaman).reduce((a, m) => !a || m.zaman < a ? m.zaman : a, '');
    const ilk = [gunAl(sm.zaman), gunAl(ilkAcik)].filter(Boolean).sort()[0];
    kar.gun = ilk ? gunEkle(ilk, -6) : bugunGercek;
  } else kar.gun = bugunGercek;
  kar.hd.raporGun = kar.gun;
  if (sz.tur === 'challenge') {
    kar.hd.ch = sz.maclar.filter(m => m.s).map(m => m.id);
    const sonH = SZ.gercekSonHafta(sz), hm = sz.maclar.filter(m => m.hafta === sonH && m.s);   // devraldığın an: gerçek dünyada son haftanın haberleri
    if (hm.length) for (const h of haberSuz(macHaberleri({ D, sz, kar, gun: kar.gun }, hm), 8)) haberEkle(kar, { gun: gunAl(hm[0].zaman) || kar.gun, ...h });
  } else if (!kar.haberler.length && !sz.maclar.some(m => m.s)) sezonOnizleme(S);   // eski kayıtta sezon ortasında önizleme yazılmaz
  if (yeniKariyer || !kar.posta.length) hosgeldin(S);
}

/* sezon önizlemesi: her ligde güce göre şampiyonluk adayları ve düşme hattı */
export function sezonOnizleme(S) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, g = kar.gun;
  for (const lk of Object.keys(sz.ligler || {})) {
    const L = D.ligler[lk].kulupler.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]);
    const aday = L.slice(0, 3).map(x => K(D, x[0])), alt = L.slice(-3).map(x => K(D, x[0]));
    haberEkle(kar, { gun: g, kat: 'lig', lig: lk, onem: 2, k: L.slice(0, 2).map(x => x[0]), anahtar: `onizleme-${lk}-${sz.yil}`,
      baslik: T(`${sz.sezon} ${D.ligler[lk].ad} önizlemesi: favori ${aday[0]}`, `${sz.sezon} ${AD(D.ligler[lk].ad)} preview: ${aday[0]} the favourites`),
      metin: T(`Kadro güçlerine göre şampiyonluk yarışında ${aday.join(', ')} öne çıkıyor. Kâğıt üstünde en zor sezonu ${alt.join(', ')} geçirecek.`, `On squad strength, ${aday.join(', ')} lead the title race. On paper, ${alt.join(', ')} face the toughest season.`) + `${(() => { const z = sz.maclar.filter(m => m.lig === lk && m.zaman).reduce((a, m) => !a || m.zaman < a ? m.zaman : a, ''); return z ? T(` İlk düdük ${gunYazi(gunAl(z), true)}.`, ` The season kicks off on ${gunYazi(gunAl(z), true)}.`) : ''; })()}` });
  }
}
function hosgeldin(S) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, k = D.kulupler[kar.kulup], g = kar.gun;
  const [bek, bekAc] = beklenti(D, k.id);
  const sm = SZ.siradaki(sz);
  postaEkle(kar, { gun: g, kat: 'yonetim', onem: 1, anahtar: `hosgeldin-${sz.sezon}-${k.id}`, baslik: T(`${k.ad} ailesine hoş geldiniz`, `Welcome to ${AD(k.ad)}`),
    metin: T(`Sayın ${kar.menajer},\n\n${k.ad} yönetim kurulu adına sizi aramızda görmekten mutluluk duyuyoruz. ${sz.tur === 'challenge' ? 'Takımı sezonun ortasında devralıyorsunuz; fikstür ve diğer bütün sonuçlar gerçek dünyadan gelecek.' : `${sz.sezon} sezonunda sizden beklentimiz: ${bek.toLocaleLowerCase('tr-TR')}. ${bekAc}`}\n\nTransfer ve sözleşme işlerini sportif direktörümüz yürütecek; siz sahaya odaklanın. Güveniniz, sonuçlarla büyüyecek.\n\nBaşarılar dileriz.`,
      `Dear ${kar.menajer},\n\nOn behalf of the ${AD(k.ad)} board, we are delighted to welcome you. ${sz.tur === 'challenge' ? 'You are taking over in mid-season; the fixtures and all other results will come from the real world.' : `For the ${sz.sezon} season we expect ${C(bek.toLocaleLowerCase('tr-TR'))}.`}\n\nOur director of football will handle transfers and contracts; you focus on the pitch. Our trust in you will grow with results.\n\nWe wish you every success.`) });
  postaEkle(kar, { gun: g, kat: 'antrenman', onem: 0, anahtar: `antrenman-tanitim-${k.id}`, baslik: T('Haftalık antrenman programı', 'Weekly training schedule'),
    metin: T(`Hocam, haftalık antrenman odağını siz belirleyeceksiniz: dengeli, hücum, savunma, duran top, kondisyon ya da dinlenme. Seçim maçtaki keskinliği, kondisyon toparlanmasını ve sakatlık riskini etkiler.\n\nŞu an program dengeli. Yoğun fikstür haftalarında dinlenmeyi düşünebilirsiniz.`, `Boss, you set the weekly training focus: balanced, attack, defence, set pieces, fitness or rest. It affects match sharpness, fitness recovery and injury risk.\n\nThe schedule is balanced for now. In busy weeks you might consider rest.`), eylem: { act: 'nav', v: 'antrenman', etiket: T('🏋️ Antrenmana git', '🏋️ Go to training') } });
  postaEkle(kar, { gun: g, kat: 'basin', onem: 0, anahtar: `basin-tanitim-${k.id}`, baslik: T('Basın toplantıları hakkında', 'About press conferences'),
    metin: T('Her resmî maçtan önce ve sonra kısa bir basın toplantısı yapılır. Verdiğiniz cevaplar takımın moralini, yönetimin güvenini ve taraftarın nabzını etkiler. İsterseniz toplantılara yardımcınızı gönderebilirsiniz.', 'There is a short press conference before and after every competitive match. Your answers affect team morale, board confidence and fan mood. You can send your assistant instead if you like.') });
  const oynandi = SZ.benimMaclar(sz).some(m => m.benim && m.s);
  if (sm) postaEkle(kar, { gun: g, kat: 'kupa', onem: 0, anahtar: `fikstur-${sz.sezon}-${k.id}`, baslik: T(oynandi ? 'Sıradaki maçımız' : 'Fikstür açıklandı', oynandi ? 'Our next match' : 'Fixtures announced'),
    metin: T(`${oynandi ? 'Sıradaki' : 'İlk'} resmî maçımız ${gunYazi(gunAl(sm.zaman), true)} günü ${K(D, sm.ev === k.id ? sm.dep : sm.ev)} karşısında${sm.ev === k.id ? ', kendi sahamızda' : ', deplasmanda'}.`, `Our ${oynandi ? 'next' : 'first'} competitive match is against ${K(D, sm.ev === k.id ? sm.dep : sm.ev)} on ${gunYazi(gunAl(sm.zaman), true)}, ${sm.ev === k.id ? 'at home' : 'away'}.`), eylem: { act: 'nav', v: 'fikstur', etiket: T('📅 Fikstüre git', '📅 Go to fixtures') } });
}

/* ---------- bir gün ilerle ---------- */
export function gunGec(S, hook = {}) {
  yarismaGeri(null);                                          // UEFA maçı yarıda bırakıldıysa lig kuralına dön
  const D = S.D, kar = S.kariyer, sz = kar.sezon, bugun = kar.gun, yarin = gunEkle(bugun, 1);
  D.bugun = bugun;
  ekonomiAyarla(D);   // eski kayıtlar eski para ölçeğinde
  pencereUlke(String(D.kulupler[kar.kulup]?.lig || '').replace(/\d+$/, '').slice(0, 2) || null);   // transfer dönemi: menajerin ülkesinin takvimi                                              // arşiv kayıtlarına tarih
  const ben = kar.kulup, yeni = [];
  const posta = m => { const x = postaEkle(kar, { gun: yarin, ...m }); if (x) yeni.push(x); return x; };
  const ctx = { D, sz, kar, gun: bugun };
  // 1) bugün oynanan bütün maçlar (Serbest: dünyanın geri kalanı burada oynanır) ve haberleri
  let haberler = [];
  if (sz.tur === 'serbest') {
    SZ.ilerle(sz, D, bugun + 'T23:59:59Z');
    const son = kar.hd.raporGun || '0000';
    const oynanan = sz.maclar.filter(m => m.s && m.zaman && gunAl(m.zaman) > son && gunAl(m.zaman) <= bugun);
    haberler.push(...macHaberleri(ctx, oynanan));
    haberler.push(...sakatlikHaberleri(ctx, (sz.sakatlar || []).filter(([, z]) => gunAl(z) > son && gunAl(z) <= bugun)));
  } else {
    SZ.ilerle(sz, D, bugun + 'T23:59:59Z');                  // eski Challenge kaydı: gerçeği henüz oynanmamış maçlar simüle edilir
    const rap = new Set(kar.hd.ch || []);
    const oynanan = sz.maclar.filter(m => m.s && !rap.has(m.id) && m.zaman && gunAl(m.zaman) <= bugun);
    if (oynanan.length) { haberler.push(...macHaberleri(ctx, oynanan)); kar.hd.ch = [...rap, ...oynanan.map(m => m.id)]; }
  }
  for (const h of haberSuz(haberler)) haberEkle(kar, { gun: bugun, ...h });
  milliIlerle(S, bugun, posta, h => haberEkle(kar, { gun: bugun, ...h }), uyrukBilgi);   // milli aralar ve turnuvalar (gerçek takvim)
  if (kar.milli) MT.gunluk(S, bugun, posta);                  // yönettiğimiz milli takım: plan, turnuva, kaçan maçlar
  else { const lg = !kar.issiz && D.kulupler[kar.kulup]?.lig; MT.teklifPostasi(S, bugun, lg ? (LIG_UYRUK[lg] || LIG_UYRUK[String(lg).slice(0, 2)])?.yerli : null, posta); }
  if (D.pencere) pencereIsle(S, bugun, yarin, posta);            // canlı transfer dönemi: o günün işleri, haberler, son gün
  kar.hd.raporGun = bugun;
  kar.gun = yarin;
  basvuruIsle(S, posta);                                       // iş başvurularına cevaplar
  if (kar.issiz) {                                              // işsiz menajer: dünya akar, kulüp işleri yok
    kar.anlasmalar = [];
    iyilestir(D, yarin);
    if (sz.tur === 'serbest' && sz.v >= 2 && !sz.kis && yarin >= pencereTarih('kis', sz.yil).bas && hook.kis) hook.kis();
    if (ayBasi(yarin)) { const L = bosIsleriTazele(S, true); if (L.length) posta({ kat: 'yonetim', onem: 1, baslik: T('İş merkezi: boş teknik direktörlükler', 'Job centre: vacant manager posts'), metin: T(`Bu ay teknik direktör arayan kulüpler:\n\n${L.slice(0, 8).map(x => `• ${D.kulupler[x.kulup]?.ad} (${x.neden})`).join('\n')}\n\nİş merkezinden başvurabilirsin.`, `Clubs looking for a manager this month:\n\n${L.slice(0, 8).map(x => `• ${K(D, x.kulup)} (${C(x.neden)})`).join('\n')}\n\nYou can apply from the job centre.`), eylem: { act: 'nav', v: 'isler', etiket: T('💼 İş merkezi', '💼 Job centre') } }); }
    return yeni;
  }
  // menajerin dönem dışında anlaştığı transferler: dönem açılınca kadroya katılır
  if (sz.tur === 'serbest') for (const m of anlasmalariIsle(S, yarin)) posta({ kat: 'sd', ...m });
  for (const m of gozlemleriIsle(S, yarin)) posta({ kat: 'sd', ...m });
  opsiyonIsle(S, yarin);
  for (const m of payOdemeleri(S)) posta(m);
  if (yarin.slice(8) === '01' && !kar.issiz) {                       // ayda bir: Kıta Federasyonu kadro maliyeti oranı (maaş + amortisman / gelir + satış kârı)
    try { const m = ffpAylik(S, yarin); if (m) { posta(m); if (kar.iliski && kar.ffp / 100 > (GELIR_ORAN[String(D.kulupler[kar.kulup]?.lig).slice(0, 2)] ?? 0.7) + 0.1) kar.iliski.guven = clamp(kar.iliski.guven - 3, 0, 100); } } catch (e) { /* */ }   // ligin olağan oranının epey üstündeysek yönetim kızar
  }
  { const t = tesisGunluk(kar, D, yarin); if (t) posta({ kat: 'yonetim', onem: 1, baslik: T(`${TESIS[t.tur].ikon} ${TESIS[t.tur].ad} yenilendi`, `${TESIS[t.tur].ikon} ${t.tur === 'antrenman' ? 'Training ground' : 'Youth academy'} upgraded`),
    metin: T(`Yönetim: "Çalışmalar tamamlandı. ${TESIS[t.tur].ad} artık ${t.seviye}. seviyede (${tesisYazi(t.seviye)}). ${t.tur === 'antrenman' ? 'Oyuncularımız daha iyi koşullarda gelişecek.' : 'Önümüzdeki yazlardan itibaren altyapıdan daha iyi gençler bekliyoruz.'}"`,
      `The board: "The work is complete. The ${t.tur === 'antrenman' ? 'training ground' : 'youth academy'} is now level ${t.seviye} (${tesisYazi(t.seviye)}). ${t.tur === 'antrenman' ? 'Our players will develop in better conditions.' : 'We expect better youngsters from the academy from next summer on.'}"`),
    eylem: { act: 'nav', v: 'finans', etiket: T('🏟️ Tesisler', '🏟️ Facilities') } }); }
  { const u = sz.tur === 'serbest' && sozlesmeUyarisi(S, yarin); if (u) posta({ kat: 'sd', ...u }); }
  { const k = sz.tur === 'serbest' && kesifRaporu(S, yarin); if (k) posta({ kat: 'sd', ...k }); }
  if (!kar.issiz) try { hazirlikGunluk(S, bugun, yarin, posta); } catch (e) { console.warn('hazirlik', e); }   // sezon öncesi hazırlık maçları
  // 2) sağlık: iyileşenler, antrenman sakatlıkları
  const kadro = () => D.kulupler[ben].oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const sakatOnce = kadro().filter(o => o.sakat);
  iyilestir(D, yarin);
  for (const o of sakatOnce) if (!o.sakat) posta({ kat: 'saglik', onem: 1, baslik: T(`${OT(o)} takıma döndü`, `${OT(o)} back in training`), metin: T(`${OT(o)} sakatlığını atlattı ve takımla çalışmalara başladı. Maç kadrosunda yer alabilir.`, `${OT(o)} has recovered from injury and is training with the squad. He is available for selection.`), ref: { oyuncu: o.id } });
  const A = ANTRENMAN[antrenmanAl(kar)], r = rng((hash(ben + yarin) ^ (sz.tohum || 7)) >>> 0);
  const yog = o => YOGUN[sz.tur === 'serbest' ? progAl(o).y : 'normal'];   // kişisel antrenman yoğunluğu
  for (const o of kadro()) {
    if (o.sakat || oynayamaz(o)) continue;
    if (r() < 0.0008 * A.risk * yog(o).risk * riskCarpani(D.kulupler[ben]) * (macRiski(o, 1) / 0.022)) {
      const s = sakatlikUret(o, r, D.kulupler[ben], yarin); sakatla(D, o, s);
      posta({ kat: 'saglik', onem: 2, baslik: T(`Antrenmanda sakatlık: ${OT(o)}`, `Training injury: ${OT(o)}`), metin: T(`${OT(o)} antrenmanda sakatlandı (${s.tur}). Sağlık ekibinin tahmini: ${donusYazi(s)} sahalardan uzak kalacak.`, `${OT(o)} was injured in training (${C(s.tur)}). The medical team expects him to be out for ${donusYazi(s)}.`), ref: { oyuncu: o.id } });
    }
  }
  // 3) kondisyon toparlanması (antrenman odağına göre)
  const KD = kar.kond ||= {};
  const ke = kondEk(D.kulupler[ben]);
  for (const o of kadro()) { if (o.sakat) continue; const v = Math.min(100, Math.round((KD[o.id] ?? o.kondisyon ?? 100) + A.kond + ke + yog(o).kond)); KD[o.id] = v; o.kondisyon = v; }
  if (kar.taktik && !kar.otoKadro && !kar.kornerciOneri) {       // 4.37.1: bir kez; seçim menajerindir
    const y = kornerciOneri(D, kar.taktik), s = D.oyuncular[kar.taktik.korner];
    if (y) { kar.kornerciOneri = yarin; posta({ kat: 'antrenman', onem: 0, anahtar: 'kornerci-oneri', baslik: T('Korner için bir öneri', 'A suggestion for corners'), metin: T(`Hocam, kornerleri ${OT(s)} kullanıyor. Savunmada kalması için bu işi ${OT(y)} alabilir. Seçim sizin; değiştirmek isterseniz Taktik ekranındaki Görevler bölümünden yapabilirsiniz.`, `Boss, ${OT(s)} is taking our corners. ${OT(y)} could take over so that he can stay back in defence. It is your call; you can change it under the duties section of the Tactics screen.`), ref: { oyuncu: y.id } }); }
  }
  // 4) doğum günleri
  const ilk18 = new Set(kadro().sort((a, b) => b.ca - a.ca).slice(0, 18).map(o => o.id));
  for (const o of kadro()) if (ilk18.has(o.id) && o.dogum && o.dogum.slice(5) === yarin.slice(5)) { const yas = +yarin.slice(0, 4) - +o.dogum.slice(0, 4); posta({ kat: 'oyuncu', onem: 0, baslik: T(`${OT(o)} bugün ${yas} yaşında`, `${OT(o)} turns ${yas} today`), metin: T(`${OT(o)} bugün ${yas}. yaşını kutluyor. Takım arkadaşları soyunma odasında küçük bir kutlama hazırladı. 🎂`, `${OT(o)} celebrates his ${siraEn(yas)} birthday today. His team-mates threw a small party in the dressing room. 🎂`), ref: { oyuncu: o.id } }); moralEkle(kar, o.id, 0.5); }
  // 5) kış transfer dönemi (Serbest)
  if (sz.tur === 'serbest' && sz.v >= 2 && !sz.kis && yarin >= pencereTarih('kis', sz.yil).bas && hook.kis) {
    const tr = hook.kis();
    if (tr?.canli) posta({ kat: 'sd', onem: 1, baslik: T('❄️ Kış transfer dönemi açıldı', '❄️ The winter transfer window is open'), metin: T(`Hocam, kış transfer dönemi bugün açıldı ve ${gunYazi(D.pencere?.son || '', true)} gece yarısı kapanacak. Kulüpler ay boyunca iş yapacak; gelişmeleri her gün gelen kutunda ve haberlerde göreceksin. Takip listen ve satış listen sportif direktörde.`, `Boss, the winter window opened today and closes at midnight on ${gunYazi(D.pencere?.son || '', true)}. Clubs will do business all month; you will see the news every day in your inbox. Your shortlist and transfer list are with the director of football.`), eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktör', '🧑‍💼 Director of football') } });
    else if (tr) {
      const gel = tr.rapor.filter(x => x.tur === 'gelen'), git = tr.rapor.filter(x => x.tur === 'giden' || x.tur === 'kiralik');
      const ad = x => D.oyuncular[x.pid] ? OT(D.oyuncular[x.pid]) : x.ad;
      posta({ kat: 'sd', onem: tr.bekleyen.length ? 2 : 1, baslik: T('Kış transfer dönemi raporu', 'Winter transfer window report'),
        metin: T(`Hocam, kış transfer dönemi kapandı.\n\nGelenler: ${gel.map(ad).join(', ') || 'yok'}${gelGecmis(D, gel)}\nGidenler: ${git.map(ad).join(', ') || 'yok'}${tr.bekleyen.length ? `\n\n${tr.bekleyen.length} büyük transfer onayınızı bekliyor.` : ''}`, `Boss, the winter transfer window has closed.\n\nIn: ${gel.map(ad).join(', ') || 'none'}${gelGecmis(D, gel, true)}\nOut: ${git.map(ad).join(', ') || 'none'}${tr.bekleyen.length ? `\n\n${tr.bekleyen.length} major transfer(s) await your approval.` : ''}`), eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktöre git', '🧑‍💼 Go to DoF') } });
      for (const x of gel.slice(0, 2)) taraftarPaylas(kar, D, 'gelen', { oyuncu: ad(x) }, yarin, 2);
      const yeniH = (D.haberler || []).filter(h => h.s === D.sezon && h.d === 'kis' && (h.tur === 'transfer' || h.tur === 'serbest'));   // liste 500'de kırpıldığı için uzunluk farkına güvenilmez
      for (const h of transferHaberleri(ctx, yeniH, `kis${sz.yil}`)) haberEkle(kar, { gun: yarin, ...h });
    }
  }
  // 6) haftalık (pazartesi) ve aylık
  if (haftaGunu(yarin) === 1) haftalik(S, posta);
  if (!kar.issiz) try { teklifGunluk(S, yarin, posta); } catch (e) { console.warn('teklif', e); }
  if (!kar.issiz) try { surprizGunluk(S, yarin, posta); } catch (e) { console.warn('surpriz', e); }
  if (!kar.issiz) try { duzenGunluk(S, yarin, posta); } catch (e) { console.warn('duzen', e); }
  if (!kar.issiz) try { scoutHaftalik(S, yarin, posta); } catch (e) { console.warn('scout', e); }
  if (!kar.issiz) try {                                       // teknik ekip: asgari kadro her sezon tamamlanır (yeni kariyer, eski kayıt, sezon başı)
    if (kar.ekipSezon !== D.sezon) { kar.ekipSezon = D.sezon; const y = ekipKur(S); if (y.length) posta(ekipKurPostasi(S, y)); }
    agHaftalik(S, yarin, posta);
  } catch (e) { console.warn('ekip', e); }
  if (ayBasi(yarin)) { aylik(S, posta); if (SZ.siradaki(sz) && !kar.issiz) { aylikCamia(S, posta); sdSozlesmeAylik(S, yarin, posta); try { kulupRaporu(S, yarin, posta); } catch (e) { console.warn('kulupRaporu', e); } } }
  if (!kar.issiz) try { sakatlikBildir(S, yarin, posta); } catch (e) { console.warn('sakatlik', e); }
  // 7) yarınki maç için rakip raporu
  const sm = SZ.siradaki(sz);
  if (sm && gunAl(sm.zaman) === gunEkle(yarin, 1)) rakipRaporu(S, sm, posta, T('Yarınki', 'Tomorrow'));
  else if (sm && gunAl(sm.zaman) === yarin && !(kar.posta || []).some(p => p.anahtar === `rapor-${sz.sezon}-${sm.id}`)) rakipRaporu(S, sm, posta, T('Bugünkü', 'Today'));   // arka arkaya günlerdeki maçlar
  return yeni;
}

function rakipRaporu(S, sm, posta, ne = 'Yarınki') {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, ben = kar.kulup, rak = sm.ev === ben ? sm.dep : sm.ev, R = D.kulupler[rak];
  const t = sm.kupa ? null : SZ.tablo(sz, false, sz.ligler ? R.lig : null).find(x => x.id === rak);
  const s = seri(sz, rak, sz.ligler ? R.lig : null);
  const kr = sz.gol ? Object.entries(sz.gol).map(([id, n]) => [D.oyuncular[id], n]).filter(([o]) => o?.kulup === rak).sort((a, b) => b[1] - a[1])[0] : null;
  const sakat = R.oyuncular?.map(id => D.oyuncular[id]).filter(o => o?.sakat).sort((a, b) => b.ca - a.ca).slice(0, 3) || [];
  const b = beklenen(D, sm.ev, sm.dep), p = sm.ev === ben ? b.ev : b.dep, pB = b.ber;
  const form = (t?.form || '').split('').join(' ') || '—';
  if (DILK.en) { posta({ kat: 'analiz', onem: 1, anahtar: `rapor-${sz.sezon}-${sm.id}`, baslik: `Opposition report: ${AD(R.ad)}`,
    metin: `${ne}'s ${sm.kupa ? 'cup' : 'league'} opponents: ${AD(R.ad)}${sm.ev === ben ? ' (at home)' : ' (away)'}.\n\n` +
      (t ? `League position: ${siraEn(t.sira)}, ${t.p} pts · Recent form: ${form.replace(/G/g, 'W').replace(/B/g, 'D').replace(/M/g, 'L')}\n` : '') +
      (s.G >= 3 ? `They come in on ${s.G} straight wins and are in form.\n` : s.K >= 4 ? `They are without a win in ${s.K}; confidence is low.\n` : '') +
      (kr ? `Their top scorer is ${OT(kr[0])} (${kr[1]} goals); we must watch him closely.\n` : '') +
      (sakat.length ? `Absentees: ${sakat.map(o => `${OT(o)} (${C(o.sakat.tur)})`).join(', ')}.\n` : 'No major absentees in their squad.\n') +
      `\nOur analysis gives us a ${Math.round(p * 100)}% chance of winning and ${Math.round(pB * 100)}% of a draw. ${R.oyuncular?.length ? 'Their predicted XI is on the pre-match screen.' : ''}`,
    eylem: { act: 'nav', v: 'maconu', etiket: '⚽ Go to pre-match' } }); return; }
  posta({ kat: 'analiz', onem: 1, anahtar: `rapor-${sz.sezon}-${sm.id}`, baslik: `Rakip raporu: ${R.ad}`,
    metin: `${ne} ${sm.kupa ? 'kupa' : 'lig'} maçımızın rakibi ${R.ad}${sm.ev === ben ? ' (kendi sahamızda)' : ' (deplasman)'}.\n\n` +
      (t ? `Puan durumu: ${t.sira}. sıra, ${t.p} puan · Son maçlar: ${form}\n` : '') +
      (s.G >= 3 ? `Üst üste ${s.G} galibiyetle geliyorlar, formdalar.\n` : s.K >= 4 ? `${s.K} maçtır kazanamıyorlar; özgüvenleri düşük.\n` : '') +
      (kr ? `En golcü oyuncuları ${OT(kr[0])} (${kr[1]} gol); ona karşı dikkatli olmalıyız.\n` : '') +
      (sakat.length ? `Eksikleri: ${sakat.map(o => `${OT(o)} (${o.sakat.tur})`).join(', ')}.\n` : 'Kadrolarında önemli bir eksik görünmüyor.\n') +
      `\nAnalizimize göre galibiyet şansımız %${Math.round(p * 100)}, beraberlik %${Math.round(pB * 100)}. Diziliş tercihleri: ${R.oyuncular?.length ? 'ilk 11 tahminini maç önü ekranında görebilirsiniz.' : 'bilgi yok.'}`,
    eylem: { act: 'nav', v: 'maconu', etiket: '⚽ Maç önüne git' } });
}

function haftalik(S, posta) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, ben = kar.kulup, g = kar.gun;
  haftalikIliski(kar, D);
  if (kar.taktik?.dizilis) { const T0 = macTaktigi(kar, kar.taktik, null); haftalikOturma(kar, T0, ikinciCalisilir(kar, T0)); }   // taktik alışkanlığı: yalnız bir maç için uygulanan karşılık sayılmaz
  { const dp = dinamikHaftalik(kar, D); if (dp) posta(dp); }
  for (const m of agabeyHaftalik(D, kar, g)) posta(m);
  try { for (const m of yedekPosta(D, kar, yedekHaftalik(D, kar, g))) posta(m); } catch (e) { console.warn('yedek', e); }   // yedek takım: pazartesi maçı
  try { const kp = kiralikPosta(D, kar, g); if (kp) posta(kp); } catch (e) { console.warn('kiralık', e); }
  for (const m of serbestKalmaHaftalik(S, g, talipBul, rng)) posta(m);
  gelenleriYaz(sz, D);
  { const pay = pid => { const s = sure(sz, D, pid); return s.top ? Math.min(1, s.n / s.top + yedekOran(kar, pid)) : 0.5; };   // kişisel antrenman ve sezon içi gelişim
    for (const x of gelisimHaftalik(D, kar, g, pay)) if (x.alis) posta({ kat: 'antrenman', onem: 1, anahtar: `alis-${x.o.id}-${x.alis}-${g}`, baslik: x.sil ? T(`${OT(x.o)} bir alışkanlığını bıraktı`, `${OT(x.o)} has dropped a habit`) : T(`${OT(x.o)} yeni bir alışkanlık edindi`, `${OT(x.o)} has picked up a new habit`),
      metin: x.sil ? T(`Hocam, çalışma sonuç verdi. ${OT(x.o)} artık şunu yapmıyor: ${alYazi(x.alis)}.`, `Boss, the work has paid off. ${OT(x.o)} no longer does this: ${alYazi(x.alis)}.`) : T(`Hocam, çalışma sonuç verdi. ${OT(x.o)} için yeni alışkanlık: ${alYazi(x.alis)}. Maçlarda göreceksiniz.`, `Boss, the work has paid off. New habit for ${OT(x.o)}: ${alYazi(x.alis)}. You will see it in matches.`), ref: { oyuncu: x.o.id }, eylem: { act: 'oyuncu', v: x.o.id, etiket: T('👤 Oyuncu', '👤 Player') } });
    else if (x.mevki) posta({ kat: 'antrenman', onem: 1, anahtar: `mevki-${x.o.id}-${x.mevki}`,
      baslik: T(`🔁 ${OT(x.o)} yeni mevkisini öğrendi`, `🔁 ${OT(x.o)} has learned a new position`), metin: T(`Hocam, ${OT(x.o)} çalışmaları tamamladı. Artık şu mevkide de görev verebilirsiniz: ${MEVKI[x.mevki].ad}.`, `Boss, ${OT(x.o)} has finished his extra work. He can now also play here: ${C(MEVKI[x.mevki].ad)}.`), ref: { oyuncu: x.o.id }, eylem: { act: 'oyuncu', v: x.o.id, etiket: T('👤 Oyuncu', '👤 Player') } }); }
  { const tk = takipHaftalik(D, kar); if (tk) posta(tk); }
  for (const h of hocalarHaftalik(D, kar, g)) haberEkle(kar, { gun: g, ...h });
  if (sz.tur === 'serbest') { const so = soylentiHaftalik(D, kar, g); for (const h of so.haberler) haberEkle(kar, { gun: g, ...h }); if (so.posta) posta(so.posta); }
  { const oran = pid => { const s = sure(sz, D, pid); return s.top >= 6 ? Math.min(1, s.n / s.top) : 1; };          // sezonun başında ve yeni gelince kimse huzursuz olmaz
    for (const o of huzursuzlukHaftalik(kar, D, oran)) posta({ kat: 'oyuncu', onem: 1, baslik: T(`${OT(o)} transfer talebinde bulundu`, `${OT(o)} has handed in a transfer request`),
      metin: T(`${OT(o)} menajeri aracılığıyla resmî transfer talebinde bulundu. ${oran(o.id) < 1 / 3 ? 'Yeteneğine göre yeterince forma şansı bulamadığını düşünüyor.' : 'Kulüpteki durumundan uzun süredir mutsuz.'}\n\nKendisiyle konuşup kalması için ikna etmeyi deneyebilir ya da talebini kabul edip sportif direktöre satış listesine koymasını söyleyebilirsiniz. Talep açık kaldıkça morali düşmeye devam edecek.`,
        `${OT(o)} has handed in an official transfer request through his agent. ${oran(o.id) < 1 / 3 ? "He feels he isn't getting the playing time his ability deserves." : 'He has been unhappy at the club for a long time.'}\n\nYou can talk to him and try to persuade him to stay, or accept the request and have the sporting director put him on the sale list. His morale will keep dropping while the request stays open.`),
      ref: { oyuncu: o.id }, eylem: { act: 'oyuncu', v: o.id, etiket: T('💬 Oyuncuyla görüş', '💬 Talk to player') }, eylem2: { act: 'talepKabul', v: o.id, etiket: T('✅ Talebi kabul et', '✅ Accept request') } }); }
  const O = D.kulupler[ben].oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const kond = Math.round(O.filter(o => !o.sakat).reduce((s, o) => s + (o.kondisyon ?? 100), 0) / Math.max(1, O.filter(o => !o.sakat).length));
  const tm = takimMorali(kar, D), A = ANTRENMAN[antrenmanAl(kar)];
  const bu7 = SZ.benimMaclar(sz).filter(m => m.benim && !m.s && gunFark(g, gunAl(m.zaman)) <= 7).length;
  const mutsuz = O.filter(o => moralAl(kar, o.id) <= 8).sort((a, b) => moralAl(kar, a.id) - moralAl(kar, b.id)).slice(0, 4);
  if (DILK.en) posta({ kat: 'antrenman', onem: 0, baslik: `Weekly report · ${gunYazi(g)}`,
    metin: `Boss, here's the weekly summary:\n\n• Training focus: ${A.ikon} ${C(A.ad)}\n• Average fitness: ${kond}%\n• Team morale: ${C(moralYazi(tm))}\n• This week ${bu7 ? `we have ${bu7} match${bu7 > 1 ? 'es' : ''}` : 'we have no competitive matches'}${bu7 >= 2 && antrenmanAl(kar) !== 'dinlenme' ? ' — a busy week, consider a rest schedule' : ''}.` +
      (mutsuz.length ? `\n\nPlayers with low morale: ${mutsuz.map(o => `${OT(o)} (${C(moralYazi(moralAl(kar, o.id)))})`).join(', ')}. A chat might help.` : ''),
    eylem: { act: 'nav', v: 'antrenman', etiket: '🏋️ Training' } });
  else posta({ kat: 'antrenman', onem: 0, baslik: `Haftalık rapor · ${gunYazi(g)}`,
    metin: `Hocam, haftalık özet:\n\n• Antrenman odağı: ${A.ikon} ${A.ad}\n• Kondisyon ortalaması: %${kond}\n• Takım morali: ${moralYazi(tm)}\n• Bu hafta ${bu7 ? `${bu7} maçımız var` : 'resmî maçımız yok'}${bu7 >= 2 && antrenmanAl(kar) !== 'dinlenme' ? ' — yoğun bir hafta, dinlenme programını düşünebilirsiniz' : ''}.` +
      (mutsuz.length ? `\n\nMorali düşük oyuncular: ${mutsuz.map(o => `${OT(o)} (${moralYazi(moralAl(kar, o.id))})`).join(', ')}. Bir görüşme iyi gelebilir.` : ''),
    eylem: { act: 'nav', v: 'antrenman', etiket: '🏋️ Antrenman' } });
  // mutsuz oyuncu görüşme isteği (oyuncu başına üç haftada bir)
  for (const o of mutsuz) {
    if (moralAl(kar, o.id) > 6) continue;
    const son = kar.hd.istek?.[o.id]; if (son && gunFark(son, g) < 21) continue;
    (kar.hd.istek ||= {})[o.id] = g;
    posta({ kat: 'oyuncu', onem: 1, baslik: T(`${OT(o)} sizinle görüşmek istiyor`, `${OT(o)} wants a word`), metin: T(`${OT(o)} son dönemde mutsuz. ${bizimMac(S.kariyer.sezon, D, o.id) < 3 ? 'Yeterince süre almadığını düşünüyor.' : 'Takımdaki rolünden emin değil.'} Kendisiyle konuşmanızı rica ediyor.`, `${OT(o)} has been unhappy lately. ${bizimMac(S.kariyer.sezon, D, o.id) < 3 ? "He feels he isn't getting enough minutes." : "He isn't sure about his role in the team."} He would like to talk to you.`), ref: { oyuncu: o.id }, zorunlu: true, eylem: { act: 'oyuncu', v: o.id, etiket: T('💬 Oyuncuyla görüş', '💬 Talk to player') }, eylem2: { act: 'gorusErtele', v: o.id, etiket: T('🕒 Şimdi değil', '🕒 Not now') } });
  }
  // haftanın haberleri
  const hh = (kar.haberler || []).filter(h => h.gun > gunEkle(g, -8) && h.onem >= 2).slice(0, 5);
  if (hh.length) posta({ kat: 'haber', onem: 0, baslik: T('Haftanın öne çıkan haberleri', 'Top stories of the week'), metin: hh.map(h => `• ${h.baslik}`).join('\n'), eylem: { act: 'nav', v: 'haberler', etiket: T('📰 Haberler', '📰 News') } });
  // yönetimin güveni azalıyor: son uyarı değildir (o sonUyari.js'te), yalnız bilgi mektubu
  const I = kar.iliski;
  uyariTazele(S, posta);
  if (I.guven < 22 && !sonUyari(kar) && kar.hd.uyari !== sz.sezon) {
    kar.hd.uyari = sz.sezon;
    posta({ kat: 'yonetim', onem: 2, baslik: T('Yönetimin güveni azalıyor', 'The board is losing confidence'), metin: T(`Sayın ${kar.menajer},\n\nSon haftalardaki sonuçlar yönetim kurulunu ciddi biçimde rahatsız ediyor. Güvenimiz azalıyor. Önümüzdeki maçlarda gidişatı düzeltmeniz bekleniyor; aksi hâlde size son uyarıyı vermek zorunda kalabiliriz.`, `Dear ${kar.menajer},\n\nRecent results have seriously troubled the board. Our confidence is falling. We expect you to turn things around in the coming matches; otherwise we may have to give you a final warning.`) });
  }
}

function aylik(S, posta) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, ben = kar.kulup, I = kar.iliski;
  if (!SZ.siradaki(sz)) return;
  { const gr = gelisimRaporu(D, kar, kar.gun); if (gr) posta(gr); }
  if (sz.tur === 'serbest') {
    const kov = gorevdenAlinmaKontrol(S, posta);                       // yönetimin sabrı tükendiyse sezon ortasında görevden alma
    if (kov) { posta({ kat: 'yonetim', onem: 2, baslik: T('Görevden alındın', 'You have been sacked'), metin: T(`Başkan ve yönetim kurulu yollarımızı ayırma kararı aldı.\n\n${kov}\n\nİş merkezinden boş kulüplere başvurabilirsin; dünya akmaya devam ediyor.`, `The chairman and the board have decided to part ways with you.\n\n${kov}\n\nYou can apply for vacant jobs from the job centre; the world keeps turning.`), eylem: { act: 'nav', v: 'isler', etiket: T('💼 İş merkezi', '💼 Job centre') } }); return; }
    ekipDegerlendir(S, 'ay', { posta });                        // ağır sorun varsa yönetim sezon içinde de müdahale eder
    bosIsleriTazele(S);
  }
  const t = SZ.tablo(sz, false, sz.ligler ? D.kulupler[ben].lig : null), sira = t.findIndex(r => r.id === ben) + 1;
  if (DILK.en) posta({ kat: 'yonetim', onem: I.guven < 35 ? 1 : 0, baslik: `Board review · ${new Date(kar.gun + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}`,
    metin: `Board confidence in you: ${C(seviyeYazi(I.guven))} (${Math.round(I.guven)}%).\nFan mood: ${C(seviyeYazi(I.taraftar))} (${Math.round(I.taraftar)}%).\n\n` +
      (t[0]?.o ? `We are ${siraEn(sira)} in the league${sz.beklenti?.[ben] ? ` (pre-season expectation: ${siraEn(sz.beklenti[ben])})` : ''}. ` : '') +
      (I.guven >= 68 ? 'We are very happy with progress; keep it up.' : I.guven >= 45 ? 'We are watching progress closely.' : I.guven >= 25 ? 'Results are below our expectations; we expect an improvement.' : 'The situation is serious. You need results quickly.') });
  else posta({ kat: 'yonetim', onem: I.guven < 35 ? 1 : 0, baslik: `Yönetim değerlendirmesi · ${new Date(kar.gun + 'T12:00:00Z').toLocaleDateString('tr-TR', { month: 'long', timeZone: 'UTC' })}`,
    metin: `Yönetim kurulunun size güveni: ${seviyeYazi(I.guven)} (%${Math.round(I.guven)}).\nTaraftarın nabzı: ${seviyeYazi(I.taraftar)} (%${Math.round(I.taraftar)}).\n\n` +
      (t[0]?.o ? `Ligde ${sira}. sıradayız${sz.beklenti?.[ben] ? ` (sezon öncesi beklenti: ${sz.beklenti[ben]}.)` : ''}. ` : '') +
      (I.guven >= 68 ? 'Gidişattan çok memnunuz, böyle devam.' : I.guven >= 45 ? 'Gidişatı yakından izliyoruz.' : I.guven >= 25 ? 'Sonuçlar beklentimizin altında; toparlanma bekliyoruz.' : 'Durum ciddi. Hızla sonuç almanız gerekiyor.') });
  if (I.taraftar < 30 || I.taraftar > 80) posta({ kat: 'taraftar', onem: 0, baslik: I.taraftar > 80 ? T('Tribünler coştu', 'The stands are rocking') : T('Tribünlerde huzursuzluk', 'Unrest in the stands'), metin: I.taraftar > 80 ? T('Taraftar grupları takımın gidişatından çok memnun. Kombine satışları rekor kırıyor, stat her maç dolu.', 'Supporter groups are delighted with the team. Season ticket sales are breaking records and the stadium is full every week.') : T('Taraftar grupları sonuçlardan rahatsız. Son maçta tribünlerden protesto sesleri yükseldi; bir an önce tepki bekliyorlar.', 'Supporter groups are unhappy with results. There were protests in the stands at the last game; they want a response soon.') });
}

/* ---------- resmî maç sonrası: ilişkiler, gelen kutusu, taraftar, haber ---------- */
export function macSonrasi(S, m, sonuc, { ilk11 = [], oynayan = [], sakatlar = [] } = {}) {
  const D = S.D, kar = S.kariyer, ben = kar.kulup, evMi = m.ev === ben, rak = evMi ? m.dep : m.ev;
  const skorBen = evMi ? m.s : [m.s[1], m.s[0]];
  const x = macSonuIliski(kar, D, m, skorBen, oynayan, SZ);
  primOde(D, D.kulupler[ben], oynayan);
  if (!kar.issiz) try { biletMac(D, kar, m); } catch (e) { console.warn('bilet', e); }   // G132: iç saha bilet geliri ve taraftar tepkisi
  if (!kar.issiz && !m.milli) try { macSonrasiCamia(S, m, x, skorBen, msg => postaEkle(kar, msg)); } catch (e) { console.warn('camia', e); }
  if (!kar.issiz && !m.milli) try { duzenMacSonrasi(S, m, x, skorBen, sonuc, msg => postaEkle(kar, msg)); } catch (e) { console.warn('duzen', e); }
  for (const s of sozTakip(kar, D, ilk11)) {
    const o = D.oyuncular[s.pid]; if (!o) continue;
    postaEkle(kar, { kat: 'oyuncu', onem: s.tutuldu ? 0 : 1, baslik: s.tutuldu ? T(`${OT(o)} memnun`, `${OT(o)} is happy`) : T(`${OT(o)} sözünüzü tutmadığınızı düşünüyor`, `${OT(o)} feels you broke your promise`), metin: s.tutuldu ? T(`${OT(o)} verdiğiniz forma sözünü tuttuğunuz için teşekkür etti.`, `${OT(o)} thanked you for keeping your promise of playing time.`) : T(`${OT(o)} kendisine verilen forma sözünün tutulmadığını söylüyor ve hayal kırıklığı içinde. Morali ciddi biçimde düştü.`, `${OT(o)} says the promise of playing time was not kept and he is disappointed. His morale has dropped sharply.`), ref: { oyuncu: o.id } });
  }
  const [a, y] = skorBen;
  const golcu = (m.goller || []).filter(g => g.id && (g.t === 0) === evMi).map(g => D.oyuncular[g.id]?.soyad).filter(Boolean);
  const golSay = golcu.reduce((o, n) => (o[n] = (o[n] || 0) + 1, o), {});
  const golYazi = Object.entries(golSay).map(([n, c]) => c > 1 ? `${n} (${c})` : n).join(', ');
  const enGolcu = Object.entries(golSay).sort((p, q) => q[1] - p[1])[0]?.[0];
  const baglam = x.derbi && a !== y ? (a > y ? 'derbiG' : 'derbiM') : a - y >= 3 ? 'farkli' : a > y ? 'galibiyet' : a === y ? 'beraberlik' : y - a >= 3 ? 'agir' : 'maglubiyet';
  taraftarPaylas(kar, D, baglam, { skor: `${a}-${y}`, golcu: enGolcu }, kar.gun, 3);
  const yarisma = m.kupa ? T('Kupa', 'Cup') : T(`${m.hafta}. hafta`, `Matchweek ${m.hafta}`);
  if (DILK.en) postaEkle(kar, { kat: 'mac', onem: 0, anahtar: `macrapor-${kar.sezon.sezon}-${m.id}`, baslik: `${K(D, m.ev)} ${m.s[0]}-${m.s[1]} ${K(D, m.dep)}`,
    metin: `${yarisma} · ${evMi ? 'Home' : 'Away'}\n\nOur scorers: ${golYazi || 'none'}\n` +
      (sonuc.topla ? `Possession: ${evMi ? sonuc.topla[0] : sonuc.topla[1]}% · Shots: ${evMi ? `${sonuc.sut?.[0] ?? '-'}-${sonuc.sut?.[1] ?? '-'}` : `${sonuc.sut?.[1] ?? '-'}-${sonuc.sut?.[0] ?? '-'}`}\n` : '') +
      `\nExpected: ${x.bek.toLocaleString('en-GB', { maximumFractionDigits: 1 })} pts · Earned: ${x.puan} pts.\nBoard confidence ${x.dg >= 0.5 ? 'rose' : x.dg <= -0.5 ? 'fell' : 'unchanged'}, fans ${x.dt >= 0.5 ? 'happy' : x.dt <= -0.5 ? 'disappointed' : 'undecided'}.` });
  else postaEkle(kar, { kat: 'mac', onem: 0, anahtar: `macrapor-${kar.sezon.sezon}-${m.id}`, baslik: `${K(D, m.ev)} ${m.s[0]}-${m.s[1]} ${K(D, m.dep)}`,
    metin: `${yarisma} · ${evMi ? 'İç saha' : 'Deplasman'}\n\nGollerimiz: ${golYazi || 'yok'}\n` +
      (sonuc.topla ? `Topla oynama: %${evMi ? sonuc.topla[0] : sonuc.topla[1]} · Şut: ${evMi ? `${sonuc.sut?.[0] ?? '-'}-${sonuc.sut?.[1] ?? '-'}` : `${sonuc.sut?.[1] ?? '-'}-${sonuc.sut?.[0] ?? '-'}`}\n` : '') +
      `\nBeklenti: ${x.bek.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} puan · Alınan: ${x.puan} puan.\nYönetim güveni ${x.dg >= 0.5 ? 'arttı' : x.dg <= -0.5 ? 'azaldı' : 'değişmedi'}, taraftar ${x.dt >= 0.5 ? 'memnun' : x.dt <= -0.5 ? 'hayal kırıklığında' : 'kararsız'}.` });
  for (const o of sakatlar.filter(o => o?.kulup === ben && o.sakat)) postaEkle(kar, { kat: 'saglik', onem: 2, anahtar: `sakat-${o.id}-${o.sakat.bas}`, baslik: T(`Sakatlık: ${OT(o)}`, `Injury: ${OT(o)}`), metin: T(`${OT(o)} maçta sakatlandı (${o.sakat.tur}). Sağlık ekibinin tahmini: ${donusYazi(o.sakat)} sahalardan uzak kalacak.`, `${OT(o)} was injured in the match (${C(o.sakat.tur)}). The medical team expects him to be out for ${donusYazi(o.sakat)}.`), ref: { oyuncu: o.id } });
  return x;
}

/* ---------- sezon sonu ve yeni sezon ---------- */
export function sezonSonuHaberleri(S, oz) {
  const D = S.D, kar = S.kariyer, g = kar.gun;
  for (const [lk, l] of Object.entries(oz.ligler)) {
    haberEkle(kar, { gun: g, kat: 'lig', lig: lk, onem: 3, k: [l.sampiyon], anahtar: `sampiyon-${lk}-${oz.yil}`, baslik: T(`${tek(D.ligler[lk].ad, 'de')} şampiyon ${K(D, l.sampiyon)}!`, `${K(D, l.sampiyon)} are ${AD(D.ligler[lk].ad)} champions!`), metin: T(`${oz.sezon} sezonunda ${D.ligler[lk].ad} şampiyonu ${K(D, l.sampiyon)} oldu. ${K(D, l.ikinci)} ikinci sırada kaldı.${l.golKrali ? ` Gol kralı ${l.golKrali.ad} (${l.golKrali.n} gol).` : ''} Küme düşenler: ${l.dusen.map(id => K(D, id)).join(', ')}.`, `${K(D, l.sampiyon)} won the ${AD(D.ligler[lk].ad)} in ${oz.sezon}, with ${K(D, l.ikinci)} runners-up.${l.golKrali ? ` Top scorer: ${l.golKrali.ad} (${l.golKrali.n} goals).` : ''} Relegated: ${l.dusen.map(id => K(D, id)).join(', ')}.`) });
  }
  if (oz.benim.sira === 1) taraftarPaylas(kar, D, 'sampiyon', {}, g, 3);
  if (!oz.issiz && !oz.kovuldu && !kar.issiz) try { sezonSonuCamia(S, oz, msg => postaEkle(kar, { gun: g, ...msg })); yonetimSezonSonu(S, msg => postaEkle(kar, { gun: g, ...msg })); } catch (e) { console.warn('camia', e); }
  // sezon ödülleri
  const KA = id => K(D, id), OA = x => x ? `${x.ad} (${KA(x.kulup)})` : '—';
  for (const [lk, l] of Object.entries(oz.ligler)) {
    const O = l.odul; if (!O?.oyuncu) continue;
    const ben = lk === oz.benim.lig;
    if (!ben && !['tr', 'en', 'es', 'it', 'de', 'fr'].includes(lk)) continue;
    haberEkle(kar, { gun: g, kat: 'lig', lig: lk, onem: ben ? 2 : 1, k: [O.oyuncu.kulup], anahtar: `odul-${lk}-${oz.yil}`, oyuncu: O.oyuncu.id,
      baslik: T(`${AD(D.ligler[lk].ad)}: yılın oyuncusu ${O.oyuncu.ad}`, `${AD(D.ligler[lk].ad)} Player of the Season: ${O.oyuncu.ad}`),
      metin: T(`Sezon ödülleri açıklandı.\n\n🏅 Yılın oyuncusu: ${OA(O.oyuncu)} · ${O.oyuncu.mac} maç, ${O.oyuncu.gol} gol, ${O.oyuncu.asist} asist\n🌱 En iyi genç: ${OA(O.genc)}\n👔 Yılın menajeri: ${O.menajer?.kulup === kar.kulup && kar.menajer && !oz.issiz ? `${kar.menajer} (${KA(kar.kulup)})` : `${KA(O.menajer?.kulup)} teknik direktörü`} (${O.menajer?.sira}. sıra, beklenti ${O.menajer?.beklenti}.)${l.golKrali ? `\n⚽ Gol kralı: ${l.golKrali.ad} (${l.golKrali.n})` : ''}\n\nSezonun 11'i: ${O.onbir.map(x => x.ad.split(' ').slice(-1)[0]).join(', ')}`,
        `The season awards have been announced.\n\n🏅 Player of the Season: ${OA(O.oyuncu)} · ${O.oyuncu.mac} games, ${O.oyuncu.gol} goals, ${O.oyuncu.asist} assists\n🌱 Young Player: ${OA(O.genc)}\n👔 Manager of the Season: ${O.menajer?.kulup === kar.kulup && kar.menajer && !oz.issiz ? `${kar.menajer} (${KA(kar.kulup)})` : `the ${KA(O.menajer?.kulup)} manager`} (finished ${siraEn(O.menajer?.sira)}, target ${siraEn(O.menajer?.beklenti)})${l.golKrali ? `\n⚽ Golden Boot: ${l.golKrali.ad} (${l.golKrali.n})` : ''}\n\nTeam of the Season: ${O.onbir.map(x => x.ad.split(' ').slice(-1)[0]).join(', ')}`) });
    if (!ben || oz.issiz) continue;
    const bizden = O.onbir.filter(x => x.kulup === kar.kulup), benMenajer = O.menajer?.kulup === kar.kulup, bizOyuncu = O.oyuncu.kulup === kar.kulup;
    if (!bizden.length && !benMenajer) continue;
    if (kar.moral) for (const x of bizden) moralEkle(kar, x.id, 1);
    postaEkle(kar, { gun: g, kat: 'yonetim', onem: benMenajer || bizOyuncu ? 2 : 1, anahtar: `odulben-${oz.yil}`, baslik: benMenajer ? T('🏆 Yılın menajeri seçildiniz!', '🏆 You are Manager of the Season!') : T('🏅 Sezon ödüllerinde bizden isimler', '🏅 Our players in the season awards'),
      metin: T(`${benMenajer ? `Tebrikler ${kar.menajer}! Beklenti ${O.menajer.beklenti}. sıraydı, takımı ${O.menajer.sira}. sıraya taşıdınız; ligin yılın menajeri ödülü sizin.\n\n` : ''}${bizOyuncu ? `${O.oyuncu.ad} ligin yılın oyuncusu seçildi!\n` : ''}${O.genc?.kulup === kar.kulup ? `${O.genc.ad} en iyi genç oyuncu ödülünü aldı.\n` : ''}${bizden.length ? `Sezonun 11'inde ${bizden.length} oyuncumuz var: ${bizden.map(x => x.ad).join(', ')}.` : ''}`,
        `${benMenajer ? `Congratulations ${kar.menajer}! The target was ${siraEn(O.menajer.beklenti)} and you took the team to ${siraEn(O.menajer.sira)}; the league's Manager of the Season award is yours.\n\n` : ''}${bizOyuncu ? `${O.oyuncu.ad} has been named the league's Player of the Season!\n` : ''}${O.genc?.kulup === kar.kulup ? `${O.genc.ad} won the Young Player award.\n` : ''}${bizden.length ? `${bizden.length} of our players made the Team of the Season: ${bizden.map(x => x.ad).join(', ')}.` : ''}`),
      eylem: { act: 'nav', v: 'tarihce', etiket: T('📜 Tarihçe', '📜 History') } });
  }
}
export function yeniSezonTakvim(S, oz, tr) {
  { const kar0 = S.kariyer, od = kar0?.taksitBildirim; if (od?.length) { delete kar0.taksitBildirim; const ben = kar0.kulup, F = x => paraYazi(x);
    const ver = od.filter(t => t.alici === ben && !t.miras), once = od.filter(t => t.alici === ben && t.miras), al = od.filter(t => t.satan === ben), kn = k => AD(S.D.kulupler[k]?.ad || '');
    const sat = (t, en) => `• ${t.ad} → ${kn(t.satan)}: ${F(t.tutar)}${t.kalan > 1 ? en ? ` (${t.kalan - 1} ${t.kalan === 2 ? 'instalment' : 'instalments'} left)` : ` (${t.kalan - 1} taksit kaldı)` : en ? ' (last instalment)' : ' (son taksit)'}`;
    const bolum = (L, bas, en) => L.length ? `\n\n${bas}\n${L.map(t => sat(t, en)).join('\n')}` : '', gelen = bas => al.length ? `\n\n${bas}\n${al.map(t => `• ${t.ad} ← ${kn(t.alici)}: ${F(t.tutar)}`).join('\n')}` : '';
    postaEkle(kar0, { kat: 'yonetim', onem: 1, baslik: T('💳 Bonservis taksitleri', '💳 Transfer instalments'),
      metin: T(`Hocam, yeni sezonla birlikte vadesi gelen bonservis taksitleri işlendi.${bolum(ver, 'Ödediklerimiz:', false)}${bolum(once, 'Senden önceki alımlar (bütçeyi eksiye düşürürse farkı kulüp karşılar):', false)}${gelen('Aldıklarımız:')}`,
        `Boss, the transfer instalments due this season have been processed.${bolum(ver, 'We paid:', true)}${bolum(once, 'Signings made before you arrived (if they push the budget below zero, the club covers the difference):', true)}${gelen('We received:')}`) }); } }
  { const kar0 = S.kariyer, d = kar0?.devirBildirim; if (d) { delete kar0.devirBildirim;   // kasanın yazın düşmesi kayıt hatası sanılmasın
    postaEkle(kar0, { kat: 'yonetim', onem: 2, anahtar: `devir-${S.D.sezon}`, baslik: T('💰 Yeni sezonun transfer bütçesi', '💰 Transfer budget for the new season'),
      metin: T(`Hocam, kasandan ${paraYazi(d.devreden)} yeni sezona devretti; ${paraYazi(d.kesilen)} yeni bütçeye katılmadı. Biriken paranın yalnız bir bölümü devreder, bu kural her yaz uygulanır. Yönetimin yeni sezon için ayırdığı para bunun üstüne eklendi.`,
        `Boss, ${paraYazi(d.devreden)} of your budget carried over; ${paraYazi(d.kesilen)} was not added to the new budget. Only part of what you have saved carries over, and the rule applies every summer. The board's money for the new season has been added on top.`) }); } }
  try { for (const m of ffpPostalari(S)) postaEkle(S.kariyer, m); } catch (e) { console.warn('ffp', e); }
  const D = S.D, kar = S.kariyer, sz = kar.sezon;
  const ilk = sz.maclar.filter(m => m.zaman).reduce((a, m) => !a || m.zaman < a ? m.zaman : a, '');
  kar.gun = gunEkle(gunAl(ilk), -8);
  if (tr?.canli && D.pencere && D.pencere.bas < kar.gun) kar.gun = D.pencere.bas;   // canlı yaz dönemi: sezon 1 Temmuz'da, hazırlık ve transferlerle başlar
  const I = iliskiHazirla(kar, D);
  I.guven = clamp(Math.round(45 + (oz.benim.beklenti - oz.benim.sira) * 3 + (oz.benimKupa?.length ? 8 : 0) + (oz.kovuldu ? 15 : 0)), 35, 85);
  I.taraftar = clamp(Math.round(I.taraftar * 0.5 + 30), 30, 80);
  if (sonUyari(kar)) postaEkle(kar, uyariMektubu(kar));   // yanıt ister: okunmadan gün ilerlemez
  kar.basinIddia = null; kar.soz = {};
  for (const id of D.kulupler[kar.kulup].oyuncular) { (kar.kond ||= {})[id] = 100; if (D.oyuncular[id]) D.oyuncular[id].kondisyon = 100; }
  const ctx = { D, sz, kar, gun: kar.gun };
  if (!tr?.canli) for (const h of transferHaberleri(ctx, (D.haberler || []).filter(h => h.s === D.sezon && (h.tur === 'transfer' || h.tur === 'serbest')), `yaz${D.sezon}`)) haberEkle(kar, { gun: kar.gun, ...h });
  sezonOnizleme(S);
  hosgeldin(S);
  altyapiGunu(S);
  if (tr?.canli) {
    const git = tr.rapor.filter(x => x.tur === 'giden'), yen = tr.rapor.filter(x => x.tur === 'yeniledi'), ad = x => D.oyuncular[x.pid] ? OT(D.oyuncular[x.pid]) : x.ad;
    postaEkle(kar, { gun: kar.gun, kat: 'sd', onem: 1, baslik: T('☀️ Yaz transfer dönemi açıldı', '☀️ The summer transfer window is open'), metin: T(`Hocam, yaz transfer dönemi bugün açıldı ve ${gunYazi(D.pencere?.son || `${D.sezon}-09-01`, true)} gece yarısı kapanacak. Kulüpler yaz boyunca iş yapacak; büyük işler genelde dönemin ortasına ve son güne kalır. Gelişmeleri her gün gelen kutunda göreceksin.${yen.length ? `\n\nSözleşmesi yenilenenler: ${yen.map(ad).join(', ')}` : ''}${git.length ? `\nSözleşmesi biten ve ayrılanlar: ${git.map(ad).join(', ')}` : ''}`, `Boss, the summer window opened today and closes at midnight on ${gunYazi(D.pencere?.son || `${D.sezon}-09-01`, true)}. Clubs will do business all summer; big deals usually come mid-window and on deadline day. You will see the news in your inbox every day.${yen.length ? `\n\nContracts renewed: ${yen.map(ad).join(', ')}` : ''}${git.length ? `\nOut of contract and leaving: ${git.map(ad).join(', ')}` : ''}`), eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktör', '🧑‍💼 Director of football') } });
  } else if (tr) {
    const gel = tr.rapor.filter(x => x.tur === 'gelen'), git = tr.rapor.filter(x => x.tur === 'giden'), ad = x => D.oyuncular[x.pid] ? OT(D.oyuncular[x.pid]) : x.ad;
    postaEkle(kar, { gun: kar.gun, kat: 'sd', onem: tr.bekleyen.length ? 2 : 1, baslik: T('Yaz transfer dönemi raporu', 'Summer transfer window report'), metin: T(`Hocam, yaz transfer dönemi kapandı.\n\nGelenler: ${gel.map(ad).join(', ') || 'yok'}${gelGecmis(D, gel)}\nGidenler: ${git.map(ad).join(', ') || 'yok'}${tr.bekleyen.length ? `\n\n${tr.bekleyen.length} büyük transfer onayınızı bekliyor.` : ''}`, `Boss, the summer transfer window has closed.\n\nIn: ${gel.map(ad).join(', ') || 'none'}${gelGecmis(D, gel, true)}\nOut: ${git.map(ad).join(', ') || 'none'}${tr.bekleyen.length ? `\n\n${tr.bekleyen.length} major transfer(s) await your approval.` : ''}`), eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktöre git', '🧑‍💼 Go to DoF') } });
    for (const x of gel.slice(0, 2)) taraftarPaylas(kar, D, 'gelen', { oyuncu: ad(x) }, kar.gun, 2);
  }
}

/* altyapı alım günü: yazın altyapıdan A takıma yükselen gençler, altyapı sorumlusunun değerlendirmesiyle */
function altyapiGunu(S) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup];
  const G = (kar.sdRapor?.genc || []).map(id => D.oyuncular[id]).filter(o => o && o.kulup === kar.kulup);
  if (!G.length || kar.sdRapor.yil !== D.sezon) return;
  const ilk = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((a, b) => b.ca - a.ca).slice(0, 11), ort = ilk.reduce((s, o) => s + o.ca, 0) / Math.max(1, ilk.length);
  const pot = o => o.pa >= ort * 1.15 ? T('yıldız adayı', 'a future star') : o.pa >= ort * 0.98 ? T('A takımda forma şansı bulabilir', 'could break into the first team') : o.pa >= ort * 0.82 ? T('rotasyon oyuncusu olabilir', 'could become a squad player') : T('üst düzey için zor', 'unlikely to make the top level');
  const en = [...G].sort((a, b) => b.pa - a.pa)[0];
  const satir = o => `• ${OT(o)} (${o.yas}, ${MV(o.mevki)}): ${pot(o)}${o.cevher ? T(' · gizli cevher', ' · hidden gem') : ''}`;
  postaEkle(kar, { gun: kar.gun, kat: 'antrenman', onem: 1, anahtar: `altyapi-${D.sezon}`, baslik: T(`🌱 Altyapı alım günü: ${G.length} genç A takımda`, `🌱 Youth intake day: ${G.length} youngster${G.length > 1 ? 's' : ''} promoted`),
    metin: T(`Hocam, bu yılki altyapı grubumuz A takıma katıldı. Altyapı sorumlusunun değerlendirmesi:\n\n${G.map(satir).join('\n')}\n\nEn umut verici olan ${OT(en)}. Gençler oynadıkça gelişir; uygun gördüklerini kiralık da gönderebilirsin.`,
      `Boss, this year's youth intake has joined the first team. The head of youth development's assessment:\n\n${G.map(satir).join('\n')}\n\nThe most promising is ${OT(en)}. Youngsters improve by playing; you can also send some out on loan.`),
    ref: { oyuncu: en.id }, eylem: { act: 'oyuncu', v: en.id, etiket: T('🌱 En umut vereni gör', '🌱 See the best prospect') } });
}

/* günün durumu (şeritte gösterilir) */
export function gunDurumu(S) {
  const kar = S.kariyer, sz = kar?.sezon; if (!sz || !kar.gun) return null;
  if (kar.issiz) return issizDurum(S);
  const sm = SZ.siradaki(sz), g = kar.gun;
  if (!sm) return { tip: 'sezonsonu', yazi: 'Sezon sonu' };
  const mg = gunAl(sm.zaman);
  if (mg <= g) return { tip: 'mac', yazi: 'Maç günü', sm };
  const kalan = gunFark(g, mg);
  return { tip: kalan === 1 ? 'macOnu' : 'antrenman', yazi: kalan === 1 ? 'Maçtan önceki gün' : `Antrenman · maça ${kalan} gün`, sm, kalan };
}
