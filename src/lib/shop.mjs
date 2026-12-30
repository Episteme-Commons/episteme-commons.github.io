// Figures for joining, new processes, measuring and planning: a weld seam, a spot weld, a tool that removes metal with sparks or current, a printed part, a sine bar, a rough surface, wires in a thread, a store, a plan of jobs, a balanced line and a row of payments.
// Each one has a still drawing and a moving scene. Three of them can also be moved to give an answer.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),lerp=(a,b,u)=>a+(b-a)*u,keep=(a,b,x)=>Math.max(a,Math.min(b,x));
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(4))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const poly=(pts,c=BLUE,o=.16,edge=INK,w=2)=>`<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="${edge}" stroke-width="${w}"/>`;
const slab=(x,y,w,h,c=BLUE,o=.16)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,o);
const ring=(x,y,r,fill='var(--panel)')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
const parts=t=>String(t).split(' / ').map(x=>x.trim());

// ---- An arc that moves along a seam. V in volts, I in amperes, v in mm/s, eff: share of the heat that reaches the plate, melt: share of it that melts metal, um: J per mm³ to melt.
export const seamPlan=({V,I,v,eff=1,melt,um})=>{const P=num(V)*num(I),H=num(eff)*P/num(v);return {P,H,area:melt===undefined||um===undefined?undefined:num(melt)*H/num(um)}};
function seam(a,u=.55,on=0){
 const x=lerp(80,300,u),y=112;let o=slab(24,y,324,46,BLUE,.18);
 o+=`<path d="M40 ${y}Q44 ${y-9} 52 ${y-9}H${n(x-14)}Q${n(x)} ${y-9} ${n(x+6)} ${y}Q${n(x-4)} ${y+26} ${n(x-26)} ${y+28}H52Q42 ${y+26} 40 ${y}Z" fill="${MUTED}" fill-opacity=".55" stroke="${INK}" stroke-width="1.5"/>`;
 for(let i=0;60+i*13<x-22;i++)o+=`<path d="M${60+i*13} ${y-9}q8 18 -4 36" fill="none" stroke="${INK}" stroke-width="1" stroke-opacity=".45"/>`;
 o+=`<path d="M${n(x-30)} ${y-7}Q${n(x-6)} ${y-12} ${n(x+8)} ${y}Q${n(x)} ${y+28} ${n(x-24)} ${y+28}Q${n(x-14)} ${y+8} ${n(x-30)} ${y-7}Z" fill="${WARM}" fill-opacity=".85"/>`;
 if(on)o+=`<path d="M24 ${y+37}H${n(x-24)}Q${n(x+10)} ${y+36} ${n(x+18)} ${y}" fill="none" stroke="${WARM}" stroke-width="2" ${dash}/>`+text(34,y+64,'heat-affected zone reaches down to this line','start');
 o+=poly([[x-6,y-22],[x+6,y-22],[x+13,y-62],[x-13,y-62]],MUTED,.5)+line(x,y-20,x-3,y-7,WARM,5)+line(x-3,y-19,x-9,y-7,WARM,2)+line(x+3,y-19,x+3,y-7,WARM,2)+arrow(x+18,y-44,x+52,y-44,INK,3);
 return {svg:o+text(24,22,[a.V&&`U = ${a.V} V`,a.I&&`I = ${a.I} A`,a.v&&`v = ${a.v} mm/s`].filter(Boolean).join(', '),'start')+(on?'':text(24,y+68,a.note,'start')),size:[372,188],label:'An arc moves along a plate. Metal melts under it and freezes behind it'};
}
const seamScene=a=>{const p=seamPlan(a),e=num(a.eff??1);return {size:[372,188],label:seam(a).label,follow:'Move the arc',load:u=>seam(a,u).svg,steps:[
 {say:`The arc has the power U·I = ${say(p.P)} W.`,draw:u=>seam(a,u*.4).svg},
 {say:`It stays 1/${a.v} s on each millimetre. ${e<1?`With the share ${a.eff}, e`:'E'}ach millimetre gets ${say(p.H)} J.`,draw:u=>seam(a,lerp(.4,.8,u)).svg},
 {say:p.area===undefined?'The metal beside the seam does not melt, but it gets hot enough to change its grains.':`A share of ${a.melt} melts metal: ${say(num(a.melt)*p.H)} J per mm. With ${a.um} J per mm³, the seam has ${say(p.area)} mm².`,draw:u=>seam(a,lerp(.8,1,u),p.area===undefined?1:0).svg}]}};

// ---- Two sheets between two electrodes. I in kA, R in µΩ, t in ms.
export const spotPlan=({I,R,t})=>({J:(num(I)*1000)**2*num(R)*1e-6*num(t)*1e-3});
function pinch(a,u=0){
 const cx=150,y=104;let o=slab(30,y-22,240,22,BLUE,.2)+slab(30,y,240,22,BLUE,.2);
 for(const s of [-1,1])o+=poly([[cx-13,y+s*22],[cx+13,y+s*22],[cx+24,y+s*46],[cx+24,y+s*84],[cx-24,y+s*84],[cx-24,y+s*46]],MUTED,.45);
 if(u>0)o+=`<ellipse cx="${cx}" cy="${y}" rx="${n(24*Math.sqrt(u))}" ry="${n(13*u)}" fill="${WARM}" fill-opacity=".85"/>`+(u<1?arrow(cx,y-80,cx,y-50,WARM,4)+arrow(cx,y+50,cx,y+80,WARM,4):'');
 return {svg:o+[a.I&&`I = ${a.I} kA`,a.R&&`R = ${a.R} µΩ`,a.t&&`t = ${a.t} ms`].filter(Boolean).map((t,i)=>text(286,y-14+i*20,t,'start')).join(''),size:[384,208],label:'Two electrodes press two sheets together. A current flows and a round weld forms between the sheets'};
}
const pinchScene=a=>{const p=spotPlan(a);return {size:[384,208],label:pinch(a).label,follow:'Switch the current on',load:u=>pinch(a,u).svg,steps:[
 {say:'The current is the same everywhere. The resistance is largest where the two sheets touch. So the heat appears there.',draw:u=>pinch(a,Math.max(.02,u*.5)).svg},
 {say:a.I===undefined||a.R===undefined?'The metal melts between the sheets. The rest of the heat flows into the sheets and the electrodes.':`Heat = I²·R·t = (${say(num(a.I)*1000)} A)² × ${say(num(a.R)/1e6)} Ω × ${say(num(a.t)/1000)} s = ${say(p.J)} J.`,draw:u=>pinch(a,lerp(.5,1,u)).svg}]}};

// ---- A tool that never touches the part. way: spark or current. For current: I in A, M in g/mol, z: charges per atom, rho in g/cm³.
export const erodePlan=({I,M,z,rho})=>{const g=num(I)*num(M)/num(z)/96500;return {g,mm3:g/num(rho)*1000}};
function erode(a,u=.3){
 const cx=186,y0=96,dep=8+u*62,gap=a.way==='current'?9:5,w=46,tip=y0+dep-gap,b=y0+dep;
 let o=`<path d="M40 ${y0}H${cx-w-gap}V${n(b)}H${cx+w+gap}V${y0}H332V196H40Z" fill="${BLUE}" fill-opacity=".22" stroke="${INK}" stroke-width="2.5"/>`+slab(cx-w,tip-108,2*w,108,WARM,.35);
 if(a.way==='current'){for(let i=0;i<7;i++){const s=((u*6+i/7)%1);o+=dot(cx-w-gap/2+(i<3||s>.5?0:0)+(2*w+gap)*s,b-gap/2,INK,1.8)}o+=arrow(cx-w-46,y0-30,cx-w-7,y0+4,BLUE,3)+arrow(cx+w+7,y0+4,cx+w+46,y0-30,BLUE,3)+text(cx-w-52,y0-36,'salt water','end')}
 else{const s=Math.floor(u*40);for(let i=0;i<3;i++){const x=cx-w+8+((s*37+i*31)%(2*w-16));o+=pathOf([[x,tip],[x+3,tip+2],[x-2,b-2],[x+1,b]],INK,2)+`<circle cx="${x}" cy="${n(b)}" r="4" fill="${WARM}"/>`}for(let i=0;i<8;i++)o+=dot(cx-w-gap/2,b-8-((u*300+i*17)%Math.max(8,dep)),INK,1.2);o+=text(cx-w-52,y0-36,'oil','end')}
 return {svg:o+arrow(cx,Math.max(4,tip-84),cx,tip-50,INK,4)+text(cx,tip-22,'tool')+text(292,188,'part')+text(342,24,a.note,'end'),size:[372,206],label:`A tool sinks into a part without touching it. ${a.way==='current'?'Salt water runs through the gap':'Sparks jump over the gap'}`};
}
const erodeScene=a=>{const c=a.way==='current'&&a.M!==undefined,p=c?erodePlan(a):0;return {size:[372,206],label:erode(a).label,follow:'Lower the tool',load:u=>erode(a,u).svg,steps:a.way==='current'?[
 {say:'The part is the plus pole. Its atoms leave as ions, and the salt water carries them away. The tool stays as it is.',draw:u=>erode(a,u*.5).svg},
 {say:c?`Each second, ${a.I} A move ${say(p.g*1000)} mg. With ${a.rho} g/cm³ this is ${say(p.mm3)} mm³ per second.`:'If the gap gets smaller, the current grows and removes more. So the gap keeps itself constant.',draw:u=>erode(a,lerp(.5,1,u)).svg}]:[
 {say:'The spark jumps where the gap is smallest. It melts a tiny crater, and the oil washes the drops away.',draw:u=>erode(a,u*.5).svg},
 {say:'After thousands of sparks per second, the part has the shape of the tool. Hardness does not matter, but the part must conduct.',draw:u=>erode(a,lerp(.5,1,u)).svg}]}};

// ---- A dome that is printed layer by layer. h: height, t: layer, in mm. sec: seconds per layer.
export const printPlan=({h,t,sec=0})=>{const N=num(h)/num(t);return {N,hours:N*num(sec)/3600}};
function print(a,u=1){
 const N=Math.round(keep(6,30,num(a.see??16))),base=178,H=130,cx=170,R=112,half=y=>R*Math.sqrt(Math.max(0,1-(y/H)**2)),m=Math.max(0,Math.round(N*u));
 let o=slab(40,base,260,12,MUTED,.45);for(let i=0;i<m;i++){const w=half(i*H/N);o+=slab(cx-w,base-(i+1)*H/N,2*w,H/N,i===m-1&&u<1?WARM:BLUE,i===m-1&&u<1?.7:.25)}
 o+=pathOf(Array.from({length:41},(_,i)=>{const q=Math.PI*i/40;return [cx-R*Math.cos(q),base-H*Math.sin(q)]}),WARM,2,dash);
 if(u<1&&m<N){const w=half(m*H/N);o+=poly([[cx+w*.4-7,base-m*H/N-22],[cx+w*.4+7,base-m*H/N-22],[cx+w*.4,base-m*H/N-3]],INK,.6)}
 return {svg:o+both(318,base-H,318,base)+text(326,base-H/2+5,a.h&&`${a.h} mm`,'start')+text(14,24,a.t&&`layer: ${a.t} mm`,'start')+text(14,44,a.sec&&`${a.sec} s per layer`,'start'),size:[388,206],label:'A dome is built from flat layers. Its true outline is a dashed line, and the layers make steps'};
}
const printScene=a=>{const p=a.h&&a.t?printPlan(a):0;return {size:[388,206],label:print(a).label,follow:'Print the part',load:u=>print(a,u).svg,steps:[
 {say:p?`Number of layers: ${a.h}/${a.t} = ${say(p.N)}. The figure shows fewer.`:'The part grows layer by layer.',draw:u=>print(a,u*.6).svg},
 {say:p&&a.sec?`Time: ${say(p.N)} × ${a.sec} s = ${say(p.hours)} h. The number of layers sets the time.`:'The steps are largest near the top, where the surface is nearly flat. Thin layers make them smaller, but need more time.',draw:u=>print(a,lerp(.6,1,u)).svg}]}};

// ---- A sine bar on a stack of blocks. L: distance of the rollers, h: height of the stack, in mm. act raise: drag the height.
export const sinePlan=({L,h})=>({angle:Math.asin(num(h)/num(L))/rad});
function sine(a,h=num(a.h),on=0){
 const L=num(a.L),W=222,k=W/L,r=9,g=Math.asin(keep(0,.95,h/L)),A=[56,186-r],B=[A[0]+W*Math.cos(g),A[1]-W*Math.sin(g)],nx=-Math.sin(g),ny=-Math.cos(g),off=(p,d,e=0)=>[p[0]+nx*d+Math.cos(g)*e,p[1]+ny*d-Math.sin(g)*e];
 let o=line(20,186,356,186,INK,3)+slab(B[0]-15,B[1]+r,30,Math.max(0,186-B[1]-r),WARM,.35)+poly([off(A,5,-16),off(B,5,16),off(B,22,16),off(A,22,-16)],BLUE,.25)+ring(...A,r)+ring(...B,r);
 if(186-B[1]-r>18)for(let y=186;y>B[1]+r+9;y-=14)o+=line(B[0]-15,y,B[0]+15,y,INK,1);
 if(on)o+=line(...A,A[0]+W,A[1],MUTED,1.5,dash)+`<path d="M${A[0]+80} ${A[1]}A80 80 0 0 0 ${n(A[0]+80*Math.cos(g))} ${n(A[1]-80*Math.sin(g))}" fill="none" stroke="${WARM}" stroke-width="3"/>`+text(A[0]+92,A[1]-12,a.aname??'θ','start',WARM);
 return {svg:o+text(20,22,`L = ${a.L} mm`,'start')+(a.ask?'':text(Math.min(B[0]+22,318),Math.max(40,(B[1]+186)/2+8),a.hname??`${say(h)} mm`,'start')),size:[384,206],label:'A bar with two rollers lies on a table. One roller stands on a stack of blocks',at:(x,y)=>keep(0,L*.94,(186-r-y)/k),B};
}
const sineScene=a=>{const h=num(a.h),p=sinePlan(a);return {size:[384,206],label:sine(a,h).label,...(a.h===undefined?{}:{follow:'Raise one end',load:u=>sine({...a,hname:undefined},h*u).svg}),steps:[
 {say:`The rollers are ${a.L} mm apart. This is the long side of a triangle with a right angle. The stack is the side opposite the angle.`,draw:u=>sine({...a,ask:undefined},h*u).svg},
 {say:`sin θ = ${say(h)}/${a.L} = ${say(h/num(a.L))}, so θ = ${say(p.angle)}°.`,draw:()=>sine({...a,ask:undefined},h,1).svg}]}};

// ---- A rough profile. p: heights in µm at equal distances. on: 1 mean line, 2 distances from it.
export const roughPlan=({p})=>{const y=String(p).split(' ').map(num),m=y.reduce((s,v)=>s+v,0)/y.length,d=y.map(v=>v-m);return {y,m,d,Ra:d.reduce((s,v)=>s+Math.abs(v),0)/y.length,Rq:Math.sqrt(d.reduce((s,v)=>s+v*v,0)/y.length),Rt:Math.max(...y)-Math.min(...y)}};
function rough(a,on=0,u=1){
 const p=roughPlan(a),hi=Math.max(...p.y),lo=Math.min(...p.y),k=112/(hi-lo||1),Y=v=>30+(hi-v)*k,X=i=>48+i*280/(p.y.length-1),pts=p.y.map((v,i)=>[X(i),Y(v)]);
 let o=`<path d="M${X(0)} 172L${pts.map(q=>q.map(n).join(' ')).join('L')}L${X(p.y.length-1)} 172Z" fill="${BLUE}" fill-opacity=".16"/>`+pathOf(pts,INK,2.5,'stroke-linejoin="round"');
 if(on>=2)pts.forEach((q,i)=>{if(i/(pts.length-1)<=u+1e-9)o+=line(q[0],q[1],q[0],Y(p.m),WARM,4)});
 if(on)o+=line(40,Y(p.m),40+296*(on===1?u:1),Y(p.m),BLUE,2.5,dash)+text(342,Y(p.m)+5,'mean','start',BLUE);
 pts.forEach((q,i)=>{o+=dot(...q,INK,3.5)+text(q[0],p.y[i]>=p.m?q[1]-9:q[1]+19,a.plain?undefined:say(p.y[i]))});
 return {svg:o+text(48,192,a.note??'heights in µm','start'),size:[392,200],label:'The profile of a rough surface with peaks and valleys'};
}
const roughScene=a=>{const p=roughPlan(a);return {size:[392,200],label:rough(a).label,steps:[
 {say:`The mean of all heights is ${say(p.m)} µm. This is the mean line.`,draw:u=>rough(a,1,u).svg},
 {say:`Take the distance of each point from it, always as a positive number. Their mean is Ra = ${say(p.Ra)} µm.`,draw:u=>rough(a,2,u).svg},
 {say:`From the highest peak to the deepest valley: ${say(p.Rt)} µm. One scratch changes this number much, but Ra only a little.`,draw:()=>rough(a,1).svg}]}};

// ---- Three wires in a screw thread of 60°. pitch: p, w: wire, M: size over the wires, in mm.
export const wiresPlan=({p,w,M})=>({best:num(p)/2/Math.cos(30*rad),E:M===undefined?undefined:num(M)-3*num(w)+num(p)/2/Math.tan(30*rad)});
function wires(a,u=1){
 const P=66,H=P/2/Math.tan(30*rad),top=84,bot=182,r=P/2/Math.cos(30*rad)/2*num(a.show??1),zig=(y,s,x0,m)=>Array.from({length:m},(_,i)=>[x0+i*P/2,y+(i%2?1:-1)*s*H*.36]),A=zig(top,1,38,9),C=zig(bot,-1,5,10).filter(q=>q[0]>=30);
 // A wire sits where it touches both flanks: its centre is r/sin 30° above the bottom of the groove.
 const cy=top+H/2-2*r,by=bot-H/2+2*r,lift=(1-u)*34,xs=[38+P/2,38+3*P/2+P];let o=poly([...A,...[...C].reverse()],BLUE,.2);
 for(const x of xs)o+=ring(x,cy-lift,r,'var(--panel)')+ring(x,cy-lift,2,INK);o+=ring(5+3*P/2+P/2+P/2,by+lift,r)+ring(5+3*P/2+P,by+lift,2,INK);
 if(u===1)o+=line(30,cy-r,330,cy-r,MUTED,1.5,dash)+line(30,by+r,330,by+r,MUTED,1.5,dash)+both(322,cy-r,322,by+r)+text(330,(cy+by)/2+5,a.M===undefined?'M':`${a.M} mm`,'start');
 return {svg:o+text(14,18,[a.p&&`pitch ${a.p} mm`,a.w&&`wire ${a.w} mm`].filter(Boolean).join(', '),'start'),size:[396,n(by+r+16)],label:'Three wires lie in the grooves of a screw thread, two above and one below'};
}
const wiresScene=a=>{const p=wiresPlan(a);return {size:wires(a).size,label:wires(a).label,follow:'Put the wires in',load:u=>wires(a,u).svg,steps:[
 {say:`The best wire touches the flanks in the middle, at the pitch diameter: w = p/(2·cos 30°) = ${say(p.best)} mm.`,draw:u=>wires(a,u*.999).svg},
 {say:p.E===undefined?'A micrometer measures over the wires. From this size, you calculate the pitch diameter.':`Pitch diameter: E = M − 3w + 0.866·p = ${a.M} − ${say(3*num(a.w))} + ${say(.8660254*num(a.p))} = ${say(p.E)} mm.`,draw:()=>wires(a,1).svg}]}};

// ---- Stock over time. Q: order, d: use per day, L: days of delivery, s: safety stock. act reorder: drag the line at which you order.
export const stockPlan=({Q,d,L=0,s=0})=>{[Q,d,L,s]=[Q,d,L,s].map(num);return {T:Q/d,R:d*L+s,mean:Q/2+s}};
function stock(a,u=1,on=0,R){
 const Q=num(a.Q),d=num(a.d),s=num(a.s??0),L=num(a.L??0),T=Q/d,top=Q+s,k=136/top,X=t=>50+t*272/(2.6*T),Y=v=>176-v*k,pts=[],end=2.6*T*u;
 for(let i=0;i<3;i++){if(i*T>end)break;const e=Math.min(end,(i+1)*T);pts.push([X(i*T),Y(top)],[X(e),Y(top-(e-i*T)*d)])}
 const r=R??d*L+s;let o=line(50,176,336,176)+line(50,176,50,24)+(s?slab(50,Y(s),272,s*k,MUTED,.3)+text(328,Y(s)-6,'safety','start'):'')+pathOf(pts,BLUE,4,'stroke-linejoin="round"');
 if(on||R!==undefined)o+=line(50,Y(r),322,Y(r),WARM,2,dash);
 if(on)for(let i=0;i<2;i++){const t=(i+1)*T-L;o+=dot(X(t),Y(r),WARM,6)+line(X(t),Y(r),X(t),176,WARM,1.5,dash)+both(X(t),192,X((i+1)*T),192,WARM)+(i?'':text((X(t)+X(T))/2,212,`${a.L} days`))}
 return {svg:o+text(44,Y(top)+5,say(top),'end')+text(56,16,a.yl??'pieces in stock','start')+text(336,on?232:196,'days','end'),size:[392,240],label:'The stock falls evenly and jumps up with each delivery',at:(x,y)=>keep(0,top,(176-y)/k),Y};
}
const stockScene=a=>{const p=stockPlan(a),s=num(a.s??0);return {size:[392,240],label:stock(a).label,follow:'Let the days pass',load:u=>stock({...a,L:undefined},Math.max(.02,u)).svg,steps:[
 {say:`Each day takes ${a.d} pieces. So ${a.Q} pieces last ${say(p.T)} days. The average stock is ${a.Q}/2${s?` + ${a.s}`:''} = ${say(p.mean)}.`,draw:u=>stock(a,Math.max(.02,u)).svg},
 ...(a.L===undefined?[]:[{say:`A delivery takes ${a.L} days. Until then you use ${say(num(a.d)*num(a.L))}.${s?` Keep ${a.s} for bad days.`:''} So order when ${say(p.R)} are left.`,draw:()=>stock(a,1,1).svg}])]}};

// ---- Jobs on one or two machines. jobs: 'A 3 6 / B 5 2' (time on machine 1, on machine 2), order: 'B A'. With one=1, the second number is the day on which the job is due.
export const jobsPlan=({jobs,order,one})=>{const J=Object.fromEntries(parts(jobs).map(t=>{const [k,...v]=t.split(' ');return [k,v.map(num)]})),seq=String(order).split(' ');let a=0,b=0,idle=0;
 const rows=seq.map(k=>{const [p,q]=J[k],s1=a;a+=p;if(one)return {k,s1,e1:a,due:q,late:q===undefined?0:Math.max(0,a-q)};const s2=Math.max(a,b);idle+=s2-b;b=s2+q;return {k,s1,e1:a,s2,e2:b}});
 return {rows,end:one?a:b,idle,mean:rows.reduce((s,r)=>s+(one?r.e1:r.e2),0)/rows.length,late:one?rows.reduce((s,r)=>s+r.late,0):0,most:one?Math.max(...rows.map(r=>r.late)):0}};
function jobs(a,u=1,on=0){
 const p=jobsPlan(a),k=286/num(a.span??p.end),X=t=>64+t*k,now=num(a.span??p.end)*u,h=36,H=a.one?120:170,tick=[1,2,5,10,20,50].find(s=>s*k>=30)??100;let o='';
 const bar=(s,e,y,t,c)=>{const q=Math.min(e,now);return q<=s?'':slab(X(s),y,(q-s)*k,h,c,.35)+(q===e&&(e-s)*k>9?text(X((s+e)/2),y+24,t):'')};
 p.rows.forEach((r,i)=>{const c=i%2?WARM:BLUE;o+=bar(r.s1,r.e1,28,r.k,c);if(!a.one){o+=bar(r.s2,r.e2,78,r.k,c)}else if(on&&r.due!==undefined)o+=r.late?text(X(r.e1),20,`+${say(r.late)}`,'end',WARM):''});
 if(!a.one&&on){let e=0;for(const r of p.rows){if(r.s2>e)o+=`<rect x="${n(X(e))}" y="78" width="${n((r.s2-e)*k)}" height="${h}" fill="none" stroke="${WARM}" stroke-width="2" ${dash}/>`;e=r.e2}}
 const base=a.one?72:122;o+=line(64,base,352,base);for(let t=0;t<=num(a.span??p.end)+1e-9;t+=tick)o+=line(X(t),base,X(t),base+5,INK,1.5)+text(X(t),base+20,say(t));
 return {svg:o+text(14,51,a.one?'':'M1','start')+(a.one?'':text(14,101,'M2','start'))+text(352,base+38,a.unit??'hours','end'),size:[372,H],label:`Bars show when each job runs on ${a.one?'one machine':'two machines'}`};
}
const jobsScene=a=>{const p=jobsPlan(a);return {size:jobs(a).size,label:jobs(a).label,follow:'Let the time pass',load:u=>jobs(a,Math.max(.01,u)).svg,steps:a.one?[
 {say:`The jobs end after ${p.rows.map(r=>say(r.e1)).join(', ')}. All waiting counts: the mean is ${say(p.mean)}.`,draw:u=>jobs(a,Math.max(.01,u)).svg},
 ...(p.rows.some(r=>r.due!==undefined)?[{say:p.late?`Compare each end with its due day. Late: ${p.rows.filter(r=>r.late).map(r=>`${r.k} by ${say(r.late)}`).join(', ')}.`:'Compare each end with its due day. No job is late.',draw:()=>jobs(a,1,1).svg}]:[])]:[
 {say:'Machine 2 can start a job only when machine 1 has finished it, and when its own last job is done.',draw:u=>jobs(a,Math.max(.01,u)).svg},
 {say:`Everything is ready after ${say(p.end)}. Machine 2 waits ${say(p.idle)} in total.`,draw:()=>jobs(a,1,1).svg}]}};

// ---- Stations of a line. st: '5+3 / 6 / 4+2' (minutes per task), c: cycle time. act takt: drag the line of the cycle time.
export const linePlan=({st,c})=>{const S=parts(st).map(t=>t.split('+').map(num)),sums=S.map(t=>t.reduce((x,y)=>x+y,0)),total=sums.reduce((x,y)=>x+y,0),C=c===undefined?Math.max(...sums):num(c);return {S,sums,total,most:Math.max(...sums),C,eff:total/C/S.length,idle:C*S.length-total}};
function stations(a,on=0,c,u=1){
 const p=linePlan(a),max=num(a.max??Math.max(p.C,p.most)*1.18),k=138/max,Y=v=>172-v*k,w=Math.min(46,220/p.S.length),X=i=>64+i*(w+16),C=c??p.C,right=X(p.S.length-1)+w+10;
 let o=line(52,172,right,172)+line(52,172,52,26);p.S.forEach((t,i)=>{let s=0;t.forEach((v,j)=>{o+=slab(X(i),Y(s+v),w,v*k,p.sums[i]===p.most&&on>=1?WARM:BLUE,j%2?.18:.38)+(v*k>15?text(X(i)+w/2,Y(s+v/2)+5,say(v)):'');s+=v});
  if(on>=2&&C-s>1e-9)o+=`<rect x="${n(X(i))}" y="${n(Y(C))}" width="${n(w)}" height="${n((C-s)*k*u)}" fill="none" stroke="${WARM}" stroke-width="2" ${dash}/>`;o+=text(X(i)+w/2,190,String(i+1))});
 if(c!==undefined||a.c!==undefined&&!a.ask||on)o+=line(52,Y(C),right,Y(C),INK,2.5,dash)+text(right+8,Y(C)+5,`${say(C)} ${a.unit??'min'}`,'start');
 return {svg:o+text(52,16,a.unit==='s'?'seconds':'minutes','start')+text(right,210,'station','end'),size:[Math.max(300,n(right+76)),218],label:'Bars show how much work each station of a line has',at:(x,y)=>keep(0,max,(172-y)/k),Y,right};
}
const stationsScene=a=>{const p=linePlan(a),t=a.unit??'min';return {size:stations(a).size,label:stations(a).label,steps:[
 {say:`The station with the most work sets the pace: it needs ${say(p.most)} ${t}.${p.C>p.most?` The line runs with ${say(p.C)} ${t}.`:''}`,draw:()=>stations(a,1).svg},
 {say:`All others wait. Work ${say(p.total)}, paid time ${p.S.length} × ${say(p.C)} = ${say(p.C*p.S.length)}. Efficiency ${say(Number((100*p.eff).toFixed(1)))}%.`,draw:u=>stations(a,2,undefined,u).svg}]}};

// ---- Payments over the years. flows: '-1000 300 300 500', from year 0. i: interest in %. on: years that are already moved to today.
export const cashPlan=({flows,i})=>{const f=String(flows).split(' ').map(num),q=1+num(i??0)/100,pv=f.map((v,t)=>v/q**t);return {f,pv,npv:pv.reduce((s,v)=>s+v,0)}};
function cash(a,u=0){
 const {f,pv}=cashPlan(a),big=Math.max(...f.map(Math.abs)),N=f.length-1,k=62/big,y=104,X=t=>58+t*(N?270/N:0);let o=line(34,y,352,y,INK,2.5);
 f.forEach((v,t)=>{o+=line(X(t),y-4,X(t),y+4,INK,2)+(v>=0?text(X(t),y+21,String(t)):text(X(t),y-10,String(t)));if(!v)return;const L=v*k,s=lerp(v,pv[t],u)*k;if(u&&t)o+=line(X(t),y,X(t),y-L,MUTED,3,dash);
  if(Math.abs(s)>9)o+=arrow(X(t),y-(v>0?2:-2),X(t),y-s,v>0?BLUE:WARM,5);const lab=lerp(v,pv[t],u);o+=(N<=6||t===0||t===N||t%2===1)?text(X(t),v>0?y-Math.max(L,s)-9:y-Math.min(L,s)+21,a.sym&&t?a.sym:say(Math.round(lab)).replace('-','−')):''});
 return {svg:o+text(352,y+42,a.unit??'year','end')+(a.i===undefined?'':text(14,18,`interest ${a.i}%`,'start')),size:[380,204],label:'Arrows on a time line show payments. Up: money comes in. Down: money goes out'};
}
const cashScene=a=>{const p=cashPlan(a),q=1+num(a.i??0)/100;return {size:[380,204],label:cash(a).label,follow:'Move all payments to today',load:u=>cash({...a,sym:undefined},u).svg,steps:[
 {say:`Money later is worth less today. Divide each payment by ${say(q)} once for every year.`,draw:u=>cash({...a,sym:undefined},u).svg},
 {say:`Today's values add up to ${say(Math.round(p.npv*10)/10)}. ${p.npv>.05?'Above zero: the plan earns more than the interest.':p.npv<-.05?'Below zero: the bank would be better.':'Zero: the plan earns exactly the interest.'}`,draw:()=>cash({...a,sym:undefined},1).svg}]}};

export const shopDraws={seam:a=>{void [a.eff,a.melt,a.um];return seam(a,.55,num(a.on??0))},pinch:a=>pinch(a,num(a.on??0)),erode:a=>{void [a.I,a.M,a.z,a.rho];return erode(a)},print:a=>print(a),sine:a=>sine(a,a.ask?num(a.least??0):num(a.h),num(a.on??0)),rough:a=>rough(a,num(a.on??0)),wires:a=>wires(a),stock:a=>stock(a,1,num(a.on??0)),jobs:a=>jobs(a,1,num(a.on??0)),stations:a=>{void a.ask;return stations(a,num(a.on??0))},cash:a=>cash(a)};
export const shopScenes={seam:seamScene,pinch:pinchScene,erode:erodeScene,print:printScene,sine:sineScene,rough:roughScene,wires:wiresScene,stock:stockScene,jobs:jobsScene,stations:stationsScene,cash:cashScene};
export const shopNames={raise:'Height of the stack in mm',reorder:'Order when this many are left',takt:'Cycle time in minutes'};
const grab=(x,y)=>dot(x,y,INK,9);
export function shopAct({draw,args},act,value){
 if(act.kind==='raise'){const v=value??act.min,s=sine({...args,ask:1},v);return {size:s.size,label:s.label,svg:s.svg+grab(...s.B)+(value===null?'':text(Math.min(s.B[0]+22,318),s.B[1]-14,say(v)+' mm','start')),at:s.at}}
 if(act.kind==='reorder'){const v=value??act.max,s=stock({...args,L:undefined},1,0,v);return {size:s.size,label:s.label,svg:s.svg+grab(322,s.Y(v))+(value===null?'':text(336,s.Y(v)-8,say(v),'start')),at:s.at}}
 if(act.kind==='takt'){const v=value??act.max,s=stations({...args,ask:1,max:act.max*1.08},0,v);return {size:s.size,label:s.label,svg:s.svg+grab(s.right-8,s.Y(v)),at:s.at}}
 return null;
}
