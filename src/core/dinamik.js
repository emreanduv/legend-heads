/* Soyunma odası dinamikleri (FM'deki gibi): hiyerarşi, sosyal gruplar, takım uyumu ve takım toplantısı.
   Hiyerarşi kıdemden (kulüpteki yıl), kaptanlıktan, yetenekten, liderlik özelliğinden ve yaştan çıkar.
   Takım liderlerinin morali her hafta takıma yayılır; bir lider ya da etkili oyuncu kulüpten ayrılınca takım sarsılır.
   Uyum maç motoruna küçük bir pay olarak gider. Hesaplar her seferinde dünyadan yapılır, kayda yalnız son liderler yazılır. */
import { gecmis } from './gecmis.js';
import { moralAl, moralEkle } from './iliski.js';
import { clamp, hash } from './rng.js';
import { T } from './metin.js';
import { ek } from './dil.js';
import { uyrukBilgi } from '../data/names/havuz.js';

const ad = o => `${o.ad} ${o.soyad}`.trim();

/* kulüpteki yıl: gerçek geçmişte ve oyunda bu kulüpte art arda geçen sezonlar */
export function kidem(D, o) {
  try {
    const S = gecmis(D, o).satir.filter(s => !s.kiralik);
    let yb = null;
    for (let i = S.length - 1; i >= 0; i--) { if (S[i].kulup?.id !== o.kulup) break; yb = S[i].yb; }
    return yb ? clamp(D.sezon - yb + 1, 1, 20) : 1;
  } catch { return 1; }
}

export function hiyerarsi(D, kid, kaptan) {
  const O = (D.kulupler[kid]?.oyuncular || []).map(id => D.oyuncular[id]).filter(o => o && !o.kiralik);
  const caSira = [...O].sort((a, b) => b.ca - a.ca).map(o => o.id);
  const L = O.map(o => {
    const kd = kidem(D, o), r = caSira.indexOf(o.id);
    const p = kd * 5 + (o.id === kaptan ? 30 : 0) + (r < 3 ? 16 - r * 4 : r < 8 ? 4 : 0) + ((o.oz?.lid ?? 10) - 10) * 2.2 + (o.yas >= 29 ? 8 : o.yas >= 26 ? 3 : o.yas <= 20 ? -6 : 0);
    return { o, kd, p };
  }).sort((a, b) => b.p - a.p);
  L.forEach((x, i) => { x.seviye = i < 3 ? 'lider' : i < 8 ? 'etkili' : 'diger'; });
  return L;
}

/* sosyal gruplar: aynı uyruktan yabancılar, gençler, kıdemliler */
export function gruplar(D, kid, H, kar) {
  const G = [];
  const uy = {}; for (const x of H) (uy[x.o.uyruk] ||= []).push(x);
  const ana = Object.entries(uy).sort((a, b) => b[1].length - a[1].length)[0]?.[0];
  for (const [u, L] of Object.entries(uy)) if (u !== ana && L.length >= 2) G.push({ tur: 'uyruk', ad: uyrukBilgi(u).ad, bayrak: u, L });
  const genc = H.filter(x => x.o.yas <= 21), kidemli = H.filter(x => x.kd >= 4 || x.o.yas >= 31);
  if (genc.length >= 3) G.push({ tur: 'genc', ad: T('Gençler', 'Youngsters'), L: genc });
  if (kidemli.length >= 3) G.push({ tur: 'kidemli', ad: T('Kıdemliler', 'Senior players'), L: kidemli });
  if (ana) G.unshift({ tur: 'cekirdek', ad: T('Çekirdek kadro', 'Core group'), bayrak: ana, L: uy[ana] });
  for (const g of G) g.moral = g.L.reduce((s, x) => s + moralAl(kar, x.o.id), 0) / g.L.length;
  return G;
}

/* takım uyumu 0–100: kıdem, yeni gelenlerin oranı, liderlerin morali ve gruplar arası moral farkı */
export function dinamik(kar, D) {
  const H = hiyerarsi(D, kar.kulup, kar.taktik?.kaptan), G = gruplar(D, kar.kulup, H, kar);
  const n = H.length || 1, ortKd = H.reduce((s, x) => s + Math.min(x.kd, 6), 0) / n, yeni = H.filter(x => x.kd <= 1).length / n;
  const lid = H.filter(x => x.seviye === 'lider'), lm = lid.length ? lid.reduce((s, x) => s + moralAl(kar, x.o.id), 0) / lid.length : 13;
  const gm = G.map(g => g.moral), sap = gm.length > 1 ? Math.max(...gm) - Math.min(...gm) : 0;
  const uyum = clamp(Math.round(48 + ortKd * 6 - yeni * 35 + (lm - 13) * 3 - Math.max(0, sap - 2) * 3), 5, 98);
  return { H, G, uyum, lm, yeni };
}
export const uyumYazi = u => u >= 80 ? T('Çok sıkı', 'Very tight') : u >= 65 ? T('İyi', 'Good') : u >= 45 ? T('Fena değil', 'Fair') : u >= 30 ? T('Dağınık', 'Unsettled') : T('Kopuk', 'Fractured');

/* her hafta: liderlerin morali yayılır; ayrılan lider/etkili oyuncu takımı sarsar. Dönen: posta ya da null */
export function dinamikHaftalik(kar, D) {
  const d = dinamik(kar, D), simdi = d.H.filter(x => x.seviye !== 'diger').map(x => x.o.id);
  for (const x of d.H) if (x.seviye === 'diger') moralEkle(kar, x.o.id, clamp((d.lm - 13) * 0.12, -0.6, 0.6));
  const once = kar.liderKulup === kar.kulup ? kar.liderler || [] : [], giden = once.filter(id => D.oyuncular[id]?.kulup !== kar.kulup);
  kar.liderler = simdi; kar.liderKulup = kar.kulup;
  if (!giden.length) return null;
  const o = D.oyuncular[giden[0]]; if (!o) return null;
  for (const x of d.H) moralEkle(kar, x.o.id, -0.8 * Math.min(2, giden.length));
  return { kat: 'oyuncu', onem: 1, baslik: T(`Soyunma odası ${ek(ad(o), 'in')} ayrılığıyla sarsıldı`, `The dressing room is shaken by ${ad(o)}'s departure`),
    metin: T(`${ad(o)} takımın sözü geçen isimlerindendi. Ayrılığı soyunma odasında moralleri bozdu; yeni liderlerin öne çıkması biraz zaman alacak.\n\nTakım toplantısı yapmak ya da yeni kaptanı belirlemek ortamı yatıştırabilir.`,
      `${ad(o)} was one of the most influential voices in the squad. His departure has hit morale in the dressing room; it will take time for new leaders to emerge.\n\nA team meeting or naming a new captain may help settle things.`),
    eylem: { act: 'nav', v: 'dinamik', etiket: T('🤝 Dinamikler', '🤝 Dynamics') } };
}

/* takım toplantısı: 14 günde bir. Tepki son maçlara ve kişiliklere göre */
export const TOPLANTI = [['ovgu', '👏 Takımı öv'], ['elestiri', '😠 Performansı eleştir'], ['sakin', '🤝 Baskıyı al, sakinleştir'], ['hedef', '🎯 Hedefi hatırlat']];
export const toplantiBekle = (kar, gun) => kar.toplanti ? Math.max(0, 14 - Math.round((Date.parse(gun) - Date.parse(kar.toplanti)) / 864e5)) : 0;
export function toplanti(kar, D, tur, gun, form) {
  if (toplantiBekle(kar, gun)) return null;
  const d = dinamik(kar, D), iyi = form >= 0.6, kotu = form <= 0.35;
  let olumlu = 0, olumsuz = 0;
  for (const x of d.H) {
    const k = x.o.kisilik || {}, r = (hash(x.o.id + gun + tur) % 100) / 100, agir = x.seviye === 'lider' ? 1.6 : x.seviye === 'etkili' ? 1.2 : 1;
    let e = 0;
    if (tur === 'ovgu') e = iyi ? 1.2 : kotu ? ((k.pro ?? 11) >= 14 ? -0.8 : 0.3) : 0.6;
    else if (tur === 'elestiri') e = kotu ? ((k.pro ?? 11) >= 13 || (k.hir ?? 11) >= 14 ? 1.1 : -0.6) : iyi ? -1.2 : ((k.bsk ?? 11) <= 8 ? -0.9 : 0.2);
    else if (tur === 'sakin') e = kotu || moralAl(kar, x.o.id) < 11 ? 1 : 0.2;
    else e = (k.hir ?? 11) >= 13 ? 0.9 : iyi ? 0.4 : -0.2;
    e += (r - 0.5) * 0.6;
    moralEkle(kar, x.o.id, e * agir * 0.8);
    if (e > 0.3) olumlu++; else if (e < -0.3) olumsuz++;
  }
  kar.toplanti = gun;
  const lid = d.H.find(x => x.seviye === 'lider')?.o, n = d.H.length || 1;
  const sonuc = olumlu > n * 0.6 ? 'cok' : olumlu > olumsuz ? 'iyi' : olumsuz > olumlu ? 'kotu' : 'karisik';
  const metin = {
    cok: T(`Toplantı çok iyi geçti. ${lid ? ad(lid) + ' söz alıp takım arkadaşlarına seslendi; ' : ''}oyuncular sözlerinize sahip çıktı.`, `The meeting went very well. ${lid ? ad(lid) + ' spoke up and rallied his team-mates; ' : ''}the players took your words on board.`),
    iyi: T('Oyuncuların çoğu mesajınızı olumlu karşıladı.', 'Most of the players responded well to your message.'),
    karisik: T('Tepkiler karışık: bazı oyuncular ikna oldu, bazıları emin değil.', 'Mixed reactions: some players were convinced, others not so sure.'),
    kotu: T(`Toplantı ters tepti; ${olumsuz} oyuncu sözlerinizden rahatsız oldu.`, `The meeting backfired; ${olumsuz} players were unhappy with what you said.`),
  }[sonuc];
  return { sonuc, metin, olumlu, olumsuz };
}

/* maç motoruna: uyumdan küçük bir pay (−0,015 … +0,015) */
export const uyumBonus = (kar, D) => { try { return (dinamik(kar, D).uyum - 55) * 0.0004; } catch { return 0; } };
