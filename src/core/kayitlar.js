/* Oyun kayıtları (Football Manager düzeni):
   - Elle kayıt yuvaları: "Kaydet" son yüklenen/kaydedilen yuvanın üstüne yazar, "Farklı kaydet" yeni yuva açar.
   - Otomatik kayıt: sırayla dönen 3 dosya (Otomatik 1-2-3); en eskisinin üstüne yazılır.
   - Dışa/içe aktarma: tek dosya (.cbm, gzip'li JSON); başka cihaza taşımak ya da yedek almak için.
   Her yuva tam anlık görüntüdür: kariyer + (Serbest'te) yaşayan dünya + (Challenge'da) kariyerin başladığı veri.
   Etkin oyun ayrıca her adımda kendiliğinden saklanır (sekme kapanırsa kaybolmasın); yuvalar bunun üstündeki kalıcı kayıtlardır. */
import { depoOku, depoOkuKesin, depoYaz, depoYazCok, depoSil, depoAnahtarlar, bellekUnut } from './depo.js';

export const OTO_SAYI = 3;
export const YUVA_SAYI = 10;   // elle kayıt yuvası (FM gibi sınırlı; sınırsız kayıt cihazı doldurmasın, Emre 23 Ara 2026)
const LISTE = 'kayitlar';
const FORMAT = 'cbm4-kayit';

/* eski sürümlerde yuvasız biriken elle kayıtlar: en yeni 10'u 1–10 yuvalarına oturur, gerisi "yuvaya sığmayan" olarak kalır (hiçbiri kendiliğinden silinmez) */
export function yuvalariDuzenle(l) {
  let degisti = false;
  const el = l.filter(x => x.tur !== 'oto');
  const dolu = new Set(el.filter(x => Number.isInteger(x.yuva) && x.yuva >= 1 && x.yuva <= YUVA_SAYI).map(x => x.yuva));
  for (const x of el) if (x.yuva != null && (!Number.isInteger(x.yuva) || x.yuva < 1 || x.yuva > YUVA_SAYI)) { x.yuva = null; degisti = true; }
  const yuvasiz = el.filter(x => x.yuva == null && !x.fazla).sort((a, b) => (b.zaman || '').localeCompare(a.zaman || ''));
  for (const x of yuvasiz) {
    let n = 1; while (dolu.has(n) && n <= YUVA_SAYI) n++;
    if (n <= YUVA_SAYI) { x.yuva = n; dolu.add(n); } else x.fazla = true;
    degisti = true;
  }
  return degisti;
}
export async function kayitListesi() { const l = (await depoOkuKesin(LISTE)) || []; let d = yuvalariDuzenle(l); if (!tarandi) { tarandi = true; d = (await artikTopla(l)) || d; } if (d) await listeYaz(l); return l; }
/* oturumda bir kez: listede olmayan "yuva:" dosyaları (yarım kalmış kayıt, liste yazılamamış) cihazda yer kaplıyor ama görünmüyordu.
   Okunabilenler "yuvaya sığmayan" olarak listeye geri gelir (oyuncu görür, isterse siler); bozuk olanlar silinir. Dosyası olmayan
   liste satırı da düşer. Hiçbir okunabilir kayıt kendiliğinden silinmez. */
let tarandi = false;
export async function artikTopla(l) {
  let an; try { an = await depoAnahtarlar(); } catch (e) { return false; }
  if (!an.length) return false;
  const var_ = new Set(an), d0 = l.length; let d = false;
  for (let i = l.length - 1; i >= 0; i--) if (!var_.has('yuva:' + l[i].id)) l.splice(i, 1);
  if (l.length !== d0) d = true;
  const bilinen = new Set(l.map(x => 'yuva:' + x.id));
  for (const k of an) {
    if (!k.startsWith('yuva:') || bilinen.has(k)) continue;
    let y; try { y = await depoOkuKesin(k); } catch (e) { continue; }   // şu an okunamadı: bozuk sayılıp silinmez
    if (y?.format === FORMAT && y.meta && y.kariyer) {
      const m = { ...y.meta, id: k.slice(5) };
      if (m.tur !== 'oto') { m.yuva = null; m.fazla = true; }
      l.push(m); d = true;
    } else { await depoSil(k); }
  }
  return d;
}
async function listeYaz(l) { await depoYaz(LISTE, l); }
export function bosYuva(l) { const dolu = new Set(l.filter(x => x.tur !== 'oto' && x.yuva).map(x => x.yuva)); for (let n = 1; n <= YUVA_SAYI; n++) if (!dolu.has(n)) return n; return null; }

function yeniId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* anlık görüntü → yuva; meta: liste satırında gösterilenler */
/* ustune: oyuncunun üstüne yazılmasını onayladığı kaydın id'si (null: yuva boş görünüyordu). Verilirse ve yuvada başka kayıt varsa yazılmaz, { cakisma } döner */
/* tasabilir: 10 yuva doluysa "yuvaya sığmayan" olarak yazılır (kopuk kariyerin kopyası için) */
export async function yuvaYaz({ id, ad, tur, yuva, tasabilir, ustune }, paket, meta) {
  const l = await kayitListesi(); let sahibi = null;
  if (tur !== 'oto') {
    const eski = id && l.find(x => x.id === id);
    yuva ??= eski?.yuva ?? bosYuva(l);   // yuvasız eski kayıt yeniden kaydedilince boş bir yuvaya geçer
    if (yuva == null && !eski && !tasabilir) return { dolu: true };   // 10 yuva dolu: önce birini seç ya da sil
    sahibi = yuva != null && l.find(x => x.tur !== 'oto' && x.yuva === yuva && x.id !== id);
    if (ustune !== undefined && sahibi && sahibi.id !== ustune) return { cakisma: sahibi };
  }
  id ||= yeniId();
  const m = { ...meta, id, ad, tur, ...(tur !== 'oto' ? { yuva: yuva ?? null, fazla: yuva == null } : {}), zaman: new Date().toISOString() };
  const l2 = l.filter(x => x !== sahibi), i = l2.findIndex(x => x.id === id);
  if (i >= 0) l2[i] = m; else l2.push(m);
  if (!await depoYazCok([['yuva:' + id, { format: FORMAT, surum: 1, meta: m, ...paket }], [LISTE, l2]])) { bellekUnut(['yuva:' + id, LISTE]); return null; }   // dosya ile liste tek işlemde
  if (sahibi) await depoSil('yuva:' + sahibi.id);              // seçilen yuvanın üstüne yazılır: eskisi ancak yenisi yazılınca silinir
  return m;
}
export async function yuvaOku(id) { const y = await depoOku('yuva:' + id); return y?.format === FORMAT ? y : null; }
export async function yuvaSil(id) { await depoSil('yuva:' + id); await listeYaz((await kayitListesi()).filter(x => x.id !== id)); }
export async function yuvaAdlandir(id, ad) {
  const y = await yuvaOku(id); if (!y) return;
  y.meta.ad = ad; await depoYaz('yuva:' + id, y);
  await listeYaz((await kayitListesi()).map(x => x.id === id ? { ...x, ad } : x));
}

/* otomatik kayıt: 3 dosya sırayla döner (boş olan, yoksa en eskisi) */
export async function otoKaydet(paket, meta) {
  const l = await kayitListesi(), oto = [];
  for (let i = 1; i <= OTO_SAYI; i++) oto.push(l.find(x => x.id === 'oto' + i) || { id: 'oto' + i, zaman: '' });
  oto.sort((a, b) => (a.zaman || '').localeCompare(b.zaman || ''));
  const hedef = oto[0];
  return yuvaYaz({ id: hedef.id, ad: 'Otomatik kayıt ' + hedef.id.slice(3), tur: 'oto' }, paket, meta);
}

/* otomatik kayıt zamanı geldi mi: oyun içi tarihe göre */
export const OTO_SIKLIK = [['oto', '🔁 Otomatik'], ['mac', 'Her maçtan sonra'], ['hafta', 'Haftada bir'], ['ay', 'Ayda bir'], ['kapali', 'Kapalı']];
export function otoGerekli(siklik, sonTarih, tarih) {
  if (siklik === 'kapali' || !tarih) return false;
  if (siklik === 'mac' || !sonTarih) return true;
  const gun = (new Date(tarih) - new Date(sonTarih)) / 864e5;
  return gun >= (siklik === 'ay' ? 28 : 7);
}

/* ---------- dosya: dışa / içe aktarma ---------- */
export async function dosyaYap(yuva) {
  const metin = JSON.stringify(yuva);
  if (typeof CompressionStream !== 'undefined') {
    const s = new Blob([metin]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Blob([await new Response(s).arrayBuffer()], { type: 'application/octet-stream' });
  }
  return new Blob([metin], { type: 'application/json' });
}
export async function dosyaOku(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  let metin;
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Bu tarayıcı sıkıştırılmış kayıt dosyasını açamıyor. Dosyayı oyunun telefon ya da bilgisayar uygulamasında aç.');
    const s = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
    metin = await new Response(s).text();
  } else metin = new TextDecoder().decode(buf);
  const y = JSON.parse(metin);
  if (y?.format !== FORMAT || !y.kariyer) throw new Error('Bu bir Champion Battle kayıt dosyası değil. Kayıtlar ekranındaki ⤓ düğmesiyle indirilmiş .cbm dosyasını seç.');
  return y;
}
export function dosyaAdi(meta) {
  const temiz = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `CBM-${temiz(meta.ad) || 'kayit'}-${(meta.zaman || '').slice(0, 10)}.cbm`;
}
