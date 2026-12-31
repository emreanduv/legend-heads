/* Maç tercihleri (cihazda saklanır). İki ayrı izin (4.34): yardımcı oyuncu değiştirsin (varsayılan açık); dizilişi ve zihniyeti değiştirsin (varsayılan KAPALI, yalnız önerir) */
const ANAHTAR = 'cbm4.otoDeg';
export function otoDegTercihi() { try { const v = localStorage.getItem(ANAHTAR); return v == null ? true : v === '1'; } catch (e) { return true; } }
export function otoDegTercihiYaz(v) { try { localStorage.setItem(ANAHTAR, v ? '1' : '0'); } catch (e) { /* depolama yok */ } }
const TAKTIK = 'cbm4.otoTaktik';
export function otoTaktikTercihi() { try { return localStorage.getItem(TAKTIK) === '1'; } catch (e) { return false; } }
export function otoTaktikTercihiYaz(v) { try { localStorage.setItem(TAKTIK, v ? '1' : '0'); } catch (e) { /* depolama yok */ } }
/* hızlı sonuç ve "Sonuca git": değişikliği kim yapar, dizilişe kim karar verir. kural = menajerin değişiklik kuralları açık, elle = bu maçta kendisi değişiklik yaptı */
export function atlaNot(en, { ad, kural = false, elle = false, taktik = otoTaktikTercihi() }) {
  const d = kural ? (en ? 'your substitution rules apply and your assistant only steps in for injuries' : 'değişiklik kuralların işler, yardımcın yalnız sakatlıkta karışır')
    : elle ? (en ? 'your own substitutions stand and your assistant only steps in for injuries' : 'yaptığın değişiklikler kalır, yardımcın yalnız sakatlıkta karışır')
    : en ? 'your assistant makes the substitutions, even if you normally make them yourself' : 'değişiklikleri yardımcın yapar, izlerken sen yapıyor olsan da';
  const t = taktik ? (en ? 'He may also change the formation and mentality.' : 'Dizilişi ve zihniyeti de değiştirebilir.') : en ? 'He does not touch your formation or mentality.' : 'Dizilişine ve zihniyetine dokunmaz.';
  return `${ad}${en ? ':' : ''} ${d}. ${t}`;
}
