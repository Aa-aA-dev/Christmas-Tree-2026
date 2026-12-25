function drawGifts(ctx, side) {
  // Each parcel is painted once in three local coordinate systems (two faces and lid).
  const c = ctx;
  const red = ['#ff8655','#e12d27','#ac1020','#710e20','#400f21'];
  const pine = ['#9ddaa9','#1f9277','#165f51','#0b3c3b','#092433'];
  const cream = ['#fffde4','#ffe8b2','#edb37a','#b36d4e','#734742'];
  const honey = ['#fff9bb','#ffca5f','#da8231','#9e4620','#64311d'];
  const gold = ['#763010','#db7623','#ffc451','#ffefa1','#fffdeb'];
  const ruby = ['#560a1a','#9e071a','#ef2022','#ff8061','#ffe89e'];
  let state=784;
  function rand() { state=(Math.imul(1664525,state)+1013904223)>>>0; return state/4294967296 }
  function gradient(x,y,u,v,...colors){
    const gradient=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    return gradient;
  }
  function rect(x,y,w,h,color){ c.fillStyle=color; c.fillRect(x,y,w,h) }
  function dot(x,y,w,h,color){
    c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2);
    c.fillStyle=color; c.fill();
  }
  function halo(x,y,w,h,color){
    c.save(); c.translate(x,y); c.scale(w,h);
    const fade=c.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,color); fade.addColorStop(1,'transparent');
    dot(0,0,1,1,fade); c.restore();
  }
  function shape(path,color,line,width=.4){
    const p=new Path2D(path);
    if(color){ c.fillStyle=color; c.fill(p) }
    if(line){ c.lineWidth=width; c.strokeStyle=line; c.stroke(p) }
  }
  function star(x,y,size,paint){
    c.save(); c.translate(x,y); c.scale(size,size);
    shape('M0 -1 Q.07 -.1 .82 0 Q.07 .1 0 1 Q-.07 .1 -.82 0 Q-.07 -.1 0 -1',paint);
    c.restore();
  }
  function glint(x,y,size){
    halo(x,y,size*2,size*1.5,'#ffd465bc');
    star(x,y,size,'#fffde8');
    dot(x,y,.7,.7,'white');
  }
  function bow(size,ribbon){
    const [dark,low,mid,high,light]=ribbon;
    c.save(); c.scale(size,size);
    halo(0,1,30,6,'#360211de');
    // Split tails, curled at the lid.
    for(const dir of [-1,1]){
      c.save(); c.scale(dir,1); if(dir<0)c.scale(1.08,.8);
      const tail='M-1 -4 C9 -1 15 0 19 5 Q28 7 31 15 L24 13 L21 20 Q21 12 13 9 Q7 5 -2 2Z';
      c.save(); c.translate(1,2); shape(tail,'#3a122046'); c.restore();
      shape(tail,
        gradient(2,2,25,15,low,mid,light,mid,low,high,mid),high);
      shape('M3 0 Q14 3 17 7 Q25 8 27 14',null,light);
      c.restore();
    }
    // Folded satin loops and their deep interior returns.
    for(const dir of [-1,1]){
      c.save(); c.scale(dir,1);
      if(dir>0){ c.rotate(.13); c.scale(1.06,.94) }
      shape('M1 -1 C10 -12 25 -18 24 -7 C23 1 10 3 1 -1Z',
        gradient(3,-2,24,-9,mid,low,dark,low,mid),high);
      shape('M2 -1 C18 -1 25 -7 21 -11 C29 -5 20 8 2 1Z',
        gradient(4,0,24,-4,low,high,light,mid,low),high);
      shape('M1 -2 C6 -15 16 -28 22 -18 Q27 -11 23 -6 C21 -15 10 -6 2 1Z',
        gradient(4,-3,21,-16,low,mid,high,light,mid,low),light,.65);
      shape('M2 0 Q13 -11 18 -10 Q13 -10 3 -2Z',high);
      shape('M3 -6 Q15 -24 21 -16',null,light,.65);
      shape('M2 -2 Q13 -22 24 -11',null,mid,.7);
      shape('M0 1 C11 -6 15 -4 17 0 Q11 -1 9 3Z',
        gradient(0,0,16,0,dark,mid,light,low),high);
      c.restore();
    }
    shape('M-5 -6 Q0 -9 5 -6 Q4 -1 6 2 Q1 5 -5 3 Q-4 0 -5 -6Z',
      gradient(-4,-5,5,3,high,light,mid,low,dark),high);
    glint(-2,-6,4);
    c.restore();
  }
  function face(w,h,paper,ribbon,dim){
    const [shine,upper,base,lower,deep]=paper;
    const [dark,low,mid,high,light]=ribbon;
    const lid=h*.17, b=w*.21, r=(w-b)/2;
    rect(0,0,w,h,dim?gradient(0,0,w*.65,h,base,lower,deep,lower):gradient(0,0,w*.34,h,upper,base,lower));
    rect(0,0,w,h,gradient(0,0,w,0,'#ffefd44f','#ffffff00','#26072038'));
    const spacing=w>60?13:10;
    const ink=paper===cream?'#ba5a2e89':'#ffe39eaa';
    for(let j=0,y=lid+5;y<h-3;y+=spacing*.77,j++){
      for(let x=spacing*(j%2?.8:.34);x<w-3;x+=spacing){
        if(j%2)dot(x,y,.7,.7,ink);
        else {
          star(x,y,2.4,ink);
          if(paper===honey||paper===pine){
            c.save(); c.translate(x,y); c.rotate(.7854);
            c.strokeStyle=ink; c.lineWidth=.45; c.strokeRect(-2.6,-2.6,5.2,5.2); c.restore();
          }
        }
      }
    }
    rect(0,h-2,w,2,gradient(0,h-2,0,h,'#ffdfae00','#ffc3894b','#4d192451'));
    rect(w-1,0,1,h,'#fff1dd38');
    rect(0,lid-1,w,h*.17,gradient(0,lid,0,lid+h*.15,'#300617c9','#30061730','#30061700'));
    rect(-1,0,w+2,lid,gradient(0,0,w,0,...(dim?[base,lower,base]:[upper,base,upper])));
    rect(-1,0,w+2,1,shine);
    rect(-1,lid-1,w+2,.6,'#ffe5aa90');
    rect(r-1,0,b+2,h,'#33082260');
    rect(r,0,b,h,gradient(r,0,r+b,0,high,mid,high,mid,low,mid,light));
    rect(r,0,b,h,gradient(0,0,0,h,light,low,mid+'00',high+'66',dark+'85',mid+'66'));
    rect(r-.3,0,b+.6,lid+2,gradient(0,0,0,lid+2,light,mid,high,low,dark));
    rect(r+.9,0,.55,h,high);
    rect(r+b-1.5,0,.55,h,light+'aa');
    if(dim)rect(-1,0,w+2,h,gradient(0,0,w,0,'#35112339','#35112300','#35112346'));
  }
  function box(x,y,w,d,h,flip,paper,ribbon){
    const slope=w*.085, depth=d*.32;
    const full=w+d;
    const ex=flip?d:w;
    const dx=flip?w:d, sy=flip?depth:slope, dy=flip?slope:depth;
    c.save(); c.translate(x,y);
    halo(0,-2,full*.62,7,'#050e25f9');
    halo(0,-5,full*.56,8,'#120720fc');
    c.save(); c.translate((ex-dx)/2,0);
    c.transform(1,sy/ex,0,1,-ex*.45,-sy*.45);
    halo(0,0,ex*.65,3,'#070a1def'); c.restore();
    c.save(); c.translate((ex-dx)/2,0);
    c.transform(1,-dy/dx,0,1,dx*.45,-dy*.45);
    halo(0,0,dx*.65,3,'#070a1def'); c.restore();
    c.translate((ex-dx)/2,-h);
    c.save(); c.transform(1,sy/ex,0,1,-ex,-sy); face(ex+.05,h,paper,ribbon,false); c.restore();
    c.save(); c.transform(1,-dy/dx,0,1,0,0); face(dx,h,paper,ribbon,true); c.restore();
    c.save();
    c.transform(-ex,-sy,dx,-dy,0,0);
    rect(0,0,1,1,gradient(0,0,1,1,paper[2],paper[1],paper[0]));
    for(let i=0;i<2;i++){
      rect(.395,0,.21,1,gradient(.395,0,.605,0,ribbon[3],ribbon[2],ribbon[4]));
      c.transform(0,1,1,0,0,0);
    }
    c.restore();
    // Patches of fresh snow on the exposed corners and along the base.
    for(const [u,v,lift,len] of [[-ex,-sy,sy,ex],[dx,-dy,dy,dx],[-ex,h-sy,sy,ex],[dx,h-dy,dy,dx]]){
      const base=v>0;
      c.save(); c.translate(u,v); c.transform(u>0?-1:1,lift/len,0,1,0,0);
      const span=1.7+len*(base?.34:.18);
      const snow=gradient(0,-2.2,0,1.1,'#fffbee','#ffe6c1',base?'#6e85bd':'#a6aec9');
      dot(span*.4,0,span*.63,1.25,snow);
      for(let i=0;i<7;i++){
        const t=rand();
        dot(t*span,-rand()*.9,1+rand()*1.7,rand()*1.1+.8,snow);
      }
      c.restore();
    }
    glint(-ex/2,-sy/2,3.4);
    c.translate((dx-ex)*.5,-(sy+dy)*.5);
    bow(full*.009,ribbon);
    c.restore();
  }
  c.save();
  if(side==='left'){
    box(-9,-9,79,29,79,false,red,gold);
    box(50,-3,45,23,41,false,honey,ruby);
    box(-62,1,46,19,36,true,cream,ruby);
  } else {
    box(7,-9,70,28,62,true,pine,gold);
    box(54,-3,38,15,34,false,cream,ruby);
    box(-39,1,61,23,33,false,red,gold);
  }
  c.restore();
}
