/* Türetilmiş dünya verisini (emreanduv.github.io/veri/cbm/v1/dunya.json) oyuna gömer: src/data/turetilmis.js
   Kullanım: node araclar/veri-al.mjs [yerel-dosya.json]   (dosya verilmezse internetten indirir) */
import fs from 'node:fs';
const URL = 'https://emreanduv.github.io/veri/cbm/v1/dunya.json';
const kaynak = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : await (await fetch(URL)).text();
const d = JSON.parse(kaynak);
const n = Object.values(d.ligler).reduce((s, l) => s + l.kulupler.reduce((t, k) => t + k.oyuncular.length, 0), 0);
if (n < 1500) throw new Error('Veri eksik: ' + n + ' oyuncu');
fs.writeFileSync('src/data/turetilmis.js', `/* Otomatik üretildi (araclar/veri-al.mjs) · ${d.sezon} · ${d.guncel || ''}\n   ${d.not} */\nexport default ${JSON.stringify(d)};\n`);
console.log('turetilmis.js yazıldı:', n, 'oyuncu');
