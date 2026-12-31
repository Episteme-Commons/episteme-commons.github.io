// Runs a figure to play with: handles on the drawing, arrow keys, one automatic run and small tasks.
const NS='http://www.w3.org/2000/svg';
export function play(root:HTMLElement,lab:any){
 const svg=root.querySelector('svg')!,art=root.querySelector('[data-art]')!,layer=root.querySelector('[data-grips]')!,say=root.querySelector('[data-say]')!,go=root.querySelector<HTMLButtonElement>('[data-play]')!;
 const goals=[...root.querySelectorAll<HTMLElement>('[data-goal]')],presets=[...root.querySelectorAll<HTMLButtonElement>('[data-preset]')],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let state=lab.start,W=680,held:string|null=null,off=[0,0],frame=0,u=0,last=0,mine=false;const dots=new Map<string,SVGGElement>();
 const spot=(e:PointerEvent)=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());return [p.x,p.y]};
 const make=(id:string)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','lab-grip');g.setAttribute('tabindex','0');g.setAttribute('role','slider');g.dataset.grip=id;
  for(const [c,r] of [['hit',22],['ring',14],['dot',7]] as const){const o=document.createElementNS(NS,'circle');o.setAttribute('class',c);o.setAttribute('r',String(r));g.append(o)}
  g.addEventListener('pointerdown',e=>{stop();mine=true;held=id;const [x,y]=spot(e),h=lab.grips(state,W).find((q:any)=>q.id===id);off=[h.x-x,h.y-y];g.setPointerCapture(e.pointerId);g.focus({preventScroll:true});e.preventDefault()});
  g.addEventListener('pointermove',e=>{if(held!==id)return;const [x,y]=spot(e);set(lab.move(state,id,x+off[0],y+off[1],W))});
  for(const k of ['pointerup','pointercancel'])g.addEventListener(k,()=>{held=null});
  g.addEventListener('keydown',e=>{const d=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]} as any)[(e as KeyboardEvent).key];if(!d)return;e.preventDefault();stop();mine=true;
   // Larger steps until something changes, so every key press does something on small screens as well.
   const h=lab.grips(state,W).find((q:any)=>q.id===id),old=JSON.stringify(state);for(let k=3;k<=30;k+=3){const s=lab.move(state,id,h.x+d[0]*k,h.y+d[1]*k,W);if(JSON.stringify(s)!==old){set(s);break}}});
  dots.set(id,g);layer.append(g);return g};
 const paint=()=>{
  art.innerHTML=lab.draw(state,W);say.textContent=lab.says(state);const list=lab.grips(state,W),ids=new Set(list.map((h:any)=>h.id));
  for(const [id,g] of dots)if(!ids.has(id)){g.remove();dots.delete(id)}
  list.forEach((h:any)=>{const g=dots.get(h.id)??make(h.id);g.setAttribute('transform',`translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})`);g.setAttribute('aria-label',h.label);g.setAttribute('aria-valuetext',h.value);g.setAttribute('aria-valuenow',String(parseFloat(h.value.replace('−','-'))||0))});
  // Tasks count only what the reader does, not the automatic run.
  if(mine)goals.forEach((el,i)=>{if(!el.hasAttribute('data-done')&&lab.goals[i].done(state)){el.dataset.done='';el.querySelector('[data-state]')!.textContent=' Done.'}});
 };
 const set=(s:any)=>{state=s;delete root.dataset.fresh;paint()};
 const stop=()=>{cancelAnimationFrame(frame);frame=0;go.textContent='Play'};
 const run=(ms:number)=>{mine=false;last=0;go.textContent='Pause';const tick=(t:number)=>{if(!svg.isConnected)return;u+=last?(t-last)/ms:0;last=t;if(u>=1){u=0;state=lab.demo(1);paint();stop();return}state=lab.demo(u);paint();frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)};
 go.hidden=false;go.addEventListener('click',()=>{delete root.dataset.fresh;frame?stop():(presets.forEach(b=>b.setAttribute('aria-pressed','false')),run(9000))});
 presets.forEach((b,i)=>{b.disabled=false;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{stop();mine=true;set({...state,...lab.presets[i][1]});presets.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)))})});
 const fit=()=>{const w=Math.round((svg.parentElement as HTMLElement).clientWidth);if(w<200)return;W=Math.max(300,w);svg.setAttribute('viewBox',`0 0 ${W} ${lab.height(W)}`);paint()};
 new ResizeObserver(fit).observe(svg.parentElement!);fit();root.dataset.fresh='';
 // It moves once by itself when it comes into view, so nobody overlooks that it is alive.
 if(!calm){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();if(root.dataset.fresh==='')run(7000)}},{threshold:.5});o.observe(svg)}
}
