// One immutable buffer, one draw call. Effects share a continuous phase and are
// evaluated from the reference positions, so a gesture never destroys the tree.
const vertexSource=`
precision highp float;
attribute vec4 pos, look, orbit;
uniform vec2 viewport, origin;
uniform vec4 motion, visual;
uniform vec4 handA, handB;
uniform vec3 green, gold, red;
uniform float pulse, density;
varying vec3 rgb;
varying float mode;
const float TAU=6.2831853;
vec2 force(vec2 point, vec4 hand, float seed){
  vec2 d=hand.xy-point;
  float k=dot(d,d)/max(1.,hand.z*hand.z);
  if(k>6. || hand.w<.001)return vec2(0.);
  float w=hand.w*exp(-k*.64);
  return w*(d*(1.+.28*seed)+vec2(-d.y,d.x)*(.65+.33*seed));
}
void main(){
  float time=motion.x, angle=motion.y, scatter=motion.z, s=motion.w;
  float seed=look.z, type=pos.w, tone=look.w;
  float twinkle=sin(seed*213.+time*(1.4+seed*1.8));
  float strength=look.y*(.90+.22*twinkle);
  float sz=look.x;
  vec3 local=pos.xyz;
  if(type==8.){
    local.y+=sin(seed*90.+time*.69)*13.;
    angle+=time*(.18+seed*.16);
  }
  float co=cos(angle),si=sin(angle);
  vec2 p=vec2(local.x*co+local.z*si,local.y);
  float z=local.z*co-local.x*si;
  float depth=clamp(.5+z/(39.+p.y*.91),0.,1.);
  float perspective=1./(1.-z/2900.);
  p=(p-vec2(0.,285.))*perspective+vec2(0.,285.);
  float flick=pow(max(.0,twinkle),10.);
  float wave=clamp(1.-abs(pulse*495.-p.y)/119.,0.,1.);
  vec3 c=gold;
  mode=0.;
  if(type==0.){
    c=mix(green,vec3(.67,1.,.88),tone*tone*.43);
    if(tone>.93)c=mix(green,gold,.67);
    strength*=(.32+.86*depth)*(.9+1.16*flick);
    sz*=.84+.34*depth+.29*flick;
  }else if(type==1.||type==2.){
    c=mix(gold,vec3(1.,.98,.86),tone*tone*.6);
    strength*=.25+1.0*depth;
    if(type==2.){mode=1.;sz*=1.34;}
  }else if(type==3.||type==4.){
    c=mix(type==3.?gold:red,vec3(1.,.97,.85),tone);
    strength*=(.26+.91*depth);
  }else if(type==5.||type==6.){
    c=type==5.?gold:red;
    strength*=.4*depth;
    mode=2.;
  }else if(type==7.){
    c=mix(gold,vec3(1.,.95,.82),.64);
    strength*=depth*(.48+flick*.94);
    mode=3.;
  }else if(type==8.){
    c=mix(gold,green,tone*.66);
    strength*=.46+flick;
  }else{
    p=pos.xy;
    c=mix(gold,vec3(1.,.9,.5),tone*.54);
    strength*=1.15+.54*flick;sz*=1.16;
  }
  vec2 xy=origin+p*s;
  strength*=1.+wave*1.62;
  sz*=s*perspective;
  if(scatter>.0001){
    // Six luminous spiral arms with independent star inclinations.
    float a=floor(orbit.x*4./TAU)*(TAU/4.)+orbit.y*5.32+orbit.z*(.15+orbit.w*.48)+time*(.16+.13*(1.-orbit.y));
    float d=orbit.y*(.76+.16*orbit.w);
    vec2 field=vec2(sin(a)*d,cos(a)*d*.64+orbit.z*.044);
    field.y+=field.x*(-.23+.12*sin(time*.33));
    field+=.014*vec2(sin(time*1.5+seed*300.),cos(time*.9+orbit.w*300.));
    vec2 space=vec2(viewport.x*.52,viewport.y*.486)+field*vec2(viewport.x*.68,viewport.y*.83);
    float u=smoothstep(0.,1.,scatter*(1.1+seed*.19)-seed*.19);
    vec2 offset=xy-origin-vec2(0.,315.*s);
    float spin=sin(u*3.14159)*(1.4+seed*.74);
    xy=mix(xy,space,u)+.62*(mat2(cos(spin)-1.,sin(spin),-sin(spin),cos(spin)-1.)*offset);
    c=mix(c,mix(vec3(.19,.27,1.),vec3(1.,.4,.22),seed),u*.41);
    sz=mix(sz,min(sz*(1.06+orbit.w*.45),(2.+5.*orbit.w*orbit.w)*max(s,.8)),u*.93);
    strength=mix(strength,(.32+.56*seed+flick*.5)*(.53+orbit.w*.55),u);
  }
  if(handA.w>0.)xy+=force(xy,handA,seed);
  if(handB.w>0.)xy+=force(xy,handB,seed);
  gl_Position=vec4(xy/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  float pixels=sz*visual.x;
  gl_PointSize=clamp(pixels,1.35,108.);
  rgb=c*strength*min(1.,pixels*.76)*visual.y*density;
}`;
const fragmentSource=`
precision mediump float;
varying vec3 rgb;
varying float mode;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  if(d>1.)discard;
  float v=0.;
  vec3 sun=vec3(0.);
  if(mode<.5){
    v=(1.-smoothstep(.03,1.,d))*.74;
  }else if(mode<1.5){
    v=.18*exp(-4.3*d)+.64*exp(-22.*d);
    sun=vec3(.64,.54,.37)*exp(-135.*d);
  }else if(mode<2.5){
    v=exp(-5.8*d);
  }else{
    vec2 f=abs(p);
    v=pow(max(0.,1.-min(f.x,f.y)*15.),2.)*pow(1.-d,3.);
    v+=.27*exp(-8.*d);
  }
  gl_FragColor=vec4(rgb*v+sun*rgb.r,1.);
}`;

const themes=[
 {name:'鎏金',green:[.035,.87,.56],gold:[1,.51,.088],red:[1,.034,.065],halo:'#ffc959',trail:'#ffdd8e'},
 {name:'冰晶',green:[.09,.54,1],gold:[.38,.95,1],red:[.63,.28,1],halo:'#abefff',trail:'#b2f8ff'},
 {name:'绯樱',green:[.48,.13,.94],gold:[1,.32,.51],red:[1,.69,.22],halo:'#ff739d',trail:'#ffc2f9'}
];
function buildGPU(canvas,buffer){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
  if(!gl)return null;
  function shader(src,type){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog=gl.createProgram();
  gl.attachShader(prog,shader(vertexSource,gl.VERTEX_SHADER));
  gl.attachShader(prog,shader(fragmentSource,gl.FRAGMENT_SHADER));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.STATIC_DRAW);
  ['pos','look','orbit'].forEach((n,i)=>{
    const a=gl.getAttribLocation(prog,n);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,48,16*i);
  });
  const u={};
  for(const n of ['viewport','origin','motion','visual','handA','handB','green','gold','red','pulse','density'])u[n]=gl.getUniformLocation(prog,n);
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,1);
  return function render(x,y,s,detail){
    const theme=themes[state.theme];
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.viewport,W,H);gl.uniform2f(u.origin,x,y);
    gl.uniform4f(u.motion,state.time,state.angle,state.spread,s);
    gl.uniform4f(u.visual,canvas.width/W,state.light,0,0);
    gl.uniform4fv(u.handA,fields[0]);gl.uniform4fv(u.handB,fields[1]);
    gl.uniform3fv(u.green,theme.green);gl.uniform3fv(u.gold,theme.gold);gl.uniform3fv(u.red,theme.red);
    gl.uniform1f(u.pulse,state.time-surge);
    gl.uniform1f(u.density,1/Math.sqrt(detail));
    gl.drawArrays(gl.POINTS,0,Math.floor(buffer.length*detail/12));
  };
}
