// The detector is created only after the user chooses camera control. Only
// landmarks come back from the private worker, never a recorded image.
const tracker=new HandTracker();
const video=$('video'), bones=$('bones').getContext('2d'),sensor=$('sensor');
let cameraActive=false, session=0, cameraStream=null, detector=null;
let lastImage=-1,lastSent=-100,lastSeen=0,doubleGrip=false,grip=null,handState=[];
const gates=new Map(),lastTriggers=new Map();
const links=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]];
const setText=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
function paintBones(hands){
  bones.clearRect(0,0,360,270);
  for(let i=0;i<hands.length;i++){
    const h=hands[i],p=h.points,col=i?'#87eeff':'#ffdc88';
    bones.strokeStyle=col;bones.lineWidth=3.3;bones.lineJoin='round';
    for(const line of links){
      bones.beginPath();
      for(const k of line)bones.lineTo(p[k].x*360,p[k].y*270);
      bones.stroke();
    }
    for(const point of p)ellipse(bones,point.x*360,point.y*270,4,4,'#ffffff');
    const a=gates.get(h.id);
    if(a&&a.since&&!a.used&&trigger[a.pose]){
      bones.beginPath();bones.arc(h.cx*360,h.cy*270,20,-Math.PI/2,-Math.PI/2+TAU*clamp((lastSeen-a.since)/265,0,1));
      bones.strokeStyle='#ffffff';bones.stroke();
    }
  }
}
function updateActions(hands,ms){
  const fresh=hands.filter(h=>!h.stale);
  for(const [id,g] of gates)if(ms-g.last>340)gates.delete(id);
  let count=0,spread=0;
  for(const h of fresh){
    let gate=gates.get(h.id);
    if(!gate){gate={pose:'',since:ms,used:false};gates.set(h.id,gate)}
    gate.last=ms;
    if(gate.pose!==h.pose){
      gate.pose=h.pose;gate.since=ms;gate.used=false;
    }
    const effect=trigger[h.pose];
    if(effect&&!gate.used&&ms-gate.since>=265){
      gate.used=true;
      // Reject retriggers from short dropouts, including a change in hand ID.
      if(ms-(lastTriggers.get(effect)??-10000)>950){
        flip(effect,true);lastTriggers.set(effect,ms);
      }
    }
    if(h.pose==='palm'||h.pose==='fist'){
      // Debounced poses lag the fingertips. A transient half-open reading while
      // switching to a V sign must never leave a partially dispersed tree.
      spread+=h.pose==='palm'?1:0;
      count++;
    }
  }
  if(count)setSpread(spread/count);
  doubleGrip=fresh.length===2&&fresh.every(h=>h.pose==='fist');
  if(doubleGrip){
    let d=Math.abs(fresh[0].cx-fresh[1].cx);
    let mid=(fresh[0].cx+fresh[1].cx)*.5;
    if(!grip)grip={d,mid,angle:state.angle,zoom:state.zoom};
    state.angle=grip.angle+(mid-grip.mid)*TAU;
    state.zoomTo=clamp(grip.zoom+(d-grip.d)*1.42,.62,1.23);
  }else grip=null;
  for(let i=0;i<2;i++){
    const h=hands[i],at=attractors[i];
    if(!h){at.power=0;continue}
    const pinching=h.pose==='pinch';
    if(pinching||h.pose==='point'){
      const x=pinching?(h.x+h.points[4].x)*.5:h.x,y=pinching?(h.y+h.points[4].y)*.5:h.y;
      const r=Math.min(W,H)*clamp(.13+h.size*.52,.15,.31);
      aim(i,W*clamp((x-.5)*1.23+.5,.01,.99),H*clamp((y-.5)*1.18+.5,.01,.99),pinching?.65+.38*h.pinch:.39,pinching?r:r*.63);
    }else at.power=0;
  }
}
const poseLabels=Array.from(document.querySelectorAll('[data-pose]'));
function updateLabels(){
  for(const el of poseLabels)el.classList.toggle('seen',handState.some(h=>h.pose===el.dataset.pose));
}
function visionResult(hands,ms){
  lastSeen=performance.now();
  handState=tracker.update(hands,ms,video.videoWidth/video.videoHeight);
  if(!document.querySelector('dialog[open]'))updateActions(handState,lastSeen);
  else {for(const h of attractors)h.power=0}
  if(!sensor.hidden){paintBones(handState);updateLabels()}
  const caption=doubleGrip?'双拳 · 缩放旋转':handState.map(h=>poseNames[h.pose]).join('  +  ')||'请将手放入画面';
  setText('readout',caption);
  if(sensor.hidden)setText('unfold',handState.length?caption:'手势面板');
}
function tickVision(now,dt){
  if(cameraActive&&detector&&video.readyState>=2&&now-lastSent>33&&video.currentTime!==lastImage){
    if(detector.send(video,now)){lastImage=video.currentTime;lastSent=now}
  }
  if(cameraActive&&now-lastSeen>420&&handState.length){
    handState=[];grip=null;doubleGrip=false;paintBones([]);updateLabels();
    for(const h of attractors)h.power=0;
    setText('readout','请将手放入画面');
  }
  if(drag&&!drag.moved&&now-drag.start>260){
    drag.pull=true;aim(0,drag.x,drag.y,1,Math.min(W,H)*.25);
  }
  for(let i=0;i<2;i++){
    const h=attractors[i],out=fields[i];
    const alpha=1-Math.exp(-dt*24);
    if(out[3]<.008&&h.power){out[0]=h.x;out[1]=h.y;out[2]=h.r}
    out[0]+=(h.x-out[0])*alpha;out[1]+=(h.y-out[1])*alpha;
    out[2]+=(h.r-out[2])*alpha;
    out[3]+=(h.power-out[3])*(1-Math.exp(-dt*13));
    if(out[3]<.002)out[3]=0;
  }
}
function folds(hidden){
  sensor.hidden=hidden;$('unfold').hidden=!hidden;
}
$('fold').onclick=()=>folds(true);
$('unfold').onclick=()=>folds(false);
$('peek').onclick=()=>{
  const visible=sensor.classList.toggle('see');
  pressed($('peek'),visible);label($('peek'),visible?'隐藏相机画面':'显示相机画面');
};
function stopVision(){
  session++;cameraActive=false;root.classList.remove('sensing');
  detector?.close();detector=null;
  if(cameraStream)cameraStream.getTracks().forEach(t=>t.stop());
  cameraStream=null;video.srcObject=null;
  gates.clear();lastTriggers.clear();tracker.reset();handState=[];grip=null;doubleGrip=false;
  for(const h of attractors){h.power=0;h.trace.length=0}
  paintBones([]);updateLabels();sensor.classList.remove('see');
  pressed($('peek'),false);label($('peek'),'显示相机画面');
  sensor.hidden=$('stop').hidden=$('unfold').hidden=true;
  $('start').querySelector('span').textContent='开启手势';
  setFocus(false);setSpread(0);state.zoomTo=1;
}
function visionError(err){
  stopVision();
  const messages={
    NotAllowedError:'尚未获得摄像头权限。请在浏览器中允许此页面使用摄像头，然后重新开启。若文件预览窗口不支持授权，请用 Edge 或 Chrome 直接打开 HTML。',
    SecurityError:'当前环境限制相机访问，请用 Edge 或 Chrome 直接打开本地 HTML。',
    NotFoundError:'未检测到摄像头。连接摄像头后可以重新开启。',
    NotReadableError:'无法读取摄像头。请先关闭其他正在使用摄像头的应用，然后重试。',
    AbortError:'相机连接已中断，请重新开启。'
  };
  setText('problemText',messages[err?.name]||('本地识别未能启动。'+(err?.message||'请用新版 Edge 或 Chrome 打开后重试。')));
  if(!$('problem').open)$('problem').showModal();
}
async function startVision(){
  if(cameraActive){setFocus(true);return}
  const current=++session;cameraActive=true;root.classList.add('sensing');
  setFocus(true);$('stop').hidden=false;folds(false);
  setText('readout','等待相机授权');
  $('start').querySelector('span').textContent='沉浸模式';
  lastImage=-1;lastSent=-100;
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error('请用新版 Edge 或 Chrome 直接打开本地 HTML，或使用 HTTPS 页面。');
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false});
    if(current!==session){stream.getTracks().forEach(t=>t.stop());return}
    cameraStream=stream;
    stream.getVideoTracks()[0].onended=()=>{if(current===session)visionError({name:'AbortError'})};
    video.srcObject=stream;await video.play();
    if(current!==session)return;
    setText('readout','正在加载手部模型');
    const engine=await createVision(visionResult,e=>{if(current===session)visionError(e)});
    if(current!==session){engine.close();return}
    detector=engine;setText('readout','请将手放入画面');
    toast('张掌散开，握拳聚拢');
  }catch(err){if(current===session)visionError(err)}
}
$('start').onclick=startVision;
$('stop').onclick=stopVision;
$('guideBtn').onclick=$('miniGuide').onclick=()=>{
  $('try').querySelector('span').textContent=cameraActive?'继续体验':'开启手势';
  $('guide').showModal();
};
$('try').onclick=()=>{$('guide').close();startVision()};
$('manual').onclick=()=>$('problem').close();
$('retry').onclick=()=>{$('problem').close();startVision()};
addEventListener('pagehide',()=>{if(cameraActive)stopVision()});
showWish();snow(state.snow,false);resize();animationId=requestAnimationFrame(runFrame);
