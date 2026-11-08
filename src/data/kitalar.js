/* Kıtalar ve ligler. Oyunun tanıdığı bütün birinci ligler burada; bir kariyerde hangileri olduğu dünyaya bağlıdır
   (eski kayıtlar 6 Avrupa ligiyle sürer, yeni kariyerler türetilmiş veride bulunan bütün liglerle kurulur).
   LIG_SIRASI (data/ligler.js) o anki dünyanın lig listesidir: ligSirasiAyarla(D) ile güncellenir. */
import { LIG_SIRASI } from './ligler.js';

export const AVRUPA_LIG = ['tr', 'en', 'es', 'it', 'de', 'fr'];
export const AMERIKA_LIG = ['br', 'ar', 'mx', 'us', 'co'];
export const TUM_LIGLER = [...AVRUPA_LIG, ...AMERIKA_LIG];
/* gerçek fikstür ve sonuçların geldiği ligler (Challenge Modu) */
export const GERCEK_LIGLER = AVRUPA_LIG;

export const KITALAR = [
  { kod: 'avrupa', ad: 'Avrupa', simge: '🌍', ligler: AVRUPA_LIG },
  { kod: 'amerika', ad: 'Amerika', simge: '🌎', ligler: AMERIKA_LIG },
];
export const kitaOf = lk => KITALAR.find(k => k.ligler.includes(lk.slice(0, 2)))?.kod || 'avrupa';

/* ülke bayrakları (lig seçimi ve listelerde) */
export const LIG_BAYRAK = { tr: '🇹🇷', en: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', es: '🇪🇸', it: '🇮🇹', de: '🇩🇪', fr: '🇫🇷', br: '🇧🇷', ar: '🇦🇷', mx: '🇲🇽', us: '🇺🇸', co: '🇨🇴' };

/* lig başına sabitler (yeni ligler). Avrupa liglerinin değerleri kendi dosyalarında durur. */
export const LIG_EK = {
  br: { ad: 'Amazon Ligi', ulke: 'Brezilya', itibar: .76, deger: .55, uyruk: 'BR', dusme: 4 },
  ar: { ad: 'Pampa Ligi', ulke: 'Arjantin', itibar: .72, deger: .45, uyruk: 'AR', dusme: 2 },
  mx: { ad: 'Aztek Ligi', ulke: 'Meksika', itibar: .7, deger: .5, uyruk: 'MX', dusme: 0 },
  us: { ad: 'Yeni Dünya Ligi', ulke: 'ABD', itibar: .7, deger: .55, uyruk: 'US', dusme: 0 },
  co: { ad: 'And Ligi', ulke: 'Kolombiya', itibar: .62, deger: .35, uyruk: 'CO', dusme: 2 },
};

/* o anki dünyanın birinci ligleri (sıra korunur) */
export function ligSirasiAyarla(D) {
  if (!D?.ligler) return LIG_SIRASI;
  const yeni = TUM_LIGLER.filter(lk => D.ligler[lk]);
  if (yeni.length && (yeni.length !== LIG_SIRASI.length || yeni.some((k, i) => LIG_SIRASI[i] !== k))) { LIG_SIRASI.length = 0; LIG_SIRASI.push(...yeni); }
  return LIG_SIRASI;
}
