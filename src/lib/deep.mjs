// Figures for Taylor polynomials, the particles of a gas, and causes: a curve and its polynomials, a box of moving particles with their speeds, arrows between causes, and groups that are compared.
import {pen} from './pen.mjs';
const {line,arrow,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-12?0:Number(x).toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;

// ---- Taylor polynomials around 0. of: sin, cos, exp, ln (of 1 + x), root (of 1 + x), inv (1/(1 − x)), atan. n: degree, at: place to look at, xmax and xmin, ymax and ymin.
const fact=k=>k<2?1:k*fact(k-1);
const TAY={sin:{f:Math.sin,c:k=>k%2?(-1)**((k-1)/2)/fact(k):0,name:'sin x'},cos:{f:Math.cos,c:k=>k%2?0:(-1)**(k/2)/fact(k),name:'cos x'},exp:{f:Math.exp,c:k=>1/fact(k),name:'eˣ'},ln:{f:x=>Math.log(1+x),c:k=>k?(-1)**(k+1)/k:0,name:'ln(1 + x)'},root:{f:x=>Math.sqrt(1+x),c:k=>{let v=1;for(let i=0;i<k;i++)v*=(.5-i)/(i+1);return v},name:'√(1 + x)'},inv:{f:x=>1/(1-x),c:()=>1,name:'1/(1 − x)'},atan:{f:Math.atan,c:k=>k%2?(-1)**((k-1)/2)/k:0,name:'atan x'}};
export const taylorPlan=({of,n:N,at=1})=>{const T=TAY[of],m=num(N),x=num(at),p=(z,d=m)=>{let s=0;for(let k=d;k>=0;k--)s=s*z+T.c(k);return s};return {T,m,x,p,true:T.f(x),near:p(x),miss:T.f(x)-p(x)}};
const taylorEnds=a=>{const w=a.of==='sin'||a.of==='cos'?6:a.of==='atan'?3:a.of==='exp'?3:a.of==='root'?3:2;return {x0:num(a.xmin??(a.of==='ln'||a.of==='root'?-.99:a.of==='inv'?-1.5:-w)),x1:num(a.xmax??(a.of==='inv'?.9:w)),y0:num(a.ymin??(a.of==='exp'?-1:-2.2)),y1:num(a.ymax??(a.of==='exp'?9:a.of==='inv'?6:2.2))}};
function taylor(a,{deg,look=0,bar}={}){
 const p=taylorPlan(a),{x0,x1,y0,y1}=taylorEnds(a),X=x=>30+(x-x0)/(x1-x0)*296,Y=y=>168-(y-y0)/(y1-y0)*146,d=deg??p.m;let o=line(30,Y(0),332,Y(0))+line(X(0),172,X(0),18);const g=x1-x0>6?2:x1-x0>2.6?1:.5;for(let v=Math.ceil(x0/g)*g;v<=x1+1e-9;v+=g)if(Math.abs(v)>1e-9)o+=line(X(v),Y(0)-3,X(v),Y(0)+3)+text(X(v),Y(0)+17,say(v));const h=y1-y0>6?2:1;for(let v=Math.ceil(y0/h)*h;v<=y1;v+=h)if(Math.abs(v)>1e-9)o+=line(X(0)-3,Y(v),X(0)+3,Y(v))+text(X(0)-7,Y(v)+5,say(v),'end');
 const draw=(f,c,w)=>{let s='',q=[];for(let i=0;i<=240;i++){const x=x0+(x1-x0)*i/240,y=f(x);if(Number.isFinite(y)&&y>=y0&&y<=y1)q.push([X(x),Y(y)]);else{if(q.length>1)s+=pathOf(q,c,w);q=[]}}return s+(q.length>1?pathOf(q,c,w):'')};
 o+=draw(p.T.f,BLUE,3);if(d>=0){const k=Math.floor(d),t=d-k;o+=draw(x=>p.p(x,k)*(1-t)+(t?p.p(x,k+1)*t:0),WARM,2.5)}
 if(look){const v=keep(y0,y1,p.p(p.x,Math.round(d)));o+=line(X(p.x),Y(p.true),X(p.x),Y(v),INK,3)+dot(X(p.x),Y(p.true),BLUE,5)+dot(X(p.x),Y(v),WARM,5)}
 o+=text(30,196,p.T.name,'start',BLUE)+text(332,196,d<0?'':`degree ${Math.round(d)}`,'end',WARM);
 if(bar)o+=line(40,216,320,216,INK,2)+dot(40+280*d/bar,216,INK,8);
 return {svg:o,size:[350,bar?232:204],label:'A curve and its polynomial, which agree near zero',back:x=>(x-40)/280*(bar??1)};
}
const taylorScene=a=>{const p=taylorPlan(a),s=taylor(a);return {size:s.size,label:s.label,follow:'Add one term after the other',load:u=>taylor(a,{deg:Math.round(p.m*u)}).svg,steps:[
 {say:'Each new term makes the polynomial follow the curve a bit further.',draw:u=>taylor(a,{deg:p.m*u}).svg},{say:a.go??`At x = ${say(p.x)}: curve ${say(p.true,5)}, polynomial ${say(p.near,5)}. The error is ${say(Math.abs(p.miss),2)}.`,draw:()=>taylor(a,{look:1}).svg}]}};

// ---- Particles in a box. T: kelvin, M: g/mol, N: number of particles. The share of speeds follows Maxwell.
export const gasPlan=({T=300,M=28})=>{const t=num(T),m=num(M)/1000,R=8.314,a=Math.sqrt(R*t/m);return {T:t,rms:Math.sqrt(3)*a,mean:Math.sqrt(8/Math.PI)*a,top:Math.sqrt(2)*a,share:v=>Math.sqrt(2/Math.PI)*v*v/a**3*Math.exp(-v*v/2/a/a)}};
function gas(a,{u=0,mark=0,bar}={}){
 const p=gasPlan(a),ref=gasPlan({T:a.Tmax??a.T??300,M:a.M}),N=Math.round(num(a.N??14)),W=130,H=140,vmax=num(a.vmax??3.2*ref.top/Math.SQRT2),fold=(x,L)=>{const q=((x%(2*L))+2*L)%(2*L);return q>L?2*L-q:q};let o=box(18,24,W+16,H+16);
 for(let i=0;i<N;i++){const q=(i+.5)/N,z=.35+1.5*q,s=p.rms/500*z*u*260,f=i*2.39996;o+=dot(26+fold(((i*47)%W)+s*Math.cos(f),W),32+fold(((i*83)%H)+s*Math.sin(f),H),BLUE,4.5)}
 const X=v=>196+v/vmax*140,top=gasPlan({T:a.Tmin??a.T??300,M:a.M}),hi=top.share(top.top)*1.08,Y=s=>164-s/hi*124;o+=line(196,164,342,164)+line(196,164,196,30)+text(196,20,'share of particles','start')+text(342,200,'speed in m/s','end');const g=[100,200,500,1000,2000].find(v=>vmax/v<=(v>400?3.3:4))??5000;for(let v=0;v<vmax;v+=g)o+=line(X(v),164,X(v),168)+text(X(v),182,say(v,4));
 o+=pathOf(Array.from({length:121},(_,i)=>[X(vmax*i/120),Y(p.share(vmax*i/120))]),BLUE,3);if(mark)o+=line(X(p.rms),164,X(p.rms),Y(p.share(p.rms)),WARM,3)+dot(X(p.rms),Y(p.share(p.rms)),WARM,5);
 o+=text(18,200,`${say(p.T,4)} K`,'start',bar||mark?WARM:INK);if(bar)o+=line(30,220,330,220,INK,2)+dot(30+300*(p.T-bar[0])/(bar[1]-bar[0]),220,INK,8);
 return {svg:o,size:[352,bar?236:208],label:'Particles that fly around in a box, and beside it how many of them have which speed',back:x=>bar?bar[0]+(x-30)/300*(bar[1]-bar[0]):0};
}
const gasScene=a=>{const p=gasPlan(a),s=gas(a);return {size:s.size,label:s.label,follow:'Let the particles fly',load:u=>gas(a,{u}).svg,steps:[
 {say:'The particles have many different speeds. Temperature tells only their mean energy.',draw:u=>gas(a,{u}).svg},{say:a.go??`The speed from the mean energy is √(3RT/M) = ${say(p.rms)} m/s.`,draw:u=>gas(a,{u,mark:1}).svg}]}};

// ---- Arrows between causes. kind: direct (x → y), common (z → x, z → y), chain (x → z → y), both (common and direct), meet (x → z ← y). x, y, z: names. cut=1 takes away the arrow from z to x, as a random choice does.
export const causeLinks=(kind,cut)=>({direct:['xy'],common:['zx','zy'],chain:['xz','zy'],both:['zx','zy','xy'],meet:['xz','yz']}[kind]??[]).filter(l=>!(cut&&l==='zx'));
function cause(a,{u=1,cut=0,hot=0}={}){
 const P={x:[70,140],y:[280,140],z:[175,46]},all=causeLinks(a.kind),L=causeLinks(a.kind,cut),w={x:104,y:104,z:120};let o='';const edge=(f,t)=>{const [x1,y1]=P[f],[x2,y2]=P[t],dx=x2-x1,dy=y2-y1,cutOff=(k,sx)=>Math.min(Math.abs(dx)<1?1:(w[k]/2+5)/Math.abs(dx),Math.abs(dy)<1?1:23/Math.abs(dy));const p=cutOff(f),q=cutOff(t);return [x1+dx*p,y1+dy*p,x2-dx*q,y2-dy*q]};
 for(const l of all){const e=edge(l[0],l[1]);if(L.includes(l)){o+=arrow(e[0],e[1],e[2],e[3],hot&&l!=='xy'?WARM:INK,3);if(u<1)o+=dot(e[0]+(e[2]-e[0])*u,e[1]+(e[3]-e[1])*u,WARM,6)}else{const mx=(e[0]+e[2])/2,my=(e[1]+e[3])/2;o+=line(e[0],e[1],e[2],e[3],MUTED,2,dash)+line(mx-9,my-9,mx+9,my+9,WARM,4)+line(mx-9,my+9,mx+9,my-9,WARM,4)}}
 for(const k of ['x','y','z']){if(k==='z'&&!all.some(l=>l.includes('z')))continue;const [x,y]=P[k];o+=`<rect x="${n(x-w[k]/2)}" y="${y-19}" width="${w[k]}" height="38" rx="10" fill="var(--panel)" stroke="${INK}" stroke-width="2"/>`+text(x,y+6,a[k]??k.toUpperCase())}
 return {svg:o,size:[350,176],label:'Names in boxes, with an arrow from each cause to its effect'};
}
const CAUSE={direct:'The first one makes the second one change.',common:'One cause moves both. They change together, but neither of them makes the other one change.',chain:'The first one works through the one in the middle.',both:'One part comes from the common cause, and one part is a real effect.',meet:'Two causes have one effect. If you look only at cases with this effect, the causes seem to be linked.'};
const causeScene=a=>{const s=cause(a),z=causeLinks(a.kind).includes('zx');return {size:s.size,label:s.label,steps:[{say:CAUSE[a.kind],draw:u=>cause(a,{u,hot:u>=1}).svg},...(z?[{say:'If chance decides about the left box, this arrow is cut. What is left is the real effect.',draw:()=>cause(a,{cut:1}).svg}]:[]),...(a.go?[{say:a.go,draw:()=>cause(a,{cut:z?1:0}).svg}]:[])]}};

// ---- Two choices compared in two groups. g1, g2: 'good of / good of' for choice A and choice B. n1, n2: names of the groups, a and b: names of the choices.
export function groupPlan({g1,g2}){const R=[g1,g2].map(t=>list(t).map(s=>s.split(' ').map(num))),share=([g,N])=>g/N,sum=i=>[R[0][i][0]+R[1][i][0],R[0][i][1]+R[1][i][1]];return {R,parts:R.map(r=>r.map(share)),all:[share(sum(0)),share(sum(1))],sum:[sum(0),sum(1)]}}
function groups(a,{split=0,u=1}={}){
 const p=groupPlan(a),sets=split?[[a.n1??'group 1',p.parts[0],p.R[0]],[a.n2??'group 2',p.parts[1],p.R[1]]]:[['all together',p.all,p.sum]],w=split?150:300,Y=v=>158-v*122;let o=line(36,158,340,158)+line(36,158,36,30)+text(30,163,'0','end')+text(30,41,'1','end')+text(36,16,a.what??'share of good results','start');
 sets.forEach(([t,v,r],i)=>{const x=46+i*w+(split?0:75);v.forEach((s,k)=>{o+=`<rect x="${x+k*62}" y="${n(Y(s*u))}" width="50" height="${n(158-Y(s*u))}" fill="${k?WARM:BLUE}" fill-opacity=".75"/>`+(u>=1?text(x+25+k*62,Y(s)-6,`${say(100*s,2)}%`):'')+text(x+25+k*62,176,k?a.b??'B':a.a??'A')+(split||u>=1?text(x+25+k*62,192,`of ${say(r[k][1],5)}`,'middle',MUTED):'')});o+=text(x+56,212,t)});
 return {svg:o,size:[350,220],label:(a.what??'The share of good results')+' for two choices'+(split?', apart for two groups':', all cases together')};
}
const groupsScene=a=>{const p=groupPlan(a),s=groups(a),turn=(p.all[0]>p.all[1])!==(p.parts[0][0]>p.parts[0][1]);return {size:s.size,label:s.label,steps:[{say:`All together: ${a.a??'A'} ${say(100*p.all[0],3)}%, ${a.b??'B'} ${say(100*p.all[1],3)}%.`,draw:u=>groups(a,{u}).svg},{say:`Apart: ${a.a??'A'} ${p.parts.map(v=>say(100*v[0],3)+'%').join(' and ')}, ${a.b??'B'} ${p.parts.map(v=>say(100*v[1],3)+'%').join(' and ')}. ${turn?'The order turns around.':'The order stays.'}`,draw:u=>groups(a,{split:1,u}).svg},...(a.go?[{say:a.go,draw:()=>groups(a,{split:1}).svg}]:[])]}};

export const deepDraws={taylor:a=>{void a.go;return a.show?taylor(a,{look:1}):taylor({at:0,...a},{deg:a.bare?-1:undefined})},swarm:a=>{void a.go;return gas(a,{mark:a.show?1:0})},cause:a=>{void a.go;return cause(a,{cut:a.cut?1:0})},groups:a=>{void [a.go,a.n1,a.n2,a.what];return groups(a,{split:a.show?1:0})}};
export const deepScenes={taylor:taylorScene,swarm:gasScene,cause:causeScene,groups:groupsScene};
export const deepNames={degree:'Degree of the polynomial',kelvin:'Temperature in K'};
export function deepAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='degree'&&draw==='taylor'){const s=taylor(args,{deg:v,look:1,bar:act.max});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
 if(act.kind==='kelvin'&&draw==='swarm'){const s=gas({...args,T:v,Tmin:act.min,Tmax:act.max},{mark:1,bar:[act.min,act.max]});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
}
