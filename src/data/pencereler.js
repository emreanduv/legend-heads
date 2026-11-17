/* Transfer dönemleri, ülkenin gerçek takvimine göre (ay-gün). Oyun tek bir dünya penceresi açar: menajerin ülkesinin tarihleri.
   Kaynaklar (2026-27): TFF duyurusu (beIN SPORTS, 21 May 2026): yaz 22 Haziran – 4 Eylül, kış 1 Ocak – 5 Şubat 2027;
   footballtransfers.com ve trivela.com.br (yaz 2026: İngiltere 15 Haz – 31 Ağu, İspanya 1 Tem – 1 Eyl, İtalya 29 Haz – 1 Eyl,
   Almanya ve Fransa 1 Tem – 31 Ağu, Hollanda 22 Haz – 2 Eyl, Belçika 16 Haz – 7 Eyl, Portekiz 1 Tem – 15 Eyl, İsviçre 1 Tem – 8 Eyl,
   Brezilya 20 Tem – 11 Eyl, Suudi Arabistan 22 Tem – 6 Eki); Sports Mole (İngiltere kış: 1 Ocak – 1 Şubat 2027).
   Kış tarihleri İngiltere ve Türkiye dışında son yılların alışılmış takvimidir (2 Ocak – 2 Şubat civarı); kaynak bulundukça güncellenir. */
export const PENCERE = {
  tr: { yaz: ['06-22', '09-04'], kis: ['01-01', '02-05'] },
  en: { yaz: ['06-15', '08-31'], kis: ['01-01', '02-01'] },
  es: { yaz: ['07-01', '09-01'], kis: ['01-02', '02-02'] },
  it: { yaz: ['06-29', '09-01'], kis: ['01-02', '02-02'] },
  de: { yaz: ['07-01', '08-31'], kis: ['01-01', '02-02'] },
  fr: { yaz: ['07-01', '08-31'], kis: ['01-01', '02-02'] },
  nl: { yaz: ['06-22', '09-02'], kis: ['01-02', '02-02'] },
  be: { yaz: ['06-16', '09-07'], kis: ['01-02', '02-02'] },
  pt: { yaz: ['07-01', '09-15'], kis: ['01-02', '02-02'] },
  ch: { yaz: ['07-01', '09-08'], kis: ['01-02', '02-15'] },
  br: { yaz: ['07-20', '09-11'], kis: ['01-02', '02-02'] },
  sa: { yaz: ['07-22', '10-06'], kis: ['01-02', '02-02'] },
};
const VARSAYILAN = { yaz: ['07-01', '09-01'], kis: ['01-02', '02-01'] };
let AKTIF = 'tr';
export const pencereUlke = u => { if (u) AKTIF = u; return AKTIF; };
/* yaz: o yılın, kış: ertesi yılın tarihleri */
export function pencereTarih(tur, yil, u = AKTIF) {
  const P = (PENCERE[u] || VARSAYILAN)[tur], y = tur === 'kis' ? yil + 1 : yil;
  return { bas: `${y}-${P[0]}`, son: `${y}-${P[1]}` };
}
export function pencereAcikMi(gun, u = AKTIF) {
  const md = String(gun).slice(5, 10), P = PENCERE[u] || VARSAYILAN;
  return (md >= P.yaz[0] && md <= P.yaz[1]) || (md >= P.kis[0] && md <= P.kis[1]);
}
