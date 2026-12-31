/* Yazı boyutu (4.36.1): dört kademe, çarpana bağlı olmayan sabit yazı boyu yok, ortak parça doğru davranır. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { cevir, dosyalar, kalan } from '../araclar/yazi-boyutu.mjs';
const oku = y => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
assert.deepEqual(kalan(), [], 'çarpana bağlı olmayan yazı boyu: node araclar/yazi-boyutu.mjs');
assert.ok(dosyalar().length > 10);
assert.match(oku('src/ui/fm.css'), /:root\{\s*--yazi:1;--yazi-b:1/, 'yedek değer yoksa ortak parça yüklenmeyince yazılar bozulur');
const html = oku('index.html'); assert.ok(html.indexOf('yazi-boyutu.js') > 0 && html.indexOf('yazi-boyutu.js') < html.indexOf('</head>'));
assert.match(oku('araclar/tekdosya.mjs'), /'yazi-boyutu\.js'/, 'tek dosyalık oyunun içine de gömülür');

/* çeviri: 12 px ve altı 11'in altına inmez, ikinci kez çevrilince değişmez */
const bir = cevir('.a{font-size:13px}.b{font-size:12px}.c{font-size:30px}');
assert.equal(bir, '.a{font-size:calc(13px*var(--yazi))}.b{font-size:max(11px,calc(12px*var(--yazi)))}.c{font-size:calc(30px*var(--yazi-b))}');
assert.equal(cevir(bir), bir);

function kur({ kayit = {}, ua = 'iPhone', sistem = 1, zoom = 1 } = {}) {
  const st = {}, at = {}, olay = [];
  const w = { dispatchEvent: e => olay.push(e.detail) };
  const document = { hidden: false, addEventListener() {}, body: { appendChild() {} }, documentElement: { style: { setProperty: (k, v) => { st[k] = +v; } }, setAttribute: (k, v) => { at[k] = v; } },
    createElement: t => t === 'canvas' ? { getContext: () => ({ measureText: () => ({ width: 240 }) }) } : { style: {}, remove() {}, offsetWidth: 240 * sistem, getBoundingClientRect: () => ({ width: 240 * sistem * zoom }) } };
  vm.runInNewContext(oku('public/yazi-boyutu.js'), { window: w, document, navigator: { userAgent: ua }, localStorage: { getItem: k => kayit[k] ?? null, setItem: (k, v) => { kayit[k] = v; } }, CustomEvent: class { constructor(t, o) { this.detail = o.detail; } } });
  return { Y: w.YaziBoyutu, st, at, olay, kayit };
}
{ const { Y, st, at, olay, kayit } = kur();
  assert.equal(Y.secim(), 'orta'); assert.deepEqual([st['--yazi'], st['--yazi-b'], at['data-yazi']], [1, 1, 'orta']);
  const o = Y.KADEME.map(k => { Y.ayarla(k); assert.equal(at['data-yazi'], k); assert.equal(st['--yazi'], Y.oran(k)); return st['--yazi']; });
  assert.equal(o.length, 4); assert.ok(o.every((x, i) => !i || x > o[i - 1]), 'her kademe bir öncekinden büyük'); assert.equal(o[1], 1);
  assert.equal(olay.at(-1).kademe, 'cokbuyuk'); assert.equal(kayit.mranduvYaziBoyutu, 'cokbuyuk');
  Y.ayarla('yok'); assert.equal(Y.secim(), 'cokbuyuk');
  assert.deepEqual(Y.KADEME.map(k => Y.etiket(k)), ['Küçük', 'Orta', 'Büyük', 'Çok büyük']); }
assert.equal(kur({ kayit: { mranduvYaziBoyutu: 'buyuk' } }).at['data-yazi'], 'buyuk', 'seçim yeniden açılışta korunur');
assert.equal(kur({ kayit: { mranduvYaziBoyutu: 'bozuk' } }).at['data-yazi'], 'orta');
/* telefonun kendi büyük yazısı iki kez büyütmez: Android çarpanı her boya uygular, bizim çarpan o kadar küçülür */
{ const { Y, st } = kur({ ua: 'Linux; Android 15', sistem: 1.3 });
  assert.equal(Y.sistem(), 1.3); assert.equal(Y.secim(), 'cokbuyuk'); assert.ok(Math.abs(st['--yazi'] * 1.3 - 1.3) < .01);
  Y.ayarla('orta'); assert.ok(Math.abs(st['--yazi'] * 1.3 - 1) < .01); }
{ const { Y, st } = kur({ ua: 'Linux; Android 15', zoom: 1.25 }); assert.equal(Y.sistem(), 1, 'sayfa yakınlaştırması sistem yazısı değildir'); assert.equal(Y.secim(), 'orta'); assert.equal(st['--yazi'], 1); }
/* sistem yazısı 1,3'ten büyük: seçim yapmayanın yazısı küçülmez, seçince seçtiği kademe geçerli olur */
{ const { Y, st } = kur({ ua: 'Linux; Android 15', sistem: 1.8 }); assert.deepEqual([st['--yazi'], st['--yazi-b'], Y.oran(), Y.secim()], [1, 1, 1.8, 'cokbuyuk']);
  Y.ayarla('cokbuyuk'); assert.ok(Math.abs(st['--yazi'] * 1.8 - 1.3) < .01); }
assert.equal(kur({ ua: 'iPhone', sistem: 1.3 }).Y.sistem(), 1);
console.log('yazı boyutu testi tamam');
