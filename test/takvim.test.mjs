// Gün gün sezon: takvim, gelen kutusu, haberler, ilişkiler, basın. node test/takvim.test.mjs [sezon]
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as SZ from '../src/core/sezon.js';
import { altLigKur } from '../src/core/altlig.js';
import { sezonSonu, yeniSezon, kisDonemi } from '../src/core/kariyer.js';
import { rng, hash } from '../src/core/rng.js';
import { kupalariKur, eksikKulupler } from '../src/core/kupa.js';
import { takvimHazirla, gunGec, macSonrasi, sezonSonuHaberleri, yeniSezonTakvim, gunDurumu } from '../src/core/gunluk.js';
import { basinKur, basinUygula } from '../src/core/basin.js';
import { gunAl } from '../src/core/takvim.js';
import { takimMorali, moralYazi } from '../src/core/iliski.js';
import { trKayitlari } from '../src/core/arsiv.js';
import { kopukMu } from '../src/core/kayit.js';
const SEZON = +(process.argv[2] || 2);
const D = dunyaUret(11, T); altLigKur(D);
const kid = D.ligler.tr.kulupler[3];
const S = { D, kariyer: { kulup: kid, menajer: 'Test', sezon: null, sd: { oncelik: 'oto', politika: 'dengeli', onay: false } } };
S.kariyer.sezon = SZ.serbestKur(D, 'tr', kid, 77); kupalariKur(S.kariyer.sezon, D, { r: rng(5) });
takvimHazirla(S, { yeniKariyer: true });
const hata = [];
const kontrol = (kosul, mesaj) => { if (!kosul) hata.push(mesaj); };
const tutuyor = yer => { S.kariyer.sezon.tur = 'serbest'; const x = kopukMu(S.kariyer, D); kontrol(!x, `sağlam kariyer kopuk sayıldı (${yer}): kariyer ${S.kariyer.gun}, dünya ${D.bugun}`); };   // eski, numarasız kayıt denetimi yanlış alarm vermesin
const t0 = Date.now();
for (let s = 0; s < SEZON; s++) {
  const kar = S.kariyer, sz = kar.sezon; let gun = 0, mac = 0, guard = 0;
  console.log(`— ${sz.sezon} başlangıç günü ${kar.gun} · gelen kutusu ${kar.posta.length}`);
  while (SZ.siradaki(sz) && guard++ < 500) {
    const d = gunDurumu(S);
    if (d.tip === 'mac') {
      const m = d.sm;
      kontrol(gunAl(m.zaman) === kar.gun, `maç günü kaydı: ${m.zaman} ≠ ${kar.gun}`);
      const B = basinKur(S, m, 'once', { seri: 0 }); basinUygula(S, B, B.sorular.map((_, i) => (i + mac) % 3));
      const r = rng((hash(m.id) ^ 9) >>> 0), sk = SZ.hizliSkor(D, m.ev, m.dep, r);
      const gol = [...SZ.golleriDagit(D, m.ev, sk[0], r, 0), ...SZ.golleriDagit(D, m.dep, sk[1], r, 1)];
      SZ.sonucIsle(sz, D, m.id, sk, gol);
      const xi = D.kulupler[kid].oyuncular.slice(0, 11);
      macSonrasi(S, m, { topla: [50, 50], sut: [5, 5] }, { ilk11: xi, oynayan: xi });
      const B2 = basinKur(S, m, 'sonra', { skorBen: m.ev === kid ? sk : [sk[1], sk[0]] }); basinUygula(S, B2, B2.sorular.map(() => 1));
      mac++;
      continue;
    }
    const kisOnce = sz.kis;
    const yeni = gunGec(S, { kis: () => kisDonemi(S, [], { canli: true }) });
    if (!kisOnce && sz.kis) { console.log(`  kış dönemi açıldı ${kar.gun}: pencere ${D.pencere?.bas}–${D.pencere?.son}`); kontrol(!!D.pencere, 'kış dönemi canlı açılmadı'); }
    gun++; tutuyor('gün');
  }
  // sezon sonunda kalan günler
  SZ.ilerle(sz, D);
  const oynanmamis = sz.maclar.filter(m => !m.s).length;
  kontrol(oynanmamis === 0, `${oynanmamis} maç oynanmadı`);
  const kar2 = S.kariyer, H = kar2.haberler, P = kar2.posta;
  const kat = {}; for (const h of H) kat[h.kat] = (kat[h.kat] || 0) + 1;
  const pk = {}; for (const p of P) pk[p.kat] = (pk[p.kat] || 0) + 1;
  console.log(`  ${gun} gün, ${mac} maç · son gün ${kar2.gun} · haber ${H.length} ${JSON.stringify(kat)} · posta ${P.length} ${JSON.stringify(pk)}`);
  console.log(`  güven ${Math.round(kar2.iliski.guven)} · taraftar ${Math.round(kar2.iliski.taraftar)} · moral ${moralYazi(takimMorali(kar2, D))} (${takimMorali(kar2, D).toFixed(1)}) · taraftar köşesi ${kar2.taraftar.length}`);
  for (const h of [...H, ...P]) { const t = (h.baslik || '') + ' ' + (h.metin || ''); kontrol(!/undefined|NaN|\[object|null/.test(t), 'bozuk metin: ' + t.slice(0, 160)); }
  if (s === 0) { console.log('  örnek haberler:'); for (const h of H.filter(h => h.onem >= 2).slice(0, 12)) console.log('   ·', h.gun, h.baslik, '—', h.metin.slice(0, 110)); console.log('  örnek posta:'); for (const p of P.slice(0, 8)) console.log('   ·', p.gun, `[${p.kat}/${p.onem}]`, p.baslik); }
  const oz = sezonSonu(S); sezonSonuHaberleri(S, oz);
  // canlı dönemler: transferler pencere boyunca farklı günlere yayıldı mı
  for (const p of ['yaz', 'kis']) { const L = trKayitlari(D).filter(x => x.s === D.sezon && x.p === p && !x.sb), g = new Set(L.map(x => x.g)); if (L.length) { console.log(`  ${p} dönemi: ${L.length} transfer, ${g.size} farklı gün, son gün ${L.filter(x => x.g === [...g].sort().at(-1)).length}`); kontrol(g.size >= (p === 'yaz' && s === 0 ? 1 : 5), `${p} transferleri günlere yayılmadı (${g.size} gün)`); } }
  kontrol(!D.pencere, 'sezon sonunda dönem açık kaldı');
  const { tr } = yeniSezon(S, oz, { yeniKulup: oz.kovuldu ? oz.teklifler[0] : null, canli: true });
  yeniSezonTakvim(S, oz, tr); tutuyor('yeni sezon');
  kontrol(!!D.pencere && S.kariyer.gun === D.pencere.bas, `yaz dönemi canlı açılmadı (gün ${S.kariyer.gun})`);
  console.log(`  sezon sonu: ${oz.benim.sira}. · ${oz.karar}`);
}
// kopuk kariyer: sezonda geçen dış kulüpler eski dünyada yoksa gün ilerlerken hata veriyordu; eklenince 40 gün ilerler
{ const S2 = structuredClone(S), D2 = S2.D, sz = S2.kariyer.sezon, dis = [...new Set(sz.maclar.flatMap(m => [m.ev, m.dep]).filter(id => String(id).startsWith('yd-')))].slice(0, 6), dene = d => { try { for (const id of dis) kulupGucu(d, id, true); return true; } catch (e) { return false; } };
  kontrol(dis.length === 6, 'dış kulüp bulunamadı, deneme anlamsız'); for (const id of dis) delete D2.kulupler[id]; kontrol(!dene(D2), 'eksik kulüp hata vermeliydi');
  kontrol(eksikKulupler(D2, sz) === 6 && eksikKulupler(D2, sz) === 0 && dene(D2), 'eksik kulüpler eklenmedi'); for (let i = 0; i < 40; i++) gunGec(S2, { kis: () => kisDonemi(S2, [], { canli: true }) }); }
console.log('toplam', ((Date.now() - t0) / 1000).toFixed(1), 's');
if (hata.length) { console.log('HATALAR', hata.length); for (const h of [...new Set(hata)].slice(0, 15)) console.log(' ✗', h); process.exit(1); }
console.log('takvim testi tamam');
