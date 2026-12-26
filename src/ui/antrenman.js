/* Kişisel antrenman: Antrenman ekranındaki oyuncu tablosu ve oyuncu sayfasındaki panel */
import { esc } from './parca.js';
import { MEVKI, MEVKI_SIRA, OZ_AD } from '../data/ozellikler.js';
import { T, C } from '../core/metin.js';
import * as SZ from '../core/sezon.js';
import { alisAl, alYazi, ogretilebilir, alisYuzde } from '../core/aliskanlik.js';
import { PROGRAM, YOGUN, yazi, programlar, yeniMevkiler, progAl, ilerleme, sonDegisim, durum, gelisimAcik, OZ_EN } from '../core/gelisim.js';

const ozAd = k => T(OZ_AD[k], OZ_EN[k]);
export const okYazi = d => ` <i class="gel-ok ${d > 0 ? 'art' : 'dus'}" title="${T('Son iki ayda', 'Last two months')}: ${d > 0 ? '+' : ''}${d}">${d > 0 ? '▲' : '▼'}${Math.abs(d) > 1 ? Math.abs(d) : ''}</i>`;
const secim = o => { const p = progAl(o), M = yeniMevkiler(o);
  return `<select class="ka-sec" data-prog="${o.id}" data-ceviri="yok" aria-label="${T('Antrenman programı', 'Training programme')}: ${esc(o.soyad)}"><option value="oto" ${!p.m && p.otoO ? 'selected' : ''}>🧑‍🏫 ${T('Otomatik', 'Automatic')}${!p.m && p.otoO ? `: ${yazi(PROGRAM[p.o])}` : ''}</option>${programlar(o).map(k => `<option value="${k}" ${!p.m && !p.otoO && p.o === k ? 'selected' : ''}>${PROGRAM[k].ikon} ${yazi(PROGRAM[k])}</option>`).join('')}${M.length ? `<optgroup label="${T('Yeni mevki öğret', 'Teach a new position')}">${M.map(m => `<option value="mevki:${m}" ${p.m === m ? 'selected' : ''}>🔁 ${C(MEVKI[m].ad)}</option>`).join('')}</optgroup>` : ''}</select>`; };
const yogun = o => { const p = progAl(o); return `<span class="ka-yog" data-ceviri="yok"><button class="sp ${p.otoY ? 'on' : ''}" data-act="progY" data-v="${o.id}:oto" aria-pressed="${p.otoY}">${T('Otomatik', 'Auto')}</button>${Object.entries(YOGUN).map(([k, y]) => `<button class="sp ${p.y !== k ? '' : p.otoY ? 'sc' : 'on'}" data-act="progY" data-v="${o.id}:${k}" aria-pressed="${!p.otoY && p.y === k}"${p.otoY && p.y === k ? ` title="${T('Yardımcının seçtiği', 'Chosen by your assistant')}"` : ''}>${yazi(y)}</button>`).join('')}</span>`; };
const cubuk = o => { const p = progAl(o), x = p.m ? { ad: C(MEVKI[p.m].ad), yuzde: Math.round(o.mp || 0) } : (i => i && { ad: ozAd(i.k), yuzde: i.yuzde })(ilerleme(o));
  return x ? `<span class="ka-il"><small>${esc(x.ad)}</small><span class="trk"><i style="width:${x.yuzde}%"></i></span></span>` : `<span class="dim">—</span>`; };
const oranAl = (S, o) => { const L = SZ.benimMaclar(S.kariyer.sezon).filter(m => m.s && m.benim).length; return L ? Math.min(1, (S.kariyer.sezon.mac?.[o.id] || 0) / L) : 0.5; };
const degisen = (o, gun) => Object.entries(sonDegisim(o, gun)).map(([k, d]) => `<span class="ka-d ${d > 0 ? 'art' : 'dus'}">${d > 0 ? '▲' : '▼'} ${ozAd(k)}</span>`).join(' ');

export function kisiselAntrenman(S) {
  const kar = S.kariyer, D = S.D, K = D.kulupler[kar.kulup];
  if (!gelisimAcik(kar)) return kar?.sezon?.tur === 'challenge' ? `<div class="pnl"><div class="bd dim">${T('Kişisel antrenman programları Serbest Sezon\'da var. Challenge Modu\'nda kadrolar gerçek dünyadan gelir.', 'Individual training programmes are part of the Free Season. In Challenge Mode the squads come from the real world.')}</div></div>` : '';
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o?.oz).sort((a, b) => MEVKI_SIRA.indexOf(a.mevki) - MEVKI_SIRA.indexOf(b.mevki) || b.ca - a.ca);
  return `<div class="pnl ka"><div class="cap">👤 ${T('Kişisel programlar', 'Individual programmes')}<span><button class="btn kucuk" data-act="progOto">🧑‍🏫 ${T('Hepsi otomatik', 'Set all to automatic')}</button></span></div>
    <div class="bd ka-not">${T('Program, hangi özelliğin gelişeceğini belirler. Ağır çalışma daha hızlı geliştirir ama yorar, sakatlık riskini artırır ve az profesyonel oyuncuların moralini bozar.', 'The programme decides which attributes improve. Heavy work brings faster progress, but it tires players, raises injury risk and upsets less professional ones.')}</div>
    <table class="ka-t"><thead><tr><th>${T('Oyuncu', 'Player')}</th><th>${T('Durum', 'Status')}</th><th>${T('Program', 'Programme')}</th><th>${T('Yoğunluk', 'Intensity')}</th><th>${T('Sıradaki', 'Next up')}</th><th>${T('Son iki ay', 'Last two months')}</th></tr></thead><tbody>${O.map(o => { const [r, y] = durum(o, K, oranAl(S, o));
      return `<tr><td class="ka-ad click" data-act="oyuncu" data-v="${o.id}"><b>${esc(o.soyad)}</b> <span class="dim">${C(o.mevki)} · ${o.yas}</span></td><td class="ka-du">${o.sakat ? `<span class="mrl kotu">🩹 ${T('Sakat', 'Injured')}</span>` : `<span class="mrl ${r}">${y}</span>`}<span class="dim"> ${T(`%${o.kondisyon ?? 100}`, `${o.kondisyon ?? 100}%`)}</span></td><td class="ka-p">${secim(o)}</td><td class="ka-y">${yogun(o)}</td><td class="ka-i">${cubuk(o)}</td><td class="ka-s">${degisen(o, kar.gun) || '<span class="dim">—</span>'}</td></tr>`; }).join('')}</tbody></table></div>`;
}
/* alışkanlıklar: elindekiler, çalışılan ve öğretilebilecekler */
const alisSatir = o => { if (o.mevki === 'KL') return ''; const L = alisAl(o), Y = ogretilebilir(o), a = o.alo, sil = a?.k[0] === '-';
  return `<div class="ka-al" data-ceviri="yok"><b>${T('Alışkanlıklar', 'Habits')}</b> <span>${L.map(alYazi).join(' · ') || T('Belirgin bir alışkanlığı yok', 'No particular habits')}</span>
    <select class="ka-sec" data-alis="${o.id}" aria-label="${T('Alışkanlık çalışması', 'Habit training')}: ${esc(o.soyad)}"><option value="">${T('Alışkanlık çalışması yok', 'No habit training')}</option>${Y.length || a && !sil ? `<optgroup label="${T('Öğret', 'Teach')}">${(a && !sil && !Y.includes(a.k) ? [a.k, ...Y] : Y).map(k => `<option value="${k}" ${a?.k === k ? 'selected' : ''}>${alYazi(k)}</option>`).join('')}</optgroup>` : ''}${L.length ? `<optgroup label="${T('Bıraktır', 'Unlearn')}">${L.map(k => `<option value="-${k}" ${a?.k === '-' + k ? 'selected' : ''}>${T('Bıraksın', 'Stop')}: ${alYazi(k)}</option>`).join('')}</optgroup>` : ''}</select>
    ${a ? `<span class="ka-il"><small>${T('Çalışma', 'Progress')} ${T(`%${alisYuzde(o)}`, `${alisYuzde(o)}%`)}</small><span class="trk"><i style="width:${alisYuzde(o)}%"></i></span></span>` : ''}</div>`; };
export function programPaneli(S, o) {
  const kar = S.kariyer; if (!gelisimAcik(kar) || o.kulup !== kar.kulup || !o.oz) return '';
  const [r, y] = durum(o, S.D.kulupler[kar.kulup], oranAl(S, o)), d = degisen(o, kar.gun);
  return `<div class="pnl ka-o"><div class="cap">🏋️ ${T('Kişisel antrenman', 'Individual training')} <span><b class="mrl ${r}">${y}</b></span></div><div class="bd"><div class="row">${secim(o)}${yogun(o)}</div><div class="ka-alt">${cubuk(o)}${d ? `<span>${d}</span>` : ''}</div>${alisSatir(o)}</div></div>`;
}
