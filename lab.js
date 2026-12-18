const names=Object.keys(moves),sides=['Gornja','Lijeva','Prednja','Desna','Stražnja','Donja'];
const fmt=x=>x.toLocaleString('hr-HR'),inv=m=>m.length===1?m+"'":m[0];
let initial,seq=[],solution=[],at=0,busy=false,playing=false,worker=null,found=false;
let exact=true;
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

 $('prev').disabled=busy||playing||!at;
 $('next').disabled=busy||playing||at>=solution.length;
 $('play').disabled=!solution.length||busy&&!playing;
 $('play').textContent=playing?'Ⅱ Pauza':at&&at===solution.length?'↻ Ponovi':'▶ Pokreni';
 $('solve').disabled=busy||playing;
 if(!worker)$('solve').textContent=playing?'Slaganje u tijeku…':found?(at===solution.length?'↻ Ponovi slaganje':'▶ Nastavi slaganje'):'▶ Pronađi rješenje i složi kocku';
 $('amount').textContent=seq.length+' '+(seq.length===1?'POTEZ':'POTEZA');
 for(const el of document.querySelectorAll('.manual button,#mix,#size'))el.disabled=busy||playing||!!worker;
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
  $('status').textContent=(at===solution.length?'Složeno · ':exact?'Najkraće rješenje · ':'Rješenje · ')+solution.length+' '+(solution.length===1?'potez':'poteza');
  const m=activeMove?.m||solution[at];
  if(activeMove)$('status').textContent=activeMove.label+' · '+m;
  $('detail').textContent=m?(activeMove?'':('Slijedi '+m+' · '))+sides[faces.indexOf(m[0])]+' strana, 90° '+(m.length===1?'suprotno od kazaljke na satu.':'u smjeru kazaljke na satu.'):'Svih 48 pomičnih polja na svojem je mjestu.';
 }
}
function jump(n){state=solution.slice(0,n).reduce(turn,initial);at=n;render();controls()}
function clearResult(){
 solution=[];at=0;found=false;exact=true;
 $('comparison').hidden=true;$('metric').textContent='Dubina';
 $('legend').innerHTML='<span>Od početka</span><span>Od cilja</span>';
 for(const id of ['time','states','depth'])$(id).textContent='–';
 $('chart').replaceChildren();
 $('status').textContent='Spremno za pretragu';
 $('detail').textContent='Pretraga koristi samo raspored boja. Svaki okret od 90° računa se kao jedan potez.';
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
 seq=seq.concat(solution.slice(0,at)); $('sequence').textContent=seq.join(' ')||'Složena kocka';initial=state.slice();clearResult();
 $('status').textContent='Pretražujem stanja…';
 $('solve').textContent='Zaustavi pretragu';
 worker=new Worker('search.js?v=3');controls();
 worker.onerror=()=>stop('Greška pri pokretanju pretrage');
 worker.onmessage=({data:{depth,states,time,answer,phase}})=>{
  if(phase&&exact){
   exact=false;$('chart').replaceChildren();$('metric').textContent='Faza';
   $('legend').innerHTML='<span>Orijentacija</span><span>Raspored</span>';
  }
  if(phase)$('status').textContent=phase===1?'1/2 · Usmjeravam dijelove…':'2/2 · Tražim raspored…';
  $('depth').textContent=phase?phase+' / 2':depth;$('states').textContent=fmt(states[0]+states[1]);$('time').textContent=fmt(+time.toFixed(1))+' ms';
  const col=document.createElement('div');col.title='Dubina '+depth+' · '+states.map(fmt).join(' / ');
  states.forEach(n=>{const bar=document.createElement('em');bar.style.height=Math.min(100,100*Math.log10(n+1)/7)+'%';col.append(bar)});$('chart').append(col);
  if(answer===undefined)return;
  if(answer===null)return stop('Rješenje traži više od 10 poteza');
  if(answer.reduce(turn,initial).join('')!==goal.join(''))return stop('Provjera rješenja nije prošla');
  found=true;solution=answer;
  const gain=seq.length-answer.length;
  $('comparison').hidden=false;
  $('comparison').innerHTML='<b>'+seq.length+' → '+answer.length+'</b><span>'+(gain>0?gain+' '+(gain===1?'potez manje':'poteza manje'):gain===0?'Jednak broj poteza':'Dulje za '+(-gain))+'</span><small>'+(exact?'Dokazano najkraće':'Dvofazno rješenje · minimum nije zajamčen')+'</small>';
  stop();if(auto&&answer.length)play()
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
$('mix').onclick=mix;
$('solve').onclick=()=>{
 if(flat)$('mode').click();
 if(found&&solution.length)play();else solve(true)
};
$('mode').onclick=()=>{flat=!flat;$('mode').textContent=flat?'3D prikaz':'2D mreža';$('tip').textContent=flat?'Raspored strana iz Tkintera':'Povuci za promjenu pogleda';render()};
$('home').onclick=()=>{yaw=-.62;pitch=.47;render()};
for(const i of [1,2,3,4,5,6,7,8,9,10,20,30,40,50,80])$('size').add(new Option(i+(i===1?' potez':' poteza'),i,false,i===50));
for(const m of names){
 const b=document.createElement('button');b.textContent=m;
 b.onclick=async()=>{
  activeMove={m,label:'Ručni potez'};busy=true;controls();
  const prior=seq.concat(solution.slice(0,at));
  await animate(m,650);activeMove=null;busy=false;setup(prior.concat(m))
 };
 $('manual').append(b)
}
mix();

