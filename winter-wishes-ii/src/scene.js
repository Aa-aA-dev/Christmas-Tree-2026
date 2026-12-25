const $=id=>document.getElementById(id);
const root=$('stage'),bg=$('back'),veil=$('atmos'),fx=$('magic');
const back=bg.getContext('2d',{alpha:false}),air=veil.getContext('2d'),magic=fx.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const initial='愿每一个心愿，都有星光回应',rnd=randomFrom(4428);
const state={time:0,angle:0,speed:0,theme:0,light:1,snow:!reduce.matches,on:true,wish:'',spread:0,target:0,zoom:1,zoomTo:1};
try{state.wish=(localStorage.getItem('winter.wish.2')||'').slice(0,60)}catch{}
const fields=[new Float32Array(4),new Float32Array(4)];
const attractors=Array.from({length:2},()=>({x:0,y:0,power:0,r:0,trace:[]}));
let W,H,tx,topY,baseY,scale,titleWidth,titleX,titleY,small,D,focused=false;
let pine=$('tree'),cpu=false,renderCloud;
const cloud=makeCloud();
renderCloud=initRenderer(pine,cloud);
let pulse=-10,surge=-10,drag=null,dirty=true,particles=[],flakes=[],stars=[],note=null;
let detail=1,quality=1,lastFrame,animationId,resizeId,frameTime=16.67,frames=0;
const snowArt=sheet(56,56);
halo(snowArt,28,28,28,28,'#f9ffffef','#e4fcff77','#e9fcff27','#ebffff00');
const wrapped=sheet(520,154,2);
wrapped.translate(240,-534);
wrapped.save();wrapped.translate(-128,664);wrapped.scale(.91,.91);drawGifts(wrapped,'left');wrapped.restore();
wrapped.save();wrapped.translate(150,659);wrapped.scale(.88,.88);drawGifts(wrapped,'right');wrapped.restore();
function resCloud(){
  const d=Math.min(cpu?1.1:1.95,D)*quality;
  pine.width=Math.round(W*d);pine.height=Math.round(H*d);
}
function resize(){
  W=root.clientWidth;H=root.clientHeight;
  D=clamp(Math.min(devicePixelRatio||1,2,Math.sqrt(3500000/(W*H))),.78,2);
  small=W/H<1.08;
  root.classList.toggle('compact',small);
  tx=W*(focused||small?.5:W/H<1.32?.724:.707);
  titleX=W*(small?.5:.258);
  titleWidth=small?Math.min(W*.81,H*.325):Math.min(W*.42,H*(H<490&&state.wish.length>31?.51:.633));
  titleY=small?Math.max(49,H*.069):H*.185;
  for(let [key,value] of Object.entries({cx:titleX,head:titleY,title:titleWidth,tx}))root.style.setProperty('--'+key,value+'px');
  const end=$('blessing').getBoundingClientRect().bottom;
  const footer=$('hint').getBoundingClientRect().top;
  const actionTop=small?footer-$('actions').offsetHeight-clamp(H*.019,8,20):end+clamp(H*.042,9,54);
  root.style.setProperty('--ay',actionTop+'px');
  baseY=Math.min(small&&!focused?actionTop-H*.036:H*.87,footer-H*.049);
  const toolsBox=document.querySelector('.tools').getBoundingClientRect();
  const minTop=focused?(small?Math.max(H*.119,toolsBox.bottom+H*.059):H*.148):
    small?Math.max(H*.321,end+H*.046):Math.max(H*.134,toolsBox.left<tx+H*.06?toolsBox.bottom+.061*H:0);
  scale=Math.max(.14,Math.min((baseY-minTop)/645,small?W/642:(focused?W*.74:W*.478)/570));
  topY=baseY-645*scale;
  sizeCanvas(bg,W,H,D);sizeCanvas(fx,W,H,D);sizeCanvas(veil,W,H,.66);
  resCloud();
  sky(back);dirty=true;
  flakes=Array.from({length:clamp(Math.round(W*H/7350),64,240)},(_,i)=>({
    x:rnd()*W,y:rnd()*H,k:.35+rnd()**2*1.26,a:rnd()*TAU,soft:i%7===0
  }));
  stars=Array.from({length:small?23:56},()=>({
    x:rnd()*W,y:rnd()*baseY*.86,r:.8+rnd()**3*6,a:rnd()*TAU
  }));
}
function setFocus(on){
  if(focused===on)return;
  focused=on;
  root.classList.toggle('focus',on);$('home').hidden=!on;
  $('actions').inert=on||state.target>=.5;
  if(cameraActive)folds(!on);
  resize();
}
function currentTree(){
  const s=scale*state.zoom;
  return [tx,topY+315*(scale-s),s];
}
function runFrame(now){
  if(document.hidden)return;
  animationId=requestAnimationFrame(runFrame);
  const gap=now-lastFrame;
  const target=reduce.matches&&!drag&&!cameraActive?32:cpu?30:60;
  if(!dirty && gap<1000/target-1.1)return;
  const dt=lastFrame?clamp(gap*.001,.001,.077):.016;
  lastFrame=now;
  if(gap>0 && gap<180){
    frameTime+=.055*(gap-frameTime);
    // Adjust point density before reducing the backing resolution. No shader recompilation.
    if(++frames%90===0 && !reduce.matches){
      const old=quality;
      if(frameTime>(cpu?43:25)){
        detail=Math.max(cpu?.105:.44,detail*.83);if(detail<.66)quality=Math.max(.78,quality-.1);
      }else if(frameTime<(cpu?34:18.5)){
        detail=Math.min(cpu?.24:1,detail+.055);quality=Math.min(1,quality+.05);
      }
      if(old!==quality)resCloud();
    }
  }
  if(cpu)detail=Math.min(detail,.24);
  state.time+=dt;
  tickVision(now,dt);
  if(!drag && !doubleGrip){
    state.angle+=dt*(state.speed+(reduce.matches?0:.087));
    state.speed*=Math.exp(-4.6*dt);
  }
  state.spread+=(state.target-state.spread)*(1-Math.exp(-dt*(state.target>.5?4.15:5.3)));
  if(Math.abs(state.target-state.spread)<.001)state.spread=state.target;
  state.light+=((state.on?1:.28)-state.light)*(1-Math.exp(-dt*6));
  state.zoom+=(state.zoomTo-state.zoom)*(1-Math.exp(-dt*8));
  stepLayers(dt);
  drawAtmosphere(air);
  renderCloud(...currentTree(),detail);
  drawFront(magic,dt,false);
  dirty=false;
}
function paintScene(c){
  drawAtmosphere(c,true);
  // Capture a freshly rendered frame synchronously; the default WebGL buffer is discardable.
  const prevWidth=pine.width,prevHeight=pine.height;
  try{
    pine.width=c.canvas.width;pine.height=c.canvas.height;
    renderCloud(...currentTree(),1);
    c.save();c.globalCompositeOperation='screen';c.drawImage(pine,0,0,W,H);c.restore();
  }finally{
    pine.width=prevWidth;pine.height=prevHeight;
    renderCloud(...currentTree(),detail);
  }
  drawFront(c,0,true);
}
function queueLayout(){cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(resize)}
addEventListener('resize',queueLayout);
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(animationId);
  lastFrame=undefined;
  if(!document.hidden)animationId=requestAnimationFrame(runFrame);
});

