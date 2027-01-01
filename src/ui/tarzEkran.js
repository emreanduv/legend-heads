/* 🎛️ Yönetim tarzı ekranı ve onu kısaca gösteren parçalar (4.38). Kurallar: src/core/yonetimTarzi.js */
import { esc } from './parca.js';
import { oyuncuAdi } from '../core/dunya.js';
import { T } from '../core/metin.js';
import { OTO_SIKLIK } from '../core/kayitlar.js';
import { KULVAR, TUR, TUR_ACIK, diriAl } from '../core/diriKadro.js';
import { ISLER, TARZLAR, etiket, isAl, tarzBul, tarzAdi, tarzAcik, geriVar } from '../core/yonetimTarzi.js';

const secim = (S, k) => { const v = isAl(S, k); return `<div class="row yt-s" role="group" aria-label="${esc(T(...ISLER[k].ad))}">${Object.keys(ISLER[k].sec).map(x => `<button class="sp ${x === v ? 'on' : ''}" aria-pressed="${x === v}" data-act="tarzIs" data-v="${k}:${x}">${esc(etiket(k, x))}</button>`).join('')}</div>`; };
/* bir işin satırı; kendi ekranında da (basın, sportif direktör) aynı satır görünür */
export const tarzSatir = (S, k) => `<div class="yt-i" data-ceviri="yok"><div><b>${ISLER[k].ikon} ${esc(T(...ISLER[k].ad))}</b><small class="dim">${esc(T(...ISLER[k].sec[isAl(S, k)]))}</small></div>${secim(S, k)}</div>`;
const kartlar = (secili, act) => `<div class="yt-k">${Object.entries(TARZLAR).map(([k, t]) => `<button class="yt-kart ${k === secili ? 'on' : ''}" aria-pressed="${k === secili}" data-act="${act}" data-v="${k}"><b>${t.ikon} ${esc(T(...t.ad))}</b><small>${esc(T(...t.alt))}</small></button>`).join('')}</div>`;
const GRUP = [[['Gün akışı', 'Day to day'], ['akis', 'basin', 'antrenman', 'hazirlik']], [['Takım ve maç', 'Team and match'], ['kadro', 'mac', 'dizilis']], [['Transfer ve sözleşme', 'Transfers and contracts'], ['alim', 'satis', 'kiralik', 'sozlesme']], [['Kulüp', 'Club'], ['ekip', 'oy']]];
export function tarzEkran(S) {
  const t = tarzBul(S), kar = S.kariyer, oto = kar.ayar?.oto || 'oto', ch = kar.sezon?.tur === 'challenge';
  const gizli = k => ch && ['alim', 'satis', 'kiralik', 'sozlesme', 'hazirlik', 'oy'].includes(k);   // Challenge: kadro gerçek dünyayı izler
  return `<div class="ph" data-ceviri="yok"><h2>🎛️ ${T('Yönetim tarzı', 'Management style')} · <g>${esc(tarzAdi(t))}</g></h2></div>
  <div class="pnl yt-p" data-ceviri="yok"><div class="bd"><p class="dim">${T('Hangi işi sen yapacaksın, hangisini ekibin? Hazır bir tarz seç ya da işleri aşağıdan tek tek ayarla. İstediğin zaman değiştirebilirsin.', 'Which jobs are yours and which belong to your staff? Pick a style or set each job below. You can change this at any time.')}</p>
    ${kartlar(t, 'tarzSec')}
    ${t === 'ozel' ? `<p class="yt-o">🔧 ${T('Şu an: Karma. Seçimlerin hazır tarzlardan farklı.', 'Now: Mixed. Your choices differ from the ready-made styles.')}</p>` : ''}
    ${geriVar(S) ? `<div class="row"><button class="btn" data-act="tarzGeri">↩ ${T('Önceki seçimlerime dön', 'Restore my previous choices')}</button></div>` : ''}</div></div>
  <div class="yt-g">${GRUP.map(([ad, L]) => { const X = L.filter(k => !gizli(k)); return X.length ? `<div class="pnl" data-ceviri="yok"><div class="cap">${T(...ad)}</div><div class="bd">${X.map(k => tarzSatir(S, k)).join('')}</div></div>` : ''; }).join('')}
    ${kulvarPaneli(S)}
    <div class="pnl" data-ceviri="yok"><div class="cap">${T('Otomatik kayıt', 'Autosave')}</div><div class="bd"><div class="yt-i"><div><b>💾 ${T('Kayıt sıklığı', 'How often')}</b><small class="dim">${T('Otomatik kayıtlar kendi 10 yuvana dokunmaz.', 'Autosaves never touch your own 10 slots.')}</small></div><div class="row yt-s">${OTO_SIKLIK.map(([v, tr]) => [v, T(tr, { oto: '🔁 Automatic', mac: 'After every match', hafta: 'Weekly', ay: 'Monthly', kapali: 'Off' }[v])]).map(([v, a]) => `<button class="sp ${v === oto ? 'on' : ''}" aria-pressed="${v === oto}" data-act="otoSiklik" data-v="${v}">${a}</button>`).join('')}</div></div></div></div>
  </div>
  <div class="pnl" data-ceviri="yok"><div class="bd"><p class="dim">${T('Her tarzda sana sorulur: kulüp değişikliği, milli takım görevi, sezon sonu kararları ve gerçek parayla satın alma. Dizilişini ve oyuncu rollerini kimse değiştirmez; maç içindeki izin yukarıdadır ve hazır tarzlar ona dokunmaz.', 'Always your decision, whatever the style: changing clubs, national team jobs, end-of-season decisions and real-money purchases. Nobody changes your formation or player roles; the in-match setting is above, and the ready-made styles leave it alone.')}</p></div></div>`;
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
/* 🔋 hangi kupaya hangi kadro */
const dugme = (act, L, secili, ad) => `<div class="row yt-s" role="group" aria-label="${esc(ad)}">${L.map(([v, a]) => `<button class="sp ${v === secili ? 'on' : ''}" aria-pressed="${v === secili}" data-act="${act[0]}" data-v="${act[1]}${v}">${esc(a)}</button>`).join('')}</div>`;
const TURLER = () => Object.entries(TUR).map(([k, a]) => [k, T(...a)]);
function kulvarPaneli(S) {
  const d = diriAl(S.kariyer), kim = isAl(S, 'kadro'), acKapa = (k, ikon, ad, alt) => `<div class="yt-i"><div><b>${ikon} ${ad}</b><small class="dim">${alt}</small></div>${dugme(['diri', k + ':'], [['1', T('Açık', 'On')], ['0', T('Kapalı', 'Off')]], d[k] ? '1' : '0', ad)}</div>`;
  return `<div class="pnl" data-ceviri="yok"><div class="cap">🔋 ${T('Hangi kupaya hangi kadro', 'Which team for which competition')}</div><div class="bd">${kim === 'ben' ? `<p class="dim">${T('İlk 11 sende olduğu için bunlar yalnız "Asistan kursun" dediğinde geçerli.', 'You pick the XI yourself, so these apply only when you ask your assistant to pick it.')}</p>` : ''}
    ${Object.entries(KULVAR).map(([k, [ik, tr, en]]) => `<div class="yt-i"><div><b>${ik} ${T(tr, en)}</b><small class="dim">${T(...(k === 'hazirlik' ? { as: ['En güçlüler oynar.', 'The strongest players play.'], dengeli: ['Güçlüler ile az oynayanlar karışır.', 'A mix of strong and little-used players.'], yedek: ['En az oynayanlar önce.', 'Those who have played least go first.'] } : TUR_ACIK)[d.kulvar[k]])}</small></div>${dugme(['diri', k + ':'], TURLER(), d.kulvar[k], T(tr, en))}</div>`).join('')}
    ${acKapa('cf', '🏁', T('Çeyrek finalden sonra as kadro', 'Strongest team from the quarter-finals'), T('Kupada son sekize kalınca en güçlü 11 çıkar.', 'Once you reach the last eight of a cup, the strongest XI plays.'))}
    ${acKapa('guclu', '🛡️', T('Rakip bizden güçlüyse dengeli', 'Balanced against stronger opponents'), T('"Yedek ağırlıklı" seçiliyken güçlü rakibe karşı dengeli kadro çıkar.', 'If "Mostly reserves" is set, a balanced team plays against a stronger opponent.'))}</div></div>`;
}
/* maç önü: bu maçın kadro türü, kim dinleniyor ve "Bana sor" önerisi */
export function kadroOneri(S, UI, sm) {
  const x = UI.kadroOneri; if (!x) return '';
  const ad = id => { const o = S.D.oyuncular[id]; return o ? `<span class="nowrap"><b>${esc(oyuncuAdi(o))}</b> <span class="dim">${T('%' + Math.round(o.kondisyon ?? 100), Math.round(o.kondisyon ?? 100) + '%')}</span></span>` : ''; };
  const sor = x.sor && !x.ayni && UI.oneriGec !== sm.id, kim = isAl(S, 'kadro');
  return `<div class="pnl dk-p" data-ceviri="yok"><div class="cap">🔋 ${T('Bu maçın kadrosu', 'Team for this match')} <span>${esc(T(...TUR[x.tur]))} · ${esc(x.neden)}</span></div><div class="bd">
    ${dugme(['diriMac', ''], TURLER(), x.ayni ? x.tur : '', T('Bu maçın kadrosu', 'Team for this match'))}<small class="dim">${T('Dokununca kadro yalnız bu maç için yeniden kurulur.', 'Tapping rebuilds the team for this match only.')}</small>
    ${sor ? `<div class="dk-o"><b>🧑‍🏫 ${T(`Yardımcının önerisi: ${x.gir.length} değişiklik`, `Your assistant suggests ${x.gir.length} ${x.gir.length === 1 ? 'change' : 'changes'}`)}</b><div>⬆️ ${T('Girsin', 'In')}: ${x.gir.map(ad).join(', ')}</div><div>⬇️ ${T('Çıksın', 'Out')}: ${x.cik.map(ad).join(', ')}</div>${x.notlar.length ? `<ul class="dk-n">${x.notlar.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}<div class="row"><button class="btn pri" data-act="asistan">✅ ${T('Uygula', 'Apply')}</button><button class="btn" data-act="oneriGec" data-v="${esc(sm.id)}">${T('Kadrom kalsın', 'Keep my team')}</button></div></div>` : ''}
    ${x.ayni && x.notlar.length ? `<ul class="dk-n">${x.notlar.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : !x.ayni && !sor && kim === 'ben' ? `<small class="dim">${T('Kadro senin kurduğun gibi çıkacak.', 'The team will play as you set it.')}</small>` : ''}</div></div>`;
}
