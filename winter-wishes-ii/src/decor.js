function sizeCanvas(el,w,h,d) {
  el.width=Math.round(w*d);el.height=Math.round(h*d);
  el.style.width=w+'px';el.style.height=h+'px';
  el.getContext('2d').setTransform(d,0,0,d,0,0);
}
function sparkle(c,x,y,r,opacity){
  c.save();c.globalAlpha=opacity;
  halo(c,x,y,r*1.8,r*1.8,'#ffc76178','#ffbc3c14','#ffa82000');
  glint(c,x,y,r,'#ffeabe');glint(c,x,y,r*.38,'#fff9d7',.79);c.restore();
}
function sky(c) {
  drawLandscape(c,W,H,tx,baseY);
  const rand=randomFrom(345);
  for(let i=0;i<112;i++){
    let x=rand()*W,y=rand()*baseY*.81;
    if(Math.abs(x-tx)<(y-topY)*.42 && y>topY)continue;
    let r=rand()*rand()*3+.65;
    if(i%4===0){
      halo(c,x,y,r*5,r*5,'#ffcd7770','#ffa43f16','#ffa43f00');
      ellipse(c,x,y,r*.48,r*.48,'#ffe1a6');
    }else if(i%7===0)glint(c,x,y,r*1.6,'#f4efe5aa');
  }
  c.save(); c.translate(tx,topY);c.scale(scale,scale);
  halo(c,10,312,392,405,'#2c669961','#2566ad28','#1d5f8a00');
  halo(c,0,631,380,68,'#fbc77779','#ffbe6531','#b9806200');
  for(let i=0;i<108;i++){
    let x=(rand()-.5)*660,y=594+rand()*100;
    let s=rand()*1.5;
    ellipse(c,x,y,s,s*.68,rand()>.52?'#fff9e787':'#ffe19ca5');
  }
  c.restore();
  if(focused)return;
  const px=titleWidth/580;
  c.save(); c.translate(titleX-titleWidth*.5425,titleY);c.scale(px,px);
  for(const p of [[100,72,10],[80,89,4],[445,37,16],[474,58,6],[486,26,4],[50,245,6],[532,139,11],[49,158,3]]){
    sparkle(c,...p,.95);
  }
  c.restore();
}
function fallingSnow(c,dt){
  if(!state.snow)return;
  c.fillStyle='#f4fbff';
  for(const p of flakes){
    if(dt){
      p.y+=dt*27*p.k;
      p.x+=dt*(10+Math.sin(p.a+state.time*.61)*14)*p.k;
      if(p.y>H+8){p.y=-8;p.x=rnd()*W}
      if(p.x>W+9)p.x=-9;
    }
    c.globalAlpha=(.28+.12*Math.sin(p.a+state.time*1.4)+p.k*.2)*(p.soft?.84:1);
    if(p.soft){
      let r=7*p.k;
      c.drawImage(snowArt.canvas,p.x-r,p.y-r,2*r,2*r);
    }else{
      c.beginPath();c.arc(p.x,p.y,p.k*1.23,0,TAU);c.fill();
    }
  }
  c.globalAlpha=1;
}
function drawNote(c){
  if(!state.wish){note=null;return}
  const a=state.angle, face=Math.cos(a);
  const side=Math.sin(a);
  if(face<-.18){note=null;return}
  let x=158*side, y=370+13*face;
  note={x,y};
  c.save();c.translate(x,y); c.globalAlpha=clamp((face+.18)*4,0,1);
  c.rotate(.13*Math.sin(state.time*1.7));
  halo(c,0,0,64,57,'#ffc942cf','#ffbb4d53','#f9ae2400');
  c.strokeStyle='#ffe898';c.lineWidth=1.3;c.beginPath();c.moveTo(0,-42);c.lineTo(0,1);c.stroke();
  path(c,'M-27 -17H27V17H-27Z','#ffefca','#db9c41',1.6);
  path(c,'M-26 16L0 -3 26 16','#ffda92','#dda153');
  path(c,'M-26 -16L0 5 26 -16','#fff5dd','#d8a451',1.3);
  ellipse(c,0,4,6,6,'#b52523');glint(c,0,4,4,'#ffe197');c.restore();
}
function burst(x,y,n=30,v=135) {
  const colors=['#ffca67','#fff1c7','#fff9e7','#b2dfff'];
  if(reduce.matches)n=4;
  for(let i=0;i<n;i++){
    let a=rnd()*TAU,l=v*(.14+rnd())*(reduce.matches?.1:1);
    particles.push({x,y,vx:Math.cos(a)*l,vy:Math.sin(a)*l-35,gravity:70+rnd()*74,
      life:.32+rnd()*1.38,r:2+rnd()*6,col:colors[i%4]});
  }
  if(particles.length>330)particles.splice(0,particles.length-330);
}
