import fs from 'node:fs'; import vm from 'node:vm';
const kayit = (o) => { const m=new Map(Object.entries(o)); return { getItem:k=>m.has(k)?m.get(k):null, setItem:(k,v)=>m.set(k,String(v)), removeItem:k=>m.delete(k), m }; };
const sesAyar = fs.readFileSync((process.argv[2]||new URL("..",import.meta.url).pathname)+'/public/ses-ayar.js','utf8');
const kaynak = fs.readFileSync((process.argv[2]||new URL("..",import.meta.url).pathname)+'/src/mac/tribunSes.js','utf8').replace(/^import .*$/m,'const KLIP={};').replace(/export /g,'');
function kur(ls){ const dn={}; const w={localStorage:ls,document:{documentElement:{lang:'tr'},querySelector:()=>null,addEventListener(){},removeEventListener(){},hidden:false},addEventListener:(t,f)=>{(dn[t]=dn[t]||[]).push(f)},removeEventListener:(t,f)=>{dn[t]=(dn[t]||[]).filter(x=>x!==f)},dispatchEvent:(e)=>{(dn[e.type]||[]).slice().forEach(f=>f(e))},CustomEvent:class{constructor(a,b){this.type=a;this.detail=b&&b.detail}}}; w.window=w; vm.createContext(w); vm.runInContext(sesAyar,w); vm.runInContext(kaynak+';this.T={sesTercihi,sesTercihiYaz,goc,tribunSesi};',w); return w; }
let ok=true; const bak=(ad,a,b)=>{ console.log((a===b?'GEÇTİ ':'KALDI ')+ad); if(a!==b) ok=false; };
// 1) maçta kapat, Ayarlar'dan aç -> sonraki maç sesli
let ls=kayit({}); let w=kur(ls); w.T.sesTercihiYaz(false); bak('maçta kapat',w.T.sesTercihi(),false); w.SesAyar.ayarla('efekt',true); w=kur(ls); bak('Ayarlar açınca sonraki maç sesli',w.T.sesTercihi(),true);
// 2) eski kullanıcı: yalnız eski "0" -> kapalı kalır, SesAyar da kapalı
ls=kayit({'cbm4.tribunSes':'0'}); w=kur(ls); bak('eski kapalı tercih taşınır',w.T.sesTercihi(),false); bak('Ayarlar da kapalı gösterir',w.SesAyar.efekt(),false); bak('eski kayıt silindi',ls.getItem('cbm4.tribunSes'),null);
// 3) eski "0" ama SesAyar'da açık kaydı var (sürüm 4.28.7'de Ayarlar'dan açılmış) -> açık
ls=kayit({'cbm4.tribunSes':'0','mranduv_ses_ayar':'{"muzik":true,"efekt":true,"konusma":true}'}); w=kur(ls); bak('4.28.7 kullanıcısı: Ayarlar açık kazanır',w.T.sesTercihi(),true);
// 4) yeni oyuncu -> açık
w=kur(kayit({})); bak('yeni oyuncu açık',w.T.sesTercihi(),true);
// 5) eski "0": açılışta taşınır, Ayarlar ilk çizildiğinde kapalı gösterir; Açık'a basmak kalıcıdır
ls=kayit({'cbm4.tribunSes':'0'}); w=kur(ls); w.T.goc(); bak('açılışta taşındı, Ayarlar kapalı',w.SesAyar.efekt(),false); w.SesAyar.ayarla('efekt',true); w=kur(ls); bak('Ayarlar Açık sonraki maçta korunur',w.T.sesTercihi(),true);
// 6) eski "0" + önce müzik değiştirilirse efekt yanlışlıkla açılmaz (goc açılışta)
ls=kayit({'cbm4.tribunSes':'0'}); w=kur(ls); w.T.goc(); w.SesAyar.ayarla('muzik',false); w=kur(ls); bak('müzik değişince efekt kapalı kalır',w.T.sesTercihi(),false);
// 7) açık maçta Ayarlar değişince tribün anında uyar, düğme tazelenir
ls=kayit({}); w=kur(ls); let S=w.T.tribunSesi(), tazelendi=0; S.degisince=()=>tazelendi++; w.SesAyar.ayarla('efekt',false); bak('açık maçta kapatınca tribün kapalı',S.acik,false); bak('maç düğmesi tazelendi',tazelendi,1); w.SesAyar.ayarla('efekt',true); bak('açık maçta açınca tribün açık',S.acik,true);
S.kapat(); w.SesAyar.ayarla('efekt',false); bak('kapanan maç dinlemez',S.acik,true);
process.exit(ok?0:1);
