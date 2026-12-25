const fxButtons=Array.from(document.querySelectorAll('[data-fx]'));
const effectName={orbit:'星环',aurora:'极光',flare:'焰火',heart:'心形',meteor:'流星'};
const poseNames={unknown:'调整手势',fist:'握拳',palm:'张掌',peace:'星环',three:'极光',four:'焰火',love:'心形',rock:'流星',point:'光笔',pinch:'引力'};
const trigger={peace:'orbit',three:'aurora',four:'flare',love:'heart',rock:'meteor'};
const spreadButton=fxButtons[0];
function setSpread(value){
  value=clamp(value,0,1);
  if(state.target===value)return;
  const upper=value>=.5;
  if(upper!==(state.target>=.5)){
    root.classList.toggle('galaxy',upper);
    $('actions').inert=upper||focused;
    pressed(spreadButton,upper);
    spreadButton.querySelector('span').textContent=upper?'聚拢':'散开';
    if(!upper)surge=state.time+.18;
  }
  state.target=value;
}
function flip(k,gesture=false){
  if(k==='spread'){setSpread(state.target>=.5?0:1);return}
  if(!Object.hasOwn(enabled,k))return;
  const active=enabled[k]=!enabled[k];
  pressed(document.querySelector('[data-fx="'+k+'"]'),active);
  if(gesture)toast(effectName[k]+(active?'已开启':'已关闭'));
  if(k==='flare'&&active)nextRocket=0;
  if(k==='meteor'&&active)nextComet=0;
}
for(const b of fxButtons)b.onclick=()=>flip(b.dataset.fx);
function resetScene(){
  for(const k in enabled)if(enabled[k])flip(k);
  state.speed=0;state.angle=0;state.zoomTo=1;setSpread(0);surge=state.time;
  light(true,0,false);snow(!reduce.matches,false);
  bursts.length=comets.length=particles.length=0;
  for(const h of attractors){h.power=0;h.trace.length=0}
  grip=null;toast('已恢复初始场景');
}
$('reset').onclick=resetScene;
$('home').onclick=()=>{setFocus(false);setSpread(0);state.zoomTo=1};
function twinkle(){
  if(!state.on)light(true,state.theme,false);
  pulse=surge=state.time;
  const [x,y]=currentTree();
  burst(x,y,125,Math.min(W*.6,H*.46));
  if(!reduce.matches)for(let i=0;i<3;i++){
    setTimeout(()=>burst(x+scale*(i-1)*172,y+scale*(123+i*78),46,155),220+i*235);
  }
}
function hit(x,y){
  if(state.spread>.54)return '';
  const [cx,cy,s]=currentTree();
  let u=(x-cx)/s,v=(y-cy)/s;
  if(Math.hypot(u,v)<Math.max(47,23/s))return 'star';
  if(note&&Math.hypot(u-note.x,v-note.y)<Math.max(31,18/s))return 'note';
  if(y>topY+560*scale&&y<topY+689*scale&&Math.abs(x-tx)<240*scale)return 'parcel';
  return v>=15&&v<628&&Math.abs(u)<27+v*.466?'fir':'';
}
fx.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  fx.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,prev:e.clientX,when:e.timeStamp,moved:false,pull:false};
  state.speed=0;fx.style.cursor='grabbing';
};
fx.onpointermove=e=>{
  const x=e.clientX,y=e.clientY;
  if(!drag){
    let target=hit(x,y);fx.style.cursor=target==='fir'?'grab':target?'pointer':'default';
    return;
  }
  if(e.pointerId!==drag.id)return;
  if(drag.pull){drag.x=x;drag.y=y;return}
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<5)return;
  drag.moved=true;
  const da=(x-drag.prev)/Math.max(90,201*scale);
  state.angle+=da;dirty=true;
  state.speed=clamp(state.speed*.5+da*500/Math.max(8,e.timeStamp-drag.when),-4,4);
  drag.when=e.timeStamp;drag.prev=x;
};
fx.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const prev=drag;drag=null;fx.style.cursor='default';
  if(e.timeStamp-prev.when>85||reduce.matches)state.speed=0;
  if(prev.pull){attractors[0].power=0;burst(e.clientX,e.clientY,27,160);return}
  if(prev.moved)return;
  const x=e.clientX,y=e.clientY,target=hit(x,y);
  if(target==='star')twinkle();
  else if(target==='note')writeWish();
  else if(target==='parcel')unwrap();
  else{
    if(target==='fir'){if(!state.on)light(true);surge=state.time}
    burst(x,y,35,150);
  }
};
fx.onlostpointercapture=fx.onpointercancel=()=>{if(drag){drag=null;state.speed=0;attractors[0].power=0;fx.style.cursor='default'}};
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.target.closest('button')&&['Enter',' '].includes(e.key))return;
  if(!['ArrowLeft','ArrowRight','Enter',' ','g','G','r','R','1','2','3','4','5','6','Escape'].includes(e.key))return;
  e.preventDefault();
  if(e.key.startsWith('Arrow')){
    state.angle+=(e.key==='ArrowLeft'?-1:1)*.21;state.speed=0;dirty=true;
  }else if(!e.repeat){
    if(e.key==='Enter')twinkle();
    else if(e.key==='Escape'&&cameraActive)stopVision();
    else if(e.key===' ')flip('spread');
    else if(Number(e.key)>0)fxButtons[Number(e.key)-1].click();
    else if(e.key.toLowerCase()==='r')resetScene();
    else if(e.key.toLowerCase()==='g')unwrap();
  }
});
function aim(i,x,y,power,r){
  const h=attractors[i];
  h.x=x;h.y=y;h.power=power;h.r=r;
}
function fingerPaint(c){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<2;i++){
    const field=fields[i], trace=attractors[i].trace;
    const col=i?'#91ebff':themes[state.theme].trail;
    if(field[3]>.05){
      const [x,y,r,w]=field;
      if(!trace.length||Math.hypot(x-trace[trace.length-1].x,y-trace[trace.length-1].y)>1)
        trace.push({x,y,t:state.time});
      c.globalAlpha=Math.min(1,w*2);
      flareStar(c,x,y,14,col,.93);
      for(let j=0;j<2;j++){
        let a=state.time*(j?-2:2)+i;
        c.beginPath();c.arc(x,y,(15+7*j)*(.78+w*.42),a,a+4.9);
        c.lineWidth=1.5;c.strokeStyle=col+'bd';c.stroke();
      }
    }
    while(trace.length&&state.time-trace[0].t>1.25)trace.shift();
    c.lineCap='round';
    for(let j=1;j<trace.length;j++){
      const a=trace[j-1],b=trace[j],age=state.time-b.t;
      if(b.t-a.t>.14||Math.hypot(a.x-b.x,a.y-b.y)>W*.28)continue;
      let k=1-age/1.25;
      c.strokeStyle=col;c.globalAlpha=k*.76;c.lineWidth=4*k+.1;
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
      glint(c,b.x+Math.sin(j*47)*age*24,b.y+age*32,2+3*k,col,age);
    }
  }
  c.restore();
}
