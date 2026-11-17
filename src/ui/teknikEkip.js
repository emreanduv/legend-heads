/* 👥 Teknik ekip: baş isimler + altlarındaki ekip (scout ağı ve pazarları, ek kondisyoner/fizyo/antrenör).
   Asgari ekibi kulüp kurar; teknik direktör scoutun pazarını değiştirir, ek eleman ister, kendi istediğini gönderebilir. */
import { esc } from './parca.js';
import { T, paraYazi } from '../core/metin.js';
import { personelHazirla, ROLLER } from '../core/ekip.js';
import { UYE, ODAK, uyeler, asgari, odakAdi } from '../core/teknikEkip.js';
import * as ML from '../core/milli.js';
import * as MT from '../core/millitakim.js';

export function teknikEkipEkran(S, UI) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], P = personelHazirla(D, K), U = uyeler(K), A = asgari(K);
  const F = UI.teF ||= { rol: 'scout', tur: 'genc', hedef: '' };
  const ligler = Object.values(D.ligler).filter(l => l.kod !== 'yd').map(l => [l.kod, l.ad]).sort((a, b) => a[1].localeCompare(b[1], 'tr'));
  const ulkeler = Object.entries(ML.ulkeler(D)).filter(([, L]) => L.length >= 11).map(([u]) => [u, MT.ulkeAd(u)]).sort((a, b) => a[1].localeCompare(b[1], 'tr'));
  const sec = (attr, ad, v, opts) => `<select ${attr}="${ad}">${opts.map(([k, t]) => `<option value="${esc(k)}" ${String(v ?? '') === String(k) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const odakSecenek = [...ligler.map(([k, a]) => [`lig:${k}`, `🏆 ${a}`]), ...ligler.map(([k, a]) => [`genc:${k}`, `🌱 ${a} · ${T('gençler', 'youngsters')}`]), ...ulkeler.map(([k, a]) => [`ulke:${k}`, `🌍 ${a}`])];
  const bas = Object.keys(ROLLER).map(rol => { const x = P[rol], R = ROLLER[rol]; return `<tr><td>${R.ikon} <b>${esc(x.ad)}</b><div class="dim kucuk-yazi">${esc(R.ad)}</div></td><td class="c"><b>${x.puan}</b></td></tr>`; }).join('');
  const grup = rol => {
    const L = U.filter(u => u.rol === rol); if (!L.length && !A[rol]) return '';
    return `<div class="cap">${UYE[rol].ikon} ${UYE[rol].ad()} <span>${L.length} · ${T('asgari', 'minimum')} ${A[rol]}</span></div>
      <div class="tw"><table class="lt"><tbody>${L.map(u => `<tr><td><b>${esc(u.ad)}</b> <span class="dim gizle-tel">${u.yas} · ${u.kim === 'menajer' ? T('senin isteğin', 'your request') : T('kulüp', 'club')}</span>${rol === 'scout' ? `<div>${sec('data-teo', u.id, u.odak ? `${u.odak.tur}:${u.odak.hedef}` : '', odakSecenek)}</div>` : ''}</td>
        <td class="c"><b>${u.puan}</b></td><td class="r gizle-tel">${paraYazi(u.maas)}${T('/hf', '/wk')}</td>
        <td class="r">${u.kim === 'menajer' || L.length > A[rol] ? `<button class="btn kucuk" data-act="teCikar" data-v="${esc(u.id)}" title="${T('Yollarını ayır', 'Let go')}">✖</button>` : ''}</td></tr>`).join('') || `<tr><td class="dim">${T('yok', 'none')}</td></tr>`}</tbody></table></div>`;
  };
  const istekHedef = F.rol === 'scout' ? `<label>${T('Pazar', 'Market')}${sec('data-tef', 'odak', F.odak || '', [['', T('seç…', 'choose…')], ...odakSecenek])}</label>` : '';
  const ust = `<div class="ph"><h2>👥 ${T('Teknik ekip', 'Backroom staff')}</h2><span class="r">${esc(K.ad)}</span></div>
    ${UI.bildirim ? `<div class="bildirim">${esc(UI.bildirim)}</div>` : ''}
    <p class="dim kucuk-yazi">${T('Asgari ekibi başkan, yönetim ve sportif direktör kurar; scoutları pazarlara SD dağıtır. İnce işçilik sende: bir scoutun pazarını değiştir, gerek görürsen ek eleman iste. Ek kondisyoner, fizyoterapist ya da antrenör o alanı güçlendirir (en çok +2). Her scout her pazartesi kendi pazarından rapor yazar.', 'The chairman, board and director of football set up the minimum staff, and the DoF assigns scouts to markets. The fine-tuning is yours: change a scout\'s market or ask for extra staff. An extra fitness coach, physio or coach strengthens that area (up to +2). Every scout files reports from his market each Monday.')}</p>`;
  UI.bildirim = null;
  return `${ust}
    <div class="pnl"><div class="cap">🧭 ${T('Baş isimler', 'Heads of department')}</div><div class="tw"><table class="lt"><tbody>${bas}</tbody></table></div></div>
    <div class="pnl">${['scout', 'kondisyoner', 'fizyo', 'antrenor'].map(grup).join('')}</div>
    <div class="pnl"><div class="cap">➕ ${T('Ek eleman iste', 'Request extra staff')}</div><div class="bd"><div class="ara-f">
      <label>${T('Görev', 'Role')}${sec('data-tef', 'rol', F.rol, Object.keys(UYE).map(r => [r, `${UYE[r].ikon} ${UYE[r].ad()}`]))}</label>${istekHedef}</div>
      <button class="btn pri" data-act="teIste">${T('Yönetime götür', 'Take it to the board')}</button>
      <div class="dim kucuk-yazi">${T('Yönetim bütçeye (yıllık maaş transfer bütçesinden düşer), kulübün büyüklüğüne ve sana güvenine bakar.', 'The board looks at the budget (the annual wage comes out of the transfer budget), the club\'s size and its confidence in you.')}</div></div></div>`;
}
