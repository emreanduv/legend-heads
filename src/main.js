/* Champion Battle Manager 4 — yeni çekirdek. Web, mobil (Capacitor) ve masaüstü (Electron) aynı kaynaktan. */
import './ui/eski.js';   // eski iOS karşılıkları: ilk sırada
import './core/depoKoru.js';   // localStorage dolunca ayar yazımları düşmesin (önce önbellekler boşaltılır)
import * as TKP from './core/takip.js';
import * as PZ from './ui/pazar.js';
import { kkYaz, kkIsaret, kkKesinti, kkTemizle, depoDurum } from './core/karaKutu.js';
import './muzik/mranduv-fm.js';   // Mr. Anduv! FM (ortak radyo: emreanduv/kervan-yolu www/muzik/mranduv-fm.js)
import { FM_LISTE } from './muzik/liste.js';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-ext-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-ext-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-ext-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/nunito/latin-ext-900.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-ext-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-ext-700.css';
import '@fontsource/pacifico/latin-400.css';
import '@fontsource/pacifico/latin-ext-400.css';
import './ui/fm.css';
import './ui/cbm4.css';
import './ui/koyu.css';
import './mac/mac.css';

import { dunyaUret as dunyaUretHam, kulupEsle, mevkiDuzelt, veriSetiAyarla, ekonomiAyarla, kulupGucu } from './core/dunya.js';
/* Oyuncu adları her sürümde (mobil ve Steam) PES/WE usulü türetilmiş adlardır (Lukaku → Lakaka). Kayıt kendi veri setini taşır;
   editördeki veri paketleri bunların üstüne uygulanır. */
const VARSAYILAN_VERI = () => 'turetilmis';
function dunyaUret(tohum, kaynak, kip = VARSAYILAN_VERI()) { veriSetiAyarla(kip); const D = dunyaUretHam(tohum, kaynak); PK.uygula(D); return D; }
import { kariyerOku, kariyerYaz, kariyerSil, kaynakOku, kaynakYaz, kaynakSil, kaynakYukle, kariyerYukle, dunyaSiraya, dunyaBekler, kariyerKirli, otoSirada, otoSiraya, siradaMi, kayitDinle, kopukMu } from './core/kayit.js';
import TURETILMIS from './data/turetilmis.js';
import { goc as sesGocu } from './mac/tribunSes.js';
sesGocu();   // G150: eski tribün sesi tercihi Ayarlar çizilmeden SesAyar'a taşınır (ChatGPT incelemesi, KM PR #90)
import * as GV from './core/guncelVeri.js';
import { esc, MASCOT, tchip } from './ui/parca.js';
import * as E from './ui/ekranlar.js';
import * as MZ from './core/muzakere.js';
import { opsiyonKullan, opsiyonBirak } from './core/opsiyon.js';
import * as FN from './core/finans.js';
import * as MS from './ui/masaustu.js';
import { editor as editorEkran } from './ui/editor.js';
import * as PK from './core/paket.js';
import { dilBaslat, dilDegistir, DIL, dilSecildi, dilUygula } from './ui/ceviri.js';
import * as TAM from './core/tamsurum.js';
import * as BL from './core/bulut.js';
import * as RH from './ui/rehber.js';
import { ayarlar as ayarlarEkran, ayarDegerleri, dilSecimi, gorunumOku, gorunumYaz, modernDustuYaz, gorunumKayitli, otoDevamOku, otoDevamYaz, temaUygula, temaYaz, olcekUygula, olcekYaz } from './ui/ayarlar.js';
temaUygula(); olcekUygula();
import { DILK, T as TT, A as AD, C as CC, gunAy } from './core/metin.js';
DILK.en = DIL.kod === 'en';
import { GD } from './ui/gercek.js';
import { derbiMi, buyukler, ulkeKod } from './core/derbi.js';
import { LIG_SIRASI } from './data/ligler.js';
import { GERCEK_LIGLER, ligSirasiAyarla } from './data/kitalar.js';
import { macAc } from './mac/egik.js';
import { ilk11 } from './core/kadro.js';
import { yatirimIste } from './core/tesis.js';
import * as YOL from './core/yol1923.js';
import { akademiTasi } from './core/akademi.js';
import { yolEkran } from './ui/yol1923.js';
import { soylentiCevap } from './core/soylenti.js';
import { hocaTaktik, temkinliTaktik, hocaCevap, siradakiFark, hocaAl } from './core/hocalar.js';
import { evAvantaj, evUygula } from './core/evsahibi.js';
import { onlemAl, onlemMotor, izYaz } from './core/okuma.js';
import { oturmaAl, oturmaMotor, sahayaCik, rakipOturma } from './core/oturma.js';
import { planAl, planYaz, planMotor, degMotor, taktikOzu } from './core/macPlani.js';
import * as ZR from './core/zorluk.js';
import { rakipRapor, karsilikUygula, karsilikGeri, macTaktigi } from './core/rakipRapor.js';
import { toplanti } from './core/dinamik.js';
import * as AG from './core/agabey.js';
import * as HZ from './core/hazirlik.js';
import { yedekOto, yedekSec } from './core/yedek.js';
import { yedekEkran } from './ui/yedek.js';
import { geriCagir } from './core/kiralik.js';
import { macSay, sure } from './core/sure.js';
import { alisOgret } from './core/aliskanlik.js';
import { taktikHazirla, rakipTaktik, asistanKur, gorevSec, gorevKoru, rolDevret, yerRolYenile, talimatAyarla, rolAyarla, oyunAyarla, ozelAyarla, oyunOner, oyunAl } from './core/taktik.js';
import { GM, AV } from './core/gercekMaclar.js';
import { kupalariKur, eksikKulupler, kadroHazirla, kupaBilgi, asamaAdi, eslesmeSonuc, uzatmaFarki, uzatmaPenalti } from './core/kupa.js';
import { otoTaktikTercihi } from './mac/tercih.js';
import * as SZ from './core/sezon.js';
import { motorKur } from './mac/motor.js';
import { depoOkuKesin, depoSil, sonHata } from './core/depo.js';
import { altLigKur, altMi, altKadroHazirla } from './core/altlig.js';
import { kullanilanIsimler } from './core/evrim.js';
import { sezonSonu, yeniSezon, kisGerekli, kisDonemi, menajerItibari } from './core/kariyer.js';
import * as KR from './core/kariyer.js';
import { YONERGE_VARSAYILAN, onayla, gercegiUygula, sahipsizleriSil, tavsiyeDegerlendir, kulupDizilisi, cikisDegerlendir } from './core/sd.js';
import { TV } from './core/transferVeri.js';
import { iyilestir, sakatla, sakatlikUret, simMac, donusYazi } from './core/saglik.js';
import { baslangicMuafiyeti, tumKurallar, yarismaAyarla, yarismaGeri, oynayamaz, UEFA_KUPA } from './core/kural.js';
import { uefaBildir, uefaAsama, bildirimPostasi } from './core/uefa.js';
import { rng, hash } from './core/rng.js';
import * as KY from './core/kayitlar.js';
import { takvimHazirla, gunGec, macSonrasi, sezonSonuHaberleri, yeniSezonTakvim, gunDurumu } from './core/gunluk.js';
import { sonUyari, uyariOkundu } from './core/sonUyari.js';
import { okunmamis, okundu, hepsiOkundu, postaEkle, zorunluBekleyen, cevapla } from './core/posta.js';
import { ekipDegerlendir, ekipGmAyarla, personelHazirla } from './core/ekip.js';
import { istifaEt, basvur, isKabul, emekliOl, isAktif, maclariBirak } from './core/is.js';
import * as ML from './core/milli.js';
import { uyrukBilgi, LIG_UYRUK } from './data/names/havuz.js';
import * as CA from './core/camia.js';
import * as YN from './core/yonetim.js';
import * as DZ from './core/duzen.js';
import { duzenEkran } from './ui/duzen.js';
import { teklifCevap } from './core/teklif.js';
import * as MT from './core/millitakim.js';
import { milliTakimEkran, milliYeniEkran } from './ui/milliTakim.js';
import { arsivEkran } from './ui/arsiv.js';
import { camiaEkran } from './ui/camia.js';
import { milliDoldur } from './core/gecmis.js';
import { araEkran, araSonuc, millilerEkran, milliGorEkran } from './ui/ara.js';
import { scoutEkran } from './ui/scout.js';
import { kadroBildirEkran } from './ui/kadroBildir.js';
import { teknikEkipEkran } from './ui/teknikEkip.js';
import * as TE from './core/teknikEkip.js';
import { turkFutboluEkran } from './ui/turkFutbolu.js';
import * as PP from './core/personelPazari.js';
import * as SC from './core/scout.js';
import { motorBonus, rakipEk, gorus, ANTRENMAN, iliskiHazirla, moralEkle , KONUSMA, konusmaEtkisi, moralAl } from './core/iliski.js';
import { basinKur, basinUygula, basinYapildiMi, asistanCevap } from './core/basin.js';
import { seri } from './core/haberUret.js';
import { gunAl, gunYazi, gunEkle } from './core/takvim.js';
import * as PE from './ui/postaEkran.js';
import * as KE from './ui/kayitlarEkran.js';
import { dosyaVer, dosyaSozu, paylasVar } from './ui/dosyaVer.js';
import { macHavasi } from './core/hava.js';
import { progYaz, yardimciAyarla, programlariSakla, programlariGeri, gelisimAcik } from './core/gelisim.js';

const app = document.getElementById('app');
const S = { D: null, kariyer: null };
const UI = {
  ekran: 'menu', p: null, gecmis: [], ileri: [], menu: null,
  yeniLig: 'tr', yeniKulup: null, menajerAd: (() => { try { return localStorage.getItem('cbm.menajerAd') || ''; } catch { return ''; } })(), grup: 'tum', sira: { a: 'mevki', y: 1 }, kLig: 'tr', yeniMod: 'serbest', tabloGercek: false, yolKaydi: (() => { try { return !!localStorage.getItem('cbm.yol1923'); } catch { return false; } })(),   // 1923 Yolu menüden kalktı (Akademi Kariyeri); eski kaydı olan devam edebilir

};

/* ---------- Başlangıç ---------- */
/* Serbest kariyerde dünya yaşar (transfer, yaşlanma, düşme): IndexedDB'de saklanır. Challenge dünyası tohumdan + gerçek transferlerden kurulur. */
let kopukSuruyor = false;
let kopukKopya = null;   // eski hatada kopmuş kariyer ile dünyası: üstüne yazılmadan önce ayrı bir kayda kopyalanır
const acikDendi = (k, D) => !!k?.kopukAcik && !!D && k.kopukAcik === k.sezon?.yil - D.sezon;
async function kariyerAc(yine = false) {
  UI.kopuk = UI.geride = kopukKopya = null; await kaynakYukle();
  const kayit = await kariyerYukle();
  if (!kayit) return;
  let D = null;
  if (kayit.dunyaKayitli) { D = await depoOkuKesin('dunya'); if (D && D.tohum !== kayit.tohum) D = null; }
  if (!D) { const k = kayit.kaynak ? (kaynakOku() || TURETILMIS) : null; D = dunyaUret(kayit.tohum, k, kayit.veriSeti || 'turetilmis'); }
  const kopuk = acikDendi(kayit, D) ? '' : kopukMu(kayit, D);   // "Yine de aç" denmişse her açılışta sorulmaz
  if (yine) kayit.kopukAcik = kayit.sezon.yil - D.sezon; else if (kopuk) kopukKopya = { k: kayit, D };
  if (kopuk || acikDendi(kayit, D)) eksikKulupler(D, kayit.sezon);
  if (kopuk === 'gun') UI.geride = { menajer: kayit.menajer, k: kayit.gun, d: D.bugun };
  if (kopuk === 'sezon' && !yine) { UI.kopuk = { menajer: kayit.menajer }; throw new Error(`kariyer ${kayit.sezon.yil}, dünya ${D.sezon}`); }
  if (!D.kulupler[kayit.kulup]) return;
  baslangicMuafiyeti(D); tumKurallar(D);
  if (D.turetilmis && (D.mevkiSurum || 0) < 2) { mevkiDuzelt(D, TURETILMIS); D.mevkiSurum = 2; }   // mevkiler Vikipedi bilgi kutusundan
  veriSetiAyarla(kayit.veriSeti || D.veriSeti || 'turetilmis'); PK.uygula(D);
  kayit.otoKadro ??= true;                                   // varsayılan: asistan kadroyu kursun
  ligSirasiAyarla(D);
  ekonomiAyarla(D); try { milliDoldur(D); } catch (e) { console.warn('milli', e); } S.kariyer = kayit; S.D = D; UI.kLig = D.kulupler[kayit.kulup].lig.slice(0, 2);
  const sz = kayit.sezon;
  if (sz?.tur === 'serbest' && !(sz.v >= 2)) serbestGoc();
  if (sz?.tur === 'challenge') { challengeTransfer(); for (const [id, x] of Object.entries(kayit.sakat || {})) if (D.oyuncular[id]) sakatla(D, D.oyuncular[id], x); }
  if (kayit.sd?.onay || kayit.bekleyen?.length) { kayit.sd = { ...kayit.sd, onay: false }; kayit.bekleyen = []; }   // transferi artık yalnız SD yapar
  if (sz && !sz.skorOnar) { skorOnar(kayit, D); sz.skorOnar = 1; }
  kondUygula();
  takvimHazirla(S);
}
/* eski sürüm hatası: bir sonraki maçın skoru önceki maçların üzerine yazılıyordu. İlk yazılan maç raporundan (gelen kutusu) asıl skor geri alınır. */
function skorOnar(kar, D) {
  const sz = kar.sezon; let degisti = false;
  for (const m of sz.maclar || []) {
    if (!m.benim || !m.s) continue;
    const p = (kar.posta || []).find(x => x.anahtar === `macrapor-${sz.sezon}-${m.id}`); if (!p) continue;
    const ev = D.kulupler[m.ev]?.ad || '—', dep = D.kulupler[m.dep]?.ad || '—';
    if (!p.baslik?.startsWith(ev + ' ') || !p.baslik.endsWith(' ' + dep)) continue;
    const x = p.baslik.slice(ev.length + 1, p.baslik.length - dep.length - 1).match(/^(\d+)-(\d+)$/); if (!x) continue;
    const s = [+x[1], +x[2]];
    if (s[0] !== m.s[0] || s[1] !== m.s[1]) { m.s = s; m.goller = []; degisti = true; }
  }
  if (degisti && sz.gol && sz.v >= 2) {                                // gol/asist krallığı maçlardan yeniden sayılır
    sz.gol = {}; sz.asist = {};
    for (const m of sz.maclar) if (m.s && !m.kupa) SZ.istatIsle(sz, m.goller);
  }
}
/* alfa 8 serbest kaydı: diğer 5 lig ve alt ligler eklenir, kaldığı yere kadar oynatılır */
function serbestGoc() {
  const D = S.D, k = S.kariyer, eski = k.sezon;
  altLigKur(D);
  const yeni = SZ.serbestKur(D, eski.lig, k.kulup, eski.tohum);
  const benimEski = new Map(eski.maclar.filter(m => m.benim).map(m => [`${m.ev}|${m.dep}`, m]));
  const diger = new Map(eski.maclar.filter(m => !m.benim && m.s).map(m => [`${m.ev}|${m.dep}`, m]));
  let son = '';
  for (const m of yeni.maclar) {
    const e = benimEski.get(`${m.ev}|${m.dep}`) || (m.lig === eski.lig ? diger.get(`${m.ev}|${m.dep}`) : null);
    if (e) { m.zaman = e.zaman; m.hafta = e.hafta; if (e.s) { m.s = e.s; m.goller = e.goller; if (m.benim && m.zaman > son) son = m.zaman; } }
  }
  SZ.ilerle(yeni, D, son || '0');
  k.sezon = yeni; k.sd ||= { ...YONERGE_VARSAYILAN }; k.sonTetik ||= TURETILMIS.guncel || new Date().toISOString();
  dunyaKaydet();
}
/* Challenge: devraldığından beri gerçek dünyada olan transferler kadroya birebir işlenir */
function challengeTransfer() {
  if (S.kariyer?.sezon?.tur !== 'challenge') return 0;
  const bas = (kaynakOku() || TURETILMIS).guncel || '';
  const ol = TV.olaylar(S.D, bas.slice(0, 10));
  if (ol.length) gercegiUygula(S.D, ol);
  return ol.length;
}
let kayitSirasi = Promise.resolve();
/* iCloud eşitleme (iOS, varsayılan kapalı): son durumu oyuncunun kendi iCloud'una yaz; başka iPhone/iPad'de açılınca kaldığı yerden sorulur */
/* maç sürerken bütün dünyayı sıkıştırıp iCloud'a yazmak bellek sıçratıyordu: maç bitince yazılır */
let bulutBekle = 0;
function bulutaYaz(zorla = false) { if (!BL.bulutVar() || !BL.bulutAcik() || !S.kariyer?.kulup || document.getElementById('macKok')?.childElementCount) return;
  if (!zorla && Date.now() - (UI.macBitti || 0) < 20000) { if (!bulutBekle) bulutBekle = setTimeout(() => { bulutBekle = 0; bulutaYaz(); }, 20000); return; }
  /* maçtan hemen sonra 3B görünümün belleği boşalırken iCloud paketi kurulmaz */
  try { BL.bulutYaz(kayitPaketi(), kayitMeta(), zorla).then(d => { if (d === 'karsilasma' && !UI.bulutTamam) { UI.bulutSoruldu = false; bulutKontrol().catch(() => {}); } else if (d === 'bekle' && !bulutBekle) bulutBekle = setTimeout(() => { bulutBekle = 0; bulutaYaz(true); }, BL.ILK_BEKLEME + 2000); }); } catch (e) { /* */ } }
/* arka plana geçerken ya da kapanırken son hâl bir kez sıraya girer (sıradaysa yenisi eklenmez) */
let sonGizli = 0;
function gizlenirken() {
  if (!S.kariyer?.kulup || !S.D || Date.now() - sonGizli < 1000) return; sonGizli = Date.now();
  const k = S.kariyer, d = k.degisti; dunyaKaydet(false); k.degisti = d;
  kayitSirasi = kayitSirasi.catch(() => {}).then(() => bulutaYaz(true));
}
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') gizlenirken(); }); window.addEventListener('pagehide', gizlenirken); try { window.Capacitor?.Plugins?.App?.addListener?.('appStateChange', x => { if (!x?.isActive) gizlenirken(); }); } catch (e) { /* eklenti yok: visibilitychange yeter */ } }
/* iCloud'da bu cihazda henüz sorulmamış bir kayıt varsa üstüne yazılmaz: iki kayıt yan yana gösterilir, seçilmeyen ayrı bir kayıt olarak durur */
const bulutNe = (m, t) => [m.kulupAd, m.sezon, m.hafta ? TT(`${m.hafta}. hafta`, `week ${m.hafta}`) : '', m.menajer, t ? new Date(t).toLocaleString(DILK.en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''].filter(Boolean).join(' · ');
async function bulutKontrol(elle = false) {
  if (!BL.bulutVar() || !BL.bulutAcik() || (UI.bulutSoruldu && !elle)) return; UI.bulutSoruldu = true;
  const b = await BL.bulutBilgi();
  if (elle && !b) { UI.modal = { tip: 'bilgi', baslik: 'iCloud', metin: TT('iCloud\'da kayıt bulunamadı. iPhone Ayarlar → Apple kimliği → iCloud\'da iCloud Drive açık mı, bak; eşitleme açıkken kariyerin kendiliğinden iCloud\'a da yazılır.', 'No save found in iCloud. Check that iCloud Drive is on in iPhone Settings → Apple ID → iCloud; while sync is on, your career is also written to iCloud automatically.') }; render(); return; }
  if (b) UI.bulutTamam = true;
  const yabanci = BL.bulutYabanci(b); if (!b || (!elle && !yabanci)) return;
  if (!elle && (UI.modal || document.getElementById('macKok')?.childElementCount)) { UI.bulutSoruldu = UI.bulutTamam = false; return; }   // açık pencerenin üstüne binmez; sonraki yazmada yeniden sorulur
  const orada = bulutNe(b.meta || {}, b.t), burada = S.kariyer?.kulup && S.D ? bulutNe(kayitMeta(), S.kariyer._t) : '';
  UI.modal = burada && yabanci ? { tip: 'onay', is: 'bulutYukle', baslik: TT('☁️ Hangi kariyerle devam edelim?', '☁️ Which career should we continue?'),
    metin: TT(`iCloud'da başka bir cihazdan gelen bir kayıt var: ${orada}. Bu cihazdaki kariyerin: ${burada}. Seçmediğin silinmez, Kayıtlar'da ayrı bir kayıt olarak durur. Sen seçene kadar iCloud'a bir şey yazılmaz.`, `iCloud holds a save from another device: ${orada}. The career on this device: ${burada}. The one you do not choose is not deleted; it stays as a separate save on the Saves screen. Nothing is written to iCloud until you choose.`),
    tamam: TT('☁️ iCloud\'dakini yükle', '☁️ Load the iCloud one'), diger: 'bulutBurasi', digerYazi: TT('📱 Bu cihazdakiyle devam et', '📱 Keep the one on this device'), vazgec: TT('Şimdi değil', 'Not now') }
    : { tip: 'onay', is: 'bulutYukle', baslik: TT('☁️ iCloud\'daki kayıt', '☁️ The iCloud save'),
    metin: TT(`Kayıt: ${orada}. `, `Save: ${orada}. `) + (burada ? TT(`Yüklersen bu cihazdaki kariyerin (${burada}) Kayıtlar'da durur.`, `If you load it, the career on this device (${burada}) stays on the Saves screen.`) : TT('Kaldığın yerden devam etmek için yükle.', 'Load it to carry on where you left off.')),
    tamam: TT('☁️ Yükle ve devam et', '☁️ Load and continue'), vazgec: TT('Şimdi değil', 'Not now') };
  render();
}
/* bu cihazdakiyle devam: iCloud'daki önce ayrı kayıt olur, ancak ondan sonra üstüne yazılabilir */
async function bulutBurasi() {
  app.innerHTML = '<div class="yukleniyor">' + TT('iCloud\'daki kayıt saklanıyor…', 'Keeping the iCloud save…') + '</div>';
  const y = await BL.bulutOku();
  if (!y) { UI.bulutTamam = false; UI.modal = { tip: 'bilgi', baslik: 'iCloud', metin: TT('iCloud\'daki kayıt şu an okunamadı; kopyası alınamadığı için üstüne de yazılmadı. Biraz sonra yeniden sorulur.', 'The iCloud save could not be read just now; as no copy could be made, it was not overwritten either. You will be asked again later.') }; render(); return; }
  await kayitSirasi;
  const m = await KY.yuvaYaz({ ad: TT('iCloud\'daki kariyer', 'Career from iCloud'), tur: 'el', tasabilir: true }, { kariyer: y.kariyer, dunya: y.dunya, kaynak: y.kaynak ?? null }, y.bilgi.meta || {}).catch(() => null);
  if (!m) { UI.modal = kopyaOlmadi(); render(); return; }
  BL.bulutGorulduYaz(y.bilgi); await listeTazele().catch(() => {}); render(); tost(TT('☁️ Bu cihazdakiyle devam ediliyor; öbürü Kayıtlar\'da', '☁️ Continuing on this device; the other one is on the Saves screen')); bulutaYaz(true);
}
async function bulutYukle() {
  app.innerHTML = '<div class="yukleniyor">' + TT('iCloud\'dan yükleniyor…', 'Loading from iCloud…') + '</div>';
  const y = await BL.bulutOku();
  if (!y || kopukMu(y.kariyer, y.dunya) === 'sezon') { UI.modal = { tip: 'bilgi', baslik: 'iCloud', metin: TT('iCloud\'daki kayıt okunamadı. Biraz sonra yeniden dene.', 'The iCloud save could not be read. Try again in a moment.') }; render(); return; }
  await kayitSirasi;
  /* bu cihazdaki kariyer önce saklanır: iCloud'a hiç yazılmamış hâli ayrı kayıt olur, yazılmışsa otomatik kayıt yeter. Saklanamazsa yükleme durur */
  if (S.kariyer?.kulup && S.D && !kopukKopya) {
    const yeniHal = (S.kariyer._t || 0) > BL.bulutYazilan(), m = await (yeniHal ? KY.yuvaYaz({ ad: TT('Bu cihazdaki kariyer', 'Career on this device'), tur: 'el', tasabilir: true }, kayitPaketi(), kayitMeta()) : KY.otoKaydet(kayitPaketi(), kayitMeta())).catch(() => null);
    if (!m) { UI.modal = kopyaOlmadi(); render(); return; }
  }
  const k = y.kariyer; k.slot = null; k.degisti = false;
  if (!await etkinYap(y, k)) { UI.modal = yuklenemedi('iCloud'); render(); return; }
  BL.bulutGorulduYaz(y.bilgi);
  S.kariyer = null; S.D = null; UI.gecmis = []; UI.ileri = []; UI.rakip = null; UI.sonMac = null; UI.bildirim = null; UI.basin = null; UI.basinSonuc = null; UI.postaSec = null; UI.gorusme = null;
  await kariyerAc().catch(e => { console.error(e); S.kariyer = null; });
  if (!S.D) S.D = dunyaUret(20261023, GV.enGuncel());
  await listeTazele().catch(() => {});
  if (!S.kariyer) { UI.modal = { tip: 'bilgi', baslik: 'iCloud', metin: TT('Kayıttaki kulüp bu sürümde bulunamadı. Uygulamayı güncelleyip yeniden dene.', 'The club in this save is not in this version. Update the app and try again.') }; git('menu', null, false); return; }
  tost(TT('☁️ iCloud\'dan yüklendi', '☁️ Loaded from iCloud')); git('genel', null, false);
}
/* kopmuş kariyer ile dünyasını ayrı bir kayda kopyala (varsa). Kopya yazılamazsa false: üstüne yazılmaz */
async function kopukSakla() {
  if (!kopukKopya) return true;
  const { k, D } = kopukKopya, kl = D.kulupler[k.kulup], y = k.sezon?.yil;
  const meta = { kulup: k.kulup, kulupAd: kl?.ad || '', renk1: kl?.renk1, renk2: kl?.renk2, menajer: k.menajer, mod: 'serbest', lig: D.ligler[kl?.lig]?.ad, sezon: y ? `${y}-${String((y + 1) % 100).padStart(2, '0')}` : '', hafta: 0, tarih: k.gun || '', oyunSurum: '4.0.0' };
  const m = await KY.yuvaYaz({ ad: TT('Yarım kalan kariyer', 'Incomplete career'), tur: 'el', tasabilir: true }, { kariyer: k, dunya: D, kaynak: null }, meta).catch(() => null);
  if (!m) return false;
  kopukKopya = null; return true;
}
/* okunan kaydı bu cihazın etkin kariyeri yap; yazılamazsa eldeki kariyere dokunulmaz */
async function etkinYap(y, k) {
  await kayitSirasi;
  if (!await kopukSakla()) return false;
  if (y.dunya) { if (!await dunyaSiraya(Promise.resolve(), k, y.dunya)) return false; kayitUyar('dunya', true); }
  if (y.kaynak) kaynakYaz(y.kaynak);
  kariyerYaz(k); if (!y.dunya) await depoSil('dunya'); return true;
}
const yuklenemedi = baslik => ({ tip: 'bilgi', baslik, metin: TT('Kayıt bu cihaza yazılamadı; şimdiki kariyerin olduğu gibi duruyor. Cihazda yer açıp yeniden dene.', 'The save could not be written to this device; your current career is unchanged. Free up some space and try again.') });
/* kayıt yazılamadıkça ekranda kalan uyarı; dokununca yeniden dener */
const kayitHata = new Set();
function kayitUyar(tur, ok) {
  if (ok) kayitHata.delete(tur); else kayitHata.add(tur);
  let e = document.getElementById('kayitUyari');
  if (!kayitHata.size) { e?.remove(); return; }
  if (!e) { e = document.createElement('button'); e.id = 'kayitUyari'; e.className = 'kyt-uyari'; e.setAttribute('role', 'alert'); e.onclick = () => { kayitHata.clear(); e.remove(); dunyaKaydet(); }; document.body.appendChild(e); }
  const yer = sonHata.ad === 'QuotaExceededError';
  e.textContent = (yer ? TT('⚠️ Kayıt yazılamadı, cihazda yer aç.', '⚠️ Your save could not be written. Free up some space.') : TT('⚠️ Kayıt yazılamadı.', '⚠️ Your save could not be written.')) + ' ' + TT('Oyun devam eder; yeniden denemek için dokun.', 'You can keep playing; tap to try again.');
}
kayitDinle.f = ok => kayitUyar('kariyer', ok);
const KOPUK_AC = () => TT('▶\uFE0E Yine de aç', '▶\uFE0E Open it anyway');
const KOPUK_UYAR = () => TT('Yine de açarsan takvim ile kadrolar birbirini tutmaz; oyun ilerlemeyebilir.', 'If you open it anyway, the calendar and squads will not match and the game may not move on.');
const KOPUK_YAZI = () => TT('Bu kayıt yarım kalmış: takvim ile dünya aynı sezonda değil.', 'This save is incomplete: the calendar and the world are in different seasons.');
/* kariyeri ile dünyası birbirini tutan en yeni kayıt (yuvalar, otomatik kayıtlar, iPhone'da iCloud). Her aday önce okunup denetlenir: eski hatada otomatik kayıtlar da kopmuş olabilir. Hiçbir kayıt silinmez */
async function saglamKayit(menajer) {
  const benim = m => +(m.menajer === menajer), L = (UI.kayitlar || []).slice().sort((a, b) => benim(b) - benim(a) || (b.zaman || '').localeCompare(a.zaman || ''));
  let m = null, bulut = null;
  for (const x of L) { const y = await KY.yuvaOku(x.id); if (y?.kariyer && !kopukMu(y.kariyer, y.dunya)) { m = x; break; } }
  const b = BL.bulutVar() ? await BL.bulutBilgi() : null;
  if (b && (!m || benim(b.meta || {}) > benim(m) || (benim(b.meta || {}) === benim(m) && b.t > Date.parse(m.zaman || 0)))) { const y = await BL.bulutOku(); if (y?.kariyer && !kopukMu(y.kariyer, y.dunya)) bulut = b; }
  if (!m && !bulut) return null;
  const q = bulut ? { ...bulut.meta, tur: 'bulut', ad: 'iCloud' } : m, zaman = new Date(bulut ? bulut.t : m.zaman).toLocaleString(DILK.en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return { is: bulut ? 'bulutYukle' : 'kayitDon', id: m?.id, ne: [q.tur === 'oto' ? TT(q.ad, 'Autosave ' + q.id.slice(3)) : q.ad, q.kulupAd, q.sezon, q.hafta ? TT(`${q.hafta}. hafta`, `week ${q.hafta}`) : '', q.menajer, zaman].filter(Boolean).join(' · ') };
}
/* kariyer açılamadı ya da dünya geride kaldı: ne olduğunu söyle, tutan en yeni kaydı öner */
async function kopukSor() {
  const G = UI.geride, acilmadi = UI.acilmadi; UI.geride = null; UI.acilmadi = false;
  if (!G && (S.kariyer || !acilmadi)) return;
  const don = TT('📂 Bu kayda dön', '📂 Go back to this save');
  if (G) {
    const t = g => new Date(g + 'T12:00:00Z').toLocaleDateString(DILK.en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), x = await saglamKayit(G.menajer);
    const metin = TT(`Eski sürümdeki kayıt hatası yüzünden takvimin ${t(G.k)} gününde, kulüplerin ve oyuncuların ${t(G.d)} gününde kalmış. Aradaki transferler, sözleşmeler ve bütçe değişiklikleri geri getirilemiyor.`, `Because of a saving fault in an older version, your calendar is at ${t(G.k)} but the clubs and players are at ${t(G.d)}. Transfers, contracts and budget changes made in between cannot be recovered.`);
    const baslik = TT('Kaydının bir bölümü eski kalmış', 'Part of your save is out of date');
    UI.modal = x ? { tip: 'onay', boyle: true, is: x.is, id: x.id, baslik, metin: metin + ' ' + TT(`Tam olan en yeni kaydın: ${x.ne}. Ona dönersen şimdiki hâli de Kayıtlar'da ayrı bir kayıt olarak saklanır; istersen böyle devam et.`, `Your newest complete save: ${x.ne}. If you go back, the current state is also kept as a separate save; or carry on as things are.`), tamam: don, vazgec: TT('Böyle devam et', 'Carry on') }
      : { tip: 'bilgi', baslik, metin: metin + ' ' + TT('Dönülecek tam bir kayıt bulunamadı; bu hâliyle devam edebilirsin.', 'No complete save was found to go back to; you can carry on as things are.') };
    if (x && Math.abs(Date.parse(G.k) - Date.parse(G.d)) / 864e5 <= 7) UI.modal = { ...UI.modal, is: 'boyle', tamam: UI.modal.vazgec, diger: x.is, digerYazi: don, vazgec: '' };   // birkaç günlük farkta önerilen yol devam etmek
    return;
  }
  const baslik = TT('Kariyerin açılamadı', 'Your career could not be opened');
  if (!UI.kopuk) { UI.modal = { tip: 'bilgi', baslik, metin: TT('Cihazdaki kayıt şu an okunamadı. Yeni oyun başlatma; oyunu tamamen kapatıp yeniden aç.', 'The save on this device could not be read just now. Do not start a new game; close the game completely and open it again.') }; return; }
  const ac = KOPUK_AC(), sonra = TT('Şimdi değil', 'Not now'), uyar = ' ' + KOPUK_UYAR();
  const x = await saglamKayit(UI.kopuk.menajer), neden = KOPUK_YAZI() + ' ' + TT('Aradaki sezonlar yeniden kurulamıyor.', 'The seasons in between cannot be rebuilt.') + ' ';
  UI.modal = x ? { tip: 'onay', is: x.is, id: x.id, baslik, metin: neden + TT(`Tam olan en yeni kaydın: ${x.ne}. Ona dönersen yarım kalan kariyerin de Kayıtlar'da ayrı bir kayıt olarak saklanır.`, `Your newest complete save: ${x.ne}. If you go back, the incomplete career is also kept as a separate save.`) + uyar, tamam: don, diger: 'kopukAc', digerYazi: ac, vazgec: sonra }
    : { tip: 'onay', is: 'kopukAc', baslik, tamam: ac, vazgec: sonra, metin: neden + TT('Kayıtlarının hepsine bakıldı, tam olan bir kayıt bulunamadı. Hiçbiri silinmedi. Daha önce dosya olarak indirdiğin bir kayıt varsa Kayıtlar ekranından ekleyebilirsin.', 'All your saves were checked and none is complete. None was deleted. If you downloaded a save as a file before, you can add it on the Saves screen.') + uyar };
}
const kopyaOlmadi = () => ({ tip: 'bilgi', baslik: TT('Kopya yazılamadı', 'Copy not saved'), metin: TT('Kayıtların korunması için önce bir kopya alınması gerekiyor, ama yazılamadı. Hiçbir kaydın değişmedi. Cihazda yer açıp yeniden dene.', 'To protect your saves a copy has to be made first, but it could not be written. None of your saves has changed. Free up some space and try again.') });
/* kopuk kariyer açılınca otomatik kayıtlar ve iCloud onunla dolar: tam olan en yeni kayıt önce "Son tam kayıt" olarak kopyalanır */
async function tamKopyala(menajer) {
  await kayitSirasi; const x = await saglamKayit(menajer); if (!x) return true;
  const y = x.is === 'bulutYukle' ? await BL.bulutOku() : await KY.yuvaOku(x.id); if (!y?.kariyer) return false;
  const asil = `${x.is === 'bulutYukle' ? 'bulut' : x.id}/${y.kariyer._t || ''}`;
  if (y.meta?.kopya || (UI.kayitlar || []).some(m => m.kopya === asil)) return true;   // zaten kopya
  const m = await KY.yuvaYaz({ ad: TT('Son tam kayıt', 'Last complete save'), tur: 'el', tasabilir: true }, { kariyer: y.kariyer, dunya: y.dunya, kaynak: y.kaynak ?? null }, { ...(y.meta || y.bilgi?.meta || {}), kopya: asil }).catch(() => null);
  await listeTazele(); return !!m;
}
/* "Yine de aç": kopmuş kariyer olduğu gibi açılır */
async function kopukAc() {
  app.innerHTML = '<div class="yukleniyor">' + TT('Kayıt yükleniyor…', 'Loading save…') + '</div>';
  if (!await tamKopyala(UI.kopuk?.menajer)) { UI.modal = kopyaOlmadi(); render(); return; }
  await kariyerAc(true).catch(e => { console.error(e); S.kariyer = null; });
  if (!S.D) S.D = dunyaUret(20261023, GV.enGuncel());
  if (!S.kariyer) { UI.modal = { tip: 'bilgi', baslik: TT('Kariyerin açılamadı', 'Your career could not be opened'), metin: TT('Kayıttaki kulüp bu sürümde bulunamadı.', 'The club in this save is not in this version.') }; render(); return; }
  UI.gecmis = []; UI.ileri = []; git('genel', null, false);
}
function dunyaKaydet(oto = true) {                           // dünya önce, kariyer sonra (kariyer dünyaya işaret eder)
  if (!S.kariyer) return;
  S.kariyer.degisti = true;
  if (S.kariyer.sezon?.tur === 'serbest') {
    S.kariyer.dunyaKayitli = true;
    const D = S.D, k = S.kariyer;
    if (!siradaMi(k, D)) {                                     // başlamamış kayıt zaten sıradaysa yenisi eklenmez: başlayınca bu hâli yazar
    UI.kkKayit = (UI.kkKayit || 0) + 1;
    kayitSirasi = dunyaSiraya(kayitSirasi, k, D).then(ok => { kayitUyar('dunya', ok); if (ok && S.kariyer === k && !dunyaBekler() && kariyerKirli()) kariyerYaz(k); bulutaYaz(); }).catch(e => console.error('kayıt', e)).finally(() => { UI.kkKayit = Math.max(0, (UI.kkKayit || 1) - 1); });
    }
  } else {                                                    // Challenge dünyası tohumdan kurulur: sakatlıklar kariyerde saklanır
    S.kariyer.sakat = Object.fromEntries((S.D.sakatlar || []).map(id => [id, S.D.oyuncular[id]?.sakat]).filter(x => x[1]));
    kariyerYaz(S.kariyer);
  }
  if (oto) otoKontrol();                                       // yuvaya otomatik kayıt etkin oyundan sonra sıraya girer
}

/* ---------- oyun kayıtları (kaydet / farklı kaydet / yükle / otomatik 3 dosya / dışa-içe aktar) ---------- */
function oyunTarihi() {
  if (S.kariyer?.gun) return S.kariyer.gun;
  const sz = S.kariyer?.sezon; if (!sz) return '';
  const bm = SZ.benimMaclar(sz), oyn = bm.filter(m => m.s);
  return oyn.length ? oyn.reduce((a, m) => m.zaman > a ? m.zaman : a, '') : (bm[0]?.zaman || '');
}
function kayitMeta() {
  const k = S.kariyer, D = S.D, kl = D.kulupler[k.kulup], sz = k.sezon;
  const bm = sz ? SZ.benimMaclar(sz) : [], ilk = bm.reduce((a, m) => !a || m.zaman < a ? m.zaman : a, '');
  let y = +(ilk || '').slice(0, 4); if (ilk && +ilk.slice(5, 7) < 7) y--;
  let sira = null, puan = null;
  try { const t = SZ.tablo(sz, false, kl.lig); const i = t.findIndex(r => r.id === k.kulup); if (i >= 0) { sira = i + 1; puan = t[i].p; } } catch (e) { /* tablo yok */ }
  const sm = sz ? SZ.siradaki(sz) : null;
  return { kulup: k.kulup, kulupAd: kl.ad, renk1: kl.renk1, renk2: kl.renk2, menajer: k.menajer, mod: sz?.tur || 'serbest', lig: D.ligler[kl.lig]?.ad,
    sezon: y ? `${y}-${String((y + 1) % 100).padStart(2, '0')}` : '', hafta: sm?.hafta ?? bm.filter(m => m.s).length, sira, puan, tarih: oyunTarihi(), oyunSurum: '4.0.0' };
}
function kayitPaketi() {
  const k = S.kariyer, serbest = k.sezon?.tur === 'serbest';
  if (!serbest) k.sakat = Object.fromEntries((S.D.sakatlar || []).map(id => [id, S.D.oyuncular[id]?.sakat]).filter(x => x[1]));
  return { kariyer: k, dunya: serbest ? S.D : null, kaynak: serbest ? null : kaynakOku() };
}
async function listeTazele() { try { UI.kayitlar = await KY.kayitListesi(); } catch (e) { UI.kayitlar ||= []; } }
function tost(t, ms = 2700) { const e = document.createElement('div'); e.className = 'kyt-tost'; e.textContent = t; document.body.appendChild(e); if (ms) setTimeout(() => e.remove(), ms); return e; }
function sonMacTarihi() {
  const sz = S.kariyer?.sezon; if (!sz) return '';
  return SZ.benimMaclar(sz).filter(m => m.s).reduce((a, m) => (m.zaman || '') > a ? m.zaman : a, '');
}
function sonMacim() { const sz = S.kariyer?.sezon; if (!sz) return null; return SZ.benimMaclar(sz).filter(m => m.s).reduce((a, m) => !a || (m.zaman || '') > (a.zaman || '') ? m : a, null); }
function otoKontrol() {
  const k = S.kariyer, sec = k.ayar?.oto || 'oto', sik = sec === 'oto' ? (buyukMac(sonMacim()) && sonMacTarihi() !== k.sonOto ? 'mac' : 'hafta') : sec, t = sik === 'mac' ? sonMacTarihi() : oyunTarihi();   // G163 Otomatik: haftada bir, büyük maçtan sonra hemen
  if (sik === 'mac' ? (!t || t === k.sonOto) : !KY.otoGerekli(sik, k.sonOto, t)) return;
  if (otoSirada()) return;                                       // başlamamış otomatik kayıt zaten sırada: başlayınca o anki hâli yazar
  const onceki = k.sonOto; k.sonOto = t;
  kayitSirasi = otoSiraya(kayitSirasi, async () => { const m = await KY.otoKaydet(kayitPaketi(), kayitMeta()).catch(() => null); kayitUyar('oto', !!m); await listeTazele(); if (m) tost('💾 Otomatik kaydedildi · ' + m.ad); else k.sonOto = onceki; }).catch(e => console.error('otomatik kayıt', e));
}
async function yuvayaKaydet(id, ad, yuva, ilk = null) {   // ilk: yeni kariyerin ilk kaydı, { ustune, hata(yazı) }
  const k = S.kariyer; if (!k) return null;
  await kayitSirasi;
  const once = { slot: k.slot, degisti: k.degisti };
  k.slot = { id: id || null, ad }; k.degisti = false;
  const m = await KY.yuvaYaz({ id, ad, tur: 'el', yuva, ...(ilk ? { ustune: ilk.ustune } : {}) }, kayitPaketi(), kayitMeta()).catch(() => null);
  if (ilk && (!m || m.cakisma || m.dolu)) { Object.assign(k, once); await listeTazele(); ilk.hata(m ? TT('Bu yuvada artık başka bir kayıt var. Yuvayı yeniden seç.', 'Another save is in this slot now. Pick a slot again.') : TT('Kayıt yazılamadı; cihazda yer kalmamış olabilir. Yeniden dene ya da kaydetmeden başla: kariyerin açık.', 'Your save could not be written; the device may be out of space. Try again or start without saving: your career is open.')); return null; }
  if (m?.dolu) { Object.assign(k, once); await listeTazele(); UI.modal = { tip: 'yuvaSec', liste: UI.kayitlar, metin: TT(`${KY.YUVA_SAYI} kayıt yuvasının hepsi dolu. Üstüne yazmak için birini seç.`, `All ${KY.YUVA_SAYI} save slots are full. Pick one to overwrite.`) }; render(); return null; }
  if (!m) { Object.assign(k, once); UI.modal = { tip: 'bilgi', baslik: 'Kaydedilemedi', metin: 'Cihazda yer kalmamış olabilir. Eski kayıtlardan birini silip yeniden dene.' }; render(); return null; }
  k.slot = { id: m.id, ad: m.ad };
  dunyaKaydet(false); k.degisti = false; kariyerYaz(k);
  if (ilk) UI.modal = null;
  await listeTazele(); tost('💾 Kaydedildi · ' + m.ad); render();
  return m;
}
/* yeni kariyerin ilk kaydı: ad hazır, ilk boş yuva seçili; aynı on yuvadan birine yazılır */
function ilkAd() { const k = S.kariyer, yil = kayitMeta().sezon.slice(2).replace('-', '/'), ad = k.issiz?.neden === 'milli' && k.milli ? MT.ulkeAd(k.milli.uy) : AD(S.D.kulupler[k.kulup].ad); return [ad, yil, k.mod === 'challenge' ? 'Challenge' : ''].filter(Boolean).join(' ').slice(0, 48); }
function ilkKayitAc() {
  const m = UI.modal = { tip: 'ilkKayit', liste: UI.kayitlar || [], deger: ilkAd(), sec: KY.bosYuva(UI.kayitlar || []) };
  listeTazele().then(() => { if (UI.modal !== m) return; ilkAdAl(); m.liste = UI.kayitlar || []; if (!m.elle) m.sec = KY.bosYuva(m.liste); render(); });
}
/* Esc ve Android geri tuşu: pencere kapanır (varsa bir öncekine döner); yarım kalan kariyerin kopyasından vazgeçilmiş sayılmaz */
const tusKapat = () => { if (UI.modal?.tip === 'zorlukSor') return; if (UI.modal?.boyle) { UI.modal = null; render(); } else EYLEM.mdKapat(); };
const ilkAdAl = () => { const e = app.querySelector('#ilkAd'); if (e && UI.modal?.tip === 'ilkKayit') UI.modal.deger = e.value; };
async function ilkYaz(m) {
  const x = m.liste.find(y => y.tur !== 'oto' && y.yuva === m.sec); UI.modal = { ...m, bekle: true, hata: '' }; render();
  await yuvayaKaydet(null, m.deger.trim() || ilkAd(), m.sec, { ustune: x?.id ?? null, hata: h => { UI.modal = { ...m, bekle: false, liste: UI.kayitlar || [], hata: h }; render(); } });
}
/* yeni kariyer açık olanın yerine geçer: eskisinde kaydedilmemiş ilerleme varsa önce sorulur. Az önce cevaplandıysa ve o günden beri bir şey değişmediyse yeniden sorulmaz */
const eskiIz = () => S.kariyer && `${S.kariyer.baslangic}|${S.kariyer._t || 0}`;
function eskiSorVe(sonra) {
  const k = S.kariyer; if (!k?.degisti || UI.eskiSoruldu === eskiIz()) return sonra();
  const ne = k.issiz && k.milli ? MT.ulkeAd(k.milli.uy) : AD(S.D?.kulupler[k.kulup]?.ad || '');
  UI.modal = { tip: 'kaydetSor', atla: true, sonra, metin: TT(`Açık kariyerinde (${ne}) kaydedilmemiş ilerleme var. Yeni kariyer onun yerine geçer; kaydetmezsen son kayıttan sonrası kaybolur.`, `Your current career (${ne}) has unsaved progress. The new career will replace it; if you do not save, everything since the last save is lost.`),
    kaydetYazi: TT('💾 Kaydet', '💾 Save'), kaydetmedenYazi: TT('Kaydetmeden devam', 'Continue without saving') }; render();
}
function varsayilanAd() { const m = kayitMeta(); return `${S.D.kulupler[S.kariyer.kulup].kisa} ${m.sezon}${m.hafta ? ' · ' + m.hafta + '. hafta' : ''}`; }
async function yuvaYukle(id, yine = false) {
  const y = await KY.yuvaOku(id);
  if (!y) { UI.modal = { tip: 'bilgi', baslik: 'Kayıt açılamadı', metin: 'Bu kayıt okunamadı ya da bozulmuş. Kayıtlar ekranında otomatik kayıtlardan ya da başka bir yuvadan yükle.' }; render(); return; }
  if (kopukMu(y.kariyer, y.dunya) === 'sezon') {                 // eldeki kariyere dokunulmadan sorulur
    if (yine) { if (!await tamKopyala(y.kariyer.menajer)) { UI.modal = kopyaOlmadi(); render(); return; } y.kariyer.kopukAcik = y.kariyer.sezon.yil - y.dunya.sezon; }
    else if (!acikDendi(y.kariyer, y.dunya)) { UI.modal = { tip: 'onay', is: 'kopukYukle', id, baslik: TT('Bu kayıt yarım kalmış', 'This save is incomplete'), metin: KOPUK_YAZI() + ' ' + KOPUK_UYAR(), tamam: KOPUK_AC(), vazgec: TT('Vazgeç', 'Cancel') }; render(); return; }
  }
  await kayitSirasi;
  const k = y.kariyer; k.slot = y.meta.tur === 'oto' ? null : { id: y.meta.id, ad: y.meta.ad }; k.degisti = false;
  if (!await etkinYap(y, k)) { UI.modal = yuklenemedi(TT('Kayıt yüklenemedi', 'Save not loaded')); render(); return; }
  S.kariyer = null; S.D = null; UI.gecmis = []; UI.ileri = []; UI.rakip = null; UI.sonMac = null; UI.bildirim = null; UI.basin = null; UI.basinSonuc = null; UI.postaSec = null; UI.gorusme = null;
  app.innerHTML = '<div class="yukleniyor">Kayıt yükleniyor…</div>';
  await kariyerAc().catch(e => { console.error(e); S.kariyer = null; });
  if (!S.D) S.D = dunyaUret(20261023, GV.enGuncel());
  if (!S.kariyer) { UI.modal = { tip: 'bilgi', baslik: 'Kayıt açılamadı', metin: 'Kayıttaki kulüp bu sürümde bulunamadı.' }; git('menu', null, false); return; }
  await listeTazele();
  S.kariyer.degisti = false; UI.adSoruldu = false; adSor();
  tost('📂 Yüklendi · ' + y.meta.ad); git('genel', null, false);
  if (UI.geride) { await kopukSor(); render(); }
}
function adModal(ilk = false) {
  return { tip: 'ad', is: 'menajer', baslik: ilk ? 'Menajerin adı ne?' : 'Menajer adı', metin: ilk ? 'Kariyerin adsız başlamış. Yönetim, basın ve oyuncular seni bu adla tanıyacak.' : '', etiket: 'Menajer adı', uzunluk: 28,
    deger: ilk ? '' : S.kariyer?.menajer || '', ipucu: 'Adınız ve soyadınız', tamam: 'Tamam', vazgec: ilk ? 'Sonra' : 'Vazgeç' };
}
const adSor = () => { if (S.kariyer && (!S.kariyer.menajer || S.kariyer.menajer === 'Menajer') && !UI.modal && !UI.adSoruldu) { UI.adSoruldu = true; UI.modal = adModal(true); } };
/* kaydedilmemiş ilerleme varsa önce sor; "kaydetmeden" son kayda döner */
function kaydetSorVe(sonra) {
  if (!S.kariyer?.degisti) return sonra();
  UI.modal = { tip: 'kaydetSor', sonra }; render();
}
async function sonKayitaDon() {
  const id = S.kariyer?.slot?.id; if (!id) return;
  const y = await KY.yuvaOku(id); if (!y || kopukMu(y.kariyer, y.dunya) === 'sezon') return;
  const k = y.kariyer; k.slot = { id, ad: y.meta.ad }; k.degisti = false;
  if (!await etkinYap(y, k)) return;
  S.kariyer = null; S.D = null; await kariyerAc().catch(() => {}); if (!S.D) S.D = dunyaUret(20261023, GV.enGuncel());
}
const SONRA = {
  cikis: async () => { S.cikti = true; if (window.cbmMasaustu) { window.cbmMasaustu.cikis(); return; } try { window.close(); } catch (e) { /* tarayıcı izin vermez */ } UI.gecmis = []; UI.ileri = []; git('cikis', null, false); },
  yeniOyun: () => { UI.gecmis = []; UI.ileri = []; git('menu', null, false); },
  menu: () => git('menu'),
  yeniden: () => {
    const k = S.kariyer; if (!k) return;
    UI.yeniMod = k.sezon?.tur === 'challenge' ? 'challenge' : k.mod === 'akademi' ? 'akademi' : 'serbest'; UI.menajerAd = k.menajer;
    const ayar = k.ayar, D = S.D; UI.yeniD = null; yeniDunya();
    let kid = kulupEsle(D, k.kulup, UI.yeniD);
    if (!kid) {                                               // kulüp güncel kadrolarda yok: kariyerin kendi kadrolarıyla, ilk günkü dünyası kurulur
      UI.yeniKaynak = kaynakOku() || TURETILMIS; UI.yeniD = dunyaUret(D.tohum, UI.yeniKaynak); altLigKur(UI.yeniD);
      const A = D.kulupler[k.kulup], B = UI.yeniD.kulupler[k.kulup];          // aynı kadrolar: numara sabit; küme atlamış ya da adı değişmiş kulüp de bulunur
      kid = B && (A.tsdb ?? null) === (B.tsdb ?? null) ? k.kulup : kulupEsle(D, k.kulup, UI.yeniD);
    }
    if (!kid) { UI.yeniD = null; tost(TT('Bu kulüple yeniden başlanamıyor. Yeni oyundan başka kulüp seçebilirsin.', 'This club cannot be restarted. Pick another club from New game.')); return; }
    UI.yeniKulup = kid; UI.yeniLig = UI.yeniD.kulupler[kid].lig.slice(0, 2);
    UI.yeniZorluk = k.zorluk || null; EYLEM.baslatSimdi(); if (S.kariyer && ayar) S.kariyer.ayar = ayar;
    tost('🔄 Kariyer baştan başladı');
  },
};
/* dosyayı dışarı ver; oyuncuya yalnız gerçek sonuç söylenir */
const paketAdi = p => (p.ad || 'paket').replace(/[^\wçğıöşüÇĞİÖŞÜ -]/g, '').trim() || 'paket';
/* iPhone, iPad, Mac: dosya önce hazırlanır, pencere düğmeye dokununca açılır */
function dosyaHazir(blob, ad, ne) { UI.dosyaHazir = { blob, ad, ne }; const mb = (blob.size / 1048576).toLocaleString(DILK.en ? 'en-GB' : 'tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  UI.modal = { tip: 'onay', is: 'dosyaKaydet', baslik: TT(ne[0] + ' hazır', ne[1] + ' ready'), metin: TT(`${ad} (${mb} MB). Kaydet: yerini seç, dosya oraya yazılsın. Paylaş: AirDrop ile ya da başka uygulamayla gönder.`, `${ad} (${mb} MB). Save: choose where to keep it. Share: send it with AirDrop or another app.`), tamam: TT('⤓ Kaydet', '⤓ Save'), diger: 'dosyaPaylas', digerYazi: TT('Paylaş', 'Share') }; render(); }
async function disariVer(yap, ne) { let d; const bekler = tost(TT('⤓ Dosya hazırlanıyor…', '⤓ Preparing the file…'), 0); try { const [blob, ad] = await yap(); if (paylasVar()) { dosyaHazir(blob, ad, ne); return; } d = await dosyaVer(blob, ad); } catch (e) { console.error(e); d = 'olmadi'; } finally { bekler.remove(); } dosyaSonuc(d, ne); }
function dosyaSonuc(d, ne) { if (['olmadi', 'eski', 'belirsiz'].includes(d)) { UI.modal = { tip: 'bilgi', baslik: d === 'belirsiz' ? TT('Gönderildiği doğrulanamadı', 'Could not confirm it was sent') : TT('Dosya kaydedilemedi', 'File not saved'), metin: dosyaSozu(d, ne) }; render(); } else tost(dosyaSozu(d, ne)); }
/* kondisyon kalıcı: kayıttaki değerler dünyaya işlenir */
/* kart cezaları: önce bu maçta cezalı olanlar cezayı çeker, sonra yeni kartlar işlenir (kırmızı 1, direkt kırmızı 2 maç; TFF'de 4, diğer liglerde 5 sarı 1 maç) */
function kartIsle(D, sonuc, benIdx, fikstur, kul) {
  for (const K of kul) for (const id of K.oyuncular) { const o = D.oyuncular[id]; if (o?.ceza > 0) { o.ceza--; if (!o.ceza) delete o.ceza; } }
  const say = {}; for (const [t, id, r] of sonuc.kartlar || []) if (id) (say[id] ||= []).push(r);
  for (const [id, L] of Object.entries(say)) {
    const o = D.oyuncular[id]; if (!o) continue;
    const kirmizi = L.includes('K'), ikinciSari = kirmizi && L.filter(x => x === 'S').length >= 2;
    if (kirmizi) o.ceza = (o.ceza || 0) + (ikinciSari ? 1 : 2);
    else if (L.includes('S') && !fikstur.kupa) {
      o.sariSay = (o.sariSay || 0) + 1;
      const sinir = (D.kulupler[o.kulup]?.lig || '').startsWith('tr') ? 4 : 5;
      if (o.sariSay % sinir === 0) o.ceza = (o.ceza || 0) + 1;
    }
  }
  const bizim = Object.keys(say).map(id => D.oyuncular[id]).filter(o => o?.kulup === S.kariyer?.kulup && o.ceza > 0);
  if (bizim.length) UI.bildirim = `🟥 Cezalı: ${bizim.map(o => `${o.soyad} (${o.ceza} maç)`).join(', ')} sonraki maçlarda oynayamayacak.` + (UI.bildirim ? ' ' + UI.bildirim : '');
}
function kondIsle(sonuc, benIdx, fikstur) {                // maç sonrası kondisyon: oynayanlar düşer, sonra bir sonraki maça kadar toparlanır
  if (!S.kariyer) return;
  const K = S.kariyer.kond ||= {}, D = S.D, oyuncular = D.kulupler[S.kariyer.kulup].oyuncular;
  const oynayan = new Map((sonuc.kond || []).filter(x => x[0] === benIdx).map(x => [x[1], x[2] ?? 72]));
  const sz = S.kariyer.sezon, sonraki = sz ? SZ.benimMaclar(sz).find(m => !m.s && m.benim && m.id !== fikstur?.id) : null;
  const gun = fikstur && sonraki ? Math.max(1, (new Date(sonraki.zaman) - new Date(fikstur.zaman)) / 864e5) : 4;
  for (const id of oyuncular) {
    const simdi = oynayan.has(id) ? oynayan.get(id) : (D.oyuncular[id].kondisyon ?? 100);
    K[id] = Math.min(100, Math.round(S.kariyer.gun ? simdi : simdi + gun * (9 + ((D.kulupler[S.kariyer.kulup].ekip?.kondisyoner ?? 10) - 10) * 0.12)));   // gün gün takvimde toparlanma her gün işlenir
    D.oyuncular[id].kondisyon = K[id];
  }
}
function kondUygula() { for (const [id, k] of Object.entries(S.kariyer?.kond || {})) if (S.D.oyuncular[id]) S.D.oyuncular[id].kondisyon = k; }
/* Challenge: açılışta yeni gerçek sonuçları çek ve işle */
function transferTazele() {
  TV.yukle().then(() => { if (S.kariyer?.sezon?.tur === 'challenge' && challengeTransfer()) render(); });
}
function challengeTazele() {
  const sz = S.kariyer?.sezon; if (!sz || sz.tur !== 'challenge') return;
  GM.yukle(sz.lig, true).then(d => { if (!d || !S.kariyer?.sezon) return; const n = SZ.challengeGuncelle(S.kariyer.sezon, S.D, d); S.kariyer.sezon.guncel = d.guncel || null; kariyerYaz(S.kariyer);
    if (n) { UI.bildirim = TT(`Gerçek dünyadan ${n} yeni sonuç işlendi.`, `${n} new real-world results processed.`); if (!macKok.childElementCount && !document.activeElement?.closest?.('input, textarea, select')) render(); } });
}
/* oyun açık kalsa da gerçek sonuçlar gelsin: 30 dakikada bir ve uygulamaya geri dönülünce (önbellek 10 dk) */
setInterval(() => challengeTazele(), 30 * 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') challengeTazele(); });
GM.yenile = () => { if (UI.ekran === 'yeni') render(); };
GD.init(() => { if (UI.ekran === 'gercek') render(); });
let _gdHarita = null, _gdD = null;
GD.kulup = k => { if (!S.D) return null; if (_gdD !== S.D) { _gdD = S.D; _gdHarita = new Map(Object.values(S.D.kulupler).filter(K => K.tsdb != null).map(K => [K.tsdb, K])); } return _gdHarita.get(k) || null; };
GD.lig_ = kod => S.D?.ligler?.[kod] || null;
GD.dunya = () => S.D;
GD.transferler = () => S.D ? TV.olaylar(S.D, new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10)).reverse() : [];

const macKok = document.createElement('div'); macKok.id = 'macKok'; document.body.appendChild(macKok);
/* kara kutu: maç sürerken her 4 sn'de ekran, dakika ve devre arası durumu (core/karaKutu.js) */
let kkDepo = null; depoDurum().then(d => { kkDepo = d; }).catch(() => {});
setInterval(() => {
  const m = macKok.childElementCount ? { dk: macKok.querySelector('.clk')?.textContent || '', devre: macKok.querySelector('.devre') ? !macKok.querySelector('.devre').hidden : false, gor: gorunumOku() } : null;
  kkYaz({ e: UI.ekran, mac: m || (UI.kkKayit && Date.now() - (UI.macBitti || 0) < 90000 ? { dk: 'MS', kayit: 1, gor: gorunumOku() } : null), depo: kkDepo, surum: RH.SURUM });
}, 4000);
function kesintiSor(den = 0) {
  const k = kkKesinti(); if (!k) return;
  if (!S.D || UI.modal || !UI.gorunumSoruldu || macKok.childElementCount) { if (den < 30) setTimeout(() => kesintiSor(den + 1), 2000); return; }
  kkTemizle();
  const km = k.mac || {}, d = km.dk, dk = k.adim === 'hazirlik' && !k.mac ? TT('maça hazırlanırken (Maçı izle\'ye basıldıktan sonra)', 'while getting the match ready') : k.m3b === 'aciliyor' ? TT('3B maç görünümü açılırken', 'while the 3D match view was opening') : km.kayit ? TT('maç sonucu kaydedilirken', 'while saving the result') : km.devre || d === 'İY' || d === 'HT' ? TT('devre arasında', 'at half-time') : d === 'MS' || d === 'FT' ? TT('maç bittikten sonra', 'after the final whistle') : d ? TT(`${d}. dakikada`, `at ${d}'`) : TT('maç sırasında', 'during the match');
  const uc = !!k.m3b || (k.mac || {}).gor === 'modern';     // 3B açılırken ya da 3B maçta kapandı
  if (uc) { modernDustuYaz(1); UI.kkKlasik = true; }          // bu cihazda (ve bu oturumda) maçlar Klasik açılır: iOS belleği
  UI.kkIz = `iz: ekran ${k.e} · maç ${km.dk || '?'}${km.devre ? ' (devre arası)' : ''}${km.kayit ? ' (sonuç kaydı)' : ''} · görünüm ${km.gor || '?'}${k.m3b ? ` · 3B ${k.m3b}` : ''}${k.adim ? ` · adım ${k.adim}` : ''} · depo LS ${k.depo?.ls ?? '?'} KB / IDB ${k.depo?.idb ?? '?'} MB${k.depo?.kyt ? ` (kayıt ${k.depo.kyt.el} elle, ${k.depo.kyt.fz} sığmayan, ${k.depo.kyt.oto} oto, ${k.depo.kyt.art} artık; ${k.depo.kyt.an} anahtar)` : ''} · ${k.surum}`;
  UI.modal = { tip: 'onay', is: 'kkRapor', baslik: TT('Maç yarıda kesildi', 'The match was cut short'),
    metin: TT(`Oyun ${dk} beklenmedik biçimde kapandı. Kariyerin maç gününden duruyor; maçı yeniden izleyebilirsin.${uc ? ' 3B görünüm kaldırıldı; maçlar artık hep Klasik görünümde açılıyor.' : ''} Sorunu bulmamız için kısa bir hata raporu gönderir misin? Raporda yalnız ekran, dakika ve depolama bilgisi var.`,
      `The game closed unexpectedly ${dk}. Your career is safe on match day; you can watch the match again.${uc ? ' The 3D view has been removed; matches now always open in the Classic view.' : ''} Would you send a short error report so we can find the cause? It only contains the screen, minute and storage figures.`),
    tamam: TT('📨 Hata raporu gönder', '📨 Send error report') };
  render();
}
/* kariyer taktiği: kayıtta durur, kadro değişince asistan boşlukları doldurur */
function taktikAl() {
  const K = S.kariyer.karsilik; if (K && !macKok.childElementCount && yeniMacGunu()?.id !== K.mac) S.kariyer.taktik = karsilikGeri(S.kariyer, S.kariyer.taktik);   // rapordaki karşılık yalnız o maç içindi
  const t = taktikHazirla(S.D, S.kariyer.kulup, S.kariyer.taktik);
  if (JSON.stringify(t) !== JSON.stringify(S.kariyer.taktik)) { S.kariyer.taktik = t; kariyerYaz(S.kariyer); }
  return t;
}
function dtAyarla(f) {                                         // G130: duran top tahtası, açık sekmenin (korner / serbest) planı
  const tip = UI.dtTip === 'serbest' ? 'serbest' : 'korner';
  taktikDegis(T => ({ ...T, duran: { ...(T.duran || {}), [tip]: f({ ...(T.duran?.[tip] || {}) }) } }));
}
function taktikDegis(f) {
  const once = taktikAl(), T = f(structuredClone(once));
  S.kariyer.taktik = taktikHazirla(S.D, S.kariyer.kulup, yerRolYenile(T, once.dizilis === T.dizilis ? once.ilk11 : [])); S.kariyer.taktikElle = true; kariyerYaz(S.kariyer); render();   // menajerin dokunduğu kadroyu yardımcı maçta bozmaz
}
/* seçili yere (ilk 11 ya da yedek) oyuncuyu koy; oradaki oyuncuyla yer değiştirir */
function oyuncuYerlestir(T, id) {
  const s = UI.slot, eskiIlk = T.ilk11.indexOf(id), eskiYedek = T.yedek.indexOf(id);
  if (s == null) return T;
  if (Number.isInteger(s)) {
    const oradaki = T.ilk11[s];
    if (eskiIlk >= 0) { T.ilk11[eskiIlk] = oradaki; T.ilk11[s] = id; }
    else { T.ilk11[s] = id; if (eskiYedek >= 0) T.yedek[eskiYedek] = oradaki; }
  } else {
    const j = +s.slice(1), oradaki = T.yedek[j];
    if (eskiIlk >= 0) { if (!oradaki) return T; T.ilk11[eskiIlk] = oradaki; T.yedek[j] = id; }
    else if (eskiYedek >= 0) { T.yedek[eskiYedek] = oradaki; T.yedek[j] = id; T.yedek = T.yedek.filter(Boolean); }
    else { if (j < T.yedek.length) T.yedek[j] = id; else T.yedek.push(id); }
  }
  UI.slot = null;
  return T;
}
function rastgeleRakip() {
  const k = S.D.kulupler[S.kariyer.kulup], L = S.D.ligler[k.lig].kulupler.filter(id => id !== k.id);
  UI.rakip = L[Math.floor(Math.random() * L.length)]; return UI.rakip;
}
const evUlke = () => { const l = S.kariyer && !S.kariyer.issiz ? S.D.kulupler[S.kariyer.kulup]?.lig : null; return l ? (LIG_UYRUK[l] || LIG_UYRUK[String(l).slice(0, 2)])?.yerli || null : null; };
const sezonBittiMi = () => !!S.kariyer?.sezon && !S.kariyer.sezon.maclar.some(m => !m.s);   // bütün maçlar oynandı (kulüpsüzken de doğru)
function yeniMacGunu() { const sz = S.kariyer?.sezon; return sz ? SZ.siradaki(sz) : null; }
const macGunuMu = m => !m || !S.kariyer?.gun || gunAl(m.zaman) <= S.kariyer.gun;
function yeniDunya(tohum = (Date.now() ^ (Math.random() * 2 ** 32)) >>> 0) { if (!UI.yeniD) { UI.yeniKaynak = GV.enGuncel(); UI.yeniD = dunyaUret(tohum, UI.yeniKaynak); altLigKur(UI.yeniD); } }   // yeni kariyer: en güncel kadrolar
/* Yeni Kariyer ekranı açıkken güncel kadrolar indi: dünya aynı numarayla yeni kadrolardan kurulur; lig, kulüp, milli takım, yazılan ad ve sayfanın yeri kalır.
   Seçilen kulüp ya da milli takım yeni kadrolarda yoksa seçim silinmez: bu kariyer ekrandaki kadrolarla başlar (dönen: false) */
function yeniDunyaTazele() {
  const D = UI.yeniD, kaynak = UI.yeniKaynak; UI.yeniD = null; if (UI.ekran !== 'yeni' || !D) return true;
  yeniDunya(D.tohum);
  const kid = UI.yeniKulup && kulupEsle(D, UI.yeniKulup, UI.yeniD), k = kid && UI.yeniD.kulupler[kid], uy = UI.yeniMilli;   // numara değil kulüp aranır
  if (!UI.yeniD.ligler[UI.yeniLig] || (UI.yeniKulup && !k) || (uy && (UI.yeniMod === 'serbest' || UI.yeniMod === 'akademi') && k && !E.milliAcik(UI.yeniD, k).some(x => x.uy === uy))) { UI.yeniD = D; UI.yeniKaynak = kaynak; return false; }
  if (k) { if (D.kulupler[UI.yeniKulup].lig === UI.yeniLig) UI.yeniLig = k.lig; UI.yeniKulup = kid; }
  if (UI.modal) return true;                                  // açık pencere bozulmasın: kapanınca zaten yeniden çizilir
  const a = document.activeElement, id = app.contains(a) ? a.id : '', im = id === 'menajerAd' ? [a.selectionStart, a.selectionEnd] : null;
  const y = scrollY, tw = [...app.querySelectorAll('.tw')].map(t => t.scrollTop);
  render();
  app.querySelectorAll('.tw').forEach((t, n) => { if (tw[n]) t.scrollTop = tw[n]; });
  if (id) { const e = document.getElementById(id); e?.focus({ preventScroll: true }); if (im) e?.setSelectionRange(...im); }
  scrollTo(0, y);
  return true;
}

/* ---------- Gezinme ---------- */
/* Kaldığın yerden: iPhone bellek sıkışınca (Modern maç, arka plan) web görünümünü yeniden yükler; oyun menüye düşmesin (Emre, 16 Ara 2026). */
const SON_EKRAN = 'cbm4.sonEkran';
function sonEkranYaz() { try { localStorage.setItem(SON_EKRAN, JSON.stringify({ e: S.kariyer ? UI.ekran : 'menu', t: Date.now() })); } catch (e) { /* depo kapalı */ } }
function sonEkranOku() { try { return JSON.parse(localStorage.getItem(SON_EKRAN) || 'null'); } catch (e) { return null; } }
addEventListener('pagehide', sonEkranYaz); document.addEventListener('visibilitychange', () => { if (document.hidden) sonEkranYaz(); });
function ayarKaydet(ciz = true) {
    const T = UI.ayarTaslak || {}, cur = ayarDegerleri(S, DIL.kod), deg = k => T[k] != null && T[k] !== cur[k];
    if (deg('tema')) temaYaz(['koyu', 'acik', 'sistem'].includes(T.tema) ? T.tema : 'sistem');
    if (deg('oto')) { otoDevamYaz(+T.oto); OTO.son = Date.now(); OTO.dur = false; }
    if (deg('gorunum')) gorunumYaz(T.gorunum);
    if (deg('bulut')) { BL.bulutAyarla(T.bulut === '1'); UI.bulutSoruldu = UI.bulutTamam = false; if (T.bulut === '1') bulutKontrol().then(() => bulutaYaz(true)).catch(() => {}); }
    if (deg('yazi')) window.YaziBoyutu?.ayarla(T.yazi);
    if (deg('olcek')) olcekYaz(T.olcek);
    if (deg('sesm')) window.SesAyar?.ayarla('muzik', T.sesm === '1');
    if (deg('sese')) window.SesAyar?.ayarla('efekt', T.sese === '1');
    if (deg('grafik')) window.GrafikAyar?.ayarla(T.grafik);
    if (deg('fmses')) FM?.ses(+T.fmses);
    if (S.kariyer) {
      if (deg('basin')) S.kariyer.ayar = { ...S.kariyer.ayar, basin: T.basin };
      if (deg('kayit')) S.kariyer.ayar = { ...S.kariyer.ayar, oto: T.kayit };
      if (deg('kadro')) S.kariyer.otoKadro = T.kadro === '1';
      if (deg('zorluk') && ZR.zorlukYaz(S.D, S.kariyer, T.zorluk)) { S.kariyer.degisti = true; dunyaKaydet(); }
      if (deg('basin') || deg('kayit') || deg('kadro') || deg('zorluk')) kariyerYaz(S.kariyer);
    }
    if (deg('dil')) dilAyarla(T.dil);
    UI.ayarTaslak = null; if (ciz) render(); tost(TT('✔ Ayarlar kaydedildi', '✔ Settings saved'));
}
function ayarDegisen() { const T = UI.ayarTaslak || {}, cur = ayarDegerleri(S, DIL.kod); return Object.keys(T).filter(k => T[k] != null && T[k] !== cur[k]); }
const OTO = { son: Date.now(), dur: false, hazir: false, elle: false, akis: 0 };   // otomatik devam. hazir: oyuncu Devam'a bir kez kendisi basana kadar beklemede · elle: açık ekranı oyuncu açtı
function otoAkis(is) { OTO.akis++; try { return is(); } finally { OTO.akis--; } }   // içinde açılan ekranlar oyunun akışına aittir
function git(ekran, p = null, kayitla = true, elle = null) {
  /* G162 (Emre, 25 Ara 2026): kaydedilmemiş ayar değişikliği varken Ayarlar'dan çıkılırsa sorulur (Kaydet öne seçili) */
  if (UI.ekran === 'ayarlar' && ekran !== 'ayarlar' && ayarDegisen().length) {
    UI.modal = { tip: 'ayarSor', hedef: [ekran, p, kayitla], n: ayarDegisen().length }; render(); return;
  }
  if (ekran !== 'ayarlar') UI.ayarTaslak = null;
  if (kayitla && (UI.ekran !== ekran || UI.p !== p)) { UI.gecmis.push([UI.ekran, UI.p, OTO.elle]); if (UI.gecmis.length > 50) UI.gecmis.shift(); UI.ileri = []; }
  OTO.elle = ekran !== 'genel' && (elle ?? !OTO.akis); OTO.son = Date.now();   // ekranı kim açtı: oyunun akışı mı, oyuncunun kendisi mi
  UI.ekran = ekran; UI.p = p; UI.menu = null; UI.slot = null; UI.tut = null;
  sonEkranYaz();
  if (ekran === 'yeni') yeniDunya();
  window.scrollTo({ top: 0 }); render();
}

/* ---------- Kabuk ---------- */
const bugun = () => new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', weekday: 'short' });
const saat = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
function serit() {
  const k = S.kariyer && S.D.kulupler[S.kariyer.kulup], sz = S.kariyer?.sezon;
  const sm = sz ? yeniMacGunu() : null, hafta = sm?.hafta ?? (sz ? Math.max(0, ...SZ.benimMaclar(sz).map(m => m.hafta || 0)) : 0);
  const gd = k && sz ? gunDurumu(S) : null;
  const durum = !k ? ['go', 'Yeni kariyer'] : S.kariyer.emekli ? ['ok', 'Emekli'] : S.kariyer.issiz ? (S.kariyer.issiz.neden === 'milli' && S.kariyer.milli ? ['ok', `🌍 ${MT.ulkeAd(S.kariyer.milli.uy)}`] : ['ok', 'İşsiz · iş arıyorsun']) : !sz ? ['ok', 'Hazırlık'] : !sm ? ['go', 'Sezon sonu'] : gd?.tip === 'mac' ? (SZ.oynanabilir(sz, sm) ? ['go', 'Maç günü'] : ['ok', 'Gerçek hafta bekleniyor']) : S.kariyer.bekleyen?.length ? ['go', 'Onay bekleyen transfer'] : gd ? [gd.tip === 'macOnu' ? 'go' : 'ok', gd.yazi] : ['ok', 'Hazırlık'];
  const bilgi = k ? `<div class="cell info"><small>Kulüp</small><div class="ln">${tchip(k)}</div></div><div class="cell info"><small>${sz ? (sz.tur === 'challenge' || S.kariyer.mod === 'challenge' ? '🏆 Challenge' : S.kariyer.mod === 'akademi' ? '🌱 Akademi' : '👔 Serbest Sezon') : 'Lig'}</small><div class="ln"><b>${esc(S.D.ligler[k.lig].ad)}${sz ? (sm?.kupa ? ` · ${kupaBilgi(sm.kupa).kisa} ${asamaAdi(sm)}` : ` · ${hafta}. hafta`) : ''}</b></div></div>${sz ? `<div class="cell info"><small>Sıra</small><div class="ln"><b class="p">${SZ.tablo(sz).find(r => r.id === k.id)?.sira}.</b> <small>${SZ.tablo(sz).find(r => r.id === k.id)?.p} puan</small></div></div>` : `<div class="cell info"><small>Sezon</small><div class="ln"><b>${S.D.sezon}-${String(S.D.sezon + 1).slice(2)} · hazırlık</b></div></div>`}`
    : `<div class="cell info"><small>Dünya</small><div class="ln"><b>${LIG_SIRASI.length} lig · ${Object.keys(S.D.kulupler).length} kulüp</b></div></div><div class="cell info"><small>Oyuncular</small><div class="ln"><b>${Object.keys(S.D.oyuncular).length.toLocaleString('tr-TR')} oyuncu</b></div></div>`;
  const ilerleme = sz ? SZ.benimMaclar(sz).filter(m => m.s).length / Math.max(1, SZ.benimMaclar(sz).length) * 96 : 0;
  const tarih = S.kariyer?.gun ? gunYazi(S.kariyer.gun) : bugun();
  return `<div class="stripe"><div class="cell now"><span class="d">📅 ${tarih}</span><span class="stat ${durum[0]}">${durum[1]}</span><b class="clk">${saat()}</b></div>${bilgi}
    ${k ? `<div class="devam-k"><button class="devam${zorunluBekleyen(S.kariyer).length ? ' bekliyor' : ''}" data-act="devam" ${sz ? '' : 'disabled'}${zorunluBekleyen(S.kariyer).length ? ` title="${TT('Yanıt bekleyen mesaj var', 'A message needs your reply')}"` : ''}><span class="ar">${zorunluBekleyen(S.kariyer).length ? '❗' : '➜'}</span>Devam${okunmamisSira(S.kariyer).length ? `<small class="dv-n" title="Devam'a her basışta sıradaki okunmamış mesaj açılır">📨 ${okunmamisSira(S.kariyer).length}</small>` : ''}<i class="pr" style="width:${ilerleme}%"></i>${sz && otoDevamOku() && !OTO.dur ? '<i class="oto-pr"></i><em class="oto-sn" data-ceviri="yok"></em>' : ''}</button>${sz && gd && gd.tip !== 'mac' && sm ? `<button class="macakadar" data-act="macaKadar" title="Maç gününe kadar devam (yalnız önemli olaylarda durur)">⏩<small>Maça kadar</small></button>` : sz && S.kariyer.issiz && S.kariyer.milli && MT.siradaki(S.kariyer) && !MT.bekleyen(S, sezonBittiMi()) ? `<button class="macakadar" data-act="macaKadar" title="Milli maç gününe kadar devam">⏩<small>${TT('Milli maça', 'To match')}</small></button>` : ''}${sz && otoDevamOku() ? `<button class="otodur ${OTO.dur || OTO.elle ? '' : 'on'}" data-act="otoDevamDur" title="Otomatik devam · ${otoDevamOku()} sn">${OTO.dur || OTO.elle ? '▶︎' : '⏸︎'}<small>⏱ ${otoDevamOku()} sn</small></button>` : ''}</div>` : ''}</div>`;
}
const MENULER = {
  kulup: ['Kulüp', [['nav', 'genel', '🏠 Genel bakış'], ['nav', 'posta', '📨 Gelen kutusu'], ['nav', 'kadro', '👕 Kadro'], ['nav', 'taktik', '📋 Taktik'], ['nav', 'antrenman', '🏋️ Antrenman'], ['nav', 'camia', '🏛️ Camia'], ['nav', 'scout', '🔭 Scout merkezi'], ['nav', 'kadroBildir', '📋 Kadro bildirimi'], ['nav', 'teknikEkip', '👥 Teknik ekip'], ['nav', 'sd', '🧑‍💼 Sportif Direktör'], ['nav', 'analist', '🔎 Veri analisti'], ['nav', 'dinamik', '🤝 Soyunma odası'], ['nav', 'yedek', '🌱 Yedek takım'], ['nav', 'millitakim', '🌍 Milli takım']]],
  lig: ['Lig', [['nav', 'lig', '🏆 Puan durumu'], ['nav', 'fikstur', '📅 Fikstür'], ['nav', 'kupalar', '🏅 Kupalar'], ['nav', 'haberler', '📰 Haberler'], ['nav', 'transferler', '🔁 Transferler'], ['nav', 'kulupler', '🛡️ Kulüpler'], ['nav', 'milli', '🌍 Milli aralar'], ['nav', 'istatistik', '📊 İstatistikler'], ['nav', 'tarihce', '📜 Tarihçe'], ['nav', 'ara', '🔎 Oyuncu ve kulüp ara'], ['nav', 'milliler', '🌍 Milli takımlar'], ['nav', 'turkFutbolu', '🇹🇷 Türk futbolu'], ['nav', 'duzen', '⚖️ Federasyon ve medya'], ['nav', 'arsiv', '📚 Arşiv'], ['nav', 'gercek', '🌍 Gerçek Dünya']]],
  oyun: ['CBM', [['kaydet', '', '💾 Kaydet', 1], ['farkli', '', '📝 Farklı kaydet…', 1], ['nav', 'kayitlar', '📂 Oyun yükle'], ['nav', 'editor', '🛠️ Editör'], ['nav', 'ayarlar', '⚙️ Ayarlar'], ['yenidenBaslat', '', '🔄 Yeniden başlat', 1], ['yeniOyun', '', '🆕 Yeni oyun'],
    ['nav', 'isler', '💼 İş merkezi', 1], ['istifa', '', '🚪 İstifa et', 1], ['emekli', '', '🏖️ Emekli ol', 1],
    ['anaMenu', '', '🏁 Ana menü'], ['nav', 'hakkinda', 'ℹ️ Hakkında'], ['cikis', '', '🚪 Oyundan çık']]],
};
/* 📻 Mr. Anduv! FM: Championship Manager oynarken arkada Winamp'tan müzik dinlemek gibi (Emre, 23 Kas 2026). Varsayılan kapalı;
   açınca 123 Mr. Anduv! şarkısı karışık çalar (çevrimiçi). Maçta da sürer; tribün sesiyle birlikte. Basılı tut ya da ⏭︎ ile sonraki şarkı. */
const FM = window.MrAnduvFM;
let fmTk = null, fmTkT = 0;
function fmDugme() {
  if (!FM?.hazir()) return '';
  const d = FM.durum(), on = d.acik && d.mod === 'radyo';
  return `<button class="tb radyo${on ? ' onair' : ''}" data-act="fm" title="Mr. Anduv! FM" aria-label="Mr. Anduv! FM">📻 FM</button>${on ? '<button class="tb" data-act="fmSonraki" aria-label="Sonraki şarkı" title="Sonraki şarkı">⏭︎</button>' : ''}`;
}
function fmEkran(d) {
  app.querySelectorAll('.tb.radyo').forEach(b => b.classList.toggle('onair', d.acik && d.mod === 'radyo'));
  if (d.mod === 'radyo' && d.ad) {
    if (!fmTk) { fmTk = document.createElement('div'); fmTk.id = 'fmTk'; document.body.appendChild(fmTk); }
    fmTk.textContent = '♫\uFE0E Mr. Anduv! FM · ' + d.ad; fmTk.style.opacity = 1;
    clearTimeout(fmTkT); fmTkT = setTimeout(() => { fmTk.style.opacity = 0; }, 4500);
  }
}
if (FM) FM.kur({ taban: 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(FM_LISTE)) + '#', ekran: fmEkran }).then(() => { try { render(); } catch (e) { /* ilk çizimden önce */ } });

function arac() {
  const kar = !!S.kariyer;
  const dd = (k, cls = '') => { const m = MENULER[k]; const acik = k === 'oyun' || kar; return `<div class="dd ${k === 'oyun' ? 'r' : ''}"><button class="tb ${cls}" data-act="menu" data-v="${k}" ${acik ? '' : 'disabled'}>${m[0]} ▾</button>${UI.menu === k ? `<div class="ddm">${m[1].filter(i => kar || !i[3]).map(i => `<button data-act="${i[0]}" data-v="${i[1]}">${i[2]}</button>`).join('')}</div>` : ''}</div>`; };
  /* telefonda çubuk sığmaz: soldaki düğmeler (.cb-sol) yana kayar, FM ve CBM menüsü (.cb-sag) sağda hep görünür. Geniş ekranda sarmalayıcılar yok hükmündedir (display:contents) */
  return `<div class="tool"><div class="cb-kap"><div class="cb-sol"><button class="tb" data-act="geri" ${UI.gecmis.length ? '' : 'disabled'}>◀︎ Geri</button>${UI.ileri.length ? '<button class="tb" data-act="ileri">İleri ▶︎</button>' : ''}<button class="tb" data-act="nav" data-v="${kar ? 'genel' : 'menu'}" aria-label="Ana sayfa">🏠</button>${kar ? '<button class="tb" data-act="araAc" aria-label="Ara" title="Ara">🔎</button>' : ''}
    ${dd('kulup')}${dd('lig')}</div></div><span class="bosluk"></span><div class="cb-sag">${fmDugme()}${dd('oyun', 'or')}</div></div>`;
}
function baslik() {
  const kar = !!S.kariyer;
  const pn = kar ? okunmamis(S.kariyer) : 0;
  /* G157: kariyerde en çok 6 ana kapı; geri kalanı Kulüp ▾ ve Lig ▾ menülerinde (sd, kupalar, haberler, transferler, kulüpler, gerçek dünya) */
  const sekmeler = kar ? [['genel', '🏠 Genel Bakış'], ['posta', `📨 Gelen Kutusu${pn ? ` <span class="pill">${pn}</span>` : ''}`], ['kadro', '👕 Kadro'], ['taktik', '📋 Taktik'], ['fikstur', '📅 Fikstür'], ['lig', '🏆 Lig']] : [['menu', '🏁 Ana Menü'], ['yeni', '👔 Yeni Kariyer'], ['gercek', '🌍 Gerçek Dünya']];
  const cur = { sd: 'kadro', transferler: 'kadro', kupalar: 'lig', haberler: 'genel', gercek: kar ? 'lig' : 'gercek', macrapor: 'fikstur', maconu: 'genel', sezonsonu: 'genel', tarihce: 'lig', basin: 'genel', antrenman: 'taktik', oyuncu: kar && UI.p && S.D.oyuncular[UI.p] && S.D.oyuncular[UI.p].kulup === S.kariyer.kulup ? 'kadro' : 'kulupler', kulup: 'kulupler', hakkinda: kar ? '' : 'menu' }[UI.ekran] ?? (UI.ekran === 'kadro' && UI.p && UI.p !== S.kariyer?.kulup ? 'kulupler' : UI.ekran);
  const alt = kar ? `Menajer Merkezi · ${esc(S.kariyer.menajer)}` : 'Menajer Merkezi';
  return `<div class="hero${kar ? ' kar' : ''}">${MASCOT}<div class="ttl"><h1>Champion <em>Battle</em></h1><span class="sub">${alt}</span></div>
    <div class="hero-r"><span class="imza-k">Mr. Anduv!</span><b class="bigclk">${saat()}</b></div>
    <nav class="tabs">${sekmeler.map(t => `<button class="${cur === t[0] ? 'on' : ''}" data-act="nav" data-v="${t[0]}">${t[1]}</button>`).join('')}</nav></div>`;
}
function altSerit() {
  const ms = MS.masaustuMu();                                 // bilgisayarda sol menü ve üst şerit aynı bilgiyi verir: yalnız ekrana özel düğmeler kalır
  let p = '', meta = '';
  if (UI.ekran === 'gercek') p = GD.pills();
  else if (UI.ekran === 'kadro') p = E.kadroPills(UI);
  else if ((UI.ekran === 'taktik' || UI.ekran === 'maconu') && S.kariyer) p = E.taktikPills(taktikAl(), UI);
  else if (UI.ekran === 'yeni') p = E.ligPills(UI.yeniD, UI.yeniLig, 'yeniLig', UI.yeniMod === 'challenge');
  else if (UI.ekran === 'transferler') p = E.trPills(UI, S);
  else if (UI.ekran === 'kupalar') p = E.kupaPills(S, UI);
  else if (UI.ekran === 'posta') p = PE.postaPills(UI);
  else if (UI.ekran === 'haberler') p = PE.haberPills(UI);
  else if (UI.ekran === 'lig' && S.kariyer?.sezon?.tur === 'challenge' && UI.kLig === S.kariyer.sezon.lig) p = E.ligPills(S.D, UI.kLig, 'kLig') + `<span class="sp ayrac">|</span><button class="sp ${UI.tabloGercek ? '' : 'on'}" data-act="tabloGercek" data-v="0">🏆 Challenge</button><button class="sp ${UI.tabloGercek ? 'on' : ''}" data-act="tabloGercek" data-v="1">🌍 Gerçek</button>`;
  else if (UI.ekran === 'kulupler' || UI.ekran === 'lig') p = E.ligPills(S.D, UI.kLig, 'kLig', false, ak => UI.ekran === 'kulupler' || !!S.kariyer?.sezon?.ligler?.[ak]);
  else if (UI.ekran === 'editor') p = E.ligPills(S.D, UI.edLig && S.D.ligler[UI.edLig] ? UI.edLig : (S.kariyer ? S.D.kulupler[S.kariyer.kulup].lig : 'tr'), 'edLig');
  else if (S.kariyer && !ms) p = [['genel', 'Genel bakış'], ['taktik', '📋 Taktik'], ['fikstur', '📅 Fikstür'], ['lig', '🏆 Puan durumu']].map(x => `<button class="sp ${UI.ekran === x[0] ? 'on' : ''}" data-act="nav" data-v="${x[0]}">${x[1]}</button>`).join('');
  if (S.kariyer) meta = `${esc(S.D.kulupler[S.kariyer.kulup].ad)} · <b>${S.D.sezon}-${String(S.D.sezon + 1).slice(2)}</b>${S.kariyer.gun ? ` · ${gunYazi(S.kariyer.gun)}` : ''}`;
  else meta = 'Kayıt bu cihazda tutulur';
  if (ms) return p ? `<div class="subbar">${p}</div>` : '';
  return `<div class="subbar">${p}<span class="meta">${meta}</span></div>`;
}

/* ---------- Çizim ---------- */
function govde() {
  const kar = S.kariyer;
  switch (UI.ekran) {
    case 'yeni': { if (UI.yeniMod === 'milli') return milliYeniEkran(UI.yeniD, UI); for (const l of GERCEK_LIGLER) if (!GM.durum[l]) GM.yukle(l); if (!AV.durum) AV.yukle(); return E.yeni({ D: UI.yeniD }, UI, UI.yeniMod === 'challenge' ? { veri: GM.oku(UI.yeniLig), durum: GM.durum[UI.yeniLig] } : null); }
    case 'fikstur': if (kar) HZ.hazirlikAl(S); return kar ? E.fikstur(S, UI) : E.menu(S, UI);
    case 'macrapor': return kar?.sezon ? E.macRapor(S, UI.p) : E.menu(S, UI);
    case 'genel': if (kar && !UI.rakip) rastgeleRakip(); return kar ? E.genel(S, UI, kar.sezon ? { sm: yeniMacGunu(), oynanabilir: SZ.oynanabilir(kar.sezon, yeniMacGunu()), bildirim: UI.bildirim, macGunu: macGunuMu(yeniMacGunu()) } : null) : E.menu(S, UI);
    case 'kadro': return kar || UI.p ? E.kadro(S, UI, UI.p || kar.kulup) : E.menu(S, UI);
    case 'oyuncu': return E.oyuncu(S, UI.p, UI);
    case 'kulupler': return E.kulupler(S, UI);
    case 'kulup': return E.kulup(S, UI.p);
    case 'lig': return E.lig(S, UI);
    case 'taktik': return kar ? E.taktik(S, UI, taktikAl()) : E.menu(S, UI);
    case 'gercek': return GD.ekran();
    case 'kayitlar': UI.bulutVar = BL.bulutVar(); if (!UI.kayitlar) listeTazele().then(render); return KE.kayitlar(S, UI);
    case 'posta': { if (!kar) return E.menu(S, UI); const sec = PE.postaSecili(kar, UI); if (sec && !sec.okundu) { okundu(kar, sec.id); kariyerYaz(kar); } return PE.posta(S, UI); }
    case 'haberler': return kar ? PE.haberler(S, UI) : E.menu(S, UI);
    case 'basin': return kar ? PE.basin(S, UI) : E.menu(S, UI);
    case 'antrenman': return kar ? PE.antrenman(S, UI) : E.menu(S, UI);
    case 'finans': return kar ? E.finans(S) : E.menu(S, UI);
    case 'cikis': return KE.cikisEkrani();
    case 'hakkinda': return E.hakkinda();
    case 'rehber': return RH.ekran();
    case 'editor': return editorEkran(S, UI);
    case 'ayarlar': UI.bulutVar = BL.bulutVar(); return ayarlarEkran(S, UI, DIL.kod);
    case 'sezonsonu': {
      if (!kar?.sezon || SZ.siradaki(kar.sezon) || kar.sezon.tur !== 'serbest') return kar ? E.genel(S, UI, null) : E.menu(S, UI);
      if (kar.sezonSonu?.kovuldu && !kar.sezonSonu.issiz && !kar.sezonSonu.su) kar.sezonSonu = null;   // 4.37 öncesi kayıt sezon sonu ekranında: uyarısız kovulma kararı yeniden verilir
      if (!kar.sezonSonu) { kar.sezonSonu = sezonSonu(S); sezonSonuHaberleri(S, kar.sezonSonu); kariyerYaz(kar); if (RH.puanSorulsunMu({ sezonSonu: true })) { RH.puanSoruldu(-1); puanSor(); } }
      return E.sezonSonuEkran(S, kar.sezonSonu);
    }
    case 'sd': return kar ? E.sdEkran(S, UI) : E.menu(S, UI);
    case 'analist': return kar ? E.analist(S, UI) : E.menu(S, UI);
    case 'yedek': return kar && !kar.issiz ? yedekEkran(S) : E.menu(S, UI);
    case 'dinamik': return kar && !kar.issiz ? E.dinamikEkran(S, UI) : E.menu(S, UI);
    case 'karsilastir': return kar ? PZ.karsilastir(S, UI) : E.menu(S, UI);
    case 'transferler': return kar ? E.transferler(S, UI) : E.menu(S, UI);
    case 'istatistik': return kar ? E.istatistik(S, UI) : E.menu(S, UI);
    case 'tarihce': return E.tarihce(S);
    case 'isler': return kar ? E.isMerkezi(S, UI) : E.menu(S, UI);
    case 'milli': return kar ? E.milliEkran(S, UI) : E.menu(S, UI);
    case 'duzen': return kar ? duzenEkran(S, UI) : E.menu(S, UI);
    case 'scout': return kar ? scoutEkran(S, UI) : E.menu(S, UI);
    case 'teknikEkip': return kar && !kar.issiz ? teknikEkipEkran(S, UI) : E.menu(S, UI);
    case 'kadroBildir': return kar && !kar.issiz ? kadroBildirEkran(S, UI) : E.menu(S, UI);
    case 'ara': return araEkran(S, UI);
    case 'milliler': return millilerEkran(S, UI);
    case 'turkFutbolu': return kar ? turkFutboluEkran(S, UI) : E.menu(S, UI);
    case 'milliGor': return milliGorEkran(S, UI, UI.p);
    case 'camia': return kar ? camiaEkran(S, UI) : E.menu(S, UI);
    case 'arsiv': return S.D ? arsivEkran(S, UI) : E.menu(S, UI);
    case 'millitakim': { if (!kar) return E.menu(S, UI); const h = milliTakimEkran(S, UI, { evUlke: evUlke(), sezonBitti: sezonBittiMi(), bildirim: UI.bildirim }); UI.bildirim = null; return h; }
    case 'kupalar': return kar ? E.kupalar(S, UI) : E.menu(S, UI);
    case 'maconu': { const sm = kar && yeniMacGunu(); if (!sm) return E.menu(S, UI); const rak = sm.ev === kar.kulup ? sm.dep : sm.ev; kadroHazirla(S.D, S.D.kulupler[rak]); SZ.rakipHazirla(S.D, kar, rak, sm.zaman); return E.macOnu(S, UI, sm, taktikAl(), hocaTaktik(S.D, kar, rak, rakipTaktik(S.D, rak), kulupGucu(S.D, rak, true) - kulupGucu(S.D, kar.kulup, true)), macGunuMu(sm)); }
    case 'yol': { if (UI.yol === undefined) UI.yol = YOL.oku(); if (UI.yol && !YOL.esle(UI.yol, S.D)) UI.yol = null; return yolEkran(S, UI, { tam: TAM.tamMi() }); }   // 1923 Yolu (G151)
    default: return E.menu(S, UI);
  }
}
/* dili yeniden yüklemeden değiştir: oyun metinleri ve arayüz anında */
function dilAyarla(d) { dilUygula(d); DILK.en = d === 'en'; }
function kenarSekme() {
  const kar = !!S.kariyer;
  return { macrapor: 'fikstur', maconu: 'genel', sezonsonu: 'genel', basin: 'genel', oyuncu: kar && UI.p && S.D.oyuncular[UI.p] && S.D.oyuncular[UI.p].kulup === S.kariyer.kulup ? 'kadro' : 'kulupler', kulup: 'kulupler' }[UI.ekran] ?? (UI.ekran === 'kadro' && UI.p && UI.p !== S.kariyer?.kulup ? 'kulupler' : UI.ekran);
}
export function render() {
  ligSirasiAyarla(UI.ekran === 'yeni' && UI.yeniD ? UI.yeniD : S.D);   // lig listesi o anki dünyaya göre (eski kayıt 6, yeni kariyer 11 lig)
  /* dil yalnız ilk açılışta sorulur (Emre, 25 Ara 2026, G157); sonra Ayarlar → Dil. Kayıtlı dil varsa ilk açılış işleri (iCloud, kesinti) yine çalışır */
  if (!dilSecildi()) { app.innerHTML = dilSecimi(null); return; }
  if (!UI.dilSoruldu) { EYLEM.dilSec(DIL.kod); return; }
  if (!UI.gorunumSoruldu) {   // sonra Klasik / Modern / Otomatik: sorulmaz (G157, G163); sonra Ayarlar'dan değişir. Dil de yalnız ilk açılışta sorulur
    /* G163: yeni oyuncuda Otomatik (cihaza göre Klasik/Modern), sorulmaz; seçileni bir kez söyler */
    const ilkGorunum = !gorunumKayitli();
    /* yeni oyuncunun varsayılanları (Emre, 25 Ara 2026): Tema Aydınlık, Grafik Yüksek. Otomatik devam Kapalı, Müzik ve efektler Açık,
       FM Orta zaten böyle. Maç görünümü hep Klasik (Modern kaldırıldı). Eski oyuncunun seçimine dokunulmaz. */
    if (ilkGorunum) {
      gorunumYaz('klasik');
      try { if (localStorage.getItem('cbm.tema') == null) temaYaz('acik'); } catch { /* */ }
      try { if (localStorage.getItem('mranduv_grafik') == null) window.GrafikAyar?.ayarla('yuksek'); } catch { /* */ }
    }
    UI.gorunumSoruldu = true; setTimeout(() => { hosgeldin(); kesintiSor(); }, 0);
  }
  /* 4.37 öncesinden gelen kariyer: cevap verilene kadar her çizimde yeniden açılır; uygulama kapanıp açılınca da sorulur */
  if (UI.modal?.tip === 'zorlukSor' && !zorlukBekler()) UI.modal = null; else if (zorlukBekler() && !UI.modal) UI.modal = { tip: 'zorlukSor' };
  const menu = UI.ekran === 'menu';
  UI.tamYok = TAM.mobil() && !TAM.tamMi();
  if (S.kariyer?.gun) iyilestir(S.D, S.kariyer.gun);                          // iyileşenler kadroya döner (oyun gününe göre)
  MS.kapat();
  const ms = MS.masaustuMu() && !(menu && !S.kariyer);
  document.documentElement.classList.toggle('ms-on', ms);
  if (UI.modal?.tip === 'muzakere' && S.kariyer) UI.modal.html = E.muzakereHtml(S, UI.modal);
  const pim = UI.modal && [UI.modal.tip, UI.modal.asama, UI.modal.pid, UI.modal.baslik, UI.modal.mesaj].join('|'), pk = app.querySelector('.kyt-kutu'), pkY = pk && UI.pencereIm === pim ? pk.scrollTop : 0; UI.pencereIm = pim;   // kaydırılan pencerede − / + basınca başa dönmesin
  if (ms) {
    const kar = S.kariyer;
    const kn = MS.kenar({ kar: !!kar, cur: kenarSekme(), pn: kar ? okunmamis(kar) : 0, menajer: kar?.menajer, kulupAd: kar ? S.D.kulupler[kar.kulup]?.ad : '' });
    app.innerHTML = `<div class="frame ms${menu ? ' menu-ekran' : ''}">${kn}<div class="ms-ana">${serit()}${arac()}${menu ? '' : altSerit()}<main class="content">${menu ? '' : RH.kart(UI.ekran)}${govde()}</main></div></div>${KE.pencere(UI)}`;
  } else app.innerHTML = `<div class="frame${menu ? ' menu-ekran' : ''}">${serit()}${arac()}${baslik()}${menu ? '' : altSerit()}<main class="content">${menu ? '' : RH.kart(UI.ekran)}${govde()}</main></div>${KE.pencere(UI)}`;
  MS.sonrasi(app, UI);
  { const tl = app.querySelector('.cb-sol'); if (tl) { const x = tlSol, yap = () => { tl.scrollLeft = x; cubukOk(tl); }; yap(); requestAnimationFrame(() => { yap(); menuKonum(); }); } }   // her çizimde çubuk başa dönmesin; İngilizcede yazılar çizimden sonra çevrilir, genişlik değişir: bir kare sonra yeniden
  if (pkY) app.querySelector('.kyt-kutu').scrollTop = pkY;
  menuKonum();
  { const sb = app.querySelector('.subbar'), on = sb?.querySelector('.sp.on');   // seçili lig/sekme şeritte görünür kalsın (11 lig telefona sığmaz)
    if (on && sb.scrollWidth > sb.clientWidth) { const x = on.offsetLeft - sb.offsetLeft, w = on.offsetWidth; if (x < sb.scrollLeft || x + w > sb.scrollLeft + sb.clientWidth) sb.scrollLeft = Math.max(0, x - (sb.clientWidth - w) / 2); } }
  const ai = app.querySelector('#kytAd'); if (ai && document.activeElement !== ai) { ai.focus(); ai.select(); }
  if (UI.pstKaydir) { UI.pstKaydir = false; const ok = app.querySelector('.pst-oku'), sat = app.querySelector('.pst.me');   // telefonda açılan mesaja kaydır
    const tw = sat?.closest('.tw'); if (tw && tw.scrollHeight > tw.clientHeight) tw.scrollTop = Math.max(0, sat.offsetTop - tw.clientHeight / 2);
    if (ok && innerWidth < 900) { const git_ = () => ok.isConnected && ok.scrollIntoView({ block: 'start', inline: 'nearest' }); git_(); requestAnimationFrame(git_); } }   // İngilizcede yazılar çizimden sonra çevrilir, boy değişir: bir kare sonra yeniden
}
let tlSol = 0;
function cubukOk(tl = app.querySelector('.cb-sol')) {            // üst çubukta kayacak yer kaldıysa o yanda ‹ › işareti çıkar
  if (!tl) return; const k = tl.scrollWidth - tl.clientWidth;
  tl.parentElement.classList.toggle('sol', tl.scrollLeft > 4); tl.parentElement.classList.toggle('sag', k - tl.scrollLeft > 4);
}
function menuKonum() {                                       // açılır menü kaydırılan araç çubuğunda kesilmesin: düğmeye sabitlenir
  const m = app.querySelector('.ddm'); if (!m) return;
  /* iPhone (WebKit): yana kayan araç çubuğunun (.tool overflow-x:auto) içindeki fixed öğe çubuğun yüksekliğine kırpılır,
     menü yalnız ince bir çizgi olarak görünüyordu (4.25.1, Emre). Menü çubuğun dışına, app köküne taşınır; düğmeye yine sabitlenir. */
  const dugme = app.querySelector(`.tool [data-act="menu"][data-v="${UI.menu}"]`) || m.previousElementSibling; if (!dugme) return;
  if (m.parentElement !== app) app.appendChild(m);
  const b = dugme.getBoundingClientRect(); m.classList.add('sabit');
  m.style.top = `${b.bottom + 6}px`; m.style.left = `${Math.max(8, Math.min(b.left, innerWidth - m.offsetWidth - 8))}px`; m.style.right = 'auto';
  m.style.maxHeight = `${Math.max(140, innerHeight - b.bottom - 14)}px`;   // yan tutulan telefonda alttaki seçenekler ekran dışında kalıyordu: menü kendi içinde kayar
}
addEventListener('scroll', menuKonum, { passive: true });
addEventListener('resize', () => { cubukOk(); menuKonum(); });
document.fonts?.ready.then(() => cubukOk());
{ const yanaKaymaz = () => { if (scrollX) scrollTo(0, scrollY); };   // Android: döndürme/yazı boyutu sonrası belge yana kaymış kalmasın
  addEventListener('resize', yanaKaymaz); addEventListener('orientationchange', () => setTimeout(yanaKaymaz, 300)); addEventListener('scroll', yanaKaymaz, { passive: true }); }
let msSon = null; addEventListener('resize', () => { const m = MS.masaustuMu(); if (msSon !== null && m !== msSon && !macKok.childElementCount) render(); msSon = m; });
app.addEventListener('scroll', e => { if (e.target.classList?.contains('cb-sol')) { tlSol = e.target.scrollLeft; cubukOk(e.target); } menuKonum(); }, { capture: true, passive: true });

const oyuncuAdiKisa = pid => { const o = S.D.oyuncular[pid]; return o ? `${o.ad} ${o.soyad}`.trim() : ''; };
function kisPenceresi(kaydet = true) {                       // 2 Ocak: kış transfer dönemi (gün gün takvimde gunGec çağırır)
  const tetik = TV.olaylar(S.D, S.kariyer.sonTetik || '');
  const tr = kisDonemi(S, tetik, { canli: !!S.kariyer.gun });
  S.kariyer.sonTetik = TV.sonTarih() || S.kariyer.sonTetik;
  ekipDegerlendir(S, 'kis', { posta: m => postaEkle(S.kariyer, m) });   // devre arası: yönetim teknik ekibi gözden geçirir
  const gel = tr.rapor.filter(x => x.tur === 'gelen').length;
  UI.bildirim = tr.canli ? TT('❄️ Kış transfer dönemi açıldı: 1 Şubat\'a kadar kulüpler her gün iş yapacak.', '❄️ The winter window is open: clubs will do business every day until 1 February.') : `Kış transfer dönemi kapandı: ${gel} oyuncu geldi${tr.bekleyen.length ? `, ${tr.bekleyen.length} transfer onayını bekliyor` : ''}. Ayrıntılar Sportif Direktör ekranında.`;
  if (kaydet) dunyaKaydet();
  return tr;
}
/* gün gün ilerleme: hedef 'olay' (gelen kutusuna mesaj düşünce durur) ya da 'mac' (maç gününe kadar; yalnız önemli mesajda durur) */
let ilerliyor = false;
const zorlukBekler = () => ZR.zorlukSorulur(S.kariyer) && !['menu', 'yeni', 'hakkinda', 'cikis', 'ayarlar', 'yol'].includes(UI.ekran) && !macKok.childElementCount;
function ilerleGun(hedef) {
  const kar = S.kariyer, sz = kar?.sezon; if (!sz || kar.emekli) { git('genel'); return; }
  if (TAM.ucretsizBitti(kar)) { tamAc(sz.tur === 'challenge' ? 'challenge' : 'sezon'); return; }   // ücretsiz bölüm bitti: Tam Sürüm
  if (zorunluBekleyen(kar).length) { EYLEM.devam(); return; }   // yanıt bekleyen karar varken ne Devam ne Maça kadar günü ilerletir (FM gibi)
  if (zorlukBekler()) { render(); return; }
  if (ilerliyor) return; ilerliyor = true;
  try {
    takvimHazirla(S);
    const sinir = hedef === 'mac' ? 150 : hedef === 'gun' ? 1 : 40, yeniler = [];
    let dur = null, n = 0; const hepsi = !!kar.ayar?.hepsi && !kar.issiz;
    while (n <= sinir) {
      if (kar.milli && MT.bekleyen(S, sezonBittiMi())) { dur = 'milli'; break; }   // milli maç günü (yazın sezon bitince sıradaki yaz maçı)
      const d = gunDurumu(S);
      if (d.tip === 'sezonsonu') { if ((kar.hd?.raporGun || '') < kar.gun) { gunGec(S, { kis: () => kisPenceresi(false) }); n++; } dur = 'sezonsonu'; break; }   // son maç gününün haberleri
      if (d.tip === 'mac') { dur = SZ.oynanabilir(sz, d.sm) ? 'mac' : 'bekle'; break; }
      if (d.tip === 'issiz' && hedef !== 'mac' && n >= 1 && hedef !== 'olay') break;
      if (n === sinir) break;
      const yeni = gunGec(S, { kis: () => kisPenceresi(false) });
      n++; yeniler.push(...yeni);
      if (zorunluBekleyen(kar).length) { dur = 'posta'; break; }   // yeni karar geldi: o gün durulur
      if (hepsi && kar.issiz) { dur = 'posta'; break; }
      if (hepsi && hedef === 'mac') continue;   // yalnız yanıt isteyen karar durdurur
      if (yeni.some(p => p.onem >= 2) || (hedef === 'olay' && yeni.some(p => p.onem >= 1))) { dur = 'posta'; break; }
      if (hedef === 'gun') break;
    }
    if (hedef === 'gun' && !dur) { const d2 = gunDurumu(S); if (d2.tip === 'mac') dur = SZ.oynanabilir(sz, d2.sm) ? 'mac' : 'bekle'; }
    if (n) dunyaKaydet();
    if (n && kar.otoKadro) { EYLEM.asistanSessiz(); kar.taktikElle = false; }   // gün geçti: yardımcı kadroyu güncel form, sakatlık ve yeni gelenlere göre yeniden kurar (maç önünde gördüğün onun kadrosu)
    if (dur === 'milli') { const x = MT.bekleyen(S, sezonBittiMi()); UI.bildirim = TT(`🌍 Milli maç günü: ${MT.ulkeAd(kar.milli.uy)} – ${MT.ulkeAd(x.rak)}. Takımın başına geç!`, `🌍 International match day: ${MT.ulkeAd(kar.milli.uy)} v ${MT.ulkeAd(x.rak)}. Take charge!`); git('millitakim'); return; }
    if (dur === 'sezonsonu') { if (sz.tur === 'serbest' && sz.v >= 2) git('sezonsonu'); else { UI.bildirim = 'Sezon tamamlandı. Son puan durumu burada.'; git('lig'); } return; }
    if (dur === 'bekle') { UI.bildirim = `Gerçek dünyada ${SZ.gercekSonHafta(sz) + 1}. hafta henüz oynanmadı. O hafta bitince maçın açılır; bu arada kadronu ve taktiğini hazırlayabilirsin.`; git('genel'); return; }
    if (dur === 'mac') { const sm = SZ.siradaki(sz); UI.bildirim = hepsi && n ? TT(`🧑‍🏫 Yardımcın ${n} günü yönetti${okunmamis(kar) ? ` · ${okunmamis(kar)} okunmamış mesaj gelen kutusunda` : ''}`, `🧑‍🏫 Your assistant ran things for ${n} ${n === 1 ? 'day' : 'days'}${okunmamis(kar) ? ` · ${okunmamis(kar)} unread in your inbox` : ''}`) : null; if (basinBen(sm) && !basinYapildiMi(kar, sm.id, 'once')) basinAc(sm, 'once'); else git('maconu'); return; }
    if (dur === 'posta') { const p = zorunluBekleyen(kar)[0] || (hedef === 'mac' ? yeniler.filter(x => x.onem >= 2).sort((a, b) => b.onem - a.onem)[0] : okunmamisSira(kar)[0]) || yeniler[0]; UI.postaSec = p.id; UI.pstKaydir = true; UI.postaFiltre = ''; okundu(kar, p.id); kariyerYaz(kar); git('posta', null, UI.ekran !== 'posta'); return; }
    render();
  } finally { ilerliyor = false; }
}
/* basın toplantısı aç */
/* G163 Otomatik: derbi, büyük rakip ya da kupa maçında menajer kendisi, öbürlerinde yardımcısı (basın ve otomatik kayıt bunu kullanır) */
function buyukMac(m) {
  if (!m || !S.D || !S.kariyer) return false;
  const ben = S.kariyer.kulup, rakip = m.ev === ben ? m.dep : m.ev;
  return !!m.kupa || !!derbiMi(S.D, m.ev, m.dep) || buyukler(S.D, ulkeKod(S.D.kulupler[ben])).includes(rakip);
}
function basinBen(m) { const v = S.kariyer?.ayar?.basin || 'oto'; return v === 'ben' || (v === 'oto' && buyukMac(m)); }
function basinAc(m, tur, bilgi = {}) {
  const ben = S.kariyer.kulup, s = seri(S.kariyer.sezon, ben, S.kariyer.sezon.ligler ? S.D.kulupler[ben].lig : null);
  const yildiz = S.D.kulupler[ben].oyuncular.map(id => S.D.oyuncular[id]).filter(o => o?.sakat).sort((a, b) => b.ca - a.ca)[0];
  UI.basin = basinKur(S, m, tur, { seri: s.G >= 3 ? s.G : s.K >= 3 ? -s.K : 0, sakatYildiz: yildiz && yildiz.ca >= 120 ? `${yildiz.ad} ${yildiz.soyad}`.trim() : '', ...bilgi });
  UI.basinSecim = []; UI.basinSonuc = null;
  git('basin', null, false);
}
function basinAsistanaBirak(m, tur, bilgi = {}) {
  if (basinYapildiMi(S.kariyer, m.id, tur)) return;
  const B = basinKur(S, m, tur, bilgi); basinUygula(S, B, B.sorular.map(q => asistanCevap(q)));
}
/* FM gibi: okunmamış mesajlar kronolojik sırayla (en eskiden en yeniye) Devam'a her basışta tek tek açılır */
function okunmamisSira(kar) {
  return (kar?.posta || []).map((p, i) => [p, i]).filter(([p]) => !p.okundu)
    .sort((a, b) => (a[0].gun || '').localeCompare(b[0].gun || '') || b[1] - a[1]).map(x => x[0]);   // aynı gün: önce yazılan önce
}
function siradakiMesaj() {
  const kar = S.kariyer, p = okunmamisSira(kar)[0]; if (!p) return false;
  UI.postaSec = p.id; UI.postaFiltre = ''; okundu(kar, p.id); kariyerYaz(kar); UI.pstKaydir = true;
  if (UI.ekran !== 'posta') git('posta', null, UI.ekran !== 'posta'); else render();
  return true;
}
/* kulübün teklife cevabı → pencere: kabulse sözleşme görüşmesine geçilir */
function mzkCevap(pid, c, kiralik) {
  const o = S.D.oyuncular[pid], K = S.D.kulupler[S.kariyer.kulup];
  if (c.tur === 'kabul') UI.modal = { tip: 'muzakere', pid, asama: 'sozlesme', ucret: c.ucret || 0, taksit: c.taksit || 1, kiralik: !!c.kiralik, ops: c.opsiyon || null, opsiyon: false, maas: Math.round(MZ.istenenMaas(S.D, o, K) / 500) * 500, yil: o.yas >= 31 ? 1 : o.yas >= 28 ? 2 : o.yas <= 23 ? 5 : 3, rol: MZ.beklenenRol(S.D, o, K), mesaj: c.metin, sonuc: 'kabul' };
  else { const m = UI.modal?.tip === 'muzakere' ? UI.modal : { tip: 'muzakere', pid, asama: 'teklif', ucret: Math.round(o.deger / 10000) * 10000, kiralik }; m.mesaj = c.metin; m.sonuc = c.tur; if (c.tur === 'karsi') m.ucret = c.ucret; if (kiralik || c.satilmaz) m.bitti = true; UI.modal = m; }
  render();
}
/* Tam Sürüm penceresi (yalnız mobil) */
function tamAc(neden) {
  const bas = { sezon: TT(`İlk ${TAM.sinir38(S.kariyer)} lig haftası ücretsizdi, hepsini oynadın!`, `The first ${TAM.sinir38(S.kariyer)} league weeks were free, and you played them all!`),
    challenge: TT('Challenge Modu Tam Sürüm\'le açılır.', 'Challenge Mode is part of the Full Version.'),
    yol: UI.yol ? TT(`İlk ${YOL.sinir(UI.yol)} maç ücretsizdi, hepsini oynadın! 1923 Yolu'nun devamı Tam Sürüm'de; yolun kayıtlı.`, `The first ${YOL.sinir(UI.yol)} matches were free, and you played them all! The rest of the 1923 Road is in the Full Version; your road is saved.`) : '', menu: '' }[neden] || '';
  UI.modal = { tip: 'tam', ust: bas, fiyat: UI.tamFiyat || null, mesaj: '' }; render();
  TAM.fiyat().then(f => { if (f) { UI.tamFiyat = f; if (UI.modal?.tip === 'tam') { UI.modal.fiyat = f; render(); } } });
}
/* ---------- Olaylar ---------- */
/* puan: kazanılan 3. ve 15. lig maçından sonra, sezon sonunda; en çok iki kez, yenilgide asla (yalnız telefonda) */
function puanSor() {
  setTimeout(() => { if (UI.modal || UI.ekran === 'basin' || macKok.childElementCount) return;
    UI.modal = { tip: 'puan', baslik: TT('Oyunu beğendin mi?', 'Enjoying the game?'), metin: TT('Mağazada birkaç saniyede puan verirsen başka menajerler de bizi bulur. Önerin varsa doğrudan bize yaz.', 'A quick rating in the store helps other managers find us. Got an idea? Write to us directly.'),
      evet: TT('Puan ver', 'Rate'), oneri: TT('Önerim var', 'I have a suggestion'), sonra: TT('Sonra', 'Later') }; render(); }, 1500);
}
function puanBak(fikstur, sonuc, benEv) {
  if (!fikstur || fikstur.kupa) return;
  const sb = benEv ? sonuc.skor : [sonuc.skor[1], sonuc.skor[0]], sz = S.kariyer.sezon, ben = S.kariyer.kulup;
  const n = (sz?.maclar || []).filter(x => !x.kupa && x.s && (x.ev === ben || x.dep === ben)).length;
  if (RH.puanSorulsunMu({ galibiyet: sb[0] > sb[1], macSayisi: n })) { RH.puanSoruldu(n); puanSor(); }
}
const EYLEM = {
  nav: v => { if (v === 'posta' && S.kariyer && UI.ekran !== 'posta') { const P = S.kariyer.posta || [], x = okunmamisSira(S.kariyer)[0] || P[0]; UI.postaFiltre = ''; UI.postaSec = x?.id || null; if (x) { okundu(S.kariyer, x.id); kariyerYaz(S.kariyer); } } if (v === 'dinamik') UI.toplantiCevap = null; git(v); },
  fm: () => { if (!FM) return; const on = FM.degistir(); if (!on) tost(TT('📻 Mr. Anduv! FM kapandı', '📻 Mr. Anduv! FM off')); render(); },
  fmSonraki: () => { FM?.sonraki(); render(); },
  fmSes: v => { FM?.ses(+v); render(); },
  grafik: v => { window.GrafikAyar?.ayarla(v); render(); },   // G152: Otomatik / Düşük / Orta / Yüksek
  sesAyar: v => { const [k, x] = String(v).split(':'); window.SesAyar?.ayarla(k, x === '1'); render(); },   // G150: Müzik / Ses efektleri aç-kapa
  /* rakip raporundaki öneri: yalnız takım ve rakip talimatı değişir; kadroya dokunmaz, yardımcının otomatik kadrosu da kapanmaz */
  karsilik: v => { const sm = yeniMacGunu(); if (!sm || sm.id !== v) return; const kar = S.kariyer, rak = sm.ev === kar.kulup ? sm.dep : sm.ev, f = kulupGucu(S.D, rak, true) - kulupGucu(S.D, kar.kulup, true), T = taktikAl();
    const R = rakipRapor(S.D, kar, T, hocaTaktik(S.D, kar, rak, rakipTaktik(S.D, rak), f), f); if (!R) return;
    kar.taktik = karsilikUygula(kar, T, sm.id, R.oneri); kar.degisti = true; kariyerYaz(kar); render(); tost(TT('Karşılık bu maç için uygulandı', 'Response applied for this match')); },
  karsilikGeri: () => { const kar = S.kariyer; if (!kar?.karsilik) return; kar.taktik = karsilikGeri(kar, taktikAl()); kar.degisti = true; kariyerYaz(kar); render(); tost(TT('Kendi talimatların geri geldi', 'Your own orders are back')); },
  geri: () => { const g = UI.gecmis.pop(); if (g) { UI.ileri.push([UI.ekran, UI.p, OTO.elle]); git(g[0], g[1], false, !!g[2]); } },
  ileri: () => { const g = UI.ileri.pop(); if (g) { UI.gecmis.push([UI.ekran, UI.p, OTO.elle]); git(g[0], g[1], false, !!g[2]); } },
  menu: v => { UI.menu = UI.menu === v ? null : v; render(); },
  devamKariyer: () => { adSor(); git('genel'); },
  yeniLig: v => { UI.yeniLig = v; UI.yeniKulup = null; render(); },
  yeniKulup: v => { UI.yeniKulup = v; render(); },
  yeniZorluk: v => { if (!ZR.ZORLUK[v]) return; UI.yeniZorluk = v; render(); app.querySelector(`[data-act=yeniZorluk][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  zorlukSec: v => { if (UI.modal?.tip !== 'zorlukSor' || !ZR.zorlukYaz(S.D, S.kariyer, v)) return; UI.modal = null; S.kariyer.degisti = true; kariyerYaz(S.kariyer); OTO.son = Date.now(); render(); tost(`🎚️ ${TT('Zorluk', 'Difficulty')}: ${ZR.zorlukAd(v)}`); },
  baslat: () => eskiSorVe(() => EYLEM.baslatSimdi()),
  baslatSimdi: () => {
    if (kopukKopya) {                                         // yeni kariyer kopuk kariyerin üstüne yazmadan önce kopyası alınır; alınamazsa başlamaz
      if (kopukSuruyor) return; kopukSuruyor = true;
      kayitSirasi = kayitSirasi.then(kopukSakla).then(ok => { kopukSuruyor = false; if (ok) EYLEM.baslatSimdi(); else { UI.modal = kopyaOlmadi(); render(); } }).catch(e => { kopukSuruyor = false; console.error('yeni kariyer', e); }); return;
    }
    if (UI.yeniMod === 'milli') {                             // kulüpsüz milli takım kariyeri: dünya bir kulübün ligiyle kurulur, menajer o kulübü yönetmez
      if (!UI.yeniMilli || !UI.yeniD) return;
      const yer = Object.values(UI.yeniD.ligler).find(l => (LIG_UYRUK[l.kod] || LIG_UYRUK[String(l.kod || '').slice(0, 2)])?.yerli === UI.yeniMilli);
      UI.yeniKulup = (yer?.kulupler?.[0]) || UI.yeniD.ligler.tr.kulupler[0];
    }
    if (!UI.yeniKulup) return;
    /* G157: ad boşsa durdurmaz; son kullanılan ad ya da "Menajer" (Genel bakış'ta ✏️ ile değişir) */
    let ad = (UI.menajerAd || '').trim();
    if (!ad) { try { ad = (localStorage.getItem('cbm.menajerAd') || '').trim(); } catch { /* */ } }
    if (!ad) ad = TT('Menajer', 'Manager');
    UI.menajerAd = ad; UI.adUyari = false; try { localStorage.setItem('cbm.menajerAd', ad); } catch { /* */ }
    UI.adUyari = false;
    S.D = UI.yeniD; UI.yeniD = null; if (!S.D) return;
    const KY_ = UI.yeniKaynak || GV.enGuncel(); UI.yeniKaynak = null; kaynakYaz(KY_);
    const lig = S.D.kulupler[UI.yeniKulup].lig;
    let sezon = null;
    let challenge = null;
    const G = Object.fromEntries(GERCEK_LIGLER.map(l => [l, GM.oku(l)]));
    if (UI.yeniMod === 'challenge' && !(G[lig]?.maclar)) { alert('Bu lig için gerçek sezon verisi alınamadı. İnternet bağlantısını kontrol edin ya da Serbest Sezon ile başlayın.'); S.D = null; yeniDunya(); return; }
    altLigKur(S.D); if (altMi(lig)) altKadroHazirla(S.D, lig, rng((S.D.tohum ^ 0xa17) >>> 0), kullanilanIsimler(S.D));   // 2. ligde başlıyor: rakiplere kadro
    sezon = SZ.serbestKur(S.D, lig, UI.yeniKulup, S.D.tohum, G); kupalariKur(sezon, S.D, { avrupa: AV.oku(), r: rng((S.D.tohum ^ 0xc0) >>> 0) });
    if (UI.yeniMod === 'challenge') {                         // Challenge: gerçek sonuçlar işlenir, menajer bugünkü noktadan devralır; sonrası Serbest Sezon gibi
      if (!sezon.gercekFikstur.includes(lig)) { alert('Bu ligin gerçek fikstürü eşleştirilemedi. Serbest Sezon ile başlayabilirsiniz.'); S.D = null; yeniDunya(); return; }
      SZ.gercekSonuclariUygula(sezon, S.D, G);
      const bm = SZ.benimMaclar(sezon).filter(m => !m.kupa).sort((a, b) => a.zaman.localeCompare(b.zaman)), ilk = bm.find(m => !m.s);
      if (ilk) for (const m of sezon.maclar) if (m.kupa && m.benim && !m.s && m.zaman < ilk.zaman) m.benim = false;   // devralmadan önceki kupa maçlarını eski yönetim oynadı
      const t = SZ.tablo(sezon, false, lig).find(r => r.id === UI.yeniKulup);
      challenge = { devralma: ilk?.hafta ?? 1, baslangic: { sira: t?.sira ?? 0, puan: t?.p ?? 0, o: t?.o ?? 0 }, lig };
    }
    S.kariyer = { surum: 1, kaynak: KY_.guncel || KY_.sezon, zorluk: ZR.ZORLUK[UI.yeniZorluk] ? UI.yeniZorluk : 'gercekci', tohum: S.D.tohum, veriSeti: S.D.veriSeti || 'turetilmis', otoKadro: true, ayar: { basin: 'oto', oto: 'oto' }, kulup: UI.yeniKulup, menajer: ad, baslangic: new Date().toISOString(), sezon, kond: {},
      oturma: { taze: 1 }, sd: { ...YONERGE_VARSAYILAN }, sonTetik: (KY_.guncel || new Date().toISOString()).slice(0, 10), mod: UI.yeniMod, ...(challenge ? { challenge } : {}) };
    if (UI.yeniMod === 'akademi') akademiTasi(S.D, S.kariyer);   // Akademi modu: yalnız kulübün ülkesi ve kendi altyapısı (core/akademi.js)
    UI.yeniZorluk = null; menajerItibari(S.kariyer, S.D);
    takvimHazirla(S, { yeniKariyer: true });
    if (UI.yeniMod !== 'milli' && UI.yeniMod !== 'challenge' && KR.yazKampi(S)) try { CA.tanisma(S, m => postaEkle(S.kariyer, { ...m, gun: S.kariyer.gun })); } catch (e) { console.warn('camia', e); }   // yaz kampı: 1 Temmuz
    if (UI.yeniMod !== 'milli' && S.kariyer && !S.kariyer.issiz) try { const y = TE.ekipKur(S); S.kariyer.ekipSezon = S.D.sezon; if (y.length) postaEkle(S.kariyer, { ...TE.ekipKurPostasi(S, y), gun: S.kariyer.gun }); } catch (e) { console.warn('ekip', e); }   // asgari teknik ekip baştan kurulu
    if (UI.yeniMilli && UI.yeniMod !== 'challenge' && S.kariyer.gun) {   // başlangıçta seçilen milli takım
      const uy = UI.yeniMilli, yalniz = UI.yeniMod === 'milli'; UI.yeniMilli = '';
      if (yalniz) {                                           // yalnız milli takım: kulüp yok; itibar ülkenin seviyesinden
        const t = MT.teklifler(S.D, S.kariyer, 0, null).find(x => x.uy === uy);
        S.kariyer.itibar = Math.max(30, Math.min(85, t?.gerek ?? 50));
        maclariBirak(S.kariyer.sezon, S.kariyer.kulup); S.kariyer.issiz = { gun: S.kariyer.gun, neden: 'milli', eski: null };
      }
      if (yalniz || MT.teklifler(S.D, S.kariyer, S.kariyer.itibar ?? 50, evUlke()).find(x => x.uy === uy)?.acik) {
        MT.goreveBasla(S, uy, S.kariyer.gun);
        postaEkle(S.kariyer, { kat: 'milli', onem: 1, gun: S.kariyer.gun, baslik: TT(`🌍 ${MT.ulkeAd(uy)} milli takımının başındasın`, `🌍 You are the new ${MT.ulkeAd(uy)} manager`), metin: TT('Federasyon başkanı: "Hoş geldiniz hocam. Milli aralarda takımın başına geçeceksiniz; kadroyu ister siz seçin, ister yardımcınız seçsin. Kulüp görevinizle birlikte yürütmenizde sakınca yok."', 'The federation president: "Welcome, boss. You will take charge in every international break; you can pick the squad yourself or let your assistant do it. You are free to keep your club job."'), eylem: { act: 'nav', v: 'millitakim', etiket: TT('🌍 Milli takım', '🌍 National team') } });
      }
    }
    dunyaKaydet(); UI.kLig = lig; UI.gecmis = []; UI.ileri = [];
    ilkKayitAc(); git('genel', null, false);
  },
  kaydet: () => { if (!S.kariyer) return; if (S.kariyer.slot?.id) yuvayaKaydet(S.kariyer.slot.id, S.kariyer.slot.ad); else EYLEM.farkli(); },
  farkli: async () => { if (!S.kariyer) return; await listeTazele(); UI.modal = { tip: 'yuvaSec', liste: UI.kayitlar }; render(); },   // 10 yuvadan birini seç (FM gibi)
  yuvaSec: v => { const n = +v, x = (UI.kayitlar || []).find(m => m.tur !== 'oto' && m.yuva === n);
    if (x) { UI.modal = { tip: 'onay', baslik: TT(`${n}. yuvanın üstüne yazılsın mı?`, `Overwrite slot ${n}?`), metin: TT(`“${x.ad}” kaydının yerine şimdiki oyunun kaydedilecek. Eski kayıt geri gelmez.`, `Your current game will replace “${x.ad}”. The old save cannot be recovered.`), tamam: TT('Üstüne yaz', 'Overwrite'), tehlike: true, is: 'ustune', yuva: n }; render(); return; }
    UI.modal = { tip: 'ad', baslik: TT(`${n}. yuvaya kaydet`, `Save to slot ${n}`), deger: varsayilanAd(), tamam: 'Kaydet', is: 'farkli', yuva: n }; render(); },
  genelAc: () => { UI.genelAcik = !UI.genelAcik; render(); },   // telefonda Genel bakış tek ekran: ayrıntılar istenince açılır
  fazlaSil: () => { const n = (UI.kayitlar || []).filter(m => m.tur !== 'oto' && m.fazla).length; if (!n) return; UI.modal = { tip: 'onay', baslik: TT('Yuvaya sığmayan kayıtlar silinsin mi?', 'Delete the extra saves?'), metin: TT(`10 yuvanın dışında kalan ${n} eski kayıt kalıcı olarak silinecek. Yuvalardaki kayıtların ve otomatik kayıtlar kalır. Bu işlem geri alınamaz.`, `${n} old saves outside the 10 slots will be deleted permanently. Your slot saves and autosaves stay. This cannot be undone.`), tamam: TT(`${n} kaydı sil`, `Delete ${n} saves`), tehlike: true, is: 'fazlaSil' }; render(); },
  kytYukle: v => kaydetSorVe(() => { UI.modal = null; yuvaYukle(v); }),
  kytSil: v => { const m = (UI.kayitlar || []).find(x => x.id === v); UI.modal = { tip: 'onay', baslik: 'Kayıt silinsin mi?', metin: `“${m?.ad || ''}” kalıcı olarak silinecek. Bu işlem geri alınamaz.`, tamam: 'Sil', tehlike: true, is: 'sil', id: v }; render(); },
  kytAdlandir: v => { const m = (UI.kayitlar || []).find(x => x.id === v); UI.modal = { tip: 'ad', baslik: 'Kaydın adını değiştir', deger: m?.ad || '', tamam: 'Değiştir', is: 'adlandir', id: v }; render(); },
  kytDisa: v => disariVer(async () => { const y = await KY.yuvaOku(v); if (!y) throw new Error('kayıt okunamadı'); return [await KY.dosyaYap(y), KY.dosyaAdi(y.meta)]; }, ['Kayıt dosyası', 'Save file']),
  otoSiklik: v => { if (!S.kariyer) return; S.kariyer.ayar = { ...S.kariyer.ayar, oto: v }; kariyerYaz(S.kariyer); render(); },
  yenidenBaslat: () => { if (!S.kariyer) return; UI.modal = { tip: 'onay', baslik: 'Kariyer yeniden başlasın mı?', metin: `${S.D.kulupler[S.kariyer.kulup].ad} ile aynı modda, sezonun başından yeni bir kariyer açılır. Kayıtlı oyunların silinmez.`, tamam: 'Yeniden başlat', is: 'yeniden' }; render(); },
  yeniOyun: () => kaydetSorVe(() => { UI.modal = null; SONRA.yeniOyun(); }),
  anaMenu: () => kaydetSorVe(() => { UI.modal = null; SONRA.menu(); }),
  cikis: () => kaydetSorVe(() => { UI.modal = null; SONRA.cikis(); }),
  ilkSec: v => { const m = UI.modal; if (m?.tip !== 'ilkKayit' || m.bekle) return; ilkAdAl(); m.sec = +v; m.elle = true; m.hata = ''; render(); },
  ilkKaydet: () => { const m = UI.modal; if (m?.tip !== 'ilkKayit' || m.bekle || !m.sec) return; ilkAdAl();
    const x = m.liste.find(y => y.tur !== 'oto' && y.yuva === m.sec); if (!x) { ilkYaz(m); return; }
    UI.modal = { tip: 'onay', is: 'ilkUstune', geri: m, baslik: TT(`${m.sec}. yuvanın üstüne yazılsın mı?`, `Overwrite slot ${m.sec}?`), metin: TT(`“${x.ad}” (${x.kulupAd || ''}, ${new Date(x.zaman).toLocaleDateString('tr-TR')}) kaydının yerine yeni kariyerin yazılacak. Eski kayıt geri gelmez.`, `Your new career will replace “${x.ad}” (${x.kulupAd || ''}, ${new Date(x.zaman).toLocaleDateString('en-GB')}). The old save cannot be recovered.`), tamam: TT('Üstüne yaz', 'Overwrite'), tehlike: true }; render(); },
  mdKapat: () => { const m = UI.modal; if (m?.tip === 'zorlukSor') return; if (m?.bekle && m.tip === 'ilkKayit') return; if (m?.boyle) kopukKopya = null; UI.sonraKayit = null; UI.modal = m?.geri || null; render(); },
  mdDiger: async () => { const m = UI.modal; UI.modal = null; if (m?.diger === 'dosyaPaylas') { const h = UI.dosyaHazir; UI.dosyaHazir = null; render(); if (h) dosyaSonuc(await dosyaVer(h.blob, h.ad, 'paylas'), h.ne); return; } if (m?.diger === 'kopukAc') await kopukAc(); else if (m?.diger === 'kayitDon') await yuvaYukle(m.id); else if (m?.diger === 'bulutYukle') await bulutYukle(); else if (m?.diger === 'bulutBurasi') await bulutBurasi(); else render(); },
  bulutElle: () => bulutKontrol(true).catch(() => {}),
  mdPerde: () => {},
  mdKaydetDevam: async () => { const m = UI.modal; UI.modal = null; const k = S.kariyer; const r = k.slot?.id ? await yuvayaKaydet(k.slot.id, k.slot.ad) : await yuvayaKaydet(null, varsayilanAd()); if (r) m.sonra(); else if (UI.modal?.tip === 'yuvaSec') UI.sonraKayit = m.sonra; },   // on yuva dolu: yuva seçilip kaydedilince kaldığı yerden sürer
  mdKaydetmeden: async () => { const m = UI.modal; UI.modal = null; if (!m.atla) await sonKayitaDon(); UI.eskiSoruldu = eskiIz(); m.sonra(); },
  menajerAdi: () => { if (!S.kariyer) return; UI.modal = adModal(); render(); setTimeout(() => app.querySelector('#kytAd')?.focus(), 0); },
  mdAdTamam: async () => {
    const m = UI.modal, ad = (app.querySelector('#kytAd')?.value || '').trim(); if (!ad) return;
    UI.modal = null;
    if (m.is === 'menajer') { S.kariyer.menajer = ad; S.kariyer.degisti = true; kariyerYaz(S.kariyer); tost('👔 Menajer: ' + ad); render(); return; }
    if (m.is === 'farkli') { const r = await yuvayaKaydet(null, ad, m.yuva), s = UI.sonraKayit; UI.sonraKayit = null; if (r && s) s(); }
    else if (m.is === 'adlandir') { await KY.yuvaAdlandir(m.id, ad); if (S.kariyer?.slot?.id === m.id) { S.kariyer.slot.ad = ad; kariyerYaz(S.kariyer); } await listeTazele(); render(); }
  },
  mdOnay: async () => {
    const m = UI.modal; UI.modal = null;
    if (m.is === 'dosyaKaydet') { const h = UI.dosyaHazir; UI.dosyaHazir = null; render(); if (h) dosyaSonuc(await dosyaVer(h.blob, h.ad), h.ne); return; }
    if (m.is === 'ilkUstune') { await ilkYaz(m.geri); return; }
    if (m.is === 'ustune') { UI.modal = { tip: 'ad', baslik: TT(`${m.yuva}. yuvaya kaydet`, `Save to slot ${m.yuva}`), deger: varsayilanAd(), tamam: 'Kaydet', is: 'farkli', yuva: m.yuva }; render(); setTimeout(() => app.querySelector('#kytAd')?.focus(), 0); return; }
    if (m.is === 'fazlaSil') { const sl = S.kariyer?.slot?.id; for (const x of (UI.kayitlar || []).filter(x => x.tur !== 'oto' && x.fazla)) { await KY.yuvaSil(x.id); if (sl === x.id) { S.kariyer.slot = null; S.kariyer.degisti = true; kariyerYaz(S.kariyer); } } await listeTazele(); tost(TT('🗑 Fazla kayıtlar silindi', '🗑 Extra saves deleted')); render(); return; }
    if (m.is === 'sil') { await KY.yuvaSil(m.id); if (S.kariyer?.slot?.id === m.id) { S.kariyer.slot = null; S.kariyer.degisti = true; kariyerYaz(S.kariyer); } await listeTazele(); render(); }
    else if (m.is === 'yeniden') kaydetSorVe(() => { UI.modal = null; SONRA.yeniden(); });
    else if (m.is === 'istifa') { if (istifaEt(S)) { postaEkle(S.kariyer, { kat: 'yonetim', onem: 1, baslik: TT('İstifan kabul edildi', 'Resignation accepted'), metin: TT(`Yönetim istifanı kabul etti. ${S.D.kulupler[S.kariyer.issiz.eski].ad} ile yollarımız ayrıldı. Teşekkürler hocam.`, `The board has accepted your resignation. We part ways with ${AD(S.D.kulupler[S.kariyer.issiz.eski].ad)}. Thank you, boss.`), eylem: { act: 'nav', v: 'isler', etiket: TT('💼 İş merkezi', '💼 Job centre') } }); S.kariyer.degisti = true; dunyaKaydet(); git('isler'); } }
    else if (m.is === 'milliIstifa') { MT.gorevBirak(S.kariyer, S.kariyer.gun || '', 'istifa'); kariyerYaz(S.kariyer); git('millitakim', null, false); }
    else if (m.is === 'pkSil') { PK.paketSil(m.i); render(); }
    else if (m.is === 'kkRapor') RH.bizeYaz(UI.kkIz || '');
    else if (m.is === 'verisil') { await RH.verileriSil(); await BL.bulutSil(); location.reload(); }
    else if (m.is === 'bulutYukle') await bulutYukle();
    else if (m.is === 'kayitDon') await yuvaYukle(m.id);
    else if (m.is === 'kopukYukle') await yuvaYukle(m.id, true);
    else if (m.is === 'kopukAc') await kopukAc();
    else if (m.is === 'boyle') { kopukKopya = null; render(); }
    else if (m.is === 'emekli') { if (emekliOl(S)) { S.kariyer.degisti = true; dunyaKaydet(); git('genel'); } }
  },
  istifa: () => { const kar = S.kariyer; if (!kar || kar.issiz || kar.emekli) return; if (!isAktif(kar)) { UI.modal = { tip: 'bilgi', baslik: 'İstifa', metin: 'İstifa ve iş değiştirme Serbest Sezon kariyerinde açıktır.' }; render(); return; } UI.modal = { tip: 'onay', baslik: 'İstifa edilsin mi?', metin: `${S.D.kulupler[kar.kulup].ad} teknik direktörlüğünden istifa edeceksin. Kalan maçları yeni teknik direktör oynar, itibarın biraz düşer. İş merkezinden yeni kulüplere başvurabilirsin.`, tamam: 'İstifa et', tehlike: true, is: 'istifa' }; render(); },
  emekli: () => { const kar = S.kariyer; if (!kar || kar.emekli) return; UI.modal = { tip: 'onay', baslik: 'Emekli olunsun mu?', metin: `${kar.menajer || 'Menajer'} olarak kariyerin burada sona erecek. Tarihçen ve kayıtlı oyunların silinmez; istersen yeni bir oyun başlatabilirsin.`, tamam: 'Emekli ol', tehlike: true, is: 'emekli' }; render(); },
  basvur: v => { const h = basvur(S, v), ad = S.D.kulupler[v].ad + ' kulübüne'; UI.bildirim = h || `📝 ${ad} başvurdun. Birkaç gün içinde cevap gelecek.`; S.kariyer.degisti = true; kariyerYaz(S.kariyer); render(); },
  isLig: v => { UI.isLig = v; render(); },
  isRed: v => { const b = (S.kariyer.basvurular || []).find(x => x.kulup === v && x.sonuc === 'teklif'); if (b) b.sonuc = 'red'; cevapla(S.kariyer, p => p.eylem?.act === 'isKabul' && p.eylem.v === v); kariyerYaz(S.kariyer); tost(TT('Teklif reddedildi', 'Offer declined')); render(); },
  gorusErtele: v => { const o = S.D.oyuncular[v]; if (o) moralEkle(S.kariyer, v, -1); cevapla(S.kariyer, p => p.ref?.oyuncu === v); kariyerYaz(S.kariyer); tost(TT('Görüşme ertelendi; oyuncunun morali biraz düştü', 'Talk postponed; his morale dipped a little')); render(); },
  isKabul: v => { const h = isKabul(S, v); if (h) { UI.bildirim = h; render(); return; }
    cevapla(S.kariyer, p => p.eylem?.act === 'isKabul');
    const K = S.D.kulupler[v]; UI.kLig = K.lig; UI.rakip = null; UI.sonMac = null;
    postaEkle(S.kariyer, { kat: 'yonetim', onem: 1, baslik: TT(`${K.ad}'e hoş geldin`, `Welcome to ${AD(K.ad)}`), metin: TT(`Sözleşmeni imzaladın. ${K.ad} teknik direktörü olarak göreve başladın. Yardımcı antrenör kadroyu hazırladı; taktiğine göz at.`, `You have signed your contract and taken charge as ${AD(K.ad)} manager. Your assistant has prepared the squad; take a look at your tactics.`), eylem: { act: 'nav', v: 'taktik', etiket: TT('📋 Taktik', '📋 Tactics') } });
    UI.bildirim = TT(`✍️ ${K.ad} ile sözleşme imzaladın. Hayırlı olsun hocam!`, `✍️ You signed for ${AD(K.ad)}. Congratulations, boss!`); S.kariyer.degisti = true; dunyaKaydet(); git('genel'); },
  sil: () => { if (!confirm('Kariyer silinsin mi? Bu işlem geri alınamaz.')) return; kariyerSil(S.kariyer); kaynakSil(); depoSil('dunya'); S.kariyer = null; kayitSirasi = kayitSirasi.then(async () => { if (!S.kariyer) { await depoSil('cbm4.kariyer'); await depoSil('dunya'); } }).catch(e => console.error('silme', e)); UI.gecmis = []; UI.ileri = []; git('menu', null, false); },
  grup: v => { UI.grup = v; render(); },
  kadroG: v => { UI.kadroG = v; render(); app.querySelector(`[data-act="kadroG"][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  sirala: v => { UI.sira = UI.sira.a === v ? { a: v, y: -UI.sira.y } : { a: v, y: v.startsWith('oz:') || ['ca', 'pa', 'deger', 'maas', 'mac', 'gol', 'asist', 'sari', 'kir', 'form', 'milli', 'sk'].includes(v) ? -1 : 1 }; render(); },
  oyuncu: v => { if (UI.gorusme?.pid !== v) UI.gorusme = null; git('oyuncu', v); },
  kulup: v => git('kulup', v),
  araAc: () => { if (!S.kariyer) return; if (UI.ekran !== 'ara') git('ara'); setTimeout(() => { const k = document.getElementById('araKutu'); k?.focus(); k?.select(); }, 30); },
  macRapor: v => git('macrapor', v),
  ligHafta: v => { const [l, h] = String(v).split(':'); (UI.ligHafta ||= {})[l] = +h; render(); },
  kadroAc: v => { UI.grup = 'tum'; git('kadro', v === S.kariyer?.kulup ? null : v); },
  kLig: v => { UI.kLig = v; render(); },
  slot: v => {                                                // yere dokun: önce oyuncu seçildiyse oraya koy, yoksa aday listesini aç
    const s = v.startsWith('y') ? v : +v;
    if (UI.tut) { const id = UI.tut; UI.tut = null; UI.slot = s; taktikDegis(T => oyuncuYerlestir(T, id)); return; }
    UI.slot = UI.slot === s ? null : s; render();
  },
  tkOyuncu: id => {                                           // listeden oyuncu: yer seçiliyse yerleştir, değilse oyuncuyu "tut"
    if (UI.slot != null) { taktikDegis(T => oyuncuYerlestir(T, id)); return; }
    const T = taktikAl();
    if (UI.tut && UI.tut !== id) {                            // iki oyuncu seçildi: yerlerini değiştir
      const a = UI.tut; UI.tut = null;
      const yerOf = x => { const ii = T.ilk11.indexOf(x), jj = T.yedek.indexOf(x); return ii >= 0 ? ii : jj >= 0 ? 'y' + jj : null; };
      const yb = yerOf(id), ya = yerOf(a);
      if (yb != null) { UI.slot = yb; taktikDegis(T => oyuncuYerlestir(T, a)); }        // a, b'nin yerine (b de a'nın yerine) geçer
      else if (ya != null) { UI.slot = ya; taktikDegis(T => oyuncuYerlestir(T, id)); }  // kadro dışı b, a'nın yerine
      else render();
      return;
    }
    UI.tut = UI.tut === id ? null : id; render();
  },
  dzGrup: v => { UI.dzGrup = v; render(); },
  dizilis: v => { taktikDegis(T => { const O = S.D.kulupler[S.kariyer.kulup].oyuncular.map(i => S.D.oyuncular[i]); const yeni = asistanKur(O, v, undefined, { gunluk: true, yardimci: S.D.kulupler[S.kariyer.kulup].ekip?.yardimci }); return { ...T, dizilis: v, ilk11: yeni.ilk11, yedek: yeni.yedek }; }); },
  asistan: () => { taktikDegis(T => { const O = S.D.kulupler[S.kariyer.kulup].oyuncular.map(i => S.D.oyuncular[i]); const yeni = asistanKur(O, T.dizilis, undefined, { gunluk: true, yardimci: S.D.kulupler[S.kariyer.kulup].ekip?.yardimci }); return { ...T, ...yeni, ...rolDevret(S.D, T, yeni.ilk11), ...gorevKoru(T, yeni.ilk11, gorevSec(yeni.ilk11.map(i => S.D.oyuncular[i]))) }; }); },
  asistanSessiz: () => { const T = structuredClone(taktikAl()), O = S.D.kulupler[S.kariyer.kulup].oyuncular.map(i => S.D.oyuncular[i]); const yeni = asistanKur(O, T.dizilis, undefined, { gunluk: true, yardimci: S.D.kulupler[S.kariyer.kulup].ekip?.yardimci }); S.kariyer.taktik = taktikHazirla(S.D, S.kariyer.kulup, { ...T, ...yeni, ...rolDevret(S.D, T, yeni.ilk11), ...gorevKoru(T, yeni.ilk11, gorevSec(yeni.ilk11.map(i => S.D.oyuncular[i]))) }); kariyerYaz(S.kariyer); },   // oyuncu rolleri menajerindir: yeni gelen, yerine geçtiğinin rolünü alır
  otoKadro: () => { S.kariyer.otoKadro = !S.kariyer.otoKadro; kariyerYaz(S.kariyer); UI.bildirim = S.kariyer.otoKadro ? '🧑‍💼 Yardımcı antrenör her maçtan önce ilk 11\'i form, kondisyon ve morale göre kuracak.' : 'Kadroyu artık sen kuruyorsun.'; render(); },
  yeniUlke: v => { UI.yeniMilli = v; render(); },
  teklif: v => { const [id, c] = v.split(':'); UI.bildirim = teklifCevap(S, id, c); dunyaKaydet(); render(); },   // satış kadroyu ve kasayı da değiştirir
  duzenSekme: v => { UI.duzenSekme = v; render(); },
  duzenOy: v => { UI.bildirim = DZ.oyVer(S, v); kariyerYaz(S.kariyer); dunyaKaydet(); render(); },
  duzenItiraz: v => { UI.bildirim = DZ.itirazEt(S, v); kariyerYaz(S.kariyer); render(); },
  duzenTavir: v => { UI.bildirim = DZ.tavir(S, v); kariyerYaz(S.kariyer); dunyaKaydet(); render(); },
  scSekme: v => { UI.scSekme = v; UI.scN = 60; render(); },
  scDaha: () => { UI.scN = (UI.scN || 60) + 60; render(); },
  teIste: () => { const F = UI.teF || {}; const [tur, hedef] = String(F.odak || '').split(':'); const od = hedef ? { tur, hedef, ad: tur === 'ulke' ? MT.ulkeAd(hedef) : undefined } : null;
    const x = TE.ekIste(S, F.rol || 'scout', od); UI.bildirim = x.metin; if (x.ok) postaEkle(S.kariyer, { kat: 'yonetim', onem: 1, baslik: `👥 ${x.uye.ad} göreve başladı`, metin: x.metin }); kariyerYaz(S.kariyer); dunyaKaydet?.(); render(); },
  pzBas: v => { const [id, oz] = v.split(':'), x = PP.basYap(S, id, oz); UI.bildirim = x.metin; if (x.ok) postaEkle(S.kariyer, { kat: 'yonetim', onem: 1, baslik: TT(`👥 ${x.ad} göreve başladı`, `👥 ${x.ad} has started`), metin: x.metin }); kariyerYaz(S.kariyer); dunyaKaydet(); render(); },
  pzEk: v => { const [id, oz] = v.split(':'), x = PP.ekYap(S, id, oz); UI.bildirim = x.metin; if (x.ok) postaEkle(S.kariyer, { kat: 'yonetim', onem: 1, baslik: TT(`👥 ${x.ad} göreve başladı`, `👥 ${x.ad} has started`), metin: x.metin }); kariyerYaz(S.kariyer); dunyaKaydet(); render(); },
  teCikar: v => { UI.bildirim = TE.uyeCikar(S, v); kariyerYaz(S.kariyer); dunyaKaydet?.(); render(); },
  scGorevVer: () => { const G = UI.scG || {}; UI.bildirim = SC.gorevVer(S, { tur: G.tur || 'genc', hedef: G.hedef || null, ay: +G.ay || 2 }); kariyerYaz(S.kariyer); render(); },
  scGorevBitir: v => { SC.gorevBitir(S, v); kariyerYaz(S.kariyer); render(); },
  milliGor: v => { UI.milliGorKadro = 0; git('milliGor', v); },
  tfYas: v => { UI.tfYas = v; UI.tfHepsi = false; render(); },
  tfHepsi: () => { UI.tfHepsi = true; render(); },
  milliGorKadro: v => { UI.milliGorKadro = +v; render(); },
  ligGor: v => { UI.kLig = v; git('lig'); },
  araAyrinti: () => { UI.araAyrinti = true; render(); },
  araTemizle: () => { UI.araAyrinti = false; UI.araF = {}; render(); },
  camiaSekme: v => { UI.camiaSekme = v; render(); },
  kurulToplanti: v => { const r = YN.toplanti(S, v); if (r) { UI.toplantiSonuc = r; postaEkle(S.kariyer, { kat: 'yonetim', onem: 1, baslik: r.kabul ? TT('🗳️ Kurul önerini kabul etti', '🗳️ The board approved your proposal') : TT('🗳️ Kurul önerini reddetti', '🗳️ The board rejected your proposal'), metin: r.metin }); kariyerYaz(S.kariyer); dunyaKaydet(); } render(); },
  camiaGorus: v => { const r = CA.gorus(S, v); if (r) { UI.camiaSonuc = r; kariyerYaz(S.kariyer); } render(); },
  arsivSekme: v => { UI.arsivSekme = v; render(); },
  arsivSezon: v => { UI.arsivSezon = +v; render(); },
  arsivLig: v => { UI.arsivLig = v; render(); },
  arsivKulup: v => { UI.arsivKulup = v; render(); },
  arsivTrSezon: v => { UI.arsivTrSezon = +v; render(); },
  arsivTrKap: v => { UI.arsivTrKap = v; render(); },
  arsivTrPencere: v => { UI.arsivTrPencere = v || null; render(); },
  arsivTrSira: v => { UI.arsivTrSira = v; render(); },
  yeniMod: v => { if (v === 'challenge' && !TAM.tamMi()) { tamAc('challenge'); return; } UI.yeniMod = v; if (v === 'challenge' && !GERCEK_LIGLER.includes(UI.yeniLig)) { UI.yeniLig = 'tr'; UI.yeniKulup = null; } git('yeni'); },
  tamAc: () => tamAc('menu'),
  /* 1923 Yolu (G151; Kaptan Mecit 1.8.0 ile aynı tarif, core/yol1923.js) */
  yolBasla: () => { const id = UI.yolTakim; if (!S.D?.kulupler[id]) return; UI.yol = YOL.yeni(id, S.D.kulupler[id].tsdb); YOL.yaz(UI.yol); render(); },
  yolTam: () => tamAc('yol'),
  yolBirak: () => {
    const y = UI.yol; if (!y) return;
    if (!YOL.bitti(y) && !UI.yolOnay) { UI.yolOnay = true; render(); setTimeout(() => { if (UI.yolOnay) { UI.yolOnay = false; if (UI.ekran === 'yol') render(); } }, 4000); return; }   // iki basışla: yanlışlıkla silinmesin
    UI.yolOnay = false; UI.yol = null; YOL.yaz(null); render();
  },
  yolMac: v => {
    const y = UI.yol, D = S.D; if (!y || YOL.bitti(y) || !YOL.esle(y, D)) return;
    if (YOL.kilit(y, TAM.tamMi())) { tamAc('yol'); return; }
    const sonra = (skor, uz, rk) => {
      const pen = uz?.pen ? ` (${TT('pen.', 'pens')} ${uz.pen[0]}-${uz.pen[1]})` : uz?.uzatma ? ` (${TT('uz.', 'aet')})` : '';
      const top = [skor[0] + (uz?.uzatma?.[0] || 0), skor[1] + (uz?.uzatma?.[1] || 0)];
      const x = YOL.isle(y, rk, skor, uz); YOL.yaz(y);
      UI.bildirim = `${D.kulupler[y.ben].kisa} ${top[0]}-${top[1]} ${D.kulupler[rk].kisa}${pen} · ` + (x.bitti ? TT('1923 YOLU TAMAM!', 'THE 1923 ROAD IS DONE!') : x.gecti ? TT(`Kazandın! Sıradaki: ${D.kulupler[YOL.rakip(D, y.ben, y.i)].ad}.`, `You won! Next up: ${D.kulupler[YOL.rakip(D, y.ben, y.i)].ad}.`) : TT('Bu maçı geçemedin; yolda elenme yok, yeniden dene.', 'You did not get past this one; there is no knockout on the road, try again.'));
      if (x.gecti && RH.puanSorulsunMu({ galibiyet: true, macSayisi: y.gal })) { RH.puanSoruldu(y.gal); puanSor(); }
      git('yol', null, false);
    };
    if (v === 'hizli') { const s = YOL.simSonuc(D, y, SZ, uzatmaPenalti); sonra(s.skor, s.uz, s.rk); return; }
    const rk = YOL.rakip(D, y.ben, y.i), ev = YOL.evSahibi(y.i), evK = D.kulupler[ev ? y.ben : rk], depK = D.kulupler[ev ? rk : y.ben];
    kadroHazirla(D, evK); kadroHazirla(D, depK);
    const paket = kid => { const t = rakipTaktik(D, kid), xi = t.ilk11.map(id => D.oyuncular[id]); return { xi, dizilis: t.dizilis, yedek: (t.yedek || []).map(id => D.oyuncular[id]), gorev: { kaptan: t.kaptan, penalti: t.penalti, korner: t.korner, serbest: t.serbest }, zihniyet: t.zihniyet, pres: t.pres, talimat: t.talimat || {}, rol: t.rol || {}, yardimci: D.kulupler[kid].ekip?.yardimci ?? 10 }; };
    const takimlar = [paket(evK.id), paket(depK.id)], benIdx = ev ? 0 : 1;
    const bitince = sonuc => { const s = sonuc.skor, u = sonuc.uz; const ters = a => a && [a[1], a[0]];
      sonra(ev ? s : ters(s), u ? (ev ? u : { uzatma: ters(u.uzatma), ...(u.pen ? { pen: ters(u.pen) } : {}) }) : null, rk); };
    macAc({ kok: macKok, ev: evK, dep: depK, evXI: takimlar[0].xi, depXI: takimlar[1].xi, takimlar, yonetici: benIdx, mod: 'izle', benim: benIdx, uzatmaFark: 0, bitince, cikis: () => render(), gorunum: UI.kkKlasik ? 'klasik' : gorunumOku(), dil: DIL.kod });
  },
  tamAl: async () => {
    if (!UI.modal || UI.modal.tip !== 'tam' || UI.modal.bekle) return;
    UI.modal.bekle = true; UI.modal.mesaj = TT('Mağazaya bağlanılıyor…', 'Connecting to the store…'); render();
    const ok = await TAM.satinAl();
    if (ok) { UI.modal = { tip: 'bilgi', baslik: TT('★ Tam Sürüm açıldı', '★ Full Version unlocked'), metin: TT('Teşekkürler! Bütün sezonlar ve Challenge Modu artık açık. İyi maçlar!', 'Thank you! Every season and Challenge Mode are now open. Enjoy!') }; render(); return; }
    if (UI.modal?.tip === 'tam') { UI.modal.bekle = false; UI.modal.mesaj = TT('Satın alma tamamlanamadı. Bağlantını kontrol edip yeniden dene.', 'The purchase could not be completed. Check your connection and try again.'); render(); }
  },
  tamGeri: async () => {
    if (UI.modal?.tip === 'tam') { if (UI.modal.bekle) return; UI.modal.bekle = true; UI.modal.mesaj = TT('Satın alımlar kontrol ediliyor…', 'Checking your purchases…'); render(); }
    const ok = await TAM.geriYukle();
    if (ok) { UI.modal = { tip: 'bilgi', baslik: TT('★ Tam Sürüm geri yüklendi', '★ Full Version restored'), metin: TT('Satın alımın bulundu; bütün sezonlar ve Challenge Modu açık.', 'Your purchase was found; every season and Challenge Mode are open.') }; render(); return; }
    if (UI.modal?.tip === 'tam') { UI.modal.bekle = false; UI.modal.mesaj = TT('Geri yüklenecek satın alım bulunamadı. Satın aldığın mağaza hesabıyla giriş yaptığını kontrol edip yeniden dene.', 'No purchase found to restore. Check you are signed in with the store account you bought it with, then try again.'); render(); }
    else tost(TT('Geri yüklenecek satın alım bulunamadı. Satın aldığın mağaza hesabıyla giriş yaptığını kontrol et.', 'No purchase found to restore. Check you are signed in with the store account you bought it with.'));
  },
  sdYon: v => { const [a, b] = v.split(':'); S.kariyer.sd = { ...(S.kariyer.sd || YONERGE_VARSAYILAN), [a]: a === 'onay' ? b === '1' : b }; kariyerYaz(S.kariyer); render(); },
  onay: v => {                                                // bekleyen transfer: "evet:3" / "hayir:3"
    const [k, i] = v.split(':'), b = S.kariyer.bekleyen?.[+i]; if (!b) return;
    S.kariyer.bekleyen.splice(+i, 1);
    if (k === 'evet') { const hata = onayla(S.D, b); UI.bildirim = hata || 'Transfer tamamlandı.'; const l = (S.kariyer.liste || []).find(y => y.pid === b.pid && !y.sonuc); if (l && !hata) { l.sonuc = 'geldi'; l.sonucNeden = 'Transfer tamamlandı.'; } if (!hata) (S.kariyer.sdRapor?.liste || []).push({ tur: b.tur === 'satis' ? 'giden' : 'gelen', pid: b.pid, ad: oyuncuAdiKisa(b.pid), ucret: b.ucret, neden: 'onayınla' }); }
    else UI.bildirim = 'Transferi reddettin; sportif direktör başka seçeneklere bakacak.';
    sahipsizleriSil(S.D, new Set((S.kariyer.bekleyen || []).map(x => x.pid)));
    dunyaKaydet(); render();
  },
  trSekme: v => { UI.trSekme = v; render(); },
  pzSira: v => { const x = UI.pzS || { a: 'ca', y: -1 }; UI.pzS = x.a === v ? { a: v, y: -x.y } : { a: v, y: TKP.ilkYon(v) }; render(); },
  pzDaha: () => { UI.pzN = (UI.pzN || 50) + 50; render(); },
  pzTemizle: () => { UI.pzF = {}; UI.pzN = 50; render(); },
  takip: v => { const r = TKP.takipDegis(S.D, S.kariyer, v); if (!r) return; if (r === 'dolu') tost(TT(`Takip listen dolu (${TKP.TAKIP_EN}). Önce birini çıkar.`, `Your shortlist is full (${TKP.TAKIP_EN}). Remove someone first.`)); else kariyerYaz(S.kariyer); render(); app.querySelector(`[data-act="takip"][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  kars: v => { const K = UI.kars || []; UI.kars = K.includes(v) ? K.filter(x => x !== v) : [...K, v].slice(-2); render(); app.querySelector(`[data-act="kars"][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  karsSil: () => { UI.kars = []; if (UI.ekran === 'karsilastir') git('transferler'); else render(); },
  karsKadro: v => { const o = S.D.oyuncular[v], x = o && TKP.enIyim(S, o); if (!x) return; UI.kars = [v, x.id]; git('karsilastir'); },
  kupaSec: v => { UI.kupa = v; render(); },
  secSira: v => { UI.secSira = v; render(); },
  butceAktar: v => { const h = FN.butceAktar(S, +v); UI.bildirim = h || (+v > 0 ? '💶 1 M € maaş bütçesine aktarıldı.' : '💶 Maaş bütçesinden 1 M € transfer bütçesine aktarıldı.'); dunyaKaydet(); render(); },
  yonetimGorus: v => { const x = FN.yonetimleGorus(S, v); UI.bildirim = x.hata || '🏛️ ' + x.metin; if (!x.hata) postaEkle(S.kariyer, { kat: 'yonetim', onem: 2, baslik: TT('Yönetimle bütçe görüşmesi', 'Budget talks with the board'), metin: x.metin }); dunyaKaydet(); render(); },
  gozlem: pid => { const g = MZ.gozlemIste(S, pid); UI.bildirim = g === null ? 'Scout\'ların hepsi görevde (en çok 5). Raporlar gelince yeniden dene.' : g ? `🔍 Scout yola çıktı; rapor ${g.slice(8)}.${g.slice(5, 7)} günü gelecek.` : ''; kariyerYaz(S.kariyer); render(); },
  mzkAc: v => {                                               // görüşme penceresi: teklif / kiralık / sözleşme uzatma
    const [pid, tur] = v.split(':'), o = S.D.oyuncular[pid], kar = S.kariyer; if (!o || !kar) return;
    const K = S.D.kulupler[kar.kulup];
    if (tur === 'uzat') UI.modal = { tip: 'muzakere', pid, asama: 'uzat', maas: Math.round(Math.max(MZ.istenenMaas(S.D, o, K), o.sozlesme.maas * 1.08) / 1000) * 1000, yil: o.yas >= 31 ? 1 : o.yas >= 28 ? 2 : 3 };
    else if (tur === 'kiralik' || o.durum === 'serbest') { const c = MZ.teklifYap(S, pid, 0, { kiralik: tur === 'kiralik' }); mzkCevap(pid, c, tur === 'kiralik'); return; }
    else UI.modal = { tip: 'muzakere', pid, asama: 'teklif', ucret: Math.round(o.deger / 10000) * 10000, kiralik: false };
    render();
  },
  mzk: v => {
    const m = UI.modal; if (!m || m.tip !== 'muzakere') return;
    const [alan, d] = v.split(':'), o = S.D.oyuncular[m.pid];
    if (alan === 'ucret') m.ucret = Math.max(0, Math.round(m.ucret * (1 + d / 100) / 10000) * 10000);
    else if (alan === 'maas') m.maas = Math.max(1000, Math.round(m.maas * (1 + d / 100) / 500) * 500);
    else if (alan === 'yil') m.yil = Math.max(1, Math.min(5, m.yil + +d));
    else if (alan === 'rol') m.rol = d;
    else if (alan === 'imza') { const adimI = Math.max(10000, Math.round(m.maas * 8 / 10000) * 10000); m.imza = Math.max(0, (m.imza || 0) + adimI * +d); }
    else if (alan === 'sk') m.sk = +d;
    else if (alan === 'prim') m.prim = +d;
    else if (alan === 'opsiyon') m.opsiyon = d === '1' && m.ops?.bedel != null;
    else if (alan === 'taksit') m.taksit = Math.max(1, Math.min(4, +d));
    else if (alan === 'gonder') {
      if (m.asama === 'teklif') { const c = MZ.teklifYap(S, m.pid, m.ucret, { taksit: m.taksit || 1 }); mzkCevap(m.pid, c, false); dunyaKaydet(); return; }
      const md = { imza: m.imza || 0, sk: m.sk || 0, prim: m.prim || 0 };
      const c = m.asama === 'uzat' ? MZ.uzatmaTeklif(S, m.pid, { maas: m.maas, yil: m.yil, ...md }) : MZ.sozlesmeTeklif(S, m.pid, { maas: m.maas, yil: m.yil, rol: m.rol, ucret: m.ucret, taksit: m.taksit || 1, kiralik: m.kiralik, opsiyon: !!m.opsiyon, ...md });
      m.mesaj = c.metin; m.sonuc = c.tur;
      if (c.tur === 'karsi' && c.maas) m.maas = c.maas;
      if (c.tur === 'kabul') { m.bitti = true; postaEkle(S.kariyer, { kat: 'sd', onem: 2, baslik: m.asama === 'uzat' ? TT('Sözleşme imzalandı', 'Contract signed') : TT('Transfer anlaşması', 'Transfer agreed'), metin: c.metin }); }
      dunyaKaydet();
    }
    render();
  },
  opsiyon: v => {                                             // kiralıktaki satın alma opsiyonu: 1 peşin, 3 taksitli, 0 kullanma
    const [pid, n] = v.split(':'), kar = S.kariyer; if (!kar) return;
    if (n === '0') { if (opsiyonBirak(S, pid)) UI.bildirim = TT('Opsiyon kullanılmadı; oyuncu sezon sonunda kulübüne döner.', 'Option not used; the player returns to his club after the season.'); }
    else { const x = opsiyonKullan(S, pid, +n); UI.bildirim = x.metin; if (x.ok) postaEkle(kar, { kat: 'sd', onem: 1, baslik: TT('🔁 Opsiyon kullanıldı', '🔁 Option used'), metin: x.metin }); }
    dunyaKaydet(); render();
  },
  tavsiye: pid => {                                           // oyuncuyu sportif direktöre öner
    const o = S.D.oyuncular[pid], kar = S.kariyer; if (!o || !kar) return;
    const K = S.D.kulupler[kar.kulup];
    const x = tavsiyeDegerlendir(S.D, K, o, kar.sd || YONERGE_VARSAYILAN, kar.taktik?.dizilis || kulupDizilisi(S.D, K));
    kar.liste = (kar.liste || []).filter(y => y.pid !== pid); kar.liste.push(x);
    if (kar.liste.length > 40) kar.liste = kar.liste.slice(-40);
    dunyaKaydet(); render();
  },
  cikisOner: v => {                                           // kadrodaki oyuncuyu satış ya da kiralık için SD'ye öner
    const [pid, tur] = v.split(':'), o = S.D.oyuncular[pid], kar = S.kariyer; if (!o || !kar || o.kulup !== kar.kulup) return;
    const x = cikisDegerlendir(S.D, S.D.kulupler[kar.kulup], o, tur);
    kar.cikis = (kar.cikis || []).filter(y => y.pid !== pid); kar.cikis.push(x);
    if (kar.cikis.length > 30) kar.cikis = kar.cikis.slice(-30);
    kariyerYaz(kar); render();
  },
  hocaCevap: v => { const kar = S.kariyer, i = v.lastIndexOf(':'), m = kar?.sezon?.maclar.find(x => x.id === v.slice(0, i)); if (!m || m.s) return; if (hocaCevap(S.D, kar, m, v.slice(i + 1))) kariyerYaz(kar); render(); },
  soylentiCevap: v => {
    const [pid, tur] = v.split(':'), kar = S.kariyer; if (!kar) return;
    const m = soylentiCevap(kar, S.D, pid, tur);
    const p = (kar.posta || []).find(x => x.ref?.oyuncu === pid && x.kat === 'basin' && x.eylem?.act === 'soylentiCevap' && !x.cevaplandi);
    if (p) { p.cevaplandi = true; p.okundu = true; p.eylem = null; p.eylem2 = null; p.metin += '\n\n— ' + (m || ''); }
    if (m) tost(m.length > 90 ? m.slice(0, 88) + '…' : m);
    kariyerYaz(kar); render();
  },
  tesisIste: tur => {
    const kar = S.kariyer; if (!kar) return;
    const r = yatirimIste(kar, S.D, tur, kar.gun || new Date().toISOString().slice(0, 10));
    Object.assign(E.UI_TESIS, { metin: r?.metin || '', sezon: S.D.sezon, kulup: kar.kulup });
    if (r) postaEkle(kar, { kat: 'yonetim', onem: 0, baslik: r.tamam ? TT('Tesis yatırımı onaylandı', 'Facilities investment approved') : TT('Tesis yatırımı reddedildi', 'Facilities investment turned down'), metin: r.metin });
    kariyerYaz(kar); dunyaKaydet(); render();
  },
  talepKabul: pid => {                                        // transfer talebi kabul: oyuncu SD'nin satış listesine girer, morali biraz düzelir
    const kar = S.kariyer, o = S.D.oyuncular[pid]; if (!kar || !o || o.kulup !== kar.kulup || !kar.talep?.[pid]) return;
    kar.talep[pid].kabul = true;
    const x = cikisDegerlendir(S.D, S.D.kulupler[kar.kulup], o, 'sat');
    kar.cikis = (kar.cikis || []).filter(y => y.pid !== pid); kar.cikis.push(x);
    if (kar.cikis.length > 30) kar.cikis = kar.cikis.slice(-30);
    moralEkle(kar, pid, 2);
    cevapla(kar, p => p.ref?.oyuncu === pid);
    tost(TT(`${o.ad} ${o.soyad} satış listesine kondu`, `${o.ad} ${o.soyad} has been transfer-listed`));
    kariyerYaz(kar); render();
  },
  cikisSil: pid => { S.kariyer.cikis = (S.kariyer.cikis || []).filter(y => y.pid !== pid); kariyerYaz(S.kariyer); render(); },
  tavsiyeSil: pid => { S.kariyer.liste = (S.kariyer.liste || []).filter(y => y.pid !== pid); kariyerYaz(S.kariyer); render(); },
  ara: () => { UI.arama = (app.querySelector('#oyuncuAra')?.value || '').trim(); render(); setTimeout(() => app.querySelector('#oyuncuAra')?.focus(), 0); },
  sezonBitir: v => {                                          // "" = kulübümde kal, kulüp id = teklifi kabul
    const oz = S.kariyer.sezonSonu; if (!oz) return;
    const milliYalniz = v === '-' && oz.milliYalniz; if (v === '-') v = '';
    if (oz.kovuldu && !v && !milliYalniz) return;
    app.querySelector('.sezon-dugme')?.setAttribute('disabled', '');
    const y = document.createElement('div'); y.className = 'yeni-sezon-perde'; y.innerHTML = '<div>Yeni sezon hazırlanıyor…<small>Oyuncular yaşlanıyor, altyapıdan gençler çıkıyor, sportif direktörler transfer dönemine giriyor.</small></div>'; document.body.appendChild(y);
    setTimeout(() => {
      try {
        MT.yazBitir(S, `${S.kariyer.sezon.yil + 1}-08-01`, m => postaEkle(S.kariyer, { ...m, gun: S.kariyer.gun }));   // oynanmamış yaz milli maçları: yardımcı yönetir
        const tetik = TV.olaylar(S.D, S.kariyer.sonTetik || '');
        const { tr } = yeniSezon(S, oz, { yeniKulup: v || null, tetikler: tetik, canli: true });
        yeniSezonTakvim(S, oz, tr);
        if (milliYalniz) { maclariBirak(S.kariyer.sezon, S.kariyer.kulup); S.kariyer.issiz = { gun: S.kariyer.gun, neden: 'milli', eski: null }; }   // kulüpsüz: yalnız milli takım
        if (!S.kariyer.issiz) try { CA.yeniSezonCamia(S, oz, m => postaEkle(S.kariyer, { ...m, gun: S.kariyer.gun })); } catch (e) { console.warn('camia', e); }   // kongre, yeni vizyon
        if (!S.kariyer.issiz) try { DZ.yeniSezonDuzen(S, m => postaEkle(S.kariyer, { ...m, gun: S.kariyer.gun })); } catch (e) { console.warn('duzen', e); }   // genel kurul kararı
        ekipDegerlendir(S, 'yaz', { posta: m => postaEkle(S.kariyer, { ...m, gun: S.kariyer.gun }) });   // sezon arası: teknik ekip kararları
        { const y = S.kariyer.sezon.yil, yaz = ML.yazArasi(S, y, uyrukBilgi), ben = S.D.kulupler[S.kariyer.kulup];   // yaz turnuvaları ve Haziran milli arası
          for (const t of yaz) { const L = (S.D.milliDurum?.turnuva?.[t.ad + t.bas]?.bizim || []).map(id => S.D.oyuncular[id]).filter(o => o && ben.oyuncular.includes(o.id));
            postaEkle(S.kariyer, { kat: 'milli', onem: L.length ? 1 : 0, gun: S.kariyer.gun, baslik: TT(`🏆 Yaz arası: ${t.ad}`, `🏆 Summer break: ${CC(t.ad)}`), metin: TT(`${t.ad} ${t.bas} – ${t.son} tarihlerinde ${t.yer} ev sahipliğinde oynandı.${t.tahmini ? ' (Tarihler düzenine göre tahmini.)' : ''}\n\n${L.length ? `Kadromuzdan turnuvaya gidenler:\n${L.map(o => `• ${o.ad} ${o.soyad} (${uyrukBilgi(o.uyruk).ad})`).join('\n')}\n\nYeni sezona yorgun başlayabilirler.` : 'Kadromuzdan turnuvaya giden olmadı.'}`,
              `The ${CC(t.ad)} was played from ${gunAy(t.bas)} to ${gunAy(t.son)}, hosted by ${CC(t.yer)}.${t.tahmini ? ' (Dates estimated.)' : ''}\n\n${L.length ? `Our players at the tournament:\n${L.map(o => `• ${o.ad} ${o.soyad} (${CC(uyrukBilgi(o.uyruk).ad)})`).join('\n')}\n\nThey may start the new season tired.` : 'None of our players went to the tournament.'}`) }); } }
        S.kariyer.sonTetik = TV.sonTarih() || S.kariyer.sonTetik;
        UI.kLig = S.D.kulupler[S.kariyer.kulup].lig; UI.rakip = null; UI.sonMac = null;
        const gel = tr.rapor.filter(x => x.tur === 'gelen').length, git_ = tr.rapor.filter(x => x.tur === 'giden').length;
        UI.bildirim = `${S.kariyer.sezon.sezon} sezonu başladı. Yaz transfer dönemi kapandı: ${gel} oyuncu geldi, ${git_} oyuncu ayrıldı${tr.bekleyen.length ? `, ${tr.bekleyen.length} transfer onayını bekliyor` : ''}.`;
        dunyaKaydet();
      } catch (e) { console.error(e); UI.bildirim = 'Yeni sezon hazırlanırken bir hata oldu: ' + e.message; }
      y.remove(); UI.gecmis = []; git('genel', null, false);
    }, 60);
  },
  tabloGercek: v => { UI.tabloGercek = v === '1'; render(); },
  edKulup: v => { UI.edKulup = v; render(); },
  edLig: v => { UI.edLig = v; UI.edKulup = null; render(); },
  edKulupKaydet: v => { const q = id => app.querySelector('#' + id)?.value; if (PK.kulupDuzenle(S.D, v, { ad: q('edAd'), kisa: q('edKisa'), renk1: q('edR1'), renk2: q('edR2'), stad: q('edStad') })) { dunyaKaydet(); tost('💾 Kulüp kaydedildi · Benim paketim'); } render(); },
  edOyuncuKaydet: () => { const deg = {}; app.querySelectorAll('.ed-i').forEach(i => { (deg[i.dataset.o] ||= {})[i.dataset.f] = i.value; }); let n = 0;
    for (const [id, x] of Object.entries(deg)) { const o = S.D.oyuncular[id]; if (!o || (x.ad === o.ad && x.soyad === o.soyad) || !(x.ad || x.soyad).trim()) continue; PK.oyuncuDuzenle(S.D, id, x.ad, x.soyad); n++; }
    if (n) dunyaKaydet(); tost(n ? `💾 ${n} oyuncu adı kaydedildi` : 'Değişiklik yok'); render(); },
  edLigKaydet: v => { const ad = app.querySelector('#edLigAd')?.value; if (PK.ligDuzenle(S.D, v, ad)) { dunyaKaydet(); tost(TT('💾 Lig adı kaydedildi', '💾 League name saved')); } render(); },
  /* oyuncu ya da kulüp sayfasından editöre: o kulübün sayfası açılır */
  duzenle: v => { const K = S.D.kulupler[v]; if (!K) return; UI.edLig = K.lig; UI.edKulup = v; git('editor'); },
  pkAcKapa: v => { PK.paketAcKapa(+v); render(); },
  pkSil: v => { UI.modal = { tip: 'onay', is: 'pkSil', i: +v, baslik: 'Paketi kaldır', metin: 'Bu paket listeden kaldırılsın mı? Açık oyundaki adlar oyun yeniden yüklenene kadar kalır.', tamam: 'Kaldır', tehlike: true }; render(); },
  pkKmIndir: v => { const p = PK.paketleriOku()[+v]; if (!p) return; const m = PK.kmPaketi(p, S.D);   // G17: Kaptan Mecit'in okuduğu biçim
    const kopya = Promise.resolve().then(() => navigator.clipboard.writeText(m)).then(() => true, () => false);
    disariVer(async () => [new Blob([m], { type: 'text/plain' }), paketAdi(p) + '.kmpaket.txt'], ['KM paketi', 'KM pack']).then(async () => { if (await kopya) tost(TT('Paket metni kopyalandı · Kaptan Mecit → Düzenle → Paket al', 'Pack text copied · Kaptan Mecit → Edit → Import pack')); }); },
  edKmAl: () => { const m = document.getElementById('edKmMetin')?.value || ''; if (!m.trim()) { tost('Önce Kaptan Mecit paket metnini yapıştır'); return; } kmPaketiEkle(m); },
  pkIndir: v => { const p = PK.paketleriOku()[+v]; if (p) disariVer(async () => [new Blob([PK.paketDosyasi(p)], { type: 'application/json' }), paketAdi(p) + '.cbmpaket.json'], ['Paket dosyası', 'Pack file']); },
  dil: () => { dilAyarla(DIL.kod === 'tr' ? 'en' : 'tr'); render(); },
  dilSec: v => { if (v !== 'tr' && v !== 'en') return; const ilk = !UI.dilSoruldu; if (ilk) for (const ms of [400, 20000, 60000]) setTimeout(() => { if (ms > 400 && (UI.modal || macKok.childElementCount)) return; UI.bulutSoruldu = UI.bulutTamam; bulutKontrol().catch(() => {}); }, ms);   /* yeni cihazda iCloud dosyaları birkaç saniyede iner */ UI.dilSoruldu = true; if (ilk) setTimeout(kesintiSor, 900); if (dilSecildi() && v === DIL.kod) { if (ilk) render(); return; } dilAyarla(v); render(); },
  gorunumSec: v => { gorunumYaz(v); UI.gorunumSoruldu = true; render(); hosgeldin(); setTimeout(kesintiSor, 900); },   // dil ve görünüm seçildi, ana ekran açıldı: tanıtım penceresi seçilen dilde
  ayT: v => { const i = v.indexOf(':'); UI.ayarTaslak = { ...(UI.ayarTaslak || {}), [v.slice(0, i)]: v.slice(i + 1) }; render(); },
  ayVazgec: () => { UI.ayarTaslak = null; render(); },
  yaziSec: v => { window.YaziBoyutu?.ayarla(v); render(); },
  ayUygula: () => ayarKaydet(),
  aySorKaydet: () => { const h = UI.modal?.hedef || ['menu']; UI.modal = null; ayarKaydet(false); git(...h); },
  aySorAt: () => { const h = UI.modal?.hedef || ['menu']; UI.modal = null; UI.ayarTaslak = null; git(...h); },
  otoDevamAyar: v => { otoDevamYaz(+v); OTO.son = Date.now(); OTO.dur = false; render(); },
  temaSec: v => { temaYaz(v === 'koyu' ? 'koyu' : 'acik'); render(); },
  otoDevamDur: () => { if (OTO.dur || !OTO.elle) OTO.dur = !OTO.dur; if (!OTO.dur) OTO.elle = false; OTO.son = Date.now(); render(); },
  otoKadroAyar: v => { S.kariyer.otoKadro = v === '1'; kariyerYaz(S.kariyer); render(); },
  kisayollar: () => { UI.modal = { tip: 'kisayol', liste: MS.KISAYOLLAR }; render(); },
  /* Menajer Rehberi, puan, paylaş, görüş, verileri sil (test kullanıcılarının önerileri) */
  rhTamam: v => { RH.goruldu(v); render(); },
  rhKapat: () => { RH.kapat(); tost(TT('Rehber kapandı. Ayarlar → Nasıl Oynanır\'dan yeniden açabilirsin.', 'Tips turned off. Turn them back on from Settings → How to Play.')); render(); },
  rhBastan: () => { RH.bastan(); tost(TT('Rehber baştan gösterilecek.', 'Tips will be shown again.')); render(); },
  paylas: v => RH.paylas(v ? decodeURIComponent(v) : '', tost),
  vitrin: () => { window.Vitrin && Vitrin.ac(); },
  bizeYaz: () => RH.bizeYaz(S.kariyer ? `${S.D.kulupler[S.kariyer.kulup]?.kisa || ''} ${S.D.sezon}` : ''),
  puanVer: () => { UI.modal = null; RH.puanVer(); render(); },
  puanSonra: () => { UI.modal = null; RH.puanErtele(); render(); },
  puanOneri: () => { UI.modal = null; RH.puanErtele(); RH.bizeYaz(); render(); },
  verilerimiSil: () => { UI.modal = { tip: 'onay', baslik: TT('Bütün veriler silinsin mi?', 'Delete all data?'), metin: TT('Bu cihazdaki bütün kariyerler, kayıt dosyaları, ayarlar ve rehber ilerlemesi silinir; oyun ilk açılış haline döner. Tam Sürüm satın alımın korunur. Bu işlem geri alınamaz.', 'Every career, save file, setting and tip progress on this device will be deleted and the game returns to its first-launch state. Your Full Version purchase is kept. This cannot be undone.'), tamam: TT('Hepsini sil', 'Delete everything'), tehlike: true, is: 'verisil' }; render(); },
  devam: () => otoAkis(() => {
    if (zorlukBekler()) { render(); return; }
    OTO.son = Date.now(); OTO.hazir = true; OTO.elle = false;
    const z = zorunluBekleyen(S.kariyer)[0];
    if (z) {                                                     // yanıt bekleyen mesaj: seçim yapılmadan ilerlenmez
      if (UI.ekran === 'posta' && UI.postaSec === z.id) { UI.pstKaydir = true; render(); tost(TT('❗ Önce bu mesaja yanıt ver', '❗ Reply to this message first')); return; }
      UI.postaSec = z.id; UI.pstKaydir = true; UI.postaFiltre = ''; okundu(S.kariyer, z.id); kariyerYaz(S.kariyer); git('posta', null, UI.ekran !== 'posta'); tost(TT('❗ Bu mesaj yanıt bekliyor', '❗ This message needs a reply')); return;
    }
    if (!S.kariyer?.ayar?.hepsi && siradakiMesaj()) return;   // iş yardımcıdaysa mesajlar gelen kutusunda bekler, yalnız karar isteyen durdurur
    const kar = S.kariyer, d = kar?.sezon && !kar.issiz && !kar.emekli ? gunDurumu(S) : null;
    if (d?.tip === 'mac' && UI.ekran === 'maconu' && SZ.oynanabilir(kar.sezon, d.sm)) {   // maç günü: Devam ile de maça çıkılır
      const rak = S.D.kulupler[d.sm.ev === kar.kulup ? d.sm.dep : d.sm.ev];
      const ks = kar.konusma?.sm === d.sm.id ? kar.konusma : null;
      UI.modal = { tip: 'macsec', sm: d.sm.id, metin: `${TT('Rakip', 'Opponent')}: ${AD(rak?.ad || '')}`, konusmalar: KONUSMA.map(([k, a]) => [k, TT(a, a)]), secili: ks?.tur || null, tepki: ks?.tepki || '' }; render(); return;
    }
    ilerleGun(kar?.ayar?.hepsi && !kar.issiz ? 'mac' : 'gun');
  }),  // FM'deki "Devam": önce okunmamış mesajlar sırayla, bitince bir sonraki olaya kadar gün gün
  konusma: v => {                                             // maç önü takım konuşması (bir kez)
    const m = UI.modal, kar = S.kariyer; if (!m || m.tip !== 'macsec' || m.secili) return;
    const sm = kar.sezon.maclar.find(x => x.id === m.sm); if (!sm) return;
    const k = konusmaEtkisi(kar, S.D, sm, v); kar.konusma = { sm: sm.id, tur: v, etki: k.etki, tepki: k.tepki }; if (k.n) kar.konusmaSon = { tur: v, n: k.n, sm: sm.id }; else delete kar.konusmaSon;
    m.secili = v; m.tepki = k.tepki; render();
  },
  macaKadar: () => otoAkis(() => { OTO.elle = false; ilerleGun('mac'); }),
  /* 🧑‍🏫 hepsini yardımcıya bırak: basın, kadro, kişisel antrenman, sözleşmeler ve hazırlık maçları onda; kapatınca eski seçimler döner */
  hepsiAc: v => {
    const kar = S.kariyer; if (!kar || kar.issiz || kar.emekli) return;
    const a = kar.ayar || {};
    if (a.hepsi) { const e = a.hepsi; kar.ayar = { ...a, basin: e.basin }; delete kar.ayar.hepsi; kar.otoKadro = e.kadro; if (kar.sd) kar.sd = { ...kar.sd, sozlesme: e.soz }; if (e.prog) { programlariGeri(S.D, kar, e.prog); dunyaKaydet(); } tost(TT('Ayarların eski haline döndü', 'Your previous settings are back')); kariyerYaz(kar); render(); return; }
    kar.ayar = { ...a, basin: 'yardimci', hepsi: { basin: a.basin || 'oto', kadro: !!kar.otoKadro, soz: kar.sd?.sozlesme || 'sd', prog: programlariSakla(S.D, kar) } };
    kar.otoKadro = true; kar.sd = { ...(kar.sd || YONERGE_VARSAYILAN), sozlesme: 'sd' };
    if (gelisimAcik(kar)) yardimciAyarla(S.D, kar);
    if (kar.sezon?.tur === 'serbest') HZ.hazOto(S);
    dunyaKaydet(); if (v === 'git') { EYLEM.devam(); return; } tost(TT('🧑‍🏫 Günlük işler yardımcında', '🧑‍🏫 Your assistant has the day-to-day work')); render();
  },
  postaAc: v => { if (!v) return; const x = okundu(S.kariyer, v); if (!x) return; UI.postaSec = v; UI.pstKaydir = true; kariyerYaz(S.kariyer); if (UI.ekran !== 'posta') git('posta'); else render(); },
  postaFiltre: v => { UI.postaFiltre = v; UI.postaSec = null; render(); },
  uyariOkudum: () => { uyariOkundu(S.kariyer); kariyerYaz(S.kariyer); render(); },   // son uyarı okundu: gün yeniden ilerler
  postaHepsi: () => { hepsiOkundu(S.kariyer); kariyerYaz(S.kariyer); render(); },
  haberFiltre: v => { UI.haberFiltre = v; render(); },
  istSek: v => { UI.istSek = v; render(); },
  /* ağabeylik: gencin satırı açılır, ağabey seçilir; Otomatik'te çiftleri yardımcı kurar */
  agGenc: v => { UI.agGenc = UI.agGenc === v ? null : v; render(); },
  agEsle: v => { const [b, g] = v.split('|'); if (!AG.eslestir(S.kariyer, S.D, b, g)) return; AG.agabeyAl(S.kariyer).oto = false; UI.agGenc = null; kariyerYaz(S.kariyer); render(); },
  agAyir: v => { AG.agabeyAl(S.kariyer).oto = false; AG.ayir(S.kariyer, v); kariyerYaz(S.kariyer); render(); },
  agOto: () => { const A = AG.agabeyAl(S.kariyer); A.oto = !A.oto; if (A.oto) AG.otomatikEsle(S.kariyer, S.D); kariyerYaz(S.kariyer); render(); },
  toplanti: v => {
    const kar = S.kariyer; if (!kar) return;
    const L = SZ.benimMaclar(kar.sezon).filter(m => m.s && m.benim).slice(-5), puan = L.reduce((t, m) => { const [a, y] = m.ev === kar.kulup ? m.s : [m.s[1], m.s[0]]; return t + (a > y ? 3 : a === y ? 1 : 0); }, 0);
    const r = toplanti(kar, S.D, v, kar.gun, L.length ? puan / (L.length * 3) : 0.5); if (!r) return;
    UI.toplantiCevap = r.metin; kariyerYaz(kar); render();
  },
  anFiltre: v => { const [k, x] = v.split(':'); UI.an = { ...(UI.an || {}), [k]: k === 'grup' || k === 'sira' ? x : +x }; render(); },
  istLig: v => { UI.istLig = v; render(); },
  istSira: v => { UI.istSira = v; render(); },
  haberLig: v => { UI.haberLig = v; render(); },
  progY: v => { const [id, y] = v.split(':'), o = S.D.oyuncular[id]; if (o && o.kulup === S.kariyer?.kulup && progYaz(o, null, y)) { dunyaKaydet(); render(); app.querySelector(`[data-act=progY][data-v="${v}"]`)?.focus({ preventScroll: true }); } },
  progOto: () => { if (!gelisimAcik(S.kariyer)) return; const n = yardimciAyarla(S.D, S.kariyer); dunyaKaydet(); tost(n ? TT(`🧑‍🏫 ${n} oyuncu artık Otomatik: programı yardımcın seçiyor`, `🧑‍🏫 ${n} players now on automatic: your assistant picks their programme`) : TT('🧑‍🏫 Bütün oyuncular zaten Otomatik', '🧑‍🏫 All players are already on automatic')); render(); },
  antrenman: v => { if (!ANTRENMAN[v]) return; S.kariyer.antrenman = v; kariyerYaz(S.kariyer); render(); },
  basinAyar: v => { S.kariyer.ayar = { ...S.kariyer.ayar, basin: v }; kariyerYaz(S.kariyer); render(); },
  hazTur: v => { const [id, t] = v.split(':'); if (HZ.hazTurSec(S, id, t)) { kariyerYaz(S.kariyer); render(); } },
  hazSaha: v => { if (HZ.hazSaha(S, v)) { kariyerYaz(S.kariyer); render(); } },
  hazSil: v => { if (HZ.hazSil(S, v)) { kariyerYaz(S.kariyer); render(); } },
  hazEkle: () => { if (HZ.hazEkle(S)) { kariyerYaz(S.kariyer); render(); } },
  ydOto: v => { if (yedekOto(S.D, S.kariyer, v === '1')) { kariyerYaz(S.kariyer); render(); } },
  ydSec: v => { if (yedekSec(S.D, S.kariyer, v)) { kariyerYaz(S.kariyer); render(); app.querySelector(`[data-act=ydSec][data-v="${v}"]`)?.focus({ preventScroll: true }); } },
  kirGeri: id => { const o = S.D.oyuncular[id]; if (geriCagir(S.D, S.kariyer, id)) { dunyaKaydet(); tost(TT(`${o.soyad || o.ad} kadroya döndü.`, `${o.soyad || o.ad} is back in the squad.`)); render(); } },
  hazOto: () => { if (HZ.hazOto(S)) { kariyerYaz(S.kariyer); render(); } },
  basinSec: v => { const [i, j] = v.split(':').map(Number); (UI.basinSecim ||= [])[i] = j; render(); },
  basinAsistan: () => { if (!UI.basin) return; UI.basinSecim = UI.basin.sorular.map(q => asistanCevap(q)); EYLEM.basinBitir(); },
  basinBitir: () => {
    const B = UI.basin; if (!B || UI.basinSonuc) return;
    const sec = B.sorular.map((q, i) => UI.basinSecim?.[i] ?? asistanCevap(q));
    UI.basinSonuc = basinUygula(S, B, sec);
    postaEkle(S.kariyer, { kat: 'basin', onem: 0, baslik: TT(`Basın toplantısı · ${B.tur === 'once' ? 'maç önü' : 'maç sonu'}`, `Press conference · ${B.tur === 'once' ? 'pre-match' : 'post-match'}`), metin: B.sorular.map((q, i) => `${CC(q.kim)}: “${CC(q.s)}”\n${TT('Siz', 'You')}: “${CC(q.c[sec[i]].y)}”`).join('\n\n') });
    okundu(S.kariyer, S.kariyer.posta[0].id);
    kariyerYaz(S.kariyer); render();
  },
  basinKapat: () => { const B = UI.basin; UI.basin = null; UI.basinSonuc = null; if (B?.tur === 'once' && yeniMacGunu()?.id === B.mac) git('maconu', null, false); else git('genel', null, false); },
  gorus: v => {
    const [pid, tur] = v.split(':'), sz = S.kariyer.sezon, sr = sz ? sure(sz, S.D, pid) : null;
    const oran = sr?.top ? Math.min(1, sr.n / sr.top) : 0.5;
    const r = gorus(S.kariyer, S.D, pid, tur, S.kariyer.gun || new Date().toISOString().slice(0, 10), oran);
    UI.gorusme = r ? { pid, ...r } : { pid, hata: 'Şu an görüşme yapılamıyor.' };
    if (r && !r.hata) cevapla(S.kariyer, p => p.ref?.oyuncu === pid);
    kariyerYaz(S.kariyer); render();
  },
  zihniyet: v => taktikDegis(T => ({ ...T, zihniyet: v })),
  milliKabul: v => {
    const kar = S.kariyer; if (!kar?.gun || kar.milli || kar.emekli) return;
    const t = MT.teklifler(S.D, kar, kar.itibar ?? 50, evUlke()).find(x => x.uy === v); if (!t?.acik) return;
    MT.goreveBasla(S, v, kar.gun);
    postaEkle(kar, { kat: 'milli', onem: 1, gun: kar.gun, baslik: TT(`🌍 ${MT.ulkeAd(v)} milli takımının başındasın`, `🌍 You are the new ${MT.ulkeAd(v)} manager`), metin: TT(`Federasyon başkanı: "Hoş geldiniz hocam. Milli aralarda takımın başına geçeceksiniz; kadroyu ister siz seçin, ister yardımcınız seçsin. Kulüp görevinizle birlikte yürütmenizde sakınca yok."`, `The federation president: "Welcome, boss. You will take charge in every international break; you can pick the squad yourself or let your assistant do it. You are free to keep your club job."`), eylem: { act: 'nav', v: 'millitakim', etiket: TT('🌍 Milli takım', '🌍 National team') } });
    kariyerYaz(kar); dunyaKaydet(); tost(`🌍 ${MT.ulkeAd(v)}`); render();
  },
  milliIstifa: () => { if (!S.kariyer?.milli) return; UI.modal = { tip: 'onay', baslik: TT('Milli takım görevini bırak?', 'Leave the national team job?'), metin: TT(`${MT.ulkeAd(S.kariyer.milli.uy)} milli takımındaki görevin sona erer. Kulüp görevin (varsa) sürer.`, `Your time as ${MT.ulkeAd(S.kariyer.milli.uy)} manager ends. Your club job (if any) continues.`), tamam: TT('Görevi bırak', 'Resign'), tehlike: true, is: 'milliIstifa' }; render(); },
  milliKadro: v => { if (!MT.kadroDegis(S, v)) tost(TT('Kadro en çok 26 kişi · yenisini eklemek için önce birini çıkar', 'The squad is limited to 26 · remove a player first to add another')); kariyerYaz(S.kariyer); render(); },
  milliOto: () => { const m = S.kariyer?.milli; if (!m) return; m.oto = !m.oto; if (m.oto) MT.kadroKur(S); kariyerYaz(S.kariyer); render(); },
  milliDiz: v => { const m = S.kariyer?.milli; if (!m) return; m.taktik = { ...m.taktik, dizilis: v || null }; kariyerYaz(S.kariyer); render(); },
  milliZih: v => { const m = S.kariyer?.milli; if (!m) return; m.taktik = { ...m.taktik, zihniyet: v }; kariyerYaz(S.kariyer); render(); },
  milliPres: v => { const m = S.kariyer?.milli; if (!m) return; m.taktik = { ...m.taktik, pres: v }; kariyerYaz(S.kariyer); render(); },
  milliMac: v => {
    const kar = S.kariyer, x = kar?.milli && MT.bekleyen(S, sezonBittiMi()); if (!x) return;
    const bitince = (sonuc, benIdx) => {
      const uy = kar.milli.uy, not = MT.sonucIsle(S, x, sonuc, benIdx, m => postaEkle(kar, { ...m, gun: kar.gun }));
      UI.bildirim = `${MT.ulkeAd(uy)} ${x.s[0]}-${x.s[1]} ${MT.ulkeAd(x.rak)}${x.uz?.pen ? ` (${TT('pen', 'pens')} ${x.uz.pen[0]}-${x.uz.pen[1]})` : ''}${not ? ' · ' + not : ''}`;
      kariyerYaz(kar); dunyaKaydet(); git('millitakim', null, false, false);
    };
    if (v === 'hizli') { const { sonuc, benIdx } = MT.hizliOyna(S, x); bitince(sonuc, benIdx); return; }
    const H = MT.macHazirla(S, x);
    macAc({ kok: macKok, ev: H.ev, dep: H.dep, evXI: H.takimlar[0].xi, depXI: H.takimlar[1].xi, takimlar: H.takimlar, yonetici: H.benIdx, mod: 'izle', benim: H.benIdx, uzatmaFark: H.uzatmaFark, bitince: s => bitince(s, H.benIdx), cikis: () => render(), gorunum: UI.kkKlasik ? 'klasik' : gorunumOku(), dil: DIL.kod });
  },
  talimat: v => { const [pid, k, d] = v.split(':'); taktikDegis(T => talimatAyarla(T, pid, k, +d)); },
  rol: v => { const [pid, k] = v.split(':'); taktikDegis(T => rolAyarla(T, pid, k)); },
  oturmaAc: () => { const o = oturmaAl(S.kariyer, macTaktigi(S.kariyer, taktikAl(), null)); if (o.kapali) delete o.kapali; else o.kapali = 1; S.kariyer.degisti = true; kariyerYaz(S.kariyer); render(); },
  planAc: () => { planYaz(S.kariyer, taktikAl(), 'acik'); S.kariyer.degisti = true; kariyerYaz(S.kariyer); render(); },
  degAc: v => { planYaz(S.kariyer, taktikAl(), 'deg:' + (v || 'acik')); S.kariyer.degisti = true; kariyerYaz(S.kariyer); render(); },
  planAl2: () => { planYaz(S.kariyer, taktikAl(), 'iki', taktikOzu(macTaktigi(S.kariyer, taktikAl(), null))); S.kariyer.degisti = true; kariyerYaz(S.kariyer); render(); tost(TT('Şimdiki taktiğin ikinci taktik olarak kaydedildi', 'Your current tactic is saved as tactic 2')); },
  planDegis: () => {                                           // iki taktik yer değiştirir; kadroyu yardımcı yeni dizilişe göre kurar
    const T0 = macTaktigi(S.kariyer, taktikAl(), null), iki = planAl(S.kariyer, T0).iki; planYaz(S.kariyer, T0, 'iki', taktikOzu(T0));
    if (iki.dizilis !== T0.dizilis) EYLEM.dizilis(iki.dizilis); taktikDegis(T => ({ ...T, zihniyet: iki.zihniyet, pres: iki.pres, oyun: iki.oyun }));
    tost(TT(`İkinci taktiğe geçtin: ${iki.dizilis}`, `You switched to tactic 2: ${CC(iki.dizilis)}`)); },
  oyunTal: v => { const [k, d] = v.split(':'); taktikDegis(T => oyunAyarla(T, k, +d, oyunOner(siradakiFark(S.D, S.kariyer)))); },
  ozelTal: v => { const [id, k] = v.split(':'); taktikDegis(T => ozelAyarla(T, id, k)); },
  pres: v => taktikDegis(T => ({ ...T, pres: v })),
  dtTip: v => { UI.dtTip = v; render(); },
  biletSec: v => { if (!S.kariyer) return; S.kariyer.bilet = v === 'normal' ? undefined : v; kariyerYaz(S.kariyer); render(); },   // G132
  dtBolge: v => dtAyarla(P => ({ ...P, bolge: v })),
  dtTercih: v => dtAyarla(P => ({ ...P, tercih: v, ...(v === 'orta' && !P.bolge ? { bolge: 'nokta' } : {}) })),
  dtKosu: v => dtAyarla(P => ({ ...P, kosu: v })),
  dtSifirla: v => taktikDegis(T => { const d = { ...(T.duran || {}) }; delete d[v]; return { ...T, duran: Object.keys(d).length ? d : null }; }),
  mac: v => {
    const D = S.D; if (!S.kariyer) return; if (zorlukBekler()) { render(); return; }
    if (v.includes('@') && sonUyari(S.kariyer) && zorunluBekleyen(S.kariyer).some(p => p.eylem?.act === 'uyariOkudum')) { EYLEM.devam(); return; }   // son uyarı okunmadan maça da çıkılmaz
    let [mod, hedef] = v.split(':'); const sz = S.kariyer.sezon;
    if (mod === 'oyna') mod = 'izle';                          // Kaptan Mecit modu ayrı oyun oldu: eski kısayol/kayıtlar izlemeye gider
    let fikstur = null, evId, depId, haz = null;
    if (hedef?.startsWith('@')) {                              // sezon maçı
      fikstur = sz?.maclar.find(m => m.id === hedef.slice(1));
      if (!fikstur || fikstur.s || !SZ.oynanabilir(sz, fikstur)) return;
      if (!macGunuMu(fikstur)) { UI.bildirim = `Maç günü henüz gelmedi (${gunYazi(gunAl(fikstur.zaman))}). Devam ile o güne ilerle.`; git('genel'); return; }
      evId = fikstur.ev; depId = fikstur.dep;
    } else if (hedef?.startsWith('#')) {                       // sezon öncesi hazırlık maçı
      haz = HZ.hazBugun(S.kariyer, HZ.hazirlikAl(S)); if (!haz || haz.id !== hedef.slice(1) || !D.kulupler[haz.rak]) return;
      if (HZ.hazKadro(D, S.kariyer).length < 11) { tost(TT('Sahaya çıkacak 11 sağlam oyuncu yok. Devam dersen maç iptal edilir.', 'You do not have 11 fit players. Continue and the match will be called off.')); return; }
      [evId, depId] = haz.ev ? [S.kariyer.kulup, haz.rak] : [haz.rak, S.kariyer.kulup];
    } else {                                                   // hazırlık maçı
      const r = hedef || UI.rakip || rastgeleRakip();
      if (!D.kulupler[r] || r === S.kariyer.kulup) return;
      evId = S.kariyer.kulup; depId = r;
    }
    kkIsaret({ adim: 'hazirlik' });                          // kara kutu: maç hazırlanıyor, maç ekranı açılana kadar (iOS bu arada kapatırsa görülsün)
    const benEv = evId === S.kariyer.kulup, ben = D.kulupler[S.kariyer.kulup], rakip = D.kulupler[benEv ? depId : evId];
    kadroHazirla(D, rakip);                                   // 2. lig ya da yabancı rakip: kadrosu ilk karşılaşmada oluşur
    SZ.rakipHazirla(D, S.kariyer, rakip.id, fikstur?.zaman);      // Gerçekçi: ilk 11 ve yedekler; motor kondisyonu oyuncudan okur
    yarismaGeri(null);
    if (fikstur && UEFA_KUPA.has(fikstur.kupa)) {                // UEFA maçı: A/B listesi geçerli (yabancı sınırı yok); listede olmayan oynayamaz
      const asama = uefaAsama(D, (fikstur.zaman || '').slice(0, 10));
      for (const K of [ben, rakip]) { const x = uefaBildir(D, K, { asama }); if (x?.B && K === ben) postaEkle(S.kariyer, bildirimPostasi(D, K, x)); }
      yarismaAyarla(D, fikstur.kupa);
      const t0 = taktikAl(); if ([...t0.ilk11, ...(t0.yedek || [])].some(id => id && oynayamaz(D.oyuncular[id]))) { EYLEM.asistanSessiz(); UI.bildirim = '📋 Avrupa kupası listesinde olmayan oyuncular kadrodan çıkarıldı; yardımcı antrenör kadroyu yeniden kurdu.'; }
    }
    if (S.kariyer.otoKadro && fikstur && !S.kariyer.taktikElle) EYLEM.asistanSessiz();   // yardımcı antrenör maç günü kadroyu kurar (form, kondisyon, moral)
    let benT = macTaktigi(S.kariyer, taktikAl(), fikstur?.id);
    if (fikstur && S.kariyer.ayar?.hepsi && !S.kariyer.taktikElle) { const t = temkinliTaktik(benT, kulupGucu(D, S.kariyer.kulup, true) - kulupGucu(D, rakip.id, true)); if (t !== benT) { benT = t; UI.bildirim = TT('📋 Yardımcın güçlü rakibe karşı takımı savunmada başlattı.', '📋 Your assistant started the team on the defensive against a stronger side.'); } }
    const rakT = hocaTaktik(D, S.kariyer, rakip.id, rakipTaktik(D, rakip.id), kulupGucu(D, rakip.id, true) - kulupGucu(D, S.kariyer.kulup, true));
    const paket = t => { const xi = t.ilk11.map(id => D.oyuncular[id]); return { xi, dizilis: t.dizilis, yedek: t.yedek.map(id => D.oyuncular[id]), gorev: { kaptan: t.kaptan, penalti: t.penalti, korner: t.korner, serbest: t.serbest }, zihniyet: t.zihniyet, pres: t.pres, talimat: t.talimat || {}, rol: t.rol || {}, duran: t.duran || null, oyun: oyunAl(t, kulupGucu(D, rakip.id, true) - kulupGucu(D, S.kariyer.kulup, true)), ozel: t.ozel || {} }; };
    if (fikstur && S.kariyer.gun) { iliskiHazirla(S.kariyer, D); basinAsistanaBirak(fikstur, 'once'); }   // maç önü toplantısı yapılmadıysa yardımcı katılır
    const benP = { ...paket(benT), ...(S.kariyer.gun ? motorBonus(S.kariyer, D) : {}) };
    const rakP = { ...paket(rakT), ...(S.kariyer.gun ? rakipEk(D, S.kariyer, rakip.id, [...rakT.ilk11, ...rakT.yedek], fikstur || null) : {}), yardimci: rakip.ekip?.yardimci ?? 10 };
    { const k = SZ.rakipIlk11(S.kariyer, rakip.id, rakT.ilk11, fikstur?.zaman); if (k) rakP.kond = k; }   // Zorluk Rahat: eski hesap
    if (S.kariyer.gun) {                                       // taktik alışkanlığı (iki takım için) ve menajerin maç planı
      const T0 = macTaktigi(S.kariyer, taktikAl(), null), o = fikstur ? sahayaCik(S.kariyer, T0) : oturmaAl(S.kariyer, T0);
      benP.otur = oturmaMotor(o, T0); if (benP.otur) rakP.otur = oturmaMotor(rakipOturma(D, rakip.id, rakT, { hocaGun: hocaAl(D, S.kariyer, rakip.id)?.gun, gun: S.kariyer.gun }), rakT);
    }
    if (fikstur && S.kariyer.gun) rakP.onlem = onlemMotor(onlemAl(D, S.kariyer, rakip.id, benT, kulupGucu(D, rakip.id, true) - kulupGucu(D, S.kariyer.kulup, true)));   // rakip hoca oynanmış maçlarımızı izlemiş olabilir
    benP.deg = degMotor(S.kariyer);
    benP.plan = planMotor(S.kariyer, benT, kulupGucu(D, rakip.id, true) - kulupGucu(D, S.kariyer.kulup, true));
    const takimlar = evUygula(benEv ? [benP, rakP] : [rakP, benP], evAvantaj(D, S.kariyer, evId, fikstur));   // seyirci, stat ve iç saha formu
    const evK = D.kulupler[evId], depK = D.kulupler[depId], benIdx = benEv ? 0 : 1;
    const uzatmaFark = fikstur && sz ? uzatmaFarki(sz, fikstur) : null;   // eleme: eşitlikte uzatma (+1 değişiklik) ve penaltı oynanır
    const bitince = sonuc => {                                 // sonuc.skor ev-deplasman sırasıyla
      UI.macBitti = Date.now();                                // kara kutu: sonucun kaydı da izlenir
      yarismaGeri(null);                                       // Avrupa kupası listesi yalnız bu maç için
      if (S.kariyer.konusma) S.kariyer.konusma = null;          // takım konuşması yalnız bu maç için
      if (fikstur || haz || !S.kariyer.gun) kondIsle(sonuc, benIdx, fikstur);   // gün gün takvimde hazırlık maçı zaman geçirmez, yormaz
      if (fikstur) {                                           // sakatlıklar ve oynanan maçlar
        const zaman = fikstur.zaman, r = rng((hash(fikstur.id) ^ 0x5a1) >>> 0), kul = [evK, depK];
        if (sonuc.sakatlar) for (const [t, id] of sonuc.sakatlar) { const o = D.oyuncular[id]; if (o) sakatla(D, o, sakatlikUret(o, r, kul[t], zaman)); }
        else for (const K of kul) { const x = simMac(D, K.id, zaman, r); if (K.id === S.kariyer.kulup) sonuc.sakatlar = x.sakat.map(o => [benIdx, o.id]); }   // 🎮 Kaptan Mecit maçı: sakatlık sonradan
        const yeniSakat = (sonuc.sakatlar || []).map(([t, id]) => D.oyuncular[id]).filter(o => o?.kulup === S.kariyer.kulup);
        if (yeniSakat.length) UI.bildirim = `🩹 Sağlık ekibi: ${yeniSakat.map(o => `${o.soyad} (${o.sakat.tur}, ${donusYazi(o.sakat)})`).join(', ')}.`;
        if (sz) for (const t of [0, 1]) macSay(sz, D, t === benIdx ? S.kariyer.kulup : null, (sonuc.kond || []).filter(x => x[0] === t).map(x => x[1]));
      }
      const kayit = { rakip: rakip.id, ev: benEv, mod, skor: benEv ? sonuc.skor : [sonuc.skor[1], sonuc.skor[0]], goller: (sonuc.goller || []).map(g => ({ ...g, t: g.t === benIdx ? 0 : 1 })), sut: sonuc.sut, topla: sonuc.topla, tarih: new Date().toISOString(), macId: fikstur?.id };
      if (fikstur && S.kariyer.gun) izYaz(S.kariyer, benT, kulupGucu(D, rakip.id, true) - kulupGucu(D, S.kariyer.kulup, true), sonuc.bolge?.[benIdx]);
      if (fikstur) kartIsle(D, sonuc, benIdx, fikstur, [evK, depK]);
      if (fikstur) for (const [t, id, n] of sonuc.notlar || []) { if (t !== benIdx || !n) continue; const o = D.oyuncular[id]; if (o) o.form = [...(o.form || []), n].slice(-6); }   // form grafiği: son maç notları
      if (fikstur && sonuc.uz) fikstur.uz = { ...sonuc.uz };   // uzatma/penaltı sahada oynandı: simülasyon yerine bu sonuç
      if (fikstur) { const fm = sz.maclar.find(x => x.id === fikstur.id); if (fm) fm.rap = SZ.raporKur(sonuc); }   // fikstürden açılan maç raporu
      if (fikstur) SZ.sonucIsle(sz, D, fikstur.id, sonuc.skor, (sonuc.goller || []).map(g => ({ t: g.t, dk: g.dk, ek: g.ek, ad: g.ad, id: g.id ?? null, aid: g.aid ?? null, asist: g.asist ?? null, ...(g.penalti ? { pen: 1 } : {}) })));
      else S.kariyer.maclar = [...(S.kariyer.maclar || []), kayit].slice(-30);
      if (haz) {                                               // hazırlık maçı: maç temposu, moral ve sakatlıklar
        const r = rng((hash(haz.id) ^ 0x5a1) >>> 0), oyn = (sonuc.kond || []).filter(x => x[0] === benIdx).map(x => x[1]), sakat = (sonuc.sakatlar || []).filter(([t]) => t === benIdx).map(([, id]) => D.oyuncular[id]).filter(Boolean);
        for (const o of sakat) sakatla(D, o, sakatlikUret(o, r, ben, haz.gun));
        HZ.hazIsle(S, haz, kayit.skor, oyn.length ? oyn : benT.ilk11, (sonuc.goller || []).filter(g => g.t === benIdx && g.id).map(g => g.id));
        UI.bildirim = TT(`Hazırlık maçı bitti: ${kayit.skor.join('-')}. Oynayanlar maç temposu kazandı.`, `Friendly over: ${kayit.skor.join('-')}. Those who played gained sharpness.`) + (sakat.length ? ` 🩹 ${sakat.map(o => o.soyad).join(', ')}` : '');
      }
      if (fikstur && S.kariyer.gun) {                          // gelen kutusu, yönetim/taraftar/moral, taraftar köşesi
        const oynayan = (sonuc.kond || []).filter(x => x[0] === benIdx).map(x => x[1]);
        const yeniSakatlar = (sonuc.sakatlar || []).map(([, id]) => D.oyuncular[id]).filter(Boolean);
        macSonrasi(S, fikstur, sonuc, { ilk11: benT.ilk11.slice(), oynayan: oynayan.length ? oynayan : benT.ilk11.slice(), sakatlar: yeniSakatlar });
      }
      dunyaKaydet();
      UI.sonMac = kayit;
      if (fikstur?.kupa && fikstur.asama !== 'lig') {               // kupa eşleşmesi bitti mi: uzatma, penaltı, tur
        const ayni = sz.maclar.filter(x => x.kupa === fikstur.kupa && x.esle === fikstur.esle);
        if (ayni.every(x => x.s)) {
          const son = ayni.find(x => x.uz) || fikstur, w = eslesmeSonuc(sz, D, fikstur.kupa, fikstur.esle, rng(hash(fikstur.id)));
          const uz = son.uz ? (son.uz.pen ? ` Uzatmalar sonunda ${son.uz.toplam[0]}-${son.uz.toplam[1]}, penaltılar ${son.uz.pen[0]}-${son.uz.pen[1]}.` : ` Uzatmalarda ${son.uz.toplam[0]}-${son.uz.toplam[1]}.`) : '';
          const ad = `${kupaBilgi(fikstur.kupa).ad} ${asamaAdi(fikstur)}`;
          UI.bildirim = (fikstur.asama === 'final' ? (w === S.kariyer.kulup ? `🏆 ${kupaBilgi(fikstur.kupa).ad} şampiyonuyuz!` : `${kupaBilgi(fikstur.kupa).ad} finalini kaybettik.`) : w === S.kariyer.kulup ? `✅ ${ad}: tur atladık!` : `❌ ${ad}: elendik.`) + uz + (UI.bildirim ? ' ' + UI.bildirim : '');
          SZ.ilerle(sz, D, fikstur.zaman); dunyaKaydet();
        }
      }
      if (fikstur && kisGerekli(sz) && !S.kariyer.gun) { const b = UI.bildirim; kisPenceresi(); if (b) UI.bildirim = b + ' ' + UI.bildirim; }
      if (fikstur && S.kariyer.gun) {                          // maç sonu basın toplantısı
        const skorBen = benEv ? sonuc.skor : [sonuc.skor[1], sonuc.skor[0]];
        const golcu = (sonuc.goller || []).filter(g => g.t === benIdx && g.id).map(g => D.oyuncular[g.id]?.soyad).filter(Boolean)[0];
        if (basinBen(fikstur)) { basinAc(fikstur, 'sonra', { skorBen, skor: `${skorBen[0]}-${skorBen[1]}`, golcu }); kariyerYaz(S.kariyer); return; }
        basinAsistanaBirak(fikstur, 'sonra', { skorBen, golcu });
      }
      puanBak(fikstur, sonuc, benEv);
      git('genel', null, false);
    };
    const hava = macHavasi(D, fikstur, evId, depId, S.kariyer.gun);              // G131: tarih, ülke ve maça göre (aynı maç hep aynı hava)
    if (mod === 'hizli') {                                     // ekransız: aynı motor, sonuç anında
      const M = motorKur({ takimlar, uzatmaFark, hava }); M.menajer = benIdx; M.asistanTaktik[benIdx] = otoTaktikTercihi(); M.adlar(evK.kisa, depK.kisa); M.baslat(0); M.sonucaGit(); bitince(M.sonuc()); kkIsaret({ adim: null }); return;
    }
    macAc({ kok: macKok, ev: evK, dep: depK, evXI: takimlar[0].xi, depXI: takimlar[1].xi, takimlar, yonetici: benIdx, mod, benim: benIdx, uzatmaFark, hava, basSaat: +String(fikstur?.zaman || '').slice(11, 13) || 20, bitince, cikis: () => render(), gorunum: UI.kkKlasik ? 'klasik' : gorunumOku(), dil: DIL.kod, canli: canliTabloHazirla(sz, D, fikstur), moral: id => moralAl(S.kariyer, id) });
  },
};
/* Maç içi canlı puan durumu (FM2010): lig maçında aynı günün öbür maçları maç başlarken oynatılır (gün bitince zaten
   oynanacaklardı; sonuçları kayda geçer), skorları gol dakikalarıyla maçın saatine göre tabloya işlenir. Kupa maçında yok. */
function canliTabloHazirla(sz, D, f) {
  try {
    if (!sz || !f || f.kupa || !S.kariyer?.gun || !f.zaman) return null;
    const lig = D.kulupler[f.ev]?.lig; if (!lig || D.kulupler[f.dep]?.lig !== lig) return null;
    const gun = gunAl(f.zaman);
    SZ.ilerle(sz, D, gun + 'T23:59:59Z');
    const ids = new Set((sz.ligler?.[lig]) || sz.kulupler); if (!ids.has(f.ev) || !ids.has(f.dep)) return null;
    const lm = sz.maclar.filter(m => !m.kupa && m.s && m.id !== f.id && ids.has(m.ev) && ids.has(m.dep) && m.zaman);
    return {
      ids: [...ids], ben: S.kariyer.kulup, ev: f.ev, dep: f.dep, ad: id => D.kulupler[id]?.kisa || D.kulupler[id]?.ad || id,
      once: lm.filter(m => gunAl(m.zaman) < gun).map(m => [m.ev, m.dep, m.s[0], m.s[1]]),
      bugun: lm.filter(m => gunAl(m.zaman) === gun).map(m => ({ ev: m.ev, dep: m.dep, s: m.s, g: (m.goller || []).map(x => [x.t, x.dk]) })),
    };
  } catch (e) { return null; }
}
app.addEventListener('click', e => {
  MS.kapat();
  if (MS.basliktanSirala(e, UI, render)) return;
  /* kulüp adı nerede görünürse görünsün kulüp sayfasını açar; düğmenin içindeki ad düğmeye aittir */
  const kl = !UI.modal && S.kariyer && e.target.closest('.tchip[data-kl]'), kend = kl && e.target.closest('[data-act]');
  if (kl && S.D.kulupler[kl.dataset.kl] && (!kend || kend.tagName === 'TR') && !(UI.ekran === 'kulup' && UI.p === kl.dataset.kl)) { UI.menu = null; EYLEM.kulup(kl.dataset.kl); return; }
  const el = e.target.closest('[data-act]');
  if (!el) { if (UI.menu && !e.target.closest('.ddm')) { UI.menu = null; render(); } return; }
  if (el.disabled) return;
  const act = el.dataset.act, v = el.dataset.v;
  if (GD.eylem(act, v)) { render(); return; }
  if (UI.menu && act !== 'menu') UI.menu = null;
  if (act === 'mac' && UI.modal?.tip === 'macsec') UI.modal = null;
  EYLEM[act]?.(v);
});
let araZaman = null;
app.addEventListener('input', e => {
  if (e.target.id === 'araKutu') { UI.araQ = e.target.value; clearTimeout(araZaman); araZaman = setTimeout(() => { const k = document.getElementById('araSonuc'); if (k && S.D) k.innerHTML = araSonuc(S, UI.araQ); }, 140); return; }
});
app.addEventListener('change', e => {
  const f = e.target.dataset?.scf, g = e.target.dataset?.scg, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  const tf = e.target.dataset?.tef, to = e.target.dataset?.teo;
  if (tf) { (UI.teF ||= {})[tf] = v; render(); return; }
  if (to) { const [tur, hedef] = String(v).split(':'); if (TE.odakDegis(S, to, { tur, hedef, ad: tur === 'ulke' ? MT.ulkeAd(hedef) : undefined })) { UI.bildirim = 'Scoutun pazarı değişti; pazartesiden itibaren yeni pazarından rapor yazacak.'; kariyerYaz(S.kariyer); dunyaKaydet?.(); } render(); return; }
  if (f) { (UI.scF ||= {})[f] = v; UI.scN = 60; render(); } else if (g) { (UI.scG ||= {})[g] = v; if (g === 'tur') UI.scG.hedef = ''; render(); }
});
app.addEventListener('change', e => { const id = e.target.dataset?.prog, o = id && S.D?.oyuncular[id]; if (o && o.kulup === S.kariyer?.kulup && progYaz(o, e.target.value)) { dunyaKaydet(); render(); app.querySelector(`[data-prog="${id}"]`)?.focus({ preventScroll: true }); } });   // kişisel antrenman programı
app.addEventListener('change', e => { const id = e.target.dataset?.alis, o = id && S.D?.oyuncular[id]; if (o && o.kulup === S.kariyer?.kulup && alisOgret(o, e.target.value)) { dunyaKaydet(); render(); app.querySelector(`[data-alis="${id}"]`)?.focus({ preventScroll: true }); } });   // alışkanlık çalışması
app.addEventListener('change', e => { if (e.target.dataset?.yol === 'takim') { UI.yolTakim = e.target.value; render(); } });   // 1923 Yolu: kulüp seçimi
app.addEventListener('change', e => { const a = e.target.dataset?.mp; if (!a || !S.kariyer) return; planYaz(S.kariyer, taktikAl(), a, e.target.value); S.kariyer.degisti = true; kariyerYaz(S.kariyer); render(); app.querySelector(`[data-mp="${a}"]`)?.focus({ preventScroll: true }); });   // maç planı
app.addEventListener('change', e => { const a = e.target.dataset?.pzf; if (!a) return;   // oyuncu bul süzgeci: seçince hemen süzer
  const F = UI.pzF ||= {}, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value, m = a.match(/^oz(\d)([kv])$/);
  if (m) { const x = ((F.oz ||= [])[m[1]] ||= ['', '']); x[m[2] === 'k' ? 0 : 1] = v; if (m[2] === 'k' && v && !x[1]) x[1] = '13'; for (let i = 0; i < 3; i++) F.oz[i] ||= ['', '']; } else F[a] = v;
  UI.pzN = 50; render(); app.querySelector(`[data-pzf="${a}"]`)?.focus({ preventScroll: true }); });
app.addEventListener('change', e => { const a = e.target.dataset?.araf; if (!a) return; (UI.araF ||= {})[a] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; });
app.addEventListener('input', e => { if (e.target.id === 'menajerAd') { UI.menajerAd = e.target.value; if (UI.adUyari && e.target.value.trim()) { UI.adUyari = false; e.target.closest('.alan')?.classList.remove('hata'); e.target.parentElement.querySelector('.ad-uyari')?.remove(); } } });
/* bozuk dosyada tarayıcının kendi İngilizce hatası ("Unexpected token…") yerine ne yapılacağını söyleyen yazı gösterilir */
const hataYazi = err => (err instanceof SyntaxError || err instanceof TypeError ? '' : err?.message);
function kmPaketiEkle(metin) {   // G17: Kaptan Mecit paketi → cbm-paket, dünyaya uygula
  try { const c = PK.kmdenCevir(metin, S.D); const p = PK.paketEkle(c.paket); PK.uygula(S.D, [p]); dunyaKaydet();
    tost(`📦 Kaptan Mecit paketi eklendi · ${c.kulup} kulüp, ${c.oyuncu} oyuncu, ${c.lig} lig${c.atlanan ? ` · eşleşmeyen ${c.atlanan}` : ''}`); }
  catch (err) { UI.modal = { tip: 'bilgi', baslik: 'Paket açılamadı', metin: hataYazi(err) || 'Bu metin okunamadı. Kaptan Mecit → Düzenle → Paket ver ile metni yeniden kopyalayıp eksiksiz yapıştır.' }; }
  render();
}
app.addEventListener('change', async e => {
  if (e.target.id !== 'paketDosya' || !e.target.files?.[0]) return;
  try { const metin = await e.target.files[0].text();
    if (metin.includes(PK.KM_BAS)) { kmPaketiEkle(metin); return; }   // G17: Kaptan Mecit paketi (KMPAKET1)
    const p = PK.paketEkle(JSON.parse(metin)); const n = PK.uygula(S.D, [p]); dunyaKaydet(); tost(`📦 ${p.ad} eklendi · ${n.o} oyuncu, ${n.k} kulüp`); }
  catch (err) { UI.modal = { tip: 'bilgi', baslik: 'Paket açılamadı', metin: hataYazi(err) || 'Bu dosya okunamadı. Paketi Editör → Paketlerim → ⤓ ile yeniden indirip aç.' }; }
  render();
});
app.addEventListener('change', async e => {
  if (e.target.id !== 'kytDosya' || !e.target.files?.[0]) return;
  try {
    const y = await KY.dosyaOku(e.target.files[0]);
    const m = await KY.yuvaYaz({ ad: (y.meta?.ad || 'Kayıt') + ' (dosyadan)', tur: 'el' }, { kariyer: y.kariyer, dunya: y.dunya || null, kaynak: y.kaynak || null }, y.meta || {});
    if (m?.dolu) { UI.modal = { tip: 'bilgi', baslik: TT('Kayıt yuvaları dolu', 'Save slots full'), metin: TT(`${KY.YUVA_SAYI} yuvanın hepsi dolu. Kayıtlar ekranında birini sil, sonra dosyayı yeniden aç.`, `All ${KY.YUVA_SAYI} slots are full. Delete one on the Saves screen, then open the file again.`) }; render(); return; }
    await listeTazele(); if (m) tost('📂 Kayıt dosyası eklendi · ' + m.ad); else UI.modal = yuklenemedi(TT('Kayıt eklenemedi', 'Save not added')); render();
  } catch (err) { UI.modal = { tip: 'bilgi', baslik: 'Dosya açılamadı', metin: hataYazi(err) || 'Bu dosya okunamadı. Kayıtlar ekranındaki ⤓ ile yeniden indirip aç.' }; render(); }
});
app.addEventListener('change', e => { if (e.target.id === 'yeniMilli') UI.yeniMilli = e.target.value; if (e.target.id === 'rakip') UI.rakip = e.target.value; if (e.target.dataset.tkdz) { EYLEM.dizilis(e.target.value); app.querySelector('[data-tkdz]')?.focus({ preventScroll: true }); } const g = e.target.dataset.tk; if (g) taktikDegis(T => ({ ...T, [g]: e.target.value, gorevElle: { ...T.gorevElle, [g]: true } })); if (e.target.dataset.dt === 'hedef') dtAyarla(P => ({ ...P, hedef: e.target.value || null })); });
app.addEventListener('keydown', e => { if (e.target.id === 'kytAd' && e.key === 'Enter') EYLEM.mdAdTamam(); if (e.target.id === 'ilkAd' && e.key === 'Enter') { e.preventDefault(); EYLEM.ilkKaydet(); } if (e.target.id === 'menajerAd' && e.key === 'Enter') EYLEM.baslat(); if (e.target.id === 'oyuncuAra' && e.key === 'Enter') EYLEM.ara(); });
app.addEventListener('contextmenu', e => MS.sagTik(e, app));
addEventListener('blur', () => MS.kapat());
document.addEventListener('keydown', e => {
  if (!UI.dilSoruldu) { if (e.key === 'Enter') { const b = app.querySelector('.dil-d .pri'); if (b) { e.preventDefault(); b.click(); } } return; }   // dil seçim ekranında başka kısayol yok
  const k = !UI.modal && !UI.menu && !macKok.childElementCount && MS.tus(e);
  if (k) {
    const btn = s => { const b = app.querySelector(s); return b && !b.disabled; };
    if (k.act === 'devam') { if (btn('.devam')) { e.preventDefault(); EYLEM.devam(); } return; }
    if (k.act === 'macaKadar') { if (btn('.macakadar')) EYLEM.macaKadar(); return; }
    if (k.act === 'navNo') { const m = MS.kenarMaddeleri(!!S.kariyer)[k.v - 1]; if (m) EYLEM.nav(m[0]); return; }
    if (k.act === 'araAc') e.preventDefault();   // tarayıcının kendi araması açılmasın
    EYLEM[k.act]?.(); return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (S.kariyer && !macKok.childElementCount) EYLEM.kaydet(); return; }
  if (e.key !== 'Escape') return; if (UI.modal) { tusKapat(); return; } if (UI.menu) UI.menu = null; else if (UI.slot != null || UI.tut) { UI.slot = null; UI.tut = null; } else return; render(); });
/* Oyun kolu (ortak çekirdek public/oyun-kolu.js): bütün ekranlar düğmelerden oluşur, kol onların arasında gezer. A basar, B geri, Start maçı duraklatır.
   Ekran yeniden çizilince odak aynı işin düğmesinde kalır; seçim kutusunda A sıradaki seçeneğe geçer. */
let kolSon = null;
document.addEventListener('focusin', e => { const b = e.target; if (b.classList?.contains('kol-odak')) kolSon = { act: b.dataset.act, m: b.dataset.m, k: b.dataset.k, v: b.dataset.v ?? b.dataset.kv }; });
document.addEventListener('click', e => { const s = e.target; if (e.isTrusted || s.tagName !== 'SELECT' || !s.classList.contains('kol-odak') || !s.options.length) return; let i = s.selectedIndex; do i = (i + 1) % s.options.length; while (s.options[i].disabled && i !== s.selectedIndex); s.selectedIndex = i; s.dispatchEvent(new Event('change', { bubbles: true })); });
window.OyunKolu?.kur({ menu: () => true, dil: () => DIL.kod,
  ilk: () => { const n = kolSon; return n && [...document.querySelectorAll('button,[data-act]')].find(b => b.dataset.act === n.act && b.dataset.m === n.m && b.dataset.k === n.k && (b.dataset.v ?? b.dataset.kv) === n.v && b.offsetParent) || macKok.querySelector('.ov:not([hidden]) .big,.devre:not([hidden]) .big') || app.querySelector('.devam'); },
  geriMenu: () => { if (macKok.childElementCount || UI.modal || UI.menu || UI.slot != null || UI.tut || !UI.dilSoruldu || !UI.gecmis.length) return false; EYLEM.geri(); return true; } });
/* Android geri tuşu (G158, Testers Community Ara 2026): oyunu sorusuz kapatmaz. MainActivity window.mrGeri() sorar (public/geri-tusu.js).
   Sıra: maçta mola · açık pencere/menü kapanır · ekran geçmişinde geri · kök ekranda çıkış sorusu (kaydedilmemiş ilerleme varsa önce kayıt). */
window.GeriTusu?.kur({
  geri: () => {
    if (macKok.childElementCount) { window.cbmMacGeri?.(); return true; }            // maçta: duraklat (maçtan geri tuşuyla çıkılmaz)
    if (UI.modal) { tusKapat(); return true; }                         // açık pencere (çıkış sorusu dahil) kapanır
    if (UI.menu || UI.slot != null || UI.tut) { UI.menu = null; UI.slot = null; UI.tut = null; render(); return true; }
    if (UI.gecmis.length) { EYLEM.geri(); return true; }
    if (S.kariyer?.degisti) {                                                          // kök ekran, kaydedilmemiş ilerleme: kaydet ya da kaydetmeden çık
      UI.modal = { tip: 'kaydetSor', cikisSor: true, metin: TT('Oyundan çıkmadan önce kaydetmek ister misin? Son kayıttan bu yana oynadıkların kaydedilmedi.', 'Save before exiting? What you played since the last save is not saved yet.'),
        kaydetYazi: TT('💾 Kaydet ve çık', '💾 Save and exit'), kaydetmedenYazi: TT('Kaydetmeden çık', 'Exit without saving'), sonra: () => { UI.modal = null; render(); window.MrAndroid?.cik(); } };
      render(); return true;
    }
    return false;                                                                       // ortak "Oyundan çıkılsın mı? Hayır / Evet"
  },
  kaydet: () => { try { sonEkranYaz(); bulutaYaz(true); } catch (e) { /* çıkışı engellemesin */ } },
});
/* otomatik devam: ayarlardaki aralıkla Devam'a basar. Yalnız genel bakışta ve Devam'ın kendi açtığı ekranlarda işler: oyuncunun eliyle açtığı
   her ekranda (yeni eklenenler dahil; liste yok, git() ekranı kimin açtığını yazar) durur, Devam'a basınca ya da genel bakışa dönünce baştan başlar.
   Maç günü, pencere, maç ve basın toplantısında da durur. */
function otoGoster(kalan) {                                 // Devam düğmesinde geri sayım: dolan çubuk + kalan saniye
  const pr = app.querySelector('.devam .oto-pr'), t = app.querySelector('.devam .oto-sn'); if (!pr || !t) return;
  const n = otoDevamOku();
  if (kalan == null) {
    pr.style.width = '0';
    const [uzun, kisa] = !OTO.hazir ? [TT('⏱ Otomatik: bir kez bas', '⏱ Auto: press once'), TT('⏱ Bir kez bas', '⏱ Press once')] : OTO.elle ? [TT('⏸\uFE0E Otomatik beklemede · Devam\'a bas', '⏸\uFE0E Auto paused · press Continue'), TT('⏸\uFE0E Beklemede', '⏸\uFE0E Paused')] : ['', ''];
    const iz = uzun + t.clientWidth; if (t.dataset.iz === iz && t.textContent) return;   // düğmeye sığan hâli yazılır
    t.textContent = uzun; t.title = uzun; if (t.scrollWidth > t.clientWidth) t.textContent = kisa; t.dataset.iz = iz; return;
  }
  pr.style.width = Math.min(100, 100 - kalan / (n * 1000) * 100).toFixed(1) + '%';
  t.textContent = TT(`⏱ ${Math.ceil(kalan / 1000)} sn`, `⏱ ${Math.ceil(kalan / 1000)} s`);
}
for (const o of ['pointerdown', 'click', 'touchmove', 'wheel', 'keydown', 'input']) addEventListener(o, () => { OTO.son = Date.now(); }, { capture: true, passive: true });   // oyuncu ekrana dokunuyorsa sayaç baştan
setInterval(() => {
  const n = otoDevamOku(); const bekle = () => { OTO.son = Date.now(); otoGoster(null); };
  if (document.hidden || !OTO.hazir || ['menu', 'yeni', 'hakkinda'].includes(UI.ekran)) return bekle();   // G128: gizliyken otomatik devam sayacı işlemez
  if (!n || OTO.dur || OTO.elle || !S.kariyer?.sezon || UI.modal || UI.menu || macKok.childElementCount || ilerliyor) return bekle();
  if (['basin', 'sezonsonu', 'maconu', 'kayitlar', 'ayarlar', 'editor'].includes(UI.ekran) || document.visibilityState === 'hidden') return bekle();   // akış açsa da oyuncunun kararını bekleyen ekranlar
  if (document.activeElement?.closest?.('input, textarea, select')) return bekle();
  if (zorunluBekleyen(S.kariyer).length) return bekle();
  const d = gunDurumu(S); if (!d || d.tip === 'sezonsonu') return bekle();
  const gecen = Date.now() - OTO.son;
  if (gecen >= n * 1000) { OTO.son = Date.now(); EYLEM.devam(); } else otoGoster(n * 1000 - gecen);
}, 250);
setInterval(() => { const c = app.querySelector('.clk'), b = app.querySelector('.bigclk'); if (c) c.textContent = saat(); if (b) b.textContent = saat(); }, 15000);

if (TAM.mobil() && !TAM.tamMi()) setTimeout(() => TAM.geriYukle().then(ok => { if (ok) render(); }), 2500);   // başka cihazda / yeniden kurulumda alınmışsa
dilBaslat();
app.innerHTML = '<div class="yukleniyor">Champion Battle yükleniyor…</div>';
kariyerAc().catch(e => { console.error(e); S.kariyer = null; S.D = null; UI.acilmadi = true; }).finally(async () => {
  await GV.cihazdakiniOku();
  if (!S.D) S.D = dunyaUret(20261023, GV.enGuncel());   // menüde gösterilecek bir dünya hazır dursun
  await listeTazele(); await kopukSor();
  { const son = sonEkranOku();   // yeniden yüklenme (çökme ya da bellek) son 15 dakikadaysa ve kariyer açıktaysa menü ve dil sorusu atlanır, kariyere dönülür
    /* yalnız aynı oturumda yeniden yüklenmede (iPhone bellek yüzünden sayfayı yenilerse) atlanır; uygulama yeniden açılınca, güncellemeden sonra da dil ve görünüm her zaman sorulur (Emre'nin kuralı) */
    let ayniOturum = false; try { ayniOturum = sessionStorage.getItem('cbm4.oturum') === '1'; sessionStorage.setItem('cbm4.oturum', '1'); } catch (e) { /* depo kapalı */ }
    if (ayniOturum && S.kariyer && son && !['menu', 'yeni', 'hakkinda'].includes(son.e) && Date.now() - son.t < 15 * 60e3 && dilSecildi()) {
      EYLEM.dilSec(DIL.kod); UI.gorunumSoruldu = true; UI.ekran = 'genel'; UI.p = null;
      setTimeout(() => tost(TT('▶\uFE0E Kaldığın yerden devam', '▶\uFE0E Picking up where you left off')), 600); setTimeout(() => kesintiSor(), 1500); } }
  render();
  challengeTazele();
  transferTazele();
  /* haftalık güncel kadrolar: yeni veri geldiyse yeni kariyerler onunla kurulur (devam eden kariyer etkilenmez) */
  GV.internettenYenile().then(yeni => {
    if (!yeni) return;
    if (!S.kariyer) S.D = dunyaUret(20261023, GV.enGuncel());
    const oldu = yeniDunyaTazele();
    const t = GV.guncelTarih().split('-').reverse().join('.');
    tost(oldu ? TT(`📋 Kadrolar güncellendi (${t}) · yeni kariyerlerde geçerli`, `📋 Squads updated (${t}) · applies to new careers`)
      : TT('📋 Yeni kadrolar indi · bu kariyer ekrandaki kadroyla başlar', '📋 New squads are in · this career starts with the squads on screen'));
    if (!S.kariyer && !UI.modal && UI.ekran === 'menu') render();
  });
});
ekipGmAyarla(l => GM.oku(l));
/* 4.0 ilk açılış: yeni oyun olduğu ve 3.x kayıtlarının taşınmadığı bir kez söylenir */
function hosgeldin() { try { if (!localStorage.getItem('cbm4.hosgeldin40')) { localStorage.setItem('cbm4.hosgeldin40', '1'); setTimeout(() => { if (UI.modal) return; UI.modal = { tip: 'bilgi', baslik: 'Champion Battle Manager 4.0', metin: TT('Champion Battle Manager baştan yazıldı: 28 lig, gerçek fikstür ve sonuçlar, gün gün ilerleyen kariyer, sportif direktör, hakem ve VAR, maçı teknik alandan yönetme. Önceki sürümlerdeki kayıtlar ve modlar bu sürüme taşınmaz; yeni bir Serbest Sezon ya da Challenge başlat. İyi oyunlar!', 'Champion Battle Manager has been rebuilt from scratch: 28 leagues, real fixtures and results, a day-by-day career, a director of football, referees and VAR, and running the match from the touchline. Saves and modes from earlier versions do not carry over; start a new Free Season or Challenge. Enjoy!') }; render(); }, 600); } } catch (e) { /* depolama yok */ } }   // dil seçildikten sonra çağrılır: pencere seçilen dilde açılır
if (import.meta.env?.DEV) window.CBM = { S, UI, render, LIG_SIRASI };

// G152: Ayarlar › Grafik (Otomatik / Düşük / Orta / Yüksek) seçili dilde yazılır
window.GrafikAyar?.kur({ dil: () => DIL.kod, kendiliginden: false });
