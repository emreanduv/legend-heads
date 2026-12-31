/* dist/ → tek dosya: Oyna.html (çift tıklayınca internetsiz açılır; JS, CSS ve yazı tipleri içinde). */
import fs from 'node:fs'; import path from 'node:path';
const D = 'dist', A = path.join(D, 'assets');   // çalıştırma: proje kökünden
let html = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
let css = '', js = '';
for (const f of fs.readdirSync(A)) { if (f.endsWith('.css')) css = fs.readFileSync(path.join(A, f), 'utf8'); if (f.endsWith('.js')) js = fs.readFileSync(path.join(A, f), 'utf8'); }
// yazı tipleri: woff2 gömülür, woff yedekleri atılır
css = css.replace(/url\(\.?\/?([^)]+?\.woff2)\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(A, path.basename(f))).toString('base64')})`)
         .replace(/,\s*url\([^)]*?\.woff\)\s*format\(["']woff["']\)/g, '');
const ikon = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(D, 'icon.svg')).toString('base64');
html = html.replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, '').replace('./icon.svg', ikon)
  .replace('</head>', () => `<style>${css}</style>\n</head>`).replace('</body>', () => `<script type="module">${js.replace(/<\/script/g, '<\\/script')}</script>\n</body>`);   // işlevli değiştirme: $' gibi kalıplar bozmasın
// oyun kolu da içinde: yanındaki dosya olmadan çift tıklayınca çalışsın
for (const ad of ['oyun-kolu.js', 'yazi-boyutu.js']) {
  const ETIKET = `<script src="${ad}"></script>`; if (!html.includes(ETIKET)) throw new Error('index.html içinde ' + ad + ' yok');
  html = html.replace(ETIKET, () => `<script>${fs.readFileSync(path.join(D, ad), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`);
}
fs.writeFileSync('Oyna.html', html);
console.log('Oyna.html', (html.length / 1024).toFixed(0), 'KB');
