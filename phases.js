// Two-phase search. All cubie transitions are derived from the project matrices.
importScripts('geometry.js');
const groups=new Map();
for(const a of stickers)if(a.id>=0){
 const k=a.p.join();
 if(!groups.has(k))groups.set(k,[]);
 groups.get(k).push(a);
}
const corners=[],edges=[];
for(const g of groups.values()){
 const weight=a=>2*Math.abs(a.n[1])+Math.abs(a.n[2]);
 g.sort((a,b)=>weight(b)-weight(a));
 if(g.length===3&&dot(cross(g[0].n,g[1].n),g[2].n)<0)g.push(g.splice(1,1)[0]);
 (g.length===3?corners:edges).push(g);
}
edges.sort((a,b)=>Math.abs(b[0].n[1])-Math.abs(a[0].n[1]));
function pieces(s,slots){
 const p=[],o=[];
 for(const slot of slots){
  const c=slot.map(x=>+s[x.id]-1);
  const i=slots.findIndex(g=>g.every(x=>c.includes(x.f)));
  if(i<0)throw Error('Invalid piece');
  p.push(i);o.push(c.indexOf(slots[i][0].f))
 }
 return {p,o}
}
const rotations=[];
for(let i=0;i<12;i+=2){
 for(const path of [[i],[i+1],[i,i]]){
  const s=path.reduce(transform,solved);
  rotations.push({path,face:i/2,c:pieces(s,corners),e:pieces(s,edges)})
 }
}
const restricted=rotations.filter(r=>r.face===0||r.face===5||r.path.length===2);
function pack(a){let n=0;for(let i=0;i<a.length;i++)n=n*8+a[i];return n}
// Number every reachable coordinate, starting at its goal (index 0).
function table(init,actions,key,offset=0,mod=0){
 const rows=[init],map=new Map([[pack(init),0]]),out=[];
 for(let i=0;i<rows.length;i++){
  const a=rows[i];
  for(const r of actions){
   const {p,o}=r[key],b=[];
   for(let j=0;j<a.length;j++){
    const v=a[p[j+offset]-offset];
    b.push(mod?(v+o[j])%mod:v);
   }
   const k=pack(b);
   if(!map.has(k)){map.set(k,rows.length);rows.push(b)}
   out.push(map.get(k));
  }
 }
 return {next:Uint16Array.from(out),size:rows.length,id:a=>map.get(pack(a))}
}
// Exact distances on projections are lower bounds for the full state.
function distance(a,b,count){
 const size=a.size*b.size,dist=new Uint8Array(size).fill(255),q=new Uint32Array(size);
 dist[0]=0;let tail=1;
 for(let h=0;h<tail;h++){
  const v=q[h],x=Math.floor(v/b.size)*count,y=v%b.size*count;
  for(let i=0;i<count;i++){
   const k=a.next[x+i]*b.size+b.next[y+i];
   if(dist[k]===255){dist[k]=dist[v]+1;q[tail++]=k}
  }
 }
 return dist
}
function phase(s,second,notify){
 const c=pieces(s,corners),e=pieces(s,edges),actions=second?restricted:rotations,n=actions.length;
 const ordered=Array.from({length:8},(_,i)=>i);
 const A=second?table(ordered,actions,'c'):table(Array(8).fill(0),actions,'c',0,3);
 const B=second?table(ordered,actions,'e'):table(Array(12).fill(0),actions,'e',0,2);
 const C=second?table([0,1,2,3],actions,'e',8):table(ordered.map(()=>0).concat([1,1,1,1]),actions,'e');
 const a=A.id(second?c.p:c.o),b=B.id(second?e.p.slice(0,8):e.o),z=C.id(second?e.p.slice(8).map(x=>x-8):e.p.map(x=>+(x>=8)));
 if([a,b,z].includes(undefined))throw Error('Invalid coordinate');
 const ac=distance(A,C,n),bc=distance(B,C,n),path=[];
 const opposite=[5,3,4,1,2,0];
 let nodes=0;
 function visit(x,y,w,left,last){
  nodes++;
  if(ac[x*C.size+w]>left||bc[y*C.size+w]>left)return false;
  if(!left)return x===0&&y===0&&w===0;
  for(let i=0;i<n;i++){
   const f=actions[i].face;
   if(f===last||opposite[f]===last&&f<last)continue;
   if(visit(A.next[x*n+i],B.next[y*n+i],C.next[w*n+i],left-1,f)){
    path.push(actions[i].path);return true
   }
  }
  return false
 }
 for(let d=Math.max(ac[a*C.size+z],bc[b*C.size+z]);d<=20;d++){
  const ok=visit(a,b,z,d,-1);notify(d,nodes);
  if(ok)return path.reverse().flat()
 }
 throw Error('Depth exceeded')
}
function longer(input,start){
 const counts=[0,0];let depth=0;
 const send=(phase,answer)=>postMessage({phase,depth,states:counts.slice(),time:performance.now()-start,answer});
 const run=(s,i)=>phase(s,i,(d,n)=>{depth=d;counts[i]=n;send(i+1)});
 send(1);
 const first=run(input,0),mid=first.reduce(transform,input);
 send(2);
 const second=run(mid,1),result=first.concat(second);
 if(result.reduce(transform,input)!==solved)throw Error('Verification failed');
 send(2,result.map(i=>keys[i]))
}
