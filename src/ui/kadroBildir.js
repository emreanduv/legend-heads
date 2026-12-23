/* 📋 Kadro bildirimi: federasyona (lig kuralı: yabancı / AB dışı / yerli yetişmiş) ve Kıta Federasyonu'na (A ve B listeleri) bildirilen kadro.
   Listeyi sportif direktör kurar ve kuralları dönem içinde kendisi uydurur (fazlayı satar/kiralar, boş kontenjanı doldurur). */
import { esc } from './parca.js';
import { T } from '../core/metin.js';
import { kuralDurumu, kapsamOf } from '../core/kural.js';
import { uefaOnizleme, kulupteYetismis, fedYetismis } from '../core/uefa.js';
import { kalmaDegeri } from '../core/sd.js';

const ASAMA = { get on() { return T('ön eleme', 'qualifying'); }, get lig() { return T('lig aşaması', 'league phase'); }, get kis() { return T('eleme turları', 'knockout stage'); } };

export function kadroBildirEkran(S, UI) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup];
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const deger = new Map(O.map(o => [o.id, kalmaDegeri(D, K, o)]));
  const sat = (o, ek = '') => `<tr><td>${esc(o.ad)} <b>${esc(o.soyad)}</b>${ek}</td><td class="c">${esc(o.mevki)}</td><td class="c">${o.yas}</td><td class="c gizle-tel">${esc(o.uyruk)}</td><td class="r">${Math.round(deger.get(o.id))}</td></tr>`;
  const tablo = (ids, isaret) => `<div class="tw"><table class="lt"><thead><tr><th>${T('Oyuncu', 'Player')}</th><th class="c">${T('Mevki', 'Pos')}</th><th class="c">${T('Yaş', 'Age')}</th><th class="c gizle-tel">${T('Uyruk', 'Nat')}</th><th class="r" title="${T('Sportif direktörün kim kalmalı ölçüsü', 'Director of football keep score')}">${T('Değer', 'Score')}</th></tr></thead><tbody>
    ${ids.map(id => D.oyuncular[id]).filter(Boolean).sort((a, b) => deger.get(b.id) - deger.get(a.id)).map(o => sat(o, isaret ? isaret(o) : '')).join('') || `<tr><td colspan="5" class="dim">${T('yok', 'none')}</td></tr>`}</tbody></table></div>`;
  // federasyon
  const kd = kuralDurumu(D, K), kap = kapsamOf(D, K);
  const fed = kd ? `<div class="pnl"><div class="cap">🏛️ ${T('Federasyon', 'FA')} · ${esc(kd.k.ad)} <span>${kd.sayi}/${kd.sinir}${kd.alt ? ' (en az)' : ''}</span></div><div class="bd">
      <p class="dim kucuk-yazi">${esc(kd.k.aciklama)}</p>
      <p>${kd.disarida ? `🚫 ${T(`${kd.disarida} oyuncu listeye giremiyor; sportif direktör transfer döneminde kurala uydurur (satar ya da kiralar).`, `${kd.disarida} players cannot be registered; the director of football fixes it during the window (sale or loan).`)}` : `✅ ${T('Kadro kurala uygun.', 'The squad complies.')}`}
      ${!kd.alt && kd.sinir > kd.sayi ? ` ${T(`Kontenjanda ${kd.sinir - kd.sayi} boş yer var; SD ihtiyaç olan mevkide takımı güçlendirecek oyuncu bulursa doldurur.`, `${kd.sinir - kd.sayi} quota places are free; the DoF fills them if he finds a player who strengthens a needed position.`)}` : ''}</p></div>
      ${kap ? tablo(O.filter(o => kap(o) && !o.muaf).map(o => o.id), o => o.kadroDisi ? ' <span class="kd-r">🚫</span>' : '') : ''}</div>`
    : `<div class="pnl"><div class="cap">🏛️ ${T('Federasyon', 'FA')}</div><div class="bd dim">${T('Bu ligde kadro kuralı yok.', 'No squad rule in this league.')}</div></div>`;
  // UEFA
  const u = uefaOnizleme(D, K, kar.sezon);
  const yt = o => kulupteYetismis(o, K) ? ' <span class="tv-d" title="Kulüpte yetişmiş">🏠</span>' : fedYetismis(o, K) ? ' <span class="tv-d" title="Federasyonda yetişmiş (tahmin: uyruk)">🏳️</span>' : '';
  const uefa = `<div class="pnl"><div class="cap">⭐ Avrupa kupası · ${u.kayitli ? T(`bildirildi (${ASAMA[u.kayitli.asama]})`, `registered (${ASAMA[u.kayitli.asama]})`) : u.avrupada ? T('henüz bildirilmedi: SD\'nin kuracağı liste', 'not yet registered: the DoF\'s planned list') : T('Avrupa\'da değiliz: örnek liste', 'not in Europe: sample list')} <span>A ${u.A.length}/25 · ${T('yerel', 'local')} ${u.yerel} (${u.fed}/4 ${T('fed.', 'assoc.')})</span></div><div class="bd">
      <p class="dim kucuk-yazi">${T('A listesi en çok 25; 8 yer yerel yetişmişe ayrılır (en çok 4\'ü federasyonda yetişmiş), en az 2 kaleci. B listesi sınırsız: 21 yaş altı, kulüpte yetişmiş. Avrupa kupası maçlarında yabancı sınırı yok; listede olmayan oynayamaz. Eleme turları için kışın en çok 3 yeni oyuncu eklenir. 🏠 kulüpte yetişmiş, 🏳️ federasyonda yetişmiş.', 'List A max 25; 8 places reserved for locally trained players (max 4 association-trained), at least 2 goalkeepers. List B unlimited: under-21, club-trained. No foreign limit in European cup matches; unregistered players cannot play. Up to 3 new players can be added for the knockout stage. 🏠 club-trained, 🏳️ association-trained.')}</p></div>
      <div class="cap">${T('A listesi', 'List A')}</div>${tablo(u.A, yt)}
      ${u.B.length ? `<div class="cap">${T('B listesi', 'List B')}</div>${tablo(u.B, yt)}` : ''}
      ${u.disari.length ? `<div class="cap">${T('Listeye giremeyenler', 'Not registered')}</div>${tablo(u.disari, yt)}` : ''}</div>`;
  return `<div class="ph"><h2>📋 ${T('Kadro bildirimi', 'Squad registration')}</h2><span class="r">${esc(K.ad)}</span></div>
    <p class="dim kucuk-yazi">${T('Listeleri sportif direktör kurar: bugünkü güç, gelişme payı, son maç notları ve ilk 11\'deki yere göre en güçlü şekilde. Kurallar aşılırsa ya da kontenjan boşalırsa transfer döneminde kendisi düzeltir.', 'The director of football builds the lists, as strong as possible, on current ability, development, recent form and place in the XI. If a rule is broken or a quota frees up, he fixes it during the window.')}</p>
    ${fed}${uefa}`;
}
