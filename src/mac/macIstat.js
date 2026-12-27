/* Maç istatistikleri: takım karşılaştırması, şut haritası ve oyuncu tablosu. Maç sırasında, devre arasında ve maç sonunda aynı pencere;
   kariyerdeki maç raporu da oyuncu tablosunu buradan alır. Bütün sayılar motorun saydığı olaylardır, burada uydurulan yoktur. */
const say = v => v || 0;
export const PAS_YUZDE = i => i.pas ? Math.round(say(i.ipas) / i.pas * 100) : null;

/* rapor için küçük biçim: [id, pas, isabetli pas, kilit pas, şut, isabetli şut, top kapma, araya girme, çalım, faul, kurtarış, blok] */
const ALAN = ['pas', 'ipas', 'kilit', 'sut', 'isa', 'top', 'ara', 'calim', 'faul', 'kurt', 'blok'];
export const istSikistir = L => (L || []).filter(x => x.id != null).map(x => [x.id, ...ALAN.map(k => say(x.ist?.[k]))]);
export const istAc = a => ({ id: a[0], ist: Object.fromEntries(ALAN.map((k, i) => [k, say(a[i + 1])])) });

/* sütunlar: [anahtar, kısa TR, kısa EN, uzun TR, uzun EN] */
export const SUTUN = [
  ['sut', 'Şut', 'Sh', 'Şut (isabetli)', 'Shots (on target)'], ['kilit', 'KP', 'KP', 'Kilit pas: şutla biten pas', 'Key passes: a pass that led to a shot'],
  ['pas', 'Pas', 'Pas', 'İsabetli pas / bütün paslar', 'Completed / all passes'], ['yuzde', '%', '%', 'Pas isabeti', 'Pass accuracy'],
  ['top', 'Top', 'Tkl', 'İkili mücadelede top kapma', 'Tackles won'], ['ara', 'Ara', 'Int', 'Araya girme', 'Interceptions'],
  ['calim', 'Çal', 'Drb', 'Adam geçme', 'Dribbles past an opponent'], ['faul', 'Faul', 'Fls', 'Yaptığı faul', 'Fouls committed'], ['kurt', 'Kur', 'Sav', 'Kurtarış', 'Saves']];
const huc = (k, i) => k === 'sut' ? (i.sut ? `${i.sut} (${say(i.isa)})` : '') : k === 'pas' ? (i.pas ? `${say(i.ipas)}/${i.pas}` : '') : k === 'yuzde' ? (i.pas ? PAS_YUZDE(i) : '') : i[k] || '';
export function oyuncuTablo(L, { en, ad, mevki, not }) {
  const S = SUTUN.filter(([k]) => k !== 'kurt' || L.some(x => x.ist.kurt));
  return `<table class="oi"><thead><tr><th class="gv"></th><th class="ad">${en ? 'Player' : 'Oyuncu'}</th><th>${en ? 'Rat' : 'Not'}</th>${S.map(s => `<th class="k-${s[0]}" title="${en ? s[4] : s[3]}">${en ? s[2] : s[1]}</th>`).join('')}</tr></thead><tbody>${L.map(x =>
    `<tr${x.cikti ? ' class="cikti"' : ''}><td class="gv">${mevki(x)}</td><td class="ad">${ad(x)}</td><td class="nt">${not(x)}</td>${S.map(([k]) => `<td class="k-${k}">${huc(k, x.ist)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
export const sutunAciklama = en => SUTUN.filter(s => !['sut', 'pas', 'yuzde', 'faul'].includes(s[0])).map(s => `<span class="k-${s[0]}">${en ? s[2] : s[1]}: ${(en ? s[4] : s[3]).toLocaleLowerCase(en ? 'en' : 'tr')}</span>`).join(' ');

export function istatPencere({ s, adlar, renk, dil, esc, sekme = 'genel', takim = 0, dk = '', talimat = null }) {
  const en = dil === 'en', T = (a, b) => en ? b : a, [A, B] = adlar.map(esc);
  const SEK = [['genel', 'Takımlar', 'Teams'], ['sut', 'Şutlar', 'Shots'], ['oyuncu', 'Oyuncular', 'Players'], ...(talimat ? [['talimat', '📋 Talimat', '📋 Orders']] : [])];
  const yz = t => s.pas[t] ? Math.round(s.isabetliPas[t] / s.pas[t] * 100) : 0;
  let ic = '';
  if (sekme === 'talimat' && talimat) ic = talimat();
  else if (sekme === 'genel') {
    const f = [[T('Topla oynama', 'Possession'), ...s.topla, '%'], [T('Şut', 'Shots'), ...s.sut], [T('İsabetli şut', 'On target'), ...s.isabet], [T('Net fırsat', 'Clear chances'), ...s.net], [T('Gol beklentisi', 'Expected goals'), s.xg[0].toFixed(2), s.xg[1].toFixed(2)], [T('Kilit pas', 'Key passes'), ...s.kilit],
      [T('Pas', 'Passes'), ...s.pas], [T('Pas isabeti', 'Pass accuracy'), yz(0), yz(1), '%'], [T('Top kapma', 'Tackles won'), ...s.topKapma], [T('Araya girme', 'Interceptions'), ...s.araya], [T('Korner', 'Corners'), ...s.korner], [T('Faul', 'Fouls'), ...s.faul], [T('Ofsayt', 'Offsides'), ...s.ofsayt], [T('Sarı kart', 'Yellow cards'), ...s.sari], [T('Kırmızı kart', 'Red cards'), ...s.kirmizi]];
    const yuz = (v, b) => b ? (en ? v + '%' : '%' + v) : v;
    const bolge = t => { const v = s.bolge[t], m = Math.max(...v); return `<div class="mi-bol"><b>${[A, B][t]}</b><div>${['Sol kanat', 'Merkez', 'Sağ kanat'].map((a, i) => `<span class="${m && v[i] === m ? 'cok' : ''}"><i style="--v:${v[i]}%;--r:${renk[t]}"></i>${T(a, ['Left', 'Centre', 'Right'][i])} ${yuz(v[i], 1)}</span>`).join('')}</div></div>`; };
    ic = `<div class="mi-gen">${f.map(([a, x, y, b]) => { const z = +x + +y; return `<div class="mi-s"><b>${yuz(x, b)}</b><span>${a}</span><b>${yuz(y, b)}</b><i style="--a:${z ? (x / z * 100).toFixed(0) : 50}%;--c0:${renk[0]};--c1:${renk[1]}"></i></div>`; }).join('')}</div>
      <h4>${T('Hücumlar nereden geliyor', 'Where the attacks come from')}</h4>${s.bolge.map((b, t) => b[0] + b[1] + b[2] ? bolge(t) : '').join('') || `<p>${T('Henüz iki takım da rakip kaleye yaklaşmadı.', 'Neither side has got near goal yet.')}</p>`}`;
  } else if (sekme === 'sut') {
    const isim = Object.fromEntries(s.oyist.map(x => [x.id, x.ad])), sh = s.sutlar, W = 210, H = 136, sx = x => 5 + x / 105 * (W - 10), sy = y => 5 + y / 68 * (H - 10);
    const SON = [T('isabetsiz', 'off target'), T('isabetli', 'on target'), T('GOL', 'GOAL'), T('gol iptal (VAR)', 'disallowed (VAR)')];
    const nokta = ([t, rx, ry, g, son]) => { const x = sx(t ? 105 - rx : rx), y = sy(t ? 68 - ry : ry), r = 2.2 + Math.sqrt(g) * 6; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${renk[t]}" fill-opacity="${son ? 1 : .3}" stroke="${son === 2 ? '#ffd84d' : '#fff'}" stroke-width="${son === 2 ? 2 : .7}"/>`; };
    ic = `<svg viewBox="0 0 ${W} ${H}" class="mi-har" role="img" aria-label="${T('Şut haritası', 'Shot map')}"><rect x="5" y="5" width="${W - 10}" height="${H - 10}"/><path d="M${W / 2} 5V${H - 5}M5 ${sy(13.85)}H${sx(16.5)}V${sy(54.15)}H5M${W - 5} ${sy(13.85)}H${sx(88.5)}V${sy(54.15)}H${W - 5}"/><circle cx="${W / 2}" cy="${H / 2}" r="17"/><g>${sh.map(nokta).join('')}</g></svg>
      <p class="mi-not">${A} → · ← ${B} · ${T('büyük nokta: net fırsat, soluk: isabetsiz, sarı çember: gol', 'bigger dot: better chance, faded: off target, yellow ring: goal')}</p>
      ${sh.length ? `<table class="oi mi-sut"><tbody>${sh.map((z, i) => [z, i]).reverse().map(([z]) => `<tr class="s${z[4]}"><td><i style="background:${renk[z[0]]}"></i>${Math.min(z[6], 120)}'</td><td class="ad">${esc(isim[z[7]] || adlar[z[0]])}${z[5] ? ` <small>${T('kafa', 'header')}</small>` : ''}</td><td>${SON[z[4]]}</td><td>${z[3].toFixed(2)}</td></tr>`).join('')}</tbody></table>` : `<p>${T('Henüz şut yok.', 'No shots yet.')}</p>`}`;
  } else {
    const SIRA = ['KL', 'SĞB', 'STP', 'SLB', 'DOS', 'MOS', 'SĞO', 'SLO', 'OOS', 'SĞK', 'SLK', 'SF'], yer = x => { const i = SIRA.indexOf(x.rol); return i < 0 ? 99 : i; };
    const L = s.oyist.filter(x => x.t === takim).sort((a, b) => a.cikti - b.cikti || yer(a) - yer(b)), en_ = Math.max(...L.map(x => x.not));
    ic = `<div class="mi-tk">${[A, B].map((a, t) => `<button type="button" class="mbtn ${t === takim ? 'on' : ''}" data-m="miTakim" data-v="${t}" aria-pressed="${t === takim}">${a}</button>`).join('')}</div>
      <div class="mi-kay">${oyuncuTablo(L, { en, mevki: x => esc(x.rol), ad: x => `${esc(x.ad)}${x.not === en_ ? ' ★' : ''}${x.ist.gol ? ' ' + '⚽'.repeat(x.ist.gol) : ''}${x.ist.asist ? ` <small>A${x.ist.asist > 1 ? x.ist.asist : ''}</small>` : ''}`, not: x => `<b class="${x.not >= 7.5 ? 'cok' : x.not < 6 ? 'zayif' : ''}">${x.not.toFixed(1)}</b>` })}</div><p class="mi-not">${sutunAciklama(en)}</p>`;
  }
  return `<div class="mi-ic" role="dialog" aria-modal="true" aria-label="${T('Maç istatistikleri', 'Match stats')}"><div class="mi-bas"><b>📈 ${A} ${(s.toplamSkor || s.skor).join('-')} ${B}</b><span>${esc(dk)}</span><button type="button" class="mbtn" data-m="miKapat">${T('Kapat', 'Close')}</button></div>
    <div class="mi-sek" role="tablist">${SEK.map(([v, a, b]) => `<button type="button" class="mbtn ${v === sekme ? 'on' : ''}" role="tab" aria-selected="${v === sekme}" data-m="miSekme" data-v="${v}">${T(a, b)}</button>`).join('')}</div><div class="mi-g">${ic}</div></div>`;
}
