/* Dosya dışarı verme: "kaydedildi" yalnız kabuk gerçekten kaydedildi derse; vazgeçme ve hata ayrı söylenir. node test/dosya-ver.test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then(a => { this.result = 'data:x;base64,' + Buffer.from(a).toString('base64'); this.onload(); }); } };
const { dosyaVer, dosyaSozu } = await import('../src/ui/dosyaVer.js');
const { DILK } = await import('../src/core/metin.js');
const blob = new Blob([new Uint8Array([31, 139, 0, 255])], { type: 'application/octet-stream' });
let gelen; const kabuk = (ver, varMi = true) => { globalThis.window = { Capacitor: { isNativePlatform: () => true, isPluginAvailable: () => varMi, Plugins: ver ? { Dosya: { ver } } : {} } }; };
for (const d of ['kaydedildi', 'paylasildi', 'belirsiz', 'vazgecildi']) { kabuk(async x => { gelen = x; return { durum: d }; }); assert.equal(await dosyaVer(blob, 'a.cbm'), d); }
assert.deepEqual([gelen.ad, gelen.yol, gelen.tur, [...Buffer.from(gelen.veri, 'base64')]], ['a.cbm', 'kaydet', 'application/octet-stream', [31, 139, 0, 255]], 'içerik bozulmadan gider');
kabuk(async () => ({})); assert.equal(await dosyaVer(blob, 'a'), 'olmadi', 'sonuç bilinmiyorsa kaydedildi denmez');
kabuk(async () => { throw Object.assign(new Error('x'), { code: 'MESGUL' }); }); assert.equal(await dosyaVer(blob, 'a'), 'mesgul');
kabuk(async () => { throw new Error('yazılamadı'); }); assert.equal(await dosyaVer(blob, 'a'), 'olmadi');
kabuk(null); assert.equal(await dosyaVer(blob, 'a'), 'eski', 'eski kabuk: sessizce blob indirmeye düşmez');
kabuk(async () => ({ durum: 'kaydedildi' }), false); assert.equal(await dosyaVer(blob, 'a'), 'eski');
globalThis.window = {}; let tik = 0; globalThis.document = { body: { appendChild() {} }, createElement: () => ({ click() { tik++; }, remove() {} }) };
{ const st = globalThis.setTimeout; globalThis.setTimeout = f => st(f, 0); assert.equal(await dosyaVer(blob, 'a'), 'basladi'); globalThis.setTimeout = st; } assert.equal(tik, 1);
for (const en of [false, true]) { DILK.en = en; const L = ['kaydedildi', 'paylasildi', 'belirsiz', 'vazgecildi', 'mesgul', 'eski', 'basladi', 'olmadi'].map(d => dosyaSozu(d, ['Kayıt dosyası', 'Save file']));
  assert.equal(new Set(L).size, L.length); assert.equal(L.filter(x => en ? / saved$/.test(x) && !/not saved/.test(x) : / kaydedildi$/.test(x)).length, 1); }
assert.ok(!/a\.download/.test(readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')), 'main.js dosyayı yalnız dosyaVer ile verir');
console.log('dosya verme testi tamam');
