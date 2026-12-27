/* Maç içi talimatlar: zihniyet, pres, takım talimatları ve rakip oyunculara özel talimat. Maç penceresinin 📋 Talimat sekmesi.
   Düğmeler M.T[t] üstünde çalışır; seçim yalnız bu maç için geçerlidir (kalıcı taktik Taktik ekranındadır). */
import { OYUN, OZEL, oyunAyarla, ozelAyarla } from '../core/taktik.js';
import { C } from '../core/metin.js';
const ZH = [['savunma', 'Savunma', 'Defend'], ['dengeli', 'Dengeli', 'Balanced'], ['hucum', 'Hücum', 'Attack']], PR = [['dusuk', 'Düşük', 'Low'], ['orta', 'Orta', 'Medium'], ['yuksek', 'Yüksek', 'High']];

export function talimatHtml({ M, t, en, esc }) {
  const L = (a, b) => en ? b : a, T = M.T[t], S = ['KL', 'SĞB', 'STP', 'SLB', 'DOS', 'MOS', 'SĞO', 'SLO', 'OOS', 'SĞK', 'SLK', 'SF'];
  const dg = (v, ad, on, tt = '') => `<button type="button" class="mbtn ${on ? 'on' : ''}" data-m="miTal" data-v="${v}" aria-pressed="${on}"${tt ? ` title="${tt}"` : ''}>${ad}</button>`;
  const satir = (ad, b, not = '') => `<div class="mt-s"><span>${ad}</span><div>${b}</div>${not ? `<small>${not}</small>` : ''}</div>`;
  const takim = satir(L('Zihniyet', 'Mentality'), ZH.map(([v, a, b]) => dg('zihniyet:' + v, L(a, b), T.zihniyet === v)).join(''))
    + satir(L('Pres', 'Pressing'), PR.map(([v, a, b]) => dg('pres:' + v, L(a, b), T.pres === v)).join(''))
    + OYUN.map(([k, a, b, s, se, n, ne]) => { const v = T.oyun?.[k] || 0; return satir(L(a, b), (en ? se : s).map((x, i) => dg(`oyun:${k}:${i - 1}`, x, v === i - 1)).join(''), v ? (en ? ne : n)[v + 1] : ''); }).join('');
  const rakip = M.players.filter(p => p.team !== t && !p.gk && p.o).sort((a, b) => S.indexOf(b.rol) - S.indexOf(a.rol)).map(p => { const z = T.ozel?.[p.o.id] || {};
    return `<div class="mt-r"><span><i>${esc(en ? C(p.rol) : p.rol)}</i>${esc(p.ad)}${p.sari ? ' 🟨' : ''} <small>${M.not(p).toFixed(1)}</small></span><div>${OZEL.map(([k, i, a, b]) => dg(`ozel:${p.o.id}:${k}`, `${i}<em>${L(a, b)}</em>`, !!z[k], L(a, b))).join('')}</div></div>`; }).join('');
  return `<div class="mt" data-ceviri="yok"><div>${takim}</div><div><h4>${L('Rakibe özel', 'Opposition instructions')}</h4>${rakip}<p class="mi-not">${OZEL.map(([, i, a, b]) => `${i} ${L(a, b)}`).join(' · ')}</p></div></div>
    <p class="mi-not">${L('Buradaki seçimler yalnız bu maç için geçerlidir. Kalıcı taktiğin Taktik ekranında durur.', 'Choices here apply to this match only. Your permanent tactics are on the Tactics screen.')}</p>`;
}
/* true: bir şey değişti */
export function talimatVer(T, v) {
  const [a, k, d] = v.split(':');
  if (a === 'oyun') T.oyun = oyunAyarla(T, k, +d).oyun; else if (a === 'ozel') T.ozel = ozelAyarla(T, k, d).ozel; else if (T[a] === k) return false; else T[a] = k;
  return true;
}
