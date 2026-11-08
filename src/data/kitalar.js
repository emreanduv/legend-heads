/* Kıtalar ve ligler. Oyunun tanıdığı bütün birinci ligler burada; bir kariyerde hangileri olduğu dünyaya bağlıdır
   (eski kayıtlar 6 Avrupa ligiyle sürer, yeni kariyerler türetilmiş veride bulunan bütün liglerle kurulur).
   LIG_SIRASI (data/ligler.js) o anki dünyanın lig listesidir: ligSirasiAyarla(D) ile güncellenir. */
import { LIG_SIRASI } from './ligler.js';

export const AVRUPA_LIG = ['tr', 'en', 'es', 'it', 'de', 'fr'];
export const AMERIKA_LIG = ['br', 'ar', 'mx', 'us', 'co'];
export const AVRUPA2_LIG = ['nl', 'pt', 'be', 'sc', 'at', 'gr'];          // 3. aşama: Avrupa'nın ikinci halkası
export const ASYA_LIG = ['jp', 'kr', 'sa', 'qa', 'cn', 'au'];
export const AFRIKA_LIG = ['eg', 'ma', 'za', 'dz', 'tn'];
export const TUM_LIGLER = [...AVRUPA_LIG, ...AVRUPA2_LIG, ...AMERIKA_LIG, ...ASYA_LIG, ...AFRIKA_LIG];
/* gerçek fikstür ve sonuçların geldiği ligler (Challenge Modu) */
export const GERCEK_LIGLER = AVRUPA_LIG;

export const KITALAR = [
  { kod: 'avrupa', ad: 'Avrupa', simge: '🌍', ligler: [...AVRUPA_LIG, ...AVRUPA2_LIG] },
  { kod: 'amerika', ad: 'Amerika', simge: '🌎', ligler: AMERIKA_LIG },
  { kod: 'asya', ad: 'Asya', simge: '🌏', ligler: ASYA_LIG },
  { kod: 'afrika', ad: 'Afrika', simge: '🌍', ligler: AFRIKA_LIG },
];
export const kitaOf = lk => KITALAR.find(k => k.ligler.includes(lk.slice(0, 2)))?.kod || 'avrupa';

/* ülke bayrakları (lig seçimi ve listelerde) */
export const LIG_BAYRAK = { tr: '🇹🇷', en: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', es: '🇪🇸', it: '🇮🇹', de: '🇩🇪', fr: '🇫🇷', br: '🇧🇷', ar: '🇦🇷', mx: '🇲🇽', us: '🇺🇸', co: '🇨🇴', jp: '🇯🇵', kr: '🇰🇷', sa: '🇸🇦', qa: '🇶🇦', cn: '🇨🇳', eg: '🇪🇬', ma: '🇲🇦', za: '🇿🇦', dz: '🇩🇿', tn: '🇹🇳', nl: '🇳🇱', pt: '🇵🇹', be: '🇧🇪', sc: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', at: '🇦🇹', gr: '🇬🇷', au: '🇦🇺' };

/* lig başına sabitler (yeni ligler). Avrupa liglerinin değerleri kendi dosyalarında durur. */
export const LIG_EK = {
  br: { ad: 'Amazon Ligi', ulke: 'Brezilya', itibar: .76, deger: .55, uyruk: 'BR', dusme: 4 },
  ar: { ad: 'Pampa Ligi', ulke: 'Arjantin', itibar: .72, deger: .45, uyruk: 'AR', dusme: 2 },
  mx: { ad: 'Aztek Ligi', ulke: 'Meksika', itibar: .7, deger: .5, uyruk: 'MX', dusme: 0 },
  us: { ad: 'Yeni Dünya Ligi', ulke: 'ABD', itibar: .7, deger: .55, uyruk: 'US', dusme: 0 },
  co: { ad: 'And Ligi', ulke: 'Kolombiya', itibar: .62, deger: .35, uyruk: 'CO', dusme: 2 },
  jp: { ad: 'Fuji Ligi', ulke: 'Japonya', itibar: .66, deger: .42, uyruk: 'JP', dusme: 3 },
  kr: { ad: 'Han Ligi', ulke: 'Güney Kore', itibar: .62, deger: .35, uyruk: 'KR', dusme: 1 },
  sa: { ad: 'Necd Ligi', ulke: 'Suudi Arabistan', itibar: .72, deger: .6, uyruk: 'SA', dusme: 3 },
  qa: { ad: 'İnci Ligi', ulke: 'Katar', itibar: .58, deger: .4, uyruk: 'QA', dusme: 1 },
  cn: { ad: 'Yangtze Ligi', ulke: 'Çin', itibar: .58, deger: .35, uyruk: 'CN', dusme: 2 },
  eg: { ad: 'Nil Ligi', ulke: 'Mısır', itibar: .58, deger: .2, uyruk: 'EG', dusme: 3 },
  ma: { ad: 'Atlas Ligi', ulke: 'Fas', itibar: .58, deger: .2, uyruk: 'MA', dusme: 2 },
  za: { ad: 'Kap Ligi', ulke: 'Güney Afrika', itibar: .55, deger: .18, uyruk: 'ZA', dusme: 1 },
  dz: { ad: 'Sahra Ligi', ulke: 'Cezayir', itibar: .54, deger: .15, uyruk: 'DZ', dusme: 3 },
  tn: { ad: 'Kartaca Ligi', ulke: 'Tunus', itibar: .54, deger: .15, uyruk: 'TN', dusme: 2 },
  nl: { ad: 'Lale Ligi', ulke: 'Hollanda', itibar: .8, deger: .65, uyruk: 'NL', dusme: 2 },
  pt: { ad: 'Lusitanya Ligi', ulke: 'Portekiz', itibar: .82, deger: .7, uyruk: 'PT', dusme: 2 },
  be: { ad: 'Brabant Ligi', ulke: 'Belçika', itibar: .76, deger: .55, uyruk: 'BE', dusme: 1 },
  sc: { ad: 'Kaledonya Ligi', ulke: 'İskoçya', itibar: .66, deger: .35, uyruk: 'SC', dusme: 1 },
  at: { ad: 'Alp Ligi', ulke: 'Avusturya', itibar: .66, deger: .35, uyruk: 'AT', dusme: 1 },
  gr: { ad: 'Olimpos Ligi', ulke: 'Yunanistan', itibar: .68, deger: .35, uyruk: 'GR', dusme: 2 },
  au: { ad: 'Güney Haç Ligi', ulke: 'Avustralya', itibar: .56, deger: .25, uyruk: 'AU', dusme: 0 },
};

/* o anki dünyanın birinci ligleri (sıra korunur) */
export function ligSirasiAyarla(D) {
  if (!D?.ligler) return LIG_SIRASI;
  const yeni = TUM_LIGLER.filter(lk => D.ligler[lk]);
  if (yeni.length && (yeni.length !== LIG_SIRASI.length || yeni.some((k, i) => LIG_SIRASI[i] !== k))) { LIG_SIRASI.length = 0; LIG_SIRASI.push(...yeni); }
  return LIG_SIRASI;
}
