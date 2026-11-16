/* Kalıcı arşiv (CM/FM'deki "geçmiş" hissi): sezon sezon bütün transferler, her ligin tam puan tablosu, krallıklar ve
   her kulübün sezon özeti. Haberler 500 kayıtla sınırlı olduğu için transferler ayrıca burada tutulur.
   Boyut: kayıtlar dizi olarak sıkıştırılır; transferler son 5 sezon, tablolar ve kulüp özetleri son 20 sezon. */
import * as SZ from './sezon.js';

const TR_SEZON = 5, TABLO_SEZON = 20;
/* transfer kaydı: [sezon, gün, pencere(0 yaz,1 kış), oyuncu id, ad, mevki, yaş, uyruk, nereden, nereye, bedel, bayrak(1 kiralık,2 gerçek,4 serbest)] */
const TR = ([s, g, p, id, ad, mv, yas, uy, from, to, ucret, f]) => ({ s, g, p: p === 1 ? 'kis' : p === 0 ? 'yaz' : null, id, ad, mv, yas, uy, from, to, ucret, kir: f & 1, gr: f & 2, sb: f & 4 });
/* kulüp sezonu: [yıl, lig, sıra, takım sayısı, o, g, b, m, a, y, p, alım, satış, giren, çıkan, golcü id, golcü ad, golcü gol] */
const KS = ([yil, lig, sira, n, o, g, b, m, a, y, p, al, sat, giren, cikan, gid, gad, gn]) => ({ yil, lig, sira, n, o, g, b, m, a, y, p, al, sat, giren, cikan, golcu: gid ? [gid, gad, gn] : null });
export const trKayitlari = D => (D.trArsiv || []).map(x => Array.isArray(x) ? TR(x) : x);
export const kulupSezonlari = (D, kid) => ((D.kulupSezon || {})[kid] || []).map(x => Array.isArray(x) ? KS(x) : x).map(x => ({ ...x, ligAd: D.ligler[x.lig]?.ad || x.lig }));

/* transfer / kiralık / serbest kalma kaydı (evrim.haber'den çağrılır) */
export function trKaydet(D, h) {
  if (!h?.o || !(h.tur === 'transfer' || h.tur === 'serbest')) return;
  (D.trArsiv ||= []).push([D.sezon, D.bugun || 0, h.d === 'kis' ? 1 : h.d === 'yaz' ? 0 : -1, h.o.id, `${h.o.ad || ''} ${h.o.soyad || ''}`.trim(), h.o.mevki, h.o.yas, h.o.uyruk,
    h.from || 0, h.tur === 'serbest' ? 0 : h.to || 0, h.ucret || 0, (h.kiralik ? 1 : 0) | (h.g ? 2 : 0) | (h.tur === 'serbest' ? 4 : 0)]);
}
/* eski sezonları buda */
export function arsivBuda(D) {
  if (D.trArsiv) D.trArsiv = D.trArsiv.filter(x => (Array.isArray(x) ? x[0] : x.s) > D.sezon - TR_SEZON);
  if (D.sezonArsiv) D.sezonArsiv = D.sezonArsiv.slice(0, TABLO_SEZON);
  for (const k in D.kulupSezon || {}) if (D.kulupSezon[k].length > TABLO_SEZON) D.kulupSezon[k].length = TABLO_SEZON;
}

/* sezon sonu: tam tablolar, krallıklar, kulüp özetleri (yeniSezon'da sayaçlar sıfırlanmadan önce) */
export function sezonArsivle(D, sz, ozet) {
  const ligKodlari = Object.keys(sz.ligler || {}).filter(lk => D.ligler[lk]);
  const kayit = { yil: sz.yil, sezon: sz.sezon, ligler: {} };
  const alimSatis = {};
  for (const x of trKayitlari(D).filter(y => y.s === D.sezon && !y.sb)) {
    if (x.to) (alimSatis[x.to] ||= { al: 0, sat: 0, giren: 0, cikan: 0 }).al += x.ucret, alimSatis[x.to].giren++;
    if (x.from && D.kulupler[x.from]) (alimSatis[x.from] ||= { al: 0, sat: 0, giren: 0, cikan: 0 }).sat += x.ucret, alimSatis[x.from].cikan++;
  }
  for (const lk of ligKodlari) {
    const t = SZ.tablo(sz, false, lk); if (!t.length || !t.some(r => r.o)) continue;
    const kr = (tur, n = 5) => SZ.krallik(sz, D, tur, lk, n).map(r => [r.id, `${r.o.ad} ${r.o.soyad}`.trim(), D.kulupler[r.o.kulup]?.ad || '', r.x]);
    const L = ozet?.ligler?.[lk];
    kayit.ligler[lk] = {
      ad: D.ligler[lk].ad,
      t: t.map(r => [r.id, D.kulupler[r.id]?.ad || r.id, r.o, r.g, r.b, r.m, r.a, r.y, r.p]),
      gol: kr('gol'), asist: kr('asist'),
      ...(L?.dusen?.length ? { dusen: L.dusen } : {}), ...(L?.cikan?.length ? { cikan: L.cikan } : {}),
    };
    // kulüp sezon özeti
    t.forEach((r, i) => {
      const gk = SZ.krallik(sz, D, 'gol', lk, 400).find(x => x.o.kulup === r.id);
      const a = alimSatis[r.id] || {};
      (D.kulupSezon ||= {})[r.id] ||= [];
      D.kulupSezon[r.id].unshift([sz.yil, lk, i + 1, t.length, r.o, r.g, r.b, r.m, r.a, r.y, r.p, a.al || 0, a.sat || 0, a.giren || 0, a.cikan || 0, gk?.id || 0, gk ? `${gk.o.ad} ${gk.o.soyad}`.trim() : 0, gk?.x || 0]);
    });
  }
  (D.sezonArsiv ||= []).unshift(kayit);
  arsivBuda(D);
  return kayit;
}

/* sorgular (ekranlar için) */
export const trSezonlar = D => [...new Set(trKayitlari(D).map(x => x.s))].sort((a, b) => b - a);
export function trListe(D, { sezon = D.sezon, pencere = null, lig = null, kulup = null, sira = 'tarih' } = {}) {
  let L = trKayitlari(D).filter(x => x.s === sezon && (!pencere || x.p === pencere));
  if (kulup) L = L.filter(x => x.from === kulup || x.to === kulup);
  else if (lig) L = L.filter(x => D.kulupler[x.from]?.lig === lig || D.kulupler[x.to]?.lig === lig);
  return sira === 'bedel' ? L.slice().sort((a, b) => b.ucret - a.ucret) : L.slice().reverse();
}
/* kulüp başına harcama (bir sezon, bir lig) */
export function harcamaTablosu(D, sezon, lig) {
  const T = {};
  for (const kid of D.ligler[lig]?.kulupler || []) T[kid] = { id: kid, al: 0, sat: 0, giren: 0, cikan: 0, enPahali: null };
  for (const x of trKayitlari(D).filter(y => y.s === sezon && !y.sb)) {
    if (T[x.to]) { T[x.to].al += x.ucret; T[x.to].giren++; if (!T[x.to].enPahali || x.ucret > T[x.to].enPahali.ucret) T[x.to].enPahali = x; }
    if (T[x.from]) { T[x.from].sat += x.ucret; T[x.from].cikan++; }
  }
  return Object.values(T).map(r => ({ ...r, net: r.sat - r.al })).sort((a, b) => b.al - a.al);
}
