/* Büyük kayıtlar (yaşayan dünya) için IndexedDB. localStorage birkaç MB ile sınırlı; dünya 1–3 MB tutar.
   IndexedDB yoksa (eski tarayıcı, gizli pencere) bellekte kalır ve oyun yine çalışır, yalnız kalıcı olmaz. */
const DB = 'cbm4', ST = 'kv';
let baglanti = null;
const bellek = new Map();
function ac() {
  if (baglanti) return baglanti;
  baglanti = new Promise((res) => {
    try {
      const q = indexedDB.open(DB, 1);
      q.onupgradeneeded = () => q.result.createObjectStore(ST);
      q.onsuccess = () => res(q.result);
      q.onerror = () => res(null);
      q.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
  return baglanti;
}
function islem(kip, f) {
  return ac().then(db => db ? new Promise((res) => {
    try {
      const t = db.transaction(ST, kip), s = t.objectStore(ST), q = f(s);
      t.oncomplete = () => res(q ? (q.result ?? null) : true);   // okumada olmayan anahtar null döner t.onerror = () => res(null); t.onabort = () => res(null);
    } catch (e) { res(null); }
  }) : null);
}
export async function depoOku(k) { const v = await islem('readonly', s => s.get(k)); return v ?? bellek.get(k) ?? null; }
export async function depoYaz(k, v) { bellek.set(k, v); const ok = await islem('readwrite', s => s.put(v, k)); return ok != null; }
export async function depoSil(k) { bellek.delete(k); await islem('readwrite', s => s.delete(k)); }
export async function depoTemizle() { bellek.clear(); await islem('readwrite', s => s.clear()); }
