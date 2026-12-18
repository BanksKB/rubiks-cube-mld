const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
function rot(v,n,t){return add(add(mul(v,Math.cos(t)),mul(cross(n,v),Math.sin(t))),mul(n,dot(n,v)*(1-Math.cos(t))))}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1], normals=[Y,mul(X,-1),Z,X,mul(Z,-1),mul(Y,-1)],faces="ULFRBD",stickers=[];
normals.forEach((n,f)=>{
 let right=[X,Z,X,mul(Z,-1),mul(X,-1),X][f],down=cross(right,n);
 for(let i=0;i<9;i++)stickers.push({n,right,down,p:add(n,add(mul(right,i%3-1),mul(down,Math.floor(i/3)-1))),f,i,id:i===4?-1:f*8+i-(i>4?1:0)})
});
