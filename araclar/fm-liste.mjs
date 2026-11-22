// Mr. Anduv! FM listesini katalogdan yeniler: node araclar/fm-liste.mjs <katalog.json>
import fs from 'fs';
const k = JSON.parse(fs.readFileSync(process.argv[2] || '../emreanduv.github.io/muzik/katalog.json', 'utf8'));
const L = k.map(x => ({ d: 'https://emreanduv.github.io/muzik/' + x.d, ad: x.ad }));
fs.writeFileSync(new URL('../src/muzik/liste.js', import.meta.url), `/* Mr. Anduv! FM şarkı listesi: emreanduv.github.io muzik/katalog.json'dan üretildi (araclar/fm-liste.mjs). Şarkılar çevrimiçi çalınır. */\nexport const FM_LISTE = { parcalar: ${JSON.stringify(L)} };\n`);
console.log(L.length, 'şarkı');
