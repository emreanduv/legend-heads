/* Sakatlıklar: gerçekçi sıklık ve süre. UEFA sakatlık çalışmalarındaki düzeye yakın:
   takım başına maç başına ~0,13 zaman kaybettiren sakatlık; çoğu 1–4 hafta, çapraz bağ gibi uzunlar nadir.
   Riski oyuncunun gizli sakatlık eğilimi, yorgunluğu ve yaşı belirler; süreyi kulübün sağlık ekibi biraz kısaltır. */

const TUR = {
  kisa: ['Kas yorgunluğu', 'Ayak bileği burkulması', 'Diz darbesi', 'Hafif hamstring zorlanması', 'Sırt ağrısı'],
  orta: ['Hamstring sakatlığı', 'Kasık sakatlığı', 'Baldır kası yırtığı', 'Ayak bileği bağ zorlanması', 'Uyluk kası zorlanması'],
  uzun: ['Diz iç yan bağ zorlanması', 'Uyluk kası yırtığı', 'Ayakta stres kırığı', 'Omuz çıkığı'],
  cokUzun: [['Çapraz bağ kopması', 200, 260], ['Aşil tendonu yırtığı', 170, 220], ['Menisküs yırtığı', 80, 120], ['Kaval kemiği kırığı', 110, 160]],
};
import { oynayamaz } from './kural.js';
import { clamp, hash } from './rng.js';
const h01 = s => (hash(s) % 10000) / 10000;
export function egilim(o) {                                                 // gizli sakatlık eğilimi (1–20, yüksek = sık sakatlanır)
  if (o.sakatlik == null) o.sakatlik = clamp(Math.round(1 + (h01(o.id + 's1') + h01(o.id + 's2')) * 9.5), 1, 20);
  return o.sakatlik;
}
/* tek bir oyuncunun 90 dakikalık maçtaki sakatlanma olasılığı */
export function macRiski(o, kond = 1) {
  const e = egilim(o);
  const f = 0.5 + (e - 1) / 19 * 1.5;                                        // 0,5 – 2,0
  const yorgun = kond < 0.6 ? 1.6 : kond < 0.75 ? 1.25 : 1;
  const yas = o.yas >= 32 ? 1.2 : o.yas <= 19 ? 0.9 : 1;
  return 0.022 * f * yorgun * yas;                                          // antrenman sakatlıkları da bu orana dahil
}
export function sakatlikUret(o, r, K, tarih) {
  const u = r();
  let tur, gun;
  if (u < 0.55) { tur = r.pick(TUR.kisa); gun = r.int(3, 10); }
  else if (u < 0.83) { tur = r.pick(TUR.orta); gun = r.int(11, 28); }
  else if (u < 0.955) { tur = r.pick(TUR.uzun); gun = r.int(29, 75); }
  else { const [t, a, b] = r.pick(TUR.cokUzun); tur = t; gun = r.int(a, b); }
  const saglik = K?.ekip?.saglik ?? K?.ekip?.antrenor ?? 10;
  gun = Math.max(2, Math.round(gun * (1.18 - saglik / 55)));                // fizyoterapist/sağlık ekibi: zayıf ekip %16 uzatır, çok iyi ekip %18'e kadar kısaltır
  const bitis = new Date(new Date(tarih).getTime() + gun * 864e5).toISOString().slice(0, 10);
  return { tur, gun, bas: String(tarih).slice(0, 10), bitis };
}
export const sakatMi = (o, tarih) => !!o?.sakat && o.sakat.bitis > String(tarih || '').slice(0, 10);
/* iyileşenleri kadroya döndür: tarih geçtiyse sakatlık silinir */
export function iyilestir(D, tarih) {
  const t = String(tarih).slice(0, 10);
  if (!D.sakatlar?.length) return;
  D.sakatlar = D.sakatlar.filter(id => { const o = D.oyuncular[id]; if (!o?.sakat) return false; if (o.sakat.bitis <= t) { delete o.sakat; return false; } return true; });
}
export function sakatla(D, o, s) {
  o.sakat = s; (D.sakatlar ||= []).includes(o.id) || D.sakatlar.push(o.id);
  o.sakatGun = (o.sakatGun || 0) + s.gun;
}
import { DILK } from './metin.js';
export const donusYazi = s => { const g = Math.ceil(s.gun / 7); return DILK.en ? (s.gun <= 10 ? `${s.gun} days` : g <= 8 ? `~${g} weeks` : `~${Math.round(s.gun / 30)} months`) : s.gun <= 10 ? `${s.gun} gün` : g <= 8 ? `~${g} hafta` : `~${Math.round(s.gun / 30)} ay`; };

const SAV = ['STP', 'SĞB', 'SLB'], ORTA = ['DOS', 'MOS', 'OOS', 'SĞO', 'SLO'], HUC = ['SĞK', 'SLK', 'SF'];
/* ekransız maç: oynayan (sağlam en iyi 14) oyunculara risk uygula; oynayanları da döndür */
export function simMac(D, kid, zaman, r) {
  const K = D.kulupler[kid]; if (!K || K.hafif) return { oynayan: [], sakat: [] };
  const t = String(zaman).slice(0, 10);
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !sakatMi(o, t) && !oynayamaz(o) && !(o.ceza > 0) && !o.milliTurnuva).sort((a, b) => b.ca - a.ca);
  /* dengeli ilk 11: bir kaleci, dört savunmacı, üç orta saha, üç hücumcu (eksik kalan yer en iyi kalanla dolar); yedekler saha oyuncusu */
  const kl = O.find(o => o.mevki === 'KL'), saha = O.filter(o => o.mevki !== 'KL'), secil = new Set(kl ? [kl] : []);
  for (const [grup, n] of [[SAV, 4], [ORTA, 3], [HUC, 3]]) for (const o of saha.filter(o => grup.includes(o.mevki)).slice(0, n)) secil.add(o);
  for (const o of saha) { if (secil.size >= 11) break; secil.add(o); }
  const ilk = O.filter(o => secil.has(o)).sort((a, b) => (a.mevki === 'KL' ? -1 : 0) - (b.mevki === 'KL' ? -1 : 0)), yedek = saha.filter(o => !secil.has(o)).slice(0, 3);
  const oynayan = ilk.concat(yedek.filter(() => r() < 0.75));
  const sakat = [];
  for (const o of oynayan) if (r() < macRiski(o, 1) * (oynayan.indexOf(o) >= 11 ? 0.4 : 1)) { const s = sakatlikUret(o, r, K, zaman); sakatla(D, o, s); sakat.push(o); }
  return { oynayan, sakat };
}
