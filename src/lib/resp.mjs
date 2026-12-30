// Figures for answers of systems: poles in the s-plane with the step response beside them, a second-order step, and block diagrams that get simpler step by step.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`,ring=(x,y,r)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="var(--panel)" stroke="${INK}" stroke-width="2"/>`;
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c],div=([a,b],[c,d])=>{const q=c*c+d*d;return [(a*c+b*d)/q,(b*c-a*d)/q]},sub=([a,b],[c,d])=>[a-c,b-d];

// ---- Poles and zeros. p, z: 'real imaginary / …'; an imaginary part stands for the pair ±. The response ends at 1, if it can; otherwise it starts upwards. span: half width of the plane, tmax: time.
export function planePlan({p,z,tmax}){
 const open=t=>list(t).flatMap(s=>{const [a,b=0]=s.split(' ').map(num);return b?[[a,b],[a,-b]]:[[a,0]]}),Z=open(z),P=open(p);
 // Equal poles are moved apart a very little, so that simple fractions work.
 const Q=P.map((q,i)=>[q[0]+1e-4*(1+Math.abs(q[0]))*P.slice(0,i).filter(o=>Math.hypot(...sub(o,q))<1e-9).length,q[1]]);
 const at=(s,skip=-1)=>div(Z.reduce((v,q)=>mul(v,sub(s,q)),[1,0]),Q.reduce((v,q,i)=>i===skip?v:mul(v,sub(s,q)),[1,0])),free=Q.every(q=>Math.hypot(...q)>1e-9),calm=P.every(q=>q[0]<0),g0=at([0,0])[0],K=free&&Math.abs(g0)>1e-12?1/(calm?g0:Math.abs(g0)):1;
 const R=free?Q.map((q,i)=>div(at(q,i),q).map(v=>v*K)):[],y=t=>free?g0*K+Q.reduce((s,q,i)=>{const e=Math.exp(q[0]*t),c=[e*Math.cos(q[1]*t),e*Math.sin(q[1]*t)];return s+mul(R[i],c)[0]},0):NaN;
 const slow=Math.min(...P.map(q=>Math.abs(q[0])).filter(v=>v>1e-9),1e9),T=tmax?num(tmax):slow<1e8?6/slow:4*Math.PI/Math.max(...P.map(q=>Math.abs(q[1])));
 return {P,Z,y,T,K,calm};
}
function splane(a,{u=0,hot=-1,mark}={}){
 const S=num(a.span??5),X=v=>98+v/S*76,Y=v=>98-v/S*76,pts=mark===undefined?list(a.p).join(' / '):String(mark),q=planePlan({...a,p:pts,tmax:a.tmax});let o=`<rect x="22" y="22" width="76" height="152" fill="${BLUE}" fill-opacity=".1"/>`+line(18,98,182,98)+line(98,178,98,18)+text(184,92,'Re','end')+text(104,20,'Im','start');
 const g=S/5>=1?Math.max(1,Math.round(S/3)):S>2.5?1:.5;for(let v=g;v<S;v+=g)for(const w of [v,-v])o+=line(X(w),95,X(w),101)+line(95,Y(w),101,Y(w))+(a.bare?'':text(X(w),115,say(w)));
 for(const [x,y] of q.Z)o+=ring(X(x),Y(y),6);
 q.P.forEach(([x,y],i)=>{const c=mark!==undefined||hot===i||hot===99?WARM:INK,d=6;o+=line(X(x)-d,Y(y)-d,X(x)+d,Y(y)+d,c,3)+line(X(x)-d,Y(y)+d,X(x)+d,Y(y)-d,c,3)});
 if(!a.only){const T=q.T,N=160,V=Array.from({length:N+1},(_,i)=>q.y(T*i/N)),top=Math.max(1.25,Math.min(3,1.08*Math.max(...V.map(Math.abs)))),low=Math.min(0,Math.max(-3,1.1*Math.min(...V))),U=t=>214+t/T*132,W=v=>158-(keep(low,top,v)-low)/(top-low)*124;
  o+=line(214,W(0),350,W(0))+line(214,160,214,30)+text(350,178,`${say(T)} s`,'end')+text(214,20,'step response','start')+(q.calm?line(214,W(1),350,W(1),MUTED,1.3,dash)+text(210,W(1)+5,'1','end'):'');
  if(u>0){const m=Math.max(1,Math.round(N*u)),cut=V.findIndex(v=>v>top||v<low),e=cut<0?m:Math.min(m,cut);o+=pathOf(V.slice(0,e+1).map((v,i)=>[U(T*i/N),W(v)]),BLUE,3)+(e>=m?dot(U(T*m/N),W(V[m]),WARM,5):'')}}
 return {svg:o,size:[a.only?204:366,190],label:'The s-plane with its poles as crosses'+(q.Z.length?' and its zeros as rings':'')+(a.only?'':', and the answer to a step beside it'),X,Y,S,back:x=>(x-98)/76*S};
}
const poleName=([x,y])=>y?`${say(x)} ± ${say(Math.abs(y))}j`:say(x);
const splaneScene=a=>{const q=planePlan(a),s=splane(a),seen=q.P.filter(p=>p[1]>=0),near=seen.reduce((m,p)=>Math.abs(p[0])<Math.abs(m[0])?p:m,seen[0]),i=q.P.indexOf(near);return {size:s.size,label:s.label,...(a.only?{}:{follow:'Let the time run',load:u=>splane(a,{u:Math.max(.01,u)}).svg}),steps:[
 {say:`Poles: ${seen.map(poleName).join(', ')}. ${q.calm?'All lie on the left side, so each part dies out.':q.P.some(p=>p[0]>0)?'One lies on the right side, so its part grows.':'At least one lies on the edge.'}`,draw:u=>splane(a,{u,hot:99}).svg},
 ...(q.calm?[{say:`${seen.length>1?'The pole nearest to the edge is the slowest one. It':'It'} fades with the time constant 1/${say(Math.abs(near[0]))} = ${say(1/Math.abs(near[0]))} s.`,draw:()=>splane(a,{u:1,hot:i}).svg}]:[]),...(a.go?[{say:a.go,draw:()=>splane(a,{u:1}).svg}]:[])]}};

// ---- Step of ωn²/(s² + 2ζωn·s + ωn²). wn, d: damping ratio, K: final value, tmax. show marks peak and band.
export const secondPlan=({wn,d,K=1,tmax})=>{const w=num(wn),z=num(d),k=num(K),s=z*w,wd=w*Math.sqrt(Math.abs(1-z*z)),y=t=>k*(1-(Math.abs(z-1)<1e-6?Math.exp(-w*t)*(1+w*t):z<1?Math.exp(-s*t)*(Math.cos(wd*t)+s/wd*Math.sin(wd*t)):Math.exp(-s*t)*(Math.cosh(wd*t)+s/wd*Math.sinh(wd*t))));
 return {w,z,k,s,wd,y,over:z<1?Math.exp(-Math.PI*z/Math.sqrt(1-z*z)):0,peak:z<1?Math.PI/wd:Infinity,settle:4/s,T:num(tmax??(z>=.15?6.5/s:12*Math.PI/w))}};
function resp(a,u=0,{peak=0,band=0}={}){
 const p=secondPlan(a),top=1.08*Math.max(p.k*(1+p.over),p.k*1.15),X=t=>54+t/p.T*270,Y=v=>160-v/top*126,at=t=>[X(t),Y(p.y(t))];let o=line(54,160,330,160)+line(54,160,54,26)+text(330,196,a.xl??'time in s','end')+text(54,16,a.yl??'output','start')+text(48,165,'0','end')+text(48,Y(p.k)+5,say(p.k),'end')+line(54,Y(p.k),330,Y(p.k),MUTED,1.4,dash);
 const g=[.1,.2,.5,1,2,5,10,20,50].find(v=>p.T/v<=7)??100,small=p.T<.7?p.T/5:g;for(let t=small;t<=p.T+1e-9;t+=small)o+=line(X(t),160,X(t),164)+text(X(t),178,say(t,2));
 if(band)o+=`<rect x="54" y="${n(Y(1.02*p.k))}" width="276" height="${n(Y(.98*p.k)-Y(1.02*p.k))}" fill="${WARM}" fill-opacity=".25"/>`+(p.settle<p.T?line(X(p.settle),Y(p.k),X(p.settle),160,WARM,1.6,dash)+text(X(p.settle),Y(p.k)+ (160-Y(p.k))/2,'Ts','start',WARM):'');
 if(u>0)o+=pathOf(Array.from({length:Math.max(2,Math.round(220*u))+1},(_,i,)=>at(p.T*i/220)).filter(([x])=>x<=331),BLUE,3)+dot(...at(Math.min(p.T,p.T*u)),WARM,5);
 if(peak&&p.over>.005){const x=X(p.peak),y=Y(p.k*(1+p.over));o+=line(x,y,x,160,WARM,1.6,dash)+dot(x,y,WARM,6)+text(x+8,y-5,`${say(100*p.over)}%`,'start',WARM)}
 return {svg:o,size:[348,204],label:'The answer of a second-order system to a step'};
}
const respScene=a=>{const p=secondPlan(a),s=resp(a);return {size:s.size,label:s.label,follow:'Let the time run',load:u=>resp(a,Math.max(.01,u)).svg,steps:[
 {say:p.z<1?'The output shoots over and swings back.':'The output creeps to its final value without a swing.',draw:u=>resp(a,Math.max(.01,u)).svg},
 ...(p.z<1?[{say:`Swing: ω_d = ${say(p.w)}·√(1 − ${say(p.z)}²) = ${say(p.wd)} rad/s. The peak comes at π/ω_d = ${say(p.peak)} s and is ${say(100*p.over)}% too high.`,draw:()=>resp(a,1,{peak:1}).svg},
 {say:`The swing fades with e^(−${say(p.s)}·t). After about 4/${say(p.s)} = ${say(p.settle)} s it stays within 2%.`,draw:()=>resp(a,1,{peak:1,band:1}).svg}]:[]),...(a.go?[{say:a.go,draw:()=>resp(a,1,{peak:1,band:1}).svg}]:[])]}};

// ---- Block diagrams. kind par: a and b side by side. kind inner: a, then b with the way back h, then c, and an outer way back k. kind feed: controller c, process b and a feedforward f from the goal. Numbers or letters.
export const reducePlan=({kind,a=1,b=1,c=1,h=1,k=1,f=0})=>{const [A,B,C,H,K,F]=[a,b,c,h,k,f].map(num);if(kind==='par')return {all:A+B};if(kind==='feed')return {loop:C*B,all:(C+F)*B/(1+C*B)};const inner=B/(1+B*H),row=A*inner*C;return {inner,row,all:row/(1+row*K)}};
const plus=(x,y,minus)=>ring(x,y,10)+text(x-15,y-9,'+')+(minus?text(x-13,y+25,'−'):'');
function reduce(a,stage=0){
 const p=reducePlan(a),Y=64,name=(v,d)=>v??d,L=(x,t,w=44,y=Y,hot=0)=>box(x,y-18,w,36,hot?`stroke-dasharray="0"`:'')+text(x+w/2,y+6,t,'middle',hot?WARM:INK);let o='',size=[366,196];
 if(a.kind==='par'){size=[366,150];if(stage)o=arrow(20,Y+8,140,Y+8,INK,2)+L(140,say(p.all),80,Y+8,1)+arrow(220,Y+8,340,Y+8,INK,2);
  else o=line(16,72,70,72)+dot(70,72)+line(70,34,70,110)+arrow(70,34,130,34,INK,2)+arrow(70,110,130,110,INK,2)+L(130,name(a.a,'A'),70,34)+L(130,name(a.b,'B'),70,110)+line(200,34,270,34)+arrow(270,34,270,61,INK,2)+line(200,110,270,110)+arrow(270,110,270,83,INK,2)+ring(270,72,10)+text(284,56,'+')+text(284,98,'+')+arrow(280,72,346,72,INK,2);
  return {svg:o,size,label:'Two boxes side by side whose signals are added'}}
 if(a.kind==='feed'){
  if(stage)o=arrow(20,Y+20,130,Y+20,INK,2)+L(130,say(p.all),90,Y+20,1)+arrow(220,Y+20,340,Y+20,INK,2);
  else o=line(10,90,30,90)+dot(30,90)+line(30,90,30,30)+arrow(30,30,120,30,INK,2)+L(120,name(a.f,'F'),60,30)+line(180,30,205,30)+arrow(205,30,205,79,INK,2)+arrow(30,90,52,90,INK,2)+plus(63,90,1)+arrow(73,90,102,90,INK,2)+L(102,name(a.c,'C'),60,90)+arrow(162,90,194,90,INK,2)+ring(205,90,10)+text(218,74,'+')+text(186,82,'+')+arrow(215,90,240,90,INK,2)+L(240,name(a.b,'P'),60,90)+arrow(300,90,356,90,INK,2)+dot(326,90)+line(326,90,326,160)+line(326,160,63,160)+arrow(63,160,63,101,INK,2)+text(16,82,'r')+text(350,82,'y');
  return {svg:o,size,label:'A loop with an extra way forward from the goal'}}
 const outer=a.k!==undefined,back=(x0,x1,y)=>line(x0,y,x1,y);
 if(stage>=3)o=arrow(20,Y+20,130,Y+20,INK,2)+L(130,say(p.all),90,Y+20,1)+arrow(220,Y+20,340,Y+20,INK,2);
 else{
  o+=(outer?arrow(6,Y,26,Y,INK,2)+plus(37,Y,1)+arrow(47,Y,stage===2?100:64,Y,INK,2):arrow(6,Y,stage===2?100:64,Y,INK,2));
  if(stage===2)o+=L(100,say(p.row),130,Y,1)+line(230,Y,322,Y);
  else if(stage===1)o+=L(64,name(a.a,'A'))+arrow(108,Y,140,Y,INK,2)+L(140,say(p.inner),84,Y,1)+arrow(224,Y,252,Y,INK,2)+L(252,name(a.c,'C'))+line(296,Y,322,Y);
  else o+=L(64,name(a.a,'A'))+arrow(108,Y,125,Y,INK,2)+plus(136,Y,1)+arrow(146,Y,162,Y,INK,2)+L(162,name(a.b,'B'))+line(206,Y,232,Y)+dot(228,Y)+arrow(228,Y,252,Y,INK,2)+L(252,name(a.c,'C'))+line(296,Y,322,Y)+line(228,Y,228,116)+line(228,116,206,116)+L(162,name(a.h,'H'),44,116)+line(162,116,136,116)+arrow(136,116,136,Y+11,INK,2);
  o+=arrow(322,Y,360,Y,INK,2)+text(4,Y-9,'r','start')+text(354,Y-9,'y')+(outer?dot(322,Y)+line(322,Y,322,166)+line(322,166,206,166)+L(162,name(a.k,'K'),44,166)+line(162,166,37,166)+arrow(37,166,37,Y+11,INK,2):'');
 }
 return {svg:o,size:outer&&stage<3?[366,190]:[366,stage>=3?130:140],label:'A block diagram with boxes, sums and ways back'};
}
const reduceScene=a=>{const p=reducePlan(a),s=reduce(a),same=st=>()=>`${reduce(a,st).svg}`,base={size:s.size,label:s.label};if(!Number.isFinite(p.all))return {...base,steps:[{say:a.go??'Start with the innermost loop and work outwards.',draw:same(0)}]};
 if(a.kind==='par')return {...base,steps:[{say:'Both boxes get the same signal. At the end, their outputs are added.',draw:same(0)},{say:`So the gains are added: ${say(num(a.a))} + ${say(num(a.b))} = ${say(p.all)}.`,draw:same(1)}]};
 if(a.kind==='feed')return {...base,steps:[{say:`Two ways lead from the goal to the process: C = ${say(num(a.c))} and F = ${say(num(a.f))}. Only the way through C belongs to the loop.`,draw:same(0)},{say:`y/r = (C + F)·P/(1 + C·P) = ${say(p.all)}.`,draw:same(1)}]};
 return {...base,steps:[{say:'Start with the innermost loop.',draw:same(0)},{say:`Inner loop: B/(1 + B·H) = ${say(num(a.b))}/(1 + ${say(num(a.b)*num(a.h))}) = ${say(p.inner)}.`,draw:same(1)},{say:`Three boxes in a row: ${say(num(a.a??1))} × ${say(p.inner)} × ${say(num(a.c??1))} = ${say(p.row)}.`,draw:same(2)},...(a.k!==undefined?[{say:`Outer loop: ${say(p.row)}/(1 + ${say(p.row)} × ${say(num(a.k))}) = ${say(p.all)}.`,draw:same(3)}]:[])]}};

export const respDraws={splane:a=>{void [a.go,a.z];return splane(a,a.show?{u:1}:{})},resp:a=>{void a.go;return resp(a,a.show?1:0,a.show?{peak:1,band:1}:{})},reduce:a=>{void a.go;return reduce(a,num(a.on??0))}};
export const respScenes={splane:splaneScene,resp:respScene,reduce:reduceScene};
export const respNames={pole:'Place of the pole'};
export function respAct({draw,args},act,value){
 if(act.kind==='pole'&&draw==='splane'){const v=value??act.min,s=splane({...args,p:'-1'},{mark:v,u:1});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
}
