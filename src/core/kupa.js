/* Kupalar: ulusal kupalar (Avrupa 6 + Amerika 4) + Şampiyonlar Ligi, Avrupa Ligi, Konferans Ligi.
   Ulusal kupalar: 32 kulüp (üst lig + 2. ligin en güçlüleri), tek maç eleme, beraberlikte uzatma ve penaltı;
   formatları gerçeğe yakın (yarı finali çift maç olanlar çift maç). Avrupa: 36 kulüplü lig aşaması
   (ŞL/AL 8 maç, KL 6 maç), 9–24 arası play-off, son 16'dan itibaren çift maç, tek maç final.
   İlk sezon Avrupa lig aşaması gerçek eşleşme ve tarihlerle kurulur (veri varsa); sonuçlar oyunda serbest. */
import { milliTakvim } from './milli.js';
import { rng, hash, clamp } from './rng.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { kulupGucu, ekipUret, yuvarla, butceK } from './dunya.js';
import { altKod } from './altlig.js';
import { haber, kullanilanIsimler } from './evrim.js';
import { kadroUret, isimUret, maasHesapla } from './dunya.js';
import { UYRUK } from '../data/names/havuz.js';

const T = (y, a, g, s = 19, d = 45) => new Date(Date.UTC(y, a - 1, g, s - 3, d)).toISOString().slice(0, 19) + 'Z';   // TSİ saat
/* ulusal kupalar: aşama → [ay, gün, yıl farkı, çift maç?] */
export const ULUSAL = {
  tr: { kod: 'tr-k', ad: 'Türkiye Kupası', kisa: 'TK', asama: [['r32', 'Son 32', [12, 3, 0]], ['r16', 'Son 16', [1, 14, 1]], ['ceyrek', 'Çeyrek final', [2, 4, 1]], ['yari', 'Yarı final', [3, 4, 1]], ['final', 'Final', [5, 13, 1]]] },
  en: { kod: 'en-k', ad: 'Ada Kupası', kisa: 'AK', asama: [['r32', '4. tur', [1, 24, 1]], ['r16', '5. tur', [2, 28, 1]], ['ceyrek', 'Çeyrek final', [3, 21, 1]], ['yari', 'Yarı final', [4, 25, 1]], ['final', 'Final', [5, 16, 1]]] },
  es: { kod: 'es-k', ad: 'Kral Kupası', kisa: 'KK', asama: [['r32', 'Son 32', [12, 17, 0]], ['r16', 'Son 16', [1, 14, 1]], ['ceyrek', 'Çeyrek final', [2, 4, 1]], ['yari', 'Yarı final', [2, 11, 1], [3, 4, 1]], ['final', 'Final', [4, 25, 1]]] },
  it: { kod: 'it-k', ad: 'Çizme Kupası', kisa: 'ÇK', asama: [['r32', 'Son 32', [9, 24, 0]], ['r16', 'Son 16', [12, 3, 0]], ['ceyrek', 'Çeyrek final', [2, 4, 1]], ['yari', 'Yarı final', [3, 4, 1], [4, 22, 1]], ['final', 'Final', [5, 13, 1]]] },
  de: { kod: 'de-k', ad: 'Ren Kupası', kisa: 'RK', asama: [['r32', '2. tur', [10, 28, 0]], ['r16', 'Son 16', [12, 2, 0]], ['ceyrek', 'Çeyrek final', [2, 3, 1]], ['yari', 'Yarı final', [4, 21, 1]], ['final', 'Final', [5, 22, 1]]] },
  fr: { kod: 'fr-k', ad: 'Galya Kupası', kisa: 'GK', asama: [['r32', 'Son 32', [1, 17, 1]], ['r16', 'Son 16', [2, 7, 1]], ['ceyrek', 'Çeyrek final', [3, 4, 1]], ['yari', 'Yarı final', [4, 22, 1]], ['final', 'Final', [5, 23, 1]]] },
  /* Amerika: Brezilya ve Kolombiya'da çeyrek ve yarı final çift maç; ABD kupası 16 kulüple başlar; Meksika'da ulusal kupa yok (gerçekte de) */
  br: { kod: 'br-k', ad: 'Amazon Kupası', kisa: 'AZK', asama: [['r32', 'Son 32', [10, 22, 0]], ['r16', 'Son 16', [11, 26, 0]], ['ceyrek', 'Çeyrek final', [2, 11, 1], [2, 18, 1]], ['yari', 'Yarı final', [3, 11, 1], [3, 18, 1]], ['final', 'Final', [5, 9, 1]]] },
  ar: { kod: 'ar-k', ad: 'Pampa Kupası', kisa: 'PK', asama: [['r32', 'Son 32', [10, 15, 0]], ['r16', 'Son 16', [12, 10, 0]], ['ceyrek', 'Çeyrek final', [2, 25, 1]], ['yari', 'Yarı final', [4, 8, 1]], ['final', 'Final', [5, 20, 1]]] },
  co: { kod: 'co-k', ad: 'And Kupası', kisa: 'ANK', asama: [['r32', 'Son 32', [10, 8, 0]], ['r16', 'Son 16', [11, 19, 0]], ['ceyrek', 'Çeyrek final', [2, 18, 1], [2, 25, 1]], ['yari', 'Yarı final', [3, 25, 1], [4, 1, 1]], ['final', 'Final', [5, 13, 1]]] },
  /* Avrupa'nın ikinci halkası ve Avustralya */
  nl: { kod: 'nl-k', ad: 'Lale Kupası', kisa: 'LLK', asama: [['r32', 'Son 32', [10, 28, 0]], ['r16', 'Son 16', [12, 16, 0]], ['ceyrek', 'Çeyrek final', [2, 10, 1]], ['yari', 'Yarı final', [4, 8, 1]], ['final', 'Final', [5, 3, 1]]] },
  pt: { kod: 'pt-k', ad: 'Lusitanya Kupası', kisa: 'LSK', asama: [['r32', 'Son 32', [10, 29, 0]], ['r16', 'Son 16', [12, 17, 0]], ['ceyrek', 'Çeyrek final', [2, 12, 1]], ['yari', 'Yarı final', [4, 11, 1]], ['final', 'Final', [5, 7, 1]]] },
  be: { kod: 'be-k', ad: 'Brabant Kupası', kisa: 'BRK', asama: [['r32', 'Son 32', [10, 30, 0]], ['r16', 'Son 16', [12, 18, 0]], ['ceyrek', 'Çeyrek final', [2, 14, 1]], ['yari', 'Yarı final', [4, 14, 1]], ['final', 'Final', [5, 11, 1]]] },
  sc: { kod: 'sc-k', ad: 'Kaledonya Kupası', kisa: 'KLK', asama: [['r16', 'Son 16', [11, 18, 0]], ['ceyrek', 'Çeyrek final', [2, 14, 1]], ['yari', 'Yarı final', [4, 4, 1]], ['final', 'Final', [5, 10, 1]]] },
  at: { kod: 'at-k', ad: 'Alp Kupası', kisa: 'ALK', asama: [['r16', 'Son 16', [11, 21, 0]], ['ceyrek', 'Çeyrek final', [2, 17, 1]], ['yari', 'Yarı final', [4, 7, 1]], ['final', 'Final', [5, 14, 1]]] },
  gr: { kod: 'gr-k', ad: 'Olimpos Kupası', kisa: 'OLK', asama: [['r32', 'Son 32', [10, 30, 0]], ['r16', 'Son 16', [12, 18, 0]], ['ceyrek', 'Çeyrek final', [2, 14, 1]], ['yari', 'Yarı final', [4, 14, 1]], ['final', 'Final', [5, 11, 1]]] },
  au: { kod: 'au-k', ad: 'Güney Haç Kupası', kisa: 'GHK', asama: [['r16', 'Son 16', [11, 18, 0]], ['ceyrek', 'Çeyrek final', [2, 14, 1]], ['yari', 'Yarı final', [4, 4, 1]], ['final', 'Final', [5, 10, 1]]] },
  /* Asya ve Afrika */
  jp: { kod: 'jp-k', ad: 'Sakura Kupası', kisa: 'SKK', asama: [['r32', 'Son 32', [10, 8, 0]], ['r16', 'Son 16', [12, 2, 0]], ['ceyrek', 'Çeyrek final', [2, 4, 1]], ['yari', 'Yarı final', [4, 1, 1]], ['final', 'Final', [5, 9, 1]]] },
  kr: { kod: 'kr-k', ad: 'Han Kupası', kisa: 'HNK', asama: [['r32', 'Son 32', [10, 15, 0]], ['r16', 'Son 16', [12, 5, 0]], ['ceyrek', 'Çeyrek final', [2, 8, 1]], ['yari', 'Yarı final', [4, 4, 1]], ['final', 'Final', [5, 14, 1]]] },
  sa: { kod: 'sa-k', ad: 'Necd Kupası', kisa: 'NCK', asama: [['r32', 'Son 32', [10, 22, 0]], ['r16', 'Son 16', [12, 8, 0]], ['ceyrek', 'Çeyrek final', [2, 12, 1]], ['yari', 'Yarı final', [4, 7, 1]], ['final', 'Final', [5, 19, 1]]] },
  qa: { kod: 'qa-k', ad: 'İnci Kupası', kisa: 'İNK', asama: [['r16', 'Son 16', [11, 25, 0]], ['ceyrek', 'Çeyrek final', [2, 17, 1]], ['yari', 'Yarı final', [4, 7, 1]], ['final', 'Final', [5, 12, 1]]] },
  cn: { kod: 'cn-k', ad: 'Yangtze Kupası', kisa: 'YZK', asama: [['r32', 'Son 32', [10, 15, 0]], ['r16', 'Son 16', [12, 5, 0]], ['ceyrek', 'Çeyrek final', [2, 8, 1]], ['yari', 'Yarı final', [4, 4, 1]], ['final', 'Final', [5, 14, 1]]] },
  eg: { kod: 'eg-k', ad: 'Nil Kupası', kisa: 'NLK', asama: [['r32', 'Son 32', [10, 22, 0]], ['r16', 'Son 16', [12, 8, 0]], ['ceyrek', 'Çeyrek final', [2, 12, 1]], ['yari', 'Yarı final', [4, 7, 1]], ['final', 'Final', [5, 19, 1]]] },
  ma: { kod: 'ma-k', ad: 'Atlas Kupası', kisa: 'ATK', asama: [['r32', 'Son 32', [10, 8, 0]], ['r16', 'Son 16', [12, 2, 0]], ['ceyrek', 'Çeyrek final', [2, 4, 1]], ['yari', 'Yarı final', [4, 1, 1]], ['final', 'Final', [5, 9, 1]]] },
  za: { kod: 'za-k', ad: 'Kap Kupası', kisa: 'KPK', asama: [['r32', 'Son 32', [10, 15, 0]], ['r16', 'Son 16', [12, 5, 0]], ['ceyrek', 'Çeyrek final', [2, 8, 1]], ['yari', 'Yarı final', [4, 4, 1]], ['final', 'Final', [5, 14, 1]]] },
  dz: { kod: 'dz-k', ad: 'Sahra Kupası', kisa: 'SHK', asama: [['r32', 'Son 32', [10, 22, 0]], ['r16', 'Son 16', [12, 8, 0]], ['ceyrek', 'Çeyrek final', [2, 12, 1]], ['yari', 'Yarı final', [4, 7, 1]], ['final', 'Final', [5, 19, 1]]] },
  tn: { kod: 'tn-k', ad: 'Kartaca Kupası', kisa: 'KRK', asama: [['r32', 'Son 32', [10, 8, 0]], ['r16', 'Son 16', [12, 2, 0]], ['ceyrek', 'Çeyrek final', [2, 4, 1]], ['yari', 'Yarı final', [4, 1, 1]], ['final', 'Final', [5, 9, 1]]] },
  us: { kod: 'us-k', ad: 'Yeni Dünya Kupası', kisa: 'YDK', asama: [['r16', 'Son 16', [11, 12, 0]], ['ceyrek', 'Çeyrek final', [2, 10, 1]], ['yari', 'Yarı final', [3, 17, 1]], ['final', 'Final', [5, 5, 1]]] },
};
/* Avrupa: lig aşaması maç günleri ve eleme turları */
export const AVRUPA = {
  ucl: { kod: 'ucl', ad: 'Yıldızlar Ligi', kisa: 'YL', md: 8, gun: [[9, 16], [9, 30], [10, 21], [11, 4], [11, 25], [12, 9], [1, 20], [1, 28]], saat: 22, po: [[2, 17], [2, 24]], son16: [[3, 10], [3, 17]], ceyrek: [[4, 7], [4, 14]], yari: [[4, 28], [5, 5]], final: [5, 29],
    odul: { katilim: 18.6e6, galibiyet: 2.1e6, beraberlik: 0.7e6, tur: 11e6, sampiyon: 25e6 } },
  uel: { kod: 'uel', ad: 'Kıta Ligi', kisa: 'KTL', md: 8, gun: [[9, 24], [10, 1], [10, 22], [11, 5], [11, 26], [12, 10], [1, 21], [1, 29]], saat: 19, po: [[2, 19], [2, 26]], son16: [[3, 12], [3, 19]], ceyrek: [[4, 9], [4, 16]], yari: [[4, 30], [5, 7]], final: [5, 20],
    odul: { katilim: 4.3e6, galibiyet: 0.45e6, beraberlik: 0.15e6, tur: 1.75e6, sampiyon: 6e6 } },
  uecl: { kod: 'uecl', ad: 'Köprü Ligi', kisa: 'KPL', md: 6, gun: [[10, 2], [10, 23], [11, 6], [11, 27], [12, 11], [12, 18]], saat: 22, po: [[2, 19], [2, 26]], son16: [[3, 12], [3, 19]], ceyrek: [[4, 9], [4, 16]], yari: [[4, 30], [5, 7]], final: [5, 27],
    odul: { katilim: 3.2e6, galibiyet: 0.4e6, beraberlik: 0.133e6, tur: 0.8e6, sampiyon: 3e6 } },
};
/* kıta kupaları (Amerika): eleme usulü, rövanşlı turlar, tek maç final (tarafsız saha). Kontenjan lig sırasıyla, kalan yerler
   bizim liglerin dışındaki aynı kıta kulüplerinden. Avrupa kupalarıyla aynı şekilde: bir kulüp tek kıta kupasında. */
export const KITA = {
  lib: { kod: 'lib', ad: 'Kondor Kupası', kisa: 'KDK', kita: 'amerika', boy: 32, taban: 92, ligler: { br: [1, 7], ar: [1, 6], co: [1, 4] }, dis: ['UY', 'CL', 'EC', 'PY', 'PE', 'BO', 'VE'],
    asama: [['r32', 'Son 32', [9, 15, 0], [9, 22, 0]], ['r16', 'Son 16', [10, 20, 0], [10, 27, 0]], ['ceyrek', 'Çeyrek final', [2, 23, 1], [3, 2, 1]], ['yari', 'Yarı final', [4, 13, 1], [4, 20, 1]], ['final', 'Final', [5, 30, 1]]],
    odul: { katilim: 3e6, tur: 1.2e6, sampiyon: 18e6 } },
  cnc: { kod: 'cnc', ad: 'Kuzey Yıldızı Kupası', kisa: 'KYK', kita: 'amerika', boy: 16, taban: 84, ligler: { mx: [1, 6], us: [1, 6] }, dis: ['CR', 'HN', 'PA', 'JM', 'CA'],
    asama: [['r16', 'Son 16', [10, 6, 0], [10, 13, 0]], ['ceyrek', 'Çeyrek final', [3, 3, 1], [3, 10, 1]], ['yari', 'Yarı final', [4, 7, 1], [4, 14, 1]], ['final', 'Final', [5, 31, 1]]],
    odul: { katilim: 0.5e6, tur: 0.5e6, sampiyon: 5e6 } },
  ipek: { kod: 'ipek', ad: 'İpek Yolu Kupası', kisa: 'İYK', kita: 'asya', boy: 16, taban: 84, ligler: { jp: [1, 3], kr: [1, 3], sa: [1, 3], qa: [1, 2], cn: [1, 2], au: [1, 2] }, dis: ['AE', 'IR', 'UZ', 'IQ', 'AU'],
    asama: [['r16', 'Son 16', [10, 21, 0], [10, 28, 0]], ['ceyrek', 'Çeyrek final', [3, 3, 1], [3, 10, 1]], ['yari', 'Yarı final', [4, 21, 1], [4, 28, 1]], ['final', 'Final', [5, 24, 1]]],
    odul: { katilim: 0.8e6, tur: 0.6e6, sampiyon: 8e6 } },
  savana: { kod: 'savana', ad: 'Savana Kupası', kisa: 'SVK', kita: 'afrika', boy: 16, taban: 76, ligler: { eg: [1, 2], ma: [1, 2], za: [1, 2], dz: [1, 2], tn: [1, 2] }, dis: ['NG', 'GH', 'CI', 'SN', 'CM', 'ML'],
    asama: [['r16', 'Son 16', [10, 14, 0], [10, 21, 0]], ['ceyrek', 'Çeyrek final', [2, 24, 1], [3, 3, 1]], ['yari', 'Yarı final', [4, 14, 1], [4, 21, 1]], ['final', 'Final', [5, 17, 1]]],
    odul: { katilim: 0.5e6, tur: 0.3e6, sampiyon: 4e6 } },
};
/* Kıtalar Arası Kupa (aralık): geçen sezonun kıta şampiyonları. İlk tur İpek Yolu–Savana ve Kuzey Yıldızı–Kondor,
   kazananlar play-off'ta karşılaşır, play-off galibi finalde Şampiyonlar Ligi şampiyonuyla oynar. Hepsi tek maç, tarafsız saha. */
export const KAK = { kod: 'kik', ad: 'Kıtalar Arası Kupa', kisa: 'KAK', asama: [['ceyrek', 'İlk tur', [12, 9, 0]], ['yari', 'Play-off', [12, 13, 0]], ['final', 'Final', [12, 17, 0]]],
  odul: { tur: 1e6, sampiyon: 5e6 } };
const KAK_KITA = { ucl: ['en', 'es', 'it', 'de', 'fr', 'pt', 'nl'], lib: ['br', 'ar', 'co'], cnc: ['mx', 'us'], ipek: ['jp', 'kr', 'sa', 'qa', 'cn', 'au'], savana: ['eg', 'ma', 'za', 'dz', 'tn'] };
function kakKatilim(D) {
  const enGuclu = L => L.filter(lk => D.ligler[lk]).flatMap(lk => D.ligler[lk].kulupler).sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a))[0] || null;
  const s = Object.fromEntries(Object.entries(KAK_KITA).map(([k, L]) => [k, (D.sonSampiyon?.[k] && D.kulupler[D.sonSampiyon[k]]) ? D.sonSampiyon[k] : enGuclu(L)]));   // ilk sezon: kıtanın en güçlü kulübü
  return Object.values(s).every(Boolean) && new Set(Object.values(s)).size === 5 ? s : null;
}
/* sonraki sezonların kontenjanı (lig sırası) */
const KONTENJAN = { ucl: { en: [1, 4], es: [1, 4], it: [1, 4], de: [1, 4], fr: [1, 3], tr: [1, 2], pt: [1, 2], nl: [1, 2], be: [1, 1], sc: [1, 1], at: [1, 1], gr: [1, 1] },
  uel: { en: [5, 5], es: [5, 5], it: [5, 5], de: [5, 5], fr: [4, 4], tr: [3, 3], pt: [3, 3], nl: [3, 3], be: [2, 2], sc: [2, 2], at: [2, 2], gr: [2, 2] },
  uecl: { en: [6, 6], es: [6, 6], it: [6, 6], de: [6, 6], fr: [5, 5], tr: [4, 4], pt: [4, 4], nl: [4, 4], be: [3, 3], sc: [3, 3], at: [3, 3], gr: [3, 3] } };
const ULKE_LIG = { PT: 'pt', NL: 'nl', BE: 'be', SC: 'sc', AT: 'at', GR: 'gr' };   // gerçek ligi oyunda olan ülkelerin kurmaca yabancı kulübü üretilmez
const KUPA_GALIBI_UEL = true;
export const tumKupalar = () => [...Object.values(ULUSAL), ...Object.values(AVRUPA), ...Object.values(KITA), KAK];
export const kupaBilgi = kod => tumKupalar().find(k => k.kod === kod);

/* ---------- yabancı kulüpler (bizim liglerin dışındakiler) ---------- */
const DIS_SEHIR = { PT: ['Lizbon', 'Porto', 'Braga', 'Guimarães'], NL: ['Amsterdam', 'Rotterdam', 'Eindhoven', 'Alkmaar', 'Enschede'], BE: ['Brugge', 'Brüksel', 'Gent', 'Anvers', 'Genk'], SC: ['Glasgow', 'Edinburgh', 'Aberdeen'],
  AT: ['Viyana', 'Salzburg', 'Graz', 'Linz'], GR: ['Atina', 'Pire', 'Selanik'], CZ: ['Prag', 'Plzeň'], HR: ['Zagreb', 'Split', 'Rijeka'], RS: ['Belgrad'], DK: ['Kopenhag', 'Herning'], NO: ['Bodø', 'Oslo', 'Molde'], SE: ['Malmö', 'Stockholm', 'Göteborg'],
  UA: ['Kiev', 'Donetsk'], PL: ['Varşova', 'Poznań', 'Krakow'], CH: ['Basel', 'Bern', 'Zürih', 'Cenevre'], HU: ['Budapeşte'], CY: ['Lefkoşa', 'Limasol'], IL: ['Hayfa', 'Tel Aviv'] };
/* Avrupa dışındaki yabancı kulüpler (kıta kupaları için); Avrupa kupalarına alınmaz */
const AMR_SEHIR = { UY: ['Montevideo', 'Maldonado', 'Rivera'], CL: ['Santiago', 'Valparaíso', 'Concepción', 'Viña del Mar'], EC: ['Quito', 'Guayaquil', 'Cuenca'], PY: ['Asunción', 'Luque', 'Encarnación'],
  PE: ['Lima', 'Cusco', 'Arequipa'], BO: ['La Paz', 'Cochabamba', 'Santa Cruz'], VE: ['Caracas', 'Maracaibo', 'Valencia'], CR: ['San José', 'Alajuela', 'Heredia'], HN: ['Tegucigalpa', 'San Pedro Sula'],
  PA: ['Panama', 'Colón'], JM: ['Kingston', 'Montego Bay'], CA: ['Toronto', 'Vancouver', 'Montréal', 'Calgary'],
  AE: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain'], IR: ['Tahran', 'Tebriz', 'İsfahan', 'Ahvaz'], UZ: ['Taşkent', 'Semerkant', 'Buhara', 'Namangan'], AU: ['Sidney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'], IQ: ['Bağdat', 'Basra', 'Erbil'],
  NG: ['Lagos', 'Abuja', 'Kano', 'Enugu'], GH: ['Akra', 'Kumasi', 'Tamale'], CI: ['Abidjan', 'Bouaké'], SN: ['Dakar', 'Thiès'], CM: ['Yaoundé', 'Douala'], ML: ['Bamako', 'Sikasso'] };
const sehirleri = u => DIS_SEHIR[u] || AMR_SEHIR[u];
const DIS_RENK = [['Kırmızı', '#C8102E'], ['Beyaz', '#F2F2F2'], ['Mavi', '#1F5FB4'], ['Siyah', '#141414'], ['Sarı', '#F5C400'], ['Yeşil', '#0B7A3B'], ['Lacivert', '#0B2A6B'], ['Bordo', '#7A1F3D'], ['Mor', '#5B2A86'], ['Turuncu', '#E35205']];
const ULKE_GUC = { AE: 0, IR: 1, UZ: -2, AU: -1, IQ: -3, NG: -2, GH: -3, CI: -2, SN: -2, CM: -3, ML: -4, UY: 2, CL: 0, EC: 1, PY: 0, PE: -3, BO: -6, VE: -6, CR: 0, HN: -3, PA: -3, JM: -6, CA: 0, PT: 8, NL: 7, BE: 4, SC: 1, AT: 2, GR: 2, CZ: 1, HR: 0, RS: 0, DK: 1, NO: 0, SE: -2, UA: 1, PL: -3, CH: 0, IL: -3, CY: -4, HU: -3 };
function yabanciLig(D) { D.ligler.yd ||= { kod: 'yd', ad: 'Yabancı kulüpler', ulke: 'Avrupa', itibar: 60, kulupler: [], yabanci: true }; return D.ligler.yd; }
/* kopuk kariyerde: sezonda geçen ama eski dünyada henüz üretilmemiş dış kulüpler eklenir; yoksa gün ilerlerken oyun hata veriyordu. Adları bilinmediği için yenidir */
export function eksikKulupler(D, sezon) {
  const ids = [...new Set((JSON.stringify(sezon || {}).match(/"yd-[^"]+"/g) || []).map(x => x.slice(1, -1)))].filter(id => !D.kulupler[id]);
  for (const id of ids) yabanciKulup(D, { kimlik: id, seviye: 90 }, rng(hash(id)));
  return ids.length;
}
export function yabanciKulup(D, { tsdb = null, sehir, ulke, renk = [], renkAd = [], seviye, kimlik }, r) {
  const L = yabanciLig(D);
  if (!ulke || !sehir && !sehirleri(ulke)) ulke = r.pick(Object.keys(DIS_SEHIR));   // bilgi gelmediyse kurmaca bir Avrupa kulübü
  const id = kimlik ? kimlik : tsdb != null ? `yd-${tsdb}` : `yd-g${L.kulupler.length + 1}`;
  if (D.kulupler[id]) return D.kulupler[id];
  const kisalar = new Set(Object.values(D.kulupler).map(k => k.kisa));
  const [r1, r2] = renkAd.length >= 2 ? [[renkAd[0], renk[0]], [renkAd[1], renk[1]]] : r.shuffle(DIS_RENK.slice()).slice(0, 2);
  const s = sehir || r.pick(sehirleri(ulke) || ['Avrupa']);
  let ad = `${s} ${r1[0]}${r2 && r2[0] !== r1[0] ? '-' + r2[0] : ''}`;
  while (Object.values(D.kulupler).some(k => k.ad === ad)) ad += ' Yıldızları';
  let kisa = (s.slice(0, 2) + r1[0][0]).toLocaleUpperCase('tr');
  for (let i = 0; kisalar.has(kisa); i++) kisa = i < 40 ? kisa.slice(0, 2) + 'ABCDEFGHKLMNPRSTUVYZ'[r.int(0, 19)] : i < 400 ? kisa.slice(0, 1) + 'ABCDEFGHKLMNPRSTUVYZ'[r.int(0, 19)] + 'ABCDEFGHKLMNPRSTUVYZ'[r.int(0, 19)] : kisa.slice(0, 2) + (i % 100);   // çok kulüpte üç harf tükenebilir
  const K = { id, lig: 'yd', ulke, ad, kisa, renk1: r1[1], renk2: r2?.[1] || '#F2F2F2', sehir: s, hafif: true, seviye: Math.round(seviye), guc: clamp(Math.round((seviye - 60) / 12), 2, 9), itibar: Math.round(seviye * 0.55), tsdb,
    butce: yuvarla(Math.exp(0.05 * seviye) * 4e4 * butceK('')), maasButcesi: 0, stad: { ad: `${s} Stadı`, kapasite: Math.round((15000 + seviye * 200) / 500) * 500 }, oyuncular: [], ekip: ekipUret(r, seviye * 0.5) };
  D.kulupler[id] = K; L.kulupler.push(id);
  return K;
}
const disSeviye = (kupa, ulke, r) => (KITA[kupa]?.taban ?? { ucl: 116, uel: 104, uecl: 93 }[kupa]) + (ULKE_GUC[ulke] ?? -2) + r.norm(0, 5);

/* ---------- yardımcılar ---------- */
const kazanan = (m, uz) => { const [a, b] = uz?.toplam || m.s; if (a !== b) return a > b ? m.ev : m.dep; return uz?.pen ? (uz.pen[0] > uz.pen[1] ? m.ev : m.dep) : null; };
/* uzatma ve penaltı (simülasyonla) */
export function uzatmaPenalti(D, ev, dep, r) {
  const ge = kulupGucu(D, ev, true), gd = kulupGucu(D, dep, true);
  const p = l => { let k = 0, t = Math.exp(-l), s = t, u = r(); while (u > s && k < 5) { k++; t *= l / k; s += t; } return k; };
  const uz = [p(clamp(0.42 * Math.exp((ge - gd) / 50), 0.1, 1.2)), p(clamp(0.36 * Math.exp((gd - ge) / 50), 0.1, 1.1))];
  if (uz[0] !== uz[1]) return { uzatma: uz };
  let a = 0, b = 0;
  for (let i = 0; i < 5; i++) { a += r() < 0.76 ? 1 : 0; b += r() < 0.74 ? 1 : 0; }
  while (a === b) { const x = r() < 0.76, y = r() < 0.74; a += x; b += y; }
  return { uzatma: uz, pen: [a, b] };
}
/* iki kulübün o tarihe 2 günden yakın maçı varsa maçı birer gün kaydır (lig maçlarıyla çakışmasın) */
function bosTarih(sz, ev, dep, zaman) {
  let t = new Date(zaman).getTime();
  const tarihler = sz.maclar.filter(m => m.ev === ev || m.dep === ev || m.ev === dep || m.dep === dep).map(m => new Date(m.zaman).getTime());
  const araSonu = t => { const d = new Date(t), y = d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1, g = d.toISOString().slice(0, 10); const p = milliTakvim(y).pencereler.find(p => g >= p.bas && g <= p.son); return p ? Date.parse(p.son + 'T19:45:00Z') + 2 * 864e5 : null; };
  for (let i = 0; i < 12; i++) { const a = araSonu(t); if (a) { t = a; continue; } if (tarihler.some(x => Math.abs(x - t) < 2 * 864e5)) { t += 864e5; continue; } break; }   // milli aralara ve lig maçlarına çakışmasın
  return new Date(t).toISOString().slice(0, 19) + 'Z';
}
function mac(sz, kupa, asama, ev, dep, zaman, ek = {}) {
  if (asama !== 'lig') zaman = bosTarih(sz, ev, dep, zaman);
  const id = `${kupa}-${asama}-${ek.ayak || 1}-${ev}-${dep}`;
  const m = { id, kupa, asama, hafta: 0, zaman, ev, dep, s: null, gs: null, benim: ev === sz.kulup || dep === sz.kulup, ...ek };
  sz.maclar.push(m); return m;
}
function eslestirRastgele(ids, r) { const a = r.shuffle(ids.slice()), out = []; for (let i = 0; i + 1 < a.length; i += 2) out.push([a[i], a[i + 1]]); return out; }

/* ---------- kurulum ---------- */
export function kupalariKur(sz, D, { avrupa = null, katilim = null, r }) {
  sz.kupalar = {};
  // ulusal kupalar
  for (const lk of LIG_SIRASI) {
    const U = ULUSAL[lk]; if (!U) continue;
    const ust = D.ligler[lk].kulupler.slice().sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a)), alt = (D.ligler[altKod(lk)]?.kulupler || []).slice().sort((a, b) => kulupGucu(D, b) - kulupGucu(D, a));
    const ids = [...ust, ...alt].slice(0, 2 ** U.asama.length);      // ilk tur boyu: aşama sayısından (32 ya da 16)
    sz.kupalar[U.kod] = { kod: U.kod, ad: U.ad, tip: 'ulusal', ulke: lk, katilim: ids, asama: 0, sonuc: {} };
    turKur(sz, D, U.kod, ids, r);
  }
  // Avrupa (bir kulüp yalnız bir Avrupa kupasında)
  const kat = katilim || {}; kat._alinan ||= {};
  for (const A of Object.values(AVRUPA)) {
    const g = avrupa?.kupalar?.[A.kod];
    let ids = null, maclar = null;
    if (g?.maclar?.length) {
      const es = {}; for (const K of Object.values(D.kulupler)) if (K.tsdb != null) es[K.tsdb] = K.id;
      const tumu = [...new Set(g.maclar.flatMap(m => [m.ev, m.dep]))];
      for (const t of tumu) if (!es[t]) { const info = avrupa.kulupler?.[t] || {}; es[t] = yabanciKulup(D, { tsdb: t, sehir: info.sehir, ulke: info.ulke, renk: info.renk, renkAd: info.renkAd, seviye: disSeviye(A.kod, info.ulke, r) }, r).id; }
      ids = tumu.map(t => es[t]);
      if (ids.length === 36 && g.maclar.length === 36 * A.md / 2) maclar = g.maclar.map(m => ({ ev: es[m.ev], dep: es[m.dep], zaman: m.zaman, md: m.r }));
    }
    if (!ids || ids.length !== 36) ids = katilimHesapla(D, A.kod, kat, r);
    kat._alinan[A.kod] = ids.slice();
    sz.kupalar[A.kod] = { kod: A.kod, ad: A.ad, tip: 'avrupa', katilim: ids, asama: 0, sonuc: {}, gercek: !!maclar };
    if (!maclar) maclar = ligAsamasiKura(D, ids, A, sz.yil, r);
    for (const m of maclar) mac(sz, A.kod, 'lig', m.ev, m.dep, m.zaman, { md: m.md });
    for (const id of ids) odul(D, id, A.odul.katilim);
  }
  // kıta kupaları (dünyada o kıtanın ligi varsa)
  for (const Kt of Object.values(KITA)) {
    if (!Object.keys(Kt.ligler).some(lk => D.ligler[lk])) continue;
    const ids = kitaKatilim(D, Kt, kat, r);
    kat._alinan[Kt.kod] = ids.slice();
    sz.kupalar[Kt.kod] = { kod: Kt.kod, ad: Kt.ad, tip: 'kita', katilim: ids, asama: 0, sonuc: {} };
    turKur(sz, D, Kt.kod, r.shuffle(ids.slice()), r);
    for (const id of ids) odul(D, id, Kt.odul.katilim);
  }
  // Kıtalar Arası Kupa (dünyada Amerika, Asya ve Afrika ligleri varsa)
  const kk = kakKatilim(D);
  if (kk) {
    sz.kupalar.kik = { kod: 'kik', ad: KAK.ad, tip: 'kita', katilim: [kk.ipek, kk.savana, kk.cnc, kk.lib, kk.ucl], ucl: kk.ucl, asama: 0, sonuc: {} };
    turKur(sz, D, 'kik', [kk.ipek, kk.savana, kk.cnc, kk.lib], r);
  }
}
function kitaKatilim(D, Kt, katilim, r) {
  const ids = [], alinan = new Set(Object.values(katilim?._alinan || {}).flat());
  const disU = Kt.dis.filter(u => !D.ligler[u.toLowerCase()]);           // gerçek ligi oyunda olan ülkenin kurmaca kulübü olmaz
  for (const [lk, [a, b]] of Object.entries(Kt.ligler)) {
    if (!D.ligler[lk]) continue;
    const sira = katilim?.[lk] || D.ligler[lk].kulupler.slice().sort((x, y) => kulupGucu(D, y) - kulupGucu(D, x));
    for (const id of sira.slice(a - 1, b)) if (!alinan.has(id) && D.kulupler[id]) ids.push(id);
  }
  const L = yabanciLig(D);
  const dis = r.shuffle(L.kulupler.filter(id => disU.includes(D.kulupler[id]?.ulke) && !ids.includes(id) && !alinan.has(id)));
  while (ids.length < Kt.boy && dis.length) ids.push(dis.shift());
  let i = 0;
  while (ids.length < Kt.boy) { const ulke = disU[i++ % disU.length]; ids.push(yabanciKulup(D, { ulke, seviye: disSeviye(Kt.kod, ulke, r) }, r).id); }
  return ids.slice(0, Kt.boy);
}
/* sonraki sezonlar: lig sıralarına göre kontenjan, kalan yerler yabancı kulüplerden */
function katilimHesapla(D, kod, katilim, r) {
  const ids = [];
  const alinan = new Set(Object.values(katilim?._alinan || {}).flat());
  for (const lk of LIG_SIRASI) {
    if (!KONTENJAN[kod][lk]) continue;                           // Avrupa kupalarına yalnız Avrupa ligleri
    const [a, b] = KONTENJAN[kod][lk], sira = katilim?.[lk] || D.ligler[lk].kulupler.slice().sort((x, y) => kulupGucu(D, y) - kulupGucu(D, x));
    for (const id of sira.slice(a - 1, b)) if (!alinan.has(id)) ids.push(id);
    if (kod === 'uel' && KUPA_GALIBI_UEL && katilim?.kupaGalibi?.[lk] && !alinan.has(katilim.kupaGalibi[lk]) && !ids.includes(katilim.kupaGalibi[lk])) ids.push(katilim.kupaGalibi[lk]);
  }
  const L = yabanciLig(D);
  const dis = L.kulupler.filter(id => !ids.includes(id) && !alinan.has(id) && !AMR_SEHIR[D.kulupler[id]?.ulke] && !D.ligler[ULKE_LIG[D.kulupler[id]?.ulke]]).map(id => D.kulupler[id]).sort((a, b) => b.seviye + r() * 12 - (a.seviye + r() * 12));
  const hedefSeviye = { ucl: 112, uel: 100, uecl: 90 }[kod];
  const uygun = dis.filter(K => Math.abs(K.seviye - hedefSeviye) < 16 || kod === 'ucl' && K.seviye > hedefSeviye);
  while (ids.length < 36 && uygun.length) ids.push(uygun.shift().id);
  const disUlke = Object.keys(DIS_SEHIR).filter(u => !D.ligler[ULKE_LIG[u]]);
  while (ids.length < 36) { const ulke = r.pick(disUlke); ids.push(yabanciKulup(D, { ulke, seviye: disSeviye(kod, ulke, r) }, r).id); }
  if (katilim) (katilim._alinan ||= {})[kod] = ids.slice();
  return ids.slice(0, 36);
}
/* lig aşaması kurası: her maç gününde rastgele eşleşme, aynı ülke ve tekrar yok, iç saha dengeli */
function ligAsamasiKura(D, ids, A, yil, r) {
  const ulke = id => D.kulupler[id].lig === 'yd' ? D.kulupler[id].ulke : D.kulupler[id].lig.slice(0, 2);
  for (let deneme = 0; deneme < 200; deneme++) {
    const oynadi = new Set(), ev = Object.fromEntries(ids.map(id => [id, 0])), out = [];
    let ok = true;
    for (let md = 1; md <= A.md && ok; md++) {
      const kalan = r.shuffle(ids.slice()), cift = [];
      let basarili = false;
      for (let t = 0; t < 60 && !basarili; t++) {
        const k = r.shuffle(kalan.slice()); cift.length = 0; const kul = new Set(); basarili = true;
        for (const a of k) {
          if (kul.has(a)) continue;
          const b = k.find(x => x !== a && !kul.has(x) && !oynadi.has(a + '|' + x) && (ulke(a) !== ulke(x) || deneme > 120));
          if (!b) { basarili = false; break; }
          kul.add(a); kul.add(b); cift.push([a, b]);
        }
      }
      if (!basarili) { ok = false; break; }
      const [ay, gun] = A.gun[md - 1], z = T(ay >= 7 ? yil : yil + 1, ay, gun, A.saat);
      for (let [a, b] of cift) {
        oynadi.add(a + '|' + b); oynadi.add(b + '|' + a);
        if (ev[a] > ev[b] || (ev[a] === ev[b] && r() < 0.5)) [a, b] = [b, a];
        ev[a]++; out.push({ ev: a, dep: b, zaman: z, md });
      }
    }
    if (ok) return out;
  }
  throw new Error('Kura çekilemedi');
}
function odul(D, id, para) { const K = D.kulupler[id]; if (K && para) { K.butce = (K.butce || 0) + para; K.odulSezon = (K.odulSezon || 0) + para; } }

/* ---------- eleme turu kurulumu ---------- */
function turKur(sz, D, kod, ids, r, seri = null) {
  const K = sz.kupalar[kod];
  const U = ULUSAL[K.ulke] || KITA[kod] || (kod === 'kik' ? KAK : null);
  if (U) {
    const [ak, , t1, t2] = U.asama[K.asama];
    const ciftler = kod === 'kik' ? ids.reduce((a, id, i) => (i % 2 ? a[a.length - 1].push(id) : a.push([id]), a), []) : eslestirRastgele(ids, r);   // KAK: eşleşmeler sabit
    ciftler.forEach(([a, b], i) => {
      const y1 = sz.yil + t1[2], z1 = T(y1, t1[0], t1[1] + (i % 3), i % 2 ? 21 : 18, 30);
      if (t2) { mac(sz, kod, ak, a, b, z1, { ayak: 1, esle: `${ak}-${i}` }); mac(sz, kod, ak, b, a, T(sz.yil + t2[2], t2[0], t2[1] + (i % 3), 21, 0), { ayak: 2, esle: `${ak}-${i}` }); }
      else mac(sz, kod, ak, a, b, z1, { tek: true, esle: `${ak}-${i}`, notr: ak === 'final' });
    });
    return;
  }
  const A = AVRUPA[kod], ak = seri.asama, gunler = A[ak];
  seri.ciftler.forEach(([a, b], i) => {
    if (ak === 'final') { mac(sz, kod, ak, a, b, T(sz.yil + 1, gunler[0], gunler[1], 22), { tek: true, esle: 'final', notr: true }); return; }
    mac(sz, kod, ak, a, b, T(sz.yil + 1, gunler[0][0], gunler[0][1] + (i % 2), A.saat), { ayak: 1, esle: `${ak}-${i}` });
    mac(sz, kod, ak, b, a, T(sz.yil + 1, gunler[1][0], gunler[1][1] + (i % 2), A.saat), { ayak: 2, esle: `${ak}-${i}` });
  });
}

/* lig aşaması puan durumu */
export function ligAsamasiTablo(sz, kod) {
  const Kp = sz.kupalar?.[kod]; if (!Kp) return [];
  const P = Object.fromEntries(Kp.katilim.map(id => [id, { id, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 }]));
  for (const m of sz.maclar) {
    if (m.kupa !== kod || m.asama !== 'lig' || !m.s) continue;
    for (const [id, at, ye] of [[m.ev, m.s[0], m.s[1]], [m.dep, m.s[1], m.s[0]]]) { const x = P[id]; if (!x) continue; x.o++; x.a += at; x.y += ye; if (at > ye) { x.g++; x.p += 3; } else if (at === ye) { x.b++; x.p++; } else x.m++; }
  }
  return Object.values(P).sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || a.id.localeCompare(b.id)).map((x, i) => ({ ...x, sira: i + 1, av: x.a - x.y }));
}

/* oynanacak maçta uzatma gerekir mi: tek maçlık eşleşmede 0 (eşitlik), rövanşta ilk maçın farkı (toplam eşitlik); değilse null */
export function uzatmaFarki(sz, m) {
  if (!m?.kupa || m.asama === 'lig' || m.esle == null) return null;
  const M = sz.maclar.filter(x => x.kupa === m.kupa && x.esle === m.esle);
  if (M.length === 1) return 0;
  const ilk = M.find(x => x !== m);
  if (!ilk?.s || (ilk.ayak ?? 1) > (m.ayak ?? 2)) return null;           // bu ilk ayak: uzatma yok
  return ilk.s[0] - ilk.s[1];                                             // bu maçın ev sahibi ilk maçta deplasmandaydı
}
/* eşleşme sonucu (tek ya da çift maç) */
export function eslesmeSonuc(sz, D, kod, esle, r) {
  const M = sz.maclar.filter(m => m.kupa === kod && m.esle === esle);
  if (M.some(m => !m.s)) return null;
  if (M.length === 1) {
    const m = M[0];
    if (m.s[0] === m.s[1] && !m.uz) m.uz = uzatmaPenalti(D, m.ev, m.dep, r);
    const top = m.uz ? [m.s[0] + m.uz.uzatma[0], m.s[1] + m.uz.uzatma[1]] : m.s;
    if (m.uz) m.uz.toplam = top;
    return kazanan(m, m.uz);
  }
  const [m1, m2] = M.sort((a, b) => a.ayak - b.ayak);
  const top = [m2.s[0] + m1.s[1], m2.s[1] + m1.s[0]];                   // ikinci maçın ev sahibi açısından
  if (top[0] === top[1] && !m2.uz) m2.uz = uzatmaPenalti(D, m2.ev, m2.dep, r);
  if (m2.uz) { m2.uz.toplam = [top[0] + m2.uz.uzatma[0], top[1] + m2.uz.uzatma[1]]; }
  const t = m2.uz?.toplam || top;
  if (t[0] !== t[1]) return t[0] > t[1] ? m2.ev : m2.dep;
  return m2.uz.pen[0] > m2.uz.pen[1] ? m2.ev : m2.dep;
}

/* turlar tamamlandıkça bir sonrakini kur; dönen: yeni kurulan maç sayısı */
export function kupaIlerle(sz, D) {
  if (!sz.kupalar) return 0;
  let yeni = 0;
  for (const Kp of Object.values(sz.kupalar)) {
    if (Kp.sampiyon) continue;
    const r = rng((sz.tohum ^ hash(Kp.kod + Kp.asama)) >>> 0);
    const U = ULUSAL[Kp.ulke] || KITA[Kp.kod] || (Kp.kod === 'kik' ? KAK : null), A = AVRUPA[Kp.kod], Kt = KITA[Kp.kod] || (Kp.kod === 'kik' ? KAK : null);
    const ak = U ? U.asama[Kp.asama][0] : Kp.asamaAd || 'lig';
    const bu = sz.maclar.filter(m => m.kupa === Kp.kod && m.asama === ak);
    if (!bu.length || bu.some(m => !m.s)) continue;
    if (A && ak === 'lig') {                                               // lig aşaması bitti: ilk 8 son 16'ya, 9–24 play-off'a
      const t = ligAsamasiTablo(sz, Kp.kod);
      Kp.ilk8 = t.slice(0, 8).map(x => x.id); Kp.elendi = t.slice(24).map(x => x.id);
      const po = t.slice(8, 24).map(x => x.id), seri = po.slice(0, 8), diger = r.shuffle(po.slice(8));
      const ciftler = seri.map((s, i) => [diger[i], s]);                // 9–16 rövanşı evinde oynar
      Kp.asamaAd = 'po'; turKur(sz, D, Kp.kod, null, r, { asama: 'po', ciftler }); yeni += 16;
      continue;
    }
    const esler = [...new Set(bu.map(m => m.esle))];
    const kazananlar = esler.map(e => eslesmeSonuc(sz, D, Kp.kod, e, r));
    if (A || Kt) for (const id of kazananlar) odul(D, id, (A || Kt).odul.tur);
    if (ak === 'final') {
      Kp.sampiyon = kazananlar[0];
      odul(D, Kp.sampiyon, (A || Kt)?.odul.sampiyon ?? 2.5e6);
      haber(D, { tur: 'kupa', kupa: Kp.kod, kulup: Kp.sampiyon, yil: sz.yil });
      continue;
    }
    if (U) { Kp.asama++; const ids = Kp.kod === 'kik' && U.asama[Kp.asama][0] === 'final' ? [kazananlar[0], Kp.ucl] : r.shuffle(kazananlar); turKur(sz, D, Kp.kod, ids, r); yeni += ids.length; continue; }
    const sira = ['po', 'son16', 'ceyrek', 'yari', 'final'], sonraki = sira[sira.indexOf(ak) + 1];
    const w = r.shuffle(kazananlar.slice());
    const ciftler = ak === 'po' ? r.shuffle(Kp.ilk8.slice()).map((s, i) => [w[i], s]) : eslestirRastgele(w, r);   // ilk 8 rövanşı evinde oynar
    Kp.asamaAd = sonraki; turKur(sz, D, Kp.kod, null, r, { asama: sonraki, ciftler }); yeni += ciftler.length * 2;
  }
  return yeni;
}
/* Avrupa maçı sonucu: galibiyet / beraberlik primi */
export function avrupaOdulu(D, m) {
  const A = AVRUPA[m.kupa]; if (!A || m.asama !== 'lig' || !m.s) return;
  const [a, b] = m.s;
  if (a > b) odul(D, m.ev, A.odul.galibiyet); else if (b > a) odul(D, m.dep, A.odul.galibiyet); else { odul(D, m.ev, A.odul.beraberlik); odul(D, m.dep, A.odul.beraberlik); }
}
export const ASAMA_AD = { lig: 'Lig aşaması', po: 'Play-off', son16: 'Son 16', ceyrek: 'Çeyrek final', yari: 'Yarı final', final: 'Final', r32: 'Son 32', r16: 'Son 16' };
export function asamaAdi(m) {
  const U = Object.values(ULUSAL).find(u => u.kod === m.kupa);
  if (U) { const a = U.asama.find(x => x[0] === m.asama); return a ? a[1] : m.asama; }
  return m.asama === 'lig' ? `Lig aşaması ${m.md}. maç` : ASAMA_AD[m.asama] || m.asama;
}

/* kadrosuz kulüp (2. lig ya da yabancı) senin rakibin olunca kadrosu üretilir */
export function kadroHazirla(D, K) {
  if (!K?.hafif) return;
  const r = rng((hash(K.id) ^ D.tohum) >>> 0), kullanilan = kullanilanIsimler(D);
  K.hafif = false;
  kadroUret(r, D, K, K.seviye, kullanilan, () => `o${D.sonId++}`, D.sezon);
  if (K.lig === 'yd') for (const id of K.oyuncular) {
    const o = D.oyuncular[id];
    if (UYRUK[K.ulke] && r() < 0.6) { o.uyruk = K.ulke; Object.assign(o, isimUret(r, K.ulke, kullanilan)); }
    o.muaf = true;
  }
  K.maasButcesi = yuvarla(K.oyuncular.reduce((s, id) => s + D.oyuncular[id].sozlesme.maas, 0) * 1.1);
}
