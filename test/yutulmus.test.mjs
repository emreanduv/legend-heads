/* Satır sonu yorumuna yutulmuş kod (4.35.1): iki satır birleşince depo.js'te onerror/onabort yorumun içinde kalmış, kesilen kayıt hiç sonuçlanmamıştı. */
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { parseAst } from 'rollup/parseAst';
const KOD = /[\w$\])]\s*=\s*[^=\s][^;]*;|=>|[\w$]\([^)]*\)\s*;|\b(const|let|return|await)\s[^;]*;/;
export function yutulmus(kod) {
  const A = [...kod.matchAll(/\/\*[\s\S]*?\*\//g)].map(m => [m.index, m.index + m[0].length]), bul = [];
  const gez = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(gez); if (n.type === 'Literal' || n.type === 'TemplateElement') A.push([n.start, n.end]); for (const k in n) if (k !== 'type') gez(n[k]); };
  gez(parseAst(kod)); let ofs = 0;
  kod.split('\n').forEach((s, no) => { for (let j = s.indexOf('//'); j >= 0; j = s.indexOf('//', j + 1)) if (!A.some(([a, b]) => ofs + j >= a && ofs + j < b)) { if (KOD.test(s.slice(j + 2))) bul.push(`${no + 1}: ${s.slice(j, j + 120)}`); break; } ofs += s.length + 1; });
  return bul;
}
assert.equal(yutulmus('t.oncomplete = () => res(1);   // yok olan null döner t.onerror = () => res(null);').length, 1);
assert.equal(yutulmus('a();   // sonuç yazılır b(); c();').length, 1);
assert.deepEqual(yutulmus('const u = "https://a.b/c;d=1;"; // iyi oyuncu tutulur; genç de (18 yaş)\nconst v = `//${u} = 1;`;'), []);
const kok = new URL('../src/', import.meta.url), D = readdirSync(kok, { recursive: true }).filter(x => x.endsWith('.js')), K = [];
for (const x of D) for (const b of yutulmus(readFileSync(new URL(x.split('\\').join('/'), kok), 'utf8'))) K.push(`${x}:${b}`);
assert.ok(D.length > 60); assert.deepEqual(K, [], 'yoruma yutulmuş kod');
console.log(`yutulmuş kod testi tamam · ${D.length} dosya`);
