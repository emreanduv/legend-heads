/* iOS işaret denetimi: ◀ ▶ ⏵ ⏸ ⏭ ⏮ arkasında metin biçimi seçicisi (U+FE0E) olmazsa iPhone bunları renkli emoji kutusu çizer. Kural kaptan-mecit/araclar/turkce-yazi-kontrol.py ile aynı; burada kaynakta aranır ki kopya aşamasına kalmasın. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const kok = new URL('../', import.meta.url), R = /[◀▶⏵⏸⏭⏮](?!\uFE0E|\uFE0F|\\u\{?fe0e|&#xfe0e;|\\fe0e)/giu, B = /\uFFFD/gu;
const kotu = s => [...s.matchAll(R), ...s.matchAll(B)].map(m => m.index);
assert.deepEqual([kotu('⏸ dur').length, kotu('⏸\uFE0E dur').length, kotu("'⏸\\uFE0E dur'").length, kotu('▶&#xFE0E;').length, kotu('\uFFFD').length], [1, 0, 0, 0, 1], 'denetim kendi örneklerini ayırmalı');
const dosya = ['index.html', ...['src', 'public'].flatMap(d => readdirSync(new URL(d, kok), { recursive: true }).map(f => `${d}/${f}`))].filter(f => /\.(html|css|js|mjs)$/.test(f) && !/\.min\.|vendor|libs\//.test(f));
assert.ok(dosya.length > 100, `${dosya.length} dosya`);
const bulgu = dosya.flatMap(f => { const s = readFileSync(new URL(f, kok), 'utf8'); return kotu(s).map(i => `${f}:${s.slice(0, i).split('\n').length} ${JSON.stringify(s.slice(i, i + 24))}`); });
assert.equal(bulgu.length, 0, `U+FE0E'siz işaret ya da bozuk karakter:\n${bulgu.join('\n')}`);
console.log(`iOS işaret testi tamam · ${dosya.length} dosya`);
