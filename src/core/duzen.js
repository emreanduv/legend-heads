/* ⚖️ Futbolun düzeni: yasama, yürütme, yargı ve medya (gerçekteki gibi; adlar oyunun kendi dünyasından).
   - Yasama: federasyon genel kurulu. Her bahar bir gündem (yabancı sınırı, yayın ihalesi, disiplin talimatı, VAR, deplasman
     seyircisi); kulübün oyu sorulur, yaz başında kurul karar verir ve karar oyunu değiştirir (kural.js, finans.js).
   - Yürütme: federasyon yönetimi ve hakem kurulu. Büyük maçların hakem ataması; maçtan sonra VAR tartışması ve menajerin tavrı.
   - Yargı: disiplin kurulu ve tahkim. Hakem eleştirisi, tribün olayları, kart rekoru → para cezası, saha kenarı cezası,
     seyircisiz maç. 7 gün içinde tahkime itiraz: ceza kalkar, yarıya iner ya da onanır.
   - Medya: dört yayın organı ve köşe yazarları. Medya baskısı formdan, hedeften, tribünden ve sözlerden beslenir;
     yüksek baskı başkanın sabrını kemirir, düşük baskı rahatlatır.
   Kalıcı durum: ülkenin kuralları D.duzen[ülke], menajerin davaları ve medya durumu kar.duzen. */
import { rng, hash, clamp } from './rng.js';
import { T, A, paraYazi } from './metin.js';
import { isimUret, ligItibar } from './dunya.js';
import { ulkeKod, derbiMi, buyukler } from './derbi.js';
import { kuralOf, kanunAyarla } from './kural.js';
import * as SZ from './sezon.js';
import { postaEkle } from './posta.js';
import { ek } from './dil.js';

const L = (tr, en) => ({ toString: () => T(tr, en), toLocaleLowerCase: l => T(tr, en).toLocaleLowerCase(l), toLowerCase: () => T(tr, en).toLowerCase() });
const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const K = (D, id) => A(D.kulupler[id]?.ad) || '—';
const UY = { tr: 'TR', en: 'EN', es: 'ES', it: 'IT', de: 'DE', fr: 'FR', br: 'BR', ar: 'AR', nl: 'NL', pt: 'PT' };
const isim = (u, r) => { try { const i = isimUret(r, UY[u] || 'TR', new Set()); return `${i.ad} ${i.soyad}`; } catch { return 'Hakem'; } };
const eylemNav = () => ({ act: 'nav', v: 'duzen', etiket: T('⚖️ Federasyon ve medya', '⚖️ FA and media') });

/* ---------- kurumlar ---------- */
export const KURUM = {
  kurul: L('Federasyon Genel Kurulu', 'FA General Assembly'), mhk: L('Merkez Hakem Kurulu', "Referees' Committee"),
  pfdk: L('Disiplin Kurulu', 'Disciplinary Board'), tahkim: L('Tahkim Kurulu', 'Appeals Board'),
};
export const MEDYA = [
  { k: 'manset', ad: L('Manşet Spor', 'The Back Page'), tur: L('gazete · sansasyon', 'tabloid'), ikon: '🗞️', ton: 1.5 },
  { k: 'gol', ad: L('Gol Gazetesi', 'Goal Daily'), tur: L('gazete · dengeli', 'broadsheet'), ikon: '📰', ton: 0.8 },
  { k: 'tv', ad: L('Saha Kenarı TV', 'Touchline TV'), tur: L('yorum programı', 'pundit show'), ikon: '📺', ton: 1.2 },
  { k: 'tribun', ad: L('Tribün Sesi', 'Terrace Voice'), tur: L('taraftar yayını', 'fan channel'), ikon: '🎙️', ton: 1 },
];
const HAKEM_TARZ = { kartci: [L('kartı bol', 'card-happy'), 1.4], akici: [L('oyunu akıtır', 'lets it flow'), 0.7], tartismali: [L('kararları tartışılır', 'divisive'), 1.1] };

/* ülkenin düzeni */
export function duzenHazirla(D, u) {
  D.duzen ||= {};
  if (!D.duzen[u]) {
    const r = rng(hash('duzen' + u) >>> 0);
    D.duzen[u] = { kanun: { yabanciEk: 0, yayinK: 1, cezaK: 1, varK: 1, seyirciK: 0 }, gecmis: [], gundem: null,
      hakem: Array.from({ length: 8 }, (_, i) => ({ ad: isim(u, r), tarz: ['kartci', 'akici', 'tartismali'][i % 3], dinlen: null })),
      yazar: Object.fromEntries(MEDYA.map(m => [m.k, isim(u, r)])) };
  }
  return D.duzen[u];
}
export const kanun = (D, K) => (D.duzen?.[ulkeKod(K)]?.kanun) || { yabanciEk: 0, yayinK: 1, cezaK: 1, varK: 1, seyirciK: 0 };
/* kural.js'e ülke ülke yabancı sınırı farkı */
export function kanunUygula(D) { const o = {}; for (const [u, x] of Object.entries(D.duzen || {})) if (x.kanun.yabanciEk) o[u] = x.kanun.yabanciEk; kanunAyarla(o); }
function kd(S) { return (S.kariyer.duzen ||= { davalar: [], medya: { baski: 45, haftalik: [], kose: [] }, varSon: null }); }

/* ---------- yasama: gündem ---------- */
const GUNDEM = [
  { kod: 'yab+', ad: L('Yabancı sınırının artırılması', 'Raising the foreign player limit'), ac: L('Kadroda daha fazla yabancı oyuncu oynayabilecek.', 'Clubs could field more foreign players.'), uygula: k => { k.yabanciEk += 2; } , buyukSever: true },
  { kod: 'yab-', ad: L('Yabancı sınırının düşürülmesi', 'Cutting the foreign player limit'), ac: L('Yerli oyuncuya daha çok forma; yabancı fazlası listeye giremez.', 'More shirts for home-grown players; excess foreigners cannot be registered.'), uygula: k => { k.yabanciEk -= 2; }, buyukSever: false },
  { kod: 'yayin', ad: L('Yeni yayın ihalesi', 'New broadcasting deal'), ac: L('Yayın gelirleri %15 artar; maç saatleri yayıncıya göre belirlenir.', 'TV income rises by 15%; kick-off times are set by the broadcaster.'), uygula: k => { k.yayinK = Math.round(k.yayinK * 1.15 * 100) / 100; }, buyukSever: true },
  { kod: 'ceza', ad: L('Disiplin talimatının sertleştirilmesi', 'Tougher disciplinary code'), ac: L('Hakem eleştirisi ve tribün olaylarına cezalar %30 artar.', 'Fines for criticising referees and crowd trouble rise by 30%.'), uygula: k => { k.cezaK = Math.round(k.cezaK * 1.3 * 100) / 100; }, buyukSever: false },
  { kod: 'var', ad: L('VAR kayıtlarının açıklanması', 'Publishing VAR audio'), ac: L('Hakem–VAR konuşmaları yayımlanır; tartışmalı pozisyonlar azalır.', 'Referee–VAR conversations are published; fewer controversies.'), uygula: k => { k.varK = Math.round(k.varK * 0.65 * 100) / 100; }, buyukSever: false },
  { kod: 'seyirci', ad: L('Deplasman seyircisinin serbest bırakılması', 'Lifting the away-fan ban'), ac: L('Statlar daha dolu, bilet geliri artar; tribün olayı riski de.', 'Fuller stadiums and more ticket income; more risk of crowd trouble.'), uygula: k => { k.seyirciK = Math.round((k.seyirciK + 0.04) * 100) / 100; }, buyukSever: true },
];
function gundemAc(S, u, bugun, posta) {
  const D = S.D, Z = duzenHazirla(D, u), r = rng(hash('gundem' + u + D.sezon) >>> 0);
  const uygun = GUNDEM.filter(g => !(g.kod === 'yab+' && Z.kanun.yabanciEk >= 4) && !(g.kod === 'yab-' && Z.kanun.yabanciEk <= -4) && !(g.kod === 'var' && Z.kanun.varK < 0.5) && !(g.kod === 'seyirci' && Z.kanun.seyirciK >= 0.08));
  const g = uygun[r.int(0, uygun.length - 1)];
  Z.gundem = { kod: g.kod, sezon: D.sezon, oy: null };
  if (S.kariyer.ayar?.oy === 'yrd') {                            // Yönetim tarzı → oylama: Yardımcım
    const evet = g.buyukSever === buyukler(D, u).includes(S.kariyer.kulup); Z.gundem.oy = evet ? 'evet' : 'hayir';
    posta({ kat: 'yonetim', onem: 1, anahtar: `gundem-${u}-${D.sezon}`, baslik: T(`🗳️ ${KURUM.kurul} gündemi: ${g.ad}`, `🗳️ ${KURUM.kurul} agenda: ${g.ad}`),
      metin: T(`${g.ac}\n\nBaşkan kulübümüzün çıkarına göre ${evet ? 'evet' : 'hayır'} oyu verecek. Karar yaz başında belli olur.`, `${g.ac}\n\nThe chairman will vote ${evet ? 'yes' : 'no'}, in our club's interest. The result is known at the start of summer.`) });
    return;
  }
  posta({ kat: 'yonetim', onem: 2, anahtar: `gundem-${u}-${D.sezon}`, baslik: T(`🗳️ ${KURUM.kurul} gündemi: ${g.ad}`, `🗳️ ${KURUM.kurul} agenda: ${g.ad}`),
    metin: T(`Hocam, federasyon genel kurulu yaz başında toplanıyor. Gündemdeki madde: ${g.ad}.\n\n${g.ac}\n\nBaşkan kulübümüzün oyunu senin görüşüne göre kullanacak. Nasıl oy verelim?`,
      `Boss, the FA general assembly meets at the start of summer. On the agenda: ${g.ad}.\n\n${g.ac}\n\nThe chairman will cast our vote based on your view. How should we vote?`),
    eylem: { act: 'duzenOy', v: 'evet', etiket: T('✅ Evet oyu ver', '✅ Vote yes') }, eylem2: { act: 'duzenOy', v: 'hayir', etiket: T('❌ Hayır oyu ver', '❌ Vote no') }, gundem: 1, zorunlu: true });
}
export function oyVer(S, oy) {
  const D = S.D, u = ulkeKod(D.kulupler[S.kariyer.kulup]), Z = duzenHazirla(D, u);
  for (const p of S.kariyer.posta || []) if (p.gundem) p.cevaplandi = true;
  if (!Z.gundem || Z.gundem.oy) return T('Bu gündem için oy zaten kullanıldı.', 'The vote has already been cast.');
  Z.gundem.oy = oy;
  for (const p of S.kariyer.posta || []) if (p.gundem) p.cevaplandi = true;
  const g = GUNDEM.find(x => x.kod === Z.gundem.kod);
  return T(`Kulübümüz genel kurulda "${g.ad}" maddesine ${oy === 'evet' ? 'evet' : 'hayır'} oyu verecek.`, `Our club will vote ${oy === 'evet' ? 'yes' : 'no'} on "${g.ad}".`);
}
/* yaz başı: genel kurul kararı */
export function yeniSezonDuzen(S, posta) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz) return;
  const B = D.kulupler[kar.kulup], u = ulkeKod(B), Z = duzenHazirla(D, u);
  const G = Z.gundem; if (!G || G.sezon >= D.sezon) return;
  const g = GUNDEM.find(x => x.kod === G.kod), r = rng(hash('kurul' + u + D.sezon) >>> 0);
  const agirlik = buyukler(D, u).includes(B.id) ? 0.14 : 0.06;
  const p = clamp(0.5 + (g.buyukSever ? 0.06 : -0.04) + (G.oy === 'evet' ? agirlik : G.oy === 'hayir' ? -agirlik : 0) + r.norm(0, 0.08), 0.1, 0.9);
  const kabul = r() < p, evet = Math.round((kabul ? Math.max(p, 0.51) : Math.min(p, 0.49)) * 100);
  if (kabul) g.uygula(Z.kanun);
  Z.gecmis.unshift({ yil: D.sezon, kod: g.kod, ad: String(g.ad), kabul, evet, bizim: G.oy });
  Z.gecmis.length = Math.min(Z.gecmis.length, 12);
  Z.gundem = null; kanunUygula(D); for (const q of kar.posta || []) if (q.gundem) q.cevaplandi = true;
  const k = kuralOf(B);
  posta({ kat: 'yonetim', onem: 2, baslik: T(`🗳️ Genel kurul ${kabul ? 'kabul etti' : 'reddetti'}: ${g.ad}`, `🗳️ The assembly ${kabul ? 'approved' : 'rejected'}: ${g.ad}`),
    metin: T(`Federasyon genel kurulunda "${g.ad}" maddesi %${evet} evet oyuyla ${kabul ? 'kabul edildi' : 'reddedildi'}. Kulübümüz ${G.oy === 'evet' ? 'evet' : G.oy === 'hayir' ? 'hayır' : 'çekimser'} oy verdi.${kabul ? `\n\n${g.ac}${k && (g.kod === 'yab+' || g.kod === 'yab-') ? ` Yeni sınır: ${k.max}.` : ''}` : ''}`,
      `At the FA general assembly, "${g.ad}" was ${kabul ? 'approved' : 'rejected'} with ${evet}% voting yes. Our club voted ${G.oy === 'evet' ? 'yes' : G.oy === 'hayir' ? 'no' : 'abstain'}.${kabul ? `\n\n${g.ac}${k && (g.kod === 'yab+' || g.kod === 'yab-') ? ` New limit: ${k.max}.` : ''}` : ''}`), eylem: eylemNav() });
}

/* ---------- yargı: davalar ---------- */
function davaAc(S, { tur, metin, para = 0, mac = 0, seyircisiz = 0 }, posta) {
  const D = S.D, kar = S.kariyer, B = D.kulupler[kar.kulup], kn = kanun(D, B), Z = kd(S);
  const tutar = Math.round(para * kn.cezaK * (0.5 + ligItibar(B.lig) * 0.7) / 5e3) * 5e3;
  const d = { id: `d${hash(tur + kar.gun + Z.davalar.length) >>> 0}`.slice(0, 11), gun: kar.gun, tur, metin: String(metin), para: tutar, mac, seyircisiz, durum: 'kesin', itirazSon: gunEkle(kar.gun, 7) };
  B.butce -= tutar; B.cezaSezon = (B.cezaSezon || 0) + tutar; if (seyircisiz) B.seyircisizSezon = (B.seyircisizSezon || 0) + seyircisiz;
  if (mac) Z.kenar = (Z.kenar || 0) + mac;
  Z.davalar.unshift(d); Z.davalar.length = Math.min(Z.davalar.length, 20);
  const cezaYazi = [tutar ? T(`${paraYazi(tutar)} para cezası`, `a ${paraYazi(tutar)} fine`) : '', mac ? T(`${mac} maç saha kenarından men`, `a ${mac}-match touchline ban`) : '', seyircisiz ? (seyircisiz < 1 ? T('1 maç bir tribünün kapatılması', 'one stand closed for 1 match') : T(`${seyircisiz} maç seyircisiz oynama`, `${seyircisiz} match behind closed doors`)) : ''].filter(Boolean).join(', ');
  posta({ kat: 'yonetim', onem: 2, anahtar: `dava-${d.id}`, dava: d.id, baslik: T(`⚖️ ${KURUM.pfdk}: ${cezaYazi}`, `⚖️ ${KURUM.pfdk}: ${cezaYazi}`),
    metin: T(`${KURUM.pfdk} kararını açıkladı. Sevk nedeni: ${d.metin}\n\nCeza: ${cezaYazi}.\n\n7 gün içinde ${KURUM.tahkim}'na itiraz edebiliriz. İtiraz edersek karar 5 gün içinde çıkar: ceza kalkabilir, yarıya inebilir ya da onanabilir.`,
      `The ${KURUM.pfdk} has announced its verdict. Charge: ${d.metin}\n\nSanction: ${cezaYazi}.\n\nWe can appeal to the ${KURUM.tahkim} within 7 days. The verdict comes within 5 days: the sanction may be lifted, halved or upheld.`),
    eylem: { act: 'duzenItiraz', v: d.id, etiket: T(`📜 ${KURUM.tahkim}'na itiraz et`, `📜 Appeal to the ${KURUM.tahkim}`) } });
  medyaEkle(S, 4);
  return d;
}
export function itirazEt(S, id) {
  const Z = kd(S), d = Z.davalar.find(x => x.id === id), kar = S.kariyer;
  if (!d || d.durum !== 'kesin') return T('Bu karara itiraz edilemez.', 'This decision cannot be appealed.');
  if (kar.gun > d.itirazSon) return T('İtiraz süresi doldu.', 'The appeal deadline has passed.');
  d.durum = 'itiraz'; d.karar = gunEkle(kar.gun, 5);
  for (const p of kar.posta || []) if (p.dava === id) p.cevaplandi = true;
  return T(`İtiraz dilekçesi ${KURUM.tahkim}'na gönderildi. Karar 5 gün içinde çıkacak.`, `The appeal has been lodged with the ${KURUM.tahkim}. A verdict is due within 5 days.`);
}
function itirazSonuc(S, d, posta) {
  const D = S.D, B = D.kulupler[S.kariyer.kulup], Z = kd(S), r = rng(hash(d.id + 'tahkim') >>> 0), x = r();
  const sonuc = x < 0.18 ? 'iptal' : x < 0.5 ? 'yarim' : 'onama';
  const iade = sonuc === 'iptal' ? d.para : sonuc === 'yarim' ? Math.round(d.para / 2) : 0;
  B.butce += iade; B.cezaSezon = Math.max(0, (B.cezaSezon || 0) - iade);
  if (sonuc === 'iptal') { if (d.seyircisiz) B.seyircisizSezon = Math.max(0, (B.seyircisizSezon || 0) - d.seyircisiz); if (d.mac) Z.kenar = Math.max(0, (Z.kenar || 0) - d.mac); }
  if (sonuc === 'yarim' && d.mac > 1) Z.kenar = Math.max(0, (Z.kenar || 0) - Math.floor(d.mac / 2));
  d.durum = sonuc;
  posta({ kat: 'yonetim', onem: 2, baslik: sonuc === 'iptal' ? T(`📜 ${KURUM.tahkim}: ceza kaldırıldı`, `📜 ${KURUM.tahkim}: sanction overturned`) : sonuc === 'yarim' ? T(`📜 ${KURUM.tahkim}: ceza yarıya indirildi`, `📜 ${KURUM.tahkim}: sanction halved`) : T(`📜 ${KURUM.tahkim}: ceza onandı`, `📜 ${KURUM.tahkim}: sanction upheld`),
    metin: T(`${KURUM.tahkim} itirazımızı karara bağladı.${iade ? ` ${paraYazi(iade)} bütçemize geri döndü.` : ' Ceza aynen uygulanacak.'}${sonuc === 'iptal' && (d.mac || d.seyircisiz) ? ' Men ve seyircisiz maç cezaları da kalktı.' : ''}`,
      `The ${KURUM.tahkim} has ruled on our appeal.${iade ? ` ${paraYazi(iade)} has been returned to our budget.` : ' The sanction stands.'}${sonuc === 'iptal' && (d.mac || d.seyircisiz) ? ' The bans have been lifted too.' : ''}`), eylem: eylemNav() });
}

/* ---------- yürütme: maç sonrası VAR ve tribün olayları ---------- */
export function duzenMacSonrasi(S, m, x, skorBen, sonuc, posta) {
  const D = S.D, kar = S.kariyer, B = D.kulupler[kar.kulup]; if (!B) return;
  const u = ulkeKod(B), Z = duzenHazirla(D, u), Q = kd(S), kn = kanun(D, B), [a, y] = skorBen, r = rng(hash(m.id + 'duzen') >>> 0);
  const ben = m.ev === kar.kulup ? 0 : 1, kartlar = sonuc?.kartlar || m.rap?.k || [];
  const kirmizi = kartlar.filter(k => k[0] === ben && (k[2] === 'K' || k[2] === 'K2')).length;
  Q.kirmizi = (Q.sezon === D.sezon ? Q.kirmizi || 0 : 0) + kirmizi; Q.sezon = D.sezon;
  if (Q.kenar > 0) Q.kenar--;                                                   // saha kenarı cezası maç maç düşer
  // VAR tartışması: kıl payı kaybedilen ya da berabere biten maçta, kırmızı kart ya da derbide daha sık
  const yakin = a <= y && y - a <= 1, p = (yakin ? 0.12 + (kirmizi ? 0.3 : 0) + (x.derbi ? 0.2 : 0) : 0) * kn.varK;
  if (p && r() < p && (!Q.varSon || gunFark(Q.varSon, kar.gun) >= 14)) {
    Q.varSon = kar.gun;
    const hk = Z.hakem[r.int(0, Z.hakem.length - 1)], poz = r.pick([L('verilmeyen bir penaltı', 'a penalty that was not given'), L('ofsayt olduğu iddia edilen gol', 'a goal said to be offside'), L('rakibe gösterilmeyen kırmızı kart', 'a red card the opponents escaped'), kirmizi ? L('oyuncumuza gösterilen kırmızı kart', 'the red card shown to our player') : L('VAR\'ın çağırmadığı bir pozisyon', 'an incident VAR did not review')]);
    const rak = m.ev === kar.kulup ? m.dep : m.ev;
    Q.bekleyenVar = { gun: kar.gun, hakem: hk.ad, poz: String(poz), rak };
    posta({ kat: 'basin', onem: 2, anahtar: `var-${m.id}`, varTart: 1, baslik: T(`📺 VAR tartışması: ${String(poz)}`, `📺 VAR row: ${String(poz)}`),
      metin: T(`${K(D, rak)} maçındaki ${String(poz)} bütün akşam konuşuldu. Hakem ${hk.ad} ${String(HAKEM_TARZ[hk.tarz][0])} biri olarak biliniyor. ${MEDYA[2].ad} programında yorumcular ikiye bölündü.\n\nBasın senin tavrını bekliyor.`,
        `The ${String(poz)} in the ${K(D, rak)} game was the talk of the evening. Referee ${hk.ad} is known as ${String(HAKEM_TARZ[hk.tarz][0])}. The ${MEDYA[2].ad} panel was split.\n\nThe press want your reaction.`),
      eylem: { act: 'duzenTavir', v: 'sert', etiket: T('🔥 Hakemi sert eleştir', '🔥 Slam the referee') }, eylem2: { act: 'duzenTavir', v: 'sikayet', etiket: T('📄 Federasyona resmî şikâyet', '📄 Formal complaint to the FA') }, eylem3: { act: 'duzenTavir', v: 'sus', etiket: T('🤐 Yorum yapma', '🤐 No comment') } });
  }
  // tribün olayları: derbide ve öfkeli tribünde
  const tribunOrt = Object.values(kar.camia?.tribun || {}).reduce((s, v, _, A) => s + v / A.length, 55);
  const olay = (x.derbi ? 0.16 : 0.02) + (tribunOrt < 30 ? 0.08 : 0) + kn.seyirciK;
  if (r() < olay) {
    Q.tribunCeza = (Q.tribunSezon === D.sezon ? Q.tribunCeza || 0 : 0) + 1; Q.tribunSezon = D.sezon;
    davaAc(S, { tur: 'tribun', metin: T(`Maçta tribünden sahaya yabancı madde atılması ve meşale yakılması${Q.tribunCeza >= 3 ? ' (sezonun üçüncü olayı)' : ''}`, `Objects thrown and flares lit in the stands${Q.tribunCeza >= 3 ? ' (third incident this season)' : ''}`), para: (4e3 + Q.tribunCeza * 4e3) * (x.derbi ? 5 : 1), seyircisiz: Q.tribunCeza >= 5 ? 1 : Q.tribunCeza >= 3 ? 0.25 : 0 }, posta);   // gerçek PFDK ölçüsü (2026): saha olayları ~220 bin TL, derbi faturası milyonlarca TL; tekrarında tribün kapatma
  }
  if (Q.kirmizi >= 6 && !Q.fairplay) { Q.fairplay = D.sezon; davaAc(S, { tur: 'kart', metin: T(`Sezon içinde ${Q.kirmizi} kırmızı kart (sportmenlik dışı tutum)`, `${Q.kirmizi} red cards this season (unsporting conduct)`), para: 12e3 }, posta); }
  if (Q.fairplay && Q.fairplay !== D.sezon) Q.fairplay = null;
  // medya: sonuç baskıyı oynatır
  medyaEkle(S, clamp((y - a) * 3 + (x.derbi && a < y ? 5 : 0) - (a - y >= 3 ? 3 : 0), -8, 10));
}
/* menajerin VAR tavrı */
export function tavir(S, v) {
  const D = S.D, kar = S.kariyer, Q = kd(S), b = Q.bekleyenVar; if (!b) return T('Basın artık başka konuşuyor.', 'The press have moved on.');
  Q.bekleyenVar = null;
  for (const p of kar.posta || []) if (p.varTart) p.cevaplandi = true;
  const I = kar.iliski, r = rng(hash(b.gun + v) >>> 0);
  if (v === 'sert') {
    if (I) I.taraftar = clamp(I.taraftar + 3, 0, 100);
    for (const k in kar.camia?.tribun || {}) kar.camia.tribun[k] = clamp(kar.camia.tribun[k] + 3, 0, 100);
    if (r() < 0.7) davaAc(S, { tur: 'hakem', metin: T(`Maç sonu açıklamada hakem ${b.hakem} hakkında sarf edilen sözler`, `Post-match remarks about referee ${b.hakem}`), para: r.int(10, 30) * 1e3, mac: r() < 0.3 ? r.int(1, 2) : 0 }, m => postaEkle(kar, m));   // gerçek PFDK ölçüsü (2026): açıklama cezası 500 bin – 1 milyon TL
    else postaEkle(kar, { kat: 'yonetim', onem: 1, baslik: T(`⚖️ ${KURUM.pfdk}: ceza tayinine yer yok`, `⚖️ ${KURUM.pfdk}: no sanction`), metin: T(`${KURUM.pfdk} hakem ${b.hakem} hakkındaki sözlerini inceledi ve "ceza tayinine yer olmadığına" karar verdi.`, `The ${KURUM.pfdk} reviewed your remarks about referee ${b.hakem} and decided no sanction was warranted.`) });
    medyaEkle(S, 3);
    return T(`Basına "${b.poz} bu maçın kaderini değiştirdi; bu yönetimle olmaz!" dedin. Tribün arkanda; ${KURUM.pfdk} ise sözlerini inceliyor.`, `You told the press "${b.poz} decided this game; this cannot go on!" The fans are behind you; the ${KURUM.pfdk} is looking at your words.`);
  }
  if (v === 'sikayet') {
    if (I) { I.guven = clamp(I.guven + 1, 0, 100); I.taraftar = clamp(I.taraftar + 1, 0, 100); }
    const Z = duzenHazirla(D, ulkeKod(D.kulupler[kar.kulup])), hk = Z.hakem.find(h => h.ad === b.hakem);
    const sonuc = r() < 0.4;
    if (sonuc && hk) hk.dinlen = gunEkle(kar.gun, 21);
    return sonuc ? T(`Federasyona resmî şikâyet dilekçesi verildi. ${KURUM.mhk} hakem ${ek(b.hakem, 'i')} üç hafta dinlendirme kararı aldı.`, `A formal complaint was filed. The ${KURUM.mhk} has stood referee ${b.hakem} down for three weeks.`)
      : T(`Federasyona resmî şikâyet dilekçesi verildi. ${KURUM.mhk}: "Hakemimizin kararları kurallara uygundur."`, `A formal complaint was filed. The ${KURUM.mhk}: "Our referee's decisions were within the laws."`);
  }
  medyaEkle(S, -4);
  return T('"Hakem kararlarını konuşmayacağım, önümüze bakıyoruz." dedin. Medya sakin tavrını övdü.', '"I will not talk about the referee; we look ahead," you said. The media praised your composure.');
}

/* ---------- medya ---------- */
function medyaEkle(S, d) { const M = kd(S).medya; M.baski = clamp(Math.round(M.baski + d), 0, 100); }
function manset(S, r) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, B = D.kulupler[kar.kulup], M = kd(S).medya;
  const t = SZ.tablo(sz, false, B.lig), sira = t.findIndex(x => x.id === B.id) + 1, bek = sz?.beklenti?.[B.id] ?? Math.ceil(t.length / 2);
  const son = SZ.benimMaclar(sz).filter(z => z.s && (!z.kupa || z.asama === 'lig')).slice(-4).map(z => { const [p, q] = z.ev === B.id ? z.s : [z.s[1], z.s[0]]; return p > q ? 'G' : p < q ? 'M' : 'B'; }).join('');
  const ad = K(D, B.id), men = kar.menajer || T('hoca', 'the boss');
  const iyi = sira && sira <= bek && !/MM/.test(son), kotu = (sira && sira > bek + 3) || /MMM/.test(son);
  const H = iyi ? [
    [0, T(`${ad} uçuyor! ${men} dokunuşu`, `${ad} are flying! The ${men} effect`)], [1, T(`${ad} istikrarla yükseliyor: ${sira}. sıra`, `${ad} rise steadily to ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'}`)],
    [2, T(`Yorumcular ${ad} için hemfikir: "Takım bir fikirle oynuyor"`, `Pundits agree on ${ad}: "They play with an idea"`)], [3, T(`Tribünde bayram havası: "Bu sene başka!"`, `Party mood in the stands: "This year is different!"`)]]
    : kotu ? [
    [0, T(`${ek(ad, 'de')} deprem: ${men} için geri sayım mı başladı?`, `Crisis at ${ad}: is the clock ticking for ${men}?`)], [1, T(`${ad} hedefin gerisinde: ${sira}. sıra`, `${ad} below target in ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'}`)],
    [2, T(`Yorumcular sert: "Bu kadroyla bu sonuçlar olmaz"`, `Pundits are harsh: "Not good enough with this squad"`)], [3, T(`Taraftar sabırsız: "Yönetim ne bekliyor?"`, `Fans losing patience: "What is the board waiting for?"`)]]
    : [[0, T(`${ad} ne yapmak istiyor?`, `What are ${ad} trying to do?`)], [1, T(`${ad} orta yolda: ${sira || '-'}. sıra`, `${ad} in mid-table: ${sira || '-'}`)], [2, T(`Yorumcular kararsız: "Henüz bir kimlik yok"`, `Pundits undecided: "No identity yet"`)], [3, T(`Tribün bekliyor: "Biraz daha cesaret!"`, `The stands wait: "Be braver!"`)]];
  medyaEkle(S, iyi ? -6 : kotu ? 7 : (bek >= sira ? -2 : 2));
  const sec = [H[r.int(0, 3)], H[(r.int(0, 3) + 1) % 4]].filter((x, i, A) => A.findIndex(y => y[0] === x[0]) === i);
  return sec.map(([i, b]) => ({ k: MEDYA[i].k, b }));
}
const KOSE = {
  iyi: [L('takımın oyun kimliği artık net; sahadaki her oyuncu ne yapacağını biliyor', 'the team finally has an identity; every player knows his job')],
  kotu: [L('sorun yalnız sonuç değil; takım sahada bir plan göstermiyor ve yönetim sessiz', 'the problem is not just results; there is no plan on the pitch and the board is silent')],
  orta: [L('takım ne ateş ne su; önümüzdeki haftalar sezonun yönünü belirleyecek', 'the team is neither here nor there; the coming weeks will decide the season')],
};
export function duzenGunluk(S, bugun, posta) {
  const D = S.D, kar = S.kariyer, B = D.kulupler[kar?.kulup]; if (!B || kar.issiz) return;
  const u = ulkeKod(B), Z = duzenHazirla(D, u), Q = kd(S);
  kanunUygula(D);
  for (const d of Q.davalar.filter(x => x.durum === 'itiraz' && x.karar <= bugun)) itirazSonuc(S, d, posta);
  if (bugun.slice(5) === '04-01' && SZ.siradaki(kar.sezon) && (!Z.gundem || Z.gundem.sezon !== D.sezon)) gundemAc(S, u, bugun, posta);
  // büyük maçın hakemi bir gün önce açıklanır
  const sm = SZ.siradaki(kar.sezon);
  if (sm && String(sm.zaman || '').slice(0, 10) === gunEkle(bugun, 1) && (derbiMi(D, sm.ev, sm.dep) || buyukler(D, u).includes(sm.ev === B.id ? sm.dep : sm.ev))) {
    const r = rng(hash(sm.id + 'hakem') >>> 0), uygun = Z.hakem.filter(h => !h.dinlen || h.dinlen < bugun), hk = uygun[r.int(0, uygun.length - 1)] || Z.hakem[0];
    posta({ kat: 'basin', onem: 1, anahtar: `hakem-${sm.id}`, baslik: T(`🟨 ${KURUM.mhk} atamayı yaptı: ${hk.ad}`, `🟨 Referee appointed: ${hk.ad}`),
      metin: T(`${K(D, sm.ev)} – ${K(D, sm.dep)} maçını ${hk.ad} yönetecek. ${hk.ad} ${String(HAKEM_TARZ[hk.tarz][0])} bir hakem olarak biliniyor.${hk.tarz === 'kartci' ? ' Sert girenlere dikkat.' : hk.tarz === 'akici' ? ' Oyunu kolay durdurmaz; temposu yüksek bir maç bekleniyor.' : ' Medya şimdiden kararlarını konuşuyor.'}`,
        `${hk.ad} will referee ${K(D, sm.ev)} v ${K(D, sm.dep)}. He is known as ${String(HAKEM_TARZ[hk.tarz][0])}.${hk.tarz === 'kartci' ? ' Tell the players to stay calm.' : hk.tarz === 'akici' ? ' Expect a high-tempo game.' : ' The media are already talking about him.'}`) });
  }
  // pazartesi: basında bu hafta; ayın 15'i: köşe yazısı
  const r = rng(hash('medya' + B.id + bugun) >>> 0), M = Q.medya;
  if (new Date(bugun + 'T12:00:00Z').getUTCDay() === 1 && SZ.siradaki(kar.sezon) && kar.sezon.maclar.some(m => m.s && (m.ev === B.id || m.dep === B.id))) {
    M.baski = Math.round(M.baski + (45 - M.baski) * 0.2);   // haftalık: gündem değişir, baskı ortaya döner
    const H = manset(S, r); M.haftalik = [{ gun: bugun, h: H.map(x => ({ k: x.k, b: String(x.b) })) }, ...(M.haftalik || [])].slice(0, 8);
    const I = kar.iliski;
    if (I && M.baski >= 70) I.guven = clamp(I.guven - (['sabirsiz', 'populist'].includes(B.camia?.baskan?.tarz) ? 2 : 1), 0, 100);
    if (I && M.baski <= 30) I.guven = clamp(I.guven + 0.5, 0, 100);
    if (M.baski >= 70 && (!M.alarm || gunFark(M.alarm, bugun) >= 35)) {
      M.alarm = bugun;
      posta({ kat: 'basin', onem: 2, baslik: T('🌡️ Basın üstümüze geliyor', '🌡️ The press are turning on us'), metin: T(`Hocam, basın sözcüsü olarak uyarmam gerek: medya baskısı ${M.baski}/100. ${MEDYA[0].ad} her gün manşet atıyor, ${MEDYA[2].ad} programında adın konuşuluyor. Başkan bunları okuyor; birkaç iyi sonuç ya da sakin açıklamalar havayı değiştirir.`, `Boss, as spokesman I must warn you: media pressure is ${M.baski}/100. ${MEDYA[0].ad} lead with us daily and ${MEDYA[2].ad} discuss you every night. The chairman reads all of it; a few good results or calm statements would change the mood.`), eylem: eylemNav() });
    }
  }
  if (bugun.slice(8) === '15' && SZ.siradaki(kar.sezon) && kar.sezon.maclar.some(m => m.s && (m.ev === B.id || m.dep === B.id))) {
    const md = MEDYA[r.int(0, 1)], ton = M.baski >= 62 ? 'kotu' : M.baski <= 38 ? 'iyi' : 'orta';
    const yazi0 = String(KOSE[ton][0]), yazi = yazi0.charAt(0).toLocaleUpperCase('tr') + yazi0.slice(1);
    M.kose = [{ gun: bugun, k: md.k, yazar: Z.yazar[md.k], ton, yazi }, ...(M.kose || [])].slice(0, 6);
    posta({ kat: 'basin', onem: 1, baslik: T(`✍️ ${md.ad}: ${Z.yazar[md.k]}, ${ek(K(D, B.id), 'i')} yazdı`, `✍️ ${md.ad}: ${Z.yazar[md.k]} on ${K(D, B.id)}`),
      metin: T(`${md.ad} yazarı ${Z.yazar[md.k]} bugünkü köşesinde kulübümüzü yazdı: "${yazi.charAt(0).toLocaleUpperCase('tr') + yazi.slice(1)}."\n\nMedya baskısı: ${M.baski}/100.`, `${md.ad} columnist ${Z.yazar[md.k]} wrote about us today: "${yazi.charAt(0).toUpperCase() + yazi.slice(1)}."\n\nMedia pressure: ${M.baski}/100.`), eylem: eylemNav() });
  }
}
export const duzenDurum = S => ({ Q: kd(S), Z: duzenHazirla(S.D, ulkeKod(S.D.kulupler[S.kariyer.kulup])), K: S.D.kulupler[S.kariyer.kulup] });
export { GUNDEM };
