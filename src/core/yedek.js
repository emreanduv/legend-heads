/* Yedek takım (Serbest Sezon): A takımda süre alamayanlar pazartesileri lig kulüplerinin yedekleriyle oynar.
   Oynayan süre almış sayılır ve gelişimi durmaz; formu düşen ya da sakatlıktan dönen de burada maç yapar. Kadroyu yardımcı seçer (Otomatik) ya da menajer.
   A takımın puan durumuna, krallığına ve maç kadrosuna karışmaz. Kayıt: kar.yedek = { k, sezon, oto, sec, hf, T, R, n, once } */
import { rng, hash, clamp } from './rng.js';
import { T, A, sira as siraEn } from './metin.js';
import * as SZ from './sezon.js';
import { sakatlikUret, sakatla, macRiski } from './saglik.js';
import { YEDEK_PAY } from './evrim.js';
import { bizimMac } from './sure.js';
import { yeniCagri } from './milli.js';
import { moralEkle, moralAl } from './iliski.js';

export const YAS = 21, EN_AZ = 7, KADRO = 16;
const GOL = { KL: 0, STP: 0.5, 'SĞB': 0.5, SLB: 0.5, DOS: 0.7, MOS: 1.4, OOS: 3, 'SĞO': 2.2, SLO: 2.2, 'SĞK': 3.4, SLK: 3.4, SF: 4.6 };
export const yedekAcik = kar => kar?.sezon?.tur === 'serbest' && !kar.issiz && !kar.emekli;
export function yedekAl(kar) {
  if (!yedekAcik(kar)) return null; const Y = kar.yedek, sz = kar.sezon;
  if (Y?.k === kar.kulup && Y.sezon === sz.sezon) return Y;
  return kar.yedek = { k: kar.kulup, sezon: sz.sezon, oto: Y?.oto ?? true, sec: Y?.k === kar.kulup ? Y.sec || {} : {}, hf: 0, T: {}, R: [], n: {}, once: {} };
}
const kulupler = (D, kar) => { const lig = D.kulupler[kar.kulup]?.lig, L = kar.sezon.ligler?.[lig] || kar.sezon.kulupler || []; return L.filter(id => D.kulupler[id]); };
const kadro = (D, kid) => (D.kulupler[kid]?.oyuncular || []).map(id => D.oyuncular[id]).filter(o => o?.oz);
const ort = L => L.length ? L.reduce((a, o) => a + o.ca, 0) / L.length : 30;
/* yedek kadroda olması düşünülenler; bu hafta A takımda oynayan o hafta çıkmaz */
export function yedekKadro(D, kar) {
  const Y = yedekAl(kar); if (!Y) return [];
  const O = kadro(D, kar.kulup), S0 = [...O].sort((a, b) => b.ca - a.ca), ilk = new Set([...S0.filter(o => o.mevki === 'KL').slice(0, 1), ...S0.filter(o => o.mevki !== 'KL').slice(0, 13)].map(o => o.id));
  if (!Y.oto) return O.filter(o => Y.sec[o.id]);
  const genc = O.filter(o => o.yas <= YAS && !ilk.has(o.id)), diger = O.filter(o => o.yas > YAS && !ilk.has(o.id)).sort((a, b) => bizimMac(kar.sezon, D, a.id) - bizimMac(kar.sezon, D, b.id) || a.yas - b.yas);
  const L = []; let kl = 0; for (const o of [...genc.sort((a, b) => b.pa - a.pa), ...diger]) { if (L.length >= KADRO) break; if (o.mevki === 'KL' && kl++ >= 2) continue; L.push(o); }   // en çok iki kaleci
  if (!kl) { const o = O.find(o => o.mevki === 'KL' && !ilk.has(o.id)); if (o) L[L.length - 1] = o; } return L;
}
export function yedekOto(D, kar, ac) { const Y = yedekAl(kar); if (!Y || Y.oto === ac) return false; if (!ac) Y.sec = Object.fromEntries(yedekKadro(D, kar).map(o => [o.id, 1])); Y.oto = ac; return true; }
export function yedekSec(D, kar, id) { const Y = yedekAl(kar); if (!Y || D.oyuncular[id]?.kulup !== kar.kulup) return false; if (Y.oto) yedekOto(D, kar, false); if (Y.sec[id]) delete Y.sec[id]; else Y.sec[id] = 1; return true; }

/* daire yöntemi: h. haftanın eşleşmeleri (ikinci devrede ev ile deplasman yer değiştirir) */
export function eslesmeler(ids, h) {
  const L = [...ids].sort(); if (L.length % 2) L.push(null); const n = L.length, t = h % (n - 1), d = [L[0]]; for (let i = 1; i < n; i++) d.push(L[1 + (i - 1 + t) % (n - 1)]);
  const E = []; for (let i = 0; i < n / 2; i++) { const a = d[i], b = d[n - 1 - i]; if (a && b) E.push((t + (h >= n - 1 ? 1 : 0)) % 2 ? [b, a] : [a, b]); } return E;
}
export const haftaSayisi = n => (n % 2 ? n : n - 1) * 2;
const satir = (Y, id) => Y.T[id] ||= { o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 };
export const yedekTablo = (D, kar) => { const Y = yedekAl(kar); return !Y ? [] : kulupler(D, kar).map(id => ({ id, ...(Y.T[id] || { o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 }) })).sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || (a.id < b.id ? -1 : 1)).map((x, i) => ({ ...x, sira: i + 1 })); };
const ad = o => [o.ad, o.soyad].filter(Boolean).join(' ');

/* pazartesileri, ligimiz başladıktan sonra. Dönen: { mac, sakat, bitti } ya da null */
export function yedekHaftalik(D, kar, gun) {
  const Y = yedekAl(kar), sz = kar.sezon; if (!Y || Y.gun === gun || !SZ.benimMaclar(sz).some(m => m.s && !m.kupa)) return null;
  const ids = kulupler(D, kar), top = haftaSayisi(ids.length); if (ids.length < 4 || Y.hf >= top) return null;
  Y.gun = gun; const r = rng(hash(`yedek${kar.kulup}${gun}`)), A0 = id => bizimMac(sz, D, id), once = Y.once, cagri = yeniCagri(D, gun, kar.milli || null);
  const oyn = yedekKadro(D, kar).filter(o => !o.sakat && !(o.ceza > 0) && !o.milliTurnuva && !o.milliAra && !cagri.has(o.id) && A0(o.id) <= (once[o.id] || 0)).sort((a, b) => (a.mevki === 'KL') === (b.mevki === 'KL') ? (a.mevki === 'KL' ? (Y.n[a.id]?.m || 0) - (Y.n[b.id]?.m || 0) : 0) || b.ca - a.ca : a.mevki === 'KL' ? -1 : 1).filter((o, i, L) => o.mevki !== 'KL' || i === 0 || L.length < 12).slice(0, KADRO);
  Y.once = Object.fromEntries(kadro(D, kar.kulup).map(o => [o.id, A0(o.id)]));
  // eksik yerleri altyapının isimsiz gençleri doldurur
  const guc = id => { if (id === kar.kulup) { const L = oyn.slice(0, 13).map(o => o.ca), dolgu = L.length ? Math.min(...L) * 0.75 : 26; while (L.length < 13) L.push(dolgu); return L.reduce((a, b) => a + b, 0) / 13; } const K = kadro(D, id); return K.length > 15 ? ort([...K].sort((a, b) => b.ca - a.ca).slice(14, 27)) : D.kulupler[id].seviye ? D.kulupler[id].seviye * 0.75 : 35; };
  const po = l => { let k = 0, t = Math.exp(-l), s = t, u = r(); while (u > s && k < 8) { k++; t *= l / k; s += t; } return k; }; let mac = null; const sakat = [];
  for (const [ev, dep] of eslesmeler(ids, Y.hf)) {
    const f = guc(ev) - guc(dep), s = [po(clamp(1.55 * Math.exp(f / 30), 0.3, 4)), po(clamp(1.25 * Math.exp(-f / 30), 0.25, 4))];
    for (const [id, a, y] of [[ev, s[0], s[1]], [dep, s[1], s[0]]]) { const x = satir(Y, id); x.o++; x.a += a; x.y += y; if (a > y) { x.g++; x.p += 3; } else if (a < y) x.m++; else { x.b++; x.p++; } }
    if (ev !== kar.kulup && dep !== kar.kulup) continue;
    const biz = ev === kar.kulup, at = biz ? s[0] : s[1], ye = biz ? s[1] : s[0], gol = [];
    if (oyn.length) for (let i = 0; i < at; i++) { const W = oyn.map(o => (GOL[o.mevki] ?? 1) * (0.5 + o.ca / 60)), tp = W.reduce((a, b) => a + b, 0) + Math.max(3, 14 - oyn.length) * 2; let u = r() * tp, j = 0; while (j < oyn.length && u >= W[j]) { u -= W[j]; j++; } if (oyn[j]) gol.push(oyn[j].id); }   // kalanı isimsiz gençlerin
    mac = { h: Y.hf + 1, g: gun, rak: biz ? dep : ev, ev: biz, s: [at, ye], gol };
    for (const o of oyn) { const q = Y.n[o.id] ||= { m: 0, g: 0, p: 0 }, g = gol.filter(x => x === o.id).length; q.m++; q.g += g; o.ym = { s: D.sezon, m: o.ym?.s === D.sezon ? o.ym.m + 1 : 1 }; q.p = Math.round((q.p + clamp(6.5 + (at > ye ? 0.3 : at < ye ? -0.3 : 0) + g * 0.8 + (o.ca - guc(mac.rak)) / 40 + r.norm(0, 0.4), 4.5, 9.8)) * 10) / 10;
      if (!Y.oto && o.yas >= 24 && moralAl(kar, o.id) > 8) moralEkle(kar, o.id, -0.2);          // tecrübeliyi yedeğe göndermek hoşuna gitmez
      { const k = Math.max(50, Math.round((kar.kond?.[o.id] ?? o.kondisyon ?? 100) - 12 - r() * 6)); (kar.kond ||= {})[o.id] = k; o.kondisyon = k; }   // o da maç: hafta sonuna toparlanır
      if (r() < macRiski(o, 1) * 0.4) { sakatla(D, o, sakatlikUret(o, r, D.kulupler[kar.kulup], gun)); sakat.push(o); } }
  }
  if (mac) Y.R = [mac, ...Y.R].slice(0, 8); Y.hf++;
  return { mac, sakat, bitti: Y.hf >= top };
}
/* gelişimde sayılan süre: yedek maçı A takım maçının yarısından az eder */
export const yedekOran = (kar, id) => { const Y = kar.yedek; return Y && Y.k === kar.kulup && Y.sezon === kar.sezon?.sezon && Y.hf ? YEDEK_PAY * Math.min(1, (Y.n[id]?.m || 0) / Y.hf) : 0; };
export const notu = q => q?.m ? Math.round(q.p / q.m * 10) / 10 : null;
/* A takıma hazır: yedekte iyi oynayan ve kadronun 20. oyuncusundan geri kalmayan genç */
export function hazirGenc(D, kar) { const Y = yedekAl(kar); if (!Y) return null; const O = kadro(D, kar.kulup).sort((a, b) => b.ca - a.ca), esik = O[Math.min(19, O.length - 1)]?.ca ?? 0; return O.filter(o => o.yas <= YAS && o.ca >= esik - 2 && (Y.n[o.id]?.m || 0) >= 4 && notu(Y.n[o.id]) >= 6.8 && bizimMac(kar.sezon, D, o.id) < 5).sort((a, b) => notu(Y.n[b.id]) - notu(Y.n[a.id]))[0] || null; }
/* postalar: sakatlık hemen, rapor dört haftada bir, sezon sonunda şampiyon */
export function yedekPosta(D, kar, x) {
  const P = [], Y = kar.yedek; if (!x?.mac) return P; const act = { act: 'nav', v: 'yedek', etiket: T('🌱 Yedek takım', '🌱 Reserves') };
  for (const o of x.sakat) P.push({ kat: 'saglik', onem: 2, baslik: T(`Yedek maçında sakatlık: ${ad(o)}`, `Injury in the reserves: ${ad(o)}`), metin: T(`${ad(o)} yedek takım maçında sakatlandı. Ayrıntısı sağlık sayfasında.`, `${ad(o)} was injured in a reserve match. See the medical page for details.`), ref: { oyuncu: o.id } });
  const tb = yedekTablo(D, kar), ben = tb.find(t => t.id === kar.kulup), en = Object.entries(Y.n).map(([id, q]) => [D.oyuncular[id], q]).filter(([o, q]) => o?.kulup === kar.kulup && q.m >= 3).sort((a, b) => notu(b[1]) - notu(a[1]))[0], hz0 = hazirGenc(D, kar), hz = hz0 && Y.hzr !== hz0.id ? hz0 : null;   // aynı genç için bir kez haber
  if (x.bitti) P.push({ kat: 'antrenman', onem: 1, anahtar: `yedek-son-${Y.sezon}`, baslik: ben.sira === 1 ? T('🏆 Yedek takımımız şampiyon', '🏆 Our reserves are champions') : T(`Yedek ligi bitti: ${ben.sira}. olduk`, `Reserve league over: we finished ${siraEn(ben.sira)}`), metin: T(`Yedek takım ${ben.g} galibiyet, ${ben.b} beraberlik ve ${ben.m} yenilgiyle ${ben.p} puan topladı.${en ? ` Sezonun öne çıkanı ${ad(en[0])}: ${en[1].m} maç, ${notu(en[1])} not ortalaması${en[1].g ? `, ${en[1].g} gol` : ''}.` : ''}`, `The reserves took ${ben.p} points with ${ben.g} wins, ${ben.b} draws and ${ben.m} defeats.${en ? ` The standout was ${ad(en[0])}: ${en[1].m} games, average rating ${notu(en[1])}${en[1].g ? `, ${en[1].g} goals` : ''}.` : ''}`), eylem: act });
  else if (Y.hf % 4 === 0) { if (hz) Y.hzr = hz.id; P.push({ kat: 'antrenman', onem: hz ? 1 : 0, anahtar: `yedek-${Y.sezon}-${Y.hf}`, baslik: hz ? T(`🌱 ${ad(hz)} A takıma hazır`, `🌱 ${ad(hz)} is ready for the first team`) : T(`🌱 Yedek takım raporu: ${ben.sira}. sıradayız`, `🌱 Reserves report: we are ${siraEn(ben.sira)}`),
    metin: T(`Son maç: ${A(D.kulupler[x.mac.rak].ad)} ${x.mac.s.join('-')}. Yedek liginde ${ben.sira}. sıradayız (${ben.p} puan).${en ? `\nEn iyi oynayan: ${ad(en[0])}, ${en[1].m} maçta ${notu(en[1])} not ortalaması${en[1].g ? `, ${en[1].g} gol` : ''}.` : ''}${hz ? `\n\nHocam, ${ad(hz)} (${hz.yas}) yedekte kendini gösterdi. A takımda süre verirseniz daha hızlı gelişir.` : ''}`, `Last match: ${A(D.kulupler[x.mac.rak].ad)} ${x.mac.s.join('-')}. We are ${siraEn(ben.sira)} in the reserve league (${ben.p} pts).${en ? `\nBest performer: ${ad(en[0])}, average rating ${notu(en[1])} in ${en[1].m} games${en[1].g ? `, ${en[1].g} goals` : ''}.` : ''}${hz ? `\n\nBoss, ${ad(hz)} (${hz.yas}) has impressed in the reserves. Time in the first team would speed up his progress.` : ''}`), eylem: act }); }
  return P;
}
