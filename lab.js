const names=Object.keys(moves),sides=['Gornja','Lijeva','Prednja','Desna','Stražnja','Donja'];
const fmt=x=>x.toLocaleString('hr-HR'),inv=m=>m.length===1?m+"'":m[0];
let initial,seq=[],solution=[],at=0,busy=false,playing=false,worker=null,found=false;
let activeMove=null,runId=0;
function showTurn(){
 const tip=$('tip');
 tip.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;min-height:36px;margin-bottom:10px;flex-wrap:wrap';
 if(!activeMove){
  tip.textContent=found&&at===solution.length?'✓ Kocka je složena':flat?'Raspored strana iz Tkintera':'Povuci za promjenu pogleda';
  return
 }
 const {m,label}=activeMove;
 const tag=document.createElement('b');
 tag.style.cssText='background:#ffcf54;color:#142138;font:700 19px monospace;border-radius:8px;padding:6px 12px';
 tag.textContent=m+' '+(m.length===1?'↺':'↻');
 tip.replaceChildren(tag,document.createTextNode(label+' · '+sides[faces.indexOf(m[0])]+' strana · 90°'));
}
function controls(){
 showTurn();
 $('mode').disabled=busy||playing;
 $('reset').disabled=busy||playing||!!worker;
 $('prev').disabled=busy||playing||!at;
 $('next').disabled=busy||playing||at>=solution.length;
 $('play').disabled=!solution.length||busy&&!playing;
 $('play').textContent=playing?'Ⅱ Pauza':at&&at===solution.length?'↻ Ponovi':'▶ Pokreni';
 $('solve').disabled=busy||playing;
 for(const el of document.querySelectorAll('.manual button,#mix,#reset,#size'))el.disabled=busy||playing||!!worker;
 $('counter').textContent=state.filter((v,i)=>v===goal[i]).length+' / 48 na mjestu';
 $('path').replaceChildren();
 solution.forEach((m,i)=>{
  const b=document.createElement('button');b.textContent=m;
  b.className=i<at?'done':i===at?'current':'';
  if(activeMove?.index===i)b.style.cssText='background:#ffcf54;color:#142138;opacity:1';
  b.disabled=busy||playing;b.title='Prikaži stanje nakon poteza '+(i+1);
  b.onclick=()=>jump(i+1);$('path').append(b)
 });
 if(found){
  $('status').textContent=(at===solution.length?'Složeno · ':'Najkraće rješenje · ')+solution.length+' '+(solution.length===1?'potez':'poteza');
  const m=activeMove?.m||solution[at];
  if(activeMove)$('status').textContent=activeMove.label+' · '+m;
  $('detail').textContent=m?(activeMove?'':('Slijedi '+m+' · '))+sides[faces.indexOf(m[0])]+' strana, 90° '+(m.length===1?'suprotno od kazaljke na satu.':'u smjeru kazaljke na satu.'):'Svih 48 pomičnih polja na svojem je mjestu.';
 }
}
function jump(n){state=solution.slice(0,n).reduce(turn,initial);at=n;render();controls()}
function clearResult(){
 solution=[];at=0;found=false;
 for(const id of ['time','states','depth'])$(id).textContent='–';
 $('chart').replaceChildren();
 $('status').textContent='Spremno za pretragu';
 $('detail').textContent='Pretraga koristi samo raspored boja. Granica je 10 četvrtinskih okreta.';
}
function setup(list){
 seq=list;initial=state=seq.reduce(turn,goal);clearResult();
 $('sequence').textContent=seq.join(' ')||'Složena kocka';
 render();controls();
}
function mix(){
 const a=[];
 while(a.length<Number($('size').value)){
  const m=names[Math.floor(Math.random()*12)];
  if(m[0]!==a.at(-1)?.[0])a.push(m)
 }
 setup(a)
}
function stop(message){
 worker?.terminate();worker=null;$('solve').textContent='Pronađi najkraće rješenje →';
 if(message)$('status').textContent=message;
 controls()
}
function solve(auto=false){
 if(worker)return stop('Pretraga je prekinuta');
 seq=seq.concat(solution.slice(0,at)); sequence.textContent=seq.join(' ')||'Složena kocka';initial=state.slice();clearResult();
 $('status').textContent='Pretražujem stanja…';
 $('solve').textContent='Zaustavi pretragu';
 worker=new Worker('search.js');controls();
 worker.onerror=()=>stop('Greška pri pokretanju pretrage');
 worker.onmessage=({data:{depth,states,time,answer}})=>{
  $('depth').textContent=depth;$('states').textContent=fmt(states[0]+states[1]);$('time').textContent=fmt(+time.toFixed(1))+' ms';
  const col=document.createElement('div');col.title='Dubina '+depth+' · '+states.map(fmt).join(' / ');
  states.forEach(n=>{const bar=document.createElement('em');bar.style.height=100*Math.log10(n+1)/5.2+'%';col.append(bar)});$('chart').append(col);
  if(answer===undefined)return;
  if(answer===null)return stop('Rješenje traži više od 10 poteza');
  if(answer.reduce(turn,initial).join('')!==goal.join(''))return stop('Provjera rješenja nije prošla');
  found=true;solution=answer;stop();if(auto&&answer.length)play()
 };
 worker.postMessage(initial.join(''));
}
async function step(dir){
 const index=dir===1?at:at-1;
 const m=dir===1?solution[index]:inv(solution[index]);
 activeMove={m,index,label:(dir===1?'Potez ':'Natrag · ')+(index+1)+' / '+solution.length};
 busy=true;controls();
 await animate(m,940/Number($('speed').value));
 at+=dir;activeMove=null;busy=false;controls()
}
async function play(){
 const id=++runId;
 if(playing){playing=false;controls();return}
 if(at===solution.length)jump(0);
 playing=true;controls();
 while(id===runId&&at<solution.length){
  await step(1);
  if(at<solution.length&&id===runId)await new Promise(r=>setTimeout(r,350/Number($('speed').value)));
 }
 if(id===runId){playing=false;controls()}
}
$('play').onclick=play;
$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('mix').onclick=mix;$('reset').onclick=()=>{
 if(flat)$('mode').click();
 if(found&&at<solution.length)play();else solve(true)
};
$('solve').onclick=()=>solve(false);
$('mode').onclick=()=>{flat=!flat;$('mode').textContent=flat?'3D prikaz':'2D mreža';$('tip').textContent=flat?'Raspored strana iz Tkintera':'Povuci za promjenu pogleda';render()};
$('home').onclick=()=>{yaw=-.62;pitch=.47;render()};
for(let i=1;i<=10;i++)$('size').add(new Option(i+(i===1?' potez':' poteza'),i,false,i===8));
for(const m of names){
 const b=document.createElement('button');b.textContent=m;
 b.onclick=async()=>{
  activeMove={m,label:'Ručni potez'};busy=true;controls();
  const prior=seq.concat(solution.slice(0,at));
  await animate(m,650);activeMove=null;busy=false;setup(prior.concat(m))
 };
 $('manual').append(b)
}
setup(["R","U","F'","L","D","B'","R","U'"]);

