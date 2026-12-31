/* Tanımsız ad taraması (4.36): bir işlevde olmayan ada başvuru ancak o ekran çizilince patlar (maç günü kariyeri kilitleyen "kar is not defined").
   Bütün kaynak ayrıştırılır; kapsam zincirinde bulunmayan her ad ya tarayıcınındır ya da hatadır. */
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { parseAst } from 'rollup/parseAst';
const DIS = new Set(`undefined NaN Infinity arguments globalThis Object Array String Number Boolean Math JSON Date RegExp Map Set WeakMap WeakSet Promise Symbol Error TypeError SyntaxError Intl Proxy Reflect BigInt
  Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int8Array Int16Array Int32Array Float32Array Float64Array ArrayBuffer DataView parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent encodeURI decodeURI escape unescape
  window document navigator location history screen localStorage sessionStorage Storage indexedDB console alert confirm prompt fetch performance crypto structuredClone queueMicrotask btoa atob
  setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback getComputedStyle matchMedia innerWidth innerHeight devicePixelRatio scrollTo scrollX scrollY
  addEventListener removeEventListener dispatchEvent Event CustomEvent KeyboardEvent PointerEvent MutationObserver ResizeObserver IntersectionObserver NodeFilter Node Element HTMLElement DOMParser
  Image Audio AudioContext Blob File FileReader FormData URL URLSearchParams Headers Request Response AbortController TextEncoder TextDecoder CompressionStream DecompressionStream OffscreenCanvas Path2D ImageData DOMMatrix createImageBitmap
  Worker BroadcastChannel WebSocket CSS process SesAyar SesKurtarici Vitrin`.split(/\s+/));   // son üçü ortak parçalar: sayfaya ayrı yüklenir
const adlar = (p, ekle) => { if (!p) return; const t = p.type; if (t === 'Identifier') ekle(p.name); else if (t === 'ObjectPattern') p.properties.forEach(x => adlar(x.type === 'RestElement' ? x.argument : x.value, ekle)); else if (t === 'ArrayPattern') p.elements.forEach(x => adlar(x, ekle)); else if (t === 'AssignmentPattern') adlar(p.left, ekle); else if (t === 'RestElement') adlar(p.argument, ekle); };
const ISLEV = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/, cocuk = n => Object.entries(n).flatMap(([k, v]) => k === 'type' ? [] : Array.isArray(v) ? v : [v]).filter(x => x && typeof x.type === 'string');
/* var ve işlev adları: iç işlevlere girmeden bütün gövdeden */
const varlar = (n, ekle) => { if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => adlar(d.id, ekle)); for (const c of cocuk(n)) if (!ISLEV.test(c.type)) varlar(c, ekle); };
const blok = (L, ekle) => { for (let s of L) { if (/^Export(Named|Default)Declaration$/.test(s.type) && s.declaration) s = s.declaration; if (s.type === 'VariableDeclaration') s.declarations.forEach(d => adlar(d.id, ekle)); else if (/^(Function|Class)Declaration$/.test(s.type) && s.id) ekle(s.id.name); else if (s.type === 'ImportDeclaration') s.specifiers.forEach(x => ekle(x.local.name)); } };
export function tanimsizlar(kod) {
  const bul = new Set();
  const gez = (n, K) => {
    if (!n) return; const yeni = () => { const s = new Set(); K = [...K, s]; return a => s.add(a); }, t = n.type;
    if (t === 'Identifier') { if (!DIS.has(n.name) && !K.some(s => s.has(n.name))) bul.add(`${n.name} (satır ${kod.slice(0, n.start).split('\n').length})`); return; }
    if (t === 'ImportDeclaration' || t === 'BreakStatement' || t === 'ContinueStatement' || t === 'MetaProperty' || t === 'ExportAllDeclaration') return;
    if (t === 'ExportNamedDeclaration') { if (n.declaration) gez(n.declaration, K); else if (!n.source) n.specifiers.forEach(x => gez(x.local, K)); return; }
    if (t === 'LabeledStatement') return gez(n.body, K);
    if (t === 'MemberExpression') { gez(n.object, K); if (n.computed) gez(n.property, K); return; }
    if (t === 'Property' || t === 'MethodDefinition' || t === 'PropertyDefinition') { if (n.computed) gez(n.key, K); gez(n.value, K); return; }
    if (t === 'UnaryExpression' && n.operator === 'typeof' && n.argument.type === 'Identifier') return;
    if (ISLEV.test(t)) { const e = yeni(); if (n.id) e(n.id.name); n.params.forEach(p => adlar(p, e)); varlar(n.body, e); n.params.forEach(p => gez(p, K)); gez(n.body, K); return; }
    if (t === 'Program' || t === 'BlockStatement' || t === 'StaticBlock') { const e = yeni(); blok(n.body, e); if (t === 'Program') varlar(n, e); }
    else if (t === 'SwitchStatement') blok(n.cases.flatMap(c => c.consequent), yeni());
    else if (t === 'ForStatement') blok([n.init].filter(Boolean), yeni());
    else if (t === 'ForOfStatement' || t === 'ForInStatement') blok([n.left], yeni());
    else if (t === 'CatchClause') adlar(n.param, yeni());
    else if ((t === 'ClassDeclaration' || t === 'ClassExpression') && n.id) yeni()(n.id.name);
    for (const c of cocuk(n)) gez(c, K);
  };
  gez(parseAst(kod), []); return [...bul];
}
// tarayıcının kendisi: hatayı görür, geçerli kullanımı suçlamaz
assert.deepEqual(tanimsizlar('function f(S) { return `${g(kar)}`; } const g = x => x;'), ['kar (satır 1)']);
assert.deepEqual(tanimsizlar('import a, { b as c } from "x"; const { d, e: [f = d], ...h } = a; for (const i of f) { if (i) var j = c; } try { h(j); } catch (k) { k.l({ m: 1, d }); } n: for (;;) break n; export { d as o }; class P { q() { return P; } }'), []);
const kok = new URL('../src/', import.meta.url), dosya = readdirSync(kok, { recursive: true }).filter(x => x.endsWith('.js')), kusur = [];
for (const x of dosya) for (const b of tanimsizlar(readFileSync(new URL(x.split('\\').join('/'), kok), 'utf8'))) kusur.push(`${x}: ${b}`);
assert.ok(dosya.length > 60); assert.deepEqual(kusur, [], 'tanımsız ad');
console.log(`tanımsız ad testi tamam · ${dosya.length} dosya`);
