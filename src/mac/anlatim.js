/* Maç anlatımı (alt şerit; Emre, Aralık 2026): motorun olaylarının (gol, şut, kart, korner…)
   arasında, sahada o an ne olduğunu anlatan kısa cümleler. Yalnız gösterim: maçın sonucuna, rastgele sayı dizisine dokunmaz
   (Math.random kullanır, motorun tohumlu üretecini değil). Cümleler topun yerinden, kimde olduğundan, skordan ve dakikadan çıkar;
   anlatılan şey sahada gerçekten olan şeydir. */
const L = 105, WD = 68;

export function anlatimKur({ M, adlar, dil = 'tr' }) {
  const en = dil === 'en';
  const T = (tr, e) => (en ? e : tr);
  let bosluk = 0, beklenen = 5.5, sonMetin = '', sus = 0, tepkiT = 0, tepki = null, sonCeyrek = -1;
  const sec = a => { const b = a.filter(x => x && x !== sonMetin); return b.length ? b[Math.floor(Math.random() * b.length)] : null; };
  const takimAd = t => adlar[t] || '';
  const rel = (t, x, y) => (M.sagaMi(t) ? [x, y] : [L - x, WD - y]);

  /* motorun her olayından sonra: anlatım bir süre susar; önemli olaylardan sonra kısa bir tepki cümlesi gelir */
  /* golün maçtaki anlamı: skordan, dakikadan ve golcünün bugünkü gollerinden çıkar */
  function golCumlesi() {
    const g = M.goller[M.goller.length - 1]; if (!g) return null;
    const t = g.t, a = takimAd(t), r = takimAd(1 - t), ben = M.skor[t], o = M.skor[1 - t], n = g.id != null ? M.goller.filter(x => x.id === g.id).length : 0, gec = g.dk >= 80, O = [];
    if (g.kk) {   // kendi kalesine: golcünün adı yok, talihsizlik rakibin
      if (ben === o) return T(`${r} topu kendi ağlarına gönderdi, skor eşitlendi`, `${r} put it into their own net and it is level`);
      return ben === o + 1 ? T(`Talihsiz an: ${r} kendi kalesine attı, ${a} öne geçti`, `A cruel moment: ${r} score an own goal and ${a} lead`) : ben > o ? T(`${r} kendi kalesine attı, fark ${ben - o} oldu`, `${r} score an own goal, the margin is now ${ben - o}`) : T(`${r} kendi kalesine attı, ${a} için umut doğdu`, `${r} score an own goal and give ${a} some hope`);
    }
    if (n === 3) return T(`${g.ad} hat-trick yaptı!`, `A hat-trick for ${g.ad}!`);
    if (n > 3) return T(`${g.ad} bugün durdurulamıyor: ${n}. golü!`, `${g.ad} is unstoppable today: goal number ${n}!`);
    if (ben === o) O.push(gec ? T(`${a} son anlarda beraberliği yakaladı!`, `${a} are level, and so late in the game!`) : T(`${a} beraberliği yakaladı, her şey yeniden başlıyor`, `${a} are level, it is all to play for`));
    else if (ben === o + 1) {
      if (o === 0) O.push(T(`${a} öne geçti, maçın kilidini ${g.ad} açtı`, `${a} lead, and it is ${g.ad} who breaks the deadlock`));
      else { const once = M.goller.slice(0, -2), f = once.reduce((q, x) => q + (x.t === t ? 1 : -1), 0);
        O.push(gec ? T(`${a} son dakikalarda öne geçti!`, `${a} take the lead in the closing stages!`) : f < 0 ? T(`${a} geriden gelip öne geçti!`, `${a} have come from behind to lead!`) : T(`${a} yeniden önde`, `${a} are back in front`)); }
    } else if (ben > o) O.push(ben - o >= 4 ? T(`${r} dağıldı, fark ${ben - o} oldu`, `${r} have fallen apart, the margin is ${ben - o}`) : T(`${a} farkı ${ben - o} yaptı`, `${a} go ${ben - o} goals clear`));
    else O.push(gec ? T(`${a} farkı ${o - ben} golle sınırladı, süre yeter mi?`, `${a} pull one back, is there time?`) : T(`${a} umutlandı: fark ${o - ben}`, `${a} have hope: ${o - ben} behind`));
    if (n === 2) O.push(T(`${g.ad} için bu maçtaki ikinci gol`, `That is ${g.ad}'s second of the match`));
    return sec(O);
  }
  function olay(tur, takim) {
    sus = 3.2; bosluk = 0;
    const t = takim ?? null, ad = t != null ? takimAd(t) : '';
    const R = {
      gol: [tur === 'gol' && golCumlesi()],
      kacti: [ad && M.skor[t] === M.skor[1 - t] && T(`${ad} öne geçme fırsatını kaçırdı`, `${ad} miss a chance to go in front`), ad && M.skor[t] < M.skor[1 - t] && T(`${ad} için kaçan bir fırsat daha`, `Another chance gone for ${ad}`), T('Kaleci topu oyuna sokmaya hazırlanıyor', 'The keeper gets ready to restart')],
      kurtaris: [T('Kaleci yerini çok iyi tuttu', 'The keeper was perfectly positioned'), T('Önemli bir kurtarış', 'An important save'), ad && T(`${ad} bu fırsatı değerlendiremedi`, `${ad} could not make it count`)],
      kirmizi: [T('Bu kart maçın dengesini değiştirir', 'That card changes the balance of the match'), T('Tribünlerden büyük tepki', 'A big reaction from the stands')],
      penalti: [T('Stadyumda nefesler tutuldu', 'The whole stadium holds its breath')],
      korner: [ad && T(`${ad} ceza sahasına kalabalık geliyor`, `${ad} send bodies forward`), T('Ceza sahasında itiş kakış', 'Plenty of jostling in the box')],
      sakat: [T('Sağlık ekibi sahada', 'The medical staff are on the pitch')],
    }[tur];
    if (R) { tepki = sec(R); tepkiT = 2.2; } else tepki = null;
  }

  /* maçın gidişatından çıkan cümleler: yorgunluk, şut dengesi, golsüz süre, diziliş; her biri maçta en çok bir kez söylenir */
  const soylendi = new Set();
  function gidisat(dk) {
    const bir = (k, kosul, tr, e) => { if (soylendi.has(k) || !kosul) return null; return [k, T(tr, e)]; };
    const I = M.istat, s = I.sut, O = [];
    for (const t of [0, 1]) {
      const r = 1 - t, a = takimAd(t), saha = M.players.filter(p => p.team === t && !p.gk);
      O.push(bir('sut' + t, dk >= 20 && s[t] >= 6 && s[t] >= 3 * Math.max(1, s[r]), `${a} kaleyi yokluyor: ${s[t]} şuta karşı ${s[r]}`, `${a} keep testing the goal: ${s[t]} shots to ${s[r]}`));
      O.push(bir('sutsuz' + t, dk >= 35 && s[t] === 0, `${a} henüz kaleyi yoklayamadı`, `${a} have yet to manage a shot`));
      O.push(bir('xg' + t, dk >= 40 && I.xg[t] - M.skor[t] > 1.2, `${a} pozisyon buluyor ama gol gelmiyor`, `${a} are making chances but the goal will not come`));
      if (dk >= 62) { const y = saha.reduce((x, p) => (p.kond < x.kond ? p : x), saha[0]); O.push(bir('yorgun' + t, y && y.kond < 0.72, `${y?.ad} yorulmuş görünüyor, adımları ağırlaştı`, `${y?.ad} looks tired, his legs are heavy`)); }
      if (dk >= 25) { const y = saha.reduce((x, p) => (M.not(p) > M.not(x) ? p : x), saha[0]); O.push(bir('iyi' + t, y && M.not(y) >= 7.6, `${y?.ad} sahanın en iyilerinden`, `${y?.ad} is one of the best players on the pitch`)); }
    }
    /* oyuncuların o ana kadarki sayıları */
    for (const p of M.players) { const i = p.ist || {}, a = takimAd(p.team), id = p.o?.id ?? p.ad;
      O.push(bir('kilit' + id, dk >= 25 && i.kilit >= 3, `${p.ad} oyunu kuruyor: ${i.kilit} kez arkadaşını şut pozisyonuna soktu`, `${p.ad} is pulling the strings: ${i.kilit} passes have led to shots`));
      if (p.gk) O.push(bir('kurt' + id, i.kurt >= 4, `${p.ad} ${a} kalesinde devleşti: ${i.kurt} kurtarış`, `${p.ad} is having a fine day in the ${a} goal: ${i.kurt} saves`));
      else { O.push(bir('ara' + id, i.ara >= 3, `${p.ad} pas yollarını kapatıyor: ${i.ara} kez araya girdi`, `${p.ad} keeps reading the play: ${i.ara} interceptions`));
        O.push(bir('faul' + id, i.faul >= 3, `${p.ad} faullerine dikkat etmeli, bu ${i.faul}. faulü oldu`, `${p.ad} needs to be careful, that is ${i.faul} fouls now`));
        O.push(bir('golsuz' + id, i.sut >= 4 && !M.goller.some(g => g.id === p.o?.id), `${p.ad} ${i.sut} şut çekti ama golü bulamadı`, `${p.ad} has had ${i.sut} shots without scoring`)); } }
    for (const t of [0, 1]) { const b = M.istat.bolge[t], s = b[0] + b[1] + b[2], k = b[0] >= b[2] ? 0 : 2; if (dk >= 25 && s > 12)
      O.push(bir('kanat' + t, b[k] / s >= 0.48, `${takimAd(t)} hücumlarını ${k ? 'sağ' : 'sol'} kanattan kuruyor`, `${takimAd(t)} are attacking mostly down the ${k ? 'right' : 'left'}`)); }
    O.push(bir('golsuz', dk >= 55 && M.skor[0] + M.skor[1] === 0, `${dk}. dakikayı geride bıraktık, gol sesi hâlâ yok`, `${dk} minutes gone and still no goal`));
    const x = O.filter(Boolean); if (!x.length) return null;
    const [k, m] = x[Math.floor(Math.random() * x.length)]; soylendi.add(k); return m;
  }

  function durumCumlesi() {
    const b = M.ball, p = M.poss;
    const dk = Math.floor(M.clock / 60) + 1, [s0, s1] = M.skor;
    /* ara ara maçın genel tablosu: dakika, skor, topa sahip olma */
    const ceyrek = Math.floor(M.clock / 900);
    if (ceyrek !== sonCeyrek && ceyrek > 0 && M.clock % 900 < 120) {
      sonCeyrek = ceyrek;
      const top = M.istat.top, tt = top[0] + top[1];
      if (tt > 30) {
        const yuzde = Math.round(top[0] / tt * 100), ust = yuzde >= 50 ? 0 : 1, y = ust === 0 ? yuzde : 100 - yuzde;
        if (y >= 58) return sec([T(`${takimAd(ust)} oyunun kontrolünü elinde tutuyor (%${y} topla oynama)`, `${takimAd(ust)} are in control here (${y}% possession)`), T(`${takimAd(1 - ust)} topa pek dokunamıyor`, `${takimAd(1 - ust)} are struggling to get on the ball`)]);
        if (s0 === s1) return T(`${dk}. dakika, ${s0}-${s1}; iki takım da dengeli`, `${dk} minutes gone, ${s0}-${s1}; evenly matched so far`);
      }
    }
    if (dk >= 80 && M.half === 2 && s0 !== s1 && Math.random() < 0.35) {
      const geride = s0 < s1 ? 0 : 1;
      return sec([T(`Son dakikalar! ${takimAd(geride)} beraberlik golünü arıyor`, `Into the closing stages, ${takimAd(geride)} are chasing an equaliser`), T(`${takimAd(1 - geride)} skoru korumaya çalışıyor`, `${takimAd(1 - geride)} are trying to see it out`)]);
    }
    if (!M.ucus && Math.random() < 0.4) { const g = gidisat(dk); if (g) return g; }
    if (!p) {
      if (M.ucus) return null;                                    // top havada: pas/şut zaten yazıldı
      return sec([T('Top sahipsiz kaldı', 'The ball is loose'), T('İkinci top mücadelesi', 'A battle for the second ball')]);
    }
    const t = p.team, ad = p.ad, tk = takimAd(t), [rx, ry] = rel(t, b.x, b.y);
    const kanat = ry < 18 ? T('sağ kanattan', 'down the right flank') : ry > WD - 18 ? T('sol kanattan', 'down the left flank') : null;
    if (rx > 88) return sec([T(`Tehlike! ${ad} ceza sahasında`, `Danger! ${ad} is in the box`), T(`${ad} kale önünde fırsat kolluyor`, `${ad} looks for an opening in front of goal`), T(`${tk} kaleye çok yaklaştı`, `${tk} are knocking on the door`)]);
    if (rx > 70) return sec([kanat && T(`${ad} ${kanat} içeri giriyor`, `${ad} cuts in ${kanat.replace('down the', 'from the')}`), T(`${tk} baskı kuruyor`, `${tk} are piling on the pressure`), T(`${ad} ceza sahasına yaklaşıyor`, `${ad} edges towards the area`), T(`${ad} pas arıyor`, `${ad} looks for a pass`)]);
    if (rx > 40) return sec([kanat && T(`${ad} ${kanat} ilerliyor`, `${ad} moves ${kanat}`), T(`${ad} orta sahada topla buluştu`, `${ad} picks it up in midfield`), T(`${tk} orta alanda pas yapıyor`, `${tk} are passing it around in midfield`), T(`${tk} sabırla oyun kuruyor`, `${tk} are building patiently`)]);
    return sec([T(`${tk} topu kendi yarı sahasında çeviriyor`, `${tk} keep it in their own half`), T(`${ad} arkadan oyun kuruyor`, `${ad} plays it out from the back`), T(`${tk} acele etmiyor`, `${tk} are in no hurry`)]);
  }

  /* her karede (oyun zamanıyla): söylenecek bir cümle varsa döner, yoksa null */
  function tik(dt) {
    if (tepki) { tepkiT -= dt; if (tepkiT <= 0) { const x = tepki; tepki = null; bosluk = 0; return sonMetin = x; } return null; }
    bosluk += dt; sus -= dt;
    if (sus > 0 || bosluk < beklenen) return null;              // motor yeni bir şey söylediyse önce o okunsun
    bosluk = 0; beklenen = 4.5 + Math.random() * 3.5;
    const x = durumCumlesi();
    if (x) sonMetin = x;
    return x;
  }
  return { tik, olay, takim: () => M.poss?.team ?? null };
}
