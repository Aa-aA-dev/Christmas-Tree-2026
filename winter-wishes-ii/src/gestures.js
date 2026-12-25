// Two anonymous hand tracks. All public coordinates are mirrored like a selfie.
class HandTracker {
  constructor(){ this.reset() }
  reset(){ this.tracks=[];this.nextId=1;this.lastTime=-Infinity }

  static metric(a,b,aspect,depth=.80){
    return Math.hypot(a.x-b.x,(a.y-b.y)/aspect,(a.z-b.z)*depth);
  }
  static palm(p){
    // Avoid the fingertips here so flexion doesn't move the palm anchor.
    let x=0,y=0,z=0;
    for(const i of [0,0,5,9,13,17]){x+=p[i].x;y+=p[i].y;z+=p[i].z}
    return {x:x/6,y:y/6,z:z/6};
  }
  static geometry(points,aspect){
    const d=(i,j)=>HandTracker.metric(points[i],points[j],aspect);
    const center=HandTracker.palm(points);
    // An edge-on hand has little projected width, so retain a length reference.
    const size=Math.max(.012,d(5,17),d(0,9)*.70);
    return {points,center,size};
  }

  // Globally associate the two possible permutations, including a missing hand.
  // Motion prediction and knuckle orientation reduce ID flips when hands cross.
  match(frames,now,aspect){
    const cost=frames.map(f=>this.tracks.map(t=>{
      const dt=Math.min(100,now-t.seen), w=.5*(f.size+t.raw.size);
      const dx=f.center.x-t.raw.center.x-t.vx*dt;
      const dy=f.center.y-t.raw.center.y-t.vy*dt;
      const pos=Math.hypot(dx,dy/aspect)/Math.max(.10,w);
      let shape=0;
      for(const i of [0,5,17]){
        const a=t.raw.points[i],b=f.points[i];
        const u=(a.x-t.raw.center.x)/t.raw.size-(b.x-f.center.x)/f.size;
        const v=(a.y-t.raw.center.y)/t.raw.size-(b.y-f.center.y)/f.size;
        shape+=Math.hypot(u,v/aspect);
      }
      return pos+.17*shape+.35*Math.abs(Math.log(f.size/t.raw.size))+(now-t.seen)/1200;
    }));
    const choices=cost.map(row=>[-1,...row.map((_,i)=>i)]);
    let best=[],min=Infinity;
    for(const a of choices[0]||[-1])for(const b of choices[1]||[-1]){
      if(a===b&&a>=0)continue;
      const c=(a<0?2.12:cost[0][a])+(b<0?2.12:cost[1][b]);
      if(c<min){best=[a,b];min=c}
    }
    return best.map(i=>this.tracks[i]);
  }

  static classify(frame,aspect,last){
    const {points:p,size,center}=frame;
    const sat=x=>Math.max(0,Math.min(1,x));
    const ramp=(x,a,b)=>sat((x-a)/(b-a));
    const d=(i,j)=>HandTracker.metric(p[i],p[j],aspect)/size;
    // Cosine between two bone vectors in width-normalized camera space.
    function alignment(a,b,c,e){
      const dx=(p[b].x-p[a].x)*(p[e].x-p[c].x);
      const dy=(p[b].y-p[a].y)*(p[e].y-p[c].y)/(aspect*aspect);
      const dz=(p[b].z-p[a].z)*(p[e].z-p[c].z)*.64;
      return (dx+dy+dz)/Math.max(.000001,d(a,b)*d(c,e)*size*size);
    }
    // Thumb abduction is measured across the palm, independent of rotation
    // and left/right handedness. A thumb tucked across the palm isn't extended.
    const lateral=alignment(17,5,5,4)*d(4,5);
    const abduction=.52*ramp(lateral,.04,.43)+.27*ramp(d(4,5),.42,.77)
                   +.21*ramp(HandTracker.metric(p[4],center,aspect)/size,.49,.87);
    const thumb=abduction*(.45+.55*ramp(alignment(2,3,3,4),.10,.78));
    const flex=[thumb];
    for(let i=5;i<=17;i+=4){
      const length=d(i,i+1)+d(i+1,i+2)+d(i+2,i+3);
      const straight=.6*ramp(alignment(i,i+1,i+1,i+2),.08,.79)
                    +.4*ramp(d(i,i+3)/Math.max(.001,length),.72,.958);
      const reach=ramp(d(0,i+3)-d(0,i+1),-.11,.28);
      const away=ramp(alignment(0,i,i,i+3),-.24,.26);
      flex.push((.43*straight+.41*reach+.16*away)*(.8+.2*straight));
    }
    // Lower exit thresholds prevent noisy landmarks from toggling effects.
    const fingers=flex.map((v,i)=>{
      const extended=last?.fingers[i];
      return i===0 ? v>(extended ? .53 : .70) : v>(extended ? .47 : .64);
    });
    const [T,I,M,R,L]=fingers;
    const open=sat((flex[1]+flex[2]+flex[3]+flex[4])*.25);
    // Projected separation matters more than z, the noisiest landmark channel.
    // A fist can also put the tips together, but it lacks a raised pinch.
    const gap=HandTracker.metric(p[4],p[8],aspect,.46)/size;
    const raised=d(0,8)>d(0,5)+.01||((M||R||L)&&d(0,8)>d(0,5)*.77);
    const pinch=raised?ramp(gap,.53,.105):0;
    const touching=raised&&gap<(last?.pose==='pinch' ? .34 : .238);
    let pose='unknown';
    if(touching)pose='pinch';
    else if(I&&M&&R&&L)pose=T?'palm':'four';
    else if(!I&&!M&&!R&&!L&&open<.33)pose='fist';
    else if(I&&!M&&!R&&!L)pose='point';
    else if(I&&M&&!R&&!L)pose=T?'three':'peace';
    else if(I&&M&&R&&!L)pose='three';
    else if(I&&!M&&!R&&L)pose=T?'love':'rock';
    return {pose,open,pinch,fingers};
  }

  read(t,f,now,aspect){
    const prev=t.value,dt=Math.max(1,now-t.seen),fresh=!prev||(dt>180&&t.missing);
    let smoothed=f;
    if(!fresh){
      const k=1-Math.exp(-dt/58);
      t.vx+=k*((f.center.x-t.raw.center.x)/dt-t.vx);
      t.vy+=k*((f.center.y-t.raw.center.y)/dt-t.vy);
      // Adaptive low-pass filter. At rest, suppress jitter. In motion, track
      // the index tip quickly enough to use it as a drawing cursor.
      const pts=f.points.map((p,i)=>{
        const q=prev.points[i];
        const speed=HandTracker.metric(p,q,aspect)/f.size*1000/dt;
        const alpha=1-Math.exp(-dt*(15+12*Math.min(9,speed)));
        return {x:q.x+(p.x-q.x)*alpha,y:q.y+(p.y-q.y)*alpha,z:q.z+(p.z-q.z)*alpha};
      });
      smoothed=HandTracker.geometry(pts,aspect);
    }else{
      t.vx=t.vy=0;t.pose='unknown';t.pending=null;
    }
    const info=HandTracker.classify(smoothed,aspect,fresh?null:prev);
    if(t.pending!==info.pose){
      t.pending=info.pose;t.since=now;t.count=1;
    }else t.count++;
    const delay=info.pose==='palm'||info.pose==='fist'?48:
      info.pose==='unknown'?115:info.pose==='pinch'||info.pose==='point'?68:98;
    if(t.count>=2&&now-t.since>=delay)t.pose=info.pose;
    const {points,center,size}=smoothed;
    const a=fresh?1:1-Math.exp(-dt/48);
    const mix=(old,val)=>fresh?val:old+(val-old)*a;
    t.value={id:t.id,pose:t.pose,x:points[8].x,y:points[8].y,cx:center.x,cy:center.y,
      size:mix(prev?.size,size),pinch:mix(prev?.pinch,info.pinch),open:mix(prev?.open,info.open),
      fingers:info.fingers,points,stale:false};
    t.raw=f;t.seen=now;t.missing=false;
    return t.value;
  }

  update(hands,now=performance.now(),aspect=4/3){
    if(now<this.lastTime)this.reset();
    this.lastTime=now;
    if(!(aspect>0&&Number.isFinite(aspect)))aspect=4/3;
    this.tracks=this.tracks.filter(t=>now-t.seen<340);
    const frames=[];
    for(const hand of hands||[]){
      if(hand?.length!==21||hand.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p?.y)))continue;
      const pts=hand.map(p=>({x:1-p.x,y:p.y,z:Number.isFinite(p.z)?p.z:0}));
      const f=HandTracker.geometry(pts,aspect);
      if(f.size>.013)frames.push(f);
      if(frames.length===2)break;
    }
    const pairs=this.match(frames,now,aspect);
    const out=frames.map((f,i)=>{
      let t=pairs[i];
      if(!t){t={id:this.nextId++,seen:now};this.tracks.push(t)}
      return this.read(t,f,now,aspect);
    });
    // Keep the cursor alive through short tracking dropouts only.
    this.tracks.sort((a,b)=>b.seen-a.seen);
    this.tracks.length=Math.min(2,this.tracks.length);
    for(const t of this.tracks)if(t.seen<now){
      t.missing=true;
      if(now-t.seen<=85&&out.length<2)out.push({...t.value,stale:true});
    }
    return out.sort((a,b)=>a.id-b.id);
  }
}
