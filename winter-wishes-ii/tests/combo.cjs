const fs=require('fs'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const source=read('gesture-tests.cjs');
const hand=Function(source.slice(source.indexOf('const poses='),source.indexOf('let n=0;'))+';return hand')();
const tracker=read('../src/gestures.js'),controls=read('../src/controls.js'),cam=read('../src/camera.js');
let time=10;
let factory=Function(`
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a)),W=1440,H=900,TAU=2*Math.PI;
const $=()=>({getContext(){},addEventListener(){},querySelector(){return {}}});
const document={querySelectorAll:()=>[],querySelector:()=>({})};
const root={classList:{toggle(){}}},state={target:0,zoom:1,angle:0,time:20};
const pressed=()=>{},toast=()=>{},attractors=[{},{}],focused=false;
function aim(i,x,y,power,r){Object.assign(attractors[i],{x,y,power,r})}
let surge=0,nextComet=0,nextRocket=0,enabled={orbit:false,aurora:false,flare:false,heart:false,meteor:false};
`+tracker+controls.slice(0,controls.indexOf('for(const b of fxButtons')).replace('const spreadButton=fxButtons[0]','const spreadButton=$()')+cam.slice(0,cam.indexOf('function paintBones'))+cam.slice(cam.indexOf('function updateActions'),cam.indexOf('const poseLabels'))+`
return {apply:(hands,t)=>updateActions(tracker.update(hands,t,4/3),t),enabled,attractors,state};`);
let R=factory();
const push=(poses,n=20)=>{for(let i=0;i<n;i++){R.apply(poses.map((k,j)=>hand(k,.26+.48*j)),time);time+=48}};
push(['peace','three']);assert.ok(R.enabled.orbit&&R.enabled.aurora);
push(['palm','four']);assert.equal(R.state.target,1);assert.ok(R.enabled.flare);
push(['love','rock']);assert.ok(Object.values(R.enabled).every(Boolean));push(['love','rock'],90);assert.ok(Object.values(R.enabled).every(Boolean));
push(['fist','point']);assert.ok(R.attractors[1].power>0);assert.equal(R.state.target,0);
push(['pinch','point']);assert.ok(R.attractors[0].power>.85);
push(['fist','fist']);for(let i=0;i<10;i++){R.apply([hand('fist',.26-.01*i),hand('fist',.74+.016*i)],time);time+=48}
assert.ok(R.state.zoomTo>1.1);
push(['peace','three']);assert.ok(!R.enabled.orbit&&!R.enabled.aurora&&R.enabled.heart);
assert.equal(R.state.target,0);console.log('Combined gesture effects OK',R.enabled,R.state);
