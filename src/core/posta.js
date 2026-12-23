/* Gelen kutusu (FM'deki gibi): kulübe ve menajere gelen mesajlar.
   Haberler ayrı bir akıştır (haberUret.js); gelen kutusuna yalnız seni ilgilendirenler düşer.
   onem: 2 = mutlaka görmen gereken (Devam ve "maça kadar devam" burada durur), 1 = olağan (Devam durur), 0 = bilgi (durmaz).
   Bilgi mesajları (haftalık bültenler, başka kulüplerin bomba transferleri, doğum günleri) okunmuş gelir: listede durur ama
   okunmamış sayacını şişirmez, gelen kutusu FM2010'daki gibi sana karar düşenlerle konuşur (Emre, 23 Ara 2026). */
export const GONDEREN = {
  yonetim: ['Yönetim Kurulu', '🏛️'], sd: ['Sportif Direktör', '🧑‍💼'], saglik: ['Sağlık Ekibi', '🩹'], antrenman: ['Yardımcı Antrenör', '🏋️'],
  analiz: ['Analiz Ekibi', '🔎'], mac: ['Maç Raporu', '⚽'], basin: ['Basın Sözcüsü', '🎙️'], oyuncu: ['Oyuncu', '👕'], taraftar: ['Taraftar Temsilcisi', '📣'],
  haber: ['Haber Merkezi', '📰'], kupa: ['Federasyon', '🏅'],
};
export const KATEGORI = [['', 'Tümü'], ['okunmamis', 'Okunmamış'], ['yonetim', '🏛️ Yönetim'], ['sd', '🧑‍💼 Sportif Dir.'], ['saglik', '🩹 Sağlık'], ['mac', '⚽ Maç'], ['antrenman', '🏋️ Antrenman'], ['oyuncu', '👕 Oyuncular'], ['basin', '🎙️ Basın'], ['haber', '📰 Haber']];
const SINIR = 160;

let sayac = 0;
export function postaEkle(kar, m) {
  const p = kar.posta ||= [];
  const id = `p${Date.now().toString(36)}${(sayac++ % 1296).toString(36)}`;
  const x = { id, gun: m.gun || kar.gun || '', kat: m.kat || 'haber', baslik: m.baslik, metin: m.metin || '', onem: m.onem ?? 1, okundu: (m.onem ?? 1) === 0, ...(m.eylem ? { eylem: m.eylem } : {}), ...(m.ref ? { ref: m.ref } : {}), ...(m.anahtar ? { anahtar: m.anahtar } : {}), ...(m.zorunlu ? { zorunlu: true } : {}), ...(m.eylem2 ? { eylem2: m.eylem2 } : {}), ...(m.eylem3 ? { eylem3: m.eylem3 } : {}), ...(m.teklif ? { teklif: m.teklif } : {}), ...(m.gundem ? { gundem: 1 } : {}), ...(m.dava ? { dava: m.dava } : {}), ...(m.varTart ? { varTart: 1 } : {}), ...(m.oyuncular ? { oyuncular: m.oyuncular } : {}) };
  if (m.anahtar && p.some(y => y.anahtar === m.anahtar)) return null;   // aynı olay iki kez yazılmaz
  p.unshift(x);
  if (p.length > SINIR) {                                                 // en eski okunmuşlardan başlayarak kırp
    for (let i = p.length - 1; i >= 0 && p.length > SINIR; i--) if (p[i].okundu && !(p[i].zorunlu && !p[i].cevaplandi)) p.splice(i, 1);
    if (p.length > SINIR) p.length = SINIR;
  }
  return x;
}
export const okunmamis = kar => (kar?.posta || []).filter(x => !x.okundu).length;
export function okundu(kar, id) { const x = (kar.posta || []).find(y => y.id === id); if (x) x.okundu = true; return x; }
/* yanıt bekleyen mesajlar (FM'deki gibi): yanıtlanmadan Devam ilerlemez */
export const zorunluBekleyen = kar => (kar?.posta || []).filter(x => x.zorunlu && !x.cevaplandi).sort((a, b) => (a.gun || '').localeCompare(b.gun || ''));
export function cevapla(kar, f) { let n = 0; for (const x of kar?.posta || []) if (x.zorunlu && !x.cevaplandi && f(x)) { x.cevaplandi = true; x.okundu = true; n++; } return n; }
export function hepsiOkundu(kar) { for (const x of kar.posta || []) x.okundu = true; }
