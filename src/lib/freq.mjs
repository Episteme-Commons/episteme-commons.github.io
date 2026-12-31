// Figures for stability and control: poles that walk while the gain grows, frequency plots with margins, the Nyquist curve, and a loop with a PID controller over time.
import {pen} from './pen.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`,cross=(x,y,c=INK,d=6)=>line(x-d,y-d,x+d,y+d,c,3)+line(x-d,y+d,x+d,y-d,c,3);
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c],div=([a,b],[c,d])=>{const q=c*c+d*d;return [(a*c+b*d)/q,(b*c-a*d)/q]},sub=([a,b],[c,d])=>[a-c,b-d];

// ---- Poles of a loop. p, z: poles and zeros of the open loop, 'real imaginary / …'. Lower part: Π(s − p) + k·Π(s − z). kmax: end of the walk.
const pairs=t=>list(t).flatMap(s=>{const [a,b=0]=s.split(' ').map(num);return b?[[a,b],[a,-b]]:[[a,0]]});
const poly=R=>R.reduce((c,r)=>[...c,[0,0]].map((v,i)=>i?sub(v,mul(c[i-1],r)):v),[[1,0]]).map(c=>c[0]);
export function rootsOf(c){
 const N=c.length-1,a=c.map(v=>v/c[0]),R=1+Math.max(...a.slice(1).map(Math.abs));let z=Array.from({length:N},(_,i)=>[R*.6*Math.cos(.4+2*Math.PI*i/N),R*.6*Math.sin(.4+2*Math.PI*i/N)]);
 for(let k=0;k<400;k++){let big=0;z=z.map((x,i)=>{let v=[1,0];for(const q of a.slice(1)){v=mul(v,x);v=[v[0]+q,v[1]]}const w=z.reduce((s,y,j)=>j===i?s:mul(s,sub(x,y)),[1,0]),d=div(v,Math.hypot(...w)<1e-30?[1e-30,0]:w);big=Math.max(big,Math.hypot(...d));return sub(x,d)});if(big<1e-13)break}
 return z.map(([x,y])=>[Math.abs(x)<1e-9?0:x,Math.abs(y)<1e-6?0:y]);
}
export function locusPlan({p,z,kmax=10}){
 const P=pairs(p),Z=pairs(z),D=poly(P),N=poly(Z),gap=D.length-N.length,at=k=>rootsOf(D.map((v,i)=>v+(i>=gap?k*N[i-gap]:0))),worst=k=>Math.max(...at(k).map(q=>q[0])),top=num(kmax);
 let edge=null;const start=worst(top*1e-3)>1e-7;for(let i=1;i<=300&&edge===null;i++){const k=top*i/300;if((worst(k)>1e-7)!==start){let lo=top*(i-1)/300,hi=k;for(let j=0;j<50;j++){const m=(lo+hi)/2;if((worst(m)>1e-7)===start)lo=m;else hi=m}edge=(lo+hi)/2}}
 return {P,Z,D,N,at,top,edge,start,calm:k=>worst(k)<-1e-7};
}
function locus(a,k=0,{trail=0,hot,bar}={}){
 const q=locusPlan(a),S=num(a.span??5),X=v=>150+v/S*122,Y=v=>108-v/S*90,In=([x,y])=>Math.abs(x)<=S*1.02&&Math.abs(y)<=S*1.02;let o=`<rect x="28" y="18" width="122" height="180" fill="${BLUE}" fill-opacity=".1"/>`+line(22,108,282,108)+line(150,202,150,14)+text(284,100,'Re','end')+text(157,18,'Im','start');
 const g=[.1,.2,.5,1,2,5,10,20].find(v=>S/v<=5)??50;for(let v=g;v<S;v+=g)for(const w of [v,-v])o+=line(X(w),105,X(w),111)+line(147,Y(w),153,Y(w))+text(X(w),125,say(w));
 if(trail>0)for(let i=1;i<=160*trail;i++)for(const r of q.at(q.top*(i/160)**2))if(In(r))o+=dot(X(r[0]),Y(r[1]),BLUE,1.6);
 for(const r of q.P)if(In(r))o+=cross(X(r[0]),Y(r[1]),MUTED,5);for(const r of q.Z)if(In(r))o+=`<circle cx="${n(X(r[0]))}" cy="${n(Y(r[1]))}" r="6" fill="var(--panel)" stroke="${INK}" stroke-width="2"/>`;
 const R=q.at(k);for(const r of R)if(In(r))o+=dot(X(r[0]),Y(r[1]),hot||r[0]>1e-7?WARM:INK,6);
 if(bar)o+=line(28,226,272,226,INK,2)+text(20,231,'0','end')+text(280,231,say(q.top),'start')+dot(28+244*k/q.top,226,INK,8);else o+=text(28,226,`K = ${say(k)}`,'start',hot?WARM:INK);
 return {svg:o,size:[310,240],label:'The poles of a loop in the s-plane, and how they walk while the gain K grows',back:x=>(x-28)/244*q.top,X,Y};
}
const locusScene=a=>{const q=locusPlan(a),k=num(a.k??q.edge??q.top),s=locus(a);return {size:s.size,label:s.label,follow:'Let the gain grow',load:u=>locus(a,q.top*u*u,{trail:u}).svg,steps:[
 {say:`For K = 0, the loop has the poles of the process: ${q.P.filter(p=>p[1]>=0).map(([x,y])=>y?`${say(x)} ± ${say(y)}j`:say(x)).join(', ')}.`,draw:()=>locus(a,0,{hot:1}).svg},
 {say:q.edge===null?`The poles walk while K grows. Up to K = ${say(q.top)}, ${q.start?'one pole stays on the right side.':'none of them crosses the edge.'}`:`The poles walk while K grows. ${q.start?'From':'At'} K = ${say(q.edge)}, ${q.start?'all of them are on the left side.':'they reach the edge. Beyond it, the loop swings up.'}`,draw:u=>locus(a,(q.edge??q.top)*u*u,{trail:Math.sqrt((q.edge??q.top)/q.top)*u,hot:u>=1}).svg},
 ...(a.k!==undefined?[{say:`For K = ${say(k)}: ${q.at(k).filter(p=>p[1]>=0).map(([x,y])=>y?`${say(x)} ± ${say(y)}j`:say(x)).join(', ')}.`,draw:()=>locus(a,k,{trail:1,hot:1}).svg}]:[]),...(a.go?[{say:a.go,draw:()=>locus(a,k,{trail:1,hot:1}).svg}]:[])]}};

// ---- Open loop over frequency: k·Π(1 + z·s)/(sⁿ·Π(1 + t·s))·e^(−D·s), int: n, t and z: time constants, D: delay, wn and d: a pair of poles. from, to: decades.
export function freqPlan({k=1,int=0,t,z,D=0,wn,d}){
 const K=num(k),I=num(int),T=list(t).map(num),Z=list(z).map(num),L=num(D),W=wn===undefined?null:num(wn),zt=num(d??1);
 const mag=w=>K*Z.reduce((m,q)=>m*Math.hypot(1,q*w),1)/(w**I*T.reduce((m,q)=>m*Math.hypot(1,q*w),1)*(W?Math.hypot(1-(w/W)**2,2*zt*w/W):1));
 const deg=x=>x*180/Math.PI,phase=w=>Z.reduce((s,q)=>s+deg(Math.atan(q*w)),0)-T.reduce((s,q)=>s+deg(Math.atan(q*w)),0)-90*I-deg(L*w)-(W?deg(Math.atan2(2*zt*w/W,1-(w/W)**2)):0);
 const cut=f=>{for(let e=-4;e<5;e+=.01){let a=10**e,b=10**(e+.01);if(f(a)>=0&&f(b)<0){for(let i=0;i<60;i++){const m=Math.sqrt(a*b);if(f(m)>=0)a=m;else b=m}return Math.sqrt(a*b)}}return null};
 const wc=cut(w=>Math.log(mag(w))),wp=cut(w=>phase(w)+180);return {mag,phase,db:w=>20*Math.log10(mag(w)),wc,wp,pm:wc?180+phase(wc):null,gm:wp?1/mag(wp):null};
}
const decade=e=>e<0?say(10**e):String(10**e);
function bode(a,u=1,{on=0,pick}={}){
 const p=freqPlan(a),e0=num(a.from??-1),e1=num(a.to??2),X=w=>58+(Math.log10(w)-e0)/(e1-e0)*276,at=i=>10**(e0+(e1-e0)*i/200),V=Array.from({length:201},(_,i)=>at(i)),dB=V.map(p.db),ph=V.map(p.phase),hi=Math.min(60,20*Math.ceil(Math.max(...dB,1)/20)),lo=Math.max(-80,Math.min(-20,20*Math.floor(Math.min(...dB)/20))),bot=Math.max(-360,Math.min(-90,90*Math.floor((Math.min(...ph)+1e-6)/90))),up=Math.max(0,90*Math.ceil((Math.max(...ph)-1e-6)/90)),Y=v=>114-(v-lo)/(hi-lo)*92,F=v=>236-(v-bot)/(up-bot)*88;let o='';
 for(let e=e0;e<=e1;e++)o+=line(X(10**e),22,X(10**e),114,MUTED,.6)+line(X(10**e),148,X(10**e),236,MUTED,.6)+text(X(10**e),254,decade(e));
 const dv=hi-lo>80?40:20;for(let v=Math.ceil(lo/dv)*dv;v<=hi;v+=dv)o+=line(58,Y(v),334,Y(v),v?MUTED:INK,v?.6:1.4)+text(52,Y(v)+5,say(v),'end');for(let v=bot;v<=up;v+=90)o+=line(58,F(v),334,F(v),v===-180?INK:MUTED,v===-180?1.4:.6)+text(52,F(v)+5,`${say(v)}°`,'end');
 o+=text(58,14,'size in dB','start')+text(58,140,'phase','start')+text(334,272,'ω in rad/s','end');const m=Math.max(1,Math.round(200*u)),cutTo=(f,Q,l,h)=>{let s='',seg=[];for(let i=0;i<=m;i++){const v=f[i];if(v>=l-1e-9&&v<=h+1e-9)seg.push([X(V[i]),Q(v)]);else{if(seg.length>1)s+=pathOf(seg,BLUE,3);seg=[]}}return s+(seg.length>1?pathOf(seg,BLUE,3):'')};
 o+=cutTo(dB,Y,lo,hi)+cutTo(ph,F,bot,up);
 const mark=(w,c=WARM)=>line(X(w),22,X(w),236,c,1.5,dash);
 if(pick!==undefined){const w=keep(at(0),at(200),pick);o+=line(X(w),22,X(w),236,INK,2,dash)+dot(X(w),126,INK,8)}
 if((on===1||on===3)&&p.wc)o+=mark(p.wc)+dot(X(p.wc),Y(0),WARM,5)+line(X(p.wc),F(-180),X(p.wc),F(keep(bot,up,p.phase(p.wc))),WARM,5);
 if(on>=2&&p.wp&&p.wp<at(200))o+=mark(p.wp)+dot(X(p.wp),F(-180),WARM,5)+line(X(p.wp),Y(0),X(p.wp),Y(keep(lo,hi,p.db(p.wp))),WARM,5);
 if(on===4){const w=num(a.at);o+=mark(w)+dot(X(w),Y(keep(lo,hi,p.db(w))),WARM,6)+dot(X(w),F(keep(bot,up,p.phase(w))),WARM,6)}
 return {svg:o,size:[350,280],label:'Two plots over the frequency: the size of the open loop in decibels and its phase in degrees',back:x=>10**(e0+(x-58)/276*(e1-e0))};
}
const bodeScene=a=>{const p=freqPlan(a),s=bode(a);return {size:s.size,label:s.label,follow:'Walk through the frequencies',load:u=>bode(a,Math.max(.01,u)).svg,steps:[
 {say:'Slow swings are on the left, quick ones on the right. Above: how large the swing comes back. Below: how late.',draw:u=>bode(a,Math.max(.01,u)).svg},
 ...(a.at?[{say:`At ω = ${say(num(a.at))} rad/s, the size is ${say(p.mag(num(a.at)))} (${say(p.db(num(a.at)))} dB) and the phase is ${say(p.phase(num(a.at)))}°.`,draw:()=>bode(a,1,{on:4}).svg}]:[]),
 ...(p.wc&&!a.at&&a.only!=='gain'?[{say:`The size is 1 (0 dB) at ω = ${say(p.wc)} rad/s. The phase there is ${say(p.phase(p.wc))}°, so ${say(Math.abs(p.pm))}° ${p.pm>=0?'are left to −180°. This is the phase margin.':'too much: the loop is not stable.'}`,draw:()=>bode(a,1,{on:1}).svg}]:[]),
 ...(p.wp&&!a.at&&a.only!=='phase'?[{say:`The phase is −180° at ω = ${say(p.wp)} rad/s. The size there is ${say(p.mag(p.wp))} (${say(p.db(p.wp))} dB), so the gain margin is ${say(p.gm)}.`,draw:()=>bode(a,1,{on:2}).svg}]:[]),...(a.go?[{say:a.go,draw:()=>bode(a,1,{on:a.at?4:3}).svg}]:[])]}};
function nyq(a,u=1,on=0){
 const p=freqPlan(a),S=num(a.span??2),X=v=>150+v/S*124,Y=v=>112-v/S*92,e0=-2,e1=3,pt=w=>{const m=p.mag(w),f=p.phase(w)*Math.PI/180;return [m*Math.cos(f),m*Math.sin(f)]};let o=line(20,112,284,112)+line(150,208,150,14)+text(286,104,'Re','end')+text(157,18,'Im','start');
 const g=[.1,.2,.5,1,2,5].find(v=>S/v<=4)??10;for(let v=g;v<S;v+=g)for(const w of [v,-v])if(w!==-1)o+=line(X(w),109,X(w),115)+text(X(w),130,say(w));
 let seg=[],last=null;for(let i=0;i<=600*u;i++){const q=pt(10**(e0+(e1-e0)*i/600)),ok=Math.abs(q[0])<=S*1.03&&Math.abs(q[1])<=S*1.03;if(ok){seg.push([X(q[0]),Y(q[1])]);last=q}else{if(seg.length>1)o+=pathOf(seg,BLUE,3);seg=[]}}if(seg.length>1)o+=pathOf(seg,BLUE,3);if(last&&u<1)o+=dot(X(last[0]),Y(last[1]),BLUE,5);
 o+=cross(X(-1),112,WARM,6)+text(X(-1),134,'−1','middle',WARM);
 if(on===1&&p.wc){const q=pt(p.wc);o+=`<circle cx="150" cy="112" r="${n(124/S)}" fill="none" stroke="${MUTED}" stroke-width="1.4" stroke-dasharray="5 4"/>`+line(150,112,X(q[0]),Y(q[1]),WARM,2)+dot(X(q[0]),Y(q[1]),WARM,6)}
 if(on===2&&p.wp){const q=pt(p.wp);o+=line(150,112,X(q[0]),112,WARM,5)+dot(X(q[0]),112,WARM,6)}
 return {svg:o,size:[306,216],label:'The open loop as a curve in the plane of complex numbers, with the point −1 marked'};
}
const nyqScene=a=>{const p=freqPlan(a),s=nyq(a),okay=(p.pm??1)>0&&(p.gm??2)>1;return {size:s.size,label:s.label,follow:'Walk through the frequencies',load:u=>nyq(a,Math.max(.01,u)).svg,steps:[
 {say:'Each point is one frequency. Its distance from zero is the size, and its direction is the phase.',draw:u=>nyq(a,Math.max(.01,u)).svg},
 ...(p.wp?[{say:`The curve crosses the axis at −${say(p.mag(p.wp))}. This is ${p.gm>1?'on the right of':'on the left of'} the point −1.`,draw:()=>nyq(a,1,2).svg}]:[]),
 {say:a.go??(okay?'The curve leaves the point −1 on its left side. The closed loop is stable.':'The curve goes around the point −1. The closed loop is not stable.'),draw:()=>nyq(a,1,p.wc?1:0).svg}]}};

// ---- A loop over time. Process K/((T1·s + 1)(T2·s + 1))·e^(−D·s), or K/s with T1=0. kp, ti, td: controller; r: goal, umax and umin: limits, aw=1: stops the collecting at the limit, dist: push at the input from half of the time on.
export function pidPlan({K=1,T1=1,T2=0,D=0,kp=1,ti=0,td=0,r=1,umax=1e9,umin=-1e9,aw=0,dist=0,tmax}){
 const [k,a,b,L,P,I,V,R,hi,lo,A,F,T]=[K,T1,T2,D,kp,ti,td,r,umax,umin,aw,dist,tmax].map(num),N=6000,h=T/N,late=Math.round(L/h),past=[],Yv=[],Uv=[];let x=0,y=0,sum=0,f=0,seen=0;
 for(let i=0;i<=N;i++){const e=R-y;if(V){const tf=V/10;seen+=h/(tf+h)*((y-f)/h-seen);f=y}const want=P*(e+(I?sum/I:0)-V*seen),u=keep(lo,hi,want);if(!(A&&want!==u&&(want-u)*e>0))sum+=e*h;past.push(u+(i>=N/2?F:0));const v=i>=late?past[i-late]:0;if(i%20===0){Yv.push(y);Uv.push(u)}
  if(!a)y+=h*k*v;else{x+=h*(k*v-x)/a;if(b)y+=h*(x-y)/b;else y=x}}
 const top=Math.max(...Yv);return {Y:Yv,U:Uv,T,R,end:Yv.at(-1),top,over:(top-R)/R};
}
function pid(a,u=1){
 const p=pidPlan(a),q=a.aw2?pidPlan({...a,aw:1}):null,all=[...p.Y,...(q?.Y??[]),p.R],top=1.08*Math.max(...all),low=Math.min(0,1.05*Math.min(...all)),Us=[...p.U,...(q?.U??[])],uh=1.1*Math.max(...Us,1e-6),ul=Math.min(0,1.1*Math.min(...Us)),X=t=>56+t/p.T*276,Yy=v=>118-(v-low)/(top-low)*94,Uy=v=>214-(v-ul)/(uh-ul)*62,cut=V=>V.slice(0,Math.max(2,Math.round(300*u)+1)),row=(V,Q,c,w=3)=>pathOf(cut(V).map((v,i)=>[X(p.T*i/300),Q(v)]),c,w);let o=line(56,Yy(0),332,Yy(0))+line(56,118,56,22)+line(56,Uy(0),332,Uy(0))+line(56,214,56,146)+line(56,Yy(p.R),332,Yy(p.R),MUTED,1.4,dash)+text(50,Yy(p.R)+5,say(p.R),'end')+text(50,Yy(0)+5,'0','end')+text(50,Uy(0)+5,'0','end');
 o+=text(56,14,a.yl??'output y','start')+text(56,140,a.ul??'actuator u','start')+text(332,234,`${say(p.T)} s`,'end');if(Number.isFinite(num(a.umax??NaN)))o+=line(56,Uy(num(a.umax)),332,Uy(num(a.umax)),MUTED,1.4,dash)+text(50,Uy(num(a.umax))+5,say(num(a.umax)),'end');
 if(q)o+=row(q.Y,Yy,WARM)+row(q.U,Uy,WARM,2);o+=row(p.Y,Yy,BLUE)+row(p.U,Uy,BLUE,2);return {svg:o,size:[350,240],label:'The output of a loop over time, and below it the signal that the controller sends to the actuator'+(q?'. The second pair of curves belongs to a controller that stops collecting at the limit':'')};
}
const pidScene=a=>{const p=pidPlan(a),s=pid(a);return {size:s.size,label:s.label,follow:'Let the time run',load:u=>pid(a,Math.max(.01,u)).svg,steps:[
 {say:'Above, the output. Below, what the controller sends.',draw:u=>pid(a,Math.max(.01,u)).svg},
 {say:a.go??`The output ends at ${say(p.end)}. The goal is ${say(p.R)}.${p.over>.01?` The highest point lies ${say(100*p.over,2)}% above the goal.`:''}`,draw:()=>pid(a).svg}]}};
const showAll=(a,k)=>a.show?k:0;
export const freqDraws={locus:a=>{void a.go;const q=locusPlan(a);return a.show?locus(a,num(a.k??q.edge??q.top),{trail:1,hot:1}):locus(a,a.k===undefined?0:num(a.k))},bode:a=>{void [a.go,a.only,a.at];return bode(a,1,{on:showAll(a,3)})},nyq:a=>{void a.go;return nyq(a,1,showAll(a,1))},pid:a=>{void a.go;return pid(a,1)}};
export const freqScenes={locus:locusScene,bode:bodeScene,nyq:nyqScene,pid:pidScene};
export const freqNames={gain:'Gain K',freq:'Frequency in rad/s'};
export function freqAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='gain'&&draw==='locus'){const s=locus(args,v,{bar:1});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
 if(act.kind==='freq'&&draw==='bode'){const s=bode(args,1,{pick:v});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
}
