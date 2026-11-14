/* Sezon istatistikleri (menajer oyunlarının "İstatistikler" sayfası): oyunun kendi kayıtlarından hesaplanır, ayrıca saklanmaz.
   Kartlar maç raporlarından (m.rap; simüle maçlarda sıkıştırılmış kimlik), gol/asist/maç sezon sayaçlarından. */
import * as SZ from './sezon.js';
import { seri } from './haberUret.js';

const idAc = x => typeof x === 'number' ? 'o' + x : x;

/* oyuncu başına sarı / kırmızı (lig + kupa, bu sezon) */
export function kartSay(sz) {
  const S = {}, K = {};
  for (const m of sz.maclar || []) {
    const R = m.rap; if (!R?.k) continue;
    for (const x of R.k) { const id = R.s ? idAc(x[1]) : x[1]; if (!id) continue; if (x[2] === 'K') K[id] = (K[id] || 0) + 1; else S[id] = (S[id] || 0) + 1; }
  }
  return { sari: S, kirmizi: K };
}

/* ev sahibi / deplasman tablosu (yalnız lig maçları) */
export function evDepTablo(sz, lig, ev) {
  const set = new Set((lig && sz.ligler?.[lig]) || sz.kulupler), T = {};
  for (const id of set) T[id] = { id, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 };
  for (const m of sz.maclar) {
    if (m.kupa || !m.s || !set.has(m.ev) || !set.has(m.dep)) continue;
    const id = ev ? m.ev : m.dep, [at, ye] = ev ? m.s : [m.s[1], m.s[0]], r = T[id];
    r.o++; r.a += at; r.y += ye; if (at > ye) { r.g++; r.p += 3; } else if (at < ye) r.m++; else { r.b++; r.p++; }
  }
  return Object.values(T).sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a);
}

/* takım başına sezon xG / xGA (lig maçları): oynanan maçın raporundan, simüle maçta m.xg'den */
export function xgTablo(sz, lig) {
  const set = new Set((lig && sz.ligler?.[lig]) || sz.kulupler), T = {};
  for (const id of set) T[id] = { id, o: 0, xg: 0, xga: 0, a: 0, y: 0 };
  for (const m of sz.maclar) {
    if (m.kupa || !m.s || !set.has(m.ev) || !set.has(m.dep)) continue;
    const x = m.rap?.i?.xg || m.xg; if (!x) continue;
    for (const [id, t] of [[m.ev, 0], [m.dep, 1]]) { const r = T[id]; r.o++; r.xg += +x[t]; r.xga += +x[1 - t]; r.a += m.s[t]; r.y += m.s[1 - t]; }
  }
  return Object.values(T).filter(r => r.o).map(r => ({ ...r, fark: r.xg - r.xga })).sort((a, b) => b.fark - a.fark);
}

/* lig özeti: oyuncu listeleri ve takım rekorları */
export function ligIstatistik(sz, D, lig) {
  const set = new Set((lig && sz.ligler?.[lig]) || sz.kulupler), ligde = id => set.has(D.oyuncular[id]?.kulup);
  const kr = kartSay(sz), liste = (o, n = 10) => Object.entries(o).filter(([id, x]) => x > 0 && ligde(id)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id, x]) => ({ o: D.oyuncular[id], id, x }));
  const golAsist = {}; for (const id of new Set([...Object.keys(sz.gol || {}), ...Object.keys(sz.asist || {})])) golAsist[id] = (sz.gol?.[id] || 0) + (sz.asist?.[id] || 0);
  const t = SZ.tablo(sz, false, lig);
  const kartTakim = {}; for (const [id, x] of [...Object.entries(kr.sari), ...Object.entries(kr.kirmizi).map(([i, v]) => [i, v * 3])]) { const k = D.oyuncular[id]?.kulup; if (set.has(k)) kartTakim[k] = (kartTakim[k] || 0) + x; }
  const seriler = [...set].map(id => ({ id, ...seri(sz, id, lig) }));
  const enUzun = (k) => seriler.reduce((m, x) => x[k] > (m?.[k] ?? 0) ? x : m, null);
  return {
    gol: liste(sz.gol || {}), asist: liste(sz.asist || {}), golAsist: liste(golAsist), mac: liste(sz.mac || {}),
    sari: liste(kr.sari), kirmizi: liste(kr.kirmizi),
    golcu: [...t].sort((a, b) => b.a - a.a).slice(0, 5), savunma: t.filter(x => x.o).sort((a, b) => a.y - b.y).slice(0, 5),
    sertlik: Object.entries(kartTakim).sort((a, b) => b[1] - a[1]).slice(0, 5),
    ev: evDepTablo(sz, lig, true), dep: evDepTablo(sz, lig, false),
    xg: xgTablo(sz, lig),
    seri: { yenilmez: enUzun('Y'), galibiyet: enUzun('G'), kazanamayan: enUzun('K') },
  };
}

/* kulübün oyuncu tablosu */
export function kulupIstatistik(sz, D, kid) {
  const kr = kartSay(sz);
  return (D.kulupler[kid]?.oyuncular || []).map(id => D.oyuncular[id]).filter(Boolean).map(o => ({
    o, id: o.id, mac: sz.mac?.[o.id] || 0, gol: sz.gol?.[o.id] || 0, asist: sz.asist?.[o.id] || 0, sari: kr.sari[o.id] || 0, kirmizi: kr.kirmizi[o.id] || 0,
  }));
}
