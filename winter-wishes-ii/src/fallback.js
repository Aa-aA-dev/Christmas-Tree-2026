// A lightweight path for browsers without a working WebGL implementation.
// Use the same geometry, fields, projection and gesture state.
function buildCPU(canvas,buffer){
  const c=canvas.getContext('2d',{alpha:false});
  let last=-1,sprites=[];
  function makeSprites(theme){
    const colors=[theme.green,theme.gold,theme.gold,theme.gold,theme.red,theme.gold,theme.red,[1,.98,.8],[.9,.74,.3],theme.gold];
    sprites=colors.map((color,i)=>{
      const ctx=sheet(32,32);
      const col='#'+color.map(t=>Math.round(t*255).toString(16).padStart(2,'0')).join('');
      if(i===7)glint(ctx,16,16,16,'white');
      else if(i===2)halo(ctx,16,16,16,16,'#fff',col+'98',col+'30',col+'00');
      else halo(ctx,16,16,16,16,col,col+'d8',col+'90',col+'00');
      return ctx.canvas;
    });
  }
  return function render(x,y,s,detail){
    if(last!==state.theme){makeSprites(themes[state.theme]);last=state.theme}
    c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height);
    c.save();c.scale(canvas.width/W,canvas.height/H);c.globalCompositeOperation='lighter';
    let a=state.angle,co=Math.cos(a),si=Math.sin(a),b=buffer,t=state.time;
    let amount=Math.min(detail,.24);
    for(let i=0;i<Math.floor(b.length*amount/12)*12;i+=12){
      const kind=b[i+3],seed=b[i+6],w=b[i+11],star=kind===9;
      const z=star?0:b[i+2]*co-b[i]*si;
      const k=1/(1-z/2900);
      let xx=x+(star?b[i]:b[i]*co+b[i+2]*si)*s*k;
      let yy=y+((b[i+1]-285)*k+285)*s;
      let size=b[i+4]*s*(kind===5||kind===6?.72:1.83);
      let strength=b[i+5]*state.light*(.85+.2*Math.sin(seed*200+t*2));
      if(kind===5||kind===6)strength*=.24;
      if(z<0)strength*=.41;
      if(state.spread>.001){
        const d=b[i+9]*(.86+.12*w),a=Math.floor(b[i+8]*4/TAU)*TAU/4+b[i+9]*4.85+b[i+10]*(.095+w*.4)+t*.18;
        const spread=state.spread;
        xx+=((.52+Math.sin(a)*d*.68)*W-xx)*spread;
        yy+=((.486+Math.cos(a)*d*.55-Math.sin(a)*d*.12)*H-yy)*spread;
        size+=(Math.min(8,size*1.33)-size)*spread;
      }
      for(let j=0;j<2;j++){
        let h=fields[j];if(h[3]<.01)continue;
        let dx=h[0]-xx,dy=h[1]-yy,p=h[3]*Math.exp(-.64*(dx*dx+dy*dy)/(h[2]*h[2]));
        xx+=p*(dx-.7*dy); yy+=p*(dy+.7*dx);
      }
      c.globalAlpha=Math.min(1,strength*Math.sqrt(.36/amount));
      c.drawImage(sprites[kind],xx-size*.5,yy-size*.5,size,size);
    }
    c.restore();
  };
}
function initRenderer(canvas,buffer) {
  let gpu;
  try{gpu=buildGPU(canvas,buffer)}catch{}
  if(gpu){
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      useSoftware();
    },{once:true});
    return gpu;
  }
  return useSoftware();
}
function useSoftware(){
  if(cpu)return renderCloud;
  const fresh=document.createElement('canvas');
  fresh.id='tree';fresh.setAttribute('aria-hidden','true');pine.replaceWith(fresh);
  fresh.style.cssText=pine.style.cssText;
  fresh.width=pine.width;fresh.height=pine.height;
  cpu=true;pine=fresh;renderCloud=buildCPU(pine,cloud);
  return renderCloud;
}
