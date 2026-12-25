// Cylindrical branches, glass ornaments, double helix, floating sparks and star.
// Store geometry once. A seed also identifies the star each point becomes in the galaxy.
function makeCloud(){
  const random=randomFrom(80491), data=[];
  const bell=()=>random()+random()+random()-1.5;
  function add(x,y,z,kind,s,b,shade=0){
    const a=random()*TAU, radius=Math.sqrt(random()), height=bell();
    data.push(x,y,z,kind,s,b,random(),shade,a,radius,height,random());
  }
  function radial(r,y,a,...args){add(r*Math.sin(a),y,r*Math.cos(a),...args)}
  const numLayers=15;
  for(let j=0;j<numLayers;j++){
    const t=j/(numLayers-1), count=9+Math.floor(19*t), rim=20+244*t;
    for(let k=0;k<count;k++){
      const angle=TAU*(k/count+j*.101)+bell()*.067;
      const len=rim*(.92+random()*.13), split=1+Math.floor(3*t);
      const low=48+t*518+bell()*(9+18*t);
      const curve=.18*bell();
      for(let twig=-split;twig<=split;twig++){
        const side=twig/split, f=1-Math.abs(side)*.134;
        const h=low+side*10+bell()*10;
        let n=(twig===0?44:19)+Math.floor(11*t);
        for(let l=0;l<n;l++){
          const u=Math.pow(random(),.62);
          const r=len*(.22+.78*u)*f;
          const a=angle+curve*u+side*.16*Math.sqrt(u)+bell()*(.036+.035*(1-u));
          let y=h+(t*.69+.31)*(-125*(1-u)**2+28*Math.sin(u*Math.PI)-16*u**4)+bell()*(5+(1-u)*14);
          const sparkle=random();
          if(y<23 || y>603)continue;
          radial(r+bell()*6,y,a,sparkle>.969?1:0,1+random()**2*2.8,
            (.29+random()*.75)*(.54+.45*u),random());
        }
      }
    }
  }
  // Christmas lights are physically separate, sparkling points winding round the boughs.
  const helix=(u,lane,jitter,size,brightness,kind=1)=>{
    const a=TAU*(5.23*u+.27)+lane*.04;
    const y=38+u*533+Math.cos(a+.48)*(6+19*u)+lane*(4+6*u);
    const r=19+u*254+Math.cos(a*2+u*6)*7+lane*4;
    radial(r+bell()*jitter,y+bell()*jitter,a+bell()*.004,kind,size,brightness,random());
  };
  for(let i=0;i<6400;i++){
    let u=Math.sqrt(random());
    if(i<2750)helix(u,0,1.7,1+random()*1.64,.55+random()*.52);
    else if(i<3850)helix(u,1,1.5,1+random()*1.45,.42+random()*.38);
    else helix(u,.25,18,1+random()**1.5*3.2,.4+random()*.58);
  }
  for(let i=0;i<257;i++){
    const t=Math.sqrt((i+.5)/257);
    helix(t,0,1.5,random()*10+13,.74+random()*.48,2);
  }
  for(let j=0;j<9;j++){
    let count=Math.floor(4+j*1.65);
    for(let k=0;k<count;k++){
      const t=(j+.8)/9.1;
      const angle=TAU*(k/count+.211*j)+.095*bell(),r=t*255;
      const x=r*Math.sin(angle),z=r*Math.cos(angle);
      const y=56+t*515+Math.cos(angle*3+.5)*13+bell()*14;
      const gold=(j+k*2)%5<2;
      let size=(6.6+random()*6)*(1+t*.18);
      // Shaded spherical clusters plus a rim of micro-crystals.
      for(let i=0;i<150;i++){
        const a=random()*TAU,ny=random()*2-1,m=Math.sqrt(1-ny*ny);
        const nx=m*Math.cos(a),nz=m*Math.sin(a);
        let shine=Math.pow(Math.max(0,-.47*nx-.64*ny+.60*nz),16);
        let value=.23+.18*random()+.19*Math.max(0,-ny)+.39*Math.max(0,1-3*Math.abs(nz));
        add(x+nx*size,y+ny*size,z+nz*size,gold?3:4,random()*2.3+1.3,value,shine);
      }
      add(x,y,z,gold?5:6,5.9*size,.8,1);
      add(x-.45*size,y-.58*size,z,7,1.2*size,1.4,1);
    }
  }
  for(let i=0;i<1870;i++){
    const u=Math.sqrt(random());
    radial((20+u*254)*(.7+random()*.34),30+u*541,TAU*random(),
        i%14===0?7:i%8===0?2:i%3===0?1:0,
        i%14===0?12+random()*19:i%8===0?15+random()*12:1.2+random()**2*5,
        .47+random()*.75,random());
  }
  // Loose particles break the silhouette; a subset orbits the tree.
  for(let i=0;i<1700;i++){
    const u=random();
    radial(28+u*236+random()**2*157,26+u*580+bell()*50,TAU*random(),8,1+random()**3*4.3,.37+random()*.61,random());
  }
  // Free standing, hollow five-point star with a dust-filled centre.
  for(let i=0;i<1320;i++){
    const k=i%10,a=k*TAU/10,b=a+TAU/10,f=random();
    const p=k%2?21:49,q=70-p;
    const r=(i<710?1:i<900?.78:Math.sqrt(random()));
    add(((1-f)*p*Math.sin(a)+f*q*Math.sin(b))*r+bell()*1.7,
      -((1-f)*p*Math.cos(a)+f*q*Math.cos(b))*r+bell()*1.7,
      bell()*3,9,1+random()*2.1,i<900?.88:.47,random());
  }
  // A shuffled prefix gives even coverage on small or software-rendered screens.
  for(let i=data.length/12-1;i>0;i--){
    let j=Math.floor(random()*(i+1));
    for(let k=0;k<12;k++){let tmp=data[12*i+k];data[12*i+k]=data[12*j+k];data[12*j+k]=tmp}
  }
  return new Float32Array(data);
}
