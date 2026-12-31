/* UEFA Kulüp Lisansı ve Finansal Sürdürülebilirlik Talimatı (CLFSR 2025) — finansal fair play.
   Gerçek kurallar:
   - Kadro maliyeti kuralı: maaşlar + bonservis amortismanı + menajer ücretleri, gelirin ve oyuncu satış kârının toplamının
     %70'ini geçemez (2023/24 %90, 2024/25 %80, 2025/26'dan itibaren %70). Yalnız UEFA kupalarında oynayan kulüplere uygulanır.
   - Ceza ızgarası (CLFSR 2025 Ek L.4): aşımın tutarı üzerinden, banda ve 4 yıl içindeki kaçıncı ihlal olduğuna göre yüzde:
       0–10 puan: 1. %10–25, 2. %25–50, 3. %50–75, 4. %75–100 · 10–20 puan: 1. %25–50 … · 20–30: 1. %50–75 … · 30+: 1. %75–100
   - Futbol kazancı kuralı: 3 yıllık toplam zarar için kabul edilebilir sapma 5 milyon €, sahip sermayesiyle karşılanırsa
     60 milyon €; mali durumu sağlam kulüpte her yıl +10 milyon € (en çok 90 milyon €). Aşan kulüp CFCB ile 2–4 yıllık
     uzlaşma (settlement) imzalar: sabit ceza + hedefi tutturamazsa ödenecek koşullu ceza, gerekirse A listesi kısıtlaması.
   - Vadesi geçmiş borç kuralı: 30 Haziran, 30 Eylül, 31 Aralık'ta vadesi gelen borçlar 15 Temmuz, 15 Ekim, 15 Ocak'a kadar ödenir.
   Gerçek kararlar (ölçü için): Temmuz 2025 Chelsea 31 m€ (20 futbol kazancı + 11 kadro maliyeti; 60 m€ koşullu), Barcelona 15 m€,
   Lyon 12,5 m€, Aston Villa 11 m€. Temmuz 2026: kadro maliyeti Strasbourg 25+12 m€, Aston Villa 22,5+15 m€ (ikisine 2026-27
   kayıt kısıtlaması), Fenerbahçe 7 m€, Fiorentina 6 m€, Chelsea 3+2 m€; futbol kazancı Juventus 20+14 m€ (A listesi kısıtı),
   Newcastle 10+7 m€, Nice 2 m€, Santa Clara 1 m€, Partizan 0,2 m€, Astana 0,1 m€.
   Oyunda tahmin olan tek yer: başlangıç kadrolarının bonservis defter değeri bilinmediği için sıfır sayılır (satışın hepsi kâr). */
import { sezonHesap } from './finans.js';
import { uefadaMi } from './uefa.js';
import { T, paraYazi } from './metin.js';

export const KADRO_SINIR = 0.70, YURTICI_SINIR = 0.85;
const IZGARA = [[0.10, [0.175, 0.375, 0.625, 0.875]], [0.20, [0.375, 0.625, 0.875, 1]], [0.30, [0.625, 0.875, 1, 1]], [Infinity, [0.875, 1, 1, 1]]];   // bant ortası
const SAPMA_TABAN = 60e6, SAPMA_SAGLAM = 10e6, KADRO_TAVAN = 25e6;   // bugüne kadarki en yüksek sabit kadro maliyeti cezası: Strasbourg 25 m€ (2026)

/* bonservis defteri: alınan oyuncunun bedeli sözleşme yıllarına bölünür (gerçek muhasebe: doğrusal amortisman) */
export function defterKalan(o, sezon) {
  const d = o?.defter; if (!d) return 0;
  const gecen = Math.max(0, Math.min(d.yil, sezon - d.bas));
  return Math.round(d.bedel * (1 - gecen / d.yil));
}
export function defterYaz(o, ucret, sezon, bitis) {
  if (ucret > 0) o.defter = { bedel: ucret, bas: sezon, yil: Math.max(1, (bitis || sezon + 4) - sezon) };
  else delete o.defter;
}
export function amortisman(D, K, sezon = D.sezon) {
  let a = 0;
  for (const id of K.oyuncular) { const d = D.oyuncular[id]?.defter; if (d && sezon >= d.bas && sezon < d.bas + d.yil) a += d.bedel / d.yil; }
  return Math.round(a);
}

/* kulübün sezon hesabı FFP gözüyle */
export function ffpHesap(S, K) {
  const h = sezonHesap(S, K.id), il = Math.min(1, h.ilerleme || 0);
  const gelir = Math.round(h.gelir.bilet + h.gelir.yayin + (h.gelir.ticari || 0) + (h.tam || 0) * (1 - il) + h.gelir.odul);   // gerçekleşen + sezonun kalanında beklenen
  const satisKar = Math.round(K.satisKarSezon ?? h.gelir.satis ?? 0);
  const maas = Math.round(h.haftalik * 52 + h.gider.prim), amort = amortisman(S.D, K);
  const kadroMaliyet = maas + amort, payda = Math.max(1, gelir + Math.max(0, satisKar));
  return { gelir, satisKar, maas, amort, kadroMaliyet, oran: kadroMaliyet / payda, sonuc: gelir + satisKar - maas - amort - (h.gider.ceza || 0) };
}

/* bu alım sezon sonunda ceza doğurur mu? Kadro maliyeti sınırı (Avrupa'da oynamayan kulüpte yerel sınır) ya da üç yıllık zarar sınırı aşılıyorsa evet */
export function ffpCezaDogar(S, K, ucret, maas, yil) {
  const sz = S.kariyer?.sezon; if (!sz) return false;
  const h = ffpHesap(S, K), ek = maas * 52 + ucret / Math.max(1, yil), payda = Math.max(1, h.gelir + Math.max(0, h.satisKar));
  if ((h.kadroMaliyet + ek) / payda > (uefadaMi(sz, K.id) ? KADRO_SINIR : YURTICI_SINIR)) return true;
  const G = (K.ffp?.gecmis || []).filter(x => x.yil !== sz.yil).slice(-2);
  return G.length > 0 && -(G.reduce((s, x) => s + x.sonuc, 0) + h.sonuc - ek) > SAPMA_TABAN + SAPMA_SAGLAM * (G.length + 1);
}

const yuzde = x => `%${Math.round(x * 100)}`;

/* sezon sonu: UEFA'da oynayan her kulübü CFCB değerlendirir. Kullanıcının kulübüne ayrıntılı rapor, diğerleri için haber. */
export function ffpSezonSonu(S) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon; if (!sz) return;
  const kararlar = [];
  for (const K of Object.values(D.kulupler)) {
    if (K.hafif) continue;
    const F = K.ffp ||= { gecmis: [], ihlal: [] };
    let h; try { h = ffpHesap(S, K); } catch (e) { continue; }
    F.gecmis = [...F.gecmis.filter(x => x.yil !== sz.yil), { yil: sz.yil, sonuc: h.sonuc }].slice(-3);
    if (!uefadaMi(sz, K.id)) { delete F.kisit; delete F.tavan; F.limit = Math.round(YURTICI_SINIR * (h.gelir + Math.max(0, h.satisKar)) / 52); continue; }   // Avrupa dışı: Avrupa hedefiyle ve yerel kurallarla (PL kadro maliyeti %85, 2026-27) yük sınırda tutulur
    const k = { K, h, ceza: 0, kosullu: 0, kisit: false, neden: [] };
    // koşullu ceza: önceki karardaki şart tutmadıysa düşer
    if (F.kosullu && F.kosullu.sezon < sz.yil) { if (h.oran > KADRO_SINIR || F.uzlasma?.hedefTutmadi) { k.ceza += F.kosullu.tutar; k.neden.push('kosullu'); } delete F.kosullu; }
    // kadro maliyeti kuralı
    const asim = h.oran - KADRO_SINIR;
    if (asim > 0) {
      F.ihlal = [...F.ihlal.filter(y => y > sz.yil - 4), sz.yil];
      const kac = Math.min(4, F.ihlal.length), bant = IZGARA.find(b => asim <= b[0]);
      const tutar = Math.min(KADRO_TAVAN, Math.max(1e5, Math.round(asim * (h.gelir + Math.max(0, h.satisKar)) * bant[1][kac - 1] / 1e5) * 1e5));
      k.ceza += tutar; k.kadro = { asim, kac, tutar };
      if (asim > 0.20 || kac >= 2) k.kisit = true;
      F.kosullu = { sezon: sz.yil, tutar: Math.round(tutar * 0.6 / 1e5) * 1e5 };
    }
    // futbol kazancı kuralı (3 yıl)
    const toplam = F.gecmis.reduce((s, x) => s + x.sonuc, 0), saglam = (K.butce ?? 0) > 0;
    const sapma = SAPMA_TABAN + (saglam ? SAPMA_SAGLAM * F.gecmis.length : 0), fazla = -toplam - sapma;
    if (fazla > 0 && F.gecmis.length >= 2) {
      const sabit = Math.min(20e6, Math.max(1e5, Math.round(fazla * 0.2 / 1e5) * 1e5));
      k.ceza += sabit; k.kazanc = { fazla, sabit, sapma, yil: F.gecmis.length };
      F.uzlasma = { bas: sz.yil, bitis: sz.yil + (fazla > 100e6 ? 4 : 3), hedef: sapma };
      F.kosullu = { sezon: sz.yil, tutar: (F.kosullu?.tutar || 0) + Math.round(sabit * 0.7 / 1e5) * 1e5 };
      if (fazla > 100e6) k.kisit = true;
    } else if (F.uzlasma && sz.yil >= F.uzlasma.bitis) delete F.uzlasma;
    if (F.uzlasma) F.uzlasma.hedefTutmadi = fazla > 0 && sz.yil > F.uzlasma.bas;
    if (k.kisit) F.kisit = { sezon: sz.yil + 1 }; else delete F.kisit;
    // uzlaşma şartı: maaş yükü kuralın izin verdiği düzeye çekilir (yönetim maaş bütçesini sınırlar)
    F.limit = Math.round(KADRO_SINIR * (h.gelir + Math.max(0, h.satisKar)) / 52);   // Avrupa'da oynayan kulübün SD'si alımda bu sınırı gözetir
    if (asim > 0 || F.uzlasma) F.tavan = Math.max(0, F.limit - Math.round(h.amort / 52)); else delete F.tavan;
    if (k.ceza > 0) { F.odenecek = k.ceza; kararlar.push(k); }
    if (K.id === kar.kulup) kar.ffpRapor = { yil: sz.yil, h, kadro: k.kadro || null, kazanc: k.kazanc || null, ceza: k.ceza, kisit: k.kisit, kosullu: F.kosullu || null, kosulluDustu: k.neden.includes('kosullu'), toplam, sapma };
  }
  kar.ffpKararlar = kararlar.sort((a, b) => b.ceza - a.ceza).slice(0, 12).map(k => ({ kulup: k.K.id, ceza: k.ceza, kisit: k.kisit, tur: k.kadro && k.kazanc ? 'ikisi' : k.kadro ? 'kadro' : k.kazanc ? 'kazanc' : 'kosullu' }));
}

/* cezalar yeni sezonun hesabına gider ve bütçeden düşer; ihlalli kulübün maaş bütçesi uzlaşma şartına çekilir.
   Sezon sonu bütçe yenilendikten sonra çağrılır (yoksa ceza yeni bütçenin içinde kaybolur). */
export function ffpTahsil(D) {
  for (const K of Object.values(D.kulupler)) {
    delete K.ffpCeza; const F = K.ffp; if (!F) continue;
    if (F.odenecek) { K.butce -= F.odenecek; K.ffpCeza = F.odenecek; K.cezaSezon = (K.cezaSezon || 0) + F.odenecek; delete F.odenecek; }
    if (F.tavan != null && K.maasButcesi > F.tavan) { const maas = K.oyuncular.reduce((s, id) => s + (D.oyuncular[id]?.sozlesme?.maas || 0), 0); K.maasButcesi = Math.max(F.tavan, Math.round(maas * 0.95)); }
  }
}

/* yeni sezonda: kullanıcıya CFCB raporu ve Avrupa'daki kararlar */
export function ffpPostalari(S) {
  const D = S.D, kar = S.kariyer, out = [], R = kar.ffpRapor, L = kar.ffpKararlar;
  delete kar.ffpRapor; delete kar.ffpKararlar;
  if (R) {
    const h = R.h, sat = [];
    sat.push(T(`Kadro maliyeti oranı: ${yuzde(h.oran)} (sınır ${yuzde(KADRO_SINIR)})`, `Squad cost ratio: ${yuzde(h.oran)} (limit ${yuzde(KADRO_SINIR)})`));
    sat.push(T(`• Maaş ve primler: ${paraYazi(h.maas)}\n• Bonservis amortismanı: ${paraYazi(h.amort)}\n• Gelir: ${paraYazi(h.gelir)}\n• Oyuncu satış kârı: ${paraYazi(h.satisKar)}`,
      `• Wages and bonuses: ${paraYazi(h.maas)}\n• Transfer amortisation: ${paraYazi(h.amort)}\n• Revenue: ${paraYazi(h.gelir)}\n• Profit on player sales: ${paraYazi(h.satisKar)}`));
    sat.push(T(`Futbol kazancı (son ${D.kulupler[kar.kulup]?.ffp?.gecmis?.length || 1} sezon): ${paraYazi(R.toplam)} · kabul edilebilir zarar ${paraYazi(R.sapma)}`,
      `Football earnings (last ${D.kulupler[kar.kulup]?.ffp?.gecmis?.length || 1} seasons): ${paraYazi(R.toplam)} · acceptable deviation ${paraYazi(R.sapma)}`));
    if (R.kadro) sat.push(T(`⚖️ Kadro maliyeti kuralı ihlali: sınırı ${Math.round(R.kadro.asim * 100)} puan aştık (4 yıl içinde ${R.kadro.kac}. ihlal). Ceza: ${paraYazi(R.kadro.tutar)}.`,
      `⚖️ Squad cost rule breach: ${Math.round(R.kadro.asim * 100)} points over the limit (breach no. ${R.kadro.kac} in 4 years). Fine: ${paraYazi(R.kadro.tutar)}.`));
    if (R.kazanc) sat.push(T(`⚖️ Futbol kazancı kuralı: kabul edilebilir zararı ${paraYazi(R.kazanc.fazla)} aştık. CFCB ile uzlaşma imzalandı; sabit ceza ${paraYazi(R.kazanc.sabit)}.`,
      `⚖️ Football earnings rule: we exceeded the acceptable deviation by ${paraYazi(R.kazanc.fazla)}. A settlement was signed with the CFCB; fixed fine ${paraYazi(R.kazanc.sabit)}.`));
    if (R.kosulluDustu) sat.push(T('Önceki karardaki koşullar tutmadığı için koşullu ceza da tahsil edildi.', 'The conditional fine from the previous decision was also collected because its conditions were not met.'));
    if (R.kosullu) sat.push(T(`Koşullu ceza: ${paraYazi(R.kosullu.tutar)}. Bu sezon sınırın altına inersek ödemeyiz.`, `Conditional fine: ${paraYazi(R.kosullu.tutar)}. We will not pay it if we get under the limit this season.`));
    if (R.kisit) sat.push(T('🚫 Sportif tedbir: bu sezon yeni transferler Avrupa kupası A listesine yazılamaz.', '🚫 Sporting measure: new signings cannot be registered on the the European cup List A this season.'));
    const temiz = !R.ceza && !R.kisit;
    out.push({ kat: 'yonetim', onem: temiz ? 1 : 3, anahtar: `ffp-${R.yil}`,
      baslik: temiz ? T('Finans kurulu: finansal kurallara uyduk', 'Finans kurulu: we complied with the financial rules') : T(`Kıta Federasyonu finans kurulu kararı: ${paraYazi(R.ceza)} ceza${R.kisit ? ' ve kayıt kısıtlaması' : ''}`, `Continental Federation finance board decision: ${paraYazi(R.ceza)} fine${R.kisit ? ' and registration restriction' : ''}`),
      metin: T(`Hocam, Kıta Federasyonu Kulüp Finans Kurulu ${R.yil}-${String(R.yil + 1).slice(2)} sezonunu inceledi.\n\n`, `Boss, the Continental Federation's club finance board reviewed the ${R.yil}-${String(R.yil + 1).slice(2)} season.\n\n`) + sat.join('\n\n') +
        (temiz ? '' : T('\n\nYönetim kurulunun kararı: ceza transfer bütçesinden ödendi, maaş bütçesi kuralın izin verdiği düzeye çekildi. Sportif direktör bu sınırın üstünde alım yapmayacak ve transfer döneminde ilk 14 dışından yüksek maaşlıları satacak ya da kiralayacak. Hocam, bu iş bizde; satılacaklara itirazın olursa SD\'ye yaz.', '\n\nBoard decision: the fine was paid from the transfer budget and the wage budget was capped at the level the rule allows. The director of football will not sign above that limit and will sell or loan high earners outside the top 14 in the transfer window. Boss, this is on us; if you object to anyone on the sale list, tell the DoF.')),
      eylem: { act: 'nav', v: 'finans', etiket: T('💰 Finans', '💰 Finances') } });
  }
  const dig = (L || []).filter(k => k.kulup !== kar.kulup && D.kulupler[k.kulup]);
  if (dig.length) out.push({ kat: 'haber', onem: 1, anahtar: `ffp-avrupa-${D.sezon}`, baslik: T('📰 Kıta Federasyonu finansal kararlarını açıkladı', '📰 The Continental Federation announces its financial decisions'),
    metin: T('Kulüp Finansal Kontrol Kurulu, finansal sürdürülebilirlik kurallarını çiğneyen kulüplere ceza verdi:\n\n', 'The Club Financial Control Body has fined clubs that broke the financial sustainability rules:\n\n') +
      dig.map(k => `• ${D.kulupler[k.kulup].ad}: ${paraYazi(k.ceza)} (${k.tur === 'kadro' ? T('kadro maliyeti', 'squad cost') : k.tur === 'kazanc' ? T('futbol kazancı', 'football earnings') : k.tur === 'ikisi' ? T('kadro maliyeti + futbol kazancı', 'squad cost + football earnings') : T('koşullu ceza', 'conditional fine')})${k.kisit ? T(' · kayıt kısıtlaması', ' · registration restriction') : ''}`).join('\n') });
  return out;
}

/* ihlalli/uzlaşmalı kulübün SD'si alırken kuralı gözetir: haftalık maaş + amortisman, kuralın izin verdiği sınırı geçmesin */
export function ffpIzin(D, K, maas, ucret, yil = 4) {
  const F = K?.ffp; if (!F?.limit) return true;
  const maasT = K.oyuncular.reduce((s, id) => { const o = D.oyuncular[id]; return s + (o && !(o.kiralik && o.kulup !== K.id) ? o.sozlesme?.maas || 0 : 0); }, 0);
  return maasT + maas + (amortisman(D, K) + (ucret || 0) / yil) / 52 <= F.limit;
}

/* bu sezon A listesine yeni transfer yazılamaz mı (sportif tedbir) */
export const kayitKisitli = (D, K) => K?.ffp?.kisit?.sezon === D.sezon;
export const yeniTransfer = (D, o) => o?.defter?.bas === D.sezon || o?.geldi === D.sezon;

/* ayda bir: mali işler kadro maliyetini izler. Sorunun muhatabı başkan, yönetim kurulu, futbol şubesi ve SD'dir;
   aşım varsa onlar harekete geçer (SD'ye maaş sınırı, dönemde ilk 14 dışından yüksek maaşlıların satışı/kiralanması,
   sınırı aşan yeni alım yok). Teknik direktöre rapor gider; ondan bir iş beklenmez. */
export function ffpAylik(S, yarin) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup]; if (!K) return null;
  const h = ffpHesap(S, K); kar.ffp = Math.round(h.oran * 100);
  const uefa = uefadaMi(kar.sezon, K.id), limit = Math.round(KADRO_SINIR * (h.gelir + Math.max(0, h.satisKar)) / 52);
  if (uefa) { K.ffp ||= { gecmis: [], ihlal: [] }; K.ffp.limit = limit; }   // SD alımda ve dönemde bu sınırı gözetir
  if (h.oran <= 0.75 || (kar.ffpUyari && yarin < kar.ffpUyari)) return null;
  kar.ffpUyari = new Date(Date.parse(yarin) + 90 * 864e5).toISOString().slice(0, 10);
  const bas = K.yonetim?.bas, sd = K.yonetim?.sd;
  const fazla = Math.max(0, Math.round((h.kadroMaliyet - KADRO_SINIR * (h.gelir + Math.max(0, h.satisKar)))));
  const yap = uefa
    ? T(`Yönetim kurulunun kararı${bas ? ` (Başkan ${bas})` : ''}:\n• Sportif direktör${sd ? ` ${sd}` : ''} yeni alımlarda haftalık ${paraYazi(limit)} toplam yük sınırına uyacak.\n• Transfer döneminde ilk 14'ümüz ve yetenekli oyuncularımız dışından en yüksek maaşlılar satılacak, alıcı çıkmazsa kiralanacak (yıllık yaklaşık ${paraYazi(fazla)} azaltılmalı).\n• Futbol şubesi yeni sözleşmelerde zam yapmayacak; ticari gelir için sponsorluk görüşmeleri hızlandırılıyor.\n\nHocam, bu iş bizde; senden bir şey beklemiyoruz. Satılacaklar listesine itirazın olursa SD'ye yaz.`,
        `Board decision${bas ? ` (President ${bas})` : ''}:\n• The director of football${sd ? ` ${sd}` : ''} will keep new signings within a total weekly cost of ${paraYazi(limit)}.\n• In the transfer window, the highest earners outside our top 14 and our talented players will be sold, or loaned if no buyer comes (roughly ${paraYazi(fazla)} a year must go).\n• The football department will give no raises in new contracts; sponsorship talks are being accelerated.\n\nBoss, this is on us; nothing is expected from you. If you object to anyone on the sale list, tell the DoF.`)
    : T(`Bu sezon Avrupa'da değiliz, CFCB incelemesi yok; ama Avrupa'ya çıkarsak bu oranla ceza alırız. Yönetim ve SD maaş yükünü gelecek sezona kadar sınırın altına indirmeyi hedefliyor; senden bir şey beklenmiyor.`,
        `We are not in Europe this season, so there is no CFCB review; but if we qualify, this ratio would get us fined. The board and the DoF aim to bring the wage bill under the limit by next season; nothing is expected from you.`);
  return { kat: 'yonetim', onem: 2, baslik: T(`Mali işler: kadro maliyeti gelirin ${yuzde(h.oran)}'i`, `Finance: squad cost is ${yuzde(h.oran)} of revenue`),
    metin: T(`Hocam, Kıta Federasyonu'nun kadro maliyeti kuralı maaş + bonservis amortismanının gelir ve satış kârının %70'ini geçmemesini istiyor; bu gidişle sezonu ${yuzde(h.oran)} ile kapatırız.\n\n• Maaş ve primler (yıllık): ${paraYazi(h.maas)}\n• Amortisman: ${paraYazi(h.amort)}\n• Gelir (sezon tahmini): ${paraYazi(h.gelir)}\n• Satış kârı: ${paraYazi(h.satisKar)}\n\n`,
      `Boss, The Continental Federation's squad cost rule requires wages plus transfer amortisation to stay under 70% of revenue and profit on sales; on this course we finish the season at ${yuzde(h.oran)}.\n\n• Wages and bonuses (annual): ${paraYazi(h.maas)}\n• Amortisation: ${paraYazi(h.amort)}\n• Revenue (season estimate): ${paraYazi(h.gelir)}\n• Profit on sales: ${paraYazi(h.satisKar)}\n\n`) + yap,
    eylem: { act: 'nav', v: 'finans', etiket: T('💰 Finans', '💰 Finances') } };
}
