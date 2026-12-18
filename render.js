const goal=Array.from({length:48},(_,i)=>Math.floor(i/8)+1);
function turn(state,m){
 const out=[];
 moves[m].forEach((to,i)=>out[to]=state[i]);
 return out;
}
const colors=['#fffaf1','#1cba87','#f24948','#3181ee','#aa69eb','#ffcc35'];
const $=id=>document.getElementById(id);
let state=goal.slice(),yaw=-.62,pitch=.47,flat=false,motion=null;
const canvas=$('scene'),ctx=canvas.getContext('2d');
function render(){
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio,2);
 canvas.width=w*ratio;canvas.height=h*ratio;
 ctx.setTransform(ratio,0,0,ratio,w*ratio/2,h*ratio/2);
 const size=Math.min(w/5.65,h/5.4);
 const axis=motion?normals[faces.indexOf(motion.m[0])]:null;
 const project=v=>rot(rot(v,Y,yaw),X,pitch);
 const polygons=[];
 for(const a of stickers){
  const color=colors[a.id<0?a.f:state[a.id]-1];
  if(flat){
   const [x,y]=[[3,0],[0,3],[3,3],[6,3],[9,3],[3,6]][a.f];
   const q=Math.min(w/13.5,h/10.5);
   ctx.beginPath();ctx.roundRect((x+a.i%3-6)*q+1,(y+Math.floor(a.i/3)-4.5)*q+1,q-2,q-2,3);
   ctx.fillStyle=color;ctx.fill();continue;
  }
  const moving=axis&&dot(a.p,axis)===1;
  const transform=v=>project(moving?rot(v,axis,motion.angle):v);
  const normal=transform(a.n);
  if(normal[2]<.00001)continue;
  let c=add(a.p,mul(a.n,.5));
  let pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([r,d])=>transform(add(c,add(mul(a.right,.499*r),mul(a.down,.499*d)))));
  polygons.push({pts,color,depth:transform(c)[2],shade:.10*(1-normal[1])});
 }
 polygons.sort((a,b)=>a.depth-b.depth);
 for(const {pts,color,shade} of polygons){
  ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x*size,-y*size));ctx.closePath();
  ctx.lineWidth=size*.087;ctx.lineJoin='round';ctx.strokeStyle='#101824';ctx.fillStyle=color;
  ctx.fill();ctx.fillStyle='rgba(10,18,38,'+shade+')';ctx.fill();ctx.stroke();
 }
}
let grab;
canvas.onpointerdown=e=>{if(flat)return;canvas.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{if(grab){yaw=grab[2]+(e.clientX-grab[0])*.012;pitch=Math.max(-1.55,Math.min(1.55,grab[3]+(e.clientY-grab[1])*.012));render()}};
canvas.onlostpointercapture=()=>grab=null;
new ResizeObserver(render).observe(canvas);
function animate(m,ms){
 return new Promise(resolve=>{
  let start=performance.now();
  function frame(t){
   const p=Math.min(1,Math.max(0,(t-start)/ms));
   motion={m,angle:(m.length===1?1:-1)*Math.PI/2*p*p*(3-2*p)};
   if(p<1){render();requestAnimationFrame(frame)}
   else{state=turn(state,m);motion=null;render();resolve()}
  }
  requestAnimationFrame(frame)
 })
}
