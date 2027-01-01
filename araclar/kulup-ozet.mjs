/* Kulüpleri gerçek adıyla aramak için özet tablosu: src/data/kulupOzet.js
   Anahtar kulübün oyundaki kimliği (tsdb = Wikidata kimliğinin özeti), değer adının ve yaygın adlarının sözcük özetleri (FNV-1a).
   Kaynak Wikidata (CC0). Hiçbir gerçek ad dosyaya ya da ekrana yazılmaz. Kullanım: node araclar/kulup-ozet.mjs */
import fs from 'node:fs';
import { hash } from '../src/core/rng.js';
import { katlaG, birlesik } from '../src/core/gercekAra.js';
import T from '../src/data/turetilmis.js';
const UA = { 'User-Agent': 'futbol-oyunu-veri/1.0', Accept: 'application/json' }, bekle = ms => new Promise(r => setTimeout(r, ms));
async function al(u, deneme = 5) {
  for (let i = 1; i <= deneme; i++) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(75000) }); if (r.ok) return await r.json(); console.log('  yanıt', r.status); if (r.status === 429) await bekle(+(r.headers.get('retry-after') || 30) * 1000); } catch (e) { console.log('  hata', e.name); } await bekle(4000 * i); }
  return null;
}
const sparql = async q => (await al('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), 2))?.results.bindings;

const aranan = new Set(Object.values(T.ligler).flatMap(l => l.kulupler.map(k => k.tsdb))), bulunan = new Map();
const iso = [...new Set(Object.keys(T.ligler).map(k => k.toUpperCase()))].flatMap(k => k === 'EN' || k === 'SC' ? ['GB'] : [k]);
/* bulunan kimlikler isteğe bağlı dosyada tutulur (KIMLIK=yol): yarıda kalan iş baştan sorulmaz. İçinde ad yoktur */
const DOSYA = process.env.KIMLIK, K0 = DOSYA && fs.existsSync(DOSYA) ? JSON.parse(fs.readFileSync(DOSYA, 'utf8')) : { q: [], u: [] };
for (const q of K0.q) if (aranan.has(hash(q))) bulunan.set(q, hash(q));
for (const u of [...new Set(iso)]) {
  if (K0.u.includes(u)) continue;
  const ulke = u === 'NL' ? 'VALUES ?u { wd:Q55 }' : `?u wdt:P297 "${u}"`, sor = yol => sparql(`SELECT DISTINCT ?c WHERE { ${ulke} . ?c wdt:P17 ?u ; ${yol} wd:Q476028 }`);
  const R = await sor('wdt:P31/wdt:P279*') || await sor('wdt:P31');      // alt sınıflı sorgu büyük ülkede zaman aşımına düşebilir
  if (!R) { console.log(u, 'alınamadı'); continue; }
  for (const x of R) { const q = x.c.value.split('/').pop(), a = hash(q); if (aranan.has(a)) bulunan.set(q, a); }
  K0.u.push(u); if (DOSYA) fs.writeFileSync(DOSYA, JSON.stringify({ q: [...bulunan.keys()], u: K0.u }));
  console.log(u, R.length, '→', bulunan.size, '/', aranan.size); await bekle(1500);
}
const KOK = 'https://raw.githubusercontent.com/emreanduv/emreanduv.github.io/HEAD/araclar/onbellek_kulup.json';
for (const q of Object.values(await al(KOK) || {})) if (typeof q === 'string' && aranan.has(hash(q))) bulunan.set(q, hash(q));
console.log('önbellekle', bulunan.size);

const cikti = {}, Q = [...bulunan.keys()], say = new Map();
for (let i = 0; i < Q.length; i += 50) {
  const d = await al('https://www.wikidata.org/w/api.php?' + new URLSearchParams({ action: 'wbgetentities', ids: Q.slice(i, i + 50).join('|'), props: 'labels|aliases', languages: 'tr|en|de|es|it|fr|pt|nl|mul', format: 'json' }));
  if (!d) throw new Error('adlar alınamadı');
  for (const [q, e] of Object.entries(d.entities)) {
    const ad = [...Object.values(e.labels || {}).map(x => x.value), ...Object.values(e.aliases || {}).flat().map(x => x.value)], oz = new Set();
    for (const a of ad) { const s = a.replace(/\s*\(.*?\)/g, ''); for (const t of katlaG(s)) oz.add(hash(t)); const b = birlesik(s); if (b) oz.add(hash(b)); }
    if (oz.size) cikti[bulunan.get(q) ?? hash(q)] = [...oz]; for (const h of oz) say.set(h, (say.get(h) || 0) + 1);
  }
  await bekle(500);
}
/* çok kulüpte geçen sözcük (kulüp türü kısaltmaları) tek başına ayırt etmez: aramada sayılmaz */
const genel = [...say].filter(([, n]) => n > 12).map(x => x[0]), G = new Set(genel);
for (const k in cikti) { cikti[k] = cikti[k].filter(h => !G.has(h)).sort((a, b) => a - b); if (!cikti[k].length) delete cikti[k]; }
fs.writeFileSync('src/data/kulupOzet.js', `/* Otomatik üretildi (araclar/kulup-ozet.mjs). Kaynak: Wikidata (CC0). Yalnız sözcük özetleri; gerçek ad yoktur. */\nexport const GENEL = ${JSON.stringify(genel.sort((a, b) => a - b))};\nexport default ${JSON.stringify(cikti)};\n`);
console.log('kulüp', Object.keys(cikti).length, '/', aranan.size, '· genel sözcük', genel.length, '· boyut', fs.statSync('src/data/kulupOzet.js').size);
