const enabled={orbit:false,aurora:false,flare:false,heart:false,meteor:false};
const levels={orbit:0,aurora:0,flare:0,heart:0,meteor:0};
const bursts=[],comets=[], trails=[];
let nextRocket=0, nextComet=0;
const ribbonDust=Array.from({length:490},()=>[rnd()*TAU,rnd()-.5,rnd()-.5,rnd()**3*2+.4]);
const curtains=Array.from({length:3},(_,i)=>{
  const c=sheet(1024,360);
  for(let j=0;j<1024;j++){
    let f=j/1024;
    let y=200+66*Math.sin(2+f*8+i)+29*Math.cos(f*16+2*i)+15*Math.sin(f*29);
    let color=['#54ffd9','#52bfff','#b285ff'][i];
    const h=95+55*Math.sin(7*f+i)+38*rnd();
    c.fillStyle=paint(c.createLinearGradient(0,y-h,0,y+18),[color+'00',color+'1c',color+'39',color+'a2',color+'00']);
    c.globalAlpha=(.48+.52*rnd())*Math.pow(Math.sin(f*Math.PI),.53);
    c.fillRect(j,y-h,1,h+18);
  }
  return c.canvas;
});
function drawAtmosphere(c,still=false){
  if(!still)c.clearRect(0,0,W,H);
  let t=state.time;
  c.save();
  c.fillStyle='rgba(0,2,17,'+(.18+state.spread*.64)+')';c.fillRect(0,0,W,H);
  if(levels.aurora>.01){
    c.globalCompositeOperation='lighter';
    curtains.forEach((strip,i)=>{
      c.globalAlpha=levels.aurora*(i===0?.96:.74);
      c.drawImage(strip,-W*.23+Math.sin(t*.27+i)*W*.14,(-.13+.08*i+.045*Math.cos(t*.4+i))*H,W*1.45,H*.73);
    });
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }
  const [x,y,s]=currentTree();
  c.globalAlpha=1-state.spread;
  c.save();c.translate(x,y);c.scale(s,s);
  halo(c,0,440,405,391,'#010717fa','#031127db','#04132682','#06132500');
  halo(c,-11,288,265,299,'#02544a88','#003c4957','#07132500');
  halo(c,8,541,350,110,'#020d1ed3','#05112780','#04132600');
  c.restore();
  if(state.spread>.01){
    c.translate(W*.52,H*.486);c.rotate(-.22);c.globalAlpha=state.spread;
    halo(c,0,0,W*.6,H*.47,'#7b539f8a','#26267d8c','#13378352','#17113100');
    halo(c,0,0,W*.249,H*.18,'#ffbb84df','#d76d7f57','#ff673700');
    halo(c,0,0,W*.094,H*.071,'#ffe4a5ee','#ffc68170','#f2c28a00');
    glint(c,0,0,15,'#fff9dd');
  }
  c.restore();
}
function flareStar(c,x,y,size,col,opacity){
  c.save();c.globalAlpha*=clamp(opacity,0,1);
  halo(c,x,y,size*2,size*2,col+'de',col+'49',col+'00');
  glint(c,x,y,size,'#fff0c8');glint(c,x,y,size*.55,'#fff8d5',.79);
  c.restore();
}
function sparkleCrown(c,theme,t){
  const b=1+.095*Math.sin(2*t);
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha*=state.light;
  const col=theme.halo;
  halo(c,0,0,122*b,122*b,col+'83',col+'42',col+'1a',col+'07',col+'00');
  halo(c,0,0,169*b,5,col+'d9',col+'33',col+'00');
  halo(c,0,0,9,134*b,col+'88',col+'22',col+'00');
  glint(c,0,0,31*b,'#fffada');glint(c,0,0,20*b,'#fff6cd',.7854);
  c.beginPath();
  for(let i=0;i<10;i++){
    let a=TAU*i/10,r=i%2?21:49;
    c.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
  }
  c.closePath();c.strokeStyle=col+'bb';c.lineWidth=1;c.stroke();
  flareStar(c,-46,-15,8,col,.73);flareStar(c,0,-47,9,col,.94);
  c.restore();
}
function baseOrbit(c,t,col){
  c.save();c.globalCompositeOperation='lighter';
  const spread=1-state.spread;c.globalAlpha*=spread*state.light;
  halo(c,0,624,355,42,col+'6b',col+'2c',col+'00');
  for(let i=0;i<4;i++){
    const r=244+19*i;
    c.beginPath();c.ellipse(0,623,r,r*.095,0,t*.12+i,t*.12+i+5.33);
    c.lineWidth=i===1?1.25:.65;c.strokeStyle=col+(i===1?'cf':'70');c.stroke();
  }
  for(let i=0;i<210;i++){
    const d=ribbonDust[i],r=275+d[1]*78,a=d[0]+t*.17;
    const x=Math.sin(a)*r,y=623+Math.cos(a)*r*.1+d[2]*13;
    if(i%39===0)flareStar(c,x,y,7,col,.85);
    else ellipse(c,x,y,d[3],d[3]*.69,col+'b6');
  }
  c.restore();
}
function hoops(c,t,col){
  if(levels.orbit<.01)return;
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=levels.orbit;
  for(let i=0;i<2;i++){
    c.save();c.rotate(i===0?.38+.1*Math.sin(t*.66):-.46+.15*Math.cos(t*.5));
    const a0=t*(i?-.93:1.22);
    const r=335+16*i,h=r*.25;
    for(let k=0;k<3;k++){
      c.beginPath();c.ellipse(0,0,r+k*6,h+k*4,0,a0-.1*k,a0+5.69);
      c.strokeStyle=col+['a0','66','31'][k];c.lineWidth=k?1:2.2;c.stroke();
    }
    for(let j=0;j<ribbonDust.length;j+=2){
      const q=ribbonDust[j],a=q[0]+a0;
      const x=(r+q[1]*38)*Math.cos(a),y=(h+q[2]*20)*Math.sin(a);
      ellipse(c,x,y,q[3],q[3],col+'c8');
    }
    flareStar(c,Math.cos(a0)*r,Math.sin(a0)*h,21,col,1);
    c.restore();
  }
  c.restore();
}
function heartDust(c,t){
  if(levels.heart<.01)return;
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=levels.heart;
  const beat=1+.04*Math.pow(.5+.5*Math.cos(t*5.3),5);
  c.scale(beat,beat);
  const S=18.5;
  for(let k=0;k<3;k++){
    c.beginPath();
    for(let i=0;i<ribbonDust.length;i++){
      const q=ribbonDust[i],a=(k===0?TAU*i/ribbonDust.length:q[0]+t*.25);
      const x=S*(16*Math.sin(a)**3),y=-S*(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4));
      if(k===0)c.lineTo(x,y);
      else{
        const extra=8+k*k*12;
        let xx=x+q[1]*extra,yy=y+q[2]*extra;
        if(i%61===0)flareStar(c,xx,yy,11,'#ff4771',.9);
        else ellipse(c,xx,yy,q[3]*1.2,q[3]*1.2,i%2?'#ff405e':'#ff80a9');
      }
    }
    if(k===0){c.closePath();c.strokeStyle='#ff315da8';c.lineWidth=2;c.stroke()}
  }
  c.restore();
}
function rocket(x,y){
  const col=['#ffc254','#87edff','#ff6b94','#a397ff','#6bffd7'][Math.floor(rnd()*5)];
  const speed=Math.min(W,H)*(.14+rnd()*.16);
  let sparks=[];
  for(let j=0;j<68;j++){
    const a=TAU*(j+rnd())/68,v=speed*(.48+.52*rnd());
    sparks.push([Math.cos(a)*v,Math.sin(a)*v,rnd()]);
  }
  bursts.push({x,y,col,sparks,born:state.time});
  if(bursts.length>7)bursts.shift();
}
function fireSky(c,dt,still){
  const t=state.time;
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const g of bursts){
    let age=t-g.born,k=1-Math.exp(-age*1.68);
    const gravity=age*age*H*.048;
    if(age<.25)flareStar(c,g.x,g.y,36,g.col,1-age*4);
    c.strokeStyle=g.col;
    for(const p of g.sparks){
      const x=g.x+k*p[0],y=g.y+k*p[1]+gravity;
      c.globalAlpha=clamp(1.3-age*(.75+.45*p[2]),0,1)*levels.flare;
      if(c.globalAlpha<.01)continue;
      const speed=.14*(1-k);
      c.lineWidth=.65+p[2]*1.25;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-p[0]*speed,y-p[1]*speed-age*5);c.stroke();
      if(p[2]>.77)glint(c,x,y,3+p[2]*2,'#ffeabd');
    }
  }
  for(const p of comets){
    let k=(t-p.born)/p.duration;
    let x=p.x-p.dx*k,y=p.y+p.dy*k;
    c.globalAlpha=levels.meteor*Math.max(0,Math.sin(k*Math.PI));
    const g=c.createLinearGradient(x,y,x+p.dx*.33,y-p.dy*.33);
    g.addColorStop(0,'#ffffff');g.addColorStop(.27,p.color+'c7');g.addColorStop(1,p.color+'00');
    c.strokeStyle=g;c.lineWidth=p.w;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+p.dx*.33,y-p.dy*.33);c.stroke();
    flareStar(c,x,y,5+p.w*2,p.color,1);
  }
  c.restore();
}
function stepLayers(dt){
  const t=state.time;
  for(const k in enabled){
    levels[k]+=(Number(enabled[k])-levels[k])*(1-Math.exp(-7*dt));
    if(!enabled[k]&&levels[k]<.01)levels[k]=0;
  }
  if(enabled.flare&&t>=nextRocket){
    rocket((rnd()>.5?.62:.05)*W+rnd()*W*.28,(.13+.37*rnd())*H);
    nextRocket=t+.49+.64*rnd();
  }
  if(enabled.meteor&&t>=nextComet){
    let dx=W*(.24+rnd()*.32);
    comets.push({born:t,x:W*(.2+rnd()),y:H*(rnd()*.31-.08),duration:.66+.72*rnd(),dx,dy:dx*.52,w:.8+2*rnd(),color:rnd()>.53?'#b2e0ff':'#ffe2a4'});
    nextComet=t+.1+rnd()*.29;
  }
  while(bursts.length&&t-bursts[0].born>1.85)bursts.shift();
  for(let i=comets.length-1;i>=0;i--)if(t-comets[i].born>comets[i].duration)comets.splice(i,1);
}
function drawFront(c,dt,still){
  if(!still)c.clearRect(0,0,W,H);
  const t=state.time,theme=themes[state.theme];
  for(const p of stars){
    let b=Math.sin(p.a+t*1.1);if(b>0){c.globalAlpha=b*.8;glint(c,p.x,p.y,p.r,'#fff1cb')}
  }
  c.globalAlpha=1;fireSky(c,dt,still);
  const [x,y,s]=currentTree();
  c.save();c.translate(x,y);c.scale(s,s);
  c.globalAlpha=clamp(1-state.spread*2.2,0,1);
  sparkleCrown(c,theme,t);
  if(state.spread<.44){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=state.light;
    // Warm glints travel along the strings.
    for(let i=0;i<43;i++){
      let u=((i*.47648)+t*.021)%1,a=TAU*(u*5.23+.27);
      let r=19+u*254+Math.cos(a*2+u*6)*7;
      let z=r*Math.cos(a+state.angle);
      if(z<0)continue;
      let pr=1/(1-z/2900);
      let px=r*Math.sin(a+state.angle)*pr;
      let py=(38+u*533+Math.cos(a+.48)*(6+19*u)-285)*pr+285;
      flareStar(c,px,py,9+7*Math.sin(t*1.6+i),theme.halo,.74);
    }
    c.restore();
    drawNote(c);
  }
  c.restore();
  c.save();c.translate(tx,topY);c.scale(scale,scale);
  baseOrbit(c,t,theme.halo);
  c.globalAlpha=1-state.spread;
  c.drawImage(wrapped.canvas,-240,534,520,154);c.restore();
  c.save();
  c.translate(x+(W*.52-x)*state.spread,y+315*s+(H*.486-y-315*s)*state.spread);
  const k=Math.min(s,W/757,H/740);
  c.scale(k,k);hoops(c,t,theme.trail);heartDust(c,t);c.restore();
  fallingSnow(c,dt);
  if(still)return;
  fingerPaint(c);
  c.save();c.globalCompositeOperation='lighter';
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.life-=dt;
    if(p.life<0){particles.splice(i,1);continue}
    p.vy+=dt*p.gravity;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-1.7*dt);
    c.globalAlpha=Math.min(1,p.life*1.9);glint(c,p.x,p.y,p.r,p.col,p.life*2);
  }
  c.restore();
}
