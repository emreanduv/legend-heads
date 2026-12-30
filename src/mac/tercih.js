/* Maç tercihleri (cihazda saklanır). İki ayrı izin (4.34): yardımcı oyuncu değiştirsin (varsayılan açık); dizilişi ve zihniyeti değiştirsin (varsayılan KAPALI, yalnız önerir) */
const ANAHTAR = 'cbm4.otoDeg';
export function otoDegTercihi() { try { const v = localStorage.getItem(ANAHTAR); return v == null ? true : v === '1'; } catch (e) { return true; } }
export function otoDegTercihiYaz(v) { try { localStorage.setItem(ANAHTAR, v ? '1' : '0'); } catch (e) { /* depolama yok */ } }
const TAKTIK = 'cbm4.otoTaktik';
export function otoTaktikTercihi() { try { return localStorage.getItem(TAKTIK) === '1'; } catch (e) { return false; } }
export function otoTaktikTercihiYaz(v) { try { localStorage.setItem(TAKTIK, v ? '1' : '0'); } catch (e) { /* depolama yok */ } }
