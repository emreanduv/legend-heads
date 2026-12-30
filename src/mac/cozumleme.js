/* Devre arası ve maç sonu çözümlemesi: "neden böyle oldu?" Yalnız motorun ölçtüğü sayılardan çıkar (skor, gol beklentisi, şut, topla oynama,
   hücum bölgesi, kart, kondisyon, gol dakikaları). Rastgelelik yoktur. Bakış açısı t takımının menajeridir.
   s: M.sonuc() ya da raporOku() çıktısı. Dönen: [{ y: '+' | '-' | '·', tr, en }], ilki sonucun sebebi. */
const YAN = [['sol kanat', 'left flank'], ['orta', 'centre'], ['sağ kanat', 'right flank']];
const v2 = (x, en) => en ? x.toFixed(1) : x.toFixed(1).replace('.', ',');

export function cozumle(s, t, { devre = false, en_cok = 3 } = {}) {
  if (!s?.xg || !s.skor || !(t === 0 || t === 1)) return [];
  const r = 1 - t, sk = s.toplamSkor || s.skor, g = sk[t], y = sk[r], a = +s.xg[t] || 0, b = +s.xg[r] || 0, f = a - b, fark = g - y, O = [];
  const xt = `(gol beklentisi ${v2(a)} – ${v2(b)})`, xe = `(expected goals ${v2(a, 1)} – ${v2(b, 1)})`, ek = (p, i, tr, en) => O.push({ p, y: i, tr, en });
  let bas;
  if (fark > 0) bas = f >= .35 ? ['+', `Daha net pozisyonlar bulduk, ${devre ? 'öne geçmeyi' : 'galibiyeti'} hak ettik ${xt}.`, `We created the better chances and ${devre ? 'deserve our lead' : 'deserved the win'} ${xe}.`]
    : f <= -.35 ? ['·', `Rakip daha net pozisyonlar buldu ama biz az fırsatı iyi kullandık ${xt}.`, `They had the better chances, but we took ours ${xe}.`]
      : ['+', `Pozisyonlar denkti, farkı bitiriciliğimiz yarattı ${xt}.`, `The chances were even; our finishing made the difference ${xe}.`];
  else if (fark < 0) bas = f >= .35 ? ['-', `Daha net pozisyonları biz bulduk ama bitiremedik ${xt}.`, `We had the better chances but did not finish them ${xe}.`]
    : f <= -.35 ? ['-', `Rakip bizden daha net pozisyonlar buldu ${xt}.`, `They created clearer chances than we did ${xe}.`]
      : ['·', `Pozisyonlar denkti, rakip fırsatını kullandı ${xt}.`, `The chances were even; they took theirs ${xe}.`];
  else bas = f >= .35 ? ['·', `Kazanmaya daha yakın olan bizdik ama fırsatları kullanamadık ${xt}.`, `We were closer to winning but did not take our chances ${xe}.`]
    : f <= -.35 ? ['·', `Rakip gole daha yakındı, skor bizim için iyi ${xt}.`, `They were closer to scoring; the scoreline is kind to us ${xe}.`]
      : ['·', a + b < (devre ? .6 : 1.2) ? `Kapalı bir oyun: iki taraf da net fırsat bulamadı ${xt}.` : `Dengeli bir oyun, iki taraf da benzer fırsatlar buldu ${xt}.`, a + b < (devre ? .6 : 1.2) ? `A tight game: neither side found clear chances ${xe}.` : `An even game with similar chances at both ends ${xe}.`];

  /* rakip hoca bizi okuyup önlem aldıysa bu her zaman yazılır (core/okuma.js): sürenin yarısından çoğunda işlediyse eksi, boşa çıktıysa artı */
  const on = s.onlem?.[r];
  if (on?.bos) ek(20, '+', 'Rakip hoca bize önlem almıştı ama oturmuş oyunumuzu bozamadı.', 'Their manager had a plan for us, but could not break our settled game.');
  else if (on?.dz) on.d >= 50 ? ek(20, '-', `Rakip hoca hep aynı düzenle (${on.dz}) oynadığımızı görüp hazırlanmıştı, ona istediği maçı verdik.`, `Their manager had prepared for our usual set-up (${on.dz}), and we gave him the match he expected.`)
    : ek(20, '+', `Rakip hoca her zamanki düzenimize (${on.dz}) hazırlanmıştı. Farklı oynayınca hazırlığı boşa gitti.`, `Their manager had prepared for our usual set-up (${on.dz}). We played differently and that work was wasted.`);
  if (!on?.bos && on?.yan != null && !(on.dz && on.d >= 50)) on.y >= 50 ? ek(19, '-', `Rakip, sık kullandığımız ${on.yan ? 'sağ' : 'sol'} kanadı kapatmaya geldi.`, `They came to close our favourite side, the ${YAN[on.yan][1]}.`)
    : ek(on.dz ? 2 : 19, '+', `Rakip ${on.yan ? 'sağ' : 'sol'} kanadımızı kapatmaya gelmişti, genişliği değiştirince önlemi tutmadı.`, `They came to close our ${YAN[on.yan][1]}, but our change of width undid that plan.`);
  const kir = s.kirmizi || [0, 0];
  /* kart: etkisi değil dakikası yazılır (ölçülen o); geç kart geride kalır */
  const kd = i => Math.max(0, ...(s.kartlar || []).filter(k => k[0] === i && k[2] === 'K').map(k => +k[3] || 0)), kb = kd(t), kr = kd(r);
  if (kir[t]) ek(kb >= 75 ? 4 : 9, '-', `${kb ? `${kb}. dakikada ` : ''}${11 - kir[t]} kişi kaldık.`, `We went down to ${11 - kir[t]} men${kb ? ` in minute ${kb}` : ''}.`);
  if (kir[r]) ek(kr >= 75 ? 3 : 6, '+', `Rakip ${kr ? `${kr}. dakikada ` : ''}${11 - kir[r]} kişi kaldı.`, `They went down to ${11 - kir[r]} men${kr ? ` in minute ${kr}` : ''}.`);
  const sut = s.sut || [0, 0], isb = s.isabet || [0, 0], esik = devre ? 5 : 8;
  if (sut[t] >= esik && isb[t] / sut[t] < .3) ek(6, '-', `${sut[t]} şutumuzun yalnız ${isb[t]} tanesi kaleyi buldu.`, `Only ${isb[t]} of our ${sut[t]} shots were on target.`);
  if (sut[t] <= (devre ? 1 : 4) && sut[r] >= sut[t] + (devre ? 4 : 6)) ek(5, '-', `Çok az şut attık: ${sut[t]}. Rakip ${sut[r]} şut attı.`, `We barely shot: ${sut[t]}, against their ${sut[r]}.`);
  const ark = s.arka; if (ark?.[r] >= 2) ek(b > a ? 7 : 4, '-', `Yüksek presin bedeli: rakip arkamızdaki boşluğa ${ark[r]} kez kaçtı.`, `The price of our high press: they got in behind us ${ark[r]} times.`);
  if (ark?.[t] >= 2) ek(5, '+', `Rakip önde bastı, biz arkalarındaki boşluğa ${ark[t]} kez kaçtık.`, `They pressed high and we got in behind them ${ark[t]} times.`);
  const E = s.ev; if (E?.n && !devre) { const n = E.n.toLocaleString('tr-TR'), ne = E.n.toLocaleString('en-GB'), p = E.k >= 1 ? 5 : 3;   // yalnız sonuçla aynı yöndeyse: etkisi küçük ve süreklidir, sonucu tek başına açıklamaz
    if (t === 0 && fark > 0) ek(p, '+', `Kendi sahamızdaydık, tribünün desteği arkamızdaydı (${n} kişi, doluluk %${E.d}).`, `We were at home with the crowd behind us (${ne} fans, ${E.d}% full).`);
    else if (t === 1 && fark < 0) ek(p, '-', `Deplasmandaydık, tribün rakibin arkasındaydı (${n} kişi, doluluk %${E.d}).`, `We were away and the crowd was behind them (${ne} fans, ${E.d}% full).`);
    else if (t === 1 && fark > 0) ek(p, '+', `Deplasmanda, ${n} kişinin önünde kazandık.`, `We won away from home in front of ${ne} fans.`); }
  const top = s.topla?.[t] ?? 50;
  if (top >= 57 && a < (devre ? .35 : .8)) ek(6, '-', `Top bizdeydi (%${top}) ama tehlike yaratamadık.`, `We had the ball (${top}%) but created little danger.`);
  if (top <= 43 && f >= .2) ek(4, '+', `Top az bizdeydi (%${top}) ama daha net fırsatlar bulduk.`, `We had little of the ball (${top}%) but created the better chances.`);
  const B = s.bolge;
  if (B?.[r] && b >= (devre ? .3 : .6)) { const i = B[r].indexOf(Math.max(...B[r])); if (B[r][i] >= 45) ek(i === 1 ? 3 : 5 + (b > a ? 1 : 0), '-', i === 1 ? `Rakip hücumlarının %${B[r][i]} kadarı ortadan geldi.` : `Rakip hücumlarının %${B[r][i]} kadarı bizim ${YAN[2 - i][0]}tan geldi.`, i === 1 ? `${B[r][i]}% of their attacks came through the centre.` : `${B[r][i]}% of their attacks came down our ${YAN[2 - i][1]}.`); }
  if (B?.[t] && a >= (devre ? .3 : .6)) { const i = B[t].indexOf(Math.max(...B[t])); if (B[t][i] >= 45 && a >= b) ek(3, '+', i === 1 ? `Hücumlarımızın %${B[t][i]} kadarı ortadan gelişti.` : `Hücumlarımızın %${B[t][i]} kadarı ${YAN[i][0]}tan gelişti.`, i === 1 ? `${B[t][i]}% of our attacks went through the centre.` : `${B[t][i]}% of our attacks went down the ${YAN[i][1]}.`); }
  if (!devre) { const G = s.goller || [], son = i => G.filter(x => x.t === i && x.dk >= 75 && x.dk <= 90).length;
    if (fark <= 0 && son(r)) ek(7, '-', son(r) > 1 ? `Son 15 dakikada ${son(r)} gol yedik.` : 'Son 15 dakikada gol yedik.', son(r) > 1 ? `We conceded ${son(r)} goals in the last 15 minutes.` : 'We conceded in the last 15 minutes.');
    if (fark >= 0 && son(t)) ek(5, '+', 'Son 15 dakikada gol bulduk, oyundan kopmadık.', 'We scored in the last 15 minutes and stayed in the game.'); }
  const pg = (s.goller || []).filter(x => (x.penalti || x.pen) && x.t === r).length; if (pg && fark <= 0) ek(5, '-', pg > 1 ? `${pg} golü penaltıdan yedik.` : 'Bir golü penaltıdan yedik.', pg > 1 ? `${pg} of their goals came from penalties.` : 'One of their goals came from a penalty.');
  const K = (s.kond || []).filter(x => x[0] === t && x[2] != null).map(x => x[2]), ko = K.length > 6 ? Math.round(K.reduce((x, z) => x + z, 0) / K.length) : null;
  if (ko != null && ko < (devre ? 76 : 58)) ek(devre ? 6 : 4, '-', `Takım yoruldu, ortalama kondisyon %${ko}.`, `The team is tired, with average condition at ${ko}%.`);
  const kap = s.topKapma, ar = s.araya; if (kap && ar) { const d = kap[t] + ar[t] - kap[r] - ar[r]; if (d >= (devre ? 6 : 10)) ek(3, '+', `Top kazanmada üstündük (${kap[t] + ar[t]} – ${kap[r] + ar[r]}).`, `We won the ball more often (${kap[t] + ar[t]} – ${kap[r] + ar[r]}).`); else if (d <= -(devre ? 6 : 10)) ek(4, '-', `Top kazanmada geride kaldık (${kap[t] + ar[t]} – ${kap[r] + ar[r]}).`, `They won the ball more often (${kap[r] + ar[r]} – ${kap[t] + ar[t]}).`); }
  // aynı yönü (kaybedince eksikler, kazanınca artılar) biraz öne al
  const yon = fark > 0 ? '+' : fark < 0 ? '-' : '';
  return [{ y: bas[0], tr: bas[1], en: bas[2] }, ...O.sort((x, z) => z.p + (z.y === yon ? 1.5 : 0) - x.p - (x.y === yon ? 1.5 : 0)).slice(0, en_cok - 1).map(({ y, tr, en }) => ({ y, tr, en }))];
}
/* kayıtlı rapor (SZ.raporKur) → cozumle girdisi; eski kayıtlarda hücum bölgesi yoktur, o satır çıkmaz.
   Skor bu maçınkidir: m.uz.toplam rövanşta iki maçın toplamıdır, kullanılmaz; uzatma varsa 90 dakikaya uzatma golleri eklenir. */
export const raporOku = (m, R) => R?.i?.xg && m.s && { skor: m.s, toplamSkor: m.uz?.uzatma ? [m.s[0] + m.uz.uzatma[0], m.s[1] + m.uz.uzatma[1]] : null, topla: R.i.topla, sut: R.i.sut, isabet: R.i.isabet, xg: R.i.xg, topKapma: R.i.topk, araya: R.i.ara, bolge: R.i.bol, onlem: R.i.onl, arka: R.i.ark, ev: R.i.ev, goller: m.goller, kartlar: R.k || [], kirmizi: [0, 1].map(t => (R.k || []).filter(k => k[0] === t && k[2] === 'K').length) };
export const cozumHtml = (L, en, esc) => L.length ? `<ul class="coz" data-ceviri="yok">${L.map(x => `<li class="${x.y === '+' ? 'arti' : x.y === '-' ? 'eksi' : ''}"><i aria-hidden="true">${x.y === '+' ? '▲' : x.y === '-' ? '▼' : '●'}</i><span>${esc(en ? x.en : x.tr)}</span></li>`).join('')}</ul>` : '';
