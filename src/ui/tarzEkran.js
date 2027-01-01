/* 🎛️ Yönetim tarzı ekranı ve onu kısaca gösteren parçalar (4.38). Kurallar: src/core/yonetimTarzi.js */
import { esc } from './parca.js';
import { oyuncuAdi } from '../core/dunya.js';
import { T } from '../core/metin.js';
import { OTO_SIKLIK } from '../core/kayitlar.js';
import { ISLER, TARZLAR, etiket, isAl, tarzBul, tarzAdi, tarzAcik, geriVar } from '../core/yonetimTarzi.js';

const secim = (S, k) => { const v = isAl(S, k); return `<div class="row yt-s" role="group" aria-label="${esc(T(...ISLER[k].ad))}">${Object.keys(ISLER[k].sec).map(x => `<button class="sp ${x === v ? 'on' : ''}" aria-pressed="${x === v}" data-act="tarzIs" data-v="${k}:${x}">${esc(etiket(k, x))}</button>`).join('')}</div>`; };
/* bir işin satırı; kendi ekranında da (basın, sportif direktör) aynı satır görünür */
export const tarzSatir = (S, k) => `<div class="yt-i" data-ceviri="yok"><div><b>${ISLER[k].ikon} ${esc(T(...ISLER[k].ad))}</b><small class="dim">${esc(T(...ISLER[k].sec[isAl(S, k)]))}</small></div>${secim(S, k)}</div>`;
const kartlar = (secili, act) => `<div class="yt-k">${Object.entries(TARZLAR).map(([k, t]) => `<button class="yt-kart ${k === secili ? 'on' : ''}" aria-pressed="${k === secili}" data-act="${act}" data-v="${k}"><b>${t.ikon} ${esc(T(...t.ad))}</b><small>${esc(T(...t.alt))}</small></button>`).join('')}</div>`;
const GRUP = [[['Gün akışı', 'Day to day'], ['akis', 'basin', 'antrenman', 'hazirlik']], [['Takım ve maç', 'Team and match'], ['kadro', 'mac']], [['Transfer ve sözleşme', 'Transfers and contracts'], ['alim', 'satis', 'kiralik', 'sozlesme']], [['Kulüp', 'Club'], ['ekip', 'oy']]];
export function tarzEkran(S) {
  const t = tarzBul(S), kar = S.kariyer, oto = kar.ayar?.oto || 'oto', ch = kar.sezon?.tur === 'challenge';
  const gizli = k => ch && ['alim', 'satis', 'kiralik', 'sozlesme', 'hazirlik', 'oy'].includes(k);   // Challenge: kadro gerçek dünyayı izler
  return `<div class="ph" data-ceviri="yok"><h2>🎛️ ${T('Yönetim tarzı', 'Management style')} · <g>${esc(tarzAdi(t))}</g></h2></div>
  <div class="pnl yt-p" data-ceviri="yok"><div class="bd"><p class="dim">${T('Hangi işi sen yapacaksın, hangisini ekibin? Hazır bir tarz seç ya da işleri aşağıdan tek tek ayarla. İstediğin zaman değiştirebilirsin.', 'Which jobs are yours and which belong to your staff? Pick a style or set each job below. You can change this at any time.')}</p>
    ${kartlar(t, 'tarzSec')}
    ${t === 'ozel' ? `<p class="yt-o">🔧 ${T('Şu an: Özel. Seçimlerin hazır tarzlardan farklı.', 'Now: Custom. Your choices differ from the ready-made styles.')}</p>` : ''}
    ${geriVar(S) ? `<div class="row"><button class="btn" data-act="tarzGeri">↩ ${T('Önceki seçimlerime dön', 'Restore my previous choices')}</button></div>` : ''}</div></div>
  <div class="yt-g">${GRUP.map(([ad, L]) => { const X = L.filter(k => !gizli(k)); return X.length ? `<div class="pnl" data-ceviri="yok"><div class="cap">${T(...ad)}</div><div class="bd">${X.map(k => tarzSatir(S, k)).join('')}</div></div>` : ''; }).join('')}
    <div class="pnl" data-ceviri="yok"><div class="cap">${T('Otomatik kayıt', 'Autosave')}</div><div class="bd"><div class="yt-i"><div><b>💾 ${T('Kayıt sıklığı', 'How often')}</b><small class="dim">${T('Otomatik kayıtlar kendi 10 yuvana dokunmaz.', 'Autosaves never touch your own 10 slots.')}</small></div><div class="row yt-s" data-ceviri="">${OTO_SIKLIK.map(([v, a]) => `<button class="sp ${v === oto ? 'on' : ''}" aria-pressed="${v === oto}" data-act="otoSiklik" data-v="${v}">${a}</button>`).join('')}</div></div></div></div>
  </div>
  <div class="pnl" data-ceviri="yok"><div class="bd"><p class="dim">${T('Her tarzda sana sorulur: kulüp değişikliği, milli takım görevi, sezon sonu kararları ve gerçek parayla satın alma. Dizilişini ve oyuncu rollerini kimse değiştirmez; maçta diziliş izni ayrıdır ve kapalı başlar.', 'Always your decision, whatever the style: changing clubs, national team jobs, end-of-season decisions and real-money purchases. Nobody changes your formation or player roles; the in-match formation permission is separate and starts switched off.')}</p></div></div>`;
}
/* Genel bakıştaki kısa kart */
export function tarzPaneli(S) {
  if (!tarzAcik(S.kariyer)) return '';
  const t = tarzBul(S), X = TARZLAR[t], tam = t === 'tam';
  return `<div class="pnl hp-p" data-ceviri="yok"><div class="bd"><div><b>${X?.ikon || '🔧'} ${T('Yönetim tarzı', 'Management style')}: ${esc(tarzAdi(t))}</b><small class="dim">${X ? esc(T(...X.alt)) : T('İşleri kendin paylaştırdın.', 'You have set the jobs yourself.')}</small></div>
    <div class="row"><button class="btn" data-act="nav" data-v="tarz">🎛️ ${T('Ayarla', 'Adjust')}</button>${tam ? '' : `<button class="btn pri" data-act="tarzSec" data-v="tam:git">⏩ ${T('Hepsini bırak ve maça ilerle', 'Hand over everything and go to the match')}</button>`}</div></div></div>`;
}
/* yeni kariyer: başta seçilir, hazır seçim Tam otomatik */
export const yeniTarz = UI => `<div class="yt-yeni" data-ceviri="yok"><small class="dim">🎛️ ${T('Yönetim tarzın (sonra değiştirebilirsin)', 'Your management style (you can change it later)')}</small>${kartlar(TARZLAR[UI.yeniTarz] ? UI.yeniTarz : 'tam', 'yeniTarz')}</div>`;
/* maç önü: "Bana sor" seçiliyse yardımcının kadro önerisi */
export function kadroOneri(S, UI, sm) {
  const x = UI.kadroOneri; if (!x || !x.gir.length || UI.oneriGec === sm.id) return '';
  const yz = n => T('%' + n, n + '%'), ad = id => { const o = S.D.oyuncular[id]; return o ? `<span class="nowrap"><b>${esc(oyuncuAdi(o))}</b> <span class="dim">${yz(Math.round(o.kondisyon ?? 100))}</span></span>` : ''; };
  return `<div class="pnl hp-p" data-ceviri="yok"><div class="bd"><div><b>🧑‍🏫 ${T(`Yardımcının önerisi: ${x.gir.length} değişiklik`, `Your assistant suggests ${x.gir.length} ${x.gir.length === 1 ? 'change' : 'changes'}`)}</b><small>⬆️ ${T('Girsin', 'In')}: ${x.gir.map(ad).join(', ')}</small>${x.cik.length ? `<small>⬇️ ${T('Çıksın', 'Out')}: ${x.cik.map(ad).join(', ')}</small>` : ''}</div>
    <div class="row"><button class="btn pri" data-act="asistan">✅ ${T('Uygula', 'Apply')}</button><button class="btn" data-act="oneriGec" data-v="${esc(sm.id)}">${T('Kadrom kalsın', 'Keep my team')}</button></div></div></div>`;
}
