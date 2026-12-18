importScripts("moves.js");
const solved=Array.from({length:48},(_,i)=>1+Math.floor(i/8)).join("");
const keys=Object.keys(moves);
const permutations=keys.map(m=>moves[m].map((_,i)=>moves[m].indexOf(i)));
function transform(s,i){
 const p=permutations[i];let out="";
 for(let k=0;k<48;k++)out+=s[p[k]];
 return out;
}
function solve(input){
 const start=performance.now();
 const seen=[new Map([[input,""]]),new Map([[solved,""]])],queue=[[input],[solved]];
 const report=(depth,answer)=>postMessage({depth,states:seen.map(m=>m.size),time:performance.now()-start,answer});
 if(input===solved)return report(0,[]);
 // Each frontier grows by one complete layer. The first intersection
 // is optimal because every smaller combined depth has been exhausted.
 for(let d=1;d<=10;d++){
  const side=(d-1)%2,other=1-side,next=[];
  for(const s of queue[side]){
   const path=seen[side].get(s);
   for(let i=0;i<12;i++){
    if((i^1)===path.charCodeAt(path.length-1))continue;
    const t=transform(s,i);
    if(seen[side].has(t))continue;
    seen[side].set(t,path+String.fromCharCode(i));
    if(seen[other].has(t)){
     const a=Array.from(seen[0].get(t),x=>keys[x.charCodeAt(0)]);
     const b=Array.from(seen[1].get(t),x=>keys[x.charCodeAt(0)^1]).reverse();
     return report(d,a.concat(b));
    }
    next.push(t);
   }
  }
  queue[side]=next;report(d);
 }
 seen.forEach(m=>m.clear());queue.length=0;longer(input,start);
}
importScripts('phases.js?v=4');
onmessage=e=>solve(e.data);
