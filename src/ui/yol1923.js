/* 1923 Yolu ekranı (G151; Kaptan Mecit 1.8.0 karşılığı). Durum ve kurallar core/yol1923.js'te. */
import { esc, tchip } from './parca.js';
import { T } from '../core/metin.js';
import { kulupGucu } from '../core/dunya.js';
import * as Y from '../core/yol1923.js';

const en = () => T(false, true);

export function yolEkran(S, UI, { tam }) {
  const D = S.D, y = UI.yol;
  const bas = `<div class="ph"><h2>1923 ${T('Yolu', 'Road')}</h2><span class="r">${y ? `${Math.min(y.i, Y.TOPLAM)}/${Y.TOPLAM}` : ''}</span></div>
    ${UI.bildirim ? `<div class="bildirim">${esc(UI.bildirim)}</div>` : ''}`;
  UI.bildirim = null;
  if (!y) {                                                   // kurulum: kulübünü seç
    const H = Y.havuz(D).slice().reverse();
    const sec = UI.yolTakim && D.kulupler[UI.yolTakim] ? UI.yolTakim : (S.kariyer?.kulup && H.includes(S.kariyer.kulup) ? S.kariyer.kulup : H[0]);
    UI.yolTakim = sec;
    const opt = H.map(id => { const K = D.kulupler[id]; return `<option value="${esc(id)}" ${id === sec ? 'selected' : ''}>${esc(K.ad)} · ${esc(D.ligler[K.lig]?.ad || '')} (${kulupGucu(D, id)})</option>`; }).join('');
    return `${bas}<div class="pnl"><div class="bd">
      <p>${T('Kulübünü seç: 1923 maçlık yolda dört kıtanın kulüplerini sırayla yen. Rakipler yavaş yavaş güçlenir, 1923. maç final. Yenilirsen aynı maçı yeniden oynarsın; berabere biterse uzatma ve penaltılar. İlk 38 maç ücretsiz.',
        'Pick your club and beat the clubs of four continents one by one on a 1923-match road. Opponents get slowly stronger and match 1923 is the final. Lose and you replay the same match; a draw goes to extra time and penalties. The first 38 matches are free.')}</p>
      <label>${T('Takımın', 'Your team')} <select data-yol="takim">${opt}</select></label>
      <div class="ln">${tchip(D.kulupler[sec])}</div>
      <p class="dim kucuk-yazi">${T('Yol kariyerinden ayrıdır: kariyerindeki maçları, kadroyu ve takvimi etkilemez.', 'The road is separate from your career: it does not touch your career matches, squad or calendar.')}</p>
      <button class="btn pri buyuk" data-act="yolBasla">${T('1923 YOLUNA ÇIK', 'START THE 1923 ROAD')}</button>
      <button class="btn" data-act="nav" data-v="menu">${T('Ana menü', 'Main menu')}</button>
    </div></div>`;
  }
  const ben = D.kulupler[y.ben], bitti = Y.bitti(y), kilit = Y.kilit(y, tam);
  const rk = bitti ? null : D.kulupler[Y.rakip(D, y.ben, y.i)];
  const ev = !bitti && Y.evSahibi(y.i);
  const sira = bitti ? `<div class="bildirim">🏆 ${T('1923 YOLU TAMAM! Dört kıtanın kulüplerini sırayla yendin; yolun sonunda en güçlüsü de düştü.', 'THE 1923 ROAD IS DONE! You beat the clubs of four continents one after another, and the strongest of them fell at the end.')}</div>`
    : `<div class="cap">${T('Sıradaki', 'Next')} · ${esc(Y.macAdi(y.i, en()))} · ${Y.zorlukAdi(y.i, en())}</div>
      <div class="bd"><div class="ln" style="justify-content:center;gap:10px;font-size:1.1em">${ev ? tchip(ben) : tchip(rk)} <b>-</b> ${ev ? tchip(rk) : tchip(ben)}</div>
      <p class="dim kucuk-yazi" style="text-align:center">${esc(D.ligler[rk.lig]?.ad || '')} · ${T('güç', 'strength')} ${kulupGucu(D, rk.id)} · ${ev ? T('ev sahibisin', 'you are at home') : T('deplasmandasın', 'you are away')}</p>
      ${kilit ? `<p>${T(`İlk ${Y.sinir(y)} maç ücretsizdi, hepsini oynadın. 1923 Yolu'nun devamı Tam Sürüm'de; yolun kayıtlı, kaldığın yerden sürer.`, `The first ${Y.sinir(y)} matches were free, and you played them all. The rest of the 1923 Road is in the Full Version; your road is saved and continues where you left off.`)}</p>
        <button class="btn gold buyuk" data-act="yolTam">★ ${T('Tam Sürüm', 'Full Version')}</button>`
      : `<button class="btn pri buyuk" data-act="yolMac" data-v="izle">▶︎ ${T('MAÇA ÇIK', 'PLAY')}</button> <button class="btn buyuk" data-act="yolMac" data-v="hizli">⏩ ${T('Maçı simüle et', 'Simulate the match')}</button>`}
      </div>`;
  const son = (y.son || []).map(x => {
    const K = D.kulupler[x[1]], uz = x[7], pen = x[4] != null;
    const sk = `${x[2] + (uz?.[0] || 0)}-${x[3] + (uz?.[1] || 0)}${uz && !pen ? ` (${T('uz.', 'aet')})` : ''}${pen ? ` (${x[4]}-${x[5]} ${T('pen.', 'pens')})` : ''}`;
    return `<tr><td class="c">${x[0] + 1}</td><td>${K ? esc(K.ad) : '?'}</td><td class="c"><b>${sk}</b></td><td class="c">${x[6] ? '✅' : '↺'}</td></tr>`;
  }).join('');
  return `${bas}
    <div class="pnl"><div class="bd"><div class="ln">${tchip(ben)} <span>${T('Geçilen', 'Passed')} <b>${Math.min(y.i, Y.TOPLAM)}/${Y.TOPLAM}</b> · ${T('Oynanan', 'Played')} <b>${y.oyn}</b> · ${T('Galibiyet', 'Won')} <b>${y.gal}</b></span></div>
      <div style="height:8px;border-radius:4px;background:rgba(127,127,127,.25);margin-top:6px"><div style="height:8px;border-radius:4px;background:#c8102e;width:${(100 * Math.min(y.i, Y.TOPLAM) / Y.TOPLAM).toFixed(2)}%"></div></div></div></div>
    <div class="pnl">${sira}</div>
    ${son ? `<div class="pnl"><div class="cap">${T('Son maçlar', 'Recent matches')}</div><div class="tw"><table class="lt"><tbody>${son}</tbody></table></div></div>` : ''}
    <div class="pnl"><div class="bd">
      <button class="btn ${UI.yolOnay ? 'kirmizi' : ''}" data-act="yolBirak">${bitti ? T('Yeni yol', 'New road') : UI.yolOnay ? T('Emin misin? Yol silinir; bir kez daha bas', 'Are you sure? The road is deleted; press once more') : T('Yolu bırak', 'Leave the road')}</button>
      <button class="btn" data-act="nav" data-v="menu">${T('Ana menü', 'Main menu')}</button>
    </div></div>`;
}
