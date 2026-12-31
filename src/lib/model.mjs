// Figures for models and data: cells with flows through their faces, a front that is carried along, one parameter turned until the curve fits, polynomials through points, honest and cut axes, and two results with their ranges.
import {pen} from './pen.mjs';
import {evaluate} from './questions.mjs';
const {line,text,pathOf,arrow,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const formula=(source,...names)=>{const t=String(source).replaceAll('−','-');return (...v)=>evaluate(t,Object.fromEntries(names.map((k,i)=>[k,v[i]])))};
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-12?0:Number(x).toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const nice=w=>{const e=10**Math.floor(Math.log10(w/4));return [1,2,5,10].map(k=>k*e).find(k=>w/k<=6)};
function axes(x0,x1,y0,y1,xl,yl){
 const X=x=>50+(x-x0)/(x1-x0)*260,Y=y=>184-(y-y0)/(y1-y0)*154,dx=nice(x1-x0),dy=nice(y1-y0);let o=line(50,184,316,184)+line(50,184,50,24)+text(316,220,xl,'end')+text(50,16,yl,'start');
 for(let x=Math.ceil(x0/dx-1e-9)*dx;x<=x1+1e-9;x+=dx)o+=line(X(x),184,X(x),188,INK,1.5)+text(X(x),202,say(x));for(let y=Math.ceil(y0/dy-1e-9)*dy;y<=y1+1e-9;y+=dy)o+=line(46,Y(y),50,Y(y),INK,1.5)+text(43,Y(y)+5,say(y),'end');
 if(y0<0)o+=line(50,Y(0),316,Y(0),MUTED,1.4);return {svg:o,X,Y,x0,x1,y0,y1};
}
const curve=(c,F,color=BLUE,w=3,extra='')=>{const runs=[[]];for(let i=0;i<=160;i++){const x=c.x0+(c.x1-c.x0)*i/160,y=F(x);if(Number.isFinite(y)&&y>=c.y0-1e-9&&y<=c.y1+1e-9)runs.at(-1).push([c.X(x),c.Y(y)]);else if(runs.at(-1).length)runs.push([])}return runs.filter(r=>r.length>1).map(r=>pathOf(r,color,w,extra)).join('')};
const pairs=t=>list(t).map(r=>r.split(/\s+/).map(num));

// ---- Cells in a row. q: flows through the faces from left to right, s: source in each cell, k: the cell in question (from 1), ask: face with an unknown flow (from 0).
export const boxesPlan=({q,s=0})=>{const Q=list(q).map(num),S=num(s),net=Q.slice(1).map((x,i)=>Q[i]-x+S);return {Q,S,net,total:net.reduce((a,b)=>a+b,0)}};
function boxes(a,{hot,shown,merge=0,guess}={}){
 const p=boxesPlan(a),m=p.Q.length-1,w=Math.min(74,250/m),x0=175-w*m/2,X=i=>x0+i*w,k=a.k===undefined?-1:num(a.k)-1,ask=a.ask===undefined?-1:num(a.ask),top=Math.max(...p.Q.map(Math.abs),Math.abs(guess??0),1e-9);let o='';
 for(let i=0;i<m;i++)o+=`<rect x="${n(X(i))}" y="60" width="${n(w)}" height="64" fill="${i===k?WARM:BLUE}" fill-opacity="${i===k?(hot?.4:.22):.12}" stroke="${INK}" stroke-width="${i===k?2.5:1.5}"/>`+text(X(i)+w/2,96,i+1);
 p.Q.forEach((v,i)=>{const inner=i>0&&i<m,z=i===ask&&!shown?guess??0:v,L=Math.max(14,34*Math.abs(z)/top)*(z<0?-1:1),y=142,op=inner&&merge?1-merge:1,c=hot&&(i===k||i===k+1)?WARM:INK;o+=`<g opacity="${n(op)}">${z||i===ask&&guess===undefined&&!shown?'':dot(X(i),y,MUTED,3)}${(i===ask&&!shown&&guess===undefined)?'':z?arrow(X(i)-L/2,y,X(i)+L/2,y,c,3):''}${text(X(i),170,i===ask&&!shown?(guess===undefined?'?':say(guess)):say(v,4),'middle',c)}</g>`});
 if(p.S)o+=text(175,24,`source in each cell: ${say(p.S)}${a.unit?' '+a.unit:''}`)+Array.from({length:m},(_,i)=>arrow(X(i)+w/2,32,X(i)+w/2,56,WARM,2.5)).join('');
 if(guess!==undefined)o+=line(40,200,310,200,INK,2)+dot(40+270*keep(0,1,guess/num(a.max??top)),200,INK,8);
 return {svg:o+text(344,170,p.S?'':a.unit??'','end',MUTED),size:[350,guess===undefined?184:214],label:'Cells in a row with the flow through each face',back:x=>(x-40)/270*num(a.max??top)};
}
const boxesScene=a=>{const p=boxesPlan(a),s=boxes(a),k=a.k===undefined?0:num(a.k)-1,src=p.S?` + ${say(p.S)}`:'';return {size:s.size,label:s.label,steps:[{say:`Cell ${k+1}: in ${say(p.Q[k],4)}, out ${say(p.Q[k+1],4)}${p.S?`, source ${say(p.S)}`:''}. Left over: ${say(p.Q[k],4)} − ${say(p.Q[k+1],4)}${src} = ${say(p.net[k],4)}.`.replaceAll('− −','+ '),draw:()=>boxes({...a,k:k+1},{hot:1,shown:1}).svg},{say:a.go??(p.net.length<2?`So ${say(p.net[0],4)} stay in the cell in each second.`:a.ask!==undefined?`The same rule holds for all other cells. In total, ${say(p.total,4)} stay inside.`:`Add all cells: each inner face counts once with plus and once with minus. Only the two ends are left: ${say(p.total,4)}.`),draw:u=>boxes(a,{shown:1,merge:p.net.length<2||a.ask!==undefined?0:.6*u}).svg}]}};

// ---- A step in the temperature that is carried to the right. C: Courant number, n: steps, way: up (against the flow), mid (both neighbours), high (limited second order).
export function frontPlan({C,n:N,way='up',cells=30}){
 const c=num(C),m=num(cells),steps=num(N);let u=Array.from({length:m},(_,i)=>i<6?1:0);const U=[u],at=(v,i)=>i<0?1:i>=m?0:v[i];
 const phi=(v,i)=>{const d=at(v,i+1)-at(v,i),b=at(v,i)-at(v,i-1);return d===0||b*d<=0?0:Math.min(Math.abs(b),Math.abs(d))*Math.sign(d)};
 for(let k=0;k<steps;k++){const v=u;u=v.map((x,i)=>way==='mid'?x-c/2*(at(v,i+1)-at(v,i-1)):way==='high'?x-c*((at(v,i)+(1-c)/2*phi(v,i))-(at(v,i-1)+(1-c)/2*phi(v,i-1))):x-c*(x-at(v,i-1)));U.push(u)}
 const w=u.filter(x=>x>.05&&x<.95).length;return {U,shift:c*steps,width:w,most:Math.max(...u),least:Math.min(...u)};
}
function front(a,{k=0,exact}={}){
 const p=frontPlan(a),u=p.U[Math.min(k,p.U.length-1)],m=u.length,X=i=>40+i*(280/m),Y=v=>150-keep(-.45,1.45,v)*80;let o=line(36,Y(0),326,Y(0),MUTED,1.5)+text(32,Y(1)+5,'1','end')+text(32,Y(0)+5,'0','end')+arrow(262,16,316,16,INK,3)+text(256,21,'flow','end');
 if(exact){const x=X(6+num(a.C)*k);o+=pathOf([[X(0),Y(1)],[x,Y(1)],[x,Y(0)],[X(m),Y(0)]],MUTED,2,dash)}
 u.forEach((v,i)=>{o+=`<rect x="${n(X(i)+1)}" y="${n(Math.min(Y(v),Y(0)))}" width="${n(280/m-2)}" height="${n(Math.max(1,Math.abs(Y(v)-Y(0))))}" fill="${v>1.001||v<-.001?WARM:BLUE}" fill-opacity=".6"/>`});
 return {svg:o+text(326,204,`${k} steps`,'end'),size:[350,212],label:'A sharp front in cells that is carried to the right by a flow'};
}
const frontScene=a=>{const p=frontPlan(a),s=front(a),N=p.U.length-1;return {size:s.size,label:s.label,...(a.play?{follow:'Let the flow carry the front',load:u=>front(a,{k:Math.round(u*N),exact:u>0}).svg}:{}),steps:[{say:`The dashed line is the true front. After ${N} steps it has moved by ${say(p.shift)} cells.`,draw:u=>front(a,{k:Math.round(u*N),exact:1}).svg},{say:a.go??(p.most>1.02||p.least<-.02?`Some cells are above 1 or below 0: ${say(p.least,2)} to ${say(p.most,2)}. No real front does this.`:`${p.width} cells lie between 0.05 and 0.95. The front is smeared, but it stays between 0 and 1.`),draw:()=>front(a,{k:N,exact:1}).svg}]}};

// ---- One parameter p turned until the curve f(x, p) fits the points d. p: start value; pmin, pmax: range of the search.
export function tunePlan(a){
 const D=pairs(a.d),F=formula(a.f,'x','p'),S=p=>D.reduce((s,[x,y])=>s+(y-F(x,p))**2,0);let lo=num(a.pmin),hi=num(a.pmax),best=lo;
 for(let i=0;i<=200;i++){const p=lo+(hi-lo)*i/200;if(S(p)<S(best))best=p}
 let l=Math.max(lo,best-(hi-lo)/200),h=Math.min(hi,best+(hi-lo)/200);const g=(Math.sqrt(5)-1)/2;for(let i=0;i<60;i++){const p=h-g*(h-l),q=l+g*(h-l);if(S(p)<S(q))h=q;else l=p}
 return {D,F,S,best:(l+h)/2,rest:S((l+h)/2)};
}
function tune(a,{p,rest=0,hide}={}){
 const t=tunePlan(a),c=axes(num(a.xmin??0),num(a.xmax),num(a.ymin??0),num(a.ymax),a.xl??'x',a.yl??'y'),v=p??num(a.p??a.pmin);let o=c.svg;
 if(rest)for(const [x,y] of t.D){const z=keep(c.y0,c.y1,t.F(x,v));o+=line(c.X(x),c.Y(y),c.X(x),c.Y(y+(z-y)*rest),WARM,2.5)}
 return {svg:o+(hide?'':curve(c,x=>t.F(x,v)))+t.D.map(([x,y])=>dot(c.X(x),c.Y(y),INK,5)).join('')+text(316,16,hide?'':`${a.name??'p'} = ${say(v)}`,'end',BLUE),size:[350,228],label:'Measured points and a curve with one parameter',back:(x)=>num(a.pmin)+(x-50)/260*(num(a.pmax)-num(a.pmin))};
}
const tuneScene=a=>{const t=tunePlan(a),s=tune(a),p0=num(a.p??a.pmin),N=a.name??'p';return {size:s.size,label:s.label,follow:`Turn ${N}`,load:u=>tune(a,{p:num(a.pmin)+u*(num(a.pmax)-num(a.pmin)),rest:1}).svg,steps:[{say:`With ${N} = ${say(p0)}, the squares of the distances make ${say(t.S(p0),3)}.`,draw:u=>tune(a,{p:p0,rest:u}).svg},{say:a.go??`Turn ${N} until this sum is smallest: ${N} = ${say(t.best,3)}, sum ${say(t.rest,2)}.`,draw:u=>tune(a,{p:p0+(t.best-p0)*u,rest:1}).svg}]}};

// ---- Polynomial of the degree m through points d, with a penalty l on large factors. t: points that were kept away.
export function wigglePlan(a,m=num(a.m)){
 const D=pairs(a.d),T=pairs(a.t),L=num(a.l??0),x0=Math.min(...D.map(q=>q[0])),x1=Math.max(...D.map(q=>q[0])),z=x=>2*(x-x0)/(x1-x0)-1,k=m+1;
 const A=Array.from({length:k},(_,i)=>[...Array.from({length:k},(_,j)=>D.reduce((s,[x])=>s+z(x)**(i+j),0)+(i===j&&i>0?L:0)),D.reduce((s,[x,y])=>s+y*z(x)**i,0)]);
 for(let i=0;i<k;i++){let b=i;for(let r=i+1;r<k;r++)if(Math.abs(A[r][i])>Math.abs(A[b][i]))b=r;[A[i],A[b]]=[A[b],A[i]];for(let r=0;r<k;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let j=i;j<=k;j++)A[r][j]-=f*A[i][j]}}
 const w=A.map((r,i)=>r[k]/r[i]),F=x=>w.reduce((s,c,i)=>s+c*z(x)**i,0),rms=P=>P.length?Math.sqrt(P.reduce((s,[x,y])=>s+(y-F(x))**2,0)/P.length):0;return {D,T,F,w,train:rms(D),test:rms(T)};
}
function wiggle(a,{m,test}={}){
 const p=wigglePlan(a,m),c=axes(num(a.xmin??0),num(a.xmax),num(a.ymin??0),num(a.ymax),a.xl??'x',a.yl??'y'),d=m??num(a.m);
 return {svg:c.svg+curve(c,p.F)+p.D.map(([x,y])=>dot(c.X(x),c.Y(y),INK,5)).join('')+(test?p.T.map(([x,y])=>line(c.X(x),c.Y(y),c.X(x),c.Y(keep(c.y0,c.y1,p.F(x))),WARM,2.5)+`<circle cx="${n(c.X(x))}" cy="${n(c.Y(y))}" r="6" fill="var(--panel)" stroke="${WARM}" stroke-width="3"/>`).join(''):'')+text(316,16,`degree ${d}`,'end',BLUE),size:[350,228],label:'Points and a polynomial that is fitted to them',p};
}
const wiggleScene=a=>{const s=wiggle(a),top=num(a.top??5),p=wigglePlan(a);return {size:s.size,label:s.label,follow:'Raise the degree',load:u=>wiggle(a,{m:1+Math.round(u*(top-1))}).svg,steps:[{say:`Degree ${num(a.m)}: the typical distance to the black points is ${say(p.train,2)}.`,draw:()=>wiggle(a).svg},...(p.T.length?[{say:a.go??`The points that were kept away tell the truth: there the distance is ${say(p.test,2)}.`,draw:()=>wiggle(a,{test:1}).svg}]:[{say:a.go??'More degrees come closer to the points, but not always closer to the truth.',draw:()=>wiggle(a).svg}])]}};

// ---- Bars whose axis starts at a value above zero. v: values, names, from: start of the axis, max: its end.
export const cutPlan=({v,from=0})=>{const V=list(v).map(num),f=num(from);return {V,seen:(V[1]-f)/(V[0]-f),real:V[1]/V[0]}};
function cut(a,{u=0}={}){
 const p=cutPlan(a),N=list(a.names),lo=num(a.from)*(1-u),hi=num(a.max),Y=v=>170-(v-lo)/(hi-lo)*136,w=Math.min(54,220/p.V.length),d=nice(hi-lo);let o=line(60,170,320,170)+line(60,170,60,26);
 for(let y=Math.ceil(lo/d-1e-9)*d;y<=hi+1e-9;y+=d)o+=line(56,Y(y),60,Y(y),INK,1.5)+text(52,Y(y)+5,say(y,4),'end');
 p.V.forEach((v,i)=>{const x=80+i*(230/p.V.length);o+=`<rect x="${n(x)}" y="${n(Y(v))}" width="${n(w)}" height="${n(Math.max(0,170-Y(v)))}" fill="${i%2?WARM:BLUE}" fill-opacity=".7"/>`+text(x+w/2,192,N[i])});
 return {svg:o+text(60,16,a.yl??'','start'),size:[350,202],label:'Bars over an axis that may not start at zero'};
}
const cutScene=a=>{const p=cutPlan(a),s=cut(a);return {size:s.size,label:s.label,steps:[{say:Math.abs(p.seen-1)<.01?'Both bars are equally high.':`The second bar looks ${say(p.seen,2)} times as high as the first one.`,draw:()=>cut(a).svg},{say:a.go??`With an axis from zero, it is only ${say(p.real,3)} times as high.`,draw:u=>cut(a,{u}).svg}]}};

// ---- Results with ranges. m: means, u: standard uncertainties, k: factor of the range.
export const rangesPlan=({m,u,k=1})=>{const M=list(m).map(num),U=list(u).map(num),K=num(k),d=M[1]-M[0],s=Math.hypot(U[0],U[1]);return {M,U,K,d,s,z:Math.abs(d)/s}};
function ranges(a,{diff=0}={}){
 const p=rangesPlan(a),N=list(a.names),lo=num(a.min),hi=num(a.max),X=v=>90+(keep(lo,hi,v)-lo)/(hi-lo)*230,d=nice(hi-lo),H=44+p.M.length*40;let o=line(90,H,320,H);
 for(let v=Math.ceil(lo/d-1e-9)*d;v<=hi+1e-9;v+=d)o+=line(X(v),H,X(v),H+4,INK,1.5)+text(X(v),H+20,say(v,4));
 p.M.forEach((v,i)=>{const y=34+i*40,c=i%2?WARM:BLUE,r=p.U[i]*p.K;o+=line(X(v-r),y,X(v+r),y,c,4)+line(X(v-r),y-8,X(v-r),y+8,c,3)+line(X(v+r),y-8,X(v+r),y+8,c,3)+dot(X(v),y,c,7)+text(82,y+5,N[i],'end')});
 if(diff)o+=line(X(p.M[0]),34,X(p.M[0]),H,MUTED,1.5,dash)+line(X(p.M[1]),74,X(p.M[1]),H,MUTED,1.5,dash)+line(X(p.M[0]),H-14,X(p.M[0])+(X(p.M[1])-X(p.M[0]))*diff,H-14,INK,4);
 return {svg:o+text(320,H+42,a.xl??'','end'),size:[350,H+50],label:'Results with their ranges on one line'};
}
const rangesScene=a=>{const p=rangesPlan(a),s=ranges(a);return {size:s.size,label:s.label,steps:[{say:`The two values differ by ${say(Math.abs(p.d),3)}.`,draw:u=>ranges(a,{diff:Math.max(.01,u)}).svg},{say:a.go??`The joint uncertainty is √(${say(p.U[0])}² + ${say(p.U[1])}²) = ${say(p.s)}. So they are ${say(p.z,3)} joint uncertainties apart.`,draw:()=>ranges(a,{diff:1}).svg}]}};

export const modelDraws={
 boxes:a=>{void [a.go,a.max];return boxes(a,{shown:a.show})},
 front:a=>{void [a.go,a.way,a.cells,a.n,a.play];return front(a,a.show?{k:num(a.n),exact:1}:{})},
 tune:a=>{void [a.go,a.p];return a.show?tune(a,{p:tunePlan(a).best,rest:1}):tune(a,{hide:a.p===undefined})},
 wiggle:a=>{void [a.go,a.top,a.t,a.l];return wiggle(a,{test:a.show})},
 cut:a=>{void a.go;return cut(a,{u:a.show?1:0})},
 ranges:a=>{void a.go;return ranges(a,{diff:a.show?1:0})}};
export const modelScenes={boxes:boxesScene,front:frontScene,tune:tuneScene,wiggle:wiggleScene,cut:cutScene,ranges:rangesScene};
export const modelNames={face:'Flow through the face',fitting:'Value of the parameter',degrees:'Degree'};
export function modelAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='face'&&draw==='boxes'){const s=boxes({...args,max:act.max},{guess:v});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
 if(act.kind==='fitting'&&draw==='tune'){const s=tune({...args,pmin:act.min,pmax:act.max},{p:v});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
 return null;
}
