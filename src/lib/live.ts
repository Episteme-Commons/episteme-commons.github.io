// The moving part of a question: a figure that can be loaded, an answer given on the figure, and the solution in pictures.
import {scene,frame,acting,say} from './motion.mjs';
import {actNames as flowNames} from './flow.mjs';
import {heatNames} from './heat.mjs';
import {mechNames} from './mech.mjs';
import {partsNames} from './parts.mjs';
import {makeNames} from './make.mjs';
import {shopNames} from './shop.mjs';
import {opsNames} from './ops.mjs';
import {ctrlNames} from './ctrl.mjs';
import {respNames} from './resp.mjs';
import {freqNames} from './freq.mjs';
import {stateNames} from './state.mjs';
import {deepNames} from './deep.mjs';
import {researchNames} from './research.mjs';
import {solveNames} from './solve.mjs';
import {modelNames} from './model.mjs';
import {chanceNames} from './chance.mjs';
import {matrixNames} from './matrix.mjs';
import {moveNames} from './move.mjs';
import {mathsNames} from './maths.mjs';
const actNames={...flowNames,...heatNames,...mechNames,...partsNames,...makeNames,...shopNames,...opsNames,...ctrlNames,...respNames,...freqNames,...stateNames,...deepNames,...researchNames,...solveNames,...modelNames,...matrixNames,...chanceNames,...moveNames,...mathsNames};
type View=any;type Answer=number|string|null;
const el=(tag:string,cls='',text='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth=(u:number)=>u*u*(3-2*u);
const button=(text:string,act:()=>void)=>{const b=el('button','button small-button',text) as HTMLButtonElement;b.type='button';b.addEventListener('click',act);return b};
// Runs from 0 to 1. Stops when the figure leaves the page.
function run(host:HTMLElement,ms:number,step:(u:number)=>void,done?:()=>void){
 let id=0,start=0;const tick=(t:number)=>{start||=t;const u=Math.min(1,(t-start)/ms);if(!host.isConnected)return;step(u);if(u<1)id=requestAnimationFrame(tick);else done?.()};
 id=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(id);
}
const once=(host:HTMLElement,act:()=>void)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();act()}},{threshold:.6});o.observe(host)};
// A slider that puts the load on. The figure moves once by itself, unless the reader asked for less motion.
export function addLoad(host:HTMLElement,v:View){
 const s:any=scene(v.figure);if(!s?.load)return;
 const stage=host.firstElementChild!.parentElement!.querySelector('svg')!,still=stage.innerHTML,row=el('label','q-load'),input=el('input') as HTMLInputElement,wave=v.figure.draw==='cycle'||!!s.follow;
 input.type='range';input.min='0';input.max='100';input.value='0';input.dataset.load='';row.append(el('span','',s.follow??(wave?'Follow the time':'Put the load on')),input);
 const show=(u:number)=>{stage.innerHTML=u>0?s.load(u):still};let stop=()=>{};
 input.addEventListener('input',()=>{stop();show(Number(input.value)/100)});
 host.append(row);if(!wave)host.append(el('p','q-scale','The movement is drawn much larger than it is.'));
 if(!calm())once(host,()=>{stop=run(host,wave?5000:2600,u=>{const w=wave?u:Math.sin(Math.PI*u);input.value=String(Math.round(100*w));show(w)},()=>{input.value='0';show(0)})});
}
// The answer is set by dragging on the figure or with the sliders below it.
export function addAct(host:HTMLElement,v:View,answer:Answer,change:(a:Answer)=>void){
 const act=v.act,many=act.kind==='sketch',points:any[]=many?act.points:[act],min=act.min,max=act.kind==='place'?Math.min(act.max,Number(v.figure.args.L)):act.max;
 const values:number[]=answer===null?points.map(()=>many?0:act.kind==='place'?(min+max)/2:Math.max(0,min)):String(answer).split(';').map(Number);
 const draw=()=>acting(v.figure,act,many?values:values[0]) as any,first=draw();
 host.innerHTML=frame(first.svg,first.size,first.label);const svg=host.querySelector('svg')!;svg.classList.add('q-act');
 const rows=el('div','q-sliders'),inputs=points.map((p,i)=>{
  const row=el('label'),input=el('input') as HTMLInputElement,out=el('span','q-value');
  row.append(el('span','',many?(act.shows==='V'?'Shear':'Moment')+' at '+say(p.x)+' m':act.kind==='place'?'Place':act.kind==='axis'?'Height':act.kind==='aim'?'Direction':act.kind==='alloy'?'Carbon':(actNames as any)[act.kind]?(actNames as any)[act.kind]:act.kind==='stop'?'Volume':act.kind==='climb'?'Temperature':act.kind==='dew'?'Temperature':act.kind==='level'?'Difference of the levels':act.kind==='waste'?'Heat given off':act.kind==='mix'?'Share of vapour':act.kind==='squeeze'?'Compression ratio':'Angle'),input,out);
  input.type='range';input.min=String(min);input.max=String(max);input.step=String(act.step);input.value=String(values[i]);rows.append(row);
  input.addEventListener('input',()=>set(i,Number(input.value)));return {input,out};
 });
 const unit=v.unit?(v.unit==='°'?'°':' '+v.unit):'';
 const paint=()=>{svg.innerHTML=draw().svg;inputs.forEach(({input,out},i)=>{input.value=String(values[i]);out.textContent=say(values[i])+unit;input.setAttribute('aria-valuetext',say(values[i])+unit)})};
 const set=(i:number,x:number)=>{values[i]=Number((Math.round((Math.min(max,Math.max(min,x))-min)/act.step)*act.step+min).toFixed(4));paint();change(values.join(';'))};
 let held=-1;const place=(e:PointerEvent)=>{const m=svg.getScreenCTM()!.inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return p};
 const drag=(e:PointerEvent)=>{const p=place(e),a=draw();let x=a.at(p.x,p.y);if(act.kind==='turn')while(x<min)x+=max-min>=180?360:90;set(held,x)};
 svg.addEventListener('pointerdown',e=>{if(inputs[0].input.disabled)return;const p=place(e);held=many?draw().which(p.x):0;svg.setPointerCapture(e.pointerId);drag(e);e.preventDefault()});
 svg.addEventListener('pointermove',e=>{if(held>=0)drag(e)});
 for(const k of ['pointerup','pointercancel'])svg.addEventListener(k,()=>{held=-1});
 host.append(el('p','q-scale','Drag the dark '+(many?'dots':'dot')+' or use the slider'+(many?'s':'')+'.'),rows);paint();if(answer===null)inputs.forEach(({out})=>{out.textContent='not set'});
}
// The solution, one picture after the other. Nothing moves until the reader starts it, unless play is true.
export function addSolution(host:HTMLElement,v:View,play=false){
 const s:any=scene(v.after);if(!s?.steps?.length)return;
 const list=s.steps,size=s.stepSize??s.size,box=el('div','q-solution'),stage=el('div'),line=el('p','q-say'),row=el('div','actions'),count=el('span','q-count');
 box.setAttribute('role','group');box.setAttribute('aria-label','Solution in pictures');line.setAttribute('aria-live','polite');
 let i=0,stop=()=>{},timer=0,playing=false;
 const show=(u:number)=>{stage.innerHTML=frame(list[i].draw(u),size,s.label+'. Step '+(i+1)+' of '+list.length+'.')};
 const halt=()=>{stop();clearTimeout(timer);playing=false;go.textContent='Play all'};
 const step=(k:number,then?:()=>void)=>{i=k;stop();line.textContent=list[i].say;count.textContent='Step '+(i+1)+' of '+list.length;back.disabled=i===0;next.disabled=i===list.length-1;
  if(calm()){show(1);then&&(timer=window.setTimeout(then,2500));return}show(0);stop=run(box,1500,u=>show(smooth(u)),then?()=>{timer=window.setTimeout(then,1700)}:undefined)};
 const chain=(k:number)=>{playing=true;go.textContent='Pause';step(k,()=>{if(!box.isConnected)return;k<list.length-1?chain(k+1):halt()})};
 const back=button('Back',()=>{halt();step(i-1);if(back.disabled)next.focus({preventScroll:true})}),next=button('Next step',()=>{halt();step(i+1);if(next.disabled)go.focus({preventScroll:true})}),go=button('Play all',()=>{if(playing){halt();show(1)}else chain(i===list.length-1?0:i)});
 row.append(back,next,go,count);box.append(el('p','q-solution-title','See the solution in pictures'),stage,line,row);host.append(box);
 i=0;line.textContent=list[0].say;count.textContent='Step 1 of '+list.length;back.disabled=true;next.disabled=list.length===1;show(1);
 if(play&&!calm())once(box,()=>chain(0));
}
