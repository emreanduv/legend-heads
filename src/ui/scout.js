/* 🔭 Scout merkezi: raporlar (süzgeçli, sezon seçmeli, toplam), sezonlara göre özet + toplam, scout görevleri. */
import { esc, tchip, para } from './parca.js';
import { MEVKI, MEVKI_SIRA } from '../data/ozellikler.js';
import { T } from '../core/metin.js';
import { ONERI } from '../core/muzakere.js';
import * as SC from '../core/scout.js';
import * as ML from '../core/milli.js';
import * as MT from '../core/millitakim.js';

const yz = v => `<span class="sc-y">${'★'.repeat(Math.floor(v))}${v % 1 ? '½' : ''}<i>${'☆'.repeat(5 - Math.ceil(v))}</i></span>`;
const tarih = g => g ? g.slice(5).split('-').reverse().join('.') + '.' + g.slice(2, 4) : '';
const sezonAd = s => `${s}-${String(s + 1).slice(-2)}`;
const sekme = (UI, k, ad) => `<button class="sp ${(UI.scSekme || 'rapor') === k ? 'on' : ''}" data-act="scSekme" data-v="${k}">${ad}</button>`;

export function scoutEkran(S, UI) {
  const kar = S.kariyer;
  if (!kar || kar.issiz) return `<div class="pnl"><div class="bd dim">${T('Scout merkezi bir kulübü yönetirken açılır.', 'The scouting centre opens while you manage a club.')}</div></div>`;
  const L = SC.raporlar(kar), sek = UI.scSekme || 'rapor';
  const ust = `<div class="ph"><h2>🔭 ${T('Scout merkezi', 'Scouting centre')}</h2><span class="r">${L.length} ${T('rapor', 'reports')} · ${SC.gorevler(kar).length}/${SC.gorevSiniri(S)} ${T('görev', 'assignments')}</span></div>
  ${UI.bildirim ? `<div class="bildirim">${esc(UI.bildirim)}</div>` : ''}
  <div class="row pills cm-sek">${sekme(UI, 'rapor', T('📋 Raporlar', '📋 Reports'))}${sekme(UI, 'sezon', T('📅 Sezonlara göre', '📅 By season'))}${sekme(UI, 'gorev', T('🧭 Görevler', '🧭 Assignments'))}</div>`;
  UI.bildirim = null;
  if (sek === 'sezon') return ust + sezonSekme(S);
  if (sek === 'gorev') return ust + gorevSekme(S, UI);
  return ust + raporSekme(S, UI, L);
}

function raporSekme(S, UI, L) {
  const D = S.D, F = UI.scF ||= {};
  const sezonlar = [...new Set(L.map(r => r.sezon))].sort((a, b) => b - a);
  let X = L.slice();
  if (F.sezon) X = X.filter(r => r.sezon === +F.sezon);
  if (F.oneri) X = X.filter(r => r.oneri === F.oneri);
  if (F.mv) X = X.filter(r => MEVKI[r.mevki]?.grup === F.mv || (F.mv === 'K' && r.mevki === 'KL'));
  if (F.kaynak) X = X.filter(r => r.kaynak === F.kaynak);
  if (F.genc) X = X.filter(r => r.yas <= 21);
  const sir = { tarih: (a, b) => b.gun.localeCompare(a.gun), pot: (a, b) => b.ps - a.ps || b.ys - a.ys, mevcut: (a, b) => b.ys - a.ys || b.ps - a.ps, deger: (a, b) => b.deger - a.deger }[F.sira || 'tarih'];
  X.sort(sir);
  const n = UI.scN || 60, G = X.slice(0, n);
  const sec = (ad, v, opts) => `<select data-scf="${ad}">${opts.map(([k, t]) => `<option value="${k}" ${String(v ?? '') === String(k) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const satir = r => {
    const o = D.oyuncular[r.pid], Ks = o?.kulup ? D.kulupler[o.kulup] : null, degisti = o && o.kulup !== r.kid;
    return `<tr class="click" data-act="oyuncu" data-v="${r.pid}"><td class="dim">${tarih(r.gun)}</td><td class="ad">${MT.ulkeBayrak(r.uy)} <b>${esc(r.ad)}</b> <span class="dim kucuk-yazi">${r.yas} · ${MEVKI[r.mevki]?.kisa || r.mevki}</span><div class="dim kucuk-yazi">${esc(r.kad || T('serbest', 'free agent'))}${degisti ? ` → <b>${Ks ? esc(Ks.ad) : T('serbest', 'free')}</b>` : ''}</div></td>
      <td class="c">${yz(r.ys)}<br>${yz(r.ps)}</td><td class="c">${ONERI[r.oneri][0]}</td><td class="r">${para(r.deger)}${o && Math.abs(o.deger - r.deger) > r.deger * 0.15 ? `<div class="kucuk-yazi ${o.deger > r.deger ? 'yesil' : 'kirmizi'}">${T('şimdi', 'now')} ${para(o.deger)}</div>` : ''}</td></tr>`;
  };
  return `<div class="pnl"><div class="bd">
    <div class="ara-f">
      <label>${T('Sezon', 'Season')}${sec('sezon', F.sezon, [['', T('Tüm sezonlar (toplam)', 'All seasons (total)')], ...sezonlar.map(s => [s, sezonAd(s)])])}</label>
      <label>${T('Öneri', 'Recommendation')}${sec('oneri', F.oneri, [['', T('Hepsi', 'All')], ['imza', `✅ ${ONERI.imza[1]}`], ['izle', `👀 ${ONERI.izle[1]}`], ['unut', `✖️ ${ONERI.unut[1]}`]])}</label>
      <label>${T('Mevki', 'Position')}${sec('mv', F.mv, [['', T('Hepsi', 'All')], ['K', T('Kaleci', 'Goalkeeper')], ['D', T('Savunma', 'Defence')], ['O', T('Orta saha', 'Midfield')], ['F', T('Hücum', 'Attack')]])}</label>
      <label>${T('Kaynak', 'Source')}${sec('kaynak', F.kaynak, [['', T('Hepsi', 'All')], ['gorev', T('Görevler', 'Assignments')], ['ag', T('Scout ağı', 'Scouting network')], ['istek', T('İstediğim gözlemler', 'My requests')], ['kesif', T('Genç keşfi', 'Youth discovery')]])}</label>
      <label>${T('Sırala', 'Sort by')}${sec('sira', F.sira, [['tarih', T('Tarih', 'Date')], ['pot', T('Potansiyel', 'Potential')], ['mevcut', T('Mevcut', 'Current')], ['deger', T('Değer', 'Value')]])}</label>
    </div>
    <label class="ara-c"><input type="checkbox" data-scf="genc" ${F.genc ? 'checked' : ''}> ${T('Yalnız 21 yaş ve altı', 'Under-21s only')}</label>
    <div class="dim kucuk-yazi">${X.length} ${T('rapor', 'reports')} · ★ ${T('üst satır mevcut, alt satır potansiyel; kadromuzdaki o mevkinin en iyisine göre', 'top row current, bottom row potential, relative to our best in that position')}</div>
  </div>
  ${L.length ? `<div class="tw"><table class="lt sc-tb"><tbody>${G.map(satir).join('')}</tbody></table></div>${X.length > n ? `<div class="bd"><button class="btn" data-act="scDaha">${T(`${Math.min(60, X.length - n)} rapor daha`, `${Math.min(60, X.length - n)} more`)}</button></div>` : ''}`
    : `<div class="bd dim">${T('Henüz rapor yok. Görevler sekmesinden scout gönder ya da bir oyuncunun kartından gözlem iste.', 'No reports yet. Send scouts from the Assignments tab or request a report from a player profile.')}</div>`}</div>`;
}

function sezonSekme(S) {
  const { Z, top } = SC.sezonOzet(S);
  if (!Z.length) return `<div class="pnl"><div class="bd dim">${T('Henüz rapor yok.', 'No reports yet.')}</div></div>`;
  const s = (z, ad) => `<tr><td><b>${ad}</b></td><td class="c">${z.n}</td><td class="c">${z.imza}</td><td class="c">${z.izle}</td><td class="c">${z.unut}</td><td class="c">${z.bize}</td><td class="c">${z.gelisen}</td></tr>`;
  return `<div class="pnl"><div class="cap">📅 ${T('Sezon sezon ve toplam', 'Season by season and total')}</div><div class="tw"><table class="lt"><thead><tr><th>${T('Sezon', 'Season')}</th><th class="c">${T('Rapor', 'Reports')}</th><th class="c">✅</th><th class="c">👀</th><th class="c">✖️</th><th class="c" title="${T('Sonradan kulübümüze gelen', 'Later joined us')}">🏠</th><th class="c" title="${T('Değeri 1,5 katına çıkan gençler', 'Youngsters whose value rose 50%+')}">📈</th></tr></thead><tbody>
    ${Z.map(z => s(z, sezonAd(z.sezon))).join('')}${Z.length > 1 ? s(top, T('Toplam', 'Total')) : ''}</tbody></table></div>
    <div class="bd dim kucuk-yazi">🏠 ${T('raporu yazılıp sonradan kulübümüze gelen', 'reported and later signed by us')} · 📈 ${T('scoutun yüksek potansiyel dediği ve değeri en az 1,5 katına çıkan gençler (scoutun isabeti)', 'youngsters rated high-potential whose value has since risen 50%+ (scout accuracy)')}</div></div>
  ${Z.map(z => `<div class="pnl"><div class="cap">⭐ ${sezonAd(z.sezon)} · ${T('en umut veren', 'most promising')}</div><div class="bd">${z.enIyi.map(r => `<div class="click" data-act="oyuncu" data-v="${r.pid}">${MT.ulkeBayrak(r.uy)} <b>${esc(r.ad)}</b> <span class="dim">${r.yas} · ${MEVKI[r.mevki]?.kisa || r.mevki} · ${esc(r.kad)}</span> ${yz(r.ps)}</div>`).join('')}</div></div>`).join('')}`;
}

function gorevSekme(S, UI) {
  const D = S.D, kar = S.kariyer, G = UI.scG ||= { tur: 'genc', ay: 2 };
  const ulkeler = Object.entries(ML.ulkeler(D)).filter(([, L]) => L.length >= 11).map(([u]) => u).sort((a, b) => MT.ulkeAd(a).localeCompare(MT.ulkeAd(b), 'tr'));
  const hedefSec = G.tur === 'ulke' ? ulkeler.map(u => [u, MT.ulkeAd(u)]) : G.tur === 'lig' ? Object.values(D.ligler).map(l => [l.kod, l.ad]) : G.tur === 'mevki' ? MEVKI_SIRA.map(m => [m, MEVKI[m].ad]) : null;
  const sec = (ad, v, opts) => `<select data-scg="${ad}">${opts.map(([k, t]) => `<option value="${k}" ${String(v ?? '') === String(k) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const aktif = SC.gorevler(kar), bitmis = (kar.scoutGorev || []).filter(g => g.bitti).slice(-8).reverse();
  return `<div class="pnl"><div class="cap">🧭 ${T('Yeni görev', 'New assignment')} <span>${aktif.length}/${SC.gorevSiniri(S)}</span></div><div class="bd">
    <div class="ara-f">
      <label>${T('Görev', 'Assignment')}${sec('tur', G.tur, Object.entries(SC.GOREV_TUR).map(([k, [ad, i]]) => [k, `${i} ${ad}`]))}</label>
      ${hedefSec ? `<label>${T('Hedef', 'Target')}${sec('hedef', G.hedef, [['', T('seç…', 'choose…')], ...hedefSec])}</label>` : ''}
      <label>${T('Süre', 'Duration')}${sec('ay', G.ay, [[1, T('1 ay', '1 month')], [2, T('2 ay', '2 months')], [3, T('3 ay', '3 months')]])}</label>
    </div>
    <button class="btn pri" data-act="scGorevVer" ${aktif.length >= SC.gorevSiniri(S) ? 'disabled' : ''}>🔭 ${T('Scout gönder', 'Send scouts')}</button>
    <div class="dim kucuk-yazi">${T('Her pazartesi 2–4 rapor gelir (scout ağı güçlendikçe artar). Raporlanan oyuncunun bütün özellikleri kartında görünür.', 'Every Monday 2–4 reports arrive (more with a stronger network). Reported players\' full attributes become visible.')}</div>
  </div></div>
  <div class="pnl"><div class="cap">▶️ ${T('Yürüyen görevler', 'Active assignments')}</div><div class="bd">${aktif.length ? aktif.map(g => `<div class="bek"><div><b>${esc(SC.gorevAdi(S, g))}</b><div class="dim">${tarih(g.bas)} – ${tarih(g.son)} · ${g.rapor} ${T('rapor', 'reports')}</div></div><div class="row"><button class="btn kucuk" data-act="scGorevBitir" data-v="${g.id}">⏹ ${T('Bitir', 'End')}</button></div></div>`).join('') : `<div class="dim">${T('Yürüyen görev yok.', 'No active assignments.')}</div>`}</div></div>
  ${bitmis.length ? `<div class="pnl"><div class="cap">✔️ ${T('Biten görevler', 'Finished')}</div><div class="bd">${bitmis.map(g => `<div class="dim">${esc(SC.gorevAdi(S, g))} · ${tarih(g.bas)} – ${tarih(g.bitti)} · ${g.rapor} ${T('rapor', 'reports')}</div>`).join('')}</div></div>` : ''}`;
}
