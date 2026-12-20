'use strict';
const assert=require('node:assert/strict'),read=f=>require('fs').readFileSync('www/'+f,'utf8'),h=read('index.html');
for(const m of h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) new Function(m[1]);
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const localStorage={getItem:()=>JSON.stringify({stars:Array(55).fill(3),muted:true})},C={};
const {SAVE,levelCfg,ulasilan}=eval(part(h,'const SKEY=', '/* ---------- rehber')+part(h,'const OPP=','const THEMES=')+part(h,'function ulasilan','function startLevel')+';({SAVE,levelCfg,ulasilan})');
assert.equal(SAVE.stars.length,1923); assert(SAVE.muted); assert.equal(ulasilan(),56);assert.equal(SAVE.stars.reduce((a,b)=>a+b),165);
let cap=0;
for(let i=0;i<1923;i++){
 const l=levelCfg(i);
 assert(l.opp && l.t===Math.floor(i/55)&&l.o===Math.floor(i%55/5)&&l.final===(i%5===4||i===1922));
 assert(l.d>=0&&l.d<=1.08&&(! (i%55)||l.d>=levelCfg(i-1).d));
 if(i>=110)assert(l.d>=levelCfg(i-55).d);
 if(l.d===1.08)cap++;
}
assert.equal(levelCfg(1922).opp.id,'tepegoz');
for(const [n,w] of [[1,38],[38,38],[40,76],[56,76],[80,114],[120,152]]){
 let t={sinir23:23},oku=()=>t,yaz=x=>t=x,tamMi=()=>false;
 const lock=eval(part(read('tam-surum.js'),'var ADIM = 38','window.TamSurum')+';kilitVar');
 assert(!lock(w,n));assert(lock(w+1,w+1));
}
const window={};eval(read('dil-en.js'));
const tr=eval(part(read('dil.js'),'var ANAHTAR','// ---- tuval')+";kod='en';hazirla();t");
for(const x of ['Zeus devrildi!','35. tur · 1871–1923. maç','2. tur bitti, kupa yine yurtta! Zeus rövanş istiyor: 3. tur açıldı.','Maçı bırak ve ana menüye dön']){assert.notEqual(tr(x),x);console.log(tr(x))}
console.log('1923 OK, tavan',cap);
function element(){return {dataset:{},children:[],append(...a){this.children.push(...a)},set innerHTML(s){this.html=s;this.children=[]},addEventListener(k,f){this[k]=f},querySelector:element}}
const nodes={},$=id=>nodes[id]??=element(),document={createElement:element},portrait=()=>{},kupaCiz=()=>{},sfx=()=>{},OPP=Array.from({length:11},(_,k)=>levelCfg(k*5).opp),TURMAC=55,TURSAY=35,TOPLAM=1923,unlocked=i=>!i||SAVE.stars[i-1]>0;
let selTur=0,selOpp=0;
const render=eval(part(h,'function renderMap','function ulasilan')+';renderMap');
render();$('turSec').children[2].click();assert.equal(selTur,1);assert($('turSec').children[2].disabled);
SAVE.stars.fill(3);selTur=34;selOpp=10;render();
assert.equal($('detail').children.length,4);assert.match($('foeGrid').children[10].children[1].html,/9 \/ 9/);
let home=0,persist=()=>{},goTitle=()=>home++;
eval(part(h,"$('pauseHome').addEventListener","$('playBtn').addEventListener"));
$('pauseHome').click();assert.equal(home,0);$('pauseHome').click();assert.equal(home,1);
console.log('Harita ve mola OK');
