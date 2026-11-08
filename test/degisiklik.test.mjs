/* Oyuncu değişikliği ve uzatma denetimi (ekransız): node test/degisiklik.test.mjs [maç sayısı]
   90 dakikada en fazla 5 değişiklik / 3 ara; uzatmada 6 / 4; asistan menajerin takımında değişiklik yapar; penaltılar biter. */
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { motorKur } from '../src/mac/motor.js';
const D = dunyaUret(20261023, (await import('../src/data/turetilmis.js')).default);
const n = +(process.argv[2] || 60);
const hata = [], kontrol = (k, m) => { if (!k) hata.push(m); };
const paket = id => { const xi = ilk11(D, id), set = new Set(xi.map(o => o.id)); return { xi, dizilis: '4-4-2', yedek: D.kulupler[id].oyuncular.map(x => D.oyuncular[x]).filter(o => !set.has(o.id) && !o.sakat).sort((a, b) => b.ca - a.ca).slice(0, 9), gorev: {}, zihniyet: 'dengeli', pres: 'orta' }; };
const tr = D.ligler.tr.kulupler;
let uzatma = 0, pen = 0, top = [0, 0], sayi = [0, 0], dk = [], asistanDeg = 0, sakat = 0;
for (let i = 0; i < n; i++) {
  const a = tr[i % tr.length], b = tr[(i * 7 + 3) % tr.length]; if (a === b) continue;
  const M = motorKur({ takimlar: [paket(a), paket(b)], uzatmaFark: 0 });
  M.izleyici = true; M.yonetici = 0; M.asistan[0] = i % 2 === 0;   // menajer takımı: yarısında asistan açık
  M.adlar('A', 'B'); M.baslat(0);
  let g = 0; while (!M.bitti && g++ < 3e6) M.adim(1 / 60);
  kontrol(M.bitti, 'maç bitmedi');
  const s = M.sonuc();
  if (s.uz) { uzatma++; kontrol(s.skor[0] === s.skor[1], 'uzatma ama 90 dk eşit değil'); if (s.uz.pen) { pen++; kontrol(s.uz.pen[0] !== s.uz.pen[1], 'penaltılar berabere'); kontrol(s.toplamSkor[0] === s.toplamSkor[1], 'penaltı ama uzatma eşit değil'); } else kontrol(s.uz.uzatma[0] !== s.uz.uzatma[1], 'uzatma bitti, eşit, penaltı yok'); }
  else kontrol(s.skor[0] !== s.skor[1], 'eşit bitti ama uzatma yok');
  for (let t = 0; t < 2; t++) {
    const d = M.degisiklik[t], lim = s.uz ? 6 : 5, ara = s.uz ? 4 : 3;
    kontrol(d.sayi <= lim, `takım ${t}: ${d.sayi} değişiklik (> ${lim})`);
    kontrol(d.an.size <= ara, `takım ${t}: ${d.an.size} ara (> ${ara})`);
    top[t] += d.sayi; sayi[t]++;
    if (t === 0 && !M.asistan[0]) kontrol(d.sayi === 0, 'asistan kapalıyken menajer takımında değişiklik yapıldı');
  }
  for (const o of s.olaylar) { if (o.tur === 'degisiklik') { dk.push(o.dk); if (o.metin.includes('🤖')) asistanDeg++; } if (o.tur === 'sakat') sakat++; }
  if (i < 3) console.log(s.olaylar.filter(o => /degisiklik|pen|devre|bitti/.test(o.tur)).map(o => `${o.dk}' ${o.metin}`).join('\n'), '\n');
}
dk.sort((x, y) => x - y);
console.log(`${n} maç · uzatma ${uzatma} · penaltı ${pen} · ort. değişiklik rakip ${(top[1] / sayi[1]).toFixed(1)} · menajer(asistan yarı) ${(top[0] / sayi[0]).toFixed(1)} · asistan değişikliği ${asistanDeg} · sakatlık ${sakat}`);
console.log('değişiklik dakikaları (çeyrekler):', [0.1, 0.25, 0.5, 0.75, 0.9].map(q => dk[Math.floor(q * dk.length)]).join(' / '));
if (hata.length) { console.log('HATALAR'); for (const h of [...new Set(hata)]) console.log(' ✗', h); process.exit(1); }
console.log('değişiklik testi tamam');
