/* Yardımcı antrenörün maç içi önerileri: yalnız motorun o an ölçtüğü şeylerden çıkar (kondisyon, topla oynama, gol beklentisi,
   skor, dakika). Rastgelelik yoktur, maçın kendi rastgele dizisine dokunmaz; menajer uygulamadıkça hiçbir şeyi değiştirmez. */
const yuzde = x => Math.round(x * 100);

/* öneri: { id, tr, en, eylem: ['zihniyet', v] | ['pres', v] | ['dizilis', dz] | ['degistir', cikan, giren] | ['ozel', 'oyuncu:mark'] } ya da null; ilk sıradaki en önemlisi */
export function oneriler(M, t) {
  if (M.bitti || M.penaltilar || M.clock < 60) return [];
  const T = M.T[t], r = 1 - t, dk = Math.floor(M.clock / 60) + 1, fark = M.skor[t] - M.skor[r], O = [];
  const saha = M.players.filter(p => p.team === t && !p.gk), as = !!M.asistan[t];
  const kond = saha.reduce((a, p) => a + p.kond, 0) / (saha.length || 1);
  const ds = M.degSoru?.[t]; if (ds && M.degistirebilir(t)) O.push({ id: 'kural:' + ds.kural, tr: ds.tr, en: ds.en, eylem: ['degistir', ds.aday, ds.giren] });
  if (!as && M.degistirebilir(t)) {                             // asistan açıkken değişikliği zaten kendisi yapar
    const s = M.players.find(p => p.team === t && p.sakat);
    if (s) O.push({ id: 'sakat:' + s.o?.id, tr: `${s.ad} sakat, topallıyor. Hemen değiştirelim.`, en: `${s.ad} is injured and limping. Let us change him now.`, eylem: ['degistir', s, null] });
    else if (dk >= 55 && !T.deg) {                             // değişiklik kurallarını menajer koyduysa yalnız sakatlık söylenir
      const x = M.degisiklikPlani(t, 1)[0];
      if (x) O.push({ id: 'deg:' + x.aday.o?.id, tr: `${x.aday.ad} çıksın, ${x.giren.soyad} girsin (${x.neden}).`, en: `Take off ${x.aday.ad}, bring on ${x.giren.soyad} (${x.neden}).`, eylem: ['degistir', x.aday, x.giren] });
    }
  }
  const planli = !!M.planVar?.(t);                             // menajerin maç planı bu skoru kapsıyorsa taktik önerisi verilmez: öncelik planın
  if (!M.asistanTaktik?.[t] && !planli) { const p = M.taktikPlani(t);   // izin verilmemişse yardımcı yalnız önerir
     if (p) O.push({ id: 'dz:' + p[0], tr: `${p[0]} dizilişine geçelim: ${p[1]}.`, en: `Let us switch to ${p[0]}: ${p[1]}.`, eylem: ['dizilis', p[0]] }); }
  if (fark < 0 && dk >= 60 && T.zihniyet !== 'hucum') O.push({ id: 'z:hucum', tr: `${dk}. dakika ve gerideyiz. Hücuma çıkalım.`, en: `Minute ${dk} and we are behind. Let us attack.`, eylem: ['zihniyet', 'hucum'] });
  if (fark === 1 && dk >= 80 && T.zihniyet !== 'savunma') O.push({ id: 'z:savunma', tr: 'Tek farkla öndeyiz, süre azalıyor. Geriye yaslanalım.', en: 'One goal up with little time left. Let us sit deeper.', eylem: ['zihniyet', 'savunma'] });
  if (T.pres === 'yuksek' && dk >= 20 && fark > -2 && M.istat.arka[r] >= 2) O.push({ id: 'p:arka', tr: `Önde basınca arkamız açılıyor, rakip ${M.istat.arka[r]} kez arkaya kaçtı. Presi ortaya çekelim.`, en: `Pressing high leaves space behind us; they have got in ${M.istat.arka[r]} times. Let us ease the press.`, eylem: ['pres', 'orta'] });
  else if (T.pres === 'yuksek' && kond < 0.72) O.push({ id: 'p:orta', tr: `Takım yoruldu (ortalama kondisyon %${yuzde(kond)}). Presi ortaya çekelim.`, en: `The team is tiring (average condition ${yuzde(kond)}%). Let us ease the press.`, eylem: ['pres', 'orta'] });
  if (dk >= 30 && fark <= 0 && M.istat.xg[t] < 0.35 && T.pres !== 'yuksek' && kond > 0.8) O.push({ id: 'p:yuksek', tr: 'Pozisyon üretemiyoruz. Önde basalım; takım çabuk yorulur ve arkamızda boşluk kalır.', en: 'We are not creating chances. Let us press high; it tires the team and leaves space behind.', eylem: ['pres', 'yuksek'] });
  const xg = M.istat.xg; if (dk >= 25 && fark <= 0 && fark > -2 && T.zihniyet === 'hucum' && xg[r] - xg[t] > 0.8) O.push({ id: 'z:dengeli', tr: `Rakip daha net fırsat buluyor (gol beklentisi ${xg[r].toFixed(1)}, bizim ${xg[t].toFixed(1)}). Dengeli oynayalım.`, en: `They are getting the better chances (expected goals ${xg[r].toFixed(1)} to our ${xg[t].toFixed(1)}). Let us be more balanced.`, eylem: ['zihniyet', 'dengeli'] });
  if (dk >= 30 && fark <= 0) {                                   // rakipte öne çıkan oyuncu: yalnız notu gerçekten ayrışıyorsa ve henüz tutulmuyorsa
    const x = M.players.filter(p => p.team === r && !p.gk && p.o?.id && !T.ozel?.[p.o.id]?.mark).map(p => [p, M.not(p)]).sort((a, b) => b[1] - a[1])[0];
    if (x && x[1] >= 7.6) O.push({ id: 'o:' + x[0].o.id, tr: `${x[0].ad} rakibin en iyisi (${x[1].toFixed(1).replace('.', ',')}). Yakından tutalım.`, en: `${x[0].ad} is their best player (${x[1].toFixed(1)}). Let us mark him tightly.`, eylem: ['ozel', x[0].o.id + ':mark'] });
  }
  return planli ? O.filter(o => !['zihniyet', 'pres', 'dizilis'].includes(o.eylem[0])) : O;
}

/* verilen talimatın sonucu: o andan beri ölçülenler */
/* Y / N kısayolu yalnız öneri ekranda görünürken cevap verir: değişiklik penceresi ya da gol tekrarı onu örter */
export const cevapAcik = ({ tekrar, pencere, bitti, penalti, gizli } = {}) => !(tekrar || pencere || bitti || penalti || gizli);
export const olcum = M => ({ clock: M.clock, top: [...M.istat.top], sut: [...M.istat.sut], xg: [...M.istat.xg], skor: [...M.skor] });
export function sonuclar(M, o, t) {
  const r = 1 - t, f = k => [M.istat[k][t] - o[k][t], M.istat[k][r] - o[k][r]], tp = f('top'), s = tp[0] + tp[1];
  return { dk: Math.floor((M.clock - o.clock) / 60), top: s > 5 ? yuzde(tp[0] / s) : null, sut: f('sut'), xg: f('xg'), gol: [M.skor[t] - o.skor[t], M.skor[r] - o.skor[r]] };
}
