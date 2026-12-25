// Night landscape. The coordinates are in a 900-unit-high, orthographic view.
function drawLandscape(c,w,h,tx,ty) {
  c.save();
  c.scale(h/900,h/900);
  const W=w*900/h, X=tx*900/h, Y=ty*900/h-63;
  const slim=W<950, tau=2*Math.PI;
  let seed=48002;
  function rnd(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  const rr=(a,b)=>a+(b-a)*rnd();
  function grad(a,b,...stops){
    const g=c.createLinearGradient(0,a,0,b);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v)); return g;
  }
  function rect(x,y,u,v,col){ c.fillStyle=col;c.fillRect(x,y,u,v) }
  function fill(col){ c.fillStyle=col;c.fill() }
  function dot(x,y,r,col){c.beginPath(); c.arc(x,y,r,0,tau);fill(col)}
  function poly(col,...pts){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();fill(col);
  }
  function mist(x,y,u,v,col,falloff=.5){
    c.save(); c.translate(x,y); c.scale(u,v);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(falloff,col.slice(0,7)+Math.round(parseInt(col.slice(7),16)*.34).toString(16).padStart(2,'0'));g.addColorStop(1,col.slice(0,7)+'00');
    rect(-1,-1,2,2,g);c.restore();
  }

  // Sky and subtle patches of reflected light in the valley.
  rect(0,0,W,900,grad(0,Y+30,'#040b19','#051127','#071931','#0a2340','#123457','#41648b'));
  mist(X,Y*.49,540,540,'#20518655');
  mist(W*.18,Y-31,W*.54,221,'#6f8cc340');
  mist(W*.91,Y-48,W*.38,255,'#668ac045');
  for(let i=0;i<W*.25;i++){
    const x=W*rnd(), y=rnd()*(Y-120), r=.24+.97*rnd()**4;
    if (r>.93)mist(x,y,r*5,r*5,'#88bdff5e',.24);
    c.globalAlpha=rr(.2,.9)*(1-y/Y*.69);
    dot(x,y,r,i%3?'#c5e3ff':'#ffe9c9');
  }
  c.globalAlpha=1;

  // Midpoint subdivision gives the ridgelines facets at several scales.
  function jagged(x,y,u,v,amp,depth){
    if(depth<1){ c.lineTo(u,v);return }
    const m=(x+u)*.5,n=(y+v)*.5+rr(-amp,amp);
    jagged(x,y,m,n,amp*.61,depth-1); jagged(m,n,u,v,amp*.61,depth-1);
  }
  function ridge(base,col,light){
    let x=-100,y=base;
    while(x<W){
      const d=rr(118,277),m=x+d*rr(.35,.82),t=base-rr(29,83);
      c.beginPath(); c.moveTo(x-57,Y); c.lineTo(x-57,y+24);
      jagged(x-57,y+24,m,t,21,6);
      jagged(m,t,m+d*.72,base,16,6);
      c.lineTo(m+d*.72,Y); fill(col);
      c.beginPath();c.moveTo(m,t);
      jagged(m,t,m+d*.58,y-8,8,5);jagged(m+d*.58,y-8,m,t+3,11,5);
      fill(light);
      for(let i=0;i<5;i++){
        const f=rnd()*.38;
        const a=m+d*f,b=t+(y-t)*f*1.45+rr(3,13);
        c.beginPath();c.moveTo(a,b); jagged(a,b,a+rr(1,22),b+rr(13,31),3.7,4);c.lineTo(a+rr(6,12),b+11);fill(light);
      }
      x=m+d*rr(.12,.43);
    }
  }
  ridge(Y-96,grad(Y-194,Y-79,'#1f3b5e','#36577b'),'#94bde41b');
  mist(W*.32,Y-103,W*.52,64,'#92afd62d');
  ridge(Y-47,grad(Y-135,Y-10,'#183454','#375679'),'#8aafdd12');

  // A continuous silhouette for each distant forest, painted in one pass.
  function forest(k,col){
    c.beginPath();c.moveTo(-10,Y+30);
    for(let x=-10;x<W+10;){
      const y=Y-k-12*Math.sin(x*.011+k*.16)-10*Math.sin(x*.019+k);
      const z=rr(8,33), d=rr(1.5,5);
      c.lineTo(x-d,y);c.lineTo(x,y-z);c.lineTo(x+d,y);
      x+=rr(1.6,4.7);
    }
    c.lineTo(W+10,Y+30);fill(col);
  }
  forest(61,grad(Y-99,Y-30,'#193657','#334c6d'));
  mist(W*.42,Y-58,W*.55,46,'#86b5ed45');
  forest(31,grad(Y-86,Y,'#0a2541','#1b395a'));

  // Each spruce is layered from the ground up. Snow rests on the boughs.
  function pine(x,y,z,near=0) {
    const groups=near?21:9;
    const dark=near?'#041328':'#081b32', snow=near?'#395476':'#476287';
    c.save(); c.translate(x,y); c.scale(z*.01,z*.01);
    mist(0,-.3,41,1.8,'#031128bc');
    rect(-.8,-95,1.6,95,dark);
    poly(dark,0,-101,10,-14,-10,-14);
    for (let k=groups;k>0;k--){
      const f=k/groups, top=-102+f*81;
      for(let side=-1;side<=1;side+=2){
        const d=(.17+f*.83)*rr(13,25)*side;
        const a=top+rr(7,13),b=top+rr(2,6);
        c.beginPath();c.moveTo(0,top-6);c.lineTo(d*.27,top+1);
        c.lineTo(d*.54,b); c.lineTo(d*.48,b+.8);c.lineTo(d*.85,a-.7); c.lineTo(d,a);
        const n=near?10:5;
        for(let j=n;j>0;j--){
          const p=j/n,v=a-(1-p)*5;
          c.lineTo(d*p,v+rr(.8,3)); c.lineTo(d*(p-.12),v-rr(-.6,2.5));
        }
        c.lineTo(0,a-4);c.lineTo(-side*1.3,top+1);fill(dark);
        c.globalAlpha=rr(.35,.8)*(side===(x<X?1:-1)?1:.62);
        c.beginPath(); c.moveTo(0,top-4);
        c.quadraticCurveTo(d*.38,top+1,d*.48,b);
        c.quadraticCurveTo(d*.6,b,d*.92,a-.9); c.lineTo(d,a);
        c.quadraticCurveTo(d*.72,a+.6,d*.5,a-2.7);
        c.quadraticCurveTo(d*.38,a-2,d*.27,b+1); c.lineTo(0,top+1);fill(snow);
        c.globalAlpha=1;
      }
    }
    c.restore();
  }
  function bank(y,amplitude,col,seed){
    c.beginPath(); c.moveTo(-2,900);
    for(let x=-2;x<W+24;x+=20)
      c.lineTo(x,y+amplitude*(.71*Math.sin(x*.009+seed)+.33*Math.sin(x*.027-seed)));
    c.lineTo(W+24,900); fill(col);
  }
  bank(Y-31,7,grad(Y-35,Y+15,'#314f73','#0c223e'),1);
  for(let i=0;i<W/24;i++)pine(W*rnd(),Y-rr(13,34),rr(28,78));

  // A cluster of tiny chalet windows with amber light scattered by the fog.
  function light(x,y,r){
    mist(x,y,r*8,r*7,'#ff822e85',.28);
    rect(x-r*.53,y-r*.7,r,r*1.4,'#ffbf62');
    rect(x-r*.32,y-r*.48,r*.54,r*.95,'#fff9d7');
  }
  function chalet(x,y,z,church=false){
    c.save(); c.translate(x,y);c.scale(z*(rnd()<.5?-1:1),z);
    const shade='#101e34', slate='#304667';
    mist(0,-12,70,45,'#ffbc682a');
    if(church){
      rect(-2,-53,12,52,'#243954');rect(4,-52,7,52,'#11223a');
      poly(shade,-4,-51,4,-83,12,-51);poly('#567292',4,-83,10,-51,12,-51);
      rect(3.7,-87,.6,9,'#728cb2');rect(2,-85,4,.7,'#728cb2');
      rect(-3,-52,15,1.7,'#7592b0');
      light(1,-45,1.9);light(7.4,-45,2.2);
      dot(1,-38,1.8,'#fde5ad');
    } else {
      rect(-7,-32,3,13,slate); rect(-8,-32,5,1.4,'#7191b8');
      for(let i=0;i<6;i++)mist(-6-i*i*.35,-33-3*i,2+i*1.6,4+i,'#92aacf10');
    }
    rect(-20,-14,42,14,shade);
    poly('#21314a',4,0,4,-14,13,-26,22,-14,22,0);
    poly('#0c192c',-24,-15,-14,-26,13,-26,26,-14,1,-14);
    poly('#4a6483',-25,-16,-14,-27,13,-27,2,-16);
    poly('#7994b3',-24,-16,-14,-27,14,-27,26,-15,24,-15,13,-25,-13,-25);
    rect(-25,-16,28,1.6,'#8ba6c4'); rect(-20,-13,24,.9,'#8d5744');
    for(let i=-17;i<2;i+=5.9) if(rnd()<.85)light(i,-8,rr(1.25,2.3));
    light(8,-7,2.4);light(17,-7,2.1);light(13,-17,1.6);
    mist(3,-1,43,5,'#ffb97741'); c.restore();
  }
  function village(center,span,scale){
    mist(center,Y-34,span*.79,66,'#f0aa6538');
    for(let i=0;i<73;i++)light(center+rr(-.65,.65)*span,Y-rr(22,48),rr(.56,1.56)*scale);
    for(let i=0;i<6;i++)chalet(center+(i/5-.52)*span,Y-rr(10,25),rr(.46,.8)*scale);
    chalet(center-span*.1,Y-10,scale*1.01,true);
    for(let i=0;i<7;i++)chalet(center+(i/6-.5+rr(-.05,.05))*span,Y-rr(0,13),rr(.66,1.15)*scale);
    for(let i=0;i<10;i++)pine(center+rr(-.65,.65)*span,Y-rr(-1,14),rr(17,49)*scale);
    mist(center,Y-21,span*.65,54,'#ffca8a18');
  }
  const sc=Math.min(1,W/1300);
  village(W*(slim?.18:.245),Math.min(391,W*.251),.51+sc*.49);
  village(W*.9,Math.min(233,W*.14),.42+sc*.35);

  bank(Y-2,6,grad(Y-10,Y+48,'#49688e','#1d395b','#0b203b'),1.1);
  for(let edge=0;edge<2;edge++) {
    for(let i=0;i<7;i++){
      const f=Math.pow(rnd(),1.35);
      pine(edge?W-W*.117*f:W*.117*f,Y+rr(7,38),(1-f)*rr(47,124)+39);
    }
  }
  bank(Y+19,13,grad(Y+5,Y+95,'#476689','#233e60','#112846'),2);
  mist(X,Y+41,407,63,'#8bb3e177');
  bank(Y+55,12,grad(Y+40,900,'#365373','#142b48','#081325','#050d1a'),5);
  mist(X,Y+62,345,40,'#acccea55');
  for(let i=0;i<W*.91;i++){
    const x=W*rnd(),y=Y+rr(13,101);
    c.globalAlpha=rr(.05,.32);
    dot(x,y,rr(.18,.8),'#b6dbff');
  }
  c.globalAlpha=1;
  for(let edge=0;edge<2;edge++){
    const sign=edge?-1:1, offset=edge?W:0;
    pine(offset+sign*.059*W,Y+49,slim?128:176,1);
    pine(offset+sign*.006*W,Y+77,slim?202:265,1);
  }
  bank(Y+83,15,grad(Y+62,900,'#1d3856','#0a1b32','#040b19'),2);
  rect(0,Y+35,W,900-Y-35,grad(Y+35,900,'#020a1800','#020a1829','#020815aa'));
  c.restore();
}
