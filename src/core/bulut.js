/* iCloud eşitleme (yalnız iOS): aynı Apple kimliğiyle açılan her iPhone/iPad'de kaldığın yerden devam.
   Son kayıt (kariyer + dünya) sıkıştırılıp oyuncunun KENDİ iCloud Drive'ına (uygulamanın gizli klasörü) yazılır; bizim sunucumuz yok.
   Varsayılan KAPALI: yalnız oyuncu Ayarlar'dan açarsa çalışır. iCloud'da başka cihazın bu cihazda henüz sorulmamış kaydı varsa üstüne yazılmaz; oyuncuya sorulur.
   Yerel eklenti: ios/App/App/BulutPlugin.swift (yaz, oku, sil, durum). */
const DOSYA = 'cbm-kariyer.gz', BILGI = 'cbm-kariyer.json', AYAR = 'cbm.bulut', CIHAZ = 'cbm.cihaz', GORULEN = 'cbm.bulutGorulen', YAZILAN = 'cbm.bulutYazilan';
const eklenti = () => {
  try { return window.Capacitor?.getPlatform?.() === 'ios' ? window.Capacitor?.Plugins?.Bulut || null : null; } catch { return null; }
};
export const bulutVar = () => !!eklenti();
export function bulutAcik() { try { return localStorage.getItem(AYAR) === '1'; } catch { return false; } }   // varsayılan kapalı. '1' eskiden de yalnız oyuncu Ayarlar'dan açınca yazılırdı: kendi seçimi korunur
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

const anahtar = b => `${b.cihaz}/${b.t}`;
/* oyuncu bu kaydı gördü ve kararını verdi: artık üstüne yazılabilir */
export function bulutGorulduYaz(b) { try { localStorage.setItem(GORULEN, anahtar(b)); } catch { /* */ } }
export function bulutYabanci(b) { if (!b || b.cihaz === cihazKimligi()) return false; try { return localStorage.getItem(GORULEN) !== anahtar(b); } catch { return true; } }
/* bu cihazdaki kariyerin iCloud'a en son yazılan hâli (kariyer._t) */
export function bulutYazilan() { try { return +localStorage.getItem(YAZILAN) || 0; } catch { return 0; } }

let yaziyor = false, sonYazim = 0, ilkYok = 0;
export const ILK_BEKLEME = 60e3;   // iCloud'da dosya yok görünüyorsa: yeni cihazda dosya adları geç iner, ilk yazmadan önce bu kadar beklenir
/* iCloud cevap vermezse bekleme biter: yoksa "yazıyor" açık kalıyor, o oturumda bir daha yazılmıyordu */
const sureli = (p, ms = 30000) => { let z; return Promise.race([p, new Promise((_, h) => { z = setTimeout(() => h(new Error('iCloud süre doldu')), ms); })]).finally(() => clearTimeout(z)); };
/* son kaydı iCloud'a yaz. paket: { kariyer, dunya, kaynak }, meta: kayıt bilgisi (kulüp, sezon, hafta…) */
export async function bulutYaz(paket, meta, zorla = false) {
  const P = eklenti(); if (!P || !bulutAcik() || yaziyor) return false;
  if (!zorla && Date.now() - sonYazim < 90e3) return false;          // en çok 1,5 dakikada bir (arka plana geçerken zorla)
  yaziyor = true;
  try {
    const d = await bilgiOku();
    if (d.belirsiz) return false;                                     // ne olduğu bilinmeyen kaydın üstüne yazılmaz
    if (bulutYabanci(d.b)) return 'karsilasma';
    if (d.yok && !bulutYazilan()) { ilkYok ||= Date.now(); if (Date.now() - ilkYok < ILK_BEKLEME) return 'bekle'; }
    const t = paket.kariyer?._t || Date.now();
    const { z, b } = await sik(JSON.stringify(paket));
    await sureli(P.yaz({ ad: DOSYA, veri: b }));
    await sureli(P.yaz({ ad: BILGI, veri: btoa(unescape(encodeURIComponent(JSON.stringify({ t, z, cihaz: cihazKimligi(), meta }))) ) }));
    try { localStorage.setItem(YAZILAN, String(t)); } catch { /* */ }
    sonYazim = Date.now(); return true;
  } catch (e) { console.warn('iCloud yazılamadı', e); return false; } finally { yaziyor = false; }
}
/* iCloud'daki kaydın bilgisi: { t, cihaz, meta } ya da null (yok / iCloud kapalı / henüz inmedi) */
export async function bulutBilgi() { if (!eklenti() || !bulutAcik()) return null; return (await bilgiOku()).b || null; }
/* { b } bilgi · { yok } dosya yok · { belirsiz } iCloud cevap vermedi ya da dosya henüz inmedi */
async function bilgiOku() {
  const P = eklenti();
  try {
    const d = await sureli(P.durum()); if (!d?.var) return { belirsiz: true };
    const r = await sureli(P.oku({ ad: BILGI })); if (!r?.veri) return r?.yok ? { yok: true } : { belirsiz: true };
    return { b: JSON.parse(decodeURIComponent(escape(atob(r.veri)))) };
  } catch { return { belirsiz: true }; }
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
