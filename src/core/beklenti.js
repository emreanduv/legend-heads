/* Sezon beklentisi: kulübün ligdeki güç sırasına göre (yönetimin hedefi) */
import { kulupGucu } from './dunya.js';
export function sirala(D, lig) { return D.ligler[lig].kulupler.map(id => ({ id, g: kulupGucu(D, id) })).sort((a, b) => b.g - a.g); }
export function beklenti(D, kid) {
  const k = D.kulupler[kid], s = sirala(D, k.lig).findIndex(x => x.id === kid) + 1;
  return s <= 2 ? ['Şampiyonluk', 'Yönetim kupayı bekliyor.', 'bad'] : s <= 5 ? ['Avrupa kupaları', 'İlk beşte bitirmek şart.', 'go'] : s <= 12 ? ['Üst sıralar', 'Tablonun üst yarısında güvenli bir sezon.', 'ok'] : ['Ligde kalmak', 'Küme düşmemek her şeyden önemli.', 'ok'];
}
