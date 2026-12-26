/* G17: Kaptan Mecit paketi (KMPAKET1) ↔ cbm-paket. KM'nin kulüp kimliği ve "A. Soyad" adlarıyla eşleşme, içe/dışa aktarma, gidiş-dönüş,
   bozuk metin, eşleşmeyen kayıtlar; varsa gerçek KM verisiyle (kaptan-mecit km3/veri) eşleşme oranı. */
import fs from 'node:fs';
import { dunyaUret } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import * as PK from '../src/core/paket.js';
globalThis.localStorage ||= { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = String(v); } };
let hata = 0; const h = (ok, m) => { if (!ok) { hata++; console.log('HATA', m); } };
const D = dunyaUret(5, T);
const K = D.kulupler[D.ligler.tr.kulupler[0]], kmid = K.id.replace(/^[a-z]+-/, ''), kmk = 'tr:' + kmid;
const os = K.oyuncular.map(id => D.oyuncular[id]);
const kmAd = o => `${o.ad ? o.ad[0] + '. ' : ''}${o.soyad}`.trim();
const o1 = os[0], o2 = os[1], eski1 = kmAd(o1);
const km = 'KMPAKET1 ' + JSON.stringify({ t: { [kmk]: { ad: 'Deneme Spor', kisa: 'dnm', c1: '#112233', c2: 'bozuk', o: { [eski1]: { n: 'Mehmet Yıldırım', no: 10 }, 'Z. Yokboyle': { n: 'X Y' } } }, yokkulup: { ad: 'Hiç' } }, l: { tr: 'Benim Ligim', yok: 'Yok' } });
const c = PK.kmdenCevir('  paylaşılan: ' + km + '  ', D);
console.log('içe aktarma:', c.kulup, 'kulüp,', c.oyuncu, 'oyuncu,', c.lig, 'lig, atlanan', c.atlanan);
h(c.kulup === 1 && c.oyuncu === 1 && c.lig === 1 && c.atlanan === 2, 'sayılar');
const p = c.paket;
h(p.kulupler[PK.kulupAnahtar(K)]?.ad === 'Deneme Spor' && p.kulupler[PK.kulupAnahtar(K)].kisa === 'DNM' && p.kulupler[PK.kulupAnahtar(K)].renk1 === '#112233' && !p.kulupler[PK.kulupAnahtar(K)].renk2, 'kulüp alanları ' + JSON.stringify(p.kulupler[PK.kulupAnahtar(K)]));
const ok = p.oyuncular[o1.anahtar ?? o1.id];
h(ok && ok.ad === 'Mehmet' && ok.soyad === 'Yıldırım', 'oyuncu adı bölünmedi ' + JSON.stringify(ok));
h(p.ligler.tr === 'Benim Ligim' && !p.ligler.yok, 'lig');
PK.paketEkle(p); const n = PK.uygula(D, [p]);
h(K.ad === 'Deneme Spor' && o1.ad === 'Mehmet' && o1.soyad === 'Yıldırım' && D.ligler.tr.ad === 'Benim Ligim', 'dünyaya uygulanmadı');
h(o1.ozAd != null && kmAd({ ad: o1.ozAd, soyad: o1.ozSoyad }) === eski1, 'özgün ad saklanmadı');
// dışa aktarma: özgün KM adına bağlanır (dünyada ad değişmiş olsa da)
PK.oyuncuDuzenle(D, o2.id, 'Ali', 'Veli');
const L = PK.paketleriOku(), kendi = L.find(x => x.kendi);
const m1 = PK.kmPaketi(p, D), j1 = JSON.parse(m1.slice(9));
h(m1.startsWith('KMPAKET1 ') && j1.t[kmk].ad === 'Deneme Spor' && j1.t[kmk].o[eski1].n === 'Mehmet Yıldırım' && j1.l.tr === 'Benim Ligim', 'dışa aktarma ' + m1.slice(0, 200));
const m2 = PK.kmPaketi(kendi, D), j2 = JSON.parse(m2.slice(9));
h(j2.t[kmk]?.o?.[kmAd({ ad: o2.ozAd, soyad: o2.ozSoyad })]?.n === 'Ali Veli', 'kendi paketim dışa aktarma ' + m2);
// gidiş-dönüş: dışa aktarılanı taze dünyaya geri al → aynı sonuç
const D2 = dunyaUret(5, T); const c2 = PK.kmdenCevir(m1, D2); PK.uygula(D2, [c2.paket]);
const K2 = D2.kulupler[K.id], o1b = D2.oyuncular[o1.id];
h(K2.ad === 'Deneme Spor' && o1b.ad === 'Mehmet' && o1b.soyad === 'Yıldırım', 'gidiş-dönüş');
// eski KM paketi (yalın kimlik): tek kulüpte o kulübe
const c4 = PK.kmdenCevir('KMPAKET1 ' + JSON.stringify({ t: { [kmid]: { ad: 'Eski Biçim' } } }), D);
const tekil = Object.values(D.kulupler).filter(x => x.id.replace(/^[a-z]+-/, '') === kmid).length === 1;
h(!tekil || c4.paket.kulupler[PK.kulupAnahtar(K)]?.ad === 'Eski Biçim', 'eski biçim tekil kimlik');
// bozuk metin
let at = 0; for (const x of ['', 'merhaba', 'KMPAKET1 {bozuk', 'KMPAKET1 null']) { try { PK.kmdenCevir(x, D); } catch { at++; } }
h(at === 4, 'bozuk metin kabul edildi');
// zararlı içerik süzülür
const c3 = PK.kmdenCevir('KMPAKET1 ' + JSON.stringify({ t: { [kmk]: { ad: '<script>x</script>'.repeat(9) } } }), D);
h(!JSON.stringify(c3.paket).includes('<') && c3.paket.kulupler[PK.kulupAnahtar(K)].ad.length <= 40, 'süzme');
// gerçek KM verisi (varsa): KM kulüp kimliklerinin ve oyuncu adlarının bu dünyada karşılığı
const kmVeri = process.env.KM_VERI || '../kaptan-mecit/km3/veri';
if (fs.existsSync(kmVeri + '/takimlar.json')) {
  const KT = JSON.parse(fs.readFileSync(kmVeri + '/takimlar.json', 'utf8')), TT = JSON.parse(fs.readFileSync(kmVeri + '/taktik.json', 'utf8')).havuz;
  
  let kt = 0, kv = 0, ot = 0, ov = 0;
  for (const lg of KT.ligler) { if (lg.id === 'mt') continue; for (const t of lg.takimlar) { kt++; const KK = D.kulupler[lg.id + '-' + t.id]; if (KK) kv++; if (!KK) continue;
    const adlar = new Set(KK.oyuncular.map(id => kmAd(D.oyuncular[id])));
    for (const hh of TT[lg.id + ':' + t.id] || []) { ot++; if (adlar.has(hh[1])) ov++; } } }
  console.log(`gerçek KM verisi: kulüp ${kv}/${kt}, oyuncu ${ov}/${ot} eşleşiyor (test dünyası tohum 5; oyundaki dünya haftalık veriyle aynıdır)`);
  h(kv / kt > 0.9, 'KM kulüp kimlikleri bu dünyada yok');
  if (process.env.KM_DUNYA) console.log('(gerçek haftalık dünya ile ölçmek için KM_DUNYA=<dunya.json>)');
}
console.log('kmpaket.test:', hata ? hata + ' HATA' : 'TAMAM'); process.exit(hata ? 1 : 0);
