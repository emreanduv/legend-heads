/* Oyuncu alışkanlıkları: sahada kendiliğinden yaptığı şeyler (uzaktan şut, içe kat etme, ara pası…). Etkisi bireysel talimatın yarısından
   biraz fazladır, talimatla birleşir. Doğal alışkanlık oyuncunun kimliğinden, mevkisinden ve özelliklerinden çıkar (kayıtta yer tutmaz);
   kulübümüzdeki oyuncuda ilk antrenman haftasında sabitlenir (o.al). Yeni alışkanlık öğretilebilir (o.alo) ve ağabeyden gence geçebilir. */
import { MEVKI } from '../data/ozellikler.js';
import { hash } from './rng.js';
import { T } from './metin.js';

const oz = (o, k) => o.oz?.[k] ?? 10, KANAT = ['SĞK', 'SLK', 'SĞO', 'SLO'], ORTA = ['DOS', 'MOS', 'OOS'], BEK = ['SĞB', 'SLB'];
/* anahtar: [ad, İngilizce ad, talimat etkisi, uygun mu] */
export const ALIS = {
  uzaksut: ['Uzaktan şut dener', 'Shoots from distance', { sut: 0.6 }, o => oz(o, 'uzs') >= 11 && MEVKI[o.mevki].grup !== 'D'],
  pasci: ['Şut yerine pas arar', 'Looks for a pass rather than shooting', { sut: -0.6 }, o => oz(o, 'pas') >= 13 && oz(o, 'pas') > oz(o, 'bit') + 2],
  surer: ['Topla ilerlemeyi sever', 'Likes to run with the ball', { calim: 0.7 }, o => oz(o, 'srm') >= 12],
  arapas: ['Ara pası arar', 'Looks for the through ball', { pas: 0.6 }, o => oz(o, 'viz') >= 11 && oz(o, 'pas') >= 11],
  basit: ['Kısa ve basit oynar', 'Plays short, simple passes', { pas: -0.6 }, o => oz(o, 'viz') <= 9 && oz(o, 'krr') >= 10],
  ickat: ['Kanattan içe kat eder', 'Cuts inside from the wing', { ic: 1 }, o => KANAT.includes(o.mevki) && oz(o, 'srm') >= 11],
  kosar: ['Fırsat buldukça ileri çıkar', 'Gets forward whenever possible', { ileri: 0.6 }, o => (ORTA.includes(o.mevki) || BEK.includes(o.mevki)) && oz(o, 'day') >= 11],
  geride: ['Yerini bırakmaz', 'Holds his position', { ileri: -0.6 }, o => (ORTA.includes(o.mevki) || BEK.includes(o.mevki)) && oz(o, 'poz') >= 10],
};
const ZIT = { uzaksut: 'pasci', pasci: 'uzaksut', arapas: 'basit', basit: 'arapas', kosar: 'geride', geride: 'kosar' };
export const EN_COK_AL = 3, OGRENME = 12;                       // hafta
export const alYazi = k => T(ALIS[k][0], ALIS[k][1]);
const dogal = o => { if (o.mevki === 'KL') return []; const L = []; for (const k in ALIS) if (L.length < 2 && !L.includes(ZIT[k]) && hash(`al${o.id}${k}`) % 100 < 45 && ALIS[k][3](o)) L.push(k); return L; };
export const alisAl = o => (Array.isArray(o.al) ? o.al.filter(k => ALIS[k]) : dogal(o));
export const alisSabitle = o => { if (!Array.isArray(o.al)) o.al = dogal(o); return o.al; };
/* maç motoruna: talimat anahtarlarına eklenecek pay */
export function alisEtki(o) { const e = {}; for (const k of alisAl(o)) for (const [t, d] of Object.entries(ALIS[k][2])) e[t] = (e[t] || 0) + d; return e; }

/* öğretilebilecekler: mevkisine ve özelliklerine uygun, elindekiyle çelişmeyen */
export const ogretilebilir = o => { const L = alisAl(o); return o.mevki === 'KL' || L.length >= EN_COK_AL ? [] : Object.keys(ALIS).filter(k => !L.includes(k) && !L.includes(ZIT[k]) && ALIS[k][3](o)); };
/* k: öğretilecek alışkanlık; '-k': bırakması istenen; null: vazgeç */
export function alisOgret(o, k) {
  if (!k) { delete o.alo; return true; }
  const sil = k[0] === '-', a = sil ? k.slice(1) : k; if (sil ? !alisAl(o).includes(a) : !ogretilebilir(o).includes(a)) return false;
  if (o.alo?.k !== k) o.alo = { k, h: 0, c: o.kulup }; return true;
}
export function alisEkle(o, k) { const L = alisSabitle(o); if (!ALIS[k] || o.mevki === 'KL' || L.includes(k) || L.includes(ZIT[k]) || L.length >= EN_COK_AL || !ALIS[k][3](o)) return false; L.push(k); return true; }
/* haftalık çalışma: profesyonel ve genç oyuncu çabuk öğrenir. Dönen: bitince { k, sil } */
export function alisHaftalik(o) {
  alisSabitle(o); const a = o.alo; if (!a) return null; if (a.c !== o.kulup) { delete o.alo; return null; } if (o.sakat) return null;
  a.h += (0.7 + (o.kisilik?.pro ?? 11) / 36) * (o.yas <= 21 ? 1.2 : o.yas >= 30 ? 0.7 : 1); if (a.h < OGRENME) return null;
  delete o.alo; const sil = a.k[0] === '-', k = sil ? a.k.slice(1) : a.k; if (sil) { o.al = o.al.filter(x => x !== k); return { k, sil }; } return alisEkle(o, k) ? { k, sil } : null;
}
export const alisYuzde = o => o.alo ? Math.min(99, Math.round(o.alo.h / OGRENME * 100)) : 0;
