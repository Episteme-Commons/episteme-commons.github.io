// Figures for probability and statistics: paths in a tree, areas in a square, bars of chance, bell curves, tests, intervals and points with a line.
// Each one has a still drawing and a moving scene. Four of them can be moved to give an answer.
import {pen} from './pen.mjs';
import {plotPlan} from './flow.mjs';
import {evaluate,below} from './questions.mjs';
const {line,arrow,both,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const lerp=(a,b,u)=>a+(b-a)*u,num=x=>Number(String(x).replace('−','-')),parts=t=>String(t??'').split(' / ').filter(Boolean),keep=(a,b,x)=>Math.max(a,Math.min(b,x));
const say=(x,d=3)=>String(Number((Math.abs(x)<1e-12?0:x).toPrecision(d))).replace('-','−').replace(/e.*/,m=>'·10^'+m.slice(1).replace('+',''));
const pc=x=>say(Number((100*x).toFixed(Math.abs(x)<.0095||x>.9905&&x<1?3:2)),5)+'%';
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const slab=(x,y,w,h,c=BLUE,o=.3,extra='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" fill="${c}" fill-opacity="${o}" ${extra}/>`;
const nice=w=>{const p=10**Math.floor(Math.log10(w/4)),k=w/4/p;return p*(k<1.5?1:k<3.5?2:k<7.5?5:10)};
export {below};
const hill=(x,m,s)=>Math.exp(-(((x-m)/s)**2)/2);

// ---- Two steps of chance. a: chance of the first name, b and c: chance of the hit after each of them. back=1 asks from the hit to the first name.
export const twoPlan=({a,b,c})=>{const A=num(a),B=num(b),C=num(c),one=A*B,two=(1-A)*C;return {A,B,C,one,two,hit:one+two,back:one/(one+two)}};
const branch=(x1,y1,x2,y2,c,w)=>line(x1,y1,x2,y2,c,w);
function tree(a,step=0,u=1){
 const p=twoPlan(a),[N1,N2]=parts(a.names),[H,M]=parts(a.hits),P=[[46,110],[150,58],[150,162],[262,28],[262,84],[262,136],[262,192]],E=[[0,1,p.A],[0,2,1-p.A],[1,3,p.B],[1,4,1-p.B],[2,5,p.C],[2,6,1-p.C]],on=step===1?[0,2]:step===2?[1,4]:step>=3?[0,1,2,4]:[];let o='';
 E.forEach(([i,j,v],k)=>{const [x,y]=P[i],[X,Y]=P[j],hot=on.includes(k),c=hot?(k===0||k===2?BLUE:WARM):MUTED;o+=branch(x,y,X-6,Y,c,hot?2+3*(step>=3?1:u):2);o+=text((x+X)/2-4,(y+Y)/2+(Y<y?-8:19),a.ask&&[1,3,5].includes(k)?'?':say(v,4),'middle',hot?c:INK)});
 [[1,N1],[2,N2]].forEach(([j,t])=>{o+=dot(...P[j]);o+=text(P[j][0]+6,P[j][1]+(j===1?-12:22),t,'middle')});o+=dot(...P[0]);
 [[3,H],[4,M],[5,H],[6,M]].forEach(([j,t])=>o+=text(P[j][0],P[j][1]+5,t,'start',on.includes(j-1)?(j===3?BLUE:WARM):INK));
 return {svg:o,size:[400,214],label:'A tree with two steps. Each branch shows its chance'};
}
const twoSteps=(a,draw)=>{const p=twoPlan(a),[N1,N2]=parts(a.names),[H]=parts(a.hits);return [
 {say:`${N1} and ${H}: multiply along the path. ${say(p.A,4)} × ${say(p.B,4)} = ${say(p.one,4)}.`,draw:u=>draw(1,u)},
 {say:`${N2} and ${H}: ${say(1-p.A,4)} × ${say(p.C,4)} = ${say(p.two,4)}.`,draw:u=>draw(2,u)},
 {say:`Both paths end at “${H}”. Add them: ${say(p.hit,4)}.${a.back?` The first path has ${say(p.one,4)}/${say(p.hit,4)} = ${say(p.back,3)} of it.`:''}`,draw:u=>draw(3,u)}]};
const treeScene=a=>({size:tree(a).size,label:tree(a).label,steps:twoSteps(a,(k,u)=>tree(a,k,u).svg)});
// The same as areas: the width is the chance of the first name, the height is the chance of the hit.
function square(a,step=0,u=1,at){
 const p=twoPlan({...a,a:at??a.a}),[N1,N2]=parts(a.names),[H]=parts(a.hits),x=96,y=30,s=160,w=s*p.A,h1=step?(step===1?u:1):a.empty?0:1,h2=step?(step===1?0:step===2?u:1):a.empty?0:1;
 let o=slab(x,y+s-s*p.B*h1,w,s*p.B*h1,BLUE,step>=3?.65:.45)+slab(x+w,y+s-s*p.C*h2,s-w,s*p.C*h2,WARM,step>=3?.65:.45)+`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="none" stroke="${INK}" stroke-width="2.5"/>`+line(x+w,y,x+w,y+s,INK,2.5);
 o+=text(p.A<.35?x-4:x+w/2,y-10,N1,p.A<.35?'start':'middle')+text(p.A>.65?x+s+4:x+w+(s-w)/2,y-10,N2,p.A>.65?'end':'middle');
 o+=text(x-8,y+s-s*p.B/2+5,H,'end',BLUE)+text(x+s+8,y+s-s*p.C/2+5,H,'start',WARM)+line(x,y+s+8,x+w,y+s+8,MUTED,1.5)+(at===undefined&&!a.nowidth?text(x+w/2,y+s+24,say(p.A,4)):'');
 return {svg:o,size:[360,220],label:'A square that is split into areas. Each area is a chance',x,s,edge:x+w};
}
const squareScene=a=>({size:[360,220],label:square(a).label,follow:'Change the width of the left part',load:u=>square(a,0,1,.02+.96*u).svg,steps:twoSteps(a,(k,u)=>square(a,k,u).svg)});

// ---- Bars of chance. of: 'binom 5 0.2', 'pois 3' or 'list 0:0.2 1:0.5 2:0.3'. hi: 'from to' in colour; mean=1: balance; sd=1: spread.
export const barsPlan=({of,max})=>{const [k,...r]=String(of).split(' ');let V=[];
 if(k==='binom'){const N=num(r[0]),p=num(r[1]);let c=(1-p)**N;for(let i=0;i<=N;i++){V.push([i,c]);c*=(N-i)/(i+1)*p/(1-p)}}
 else if(k==='pois'){const m=num(r[0]);let c=Math.exp(-m);for(let i=0;i<=40;i++){V.push([i,c]);c*=m/(i+1)}}
 else V=r.map(t=>t.split(':').map(num));
 const m=V.reduce((s,[x,p])=>s+x*p,0),v=V.reduce((s,[x,p])=>s+(x-m)**2*p,0);if(max!==undefined)V=V.filter(([x])=>x<=num(max));return {V,m,v,sd:Math.sqrt(v)}};
function chances(a,{grow=1,hot=0,pivot,tilt=0,spread=0}={}){
 const p=barsPlan(a),X0=p.V[0][0],X1=p.V.at(-1)[0],top=Math.max(...p.V.map(v=>v[1])),W=300,X=x=>44+(x-X0+.5)/(X1-X0+1)*W,w=Math.min(34,W/(X1-X0+1)*.72),k=112/top,[lo,hi]=a.hi?String(a.hi).split(' ').map(num):[1,0],d=nice(X1-X0+1),every=X1-X0<=12?1:Math.max(1,d);
 let b='';for(const [x,q] of p.V){const inside=x>=lo-1e-9&&x<=hi+1e-9;b+=slab(X(x)-w/2,150-q*k*grow,w,q*k*grow,inside&&hot?WARM:BLUE,inside&&hot?.75:.4)+(a.values&&q>0&&!a.ask?text(X(x),144-q*k*grow,say(q,2)):'')}
 b+=line(40,150,348,150,INK,3);let o=pivot===undefined?b:`<g transform="rotate(${n(tilt)} ${n(X(pivot))} 150)">${b}</g>`;
 p.V.forEach(([x])=>{if(Math.abs(x/every-Math.round(x/every))<1e-9)o+=text(X(x),pivot===undefined?168:196,say(x))});
 if(pivot!==undefined)o+=`<path d="M${n(X(pivot))} 152l-10 18h20Z" fill="${WARM}"/>`;if(spread)o+=both(X(p.m-p.sd*spread),8,X(p.m+p.sd*spread),8,WARM)+line(X(p.m),12,X(p.m),150,WARM,1.5,dash);
 return {svg:o+text(348,pivot===undefined?190:214,a.xl??'number','end'),size:[372,222],label:'Bars show how likely each number is',X,back:x=>X0-.5+(x-44)/W*(X1-X0+1)};
}
const chancesScene=a=>{const p=barsPlan(a),steps=[];
 if(a.hi){const [lo,hi]=String(a.hi).split(' ').map(num),I=p.V.filter(([x])=>x>=lo-1e-9&&x<=hi+1e-9),sum=I.reduce((s,v)=>s+v[1],0);steps.push({say:a.go??`Add the bars ${lo===hi?`at ${say(lo)}`:`from ${say(lo)} to ${say(hi)}`}: ${I.length<=4?I.map(v=>say(v[1],3)).join(' + ')+' = ':''}${say(sum,3)}.`,draw:u=>chances(a,{hot:u>.3?1:0}).svg})}
 if(a.mean||a.sd){const from=p.V[0][0]*.6+p.m*.4;steps.push({say:`Each number pulls with its chance as weight. The bars balance at ${say(p.m,4)}. This is the mean.`,draw:u=>chances(a,{pivot:lerp(from,p.m,u),tilt:9*(1-u)}).svg})}
 if(a.sd)steps.push({say:`Mean of the squared distances from ${say(p.m,4)}: ${say(p.v,4)}. Its root is the standard deviation, ${say(p.sd,3)}.`,draw:u=>chances(a,{spread:u}).svg});
 return {size:[372,222],label:chances(a).label,follow:'Let the bars grow',load:u=>chances(a,{grow:u}).svg,steps:steps.length?steps:[{say:a.go??'All bars together make 1.',draw:u=>chances(a,{grow:u}).svg}]}};

// ---- A bell curve. m, s: mean and standard deviation; lo, hi: limits; n: the mean of n values, a narrower curve. side=out colours both ends outside the limits.
export const bellPlan=({m,s,lo,hi,n:N})=>{const M=num(m),S=num(s),se=S/Math.sqrt(num(N??1)),zl=lo===undefined?-Infinity:(num(lo)-M)/se,zh=hi===undefined?Infinity:(num(hi)-M)/se;return {M,S,se,zl,zh,share:below(zh)-below(zl)}};
function bell(a,{fill=1,nar=1,cut}={}){
 const p=bellPlan(a),N=a.n!==undefined,s=N?lerp(p.S,p.se,nar):p.S,out=a.side==='out',W=N?3.3*p.S:Math.max(3.6*p.S,...(out?[a.lo,a.hi].map(v=>1.08*Math.abs(num(v)-p.M)):[])),X=x=>180+(x-p.M)/W*150,top=N?Math.min(118,60*p.S/s):112,Y=(x,sd,h)=>164-h*hill(x,p.M,sd),curve=(sd,h,c,w,e)=>pathOf(Array.from({length:121},(_,i)=>{const x=p.M+W*(i/60-1);return [X(x),Y(x,sd,h)]}),c,w,e);let o='';
 const lo=cut!==undefined&&a.side!=='right'?-W:Math.max(-W,p.zl===-Infinity?-W:num(a.lo)-p.M),hi=cut!==undefined?(a.side==='right'?W:cut-p.M):Math.min(W,p.zh===Infinity?W:num(a.hi)-p.M),from=cut!==undefined&&a.side==='right'?cut-p.M:lo;
 const paint=(from,e)=>{o+=`<path d="M${n(X(p.M+from))} 164${Array.from({length:61},(_,i)=>{const x=p.M+lerp(from,e,i/60);return `L${n(X(x))} ${n(Y(x,s,top))}`}).join('')}L${n(X(p.M+e))} 164Z" fill="${WARM}" fill-opacity=".5"/>`};
 if(out&&fill>0){paint(-W,lerp(-W,num(a.lo)-p.M,fill));paint(lerp(W,num(a.hi)-p.M,fill),W)}else if(fill>0&&hi>from)paint(from,lerp(from,hi,fill));
 if(N)o+=curve(p.S,60,MUTED,2,dash);o+=curve(s,top,BLUE,3)+line(26,164,334,164,INK,2.5);
 const lab=(x,c=INK)=>line(X(x),160,X(x),169,c,2)+text(X(x),183,say(x,6),'middle',c);const L=[a.lo,a.hi].filter(v=>v!==undefined).map(num).filter(v=>Math.abs(v-p.M)<=W);
 for(const x of [p.M,...(N||out?[]:[p.M-2*p.S,p.M-p.S,p.M+p.S,p.M+2*p.S])])if(!L.some(l=>Math.abs(X(l)-X(x))<44))o+=lab(x);else if(x===p.M&&!L.includes(x))o+=line(X(x),164-top-4,X(x),164,MUTED,1.5,dash)+text(X(x),164-top-10,say(x,6));for(const l of L)o+=line(X(l),Math.min(Y(l,s,top),150)-8,X(l),164,WARM,2)+lab(l,WARM);
 return {svg:o+text(334,204,a.xl??'value','end'),size:[360,212],label:'A bell curve. The coloured area is a chance',X,back:x=>p.M+(x-180)/150*W};
}
const bellScene=a=>{const p=bellPlan(a),steps=[],z=[['lower',p.zl,a.lo],['upper',p.zh,a.hi]].filter(t=>Number.isFinite(t[1]));
 if(a.n!==undefined)steps.push({say:`The mean of ${a.n} values scatters less: ${say(p.S,4)}/√${a.n} = ${say(p.se,3)}. The curve gets narrow.`,draw:u=>bell(a,{fill:0,nar:u}).svg});
 if(z.length){steps.push({say:z.map(([,v,x])=>`${say(num(x),6)} lies ${say(Math.abs(v),3)} standard deviations ${v<0?'below':'above'} the mean, so z = ${say(v,3)}.`).join(' '),draw:u=>bell(a,{fill:0}).svg+(u>0?'':'')});steps.push({say:a.go??`The coloured area is ${pc(a.side==='out'?1-p.share:p.share)} of the whole.`,draw:u=>bell(a,{fill:u}).svg})}
 return {size:[360,212],label:bell(a).label,steps:steps.length?steps:[{say:a.go??'Most values lie near the middle.',draw:u=>bell(a,{fill:u}).svg}]}};

// ---- Any density y = f(x) with the area between lo and hi.
export const areaPlan=a=>{const f=x=>evaluate(String(a.f).replaceAll('−','-'),{x}),lo=num(a.lo),hi=num(a.hi),N=2000,h=(hi-lo)/N;let s=0;for(let i=0;i<N;i++)s+=f(lo+(i+.5)*h);return {f,lo,hi,area:s*h}};
function dens(a,u=0,at){
 const {X,Y,x0,x1,y1}=plotPlan({...a,ymin:0}),{f,lo,hi}=areaPlan(a),e=at??lerp(lo,hi,u);let o='';
 if(e>lo)o+=`<path d="M${n(X(lo))} 184${Array.from({length:41},(_,i)=>{const x=lerp(lo,e,i/40);return `L${n(X(x))} ${n(Y(Math.min(y1,f(x))))}`}).join('')}L${n(X(e))} 184Z" fill="${WARM}" fill-opacity=".5"/>`;
 const pts=[],from=num(a.from??x0),to=num(a.to??x1);for(let i=0;i<=100;i++){const x=lerp(from,to,i/100),y=f(x);if(y<=y1*1.0001)pts.push([X(x),Y(y)])}o+=pathOf(pts,BLUE,3);if(a.from!==undefined)o+=line(X(from),Y(Math.min(y1,f(from))),X(from),184,BLUE,3);if(a.to!==undefined)o+=line(X(to),Y(f(to)),X(to),184,BLUE,3);
 const d=nice(x1-x0),g=nice(y1);for(let x=Math.ceil(x0/d)*d;x<=x1+1e-9;x+=d)o+=line(X(x),184,X(x),188,INK,1.5)+text(X(x),202,say(x,4));for(let y=0;y<=y1+1e-9;y+=g)o+=line(46,Y(y),50,Y(y),INK,1.5)+text(43,Y(y)+5,say(y,3),'end');
 return {svg:o+line(50,184,294,184)+line(50,184,50,26)+text(294,220,a.xl,'end')+text(50,16,a.yl??'density','start'),size:[360,228],label:'A curve of density. An area below it is a chance'};
}
const densScene=a=>{const p=areaPlan(a);return {size:[360,228],label:dens(a).label,steps:[{say:a.go??`The area from ${say(p.lo)} to ${say(p.hi)} is ${say(p.area,3)}.`,draw:u=>dens(a,u).svg}]}};

// ---- A test: two bell curves and a limit c. Right of c, the first curve gives false alarms; left of c, the second one gives misses.
export const testPlan=({m0,m1,s,c})=>{const A=num(m0),B=num(m1),S=num(s),C=num(c);return {A,B,S,C,alarm:1-below((C-A)/S),miss:below((C-B)/S)}};
function trial(a,step=9,u=1,cut){
 const p=testPlan({...a,c:cut??a.c}),x0=p.A-3.4*p.S,x1=p.B+3.4*p.S,X=x=>30+(x-x0)/(x1-x0)*310,Y=(x,m)=>158-112*hill(x,m,p.S),part=(m,from,to,c)=>to>from?`<path d="M${n(X(from))} 158${Array.from({length:41},(_,i)=>{const x=lerp(from,to,i/40);return `L${n(X(x))} ${n(Y(x,m))}`}).join('')}L${n(X(to))} 158Z" fill="${c}" fill-opacity=".5"/>`:'',curve=(m,c)=>pathOf(Array.from({length:121},(_,i)=>{const x=lerp(x0,x1,i/120);return [X(x),Y(x,m)]}),c,3);
 let o='';if(step===1||step>=9)o+=part(p.A,p.C,lerp(p.C,x1,u),BLUE);if(step>=2)o+=part(p.B,lerp(p.C,x0,u),p.C,WARM);
 o+=curve(p.A,BLUE)+curve(p.B,WARM)+line(26,158,344,158,INK,2.5)+line(X(p.C),26,X(p.C),158,INK,2.5,dash);
 for(const [x,c] of [[p.A,BLUE],[p.B,WARM]])if(Math.abs(X(x)-X(p.C))>=40)o+=text(X(x),176,say(x,5),'middle',c);const [q,r]=parts(a.names);
 return {svg:o+text(X(p.C),20,cut===undefined&&a.ask?'limit':say(p.C,5))+text(X(p.A)-8,38,q,'middle',BLUE)+text(X(p.B)+8,38,r,'middle',WARM)+text(344,196,a.xl??'','end'),size:[376,204],label:'Two bell curves and a limit between them',X,back:v=>x0+(v-30)/310*(x1-x0)};
}
const trialScene=a=>{const p=testPlan(a),[q,r]=parts(a.names);return {size:[376,204],label:trial(a).label,follow:'Move the limit',load:u=>trial(a,9,1,lerp(p.A-p.S,p.B+p.S,u)).svg,steps:[
 {say:`Right of the limit, “${q}” is rejected by mistake: ${pc(p.alarm)}. This is the error of the first kind, α.`,draw:u=>trial(a,1,u).svg},{say:`Left of the limit, “${r}” is not noticed: ${pc(p.miss)}. This is the error of the second kind, β.`,draw:u=>trial(a,2,u).svg},{say:'Move the limit to the right: fewer false alarms, but more misses. Only more data makes both smaller.',draw:u=>trial(a,9,1,p.C+Math.sin(u*2*Math.PI)*p.S*.7).svg}]}};

// ---- Many intervals from many samples. z: width in standard errors; k: how many. The samples come from a fixed list of random numbers.
export const manyPlan=({z,k=20,seed=221})=>{let r=num(seed);const next=()=>{r=(r*16807)%2147483647;return r/2147483647},Z=num(z);for(let i=0;i<9;i++)next();const c=Array.from({length:num(k)},()=>Math.sqrt(-2*Math.log(next()))*Math.cos(2*Math.PI*next()));return {c,Z,miss:c.filter(x=>Math.abs(x)>Z).length}};
function many(a,upto=1){
 const p=manyPlan(a),K=p.c.length,h=150/K,X=z=>180+z*30;let o=line(180,18,180,182,INK,2,dash);p.c.forEach((c,i)=>{if((i+1)/K>upto+1e-9)return;const y=26+i*h,out=Math.abs(c)>p.Z,q=out?WARM:BLUE;o+=line(X(c-p.Z),y,X(c+p.Z),y,q,out?4:2.5)+dot(X(c),y,q,2.5)});
 return {svg:o+text(180,200,'true mean'),size:[360,208],label:'Many level lines are intervals from samples. An upright line is the true mean'};
}
const manyScene=a=>{const p=manyPlan(a),K=p.c.length;return {size:[360,208],label:many(a).label,follow:'Draw sample after sample',load:u=>many(a,u).svg,steps:[{say:a.go??`Each line is the interval of one sample. ${K-p.miss} of ${K} hit the true mean, ${p.miss} miss it.`,draw:u=>many(a,u).svg}]}};

// ---- Points and a line. pts: '1 2 / 2 3'. The line turns around the centre of the points. act fit: turn it until the squares are smallest.
export const cloudPlan=({pts})=>{const P=parts(pts).map(t=>t.split(' ').map(num)),N=P.length,mx=P.reduce((s,q)=>s+q[0],0)/N,my=P.reduce((s,q)=>s+q[1],0)/N,sxx=P.reduce((s,q)=>s+(q[0]-mx)**2,0),sxy=P.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0),syy=P.reduce((s,q)=>s+(q[1]-my)**2,0),b=sxy/sxx;return {P,N,mx,my,sxx,sxy,syy,b,a:my-b*mx,r:sxy/Math.sqrt(sxx*syy),sse:syy-b*sxy,at:s=>P.reduce((t,[x,y])=>t+(y-my-s*(x-mx))**2,0)}};
function cloud(a,{slope,rest=0,centre=0}={}){
 const p=cloudPlan(a),xs=[...p.P.map(q=>q[0]),num(a.xmin??p.P[0][0]),num(a.xmax??p.P[0][0])],ys=p.P.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys,num(a.ymin??ys[0])),y1=Math.max(...ys,num(a.ymax??ys[0])),dx=(x1-x0)*.08||1,dy=(y1-y0)*.14||1,L=x0-(a.xmin===undefined?dx:0),R=x1+dx,B=y0-(a.ymin===undefined?dy:0),T=y1+dy,X=x=>54+(x-L)/(R-L)*250,Y=y=>172-(y-B)/(T-B)*146,g=nice(R-L),h=nice(T-B);let o='';
 for(let x=Math.ceil(L/g)*g;x<=R;x+=g)o+=line(X(x),172,X(x),176,INK,1.5)+text(X(x),191,say(x,4));for(let y=Math.ceil(B/h)*h;y<=T;y+=h)o+=line(50,Y(y),54,Y(y),INK,1.5)+text(46,Y(y)+5,say(y,4),'end');
 if(slope!==undefined){const f=x=>p.my+slope*(x-p.mx),pts=[];for(let i=0;i<=40;i++){const x=lerp(L,R,i/40),y=f(x);if(y>=B&&y<=T)pts.push([X(x),Y(y)])}if(rest)for(const [x,y] of p.P){const e=Y(keep(B,T,f(x)))-Y(y),s=Math.abs(e)*rest;o+=slab(X(x)-(X(x)+s>306?s:0),Math.min(Y(y),Y(y)+e),s,Math.abs(e),WARM,.22,`stroke="${WARM}" stroke-width="1.5"`)}if(pts.length>1)o+=pathOf(pts,BLUE,3)}
 for(const [x,y] of p.P)o+=dot(X(x),Y(y));if(centre)o+=`<path d="M${n(X(p.mx)-7)} ${n(Y(p.my))}h14M${n(X(p.mx))} ${n(Y(p.my)-7)}v14" stroke="${WARM}" stroke-width="4"/>`;
 return {svg:line(54,172,308,172)+line(54,172,54,22)+text(308,209,a.xl??'x','end')+text(54,14,a.yl??'y','start')+o,size:[360,216],label:'Points in a diagram'+(slope===undefined?'':' and a straight line'),X,Y,R,p,inv:(x,y)=>[L+(x-54)/250*(R-L),B+(172-y)/146*(T-B)]};
}
const cloudScene=a=>{const p=cloudPlan(a),steps=[{say:`The line goes through the centre of the points, (${say(p.mx,4)}, ${say(p.my,4)}).`,draw:u=>cloud(a,{centre:1,slope:u>.5?0:undefined}).svg},
 {say:`Turn it until the squares are smallest. The slope is ${say(p.sxy,4)}/${say(p.sxx,4)} = ${say(p.b,3)}.`,draw:u=>cloud(a,{centre:1,slope:p.b*u,rest:1}).svg}];
 if(a.r)steps.push({say:`The squares left over make ${say(p.sse,3)} of ${say(p.syy,4)}. So r² = ${say(p.r*p.r,3)} and r = ${say(p.r,3)}.`,draw:u=>cloud(a,{slope:p.b,rest:u}).svg});if(a.go)steps.push({say:a.go,draw:()=>cloud(a,{slope:p.b}).svg});
 return {size:[360,216],label:cloud(a).label,steps}};

// Options that only the moving scene or the answer on the figure uses are named here, so that a typing mistake still fails.
export const chanceDraws={tree:a=>{void a.back;return tree(a)},square:a=>{void [a.back,a.nowidth];return square(a)},chances:a=>{void [a.mean,a.sd,a.go,a.values,a.ask];return chances(a,{hot:a.show?1:0,spread:a.show&&a.sd?1:0})},bell:a=>{void [a.go,a.side];return bell(a,{fill:a.show?1:0,nar:a.show?1:0})},dens:a=>{void a.go;return dens(a,a.show?1:0)},trial:a=>{void [a.only,a.ask];return trial(a,a.show?9:0)},many:a=>{void a.go;return many(a)},cloud:a=>{void [a.r,a.go];return cloud(a,a.show?{slope:cloudPlan(a).b,rest:a.show==='line'?0:1}:{})}};
export const chanceScenes={tree:treeScene,square:squareScene,chances:chancesScene,bell:bellScene,dens:densScene,trial:trialScene,many:manyScene,cloud:cloudScene};
export const chanceNames={split:'Width of the left part',balance:'Place of the support',limit:'Limit',fit:'Slope of the line'};
const grab=(x,y)=>dot(x,y,INK,9);
export function chanceAct({draw,args},act,value){
 if(!Object.hasOwn(chanceDraws,draw))return null;
 if(act.kind==='split'){const v=value??act.min,s=square({...args,nowidth:1},0,1,v);return {size:s.size,label:s.label,svg:s.svg+grab(s.edge,110),at:x=>keep(0,1,(x-s.x)/s.s)}}
 if(act.kind==='balance'){const v=value??act.min,s=chances({...args,mean:undefined},{pivot:v,tilt:0});return {size:s.size,label:s.label,svg:s.svg+grab(s.X(v),176),at:x=>s.back(x)}}
 if(act.kind==='limit'){const v=value??act.min,two=draw==='trial',s=two?trial(args,args.only==='miss'?2:args.only==='alarm'?1:9,1,v):bell({...args,lo:undefined,hi:undefined},{fill:1,cut:v,nar:1});return {size:s.size,label:s.label,svg:s.svg+(two?'':line(s.X(v),30,s.X(v),164,INK,2,dash))+grab(s.X(v),two?158:164),at:x=>s.back(x)}}
 if(act.kind==='fit'){const v=value??act.min,s=cloud(args,{slope:v,rest:1,centre:1}),x=s.p.mx+(s.R-s.p.mx)*.8,y=s.p.my+v*(x-s.p.mx);return {size:s.size,label:s.label,svg:s.svg+grab(s.X(x),keep(20,176,s.Y(y))),at:(a,b)=>{const [p,q]=s.inv(a,b);return Math.abs(p-s.p.mx)<1e-6?act.min:(q-s.p.my)/(p-s.p.mx)}}}
 return null;
}
