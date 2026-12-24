/* Maç havası (G131): maç güneşle başlayıp yağmurla bitebilir. Hava tarihten (ay), ev sahibinin ülkesinden ve maç kimliğinden
   belirlenir: aynı maç hep aynı havayla oynanır (kayıttan dönülse de). Motor ıslaklığı buna göre yavaş yavaş artırır ve azaltır.
   tur: acik (açık) · bulut · yagmur · saganak · kar */
import { rng, hash } from './rng.js';

// ay başına yağışlı maç olasılığı (kaba iklim: Kuzey Avrupa daha yağışlı, Akdeniz yazın kuru); kar yalnız kışın ve soğuk ülkelerde
const YAGIS = { en: [.42, .36, .34, .3, .28, .26, .26, .3, .3, .38, .42, .42], de: [.34, .3, .3, .28, .3, .32, .32, .3, .26, .28, .32, .34], tr: [.36, .32, .28, .24, .18, .1, .05, .05, .1, .2, .28, .36],
  es: [.22, .2, .2, .22, .18, .1, .04, .06, .14, .24, .24, .24], it: [.26, .24, .24, .26, .22, .14, .08, .1, .18, .28, .3, .28], fr: [.32, .28, .28, .28, .28, .24, .2, .22, .24, .3, .32, .34] };
const KAR = { de: [.12, .1, .04, 0, 0, 0, 0, 0, 0, 0, .03, .08], tr: [.06, .05, .02, 0, 0, 0, 0, 0, 0, 0, .01, .04], en: [.04, .04, .01, 0, 0, 0, 0, 0, 0, 0, 0, .02], fr: [.03, .03, 0, 0, 0, 0, 0, 0, 0, 0, 0, .02], it: [.02, .02, 0, 0, 0, 0, 0, 0, 0, 0, 0, .01], es: [.01, .01, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };

export function havaUret(tarih, ulke, tohum = '') {
  const ay = Math.max(0, Math.min(11, (+String(tarih || '').slice(5, 7) || 9) - 1)), u = YAGIS[ulke] ? ulke : 'en';
  const r = rng(hash(`hava|${tohum}|${String(tarih || '').slice(0, 10)}`));
  const pY = YAGIS[u][ay] * (ulke && !YAGIS[ulke] ? 0.9 : 1), pK = (KAR[u] || [])[ay] || 0;
  const yagis = () => { const x = r(); return x < pK / Math.max(pY + pK, 1e-9) * 0.9 && pK ? 'kar' : x < 0.75 ? 'yagmur' : 'saganak'; };
  const x = r();
  const bas = x < pK ? 'kar' : x < pK + pY * 0.55 ? (r() < 0.75 ? 'yagmur' : 'saganak') : x < pK + pY * 0.55 + 0.25 ? 'bulut' : 'acik';
  const akis = [{ dk: 0, tur: bas }];
  const degis = r() < (bas === 'acik' || bas === 'bulut' ? pY * 0.9 + pK : 0.4);   // değişen hava: kuru başlayıp yağışa döner ya da yağış diner
  if (degis) {
    const dk = Math.round(15 + r() * 65);
    akis.push({ dk, tur: bas === 'acik' || bas === 'bulut' ? yagis() : (r() < 0.6 ? 'bulut' : 'acik') });
  }
  return { akis };
}
/* kariyer maçı: tarih, ev sahibinin ülkesi ve fikstür kimliği (maç önü tahmini ile maçın kendisi aynı sonucu verir) */
export function macHavasi(D, fikstur, evId, depId, gunYedek = '') {
  const gun = String(fikstur?.zaman || gunYedek || '').slice(0, 10);
  return havaUret(gun, String(D.kulupler[evId]?.lig || '').slice(0, 2), fikstur?.id || `hz|${evId}|${depId}|${gun}`);
}
/* maç önü tahmini: "🌤️ Açık · 55' civarı 🌧️ yağmur bekleniyor" */
export function havaTahmin(H, en = false) {
  const a = H.akis, ad = t => HAVA_AD[t][en ? 1 : 0];
  const s = `${HAVA_IKON[a[0].tur]} ${ad(a[0].tur)}`;
  if (a.length < 2) return s;
  const d = Math.round(a[1].dk / 5) * 5, ISL = t => ISLAK[t] > 0;
  return s + (en ? ` · ${ISL(a[1].tur) ? `${ad(a[1].tur).toLowerCase()} expected around ${d}'` : `clearing around ${d}'`}` : ` · ${d}' civarı ${ISL(a[1].tur) ? `${HAVA_IKON[a[1].tur]} ${ad(a[1].tur).toLowerCase().replace(/lı$|lu$|lü$|li$/, '')} bekleniyor` : 'havanın açılması bekleniyor'}`);
}
export const HAVA_AD = { acik: ['Açık', 'Clear'], bulut: ['Bulutlu', 'Cloudy'], yagmur: ['Yağmurlu', 'Rain'], saganak: ['Sağanak', 'Downpour'], kar: ['Karlı', 'Snow'] };
export const HAVA_IKON = { acik: '🌤️', bulut: '☁️', yagmur: '🌧️', saganak: '⛈️', kar: '🌨️' };
export const ISLAK = { acik: 0, bulut: 0, yagmur: 0.65, saganak: 1, kar: 0.8 };   // zeminin varacağı ıslaklık
