// Figures for machine parts: key, ball bearing, journal bearing, helical spring, bolted joint, bolt group, clutch and shoe brake.
// Each one has a still drawing and a moving scene. The spring can also be pressed to give an answer.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,curl,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),list=t=>String(t??'').split(' / ').filter(Boolean),lerp=(a,b,u)=>a+(b-a)*u;
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(3))).replace('-','−');
const disc=(x,y,r,fill='none',c=INK,w=2,extra='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const soft=(x,y,r)=>disc(x,y,r,BLUE,INK,2,'fill-opacity=".16"');
const solid=(x,y,w,h,c,o=1)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(Math.max(0,h))}" fill="${c}" fill-opacity="${o}"/>`;
// ---- A key between shaft and hub, seen along the shaft. u: how hard the shaft turns; show: shear or crush.
function key(a,u=0,show=a.show){
 const x=150,y=118,r=62,w=30,h=32,s=u*5;let o=disc(x,y,96,'var(--paper)',INK,2)+soft(x,y,r)+solid(x-w/2,y-r-h/2,w,h,'var(--panel)')+box(x-w/2+s/2,y-r,w,h/2)+box(x-w/2,y-r-h/2,w,h/2);
 if(show==='shear')o+=line(x-w/2-6,y-r,x+w/2+6,y-r,WARM,5);
 if(show==='crush')o+=line(x-w/2,y-r+1,x-w/2,y-r+h/2,WARM,6)+line(x+w/2,y-r-h/2,x+w/2,y-r-1,WARM,6);
 if(u>0||show)o+=arrow(x-w/2-42,y-r+h/4,x-w/2-4,y-r+h/4,WARM,3)+arrow(x+w/2+42,y-r-h/4,x+w/2+4,y-r-h/4,BLUE,3);
 o+=curl(x,y,34,-60,200)+text(x,y+5,a.T??'T')+both(x,y+r+8,x-r,y+r+8)+text(x-r/2,y+r+26,'d/2');
 return {svg:o+text(262,52,a.w??'width w','start')+text(262,72,a.h??'height h','start')+text(262,92,a.l??'length l','start')+text(262,182,'hub','start')+line(256,177,x+80,y+36,MUTED,1.2)+text(262,204,'shaft','start')+line(256,199,x+36,y+36,MUTED,1.2),size:[360,222],label:'A key sits half in the shaft and half in the hub'};
}
const keyScene=a=>({size:[360,222],label:key(a).label,follow:'Turn the shaft',load:u=>key(a,u,undefined).svg,steps:[{say:'The shaft pushes the lower half of the key. The hub holds the upper half. The force is F = 2T/d.',draw:u=>key(a,u,undefined).svg},{say:'Shear: the two forces want to cut the key along the area w · l.',draw:()=>key(a,1,'shear').svg},{say:'Crushing: each side presses on only half of the height, so the area is (h/2) · l.',draw:()=>key(a,1,'crush').svg}]});
// ---- A ball bearing. turn: angle of the inner ring; the balls follow with about 40% of it.
function bearing(a,turn=0,show=1){
 const x=180,y=112,N=9,R=66,b=15;let o=disc(x,y,98,'var(--paper)')+soft(x,y,98)+disc(x,y,R+b,'var(--paper)')+disc(x,y,R-b,BLUE,INK,2,'fill-opacity=".16"')+disc(x,y,28,'var(--paper)');
 for(let i=0;i<N;i++){const t=(90+i*360/N+turn*.4)*rad,p=[x+R*Math.cos(t),y+R*Math.sin(t)],q=Math.max(0,Math.sin(t))**1.5,s=(turn*2.6)*rad;o+=disc(...p,b-1.5,show&&q>.15?WARM:'var(--panel)',INK,2,show&&q>.15?`fill-opacity="${n(.2+.7*q)}"`:'')+line(p[0]-8*Math.cos(s),p[1]-8*Math.sin(s),p[0]+8*Math.cos(s),p[1]+8*Math.sin(s),INK,1.3)}
 const m=turn*rad;o+=line(x+30*Math.cos(m),y+30*Math.sin(m),x+48*Math.cos(m),y+48*Math.sin(m),INK,4);
 return {svg:o+arrow(x,y-24,x,y+22,WARM,5)+text(x+108,y+5,'load '+(a.P??'P'),'start'),size:[360,222],label:'A ball bearing. The lower balls carry the load'};
}
const bearingScene=a=>({size:[360,222],label:bearing(a).label,follow:'Turn the shaft',load:u=>bearing(a,360*u).svg,steps:[{say:'The balls roll between the rings. They go round slower than the shaft.',draw:u=>bearing(a,300*u,0).svg},{say:'Only the lower balls carry the load. Each point of the ring is pressed again and again, and so it gets tired.',draw:u=>bearing(a,300+300*u).svg}]});
// ---- A journal bearing. e: eccentricity ratio from 0 (centre) to 1 (contact). The shaft sits beside the line of the load (short bearing).
export const journalAt=e=>({angle:Math.atan(Math.PI*Math.sqrt(1-e*e)/(4*e||1e-9))/rad});
function journal(a,e=num(a.e??.6),turn=0,press=0){
 const x=170,y=116,R=92,c=26,t=(90-journalAt(e).angle)*rad,p=[x+c*e*Math.cos(t),y+c*e*Math.sin(t)],m=-turn*rad;
 let o=box(x-112,y-108,224,216)+disc(x,y,R,'var(--paper)',INK,2)+disc(x,y,R,WARM,INK,2,'fill-opacity=".14"');
 if(press)for(let i=1;i<8;i++){const f=t+(i*18-10)*rad,g=Math.sin(i/8*Math.PI)*press*34;if(g>4){const q=r=>[x+r*Math.cos(f),y+r*Math.sin(f)];o+=arrow(...q(R+g),...q(R),WARM,2.5)}}
 o+=disc(...p,R-c,'var(--panel)')+soft(...p,R-c)+line(p[0],p[1],p[0]+50*Math.cos(m),p[1]+50*Math.sin(m),INK,3)+curl(...p,42,330,190)+arrow(p[0],p[1],p[0],p[1]+48,INK,4)+text(p[0]+8,p[1]+46,a.W??'W','start')+disc(...p,3,INK)+disc(x,y,3,WARM,WARM);
 if(a.h&&!press)o+=text(x+122,y+80,a.h,'start');
 return {svg:o,size:[360,250],label:'A shaft in a journal bearing with oil. The gap is drawn much too large'};
}
const journalScene=a=>{const e=num(a.e??.6);return {size:[360,250],label:journal(a).label,follow:'Start the shaft',load:u=>journal(a,lerp(.999,e,Math.min(1,u*1.3)),720*u).svg,steps:[{say:'At rest, the shaft lies on the metal at the lowest point.',draw:()=>journal(a,.999).svg},{say:'It turns and drags oil into the narrow gap. The pressure lifts the shaft and moves it to the side.',draw:u=>journal(a,lerp(.999,e,u),540*u,u).svg},{say:'Now nothing touches. The pressure in the wedge carries the load.',draw:u=>journal(a,e,540+360*u,1).svg}]}};
// ---- A helical spring on a plate. d wire, D coil, coils: active coils, G in GPa, F in N. sag in mm is drawn with the factor k.
export const coilPlan=({d,D,coils,G=80})=>{[d,D,coils,G]=[d,D,coils,G].map(num);return {k:G*1000*d**4/(8*D**3*coils),C:D/d}};
function coil(a,sag=0,twist=0){
 const N=Math.min(12,num(a.coils)),W=Math.min(56,18+num(a.D)*.9),d=Math.max(4,Math.min(12,num(a.d)*1.6)),free=130,k=num(a.scale??1.6),top=40+sag*k,step=(184-top)/N;let o=line(60,192,300,192,INK,3);
 for(let i=0;i<N;i++){const y=top+i*step;o+=line(180+W,y+step/2,180-W,y+step,MUTED,d*.8)}
 for(let i=0;i<N;i++){const y=top+i*step;o+=line(180-W,y,180+W,y+step/2,twist?WARM:BLUE,d,'stroke-linecap="round"')}
 void [free,a.x,a.sag,a.scale,a.show];o+=box(110,top-16,140,12);if(sag>0)o+=arrow(180,Math.max(2,top-46),180,top-18,WARM,5);
 return {svg:o+(sag>0&&!a.ask?line(256,40,310,40,MUTED,1.3,dash)+line(256,top,310,top,MUTED,1.3,dash)+(sag*k>14?both(300,40,300,top):'')+text(308,(40+top)/2+5,a.sag??say(sag)+' mm','start'):'')+text(20,60,a.F??'','start')+text(20,80,a.k??'','start')+text(20,214,`d = ${a.d} · D = ${a.D} · ${a.coils} coils`,'start'),size:[372,224],label:'A helical spring on a plate',at:(x,y)=>(y-24)/k};
}
const coilScene=a=>{const s=num(a.x??20);return {size:[372,224],label:coil(a).label,follow:'Press the spring',load:u=>coil({...a,ask:1},s*u).svg,steps:[{say:'The force presses the spring, and all coils share the way.',draw:u=>coil(a,s*u).svg},{say:'In the wire itself, the force acts at the arm D/2. So it twists the wire.',draw:()=>coil(a,s,1).svg}]}};
// ---- A bolted joint. F: preload, C: share of the bolt, P: outer force. The parts cannot pull, so they separate.
export const jointPlan=({F,C,P})=>{[F,C,P]=[F,C,P].map(num);const part=F/(1-C),open=P>part;return {part,open,bolt:open?P:F+C*P,clamp:open?0:F-(1-C)*P}};
function joint(a,P=a.ask?0:num(a.P)){
 const p=jointPlan({...a,P}),max=Math.max(num(a.F),jointPlan({...a,P:a.P}).bolt)*1.15,H=v=>v/max*140,g=p.open?Math.min(12,4+(P-p.part)/p.part*20):0,y=112;
 let o=box(40,y-34-g,140,34)+box(40,y,140,34)+solid(100,y-36-g,20,72+g,'var(--panel)')+box(100,y-34-g,20,68+g)+box(88,y-50-g,44,16)+box(88,y+34,44,16);
 if(P>0)o+=arrow(60,y-38-g,60,y-38-g-14-26*P/num(a.P),WARM,4)+arrow(60,y+38,60,y+52+26*P/num(a.P),WARM,4)+text(70,y-66-g,'P','start',WARM);
 if(!p.open)for(const x of [52,74,146,168])o+=arrow(x,y-4-20*p.clamp/num(a.F),x,y-1,BLUE,2);
 if(!a.ask)o+=line(216,184,350,184)+solid(232,184-H(p.bolt),40,H(p.bolt),INK,.75)+solid(296,184-H(p.clamp),40,H(p.clamp),BLUE,.75)+text(252,202,'bolt')+text(316,202,'parts');
 if(!a.ask)o+=text(252,178-H(p.bolt),say(p.bolt))+text(316,178-H(p.clamp),say(p.clamp));
 return {svg:o+text(20,214,`preload ${say(num(a.F))} kN${a.ask?'':` · C = ${say(num(a.C))}`}`,'start'),size:[360,224],label:'A bolted joint with an outer force. Bars show the force in the bolt and between the parts'};
}
const jointScene=a=>{const p=jointPlan(a),b={...a,ask:undefined},P=num(a.P);return {size:[360,224],label:joint(a).label,follow:'Pull at the joint',load:u=>joint(a,P*u).svg,steps:[{say:'The preload stretches the bolt and presses the parts. Both forces are equal.',draw:()=>joint(b,0).svg},{say:'The outer force comes. The parts lose most of it, and the bolt gets only its small share C.',draw:u=>joint(b,Math.min(P,p.part)*u).svg},...(p.open?[{say:'The parts have separated. From here on, the bolt carries all of the force.',draw:u=>joint(b,lerp(p.part,P,u)).svg}]:[])]}};
// ---- A bolt group in a plate. pts: places in mm, P: force down (kN), at: its place in mm from the left.
export function boltPlan({pts,P,at}){
 const q=list(pts).map(p=>p.split(' ').map(num)),N=q.length,c=[0,1].map(i=>q.reduce((s,p)=>s+p[i],0)/N),e=num(at)-c[0],J=q.reduce((s,p)=>s+(p[0]-c[0])**2+(p[1]-c[1])**2,0),F=num(P);
 return {q,c,e,J,direct:F/N,forces:q.map(([x,y])=>{const k=J?F*e/J:0,t=[k*(y-c[1]),-k*(x-c[0])],s=[t[0],t[1]-F/N];return {turn:t,sum:s,size:Math.hypot(...s)}})};
}
function bolts(a,stage=0,u=1){
 const p=boltPlan(a),xs=p.q.map(q=>q[0]),ys=p.q.map(q=>q[1]),x1=Math.max(...xs,num(a.at)),x0=Math.min(...xs),y0=Math.min(...ys),y1=Math.max(...ys),k=Math.min(230/(x1-x0||1),96/(y1-y0||1)),S=([x,y])=>[56+(x-x0)*k,112-(y-(y0+y1)/2)*k],big=Math.max(...p.forces.map(f=>f.size),p.direct),f=52/big,C=S(p.c),L=S([num(a.at),p.c[1]]);
 let o=box(30,112-(y1-y0)*k/2-26,Math.max(...xs.map(x=>S([x,0])[0]))+4,(y1-y0)*k+52)+line(Math.max(...xs.map(x=>S([x,0])[0]))+34,112,L[0]+4,112,INK,8)+arrow(L[0],112,L[0],172,INK,5)+text(L[0]-8,186,a.name??say(num(a.P))+' kN','end')+line(C[0]-6,C[1],C[0]+6,C[1],MUTED,2)+line(C[0],C[1]-6,C[0],C[1]+6,MUTED,2);
 const top=Math.max(...p.forces.map(g=>g.size));
 p.q.forEach((q,i)=>{const s=S(q),g=p.forces[i],to=(v,c,w)=>Math.hypot(...v)*f*u<9?'':arrow(...s,s[0]+v[0]*f*u,s[1]-v[1]*f*u,c,w);o+=disc(...s,8,'var(--panel)');if(stage===1)o+=to([0,-p.direct],BLUE,3);if(stage===2)o+=arrow(...s,s[0],s[1]+p.direct*f,BLUE,3)+to(g.turn,WARM,3);if(stage===3)o+=to(g.sum,g.size>top*.999?WARM:INK,4)});
 if(Math.abs(p.e)>1e-9&&a.arm)o+=both(C[0],204,L[0],204)+text((C[0]+L[0])/2,220,a.arm);
 return {svg:o,size:[360,228],label:'A plate on bolts with a force beside the centre of the group'};
}
const boltScene=a=>{const p=boltPlan(a),m=Math.max(...p.forces.map(f=>f.size));return {size:[360,228],label:bolts(a).label,follow:'Load the plate',load:u=>bolts(a,0).svg+'',steps:[{say:'First share: each bolt carries the same part of the force, straight down.',draw:u=>bolts(a,1,u).svg},{say:'Second share: the force also turns the plate about the centre. This share grows with the distance from the centre.',draw:u=>bolts(a,2,u).svg},{say:`Add both arrows at each bolt. The largest sum is ${say(m)} kN.`,draw:u=>bolts(a,3,u).svg}]}};
// ---- A clutch joins two wheels. w1, w2: speeds before; I1, I2: moments of inertia.
export const clutchPlan=({I1=1,I2=1,w1,w2=0})=>{[I1,I2,w1,w2]=[I1,I2,w1,w2].map(num);const w=(I1*w1+I2*w2)/(I1+I2);return {w,lost:.5*(I1*I2/(I1+I2))*(w1-w2)**2}};
function clutch(a,u=0,t=0){
 const p=clutchPlan(a),w1=num(a.w1),w2=num(a.w2??0),v=[lerp(w1,p.w,Math.min(1,u)),lerp(w2,p.w,Math.min(1,u))],gap=u>0?0:16,x=[96-gap/2,112+gap/2],y=94,X=q=>206+q*130,Y=w=>180-w/w1*130;let o=line(16,y,x[0],y,INK,9)+line(x[1]+16,y,192,y,INK,9);
 x.forEach((q,i)=>{o+=solid(q,y-58,16,116,'var(--panel)')+box(q,y-58,16,116);const f=(i?p.w*u*.5:1)*t*4;for(let j=0;j<4;j++){const s=Math.sin(((f*v[i]/w1+j/4)%1)*Math.PI*2),c=Math.cos(((f*v[i]/w1+j/4)%1)*Math.PI*2);if(c>0)o+=line(q+2,y-s*54,q+14,y-s*54,INK,2)}});
 if(u>0)o+=arrow(40,y+34,76,y+34,WARM,4)+arrow(176,y+34,140,y+34,WARM,4);
 o+=line(206,180,346,180)+line(206,180,206,40)+text(206,30,'speed','start')+text(346,200,'time','end');
 if(u>0){const m=Math.min(1,u);o+=line(X(0),Y(w1),X(m*.7),Y(v[0]),WARM,3)+line(X(0),Y(w2),X(m*.7),Y(v[1]),BLUE,3);if(m===1)o+=line(X(.7),Y(p.w),X(1),Y(p.w),INK,3)}
 return {svg:o+text(88,176,a.I1?`${a.I1} kg·m²`:'motor')+text(134,196,a.I2?`${a.I2} kg·m²`:'machine'),size:[360,212],label:'A clutch joins a turning wheel with a second one'};
}
const clutchScene=a=>{const p=clutchPlan(a);return {size:[360,212],label:clutch(a).label,follow:'Turn the motor',load:u=>clutch(a,0,u).svg,steps:[{say:'The faces press together and slip. Friction slows the fast side and speeds up the slow side.',draw:u=>clutch(a,Math.max(.01,u),u).svg},{say:'Both sides now turn equally fast. The energy that is missing went into heat while they slipped.',draw:u=>clutch(a,1,1+u).svg}],end:p.w}};
// ---- A lever with a short brake shoe on a drum. a: arm of the force, b: arm of the shoe, c: height of the pivot above the contact.
// way: 1 when the drum runs towards the pivot (helps), -1 when it runs away from it.
export const shoePlan=({F,a,b,c,mu,way=1})=>{[F,a,b,c,mu,way]=[F,a,b,c,mu,way].map(num);const m=b-way*mu*c,N=m>1e-9?F*a/m:Infinity;return {N,friction:mu*N,locks:m<=1e-9}};
function shoe(a,u=0,turn=0){
 const L=num(a.a),k=270/L,x0=40,xb=x0+num(a.b)*k,top=108,way=num(a.way??1),y=62,m=-turn*way*rad,R=74;
 let o=soft(xb,top+R,R)+[0,1,2].map(i=>{const t=m+i*2.094;return line(xb+20*Math.cos(t),top+R+20*Math.sin(t),xb+62*Math.cos(t),top+R+62*Math.sin(t),INK,2)}).join('')+box(xb-24,top-22,48,22)+line(xb,y,xb,top-22,INK,8)+line(x0,y,x0+270,y,INK,8)+disc(x0,y,6,'var(--panel)',INK,2.5)+line(x0-12,y+20,x0+12,y+20)+line(x0,y+6,x0-9,y+20)+line(x0,y+6,x0+9,y+20);
 o+=arrow(x0+270,y-46,x0+270,y-5,BLUE,4)+text(x0+262,y-30,a.name??say(num(a.F))+' N','end')+curl(xb,top+R,44,way>0?-30:210,way>0?-150:330);
 if(u>=1)o+=arrow(xb+36,top+38,xb+36,top+2,BLUE,4)+text(xb+46,top+30,'N','start',BLUE);if(u>=2)o+=arrow(xb-way*-30,top-8,xb-way*34,top-8,WARM,4)+text(xb-way*42,top-2,'μN',way>0?'end':'start',WARM);
 return {svg:o+text(x0+270,150,`a = ${a.a}`,'end')+text(x0+270,170,`b = ${a.b}`,'end')+text(x0+270,190,`c = ${a.c}`,'end')+text(x0+270,210,`μ = ${a.mu}`,'end'),size:[360,264],label:'A lever presses a brake shoe on a drum. The drum turns '+(way>0?'towards the pivot':'away from the pivot')};
}
const shoeScene=a=>{const p=shoePlan(a),way=num(a.way??1);return {size:[360,264],label:shoe(a).label,follow:'Turn the drum',load:u=>shoe(a,0,200*u).svg,steps:[{say:'The lever presses the shoe on the drum. The drum pushes back with N.',draw:u=>shoe(a,1,120*u).svg},{say:'The turning drum drags the shoe along with μN.',draw:u=>shoe(a,2,120+100*u).svg},{say:p.locks?'The friction alone presses the shoe on. The brake locks by itself.':way>0?'About the pivot, this friction helps to press the shoe on.':'About the pivot, this friction pushes the shoe away.',draw:()=>shoe(a,2,220).svg}]}};
export const partsDraws={key:a=>key(a),bearing:a=>bearing(a),journal:a=>journal(a,undefined,0,num(a.on??0)),coil:a=>coil(a,a.ask?0:num(a.show??0)),joint:a=>joint(a),bolts:a=>bolts(a,num(a.on??0)),clutch:a=>clutch(a,num(a.on??0)),shoe:a=>shoe(a,num(a.on??0))};
export const partsScenes={key:keyScene,bearing:bearingScene,journal:journalScene,coil:coilScene,joint:jointScene,bolts:boltScene,clutch:clutchScene,shoe:shoeScene};
export function partsAct({draw,args},act,value){if(draw!=='coil'||act.kind!=='squash')return null;return coil({...args,ask:1},value??act.min)}
export const partsNames={squash:'Sag in mm'};
