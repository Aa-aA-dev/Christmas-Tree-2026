// Reusable art for the tree. Spruce, glass and metal are drawn to small atlases once.
const TAU = Math.PI * 2;
const clamp = (n,a,b) => Math.min(b, Math.max(a,n));
function randomFrom(seed) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
}
function sheet(w,h,scale=1) {
  const el=document.createElement('canvas');
  el.width=Math.ceil(w*scale); el.height=Math.ceil(h*scale);
  const c=el.getContext('2d'); c.scale(scale,scale); return c;
}
function paint(gradient,colors) {
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
  return gradient;
}
function ellipse(c,x,y,w,h,fill,tilt=0) {
  c.fillStyle=fill;
  c.beginPath();c.ellipse(x,y,w,h,tilt,0,TAU);c.fill();
}
function halo(c,x,y,w,h,...colors) {
  c.save();c.translate(x,y); c.scale(w,h);
  c.fillStyle=paint(c.createRadialGradient(0,0,0,0,0,1),colors);
  c.fillRect(-1,-1,2,2);c.restore();
}
function path(c,p,fill,stroke,width=1) {
  const a=new Path2D(p);
  if(fill){c.fillStyle=fill;c.fill(a)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(a)}
}
function glint(c,x,y,s,fill,rot=0) {
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  path(c,'M0 -1 Q.04 -.06 .76 0 Q.04 .06 0 1 Q-.04 .06 -.76 0 Q-.04 -.06 0 -1Z',fill);
  c.restore();
}
