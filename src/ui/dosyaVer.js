/* Dosyayı oyunun dışına verme (kayıt dosyası, paketler).
   Uygulamada blob bağlantısına tıklamak hiçbir şey yazmaz; dosya kabuğun "Dosya" eklentisiyle sistem penceresine verilir ve gerçek sonuç döner.
   Tarayıcı ve masaüstünde indirmenin bitip bitmediği bilinemez; orada yalnız "başlatıldı" denir. */
import { T } from '../core/metin.js';

const uygulamada = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const b64 = blob => new Promise((tamam, olmadi) => { const r = new FileReader(); r.onload = () => tamam(String(r.result).split(',')[1] || ''); r.onerror = () => olmadi(r.error); r.readAsDataURL(blob); });

/* iPhone, iPad ve Mac uygulamasında ayrıca paylaşım penceresi (AirDrop) var */
export const paylasVar = () => { try { return uygulamada() && window.Capacitor.getPlatform() === 'ios' && window.Capacitor.isPluginAvailable('Dosya'); } catch { return false; } };
/* yol: 'kaydet' | 'paylas'; döner: 'kaydedildi' | 'paylasildi' | 'belirsiz' | 'vazgecildi' | 'mesgul' | 'eski' | 'olmadi' | 'basladi' */
export async function dosyaVer(blob, ad, yol = 'kaydet') {
  if (uygulamada()) {
    const P = window.Capacitor?.Plugins?.Dosya;
    if (!P?.ver || window.Capacitor.isPluginAvailable?.('Dosya') === false) return 'eski';
    try { const r = await P.ver({ ad, tur: blob.type || 'application/octet-stream', yol, veri: await b64(blob) });
      return ['kaydedildi', 'paylasildi', 'belirsiz', 'vazgecildi'].includes(r?.durum) ? r.durum : 'olmadi';
    } catch (e) { return e?.code === 'MESGUL' ? 'mesgul' : 'olmadi'; }
  }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000); return 'basladi'; } catch { return 'olmadi'; }
}

/* sonucun oyuncuya söylenen hâli; ne = ['Kayıt dosyası', 'Save file'] */
export function dosyaSozu(durum, ne) {
  const n = T(...ne);
  return {
    kaydedildi: T(`⤓ ${n} kaydedildi`, `⤓ ${n} saved`),
    paylasildi: T(`⤓ ${n} gönderildi`, `⤓ ${n} sent`),
    belirsiz: T(`${n}: paylaşım penceresi kapandı. Gidip gitmediğini iOS bildirmedi; emin olmak için “Kaydet”i kullan.`, `${n}: the share window closed. iOS did not say whether it was sent; use “Save” to be sure.`),
    vazgecildi: T(`${n} kaydedilmedi: vazgeçtin`, `${n} not saved: you cancelled`),
    mesgul: T('Açık bir kaydetme penceresi var. Önce onu kapat.', 'A save window is already open. Close it first.'),
    eski: T(`${n} kaydedilemedi: uygulamanın bu sürümü dosya kaydedemiyor. Uygulamayı güncelle.`, `${n} not saved: this version of the app cannot save files. Update the app.`),
    basladi: T(`⤓ ${n}: indirme başlatıldı. İndirilenler klasörüne bak.`, `⤓ ${n}: download started. Check your Downloads folder.`),
  }[durum] || T(`${n} kaydedilemedi. Yeniden dene.`, `${n} could not be saved. Try again.`);
}
