/* Maç tercihleri (cihazda saklanır): asistanın oyuncu değişikliği yapması — varsayılan açık */
const ANAHTAR = 'cbm4.otoDeg';
export function otoDegTercihi() { try { const v = localStorage.getItem(ANAHTAR); return v == null ? true : v === '1'; } catch (e) { return true; } }
export function otoDegTercihiYaz(v) { try { localStorage.setItem(ANAHTAR, v ? '1' : '0'); } catch (e) { /* depolama yok */ } }
