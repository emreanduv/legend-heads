/* Yardımcının iki izni (4.34): taktik izni kapalıyken hiçbir skorda menajerin dizilişi ve zihniyeti değişmez; izlenen maç, "sonucu gör", hızlı maç ve millî hızlı maç dahil. Rakip kendi taktiğini değiştirmeyi sürdürür. */
import assert from 'node:assert';
import fs from 'node:fs';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik } from '../src/core/taktik.js';
import { oneriler } from '../src/mac/yardimci.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
import { otoDegTercihi, otoTaktikTercihi, otoTaktikTercihiYaz, atlaNot } from '../src/mac/tercih.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, A = rakipTaktik(D, L[1]), R = rakipTaktik(D, L[6]);
const P = t => ({ ...t, xi: t.ilk11.map(k => D.oyuncular[k]), yedek: t.yedek.map(k => D.oyuncular[k]), gorev: {}, zihniyet: 'dengeli', pres: 'orta' });
/* yol: izle (devre arasında durur), sonuc (izlerken sonuca atla), hizli (ekransız); izin: [oyuncu, taktik] */
const oyna = (yol, izin, fark, s, plan = null) => {
  const M = motorKur({ takimlar: [{ ...P(A), plan }, P(R)], rnd: rng(s) }); M.adlar('A', 'B'); M.menajer = 0; M.asistan[0] = izin[0]; M.asistanTaktik[0] = izin[1]; M.izleyici = yol !== 'hizli'; if (M.izleyici) M.yonetici = 0; M.devreBekle = yol === 'izle'; M.baslat(0);
  let dz = 0, zh = 0, rk = 0, on = 0, n = 0; const ilk = M.dz[0], rilk = M.dz[1];
  while (!M.bitti && n++ < 3e5) {
    const dk = M.clock / 60; if (M.devreArasi) M.devreDevam(); if (yol === 'sonuc' && dk > 50) M.izleyici = false;
    if (dk > 40 && !M.duran) { M.skor[0] = Math.max(0, fark); M.skor[1] = Math.max(0, -fark); }
    M.adim(1 / 30); if (M.dz[0] !== ilk) dz = 1; if (M.T[0].zihniyet !== 'dengeli') zh = 1; if (M.dz[1] !== rilk) rk = 1;
    if (n % 60 === 0 && oneriler(M, 0).some(o => o.eylem[0] === 'dizilis')) on = 1;
  }
  return { dz, zh, rk, on, deg: M.degisiklik[0].sayi, son: [M.dz[0], M.T[0].zihniyet] };
};
let acik = 0, rakip = 0, oneri = 0, deg = 0;
for (const yol of ['izle', 'sonuc', 'hizli']) for (const fark of [-3, -1, 0, 1, 3]) {
  const s = 40 + fark, k = oyna(yol, [true, false], fark, s); assert.ok(!k.dz && !k.zh, `izin yokken taktik değişti: ${yol}, fark ${fark}`); rakip += k.rk; oneri += k.on; deg += k.deg;
  const a = oyna(yol, [false, true], fark, s); acik += a.dz; if (yol === 'izle') assert.equal(a.deg, 0, 'oyuncu izni kapalıyken değişiklik yapıldı');
}
assert.ok(rakip > 0, 'rakip kendi dizilişini değiştirebilmeli'); assert.ok(oneri > 0, 'izin kapalıyken yardımcı dizilişi önermeli'); assert.ok(deg > 0, 'oyuncu izni açıkken yardımcı değişiklik yapar'); assert.ok(acik > 0, 'taktik izni açıkken yardımcı dizilişi değiştirir');
// düğmenin yanındaki yazı ne diyorsa o olur: iki izin de kapalıyken "sonuca git" ve hızlı sonuçta yardımcı değiştirir, dizilişe dokunmaz
{ let n = 0; for (const yol of ['sonuc', 'hizli']) for (const fark of [-1, 0, 1]) { const x = oyna(yol, [false, false], fark, 90 + fark); n += x.deg; assert.ok(!x.dz && !x.zh); } assert.ok(n >= 12, `atlanan altı maçta ${n} değişiklik`);
  const yaz = (en, x = {}) => atlaNot(en, { ad: '', taktik: false, ...x }); assert.ok(/yardımcın yapar.*dokunmaz/.test(yaz(false)) && /assistant makes.*does not touch/.test(yaz(true)));
  assert.ok(/kuralların işler/.test(yaz(false, { kural: true })) && /yaptığın değişiklikler kalır/.test(yaz(false, { elle: true })) && /Dizilişi ve zihniyeti de değiştirebilir/.test(yaz(false, { taktik: true }))); }
// menajer izlerken kendisi değiştirip sonuca giderse yardımcı yalnız sakatlıkta karışır
{ const M = motorKur({ takimlar: [P(A), P(R)], rnd: rng(33) }); M.adlar('A', 'B'); M.menajer = 0; M.izleyici = true; M.yonetici = 0; M.devreBekle = false; M.baslat(0); while (M.clock < 50 * 60) M.adim(1 / 30);
  const c = M.players.find(p => p.team === 0 && p.hat === 'O'); assert.ok(M.degistir(0, c, M.T[0].yedek.find(o => o.mevki !== 'KL'), true)); assert.ok(M.degisiklik[0].elle); M.izleyici = false; M.sonucaGit(); const sak = M.sakatlar.filter(x => x[0] === 0).length; assert.ok(M.degisiklik[0].sayi <= 1 + sak, `${M.degisiklik[0].sayi} değişiklik, ${sak} sakat`); }
// maç planı üç yolda da işler ve korunur: plan ne dediyse maç öyle biter, yardımcının taktik izni açık olsa bile
{ const DZ = A.dizilis === '5-4-1' ? '4-4-2' : '5-4-1', is = { dk: 60, is: 'iki' }, plan = { iki: { dizilis: DZ, zihniyet: 'savunma', pres: 'dusuk' }, onde: is, geride: is, sonra: { dk: 60, is: '' } }, hucum = { ...plan, onde: { dk: 60, is: 'hucum' }, geride: { dk: 60, is: 'hucum' } };
  for (const yol of ['izle', 'sonuc', 'hizli']) for (const fark of [-3, 1]) for (const ac of [false, true]) {
    assert.deepEqual(oyna(yol, [true, ac], fark, 70 + fark, plan).son, [DZ, 'savunma'], `plan korunmadı: ${yol}, fark ${fark}, izin ${ac}`);
    if (!ac) assert.deepEqual(oyna(yol, [true, ac], fark, 70 + fark, hucum).son, [A.dizilis, 'hucum'], `plan yalnız zihniyeti değiştirmeli: ${yol}, fark ${fark}`); } }
// tercih: eski kayıtta oyuncu seçimi korunur, taktik izni kapalı gelir
const kutu = { 'cbm4.otoDeg': '0' }; globalThis.localStorage = { getItem: k => kutu[k] ?? null, setItem: (k, v) => { kutu[k] = v; } };
assert.equal(otoDegTercihi(), false); assert.equal(otoTaktikTercihi(), false); otoTaktikTercihiYaz(true); assert.equal(otoTaktikTercihi(), true); assert.equal(otoDegTercihi(), false); delete kutu['cbm4.otoDeg']; assert.equal(otoDegTercihi(), true);
// menajerin maçını kuran üç yer de motora takımını ve iznini söyler
for (const d of ['main.js', 'core/millitakim.js', 'mac/egik.js']) { const k = fs.readFileSync(new URL('../src/' + d, import.meta.url), 'utf8'); assert.ok(/M\.menajer = /.test(k) && /M\.asistanTaktik\[[^\]]+\] = otoTaktikTercihi\(\)/.test(k), d); }
console.log(`yardımcı izinleri testi tamam · izinle ${acik}/15 maçta diziliş değişti, izinsiz 0/15; rakip ${rakip}/15; öneri ${oneri}/15`);
