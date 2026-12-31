// Figures for state space and digital control: a state that moves in its plane, what a push can reach, a loop in steps, poles in the z-plane, and a controller that plans ahead.
import {pen} from './pen.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-9?0:Number(x).toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`,cross=(x,y,c=INK,d=6)=>line(x-d,y-d,x+d,y+d,c,3)+line(x-d,y+d,x+d,y-d,c,3);
const nums=t=>String(t).split(' ').map(num),grid=S=>[.1,.2,.5,1,2,5,10,20,50].find(v=>S/v<=4)??100;

// ---- x' = A·x + B·u. A: 'a b / c d', x0: 'x1 x2', B: 'b1 b2', u: constant push, span: half width, tmax: time, n1 and n2: names.
export function statePlan({A,x0='1 0',B='0 0',u=0,tmax=5}){
 const M=list(A).map(nums),b=nums(B).map(v=>v*num(u)),T=num(tmax),N=3000,h=T/N,f=([x,y])=>[M[0][0]*x+M[0][1]*y+b[0],M[1][0]*x+M[1][1]*y+b[1]],P=[nums(x0)];
 let s=P[0];for(let i=1;i<=N;i++){const k=f(s),m=f([s[0]+h/2*k[0],s[1]+h/2*k[1]]);s=[s[0]+h*m[0],s[1]+h*m[1]];if(i%10===0)P.push(s)}
 const tr=M[0][0]+M[1][1],det=M[0][0]*M[1][1]-M[0][1]*M[1][0],q=tr*tr/4-det;return {M,f,P,T,tr,det,poles:q>=0?[[tr/2+Math.sqrt(q),0],[tr/2-Math.sqrt(q),0]]:[[tr/2,Math.sqrt(-q)],[tr/2,-Math.sqrt(-q)]],end:P.at(-1)};
}
function plane(S,n1='x₁',n2='x₂'){const X=v=>112+v/S*92,Y=v=>108-v/S*84;let o=line(16,108,212,108)+line(112,196,112,18)+text(214,100,n1,'end')+text(119,18,n2,'start');const g=grid(S);for(let v=g;v<S;v+=g)for(const w of [v,-v])o+=line(X(w),105,X(w),111)+line(109,Y(w),115,Y(w))+text(X(w),124,say(w));return {o,X,Y}}
function phase(a,u=1){
 const p=statePlan(a),S=num(a.span??1.3),{o:axes,X,Y}=plane(S,a.n1,a.n2);let o='';
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=[i*S*.29,j*S*.29],d=p.f(x),L=Math.hypot(d[0],d[1]);if(L<1e-9)continue;const ux=d[0]/L*11,uy=-d[1]/L*11,cx=X(x[0]),cy=Y(x[1]),t=Math.atan2(uy,ux);o+=line(cx-ux/2,cy-uy/2,cx+ux/2,cy+uy/2,MUTED,1.3)+line(cx+ux/2,cy+uy/2,cx+ux/2-5*Math.cos(t-.5),cy+uy/2-5*Math.sin(t-.5),MUTED,1.3)+line(cx+ux/2,cy+uy/2,cx+ux/2-5*Math.cos(t+.5),cy+uy/2-5*Math.sin(t+.5),MUTED,1.3)}
 o+=axes;const m=Math.round(300*u),cut=p.P.findIndex(q=>Math.max(Math.abs(q[0]),Math.abs(q[1]))>S*1.02),e=cut<0?m:Math.min(m,cut-1),V=p.P.slice(0,Math.max(0,e)+1);
 if(V.length>1)o+=pathOf(V.map(q=>[X(q[0]),Y(q[1])]),BLUE,3);o+=dot(X(p.P[0][0]),Y(p.P[0][1]),INK,5);if(u>0&&e>=m)o+=dot(X(V.at(-1)[0]),Y(V.at(-1)[1]),WARM,6);
 const T=t=>240+t/p.T*120,W=v=>108-keep(-1.02,1.02,v/S)*84;o+=line(240,108,360,108)+line(240,196,240,24)+text(360,212,`${say(p.T)} s`,'end')+text(240,14,'over time','start');
 if(V.length>1&&u>0){o+=pathOf(V.map((q,i)=>[T(p.T*i/300),W(q[0])]),BLUE,3)+pathOf(V.map((q,i)=>[T(p.T*i/300),W(q[1])]),WARM,2,dash)}
 return {svg:o,size:[368,220],label:'The state as a point that moves in the plane of both state variables, and both of them over time (solid: first, dashed: second)'};
}
const root=([x,y])=>y?`${say(x)} ± ${say(Math.abs(y))}j`:say(x);
const phaseScene=a=>{const p=statePlan(a),s=phase(a),name=p.poles[0][1]?root(p.poles[0]):p.poles.map(root).join(' and ');return {size:s.size,label:s.label,follow:'Let the time run',load:u=>phase(a,Math.max(.01,u)).svg,steps:[
 {say:'One point holds the full state. The small arrows show where it goes next.',draw:u=>phase(a,Math.max(.01,u)).svg},
 {say:a.go??`The poles are ${name}. ${p.poles[0][0]>1e-9?'The state runs away.':p.poles[0][0]<-1e-9?'The state comes to rest.':'The state neither dies out nor grows.'}`,draw:()=>phase(a).svg}]}};

// ---- What a push can reach. A: 'a b / c d', B: 'b1 b2'.
export const reachPlan=({A,B})=>{const M=list(A).map(nums),b=nums(B),c=[M[0][0]*b[0]+M[0][1]*b[1],M[1][0]*b[0]+M[1][1]*b[1]];return {M,b,c,det:b[0]*c[1]-b[1]*c[0]}};
function reach(a,on=2,u=1){
 const p=reachPlan(a),big=Math.max(...p.b.map(Math.abs),...p.c.map(Math.abs),1),S=num(a.span??1.3*big),{o:axes,X,Y}=plane(S,a.n1,a.n2),flat=Math.abs(p.det)<1e-9;let o='';
 if(on>=2){if(flat){const L=Math.hypot(...p.b)||1,d=p.b.map(v=>v/L*S*3);const k=Math.min(...d.map(v=>Math.abs(v)<1e-9?9:S/Math.abs(v)));o+=line(X(-d[0]*k),Y(-d[1]*k),X(d[0]*k),Y(d[1]*k),WARM,7,'stroke-opacity=".3"')}else o+=`<rect x="${n(X(-S))}" y="${n(Y(S))}" width="184" height="168" fill="${WARM}" fill-opacity="${n(.16*u*10)/10}"/>`}
 o+=axes;const go=(v,c,t,w,off)=>Math.hypot(...v)<1e-9?dot(112,108,c,6)+text(124,96+off,t,'start',c):arrow(112,108,112+(X(v[0])-112)*w,108+(Y(v[1])-108)*w,c,4)+(w>=1?text(keep(24,196,X(v[0])+(v[0]>=0?8:-8)),keep(30,190,Y(v[1])+(Math.abs(v[1])<1e-9?-20:v[1]>0?-6:16))+off,t,v[0]>=0?'start':'end',c):'');
 o+=go(p.b,BLUE,'B',on===0?u:1,0);if(on>=1)o+=go(p.c,WARM,'AB',on===1?u:1,flat?18:0);
 return {svg:o,size:[232,208],label:'The arrows B and A times B in the plane of both state variables'};
}
const reachScene=a=>{const p=reachPlan(a),s=reach(a),flat=Math.abs(p.det)<1e-9;return {size:s.size,label:s.label,steps:[
 {say:`A push moves the state along B = (${say(p.b[0])}, ${say(p.b[1])}).`,draw:u=>reach(a,0,Math.max(.02,u)).svg},
 {say:`The system itself turns this push. AB = (${say(p.c[0])}, ${say(p.c[1])}).`,draw:u=>reach(a,1,Math.max(.02,u)).svg},
 {say:flat?'Both lie on one line. No push ever leaves this line: not controllable.':`They point in different directions. The determinant is ${say(p.det)}, not zero. So each state can be reached.`,draw:u=>reach(a,2,u).svg},...(a.go?[{say:a.go,draw:()=>reach(a,2).svg}]:[])]}};

// ---- A loop in steps: x(k+1) = a·x(k) + b·u(k), with u = K·(r − x) or a fixed u. x0, steps, r.
export function stepPlan({a=1,b=1,K,r=0,u=0,x0=0,steps=8}){
 const [p,q,R,w,s]=[a,b,r,u,x0].map(num),N=num(steps),k=K===undefined?null:num(K),X=[s],U=[];for(let i=0;i<N;i++){const v=k===null?w:k*(R-X[i]);U.push(v);X.push(p*X[i]+q*v)}const f=k===null?p:p-q*k;return {X,U,f,N,R,end:Math.abs(f)<1?(k===null?q*w/(1-p):q*k*R/(1-f)):null};
}
function digital(a,m=0){
 const p=stepPlan(a),vals=[...p.X,p.R,p.end??0],hi=Math.max(...vals,1e-9),lo=Math.min(0,...vals),pad=.08*(hi-lo),X=k=>50+k/p.N*280,Y=v=>172-(v-lo+pad)/(hi-lo+2*pad)*146;let o=line(50,Y(0),336,Y(0))+line(50,180,50,20)+text(338,216,'step k','end')+text(50,14,a.yl??'x','start');
 const every=p.N>12?5:p.N>7?2:1;for(let k=0;k<=p.N;k+=every)o+=text(X(k),197,String(k));const g=[.1,.2,.5,1,2,5,10,20,50,100].find(v=>(hi-lo)/v<=5)??200;for(let v=Math.ceil(lo/g)*g;v<=hi+1e-9;v+=g)o+=line(46,Y(v),50,Y(v))+text(42,Y(v)+5,say(v),'end');
 if(p.R)o+=line(50,Y(p.R),336,Y(p.R),MUTED,1.4,dash);for(let k=0;k<=m;k++){if(k<m)o+=line(X(k),Y(p.X[k]),X(k+1),Y(p.X[k]),BLUE,3)+line(X(k+1),Y(p.X[k]),X(k+1),Y(p.X[k+1]),BLUE,1.4,dash);o+=dot(X(k),Y(p.X[k]),k===m?WARM:BLUE,5)}
 return {svg:o,size:[350,222],label:'A value that is held between the steps and changes at each step'};
}
const digitalScene=a=>{const p=stepPlan(a),s=digital(a),at=i=>digital(a,i).svg;return {size:s.size,label:s.label,follow:'Go step by step',load:u=>at(Math.round(p.N*u)),steps:[
 {say:`Start: ${say(p.X[0])}. After one step: ${say(p.X[1])}. After two steps: ${say(p.X[2]??p.X[1])}.`,draw:u=>at(Math.round(Math.min(2,p.N)*u))},
 {say:a.go??`In each step, the distance to the end value is multiplied by ${say(p.f)}. ${Math.abs(p.f)>1+1e-9?'It grows.':Math.abs(Math.abs(p.f)-1)<1e-9?'It never fades.':p.f<-1e-9?'It changes sides each time and fades.':'It fades.'}`,draw:u=>at(Math.round(p.N*u))}]}};

// ---- Poles in the z-plane, p: 'real imaginary / …' (an imaginary part stands for the pair ±). Beside it: the sequence of the first pole.
const zpairs=t=>list(t).flatMap(s=>{const [a,b=0]=s.split(' ').map(num);return b?[[a,b],[a,-b]]:[[a,0]]});
function zplane(a,{m=0,mark,hot=0}={}){
 const P=mark===undefined?zpairs(a.p):[[num(mark),0]],S=1.5,X=v=>98+v/S*78,Y=v=>98-v/S*78,N=num(a.steps??10),R=Math.hypot(...P[0]),f=Math.atan2(P[0][1],P[0][0]),seq=Array.from({length:N+1},(_,k)=>R**k*Math.cos(k*f)),top=Math.max(1,Math.min(3,...[Math.max(...seq.map(Math.abs))])),U=k=>216+k/N*132,W=v=>98-v/top*70;
 let o=`<circle cx="98" cy="98" r="52" fill="${BLUE}" fill-opacity=".1" stroke="${BLUE}" stroke-width="2"/>`+line(16,98,182,98)+line(98,180,98,18)+text(184,90,'Re','end')+text(104,20,'Im','start');for(const v of [-1,1])o+=text(X(v)+(v>0?9:-11),116,say(v));
 for(const q of P)o+=cross(X(q[0]),Y(q[1]),hot||mark!==undefined?WARM:INK);
 if(!a.only){o+=line(210,98,354,98)+line(210,172,210,24)+text(210,14,'step by step','start')+text(354,190,`k = ${N}`,'end');for(let k=0;k<=m;k++)if(Math.abs(seq[k])<=top*1.02)o+=line(U(k),98,U(k),W(seq[k]),BLUE,3)+dot(U(k),W(seq[k]),k===m?WARM:BLUE,4)}
 return {svg:o,size:[a.only?204:366,196],label:'The z-plane with the circle of radius 1 and the poles as crosses'+(a.only?'':', and the sequence that belongs to the first pole'),back:x=>(x-98)/78*S,N};
}
const zplaneScene=a=>{const P=zpairs(a.p),s=zplane(a),far=Math.max(...P.map(q=>Math.hypot(...q)));return {size:s.size,label:s.label,...(a.only?{}:{follow:'Go step by step',load:u=>zplane(a,{m:Math.round(s.N*u)}).svg}),steps:[
 {say:`Distance from zero: ${say(far)}. ${far<1-1e-9?'All poles lie inside the circle: stable.':far>1+1e-9?'This is outside the circle: not stable.':'This is on the circle: the border.'}`,draw:()=>zplane(a,{hot:1}).svg},
 {say:a.go??`In each step, this part is multiplied by ${P[0][1]?`${say(Math.hypot(...P[0]))} and turned by ${say(Math.atan2(P[0][1],P[0][0])*180/Math.PI)}°`:say(P[0][0])}.`,draw:u=>zplane(a,{m:Math.round(s.N*u),hot:1}).svg}]}};

// ---- A cart that plans ahead: place and speed, x(k+1) = x + h·v, v(k+1) = v + h·u. N: length of the plan, r: goal, umax: largest push, rho: price of the push.
export function planCart({N=10,h=1,r=10,umax=1,rho=.1,steps=30}){
 const [M,H,R,L,q,T]=[N,h,r,umax,rho,steps].map(num);const gain=i=>i<=0?0:H*H*i;// effect of u(j) on x(j+1+i)
 const G=[];for(let i=1;i<=M;i++)G.push(Array.from({length:M},(_,j)=>i>j?gain(i-1-j):0));const Q=Array.from({length:M},(_,i)=>Array.from({length:M},(_,j)=>G.reduce((s,g)=>s+g[i]*g[j],0)+(i===j?q:0)));
 let x=0,v=0,plan=Array(M).fill(0);const Xs=[0],Vs=[0],Us=[],plans=[];
 for(let k=0;k<T;k++){const free=G.map((_,i)=>x+H*v*(i+1)-R),c=Array.from({length:M},(_,j)=>G.reduce((s,g,i)=>s+g[j]*free[i],0));plan=[...plan.slice(1),0];
  for(let it=0;it<4000;it++){let big=0;for(let j=0;j<M;j++){if(Q[j][j]<1e-12)continue;let g=c[j];for(let i=0;i<M;i++)g+=Q[j][i]*plan[i];const w=keep(-L,L,plan[j]-g/Q[j][j]);big=Math.max(big,Math.abs(w-plan[j]));plan[j]=w}if(big<1e-9)break}
  const ahead=[[x,v]];for(const w of plan){const [a,b]=ahead.at(-1);ahead.push([a+H*b,b+H*w])}plans.push({u:[...plan],x:ahead.map(z=>z[0])});Us.push(plan[0]);[x,v]=[x+H*v,v+H*plan[0]];Xs.push(x);Vs.push(v)}
 return {X:Xs,V:Vs,U:Us,plans,M,R,L,T,over:Math.max(0,Math.max(...Xs)/R-1)};
}
function mpc(a,k=0,show=1){
 const p=planCart(a),all=[...p.X,...p.plans.slice(0,1).flatMap(q=>q.x),p.R],hi=Math.min(1.12*Math.max(...all),2.2*p.R),lo=Math.min(0,1.05*Math.min(...p.X)),n0=Math.max(p.T,p.M),X=i=>50+i/n0*286,Y=v=>132-(keep(lo,hi,v)-lo)/(hi-lo)*108,U=v=>184-v/p.L*26;let o=line(50,Y(0),340,Y(0))+line(50,136,50,22)+text(50,14,a.yl??'place','start')+line(50,Y(p.R),340,Y(p.R),MUTED,1.5,dash)+text(44,Y(p.R)+5,say(p.R),'end')+text(44,Y(0)+5,'0','end');
 o+=line(50,184,340,184)+line(50,158,340,158,MUTED,1.2,dash)+line(50,210,340,210,MUTED,1.2,dash)+text(50,150,'push, with its limits','start')+text(340,230,`${say(n0*num(a.h??1))} s`,'end');
 for(let i=0;i<k;i++)o+=line(X(i),U(p.U[i]),X(i+1),U(p.U[i]),BLUE,4);o+=pathOf([...p.X.slice(0,k+1),...(k?[]:[p.X[0]])].map((v,i)=>[X(k?i:0),Y(v)]),BLUE,3)+dot(X(k),Y(p.X[k]),BLUE,6);
 if(show&&k<p.T){const q=p.plans[k];q.u.forEach((w,i)=>{if(k+i+1<=n0)o+=line(X(k+i),U(w),X(k+i+1),U(w),WARM,i?2:5)});q.x.forEach((v,i)=>{if(i&&k+i<=n0&&v<=hi)o+=dot(X(k+i),Y(v),WARM,3)})}
 return {svg:o,size:[352,236],label:'The way to the goal, the plan for the next steps as small dots, and below it the push with its limits'};
}
const mpcScene=a=>{const p=planCart(a),s=mpc(a);return {size:s.size,label:s.label,follow:'Let the time run',load:u=>mpc(a,Math.round(p.T*u)).svg,steps:[
 {say:`The controller looks ${p.M} steps ahead and plans the best pushes within the limits.`,draw:()=>mpc(a,0).svg},{say:'It uses only the first push. Then it looks again and makes a new plan.',draw:u=>mpc(a,Math.round(3*u)).svg},
 {say:a.go??`It overshoots by ${say(100*p.over,2)}%. ${p.over>.1?'The plan is too short: it sees the need to brake too late.':'It sees the need to brake in time.'}`,draw:u=>mpc(a,Math.round(3+(p.T-3)*u),u<1?1:0).svg}]}};

export const stateDraws={phase:a=>{void a.go;return phase(a,a.show?1:0)},reach:a=>{void a.go;return reach(a,a.show?2:0)},digital:a=>{void a.go;return digital(a,a.show?num(a.steps??8):0)},zplane:a=>{void a.go;return zplane(a,a.show?{m:num(a.steps??10)}:{})},mpc:a=>{void a.go;return mpc(a,num(a.at??0))}};
export const stateScenes={phase:phaseScene,reach:reachScene,digital:digitalScene,zplane:zplaneScene,mpc:mpcScene};
export const stateNames={zpole:'Place of the pole'};
export function stateAct({draw,args},act,value){if(act.kind==='zpole'&&draw==='zplane'){const s=zplane(args,{mark:value??act.min,m:num(args.steps??10)});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}}
