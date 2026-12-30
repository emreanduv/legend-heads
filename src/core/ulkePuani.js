/* 🇪🇺 Ülke puanı (4.35): ülkenin kulüplerinin Avrupa kupalarındaki puanı, katılan kulüp sayısına bölünür; sıralama son beş sezonun toplamıdır.
   Geçmiş sezonlar gerçek: kassiesa.net/uefa/data/method5/crank2026.html (31 Aralık 2026'da okundu). Oyundaki sezonlar sadeleştirilmiş hesapla:
   galibiyet 2, beraberlik 1, ulaşılan her tur ve kupaya katılım için ek puan. KATILIM ve TUR gerçek sezonların ölçeğine yakın dursun diye
   ayarlandı, resmî tarifeyle bire bir değildir. Oyunda ön eleme oynanmaz. Sıralama bilgidir; Avrupa kontenjanlarını değiştirmez. */
import { AVRUPA } from './kupa.js';
export const GECMIS = {   // sezonun başladığı yıl → lig kodu → puan
  2021: { en: 21, it: 15.714, es: 18.428, de: 16.214, fr: 18.416, nl: 19.2, pt: 12.916, be: 6.6, tr: 6.7, gr: 8, sc: 7.9, at: 10.4 },
  2022: { en: 23, it: 22.357, es: 16.571, de: 17.125, fr: 12.583, nl: 13.5, pt: 12.5, be: 14.2, tr: 11.8, gr: 2.125, sc: 3.5, at: 4.9 },
  2023: { en: 17.375, it: 21, es: 16.062, de: 19.357, fr: 16.25, nl: 10, pt: 11, be: 14.4, tr: 12, gr: 11.4, sc: 6.4, at: 4.8 },
  2024: { en: 29.464, it: 21.875, es: 23.892, de: 18.421, fr: 17.928, nl: 15.25, pt: 16.25, be: 15.65, tr: 10.3, gr: 12.687, sc: 9.25, at: 9.65 },
  2025: { en: 28.68, it: 19, es: 22.093, de: 21.785, fr: 18.321, nl: 9.979, pt: 20.5, be: 11.4, tr: 11.075, gr: 14.2, sc: 5, at: 4.1 },
};
export const ULKELER = Object.keys(GECMIS[2025]);
const KATILIM = { ucl: 6, uel: 3, uecl: 1 }, TUR = { ucl: 1.5, uel: 1, uecl: 0.5 }, TURLAR = ['son16', 'ceyrek', 'yari', 'final'];
const yuv = x => Math.round(x * 1000) / 1000;

/* bu sezonun kulüp puanları: [{ id, lig, kupa, g, b, m, puan }] */
export function kulupPuanlari(sz, D) {
  const P = {};
  for (const kod of Object.keys(AVRUPA)) for (const id of sz?.kupalar?.[kod]?.katilim || []) {
    const lig = D.kulupler[id]?.lig?.slice(0, 2); if (ULKELER.includes(lig)) P[id] = { id, lig, kupa: kod, g: 0, b: 0, m: 0, puan: KATILIM[kod], tur: new Set() };
  }
  for (const m of sz?.maclar || []) {
    if (!KATILIM[m.kupa]) continue;
    for (const [id, i] of [[m.ev, 0], [m.dep, 1]]) {
      const x = P[id]; if (!x) continue;
      if (TURLAR.includes(m.asama) && !x.tur.has(m.asama)) { x.tur.add(m.asama); x.puan += TUR[m.kupa]; }
      if (!m.s) continue;
      const f = m.s[i] - m.s[1 - i]; if (f > 0) { x.g++; x.puan += 2; } else if (!f) { x.b++; x.puan++; } else x.m++;
    }
  }
  return Object.values(P).map(({ tur, ...x }) => x).sort((a, b) => b.puan - a.puan);
}
export function sezonPuani(sz, D) {
  const T = {}; for (const x of kulupPuanlari(sz, D)) { const t = T[x.lig] ||= { p: 0, n: 0 }; t.p += x.puan; t.n++; }
  return Object.fromEntries(Object.entries(T).map(([k, t]) => [k, yuv(t.p / t.n)]));
}
/* sezon biterken kayda geçer */
export function ulkePuaniYaz(D, sz) {
  if (!sz?.kupalar?.ucl) return;
  const H = D.ulkePuan ||= {}; H[sz.yil] = sezonPuani(sz, D);
  for (const y of Object.keys(H)) if (+y < sz.yil - 5) delete H[y];
}
/* beş sezonluk sıralama: { yillar, L: [{ lig, y: [5 puan], top, sira }] } — kaydı olmayan sezon null */
export function ulkeSirala(D, sz) {
  const yil = sz?.yil ?? D.sezon, yillar = [4, 3, 2, 1, 0].map(k => yil - k), bu = sezonPuani(sz, D);
  const al = (y, lk) => y === yil ? bu[lk] ?? 0 : D.ulkePuan?.[y]?.[lk] ?? GECMIS[y]?.[lk] ?? null;
  const L = ULKELER.filter(lk => D.ligler[lk]).map(lk => { const y = yillar.map(v => al(v, lk)); return { lig: lk, y, top: yuv(y.reduce((a, x) => a + (x || 0), 0)) }; }).sort((a, b) => b.top - a.top);
  L.forEach((x, i) => x.sira = i + 1); return { yillar, L };
}
/* yurt dışında oynayanlar: kulübü ülkenin liglerinde olmayan oyuncular, en değerliden başlayarak */
export function yurtDisindakiler(D, uy = 'TR', lig = 'tr') {
  return Object.values(D.oyuncular).filter(o => o.uyruk === uy && !o.uyrukTahmin && !o.emekli && o.kulup && D.kulupler[o.kulup] && D.kulupler[o.kulup].lig.slice(0, 2) !== lig).sort((a, b) => b.deger - a.deger || (a.id < b.id ? -1 : 1));
}
