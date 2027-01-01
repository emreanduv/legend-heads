/* Teknik ekip: yardımcı antrenör, antrenörler, kondisyoner, fizyoterapist (sağlık ekibi), baş scout ve sportif direktör.
   Teknik direktör isterse personel aramasından kendi adayını getirir (personelPazari.js); istemezse başkan, yönetim ve sportif direktör kulübün hedefleri, bütçesi,
   sezon içi gidişat (sakatlık yükü, maç sonlarında düşen kondisyon, transferde isabet) ve kulübün gerçek dünyadaki
   gidişatına göre işe alır ya da yollarını ayırır. Adlar kurmacadır. */
import { rng, hash, clamp } from './rng.js';
import { isimUret } from './dunya.js';
import * as SZ from './sezon.js';
import { T, C, sira as siraEn } from './metin.js';

export const ROLLER = {
  yardimci: { ad: 'Yardımcı antrenör', ikon: '🧑‍🏫', alan: 'yardimci', is: 'maç günü kadro seçimi, oyun içi değişiklik ve taktik müdahaleler' },
  antrenor: { ad: 'Antrenör (saha çalışmaları)', ikon: '📋', alan: 'antrenor', is: 'antrenman verimi ve oyuncu gelişimi' },
  kondisyoner: { ad: 'Kondisyoner', ikon: '🏃', alan: 'kondisyoner', is: 'kondisyon, toparlanma ve sakatlık önleme' },
  fizyo: { ad: 'Fizyoterapist', ikon: '🩺', alan: 'saglik', is: 'sakatlıkların tedavisi ve dönüş süresi' },
  scout: { ad: 'Baş scout', ikon: '🔭', alan: 'scout', is: 'oyuncu gözlemi ve transfer raporları' },
  sd: { ad: 'Sportif direktör', ikon: '🧑‍💼', alan: 'sd', is: 'transfer pazarlıkları, satış, kiralama ve ekip kurma', baskan: true },
};
export const beklenenPuan = K => clamp(Math.round(4 + (K.itibar ?? 50) / 7), 3, 18);   // kulübün itibarının "normal" ekibi
export const ekipMaasi = p => Math.round(900 * Math.pow(1.19, p) / 100) * 100;                          // haftalık, puanla üstel
const ISIM_UYRUK = { tr: 'TR', en: 'EN', es: 'ES', it: 'IT', de: 'DE', fr: 'FR', br: 'BR', ar: 'AR', mx: 'MX', us: 'US', co: 'CO', jp: 'JP', kr: 'KR', sa: 'SA', qa: 'QA', cn: 'CN', eg: 'EG', ma: 'MA', za: 'ZA', dz: 'DZ', tn: 'TN', nl: 'NL', pt: 'PT', be: 'BE', sc: 'SC', at: 'AT', gr: 'GR', au: 'AU' };

/* kulübün ekip kaydı (eski kayıtlarda yoksa kurulur) */
export function personelHazirla(D, K) {
  K.ekip ||= {};
  if (K.ekip.kondisyoner == null) K.ekip.kondisyoner = clamp(Math.round(((K.ekip.antrenor ?? 8) + (K.ekip.saglik ?? 8)) / 2 + ((hash(K.id + 'kon') % 5) - 2)), 1, 20);
  if (K.ekip.saglik == null) K.ekip.saglik = K.ekip.antrenor ?? 8;
  if (K.ekip.scout == null) K.ekip.scout = 8;
  if (K.ekip.antrenor == null) K.ekip.antrenor = 8;
  if (K.ekip.sd == null) K.ekip.sd = 8;
  if (K.ekip.yardimci == null) K.ekip.yardimci = clamp(Math.round((K.ekip.antrenor + K.ekip.sd) / 2 + ((hash(K.id + 'yrd') % 5) - 2)), 1, 20);
  const P = K.personel ||= {};
  for (const [rol, R] of Object.entries(ROLLER)) {
    if (P[rol] && P[rol].puan === K.ekip[R.alan]) continue;
    if (P[rol]?.kim === 'menajer') { P[rol].puan = K.ekip[R.alan]; continue; }   // teknik direktörün seçtiği kişi: puanı oynasa da adı değişmez
    P[rol] = { ...kisiUret(D, K, rol, K.ekip[R.alan], hash(K.id + rol + (P[rol]?.ad || ''))), bas: P[rol]?.bas ?? D.sezon };
    { const g = K.gercekAtandi ||= {}, ad = rol === 'sd' ? K.yonetim?.sd : K.yonetim?.ekip?.[rol]?.[0];   // kulübün gerçek ekibi (Vikipedi), türetilmiş adla; ilk atamada
      if (ad && !g[rol]) { P[rol].ad = ad; P[rol].gercek = 1; g[rol] = 1; } }
  }
  return P;
}
/* görevdeki kişinin adı, kulübün kaydına dokunmadan: personelHazirla henüz çalışmamışsa onun vereceği ad (arama ekranı) */
export function personelAdi(D, K, rol) {
  const x = K.personel?.[rol]; if (x?.ad) return x.ad;
  return (!K.gercekAtandi?.[rol] && (rol === 'sd' ? K.yonetim?.sd : K.yonetim?.ekip?.[rol]?.[0])) || kisiUret(D, K, rol, 10, hash(K.id + rol)).ad;
}
function kisiUret(D, K, rol, puan, tohum) {
  const r = rng(tohum >>> 0), uy = ISIM_UYRUK[(K.lig || 'tr').slice(0, 2)] || 'TR';
  let ad = 'Ekip üyesi';
  try { const i = isimUret(r, uy, new Set()); ad = `${i.ad} ${i.soyad}`; } catch (e) { /* isim üretilemedi */ }
  return { ad, puan, maas: ekipMaasi(puan), yas: r.int(31, 62) };
}

/* gerçek dünyada kulübün ligdeki sırası (veri varsa): yönetimin sabrı ve bütçesi buna da bakar */
export function gercekDurum(D, K, gm) {
  const lig = K.lig, g = gm?.(lig); if (!g?.maclar) return null;
  try {
    const es = SZ.eslestir(D, lig);
    const maclar = Object.values(g.maclar).filter(m => m.s).map(m => ({ ev: es[m.evk ?? hash(m.ev)], dep: es[m.depk ?? hash(m.dep)], s: m.s })).filter(m => m.ev && m.dep);
    if (maclar.length < 10) return null;
    const t = SZ.tablo({ maclar, kulupler: D.ligler[lig].kulupler.slice() });
    const x = t.find(r => r.id === K.id); if (!x) return null;
    const beklenen = D.ligler[lig].kulupler.slice().sort((a, b) => (D.kulupler[b].itibar ?? 0) - (D.kulupler[a].itibar ?? 0)).indexOf(K.id) + 1;
    return { sira: x.sira, n: t.length, o: x.o, beklenen };
  } catch (e) { return null; }
}

/* sezon içi göstergeler: sakatlık yükü, maç sonlarında yenilen goller, kondisyon, transfer isabeti */
export function ekipGostergeleri(S) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], sz = kar.sezon;
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const baz = kar.ekipBaz?.sezon === D.sezon ? kar.ekipBaz : (kar.ekipBaz = { sezon: D.sezon, sakatGun: Object.fromEntries(O.map(o => [o.id, o.sakatGun || 0])), ca: Object.fromEntries(O.map(o => [o.id, o.ca])) });
  baz.ca ||= Object.fromEntries(O.map(o => [o.id, o.ca]));
  const gencler = O.filter(o => o.yas <= 23 && baz.ca[o.id] != null), gelisim = gencler.length ? gencler.reduce((s, o) => s + o.ca - baz.ca[o.id], 0) / gencler.length : null;
  const sakatGun = O.reduce((s, o) => s + Math.max(0, (o.sakatGun || 0) - (baz.sakatGun[o.id] ?? 0)), 0);
  const M = SZ.benimMaclar ? SZ.benimMaclar(sz).filter(m => m.s && m.benim) : [];
  let yenilen = 0, gec = 0;
  let kacan = 0;                                                 // önde olup kazanamadığımız maçlar
  for (const m of M) {
    const biz = m.ev === kar.kulup ? 0 : 1; let a = 0, y = 0, onde = false;
    for (const g of (m.goller || []).slice().sort((p, q) => p.dk - q.dk)) { if (g.t === biz) a++; else { y++; if (g.dk >= 76) gec++; } if (a > y) onde = true; }
    yenilen += y; if (onde && m.s[biz] <= m.s[1 - biz]) kacan++;
  }
  const ilk18 = O.filter(o => !o.sakat).sort((a, b) => b.ca - a.ca).slice(0, 18);
  const kond = ilk18.length ? ilk18.reduce((s, o) => s + (o.kondisyon ?? 100), 0) / ilk18.length : 100;
  const L = kar.liste || [], tamam = L.filter(x => x.sonuc === 'geldi').length, olmadi = L.filter(x => x.sonuc === 'olmadi').length;
  const t = sz && SZ.tablo(sz, false, sz.ligler ? K.lig : null), sira = t ? t.findIndex(r => r.id === K.id) + 1 : 0;
  const R = kar.sdRapor, sdGelen = R?.liste?.filter(x => x.tur === 'gelen').length ?? 0, sdOlmadi = R?.liste?.filter(x => x.tur === 'olmadi').length ?? 0;
  return { gelisim, kacan, sdGelen, sdOlmadi, mac: M.length, sakatGun, sakatMac: M.length ? sakatGun / M.length : 0, yenilen, gec, gecOran: yenilen >= 6 ? gec / yenilen : 0, kond, tamam, olmadi, sira, hedef: sz?.beklenti?.[K.id] || null };
}

/* yönetimin teknik ekip kararı. donem: 'yaz' (sezon arası), 'kis' (devre arası), 'ay' (yalnız ağır sorunlarda) */
let GM_ = null;
export const ekipGmAyarla = f => { GM_ = f; };
export const kondEk = K => ((K?.ekip?.kondisyoner ?? 10) - 10) * 0.12;                              // günlük toparlanmaya katkı (±1,1)
export const riskCarpani = K => (1.12 - (K?.ekip?.kondisyoner ?? 10) * 0.012) * (1.06 - (K?.ekip?.saglik ?? 10) * 0.006);   // sakatlık riski
export function ekipDegerlendir(S, donem, { gm = GM_, posta = null } = {}) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup]; if (!K) return [];
  personelHazirla(D, K);
  if (kar.ayar?.ekip === 'ben') return [];                      // Yönetim tarzı → teknik ekip: Ben
  const G = ekipGostergeleri(S), gd = gercekDurum(D, K, gm), bek = beklenenPuan(K);
  const maasKullanim = (K.oyuncular.reduce((s, id) => s + (D.oyuncular[id]?.sozlesme?.maas || 0), 0)) / Math.max(1, K.maasButcesi);
  const iyiGidiyor = (G.hedef && G.sira && G.sira <= G.hedef) || (gd && gd.sira <= gd.beklenen);
  const kotuGidiyor = (G.hedef && G.sira && G.sira > G.hedef + 3) || (gd && gd.sira > gd.beklenen + 4);
  const para = K.butce > 0 && maasKullanim < 1.02;
  const kisaSure = donem === 'ay' || donem === 'kis';
  const sinir = kar.ekipKarar ||= {};
  const kararlar = [];
  const neden = {
    fizyo: G.mac >= 5 && G.sakatMac > (kisaSure ? 9 : 7) ? T(`bu sezon sakatlıklarda ${Math.round(G.sakatGun)} oyuncu-günü kaybettik (maç başına ${G.sakatMac.toFixed(1)})`, `we have lost ${Math.round(G.sakatGun)} player-days to injury this season (${G.sakatMac.toFixed(1)} per match)`) : null,
    kondisyoner: G.mac >= 6 && (G.gecOran > (kisaSure ? 0.42 : 0.36) || G.kond < 84) ? (G.gecOran > 0.36 ? T(`yediğimiz ${G.yenilen} golün ${G.gec}'i 76. dakikadan sonra geldi; takım maç sonlarında düşüyor`, `${G.gec} of the ${G.yenilen} goals we conceded came after the 76th minute; the team fades late in games`) : T(`kadronun ortalama kondisyonu %${Math.round(G.kond)}`, `the squad's average fitness is ${Math.round(G.kond)}%`)) : null,
    yardimci: G.mac >= 8 && (G.kacan >= (kisaSure ? 4 : 3) || (kotuGidiyor && G.mac >= 12)) ? (G.kacan >= 3 ? T(`öne geçtiğimiz ${G.kacan} maçı kazanamadık; maç içi müdahaleler yetersiz`, `we failed to win ${G.kacan} games after taking the lead; in-game management falls short`) : T(`ligde ${G.sira}. sıradayız, hedef ${G.hedef}.; maç günü hazırlık ve müdahaleler sorgulanıyor`, `we are ${siraEn(G.sira)} against a target of ${siraEn(G.hedef || 0)}; match-day preparation is being questioned`)) : null,
    antrenor: G.mac >= 12 && G.gelisim != null && G.gelisim <= 0.3 ? T(`genç oyuncularımız bu sezon gelişmedi (ortalama ${G.gelisim >= 0.05 ? '+' : ''}${Math.abs(G.gelisim) < 0.05 ? '0' : G.gelisim.toFixed(1)} yetenek puanı)`, `our young players have not developed this season (average ${G.gelisim >= 0.05 ? '+' : ''}${Math.abs(G.gelisim) < 0.05 ? '0' : G.gelisim.toFixed(1)} ability)`) : null,
    sd: donem !== 'ay' && G.sdOlmadi >= 4 && G.sdGelen <= 1 ? T(`son transfer döneminde ${G.sdOlmadi} hedef olmadı, yalnız ${G.sdGelen} oyuncu geldi`, `${G.sdOlmadi} targets fell through in the last window and only ${G.sdGelen} player arrived`) : (donem === 'yaz' && K.butce < 0 ? T('kulübün transfer bütçesi eksiye düştü', "the club's transfer budget went into the red") : null),
    scout: G.olmadi >= 3 && G.olmadi > G.tamam * 2 ? T(`tavsiye edilen oyunculardan ${G.olmadi}'i olmadı, yalnız ${G.tamam}'i geldi; raporlar isabetsiz`, `${G.olmadi} recommended players fell through and only ${G.tamam} arrived; the reports are off target`) : null,
  };
  for (const [rol, R] of Object.entries(ROLLER)) {
    const eski = K.personel[rol], p = eski.puan;
    if (eski.kim === 'menajer' && eski.bas >= D.sezon) continue;   // yönetim, teknik direktörün bu sezon seçtiği kişiye dokunmaz
    if (sinir[rol] === `${D.sezon}-${donem === 'yaz' ? 'yaz' : 'ic'}`) continue;   // aynı dönemde bir kez
    let yeni = null, gerekce = '';
    if (neden[rol] && (p < bek + 3 || kotuGidiyor)) {        // sorun var: daha iyisi
      const ust = clamp(bek + (para ? 4 : 1) + (iyiGidiyor ? 1 : 0), p + 1, 20);
      yeni = clamp(p + 2 + (hash(K.id + rol + D.sezon + donem) % 4), p + 1, ust);
      gerekce = neden[rol];
    } else if (donem === 'yaz' && para && p <= bek - 3) {      // bütçe yerinde, ekip kulübün seviyesinin altında
      yeni = clamp(bek - 1 + (hash(K.id + rol + D.sezon) % 3), p + 1, 20); gerekce = T(`ekip kulübün seviyesinin altında kaldı (${p}/20, beklenen ~${bek})`, `the staff fell below the club's level (${p}/20, expected ~${bek})`);
    } else if (donem === 'yaz' && !para && p >= bek + 4) {     // bütçe sıkışık: pahalı ekip küçülür
      yeni = clamp(bek + 1, 1, p - 1); gerekce = T('kulübün mali durumu nedeniyle maaş bütçesi küçültüldü', "the wage budget was cut because of the club's finances");
    }
    if (yeni == null || yeni === p) continue;
    if (yeni > p && ekipMaasi(yeni) - eski.maas > Math.max(K.butce * 0.004, 0) && !neden[rol]) continue;   // ciddi sorun yoksa bütçe zorlanmaz
    const kisi = { ...kisiUret(D, K, rol, yeni, hash(K.id + rol + D.sezon + donem + 'yeni')), bas: D.sezon };
    K.ekip[R.alan] = yeni; K.personel[rol] = kisi; sinir[rol] = `${D.sezon}-${donem === 'yaz' ? 'yaz' : 'ic'}`;
    const k = { gun: kar.gun || null, sezon: D.sezon, donem, rol, eski: { ad: eski.ad, puan: p }, yeni: { ad: kisi.ad, puan: yeni }, gerekce, gercek: gd ? `${gd.sira}.` : null };
    kararlar.push(k); (kar.ekipGecmis ||= []).push(k);
  }
  if (kar.ekipGecmis?.length > 30) kar.ekipGecmis = kar.ekipGecmis.slice(-30);
  if (posta) for (const k of kararlar) {
    const R = ROLLER[k.rol], up = k.yeni.puan > k.eski.puan;
    const IS_EN = { yardimci: 'match-day selection, in-game substitutions and tactical changes', antrenor: 'training effectiveness and player development', kondisyoner: 'fitness, recovery and injury prevention', fizyo: 'treating injuries and return times', scout: 'player scouting and transfer reports', sd: 'transfer negotiations, sales, loans and building the staff' };
    if (T(0, 1)) { posta({ kat: 'yonetim', onem: 1, baslik: `Board decision: new ${C(R.ad).toLowerCase()} ${k.yeni.ad}`,
      metin: `Boss, ${R.baskan ? 'by decision of the chairman and the board' : 'by joint decision of the board and the director of football'}, we have parted ways with ${C(R.ad).toLowerCase()} ${k.eski.ad} (${k.eski.puan}/20). ${k.yeni.ad} (${k.yeni.puan}/20) replaces him.\n\nReason: ${k.gerekce}.` +
        (gd ? `\nIn the real world our club is ${siraEn(gd.sira)} in the league (${gd.o} games); the board took that into account too.` : '') +
        `\n\nArea of responsibility: ${IS_EN[k.rol]}. ${up ? 'We will see the effect in the coming weeks.' : 'We plan to strengthen again once the budget allows.'}`,
      eylem: { act: 'nav', v: 'sd', etiket: '🧑‍💼 Backroom staff' } }); continue; }
    posta({ kat: 'yonetim', onem: 1, baslik: `Yönetim kararı: yeni ${R.ad.toLocaleLowerCase('tr')} ${k.yeni.ad}`,
      metin: `Hocam, ${R.baskan ? 'başkan ve yönetim kurulunun kararıyla' : 'yönetim kurulu ve sportif direktörün ortak kararıyla'} ${R.ad.toLocaleLowerCase('tr')} ${k.eski.ad} (${k.eski.puan}/20) ile yollarımızı ayırdık. Yerine ${k.yeni.ad} (${k.yeni.puan}/20) geldi.\n\nGerekçe: ${k.gerekce}.` +
        (gd ? `\nKulübümüz gerçek dünyada ligde ${gd.sira}. sırada (${gd.o} maç); yönetim bunu da göz önünde tuttu.` : '') +
        `\n\nGörev alanı: ${R.is}. ${up ? 'Etkisini önümüzdeki haftalarda göreceğiz.' : 'Bütçe dengelenince yeniden güçlendirmeyi planlıyoruz.'}`,
      eylem: { act: 'nav', v: 'sd', etiket: '🧑‍💼 Teknik ekip' } });
  }
  return kararlar;
}

/* yapay zekâ kulüpleri: sezon sonunda sonuç ve bütçeye göre ekip biraz güçlenir ya da zayıflar */
export function ekipSezonSonu(D, siralar, r) {
  for (const K of Object.values(D.kulupler)) {
    if (!K.ekip || K.hafif) continue;
    personelHazirla(D, K);
    const bek = beklenenPuan(K), s = siralar?.[K.lig]?.indexOf?.(K.id) ?? -1, n = siralar?.[K.lig]?.length || 0;
    const ust = s >= 0 && n && s < n / 3, alt = s >= 0 && n && s >= n - 3;
    for (const R of Object.values(ROLLER)) {
      const p = K.ekip[R.alan] ?? 8;
      let d = 0;
      if (p < bek - 2 && K.butce > 0 && r() < 0.5) d = 1 + (r() < 0.4 ? 1 : 0);
      else if (ust && K.butce > 0 && r() < 0.25) d = 1;
      else if ((alt || K.butce < 0) && p > bek && r() < 0.35) d = -1;
      if (d) K.ekip[R.alan] = clamp(p + d, 1, 20);
    }
  }
}
