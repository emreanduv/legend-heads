/* İlk 11 seçimi: 4-4-2 düzeninde her yere en uygun oyuncu. */
import { MEVKI } from '../data/ozellikler.js';

/* Maç motorundaki 11 yer (sıra önemli): KL, SĞB, STP, STP, SLB, SĞO, MOS, MOS, SLO, SF, SF */
export const DUZEN_442 = ['KL', 'SĞB', 'STP', 'STP', 'SLB', 'SĞO', 'MOS', 'MOS', 'SLO', 'SF', 'SF'];
const YEDEK = { MOS: ['DOS', 'OOS'], SĞO: ['SĞK'], SLO: ['SLK'], SF: ['OOS', 'SĞK', 'SLK'] };

export function uygunluk(o, yer) {
  if (o.mevki === yer) return o.ca;
  if ((YEDEK[yer] || []).includes(o.mevki)) return o.ca * 0.95;
  if (o.ikinci.includes(yer)) return o.ca * 0.88;
  if (yer === 'KL' || o.mevki === 'KL') return 0;
  return MEVKI[o.mevki].grup === MEVKI[yer].grup ? o.ca * 0.7 : o.ca * 0.45;
}

export function ilk11(D, kid) {
  const havuz = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]);
  const secilen = new Set(), xi = [];
  // önce seçeneği az olan yerler (kaleci, kanatlar), sonra merkez
  const sira = [0, 1, 4, 5, 8, 2, 3, 6, 7, 9, 10];
  for (const i of sira) {
    const yer = DUZEN_442[i];
    let en = null, es = -1;
    for (const o of havuz) { if (secilen.has(o.id)) continue; const s = uygunluk(o, yer); if (s > es) { es = s; en = o; } }
    secilen.add(en.id); xi[i] = en;
  }
  return xi;
}
