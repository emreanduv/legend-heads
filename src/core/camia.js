/* 🏛️ Camia (CM/FM'in sırrı): kulüp, menajerin etrafında yaşayan bir topluluk.
   - Başkan: adı, yaşı ve tarzı olan bir insan (sabırsız, mali disiplinci, popülist, altyapıcı, vizyoner). Tarzı sabrı, bütçeyi, beklentiyi ve sesini belirler.
   - Yönetim kurulu: futbol şubesi sorumlusu, mali işler, altyapı sorumlusu, genel sekreter, basın sözcüsü. Her biri desteğe, çekimserliğe ya da karşı tarafa kayar.
   - Başkanla görüşme (30 günde bir): ek bütçe, yıldız transfer, zaman iste, altyapı planı. Başkan karşılığında söz ister; oyun sözü takip eder.
   - Kulüp vizyonu: başkanın tarzına göre üç madde; sezon sonunda karne.
   - Taraftar grupları: üç tribün, her birinin nabzı ayrı; maç sonrası pankart, destek ya da protesto.
   - Kongre: üç sezonda bir seçim; karşı aday vaatleriyle çıkar, kazanırsa yeni başkan yeni tarzla gelir.
   Kalıcı durum: kulübün kimliği K.camia (dünyada), menajerin ilişkisi kar.camia (kariyerde). Güven ve taraftar nabzı mevcut kar.iliski ile birlikte işler. */
import { rng, hash, clamp } from './rng.js';
import { isimUret, ekEsas, ekYer, kulupTaban, yuvarla } from './dunya.js';
import { T, A, paraYazi } from './metin.js';
import * as SZ from './sezon.js';
import { gencMac } from './sure.js';
import { derbiMi } from './derbi.js';
import { gunYazi } from './takvim.js';
const L = (tr, en) => ({ toString: () => T(tr, en), toLocaleLowerCase: l => T(tr, en).toLocaleLowerCase(l), toLowerCase: () => T(tr, en).toLowerCase() });   // dil sonradan değişse de doğru yazılır

const UY = { tr: 'TR', en: 'EN', es: 'ES', it: 'IT', de: 'DE', fr: 'FR', br: 'BR', ar: 'AR', mx: 'MX', us: 'US', co: 'CO', jp: 'JP', kr: 'KR', sa: 'SA', qa: 'QA', cn: 'CN', eg: 'EG', ma: 'MA', za: 'ZA', dz: 'DZ', tn: 'TN', nl: 'NL', pt: 'PT', be: 'BE', sc: 'SC', at: 'AT', gr: 'GR', au: 'AU' };
const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);

const bugunK = S => S.kariyer.gun || S.D.bugun || `${S.kariyer.sezon?.yil ?? new Date().getFullYear()}-07-01`;   // sezon öncesi gün henüz yazılmamış olabilir
export const TARZ = {
  sabirsiz: { ad: L('Sabırsız', 'Impatient'), ikon: '🔥', aciklama: L('Sonuç ister, hemen ister. Kötü giden haftalarda sesi yükselir.', 'Wants results, and wants them now. His voice rises in bad weeks.'), sabir: -8, comert: 4, ses: 1.5 },
  mali: { ad: L('Mali disiplinci', 'Financially prudent'), ikon: '📊', aciklama: L('Kasayı korur; borçla transfer yapmaz, satıştan gelir bekler.', 'Guards the coffers; no spending on credit, expects sales income.'), sabir: 4, comert: -8, ses: 0.8 },
  populist: { ad: L('Popülist', 'Populist'), ikon: '📣', aciklama: L('Tribünün nabzıyla hareket eder; yıldız transferi ve derbi galibiyeti onun için her şey.', 'Moves with the stands; star signings and derby wins mean everything to him.'), sabir: -3, comert: 8, ses: 1.3 },
  altyapici: { ad: L('Altyapıcı', 'Youth champion'), ikon: '🌱', aciklama: L('Kulübün geleceğini altyapıda görür; gençlere şans veren hocayı korur.', "Sees the club's future in the academy; protects a coach who gives youngsters a chance."), sabir: 6, comert: -2, ses: 0.9 },
  vizyoner: { ad: L('Vizyoner', 'Visionary'), ikon: '🔭', aciklama: L('Uzun vadeli plan kurar; oyun kimliği ve Avrupa hedefi önceliği.', 'Builds long-term plans; a style of play and Europe come first.'), sabir: 5, comert: 2, ses: 1 },
};
const TARZ_SIRA = Object.keys(TARZ);
export const KURUL_GOREV = [['sube', L('Futbol şubesi sorumlusu', 'Head of football')], ['mali', L('Mali işler', 'Finance')], ['altyapi', L('Altyapı sorumlusu', 'Academy')], ['sekreter', L('Genel sekreter', 'General secretary')], ['sozcu', L('Basın sözcüsü', 'Spokesman')]];
const TRIBUN = [['kale', L('Kuzey Kalesi', 'North End'), 'ates'], ['maraton', L('Maraton Tribünü', 'Main Stand'), 'aile'], ['genc', L('Güney Kalesi Gençleri', 'South End Youth'), 'genc']];

function isim(K, r) { try { const i = isimUret(r, UY[(K.lig || 'tr').slice(0, 2)] || 'TR', new Set()); return `${i.ad} ${i.soyad}`; } catch { return T('Kulüp üyesi', 'Club member'); } }
function baskanUret(D, K, tohum, tarz = null) {
  const r = rng(hash(K.id + 'baskan' + tohum) >>> 0);
  return { ad: isim(K, r), yas: r.int(44, 72), tarz: tarz || TARZ_SIRA[r.int(0, TARZ_SIRA.length - 1)], bas: D.sezon, secim: D.sezon + r.int(1, 3) };
}
/* başkanın adı, kulübün kaydına dokunmadan (arama ekranı) */
export const baskanAdi = (D, K) => K.camia?.baskan?.ad || K.yonetim?.bas || baskanUret(D, K, 0).ad;
/* kulübün camiası (dünyada kalıcı) */
export function camiaHazirla(D, K) {
  if (K.camia) return K.camia;
  const r = rng(hash(K.id + 'kurul') >>> 0);
  const B = baskanUret(D, K, 0);
  if (K.yonetim?.bas) { B.ad = K.yonetim.bas; B.gercek = 1; }   // gerçek başkan (Vikipedi bilgi kutusu), türetilmiş adla
  K.camia = { baskan: B, kurul: KURUL_GOREV.map(([g]) => ({ g, ad: isim(K, r), egilim: r.int(-12, 12) })) };
  return K.camia;
}
/* vizyon: başkanın tarzına göre üç madde */
function vizyonKur(D, K, tarz, bek) {
  const V = [{ tur: 'sira', hedef: Math.max(1, bek) }];
  if (tarz === 'altyapici') V.push({ tur: 'genc', hedef: 25 }); else if (tarz === 'mali') V.push({ tur: 'mali', hedef: 0 }); else if (tarz === 'populist') V.push({ tur: 'derbi', hedef: 1 }); else V.push({ tur: 'gol', hedef: Math.round(42 + (K.itibar ?? 50) * 0.35) });
  V.push(tarz === 'vizyoner' || tarz === 'sabirsiz' ? { tur: 'kupa', hedef: 1 } : tarz === 'populist' ? { tur: 'gol', hedef: Math.round(45 + (K.itibar ?? 50) * 0.35) } : { tur: 'genc', hedef: 15 });
  return V;
}
export const vizyonYazi = v => ({ sira: T(`Ligi ${v.hedef}. sıra ya da üstünde bitir`, `Finish ${v.hedef}${['st', 'nd', 'rd'][v.hedef - 1] || 'th'} or higher`), genc: T(`21 yaş altı oyunculara en az ${v.hedef} maç`, `At least ${v.hedef} appearances for under-21s`), mali: T('Transferde net harcamayı artıda tut', 'Keep the net transfer balance positive'), derbi: T('Şehir derbisini kazan', 'Win a city derby'), gol: T(`Ligde en az ${v.hedef} gol at`, `Score at least ${v.hedef} league goals`), kupa: T('Bir kupada finale kal', 'Reach a cup final') })[v.tur];

/* menajerin camia ilişkisi (kariyerde) */
export function camiaKar(S) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz) return null;
  const K = D.kulupler[kar.kulup]; camiaHazirla(D, K);
  if (!kar.camia || kar.camia.kulup !== K.id) {
    const bek = (S.kariyer.sezon?.beklenti || {})[K.id] ?? 6;
    kar.camia = { kulup: K.id, gorusme: null, sozler: [], tribun: Object.fromEntries(TRIBUN.map(([k]) => [k, clamp(Math.round((kar.iliski?.taraftar ?? 55) + (hash(K.id + k) % 11) - 5), 20, 90)])), pankart: [], vizyon: vizyonKur(D, K, K.camia.baskan.tarz, bek), vizyonSezon: D.sezon, sonSes: null };
  }
  return kar.camia;
}
export const baskan = (S) => { const K = S.D.kulupler[S.kariyer.kulup]; return camiaHazirla(S.D, K).baskan; };
const guven = S => S.kariyer.iliski?.guven ?? 55;
const guvenEkle = (S, d) => { const I = S.kariyer.iliski; if (I) I.guven = clamp(I.guven + d, 0, 100); };

/* kurul üyelerinin duruşu: güven + kişisel eğilim + görevine göre bakış */
export function kurulDurum(S) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], C = camiaHazirla(D, K), c = camiaKar(S), g = guven(S);
  const sz = kar.sezon, net = (K.satisSezon || 0) - (K.alimSezon || 0);
  const genc = gencMac(sz, D);
  return C.kurul.map(u => {
    let p = g + u.egilim;
    if (u.g === 'mali') p += net >= 0 ? 6 : -8;
    if (u.g === 'altyapi') p += genc >= 10 ? 8 : -4;
    if (u.g === 'sube') p += ((kar.iliski?.taraftar ?? 55) - 55) * 0.3;
    const durum = p >= 62 ? 'destek' : p >= 42 ? 'cekimser' : 'karsi';
    return { ...u, gorev: KURUL_GOREV.find(x => x[0] === u.g)[1], p: Math.round(p), durum };
  });
}

/* ---------- başkanla görüşme ---------- */
export const ISTEKLER = [
  ['butce', L('💶 Ek transfer bütçesi', '💶 Extra transfer budget'), L('Kadroyu güçlendirmek için ek kaynak iste.', 'Ask for extra funds to strengthen the squad.')],
  ['yildiz', L('⭐ Yıldız transfer', '⭐ A marquee signing'), L('Ligi sallayacak bir isim için büyük bütçe; karşılığında büyük söz.', 'A big budget for a headline name; in return, a big promise.')],
  ['zaman', L('⏳ Bana zaman verin', '⏳ Give me time'), L('Kötü gidişte sabır iste; başkan kısa vadeli bir hedef koyar.', 'Ask for patience in a bad run; the chairman sets a short-term target.')],
  ['genc', L('🌱 Altyapı planı', '🌱 Youth plan'), L('Gençlere forma vereceğine söz ver; altyapıcı başkan bunu sever.', 'Promise to give youngsters game time; a youth-minded chairman loves it.')],
];
export const gorusmeBekle = (S) => { const c = camiaKar(S); return c?.gorusme ? Math.max(0, 30 - gunFark(c.gorusme, bugunK(S))) : 0; };
export function gorus(S, tur) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], c = camiaKar(S), B = camiaHazirla(D, K).baskan, Z = TARZ[B.tarz];
  if (!c || gorusmeBekle(S)) return null;
  if ((tur === 'butce' || tur === 'yildiz') && ekYer(K) < Math.min(1e6, kulupTaban(K))) { const B = camiaHazirla(D, K).baskan; return { ok: false, metin: T(`${B.ad}: "Kasada ${paraYazi(K.butce)} var hocam. Önce onu kullanalım, yetmezse yine konuşuruz."`, `${B.ad}: "We have ${paraYazi(K.butce)} in the coffers, boss. Let us use that first; if it is not enough, we will talk again."`) }; }   // görüşme hakkı harcanmaz
  c.gorusme = bugunK(S);
  const g = guven(S), r = rng(hash(K.id + bugunK(S) + tur) >>> 0), sz = kar.sezon;
  const bek = (sz?.beklenti || {})[K.id] ?? 6, sira = sz ? (SZ.tablo(sz, false, K.lig).findIndex(x => x.id === K.id) + 1 || bek) : bek;
  const pencere = !!D.pencere;
  let ok = false, metin = '', soz = null;
  const ayni = { butce: 'sira', yildiz: 'sira', zaman: 'puan5', genc: 'genc' }[tur];
  if (c.sozler.some(s => !s.sonuc && s.tur === ayni)) { c.gorusme = bugunK(S); return { ok: false, metin: T(`${B.ad}: "Hocam, bana verdiğin bir söz hâlâ ortada. Önce onu tutalım, sonra yenisini konuşuruz."`, `${B.ad}: "Boss, you still owe me on an earlier promise. Keep that one first, then we talk."`) }; }
  if (tur === 'butce' || tur === 'yildiz') {
    const buyuk = tur === 'yildiz', p = clamp(0.15 + (g - 50) / 60 + Z.comert / 40 + (K.butce > 0 ? 0.1 : -0.15) - (buyuk ? 0.2 : 0), 0.03, 0.9);
    ok = r() < p;
    if (ok) {
      const ham = Math.min(ekYer(K), Math.max(1e6, ekEsas(K) * (buyuk ? 0.35 : 0.15), (K.itibar ?? 50) * (buyuk ? 0.3e6 : 0.1e6) * (D.ligler[K.lig]?.itibar ?? 70) / 100)), ek = ham >= 1e6 ? Math.round(ham / 1e5) * 1e5 : yuvarla(ham);   // küçük kulüpte ek para 100 binin altına da inebilir
      K.butce += ek;
      soz = buyuk ? { tur: 'sira', hedef: Math.max(1, Math.min(bek, sira) - 1), sezon: D.sezon, metin: T(`Ligi ${Math.max(1, Math.min(bek, sira) - 1)}. sıra ya da üstünde bitireceğim`, `I will finish ${Math.max(1, Math.min(bek, sira) - 1)}${['st', 'nd', 'rd'][Math.max(1, Math.min(bek, sira) - 1) - 1] || 'th'} or higher`) }
        : { tur: 'sira', hedef: Math.max(1, bek), sezon: D.sezon, metin: T(`Ligi ${Math.max(1, bek)}. sıra ya da üstünde bitireceğim`, `I will finish ${Math.max(1, bek)}${['st', 'nd', 'rd'][Math.max(1, bek) - 1] || 'th'} or higher`) };
      metin = T(`${B.ad}: "Tamam hocam, ${paraYazi(ek)} ek kaynak buldum. ${buyuk ? 'Bu taraftarın rüyası olacak; ama karşılığında' : 'Karşılığında'} senden bir söz istiyorum: ${soz.metin.toLocaleLowerCase('tr')}."${pencere ? '' : '\n\nTransfer dönemi açılınca sportif direktör bu bütçeyle çalışacak.'}`,
        `${B.ad}: "All right, I have found ${paraYazi(ek)} extra. ${buyuk ? 'This will be the fans\' dream, but' : 'In return'} I want a promise from you: ${soz.metin.toLowerCase()}."${pencere ? '' : '\n\nThe director of football will work with this budget when the window opens.'}`);
    } else metin = T(`${B.ad}: "${B.tarz === 'mali' ? 'Kasada para yok hocam, önce satış yapmamız lazım.' : g < 45 ? 'Önce sonuçları görelim hocam, sonra konuşuruz.' : 'Şu an olmaz hocam, bütçe belli.'}"`, `${B.ad}: "${B.tarz === 'mali' ? 'There is no money in the coffers, boss; we need to sell first.' : g < 45 ? 'Let us see results first, boss, then we talk.' : 'Not now, boss; the budget is set.'}"`);
  } else if (tur === 'zaman') {
    ok = g >= 25 || r() < 0.4;
    if (ok) {
      guvenEkle(S, 6 + Math.max(0, Z.sabir));
      soz = { tur: 'puan5', hedef: 8, kalan: 5, puan: 0, sezon: D.sezon, metin: T('Önümüzdeki 5 lig maçında en az 8 puan alacağım', 'I will take at least 8 points from the next 5 league games') };
      metin = T(`${B.ad}: "Sana güveniyorum hocam, ama kulübün sabrı sınırsız değil. ${soz.metin}; sözünü tut."`, `${B.ad}: "I trust you, boss, but the club's patience is not endless. ${soz.metin}; keep your word."`);
    } else metin = T(`${B.ad}: "Zamanımız kalmadı hocam. Sonuç bekliyoruz."`, `${B.ad}: "We are out of time, boss. We expect results."`);
  } else if (tur === 'genc') {
    ok = true;
    guvenEkle(S, B.tarz === 'altyapici' ? 8 : B.tarz === 'sabirsiz' ? -2 : 2);
    soz = { tur: 'genc', hedef: 20, sezon: D.sezon, metin: T('Bu sezon 21 yaş altı oyunculara en az 20 maç vereceğim', 'I will give under-21s at least 20 appearances this season') };
    metin = T(`${B.ad}: "${B.tarz === 'altyapici' ? 'İşte bunu duymak istiyordum hocam! Altyapı bu kulübün geleceği.' : B.tarz === 'sabirsiz' ? 'Gençler güzel ama sonuç da lazım hocam.' : 'Olur hocam, gençlere güveniyoruz.'}" Sözün: ${soz.metin.toLocaleLowerCase('tr')}.`,
      `${B.ad}: "${B.tarz === 'altyapici' ? 'That is what I wanted to hear, boss! The academy is this club\'s future.' : B.tarz === 'sabirsiz' ? 'Youngsters are nice, but we also need results.' : 'Fine, boss; we believe in our youngsters.'}" Your promise: ${soz.metin.toLowerCase()}.`);
  }
  if (soz) c.sozler.push(soz);
  return { ok, metin, soz };
}

/* ---------- maç sonrası: tribünler, pankart, başkanın sesi, söz takibi ---------- */
const PANKART = {
  iyi: [L('"Bu forma terlenince güzel!"', '"Sweat for this shirt and it shines!"'), L('"Sonuna kadar seninleyiz!"', '"With you till the end!"'), L('"Hocam, bu takım senin eserin!"', '"Boss, this team is your work!"')],
  derbiG: [L('"Bu armanın gururu bizde!"', '"Pride is ours!"'), L('"Derbi bizim, gurur bizim!"', '"The derby is ours, the pride is ours!"')],
  kotu: [L('"Bu forma terlenecek!"', '"Sweat for this shirt!"'), L('"Ya terleyin ya gidin!"', '"Sweat or leave!"'), L('"Yönetim uyuma!"', '"Board, wake up!"')],
  protesto: [L('"Hoca istifa!"', '"Manager out!"'), L('"Yönetim istifa!"', '"Board out!"'), L('"Bu camia bunu hak etmiyor!"', '"This club deserves better!"')],
};
export function macSonrasiCamia(S, m, x, skorBen, posta) {
  const D = S.D, kar = S.kariyer, c = camiaKar(S); if (!c) return;
  const K = D.kulupler[kar.kulup], B = camiaHazirla(D, K).baskan, Z = TARZ[B.tarz], [a, y] = skorBen, r = rng(hash(m.id + bugunK(S)) >>> 0);
  const lig = !m.kupa || m.asama === 'lig';
  // tribünler: ateşli kale arkası derbi ve mücadeleye, maraton sonuca ve oyuna, gençler gol ve gençlere bakar
  const d = clamp(x.fark * 3, -9, 9);
  for (const [k, , tip] of TRIBUN) {
    let e = d;
    if (tip === 'ates') e *= x.derbi ? 2 : 1.2;
    if (tip === 'aile') e += a - y >= 2 ? 2 : y - a >= 2 ? -3 : 0;
    if (tip === 'genc') e += a >= 3 ? 2 : 0;
    c.tribun[k] = clamp(Math.round(c.tribun[k] + e + ((kar.iliski?.taraftar ?? 55) - c.tribun[k]) * 0.08), 0, 100);
  }
  const ort = Object.values(c.tribun).reduce((s, v) => s + v, 0) / TRIBUN.length;
  // pankart: derbi, büyük fark ya da öfke anında
  const tur = x.derbi && a > y ? 'derbiG' : ort < 28 ? 'protesto' : (y - a >= 2 || (x.derbi && a < y)) ? 'kotu' : (a - y >= 3 ? 'iyi' : null);
  const sonP = c.pankart[0]?.gun, pAralik = sonP ? gunFark(sonP, bugunK(S)) : 99;
  if (tur && (tur !== 'iyi' || r() < 0.5) && (x.derbi || pAralik >= (tur === 'protesto' ? 21 : 12))) {
    const grup = tur === 'protesto' || tur === 'kotu' ? (r() < 0.6 ? TRIBUN[0] : TRIBUN[2]) : TRIBUN[r.int(0, TRIBUN.length - 1)], yazi = r.pick(PANKART[tur]);
    c.pankart.unshift({ gun: bugunK(S), grup: String(grup[1]), yazi: String(yazi), tur }); c.pankart.length = Math.min(c.pankart.length, 12);
    posta({ kat: 'taraftar', onem: tur === 'protesto' ? 2 : 1, baslik: T(`${tur === 'protesto' ? '📢 Tribünde protesto' : '🏳️ Pankart'}: ${grup[1]}`, `${tur === 'protesto' ? '📢 Protest in the stands' : '🏳️ Banner'}: ${grup[1]}`), metin: T(`${grup[1]} maçtan sonra açtığı pankartla seslendi: ${yazi}${tur === 'protesto' ? '\n\nProtestolar yönetimi de rahatsız ediyor.' : ''}`, `${grup[1]} made their voice heard with a banner after the game: ${yazi}${tur === 'protesto' ? '\n\nThe protests are unsettling the board too.' : ''}`) });
    if (tur === 'protesto') guvenEkle(S, -2);
  }
  // söz: 5 maçta 8 puan
  for (const s of c.sozler.filter(s => s.tur === 'puan5' && s.kalan > 0 && lig)) {
    s.puan += a > y ? 3 : a === y ? 1 : 0; s.kalan--;
    if (s.kalan === 0) sozSonuc(S, s, s.puan >= s.hedef, posta, T(`${s.puan} puan aldık`, `we took ${s.puan} points`));
  }
  // başkanın sesi (en fazla 10 günde bir; derbi her zaman)
  const son = c.sonSes, aralik = son ? gunFark(son, bugunK(S)) : 99;
  const seri = SZ.benimMaclar(kar.sezon).filter(z => z.s && (!z.kupa || z.asama === 'lig')).slice(-3).map(z => { const [p, q] = z.ev === K.id ? z.s : [z.s[1], z.s[0]]; return p > q ? 'G' : p < q ? 'M' : 'B'; }).join('');
  let ses = null;
  if (x.derbi && a !== y) ses = a > y ? T(`${B.ad} soyunma odasına indi, oyuncuları tek tek kutladı: "Bu derbi bizim!"`, `${B.ad} came down to the dressing room and congratulated every player: "This derby is ours!"`)
    : T(`${B.ad} derbiden sonra sessiz kaldı. Yönetimden sızan bilgiye göre başkan çok öfkeli.`, `${B.ad} stayed silent after the derby. Word from the board is that the chairman is furious.`);
  else if (aralik >= 10 && seri === 'MMM') ses = guven(S) >= 45 * (1 + Z.sabir / -100) ? T(`${B.ad} basına konuştu: "Hocamıza güvenimiz tam. Bu kötü gidişi birlikte aşacağız."`, `${B.ad} spoke to the press: "We have full confidence in our manager. We will turn this around together."`)
    : T(`${B.ad} basına konuştu: "Herkes görevini sorgulamalı. Sonuçlar kabul edilebilir değil." Bu sözler hocaya mesaj olarak yorumlandı.`, `${B.ad} told the press: "Everyone must question themselves. These results are unacceptable." It was read as a message to the manager.`);
  else if (aralik >= 10 && seri === 'GGG' && Z.ses >= 1) ses = T(`${B.ad}: "Takımımızla gurur duyuyoruz. Hocamız doğru yolda."`, `${B.ad}: "We are proud of our team. The manager is on the right path."`);
  if (ses) { c.sonSes = bugunK(S); posta({ kat: 'yonetim', onem: x.derbi ? 2 : 1, baslik: T(`🏛️ Başkan ${B.ad}`, `🏛️ Chairman ${B.ad}`), metin: ses, eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } }); }
}
function sozSonuc(S, s, tuttu, posta, ayrinti) {
  const D = S.D, B = baskan(S);
  s.sonuc = tuttu ? 'tuttu' : 'tutmadi';
  guvenEkle(S, tuttu ? 6 : -12);
  posta({ kat: 'yonetim', onem: 2, baslik: tuttu ? T('🤝 Başkana verdiğin sözü tuttun', '🤝 You kept your promise to the chairman') : T('💔 Başkana verdiğin söz tutulmadı', '💔 Your promise to the chairman was broken'),
    metin: T(`Söz: ${s.metin}. Sonuç: ${ayrinti}.\n\n${B.ad}: "${tuttu ? 'Sözünün eri bir hocamız var. Güvenimiz arttı.' : 'Söz verdin, tutmadın hocam. Bunu unutmayacağım.'}"`, `Promise: ${s.metin}. Outcome: ${ayrinti}.\n\n${B.ad}: "${tuttu ? 'Our manager is a man of his word. Our trust has grown.' : 'You gave your word and did not keep it, boss. I will not forget this.'}"`),
    eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } });
}

/* ---------- ay başı: futbol şubesinden nabız ---------- */
export function aylikCamia(S, posta) {
  const kar = S.kariyer, c = camiaKar(S); if (!c) return;
  const L = kurulDurum(S), sube = L.find(u => u.g === 'sube'), B = baskan(S);
  const say = k => L.filter(u => u.durum === k).length;
  const karsi = L.filter(u => u.durum === 'karsi'), destek = L.filter(u => u.durum === 'destek');
  posta({ kat: 'yonetim', onem: karsi.length >= 3 ? 2 : 1, baslik: T(`🏛️ Yönetimden nabız: ${say('destek')} destek · ${say('cekimser')} çekimser · ${say('karsi')} karşı`, `🏛️ Board pulse: ${say('destek')} for · ${say('cekimser')} undecided · ${say('karsi')} against`),
    metin: T(`Hocam, futbol şubesi sorumlusu olarak yönetimin havasını aktarayım. Başkan ${B.ad} ${guven(S) >= 60 ? 'sana güveniyor' : guven(S) >= 40 ? 'bekle-gör modunda' : 'sabrının sonuna geliyor'}.${destek.length ? `\n\nArkanda duranlar: ${destek.map(u => `${u.ad} (${u.gorev.toLocaleLowerCase('tr')})`).join(', ')}.` : ''}${karsi.length ? `\nRahatsız olanlar: ${karsi.map(u => `${u.ad} (${u.gorev.toLocaleLowerCase('tr')})`).join(', ')}.` : ''}${karsi.some(u => u.g === 'mali') ? '\n\nMali işler transfer harcamalarından şikâyetçi.' : ''}${karsi.some(u => u.g === 'altyapi') ? '\nAltyapı sorumlusu gençlere yeterince şans verilmediğini düşünüyor.' : ''}`,
      `Boss, as head of football let me tell you how the board feels. Chairman ${B.ad} ${guven(S) >= 60 ? 'trusts you' : guven(S) >= 40 ? 'is waiting to see' : 'is running out of patience'}.${destek.length ? `\n\nBacking you: ${destek.map(u => `${u.ad} (${u.gorev.toLowerCase()})`).join(', ')}.` : ''}${karsi.length ? `\nUnhappy: ${karsi.map(u => `${u.ad} (${u.gorev.toLowerCase()})`).join(', ')}.` : ''}${karsi.some(u => u.g === 'mali') ? '\n\nFinance is unhappy with transfer spending.' : ''}${karsi.some(u => u.g === 'altyapi') ? '\nThe academy chief feels youngsters are not getting a chance.' : ''}`),
    eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') }, kimden: sube?.ad });
}

/* ---------- vizyon ilerlemesi ---------- */
export function vizyonDurum(S) {
  const D = S.D, kar = S.kariyer, c = camiaKar(S); if (!c) return [];
  const K = D.kulupler[kar.kulup], sz = kar.sezon;
  const t = sz ? SZ.tablo(sz, false, K.lig) : [], ben = t.find(x => x.id === K.id), sira = t.findIndex(x => x.id === K.id) + 1;
  const genc = gencMac(sz, D);
  const derbi = sz ? SZ.benimMaclar(sz).filter(m => m.s && ayniSehir(D, m.ev, m.dep) && ((m.ev === K.id && m.s[0] > m.s[1]) || (m.dep === K.id && m.s[1] > m.s[0]))).length : 0;
  const kupa = sz ? SZ.benimMaclar(sz).some(m => m.kupa && /final/i.test(m.asama || '') && !/yar|çeyrek|semi|quarter/i.test(m.asama || '')) : false;
  return c.vizyon.map(v => {
    const deger = v.tur === 'sira' ? sira : v.tur === 'genc' ? genc : v.tur === 'mali' ? (K.satisSezon || 0) - (K.alimSezon || 0) : v.tur === 'derbi' ? derbi : v.tur === 'gol' ? ben?.a ?? 0 : kupa ? 1 : 0;
    const tamam = v.tur === 'sira' ? sira > 0 && sira <= v.hedef : v.tur === 'mali' ? deger >= 0 : deger >= v.hedef;
    return { ...v, deger, tamam, yazi: vizyonYazi(v) };
  });
}
const ayniSehir = (D, a, b) => !!derbiMi(D, a, b);

/* ---------- sezon sonu: vizyon karnesi, sezonluk sözler, kongre ---------- */
export function sezonSonuCamia(S, oz, posta) {
  const D = S.D, kar = S.kariyer, c = camiaKar(S); if (!c) return;
  const V = vizyonDurum(S), tutan = V.filter(v => v.tamam).length;
  guvenEkle(S, (tutan - 1.5) * 4);
  for (const s of c.sozler.filter(s => !s.sonuc && s.sezon === D.sezon)) {
    if (s.tur === 'sira') sozSonuc(S, s, oz.benim.sira <= s.hedef, posta, T(`ligi ${oz.benim.sira}. bitirdik`, `we finished ${oz.benim.sira}${['st', 'nd', 'rd'][oz.benim.sira - 1] || 'th'}`));
    if (s.tur === 'genc') { const g = V.find(v => v.tur === 'genc')?.deger ?? gencMac(kar.sezon, D); sozSonuc(S, s, g >= s.hedef, posta, T(`gençler ${g} maç oynadı`, `youngsters made ${g} appearances`)); }
    if (s.tur === 'puan5' && s.kalan > 0) sozSonuc(S, s, s.puan >= s.hedef, posta, T(`${s.puan} puan aldık`, `we took ${s.puan} points`));
  }
  const B = baskan(S);
  posta({ kat: 'yonetim', onem: 2, baslik: T(`🔭 Kulüp vizyonu karnesi: ${tutan}/${V.length}`, `🔭 Club vision report: ${tutan}/${V.length}`),
    metin: T(`${B.ad} ve yönetim kurulu sezonun karnesini çıkardı:\n\n${V.map(v => `${v.tamam ? '✅' : '❌'} ${v.yazi}`).join('\n')}\n\n${tutan >= 2 ? 'Yönetim memnun.' : tutan === 1 ? 'Yönetim daha fazlasını bekliyor.' : 'Yönetim hayal kırıklığı içinde.'}`, `${B.ad} and the board have graded the season:\n\n${V.map(v => `${v.tamam ? '✅' : '❌'} ${v.yazi}`).join('\n')}\n\n${tutan >= 2 ? 'The board is satisfied.' : tutan === 1 ? 'The board expects more.' : 'The board is disappointed.'}`),
    eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } });
}
/* yeni sezon başında: kongre (seçim yılıysa) ve yeni vizyon */
export function yeniSezonCamia(S, oz, posta) {
  const D = S.D, kar = S.kariyer; if (kar.issiz) return;
  const K = D.kulupler[kar.kulup], C = camiaHazirla(D, K), B = C.baskan;
  let c = camiaKar(S);
  if (D.sezon >= B.secim) {
    const r = rng(hash(K.id + 'kongre' + D.sezon) >>> 0);
    const destek = clamp(0.5 + (guven(S) - 50) / 120 + ((kar.iliski?.taraftar ?? 55) - 55) / 150 + (oz && oz.benim.kulup === K.id ? (oz.benim.beklenti - oz.benim.sira) * 0.03 + (oz.benimKupa?.length ? 0.1 : 0) : 0), 0.15, 0.9);
    const rakip = baskanUret(D, K, D.sezon, TARZ_SIRA.filter(t => t !== B.tarz)[r.int(0, 3)]);
    const kazandi = r() < destek, oy = Math.round((kazandi ? Math.max(destek, 0.52) : Math.min(destek, 0.48)) * 100);
    if (kazandi) { B.secim = D.sezon + 3; posta({ kat: 'yonetim', onem: 2, baslik: T(`🗳️ Olağan kongre: ${B.ad} yeniden başkan`, `🗳️ Club elections: ${B.ad} re-elected`), metin: T(`Olağan genel kurulda üyeler oylarını kullandı. ${B.ad} oyların %${oy}'ini alarak yeniden başkan seçildi; karşı aday ${rakip.ad} (${TARZ[rakip.tarz].ad.toLocaleLowerCase('tr')} çizgisi) yenildi.\n\n${B.ad}: "Bu camia istikrarı seçti. Hocamızla yola devam."`, `Members voted at the ordinary general assembly. ${B.ad} was re-elected with ${oy}% of the vote; challenger ${rakip.ad} (${TARZ[rakip.tarz].ad.toLowerCase()} platform) was defeated.\n\n${B.ad}: "This club chose stability. We carry on with our manager."`), eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } }); }
    else {
      C.baskan = { ...rakip, bas: D.sezon, secim: D.sezon + 3 };
      const yeniG = clamp(Math.round(guven(S) * 0.6 + 20 + TARZ[rakip.tarz].sabir), 25, 70);
      if (kar.iliski) kar.iliski.guven = yeniG;
      C.kurul.forEach((u, i) => { if (i % 2 === 0) { u.ad = isim(K, rng(hash(K.id + 'kurul' + D.sezon + i) >>> 0)); u.egilim = r.int(-12, 12); } });
      posta({ kat: 'yonetim', onem: 2, baslik: T(`🗳️ Kongrede deprem: yeni başkan ${rakip.ad}`, `🗳️ Election shock: ${rakip.ad} is the new chairman`), metin: T(`Olağan genel kurulda ${rakip.ad} oyların %${100 - oy}'ini alarak başkan seçildi; ${B.ad} dönemi sona erdi. Yeni başkan ${TARZ[rakip.tarz].ad.toLocaleLowerCase('tr')} biri: ${TARZ[rakip.tarz].aciklama.toLocaleLowerCase('tr')}\n\nYönetim kurulunun bir kısmı yenilendi. ${rakip.ad}: "${yeniG >= 50 ? 'Hocamızla çalışmaya devam edeceğiz, ama yeni hedeflerimiz var.' : 'Hocamızı değerlendireceğiz; sonuç gelmezse değişikliğe gideriz.'}"`, `At the general assembly ${rakip.ad} won ${100 - oy}% of the vote and was elected chairman; the ${B.ad} era is over. The new chairman is ${TARZ[rakip.tarz].ad.toLowerCase()}: ${TARZ[rakip.tarz].aciklama.toLowerCase()}\n\nPart of the board has been replaced. ${rakip.ad}: "${yeniG >= 50 ? 'We will keep working with our manager, but we have new targets.' : 'We will assess the manager; if results do not come, we will make a change.'}"`), eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } });
    }
  } else if (D.sezon + 1 === B.secim) posta({ kat: 'yonetim', onem: 1, baslik: T('🗳️ Gelecek yaz kongre var', '🗳️ Club elections next summer'), metin: T(`${B.ad} gelecek yaz sandığa gidecek. Bu sezonun sonuçları kongrede onun da senin de karnen olacak.`, `${B.ad} faces the members next summer. This season's results will be on both his report card and yours.`) });
  // yeni vizyon
  c = camiaKar(S);
  const bek = (kar.sezon?.beklenti || {})[K.id] ?? 6;
  c.vizyon = vizyonKur(D, K, C.baskan.tarz, bek); c.vizyonSezon = D.sezon;
  c.sozler = c.sozler.filter(s => !s.sonuc).slice(-5).concat(c.sozler.filter(s => s.sonuc).slice(-10));
}
export const TRIBUNLER = TRIBUN;

/* ilk gün: başkanla tanışma, kulüp vizyonu, futbol şubesi sorumlusu, sportif direktörden yaz dönemi */
export function tanisma(S, posta) {
  const D = S.D, kar = S.kariyer, c = camiaKar(S); if (!c) return;
  const K = D.kulupler[kar.kulup], C = camiaHazirla(D, K), B = C.baskan, Z = TARZ[B.tarz], sube = C.kurul.find(u => u.g === 'sube');
  const V = vizyonDurum(S);
  posta({ kat: 'yonetim', onem: 2, baslik: T(`🏛️ Başkan ${B.ad} seni makamında ağırladı`, `🏛️ Chairman ${B.ad} welcomed you to his office`),
    metin: T(`${B.ad} (${B.yas}) seni stadyumdaki makamında karşıladı. ${Z.ikon} ${Z.ad} bir başkan: ${Z.aciklama.toLocaleLowerCase('tr')}\n\n"Hocam, bu camia senden şunları bekliyor:\n${V.map(v => `• ${v.yazi}`).join('\n')}\n\nKapım ayda bir açık. Bütçe, yıldız transfer ya da zaman istersen gel konuşalım; ama verdiğin sözü tutmanı beklerim. ${B.secim} yazında kongre var, o gün senin karnen benim de karnem olacak."`,
      `${B.ad} (${B.yas}) received you in his office at the stadium. ${Z.ikon} ${Z.ad} chairman: ${Z.aciklama.toLowerCase()}\n\n"Boss, this club expects the following from you:\n${V.map(v => `• ${v.yazi}`).join('\n')}\n\nMy door is open once a month. Come and ask for budget, a marquee signing or time; but I expect you to keep your word. There are elections in summer ${B.secim}; that day your report card will be mine too."`),
    eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } });
  posta({ kat: 'yonetim', onem: 1, kimden: sube?.ad, baslik: T(`⚽ Futbol şubesinden ${sube?.ad || ''}: hoş geldin hocam`, `⚽ ${sube?.ad || 'Head of football'}: welcome, boss`),
    metin: T(`Hocam, futbol şubesi sorumlusu olarak seninle yönetim arasındaki köprü benim. Kurulda beş kişiyiz; her ayın başında sana yönetimin nabzını getireceğim. Stadyum, mağaza, kredi ya da tesis gibi bir önerin olursa kurul toplantısına birlikte götürürüz.\n\nKim neye karar verir, Camia ekranındaki "Kim ne yapar" sekmesinde yazıyor.`,
      `Boss, as head of football I am the bridge between you and the board. There are five of us; at the start of every month I will bring you the board's pulse. If you have a proposal (stadium, stores, a loan or facilities) we take it to the board meeting together.\n\nWho decides what is on the "Who does what" tab of the club screen.`),
    eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } });
  const PB = D.pencere ? gunYazi(D.pencere.bas) : '', PS = D.pencere ? gunYazi(D.pencere.son, true) : '';
  posta({ kat: 'sd', onem: 1, baslik: T(`☀️ Yaz transfer dönemi açık: ${PB} – ${PS}`, `☀️ The summer window is open: ${PB} – ${PS}`),
    metin: T(`Hocam, hoş geldin. Yaz transfer dönemi açık ve ${PS} gece yarısı kapanıyor. Bütçemiz ${paraYazi(K.butce)}. Dönem boyunca kulüpler gün gün iş yapacak; oyuncularımıza gelen her resmî teklif önce sana gelecek. Kabul, pazarlık ya da ret senin kararın.\n\nAlınmasını istediğin oyuncuları takip listesine ekle, satmak ya da kiralamak istediklerini çıkış listesine koy; pazarlığı ben yürütürüm. İlk resmî maça kadar hazırlık haftaları var: taktiği ve antrenmanı oturtmak için iyi zaman.`,
      `Boss, welcome. The summer window is open and closes at midnight on ${PS}. Our budget is ${paraYazi(K.butce)}. Clubs will do business day by day; every official bid for our players comes to you first. Accept, negotiate or reject is your call.\n\nAdd players you want to the shortlist and put those you want to sell or loan on the exit list; I handle the negotiations. There are pre-season weeks before the first competitive match: a good time to settle tactics and training.`),
    eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktör', '🧑‍💼 Director of football') } });
}
