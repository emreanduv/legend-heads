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
/* bellek yalnız IndexedDB yazamadığında yedektir: her yazılanı (kayıt başına 1–3 MB) bellekte tutmak iPhone'da web görünümünü
   kapatacak kadar şişiriyordu (Emre, 25 Ara 2026: "gene attı", rapor IDB 611 MB) */
export async function depoYaz(k, v) { const ok = await islem('readwrite', s => s.put(v, k)); if (ok == null) bellek.set(k, v); else bellek.delete(k); return ok != null; }
export async function depoSil(k) { bellek.delete(k); await islem('readwrite', s => s.delete(k)); }
export async function depoTemizle() { bellek.clear(); await islem('readwrite', s => s.clear()); }
/* bütün anahtarlar (artık kayıt taraması ve hata raporu için; değerler okunmaz) */
export async function depoAnahtarlar() { const a = await islem('readonly', s => s.getAllKeys()); return [...new Set([...(Array.isArray(a) ? a.map(String) : []), ...bellek.keys()])]; }
