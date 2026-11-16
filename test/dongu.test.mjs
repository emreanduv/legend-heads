// Sonsuz döngü: 25 sezon başsız. Kadrolar, yetenek dağılımı, kayıt boyutu dengede kalmalı.
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as SZ from '../src/core/sezon.js';
import { altLigKur } from '../src/core/altlig.js';
import { sezonSonu, yeniSezon, kisGerekli, kisDonemi } from '../src/core/kariyer.js';
import { rng } from '../src/core/rng.js';
import { kupalariKur } from '../src/core/kupa.js';
import { LIG_SIRASI } from '../src/data/ligler.js';
import { sezonSonuHaberleri } from '../src/core/gunluk.js';
const SEZONLAR = +(process.argv[2] || 25);
const D = dunyaUret(5, T); altLigKur(D);
const S = { D, kariyer: { kulup: 'tr-gs', menajer: 'Test', sezon: null, sd: { oncelik: 'oto', politika: 'dengeli', onay: false } } };
S.kariyer.sezon = SZ.serbestKur(D, 'tr', 'tr-gs', 99); kupalariKur(S.kariyer.sezon, D, { r: rng(5) });
const ozet = () => {
  const O = Object.values(D.oyuncular), kul = O.filter(o => o.kulup);
  const ca = kul.map(o => o.ca).sort((a, b) => b - a);
  const kadro = LIG_SIRASI.flatMap(l => D.ligler[l].kulupler).map(id => D.kulupler[id].oyuncular.length);
  const g = l => { const x = D.ligler[l].kulupler.map(id => kulupGucu(D, id)); return `${Math.min(...x)}/${Math.round(x.reduce((a, b) => a + b) / x.length)}/${Math.max(...x)}`; };
  const yas = kul.reduce((s, o) => s + o.yas, 0) / kul.length;
  return `kadroDışı ${O.filter(o => o.kulup && o.kadroDisi).length} sakat ${(D.sakatlar || []).length} · oyuncu ${O.length} (kulüplü ${kul.length}, serbest ${D.serbestler?.length ?? 0}, yd ${D.yurtdisi?.length ?? 0}) · kadro ${Math.min(...kadro)}-${Math.max(...kadro)} · top5 CA ${ca.slice(0, 5).join(',')} · ≥150: ${ca.filter(x => x >= 150).length} · yaş ort ${yas.toFixed(1)} · tr ${g('tr')} en ${g('en')} · json ${(JSON.stringify(D).length / 1e6).toFixed(2)}MB`;
};
console.log('başlangıç', ozet());
const t0 = Date.now();
for (let s = 0; s < SEZONLAR; s++) {
  const sz = S.kariyer.sezon; let guard = 0;
  while (SZ.siradaki(sz) && guard++ < 60) {
    if (kisGerekli(sz)) { const tr = kisDonemi(S, []); }
    const m = SZ.siradaki(sz), r = rng(sz.tohum ^ guard);
    const sk = SZ.hizliSkor(D, m.ev, m.dep, r);
    const gol = [...SZ.golleriDagit(D, m.ev, sk[0], r, 0), ...SZ.golleriDagit(D, m.dep, sk[1], r, 1)];
    SZ.sonucIsle(sz, D, m.id, sk, gol);
    if (m.kupa && m.asama !== 'lig' && process.env.KUPA) console.log('  benim kupa maçı', m.kupa, m.asama, m.zaman.slice(0, 10), sk, m.uz ? JSON.stringify(m.uz) : '');
  }
  const oz = sezonSonu(S);
  sezonSonuHaberleri(S, oz);
  { const h = (S.kariyer.haberler || []).find(h => h.anahtar === `odul-tr-${oz.yil}`); if (!h) throw new Error('ödül haberi yok'); if (s === 0) console.log(h.baslik + '\n' + h.metin); }
  if (s < 3 || s % 5 === 4) console.log('   kupalar:', Object.entries(oz.kupalar).map(([k, id]) => `${k}=${D.kulupler[id]?.kisa}`).join(' '), '· benim maç sayısı', SZ.benimMaclar(sz).length);
  const yeni = oz.kovuldu ? oz.teklifler[0] : null;
  const t1 = Date.now();
  const { rapor, tr } = yeniSezon(S, oz, { yeniKulup: yeni });
  const tl = D.haberler.filter(h => h.tur === 'transfer' && h.s === D.sezon).length;
  if (s < 3 || s % 5 === 4 || s === SEZONLAR - 1) console.log(`${oz.yil}: ${D.kulupler[oz.ligler.tr.sampiyon].ad} şampiyon · biz ${oz.benim.sira}. (${D.kulupler[oz.benim.kulup].kisa}) ${oz.kovuldu ? 'KOVULDU→' + D.kulupler[S.kariyer.kulup].kisa : ''} · gol kralı ${oz.ligler.tr.golKrali?.ad} ${oz.ligler.tr.golKrali?.n} · emekli ${rapor.emekli.length} genç ${rapor.genc.length} · yaz transfer ${tl} · geçiş ${Date.now() - t1}ms\n   ${ozet()}`);
}
console.log('toplam', ((Date.now() - t0) / 1000).toFixed(1), 's', 'menajer itibar', S.kariyer.itibar, 'kupa', S.kariyer.kupalar?.length ?? 0, 'efsane', D.efsaneler?.length ?? 0);
{ const t = D.tarihce[0], o = t.ligler.tr.odul, g = S.kariyer.gecmis[0];
  if (!o?.oyuncu || o.onbir.length !== 11 || !g.karne || g.karne.g + g.karne.b + g.karne.m < 30) throw new Error('ödül/karne yazılmadı');
  console.log('ödül', t.yil, o.oyuncu.ad, '/', o.genc?.ad, '/ menajer', o.menajer.kulup, o.menajer.ben ? '(BEN)' : '', '· karne', JSON.stringify(g.karne), '· menajer ödülü', S.kariyer.oduller?.length || 0); }
console.log('tarihçe', D.tarihce.slice(0, 3).map(t => `${t.yil}: ${t.ligler.en.sampiyon} / ${t.ligler.tr.sampiyon}`).join(' | '));
if (process.env.KD) { const X = Object.values(D.oyuncular).filter(o => o.kulup && o.kadroDisi); const c = {}; for (const o of X) { const k = D.kulupler[o.kulup].lig + (o.yas < 22 ? '<22' : ''); c[k] = (c[k] || 0) + 1; } console.log(c, X.slice(0, 5).map(o => `${o.uyruk} ${o.yas} ${D.kulupler[o.kulup].lig} altyapi:${!!o.altyapi}`)); }
/* arşiv: tam tablolar, transfer kayıtları, kulüp sezon özetleri */
{ const AR = await import('../src/core/arsiv.js'); const A = D.sezonArsiv || [], T = AR.trKayitlari(D), K = AR.kulupSezonlari(D, S.kariyer.kulup);
  if (!A.length || !A[0].ligler.tr?.t?.length || !T.length || !K.length) throw new Error('arşiv yazılmadı');
  const ts = [...new Set(T.map(x => x.s))];
  console.log('arşiv', A.length, 'sezon ·', Object.keys(A[0].ligler).length, 'lig tablosu · transfer kaydı', T.length, '(sezonlar', ts.join(','), ') · kulübün sezonları', K.length, '· örnek', JSON.stringify(K[0]).slice(0, 160)); }
console.log('arşiv boyutu MB: tr', (JSON.stringify(D.trArsiv || []).length / 1e6).toFixed(2), 'sezon', (JSON.stringify(D.sezonArsiv || []).length / 1e6).toFixed(2), 'kulüp', (JSON.stringify(D.kulupSezon || {}).length / 1e6).toFixed(2), 'haberler', (JSON.stringify(D.haberler || []).length / 1e6).toFixed(2));
