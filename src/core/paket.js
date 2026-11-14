/* Veri paketleri (editör + ileride Steam Workshop): oyuncu ve kulüp adlarını, kulüp renklerini ve stat adlarını değiştirir.
   Paket bir JSON dosyasıdır; dünyayı değiştirmez, yalnız üzerine uygulanır. Oyuncular kaynak anahtarıyla (yoksa kimliğiyle),
   kulüpler kimliğiyle eşleşir; böylece paket yeni sezonlarda ve veri güncellemelerinde de tutar.
   Biçim: { tur:'cbm-paket', surum:1, ad, yazar, aciklama, oyuncular:{ '<anahtar|id>':{ad,soyad} }, kulupler:{ '<id>':{ad,kisa,renk1,renk2,stad} }, ligler?:{ '<kod>': ad } } */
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
  if (!gecerli(p)) throw new Error('Bu dosya bir Champion Battle veri paketi değil.');
  const o = BOS(); o.ad = temiz(p.ad, 60) || 'Paket'; o.yazar = temiz(p.yazar, 60); o.aciklama = temiz(p.aciklama, 400);
  for (const [k, v] of Object.entries(p.oyuncular).slice(0, 20000)) { if (!v) continue; const ad = temiz(v.ad), soyad = temiz(v.soyad); if (ad || soyad) o.oyuncular[temiz(k, 40)] = { ad, soyad }; }
  for (const [k, v] of Object.entries(p.kulupler).slice(0, 2000)) { if (!v) continue; const x = {};
    if (v.ad) x.ad = temiz(v.ad, 40); if (v.kisa) x.kisa = temiz(v.kisa, 4).toLocaleUpperCase('tr');
    if (HEX.test(v.renk1 || '')) x.renk1 = v.renk1; if (HEX.test(v.renk2 || '')) x.renk2 = v.renk2; if (v.stad) x.stad = temiz(v.stad, 60);
    if (Object.keys(x).length) o.kulupler[temiz(k, 40)] = x; }
  for (const [k, v] of Object.entries(p.ligler || {}).slice(0, 200)) { const ad = temiz(v, 50); if (ad) o.ligler[temiz(k, 12)] = ad; }
  return o;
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
      if (v.ad != null) o.ad = v.ad; if (v.soyad != null) o.soyad = v.soyad; no++;
    }
    for (const [id, v] of Object.entries(p.kulupler)) {
      const K = D.kulupler[id]; if (!K) continue;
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
  p.oyuncular[k] = { ad: temiz(ad), soyad: temiz(soyad) }; o.ad = p.oyuncular[k].ad; o.soyad = p.oyuncular[k].soyad;
  return paketleriYaz(L);
}
export function kulupDuzenle(D, kid, alanlar) {
  const K = D.kulupler[kid]; if (!K) return false;
  const L = paketleriOku(), p = kendiPaketim(L), x = { ...(p.kulupler[kid] || {}) };
  if (alanlar.ad != null && temiz(alanlar.ad)) x.ad = temiz(alanlar.ad);
  if (alanlar.kisa != null && temiz(alanlar.kisa, 4)) x.kisa = temiz(alanlar.kisa, 4).toLocaleUpperCase('tr');
  for (const r of ['renk1', 'renk2']) if (HEX.test(alanlar[r] || '')) x[r] = alanlar[r];
  if (alanlar.stad != null && temiz(alanlar.stad, 60)) x.stad = temiz(alanlar.stad, 60);
  p.kulupler[kid] = x; uygula(D, [{ oyuncular: {}, kulupler: { [kid]: x } }]);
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
