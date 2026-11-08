/* Ekranlı maç modülü duman testi: DOM taklidiyle aç, sonuca git, sonucu oku. */
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
const noop = new Proxy(function () {}, { get: (t, k) => k === 'measureText' ? () => ({ width: 10 }) : noop, apply: () => noop, set: () => true });
const el = () => ({ textContent: '', style: {}, hidden: false, innerHTML: '', classList: { toggle() {}, add() {}, remove() {} }, addEventListener() {}, getContext: () => noop, clientWidth: 800, clientHeight: 600 });
globalThis.navigator ??= {}; globalThis.window = { addEventListener() {}, removeEventListener() {}, devicePixelRatio: 1 };
globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => {};
const { macAc } = await import('../src/mac/egik.js');
const kok = { set innerHTML(v) {}, get innerHTML() { return ''; }, querySelector: () => el(), addEventListener() {} };
const D = dunyaUret(20261023, (await import('../src/data/turetilmis.js')).default), [a, b] = D.ligler.tr.kulupler;
const m = macAc({ kok, ev: D.kulupler[a], dep: D.kulupler[b], evXI: ilk11(D, a), depXI: ilk11(D, b) });
m.M.baslat(0); m.M.sonucaGit(); const s = m.M.sonuc();
if (!m.M.bitti || s.skor.length !== 2) throw new Error('maç bitmedi'); console.log('maç modülü tamam', s.skor.join('-'));
