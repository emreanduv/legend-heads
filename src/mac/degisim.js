/* Oyuncu değişikliği: kim yorgun, kim etkisiz, kim ikinci sarıya yakın ve yerine kim uygun (4.34). Yalnız okur, rastgelelik yoktur.
   Hem değişiklik penceresi ve kulübe, hem de menajerin maçtan önce kurduğu değişiklik kuralları (T[t].deg) buradan karar verir.
   Kurallar dizilişe ve yerlere dokunmaz: giren oyuncu çıkanın yerinde oynar. Bir değişiklik hakkı her zaman sakatlığa ayrılır. */
import { uyum } from '../core/taktik.js';
export const YORGUN = 0.82, ETKISIZ = 6.5;
const hucumcu = p => p.hat === 'F' || p.hat === 'K2' || p.rol === 'OOS' || p.rol === 'SĞO' || p.rol === 'SLO', ortaSaha = p => p.hat === 'O' || p.hat === 'DO';
const enCok = (L, f) => L.reduce((e, p) => !e || f(p) > f(e) ? p : e, null);
/* kart riski: savunmacı ve ön libero daha çok ikili mücadeleye girer; sert oyuncuda daha yüksek */
const kartRiski = p => (p.hat === 'D' || p.hat === 'DO' ? 1 : 0) + (p.a?.agr || 0) * 0.5;
export const yedekPuani = (o, rol) => uyum(o, rol) * (o.ca || 100) * (0.7 + 0.3 * Math.min(1, (o.kondisyon ?? 100) / 100));
/* kondisyonu eşiğin altına inenin özellikleri düşer (10 puan = 1,0); oyuna yeni giren yarım saat taze ayakla oynar. Motor bunu dakikada bir uygular */
export const YOR_ESIK = 0.82, YOR_GUC = 2, TAZE = 0.28, TAZE_DK = 30;
export const yorgunluk = (p, dk) => Math.max(0, YOR_ESIK - p.kond) * YOR_GUC - (p.girdi != null && dk - p.girdi < TAZE_DK ? TAZE : 0);
/* değişikliğin beklenen kazancı (özellik birimi): güç ve yer farkı + çıkanın yorgunluğu + girenin taze ayağı. 10 güç puanı ≈ 1 özellik puanı */
export const degKazanci = (M, p, o) => ((o.ca || 100) * uyum(o, p.rol) - (p.o.ca || 100) * uyum(p.o, p.rol)) / 100 + yorgunluk(p, Math.floor(M.clock / 60) + 1) + TAZE;
/* p'nin yerine en uygun yedek: yer uyumu, güç ve kondisyon birlikte; yeri tutmayan (uyum < 0.6) önerilmez */
export const uygunYedek = (M, t, p, haric = []) => enCok(M.yedek[t].filter(o => (o.mevki === 'KL') === !!p.gk && !haric.includes(o) && uyum(o, p.rol) >= 0.6), o => yedekPuani(o, p.rol));
/* sahadaki takım: { yorgun, etkisiz, kart } → oyuncu ya da null */
export function dikkat(M, t) {
  const S = M.players.filter(p => p.team === t && !p.gk && !p.sakat), eski = S.filter(p => p.girdi == null), dk = Math.floor(M.clock / 60) + 1;
  const y = enCok(S, p => -p.kond), h = dk >= 30 ? enCok(eski.filter(hucumcu), p => -M.not(p)) : null, k = enCok(S.filter(p => p.sari), kartRiski);
  return { yorgun: y && y.kond < YORGUN ? y : null, etkisiz: h && M.not(h) < ETKISIZ ? h : null, kart: k };
}
export const DEG_KURAL = [['kart', 'Sarı kartlı savunmacı çıksın', 'Take off a booked defender'], ['yorgun', 'En yorgun orta saha çıksın', 'Take off the most tired midfielder'], ['etkisiz', 'Notu en düşük forvet çıksın', 'Take off the lowest-rated forward']];
/* kuralın şu an çıkaracağı oyuncu ve yerine girecek; şartı tutmuyorsa null (yorgun değilse, notu iyiyse değişiklik yapılmaz) */
export function kuralAdayi(M, t, k) {
  const S = M.players.filter(p => p.team === t && !p.gk && !p.sakat && p.girdi == null);
  const p = k === 'kart' ? enCok(S.filter(p => p.sari && (p.hat === 'D' || p.hat === 'DO')), kartRiski)
    : k === 'yorgun' ? enCok(S.filter(p => ortaSaha(p) && p.kond < YORGUN), p => -p.kond) : enCok(S.filter(p => hucumcu(p) && M.not(p) < ETKISIZ), p => -M.not(p));
  const giren = p && uygunYedek(M, t, p); 
  if (!giren || (k !== 'kart' && degKazanci(M, p, giren) < (k === 'etkisiz' ? -0.1 : 0))) return null;   // yedek belirgin biçimde zayıfsa çıkarmak zarar verir
  return { kural: k, aday: p, giren };
}
export const kuralNedeni = (M, x) => x.kural === 'kart' ? ['sarı kartı var', 'on a yellow card'] : x.kural === 'yorgun' ? [`yorgun, kondisyon %${Math.round(x.aday.kond * 100)}`, `tired, condition ${Math.round(x.aday.kond * 100)}%`] : [`maç notu ${M.not(x.aday).toFixed(1).replace('.', ',')}`, `match rating ${M.not(x.aday).toFixed(1)}`];
