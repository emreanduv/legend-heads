/* Veri paketleri (editör + ileride Steam Workshop): oyuncu ve kulüp adlarını, kulüp renklerini ve stat adlarını değiştirir.
   Paket bir JSON dosyasıdır; dünyayı değiştirmez, yalnız üzerine uygulanır. Oyuncular kaynak anahtarıyla (yoksa kimliğiyle),
   kulüpler kimliğiyle eşleşir; böylece paket yeni sezonlarda ve veri güncellemelerinde de tutar.
   Biçim: { tur:'cbm-paket', surum:1, ad, yazar, aciklama, oyuncular:{ '<anahtar|id>':{ad,soyad} }, kulupler:{ '<id>':{ad,kisa,renk1,renk2,stad} }, ligler?:{ '<kod>': ad } } */
import { gomuluTsdb } from './gomulu.js';
const ANAHTAR = 'cbm.paketler';
export const BOS = () => ({ tur: 'cbm-paket', surum: 1, ad: 'Benim paketim', yazar: '', aciklama: '', oyuncular: {}, kulupler: {}, ligler: {} });

export function paketleriOku() {
  try { const x = JSON.parse(localStorage.getItem(ANAHTAR) || '[]'); return Array.isArray(x) ? x.filter(gecerli) : []; } catch { return []; }
}
export function paketleriYaz(L) { try { localStorage.setItem(ANAHTAR, JSON.stringify(L)); return true; } catch { return false; } }
export function gecerli(p) { return p && p.tur === 'cbm-paket' && typeof p.oyuncular === 'object' && typeof p.kulupler === 'object'; }

const HEX = /^#[0-9a-f]{6}$/i;
const temiz = (s, n = 40) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);
/* dışarıdan gelen paketi süz: yalnız bilinen alanlar, kısa metinler, geçerli renkler */
export function suz(p) {
  if (!gecerli(p)) throw new Error('Bu dosya bir Champion Battle veri paketi değil. Editör → Paketlerim → ⤓ ile indirilmiş .cbmpaket dosyasını seç.');
  const o = BOS(); o.ad = temiz(p.ad, 60) || 'Paket'; o.yazar = temiz(p.yazar, 60); o.aciklama = temiz(p.aciklama, 400);
  for (const [k, v] of Object.entries(p.oyuncular).slice(0, 20000)) { if (!v) continue; const ad = temiz(v.ad), soyad = temiz(v.soyad); if (ad || soyad) o.oyuncular[temiz(k, 40)] = { ad, soyad }; }
  for (const [k, v] of Object.entries(p.kulupler).slice(0, 2000)) { if (!v) continue; const x = {};
    if (v.ad) x.ad = temiz(v.ad, 40); if (v.kisa) x.kisa = temiz(v.kisa, 4).toLocaleUpperCase('tr');
    if (HEX.test(v.renk1 || '')) x.renk1 = v.renk1; if (HEX.test(v.renk2 || '')) x.renk2 = v.renk2; if (v.stad) x.stad = temiz(v.stad, 60);
    if (Object.keys(x).length) o.kulupler[temiz(k, 40)] = x; }
  for (const [k, v] of Object.entries(p.ligler || {}).slice(0, 200)) { const ad = temiz(v, 50); if (ad) o.ligler[temiz(k, 12)] = ad; }
  return o;
}

/* Kulüp paketi anahtarı: numara (za-y07) kadro verisi yenilenince başka kulübe geçebilir; gerçek kulüp 't<tsdb>' ile yazılır.
   Eski paketlerdeki numaralar okunmaya devam eder; o kulüp düzenlenince yeni anahtara taşınır. */
export const kulupAnahtar = K => K.tsdb != null ? `t${K.tsdb}` : K.id;
const _tsdb = new WeakMap();
export function paketKulup(D, k) {
  if (!/^t\d+$/.test(k)) { const g = gomuluTsdb(k); if (g == null || D.kulupler[k]?.tsdb === g) return D.kulupler[k] || null; k = `t${g}`; }   // eski paketin numarası: önce oyunun kendi verisinde
  const n = Object.keys(D.kulupler).length; let h = _tsdb.get(D);
  if (!h || h.n !== n) _tsdb.set(D, h = { n, m: new Map(Object.values(D.kulupler).filter(K => K.tsdb != null).map(K => [`t${K.tsdb}`, K.id])) });
  return D.kulupler[h.m.get(k)] || null;
}

/* paketleri sırayla dünyaya uygula (sonraki öncekini ezer). Dönen: değişen oyuncu ve kulüp sayısı */
export function uygula(D, paketler = paketleriOku()) {
  if (!D || !paketler.length) return { o: 0, k: 0 };
  const anahtardan = D.anahtar || {};
  let no = 0, nk = 0;
  for (const p of paketler) {
    if (p.kapali) continue;
    for (const [k, v] of Object.entries(p.oyuncular)) {
      const o = D.oyuncular[anahtardan[k]] || D.oyuncular[k]; if (!o) continue;
      ozgunSakla(o);
      if (v.ad != null) o.ad = v.ad; if (v.soyad != null) o.soyad = v.soyad; no++;
    }
    for (const [id, v] of Object.entries(p.kulupler)) {
      const K = paketKulup(D, id); if (!K) continue;
      if (v.ad) K.ad = v.ad; if (v.kisa) K.kisa = v.kisa; if (v.renk1) K.renk1 = v.renk1; if (v.renk2) K.renk2 = v.renk2; if (v.stad && K.stad) K.stad.ad = v.stad; nk++;
    }
    for (const [kod, ad] of Object.entries(p.ligler || {})) if (D.ligler?.[kod] && ad) D.ligler[kod].ad = ad;
  }
  return { o: no, k: nk };
}

/* editörde yapılan değişiklik: kullanıcının kendi paketine yazılır (ilk paket; yoksa açılır) ve dünyaya hemen uygulanır */
export function kendiPaketim(L) { let p = L.find(x => x.kendi); if (!p) { p = { ...BOS(), kendi: true }; L.unshift(p); } return p; }
export function oyuncuDuzenle(D, oid, ad, soyad) {
  const o = D.oyuncular[oid]; if (!o) return false;
  const L = paketleriOku(), p = kendiPaketim(L), k = o.anahtar ?? oid;
  ozgunSakla(o);
  p.oyuncular[k] = { ad: temiz(ad), soyad: temiz(soyad) }; o.ad = p.oyuncular[k].ad; o.soyad = p.oyuncular[k].soyad;
  return paketleriYaz(L);
}
export function kulupDuzenle(D, kid, alanlar) {
  const K = D.kulupler[kid]; if (!K) return false;
  const L = paketleriOku(), p = kendiPaketim(L), anh = kulupAnahtar(K);
  const eski = Object.keys(p.kulupler).filter(k => k !== anh && paketKulup(D, k)?.id === kid), x = Object.assign({}, ...eski.map(k => p.kulupler[k]), p.kulupler[anh]);   // aynı kulübün eski numarayla yazılmış düzenlemesi
  if (alanlar.ad != null && temiz(alanlar.ad)) x.ad = temiz(alanlar.ad);
  if (alanlar.kisa != null && temiz(alanlar.kisa, 4)) x.kisa = temiz(alanlar.kisa, 4).toLocaleUpperCase('tr');
  for (const r of ['renk1', 'renk2']) if (HEX.test(alanlar[r] || '')) x[r] = alanlar[r];
  if (alanlar.stad != null && temiz(alanlar.stad, 60)) x.stad = temiz(alanlar.stad, 60);
  for (const k of eski) delete p.kulupler[k];
  p.kulupler[anh] = x; uygula(D, [{ oyuncular: {}, kulupler: { [anh]: x } }]);
  return paketleriYaz(L);
}
export function ligDuzenle(D, kod, ad) {
  if (!D.ligler?.[kod] || !temiz(ad, 50)) return false;
  const L = paketleriOku(), p = kendiPaketim(L); p.ligler ||= {}; p.ligler[kod] = temiz(ad, 50); D.ligler[kod].ad = p.ligler[kod];
  return paketleriYaz(L);
}
export function paketEkle(p) { const L = paketleriOku(); const s = suz(p); L.push(s); paketleriYaz(L); return s; }
export function paketSil(i) { const L = paketleriOku(); L.splice(i, 1); paketleriYaz(L); }
export function paketAcKapa(i) { const L = paketleriOku(); if (L[i]) L[i].kapali = !L[i].kapali; paketleriYaz(L); }
export const paketDosyasi = p => JSON.stringify({ tur: 'cbm-paket', surum: 1, ad: p.ad, yazar: p.yazar, aciklama: p.aciklama, oyuncular: p.oyuncular, kulupler: p.kulupler, ligler: p.ligler || {} }, null, 1);

/* ---------- Kaptan Mecit ortak biçimi (Gelişim Defteri G17) ----------
   Kaptan Mecit'in düzenleme modu paketini tek satırlık metin olarak paylaşır: "KMPAKET1 {t:{kulüp:{ad,kisa,c1,c2,o:{özgün ad:{n,no}}}}, l:{lig:ad}}".
   KM'nin verisi bu dünyadan üretilir (kaptan-mecit araclar/cbm-veri/km28.mjs): KM kulüp kimliği = bizim kimliğin ülke öneki
   atılmış hâli (KM 1.7.24'ten beri paket anahtarı "lig:kimlik", ör. "tr:gs" → bizde "tr-gs"; kimlikler ligler arasında tekrar
   ettiği için, ör. "y03" 23 ülkede), KM oyuncu adı = "A. Soyad" (adın baş harfi + soyad). Bu yüzden iki oyun birbirinin paketini okuyabilir:
   - kmdenCevir: KM paketi → cbm-paket (kulüp kimlikle, oyuncu kulübünde özgün KM adıyla eşleşir; forma numarası CBM paketinde yok).
   - kmPaketi: cbm-paket → KM paketi (oyuncunun özgün adı ozgunSakla ile tutulur, paket uygulanmış dünyada da doğru eşleşir).
   Eşleşmeyen kulüp/oyuncu sessizce atlanır ve sayılır (haftalık kadro değişince oyuncu kulüpten ayrılmış olabilir). */
export const KM_BAS = 'KMPAKET1';
const kmId = id => String(id).replace(/^[a-z]+-/, '');
const kmAd = (ad, soyad) => `${ad ? ad[0] + '. ' : ''}${soyad || ''}`.trim();
export function ozgunSakla(o) { if (o && o.ozAd == null) { o.ozAd = o.ad ?? ''; o.ozSoyad = o.soyad ?? ''; } }
const ozgunKm = o => kmAd(o.ozAd ?? o.ad, o.ozSoyad ?? o.soyad);
const bol = s => { s = temiz(s); const i = s.lastIndexOf(' '); return i < 0 ? { ad: '', soyad: s } : { ad: s.slice(0, i), soyad: s.slice(i + 1) }; };
const RENK = c => { const x = String(c || '').trim(); return HEX.test(x) ? x : (/^#?[0-9a-f]{6}$/i.test(x) ? '#' + x.replace('#', '') : ''); };
/* KM adıyla oyuncu bul: önce birebir ("A. Soyad"), yoksa kulüpte o soyadı taşıyan tek oyuncu (veri haftası farkında ad baş harfi değişebilir) */
function kmBul(os, ozg) {
  const b = os.find(o => ozgunKm(o) === ozg); if (b) return b;
  const sy = String(ozg).replace(/^[^.\s]+\.\s*/, '').trim(); if (!sy) return null;
  const A = os.filter(o => (o.ozSoyad ?? o.soyad) === sy); return A.length === 1 ? A[0] : null;
}
function kmKulupleri(D) { const r = {}; for (const K of Object.values(D.kulupler || {})) (r[kmId(K.id)] ||= []).push(K); return r; }
const kmAnahtar = K => `${(String(K.id).match(/^([a-z0-9]+)-/) || [])[1] || K.lig}:${kmId(K.id)}`;
/* KM anahtarından kulüp: "lig:kimlik" doğrudan; eski yalın kimlik tek kulüpteyse o, birden çoksa oyuncu adlarını kadrosunda taşıyan */
function kmKulup(D, KK, k, e) {
  const i = String(k).indexOf(':');
  if (i > 0) return D.kulupler[String(k).slice(0, i) + '-' + String(k).slice(i + 1)] || null;
  const A = KK[k] || []; if (A.length <= 1) return A[0] || null;
  const adlar = Object.keys(e?.o || {}); if (!adlar.length) return null;
  return A.find(K => (K.oyuncular || []).some(id => D.oyuncular[id] && adlar.includes(ozgunKm(D.oyuncular[id])))) || null;
}

export function kmdenCevir(metin, D) {
  const m = String(metin || ''), i = m.indexOf(KM_BAS);
  if (i < 0) throw new Error('Bu metin bir Kaptan Mecit paketi değil (KMPAKET1 ile başlamalı). Kaptan Mecit → Düzenle → Paket ver ile metni yeniden kopyala.');
  let j; try { j = JSON.parse(m.slice(i + KM_BAS.length).trim()); } catch { throw new Error('Kaptan Mecit paketi bozuk: metnin tamamını kopyaladığından emin ol.'); }
  if (!j || typeof j !== 'object') throw new Error('Kaptan Mecit paketi boş. Kaptan Mecit\'te en az bir kulüp düzenleyip paketi yeniden ver.');
  const p = BOS(); p.ad = 'Kaptan Mecit paketi'; p.aciklama = 'Kaptan Mecit düzenleme modundan (KMPAKET1)';
  const KK = kmKulupleri(D); let es = 0, ka = 0;
  for (const [k, e] of Object.entries(j.t || {}).slice(0, 2000)) {
    const K = e && typeof e === 'object' ? kmKulup(D, KK, k, e) : null; if (!K) { ka++; continue; }
    const x = {}; if (e.ad) x.ad = temiz(e.ad, 40); if (e.kisa) x.kisa = temiz(e.kisa, 4).toLocaleUpperCase('tr');
    const r1 = RENK(e.c1), r2 = RENK(e.c2); if (r1) x.renk1 = r1; if (r2) x.renk2 = r2;
    if (Object.keys(x).length) p.kulupler[kulupAnahtar(K)] = x;
    const os = (K.oyuncular || []).map(id => D.oyuncular[id]).filter(Boolean);
    for (const [ozg, y] of Object.entries(e.o || {})) {
      if (!y || !temiz(y.n)) continue;
      const o = kmBul(os, ozg); if (!o) { ka++; continue; }
      p.oyuncular[o.anahtar ?? o.id] = bol(y.n); es++;
    }
  }
  for (const [kod, ad] of Object.entries(j.l || {})) if (D.ligler?.[kod] && temiz(ad, 50)) p.ligler[kod] = temiz(ad, 50);
  return { paket: suz(p), oyuncu: es, kulup: Object.keys(p.kulupler).length, lig: Object.keys(p.ligler).length, atlanan: ka };
}

export function kmPaketi(p, D) {
  const t = {}, l = {}, anahtardan = D.anahtar || {};
  for (const [id, v] of Object.entries(p.kulupler || {})) {
    const K = paketKulup(D, id); if (!K) continue; const e = t[kmAnahtar(K)] ||= {};
    if (v.ad) e.ad = v.ad; if (v.kisa) e.kisa = v.kisa; if (v.renk1) e.c1 = v.renk1; if (v.renk2) e.c2 = v.renk2;
  }
  for (const [k, v] of Object.entries(p.oyuncular || {})) {
    const o = D.oyuncular[anahtardan[k]] || D.oyuncular[k]; if (!o || !o.kulup || !D.kulupler[o.kulup]) continue;
    const yeni = `${v.ad ?? ''} ${v.soyad ?? ''}`.trim(); if (!yeni) continue;
    const e = t[kmAnahtar(D.kulupler[o.kulup])] ||= {}; (e.o ||= {})[ozgunKm(o)] = { n: yeni.slice(0, 28) };
  }
  for (const [kod, ad] of Object.entries(p.ligler || {})) if (ad) l[kod] = String(ad).slice(0, 40);
  return KM_BAS + ' ' + JSON.stringify({ t, l });
}
