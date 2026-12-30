/* Yazının içindeki oyuncu ve kulüp adları bağlantı olur (4.34: "her isim tıklanır").
   Ad tam eşleşir, büyük/küçük harf aynı olmalı; aynı adı taşıyan iki kişi varsa bağlanmaz (yanlış kişiye götürmesin). */
import { esc } from './parca.js';

let IX = null, SAY = -1;
function dizin(D) {
  const n = Object.keys(D.oyuncular).length + Object.keys(D.kulupler).length;
  if (IX && IX.D === D && SAY === n) return IX.m;
  const m = new Map(), koy = (ad, x) => { ad = String(ad || '').trim(); if (ad.length < 4) return; m.set(ad, m.has(ad) && m.get(ad)?.[1] !== x[1] ? null : x); };
  for (const o of Object.values(D.oyuncular)) if (o.ad && o.soyad) koy(`${o.ad} ${o.soyad}`, ['oyuncu', o.id]);
  for (const k of Object.values(D.kulupler)) koy(k.ad, ['kulup', k.id]);
  IX = { D, m }; SAY = n; return m;
}
export function adBagla(D, metin) {
  const s = String(metin || ''), m = dizin(D), W = [...s.matchAll(/[\p{L}\p{M}\d.&-]+/gu)].map(x => [x.index, x.index + x[0].length]);
  let cik = '', son = 0;
  for (let i = 0; i < W.length; i++) {
    if (!/\p{Lu}|\d/u.test(s[W[i][0]])) continue;                    // ad büyük harfle ya da rakamla başlar
    for (let u = Math.min(5, W.length - i); u >= 1; u--) {
      let b = W[i + u - 1][1]; let ad = s.slice(W[i][0], b);
      if (!m.get(ad) && ad.endsWith('.')) ad = s.slice(W[i][0], --b);   // cümle sonundaki nokta ada dahil değil
      const x = m.get(ad); if (!x) continue;
      cik += esc(s.slice(son, W[i][0])) + `<button class="ad-b" data-act="${x[0]}" data-v="${esc(x[1])}">${esc(ad)}</button>`;
      son = b; i += u - 1; break;
    }
  }
  return cik + esc(s.slice(son));
}
