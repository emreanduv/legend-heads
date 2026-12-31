/* iCloud eşitleme (yalnız iOS): aynı Apple kimliğiyle açılan her iPhone/iPad'de kaldığın yerden devam.
   Son kayıt (kariyer + dünya) sıkıştırılıp oyuncunun KENDİ iCloud Drive'ına (uygulamanın gizli klasörü) yazılır; bizim sunucumuz yok.
   Açılışta iCloud'daki kayıt bu cihazdakinden yeniyse "yükle / bu cihazdakiyle devam" sorulur.
   Yerel eklenti: ios/App/App/BulutPlugin.swift (yaz, oku, bilgi, sil, durum). */
const DOSYA = 'cbm-kariyer.gz', BILGI = 'cbm-kariyer.json', AYAR = 'cbm.bulut', CIHAZ = 'cbm.cihaz';
const eklenti = () => {
  try { return window.Capacitor?.getPlatform?.() === 'ios' ? window.Capacitor?.Plugins?.Bulut || null : null; } catch { return null; }
};
export const bulutVar = () => !!eklenti();
export function bulutAcik() { try { return localStorage.getItem(AYAR) !== '0'; } catch { return true; } }   // varsayılan açık
export function bulutAyarla(acik) { try { localStorage.setItem(AYAR, acik ? '1' : '0'); } catch { /* */ } }
export function cihazKimligi() {
  try { let c = localStorage.getItem(CIHAZ); if (!c) { c = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem(CIHAZ, c); } return c; } catch { return 'yok'; }
}

/* sıkıştırma: WKWebView'de CompressionStream (iOS 16.4+); yoksa düz metin */
async function sik(metin) {
  if (typeof CompressionStream === 'undefined') return { z: 0, b: btoa(unescape(encodeURIComponent(metin))) };
  const akis = new Blob([metin]).stream().pipeThrough(new CompressionStream('gzip'));
  const tampon = new Uint8Array(await new Response(akis).arrayBuffer());
  let s = ''; for (let i = 0; i < tampon.length; i += 0x8000) s += String.fromCharCode.apply(null, tampon.subarray(i, i + 0x8000));
  return { z: 1, b: btoa(s) };
}
async function ac(z, b) {
  const ham = Uint8Array.from(atob(b), c => c.charCodeAt(0));
  if (!z) return new TextDecoder('utf-8', { fatal: true }).decode(ham);   // fromCharCode.apply büyük kayıtta (16 MB) yığını taşırıyordu: eski iPhone'da iCloud kaydı okunamıyordu
  const akis = new Blob([ham]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(akis).text();
}

let yaziyor = false, sonYazim = 0;
/* iCloud cevap vermezse bekleme biter: yoksa "yazıyor" açık kalıyor, o oturumda bir daha yazılmıyordu */
const sureli = (p, ms = 30000) => { let z; return Promise.race([p, new Promise((_, h) => { z = setTimeout(() => h(new Error('iCloud süre doldu')), ms); })]).finally(() => clearTimeout(z)); };
/* son kaydı iCloud'a yaz. paket: { kariyer, dunya, kaynak }, meta: kayıt bilgisi (kulüp, sezon, hafta…) */
export async function bulutYaz(paket, meta, zorla = false) {
  const P = eklenti(); if (!P || !bulutAcik() || yaziyor) return false;
  if (!zorla && Date.now() - sonYazim < 90e3) return false;          // en çok 1,5 dakikada bir (arka plana geçerken zorla)
  yaziyor = true;
  try {
    const t = paket.kariyer?._t || Date.now();
    const { z, b } = await sik(JSON.stringify(paket));
    await sureli(P.yaz({ ad: DOSYA, veri: b }));
    await sureli(P.yaz({ ad: BILGI, veri: btoa(unescape(encodeURIComponent(JSON.stringify({ t, z, cihaz: cihazKimligi(), meta }))) ) }));
    sonYazim = Date.now(); return true;
  } catch (e) { console.warn('iCloud yazılamadı', e); return false; } finally { yaziyor = false; }
}
/* iCloud'daki kaydın bilgisi: { t, cihaz, meta } ya da null (yok / iCloud kapalı / henüz inmedi) */
export async function bulutBilgi() {
  const P = eklenti(); if (!P || !bulutAcik()) return null;
  try {
    const d = await sureli(P.durum()); if (!d?.var) return null;
    const r = await sureli(P.oku({ ad: BILGI })); if (!r?.veri) return null;
    return JSON.parse(decodeURIComponent(escape(atob(r.veri))));
  } catch { return null; }
}
/* iCloud'daki kaydı oku: { kariyer, dunya, kaynak } */
export async function bulutOku() {
  const P = eklenti(); if (!P) return null;
  try {
    const b = await bulutBilgi(); if (!b) return null;
    /* büyük dosya yavaş ağda geç iner; bilgi dosyası cevap verdiyse iCloud ayaktadır */
    const r = await sureli(P.oku({ ad: DOSYA }), 120000); if (!r?.veri) return null;
    const paket = JSON.parse(await ac(b.z, r.veri));
    return paket?.kariyer ? { ...paket, bilgi: b } : null;
  } catch (e) { console.warn('iCloud okunamadı', e); return null; }
}
export async function bulutSil() {
  const P = eklenti(); if (!P) return;
  try { await P.sil({ ad: DOSYA }); await P.sil({ ad: BILGI }); } catch { /* */ }
}
export async function bulutDurum() { const P = eklenti(); if (!P) return null; try { return await P.durum(); } catch { return null; } }
