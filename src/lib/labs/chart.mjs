// Figures to play with for quality: charts, capability, sampling plans.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const pc=v=>v+'%';
const Phi=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p};
const NOISE=[.3,-1.1,.8,-.2,1.6,-.7,.1,-1.8,1.2,-.4,.6,-.9,2.1,-.1,-1.4,.9,.2,-.6,1.1,-.8,.5,-.3,-1.2,.7,1.4,-.5,0,-1.6,.4,-1.0];
const pois=(m,c)=>{let t=Math.exp(-m),s=t;for(let i=1;i<=c;i++){t*=m/i;s+=t}return s};
const binom=(k,c,p)=>{let t=(1-p)**k,s=t;for(let i=1;i<=c;i++){t*=(k-i+1)/i*p/(1-p);s+=t}return s};
const pct=v=>v>=.0995?num(v*100,0)+'%':v>=.001?num(v*100,2)+'%':num(v*1e6,v<1e-5?1:0)+' per million';

const bellLab=kit([['m',-20,20,266,'Mean: 20 mm + ',v=>num(v/100,2)+' mm',1],['s',3,15,316,'Standard deviation',v=>num(v/100,2)+' mm',1]],{
 title:'Does the process fit?',hint:'Allowed: 20 ± 0.3 mm. Move the mean, then the width.',H:342,start:{m:10,s:8},demo:u=>u<.5?{m:Math.round(18*Math.sin(4*Math.PI*u)),s:8}:{m:0,s:Math.round(mix(8,15,wave(u*2-1)))},
 facts:({m,s})=>({cp:60/6/s,ck:(30-Math.abs(m))/3/s,bad:Phi((-30-m)/s)+1-Phi((30-m)/s)}),
 pic(s,W,f){const X=v=>W/2+v*2.4,y0=160,H=Math.min(124,900/s.s),g=v=>y0-H*Math.exp(-((v-s.m)**2)/2/s.s/s.s),P=range(-56,56,160).map(v=>[X(v),g(v)]);return rect(X(-30),30,X(30)-X(-30),130,BLUE,.1)+fill([[X(-56),y0],...P.filter(p=>p[0]<=X(-30)),[X(-30),y0]],WARM,.8)+fill([[X(30),y0],...P.filter(p=>p[0]>=X(30)),[X(56),y0]],WARM,.8)+pathOf(P,INK,2.6)+line(X(s.m),y0,X(s.m),g(s.m),MUTED,1.4,dash)+line(X(-56),y0,X(56),y0,INK,1.6)+text(X(-30),y0+17,'19.7','middle',MUTED)+text(X(30),y0+17,'20.3','middle',MUTED)+text(W/2,y0+17,`Cp ${num(f.cp,2)}   Cpk ${num(f.ck,2)}`,'middle',INK)+bar(W,216,'Bad parts',Math.min(1,Math.sqrt(f.bad)*2),f.ck<1?WARM:BLUE,pct(f.bad))},
 talk:(s,f)=>f.ck>=1.33?'Good: the nearest limit is at least 4 standard deviations away.':f.cp>=1.33?'The process is narrow enough, but not in the middle. Move the mean. This is cheap.':'The process is too wide. Moving the mean helps a little, but you need a better process.',
 goals:[['Reach Cpk 1.33 or more.',(s,f)=>f.ck>=1.3333],['Make Cp above 1.3 and Cpk below 0.7.',(s,f)=>f.cp>1.3&&f.ck<.7]]});

const limitLab=kit([['k',1,16,256,'Parts in one sample',v=>v+'',1],['d',0,30,306,'The mean moves by',v=>num(v/10,1)+' σ',1],['t',0,24,356,'Hours',v=>v+'',1]],{
 title:'When do you stop the machine?',hint:'Let the hours run. The mean moves after hour 10.',H:382,start:{k:1,d:12,t:0},demo:u=>({k:4,d:12,t:Math.round(24*u)}),
 facts:({k,d,t})=>{const L=3/Math.sqrt(k),P=range(1,24,23).map(i=>NOISE[i%30]*.8/Math.sqrt(k)+(i>10?d/10:0)),h=P.findIndex(p=>Math.abs(p)>L)+1;return {L,P,h:h&&h<=t?h:0}},
 pic(s,W,f){const X=i=>28+i/24*(W-44),Y=v=>98-v*22;return rect(28,Y(f.L),W-44,Y(-f.L)-Y(f.L),BLUE,.12)+line(28,98,W-16,98,MUTED,1.2,dash)+line(X(10.5),24,X(10.5),172,MUTED,1,dash)+pathOf(f.P.slice(0,s.t).map((p,i)=>[X(i+1),Y(p)]),INK,1.6)+f.P.slice(0,s.t).map((p,i)=>dot(X(i+1),Y(p),Math.abs(p)>f.L?WARM:BLUE,Math.abs(p)>f.L?6:4)).join('')+text(W-16,Math.max(26,Y(f.L)-6),'+3σ/√n','end',BLUE)+text(W-16,186,'hours','end',MUTED)+bar(W,212,'Width of the limits: ± ',f.L/3,BLUE,num(f.L,2)+' σ')},
 talk:(s,f)=>f.h>10?`Signal at hour ${f.h}: ${f.h-10} hour${f.h>11?'s':''} after the change. Stop and look for the cause.`:f.h?`A signal at hour ${f.h}, before anything changed. This is a false alarm. It is rare.`:s.t<11?'All points lie inside. Leave the machine alone.':'The mean may have moved, but no point lies outside yet. A larger sample sees more.',
 goals:[['See the change within 3 hours.',(s,f)=>f.h>10&&f.h<=13],['See a change of 1 σ or less by the end of the day.',(s,f)=>f.h>10&&s.d<=10&&s.d>0]]});

const CA=[['scratches',42],['wrong size',26],['pores',14],['burrs',9],['colour',5],['others',4]];
const rankLab=kit([['k',0,6,266,'Causes that you remove',v=>v+'',1],['o',0,1,316,'Start with',v=>v?'the largest one':'the smallest one',1]],{
 title:'Where do you begin?',hint:'Remove two causes. Then change the order.',H:342,start:{k:0,o:0},demo:u=>({k:Math.floor((u*2%1)*4.9),o:u<.5?0:1}),
 facts:({k,o})=>{const L=o?CA:[...CA].reverse();return {left:100-L.slice(0,k).reduce((a,c)=>a+c[1],0),gone:new Set(L.slice(0,k).map(c=>c[0]))}},
 pic(s,W,f){const w=(W-32)/6;let o='',c=0;const Q=[];CA.forEach(([t,v],i)=>{const x=16+i*w,h=v*2.7;c+=v;Q.push([x+w/2,152-c*1.18]);o+=rect(x+3,152-h,w-6,h,f.gone.has(t)?MUTED:WARM,f.gone.has(t)?.12:.7)+text(x+w/2,i%2?182:168,t,'middle',f.gone.has(t)?MUTED:INK)});return o+pathOf(Q,BLUE,2)+Q.map(q=>dot(...q,BLUE,3.5)).join('')+text(W-16,24,'sum of the shares','end',BLUE)+bar(W,216,'Bad parts that remain',f.left/100,WARM,f.left+' of 100')},
 talk:(s,f)=>s.k===0?'Six causes make 100 bad parts per day. You cannot do all at once.':s.o?`After ${s.k} cause${s.k>1?'s':''}, ${100-f.left} of 100 bad parts are gone. The two largest causes make 68%.`:`Much work, little gain: only ${100-f.left} of 100 are gone.`,
 goals:[['Halve the bad parts with only two causes.',(s,f)=>s.k<=2&&f.left<=50],['Keep fewer than 10.',(s,f)=>f.left<10&&s.k<6]]});

const drawLab=kit([['p',1,30,256,'Bad parts in the delivery',pc,1],['k',10,100,306,'Parts that you test',v=>v+'',10],['r',1,30,356,'Try again: draw number',v=>v+'',1]],{
 title:'What does your sample tell you?',hint:'Draw again and again. You accept with 2 bad ones at most.',H:382,start:{p:10,k:20,r:1},demo:u=>({p:8,k:20,r:1+Math.floor(29.9*u)}),
 facts:({p,k,r})=>{let h=0,x=(r*7919+13)%233280,B=[];for(let i=0;i<k;i++){x=(x*9301+49297)%233280;const b=x/233280<p/100;B.push(b);h+=b}return {B,h,ok:h<=2,P:binom(k,2,p/100)}},
 pic(s,W,f){let o='';const c=20,g=(W-40)/c;f.B.forEach((b,i)=>{o+=`<circle cx="${n(20+g*(i%c+.5))}" cy="${n(50+Math.floor(i/c)*22)}" r="5" fill="${b?WARM:BLUE}" fill-opacity="${b?1:.4}"/>`});return o+text(20,28,`${f.h} bad in the sample`,'start',WARM)+text(W-20,28,f.ok?'accepted':'sent back','end',f.ok?BLUE:WARM)+text(20,180,`expected: ${num(s.p*s.k/100,1)}`,'start',MUTED)+bar(W,212,'Chance that you accept',f.P,BLUE,num(100*f.P,0)+'%')},
 talk:(s,f)=>f.ok&&s.p>=10?'This bad delivery came in. Chance was on the side of the seller: this is the buyer’s risk.':!f.ok&&s.p<=2?'A good delivery was sent back. This is the seller’s risk.':'Each draw is different. Only the chance is fixed, by the share of bad parts and the size of the sample.',
 goals:[['See a delivery with 10% bad parts or more come in, though you test 30 or more.',(s,f)=>f.ok&&s.p>=10&&s.k>=30],['Make the chance for 10% bad parts smaller than 5%.',(s,f)=>s.p===10&&f.P<.05]]});

const FA={2:[1.88,0,3.267,1.128],3:[1.023,0,2.575,1.693],4:[.729,0,2.282,2.059],5:[.577,0,2.115,2.326],6:[.483,0,2.004,2.534],7:[.419,.076,1.924,2.704],8:[.373,.136,1.864,2.847]};
const spanLab=kit([['k',2,8,266,'Parts in one sample',v=>v+'',1],['R',5,60,316,'Mean range R̄',v=>v+' µm',1]],{
 title:'Limits without σ',hint:'Take larger samples.',H:342,start:{k:2,R:20},demo:u=>({k:2+Math.round(6*wave(u)),R:25}),
 facts:({k,R})=>{const [a,d3,d4,d2]=FA[k];return {a:a*R,lo:d3*R,hi:d4*R,s:R/d2}},
 pic(s,W,f){const Y=v=>74-v*.45,Z=v=>172-v*.36;let o=rect(92,Math.max(16,Y(f.a)),W-108,Math.min(116,Y(-f.a)-Y(f.a)),BLUE,.18)+line(92,74,W-16,74,BLUE,2)+rect(92,Math.max(138,Z(f.hi)),W-108,Z(f.lo)-Math.max(138,Z(f.hi)),WARM,.25)+line(92,Math.max(140,Z(s.R)),W-16,Math.max(140,Z(s.R)),WARM,2);return o+text(12,78,'means','start',BLUE)+text(12,166,'ranges','start',WARM)+text(12,96,`± ${num(f.a,1)}`,'start',BLUE)+text(W-20,186,`${num(f.lo,0)} to ${num(f.hi,0)} µm`,'end',WARM)+bar(W,216,'Scatter of single parts, σ = R̄/d₂',f.s/55,INK,num(f.s,1)+' µm')},
 talk:(s,f)=>`A₂ = ${FA[s.k][0]}, D₄ = ${FA[s.k][2]}. With more parts in a sample, the same range means a smaller σ, and the limits get closer. Read the lower chart first.`,
 goals:[['Get limits of ±10 µm or less for the means, with R̄ of 20 µm or more.',(s,f)=>f.a<=10&&s.R>=20],['Find a sample size with a lower limit above 0 for the ranges.',(s,f)=>f.lo>0]]});

const poreLab=kit([['c',1,25,266,'Mean number of pores',v=>v+'',1],['x',0,40,316,'This casting has',v=>v+'',1]],{
 title:'Too many pores, or bad luck?',hint:'Count more pores in one casting.',H:342,start:{c:9,x:12},demo:u=>({c:9,x:Math.round(mix(4,22,wave(u)))}),
 facts:({c,x})=>({hi:c+3*Math.sqrt(c),lo:Math.max(0,c-3*Math.sqrt(c)),P:x?1-pois(c,x-1):1}),
 pic(s,W,f){const w=(W-36)/41,y0=160;let t=Math.exp(-s.c),o='';const T=[];for(let i=0;i<=40;i++){T.push(t);t*=s.c/(i+1)}const m=Math.max(...T);T.forEach((v,i)=>{o+=rect(20+i*w,y0-v/m*118,w*.86,v/m*118,i>f.hi||i<f.lo?WARM:BLUE,i===s.x?1:.4)});const X=v=>20+(v+.5)*w;return o+line(X(f.hi),30,X(f.hi),y0+4,WARM,2,dash)+text(Math.min(W-20,X(f.hi)+6),42,`limit ${num(f.hi,1)}`,X(f.hi)>W-80?'end':'start',WARM)+dot(X(s.x),y0+10,WARM,6)+text(20,186,'0','start',MUTED)+text(W-16,186,'40 pores','end',MUTED)+bar(W,216,'Chance of so many or more',f.P,f.x>f.hi?WARM:BLUE,num(100*f.P,f.P<.01?2:0)+'%')},
 talk:(s,f)=>s.x>f.hi?'Above c + 3√c. This is hardly chance. Look for the cause.':s.x<f.lo?'Below the lower limit: better than usual. Find out why, and keep it.':'Inside the limits. The number of faults scatters with √c, so this is usual.',
 goals:[['Find a number that calls for action.',(s,f)=>s.x>f.hi],['Find a mean for which even a casting without pores is a signal.',(s,f)=>f.lo>0&&s.x===0]]});

const planLab=kit([['k',10,200,256,'Test n parts',v=>v+'',10],['c',0,8,306,'Accept with up to',v=>v+' bad',1],['p',0,15,356,'Bad parts in the lot',pc,1]],{
 title:'The curve of a plan',hint:'Test more parts, and watch how steep it gets.',H:382,start:{k:30,c:0,p:2},demo:u=>({k:snap(mix(20,180,wave(u)),10),c:Math.round(mix(0,5,wave(u))),p:4}),
 facts:({k,c,p})=>({P:binom(k,c,p/100),at:q=>binom(k,c,q),a:1-binom(k,c,.01),b:binom(k,c,.08)}),
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=q=>x0+q/.15*w,Y=v=>y0-v*138;return box(x0,y0,w,146)+pathOf(range(0,.15,60).map(q=>[X(q),Y(f.at(q))]),BLUE,3)+line(X(.01),Y(1),X(.01),Y(1-f.a),WARM,4)+line(X(.08),y0,X(.08),Y(f.b),WARM,4)+text(X(.08)+6,Math.min(150,Y(f.b)-8),`buyer ${num(100*f.b,0)}%`,'start',WARM)+text(X(.01)+34,30,`seller ${num(100*f.a,0)}%`,'start',WARM)+dot(X(s.p/100),Y(f.P),INK,6)+text(x0+w,y0+15,'share of bad parts, 15%','end',MUTED)+bar(W,212,'Chance to accept',f.P,BLUE,num(100*f.P,1)+'%')},
 talk:(s,f)=>`A good lot (1% bad) is sent back in ${num(100*f.a,1)}% of the cases. A bad lot (8%) comes in with ${num(100*f.b,1)}%. A larger c alone helps the seller, a larger n alone helps the buyer.`,
 goals:[['Both risks at most 10%.',(s,f)=>f.a<=.1&&f.b<=.1],['Both at most 5%, with 100 parts or fewer.',(s,f)=>f.a<=.05&&f.b<=.05&&s.k<=100]]});

const lateLab=kit([['d',0,30,266,'The mean moves by',v=>num(v/10,1)+' σ',1],['k',1,25,316,'Parts in one sample',v=>v+'',1]],{
 title:'How long until the alarm?',hint:'Make the sample larger.',H:342,start:{d:10,k:4},demo:u=>({d:10,k:1+Math.round(23*wave(u))}),
 facts:({d,k})=>{const z=d/10*Math.sqrt(k),p=1-Phi(3-z)+Phi(-3-z);return {z,p,A:1/p}},
 pic(s,W,f){const X=v=>W/2-54+v*22,y0=158,g=m=>range(-4,9,150).map(z=>[X(z),y0-110*Math.exp(-((z-m)**2)/2)]).filter(p=>p[0]>10&&p[0]<W-10),P=g(Math.min(f.z,8));return pathOf(g(0),MUTED,1.6)+fill([[X(3),y0],...P.filter(p=>p[0]>=X(3)),[P[P.length-1][0],y0]],WARM,.7)+pathOf(P,BLUE,2.8)+line(X(3),28,X(3),y0+4,WARM,2)+line(X(-3),28,X(-3),y0+4,WARM,2)+line(10,y0,W-10,y0,INK,1.6)+text(X(3)+5,26,'limit','start',WARM)+text(X(-3),y0+18,'−3','middle',MUTED)+text(X(3),y0+18,'+3','middle',MUTED)+text(W-10,y0+18,'σ/√n','end',MUTED)+bar(W,216,'Mean number of samples',Math.min(1,Math.log10(f.A)/2.57),f.A<3?BLUE:WARM,num(f.A,f.A<10?1:0))},
 talk:(s,f)=>s.d===0?'Nothing has moved. Still, one sample in 370 gives a false alarm.':`The mean moves by ${num(f.z,1)} standard errors. Each sample finds it with ${num(100*f.p,0)}%, so it takes 1/${num(f.p,2)} samples on average.`,
 goals:[['Find a shift of 1 σ within 2 samples on average.',(s,f)=>s.d===10&&f.A<=2],['See how often a false alarm comes.',s=>s.d===0]]});

const pairLab=kit([['h',3,20,256,'Hole: σ',v=>v+' µm',1],['w',3,20,306,'Shaft: σ',v=>v+' µm',1],['g',20,100,356,'Mean clearance',v=>v+' µm',2]],{
 title:'Two scatters meet',hint:'Allowed: 5 µm of clearance or more.',H:382,start:{h:15,w:12,g:40},demo:u=>({h:Math.round(mix(4,18,wave(u))),w:9,g:50}),
 facts:({h,w,g})=>{const s=Math.hypot(h,w);return {s,ck:(g-5)/3/s,bad:Phi((5-g)/s)}},
 pic(s,W,f){const X=v=>30+(v+30)/190*(W-46),y0=160,c=(m,q,H)=>range(-30,160,170).map(v=>[X(v),y0-H*Math.exp(-((v-m)**2)/2/q/q)]),P=c(s.g,f.s,Math.min(80,900/f.s));const T=(q,x,l,k)=>fill(range(-3,3,30).map(z=>[x+z*q*.9,58-26*Math.exp(-z*z/2)]),k,.6)+text(x,74,l,'middle',k);return T(s.w,W*.3,'shaft',BLUE)+T(s.h,W*.7,'hole',WARM)+fill([[X(-30),y0],...P.filter(p=>p[0]<=X(5)),[X(5),y0]],WARM,.8)+pathOf(P,INK,2.6)+line(X(5),92,X(5),y0+5,WARM,2)+line(X(-30),y0,X(160),y0,INK,1.6)+text(X(5),y0+18,'5','middle',MUTED)+text(X(160),y0+18,'clearance in µm','end',MUTED)+text(X(160),100,`σ = ${num(f.s,1)}`,'end',INK)+bar(W,212,'Pairs that are too tight',Math.min(1,Math.sqrt(f.bad)*1.5),f.ck<1?WARM:BLUE,pct(f.bad))},
 talk:(s,f)=>`σ = √(${s.h}² + ${s.w}²) = ${num(f.s,1)} µm. The larger scatter rules, so improve that one first. Cpk is ${num(f.ck,2)}.`,
 goals:[['Reach Cpk 1.33 or more.',(s,f)=>f.ck>=1.3333],['Do it with a mean clearance of 40 µm or less.',(s,f)=>f.ck>=1.3333&&s.g<=40]]});

const sieveLab=kit([['k',10,200,256,'Test n parts',v=>v+'',10],['c',0,5,306,'Accept with up to',v=>v+' bad',1],['p',0,100,356,'Bad parts coming in',v=>num(v/10,1)+'%',1]],{
 title:'What goes out at worst?',hint:'Rejected lots are tested fully. Raise the share of bad parts.',H:382,start:{k:60,c:1,p:5},demo:u=>({k:60,c:1,p:Math.round(100*u)}),
 facts:({k,c,p})=>{const o=q=>q*binom(k,c,q);let m=0,b=0;for(let i=0;i<=200;i++){const q=i/2000,v=o(q);if(v>m){m=v;b=q}}return {o,out:o(p/1000),m,b}},
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=q=>x0+q/.1*w,T=Math.max(.03,f.m*1.25),Y=v=>y0-Math.min(1,v/T)*138;return box(x0,y0,w,146)+line(x0,y0,X(Math.min(.1,T)),Y(T),MUTED,1.4,dash)+pathOf(range(0,.1,80).map(q=>[X(q),Y(f.o(q))]),BLUE,3)+line(x0,Y(f.m),x0+w,Y(f.m),WARM,1.4,dash)+text(x0+w,Y(f.m)-7,`worst: ${num(100*f.m,2)}%`,'end',WARM)+dot(X(s.p/1000),Y(f.out),WARM,6)+text(x0+w,y0+15,'coming in, up to 10%','end',MUTED)+bar(W,212,'Bad parts going out',f.out/.03,BLUE,num(100*f.out,2)+'%')},
 talk:(s,f)=>s.p/1000<f.b*.8?'The lots are good, and most of them pass. Little goes out.':s.p/1000>f.b*1.4?'Bad lots are found, tested fully and cleaned. So little goes out, but you test a lot.':'Here most bad parts slip through: the lots are bad, but not bad enough to be found.',
 goals:[['Find the worst case for the customer.',(s,f)=>f.out>=.99*f.m],['Keep the worst case below 0.5%.',(s,f)=>f.m<.005]]});

const meddleLab=kit([['g',0,100,266,'Correct this share of each error',pc,5],['z',0,1,316,'The process',v=>v?'drifts slowly':'is steady',1]],{
 title:'Too much help',hint:'Correct each error fully. The process is steady.',H:342,start:{g:0,z:0},demo:u=>({g:snap(100*wave(u),5),z:0}),
 facts:({g,z})=>{const R=[];let a=0;for(let i=0;i<120;i++){const e=NOISE[(i*7+Math.floor(i/30)*3)%30]+(z?i*.05:0)+a;R.push(e);a-=g/100*e}const sd=Math.sqrt(R.reduce((q,c)=>q+c*c,0)/R.length);return {R,t:z?null:Math.sqrt(2/(2-g/100)),sd}},
 pic(s,W,f){const X=i=>18+i/120*(W-34),Y=v=>98-clamp(v,-7,7)*10.5,p=f.t??f.sd/.98;return rect(18,Y(1),W-34,21,BLUE,.18)+line(18,98,W-16,98,MUTED,1.2)+pathOf(f.R.map((v,i)=>[X(i),Y(v)]),s.g>50?WARM:INK,1.6)+text(W-16,186,'part number','end',MUTED)+text(18,28,'error of each part','start',INK)+bar(W,216,s.z?'Scatter':'Scatter in the long run',Math.min(1,p/4),p>1.2?WARM:BLUE,num(p,2)+' σ')},
 talk:(s,f)=>s.z?(s.g===0?'The tool wears, and nobody helps. The parts run away.':s.g>60?'The drift is gone, but you also answer all the noise.':'A small correction follows the drift and leaves the noise alone. This is what a good controller does.'):s.g===0?'Only chance. Nothing can be made better by turning the knob.':`You answer chance with a new error. The scatter grows by √(2/(2 − ${num(s.g/100,2)})).`,
 goals:[['Correct fully, and see 41% more scatter.',(s,f)=>!s.z&&s.g===100],['With drift: keep the scatter below 1.4 σ.',(s,f)=>s.z===1&&f.sd/.98<1.4]]});

const lossLab=kit([['m',-20,20,266,'Mean: target + ',v=>v+' µm',1],['s',2,15,316,'Standard deviation',v=>v+' µm',1]],{
 title:'Inside the limits, and still a loss',hint:'Loss: 0.02 € × (distance)². Limits ± 30 µm.',H:342,start:{m:12,s:6},demo:u=>({m:Math.round(16*Math.sin(2*Math.PI*u)),s:6}),
 facts:({m,s})=>({a:.02*s*s,b:.02*m*m,L:.02*(s*s+m*m),bad:Phi((-30-m)/s)+1-Phi((30-m)/s)}),
 pic(s,W,f){const X=v=>W/2+v*3.6,y0=160,H=Math.min(118,620/s.s),P=range(-36,36,140).map(v=>[X(v),y0-H*Math.exp(-((v-s.m)**2)/2/s.s/s.s)]);return fill([[X(-36),y0],...P,[X(36),y0]],BLUE,.25)+pathOf(P,BLUE,2.6)+pathOf(range(-34,34,60).map(v=>[X(v),y0-v*v*.108]),WARM,2.4)+line(X(-30),40,X(-30),y0,MUTED,1.6,dash)+line(X(30),40,X(30),y0,MUTED,1.6,dash)+line(X(-36),y0,X(36),y0,INK,1.6)+text(X(0),y0+17,'target','middle',MUTED)+text(X(-32),30,'loss','start',WARM)+text(W-14,y0+17,`bad: ${pct(f.bad)}`,'end',MUTED)+bar(W,216,'Mean loss per part',f.L/10,WARM,num(f.L,2)+' €')},
 talk:(s,f)=>`Scatter costs ${num(f.a,2)} €, the wrong mean ${num(f.b,2)} €. ${f.b>f.a?'Move the mean first. It is cheap.':'Now only a better process helps.'}`,
 goals:[['Bring the loss below 0.50 €.',(s,f)=>f.L<.5],['Less than 100 bad parts per million, and a loss of 3 € or more.',(s,f)=>f.bad<1e-4&&f.L>=3]]});

const maskLab=kit([['p',1,20,266,'True σ of the process',v=>v+' µm',1],['g',0,20,316,'σ of the gauge',v=>v+' µm',1]],{
 title:'You measure your own gauge, too',hint:'Take a better gauge. The tolerance is ± 40 µm.',H:342,start:{p:8,g:10},demo:u=>({p:8,g:Math.round(mix(1,18,wave(u)))}),
 facts:({p,g})=>{const m=Math.hypot(p,g);return {m,sh:g*g/m/m,a:80/6/p,b:80/6/m}},
 pic(s,W,f){const k=Math.min(6.4,150/Math.max(s.g,1),128/s.p),x0=40,y0=160,a=[x0,y0],b=[x0+s.g*k,y0],c=[x0,y0-s.p*k];return fill([a,b,c],BLUE,.15)+line(...a,...c,BLUE,4)+line(...a,...b,WARM,4)+line(...b,...c,INK,3)+text(x0-8,(y0+c[1])/2,'process','end',BLUE).replace('text-anchor="end"','text-anchor="middle" transform="rotate(-90 '+n(x0-12)+' '+n((y0+c[1])/2)+')"')+text((a[0]+b[0])/2,y0+18,'gauge','middle',WARM)+text((b[0]+c[0])/2+10,(b[1]+c[1])/2-6,`you see ${num(f.m,1)} µm`,'start',INK)+text(W-12,34,`true Cp ${num(f.a,2)}`,'end',BLUE)+text(W-12,54,`you see ${num(f.b,2)}`,'end',INK)+bar(W,216,'Share of the gauge in the variance',f.sh,WARM,num(100*f.sh,0)+'%')},
 talk:(s,f)=>f.sh>.5?'More than half of what you see comes from the gauge. Do not touch the process. Buy a better gauge.':'Variances add like the sides of a right triangle. A gauge with a third of the scatter hides only 5%.',
 goals:[['The gauge takes at most 10% of the variance, with a process of 12 µm or less.',(s,f)=>f.sh<=.1&&s.p<=12],['A process with Cp of 2 or more looks worse than 1.',(s,f)=>f.a>=2&&f.b<1]]});

const costLab=kit([['a',5,100,256,'Test of one part',v=>num(v/100,2)+' €',5],['b',1,100,306,'A bad part that goes on',v=>v+' €',1],['p',0,50,356,'Share of bad parts',v=>num(v/10,1)+'%',1]],{
 title:'Test all, or test none?',hint:'Raise the share of bad parts.',H:382,start:{a:40,b:20,p:5},demo:u=>({a:40,b:20,p:Math.round(50*wave(u))}),
 facts:({a,b,p})=>({t:a*10,no:p*b,p0:a/100/b}),
 pic(s,W,f){const x0=34,y0=166,w=W-50,T=Math.max(600,f.t*1.4),X=p=>x0+p/50*w,Y=v=>y0-Math.min(1,v/T)*138,e=Math.min(50,T/s.b);return box(x0,y0,w,146)+line(x0,Y(f.t),x0+w,Y(f.t),BLUE,3)+line(x0,y0,X(e),Y(s.b*e),WARM,3)+text(x0+6,Y(f.t)-7,'test all','start',BLUE)+text(Math.min(x0+w,X(e))-8,Math.min(Y(s.b*e)+30,y0-8),'test none','end',WARM)+dot(X(s.p),Y(f.t),BLUE,5)+(f.no<=T?dot(X(s.p),Y(f.no),WARM,5):'')+text(x0+w,y0+15,'bad parts, up to 5%','end',MUTED)+text(x0+w,30,f.no<f.t?'cheaper: test none':'cheaper: test all','end',INK)+bar(W,212,'Same cost at',f.p0/.05,INK,num(100*f.p0,2)+'%')},
 talk:(s,f)=>`1000 parts: testing costs ${num(f.t,0)} €, bad parts cost ${num(f.no,0)} €. The two are equal at p = test ÷ damage. Tests of a sample make sense only if p changes from lot to lot.`,
 goals:[['Find a case where testing all is cheaper.',(s,f)=>f.no>f.t],['With only 1% bad parts or fewer, make testing all worth it.',(s,f)=>f.no>f.t&&s.p<=10]]});

export const chartLabs={'chart-bell':bellLab,'chart-limit':limitLab,'chart-rank':rankLab,'chart-draw':drawLab,'chart-span':spanLab,'chart-pore':poreLab,'chart-plan':planLab,'chart-late':lateLab,'chart-pair':pairLab,'chart-sieve':sieveLab,'chart-meddle':meddleLab,'chart-loss':lossLab,'chart-mask':maskLab,'chart-cost':costLab};
