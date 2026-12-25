const assert=require('node:assert/strict');
const fs=require('node:fs');
const HandTracker=Function(fs.readFileSync(__dirname+'/../src/gestures.js','utf8')+';return HandTracker')();
const poses={
 palm:'11111',fist:'00000',point:'01000',peace:'01100',three:'01110',threeB:'11100',
 four:'01111',rock:'01001',love:'11001',pinch:'00111',pinchB:'00000',unknown:'00001'
};
let random=9002;
function noise(){return ((random=(Math.imul(1664525,random)+1013904223)>>>0)/4294967296)-.5}
function hand(pose,x=.5,rot=0,aspect=4/3,mirror=1,w=.145,tilt=0,jitter=0){
  const flags=poses[pose].split('').map(Number);
  const arr=[[0,1.12,0],[-.32,.86,-.05],[-.55,.66,-.11]];
  if(flags[0])arr.push([-.83,.42,-.11],[-1.12,.23,-.1]);
  else arr.push([-.35,.39,-.2],[-.06,.26,-.25]);
  for(let i=0;i<4;i++){
    const ox=(i-1.48)*.33,oy=[0,-.08,-.01,.07][i];
    arr.push([ox,oy,0]);
    if(flags[i+1]){
      const length=[1,1.06,1,.75][i],splay=[-.17,0,.18,.32][i];
      for(const seg of [.47,.82,1.12])arr.push([ox+seg*splay,oy-seg*length,-.05*seg]);
    }else{
      arr.push([ox,oy-.13,-.44],[ox,oy+.15,-.53],[ox,oy+.35,-.29]);
    }
  }
  if(pose.startsWith('pinch')){
    arr[3]=[-.79,.07,-.36];arr[4]=[-.71,-.21,-.48];
    arr[6]=[-.51,-.4,-.31];arr[7]=[-.59,-.46,-.57];arr[8]=[-.68,-.23,-.49];
  }
  return arr.map(([a,b,c])=>{
    const f=(a*Math.cos(tilt)-c*Math.sin(tilt))*mirror;
    const g=c*Math.cos(tilt)+a*Math.sin(tilt);
    return {x:x+w*(f*Math.cos(rot)-b*Math.sin(rot)+jitter*noise()),y:.5+w*aspect*(b*Math.cos(rot)+f*Math.sin(rot)+jitter*noise()),z:w*(g+jitter*noise())}
  });
}
let n=0;
for(const pose of Object.keys(poses))for(const mirror of [1,-1])for(const aspect of [4/3,16/9,.5625])for(const rot of [0,1.2,Math.PI,4.5])for(const tilt of [-.53,0,.53]){
  const tracker=new HandTracker();
  let h;
  for(let t=0;t<=380;t+=40){
    [h]=tracker.update([hand(pose,.41,rot,aspect,mirror,.11,tilt,.011)],t,aspect);
    assert.equal(h.id,1);
    assert.ok(h.pinch>=0&&h.pinch<=1&&h.open>=0&&h.open<=1);
    if(pose==='palm')assert.ok(h.open>.92);
    if(pose==='fist')assert.ok(h.open<.2);
    if(pose==='pinch')assert.ok(h.pinch>.98);
    if(t>140)assert.equal(h.pose,pose.replace('B',''),JSON.stringify({n,mirror,rot,tilt,aspect,pose,got:h.pose,f:h.fingers}));
  }
  n++;
}
const t=new HandTracker();
for(let i=0;i<=28;i++){
  const x=.16+.024*i;
  const hands=[hand('palm',x),hand('point',1-x,0,4/3,-1)];
  const result=t.update(i%2?hands.reverse():hands,i*40);
  assert.equal(result.length,2);assert.equal(result[0].id,1);assert.equal(result[1].id,2);
  assert.ok(Math.abs(result[0].cx-(1-x))<.03);
  if(i>2){assert.equal(result[0].pose,'palm');assert.equal(result[1].pose,'point')}
}
const old=t.update([],1160);assert.ok(old.length===2&&old.every(a=>a.stale));
assert.equal(t.update([],1240).length,0);
assert.equal(t.update([hand('palm',.9)],1280)[0].id,1);
assert.equal(t.update([hand('point',.9)],1320)[0].pose,'palm');
assert.equal(t.update([hand('palm',.9)],1360)[0].pose,'palm');
assert.equal(t.update([hand('fist',.9)],1400)[0].pose,'palm');
assert.equal(t.update([hand('fist',.9)],1440)[0].pose,'palm');
assert.equal(t.update([hand('fist',.9)],1480)[0].pose,'fist');
assert.equal(t.update([hand('palm',.5)],3000)[0].id,3);
t.reset();
const pm=hand('palm');
assert.equal(t.update([pm],0)[0].x,1-pm[8].x);
assert.equal(t.update([],500).length,0);
assert.equal(t.update([[{x:0,y:0}]],600).length,0);
for(const fps of [4,6,15,24,30,60]){
  const low=new HandTracker();
  let value;
  for(let j=0;j<=Math.max(2,Math.ceil(.14*fps));j++)[value]=low.update([hand('peace')],1000*j/fps);
  assert.equal(value.pose,'peace');
}
console.log(n,'pose configurations checked, mirrored tracking, hand crossings, dropout, switch debounce, reset passed.');
