// Figures for research work: a sieve of papers, tests with two levels, a budget of uncertainty, a number in binary digits, and results on finer and finer grids.
import {pen} from './pen.mjs';
const {line,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),keep=(a,b,x)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').map(x=>x.trim()).filter(Boolean);
const say=(x,d=3)=>String(Number(Math.abs(x)<1e-12?0:Number(x).toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const bar=(x,y,w,h,c,o=.75)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(h)}" fill="${c}" fill-opacity="${o}"/>`;

// ---- Papers that pass one step after the other. v: numbers, names: names of the steps. ask=1 hides the last number.
export const sievePlan=({v})=>{const V=list(v).map(num);return {V,left:V.map(x=>x/V[0]),drop:V.slice(1).map((x,i)=>V[i]-x)}};
function sieve(a,{upto,u=1}={}){
 const p=sievePlan(a),N=list(a.names),k=p.V.length,m=upto??k,W=i=>26+190*Math.sqrt(p.left[i]);let o='';
 p.V.forEach((v,i)=>{const y=14+i*44;if(i<k-1)o+=`<path d="M${n(112-W(i)/2)} ${y+26}L${n(112-W(i+1)/2)} ${y+44}M${n(112+W(i)/2)} ${y+26}L${n(112+W(i+1)/2)} ${y+44}" stroke="${MUTED}" stroke-width="1.5" fill="none"/>`;const on=i<m,part=i===m-1&&i?u:1;o+=box(112-W(i)/2,y,W(i),26);if(on)o+=bar(112-W(i)/2,y,W(i)*part,26,i===k-1?WARM:BLUE,.45);o+=text(112,y+19,a.ask&&i===k-1&&!upto?'?':say(v,5))+text(226,y+19,N[i]??'','start')});
 return {svg:o,size:[350,20+k*44],label:'A sieve: from step to step fewer papers are left'};
}
const sieveScene=a=>{const p=sievePlan(a),s=sieve(a),N=list(a.names);return {size:s.size,label:s.label,steps:p.V.slice(1).map((v,i)=>({say:`${N[i+1]}: ${say(v,5)} of ${say(p.V[i],5)} are left. ${say(p.drop[i],5)} drop out.`,draw:u=>sieve(a,{upto:i+2,u}).svg})).concat(a.go?[{say:a.go,draw:()=>sieve(a,{upto:9}).svg}]:[])}};

// ---- Two factors with two levels. y: results at (low, low), (high, low), (low, high), (high, high). A, B: names, unit.
export const factorPlan=({y})=>{const [a,b,c,d]=list(y).map(num);return {y:[a,b,c,d],A:((b-a)+(d-c))/2,B:((c-a)+(d-b))/2,AB:((d-c)-(b-a))/2,mean:(a+b+c+d)/4,A1:b-a,A2:d-c}};
function factors(a,{show='',u=1}={}){
 const p=factorPlan(a),[y1,y2,y3,y4]=p.y,A=a.A??'A',B=a.B??'B',lo=Math.min(0,...p.y),hi=Math.max(...p.y)*1.12,Y=v=>166-(v-lo)/(hi-lo)*134;let o='';
 const P=[[44,146],[140,146],[44,50],[140,50]];o+=line(44,146,140,146)+line(44,50,140,50)+line(44,50,44,146)+line(140,50,140,146);
 const hot=show==='A'?[1,3]:show==='B'?[2,3]:[];P.forEach(([x,y],i)=>{o+=`<circle cx="${x}" cy="${y}" r="20" fill="var(--panel)" stroke="${hot.includes(i)?WARM:INK}" stroke-width="${hot.includes(i)?4:2}"/>`+text(x,y+5,say(p.y[i],4))});
 o+=text(92,190,`${A}: low, high`)+text(4,18,`${B}: low below, high above`,"start");
 const X=[220,310];o+=line(204,166,330,166)+line(204,166,204,30)+text(204,18,a.unit??'result','start')+text(X[0],184,'low')+text(X[1],184,'high')+text(265,202,A);
 if(show!=='plain'||true){const g=(p1,p2,c)=>line(X[0],Y(p1),X[0]+(X[1]-X[0])*u,Y(p1+(p2-p1)*u),c,3)+dot(X[0],Y(p1),c)+(u>=1?dot(X[1],Y(p2),c):'');if(show)o+=g(y1,y2,BLUE)+g(y3,y4,WARM)+(u>=1?text(316,Y(y2)+(y2<=y4?14:-4),`${B} low`,'start',BLUE)+text(316,Y(y4)+(y2<=y4?-2:14),`${B} high`,'start',WARM):'');else o+=[[0,y1,BLUE],[1,y2,BLUE],[0,y3,WARM],[1,y4,WARM]].map(([k,v,c])=>dot(X[k],Y(v),c)).join('')}
 return {svg:o,size:[404,210],label:'Results of four tests at the corners of a square, and the same results as two lines'};
}
const factorsScene=a=>{const p=factorPlan(a),s=factors(a),A=a.A??'A',B=a.B??'B';return {size:s.size,label:s.label,steps:[{say:`Effect of ${A}: at low ${B} ${say(p.A1)}, at high ${B} ${say(p.A2)}. Mean: ${say(p.A)}.`,draw:u=>factors(a,{show:'A',u}).svg},{say:`Effect of ${B}, as a mean of both sides: ${say(p.B)}.`,draw:()=>factors(a,{show:'B'}).svg},{say:Math.abs(p.AB)<1e-9?'The lines are parallel: the factors do not help or disturb each other.':a.go??`The lines are not parallel. Half of the difference, ${say(p.AB)}, is the interaction.`,draw:()=>factors(a,{show:'AB'}).svg}]}};

// ---- Parts of an uncertainty. v: standard uncertainties in the unit of the result, names, unit. The joint one is the root of the sum of squares.
export const budgetPlan=({v})=>{const V=list(v).map(num),S=V.reduce((s,x)=>s+x*x,0);return {V,share:V.map(x=>x*x/S),total:Math.sqrt(S),plain:V.reduce((s,x)=>s+x,0)}};
function budget(a,{squares=0,total=0,u=1}={}){
 const p=budgetPlan(a),N=list(a.names),k=p.V.length,m=Math.max(...p.V,total?p.total:0);let o=text(118,16,squares?'share of the sum of squares':'uncertainty'+(a.unit?' in '+a.unit:''),'start');
 p.V.forEach((v,i)=>{const y=28+i*32,w=squares?170*((1-u)*v/m+u*p.share[i]):170*v/m*(total?1:u);o+=text(110,y+16,N[i]??`part ${i+1}`,'end')+bar(118,y,w,22,p.share[i]===Math.max(...p.share)&&squares?WARM:BLUE)+text(124+w,y+16,squares?`${say(100*p.share[i],2)}%`:say(v),'start')});
 if(total){const y=34+k*32;o+=line(20,y-6,330,y-6)+text(110,y+16,'together','end')+bar(118,y,170*p.total/m*u,22,WARM)+text(124+170*p.total/m*u,y+16,say(p.total),'start')}
 return {svg:o,size:[350,44+(k+1)*32],label:'Bars for the parts of an uncertainty'};
}
const budgetScene=a=>{const p=budgetPlan(a),s=budget(a);return {size:s.size,label:s.label,steps:[{say:'The squares are added. So a part that is twice as large counts four times.',draw:u=>budget(a,{squares:1,u}).svg},{say:a.go??`Together: √(sum of squares) = ${say(p.total)}, not ${say(p.plain)}.`,draw:u=>budget(a,{total:1,u}).svg}]}};

// ---- A number between 0 and 1 in binary digits. x: number, n: digits. Digits are cut, not rounded.
export const bitsPlan=({x,n:N})=>{const X=num(x),D=[];let r=X,s=0;for(let i=1;i<=num(N);i++){r*=2;const d=r>=1?1:0;r-=d;D.push(d);s+=d/2**i}return {X,D,sum:s,miss:X-s}};
function bits(a,{k,hot,slide}={}){
 const p=bitsPlan({x:a.x,n:slide??a.n}),K=k??p.D.length,s=p.D.slice(0,K).reduce((q,d,i)=>q+d/2**(i+1),0),show=Math.min(p.D.length,12),w=Math.min(34,300/show);let o='';
 p.D.slice(0,show).forEach((d,i)=>{const on=i<K;o+=`<rect x="${n(24+i*w)}" y="26" width="${n(w-4)}" height="34" rx="5" fill="${on&&d?BLUE:'var(--panel)'}" fill-opacity="${on&&d?.35:1}" stroke="${INK}" stroke-width="1.5"/>`+(on?text(24+i*w+(w-4)/2,49,d):'')+(i<(show>8?4:6)?text(24+i*w+(w-4)/2,78,`1/${2**(i+1)}`):'')});
 const X=v=>24+v*300;o+=line(24,130,324,130,INK,2)+line(24,124,24,136)+line(324,124,324,136)+text(24,154,'0')+text(324,154,'1')+line(X(p.X),104,X(p.X),136,WARM,3)+text(X(p.X),100,say(p.X,6),p.X>.85?'end':'middle',WARM)+(K?bar(24,125,300*s,10,BLUE):'')+text(24,186,K?`sum ${say(s,7)}`:'','start',BLUE)+(hot?text(324,186,`left out ${say(p.X-s,3)}`,'end',WARM):'');
 if(slide!==undefined)o+=line(30,208,320,208,INK,2)+dot(30+290*slide/a.bar,208,INK,8);
 return {svg:o,size:[350,slide!==undefined?224:196],label:'Binary digits as a sum of halves, quarters and eighths, and the number on a line',back:x=>(x-30)/290*(a.bar??1)};
}
const bitsScene=a=>{const p=bitsPlan(a),s=bits(a);return {size:s.size,label:s.label,follow:'Take one digit after the other',load:u=>bits(a,{k:Math.round(u*p.D.length)}).svg,steps:[{say:'Each digit says if a half, a quarter, an eighth and so on is in the sum.',draw:u=>bits(a,{k:Math.round(u*p.D.length)}).svg},{say:a.go??(Math.abs(p.miss)<1e-12?`The sum is exact: ${say(p.sum,7)}.`:`With ${p.D.length} digits the sum is ${say(p.sum,7)}. ${say(p.miss,3)} is left out.`),draw:()=>bits(a,{hot:1}).svg}]}};

// ---- A result on three grids. f: fine / middle / coarse, r: ratio of the steps. The curve f0 + C·hᵖ is carried on to h = 0.
export const gridsPlan=({f,r=2})=>{const [f1,f2,f3]=list(f).map(num),R=num(r),p=Math.log((f3-f2)/(f2-f1))/Math.log(R),f0=f1+(f1-f2)/(R**p-1);return {F:[f1,f2,f3],H:[1,R,R*R],p,f0,C:f1-f0}};
function grids(a,{u=0,mark=0,guess}={}){
 const p=gridsPlan(a),all=[...p.F,p.f0],lo0=Math.min(...all),hi0=Math.max(...all),pad=(hi0-lo0)*.25,lo=num(a.ymin??lo0-pad),hi=num(a.ymax??hi0+pad),hm=p.H[2]*1.08,X=h=>62+h/hm*260,Y=v=>166-(v-lo)/(hi-lo)*136;let o=line(62,166,328,166)+line(62,166,62,24)+text(62,16,a.yl??'result','start')+text(328,202,'step h','end');
 const raw=(hi-lo)/3,e=10**Math.floor(Math.log10(raw)),g=[1,2,5,10].map(k=>k*e).find(k=>k>=raw)??raw;for(let v=Math.ceil(lo/g-1e-9)*g;v<=hi+1e-12;v+=g)o+=line(58,Y(v),62,Y(v))+text(54,Y(v)+5,say(v,5),'end');
 const S=list(a.hs);p.H.forEach((h,i)=>{o+=line(X(h),166,X(h),170)+text(X(h),184,S[i]??say(h))+dot(X(h),Y(p.F[i]),BLUE,6)});o+=text(62,184,'0');
 if(u){const from=p.H[2]*(1-u);o+=pathOf(Array.from({length:61},(_,i)=>{const h=p.H[2]-(p.H[2]-from)*i/60;return [X(h),Y(p.f0+p.C*h**p.p)]}),WARM,3)}
 if(mark)o+=dot(X(0),Y(p.f0),WARM,7);if(guess!==undefined)o+=line(62,Y(guess),328,Y(guess),WARM,2,dash)+dot(X(0),Y(guess),WARM,8);
 return {svg:o,size:[350,210],label:'The result of a calculation on three grids with different steps',back:(x,y)=>lo+(166-y)/136*(hi-lo)};
}
const gridsScene=a=>{const p=gridsPlan(a),s=grids(a);return {size:s.size,label:s.label,steps:[{say:`The changes are ${say(p.F[2]-p.F[1])} and ${say(p.F[1]-p.F[0])}. Their ratio gives the order p = ${say(p.p)}.`,draw:u=>grids(a,{u:u*.75}).svg},{say:a.go??`Carried on to h = 0, the curve meets the axis at ${say(p.f0,5)}.`,draw:u=>grids(a,{u:.75+.25*u,mark:u>=1?1:0}).svg}]}};

export const researchDraws={sieve:a=>{void a.go;return sieve(a)},factors:a=>{void a.go;return factors(a,{show:a.show?'AB':''})},budget:a=>{void a.go;return budget(a,a.show?{total:1}:{})},bits:a=>{void a.go;return bits(a,{k:a.show?undefined:0,hot:a.show?1:0})},grids:a=>{void a.go;return grids(a,a.show?{u:1,mark:1}:{})}};
export const researchScenes={sieve:sieveScene,factors:factorsScene,budget:budgetScene,bits:bitsScene,grids:gridsScene};
export const researchNames={digits:'Number of digits',carry:'Value at h = 0'};
export function researchAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='digits'&&draw==='bits'){const s=bits({...args,bar:act.max},{slide:v,hot:1});return {size:s.size,label:s.label,svg:s.svg,at:x=>s.back(x)}}
 if(act.kind==='carry'&&draw==='grids'){const s=grids(args,{guess:v});return {size:s.size,label:s.label,svg:s.svg,at:(x,y)=>s.back(x,y)}}
}
