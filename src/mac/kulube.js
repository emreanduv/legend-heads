/* Kulübe (bilgisayar, geniş ekran): maç oynanırken menajerin paneli. Solda ayrı bir sütundur, sahanın üstüne binmez.
   Canlı talimat (zihniyet, pres, diziliş), yardımcının önerisi, son talimattan beri ölçülen sonuç; Takım, Sayılar, Anlatım ve Lig sekmeleri. */
import { DIZILIS_SIRA, DIZILIS } from '../core/taktik.js';
import { oneriler, olcum, sonuclar, cevapAcik } from './yardimci.js';
import { dikkat } from './degisim.js';
import { talimatVer } from './talimatPencere.js';

export const kulubeSigar = () => typeof matchMedia === 'function' && matchMedia('(min-width:1180px) and (min-height:640px) and (hover:hover)').matches;

export function kulubeKur({ kok, M, t, dil, esc, renk, adlar, degisiklikAc, bilgi, degisti }) {
  const en = dil === 'en', T_ = (a, b) => en ? b : a, r = 1 - t, mac = kok.querySelector('.mac'), canli = kok.querySelector('.canli');
  const el = document.createElement('aside'); el.className = 'klb'; el.setAttribute('aria-label', T_('Kulübe', 'Dugout')); kok.appendChild(el);
  const ZH = [['savunma', '🛡️', 'Savunma', 'Defend'], ['dengeli', '⚖️', 'Dengeli', 'Balanced'], ['hucum', '⚔️', 'Hücum', 'Attack']], PR = [['dusuk', '', 'Düşük', 'Low'], ['orta', '', 'Orta', 'Medium'], ['yuksek', '', 'Yüksek', 'High']];
  const SK = [['takim', 'Takım', 'Team'], ['sayi', 'Sayılar', 'Stats'], ['anlatim', 'Anlatım', 'Events'], ...(canli ? [['lig', 'Lig', 'Table']] : [])];
  let planOlc = null, planOk = null;                                          // görülüp kapatılan plan bildirimi
  let sekme = 'takim', acik = false, son = null, sonAd = '', gec = new Map(), oneri = null, dk0 = -1, imza = {};
  const sira = [...new Set([...DIZILIS_SIRA])].filter(d => DIZILIS[d]);
  el.innerHTML = `<div class="kl-on"></div>
    <div class="kl-tal"><div class="kl-s"><span>${T_('Zihniyet', 'Mentality')}</span>${ZH.map(([v, , a, b]) => `<button type="button" data-k="zihniyet" data-kv="${v}">${T_(a, b)}</button>`).join('')}</div>
      <div class="kl-s"><span>${T_('Pres', 'Pressing')}</span>${PR.map(([v, , a, b]) => `<button type="button" data-k="pres" data-kv="${v}">${T_(a, b)}</button>`).join('')}</div>
      <label class="kl-s"><span>${T_('Diziliş', 'Formation')}</span><select data-k="dizilis">${sira.map(d => `<option value="${d}">${esc(d)}</option>`).join('')}</select></label>
      <button type="button" class="kl-tum" data-m="mi" data-v="talimat">📋 ${T_('Takım ve rakip talimatları', 'Team and opposition orders')}</button>
      <div class="kl-olc"></div></div>
    <div class="kl-sek" role="tablist">${SK.map(([v, a, b]) => `<button type="button" role="tab" data-k="sekme" data-kv="${v}">${T_(a, b)}</button>`).join('')}</div>
    <div class="kl-ic"></div><div class="kl-lig"></div>`;
  /* telefonda ve dar pencerede panel yoktur: öneri çıktığında alt çubuğun üstünde görünür, 8 maç dakikası içinde cevaplanmazsa kapanır */
  const serit = document.createElement('div'); serit.className = 'yrd'; serit.hidden = true; serit.setAttribute('role', 'status'); mac.querySelector('.bot').prepend(serit); let seritId = null, seritDk = 0;
  const $ = s => el.querySelector(s), yaz = (s, h) => { if (imza[s] !== h) { imza[s] = h; $(s).innerHTML = h; } };

  const isaret = (X, p) => (X.yorgun === p ? `<span title="${T_('En yorgun', 'Most tired')}">😮‍💨</span> ` : '') + (X.etkisiz === p ? `<span title="${T_('En etkisiz', 'Least effective')}">📉</span> ` : '');
  const takimHtml = (X = dikkat(M, t)) => `<table><thead><tr><th>${T_('Gör.', 'Pos')}</th><th class="ad">${T_('Oyuncu', 'Player')}</th><th>${T_('Kond.', 'Cond.')}</th><th>${T_('Not', 'Rtg')}</th></tr></thead><tbody>${M.players.filter(p => p.team === t).sort((a, b) => (b.gk ? 1 : 0) - (a.gk ? 1 : 0) || a.bx - b.bx).map(p => {
    const k = Math.round(p.kond * 100), n = M.not(p);
    return `<tr data-k="oyuncu" data-kv="${p.o?.id ?? ''}" tabindex="0" title="${T_('Değiştirmek için tıkla', 'Click to substitute')}"><td><b>${p.i + 1}</b>${esc(p.gk ? 'KL' : p.rol)}</td><td class="ad">${p.sakat ? '🩹 ' : ''}${p.sari ? '🟨 ' : ''}${isaret(X, p)}${esc(p.ad)}</td><td><i class="kl-k ${k < 65 ? 'az' : k < 80 ? 'orta' : ''}" style="--k:${k}%"></i>${k}</td><td class="${n >= 7 ? 'iyi' : n < 6 ? 'kotu' : ''}">${n.toFixed(1)}</td></tr>`; }).join('')}</tbody></table>`;
  const sayiHtml = () => {
    const s = M.istat, tt = s.top[0] + s.top[1] || 1, pas = x => s.pas[x] ? Math.round(s.isabetliPas[x] / s.pas[x] * 100) : 0, f = [];
    f.push([T_('Topla oynama', 'Possession'), Math.round(s.top[t] / tt * 100), 100 - Math.round(s.top[t] / tt * 100), '%'], [T_('Şut', 'Shots'), s.sut[t], s.sut[r]], [T_('İsabetli şut', 'On target'), s.isabet[t], s.isabet[r]],
      [T_('Gol beklentisi', 'Expected goals'), s.xg[t].toFixed(2), s.xg[r].toFixed(2)], [T_('Kilit pas', 'Key passes'), s.kilit[t], s.kilit[r]], [T_('Pas isabeti', 'Pass accuracy'), pas(t), pas(r), '%'], [T_('Top kapma', 'Tackles won'), s.topKapma[t], s.topKapma[r]], [T_('Korner', 'Corners'), s.korner[t], s.korner[r]], [T_('Faul', 'Fouls'), s.faul[t], s.faul[r]], [T_('Sarı kart', 'Yellow cards'), s.sari[t], s.sari[r]]);
    return `<div class="kl-ad"><b>${esc(adlar[t])}</b><b>${esc(adlar[r])}</b></div>` + f.map(([a, x, y, b = '']) => { const z = +x + +y; return `<div class="kl-i"><div><b>${en ? x + b : b + x}</b><span>${a}</span><b>${en ? y + b : b + y}</b></div><i style="--a:${z ? (x / z * 100).toFixed(0) : 50}%;--c0:${renk[t]};--c1:${renk[r]}"></i></div>`; }).join('')
      + `<button type="button" class="kl-tum" data-m="mi">📈 ${T_('Şut haritası ve oyuncu istatistikleri', 'Shot map and player stats')}</button>`
      + `<p>${T_('Rakip dizilişi', 'Their formation')}: <b>${esc(M.dz[r])}</b></p>`;
  };
  const anlatimHtml = () => `<ol>${M.olaylar.filter(o => o.tur).slice(-40).reverse().map(o => `<li class="${esc(o.tur)}" style="--tk:${o.t === 0 || o.t === 1 ? renk[o.t] : 'transparent'}"><b>${o.dk}${o.ek ? '+' + o.ek : ''}'</b><span>${esc(o.metin)}</span></li>`).join('')}</ol>`;

  /* menajerin maç planı devreye girince 8 maç dakikası ekranda yazar; yardımcının önerisinden önce gelir */
  const planYeni = () => { const b = M.planBilgi?.[t]; return b && b !== planOk && !M.bitti && !M.penaltilar && Math.floor(M.clock / 60) - b.dk < 8 ? b : null; };
  const planYazi = b => `${T_('Maç planı devrede', 'Match plan in action')} · ${esc(en ? b.en : b.tr)}`, planDg = `<button type="button" data-k="plTamam">✔︎ ${T_('Tamam', 'OK')}</button><button type="button" data-k="plGeri">${T_('Geri al', 'Undo')}</button>`;
  const planCevap = geri => { const b = M.planBilgi?.[t]; if (!b) return; if (geri) { M.planGeri(t); degisti?.(); } else planOk = b; seritId = null; serit.hidden = true; guncelle(true); };
  const atla = id => { gec.set(id, Math.floor(M.clock / 60)); if (id.startsWith('kural:')) M.degSoruGec(t); };   // geçilen kural sorusu düşer, sıradaki kurala yer açar
  function oneriCiz() {
    const dk = Math.floor(M.clock / 60);
    { const b = planYeni(); if (b) { oneri = null; return yaz('.kl-on', `<div class="kl-b">🗒️ ${T_('Maç planı', 'Match plan')}</div><p>${planYazi(b)}</p><div class="kl-d">${planDg}</div>`); } }
    oneri = M.bitti ? null : oneriler(M, t).find(o => !gec.has(o.id) || dk - gec.get(o.id) >= 20) || null;   // geçilen öneri 20 dakika susar
    yaz('.kl-on', `<div class="kl-b">🧑‍🏫 ${T_('Yardımcı antrenör', 'Assistant coach')}</div><p>${oneri ? esc(en ? oneri.en : oneri.tr) : T_('Şimdilik değiştirecek bir şey görmüyorum.', 'Nothing I would change for now.')}</p>${oneri ? `<div class="kl-d"><button type="button" data-k="uygula" aria-keyshortcuts="Y" title="Y">✔︎ ${T_('Uygula', 'Do it')}</button><button type="button" data-k="gec" aria-keyshortcuts="N" title="N">${T_('Geç', 'Skip')}</button></div>` : ''}`);
  }
  function seritCiz() {
    const dk = Math.floor(M.clock / 60);
    if (acik || M.bitti || M.penaltilar || M.devreArasi || !M.clock) { serit.hidden = true; seritId = null; return; }
    { const b = planYeni(); if (b) { oneri = null; const id = 'plan:' + b.kural + b.dk; if (seritId !== id || serit.hidden) { seritId = id; seritDk = dk; serit.innerHTML = `<p><span aria-hidden="true">🗒️</span> ${planYazi(b)}</p><div>${planDg}</div>`; serit.hidden = false; } return; } if (seritId?.startsWith('plan:')) seritId = null; }
    if (seritId && dk - seritDk >= 8) { atla(seritId); seritId = null; }
    oneri = oneriler(M, t).find(o => !gec.has(o.id) || dk - gec.get(o.id) >= 20) || null;
    if (!oneri) { serit.hidden = true; seritId = null; return; }
    if (oneri.id === seritId && !serit.hidden) return;
    if (oneri.id !== seritId) { seritId = oneri.id; seritDk = dk; }
    serit.innerHTML = `<p><span aria-hidden="true">🧑‍🏫</span> ${esc(en ? oneri.en : oneri.tr)}</p><div><button type="button" data-k="uygula">✔︎ ${T_('Uygula', 'Do it')}</button><button type="button" data-k="gec">${T_('Geç', 'Skip')}</button></div>`; serit.hidden = false;
  }
  function olcCiz() {
    if (!son) return yaz('.kl-olc', T_('Talimatın maça etkisi burada ölçülür.', 'The effect of your instructions is measured here.'));
    const s = sonuclar(M, son, t);
    yaz('.kl-olc', `<b>${esc(sonAd)}</b> · ${s.dk < 1 ? T_('az önce', 'just now') : T_(`${s.dk} dakikadır`, `${s.dk} min ago`)}${s.dk >= 1 ? `<br>${s.top != null ? `${T_('Top', 'Ball')} ${en ? s.top + '%' : '%' + s.top} · ` : ''}${T_('Şut', 'Shots')} ${s.sut.join('-')} · ${T_('Gol', 'Goals')} ${s.gol.join('-')}` : ''}`);
  }
  function guncelle(zorla) {
    { const b = M.planBilgi?.[t]; if (b && b !== planOlc) { planOlc = b; son = olcum(M); sonAd = T_('Maç planı', 'Match plan'); degisti?.(); } }
    if (!acik) return seritCiz();
    const dk = Math.floor(M.clock / 60); if (!zorla && dk === dk0) return; dk0 = dk;
    for (const b of el.querySelectorAll('[data-k=zihniyet],[data-k=pres]')) { const on = M.T[t][b.dataset.k] === b.dataset.kv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    for (const b of el.querySelectorAll('[data-k=sekme]')) { const on = b.dataset.kv === sekme; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
    const sl = $('select'); if (document.activeElement !== sl && sl.value !== M.dz[t]) sl.value = M.dz[t];
    oneriCiz(); olcCiz();
    $('.kl-lig').hidden = sekme !== 'lig'; $('.kl-ic').hidden = sekme === 'lig';
    if (sekme !== 'lig') yaz('.kl-ic', sekme === 'takim' ? takimHtml() : sekme === 'sayi' ? sayiHtml() : anlatimHtml());
  }
  function ver(alan, v) {   // tek kaynak M.T: devre arası ekranı da talimatı buradan verir
    if (M.bitti || M.penaltilar) return;
    if (alan === 'ozel') { talimatVer(M.T[t], `ozel:${v}`); const p = M.players.find(p => p.o?.id === v.split(':')[0]); sonAd = T_(`${p?.ad ?? ''} yakından tutuluyor`, `Tight marking on ${p?.ad ?? ''}`); bilgi(`📣 ${sonAd}`); }
    else if (alan === 'dizilis') { if (!M.dizilisDegis(t, v)) return; sonAd = v; }
    else {
      if (M.T[t][alan] === v) return; M.T[t][alan] = v;
      const x = (alan === 'pres' ? PR : ZH).find(z => z[0] === v), a = en ? x[3] : x[2];
      sonAd = `${alan === 'pres' ? T_('Pres', 'Pressing') : T_('Zihniyet', 'Mentality')}: ${a}`; bilgi(`📣 ${sonAd}`);
    }
    son = olcum(M); guncelle(true); degisti?.();
  }
  const uygula = o => { const [a, x, y] = o.eylem; gec.set(o.id, Math.floor(M.clock / 60)); if (a === 'degistir') degisiklikAc(x, y); else ver(a, x); guncelle(true); };
  const cevap = (e, ust = {}) => { const o = oneri; if (!o || !cevapAcik({ ...ust, bitti: M.bitti, penalti: M.penaltilar, gizli: (acik ? el : serit).hidden })) return false; if (e) uygula(o); else { atla(o.id); guncelle(true); } return true; };
  serit.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k.startsWith('pl')) planCevap(b.dataset.k === 'plGeri'); else cevap(b.dataset.k === 'uygula'); });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.kv;
    if (k === 'zihniyet' || k === 'pres') ver(k, v);
    else if (k === 'sekme') { sekme = v; guncelle(true); }
    else if (k === 'plTamam' || k === 'plGeri') planCevap(k === 'plGeri');
    else if (k === 'uygula' && oneri) uygula(oneri);
    else if (k === 'gec' && oneri) { atla(oneri.id); guncelle(true); }
    else if (k === 'oyuncu') { const p = M.players.find(p => p.team === t && String(p.o?.id) === v); if (p) degisiklikAc(p, null); }
  });
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.k === 'oyuncu') { e.preventDefault(); e.target.click(); } });
  el.addEventListener('change', e => { if (e.target.dataset.k === 'dizilis') { ver('dizilis', e.target.value); e.target.blur(); } });
  /* pencere daralınca panel kapanır, puan tablosu maç ekranındaki yerine döner */
  function yerlestir() {
    const a = kulubeSigar(); if (a === acik) return; acik = a;
    el.hidden = !a; mac.classList.toggle('kulubeli', a);
    if (canli) (a ? $('.kl-lig') : mac).appendChild(canli);
    guncelle(true);
  }
  el.hidden = true; yerlestir();
  /* 📋 penceresinden verilen talimatın sonucu da burada ölçülür */
  const talimatOlc = () => { sonAd = T_('Yeni talimatlar', 'New orders'); son = olcum(M); guncelle(true); };
  return { guncelle, ver, yerlestir, talimatOlc, cevap, acik: () => acik };
}
