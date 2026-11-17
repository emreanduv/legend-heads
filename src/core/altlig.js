/* Kurmaca 2. ligler: oynanamaz, arka planda yaşar. Her ülkenin üst liginden 3 kulüp düşer, 3 kulüp çıkar.
   Hiç üst ligde oynamamış kulüpler "hafif" tutulur (kadrosuz, yalnız güç düzeyi); çıktıklarında kadroları üretilir. */
import { rng, hash, clamp } from './rng.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { kadroUret, ekipUret, ligItibar, yuvarla, butceK } from './dunya.js';

export const SEHIR = {
  tr: ['Bursa', 'Ankara', 'Adana', 'Mersin', 'Denizli', 'Manisa', 'Erzurum', 'Malatya', 'Diyarbakır', 'Kocaeli', 'Sakarya', 'Bolu', 'Çorum', 'Şanlıurfa', 'Bandırma', 'Ümraniye', 'Pendik', 'Tuzla', 'Iğdır', 'Amasya', 'Isparta', 'Van', 'Elazığ', 'Tekirdağ'],
  en: ['Sunderland', 'Norwich', 'Middlesbrough', 'Hull', 'Stoke', 'Coventry', 'Preston', 'Blackburn', 'Derby', 'Bristol', 'Cardiff', 'Swansea', 'Plymouth', 'Millwall', 'Watford', 'Sheffield', 'Portsmouth', 'Oxford', 'Luton', 'Reading', 'Ipswich', 'Wigan'],
  es: ['Zaragoza', 'Gijón', 'Oviedo', 'Santander', 'Málaga', 'Granada', 'Almería', 'Cádiz', 'Huesca', 'Eibar', 'Leganés', 'Valladolid', 'Córdoba', 'Burgos', 'Castellón', 'Albacete', 'Tenerife', 'Las Palmas', 'Elche', 'Mirandés', 'Ferrol'],
  it: ['Palermo', 'Bari', 'Catanzaro', 'Brescia', 'Modena', 'Reggio', 'Spezia', 'Cremona', 'Pisa', 'Salerno', 'Frosinone', 'Sassuolo', 'Cosenza', 'Cittadella', 'Bolzano', 'Ascoli', 'Monza', 'Venezia', 'Empoli', 'Padova', 'Carrara'],
  de: ['Hamburg', 'Hannover', 'Düsseldorf', 'Kaiserslautern', 'Karlsruhe', 'Nürnberg', 'Paderborn', 'Darmstadt', 'Fürth', 'Magdeburg', 'Braunschweig', 'Elversberg', 'Münster', 'Ulm', 'Regensburg', 'Bielefeld', 'Gelsenkirchen', 'Kiel', 'Rostock', 'Dresden'],
  fr: ['Saint-Étienne', 'Bordeaux', 'Caen', 'Guingamp', 'Amiens', 'Bastia', 'Ajaccio', 'Grenoble', 'Pau', 'Rodez', 'Laval', 'Troyes', 'Clermont', 'Dunkerque', 'Annecy', 'Metz', 'Lorient', 'Martigues', 'Valenciennes', 'Sochaux', 'Nancy'],
  br: ['Recife', 'Salvador', 'Goiânia', 'Belém', 'Natal', 'Maceió', 'Campinas', 'Ribeirão Preto', 'Juiz de Fora', 'Londrina', 'Joinville', 'Chapecó', 'Criciúma', 'Novo Hamburgo', 'Caxias do Sul', 'Pelotas', 'Cuiabá', 'Manaus', 'São Luís', 'Teresina', 'João Pessoa'],
  ar: ['San Juan', 'Salta', 'Jujuy', 'Tucumán', 'Mar del Plata', 'Bahía Blanca', 'Corrientes', 'Posadas', 'Neuquén', 'San Luis', 'Paraná', 'Santiago del Estero', 'Río Cuarto', 'Quilmes', 'Morón', 'Chacarita', 'Ferro Carril', 'Almagro', 'Temperley', 'Atlanta', 'Mitre'],
  co: ['Cúcuta', 'Valledupar', 'Santa Marta', 'Neiva', 'Popayán', 'Tunja', 'Armenia', 'Ibagué', 'Villavicencio', 'Montería', 'Sincelejo', 'Riohacha', 'Quibdó', 'Florencia', 'Yopal', 'Girardot', 'Palmira', 'Buga', 'Bello', 'Itagüí', 'Soacha'],
  jp: ['Sapporo', 'Sendai', 'Niigata', 'Kofu', 'Shimizu', 'Iwata', 'Toyama', 'Kanazawa', 'Okayama', 'Tokushima', 'Ehime', 'Kumamoto', 'Oita', 'Nagasaki', 'Kagoshima', 'Mito', 'Tochigi', 'Gunma', 'Chiba', 'Yamagata'],
  kr: ['Busan', 'Bucheon', 'Ansan', 'Seongnam', 'Gimpo', 'Asan', 'Cheonan', 'Chungbuk', 'Gyeongnam', 'Jeonnam', 'Hwaseong', 'Gimhae', 'Paju', 'Yongin', 'Cheongju', 'Suwon', 'Incheon', 'Daegu'],
  sa: ['Abha', 'Hail', 'Najran', 'Jazan', 'Tabuk', 'Al-Jubail', 'Al-Ahsa', 'Al-Kharj', 'Buraidah', 'Unaizah', 'Al-Ula', 'Al-Baha', 'Sakaka', 'Arar', 'Yanbu', 'Taif', 'Qatif', 'Bisha'],
  qa: ['Al Khor', 'Al Wakrah', 'Mesaieed', 'Lusail', 'Al Shahaniya', 'Umm Salal', 'Al Daayen', 'Dukhan', 'Al Ruwais', 'Al Kharaitiyat', 'Muaither', 'Al Markhiya', 'Al Sailiya', 'Al Waab', 'Al Thumama', 'Abu Hamour', 'Al Kheesa', 'Simaisma'],
  cn: ['Nanjing', 'Suzhou', 'Dalian', 'Shenyang', 'Changchun', 'Harbin', 'Kunming', 'Guiyang', 'Nanning', 'Xiamen', 'Fuzhou', 'Hefei', 'Nanchang', 'Shijiazhuang', 'Taiyuan', 'Lanzhou', 'Urumqi', 'Hohhot', 'Ningbo', 'Wuxi'],
  eg: ['Asyut', 'Sohag', 'Minya', 'Faiyum', 'Beni Suef', 'Qena', 'Luxor', 'Aswan', 'Damanhur', 'Tanta', 'Zagazig', 'Mansoura', 'Kafr El Sheikh', 'Ismailia', 'Suez', 'Port Said', 'Damietta', 'Banha'],
  ma: ['Agadir', 'Tétouan', 'Oujda', 'Kénitra', 'Safi', 'El Jadida', 'Khouribga', 'Béni Mellal', 'Nador', 'Laâyoune', 'Settat', 'Mohammédia', 'Berkane', 'Taza', 'Errachidia', 'Khémisset', 'Larache', 'Ouarzazate'],
  za: ['Polokwane', 'Mbombela', 'Rustenburg', 'Bloemfontein', 'Kimberley', 'East London', 'Gqeberha', 'Pietermaritzburg', 'Richards Bay', 'Mthatha', 'Welkom', 'Witbank', 'Thohoyandou', 'George', 'Klerksdorp', 'Potchefstroom', 'Upington', 'Mahikeng'],
  dz: ['Batna', 'Biskra', 'Sétif', 'Béjaïa', 'Tizi Ouzou', 'Chlef', 'Tlemcen', 'Mostaganem', 'Sidi Bel Abbès', 'Médéa', 'Djelfa', 'Ouargla', 'Béchar', 'Tiaret', 'Skikda', 'Annaba', 'Guelma', 'El Eulma'],
  tn: ['Gabès', 'Gafsa', 'Kairouan', 'Médenine', 'Nabeul', 'Hammamet', 'Béja', 'Jendouba', 'Kasserine', 'Sidi Bouzid', 'Tozeur', 'Zarzis', 'Mahdia', 'Monastir', 'Ben Arous', 'Ariana', 'Siliana', 'Le Kef'],
  nl: ['Groningen', 'Den Bosch', 'Dordrecht', 'Emmen', 'Helmond', 'Maastricht', 'Venlo', 'Roda', 'Oss', 'Eindhoven', 'Velsen', 'Almere', 'Leeuwarden', 'Deventer', 'Apeldoorn', 'Doetinchem', 'Volendam', 'Breda', 'Zwolle', 'Arnhem'],
  pt: ['Penafiel', 'Leiria', 'Feirense', 'Chaves', 'Viseu', 'Torreense', 'Oliveirense', 'Mafra', 'Portimão', 'Covilhã', 'Paços de Ferreira', 'Felgueiras', 'Vizela', 'Marítimo', 'Benfica e Castelo Branco', 'Setúbal', 'Coimbra', 'Belenenses', 'Trofense', 'Lousada'],
  be: ['Beveren', 'Lommel', 'Lierse', 'Deinze', 'Seraing', 'RWDM', 'Patro Eisden', 'Lokeren', 'Virton', 'Francs Borains', 'Mons', 'Tubize', 'Ostend', 'Eupen', 'Kortrijk', 'Mouscron', 'Waasland', 'Roeselare'],
  sc: ['Dundee', 'Inverness', 'Ayr', 'Partick', 'Raith', 'Greenock', 'Arbroath', 'Airdrie', 'Falkirk', 'Hamilton', 'Queen of the South', 'Dunfermline', 'Montrose', 'Alloa', 'Cove', 'Kelty', 'Stenhousemuir', 'Peterhead'],
  at: ['Innsbruck', 'Lustenau', 'Ried', 'Kapfenberg', 'Amstetten', 'Horn', 'Bregenz', 'Leoben', 'Steyr', 'Wels', 'Admira', 'Floridsdorf', 'Stripfing', 'Liefering', 'Dornbirn', 'Wiener Neustadt', 'Lafnitz', 'Gleisdorf'],
  gr: ['Larissa', 'Patras', 'Kalamata', 'Chania', 'Heraklion', 'Ioannina', 'Kavala', 'Xanthi', 'Veria', 'Trikala', 'Serres', 'Lamia', 'Volos', 'Kozani', 'Drama', 'Kastoria', 'Rhodes', 'Karditsa'],
};
const LIG_AD = { tr: 'Anadolu 2. Ligi', en: 'Ada Şampiyonası', es: 'İber 2. Ligi', it: 'Çizme B Ligi', de: 'Ren 2. Ligi', fr: 'Galya 2. Ligi', br: 'Amazon B Ligi', ar: 'Pampa Ulusal Ligi', co: 'And 2. Ligi', jp: 'Fuji 2. Ligi', kr: 'Han 2. Ligi', sa: 'Necd 1. Ligi', qa: 'İnci 2. Ligi', cn: 'Yangtze 1. Ligi', eg: 'Nil 2. Ligi', ma: 'Atlas 2. Ligi', za: 'Kap 2. Ligi', dz: 'Sahra 2. Ligi', tn: 'Kartaca 2. Ligi', nl: 'Lale 1. Divizyon', pt: 'Lusitanya 2. Ligi', be: 'Brabant Challenger Ligi', sc: 'Kaledonya Şampiyonası', at: 'Alp 2. Ligi', gr: 'Olimpos 2. Ligi' };
const RENK = [['Kırmızı', '#C8102E'], ['Beyaz', '#F2F2F2'], ['Mavi', '#1F5FB4'], ['Siyah', '#141414'], ['Sarı', '#F5C400'], ['Yeşil', '#0B7A3B'], ['Lacivert', '#0B2A6B'], ['Gök Mavi', '#6CADDF'], ['Bordo', '#7A1F3D'], ['Turuncu', '#E35205'], ['Mor', '#5B2A86']];
export const ALT_BOYUT = 18, DEGISEN = 3;
export const altKod = lk => lk + '2';
export const ustKod = lk => lk.slice(0, 2);
export const altMi = lk => lk.length === 3 && lk.endsWith('2');

/* lig hedef düzeyi: ilk 11 ortalama yeteneği (üretici ile aynı ölçek) */
export const ligHedef = (lk, guc) => (60 + guc * 12) * ligItibar(lk) * (altMi(lk) ? 1.12 : 1);

export function altLigKur(D) {
  for (const lk of LIG_SIRASI) {
    const ak = altKod(lk);
    if (D.ligler[ak] || !SEHIR[lk]) continue;                  // MLS ve Meksika: küme düşme yok (gerçekte de)
    const r = rng((hash(ak) ^ D.tohum) >>> 0);
    const ust = D.ligler[lk];
    D.ligler[lk].alt = ak;
    D.ligler[ak] = { kod: ak, ad: LIG_AD[lk], ulke: ust.ulke, itibar: Math.round(ust.itibar * .78), kulupler: [], ust: lk, altLig: true };
    const kullanilanSehir = new Set(Object.values(D.kulupler).filter(k => ustKod(k.lig) === lk).map(k => k.sehir));
    const kisalar = new Set(Object.values(D.kulupler).map(k => k.kisa));
    const sehirler = r.shuffle(SEHIR[lk].filter(s => !kullanilanSehir.has(s))).slice(0, ALT_BOYUT);
    sehirler.forEach((sehir, i) => {
      const [r1, r2] = r.shuffle(RENK.slice()).slice(0, 2);
      const guc = clamp(Math.round(r.norm(4.2 - i * 0.12, 0.8)), 2, 6);
      let kisa = (sehir.slice(0, 2) + r1[0][0]).toLocaleUpperCase('tr');
      for (let i = 0; kisalar.has(kisa); i++) kisa = i < 40 ? kisa.slice(0, 2) + 'ABCDEFGHKLMNPRSTUVYZ'[r.int(0, 19)] : i < 400 ? kisa.slice(0, 1) + 'ABCDEFGHKLMNPRSTUVYZ'[r.int(0, 19)] + 'ABCDEFGHKLMNPRSTUVYZ'[r.int(0, 19)] : kisa.slice(0, 2) + (i % 100);   // çok kulüpte üç harf tükenebilir
      kisalar.add(kisa);
      const id = `${ak}-${i + 1}`;
      D.kulupler[id] = {
        id, lig: ak, ad: `${sehir} ${r1[0]}-${r2[0]}`, kisa, renk1: r1[1], renk2: r2[1], sehir, guc, hafif: true,
        seviye: Math.round(ligHedef(ak, guc)), itibar: Math.round(guc * 10 * ligItibar(ak)),
        butce: yuvarla(Math.exp(0.62 * guc) * 6e4 * butceK(ak)), maasButcesi: 0,
        stad: { ad: `${sehir} Şehir Stadı`, kapasite: Math.round((6000 + guc * guc * 500 + r() * 5000) / 500) * 500 },
        oyuncular: [], ekip: ekipUret(r, guc * 8),
      };
      D.ligler[ak].kulupler.push(id);
    });
  }
}

/* hafif kulüp üst lige çıkınca kadrosu üretilir */
export function kadroGerekirse(D, K, r, kullanilan) {
  if (!K.hafif) return;
  K.hafif = false;
  kadroUret(r, D, K, K.seviye, kullanilan, () => `o${D.sonId++}`, D.sezon);
  K.maasButcesi = yuvarla(K.oyuncular.reduce((s, id) => s + D.oyuncular[id].sozlesme.maas, 0) * 1.1);
}

/* menajer 2. ligde çalışacaksa ligin bütün kulüplerine kadro (fikstür motorla ve simle oynanacak) */
export function altKadroHazirla(D, ak, r, kullanilan) {
  for (const id of D.ligler[ak]?.kulupler || []) kadroGerekirse(D, D.kulupler[id], r, kullanilan);
}

/* düşme / çıkma: tablolar sıralı kulüp id listeleri */
export function dusmeCikma(D, lk, ustSira, altSira, r, kullanilan) {
  if (!D.ligler[altKod(lk)]) return { dusen: [], cikan: [] };
  const ak = altKod(lk), dusen = ustSira.slice(-DEGISEN), cikan = altSira.slice(0, DEGISEN);
  for (const id of dusen) { D.kulupler[id].lig = ak; }
  for (const id of cikan) { const K = D.kulupler[id]; K.lig = lk; kadroGerekirse(D, K, r, kullanilan); }
  D.ligler[lk].kulupler = D.ligler[lk].kulupler.filter(id => !dusen.includes(id)).concat(cikan);
  D.ligler[ak].kulupler = D.ligler[ak].kulupler.filter(id => !cikan.includes(id)).concat(dusen);
  return { dusen, cikan };
}
