/* Arayüz dili. Türkçe kaynak metinler ekrana çizildikten sonra sözlükle çevrilir (DOM düzeyinde); oyun kodu Türkçe kalır.
   Bir MutationObserver yeni eklenen her şeyi (pencereler, maç ekranı, bildirimler) çevirir. Çevrilemeyen metin olduğu gibi kalır. */
import { EN, EN_OZ, KALIP } from './sozluk-en.js';

const ANAHTAR = 'cbm.dil';
export const DILLER = [['tr', 'Türkçe'], ['en', 'English']];
export function dilOku() {
  try { const d = localStorage.getItem(ANAHTAR); if (d === 'tr' || d === 'en') return d; } catch { /* depolama yok */ }
  return 'en';
}
export function dilSecildi() { try { return !!localStorage.getItem(ANAHTAR); } catch { return true; } }
export function dilYaz(d) { try { localStorage.setItem(ANAHTAR, d); } catch { /* depolama yok */ } }
export const DIL = { kod: dilOku() };

const KENAR = /^([^\p{L}\p{N}€]*)(.*?)([^\p{L}\p{N}.!?)…%]*)$/u;
const ATLA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT']);
const OZNITELIK = ['title', 'placeholder', 'aria-label', 'label'];   // label: optgroup
const onbellek = new Map();
let KENARLI = null;
function cekirdekCevir(c, oz) {
  if (oz && EN_OZ[c]) return EN_OZ[c];
  if (EN[c] != null) return EN[c];
  if (onbellek.has(c)) return onbellek.get(c);
  let r = null;
  for (const [re, f] of KALIP) { if (!f) continue; const m = c.match(re); if (m) { r = f(...m); if (r != null) break; } }
  if (onbellek.size > 5000) onbellek.clear();
  onbellek.set(c, r); return r;
}
export function metinCevir(s, oz = false) {
  if (!s || DIL.kod === 'tr') return null;
  const tam = s.trim(); if (!tam) return null;
  if (!KENARLI) KENARLI = new Set(Object.keys(EN).filter(k => k.match(KENAR)?.[2] !== k));
  if (KENARLI.has(tam)) return s.replace(tam, () => EN[tam]);   // simgesi ya da iki noktasıyla yazılmış anahtar: kenar kırpılırsa bulunmaz
  const m = s.match(KENAR); if (!m || !m[2]) return null;
  const r = cekirdekCevir(m[2], oz);
  if (r == null) { const t = tam !== m[2] ? cekirdekCevir(tam, oz) : null; return t == null || t === tam ? null : s.replace(tam, () => t); }
  if (r === m[2]) return null;
  return m[1] + r + m[3];
}
/* İngilizcede yüzde işareti sayıdan sonra gelir: %67 → 67% */
/* geriye bakış (?<…) kullanılmaz: iOS 16.4 öncesi tanımaz ve oyun hiç açılmaz */
export const yuzdeEn = s => s.includes('%') ? s.replace(/(^|[^\d%])%(\d+(?:[.,]\d+)?(?:[-–]\d+)?)(?!%)/g, '$1$2%') : s;
function dugum(n) {
  if (n.nodeType === 3) {
    const p = n.parentElement; if (!p || ATLA.has(p.tagName) || (p.tagName === 'OPTION' && !p.hasAttribute('value'))   /* değeri yazısından okunan seçenek çevrilmez */ || p.closest('[data-ceviri="yok"]')) return;
    if (n.nodeValue.trim() === 'Gol' && (p.tagName === 'B' || p.closest('td.ad'))) return;   // kalın ya da tabloda ad sütununda yazılan "Gol" oyuncu soyadıdır
    const r = yuzdeEn(metinCevir(n.nodeValue, !!p.closest('.oz')) ?? n.nodeValue); if (r !== n.nodeValue) n.nodeValue = r;
    return;
  }
  if (n.nodeType !== 1 || ATLA.has(n.tagName) && n.tagName !== 'INPUT') return;
  for (const a of OZNITELIK) { const v = n.getAttribute?.(a); if (v) { const r = metinCevir(v); if (r != null) n.setAttribute(a, r); } }
  if (n.tagName === 'INPUT') return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let x; while ((x = w.nextNode())) {
    if (x.nodeType === 1) { for (const a of OZNITELIK) { const v = x.getAttribute(a); if (v) { const r = metinCevir(v); if (r != null) x.setAttribute(a, r); } } continue; }
    dugum(x);
  }
}
let gozcu = null;
export function dilBaslat() {
  document.documentElement.lang = DIL.kod;
  if (DIL.kod === 'tr' || gozcu || typeof MutationObserver === 'undefined') return;
  dugum(document.body);
  gozcu = new MutationObserver(L => {
    for (const m of L) {
      if (m.type === 'characterData') dugum(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); const r = v && metinCevir(v); if (r) m.target.setAttribute(m.attributeName, r); }
      else for (const n of m.addedNodes) dugum(n);
    }
  });
  gozcu.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: OZNITELIK });
}
export function dilDegistir(d) { dilYaz(d); location.reload(); }
/* yeniden yüklemeden dil değiştir: gözcü açılır ya da kapanır; çağıran ekranı yeniden çizer */
export function dilUygula(d) {
  if (d !== 'tr' && d !== 'en') return;
  dilYaz(d); DIL.kod = d; document.documentElement.lang = d; onbellek.clear();
  if (d === 'en') dilBaslat(); else if (gozcu) { gozcu.disconnect(); gozcu = null; }
}
