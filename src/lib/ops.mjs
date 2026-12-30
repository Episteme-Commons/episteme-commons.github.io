// Figures for quality, planning and reliability: a control chart, a region of allowed plans, a network of activities, a table of costs, blocks in a row or side by side, and a line of running and repair times.
// Each one has a still drawing and a moving scene. The control chart and the region can also be moved to give an answer.
import {pen} from './pen.mjs';
const {line,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const num=x=>Number(String(x).replace('−','-')),lerp=(a,b,u)=>a+(b-a)*u,keep=(a,b,x)=>Math.max(a,Math.min(b,x)),near=(a,b)=>Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b));
const say=(x,d=4)=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(d))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const parts=t=>t===undefined?[]:String(t).split(' / ').map(x=>x.trim());
const nice=s=>{const e=10**Math.floor(Math.log10(s/5));return [1,2,5,10].map(k=>k*e).find(k=>s/k<=6)};
const area=(pts,c=BLUE,o=.18)=>`<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${o}"/>`;

// ---- A control chart. v: '10 12 11', cl: centre, ucl and lcl: limits. An alarm: a point outside, or 8 in a row on one side. act alarm: drag the line to the first alarm.
export const chartPlan=({v,cl,ucl,lcl})=>{const V=String(v).split(' ').map(num),C=num(cl),U=num(ucl),L=num(lcl);let run=0,side=0,out=-1,long=-1;V.forEach((x,i)=>{const s=Math.sign(x-C);run=s&&s===side?run+1:s?1:0;side=s;if(out<0&&(x>U||x<L))out=i;if(long<0&&run>=8)long=i});return {V,C,U,L,out,long,first:[out,long].filter(i=>i>=0).sort((a,b)=>a-b)[0]??-1}};
function chart(a,upto=1,on=0,mark){
 const p=chartPlan(a),N=p.V.length,lo=Math.min(p.L,...p.V),hi=Math.max(p.U,...p.V),X=i=>52+(i+1)*(276/(N+.5)),Y=v=>168-(v-lo)/(hi-lo||1)*136;let o='';
 for(const [v,t] of [[p.U,a.ask?'limit':say(p.U,5)],[p.C,say(p.C,5)],[p.L,a.ask?'limit':say(p.L,5)]])o+=line(52,Y(v),334,Y(v),v===p.C?INK:WARM,v===p.C?1.5:2.5,v===p.C?'':dash)+text(46,Y(v)+5,t,'end');
 const k=Math.max(1,Math.round(N*upto)),pts=p.V.slice(0,k).map((v,i)=>[X(i),Y(v)]);if(pts.length>1)o+=pathOf(pts,BLUE,2);
 pts.forEach(([x,y],i)=>{const bad=on&&(p.V[i]>p.U||p.V[i]<p.L||p.long>=0&&i<=p.long&&i>p.long-8);o+=dot(x,y,bad?WARM:INK,bad?7:4.5)});
 for(let i=0;i<N;i+=N>12?3:N>8?2:1)o+=text(X(i),194,String(i+1));if(mark!==undefined)o+=line(X(mark-1),24,X(mark-1),176,INK,2,dash);
 return {svg:o+text(334,212,a.xl??'sample','end')+text(52,14,a.yl??'','start'),size:[360,218],label:'Points of a control chart with a centre line and two limits',X,back:x=>(x-52)/(276/(N+.5))};
}
const chartScene=a=>{const p=chartPlan(a);return {size:[360,218],label:chart(a).label,follow:'Take sample after sample',load:u=>chart(a,Math.max(.01,u)).svg,steps:[
 {say:'Each point is one sample. The limits come from the process itself, three standard errors from the centre.',draw:u=>chart(a,Math.max(.01,u)).svg},
 {say:a.go??(p.out>=0&&p.out===p.first?`Sample ${p.out+1} lies outside. Stop and look for the cause.`:p.long>=0?`No point is outside, but samples ${p.long-6} to ${p.long+1} all lie on one side. The process has moved.`:'All points lie inside, without a pattern. Leave the process alone.'),draw:()=>chart(a,1,1).svg}]}};

// ---- Allowed plans with two unknowns. rows: '2 1 100 / 1 3 90 >' means 2x + y ≤ 100 and x + 3y ≥ 90. obj: '3 2'; least=1 looks for the smallest value. act iso: push the line of equal value.
export const regionPlan=({rows,obj,xmax,ymax,least})=>{const R=parts(rows).map(t=>{const [p,q,c,s]=t.split(' ');return s==='>'?[-num(p),-num(q),-num(c)]:[num(p),num(q),num(c)]}),mx=num(xmax),my=num(ymax),all=[...R,[-1,0,0],[0,-1,0]],[f,g]=String(obj??'0 0').split(' ').map(num),ok=([x,y])=>all.every(([p,q,c])=>p*x+q*y<=c+1e-7*Math.max(1,Math.abs(c)));
 const V=[];all.forEach((r,i)=>all.slice(i+1).forEach(s=>{const D=r[0]*s[1]-r[1]*s[0];if(Math.abs(D)<1e-12)return;const P=[(r[2]*s[1]-r[1]*s[2])/D,(r[0]*s[2]-r[2]*s[0])/D].map(v=>Math.abs(v)<1e-9?0:v);if(ok(P)&&!V.some(q=>near(q[0],P[0])&&near(q[1],P[1])))V.push(P)}));
 // The shaded part: the frame, cut by one line after another.
 let S=[[0,0],[mx,0],[mx,my],[0,my]];for(const [p,q,c] of R){const h=([x,y])=>c-p*x-q*y,N=[];S.forEach((A,i)=>{const B=S[(i+1)%S.length],a=h(A),b=h(B);if(a>=0)N.push(A);if(a*b<0){const t=a/(a-b);N.push([lerp(A[0],B[0],t),lerp(A[1],B[1],t)])}});S=N}
 const val=([x,y])=>f*x+g*y,best=V.length?V.reduce((m,p)=>(least?val(p)<val(m)-1e-9:val(p)>val(m)+1e-9)?p:m):undefined;V.sort((p,q)=>p[0]-q[0]||q[1]-p[1]);return {R,V,S,f,g,mx,my,val,best,z:best&&val(best),same:best?V.filter(p=>near(val(p),val(best))).length:0}};
function region(a,{lines=99,shade=1,corners=0,z,best=0}={}){
 const p=regionPlan(a),X=x=>54+x/p.mx*246,Y=y=>184-y/p.my*156,g=nice(p.mx),h=nice(p.my),cut=(q,r,c)=>{const P=[];for(const [x,y] of [[0,c/r],[p.mx,(c-q*p.mx)/r],[c/q,0],[(c-r*p.my)/q,p.my]])if(x>=-1e-9&&x<=p.mx+1e-9&&y>=-1e-9&&y<=p.my+1e-9&&!P.some(s=>Math.abs(s[0]-x)<1e-9*p.mx&&Math.abs(s[1]-y)<1e-9*p.my))P.push([x,y]);return P.length>1?P.slice(0,2).map(([x,y])=>[X(x),Y(y)]):undefined};let o='';
 if(shade&&p.S.length>2)o+=area(p.S.map(([x,y])=>[X(x),Y(y)]));o+=line(54,184,308,184)+line(54,184,54,22);
 for(let x=0;x<=p.mx+1e-9;x+=g)o+=line(X(x),184,X(x),189,INK,1.5)+text(X(x),204,say(x));for(let y=h;y<=p.my+1e-9;y+=h)o+=line(49,Y(y),54,Y(y),INK,1.5)+text(46,Y(y)+5,say(y),'end');
 p.R.slice(0,lines).forEach(([q,r,c])=>{const l=cut(q,r,c);if(l)o+=pathOf(l,BLUE,2.5)});
 if(z!==undefined){const l=cut(p.f,p.g,z);if(l)o+=pathOf(l,WARM,3.5,dash)}
 if(corners)for(const v of p.V)if(v[0]<=p.mx&&v[1]<=p.my)o+=dot(X(v[0]),Y(v[1]),INK,4.5);if(best&&p.best)o+=dot(X(p.best[0]),Y(p.best[1]),WARM,7);
 return {svg:o+text(308,222,a.xl??'x','end')+text(54,14,a.yl??'y','start'),size:[360,228],label:'Straight limits in a diagram. The shaded part holds all allowed plans',p,X,Y,inv:(x,y)=>[(x-54)/246*p.mx,(184-y)/156*p.my]};
}
const regionScene=a=>{const p=regionPlan(a),K=p.R.length,z0=a.least?p.z*2.2:0,at=([x,y])=>`(${say(x)}, ${say(y)})`;return {size:[360,228],label:region(a).label,steps:[
 {say:'Each limit is a line. It cuts away one side. What is left are the allowed plans.',draw:u=>region(a,{lines:Math.ceil(u*K),shade:u>=1?1:0}).svg},
 {say:`The corners are ${p.V.map(at).join(', ')}.`,draw:()=>region(a,{corners:1}).svg},
 ...(a.obj&&p.best?[{say:p.same>1?`Push the line of equal value. It leaves along a whole edge with ${say(p.z)}. Each point of this edge is equally good.`:`Push the line of equal value as far as it goes. The last corner is ${at(p.best)} with ${say(p.z)}.`,draw:u=>region(a,{corners:1,z:lerp(z0,p.z,u),best:u>=1?1:0}).svg}]:[])]}};

// ---- A network of activities. acts: 'A 3 - / B 4 A / C 2 A,B'. on: 1 earliest times, 2 also latest times, 3 critical path. Numbers above a box: earliest start and end; below: latest.
export const netPlan=({acts})=>{const A=parts(acts).map(t=>{const [k,d,b]=t.split(' ');return {k,d:num(d),pre:b==='-'?[]:b.split(',')}}),M=Object.fromEntries(A.map(x=>[x.k,x]));for(const x of A){x.es=Math.max(0,...x.pre.map(k=>M[k].ef));x.ef=x.es+x.d;x.col=x.pre.length?1+Math.max(...x.pre.map(k=>M[k].col)):0}
 const end=Math.max(...A.map(x=>x.ef));for(const x of [...A].reverse()){const next=A.filter(y=>y.pre.includes(x.k));x.lf=next.length?Math.min(...next.map(y=>y.ls)):end;x.ls=x.lf-x.d;x.float=x.ls-x.es;x.free=(next.length?Math.min(...next.map(y=>y.es)):end)-x.ef}return {A,M,end,crit:A.filter(x=>Math.abs(x.float)<1e-9).map(x=>x.k)}};
function net(a,on=0,upto=1){
 const p=netPlan(a),cols=1+Math.max(...p.A.map(x=>x.col)),w=48,gap=(340-w)/Math.max(1,cols-1),rows=Array.from({length:cols},(_,c)=>p.A.filter(x=>x.col===c)),most=Math.max(...rows.map(r=>r.length)),H=most*70+24,at={};let o='';
 rows.forEach((r,c)=>r.forEach((x,i)=>{at[x.k]=[14+c*gap,H/2+(i-(r.length-1)/2)*70-14]}));const crit=(x,y)=>on>2&&p.crit.includes(x.k)&&p.crit.includes(y.k)&&near(x.ef,y.es);
 for(const y of p.A)for(const k of y.pre){const [x1,y1]=at[k],[x2,y2]=at[y.k],hot=crit(p.M[k],y),c=hot?WARM:MUTED;o+=pen.arrow(x1+w,y1+14,x2-2,y2+14,c,hot?4:2)}
 const shown=Math.ceil(p.A.length*upto);p.A.forEach((x,i)=>{const [X,Y]=at[x.k],hot=on>2&&p.crit.includes(x.k);o+=`<rect x="${n(X)}" y="${n(Y)}" width="${w}" height="28" rx="4" fill="${hot?WARM:'var(--panel)'}" ${hot?'fill-opacity=".3"':''} stroke="${INK}" stroke-width="2"/>`+text(X+w/2,Y+19,`${x.k} ${say(x.d)}`);if(on>1||on===1&&i<shown)o+=text(X+2,Y-5,say(x.es),'start',BLUE)+text(X+w-2,Y-5,say(x.ef),'end',BLUE);if(on>2||on===2&&p.A.length-i<=shown)o+=text(X+2,Y+43,say(x.ls),'start',WARM)+text(X+w-2,Y+43,say(x.lf),'end',WARM)});
 return {svg:o,size:[372,H+8],label:'Boxes with activities and their lengths. Arrows show what must be ready first'};
}
const netScene=a=>{const p=netPlan(a),f=p.A.filter(x=>x.float>1e-9);return {size:net(a).size,label:net(a).label,steps:[
 {say:'Go forward. Each activity starts when all activities before it are ready. Take the latest of them.',draw:u=>net(a,1,Math.max(.01,u)).svg},
 {say:`The project ends after ${say(p.end)}. Now go back from the end. Take the earliest of the latest starts.`,draw:u=>net(a,2,Math.max(.01,u)).svg},
 {say:`No time to spare: ${p.crit.join(', ')}. This is the critical path.${f.length?` Float: ${f.map(x=>`${x.k} ${say(x.float)}`).join(', ')}.`:''}`,draw:()=>net(a,3).svg}]}};

// ---- A table of costs. m: '4 2 / 3 5', rn and cn: names, have and need: amounts at the edge. ship: 'row column amount / …' in the order in which it is filled; one=1: each amount is one job.
export const tablePlan=({m,ship})=>{const M=parts(m).map(r=>r.split(' ').map(num)),S=parts(ship).map(t=>t.split(' ').map(num));return {M,S,cost:S.reduce((s,[r,c,k])=>s+k*M[r-1][c-1],0)}};
function table(a,upto=0){
 const p=tablePlan(a),R=p.M.length,C=p.M[0].length,edge=a.have?1:0,w=Math.min(62,270/(C+edge)),h=40,x0=70,y0=30,rn=parts(a.rn),cn=parts(a.cn),hv=String(a.have??'').split(' '),nd=String(a.need??'').split(' ');let o='';
 for(let c=0;c<C;c++)o+=text(x0+(c+.5)*w,22,cn[c]??`${c+1}`);
 for(let r=0;r<R;r++){o+=text(62,y0+(r+.5)*h+6,rn[r]??`${r+1}`,'end');for(let c=0;c<C;c++){const i=p.S.findIndex(s=>s[0]===r+1&&s[1]===c+1),on=i>=0&&i<upto,k=on?p.S[i][2]:0;o+=`<rect x="${n(x0+c*w)}" y="${y0+r*h}" width="${n(w)}" height="${h}" fill="${on&&k?WARM:'var(--panel)'}" ${on&&k?'fill-opacity=".28"':''} stroke="${INK}" stroke-width="1.5"/>`+(on&&k&&!a.one?text(x0+c*w+w-6,y0+r*h+15,say(p.M[r][c]),'end')+text(x0+c*w+8,y0+r*h+33,say(k),'start',WARM):text(x0+(c+.5)*w,y0+(r+.5)*h+6,say(p.M[r][c])))}if(edge)o+=text(x0+(C+.5)*w,y0+(r+.5)*h+6,hv[r],'middle',BLUE)}
 if(edge){for(let c=0;c<C;c++)o+=text(x0+(c+.5)*w,y0+R*h+20,nd[c],'middle',BLUE);o+=text(x0+(C+.5)*w,22,'have','middle',BLUE)+text(62,y0+R*h+20,'need','end',BLUE)}
 return {svg:o,size:[372,y0+R*h+(edge?30:10)],label:'A table of costs with names at the edge'};
}
const tableScene=a=>{const p=tablePlan(a),K=p.S.length,sum=p.S.filter(s=>s[2]).map(([r,c,k])=>a.one?say(p.M[r-1][c-1]):`${say(k)} × ${say(p.M[r-1][c-1])}`).join(' + ');return {size:table(a).size,label:table(a).label,steps:[{say:a.go??'Fill the cells one after the other.',draw:u=>table(a,Math.ceil(u*K)).svg},{say:`Total cost: ${sum} = ${say(p.cost,6)}.`,draw:()=>table(a,K).svg}]}};

// ---- Blocks from left to right. b: 'A 0.9 / B 0.8 + C 0.8 / D 0.95': stages in a row, + stands for side by side. on: stages that are already joined to one number.
export const blocksPlan=({b})=>{const S=parts(b).map(t=>t.split(' + ').map(x=>{const [k,r]=x.trim().split(' ');return [k,num(r)]})),one=S.map(s=>1-s.reduce((q,[,r])=>q*(1-r),1));return {S,one,all:one.reduce((q,r)=>q*r,1)}};
function blocks(a,on=0,bad=[]){
 const p=blocksPlan(a),K=p.S.length,most=Math.max(...p.S.map(s=>s.length)),H=Math.max(90,most*52+20),w=Math.min(66,210/K),gap=(340-K*w)/(K+1),m=H/2;let o='';
 o+=line(14,m,14+gap*.5,m);p.S.forEach((s,i)=>{const x=16+gap*(i+1)+i*w,join=i<on,list=join?[['',p.one[i]]]:s;o+=line(x-gap*.5-2,m,x-gap*.3+1,m)+line(x+w+gap*.3-1,m,x+w+gap*.5+2,m);const Y=j=>m+(j-(list.length-1)/2)*52;if(list.length>1)o+=line(x-gap*.3,Y(0),x-gap*.3,Y(list.length-1))+line(x+w+gap*.3,Y(0),x+w+gap*.3,Y(list.length-1));
  list.forEach(([k,r],j)=>{const dead=bad.includes(k),hot=join&&s.length>1;o+=line(x-gap*.3-1,Y(j),x,Y(j))+line(x+w,Y(j),x+w+gap*.3+1,Y(j))+`<rect x="${n(x)}" y="${n(Y(j)-18)}" width="${n(w)}" height="36" rx="4" fill="${dead||hot?WARM:BLUE}" fill-opacity="${dead||hot?.3:.14}" stroke="${INK}" stroke-width="2"/>`+(join?text(x+w/2,Y(j)+5,say(r)):text(x+w/2,Y(j)-2,k)+text(x+w/2,Y(j)+14,a.ask?'':say(r)))})});
 o+=line(16+gap*(K+.5)+K*w,m,360,m);return {svg:o,size:[374,H],label:'Blocks between two ends. The system works if a way through working blocks exists'};
}
const blocksScene=a=>{const p=blocksPlan(a),steps=[];p.S.forEach((s,i)=>{if(s.length>1)steps.push({say:`${s.map(x=>x[0]).join(' and ')} side by side: all fail with ${s.map(x=>say(1-x[1])).join(' × ')} = ${say(1-p.one[i])}. So this stage works with ${say(p.one[i])}.`,draw:u=>blocks(a,u<.5?i:i+1).svg})});
 steps.push({say:p.S.length>1?`In a row, all must work: ${p.one.map(r=>say(r)).join(' × ')} = ${say(p.all)}.`:`The system works with ${say(p.all)}.`,draw:()=>blocks(a,p.S.length).svg});return {size:blocks(a).size,label:blocks(a).label,steps}};

// ---- Running and repair in turn. t: 'run repair run repair …' in hours. on=1 shows the sums.
export const updownPlan=({t})=>{const T=String(t).split(' ').map(num),up=T.filter((_,i)=>i%2===0),down=T.filter((_,i)=>i%2),s=x=>x.reduce((p,q)=>p+q,0);return {T,up:s(up),down:s(down),mtbf:s(up)/down.length,mttr:s(down)/down.length,avail:s(up)/(s(up)+s(down)),fails:down.length}};
function updown(a,upto=1,on=0){
 const p=updownPlan(a),sum=p.up+p.down,k=320/sum,end=sum*upto;let t=0,o=line(24,120,350,120),pts=[[24,48]];
 p.T.forEach((d,i)=>{const e=Math.min(end,t+d),y=i%2?96:48;if(e>t){if(i)pts.push([24+t*k,y]);pts.push([24+e*k,y]);if(i%2)o+=`<rect x="${n(24+t*k)}" y="48" width="${n(Math.max(1,(e-t)*k))}" height="72" fill="${WARM}" fill-opacity=".3"/>`;if(e===t+d&&(d*k>30||i%2))o+=text(24+(t+d/2)*k,i%2?138:38,say(d),'middle',i%2?WARM:BLUE)}t+=d});
 return {svg:o+pathOf(pts,INK,3)+text(24,18,'runs (h) above, repair (h) below','start')+(on?text(24,162,`runs ${say(p.up)} h, repair ${say(p.down)} h, ${p.fails} failures`,'start'):''),size:[372,172],label:'A line that is high while the machine runs and low while it is repaired'};
}
const updownScene=a=>{const p=updownPlan(a);return {size:[372,172],label:updown(a).label,follow:'Let the hours pass',load:u=>updown(a,Math.max(.01,u)).svg,steps:[
 {say:`Between failures it runs ${say(p.up)}/${p.fails} = ${say(p.mtbf)} h on average (MTBF). A repair takes ${say(p.down)}/${p.fails} = ${say(p.mttr)} h (MTTR).`,draw:u=>updown(a,Math.max(.01,u),u>=1?1:0).svg},
 {say:`It is ready for ${say(p.up)} of ${say(p.up+p.down)} h. Availability: ${say(100*p.avail)}%.`,draw:()=>updown(a,1,1).svg}]}};

export const opsDraws={chart:a=>{void a.go;return chart(a,1,num(a.on??0))},region:a=>{void [a.obj,a.least];const p=regionPlan(a);return region(a,a.show?{corners:1,best:1,z:p.z}:{})},net:a=>net(a,num(a.on??0)),table:a=>{void [a.ship,a.go,a.one];return table(a,a.show?99:0)},blocks:a=>blocks(a,num(a.on??0)),updown:a=>updown(a,1,num(a.on??0))};
export const opsScenes={chart:chartScene,region:regionScene,net:netScene,table:tableScene,blocks:blocksScene,updown:updownScene};
export const opsNames={alarm:'Sample with the first alarm',iso:'Value of the plan'};
const grab=(x,y)=>dot(x,y,INK,9);
export function opsAct({draw,args},act,value){
 if(act.kind==='alarm'&&draw==='chart'){const v=value??act.min,s=chart(args,1,0,v);return {size:s.size,label:s.label,svg:s.svg+grab(s.X(v-1),176),at:x=>s.back(x)}}
 if(act.kind==='iso'&&draw==='region'){const v=value??act.min,s=region(args,{corners:1,z:v}),p=s.p,k=v/(p.f*p.mx+p.g*p.my);return {size:s.size,label:s.label,svg:s.svg+grab(s.X(keep(0,1,k)*p.mx),s.Y(keep(0,1,k)*p.my)),at:(a,b)=>{const [x,y]=s.inv(a,b);return p.f*x+p.g*y}}}
 return null;
}
