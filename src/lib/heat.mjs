// Figures for heat transfer: walls, fins, bodies that cool, view factors, heat exchangers and the boiling curve.
// Each one has a still drawing, a moving scene and a way to answer on the figure.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const lerp=(a,b,u)=>a+(b-a)*u,num=x=>Number(String(x).replace('−','-')),list=t=>String(t??'').split(' / ').filter(Boolean),nums=t=>String(t).split(' ').map(num);
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(3))).replace('-','−');
const block=(x,y,w,h,o)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${WARM}" fill-opacity="${n(o*10)/10}"/>`;
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// ---- A flat wall between two airs. layers: 'thickness in mm, k, name / …'; hi, ho: 0 means that in or out is the temperature of the surface.
export function wallPlan({in:a,out:b,hi=0,ho=0,layers}){
 const L=list(layers).map(l=>{const [t,k,...name]=l.split(' ');return {t:num(t),k:num(k),name:name.join(' ')}}),R=[num(hi)?1/num(hi):0,...L.map(l=>l.t/1000/l.k),num(ho)?1/num(ho):0],all=R.reduce((x,y)=>x+y,0),q=(num(a)-num(b))/all,T=[num(a)];
 for(const r of R)T.push(T.at(-1)-q*r);
 const W=L.reduce((s,l)=>s+l.t,0),x0=num(hi)?84:58,w=num(ho)?(num(hi)?212:238):(num(hi)?238:264),edge=[0];for(const l of L)edge.push(edge.at(-1)+l.t);
 const top=Math.max(num(a),num(b)),low=Math.min(num(a),num(b)),Y=t=>172-(t-low)/(top-low||1)*126,X=mm=>x0+mm/W*w;
 return {L,R,q,T,W,edge,X,Y,back:x=>(x-x0)/w*W,at:mm=>{let i=0;while(i<L.length-1&&mm>edge[i+1])i++;return lerp(T[i+1],T[i+2],(mm-edge[i])/L[i].t)}};
}
function wall(a,u=a.ask?0:1){
 const p=wallPlan(a),{L,T,X,Y,edge}=p;let o='';
 L.forEach((l,i)=>{o+=`<rect x="${n(X(edge[i]))}" y="36" width="${n(X(edge[i+1])-X(edge[i]))}" height="144" fill="${i%2?WARM:BLUE}" fill-opacity="${i%2?.12:.16}" stroke="${INK}" stroke-width="2"/>`+text((X(edge[i])+X(edge[i+1]))/2,199+(i%2?16:0),l.name)});
 const left=num(a.hi??0)?24:X(0),right=num(a.ho??0)?X(p.W)+58:X(p.W),pts=[[left,Y(T[0])]];if(num(a.hi??0))pts.push([X(0)-22,Y(T[0])]);L.forEach((l,i)=>pts.push([X(edge[i]),Y(T[i+1])]));pts.push([X(p.W),Y(T.at(-2))]);if(num(a.ho??0))pts.push([X(p.W)+22,Y(T.at(-1))],[right,Y(T.at(-1))]);
 if(u>0){const k=u*(pts.length-1),m=Math.floor(k),P=pts.slice(0,m+1);if(m<pts.length-1)P.push([lerp(pts[m][0],pts[m+1][0],k-m),lerp(pts[m][1],pts[m+1][1],k-m)]);o+=pathOf(P,WARM,4);if(a.level!==undefined&&u>=1)o+=line(left,Y(num(a.level)),right,Y(num(a.level)),MUTED,1.3,dash)}
 return {svg:o+text(8,Y(T[0])-12,say(T[0])+' °C','start',WARM)+text(364,Y(T.at(-1))-12,say(T.at(-1))+' °C','end',BLUE),size:[372,226],label:'A cut through a wall between a warm and a cold side'};
}
const wallScene=a=>{const s=wall({...a,ask:undefined}),p=wallPlan(a),hot=(u,o='')=>{for(let i=0;i<5;i++){const x=p.X(0)+((i/5+u)%1)*p.X(p.W)-((i/5+u)%1)*p.X(0);o+=dot(x,24,WARM,4)}return o};return {size:s.size,label:s.label,follow:'Let the heat pass',load:u=>wall(a).svg+hot(u),steps:[{say:'The same heat passes each layer, one after the other.',draw:u=>wall({...a,ask:1}).svg+hot(u)},{say:'So the temperature falls most where the resistance is largest.',draw:u=>wall({...a,ask:undefined},u).svg+hot(u)},...(a.level!==undefined?[{say:`The dashed line shows ${say(num(a.level))} °C. Look where it meets the red line.`,draw:u=>{const x=lerp(0,p.W,u),hit=span(400,v=>v*p.W).find(m=>(p.at(m)-num(a.level))*(p.T[1]-num(a.level))<=0)??p.W;return s.svg+dot(p.X(Math.min(x,hit)),p.Y(p.at(Math.min(x,hit))),INK,7)+(x>=hit?line(p.X(hit),p.Y(num(a.level)),p.X(hit),180,INK,2,dash):'')}}]:[])]}};

// ---- A fin. m in 1/m, L in mm; max: length that fits into the figure. The curve below shows T − T_air as a share of the value at the base.
const finPlan=({m,L,max})=>{const k=270/num(max??L),l=num(L),M=num(m)*l/1000;return {k,l,M,at:v=>Math.cosh(M*(1-v))/Math.cosh(M),X:v=>62+v*l*k,Y:s=>206-s*92}};
function fin(a,u=1){
 const p=finPlan(a),{X,Y}=p,N=24;let o='';for(let i=0;i<N;i++)o+=block(X(i/N),52,p.l*p.k/N+.6,24,.1+.75*p.at((i+.5)/N)*u);
 o+=`<rect x="62" y="52" width="${n(p.l*p.k)}" height="24" fill="none" stroke="${INK}" stroke-width="2"/>`+box(34,30,28,68)+line(62,206,336,206)+line(62,206,62,108)+text(56,Y(1)+5,'1','end')+text(56,Y(.5)+5,'0.5','end')+text(56,211,'0','end')+line(58,Y(.5),62,Y(.5))+text(336,224,'along the fin','end');
 for(let i=1;i<5;i++){const s=p.at(i/5)*u;if(s>.03)o+=arrow(X(i/5),48,X(i/5),48-34*s,WARM,2.5)}
 if(!a.ask)o+=pathOf(span(40,v=>[X(v*Math.max(.02,u)),Y(p.at(v*Math.max(.02,u)))]),WARM,3.5);
 return {svg:o,size:[360,230],label:'A fin on a warm wall, and its temperature above the air along its length'};
}
const finScene=a=>{const s=fin({...a,ask:undefined});return {size:s.size,label:s.label,follow:'Let the heat run out',load:u=>fin(a,u).svg,steps:[{say:'Heat runs along the fin and leaves through its sides on the way.',draw:u=>fin({...a,ask:1},u).svg},{say:'So the fin gets colder towards the tip. The curve gets flat there, since almost no heat is left to pass.',draw:u=>fin({...a,ask:undefined},Math.max(.02,u)).svg}]}};

// ---- A plate that cools on both sides. Bi = hL/k with half of the thickness; Fo = αt/L²; per: Fourier number for one unit of the answer.
const roots=new Map();
const rootsOf=Bi=>{if(!roots.has(Bi))roots.set(Bi,Array.from({length:14},(_,i)=>{let a=i*Math.PI+1e-9,b=i*Math.PI+Math.PI/2-1e-9;for(let j=0;j<50;j++){const m=(a+b)/2;if(m*Math.tan(m)>Bi)b=m;else a=m}return (a+b)/2}));return roots.get(Bi)};
export const slabAt=(Bi,Fo,x)=>Fo<=0?1:Math.min(1,Math.max(0,rootsOf(num(Bi)).reduce((s,z)=>s+4*Math.sin(z)/(2*z+Math.sin(2*z))*Math.exp(-z*z*Fo)*Math.cos(z*x),0)));
function slab(a,Fo=num(a.Fo)){
 void a.per; // read by the answer on the figure
 const X=v=>180+v*96,Y=s=>190-s*140,S=span(48,u=>{const v=u*2-1;return [v,slabAt(a.Bi,Fo,v)]});let o='';for(let i=0;i<48;i++)o+=block(X(-1)+i*4,50,4.5,140,.08+.6*S[i][1]);
 o+=`<rect x="84" y="50" width="192" height="140" fill="none" stroke="${INK}" stroke-width="2"/>`+pathOf(S.map(([v,s])=>[X(v),Y(s)]),INK,3.5)+line(180,46,180,194,MUTED,1.2,dash);
 for(const [v,t] of [[1,'1'],[.5,'0.5'],[0,'0']])o+=line(78,Y(v),84,Y(v),INK,1.5)+text(73,Y(v)+5,t,'end');
 for(const y of [80,120,160]){const s=slabAt(a.Bi,Fo,1);if(s>.04)o+=arrow(280,y,280+36*s,y,WARM,2.5)}
 return {svg:o+text(180,212,'middle')+text(20,34,'T − T_air, as a share of the start','start'),size:[360,222],label:'A cut through a warm plate that cools on both sides, with its temperature'};
}
const slabScene=a=>{const s=slab(a),F=num(a.Fo);return {size:s.size,label:s.label,follow:'Let time pass',load:u=>slab(a,F*u).svg,steps:[{say:'First only the skin gets colder. The middle does not feel anything yet.',draw:u=>slab(a,Math.min(.06,F)*u).svg},{say:'Then the whole curve sinks and keeps its shape.',draw:u=>slab(a,lerp(Math.min(.06,F),F,u)).svg}]}};

// ---- A small plate below a disc. R: radius of the disc, h: height, max: largest height in the figure.
const discPlan=({R,h,max})=>{const k=Math.min(130/num(max??h),120/num(R));return {k,r:num(R)*k,y:196-num(h)*k,share:num(R)**2/(num(R)**2+num(h)**2)}};
function disc(a,u=1){
 void a.ask;
 const {r,y}=discPlan(a);let o=`<path d="M180 194L${n(180-r)} ${n(y)}L${n(180+r)} ${n(y)}Z" fill="${WARM}" fill-opacity="${n(.2*u*10)/10}"/>`;
 for(let i=1;i<12;i++){const b=(i*15-90)*Math.PI/180,q=Math.min(1,u*1.2),hit=Math.abs(Math.tan(b))*(194-y)<=r,l=(hit?(194-y)/Math.cos(b):Math.min(150,Math.abs(160/(Math.sin(b)||.01))))*q;o+=line(180,194,180+l*Math.sin(b),194-l*Math.cos(b),hit?WARM:MUTED,hit?2.5:1.3,hit?'':dash)}
 o+=line(180-r,y,180+r,y,INK,6)+line(166,197,194,197,INK,6)+both(180+r+14,y,180+r+14,194)+text(180+r+22,(y+194)/2+5,a.name??'h','start')+text(180,Math.max(14,y-12),a.disc??'R');
 return {svg:o,size:[372,214],label:'A small plate below a round disc, with the rays that leave the plate'};
}
const discScene=a=>{const s=disc(a);return {size:s.size,label:s.label,follow:'Send out the rays',load:u=>disc(a,u).svg,steps:[{say:'The small plate sends rays to all sides of the half space above it. Only the red ones meet the disc.',draw:u=>disc(a,u).svg},{say:'The view factor is the share of the energy that arrives. Upright rays carry more than flat ones, so do not count the rays.',draw:()=>s.svg}]}};

// ---- Two streams in a heat exchanger. h: 'in out', c: 'in out' in °C, flow: counter or parallel.
export function swapPlan({h,c,flow='counter',min=0,max}){
 const [a,b]=nums(h),[p,q]=nums(c),L=flow==='counter'?[a-q,b-p]:[a-p,b-q],d=v=>Math.abs(L[0]-L[1])<1e-6||L[0]<=0||L[1]<=0?lerp(L[0],L[1],v):L[0]*(L[1]/L[0])**v,g=v=>Math.abs(L[0]-L[1])<1e-6?v:(L[0]-d(v))/(L[0]-L[1]),top=num(max??a),low=num(min);
 return {ends:L,hot:v=>lerp(a,b,g(v)),cold:v=>flow==='counter'?lerp(q,p,g(v)):lerp(p,q,g(v)),X:v=>58+v*244,Y:t=>184-(t-low)/(top-low)*146,top,low};
}
function swap(a,u){
 void a.set;
 const s=swapPlan(a),{X,Y}=s,back=(a.flow??'counter')==='counter',H=span(30,v=>[X(v),Y(s.hot(v))]),C=span(30,v=>[X(v),Y(s.cold(v))]),[h1,h2]=nums(a.h),[c1,c2]=nums(a.c),N=list(a.names),ask=x=>a.ask===x?'?':say({h2,c2}[x]??0);
 let o=line(58,184,302,184)+line(58,184,58,30)+line(302,184,302,30,MUTED,1.2);const mid=f=>[X(.52),Y(f(.52)),X(.56),Y(f(.56))];
 if(a.ask!=='h2')o+=pathOf(H,WARM,4)+arrow(...mid(s.hot),WARM,4);if(a.ask!=='c2'){const [x1,y1,x2,y2]=mid(s.cold);o+=pathOf(C,BLUE,4)+(back?arrow(x2-X(.08)+X(0),y2,x1-X(.08)+X(0),y1,BLUE,4):arrow(x1,y1,x2,y2,BLUE,4))}
 const tag=(x,t,y,c,side)=>text(x,Y(y)+5,t,side,c),L=back?[c2,c1]:[c1,c2],lt=back?ask('c2'):say(c1),rt=back?say(c1):ask('c2');
 const near=(p,q)=>Math.abs(Y(p)-Y(q))<15?8:0,l=near(h1,L[0]),r=near(h2,L[1]);
 o+=text(46,Y(h1)+5-l,say(h1),'end',WARM)+text(46,Y(L[0])+5+l,lt,'end',BLUE)+text(314,Y(h2)+5-r,ask('h2'),'start',WARM)+text(314,Y(L[1])+5+r,rt,'start',BLUE)+text(180,206,'along the wall')+text(58,20,'temperature in °C','start');
 if(N.length)o+=text(332,Y(h2)+(r?-22:-14),N[0],'middle',WARM)+text(332,Y(L[1])+(r?30:24),N[1],'middle',BLUE);
 if(u!==undefined)for(let i=0;i<4;i++){const v=(i/4+u)%1,w=back?1-v:v;if(a.ask!=='h2')o+=dot(X(v),Y(s.hot(v)),WARM,6);if(a.ask!=='c2')o+=dot(X(w),Y(s.cold(w)),BLUE,6)}
 return {svg:o,size:[366,216],label:`Temperatures of two streams along a heat exchanger in ${back?'counterflow':'parallel flow'}`};
}
const swapScene=a=>{const full={...a,ask:undefined},s=swap(full),p=swapPlan(full),{X,Y}=p;return {size:s.size,label:s.label,follow:'Let both streams run',load:u=>swap(a,u).svg,steps:[{say:'The hot stream gives heat and gets colder. The cold stream takes the same heat.',draw:u=>swap(full,u).svg},{say:`The differences at the two ends are ${say(p.ends[0])} K and ${say(p.ends[1])} K.`,draw:u=>s.svg+both(X(0)+8,Y(p.hot(0)),X(0)+8,lerp(Y(p.hot(0)),Y(p.cold(0)),u),INK)+(u>.5?both(X(1)-8,Y(p.hot(1)),X(1)-8,lerp(Y(p.hot(1)),Y(p.cold(1)),u*2-1),INK):'')}]}};

// ---- The boiling curve of water at 100 kPa. Points of log10: excess temperature in K, heat flux in W/m² (typical values).
const POOL=[[1,2.9],[5,3.9],[10,5.1],[20,5.88],[30,6.08],[60,5.3],[120,4.45],[300,4.9],[1000,5.75],[3000,6.6]].map(([t,q])=>[Math.log10(t),q]);
export const boilAt=T=>{const x=Math.log10(Math.max(1,T));let i=0;while(i<POOL.length-2&&x>POOL[i+1][0])i++;const k=j=>j<=0||j>=POOL.length-1?0:(()=>{const a=(POOL[j][1]-POOL[j-1][1])/(POOL[j][0]-POOL[j-1][0]),b=(POOL[j+1][1]-POOL[j][1])/(POOL[j+1][0]-POOL[j][0]);return a*b<=0?0:2*a*b/(a+b)})(),slope=j=>j===0?2:j===POOL.length-1?1.8:k(j),[x0,y0]=POOL[i],[x1,y1]=POOL[i+1],h=x1-x0,s=(x-x0)/h;return 10**((1+2*s)*(1-s)**2*y0+s*(1-s)**2*h*slope(i)+s*s*(3-2*s)*y1+s*s*(s-1)*h*slope(i+1))};
const BX=T=>60+Math.log10(Math.max(1,T))/3.48*270,BY=q=>190-(Math.log10(q)-2.7)/4*150;
function boil(a){
 void a.mark;
 let o=line(60,190,334,190)+line(60,190,60,34)+text(334,226,'wall above boiling point, in K','end')+text(60,22,'heat flux in kW/m²','start');
 for(const T of [1,10,100,1000])o+=line(BX(T),190,BX(T),195,INK,1.5)+text(BX(T),209,T);for(const q of [1,10,100,1000])o+=line(55,BY(q*1000),60,BY(q*1000),INK,1.5)+text(52,BY(q*1000)+5,q,'end');
 o+=pathOf(span(120,u=>{const T=10**(u*3.45);return [BX(T),BY(boilAt(T))]}),BLUE,3);for(const m of list(a.mark)){const [T,...t]=m.split(' ');o+=dot(BX(num(T)),BY(boilAt(num(T))))+text(BX(num(T))+(num(T)<20?-9:9),BY(boilAt(num(T)))-9,t.join(' '),num(T)<20?'end':'start')}
 return {svg:o,size:[366,234],label:'The boiling curve of water: heat flux against the excess temperature of the wall, both on logarithmic axes'};
}
const boilScene=a=>{const s=boil(a),P=T=>[BX(T),BY(boilAt(T))],trail=(p,q,u)=>pathOf(span(40,v=>P(10**lerp(Math.log10(p),lerp(Math.log10(p),Math.log10(q),u),v))),WARM,5)+dot(...P(10**lerp(Math.log10(p),Math.log10(q),u)),WARM,8);let hi=300;while(boilAt(hi)<boilAt(30)&&hi<3000)hi+=5;return {size:s.size,label:s.label,follow:'Heat the wall',load:u=>s.svg+dot(...P(10**(u*3.4)),WARM,8),steps:[{say:'More and more bubbles leave the wall. Each kelvin brings much more heat.',draw:u=>s.svg+trail(1,30,u)},{say:'At the top, so much steam leaves that the water no longer reaches the wall.',draw:()=>s.svg+trail(1,30,1)},{say:`If a heater forces the same heat flux, the wall jumps to about ${Math.round(hi/100)*100} K above boiling. This is burnout.`,draw:u=>s.svg+trail(1,30,1)+line(BX(30),BY(boilAt(30)),lerp(BX(30),BX(hi),u),BY(boilAt(30)),WARM,3,dash)+dot(lerp(BX(30),BX(hi),u),BY(boilAt(30)),WARM,8)}]}};

export const heatDraws={wall:a=>wall(a),fin:a=>fin(a),slab:a=>slab(a),disc:a=>disc(a),swap:a=>swap(a),boil};
export const heatScenes={wall:wallScene,fin:finScene,slab:slabScene,disc:discScene,swap:swapScene,boil:boilScene};
// Answers on these figures: a depth in a wall, the length of a fin, a time, a height, an outlet temperature, an excess temperature.
export function heatAct({args},act,value){
 const v=value??act.min;let s;
 if(act.kind==='depth'){s=wall(args);const {X,back}=wallPlan(args);return {...s,svg:s.svg+line(X(v),30,X(v),186,INK,3)+dot(X(v),30,INK,9),at:x=>back(x)}}
 if(act.kind==='long'){const a={...args,L:Math.max(act.step,v),max:act.max},p=finPlan(a);s=fin(a);return {...s,svg:s.svg+dot(p.X(1),64,INK,9),at:x=>(x-62)/p.k}}
 if(act.kind==='wait'){s=slab(args,v*num(args.per??1));const X=t=>84+t/act.max*192;return {size:[360,250],label:s.label,svg:s.svg+line(84,236,276,236)+dot(X(v),236,INK,9),at:x=>(x-84)/192*act.max}}
 if(act.kind==='lift'){const a={...args,h:Math.max(act.step,v),max:act.max},p=discPlan(a);s=disc(a);return {...s,svg:s.svg+dot(180,p.y,INK,9),at:(x,y)=>(196-y)/p.k}}
 if(act.kind==='outlet'){const cold=args.set!=='h',a=cold?{...args,ask:undefined,c:nums(args.c)[0]+' '+v}:{...args,ask:undefined,h:nums(args.h)[0]+' '+v},p=swapPlan(a),left=cold&&(args.flow??'counter')==='counter';s=swap(a);return {...s,svg:s.svg+dot(p.X(left?0:1),p.Y(v),INK,9),at:(x,y)=>p.low+(184-y)/146*(p.top-p.low)}}
 if(act.kind==='excess'){s=boil(args);const T=Math.max(1,v);return {...s,svg:s.svg+line(BX(T),190,BX(T),BY(boilAt(T)),INK,1.5,dash)+dot(BX(T),BY(boilAt(T)),INK,9),at:x=>10**((x-60)/270*3.48)}}
 return null;
}
export const heatNames={depth:'Depth in the wall',long:'Length of the fin',wait:'Time',lift:'Height of the disc',outlet:'Outlet temperature',excess:'Wall above boiling point'};
