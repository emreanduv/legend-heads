/* Masaüstü düzeni (Steam / geniş ekran): FM2010 çizgisinde sol menü, sıralanabilir tablolar, sağ tık menüsü, klavye kısayolları.
   Dokunmatik ve dar ekranda hiçbiri devreye girmez; mobil düzen aynen kalır. */
import { esc, MASCOT } from './parca.js';

export function masaustuMu() {
  if (typeof window === 'undefined') return false;
  if (window.cbmMasaustu) return true;                                   // Electron kabuğu
  try { return innerWidth >= 1280 && matchMedia('(hover:hover) and (pointer:fine)').matches; } catch { return false; }
}

const GRUP_KARIYER = [
  ['Kulüp', [['genel', '🏠', 'Genel bakış'], ['posta', '📨', 'Gelen kutusu'], ['kadro', '👕', 'Kadro'], ['taktik', '📋', 'Taktik'], ['antrenman', '🏋️', 'Antrenman'], ['tarz', '🎛️', 'Yönetim tarzı'], ['sd', '🧑‍💼', 'Sportif direktör']]],
  ['Müsabaka', [['fikstur', '📅', 'Fikstür'], ['lig', '🏆', 'Puan durumu'], ['kupalar', '🏅', 'Kupalar'], ['transferler', '🔁', 'Transferler'], ['kulupler', '🛡️', 'Kulüpler']]],
  ['Ekip', [['scout', '🔭', 'Gözlemci'], ['dinamik', '🤝', 'Soyunma odası'], ['yedek', '🌱', 'Yedek takım'], ['teknikEkip', '🧢', 'Teknik ekip']]],
  ['Dünya', [['haberler', '📰', 'Haberler'], ['milli', '🌍', 'Milli aralar'], ['turkFutbolu', '🇹🇷', 'Türk futbolu'], ['gercek', '🌐', 'Gerçek Dünya'], ['tarihce', '📜', 'Tarihçe']]],
  ['Kariyer', [['isler', '💼', 'İş merkezi'], ['kayitlar', '📂', 'Kayıtlar'], ['editor', '🛠️', 'Editör'], ['ayarlar', '⚙️', 'Ayarlar'], ['rehber', '❓', 'Nasıl Oynanır'], ['hakkinda', 'ℹ️', 'Hakkında']]],
];
const GRUP_MENU = [['Oyun', [['menu', '🏁', 'Ana menü'], ['yeni', '👔', 'Yeni kariyer'], ['gercek', '🌐', 'Gerçek Dünya'], ['kayitlar', '📂', 'Oyun yükle'], ['editor', '🛠️', 'Editör'], ['ayarlar', '⚙️', 'Ayarlar'], ['rehber', '❓', 'Nasıl Oynanır'], ['hakkinda', 'ℹ️', 'Hakkında']]]];

/* kısayol sırası: 1–9 ilk dokuz menü maddesi */
export function kenarMaddeleri(kar) { return (kar ? GRUP_KARIYER : GRUP_MENU).flatMap(g => g[1]); }

export function kenar({ kar, cur, pn, menajer, kulupAd }) {
  let n = 0;
  const grup = (ad, maddeler) => `<div class="ms-grup"><div class="ms-gb">${ad}</div>${maddeler.map(([v, ik, et]) => { n++;
    const rozet = v === 'posta' && pn ? `<span class="ms-pill">${pn}</span>` : '';
    return `<button class="ms-m${cur === v ? ' on' : ''}" data-act="nav" data-v="${v}" title="${esc(et)}${n <= 9 ? ` · kısayol ${n}` : ''}"><i>${ik}</i><span>${esc(et)}</span>${rozet}${n <= 9 ? `<kbd>${n}</kbd>` : ''}</button>`; }).join('')}</div>`;
  return `<aside class="ms-kenar"><div class="ms-logo">${MASCOT}<div><b>Champion <em>Battle</em></b><small>Manager</small></div></div>
    ${kar ? `<div class="ms-kim"><small>Menajer</small><b>${esc(menajer || '')}</b><span>${esc(kulupAd || '')}</span></div>` : ''}
    <nav class="ms-nav">${(kar ? GRUP_KARIYER : GRUP_MENU).map(g => grup(g[0], g[1])).join('')}</nav>
    <div class="ms-alt"><button class="ms-k" data-act="kisayollar" title="Klavye kısayolları">⌨️ Kısayollar <kbd>?</kbd></button><button class="ms-k ms-dil" data-act="dilSec" data-v="${typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'tr' : 'en'}" data-ceviri="yok" title="Dil · Language">🌐 ${typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'Türkçe' : 'English'}</button><div class="imza">Bir Mr. Anduv! yapımıdır.</div></div></aside>`;
}

/* ---------- Sıralanabilir tablolar ---------- */
const sayi = s => { const t = s.replace(/\s/g, ''); const m = t.match(/[-+−]?\d[\d.]*(,\d+)?/); if (!m) return null;
  let v = parseFloat(m[0].replace('−', '-').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); if (/\d\s*M\b/.test(s)) v *= 1e6; else if (/\d\s*B\b/.test(s)) v *= 1e3; return v; };
function sirala(tb, c, yon) {
  const sat = [...tb.rows]; if (sat.length < 2 || sat.some(r => r.cells.length !== sat[0].cells.length)) return false;
  const deg = r => { const td = r.cells[c]; const ds = td?.dataset.s; if (ds != null) return isNaN(+ds) ? ds : +ds;
    const yz = (td?.textContent || '').trim();
    if (td?.querySelector('.yildiz')) return (yz.split('★').length - 1) - td.querySelectorAll('.yildiz .bos').length - 0.5 * td.querySelectorAll('.yildiz .yarim').length;
    const v = sayi(yz); return v == null ? yz : v; };
  const d = sat.map(r => [deg(r), r]);
  d.sort((a, b) => { const x = a[0], y = b[0]; const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'tr'); return yon * r; });
  for (const [, r] of d) tb.appendChild(r);
  return true;
}
export function sonrasi(app, UI) {
  if (!masaustuMu()) return;
  const tablolar = [...app.querySelectorAll('.content table')];
  tablolar.forEach((t, i) => {
    const th = t.tHead?.rows[0]; const tb = t.tBodies[0]; if (!th || !tb || tb.rows.length < 3) return;
    if (th.cells.length !== tb.rows[0].cells.length || th.querySelector('[data-act]') || th.closest('thead').querySelector('[data-act]')) return;   // kendi sıralaması olan tablolar (kadro) dokunulmaz
    t.classList.add('ms-sr'); const anahtar = `${UI.ekran}#${i}`; t.dataset.ms = anahtar;
    [...th.cells].forEach((h, c) => { h.dataset.msc = c; h.title ||= 'Sıralamak için tıkla'; });
    const s = UI.msSira?.[anahtar];
    if (s && sirala(tb, s.c, s.yon)) th.cells[s.c]?.classList.add(s.yon > 0 ? 'ms-a' : 'ms-z');
  });
}
export function basliktanSirala(e, UI, render) {
  const h = e.target.closest('table.ms-sr thead th'); if (!h) return false;
  const t = h.closest('table'), k = t.dataset.ms, c = +h.dataset.msc;
  UI.msSira ||= {}; const eski = UI.msSira[k];
  const ilkYon = /oyuncu|kulüp|ad|isim|mevki|uyruk|kulup/i.test(h.textContent) ? 1 : -1;
  UI.msSira[k] = eski && eski.c === c ? (eski.yon === ilkYon ? { c, yon: -ilkYon } : null) : { c, yon: ilkYon };
  if (!UI.msSira[k]) delete UI.msSira[k];
  render(); return true;
}

/* ---------- Sağ tık menüsü: satırdaki eylemler ---------- */
const ETIKET = { oyuncu: '👤 Oyuncu profili', kulup: '🛡️ Kulüp sayfası', kadroAc: '👕 Kadro', listeEkle: '⭐ Listeye ekle', cikisOner: '📤 Çıkış listesine ekle' };
export function sagTik(e, app) {
  if (!masaustuMu()) return false;
  const kok = e.target.closest('.content tr, .content .pnl .click, .content [data-act]'); if (!kok) { kapat(app); return false; }
  const satir = e.target.closest('tr') || kok;
  const els = [...new Set([satir.matches('[data-act]') ? satir : null, ...satir.querySelectorAll('[data-act]')].filter(Boolean))].filter(x => !x.disabled);
  const gor = new Set(), mad = [];
  for (const el of els) { const k = el.dataset.act + '|' + (el.dataset.v ?? ''); if (gor.has(k)) continue; gor.add(k);
    const yazi = ((el.tagName === 'TR' ? el.querySelector('b, .ad, .tchip')?.textContent : el.textContent) || el.title || '').replace(/\s+/g, ' ').trim().slice(0, 42);
    mad.push({ el, yazi: ETIKET[el.dataset.act] ? `${ETIKET[el.dataset.act]}${yazi ? ` · ${yazi}` : ''}` : yazi || el.dataset.act }); }
  if (!mad.length) return false;
  e.preventDefault(); kapat(app);
  const m = document.createElement('div'); m.className = 'ms-sag'; m.setAttribute('role', 'menu');
  mad.slice(0, 10).forEach(x => { const b = document.createElement('button'); b.textContent = x.yazi; b.onclick = () => { kapat(app); x.el.click(); }; m.appendChild(b); });
  document.body.appendChild(m);
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.min(e.clientX, innerWidth - w - 8) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - h - 8) + 'px';
  return true;
}
export function kapat() { document.querySelectorAll('.ms-sag').forEach(x => x.remove()); }

/* ---------- Klavye ---------- */
export const KISAYOLLAR = [['Boşluk', 'Devam (sıradaki mesaj ya da gün)'], ['Ctrl/⌘ + S', 'Kaydet'], ['Alt + ←  /  Alt + →', 'Geri / ileri'], ['/  ya da  Ctrl/⌘ + K', 'Oyuncu, kulüp, lig ya da ülke ara'], ['1 – 9', 'Sol menüdeki ilk dokuz ekran'], ['M', 'Maç gününe kadar devam'], ['Y / N', 'Maçta yardımcının önerisi: uygula / geç'], ['F11', 'Tam ekran (masaüstü sürüm)'], ['Esc', 'Pencereyi / menüyü kapat'], ['Sağ tık', 'Satırdaki seçenekler (oyuncu, kulüp…)'], ['Tablo başlığı', 'Sütuna göre sırala (iki kez: ters)']];
export function tus(e) {
  const t = e.target; if (t.closest?.('input, textarea, select, [contenteditable]')) return null;
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) return { act: 'araAc' };
  if (e.ctrlKey || e.metaKey) return null;
  if (e.altKey && e.key === 'ArrowLeft') return { act: 'geri' };
  if (e.altKey && e.key === 'ArrowRight') return { act: 'ileri' };
  if (e.altKey) return null;
  if (e.key === ' ' || e.code === 'Space') return { act: 'devam' };
  if (e.key === 'm' || e.key === 'M') return { act: 'macaKadar' };
  if (e.key === '/') return { act: 'araAc' };
  if (e.key === '?') return { act: 'kisayollar' };
  if (/^[1-9]$/.test(e.key)) return { act: 'navNo', v: +e.key };
  return null;
}
export const kisayolMetni = () => KISAYOLLAR.map(([k, a]) => `${k} — ${a}`).join('\n');
