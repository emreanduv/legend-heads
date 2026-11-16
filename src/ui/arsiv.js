/* 📚 Arşiv: geçmiş sezonların tam tabloları, transfer arşivi (sezon/dönem/lig/kulüp, en pahalılar, harcama tablosu)
   ve sezon karşılaştırması (kulübün sezon sezon sırası, puanı, golü, harcaması, golcüsü). */
import { esc, tchip, para } from './parca.js';
import { MEVKI } from '../data/ozellikler.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { T } from '../core/metin.js';
import * as SZ from '../core/sezon.js';
import * as AR from '../core/arsiv.js';

const mevkiEt = m => m ? `<span class="mv g-${MEVKI[m]?.grup || 'O'}">${m}</span>` : '';
const sezAd = y => `${y}-${String(y + 1).slice(2)}`;
const kAd = (D, id, ad) => D.kulupler[id] ? `<span class="click" data-act="kulup" data-v="${id}">${tchip(D.kulupler[id])}</span>` : esc(ad || T('Yurt dışı', 'Abroad'));
const sekme = (UI, k, ad) => `<button class="sp ${(UI.arsivSekme || 'sezon') === k ? 'on' : ''}" data-act="arsivSekme" data-v="${k}">${ad}</button>`;

function ligSecici(D, UI, ligler, act = 'arsivLig') {
  const sec = UI.arsivLig;
  return `<div class="row pills ar-lig">${ligler.map(lk => `<button class="sp ${sec === lk ? 'on' : ''}" data-act="${act}" data-v="${lk}">${esc(D.ligler[lk]?.ad || lk)}</button>`).join('')}</div>`;
}

/* geçmiş sezonlar */
function sezonSekmesi(S, UI) {
  const D = S.D, A = D.sezonArsiv || [];
  if (!A.length) return `<div class="pnl"><div class="bd dim">${T('Arşiv ilk sezon bittiğinde dolmaya başlar: her ligin tam puan tablosu, gol ve asist kralları sezon sezon burada saklanır.', 'The archive starts filling when the first season ends: every league\'s full table and top scorers and assisters are kept here season by season.')}</div></div>`;
  const yil = A.some(x => x.yil === UI.arsivSezon) ? UI.arsivSezon : A[0].yil, K = A.find(x => x.yil === yil);
  const ligler = Object.keys(K.ligler), lk = ligler.includes(UI.arsivLig) ? UI.arsivLig : (ligler.includes(D.kulupler[S.kariyer?.kulup]?.lig) ? D.kulupler[S.kariyer.kulup].lig : ligler[0]);
  UI.arsivLig = lk;
  const L = K.ligler[lk], ben = S.kariyer?.kulup;
  const tablo = `<table class="lt ar-tb"><thead><tr><th>#</th><th>${T('Takım', 'Team')}</th><th class="c">O</th><th class="c gizle-tel">G</th><th class="c gizle-tel">B</th><th class="c gizle-tel">M</th><th class="c gizle-tel">A</th><th class="c gizle-tel">Y</th><th class="c">${T('Av', 'GD')}</th><th class="c">P</th></tr></thead><tbody>${L.t.map((r, i) => `<tr class="${r[0] === ben ? 'me' : ''}"><td>${i + 1}</td><td class="ad">${kAd(D, r[0], r[1])}${i === 0 ? ' 🏆' : ''}${(L.dusen || []).includes(r[0]) ? ' ⬇️' : ''}</td><td class="c">${r[2]}</td><td class="c gizle-tel">${r[3]}</td><td class="c gizle-tel">${r[4]}</td><td class="c gizle-tel">${r[5]}</td><td class="c gizle-tel">${r[6]}</td><td class="c gizle-tel">${r[7]}</td><td class="c">${r[6] - r[7] > 0 ? '+' : ''}${r[6] - r[7]}</td><td class="c"><b>${r[8]}</b></td></tr>`).join('')}</tbody></table>`;
  const kr = (x, b) => x?.length ? `<table class="lt ar-tb"><tbody>${x.map((r, i) => `<tr><td>${i + 1}</td><td class="ad"><b class="click" data-act="oyuncu" data-v="${r[0]}">${esc(r[1])}</b> <span class="dim kucuk-yazi">${esc(r[2])}</span></td><td class="c"><b>${r[3]}</b></td></tr>`).join('')}</tbody></table>` : `<div class="bd dim">—</div>`;
  return `<div class="row pills">${A.map(x => `<button class="sp ${x.yil === yil ? 'on' : ''}" data-act="arsivSezon" data-v="${x.yil}">${sezAd(x.yil)}</button>`).join('')}</div>
  ${ligSecici(D, UI, ligler)}
  <div class="grid g2"><div class="pnl"><div class="cap">🏆 ${esc(L.ad)} <span>${sezAd(yil)}</span></div><div class="tw">${tablo}</div></div>
  <div><div class="pnl"><div class="cap">⚽ ${T('Gol krallığı', 'Top scorers')}</div><div class="tw">${kr(L.gol)}</div></div><div class="pnl"><div class="cap">🎯 ${T('Asist krallığı', 'Top assists')}</div><div class="tw">${kr(L.asist)}</div></div></div></div>`;
}

/* transfer arşivi */
function transferSekmesi(S, UI) {
  const D = S.D, kar = S.kariyer, sezonlar = AR.trSezonlar(D);
  if (!sezonlar.length) return `<div class="pnl"><div class="bd dim">${T('Henüz kayıtlı transfer yok. Bu sürümden itibaren her transfer, kiralık ve serbest kalma sezon sezon burada saklanır.', 'No transfers recorded yet. From this version on, every transfer, loan and release is kept here season by season.')}</div></div>`;
  const sez = sezonlar.includes(UI.arsivTrSezon) ? UI.arsivTrSezon : sezonlar[0];
  const kap = UI.arsivTrKap || 'lig', benLig = D.kulupler[kar?.kulup]?.lig || LIG_SIRASI[0];
  const ligler = LIG_SIRASI.filter(lk => D.ligler[lk]), lk = ligler.includes(UI.arsivLig) ? UI.arsivLig : benLig;
  UI.arsivLig = lk;
  const pencere = UI.arsivTrPencere || null, sira = UI.arsivTrSira || 'bedel';
  const L = AR.trListe(D, { sezon: sez, pencere, lig: kap === 'lig' ? lk : null, kulup: kap === 'kulup' ? kar?.kulup : null, sira }).filter(x => !x.sb || kap !== 'tum');
  const toplam = L.filter(x => !x.sb).reduce((s, x) => s + x.ucret, 0), adet = L.filter(x => !x.sb && !x.kir).length;
  const satir = x => `<tr><td class="dim tarih kucuk-yazi">${esc(x.g ? x.g.slice(5).split('-').reverse().join('.') : x.p === 'kis' ? T('kış', 'winter') : T('yaz', 'summer'))}</td><td class="mv-h">${mevkiEt(x.mv)}</td><td class="ad"><b class="click" data-act="oyuncu" data-v="${x.id}">${esc(x.ad)}</b> <span class="dim kucuk-yazi">${x.yas}</span>${x.gr ? ' <span title="Gerçek dünyadaki transferden">🌍</span>' : ''}<div class="dim kucuk-yazi goster-tel">${esc(D.kulupler[x.from]?.kisa || T('yurt dışı', 'abroad'))} → ${x.sb ? T('serbest', 'released') : esc(D.kulupler[x.to]?.kisa || '')}</div></td><td class="ad kul">${kAd(D, x.from)}</td><td class="ad kul">${x.sb ? `<span class="dim">${T('serbest kaldı', 'released')}</span>` : kAd(D, x.to)}</td><td class="dg">${x.sb ? '' : x.kir ? `<span class="dim">${T('kiralık', 'loan')}</span>` : x.ucret ? `<b>${para(x.ucret)}</b>` : `<span class="dim">${T('bedelsiz', 'free')}</span>`}</td></tr>`;
  const H = kap === 'lig' ? AR.harcamaTablosu(D, sez, lk) : null;
  const harcama = H ? `<div class="pnl"><div class="cap">💶 ${T('Kulüp kulüp harcama', 'Spending by club')} <span>${esc(D.ligler[lk].ad)} · ${sezAd(sez)}</span></div><div class="tw"><table class="lt ar-tb"><thead><tr><th>${T('Kulüp', 'Club')}</th><th class="c">${T('Giren', 'In')}</th><th class="c">${T('Çıkan', 'Out')}</th><th class="r">${T('Alım', 'Spent')}</th><th class="r gizle-tel">${T('Satış', 'Sold')}</th><th class="r">Net</th><th class="gizle-tel">${T('En pahalısı', 'Top signing')}</th></tr></thead><tbody>${H.map(r => `<tr class="${r.id === kar?.kulup ? 'me' : ''}"><td class="ad">${kAd(D, r.id)}</td><td class="c">${r.giren}</td><td class="c">${r.cikan}</td><td class="r">${r.al ? para(r.al) : '—'}</td><td class="r gizle-tel">${r.sat ? para(r.sat) : '—'}</td><td class="r"><b class="${r.net >= 0 ? 'iyi' : 'kotu'}">${r.net >= 0 ? '+' : '−'}${para(Math.abs(r.net))}</b></td><td class="gizle-tel kucuk-yazi">${r.enPahali && r.enPahali.ucret ? `${esc(r.enPahali.ad)} <span class="dim">${para(r.enPahali.ucret)}</span>` : '<span class="dim">—</span>'}</td></tr>`).join('')}</tbody></table></div></div>` : '';
  return `<div class="row pills">${sezonlar.map(y => `<button class="sp ${y === sez ? 'on' : ''}" data-act="arsivTrSezon" data-v="${y}">${sezAd(y)}</button>`).join('')}</div>
  <div class="row pills"><button class="sp ${kap === 'lig' ? 'on' : ''}" data-act="arsivTrKap" data-v="lig">🏆 ${T('Lig', 'League')}</button>${kar && !kar.issiz ? `<button class="sp ${kap === 'kulup' ? 'on' : ''}" data-act="arsivTrKap" data-v="kulup">🏠 ${T('Kulübüm', 'My club')}</button>` : ''}<button class="sp ${kap === 'tum' ? 'on' : ''}" data-act="arsivTrKap" data-v="tum">🌍 ${T('Bütün dünya', 'Whole world')}</button>
   <span class="ar-ara"></span><button class="sp ${!pencere ? 'on' : ''}" data-act="arsivTrPencere" data-v="">${T('Bütün sezon', 'Whole season')}</button><button class="sp ${pencere === 'yaz' ? 'on' : ''}" data-act="arsivTrPencere" data-v="yaz">☀️ ${T('Yaz', 'Summer')}</button><button class="sp ${pencere === 'kis' ? 'on' : ''}" data-act="arsivTrPencere" data-v="kis">❄️ ${T('Kış', 'Winter')}</button></div>
  ${kap === 'lig' ? ligSecici(D, UI, ligler) : ''}
  <div class="kv ar-kv"><div><span>${T('Transfer', 'Transfers')}</span><b>${adet}</b></div><div><span>${T('Toplam bedel', 'Total fees')}</span><b>${para(toplam)}</b></div>${L.find(x => x.ucret) ? `<div><span>${T('Rekor', 'Record')}</span><b>${esc(L.slice().sort((a, b) => b.ucret - a.ucret)[0].ad)} · ${para(L.slice().sort((a, b) => b.ucret - a.ucret)[0].ucret)}</b></div>` : ''}</div>
  ${harcama}
  <div class="pnl"><div class="cap">🔁 ${T('Transferler', 'Transfers')} <span><button class="sp kucuk ${sira === 'bedel' ? 'on' : ''}" data-act="arsivTrSira" data-v="bedel">💰 ${T('Bedele göre', 'By fee')}</button> <button class="sp kucuk ${sira === 'tarih' ? 'on' : ''}" data-act="arsivTrSira" data-v="tarih">📅 ${T('Tarihe göre', 'By date')}</button></span></div><div class="tw"><table class="lt ar-tb"><tbody>${L.slice(0, 300).map(satir).join('') || `<tr><td class="dim">${T('Bu seçimde transfer yok.', 'No transfers for this selection.')}</td></tr>`}</tbody></table></div></div>`;
}

/* sezon karşılaştırması */
function karsilastirSekmesi(S, UI) {
  const D = S.D, kar = S.kariyer, kid = D.kulupler[UI.arsivKulup] ? UI.arsivKulup : (kar && !kar.issiz ? kar.kulup : null) || D.ligler[LIG_SIRASI[0]].kulupler[0];
  const K = D.kulupler[kid], G = AR.kulupSezonlari(D, kid);
  // bu sezon (canlı)
  const sz = kar?.sezon, canli = sz ? (() => { const lk = K.lig, t = SZ.tablo(sz, false, lk), i = t.findIndex(r => r.id === kid); if (i < 0 || !t[i].o) return null; const r = t[i]; const H = AR.harcamaTablosu(D, D.sezon, lk).find(x => x.id === kid) || {}; const gk = SZ.krallik(sz, D, 'gol', lk, 400).find(x => x.o.kulup === kid); return { yil: sz.yil, ligAd: D.ligler[lk].ad, sira: i + 1, n: t.length, o: r.o, g: r.g, b: r.b, m: r.m, a: r.a, y: r.y, p: r.p, al: H.al || 0, sat: H.sat || 0, golcu: gk ? [gk.id, `${gk.o.ad} ${gk.o.soyad}`.trim(), gk.x] : null, canli: true }; })() : null;
  const R = [...(canli ? [canli] : []), ...G];
  const enIyi = G.length ? G.reduce((m, x) => (x.sira / x.n < m.sira / m.n ? x : m), G[0]) : null;
  const satir = x => `<tr class="${x.canli ? 'me' : ''}"><td class="dim">${sezAd(x.yil)}${x.canli ? ` <span class="kucuk-yazi">(${T('sürüyor', 'live')})</span>` : ''}</td><td class="dim gizle-tel kucuk-yazi">${esc(x.ligAd)}</td><td class="c"><b>${x.sira}.</b>${x.sira === 1 && !x.canli ? ' 🏆' : ''}</td><td class="c">${x.p}</td><td class="c gizle-tel">${x.g}-${x.b}-${x.m}</td><td class="c">${x.a}:${x.y}</td><td class="r gizle-tel">${x.al ? para(x.al) : '—'}</td><td class="r gizle-tel">${x.sat ? para(x.sat) : '—'}</td><td class="ad kucuk-yazi">${x.golcu ? `<span class="click" data-act="oyuncu" data-v="${x.golcu[0]}">${esc(x.golcu[1])}</span> <b>${x.golcu[2]}</b>` : '—'}</td></tr>`;
  const ligKulup = (D.ligler[K.lig]?.kulupler || []);
  return `<div class="row pills ar-lig">${ligKulup.map(id => `<button class="sp ${id === kid ? 'on' : ''}" data-act="arsivKulup" data-v="${id}">${esc(D.kulupler[id].kisa || D.kulupler[id].ad)}</button>`).join('')}</div>
  <div class="pnl"><div class="cap">📈 ${esc(K.ad)} <span>${T('sezon sezon', 'season by season')}${enIyi ? ` · ${T('en iyisi', 'best')} ${sezAd(enIyi.yil)} (${enIyi.sira}.)` : ''}</span></div><div class="tw"><table class="lt ar-tb"><thead><tr><th>${T('Sezon', 'Season')}</th><th class="gizle-tel">${T('Lig', 'League')}</th><th class="c">${T('Sıra', 'Pos')}</th><th class="c">P</th><th class="c gizle-tel">G-B-M</th><th class="c">${T('Gol', 'Goals')}</th><th class="r gizle-tel">${T('Alım', 'Spent')}</th><th class="r gizle-tel">${T('Satış', 'Sold')}</th><th>${T('Golcüsü', 'Top scorer')}</th></tr></thead><tbody>${R.map(satir).join('') || `<tr><td class="dim">${T('İlk sezon bitince sezonlar burada yan yana dizilir.', 'Seasons line up here once the first one ends.')}</td></tr>`}</tbody></table></div></div>
  ${G.length >= 2 ? `<div class="pnl"><div class="cap">📊 ${T('Sıra grafiği', 'League position')}</div><div class="bd">${grafik(R.slice().reverse())}</div></div>` : ''}`;
}
function grafik(R) {
  const W = 320, H = 120, n = R.length, x = i => 20 + i * (W - 40) / Math.max(1, n - 1), y = r => 10 + (r.sira - 1) / Math.max(1, r.n - 1) * (H - 30);
  const yol = R.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="ar-graf" role="img"><path d="${yol}" fill="none" stroke="currentColor" stroke-width="2.5"/>${R.map((r, i) => `<circle cx="${x(i)}" cy="${y(r)}" r="4"/><text x="${x(i)}" y="${y(r) - 7}" text-anchor="middle">${r.sira}</text><text x="${x(i)}" y="${H - 4}" text-anchor="middle" class="dim">${String(r.yil).slice(2)}</text>`).join('')}</svg>`;
}

export function arsivEkran(S, UI) {
  const s = UI.arsivSekme || 'sezon';
  return `<div class="ph"><h2>📚 ${T('Arşiv', 'Archive')}</h2><span class="r">${(S.D.sezonArsiv || []).length} ${T('sezon', 'seasons')} · ${AR.trKayitlari(S.D).length} ${T('transfer kaydı', 'transfer records')}</span></div>
  <div class="row pills">${sekme(UI, 'sezon', `🏆 ${T('Geçmiş sezonlar', 'Past seasons')}`)}${sekme(UI, 'transfer', `🔁 ${T('Transfer arşivi', 'Transfer archive')}`)}${sekme(UI, 'karsilastir', `📈 ${T('Sezon karşılaştırma', 'Season comparison')}`)}</div>
  ${s === 'transfer' ? transferSekmesi(S, UI) : s === 'karsilastir' ? karsilastirSekmesi(S, UI) : sezonSekmesi(S, UI)}`;
}
