/* 🌱 Yedek takım ekranı: kadro, yedek ligi tablosu, son maçlar */
import { esc, tchip } from './parca.js';
import { T } from '../core/metin.js';
import { gunKisa } from '../core/takvim.js';
import { MEVKI, MEVKI_SIRA } from '../data/ozellikler.js';
import * as YT from '../core/yedek.js';
import { bizimMac } from '../core/sure.js';
import { kiraliklar, geriDurumu, durumYazi } from '../core/kiralik.js';

const mevkiEt = m => `<span class="mv g-${MEVKI[m]?.grup || 'O'}">${m}</span>`;
export function kiralikPanel(S) {
  const D = S.D, kar = S.kariyer, L = kiraliklar(D, kar); if (!L.length) return '';
  const R = { duzenli: 'iyi', yedek: 'kotu' }, kapali = L.map(x => geriDurumu(D, kar, x.o.id)).find(d => !d.ok && d.neden);
  return `<div class="pnl"><div class="cap" data-ceviri="yok">🔁 ${T('Kiradaki oyuncularımız', 'Our players on loan')} <span>${L.length}</span></div><div class="bd">${L.map(x => { const g = geriDurumu(D, kar, x.o.id);
    return `<div class="yd-m">${mevkiEt(x.o.mevki)}<span class="click" data-act="oyuncu" data-v="${x.o.id}"><b>${esc(x.o.soyad || x.o.ad)}</b> <span class="dim">${x.o.yas}</span></span>${x.K ? tchip(x.K) : ''}<span data-ceviri="yok">${x.K ? T(`${x.m}/${x.top} maç`, `${x.m}/${x.top} games`) + (x.g ? ` · ⚽ ${x.g}` : '') : ''}</span><span class="mrl ${R[x.durum] || ''}" data-ceviri="yok">${durumYazi(x.durum)}</span>${g.ok ? `<button class="btn kucuk" data-act="kirGeri" data-v="${x.o.id}" data-ceviri="yok">↩️ ${T('Geri çağır', 'Recall')}</button>` : ''}${g.uyari ? `<small class="yd-uy" data-ceviri="yok">⚠️ ${esc(g.uyari)}</small>` : ''}</div>`; }).join('')}
    <p class="dim kucuk-yazi" data-ceviri="yok">${T('Düzenli oynayan genç yazın daha çok gelişir.', 'Youngsters who play regularly improve more over the summer.')} ${kapali ? esc(kapali.neden) : ''}</p></div></div>`;
}
export function yedekEkran(S) {
  const D = S.D, kar = S.kariyer, Y = YT.yedekAl(kar);
  const bas = `<div class="ph" data-ceviri="yok"><h2>🌱 ${T('Yedek takım', 'Reserves')}</h2></div>`;
  if (!Y) return `${bas}<div class="pnl"><div class="bd dim" data-ceviri="yok">${T('Yedek takım Serbest Sezon\'da var. Challenge Modu\'nda kadrolar gerçek dünyadan gelir.', 'The reserves are part of the Free Season. In Challenge Mode the squads come from the real world.')}</div></div>`;
  const icinde = new Set(YT.yedekKadro(D, kar).map(o => o.id)), hz = YT.hazirGenc(D, kar), A = id => bizimMac(kar.sezon, D, id);
  const O = D.kulupler[kar.kulup].oyuncular.map(id => D.oyuncular[id]).filter(o => o?.oz).sort((a, b) => icinde.has(b.id) - icinde.has(a.id) || MEVKI_SIRA.indexOf(a.mevki) - MEVKI_SIRA.indexOf(b.mevki) || b.ca - a.ca);
  const satir = o => { const q = Y.n[o.id], ic = icinde.has(o.id);
    return `<tr><td>${mevkiEt(o.mevki)}</td><td class="click" data-act="oyuncu" data-v="${o.id}"><b>${esc(o.soyad || o.ad)}</b> <span class="dim">${o.yas}</span>${o.sakat ? ' 🩹' : ''}${hz?.id === o.id ? ` <span class="mrl iyi" data-ceviri="yok">${T('Hazır', 'Ready')}</span>` : ''}</td><td class="c">${A(o.id)}</td><td class="c">${q?.m || 0}</td><td class="c">${q?.g || 0}</td><td class="c">${YT.notu(q)?.toFixed(1) ?? '—'}</td><td class="r"><button class="sp ${ic ? 'on' : ''}" data-act="ydSec" data-v="${o.id}" aria-pressed="${ic}" data-ceviri="yok">${ic ? `✓ ${T('Yedek', 'Res.')}` : T('Seç', 'Pick')}</button></td></tr>`; };
  const tb = YT.yedekTablo(D, kar), son = Y.R.map(m => { const c = m.s[0] > m.s[1] ? 'G' : m.s[0] < m.s[1] ? 'M' : 'B'; return `<div class="yd-m"><span class="dim" data-ceviri="yok">${gunKisa(m.g)}</span><i class="fm ${c}" data-ceviri="yok">${T(c, { G: 'W', B: 'D', M: 'L' }[c])}</i><b>${m.s[0]} - ${m.s[1]}</b>${tchip(D.kulupler[m.rak])}<span class="dim" data-ceviri="yok">${m.ev ? T('ev', 'home') : T('dep.', 'away')}</span>${m.gol.length ? `<small>⚽ ${m.gol.map(id => esc(D.oyuncular[id]?.soyad || '')).filter(Boolean).join(', ')}</small>` : ''}</div>`; }).join('');
  return `${bas}
  <div class="pnl"><div class="cap" data-ceviri="yok">👕 ${T('Kadro', 'Squad')} <span class="row"><button class="sp ${Y.oto ? 'on' : ''}" data-act="ydOto" data-v="1" aria-pressed="${Y.oto}">${T('Otomatik', 'Automatic')}</button><button class="sp ${Y.oto ? '' : 'on'}" data-act="ydOto" data-v="0" aria-pressed="${!Y.oto}">${T('Ben seçerim', 'I choose')}</button></span></div>
    <div class="bd dim" data-ceviri="yok">${T('Yedek takım pazartesileri oynar. O hafta A takımda oynayan yedekte çıkmaz. Yedekte oynayan genç süre almış sayılır ve gelişimi sürer; tecrübeli oyuncu yedekte oynamaktan hoşlanmaz.', 'The reserves play on Mondays. Anyone used by the first team that week is rested. Youngsters who play here get match time and keep developing; experienced players do not enjoy it.')}${icinde.size < 11 ? ` <b>${T('Kadro eksik: en az 11 oyuncu seç.', 'Short squad: pick at least 11 players.')}</b>` : ''}</div>
    <div class="tw"><table class="lt yd-k"><thead><tr data-ceviri="yok"><th></th><th>${T('Oyuncu', 'Player')}</th><th class="c">${T('A maç', '1st team')}</th><th class="c">${T('Yedek', 'Res.')}</th><th class="c">${T('Gol', 'Goals')}</th><th class="c">${T('Not', 'Rating')}</th><th></th></tr></thead><tbody>${O.map(satir).join('')}</tbody></table></div></div>
  ${kiralikPanel(S)}
  <div class="grid g2"><div class="pnl"><div class="cap" data-ceviri="yok">🏆 ${T('Yedek ligi', 'Reserve league')}</div><div class="tw"><table class="lt"><thead><tr data-ceviri="yok"><th class="c">#</th><th>${T('Takım', 'Team')}</th><th class="c">${T('O', 'P')}</th><th class="c">${T('Av', 'GD')}</th><th class="c">${T('P', 'Pts')}</th></tr></thead><tbody>${tb.map(t => `<tr class="${t.id === kar.kulup ? 'me' : ''}"><td class="c">${t.sira}</td><td>${tchip(D.kulupler[t.id])}</td><td class="c">${t.o}</td><td class="c">${t.a - t.y > 0 ? '+' : ''}${t.a - t.y}</td><td class="c"><b>${t.p}</b></td></tr>`).join('')}</tbody></table></div></div>
    <div class="pnl"><div class="cap" data-ceviri="yok">📅 ${T('Son maçlar', 'Recent matches')}</div><div class="bd">${son || `<span class="dim" data-ceviri="yok">${T('Yedek ligi, ilk lig maçımızdan sonraki pazartesi başlar.', 'The reserve league starts on the Monday after our first league match.')}</span>`}</div></div></div>`;
}
