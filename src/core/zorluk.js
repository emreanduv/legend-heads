/* 🎚️ Zorluk (4.37): yalnız rakibin dinlenmesini belirler, başka gizli katsayı yoktur. Kariyerin kaydında durur: kar.zorluk.
   gercekci (varsayılan): rakip de bizim oyuncularımızla aynı kuralla yorulur ve toparlanır (sezon.js rakipKondYaz).
   rahat: 4.37 öncesinin hesabı, olduğu gibi: rakip maçtan daha yorgun çıkar, milli maç yorgunluğu birikip kalır.
   Seçim yoksa kariyer eski sürümdendir: cevap gelene kadar eski hesap sürer, oyun sessizce zorlaşmaz. */
import { T } from './metin.js';
export const ZORLUK = {
  gercekci: ['⚖️', 'Gerçekçi', 'Realistic', 'Rakipler de senin oyuncuların gibi dinlenir, sahaya çoğu zaman dinç çıkar. Önerilen.', 'Opponents rest just like your players and are usually fresh at kick-off. Recommended.'],
  rahat: ['🌤️', 'Rahat', 'Relaxed', 'Rakipler sık maç oynayınca ve milli maçlardan sonra yorgun kalır; daha kolay puan toplarsın. Başka hiçbir şey değişmez.', 'Opponents stay tired in busy weeks and after international matches, so points come more easily. Nothing else changes.'],
};
export const zorlukAd = v => T(ZORLUK[v][1], ZORLUK[v][2]);
export const zorlukAciklama = v => T(ZORLUK[v][3], ZORLUK[v][4]);
export const gercekci = kar => kar?.zorluk === 'gercekci';
export const zorlukSorulur = kar => !!kar && !ZORLUK[kar.zorluk];
export function zorlukYaz(D, kar, v) {
  if (!kar || !ZORLUK[v] || kar.zorluk === v) return false;
  if (v === 'rahat' && gercekci(kar)) {                       // Gerçekçi'nin yazdığı maç günü değerleri eski hesapta silinmez, rakip aylarca o günkü hâliyle kalırdı
    const biz = new Set(D.kulupler[kar.kulup]?.oyuncular || []); for (const id in D.oyuncular) { const o = D.oyuncular[id]; if (!biz.has(id) && o.kondisyon != null) o.kondisyon = 100; }
  }
  kar.zorluk = v; return true;
}
