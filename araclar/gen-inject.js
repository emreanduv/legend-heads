window.__autoKel=false;
window.__gen={
  bgRays(g,w,h,cx,cy){
    g.fillStyle='#2a1458';g.fillRect(0,0,w,h);
    g.save();g.translate(cx,cy);for(let i=0;i<24;i++){g.fillStyle=i%2?'#ff3d9a':'#5a1f8a';const a=i*Math.PI/12;g.beginPath();g.moveTo(0,0);g.arc(0,0,Math.max(w,h)*1.2,a,a+Math.PI/12);g.closePath();g.fill();}g.restore();
    const R=Math.min(w,h);const ring=['#fff3dc','#ffc93c','#ff7a45','#ff3d9a','#ffc93c'];
    for(let k=4;k>=0;k--){g.fillStyle=ring[k];g.globalAlpha=k===0?1:0.55;circ(g,cx,cy,R*(0.30+k*0.06));}g.globalAlpha=1;
  },
  ballAt(g,x,y,r){g.save();g.translate(x,y);g.fillStyle='#fffaf0';circ(g,0,0,r);g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();g.fillStyle='#1d1030';poly(g,0,0,r*0.36,5,0);for(let k=0;k<5;k++){const a=k*Math.PI*2/5-Math.PI/2;poly(g,Math.cos(a)*r*0.98,Math.sin(a)*r*0.98,r*0.32,5,a+Math.PI);}g.restore();g.strokeStyle='#1d1030';g.lineWidth=r*0.08;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.restore();},
  icon(c,fgOnly){const g=c.getContext('2d'),w=c.width;
    if(!fgOnly)this.bgRays(g,w,w,w/2,w*0.46);
    const r=fgOnly?w*0.25:w*0.32;drawHead(g,'kel',w/2,w*(fgOnly?0.5:0.47),r,1,0.55,0.35,3,false);
    this.ballAt(g,w*(fgOnly?0.7:0.79),w*(fgOnly?0.7:0.8),w*(fgOnly?0.07:0.1));},
  splash(c){const g=c.getContext('2d'),w=c.width;g.fillStyle='#160b33';g.fillRect(0,0,w,w);
    const gr=g.createRadialGradient(w/2,w*0.44,10,w/2,w*0.44,w*0.32);gr.addColorStop(0,'rgba(255,61,154,0.55)');gr.addColorStop(1,'rgba(255,61,154,0)');g.fillStyle=gr;circ(g,w/2,w*0.44,w*0.32);
    drawHead(g,'kel',w/2,w*0.43,w*0.11,1,0.5,0.3,3,false);
    g.textAlign='center';g.textBaseline='middle';g.font=`${Math.round(w*0.06)}px Bungee`;g.fillStyle='#ff3d9a';g.fillText('LEGEND HEADS',w/2+w*0.006,w*0.6+w*0.006);g.fillStyle='#ffc93c';g.fillText('LEGEND HEADS',w/2,w*0.6);
    g.font=`800 ${Math.round(w*0.022)}px "Baloo 2"`;g.fillStyle='#1fd6c4';g.fillText('MR. ANDUV! SUNAR',w/2,w*0.66);}
};
window.drawHead=drawHead;
