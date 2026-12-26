/* Kulüp tesisleri (FM'deki gibi): antrenman tesisi ve altyapı tesisi, 1–20.
   Antrenman tesisi oyuncuların sezonluk gelişimini, altyapı tesisi her yaz altyapıdan gelen gençlerin kalitesini ve sayısını etkiler.
   Kaydı olmayan kulübün seviyesi itibarından türetilir (bütün dünyada aynı kural; eski kayıtlar da çalışır).
   Menajer yılda bir kez yönetimden yatırım isteyebilir: yönetimin güveni ve transfer bütçesi yeterliyse onaylanır,
   bedel transfer bütçesinden düşer, inşaat birkaç ay sürer ve bitince seviye bir artar. */
import { clamp, hash } from './rng.js';
import { ligItibar, yuvarla } from './dunya.js';
import { T } from './metin.js';

export const TESIS = {
  antrenman: { ad: 'Antrenman tesisi', ikon: '🏋️', gun: 90, etki: 'Oyuncuların sezonluk gelişimi' },
  altyapi: { ad: 'Altyapı tesisi', ikon: '🌱', gun: 120, etki: 'Altyapıdan gelen gençlerin kalitesi ve sayısı' },
};
/* antrenman tesisinin bir seviyesi antrenörün bir puanı kadar etkili (25 Ara 2026, Emre onayı: €6,3 M'luk seviye %0,8 getiriyordu; artık ~%1,8) */
export const TESIS_ADIM = 50;
export const tesisSeviye = (K, tur) => K?.tesis?.[tur] ?? clamp(Math.round(3 + (K?.itibar ?? 50) / 7 + ((hash((K?.id || '') + tur) % 3) - 1)), 1, 18);
export const tesisYazi = s => s >= 18 ? T('Dünya klası', 'World class') : s >= 15 ? T('Mükemmel', 'Excellent') : s >= 12 ? T('Çok iyi', 'Very good') : s >= 9 ? T('İyi', 'Good') : s >= 6 ? T('Orta', 'Average') : s >= 3 ? T('Zayıf', 'Poor') : T('Yetersiz', 'Inadequate');

/* G139: bir sonraki seviyenin gerçek etkisi, evrim.js'deki formüllerle aynı hesap (değişirse ikisi birlikte değişir).
   antrenman: gelişim çarpanı tf = 0.8 + antrenör/50 + (s-10)/TESIS_ADIM → seviye başına tf'ye +1/TESIS_ADIM
   altyapı: genç yetenek ×(0.94 + s/170), potansiyel +0.9·(s-10); 15. seviyeden sonra yılda %50 şansla bir genç daha */
export function tesisEtki(K, tur, s = tesisSeviye(K, tur)) {
  const yuz = x => (Math.round(x * 1000) / 10).toLocaleString(T('tr-TR', 'en-GB'));
  if (tur === 'antrenman') {
    const tf = 0.8 + (K?.ekip?.antrenor ?? 8) / 50 + (s - 10) / TESIS_ADIM;
    return T(`27 yaş altı oyuncuların gelişimi +%${yuz(1 / TESIS_ADIM / tf)}`, `development of players under 27 +${yuz(1 / TESIS_ADIM / tf)}%`);
  }
  const ek = s + 1 === 15 ? T(' · 15. seviye: her yaz %50 şansla bir genç daha', ' · level 15: 50% chance of an extra youngster every summer') : '';
  return T(`gelen gençlerin yeteneği +%${yuz((1 / 170) / (0.94 + s / 170))}, potansiyeli +0,9 puan${ek}`, `youth ability +${yuz((1 / 170) / (0.94 + s / 170))}%, potential +0.9${ek}`);
}

export function yatirimBedeli(K, tur) {
  const s = tesisSeviye(K, tur), it = ligItibar(K.lig);
  return yuvarla(Math.exp(0.62 * (K.guc ?? 4)) * 9e4 * it * it * (0.15 + s * 0.022));
}

/* yönetimden yatırım iste. Dönen: { tamam, metin } */
export function yatirimIste(kar, D, tur, gun) {
  const K = D.kulupler[kar.kulup], X = TESIS[tur]; if (!K || !X) return null;
  const s = tesisSeviye(K, tur), bedel = yatirimBedeli(K, tur), guven = kar.iliski?.guven ?? 50;
  if (kar.tesisIs) return { tamam: false, metin: T('Süren bir inşaat var; yönetim önce onun bitmesini bekliyor.', 'There is already a project under way; the board wants it finished first.') };
  if (kar.tesisSezon === D.sezon) return { tamam: false, metin: T('Bu sezon yönetimden zaten bir tesis yatırımı istedin. Gelecek sezon yeniden konuşabilirsin.', 'You have already asked the board for a facilities investment this season. You can raise it again next season.') };
  if (s >= 20) return { tamam: false, metin: T('Tesis zaten en üst seviyede.', 'The facility is already at the top level.') };
  if (guven < 45) { kar.tesisSezon = D.sezon; return { tamam: false, metin: T('Yönetim: "Önce sahada sonuç görmek istiyoruz. Şu an böyle bir harcamayı onaylayamayız." Birkaç iyi sonuçla güveni artırıp gelecek sezon yeniden iste.', 'The board: "We want to see results on the pitch first. We cannot approve that kind of spending right now." Win their trust with results and ask again next season.') }; }
  if (K.butce < bedel) return { tamam: false, metin: T(`Yönetim: "Fikir güzel ama transfer bütçemiz bu yatırımı (${Math.round(bedel / 1e5) / 10} milyon €) karşılamıyor." Oyuncu satıp bütçeyi açınca bu sezon yeniden isteyebilirsin.`, `The board: "A good idea, but our transfer budget cannot cover it (€${Math.round(bedel / 1e5) / 10}m)." Sell players to free up budget and you can ask again this season.`) };
  kar.tesisSezon = D.sezon;
  K.butce -= bedel;
  const bitis = new Date(Date.parse(gun + 'T12:00:00Z') + X.gun * 864e5).toISOString().slice(0, 10);
  kar.tesisIs = { tur, bitis, bedel };
  return { tamam: true, bedel, bitis, metin: T(`Yönetim onayladı. ${X.ad} için ${Math.round(bedel / 1e5) / 10} milyon € transfer bütçesinden ayrıldı; çalışmalar ${X.gun / 30} ay sürecek.`, `The board has approved it. €${Math.round(bedel / 1e5) / 10}m has been set aside from the transfer budget for the ${X.ad === 'Antrenman tesisi' ? 'training ground' : 'youth academy'}; the work will take ${X.gun / 30} months.`) };
}

/* her gün: süren inşaat bittiyse seviye artar. Dönen: biten iş ya da null */
export function tesisGunluk(kar, D, gun) {
  const I = kar.tesisIs; if (!I || gun < I.bitis) return null;
  const K = D.kulupler[kar.kulup]; kar.tesisIs = null;
  if (!K) return null;
  K.tesis ||= {}; K.tesis[I.tur] = clamp(tesisSeviye(K, I.tur) + 1, 1, 20);
  return { tur: I.tur, seviye: K.tesis[I.tur] };
}
