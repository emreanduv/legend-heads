/* Oyuncu bul, takip listesi ve karşılaştırma: menajer oyunlarının transfer masası.
   kar.takip = { pid: { g: eklenme günü, k: o günkü kulüp, d: o günkü değer, b: sözleşme uyarısı verilen sezon } }
   Bilinmeyen oyuncuda özellikler scout tahminiyle (aralık ortası) süzülür; gerçek değer sızdırılmaz. */
import { MEVKI, MEVKI_SIRA } from '../data/ozellikler.js';
import * as MZ from './muzakere.js';
import { T } from './metin.js';

export const TAKIP_EN = 60;
export const takipte = (kar, pid) => !!kar?.takip?.[pid];
/* 'eklendi' | 'cikti' | 'dolu' | null */
export function takipDegis(D, kar, pid) {
  const o = D.oyuncular[pid]; if (!kar) return null;
  const L = kar.takip ||= {};
  if (L[pid]) { delete L[pid]; return 'cikti'; }
  if (!o || o.kulup === kar.kulup) return null;
  if (Object.keys(L).length >= TAKIP_EN) return 'dolu';
  L[pid] = { g: kar.gun || D.bugun || '', k: o.kulup || null, d: o.deger, d0: o.deger }; return 'eklendi';
}
/* scoutun gördüğü özellik: bilinen oyuncuda gerçek, bilinmeyende aralığın ortası */
export function gorulen(S, o, kk) {
  if (o.oz[kk] == null) return 0;
  if (MZ.bilinir(S, o)) return o.oz[kk];
  const [a, b] = MZ.ozAralik(S, o, kk); return Math.round((a + b) / 2);
}
const SIRA = {
  ad: () => o => `${o.soyad} ${o.ad}`, mevki: () => o => MEVKI_SIRA.indexOf(o.mevki) * 1000 - o.ca, yas: () => o => o.yas, ca: () => o => o.ca,
  pa: S => o => MZ.bilinir(S, o) ? o.pa : -1, deger: () => o => o.deger, maas: () => o => o.sozlesme?.maas || 0, soz: () => o => o.kulup ? o.sozlesme?.bitis || 0 : 0,
  bilgi: S => o => MZ.bilgiYuzde(S, o),
};
const AZALAN = new Set(['ca', 'pa', 'deger', 'maas', 'bilgi']);
export const ilkYon = a => AZALAN.has(a) || a.startsWith('oz:') ? -1 : 1;
export function sirala(S, L, a = 'ca', y = ilkYon(a)) {
  const f = a.startsWith('oz:') ? o => gorulen(S, o, a.slice(3)) : (SIRA[a] || SIRA.ca)(S), V = new Map(L.map(o => [o, f(o)]));
  return L.sort((p, q) => { const x = V.get(p), z = V.get(q); return (typeof x === 'string' ? x.localeCompare(z, 'tr') : x - z) * y || q.ca - p.ca; });
}
/* F: { mv, ikinci, yasA, yasB, uy, lig, deger (milyon), butce, biten, serbest, oz: [[anahtar, en az], …] } */
export function pazarSuz(S, F = {}) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar?.kulup];
  let L = Object.values(D.oyuncular).filter(o => o.kulup !== kar?.kulup && (D.kulupler[o.kulup] && !D.kulupler[o.kulup].hafif || o.durum === 'serbest'));
  if (F.mv) L = L.filter(o => o.mevki === F.mv || MEVKI[o.mevki]?.grup === F.mv || (F.ikinci && (o.ikinci || []).some(m => m === F.mv || MEVKI[m]?.grup === F.mv)));
  if (F.yasA) L = L.filter(o => o.yas >= +F.yasA);
  if (F.yasB) L = L.filter(o => o.yas <= +F.yasB);
  if (F.uy) L = L.filter(o => o.uyruk === F.uy);
  if (F.lig) L = L.filter(o => D.kulupler[o.kulup]?.lig === F.lig);
  if (F.deger) L = L.filter(o => o.deger <= +F.deger * 1e6);
  if (F.butce && K) L = L.filter(o => !o.kulup || o.deger <= K.butce);
  if (F.biten) L = L.filter(o => o.kulup && o.sozlesme?.bitis <= D.sezon + 1);
  if (F.serbest) L = L.filter(o => !o.kulup);
  for (const [k, v] of F.oz || []) if (k && +v) L = L.filter(o => gorulen(S, o, k) >= +v);
  return L;
}
/* kadromda bu mevkide en iyi oyuncu (karşılaştırma için) */
export function enIyim(S, o) {
  const D = S.D, K = D.kulupler[S.kariyer?.kulup]; if (!K) return null;
  const L = K.oyuncular.map(id => D.oyuncular[id]).filter(x => x && x.id !== o.id), g = MEVKI[o.mevki]?.grup;
  for (const f of [x => x.mevki === o.mevki, x => (x.ikinci || []).includes(o.mevki), x => MEVKI[x.mevki]?.grup === g]) { const a = L.filter(f).sort((p, q) => q.ca - p.ca)[0]; if (a) return a; }
  return null;
}
/* haftalık: takiptekilerde ne değişti? Tek mesaj (yoksa null) */
export function takipHaftalik(D, kar) {
  const L = kar.takip; if (!L) return null;
  const S = [], kim = [], ad = id => D.kulupler[id]?.ad;
  for (const [pid, x] of Object.entries(L)) {
    const o = D.oyuncular[pid];
    if (!o) { if (x.n) S.push(`• ${T(`${x.n} futbolu bıraktı.`, `${x.n} has retired from football.`)}`); delete L[pid]; continue; }
    if (o.kulup === kar.kulup) { delete L[pid]; continue; }                      // bizim oyuncumuz oldu
    const isim = x.n = `${o.ad} ${o.soyad}`.trim(), kl = o.kulup || null; let y = null;
    if (kl !== x.k) {
      y = !kl && o.durum === 'yurtdisi' ? T(`${isim} yurt dışına gitti. İstersen oradan transfer edebilirsin.`, `${isim} has moved abroad. You can still try to sign him from there.`)
        : !kl ? T(`${isim} kulüpsüz kaldı: bonservis ödemeden alınabilir.`, `${isim} is without a club and available on a free transfer.`)
        : T(`${isim} artık ${ad(kl) || 'başka bir kulüp'} forması giyiyor.`, `${isim} now plays for ${ad(kl) || 'another club'}.`);
      x.k = kl; x.d = o.deger; delete x.b;
    } else if (kl && !o.kiralik && o.sozlesme?.bitis <= D.sezon + 1 && x.b !== D.sezon) { x.b = D.sezon; y = T(`${isim}: sözleşmesi ${o.sozlesme.bitis} yazında bitiyor.`, `${isim}: contract expires in the summer of ${o.sozlesme.bitis}.`); }
    else if (x.d && Math.abs(o.deger / x.d - 1) >= 0.25) { y = o.deger > x.d ? T(`${isim} değer kazandı.`, `${isim} has gone up in value.`) : T(`${isim} değer kaybetti.`, `${isim} has dropped in value.`); x.d = o.deger; }
    if (y) { S.push(`• ${y}`); kim.push([o.id, o.soyad || o.ad]); }
  }
  if (!S.length) return null;
  return { kat: 'sd', onem: 0, baslik: T(`⭐ Takip listende ${S.length} gelişme`, `⭐ ${S.length} update${S.length > 1 ? 's' : ''} from your shortlist`),
    metin: T('Hocam, takip ettiğiniz oyunculardan haberler:\n\n', 'Boss, news on the players you are following:\n\n') + S.join('\n'), oyuncular: kim.slice(0, 5) };
}
