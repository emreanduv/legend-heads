/* Maç planı: menajerin maçtan önce kurduğu üç kural (öndeyken, gerideyken, belli dakikadan sonra) ve kayıtlı ikinci taktik.
   kar.plan = { acik, iki: { dizilis, zihniyet, pres, oyun }, onde/geride/sonra: { dk, is } }. is: '' (kural yok) | 'iki' | 'ilk' | 'savunma' | 'dengeli' | 'hucum'.
   Kuralları motor uygular (M.planBak); rastgelelik yoktur, plan kapalıyken maç eskisiyle birebir aynıdır. */
import { DIZILIS, oyunOner } from './taktik.js';

export const PLAN_KURAL = [['onde', 'Öndeysek', 'If we lead'], ['geride', 'Gerideysek', 'If we trail'], ['sonra', 'Skor ne olursa olsun', 'Whatever the score']];
export const PLAN_DK = [15, 30, 46, 55, 60, 65, 70, 75, 80, 85];
export const PLAN_IS = [['', 'Bir şey yapma', 'Do nothing'], ['iki', '2. taktiğe geç', 'Switch to tactic 2'], ['hucum', 'Hücuma çık', 'Attack'], ['dengeli', 'Dengeli oyna', 'Play balanced'], ['savunma', 'Savunmaya çekil', 'Defend'], ['ilk', 'İlk taktiğe dön', 'Back to the first tactic']];
const ZH = ['savunma', 'dengeli', 'hucum'], PR = ['dusuk', 'orta', 'yuksek'], ILK = { onde: { dk: 75, is: 'savunma' }, geride: { dk: 65, is: 'hucum' }, sonra: { dk: 80, is: '' } };

export const taktikOzu = T => ({ dizilis: T.dizilis, zihniyet: T.zihniyet || 'dengeli', pres: T.pres || 'orta', oyun: T.oyun ? { ...T.oyun } : null });
/* bozuk ya da eksik alan varsayılana döner */
export function planAl(kar, T) {
  const p = kar?.plan || {}, i = p.iki || {}, y = { acik: !!p.acik, iki: { dizilis: DIZILIS[i.dizilis] ? i.dizilis : T.dizilis, zihniyet: ZH.includes(i.zihniyet) ? i.zihniyet : p.iki ? 'dengeli' : 'savunma', pres: PR.includes(i.pres) ? i.pres : 'orta', oyun: i.oyun && typeof i.oyun === 'object' ? { ...i.oyun } : null } };
  for (const [k] of PLAN_KURAL) y[k] = { dk: PLAN_DK.includes(+p[k]?.dk) ? +p[k].dk : ILK[k].dk, is: PLAN_IS.some(x => x[0] === p[k]?.is) ? p[k].is : ILK[k].is };
  return y;
}
/* alan: 'acik' | 'iki:dizilis' | 'onde:dk' … */
export function planYaz(kar, T, alan, v) {
  const p = planAl(kar, T), [a, b] = alan.split(':');
  if (a === 'acik') p.acik = !p.acik; else if (alan === 'iki') p.iki = v; else if (b === 'dk') p[a].dk = +v; else p[a][b] = v;
  kar.plan = p; return kar.plan = planAl(kar, T);
}
export const ikinciCalisilir = (kar, T) => { const p = planAl(kar, T); return p.acik && PLAN_KURAL.some(([k]) => p[k].is === 'iki') ? p.iki : null; };
/* motora giden plan; fark: rakibin gücü − bizimki (talimatı Otomatik olan ikinci taktik için) */
export function planMotor(kar, T, fark = 0) {
  const p = planAl(kar, T); if (!p.acik || !PLAN_KURAL.some(([k]) => p[k].is)) return null;
  return { onde: p.onde, geride: p.geride, sonra: p.sonra, iki: { ...p.iki, oyun: p.iki.oyun || oyunOner(fark) } };
}
/* o anki skor ve dakikada geçerli kural: skorun kuralı, zamanı geldiyse, "ne olursa olsun"dan önce gelir */
export function kuralBul(p, fark, dk) {
  const k = fark > 0 ? 'onde' : fark < 0 ? 'geride' : null;
  if (k && p[k].is && dk >= p[k].dk) return k;
  return p.sonra.is && dk >= p.sonra.dk ? 'sonra' : null;
}
/* bu skorda menajerin bir planı var mı (dakikası gelmemiş olsa da): varsa yardımcı taktik önerisi vermez */
export const planiVar = (p, fark) => !!(p && (p.sonra.is || (fark > 0 && p.onde.is) || (fark < 0 && p.geride.is)));
