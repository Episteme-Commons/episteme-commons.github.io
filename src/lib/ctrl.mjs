// Figures for control: a feedback loop, a tank with inflow and outflow, a heater that switches on and off, and a mass with spring and damper.
// Each one has a still drawing and a moving scene. In the tank, the final level can also be given on the figure.
import {pen} from './pen.mjs';
const {line,arrow,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),lerp=(a,b,u)=>a+(b-a)*u,keep=(a,b,x)=>Math.max(a,Math.min(b,x));
const say=(x,d=4)=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`,ring=(x,y,r)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="var(--panel)" stroke="${INK}" stroke-width="2"/>`;
const parts=t=>String(t).split(' / ').map(x=>x.trim());

// ---- A loop. r: goal, c and p: factors of controller and process, d: disturbance before the process, h: factor of the sensor. open=1: no way back. Letters are allowed instead of numbers.
export const loopPlan=({r=1,c=1,p=1,d=0,h=1,open})=>{const [R,C,P,D,H]=[r,c,p,d,h].map(num),y=(C*P*R+P*D)/(1+(open?0:C*P*H)),e=open?R:R-H*y;return {R,C,P,D,H,y,e,u:C*e,back:H*y}};
function loop(a,{on=0,at}={}){
 const p=loopPlan(a),[N,M,S]=parts(a.names??'controller / process / sensor'),D=a.d!==undefined,sens=a.h!==undefined,val=(k,x,y,anchor='middle')=>on>=k[0]?text(x,y,say(k[1],3),anchor,WARM):'',Y=72;let o='';
 o+=(a.open?arrow(8,Y,102,Y,INK,2):arrow(8,Y,54,Y,INK,2)+arrow(76,Y,102,Y,INK,2))+box(102,Y-20,70,40)+(D?arrow(172,Y,194,Y,INK,2)+ring(204,Y,10)+arrow(204,24,204,Y-10,INK,2)+text(212,30,`d = ${String(a.d).replace('-','−')}`,'start')+arrow(214,Y,238,Y,INK,2):arrow(172,Y,238,Y,INK,2))+box(238,Y-20,64,40)+arrow(302,Y,356,Y,INK,2);
 o+=(a.open?'':ring(65,Y,11)+text(48,Y-14,'+'))+text(137,Y+6,a.c??'C')+text(270,Y+6,a.p??'P')+text(137,Y-28,N)+text(270,Y-28,M)+text(12,Y-10,'r','start')+text(350,Y-10,'y','end')+(D?text(188,Y-14,'+'):'');
 if(!a.open)o+=line(328,Y,328,146)+dot(328,Y)+(sens?line(328,146,238,146)+box(168,126,70,40)+text(203,152,a.h)+text(203,184,S??'sensor')+line(168,146,65,146):line(328,146,65,146))+arrow(65,146,65,Y+11,INK,2)+text(52,Y+30,'−');
 o+=val([1,p.R],22,Y+22)+(a.open?'':val([3,p.e],89,Y+34))+val([4,p.u],D?186:205,Y+34)+val([2,p.y],333,Y+24,'start');if(!a.open&&sens)o+=val([3,p.back],110,138);
 if(at!==undefined){const W=a.open?[[8,Y],[356,Y]]:[[8,Y],[328,Y],[328,146],[65,146],[65,Y],[328,Y]],L=W.slice(1).map((q,i)=>Math.hypot(q[0]-W[i][0],q[1]-W[i][1]));let s=at*L.reduce((x,y)=>x+y,0),i=0;while(i<L.length-1&&s>L[i])s-=L[i++];const f=keep(0,1,s/L[i]);o+=dot(lerp(W[i][0],W[i+1][0],f),lerp(W[i][1],W[i+1][1],f),WARM,8)}
 return {svg:o,size:[366,sens?196:164],label:a.open?'A controller and a process in a row, without a way back':'A loop: the output goes back and is compared with the goal'};
}
const loopScene=a=>{const p=loopPlan(a),s=loop(a),base={size:s.size,label:s.label,follow:'Follow the signal',load:u=>loop(a,{at:u}).svg};if(![a.r??1,a.c,a.p,a.d??0,a.h??1].every(x=>Number.isFinite(num(x))))return base;
 const own=p.D?` and the disturbance adds ${say(p.P)} × ${say(p.D)}`:'';return {...base,steps:[
 ...(a.open?[{say:`Nothing comes back. The output is ${say(p.C)} × ${say(p.P)} × ${say(p.R)}${own}: y = ${say(p.y)}.`,draw:u=>loop(a,{on:u>=1?4:1,at:u}).svg}]:[
 {say:'The output y goes back and is taken away from the goal. What is left is the error.',draw:u=>loop(a,{on:1,at:u}).svg},
 {say:`Once around the loop: y = ${say(p.C)} × ${say(p.P)} × (${say(p.R)} − ${p.H===1?'':say(p.H)+'·'}y)${p.D?` + ${say(p.P)} × ${say(p.D)}`:''}. So y = ${say(p.y)}.`,draw:()=>loop(a,{on:2}).svg},
 {say:`Check: the error is ${say(p.R)} − ${say(p.back)} = ${say(p.e)}. The controller sends ${say(p.u)}.`,draw:()=>loop(a,{on:4}).svg}])]}};

// ---- A tank. A: floor area, q: inflow, R: the outflow is h/R, h0: first level, hmax: top. Beside it, the level over time. act level: the final level.
export const tankPlan=({A,q,R,h0=0})=>{[A,q,R,h0]=[A,q,R,h0].map(num);const tau=A*R,end=q*R;return {tau,end,at:t=>end+(h0-end)*Math.exp(-t/tau)}};
function tank(a,u=0,{line:go=0,mark}={}){
 const p=tankPlan(a),top=num(a.hmax??1.25*Math.max(p.end,num(a.h0??0))),T=num(a.tmax??5*p.tau),h=p.at(u*T),Y=v=>158-v/top*116,H=Y(mark??h),X=t=>208+t/T*132;let o='';
 o+=`<rect x="40" y="${n(H)}" width="100" height="${n(158-H)}" fill="${BLUE}" fill-opacity=".3"/>`+pathOf([[40,42],[40,158],[140,158],[140,42]],INK,3)+arrow(90,8,90,34,BLUE,4)+text(100,24,a.qn??`${a.q}`,'start')+arrow(140,150,172,150,BLUE,mark===undefined?1.5+3*Math.min(1,h/Math.max(p.end,1e-9)):3)+text(158,172,'out');
 o+=text(34,162,'0','end')+text(34,Y(top)+5,say(top),'end')+text(90,178,a.unit??'level in m');
 o+=line(208,158,346,158)+line(208,158,208,34)+text(346,176,a.tl??'time','end')+text(208,24,'level','start');
 if(go>0)o+=pathOf(Array.from({length:61},(_,i)=>{const t=T*go*i/60;return [X(t),Y(p.at(t))]}),BLUE,3)+dot(X(T*go),Y(p.at(T*go)),WARM,6);
 if(go>=1)o+=line(208,Y(p.end),346,Y(p.end),WARM,1.5,dash);if(mark!==undefined)o+=line(32,H,148,H,INK,2,dash);
 return {svg:o,size:[366,188],label:'A tank with water flowing in at the top and out at the bottom, and its level over time',Y,back:y=>(158-y)/116*top};
}
const tankScene=a=>{const p=tankPlan(a),s=tank(a);return {size:s.size,label:s.label,follow:'Let the time run',load:u=>tank(a,u,{line:Math.max(.001,u)}).svg,steps:[
 {say:'The level changes with what comes in minus what goes out. A higher level pushes out more.',draw:u=>tank(a,.25*u,{line:Math.max(.001,.25*u)}).svg},
 {say:`It stops where both are equal: h/R = ${say(num(a.q))}, so h = ${say(p.end)}.`,draw:u=>tank(a,lerp(.25,1,u),{line:lerp(.25,1,u)}).svg},
 {say:`The time constant is A·R = ${say(p.tau)}. After this time, 63% of the way is done.`,draw:()=>tank(a,1,{line:1}).svg}]}};

// ---- A heater that is on below lo and off above hi. To: outside, max: final temperature with the heater on, tau: time constant, start: first temperature.
export const onoffPlan=({lo,hi,To,max,tau})=>{const [L,H,O,M,t]=[lo,hi,To,max,tau].map(num),up=t*Math.log((M-L)/(M-H)),down=t*Math.log((H-O)/(L-O));return {L,H,O,M,t,up,down,period:up+down,duty:up/(up+down)}};
function onoff(a,upto=1){
 const p=onoffPlan(a),s=num(a.start??a.To),first=p.t*Math.log((p.M-s)/(p.M-p.H)),T=first+3*p.period,X=t=>50+t/T*286,lo=Math.min(s,p.O),hi=Math.max(p.H+(p.H-lo)*.12,p.H),Y=v=>136-(v-lo)/(hi-lo)*104,pts=[],heat=[];
 for(let i=0;i<=240*upto;i++){const t=T*i/240;let v,on;if(t<first){v=p.M+(s-p.M)*Math.exp(-t/p.t);on=1}else{const r=(t-first)%p.period;on=r>=p.down;v=on?p.M+(p.L-p.M)*Math.exp(-(r-p.down)/p.t):p.O+(p.H-p.O)*Math.exp(-r/p.t)}pts.push([X(t),Y(v)]);if(on)heat.push(X(t))}
 let o=line(50,Y(p.H),336,Y(p.H),WARM,1.5,dash)+line(50,Y(p.L),336,Y(p.L),WARM,1.5,dash)+text(44,Y(p.H)+(Y(p.L)-Y(p.H)<15?-2:5),say(p.H),'end')+text(44,Y(p.L)+(Y(p.L)-Y(p.H)<15?12:5),say(p.L),'end')+line(50,136,336,136)+line(50,136,50,22)+(pts.length>1?pathOf(pts,BLUE,3):'')+heat.map(x=>`<rect x="${n(x-.6)}" y="152" width="${n(286/240+1)}" height="12" fill="${WARM}"/>`).join('')+text(44,163,'on','end')+text(336,184,a.xl??'time','end')+text(50,14,a.yl??'temperature','start');
 return {svg:o,size:[352,192],label:'A temperature that climbs to an upper limit and then swings between two limits. Bars show when the heater is on'};
}
const onoffScene=a=>{const p=onoffPlan(a);return {size:[352,192],label:onoff(a).label,follow:'Let the time run',load:u=>onoff(a,Math.max(.02,u)).svg,steps:[
 {say:`Below ${say(p.L)} the heater goes on, above ${say(p.H)} it goes off. Between them, nothing changes.`,draw:u=>onoff(a,Math.max(.02,u)).svg},
 {say:`Down in ${say(p.down,3)}, up in ${say(p.up,3)}. One round takes ${say(p.period,3)}, and the heater is on for ${say(100*p.duty,3)}% of it.`,draw:()=>onoff(a).svg}]}};

// ---- A mass on a spring and a damper, pushed by a force. x: place now, v: speed now (for the arrows).
const wire=(x0,x1,y,k=8)=>pathOf([[x0,y],[x0+8,y],...Array.from({length:k},(_,i)=>[lerp(x0+8,x1-8,(i+.5)/k),y+(i%2?8:-8)]),[x1-8,y],[x1,y]],INK,2);
export const springPlan=({m,k,c,F})=>{[m,k,c,F]=[m,k,c,F].map(num);const w=Math.sqrt(k/m),z=c/2/Math.sqrt(k*m);return {w,z,end:F/k,path:(T,N=400)=>{let x=0,v=0;const dt=T/N/20,P=[0],f=(x,v)=>(F-c*v-k*x)/m;for(let i=1;i<=N*20;i++){const a1=f(x,v),v2=v+a1*dt/2,x2=x+v*dt/2,a2=f(x2,v2),v3=v+a2*dt/2,x3=x+v2*dt/2,a3=f(x3,v3),v4=v+a3*dt,x4=x+v3*dt,a4=f(x4,v4);x+=dt/6*(v+2*v2+2*v3+v4);v+=dt/6*(a1+2*a2+2*a3+a4);if(i%20===0)P.push(x)}return P}}};
function spring(a,s=0,show=0){
 const x=196+s*44,F=a.F!==undefined;let o=line(24,40,24,150,INK,4);for(let y=46;y<150;y+=14)o+=line(24,y,15,y+9,INK,1.3);o+=line(24,150,346,150);
 o+=wire(24,x,72)+line(24,122,(24+x)/2-10,122)+pathOf([[(24+x)/2+14,110],[(24+x)/2-10,110],[(24+x)/2-10,134],[(24+x)/2+14,134]],INK,2)+line((24+x)/2+4,114,(24+x)/2+4,130,INK,3)+line((24+x)/2+4,122,x,122)+box(x,50,68,92)+text(x+34,102,a.mn??`${a.m} kg`)+dot(x+16,146,INK,4)+dot(x+52,146,INK,4);
 o+=text((24+x)/2,54,a.kn??`k = ${a.k}`)+text((24+x)/2,104,a.cn??`c = ${a.c}`);if(F&&!show)o+=arrow(x+68,96,x+112,96,WARM,4)+text(x+90,84,a.Fn??'F');
 if(show)o+=(F?arrow(x+68,96,x+112,96,WARM,4)+text(x+92,84,'F'):'')+arrow(x,72,x-46,72,WARM,4)+text(x-30,94,'k·x','middle',WARM)+arrow(x,122,x-38,122,WARM,4)+text(x-22,142,'c·v','middle',WARM);
 return {svg:o+arrow(196,172,232,172,MUTED,2)+text(240,177,'x','start'),size:[366,184],label:'A mass on wheels between a spring, a damper and a pushing force'};
}
const springScene=a=>{const s=spring(a);if(a.F===undefined)return {size:s.size,label:s.label,steps:[{say:'Cut the mass free. Spring and damper pull against the motion.',draw:()=>spring(a,.5,1).svg}]};const p=springPlan(a),T=Math.min(60,Math.max(3*2*Math.PI/p.w,p.z>1?8*p.z/p.w:0)),P=p.path(T),m=Math.max(...P.map(Math.abs))||1,at=u=>P[Math.round(400*u)]/m;return {size:s.size,label:s.label,follow:'Push with a constant force',load:u=>spring(a,at(u)).svg,steps:[
 {say:'Cut the mass free. The force pushes to the right. The spring pulls back with k·x, the damper with c·v.',draw:()=>spring(a,.5,1).svg},
 {say:'Newton: m·a = F − c·v − k·x. The motion follows from this.',draw:u=>spring(a,at(u)).svg},
 {say:`At rest, v and a are zero: x = F/k = ${say(p.end)}.`,draw:()=>spring(a,p.end/m).svg}]}};

export const ctrlDraws={circuit:a=>loop(a,a.show?{on:4}:{}),tank:a=>{void [a.go];return tank(a,num(a.u??0),a.show?{line:1}:{})},onoff:a=>onoff(a),spring:a=>{void [a.m,a.k,a.c];return spring(a,0,a.show?1:0)}};
export const ctrlScenes={circuit:loopScene,tank:tankScene,onoff:onoffScene,spring:springScene};
export const ctrlNames={level:'Final level'};
export function ctrlAct({draw,args},act,value){
 if(act.kind==='level'&&draw==='tank'){const v=value??act.min,s=tank(args,0,{mark:v});return {size:s.size,label:s.label,svg:s.svg+dot(148,s.Y(v),INK,9),at:(x,y)=>s.back(y)}}
 return null;
}
