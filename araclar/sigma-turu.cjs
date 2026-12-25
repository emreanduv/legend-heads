// G85 sığma turu (CBM): dil → görünüm → ana menü → yeni kariyer → bütün menü ekranları, Ayarlar, Kayıtlar, Editör, maç ve mola;
// 375×667 (küçük telefon), 390×844, 430×932 ve yatay 844×390. Aranan: sayfanın yatay taşması, ekran dışında kalan düğme
// (kendi içinde kayan şerit hariç), yazısı kesilen düğme (… ile kısaltılan hariç), ekrandan taşan ve kaymayan pencere.
// Kullanım: npm run build && (cd dist && python3 -m http.server 8765) &   node araclar/sigma-turu.cjs [adres]   → sorun varsa çıkış 1
const ADRES = process.argv[2] || 'http://localhost:8765/index.html';
const { chromium } = require('playwright');
const OLC = () => {
  const W = innerWidth, H = innerHeight, sorun = [];
  const kok = document.scrollingElement; if (kok.scrollWidth > W + 1) sorun.push(`sayfa yatay taşıyor ${kok.scrollWidth}>${W}`);
  for (const b of document.querySelectorAll('button, .btn, .tb, [data-act]')) {
    const r = b.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(b); if (cs.visibility === 'hidden') continue;
    let gizli = false, kay = false;
    for (let e = b.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none') { gizli = true; break; } if (/(auto|scroll)/.test(s.overflowX + s.overflowY) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) kay = true; }
    if (gizli) continue;
    const t = (b.textContent || '').trim().slice(0, 30);
    if (!kay && (r.right > W + 1 || r.left < -1)) sorun.push(`ekran dışı: "${t}" (${Math.round(r.left)}–${Math.round(r.right)})`);
    if (b.scrollWidth > b.clientWidth + 2 && cs.textOverflow !== 'ellipsis' && cs.overflow !== 'visible') sorun.push(`yazı kesik: "${t}" ${b.scrollWidth}>${b.clientWidth}`);
  }
  for (const m of document.querySelectorAll('.modal, [role=dialog], .md, .pencere')) {
    const r = m.getBoundingClientRect(); if (r.height < 2) continue; const s = getComputedStyle(m);
    if ((r.bottom > H + 1 || r.top < -1) && !/(auto|scroll)/.test(s.overflowY)) sorun.push(`pencere taşıyor: ${(m.className || '').toString().slice(0, 30)} ${Math.round(r.top)}–${Math.round(r.bottom)}>${H}`);
  }
  return [...new Set(sorun)];
};
(async () => {
  const b = await chromium.launch(); let toplam = 0;
  for (const [w, h] of [[375, 667], [390, 844], [430, 932], [844, 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const olc = async ad => { const s = await p.evaluate(OLC); if (s.length) { toplam += s.length; console.log(`${w}x${h} · ${ad}`); s.slice(0, 8).forEach(x => console.log('   ', x)); } };
    await p.goto(ADRES); await p.waitForTimeout(2500); await olc('dil');
    await p.click('text=Türkçe'); await p.waitForTimeout(600); await olc('görünüm');
    if (await p.$('[data-act=gorunumSec]')) await p.click('[data-act=gorunumSec][data-v=klasik]'); await p.waitForTimeout(1000); await olc('hoş geldin'); await p.click('[data-act=mdKapat]').catch(()=>{}); await p.waitForTimeout(300);   // G163'ten sonra görünüm sorulmaz (Otomatik)
    await olc('ana menü');
    const ayar = await p.$('[data-act=ayarlar], [data-act=nav][data-v=ayarlar]'); if (ayar) { await ayar.click(); await p.waitForTimeout(700); await olc('ayarlar'); await p.goBack().catch(()=>{}); await p.click('[data-act=mdKapat]').catch(()=>{}); await p.waitForTimeout(400); }
    await p.click('[data-act=yeniMod][data-v=serbest]'); await p.waitForTimeout(2000); await olc('kulüp seç'); await p.click('[data-act=yeniKulup][data-v=tr-gs]'); await p.waitForTimeout(600); await olc('menajer adı');
    await p.fill('input', 'Deneme Menajer'); await p.evaluate(() => document.querySelector('[data-act=baslat]').click()); await p.waitForTimeout(5000); await olc('açılış penceresi');
    for (let i = 0; i < 4; i++) { const k = await p.$('[data-act=rhKapat], [data-act=mdKapat], [data-act=mdOnay]'); if (k) { await k.click().catch(()=>{}); await p.waitForTimeout(400); } else break; }
    const navlar = [...new Set([...await p.$$eval('[data-act=nav]', a => a.map(x => x.dataset.v)), 'ayarlar', 'kayitlar', 'editor', 'arsiv'])];
    console.log(`${w}x${h} gezilen:`, navlar.join(' '));
    for (const v of navlar) { await p.evaluate(v => { let n = [...document.querySelectorAll('[data-act=nav]')].find(x => x.dataset.v === v); if (!n) { n = document.createElement('button'); n.dataset.act = 'nav'; n.dataset.v = v; (document.getElementById('app') || document.body).appendChild(n); } n.click(); }, v); await p.waitForTimeout(700); for (let i = 0; i < 3; i++) { const k = await p.$('[data-act=mdKapat]'); if (k) { await k.click().catch(()=>{}); await p.waitForTimeout(300); } } await olc(v); }
    await p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'mac'; b.dataset.v = 'izle'; (document.getElementById('app') || document.body).appendChild(b); b.click(); }); await p.waitForTimeout(2500);
    await olc('maç önü'); const bs = await p.$('[data-m=basla]'); if (bs) await bs.click().catch(()=>{}); await p.waitForTimeout(2500); await olc('maç');
    const dur = await p.$('[data-m=dur]'); if (dur) { await dur.click().catch(()=>{}); await p.waitForTimeout(600); await olc('mola'); }
    await p.close();
  }
  console.log(toplam ? `✗ ${toplam} sığma sorunu` : '✓ bütün ekranlar sığıyor'); await b.close(); process.exit(toplam ? 1 : 0);
})();
