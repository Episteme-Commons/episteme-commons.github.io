// Figures for numerical methods: roots of a curve, two lines solved in turns, steps in time, a rod in nodes, and a cell with its neighbours.
import {pen} from './pen.mjs';
import {evaluate} from './questions.mjs';
const {line,box,text,pathOf,arrow,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const formula=(source,...names)=>{const t=String(source).replaceAll('−','-');return (...v)=>evaluate(t,Object.fromEntries(names.map((k,i)=>[k,v[i]])))};
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-12?0:Number(x).toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const nice=w=>{const e=10**Math.floor(Math.log10(w/4));return [1,2,5,10].map(k=>k*e).find(k=>w/k<=6)};
function axes(x0,x1,y0,y1,xl,yl){
 const X=x=>50+(x-x0)/(x1-x0)*260,Y=y=>184-(y-y0)/(y1-y0)*154,base=Y(keep(y0,y1,0)),dx=nice(x1-x0),dy=nice(y1-y0);let o=line(50,184,316,184)+line(50,184,50,24)+text(316,220,xl,'end')+text(50,16,yl,'start');
 for(let x=Math.ceil(x0/dx-1e-9)*dx;x<=x1+1e-9;x+=dx)o+=line(X(x),184,X(x),188,INK,1.5)+text(X(x),202,say(x));for(let y=Math.ceil(y0/dy-1e-9)*dy;y<=y1+1e-9;y+=dy)o+=line(46,Y(y),50,Y(y),INK,1.5)+text(43,Y(y)+5,say(y),'end');
 if(y0<0)o+=line(50,base,316,base,MUTED,1.4);return {svg:o,X,Y,base,x0,x1,y0,y1};
}
const curve=(c,F,color=BLUE)=>{const pts=[];for(let i=0;i<=120;i++){const x=c.x0+(c.x1-c.x0)*i/120,y=F(x);if(Number.isFinite(y)&&y>=c.y0-1e-9&&y<=c.y1+1e-9)pts.push([c.X(x),c.Y(y)])}return pathOf(pts,color,3)};

// ---- A root of f. way: newton (start x0), secant (lo, hi) or halve (lo, hi). n: number of steps.
export function rootsPlan(a){
 const F=formula(a.f,'x'),N=num(a.n??3),way=a.way??'newton',S=[];
 if(way==='newton'){let x=num(a.x0);for(let i=0;i<N;i++){const h=1e-5*Math.max(1,Math.abs(x)),g=(F(x+h)-F(x-h))/(2*h),next=x-F(x)/g;S.push({x,y:F(x),g,next});x=next}}
 else if(way==='secant'){let p=num(a.lo),q=num(a.hi);for(let i=0;i<N;i++){const next=q-F(q)*(q-p)/(F(q)-F(p));S.push({p,q,next});p=q;q=next}}
 else{let p=num(a.lo),q=num(a.hi);for(let i=0;i<N;i++){const m=(p+q)/2,left=F(p)*F(m)<=0;S.push({p,q,next:m});if(left)q=m;else p=m;Object.assign(S.at(-1),{p2:p,q2:q})}}
 return {F,S,way,last:S.at(-1).next};
}
function roots(a,{k=0,u=0,guess}={}){
 const p=rootsPlan(a),c=axes(num(a.xmin??0),num(a.xmax),num(a.ymin),num(a.ymax),a.xl??'x',a.yl??'f(x)');let o=c.svg+curve(c,p.F);const y0=c.base,mark=(x,t,col=INK)=>x<c.x0||x>c.x1?'':dot(c.X(x),y0,col,5)+text(c.X(x),y0+(p.F(x)>=0?18:-10),t,'middle',col),cy=y=>c.Y(keep(c.y0,c.y1,y));
 const upto=Math.min(p.S.length,k+(u>0?1:0));
 if(p.way==='newton'){o+=mark(p.S[0].x,'x₀');for(let i=0;i<upto;i++){const s=p.S[i],v=i<k?1:u,far=s.x+(s.next-s.x)*v;o+=line(c.X(s.x),y0,c.X(s.x),cy(s.y),MUTED,1.5,dash)+dot(c.X(s.x),cy(s.y),INK,4);if(s.y>=c.y0&&s.y<=c.y1&&far>=c.x0&&far<=c.x1)o+=line(c.X(s.x),c.Y(s.y),c.X(far),c.Y(s.y+s.g*(far-s.x)),WARM,2.5);if(v===1)o+=mark(s.next,i<2?'x'+'₁₂'[i]:'',WARM)}}
 else if(p.way==='secant'){o+=mark(p.S[0].p,'x₀')+mark(p.S[0].q,'x₁');for(let i=0;i<upto;i++){const s=p.S[i],v=i<k?1:u,y=x=>p.F(s.p)+(p.F(s.q)-p.F(s.p))/(s.q-s.p)*(x-s.p),lo=Math.min(s.p,s.q,s.next),hi=Math.max(s.p,s.q,s.next);o+=dot(c.X(s.p),cy(p.F(s.p)),INK,4)+dot(c.X(s.q),cy(p.F(s.q)),INK,4)+line(c.X(lo),cy(y(lo)),c.X(lo+(hi-lo)*v),cy(y(lo+(hi-lo)*v)),WARM,2.5);if(v===1)o+=mark(s.next,i<1?'x₂':'',WARM)}}
 else{const now=k?p.S[k-1]:null,A=now?now.p2:p.S[0].p,B=now?now.q2:p.S[0].q;o+=`<rect x="${n(c.X(A))}" y="24" width="${n(c.X(B)-c.X(A))}" height="160" fill="${BLUE}" fill-opacity=".13"/>`+dot(c.X(A),y0,INK,5)+dot(c.X(B),y0,INK,5)+dot(c.X(A),cy(p.F(A)),BLUE,4)+dot(c.X(B),cy(p.F(B)),BLUE,4);if(u>0&&p.S[k])o+=line(c.X(p.S[k].next),y0,c.X(p.S[k].next),y0+(cy(p.F(p.S[k].next))-y0)*u,WARM,3)+dot(c.X(p.S[k].next),y0,WARM,6)}
 if(guess!==undefined)o+=line(c.X(guess),y0-26,c.X(guess),y0+26,INK,2)+dot(c.X(guess),y0,INK,8);
 return {svg:o,size:[350,228],label:'A curve that crosses the axis, and the search for the crossing',back:x=>c.x0+(x-50)/260*(c.x1-c.x0)};
}
const rootsScene=a=>{const p=rootsPlan(a),s=roots(a),what={newton:'Draw the tangent and go down to the axis',secant:'Draw a line through the last two points',halve:'Test the middle and keep the half with a change of sign'}[p.way];return {size:s.size,label:s.label,steps:[...p.S.slice(0,3).map((q,i)=>({say:`${what}: ${say(q.next,5)}.`,draw:u=>roots(a,{k:i,u:Math.max(.01,Math.min(u,p.way==='halve'?1:.999))}).svg})),{say:a.go??`After ${p.S.length} ${p.S.length===1?'step':'steps'}: x = ${say(p.last,6)}, and f there is ${say(p.F(p.last),2)}.`,draw:()=>roots(a,{k:p.S.length}).svg}]}};

// ---- Two equations m = 'a11 a12 b1 / a21 a22 b2'. way: jacobi or seidel. Start at x0, y0.
export function zigzagPlan(a){
 const [A,B]=list(a.m).map(r=>r.split(/\s+/).map(num)),N=num(a.n??4),way=a.way??'seidel',P=[[num(a.x0??0),num(a.y0??0)]];
 for(let i=0;i<N;i++){const [x,y]=P.at(-1),x2=(A[2]-A[1]*y)/A[0],y2=(B[2]-B[0]*(way==='seidel'?x2:x))/B[1];P.push([x2,y2])}
 const d=A[0]*B[1]-A[1]*B[0];return {A,B,P,way,sol:[(A[2]*B[1]-A[1]*B[2])/d,(A[0]*B[2]-B[0]*A[2])/d],rate:Math.abs(A[1]*B[0]/(A[0]*B[1]))};
}
function zigzag(a,k=0,u=1){
 const p=zigzagPlan(a),m=num(a.max),c=axes(num(a.min??0),m,num(a.min??0),m,'x','y');let o=c.svg;
 [[p.A,BLUE,'1'],[p.B,WARM,'2']].forEach(([L,col,name])=>{const pts=[];for(let i=0;i<=200;i++){const x=c.x0+(c.x1-c.x0)*i/200,y=(L[2]-L[0]*x)/L[1];if(y>=c.y0-1e-9&&y<=c.y1+1e-9)pts.push([c.X(x),c.Y(y)])}if(pts.length>1){const e=pts.at(-1);o+=pathOf(pts,col,3)+text(e[0]+7,e[1]-8,name,'start',col)}});
 const way=[[p.P[0]]];for(let i=1;i<p.P.length;i++)way.push(p.way==='seidel'?[p.P[i-1],[p.P[i][0],p.P[i-1][1]],p.P[i]]:[p.P[i-1],p.P[i]]);
 const S=([x,y])=>[c.X(keep(c.x0,c.x1,x)),c.Y(keep(c.y0,c.y1,y))],seg=way.slice(1).flatMap(w=>w.slice(1).map((q,i)=>[w[i],q])),per=p.way==='seidel'?2:1,full=(Math.max(0,k-1)+Math.min(1,u))*per*(k>0?1:0);
 seg.forEach(([q,r],i)=>{const v=keep(0,1,full-i);if(v>0)o+=line(...S(q),...S([q[0]+(r[0]-q[0])*v,q[1]+(r[1]-q[1])*v]),INK,2.5)});
 p.P.slice(0,k+1).forEach((q,i)=>{if(i===0||i<k||u>=1)o+=dot(...S(q),INK,i?4:6)});
 return {svg:o,size:[350,228],label:'Two straight lines that cross, and a path that comes closer to the crossing'};
}
const zigzagScene=a=>{const p=zigzagPlan(a),s=zigzag(a);return {size:s.size,label:s.label,steps:[...p.P.slice(1,4).map((q,i)=>({say:`Round ${i+1}: x = ${say(q[0],4)}, y = ${say(q[1],4)}.`,draw:u=>zigzag(a,i+1,u).svg})),{say:a.go??`The lines cross at x = ${say(p.sol[0],4)}, y = ${say(p.sol[1],4)}.${p.rate<1?'':' But the path runs away from it.'}`,draw:()=>zigzag(a,p.P.length-1).svg+''}]}};

// ---- Steps in time for y' = g(x, y) with x = time. way: euler, back, heun, rk4. e: exact curve in x.
export function marchPlan(a){
 const g=formula(a.g,'x','y'),h=num(a.h),N=num(a.n??4),way=a.way??'euler',P=[[0,num(a.y0)]],S=[];
 for(let i=0;i<N;i++){const [t,y]=P.at(-1),k1=g(t,y);let s;
  if(way==='euler')s=k1;else if(way==='heun')s=(k1+g(t+h,y+h*k1))/2;else if(way==='rk4'){const k2=g(t+h/2,y+h/2*k1),k3=g(t+h/2,y+h/2*k2),k4=g(t+h,y+h*k3);s=(k1+2*k2+2*k3+k4)/6}
  else{let z=y;for(let j=0;j<30;j++){const q=v=>v-y-h*g(t+h,v),d=1e-6*Math.max(1,Math.abs(z)),r=(q(z+d)-q(z-d))/(2*d);z-=q(z)/r}s=(z-y)/h}
  S.push(s);P.push([t+h,y+h*s])}
 return {P,S,h,E:a.e?formula(a.e,'x'):null,way};
}
function march(a,{k=0,u=1,exact,guess}={}){
 const p=marchPlan(a),T=num(a.xmax??p.P.at(-1)[0]),c=axes(0,T,num(a.ymin??0),num(a.ymax),a.xl??'time t',a.yl??'y'),Y=y=>c.Y(keep(c.y0,c.y1,y));const g=formula(a.g,'x','y');let o=c.svg;
 for(let i=0;i<9;i++)for(let j=0;j<6;j++){const t=T*(i+.5)/9,y=c.y0+(c.y1-c.y0)*(j+.5)/6,q=[c.X(1)-c.X(0),(c.Y(0)-c.Y(1))*g(t,y)],L=8/Math.hypot(...q);o+=line(c.X(t)-q[0]*L,c.Y(y)+q[1]*L,c.X(t)+q[0]*L,c.Y(y)-q[1]*L,MUTED,1.5,'opacity=".7"')}
 if(p.E&&(exact||a.known))o+=curve(c,p.E);
 for(let i=0;i<k;i++){const [t,y]=p.P[i],v=i<k-1?1:u;o+=line(c.X(t),Y(y),c.X(t+p.h*v),Y(y+p.S[i]*p.h*v),WARM,3)}
 p.P.slice(0,k+1).forEach(([t,y],i)=>{if(i<k||u>=1||i===0)o+=dot(c.X(t),Y(y),i?WARM:INK,5)});
 if(guess!==undefined){const t=p.h;o+=line(c.X(t),30,c.X(t),184,MUTED,1.5,dash)+line(c.X(0),Y(p.P[0][1]),c.X(t),Y(guess),INK,2)+dot(c.X(t),Y(guess),INK,8)}
 return {svg:o,size:[350,228],label:'Short lines that show the slope at each place, and steps in time that follow them',back:(x,y)=>c.y0+(184-y)/154*(c.y1-c.y0)};
}
const marchScene=a=>{const p=marchPlan(a),s=march(a),q=p.P[1],how={euler:'Take the slope at the start of the step',back:'Take the slope at the end of the step',heun:'Take the mean of the slopes at both ends',rk4:'Join four slopes inside the step'}[p.way],N=p.P.length-1;return {size:s.size,label:s.label,steps:[{say:`${how}: ${say(p.S[0],4)}. Times ${say(p.h)}: the first step ends at ${say(q[1],4)}.`,draw:u=>march(a,{k:1,u}).svg},...(N>1?[{say:`Follow the slopes again. After ${N} steps: ${say(p.P.at(-1)[1],4)}.`,draw:u=>{const f=1+(N-1)*u,k=Math.min(N,Math.ceil(f));return march(a,{k,u:f-k+1}).svg}}]:[]),{say:a.go??(p.E?`The exact curve ends at ${say(p.E(p.P.at(-1)[0]),4)}.`:'Smaller steps come closer to the true curve.'),draw:()=>march(a,{k:N,exact:1}).svg}]}};

// ---- A rod in nodes. v: temperatures, r: number of diffusion, n: steps, way: forward or back. The ends stay fixed. ask: number of the node that is asked for.
export function rodPlan(a){
 const r=num(a.r),N=num(a.n??1),V=[list(a.v).map(num)];
 for(let i=0;i<N;i++){const T=V.at(-1),m=T.length;
  if(a.way==='back'){const c=[],d=[],Z=[...T];c[0]=0;d[0]=T[0];for(let j=1;j<m-1;j++){const q=1+2*r+r*c[j-1];c[j]=-r/q;d[j]=(T[j]+r*d[j-1])/q}for(let j=m-2;j>0;j--)Z[j]=d[j]-c[j]*Z[j+1];V.push(Z)}
  else V.push(T.map((t,j)=>j&&j<m-1?t+r*(T[j-1]-2*t+T[j+1]):t))}
 return {V,r};
}
function rod(a,{k=0,u=0,guess,q}={}){
 const p=rodPlan(a),lo=num(a.ymin??0),hi=num(a.ymax??Math.max(...p.V[0])*1.1),m=p.V[0].length,X=j=>60+j*250/(m-1),Y=t=>160-(keep(lo,hi,t)-lo)/(hi-lo)*130,d=nice(hi-lo),A=p.V[k],B=p.V[Math.min(k+1,p.V.length-1)],T=A.map((t,j)=>t+(B[j]-t)*u);let o=line(48,160,48,26);
 for(let y=Math.ceil(lo/d-1e-9)*d;y<=hi+1e-9;y+=d)o+=line(44,Y(y),48,Y(y),INK,1.5)+text(41,Y(y)+5,say(y),'end');if(lo<0)o+=line(48,Y(0),318,Y(0),MUTED,1.2);
 o+=`<rect x="52" y="176" width="266" height="16" rx="3" fill="${BLUE}" fill-opacity=".15" stroke="${INK}" stroke-width="1.5"/>`+text(48,16,a.yl??'T in °C','start');
 if(k||u)o+=pathOf(p.V[0].map((t,j)=>[X(j),Y(t)]),MUTED,1.5,dash);
 o+=pathOf(T.map((t,j)=>[X(j),Y(t)]),BLUE,3)+T.map((t,j)=>dot(X(j),Y(t),j&&j<m-1?BLUE:INK,5)+dot(X(j),184,INK,4)+text(X(j),212,j)).join('');
 if(q!==undefined){o+=line(X(q),24,X(q),160,MUTED,1.5,dash)+dot(X(q),Y(guess),INK,8)}
 return {svg:o,size:[350,222],label:'Temperatures in the nodes of a rod',back:(x,y)=>lo+(160-y)/130*(hi-lo)};
}
const rodScene=a=>{const p=rodPlan(a),s=rod(a),N=p.V.length-1,j=num(a.ask??1);return {size:s.size,label:s.label,steps:[{say:a.way==='back'?`All nodes are solved together. Node ${j} goes to ${say(p.V[1][j],4)}.`:`Each node looks at its two neighbours. Node ${j} goes from ${say(p.V[0][j],4)} to ${say(p.V[1][j],4)}.`,draw:u=>rod(a,{k:0,u}).svg},...(N>1?[{say:`After ${N} steps, node ${j} is at ${say(p.V[N][j],4)}.`,draw:u=>{const f=1+(N-1)*u,k=Math.min(N-1,Math.floor(f));return rod(a,{k,u:f-k}).svg}}]:[]),{say:a.go??(p.r>.5&&a.way!=='back'?'r is above 1/2: the values swing, and the swings grow.':'The values stay between those of the neighbours, as in a real rod.'),draw:()=>rod(a,{k:N-1,u:1}).svg}]}};

// ---- One cell and its four neighbours. v: top / left / right / bottom, add: part of the source.
export const stencilPlan=({v,add=0})=>{const V=list(v).map(num);return {V,mid:V.reduce((a,b)=>a+b)/4+num(add)}};
function stencil(a,{u=0,shown}={}){
 const p=stencilPlan(a),C=[[175,40],[85,105],[265,105],[175,170]];let o='';
 C.forEach(([x,y],i)=>{o+=line(x,y,175,105,MUTED,2)+(u?dot(x+(175-x)*u,y+(105-y)*u,WARM,u<1?6:0):'')});
 C.forEach(([x,y],i)=>{o+=`<circle cx="${x}" cy="${y}" r="25" fill="var(--panel)" stroke="${INK}" stroke-width="2"/>`+text(x,y+5,say(p.V[i],4))});
 return {svg:o+`<circle cx="175" cy="105" r="28" fill="var(--panel)" stroke="${WARM}" stroke-width="4"/>`+text(175,110,shown?say(p.mid,4):'?','middle',WARM)+(num(a.add??0)?text(318,30,'with heat source','end',WARM):''),size:[350,206],label:'A point of a grid with its four neighbours'};
}
const stencilScene=a=>{const p=stencilPlan(a),s=stencil(a);return {size:s.size,label:s.label,steps:[{say:`Add the four neighbours: ${p.V.map(x=>say(x,4)).join(' + ')} = ${say(p.V.reduce((x,y)=>x+y),5)}.`,draw:u=>stencil(a,{u}).svg},{say:a.go??(num(a.add??0)?`One quarter of it, and ${say(num(a.add))} from the source: ${say(p.mid,4)}.`:`One quarter of it is the value in the middle: ${say(p.mid,4)}.`),draw:()=>stencil(a,{shown:1}).svg}]}};

export const solveDraws={
 roots:a=>{void [a.go,a.n,a.way,a.x0,a.lo,a.hi];return roots(a,a.show?{k:num(a.n??3)}:{})},
 zigzag:a=>{void [a.go,a.n];return zigzag(a,a.show?num(a.n??4):0)},
 march:a=>{void [a.go,a.e,a.n];return march(a,a.show?{k:num(a.n??4),exact:1}:{})},
 rod:a=>{void [a.go,a.ask,a.n,a.way,a.r];return rod(a,a.show?{k:num(a.n??1)-1,u:1}:{})},
 stencil:a=>{void [a.go,a.add];return stencil(a,{shown:a.show})}};
export const solveScenes={roots:rootsScene,zigzag:zigzagScene,march:marchScene,rod:rodScene,stencil:stencilScene};
export const solveNames={next:'Next point on the axis',land:'Value after one step',node:'New temperature of the node'};
export function solveAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='next'&&draw==='roots'){const s=roots(args,{guess:v});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
 if(act.kind==='land'&&draw==='march'){const s=march(args,{guess:v});return {size:s.size,label:s.label,svg:s.svg,at:(x,y)=>s.back(x,y)}}
 if(act.kind==='node'&&draw==='rod'){const s=rod(args,{guess:v,q:num(args.ask??1)});return {size:s.size,label:s.label,svg:s.svg,at:(x,y)=>s.back(x,y)}}
 return null;
}
