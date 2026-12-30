/* Saha kenarı panolarında yalnız kendi markamız ve mağazada herkese açık ürünlerimiz döner */
import assert from 'node:assert';
import fs from 'node:fs';
import * as E from '../src/mac/egik.js';
const PANO_ANA = E.PANO_ANA[0], PANO_URUN = E.PANO_URUN.map(x => x[0]), adPool = () => E.adPool().map(x => x[0]);
const izinli = new Set([PANO_ANA, ...PANO_URUN]);
assert.equal(PANO_ANA, 'MR. ANDUV!'); assert.ok(PANO_URUN.length >= 8 && new Set(PANO_URUN).size === PANO_URUN.length);
const YASAK = /facebook|instagram|youtube|spotify|apple|tiktok|twitter|threads|linkedin|deezer|tidal|amazon|google|soundcloud|snapchat|whatsapp|telegram/i;
for (let i = 0; i < 20; i++) { const p = adPool(); for (const x of p) { assert.ok(izinli.has(x), 'pano: ' + x); assert.ok(!YASAK.test(x), x); } for (const u of izinli) assert.ok(p.includes(u), 'dönmüyor: ' + u); }
const vr = fs.readFileSync(new URL('../vr/index.html', import.meta.url), 'utf8').match(/PANOLAR = \[([^\]]+)\]/)[1];
for (const x of [...vr.matchAll(/'([^']+)'/g)].map(m => m[1])) assert.ok(izinli.has(x), 'VR panosu: ' + x);
console.log('pano testi tamam');
