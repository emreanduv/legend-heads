/* Milli takımlar (yönetilmez, gerçek takvime göre arka planda yaşar):
   - FIFA milli araları (2026-2030 resmî takvim; sonrası aynı düzenle tahmini) kulüp fikstürüne işlenir: aralarda lig maçı yoktur.
   - Oyuncular uyruklarına göre milli takımlarına çağrılır; aradan maç sayısı, yorgunluk ve bazen sakatlıkla döner.
   - Yaz turnuvaları (Dünya Milletler Kupası, Avrupa Milletler Kupası, Afrika Milletler Kupası, Amerika Milletler Kupası, Gold Cup) ve kışın Asya Milletler Kupası gerçek tarihleriyle
     haber olarak akar; turnuvaya giden oyuncu kulübünden ayrılır (Asya Milletler Kupası sezon ortasındadır), yazın gidenler yorgun başlar.
   Milli maç skorları uydurulmaz: yalnız kendi oyuncularımızın forma giydiği ve döndüğü bilgisi işlenir. */
import { gercekci } from './zorluk.js';
import { rng, hash, clamp } from './rng.js';
import { sakatla, sakatlikUret } from './saglik.js';
import { T, C, gunAy, DILK } from './metin.js';
import { LIG_SIRASI } from '../data/ligler.js';

/* ---------- konfederasyonlar ---------- */
const KONF = {
  GAM: 'BR AR UY CO EC CL VE PY PE BO', KOA: 'US CA MX JM SR CW HT GP MQ DO PA HN CR SV GT TT',
  AFR: 'CI MA SN NG GH DZ ML CM CD GN TN GM GW AO EG BF GA CG KM CV MR CF BJ TG TZ ZM NE MG LR MZ KE GQ SL BI UG ZW ZA SD LY',
  ASY: 'JP KR AU UZ ID JO SY AE TH PH SA CN IR IQ QA OM BH KW VN', OKY: 'NZ',
};
const KONF_HARITA = Object.fromEntries(Object.entries(KONF).flatMap(([k, l]) => l.split(' ').map(c => [c, k])));
export const konf = uy => KONF_HARITA[uy] || 'AVR';

/* ---------- FIFA milli araları (resmî takvim; 2031 ve sonrası aynı düzende tahmini) ---------- */
const PENCERE = {
  2026: [['09-21', '10-06', 4], ['11-09', '11-17', 2]],
  2027: [['03-22', '03-30', 2], ['06-07', '06-15', 2], ['09-20', '10-05', 4], ['11-08', '11-16', 2]],
  2028: [['03-20', '03-28', 2], ['05-29', '06-06', 2], ['09-18', '10-03', 4], ['11-13', '11-21', 2]],
  2029: [['03-19', '03-27', 2], ['06-04', '06-12', 2], ['09-24', '10-09', 4], ['11-12', '11-20', 2]],
  2030: [['03-18', '03-26', 2], ['06-03', '06-11', 2], ['09-23', '10-08', 4], ['11-11', '11-19', 2]],
};
export function pencereler(yil) {                               // takvim yılındaki aralar
  const p = PENCERE[yil] || PENCERE[2030].map(x => [...x, true]);
  return p.map(([a, b, mac, tahmini]) => ({ bas: `${yil}-${a}`, son: `${yil}-${b}`, mac, tahmini: !!tahmini || !PENCERE[yil] }));
}
/* bir kulüp sezonunun (Ağustos yil – Mayıs yil+1) içindeki aralar */
export function milliTakvim(yil) {
  const L = [...pencereler(yil).filter(p => p.bas >= `${yil}-08`), ...pencereler(yil + 1).filter(p => p.son <= `${yil + 1}-05-31`)];
  return { pencereler: L.map(p => ({ ...p, ad: ayAdi(p.bas) + (p.mac >= 4 ? '–' + ayAdi(p.son) : '') })) };
}
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AY_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ayAdi = g => (DILK.en ? AY_EN : AY)[+g.slice(5, 7) - 1];
export const aradaMi = (yil, gun) => milliTakvim(yil).pencereler.some(p => gun >= p.bas && gun <= p.son);

/* ---------- turnuvalar (gerçek tarihler; ileri yıllar düzenine göre tahmini) ---------- */
const BILINEN = {
  2026: [{ ad: 'Dünya Milletler Kupası', yer: 'ABD, Kanada, Meksika', bas: '2026-06-11', son: '2026-07-19', konf: 'hepsi', takim: 48 }],
  2027: [{ ad: 'Asya Milletler Kupası', yer: 'Suudi Arabistan', bas: '2027-01-07', son: '2027-02-05', konf: 'ASY', takim: 24 },
    { ad: 'Afrika Milletler Kupası', yer: 'Kenya, Uganda, Tanzanya', bas: '2027-06-19', son: '2027-07-17', konf: 'AFR', takim: 24 }],
  2028: [{ ad: 'Avrupa Milletler Kupası 2028', yer: 'Birleşik Krallık ve İrlanda', bas: '2028-06-09', son: '2028-07-09', konf: 'AVR', takim: 24 }],
  2030: [{ ad: 'Dünya Milletler Kupası', yer: 'İspanya, Portekiz, Fas (açılış maçları Uruguay, Arjantin, Paraguay)', bas: '2030-06-13', son: '2030-07-21', konf: 'hepsi', takim: 48 }],
  2032: [{ ad: 'Avrupa Milletler Kupası 2032', yer: 'İtalya ve Türkiye', bas: '2032-06-11', son: '2032-07-11', konf: 'AVR', takim: 24, tahmini: true }],
};
export function turnuvalar(y) {                                 // takvim yılındaki turnuvalar
  if (BILINEN[y]) return BILINEN[y];
  const L = [];
  if ((y - 2026) % 4 === 0) L.push({ ad: 'Dünya Milletler Kupası', yer: 'belirlenecek', bas: `${y}-06-12`, son: `${y}-07-19`, konf: 'hepsi', takim: 48, tahmini: true });
  if ((y - 2028) % 4 === 0) { L.push({ ad: `Avrupa Milletler Kupası ${y}`, yer: 'belirlenecek', bas: `${y}-06-10`, son: `${y}-07-10`, konf: 'AVR', takim: 24, tahmini: true }); L.push({ ad: 'Amerika Milletler Kupası', yer: 'belirlenecek', bas: `${y}-06-15`, son: `${y}-07-14`, konf: 'GAM', takim: 16, tahmini: true }); }
  if ((y - 2027) % 4 === 0) L.push({ ad: 'Asya Milletler Kupası', yer: 'belirlenecek', bas: `${y}-01-08`, son: `${y}-02-06`, konf: 'ASY', takim: 24, tahmini: true });
  if (y % 2 === 1) { L.push({ ad: 'Afrika Milletler Kupası', yer: 'belirlenecek', bas: `${y}-06-20`, son: `${y}-07-18`, konf: 'AFR', takim: 24, tahmini: true }); L.push({ ad: 'Kuzey ve Orta Amerika Milletler Kupası', yer: 'belirlenecek', bas: `${y}-06-15`, son: `${y}-07-10`, konf: 'KOA', takim: 16, tahmini: true }); }
  return L;
}

/* ---------- kadro çağrısı ---------- */
/* ülke gücü: havuzdaki en iyi 11'in ortalaması (turnuvaya katılımı ve çağrı eşiğini belirler) */
export function ulkeler(D) {
  const U = {};
  for (const o of Object.values(D.oyuncular)) if (o.uyruk && !o.uyrukTahmin && (o.kulup || o.durum === 'yurtdisi')) (U[o.uyruk] ||= []).push(o);   // uyruğu veride yoksa milli takıma çağrılmaz (tahminle Türk sayılan Muriqi gibi)
  for (const k in U) U[k].sort((a, b) => b.ca - a.ca);
  return U;
}
export const guc = L => L.slice(0, 11).reduce((s, o) => s + o.ca, 0) / Math.max(11, Math.min(11, L.length) || 11);
/* çağrılanlar: ülkesinin havuzunda ilk 26 içinde ve yeterli seviyede (sakatlar hariç) */
export function cagrilanlar(D, gun, sec = null) {
  const U = ulkeler(D), out = new Map();
  for (const [k, L] of Object.entries(U)) {
    if (sec && k === sec.uy) { (sec.kadro || []).forEach((id, i) => { const o = D.oyuncular[id]; if (o && !(o.sakat && o.sakat.bitis > gun)) out.set(id, i); }); continue; }   // menajerin yönettiği milli takım: onun kadrosu
    const esik = Math.max(102, (L[22]?.ca ?? 0) * 0.98);
    L.filter(o => !(o.sakat && o.sakat.bitis > gun)).slice(0, 26).forEach((o, i) => { if (o.ca >= esik || i < 3 && o.ca >= 88) out.set(o.id, i); });
  }
  return out;                                                   // id → ülkesindeki sıra (0 = en iyi)
}
/* turnuvaya katılanlar: konfederasyon kotası kadar en güçlü ülkeler (eleme sonuçları bilinmediği için güce göre) */
const KOTA = { hepsi: { AVR: 16, AFR: 9, ASY: 8, GAM: 6, KOA: 6, OKY: 1 } };
export function katilanlar(D, t, sec = null) {
  const U = ulkeler(D), siralı = Object.entries(U).map(([k, L]) => [k, guc(L), L.length]).filter(x => x[2] >= 3).sort((a, b) => b[1] - a[1]);
  let S;
  if (t.konf === 'hepsi') { const say = {}; S = new Set(siralı.filter(([k]) => { const c = konf(k); say[c] = (say[c] || 0) + 1; return say[c] <= KOTA.hepsi[c]; }).map(x => x[0])); }
  else S = new Set(siralı.filter(([k]) => konf(k) === t.konf).slice(0, t.takim).map(x => x[0]));
  const k = sec?.katilim?.[t.ad + '|' + t.bas];                  // yönetilen milli takım: eleme sonucuna göre
  if (k === 'yok') S.delete(sec.uy); else if (k) S.add(sec.uy);
  return S;
}
const ULKE_AD = { TR: 'Türkiye', EN: 'İngiltere', ES: 'İspanya', IT: 'İtalya', DE: 'Almanya', FR: 'Fransa', PT: 'Portekiz', BR: 'Brezilya', NL: 'Hollanda', BE: 'Belçika', AR: 'Arjantin', SC: 'İskoçya', WL: 'Galler', NI: 'Kuzey İrlanda', IE: 'İrlanda', US: 'ABD', CA: 'Kanada', MX: 'Meksika' };
export const ulkeAdi = (uy, UY) => (typeof UY === 'function' ? UY(uy)?.ad : UY?.[uy]?.ad) || ULKE_AD[uy] || uy;

/* kadro geçmişi: her çağrıda ülke ülke kim seçildi (son 8 çağrı) ve oyuncunun çağrı sayısı, son çağrı tarihi */
function kadroKaydet(D, c, { gun, son, tur, ad = null }) {
  const H = D.milliKadro ||= {}, byU = {};
  for (const [id, sira] of c) { const o = D.oyuncular[id]; if (!o) continue; (byU[o.uyruk] ||= []).push([id, sira]); o.milliCagri = (o.milliCagri || 0) + 1; o.milliSon = gun; }
  for (const [uy, L] of Object.entries(byU)) {
    const A = H[uy] ||= [];
    if (A[0]?.gun === gun) continue;
    A.unshift({ gun, son, tur, ...(ad ? { ad } : {}), ids: L.sort((a, b) => a[1] - b[1]).map(x => x[0]) });
    A.length = Math.min(A.length, 8);
  }
}

/* o gün başlayan ama daha işlenmemiş ara ya da turnuvanın çağrılıları: gün içi işler (yedek maçı) milliIlerle'den önce koşar */
export function yeniCagri(D, gun, sec = null) {
  const y = +gun.slice(0, 4), M = D.milliDurum || {}, icinde = p => gun >= p.bas && gun <= p.son;
  if (pencereler(y).some(p => icinde(p) && !M.pencere?.[p.bas])) return new Set(cagrilanlar(D, gun, sec).keys());
  const t = turnuvalar(y).find(p => icinde(p) && !M.turnuva?.[p.ad + p.bas]?.basladi); if (!t) return new Set();
  const kat = katilanlar(D, t, sec); return new Set([...cagrilanlar(D, gun, sec)].filter(([id, sira]) => kat.has(D.oyuncular[id]?.uyruk) && sira <= 25).map(x => x[0]));
}
/* ---------- gün geçtikçe ---------- */
export function milliIlerle(S, gun, posta = () => {}, haber = () => {}, UY = null) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon; if (!sz) return;
  const M = D.milliDurum ||= { pencere: {}, turnuva: {} };
  const ben = kar.issiz ? null : D.kulupler[kar.kulup], benim = id => ben?.oyuncular.includes(id);
  const ad = o => `${o.ad} ${o.soyad}`.trim();
  const y = +gun.slice(0, 4), sec = kar?.milli || null, bizimMilli = o => sec && o.uyruk === sec.uy;   // yönettiğimiz milli takımın maçları sahada oynanır
  /* milli aralar */
  for (const p of pencereler(y)) {
    const anahtar = p.bas;
    if (gun >= p.bas && gun <= p.son && !M.pencere[anahtar]) {
      const c = cagrilanlar(D, gun, sec), L = [];
      for (const [id, sira] of c) { const o = D.oyuncular[id]; if (!o) continue; o.milliAra = { bas: p.bas, son: p.son, sira, mac: p.mac }; if (benim(id)) L.push(o); }
      kadroKaydet(D, c, { gun: p.bas, son: p.son, tur: 'ara' });
      M.pencere[anahtar] = { bas: p.bas, son: p.son, sayi: c.size, bizim: L.map(o => o.id) };
      haber({ kat: 'milli', onem: 1, anahtar: 'ara-' + p.bas, baslik: T(`🌍 Milli ara başladı (${p.bas.slice(8)} ${ayAdi(p.bas)} – ${p.son.slice(8)} ${ayAdi(p.son)})`, `🌍 International break begins (${+p.bas.slice(8)} ${ayAdi(p.bas)} – ${+p.son.slice(8)} ${ayAdi(p.son)})`), metin: T(`Milli maç takvimine göre milli takımlar ${p.mac} maç oynayacak; ligler ara verdi. ${LIG_SIRASI.length} ligimizden ${c.size} oyuncu milli takımına çağrıldı.${p.tahmini ? ' (Tarihler resmî takvimin düzenine göre tahmini.)' : ''}`, `National teams play ${p.mac} matches on the international calendar; the leagues are paused. ${c.size} players from our ${LIG_SIRASI.length} leagues have been called up.${p.tahmini ? ' (Dates estimated from the official calendar pattern.)' : ''}`) });
      if (L.length) posta({ kat: 'oyuncu', onem: 1, baslik: T(`Milli takımlara çağrılanlar (${L.length})`, `International call-ups (${L.length})`), metin: T(`${p.bas} – ${p.son} milli arası için kadromuzdan çağrılan oyuncular:\n\n${L.map(o => `• ${ad(o)} · ${ulkeAdi(o.uyruk, UY)}`).join('\n')}\n\nAradan sonra yorgun dönebilirler; sakatlık riski de var.`, `Players called up from our squad for the ${gunAy(p.bas)} – ${gunAy(p.son)} break:\n\n${L.map(o => `• ${ad(o)} · ${C(ulkeAdi(o.uyruk, UY))}`).join('\n')}\n\nThey may come back tired, and there is an injury risk.`) });
    }
    if (gun > p.son && M.pencere[anahtar] && !M.pencere[anahtar].dondu) {
      M.pencere[anahtar].dondu = true;
      const r = rng((hash('ara' + p.bas) ^ (D.tohum || 1)) >>> 0), donen = [], sakat = [];
      for (const o of Object.values(D.oyuncular)) {
        if (o.milliAra?.bas !== p.bas) continue;
        if (bizimMilli(o)) { if (benim(o.id)) donen.push([o, sec.oyn?.[o.id] || 0]); delete o.milliAra; continue; }   // maçlarını sahada oynadık: yorgunluk ve sakatlık orada işlendi
        const oyn = o.milliAra.sira < 11 ? p.mac : o.milliAra.sira < 18 ? Math.round(p.mac * 0.5 + r()) : (r() < 0.3 ? 1 : 0);
        if (oyn) { o.milliMac = (o.milliMac || 0) + oyn; o.kondisyon = Math.max(60, (benim(o.id) || !gercekci(kar) ? o.kondisyon ?? 100 : 100) - 4 * oyn - Math.round(r() * 4)); if (kar.kond && benim(o.id)) kar.kond[o.id] = o.kondisyon; else o.milliKond = [gun, o.kondisyon]; }
        if (oyn && r() < 0.012 * oyn) { sakatla(D, o, sakatlikUret(o, r, D.kulupler[o.kulup], p.son)); if (benim(o.id)) sakat.push(o); }
        if (benim(o.id)) donen.push([o, oyn]);
        delete o.milliAra;
      }
      if (sec) sec.oyn = {};
      if (donen.length) posta({ kat: 'saglik', onem: sakat.length ? 2 : 1, baslik: T(`Milli aradan dönenler${sakat.length ? ` · ${sakat.length} sakat` : ''}`, `Back from international duty${sakat.length ? ` · ${sakat.length} injured` : ''}`), metin: T(`${donen.map(([o, n]) => `• ${ad(o)} (${ulkeAdi(o.uyruk, UY)}): ${n ? `${n} maçta forma giydi` : 'forma giymedi'}${o.sakat && sakat.includes(o) ? ` · 🩹 sakat döndü (${o.sakat.tur})` : ''}`).join('\n')}\n\nForma giyenlerin kondisyonu düştü; maç planlamasında dikkat.`, `${donen.map(([o, n]) => `• ${ad(o)} (${C(ulkeAdi(o.uyruk, UY))}): ${n ? `played ${n} match${n > 1 ? 'es' : ''}` : 'did not play'}${o.sakat && sakat.includes(o) ? ` · 🩹 returned injured (${C(o.sakat.tur)})` : ''}`).join('\n')}\n\nThose who played have lower fitness; plan accordingly.`) });
    }
  }
  /* turnuvalar */
  for (const t of turnuvalar(y)) {
    const k = t.ad + t.bas;
    const ilan = new Date(Date.parse(t.bas) - 10 * 864e5).toISOString().slice(0, 10);
    if (gun >= ilan && gun < t.bas && !M.turnuva[k]?.ilan) {
      M.turnuva[k] = { ilan: true };
      haber({ kat: 'milli', onem: 1, anahtar: 'tur-ilan-' + k, baslik: T(`🏆 ${t.ad} yaklaşıyor`, `🏆 ${C(t.ad)} on the horizon`), metin: T(`${t.ad} ${t.bas} – ${t.son} tarihleri arasında ${t.yer} ev sahipliğinde oynanacak (${t.takim} takım).${t.tahmini ? ' Tarihler düzenine göre tahmini.' : ''}`, `The ${C(t.ad)} will be played from ${gunAy(t.bas)} to ${gunAy(t.son)}, hosted by ${C(t.yer)} (${t.takim} teams).${t.tahmini ? ' Dates estimated from the usual pattern.' : ''}`) });
    }
    if (gun >= t.bas && gun <= t.son && !M.turnuva[k]?.basladi) {
      const kat = katilanlar(D, t, sec), c = cagrilanlar(D, gun, sec), L = [];
      for (const [id, sira] of c) { const o = D.oyuncular[id]; if (!o || !kat.has(o.uyruk) || sira > 25) continue; o.milliTurnuva = { ad: t.ad, son: t.son, sira }; if (benim(id)) L.push(o); }
      kadroKaydet(D, new Map([...c].filter(([id, sira]) => D.oyuncular[id] && kat.has(D.oyuncular[id].uyruk) && sira <= 25)), { gun: t.bas, son: t.son, tur: 'turnuva', ad: t.ad });
      M.turnuva[k] = { ...(M.turnuva[k] || {}), basladi: true, bizim: L.map(o => o.id) };
      haber({ kat: 'milli', onem: 2, anahtar: 'tur-bas-' + k, baslik: T(`🏆 ${t.ad} başladı`, `🏆 ${C(t.ad)} kicks off`), metin: T(`${t.yer} · ${t.bas} – ${t.son}. ${LIG_SIRASI.length} ligimizden ${[...c.keys()].filter(id => kat.has(D.oyuncular[id]?.uyruk)).length} oyuncu turnuvada.`, `${C(t.yer)} · ${gunAy(t.bas)} – ${gunAy(t.son)}. ${[...c.keys()].filter(id => kat.has(D.oyuncular[id]?.uyruk)).length} players from our ${LIG_SIRASI.length} leagues are at the tournament.`) });
      if (L.length) posta({ kat: 'oyuncu', onem: 2, baslik: T(`${t.ad}: kadromuzdan ${L.length} oyuncu turnuvada`, `${C(t.ad)}: ${L.length} of our players at the tournament`), metin: T(`${L.map(o => `• ${ad(o)} · ${ulkeAdi(o.uyruk, UY)}`).join('\n')}\n\n${t.son} tarihine kadar takımda olmayacaklar${t.son > `${y}-06-01` ? '; yeni sezona yorgun başlayabilirler' : '; bu sürede kadroya giremezler'}.`, `${L.map(o => `• ${ad(o)} · ${C(ulkeAdi(o.uyruk, UY))}`).join('\n')}\n\nThey will be away until ${gunAy(t.son)}${t.son > `${y}-06-01` ? '; they may start the new season tired' : "; they can't be selected in that time"}.`) });
    }
    if (gun > t.son && M.turnuva[k]?.basladi && !M.turnuva[k].bitti) {
      M.turnuva[k].bitti = true;
      const r = rng((hash('tur' + k) ^ (D.tohum || 1)) >>> 0), donen = [];
      for (const o of Object.values(D.oyuncular)) {
        if (o.milliTurnuva?.ad !== t.ad) continue;
        if (bizimMilli(o)) { if (benim(o.id)) donen.push([o, sec.oyn?.[o.id] || 0]); delete o.milliTurnuva; continue; }
        const oyn = o.milliTurnuva.sira < 11 ? 3 + Math.floor(r() * 4) : o.milliTurnuva.sira < 18 ? 1 + Math.floor(r() * 3) : Math.floor(r() * 2);
        o.milliMac = (o.milliMac || 0) + oyn; o.kondisyon = Math.max(55, (benim(o.id) || !gercekci(kar) ? o.kondisyon ?? 100 : 100) - 3 * oyn);   // öbür kulüplerin eski değeri birikip düşmez
        if (kar.kond && benim(o.id)) kar.kond[o.id] = o.kondisyon; else o.milliKond = [gun, o.kondisyon];
        if (benim(o.id)) donen.push([o, oyn]);
        delete o.milliTurnuva;
      }
      haber({ kat: 'milli', onem: 1, anahtar: 'tur-son-' + k, baslik: T(`🏆 ${t.ad} sona erdi`, `🏆 ${C(t.ad)} is over`), metin: T(`${t.ad} ${t.son} tarihinde tamamlandı. Oyunculara izin verildi; kulüplerine dönüyorlar.`, `The ${C(t.ad)} ended on ${gunAy(t.son)}. The players have been given leave and are returning to their clubs.`) });
      if (donen.length) posta({ kat: 'oyuncu', onem: 1, baslik: T(`${t.ad}'ndan dönenler`, `Back from the ${C(t.ad)}`), metin: donen.map(([o, n]) => T(`• ${ad(o)}: ${n} maç`, `• ${ad(o)}: ${n} matches`)).join('\n') });
    }
  }
}
/* yaz arası (sezon geçişi tek seferde işlenir): yaz turnuvaları ve Haziran arasını kapat */
export function yazArasi(S, yil, UY) {
  const yaz = turnuvalar(yil).filter(t => t.bas >= `${yil}-05-01`);
  const yazPencere = pencereler(yil).filter(p => p.bas >= `${yil}-05-01` && p.bas < `${yil}-08-01`);
  for (const g of [...yazPencere.flatMap(p => [p.bas, gunSonra(p.son)]), ...yaz.flatMap(t => [gunOnce(t.bas, 10), t.bas, gunSonra(t.son)])].sort()) milliIlerle(S, g, () => {}, () => {}, UY);
  return yaz;
}
const gunSonra = g => new Date(Date.parse(g) + 864e5).toISOString().slice(0, 10);
const gunOnce = (g, n) => new Date(Date.parse(g) - n * 864e5).toISOString().slice(0, 10);
export const musaitMilli = o => !o.milliTurnuva;
