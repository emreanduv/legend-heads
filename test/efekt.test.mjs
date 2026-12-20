import fs from 'node:fs'; import vm from 'node:vm';
const kayit = (o) => { const m=new Map(Object.entries(o)); return { getItem:k=>m.has(k)?m.get(k):null, setItem:(k,v)=>m.set(k,String(v)), removeItem:k=>m.delete(k), m }; };
const sesAyar = fs.readFileSync((process.argv[2]||new URL("..",import.meta.url).pathname)+'/public/ses-ayar.js','utf8');
const kaynak = fs.readFileSync((process.argv[2]||new URL("..",import.meta.url).pathname)+'/src/mac/tribunSes.js','utf8').replace(/^import .*$/m,'const KLIP={};').replace(/export /g,'');
function kur(ls){ const w={localStorage:ls,document:{documentElement:{lang:'tr'},querySelector:()=>null,addEventListener(){}},addEventListener(){},dispatchEvent(){},CustomEvent:class{constructor(a,b){}}}; w.window=w; vm.createContext(w); vm.runInContext(sesAyar,w); vm.runInContext(kaynak+';this.T={sesTercihi,sesTercihiYaz};',w); return w; }
let ok=true; const bak=(ad,a,b)=>{ console.log((a===b?'GEÇTİ ':'KALDI ')+ad); if(a!==b) ok=false; };
// 1) maçta kapat, Ayarlar'dan aç -> sonraki maç sesli
let ls=kayit({}); let w=kur(ls); w.T.sesTercihiYaz(false); bak('maçta kapat',w.T.sesTercihi(),false); w.SesAyar.ayarla('efekt',true); w=kur(ls); bak('Ayarlar açınca sonraki maç sesli',w.T.sesTercihi(),true);
// 2) eski kullanıcı: yalnız eski "0" -> kapalı kalır, SesAyar da kapalı
ls=kayit({'cbm4.tribunSes':'0'}); w=kur(ls); bak('eski kapalı tercih taşınır',w.T.sesTercihi(),false); bak('Ayarlar da kapalı gösterir',w.SesAyar.efekt(),false); bak('eski kayıt silindi',ls.getItem('cbm4.tribunSes'),null);
// 3) eski "0" ama SesAyar'da açık kaydı var (sürüm 4.28.7'de Ayarlar'dan açılmış) -> açık
ls=kayit({'cbm4.tribunSes':'0','mranduv_ses_ayar':'{"muzik":true,"efekt":true,"konusma":true}'}); w=kur(ls); bak('4.28.7 kullanıcısı: Ayarlar açık kazanır',w.T.sesTercihi(),true);
// 4) yeni oyuncu -> açık
w=kur(kayit({})); bak('yeni oyuncu açık',w.T.sesTercihi(),true);
process.exit(ok?0:1);
