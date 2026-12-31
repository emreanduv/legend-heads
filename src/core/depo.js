/* Büyük kayıtlar (yaşayan dünya) için IndexedDB. localStorage birkaç MB ile sınırlı; dünya 1–3 MB tutar.
   IndexedDB yoksa (eski tarayıcı, gizli pencere) bellekte kalır ve oyun yine çalışır, yalnız kalıcı olmaz. */
const DB = 'cbm4', ST = 'kv';
const SURE = 30000;   // bu sürede bitmeyen işlem iptal edilir: tek takılan yazma sıradaki bütün kayıtları bekletmesin
let baglanti = null;
const bellek = new Map();
/* son yazma hatasının adı: uyarı nedenine göre konuşur (yer yok mu, başka bir şey mi) */
export const sonHata = { ad: null };
function ac() {
  if (baglanti) return baglanti;
  const b = baglanti = new Promise((res) => {
    const olmadi = () => { if (baglanti === b) baglanti = null; res(null); };   // açılamayan depo sonraki işlemde yeniden denenir
    try {
      const z = setTimeout(olmadi, SURE), q = indexedDB.open(DB, 1);
      q.onupgradeneeded = () => q.result.createObjectStore(ST);
      q.onsuccess = () => { clearTimeout(z); const db = q.result; db.onclose = () => { if (baglanti === b) baglanti = null; }; db.onversionchange = () => { db.onclose(); db.close(); }; res(db); };   // iPhone arka plandan dönünce bağlantı kapanmış olabilir
      q.onerror = q.onblocked = () => { clearTimeout(z); olmadi(); };
    } catch (e) { setTimeout(olmadi, 0); }
  });
  return b;
}
/* { ok, v }: ok false ise işlem olmadı (hata, iptal, süre, yer yok). "Anahtar yok" hata değildir: ok true, v null.
   Kopan bağlantı ya da kesilen işlemde depo yeniden açılıp bir kez daha denenir; yer yoksa ve süre dolduysa denenmez */
async function islem(kip, f, sure = SURE) {
  for (let deneme = 0; deneme < 2; deneme++) {
    const db = await ac(); if (!db) return { ok: false };
    const r = await new Promise((res) => {
      let t, q, z; const bit = r => { clearTimeout(z); res(r); }, iptal = son => { try { t.abort(); } catch (e) { /* bitmiş */ } bit({ ok: false, son, ad: 'sure' }); };
      try { t = db.transaction(ST, kip); } catch (e) { return bit({ ok: false, ad: e.name }); }   // kapanmış bağlantı
      t.oncomplete = () => bit({ ok: true, v: q?.result ?? null });
      t.onerror = t.onabort = () => bit({ ok: false, son: t.error?.name === 'QuotaExceededError', ad: t.error?.name || 'kesildi' });
      z = setTimeout(iptal, sure, true);
      try { q = f(t.objectStore(ST)); } catch (e) { try { t.abort(); } catch (e2) { /* bitmiş */ } bit({ ok: false, son: true, ad: e.name }); }
    });
    if (!r.ok) { sonHata.ad = r.ad; console.warn('depo', kip, r.ad, deneme + 1); }
    if (r.ok) return r;
    baglanti = null; try { db.close(); } catch (e) { /* kapalı */ }   // süre dolunca da bırakılır: takılan bağlantıda kalınırsa sonraki her kayıt da takılıyordu
    if (r.son) return r;
  }
  return { ok: false };
}
/* okunamazsa hata verir: "kayıt yok" ile "şu an okunamadı" karışırsa sağlam kaydın üstüne yazılır ya da dosya silinir */
export async function depoOkuKesin(k) {
  if (typeof indexedDB === 'undefined') return bellek.get(k) ?? null;
  const r = await islem('readonly', s => s.get(k));
  if (!r.ok) throw new Error('depo okunamadı: ' + k);
  return r.v ?? bellek.get(k) ?? null;
}
export async function depoOku(k) { try { return await depoOkuKesin(k); } catch (e) { return bellek.get(k) ?? null; } }
/* bellek yalnız IndexedDB yazamadığında yedektir: her yazılanı (kayıt başına 1–3 MB) bellekte tutmak iPhone'da web görünümünü
   kapatacak kadar şişiriyordu (Emre, 25 Ara 2026: "gene attı", rapor IDB 611 MB) */
export const depoYaz = (k, v) => depoYazCok([[k, v]]);
/* birkaç anahtar tek işlemde: ya hepsi yazılır ya hiçbiri */
export async function depoYazCok(L, sure) {
  const { ok } = await islem('readwrite', s => { for (const [k, v] of L) s.put(v, k); }, sure);
  for (const [k, v] of L) if (ok) bellek.delete(k); else bellek.set(k, v);
  return ok;
}
/* yazılamayan kayıt yuvası bellekte de kalmasın: diske inmeyen kayıt listede "kaydedildi" gibi görünürdü */
export function bellekUnut(L) { for (const k of L) bellek.delete(k); }
export async function depoSil(k) { bellek.delete(k); await islem('readwrite', s => s.delete(k)); }
export async function depoTemizle() { bellek.clear(); await islem('readwrite', s => s.clear()); }
/* bütün anahtarlar (artık kayıt taraması ve hata raporu için; değerler okunmaz) */
export async function depoAnahtarlar() { const r = await islem('readonly', s => s.getAllKeys()); if (!r.ok && typeof indexedDB !== 'undefined') throw new Error('depo okunamadı'); return [...new Set([...(Array.isArray(r.v) ? r.v.map(String) : []), ...bellek.keys()])]; }
