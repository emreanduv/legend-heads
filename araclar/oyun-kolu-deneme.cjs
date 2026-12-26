// Oyun kolu denemesi: oyun yalnız (taklit) kolla açılıştan oyuna kadar oynanır; fare ve klavye kullanılmaz.
// Kullanım: node araclar/oyun-kolu-deneme.cjs [görüntü klasörü]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const cikti = process.argv[2]; let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
const D = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, geri: 8, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1280, height: 720 } }), sh = []; s.on('pageerror', (e) => sh.push(e.message));
  await s.addInitScript(() => { const g = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.__kol = g; navigator.getGamepads = () => [g]; });
  await s.goto('file://' + path.join(__dirname, '..', 'www', 'index.html')); await s.waitForTimeout(1200);
  const tut = (t, v) => s.evaluate(([i, v]) => { __kol.buttons[i] = { pressed: !!v, value: v }; }, [D[t], v]);
  const bas = async (t, ms = 140) => { await tut(t, 1); await s.waitForTimeout(ms); await tut(t, 0); await s.waitForTimeout(170); };
  const odak = () => s.evaluate(() => { const o = document.querySelector('.lh-odak'); return o ? o.id || o.textContent.trim().slice(0, 20) : null; });
  const foto = (n) => cikti && s.screenshot({ path: path.join(cikti, n + '.png') });
  if (cikti) fs.mkdirSync(cikti, { recursive: true });
  const eksen = (i, v) => s.evaluate(([i, v]) => { __kol.axes[i] = v; }, [i, v]), sec = async (id, n = 14) => { for (let i = 0; i < n && await odak() !== id; i++) await bas(await s.evaluate(([id, i]) => { const o = document.querySelector('.lh-odak'), h = document.getElementById(id); if (!o || !h) return 'asa'; const a = o.getBoundingClientRect(), b = h.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top - a.top; return Math.abs(y) > 8 && !(i % 3 === 2 && Math.abs(x) > 8) ? (y > 0 ? 'asa' : 'yuk') : x > 0 ? 'sag' : 'sol'; }, [id, i])); return await odak() === id; };
  await bas('a', 260); await s.waitForTimeout(500); h(!(await s.evaluate(() => !!document.querySelector('[data-k=tr]'))), 'dil A ile seçildi'); await bas('yuk'); await foto('menu');
  const ac = (id) => s.evaluate((i) => !document.getElementById(i).hidden, id);
  h(await sec('howBtn'), 'menüde odak geziyor: ' + await odak()); await bas('a'); h(await ac('howOv'), 'Nasıl Oynanır açıldı'); await s.waitForTimeout(200);
  const k = () => s.evaluate(() => { const o = document.getElementById('howOv'); return [Math.round(o.scrollTop), o.scrollHeight - o.clientHeight]; }), u = await k(); await foto('yardim'); await bas('asa'); const v = await k(); for (let i = 0; i < 9; i++) await bas('asa', 60); const w = await k(); h(u[0] < 5 && (u[1] < 9 || (v[0] > 40 && w[0] > w[1] - 60)), `yardım metni kolla kayıyor: ${u[0]} → ${v[0]} → ${w[0]} / ${w[1]}`); await bas('b'); h(!(await ac('howOv')), 'B ile geri');
  h(await sec('setBtn'), 'Ayarlar düğmesi'); await bas('a'); h(await ac('setOv'), 'Ayarlar açıldı: ' + await odak()); await foto('ayar'); await bas('b'); h(!(await ac('setOv')), 'B ayarları kapattı');
  h(await sec('playBtn'), 'Oyna düğmesi'); for (let i = 0; i < 12 && !(await s.evaluate(() => __LH.live() && !__LH.rhDur())); i++) { await bas('a'); await s.waitForTimeout(500); } h(await s.evaluate(() => __LH.live()), 'yalnız kolla maça girildi');
  for (let i = 0; i < 12 && await s.evaluate(() => __LH.rhDur() || __LH.kel().st !== 'play'); i++) { await bas('a'); await s.waitForTimeout(350); }
  await s.waitForTimeout(3000); for (let i = 0; i < 6 && await s.evaluate(() => __LH.rhDur()); i++) { await bas('a'); await s.waitForTimeout(400); }
  const oy = () => s.evaluate(() => __LH.kel()), x0 = await oy(); await eksen(0, 1); await s.waitForTimeout(500); await eksen(0, 0); const x1 = await oy(); h(x1.x > x0.x + 15, `sol çubuk koşturdu: ${Math.round(x0.x)} → ${Math.round(x1.x)} (${x1.st})`);
  await tut('b', 1); await s.waitForTimeout(160); const y1 = await oy(); await tut('b', 0); h(y1.y < x1.y - 5, 'B zıplattı'); await foto('oyun');
  await s.waitForTimeout(500); for (let i = 0; i < 4 && await s.evaluate(() => __LH.rhDur()); i++) await bas('a'); await bas('start'); h(await ac('pauseOv'), 'Start mola'); await foto('mola'); await bas('b'); h(await s.evaluate(() => __LH.live() && !__LH.durdu()), 'B ile devam');
  h(!sh.length, 'sayfa hatası yok ' + sh.slice(0, 3).join(' | ')); await b.close(); console.log('oyun-kolu-deneme hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message); process.exit(1); });
