/* Ağabeylik: tecrübeli bir oyuncu gence yol gösterir. Gencin kişiliği haftalar içinde ağabeyine benzer; iyi örnek geliştirir, kötü örnek bozar.
   En çok üç çift olur, bir çift 16 hafta sürer. Otomatik'te (varsayılan) çiftleri yardımcı antrenör kurar.
   Yalnız serbest sezonda, kendi kulübümüzde çalışır. Kayıt: kar.agabey = { k: kulüp, oto, L: [{ b, g, h, dg }] } */
import { hiyerarsi } from './dinamik.js';
import { gelisimAcik, ozArtir, OZ_EN } from './gelisim.js';
import { moralEkle } from './iliski.js';
import { MEVKI, OZ_AD } from '../data/ozellikler.js';
import { clamp, hash } from './rng.js';
import { T } from './metin.js';
import { ek } from './dil.js';
import { alisAl, alisEkle, alYazi } from './aliskanlik.js';

export const EN_COK = 3, SURE = 16;
const ad = o => `${o.ad} ${o.soyad}`.trim(), kis = (o, k) => o.kisilik?.[k] ?? 11, HUY = ['pro', 'hir', 'bsk', 'ozg'], ZIHIN = ['krr', 'ons', 'poz', 'lid', 'tko'];
const HUY_AD = { pro: ['Profesyonellik', 'Professionalism'], hir: ['Hırs', 'Ambition'], bsk: ['Baskıya dayanıklılık', 'Handling pressure'], ozg: ['Özgüven', 'Self-belief'] };

export function agabeyAl(kar) { if (kar.agabey?.k !== kar.kulup) kar.agabey = { k: kar.kulup, oto: kar.agabey?.oto ?? true, L: [] }; return kar.agabey; }

/* iki oyuncunun anlaşma ihtimali (0–100) */
export function anlasma(D, x, g) {
  const b = x.o, fh = Math.abs(kis(b, 'hir') - kis(g, 'hir'));
  return clamp(50 + (b.uyruk === g.uyruk ? 15 : 0) + (MEVKI[b.mevki].grup === MEVKI[g.mevki].grup ? 15 : 0) + (x.seviye === 'lider' ? 10 : 0) + (fh <= 3 ? 10 : fh >= 8 ? -15 : 0) - (kis(g, 'ozg') >= 16 && kis(g, 'pro') <= 7 ? 20 : 0), 5, 95);
}
/* ağabeyin gence katacağı: kişilik farkının ortalaması (eksi: kötü örnek) */
export const katki = (b, g) => (kis(b, 'pro') - kis(g, 'pro')) * 0.5 + (kis(b, 'hir') - kis(g, 'hir')) * 0.25 + (kis(b, 'bsk') - kis(g, 'bsk')) * 0.25;
export function gorusu(D, x, g) {
  const u = anlasma(D, x, g), f = katki(x.o, g);
  return f < -0.5 ? ['kotu', T('Kötü örnek olur', 'A bad example')] : u < 40 ? ['kotu', T('Anlaşmaları zor', 'Unlikely to get on')] : f >= 2.5 && u >= 60 ? ['iyi', T('Çok uygun', 'An ideal match')] : f >= 1 ? ['iyi', T('Uygun', 'A good match')] : ['orta', T('Pek bir şey katmaz', 'Little to gain')];
}
export function adaylar(kar, D) {
  const A = agabeyAl(kar), H = hiyerarsi(D, kar.kulup, kar.taktik?.kaptan), bos = o => !A.L.some(c => c.b === o.id || c.g === o.id);
  return { buyuk: H.filter((x, i) => i < 14 && x.o.yas >= 27 && bos(x.o)), genc: H.filter(x => x.o.yas <= 21 && bos(x.o)).map(x => x.o).sort((a, b) => b.pa - a.pa) };
}
export function eslestir(kar, D, b, g) {
  const A = agabeyAl(kar), Y = adaylar(kar, D); if (A.L.length >= EN_COK || !Y.buyuk.some(x => x.o.id === b) || !Y.genc.some(o => o.id === g)) return false;
  A.L.push({ b, g, h: 0, dg: {} }); return true;
}
export function ayir(kar, g) { const A = agabeyAl(kar), n = A.L.length; A.L = A.L.filter(c => c.g !== g); return A.L.length < n; }
/* yardımcının kuracağı çiftler: en yetenekli gençten başlayarak en çok katkı verecek, anlaşabileceği ağabey */
export function otomatikEsle(kar, D) {
  const A = agabeyAl(kar); let n = 0;
  for (const g of adaylar(kar, D).genc) {
    if (A.L.length >= EN_COK) break;
    const en = adaylar(kar, D).buyuk.map(x => ({ x, p: katki(x.o, g) * 10 + anlasma(D, x, g) * 0.3, f: katki(x.o, g), u: anlasma(D, x, g) })).filter(y => y.f >= 1 && y.u >= 50).sort((a, b) => b.p - a.p)[0];
    if (en && eslestir(kar, D, en.x.o.id, g.id)) n++;
  }
  return n;
}

/* pazartesileri. Dönen: gelen kutusu mesajları */
export function agabeyHaftalik(D, kar, gun) {
  if (!gelisimAcik(kar)) return [];
  const A = agabeyAl(kar), P = [], bizde = id => D.oyuncular[id]?.kulup === kar.kulup;
  if (A.gun === gun) return P; A.gun = gun;
  const eylem = { act: 'nav', v: 'dinamik', etiket: T('🤝 Soyunma odası', '🤝 Dressing room') };
  A.L = A.L.filter(c => {
    const b = D.oyuncular[c.b], g = D.oyuncular[c.g];
    if (!bizde(c.b) || !bizde(c.g)) { if (bizde(c.g)) moralEkle(kar, c.g, -1); return false; }   // biri ayrıldı
    c.h++;
    const H = hiyerarsi(D, kar.kulup, kar.taktik?.kaptan).find(x => x.o.id === c.b), u = anlasma(D, H || { o: b }, g);
    if (c.h === 3 && hash(`ag${c.b}${c.g}${gun}`) % 100 < 45 - u * 0.6) {
      moralEkle(kar, c.b, -1); moralEkle(kar, c.g, -1);
      P.push({ kat: 'oyuncu', onem: 1, baslik: T(`${ad(b)} ile ${ad(g)} anlaşamadı`, `${ad(b)} and ${ad(g)} did not get on`), metin: T(`Hocam, ikisi üç haftada ortak bir dil bulamadı. Ağabeylik sona erdi. ${ek(ad(g), 'e')} başka bir ağabey daha uygun olabilir.`, `Boss, the two could not find common ground in three weeks, so the mentoring has ended. Another senior player may suit ${ad(g)} better.`), ref: { oyuncu: g.id }, eylem });
      return false;
    }
    if (c.h % 4 === 0) {                                      // dört haftada bir, en çok ayrıştıkları huyda bir adım yaklaşır
      const k = HUY.map(k => [k, kis(b, k) - kis(g, k)]).filter(([, f]) => Math.abs(f) >= 2).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0];
      if (k) { const d = Math.sign(k[1]); (g.kisilik ||= {})[k[0]] = clamp(kis(g, k[0]) + d, 1, 20); c.dg[k[0]] = (c.dg[k[0]] || 0) + d; }
    }
    if (katki(b, g) > 0) moralEkle(kar, c.g, 0.2);
    if (c.h < SURE) return true;
    const z = ZIHIN.map(k => [k, (b.oz?.[k] ?? 10) - (g.oz?.[k] ?? 10)]).filter(([, f]) => f >= 3).sort((x, y) => y[1] - x[1])[0];
    if (z && g.ca < g.pa) ozArtir(g, z[0], gun); else if (z) z.length = 0;
    const D1 = Object.entries(c.dg).filter(([, d]) => d).map(([k, d]) => `${T(...HUY_AD[k])} ${d > 0 ? '▲' : '▼'}`); const al = katki(b, g) > 0 && alisAl(b).find(k => alisEkle(g, k)); if (al) D1.push(alYazi(al));   // ağabeyinden bir alışkanlık kapar
    if (z?.length) D1.push(`${T(OZ_AD[z[0]], OZ_EN[z[0]] || z[0])} +1`);
    P.push({ kat: 'oyuncu', onem: 1, baslik: T(`${ad(b)}, ${ek(ad(g), 'e')} ağabeylik görevini tamamladı`, `${ad(b)} has finished mentoring ${ad(g)}`), metin: T(`Hocam, dört aylık çalışma bitti. ${D1.length ? `${ad(g)} için görülen değişim: ${D1.join(', ')}.` : 'Belirgin bir değişim olmadı.'}`, `Boss, the four months are up. ${D1.length ? `Changes seen in ${ad(g)}: ${D1.join(', ')}.` : 'There was no clear change.'}`), ref: { oyuncu: g.id }, eylem });
    return false;
  });
  if (A.oto) otomatikEsle(kar, D);
  return P;
}
export const degisimYazi = c => Object.entries(c.dg).filter(([, d]) => d).map(([k, d]) => `${T(...HUY_AD[k])} ${d > 0 ? '▲' : '▼'}`).join(' · ');
