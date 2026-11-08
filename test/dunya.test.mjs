import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
const t0=Date.now(); const D=dunyaUret(20261023); const ms=Date.now()-t0;
const O=Object.values(D.oyuncular);
console.log('süre',ms,'ms; kulüp',Object.keys(D.kulupler).length,'oyuncu',O.length);
const D2=dunyaUret(20261023); console.log('deterministik', JSON.stringify(D)===JSON.stringify(D2));
const adlar=new Set(O.map(o=>o.ad+' '+o.soyad)); console.log('tekil isim',adlar.size===O.length);
for(const lk of Object.keys(D.ligler)){const g=D.ligler[lk].kulupler.map(k=>kulupGucu(D,k));const ca=O.filter(o=>D.kulupler[o.kulup].lig===lk);const yerli=ca.filter(o=>o.uyruk===ca[0]&&0).length;
 console.log(lk,'güç min/ort/max',Math.min(...g),Math.round(g.reduce((a,b)=>a+b)/g.length),Math.max(...g),'deger max',(Math.max(...ca.map(o=>o.deger))/1e6).toFixed(1)+'M');}
const yas={};O.forEach(o=>yas[o.yas]=(yas[o.yas]||0)+1);console.log('yaş',JSON.stringify(yas));
const top=O.sort((a,b)=>b.ca-a.ca).slice(0,5).map(o=>`${o.ad} ${o.soyad} ${o.mevki} ${o.yas} CA${o.ca} PA${o.pa} ${(o.deger/1e6).toFixed(1)}M ${o.sozlesme.maas}`);console.log(top.join('\n'));
const oz=O.map(o=>Object.values(o.oz)).flat();console.log('özellik 1:',oz.filter(x=>x==1).length,'20:',oz.filter(x=>x==20).length);
const kl=O.find(o=>o.mevki==='KL'&&o.ca>130);console.log(JSON.stringify(kl.oz));
// türetilmiş dünya
const K = (await import('../src/data/turetilmis.js')).default;
const T1 = dunyaUret(5, K), T2 = dunyaUret(5, K);
const TO = Object.values(T1.oyuncular);
console.log('türetilmiş: kulüp', Object.keys(T1.kulupler).length, 'oyuncu', TO.length, 'deterministik', JSON.stringify(T1) === JSON.stringify(T2),
  'mevki eksiği', Object.values(T1.kulupler).filter(k => !k.oyuncular.some(id => T1.oyuncular[id].mevki === 'KL')).length, 'yaşsız', TO.filter(o => !Number.isFinite(o.yas)).length);
