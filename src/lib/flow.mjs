// Figures for fluids: curves, films, gates, hulls, small squares of fluid, pipes and jets.
// Each one has a still drawing, a moving scene and, where it helps, a way to answer on the figure.
import {pen} from './pen.mjs';
import {evaluate} from './questions.mjs';
const {line,arrow,both,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,lerp=(a,b,u)=>a+(b-a)*u,num=x=>Number(String(x).replace('−','-')),list=t=>String(t??'').split(' / ').filter(Boolean);
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(3))).replace('-','−');
const shape=(pts,c=BLUE,o=.16,edge=INK)=>`<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="${edge}" stroke-width="2"/>`;

// ---- Curves y = f(x). f: 'x*x / 20-x'; names in the same order; mark: 'x y label / …'; go: 'curve from to sentence / …' for the solution.
export function plotPlan({f,xmin=0,xmax,ymin=0,ymax}){
 const x0=num(xmin),x1=num(xmax),y0=num(ymin),y1=num(ymax),F=list(f).map(e=>{const t=e.replaceAll('−','-');return x=>{try{return evaluate(t,{x})}catch(e){if(/^Bad expression/.test(e.message)&&Number.isFinite(x))return NaN;throw e}}});
 return {F,x0,x1,y0,y1,X:x=>50+(x-x0)/(x1-x0)*240,Y:y=>184-(y-y0)/(y1-y0)*150,back:p=>x0+(p-50)/240*(x1-x0)};
}
const nice=w=>{const p=10**Math.floor(Math.log10(w/3)),k=w/3/p;return p*(k<1.5?1:k<3.5?2:k<7.5?5:10)};
function plot(a){
 const {F,x0,x1,y0,y1,X,Y}=plotPlan(a),names=list(a.names),colors=[BLUE,WARM,INK],ends=[];let o='';
 if(a.ticks!=='none'){const dx=nice(x1-x0),dy=nice(y1-y0);for(let x=Math.ceil(x0/dx)*dx;x<=x1+1e-9;x+=dx)o+=line(X(x),184,X(x),188,INK,1.5)+text(X(x),202,say(x));for(let y=Math.ceil(y0/dy)*dy;y<=y1+1e-9;y+=dy)o+=line(46,Y(y),50,Y(y),INK,1.5)+text(43,Y(y)+5,say(y),'end')}
 F.forEach((f,i)=>{const pts=[];for(let j=0,J=a.fine?320:80;j<=J;j++){const x=lerp(x0,x1,j/J),y=f(x);if(Number.isFinite(y)&&y>=y0-1e-9&&y<=y1*1.0001)pts.push([X(x),Y(y)])}if(!pts.length)return;const e=pts.at(-1);o+=pathOf(pts,colors[i],3);ends.push({x:e[0]<270?e[0]+6:297,y:Math.min(176,Math.max(24,e[1]+(e[0]<270?0:5))),i})});
 ends.sort((p,q)=>p.y-q.y);ends.forEach((e,k)=>{const p=ends[k-1];if(p&&Math.abs(p.x-e.x)<60)e.y=Math.max(e.y,p.y+15)});for(let k=ends.length-1,low=176;k>=0;k--){const e=ends[k];if(e.y>low&&k<ends.length-1&&Math.abs(ends[k+1].x-e.x)<60||e.y>176)e.y=low;low=e.y-15}
 for(const e of ends)o+=text(e.x,e.y,names[e.i]??'','start',colors[e.i]);
 for(const m of list(a.mark)){const [x,y,...t]=m.split(' '),p=X(num(x)),q=Y(num(y));o+=line(p,q,p,184,MUTED,1.2,dash)+line(50,q,p,q,MUTED,1.2,dash)+dot(p,q)+text(p+8,q-8,t.join(' '),'start')}
 return {svg:line(50,184,294,184)+line(50,184,50,26)+text(294,220,a.xl,'end')+text(50,16,a.yl,'start')+o,size:[Math.max(360,...ends.map(e=>Math.ceil(e.x+4+8.6*(names[e.i]??'').length))),228],label:'A diagram with '+(F.length>1?'curves':'a curve')+`: ${a.yl} against ${a.xl}`};
}
function plotScene(a){
 const s=plot(a),{F,x0,x1,y0,y1,X,Y}=plotPlan(a),at=(i,x)=>{const y=F[i](x);return Number.isFinite(y)&&y>=y0-1e-9&&y<=y1*1.0001?dot(X(x),Y(y),WARM,7):''},base={size:s.size,label:s.label,follow:'Follow the curve',load:u=>s.svg+at(0,lerp(x0,x1,u))};
 if(!a.go)return base;
 const rows=list(a.go).map(r=>{const [i,p,q,...t]=r.split(' ');return {i:Number(i)-1,p:num(p),q:num(q),say:t.join(' ')}});
 return {...base,steps:rows.map(({i,p,q,say})=>({say,draw:u=>{const x=lerp(p,q,u),y=F[i](x);return s.svg+(p===q?'':pathOf(Array.from({length:21},(_,j)=>{const w=lerp(p,x,j/20);return [X(w),Y(Math.max(y0,Math.min(y1,F[i](w))))]}),WARM,5))+line(X(x),Y(y),X(x),184,WARM,1.5,dash)+dot(X(x),Y(y),WARM,7)}}))};
}

// ---- A film between a resting wall and a moving plate. lean moves the layers for the animation.
const film=({V='V',h='h',mu='oil',F:pull,tau})=>filmAt({V,h,mu,pull,tau},0);
function filmAt({V,h,mu,pull,tau},s){
 let o=line(40,170,300,170,INK,3);for(let x=46;x<300;x+=14)o+=line(x,170,x-8,179,INK,1.3);
 o+=`<rect x="40" y="80" width="260" height="90" fill="${BLUE}" fill-opacity=".14"/>`+box(60+s*40,62,200,18)+arrow(262+s*40,71,318+s*30,71,BLUE,4)+text(290,52,V);
 for(let i=1;i<=5;i++)o+=arrow(110,170-i*17,110+i*17+4,170-i*17,BLUE,2);o+=line(110,170,199,80,MUTED,1.3,dash);
 for(let i=0;i<=4;i++)o+=`<rect x="${n(218+s*40*i/4-4)}" y="${n(161-i*18)}" width="9" height="9" fill="${WARM}"/>`;
 return {svg:o+both(24,80,24,170)+text(24,68,h)+text(60,130,mu)+text(66,52,pull,'start')+text(200,198,tau),size:[360,206],label:'A plate slides on a film of liquid. Arrows show the speed of the layers'};
}
const filmScene=a=>({size:[360,206],label:film(a).label,follow:'Pull the plate',load:u=>filmAt({V:'V',h:'h',mu:'oil',pull:a.F,...a,tau:undefined},u*.8).svg,steps:[{say:'Each layer sticks to its neighbour. The lowest one rests, the highest one moves with the plate.',draw:u=>filmAt({V:'V',h:'h',mu:'oil',pull:a.F,...a,tau:undefined},u).svg},{say:'The speed grows evenly across the film. So the shear stress τ = μ·V/h is the same in every layer.',draw:()=>filmAt({V:'V',h:'h',mu:'oil',pull:a.F,...a,tau:a.tau??'τ = μ·V/h'},1).svg}]});

// ---- A flat gate under water. top: depth of its upper edge, tall: its length, angle to the level. Rectangle unless disc.
export function gatePlan({top,tall,angle=90,disc}){
 const d=num(top),L=num(tall),s=Math.sin(num(angle)*rad),c=Math.cos(num(angle)*rad),k=Math.min(150/(d+L*s),170/(L*c||1)),x=c>.01?250:170,P=l=>[x-l*c*k,34+(d+l*s)*k],hc=d+L*s/2,yp=L/2+(disc?L*L/16:L*L/12)/(hc/s);
 return {d,L,s,c,k,P,yp,back:(p,q)=>((x-p)*c+(q-34-d*k)*s)/k};
}
function gate(a,share=1){
 const {d,L,s,c,k,P}=gatePlan(a),A=P(0),B=P(L),low=34+(d+L*s)*k;let o=`<rect x="30" y="34" width="${n(Math.max(A[0],B[0])-30)}" height="${n(low-34)}" fill="${BLUE}" fill-opacity=".1"/>`+line(30,34,300,34,BLUE,2)+line(20,low,320,low,INK,2)+line(...A,...B,INK,6);
 for(let i=0;i<=6;i++){const l=L*i/6,p=P(l),w=(d+l*s)/(d+L*s)*62*share;if(w>9)o+=arrow(p[0]-s*(w+4),p[1]-c*(w+4),p[0]-s*4,p[1]-c*4,BLUE,2)}
 if(a.hinge){const p=a.hinge==='top'?A:B;o+=`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="6" fill="var(--paper)" stroke="${INK}" stroke-width="2.5"/>`}
 if(d>0)o+=both(A[0]+16,34,A[0]+16,A[1])+text(A[0]+22,(34+A[1])/2+5,a.dn??say(d)+' m','start');
 const m=P(L/2);o+=text(m[0]+18,m[1]+(d>0?14:5),a.tn??say(L)+' m','start');if(c>.01)o+=text(B[0]+34,B[1]-6,num(a.angle)+'°','start');
 return {svg:o,size:[350,206],label:'A flat gate under water. Arrows show how the pressure grows with the depth'};
}
const push=(a,l,t='')=>{const {P,s,c}=gatePlan(a),p=P(l);return arrow(p[0]-s*92,p[1]-c*92,p[0]-s*3,p[1]-c*3,WARM,5)+text(p[0]-s*92-6,p[1]-c*92+(c>.3?-8:5),t,'end',WARM)};
function gateScene(a){const g=gate(a),{L,yp,P}=gatePlan(a),m=P(L/2);
 return {size:g.size,label:g.label,follow:'Let the water press',load:u=>gate(a,u).svg,steps:[{say:'The pressure grows evenly with the depth. So the force is the pressure in the middle of the gate times its area.',draw:u=>gate(a,u).svg+dot(...m,WARM,7)},{say:'The lower part carries more. So the force acts below the middle.',draw:u=>g.svg+dot(...m,MUTED,5)+push(a,lerp(L/2,yp,u),'F')}]}}

// ---- A box that floats. b width, d draught, kg height of G above the bottom, all in m.
function hullAt({b,d,kg,high,G='G'},deg=0,show=0){
 const B=num(b),D=num(d),K=num(kg),H=num(high??D*1.6),k=Math.min(190/B,105/H),t=deg*rad,W=96,R=([x,y])=>[180+(x*Math.cos(t)-(y-D)*Math.sin(t))*k,W-(x*Math.sin(t)+(y-D)*Math.cos(t))*k],P=[[-B/2,0],[B/2,0],[B/2,H],[-B/2,H]].map(R);
 const e=B*B*Math.tan(-t)/(12*D),z=D/2+B*B*Math.tan(t)**2/(24*D),bc=R([e,z]),g=R([0,K]),m=R([0,D/2+B*B/(12*D)]);
 let o=`<rect x="20" y="${W}" width="320" height="110" fill="${BLUE}" fill-opacity=".14"/>`+line(20,W,340,W,BLUE,2)+`<g>${shape(P,'var(--paper)',1)}</g>`+shape(P,BLUE,.1);
 o+=arrow(...g,g[0],g[1]+46,INK,3)+dot(...g,INK,6)+text(g[0]+(deg>0?-10:10),g[1]+5,G,deg>0?'end':'start')+arrow(bc[0],bc[1]+44,bc[0],bc[1]+3,BLUE,3)+dot(...bc,BLUE,6)+text(bc[0]+(deg>0?12:-10),bc[1]+6,'B',deg>0?'start':'end',BLUE);
 if(show)o+=line(...bc,bc[0],m[1],BLUE,1.5,dash)+line(...g,...m,MUTED,1.5,dash)+dot(...m,WARM,6)+text(m[0]+10,m[1]+2,'M','start',WARM);
 return {svg:o,size:[360,212],label:'A box that floats, with its centre of gravity G and its centre of buoyancy B'};
}
const hull=a=>(a.show,hullAt({...a,G:a.G}));
const hullScene=a=>a.show==='sink'?{size:[360,212],label:hull(a).label,steps:[{say:'The box sinks until the pushed-aside water weighs as much as the box.',draw:u=>hullAt({...a,d:lerp(.05*num(a.d),num(a.d),u)}).svg}]}:({size:[360,212],label:hull(a).label,follow:'Let it roll',load:u=>hullAt(a,-10*Math.sin(u*Math.PI*2)).svg,steps:[{say:'The box leans. One side sinks deeper, so B moves to this side. G stays in its place.',draw:u=>hullAt(a,-12*u).svg},{say:'The line of the buoyancy meets the middle line in M. If M lies above G, the two forces turn the box back.',draw:()=>hullAt(a,-12,1).svg}]});

// ---- A small square in a flow with u = a·x + b·y and v = c·x + d·y (rates in 1/s).
export function patchPlan(q){const [a,b,c,d]=['a','b','c','d'].map(k=>num(q[k]??0)),big=Math.max(...[a,b,c,d].map(Math.abs))||1;return {a,b,c,d,big,S:(x,y)=>[180+x*85,110-y*85],vel:(x,y)=>[a*x+b*y,c*x+d*y]}}
function patch(q,u=0){
 const {big,S,vel}=patchPlan(q);let o='';if(q.at){const [x,y,...t]=q.at.split(' ').map((v,i)=>i<2?num(v):v),[X,Y]=S(x,y);const l=vel(x,y);o+=dot(X,Y,INK,6)+text(X-8,Y-9,t.join(' ')||'P','end')+(q.show?arrow(X,Y,X+l[0]/Math.hypot(...l)*52,Y-l[1]/Math.hypot(...l)*52,WARM,4):'');return {svg:line(20,110,340,110,MUTED,1)+line(180,212,180,8,MUTED,1)+text(338,104,'x','end')+text(188,16,'y','start')+o,size:[360,220],label:'A point in a flow'}}
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=i*.55,y=j*.55,[p,r]=vel(x,y),l=Math.hypot(p,r)/big;if(l<.05){if(!i&&!j)o+=dot(...S(0,0),MUTED,3);continue}const [X,Y]=S(x,y),k=30/big;o+=arrow(X,Y,X+p*k,Y-r*k,MUTED,1.8)}
 const move=(x,y)=>{for(let i=0;i<20;i++){const [p,r]=vel(x,y);x+=p/big*u*.7/20;y+=r/big*u*.7/20}return S(x,y)},h=.33,c=[[-h,-h],[h,-h],[h,h],[-h,h]].map(p=>move(...p));
 if(u)o+=shape([[-h,-h],[h,-h],[h,h],[-h,h]].map(p=>S(...p)),MUTED,.05,MUTED);o+=shape(c,BLUE,.28)+line(...c[0],...c[2],WARM,1.8);
 return {svg:line(20,110,340,110,MUTED,1)+line(180,212,180,8,MUTED,1)+o+text(338,104,'x','end')+text(188,16,'y','start')+text(20,20,q.name,'start'),size:[360,220],label:'A small square of fluid in a flow. Arrows show the velocity'};
}
const patchScene=q=>{if(q.at){const s=patch(q);return q.show?{size:s.size,label:s.label,load:()=>s.svg,steps:[{say:'Put the place into u and v. The velocity has these two parts, and the streamline runs along it.',draw:()=>s.svg}]}:{size:s.size,label:s.label}}const {a,b,c,d}=patchPlan(q),spin=c-b,shear=b+c;return {size:[360,220],label:patch(q).label,follow:'Let the fluid move',load:u=>patch(q,u*.8).svg,steps:[{say:`The sides: ${a||d?'the square gets longer in one direction'+(Math.abs(a+d)<1e-9?' and thinner in the other one. Its area stays the same.':'. Its area changes.'):'they keep their direction of flow, and the area stays the same.'}`,draw:u=>patch(q,u).svg},{say:Math.abs(spin)<1e-9?'The two sides do not turn on average. This flow has no vorticity.':Math.abs(shear)<1e-9?'Both sides turn equally fast. The square turns like a solid body and is not deformed.':'The square turns and is deformed at the same time. Its mean turning rate is half of ∂v/∂x − ∂u/∂y.',draw:u=>patch(q,1).svg+dot(180,110,WARM,3+3*u)}]}};

// ---- A pipe of several parts: 'D length z / …' (D and z only for the drawing). egl and hgl: heads at the start and end of each part, 'h h / h h'.
export function pipePlan({parts,egl,hgl,top}){
 const P=list(parts).map(p=>p.split(' ').map(num)),W=P.reduce((s,p)=>s+p[1],0),D=Math.max(...P.map(p=>p[0])),lift=P.some(p=>p[2]),low=egl||hgl?176:120;let x=40;
 const parts2=P.map(([d,l,z=0])=>{const o={d,x0:x,x1:x+l/W*280,y:low-z,r:d/D*24};x=o.x1;return o});
 const T=num(top??Math.max(1,...list(egl??hgl).flatMap(r=>r.split(' ').map(num)))),Y=h=>146-h/T*122,rows=t=>list(t).flatMap((r,i)=>r.split(' ').map((h,j)=>[j?parts2[i].x1:parts2[i].x0,Y(num(h))]));
 return {parts:parts2,D,low,lift,T,Y,E:rows(egl),H:rows(hgl)};
}
function pipe(a,u){
 const q=pipePlan(a),up=[],down=[];for(const p of q.parts){up.push([p.x0+4,p.y-p.r],[p.x1-4,p.y-p.r]);down.push([p.x0+4,p.y+p.r],[p.x1-4,p.y+p.r])}
 let o=shape([...up,...[...down].reverse()],BLUE,.18,'none')+pathOf(up,INK,2.5)+pathOf(down,INK,2.5);
 if(q.E.length)o+=line(40,146,320,146,MUTED,1)+pathOf(q.E,WARM,2.5)+text(q.E.at(-1)[0]+4,q.E.at(-1)[1]+1,'energy','start',WARM);if(q.H.length)o+=pathOf(q.H,BLUE,2.5,dash)+text(q.H.at(-1)[0]+4,q.H.at(-1)[1]+13,'pressure','start',BLUE);
 list(a.names).forEach((t,i)=>{const p=q.parts[i];if(p&&t!=='-')o+=text((p.x0+p.x1)/2,p.y+p.r+18,t)});
 if(u!==undefined)for(let s=0;s<6;s++){// drops spaced evenly in time
  const time=q.parts.map(p=>(p.x1-p.x0)*(p.d/q.D)**2),all=time.reduce((x,y)=>x+y,0);let t=((u+s/6)%1)*all,i=0;while(i<time.length-1&&t>time[i])t-=time[i++];const p=q.parts[i];o+=dot(lerp(p.x0,p.x1,t/time[i]),p.y,INK,4)}
 return {svg:o,size:[390,q.low+50],label:'A pipe with flowing water'+(q.E.length?', its energy line and its pressure line':'')};
}
const pipeScene=a=>{const s=pipe(a),plain={...a,egl:undefined,hgl:undefined},has=a.egl||a.hgl;return {size:s.size,label:s.label,follow:'Let the water flow',load:u=>pipe(a,u).svg,steps:[{say:'The same volume passes each place. Where the pipe is narrow, the water is fast.',draw:u=>pipe(a,u).svg},...(has?[{say:'The energy line falls with each loss. The pressure line lies below it by V²/(2g).',draw:u=>pipe(a,u).svg}]:[])]}};

// ---- A jet that meets a blade and leaves at an angle (0 straight on, 90 along a plate, 180 back). u: speed of the blade.
function jetAt({turn=90,V='V',u,F,split},q=1,force=0){
 const t=num(turn),x=205,y=118,r=36,w=split?8:0,arc=(a,flip)=>{const P=[];for(let i=0;i<=16;i++){const b=a*i/16*rad;P.push([x+r*Math.sin(b),y-flip*(w+r*(1-Math.cos(b)))])}return P},out=(P,a,flip)=>{const e=P.at(-1),c=Math.cos(a*rad),s=Math.sin(a*rad)*flip;return [...P,[e[0]+c*46,e[1]-s*46]]};
 let o=box(30,y-15,34,30)+text(47,y-24,V);const flips=split?[1,-1]:[1];
 for(const f of flips){const P=arc(t,f),J=[[64,y-f*w],...P],E=out(J,t,f),wall=P.map(([a,b],i)=>{const g=t*i/16*rad;return [a+8*Math.sin(g),b+f*8*Math.cos(g)]});o+=pathOf(E.slice(0,Math.max(2,Math.ceil(E.length*q))),BLUE,8,'opacity=".55" stroke-linejoin="round"')+(split&&t===90?line(x+r+8,y-64,x+r+8,y+64,INK,4):pathOf(wall,INK,4));if(q>=1){const e=E.at(-1),d=E.at(-2);o+=arrow(...d,...e,BLUE,2)}}
 if(u)o+=arrow(x+62,y-26,x+110,y-26,INK,3)+text(x+86,y-36,u);
 if(force){const a=t*rad,fx=1-Math.cos(a),fy=split?0:-Math.sin(a),m=Math.hypot(fx,fy)||1;o+=arrow(x+20,y,x+20+fx/m*(30+30*m)*force,y-fy/m*(30+30*m)*force,WARM,5)+text(x+26+fx/m*(30+30*m)*force,y-fy/m*(30+30*m)*force-10,F??'F','start',WARM)}
 return {svg:o,size:[370,232],label:'A jet of water meets a blade that turns it'};
}
const jet=a=>jetAt(a);
const jetScene=a=>({size:[370,232],label:jet(a).label,follow:'Turn on the water',load:u=>jetAt({...a,F:undefined},u).svg,steps:[{say:'The blade changes the direction of the water, not the speed along the blade. So its momentum changes.',draw:u=>jetAt(a,u).svg},{say:'The force on the blade is the momentum that comes in minus the momentum that goes out.',draw:u=>jetAt(a,1,u).svg}]});

// ---- A nozzle with the pressure along it (air). exit: outlet area / throat area (1: it only gets narrower); pb: pressure outside / tank pressure.
const mach=(A,fast)=>{let a=fast?1:1e-4,b=fast?9:1;for(let i=0;i<50;i++){const m=(a+b)/2,q=((1+.2*m*m)/1.2)**3/m;if((q>A)===fast)b=m;else a=m}return (a+b)/2};
const still=m=>(1+.2*m*m)**-3.5;
const shock=m=>{const after=Math.sqrt((1+.2*m*m)/(1.4*m*m-.2));return {after,keep:((1.2*m*m)/(1+.2*m*m))**3.5*(6/(7*m*m-1))**2.5}};
export function nozzlePlan({exit=1,pb=1}){
 const E=num(exit),p=Math.max(.02,Math.min(1,num(pb))),T=E>1?.4:1,area=x=>x<T?1+1.6*(1-x/T)**2:1+(E-1)*((x-T)/(1-T||1))**1.5;
 const choke=still(mach(E,false)),slow=p>=choke;let at=E;
 const end=A=>{const k=shock(mach(A,true)).keep;return k*still(mach(E*k,false))};
 const inside=!slow&&E>1&&p>end(E);if(inside){let a=1,b=E;for(let i=0;i<40;i++){const m=(a+b)/2;if(end(m)>p)a=m;else b=m}at=(a+b)/2}
 const out=Math.max(1e-4,Math.sqrt(5*(p**(-1/3.5)-1))),ratio=slow?E/(((1+.2*out*out)/1.2)**3/out):1;
 const P=x=>{const A=area(x);if(slow)return p>=1?1:still(mach(Math.max(1,A/ratio),false));if(x<=T)return still(mach(A,false));if(!inside||A<at)return still(mach(A,true));const k=shock(mach(at,true)).keep;return k*still(mach(A*k,false))};
 return {E,p,T,area,P,slow,choke,shockAt:inside?T+(1-T)*((at-1)/(E-1))**(1/1.5):null};
}
function nozzle(a){
 const q=nozzlePlan(a),X=x=>50+x*230,Y=p=>206-p*84,R=x=>9*q.area(x)/Math.max(1,q.E/3.2)+2,up=[],down=[],C=[];
 for(let i=0;i<=60;i++){const x=i/60;up.push([X(x),62-R(x)*1.35]);down.push([X(x),62+R(x)*1.35]);C.push([X(x),Y(q.P(x))]);if(q.shockAt&&x<q.shockAt&&x+1/60>=q.shockAt)C.push([X(q.shockAt)-.5,Y(q.P(q.shockAt-1e-4))],[X(q.shockAt)+.5,Y(q.P(q.shockAt+1e-4))])}
 let o=shape([...up,...[...down].reverse()],BLUE,.18,'none')+pathOf(up,INK,2.5)+pathOf(down,INK,2.5)+arrow(56,62,92,62)+line(50,206,284,206)+line(50,206,50,114);
 for(const [v,t] of [[1,'1'],[.5,'0.5'],[0,'0']])o+=line(46,Y(v),50,Y(v),INK,1.5)+text(43,Y(v)+5,t,'end');
 o+=pathOf(C,WARM,3)+line(284,Y(q.p),318,Y(q.p),BLUE,3)+text(322,Y(q.p)+5,'outside','start',BLUE)+line(X(q.T),62+R(q.T)*1.35,X(q.T),206,MUTED,1.2,dash)+text(50,226,'pressure / tank pressure along the nozzle','start');
 if(q.shockAt)o+=line(X(q.shockAt),62-R(q.shockAt)*1.35,X(q.shockAt),62+R(q.shockAt)*1.35,WARM,4);
 return {svg:o,size:[380,236],label:'A nozzle from a tank to the outside, and the pressure along it'};
}
const nozzleScene=a=>{const s=nozzle(a),p=num(a.pb??1);return {size:s.size,label:s.label,follow:'Lower the pressure outside',load:u=>nozzle({...a,pb:lerp(1,Math.min(p,.1),u)}).svg,steps:[{say:'Without a difference of pressure, the gas rests. Now the pressure outside falls.',draw:u=>nozzle({...a,pb:lerp(1,p,u)}).svg},...(p<nozzlePlan(a).choke?[{say:'The throat has the speed of sound. A lower pressure outside no longer changes the flow before the throat.',draw:u=>nozzle({...a,pb:lerp(nozzlePlan(a).choke,p,u)}).svg}]:[])]}};

// ---- Speeds at the edge of a wheel: u (wheel), c (water seen from outside), w (water seen from the wheel); cu: part of c along u, cm: part across.
const velPlan=({u,cu,cm,top})=>{const k=Math.min(250/Math.max(num(u),num(cu),num(top??0)),120/num(cm));return {k,x:52,y:172}};
function vel(a,q=3){
 const {k,x,y}=velPlan(a),U=num(a.u)*k,C=num(a.cu)*k,M=num(a.cm)*k,N=list(a.names??'u / c / w');let o=line(x-14,y,x+290,y,MUTED,1,dash);
 o+=arrow(x,y,x+U,y,INK,4)+text(x+U/2,y+20,N[0]);if(q>=2)o+=arrow(x,y,x+C,y-M,BLUE,4)+text(x+C/2-8,y-M/2-8,N[1],'end',BLUE)+line(x+C,y-M,x+C,y,MUTED,1.2,dash);
 if(q>=3)o+=arrow(x+U,y,x+C,y-M,WARM,4)+text((U+C)/2+x+10,y-M/2+(C>U?14:-6),N[2],'start',WARM);
 return {svg:o,size:[370,220],label:'Speeds at the edge of a wheel: the wheel, the water, and the water as seen from the wheel'};
}
const velScene=a=>{const s=vel(a),C=num(a.cu);return {size:s.size,label:s.label,follow:'Turn the water with the wheel',load:u=>vel({...a,cu:lerp(0,C,u),top:Math.max(C,num(a.u))}).svg,steps:[{say:'The wheel moves with u. The water moves with c when you stand beside the machine.',draw:u=>vel({...a,cm:num(a.cm)},u<.5?1:2).svg},{say:'From the wheel, you see w. It joins the tips of u and c, and it follows the blade.',draw:()=>s.svg},{say:'Only the part of c along u gives torque. Its length is the shadow of c on the line of u.',draw:u=>{const {k,x,y}=velPlan(a);return s.svg+line(x,y+6,x+C*k*u,y+6,BLUE,6)}}]}};

export const flowDraws={nozzle:a=>nozzle(a),vel:a=>vel(a),plot,film,gate:a=>gate(a),hull,patch:a=>patch(a),pipe:a=>pipe(a),jet};
export const flowScenes={nozzle:nozzleScene,vel:velScene,plot:plotScene,film:filmScene,gate:gateScene,hull:hullScene,patch:patchScene,pipe:pipeScene,jet:jetScene};
// Answers on these figures: pick a point on a curve, press a gate, sink a box, turn a blade.
export function flowAct({args},act,value){
 const v=value??act.min;
 if(act.kind==='pick'){const s=plot(args),{F,X,Y,y0,y1,back}=plotPlan(args),y=Math.max(y0,Math.min(y1,F[0](v)));return {size:s.size,label:s.label,svg:s.svg+line(X(v),184,X(v),Y(y),INK,1.5,dash)+dot(X(v),Y(y),INK,9),at:x=>back(x)}}
 if(act.kind==='press'){const s=gate(args),{P,back}=gatePlan(args);return {size:s.size,label:s.label,svg:s.svg+push(args,v,'F')+dot(...P(v),INK,9),at:back}}
 if(act.kind==='sink'){const at=d=>hullAt({...args,d:Math.max(.01,d)}),s=at(v),B=num(args.b),k=Math.min(190/B,105/num(args.high));return {size:s.size,label:s.label,svg:s.svg+dot(180-B*k/2,96+v*k,INK,9),at:(x,y)=>(y-96)/k}}
 if(act.kind==='flow'){const s=patch(args),[x,y]=args.at.split(' ').map(num),[p,q]=patchPlan(args).S(x,y),c=Math.cos(v*rad),d=Math.sin(v*rad);return {size:s.size,label:s.label,svg:s.svg+arrow(p,q,p+c*58,q-d*58,INK,4)+dot(p+c*58,q-d*58,INK,9),at:(X,Y)=>(Math.atan2(q-Y,X-p)/rad+360)%360}}
 if(act.kind==='blade'){const s=jetAt({...args,turn:v}),p=[205+36*Math.sin(v*rad),118-36*(1-Math.cos(v*rad))];return {size:s.size,label:s.label,svg:s.svg+dot(p[0]+8*Math.sin(v*rad),p[1]+8*Math.cos(v*rad),INK,9),at:(x,y)=>Math.max(0,Math.atan2(x-205,y-82)/rad)}}
 if(act.kind==='back'){const s=nozzle({...args,pb:v});return {size:s.size,label:s.label,svg:s.svg+dot(301,206-v*84,INK,9),at:(x,y)=>(206-y)/84}}
 if(act.kind==='swirl'){const a={...args,cu:v,top:act.max},s=vel(a),{k,x,y}=velPlan(a);return {size:s.size,label:s.label,svg:s.svg+dot(x+v*k,y-num(args.cm)*k,INK,9),at:X=>(X-x)/k}}
 return null;
}
export const actNames={back:'Pressure outside',swirl:'Swirl of the water',pick:'Place on the axis',press:'Distance from the upper edge',sink:'Depth under water',blade:'Angle of the blade',flow:'Direction'};
