// OEA RC4 Cosmic–Fluid design study. Original parametric line work for Episteme.
export function createMap(){
 const sky=document.querySelector<HTMLElement>('.sky')!;
 const canvas=sky.querySelector('canvas')!;
 const ctx=canvas.getContext('2d');
 const nodes=[...sky.querySelectorAll<HTMLAnchorElement>('[data-node]')];
 const sections=[...document.querySelectorAll<HTMLElement>('[data-subject]')];
 const links=JSON.parse(canvas.dataset.links!) as [string,string][];
 let selected='E04';
 const {sin,cos,PI}=Math;
 function paint(){
  if(!ctx)return;
  const box=sky.getBoundingClientRect(),w=box.width,h=box.height,d=Math.min(devicePixelRatio,2);
  canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  const pts=Object.fromEntries(nodes.map(el=>{
   const b=el.getBoundingClientRect();
   return [el.dataset.node!,{x:b.left+b.width/2-box.left,y:b.top+.4*b.height-box.top,color:el.dataset.color!}];
  }));
  const r=Math.min(w*.081,h*.094);
  for(let i=1;i<360;i++){
   ctx.fillStyle='rgba(182,211,255,'+(.16+.27*sin(i)**2)+')';
   ctx.fillRect(w*(i*.618034%1),h*(i*.414214%1),i%7?1:1.75,i%7?1:1.75);
  }
  for(const [a,b] of links){
   const u=pts[a],v=pts[b],incoming=b===selected,outgoing=a===selected;
   const bend=(a==='P02'&&b==='E07')?-w*.22:(a==='E04'&&b==='E06')?w*.25:0;
   const rise=(a==='P02'&&b==='E05')?h*.13:-h*.04;
   const c=incoming?'#7ad8fc':outgoing?'#ffc791':'#aac6db';
   ctx.strokeStyle=c;
   for(let j=-3;j<=3;j++){
    ctx.beginPath();ctx.moveTo(u.x,u.y);
    ctx.quadraticCurveTo((u.x+v.x)/2+bend+j*4,(u.y+v.y)/2+rise+j*6,v.x,v.y);
    ctx.lineWidth=j?.65:1.45;ctx.globalAlpha=(incoming||outgoing?1:.22)*(j?.16:.93);
    ctx.setLineDash(!j&&incoming?[6,4]:[]);ctx.stroke();
   }
   ctx.setLineDash([]);ctx.globalAlpha=1;
  }
  for(const [id,p] of Object.entries(pts)){
   ctx.save();ctx.translate(p.x,p.y);
   const R=r*(id===selected?1.13:.9);
   const halo=ctx.createRadialGradient(0,0,0,0,0,R*1.65);
   halo.addColorStop(0,p.color+'95');halo.addColorStop(.4,'#0b172a');halo.addColorStop(.64,p.color+'2f');halo.addColorStop(1,p.color+'00');
   ctx.fillStyle=halo;ctx.fillRect(-2*R,-2*R,4*R,4*R);
   if(id===selected){ctx.strokeStyle='#ffffffbf';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,R*1.16,0,2*PI);ctx.stroke()}
   // Each family projects a stack of curves into the plane of the diagram.
   for(let k=0;k<19;k++){
    const t=k/18*2-1;
    ctx.beginPath();
    for(let i=0;i<=84;i++){
     const a=2*PI*i/84,s=sin(a),c=cos(a);
     let x=c,y=.35*s,rot=t*1.4;
     if(id==='E04'){rot=-.24;x=c*(1-.18*t*t);y=.27*s+.67*t+.12*sin(3*c+t*2)}
     if(id==='E05'){rot=-.38;const f=.34+.52*t*t;x=f*c;y=.8*t+.24*s+.12*sin(a+t*4)}
     if(id==='E03'){rot=.13;x=t*.82;y=.78*(i/42-1);const z=.39*(x*x-y*y);if(k%2)[x,y]=[y,x];[x,y]=[(x-y)*.77,(x+y)*.4+z]}
     if(id==='E07'){rot=.32;const f=.81+.09*cos(12*a);x=f*c;y=f*s*.69+.29*t}
     if(id==='E08'){rot=.65;x=.69*cos(a*3+PI*t);y=.8*(i/42-1)+.14*sin(a*3+PI*t)}
     if(id==='E06'){rot=-.13;x=.86*t;y=.72*s+.18*cos(t*4)+.09*c;x+=.13*c}
     if(id==='C09'){rot=t*PI;x=.92*c;y=s*.54+.22*sin(2*a)}
     const X=R*(x*cos(rot)-y*sin(rot)),Y=R*(x*sin(rot)+y*cos(rot));
     if(i)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);
    }
    ctx.lineWidth=k%5?.84:1.15;ctx.globalAlpha=k%5?.65:.92;ctx.strokeStyle=k%5?p.color:'#fff4db';ctx.stroke();
   }
   ctx.restore();
  }
 }
 function update(move=false){
  selected=nodes.find(n=>n.hash===location.hash)?.dataset.node??'E04';
  for(const n of nodes)if(n.dataset.node===selected)n.setAttribute('aria-current','true');else n.removeAttribute('aria-current');
  for(const s of sections)s.hidden=s.id!==selected;
  const panel=document.querySelector<HTMLElement>('.inspector')!;
  panel.scrollTop=0;paint();
  if(move){
   const stage=sky.getBoundingClientRect();
   if(stage.top<65||stage.bottom>innerHeight-100)sky.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 for(const a of document.querySelectorAll<HTMLAnchorElement>('.explorer a[href^="#"]')){
  a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(location.hash!==a.hash)history.pushState(null,'',a.hash);
   update(true);
   nodes.find(n=>n.hash===a.hash)?.focus({preventScroll:true});
  });
 }
 window.addEventListener('popstate',()=>update(true));
 update();new ResizeObserver(paint).observe(sky);document.fonts.ready.then(paint);
}
