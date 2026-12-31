// Figures to play with for safety factors and fatigue: hole, notch, life, factors, Goodman, von Mises, load line, rules, shaft, scatter, order of loads, cracks.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const mpa=unit(' MPa');
const big=v=>v>=1e6?num(v/1e6,1)+' million':v>=1e4?num(v/1e3,0)+' 000':num(v,0);

const holeLab=kit([['p',10,280,276,'Stress far from the hole',mpa,10],['k',0,1,326,'Material',v=>v?'brittle':'ductile',1]],{
 title:'A hole in a pulled plate',hint:'Pull harder. Then change the material.',H:352,start:{p:40,k:0},demo:u=>({p:snap(mix(20,270,wave(u)),10),k:0}),
 // Kirsch beside a round hole; ductile: yield at 300, brittle: breaks at 300
 facts:({p,k})=>{const e=x=>p*(1+.5/x**2+1.5/x**4);return {top:3*p,broke:k===1&&3*p>=300,soft:k===0&&3*p>300,s:x=>k===0?Math.min(300,e(x)):e(x)}},
 pic(s,W,f){const cx=W/2,cy=112,a=24,hw=104,g=f.broke?10:0;let o=rect(cx-hw,cy-72-g,2*hw,72,BLUE,.18,INK)+rect(cx-hw,cy+g,2*hw,72,BLUE,.18,INK)+`<path d="M${cx-a} ${cy-g}a${a} ${a} 0 0 1 ${2*a} 0z" fill="var(--paper,#fff)" stroke="${INK}"/><path d="M${cx-a} ${cy+g}a${a} ${a} 0 0 0 ${2*a} 0z" fill="var(--paper,#fff)" stroke="${INK}"/>`;for(const i of [-3,-1,1,3]){const L=8+s.p*.05;o+=arrow(cx+i*30,cy-74-g,cx+i*30,cy-76-g-L,WARM,2.4)}
  if(!f.broke)for(const d of [-1,1]){const p=range(1,hw/a,30).map(x=>[cx+d*x*a,cy-Math.min(f.s(x),620)*.1]);o+=area([[cx+d*a,cy],...p,[cx+d*hw,cy]],f.soft?WARM:BLUE,.55,INK)}
  return o+bar(W,220,'Stress at the edge of the hole',Math.min(f.top,f.soft?300:f.top)/400,f.top>=300?WARM:BLUE,f.broke?'broken':num(s.k===0?Math.min(300,f.top):f.top,0)+' MPa')},
 talk:(s,f)=>f.broke?'The edge reached 300 MPa. A brittle metal cannot yield, so a crack runs through the whole plate.':f.soft?'The edge yields at 300 MPa and passes the load on to its neighbours. The plate still holds.':'At the edge of a round hole, the stress is 3 times as high: K_t = 3. A few hole sizes away, it is normal again.',
 goals:[['Break the brittle plate.',(s,f)=>f.broke],['Pull the ductile plate with 200 MPa or more. Does it hold?',(s,f)=>s.k===0&&s.p>=200]]});

const lifeLab=kit([['a',100,540,276,'Amplitude of the stress',mpa,10],['c',2,8,326,'Turns so far',v=>big(10**v),.5]],{
 title:'How long does it live?',hint:'Choose the stress. Then let it turn.',H:352,start:{a:300,c:2},demo:u=>({a:300,c:snap(mix(2,6,u),.5)}),
 facts:({a,c})=>{const N=a<=180?Infinity:(a/1620)**(-1/.15904);return {N,q:10**c/N}},
 pic(s,W,f){const x0=44,w=W-64,y0=196,H=94,X=l=>x0+(l-2)/6*w,Y=v=>y0-(v-80)/500*H;let o=rect(24,44,W-48,26,BLUE,.22,INK);const d=clamp(f.q,0,1),b=f.q>=1;if(b)o+=rect(W/2-5,42,10,30,'var(--paper,#fff)',1,'none');else if(d>0)o+=pathOf([[W/2,44],[W/2+2,44+8*d],[W/2-2,44+18*d*d+2*d]],WARM,2.6);o+=text(24,30,b?'broken':d>.02?`a crack: ${num(d*100,0)}% of the life used`:'the rod turns, no damage to see','start',b?WARM:INK);
  o+=box(x0,y0,w,H+8)+pathOf([[X(2),Y(560)],[X(3),Y(540)],[X(6),Y(180)],[X(8),Y(180)]],BLUE,3)+line(x0,Y(s.a),x0+w,Y(s.a),WARM,1.2,dash)+dot(X(s.c),Y(s.a),WARM)+text(x0+w,Y(180)-8,'S_e = 180','end',BLUE)+text(x0,y0+18,'10²','middle',MUTED)+text(X(5),y0+18,'10⁵','middle',MUTED)+text(X(8),y0+18,'10⁸','end',MUTED);
  return o+text(24,244,'Life at this stress','start',MUTED)+text(W-24,244,f.N===Infinity?'no end':big(f.N)+' turns','end',WARM)},
 talk:(s,f)=>f.N===Infinity?'Below the endurance limit, this steel does not break, however long it turns.':f.q>=1?'The crack grew a little with each turn. At the end, the rest broke at once.':'On log scales, the life is a straight line. A little less stress gives a much longer life.',
 goals:[['Find a stress that lasts between 50 000 and 200 000 turns.',(s,f)=>f.N>=5e4&&f.N<=2e5],['Break the rod with 200 MPa or less.',(s,f)=>s.a<=200&&f.q>=1]]});

const minerLab=kit([['a',0,100,256,'Small load: thousand turns a year',unit(''),5],['b',0,20,306,'Large load: thousand turns a year',unit(''),1],['y',0,20,356,'Years',unit(''),1]],{
 title:'Each load uses up a part of the life',hint:'Alone, the small load lasts 10⁶ turns, the large one 10⁵.',H:382,start:{a:40,b:5,y:1},demo:u=>({a:40,b:5,y:Math.round(18*u)}),
 facts:({a,b,y})=>({p:y*a/1000,q:y*b/100,D:y*(a/1000+b/100),L:a+b?1/(a/1000+b/100):Infinity}),
 pic(s,W,f){const cx=W*.32,y0=170,h=128,b=54,p=Math.min(f.p,1)*h,q=Math.min(f.q*h,h-p);let o=rect(cx-b/2,y0-p,b,p,BLUE,.6,'none')+rect(cx-b/2,y0-p-q,b,q,WARM,.7,'none')+line(cx-b/2,y0,cx+b/2,y0,INK,2.4)+line(cx-b/2,y0,cx-b/2,y0-h-10,INK,2.4)+line(cx+b/2,y0,cx+b/2,y0-h-10,INK,2.4)+line(cx-b/2-8,y0-h,cx+b/2+8,y0-h,WARM,2,dash)+text(cx+b/2+14,y0-h+5,'full: crack','start',WARM);
  return o+text(W-20,96,`small: ${num(f.p*100,0)}%`,'end',BLUE)+text(W-20,118,`large: ${num(f.q*100,0)}%`,'end',WARM)+text(W-20,146,`sum: ${num(f.D,2)}`,'end',f.D>=1?WARM:INK)+text(24,212,'Life with these loads','start',MUTED)+text(W-24,212,f.L===Infinity?'no end':num(f.L,1)+' years','end',INK)},
 talk:(s,f)=>f.D>=1?'The sum of the shares has reached 1. By the rule of Miner, the part breaks about now. Real parts spread from 0.3 to 3.':`In a year: ${s.a}/1000 + ${s.b}/100 = ${num(s.a/1000+s.b/100,3)}. One turn of the large load does as much harm as ten small ones.`,
 goals:[['Let the part last 20 years, with both loads in use.',(s,f)=>s.a>0&&s.b>0&&s.y===20&&f.D<1],['Use up the life within 5 years.',(s,f)=>s.y<=5&&f.D>=1]]});

const SURF=[['polished',()=>1],['ground',S=>1.58*S**-.085],['machined',S=>4.51*S**-.265],['hot rolled',S=>57.7*S**-.718],['forged',S=>272*S**-.995]],REL=[['50%',1],['90%',.897],['99%',.814],['99.9%',.753]];
const limit=(S,k,d,r)=>({a:Math.min(1,SURF[k][1](S)),b:1.24*d**-.107,c:REL[r][1],e:Math.min(700,S/2)});
const facLab=kit([['k',0,4,266,'Surface',v=>SURF[v][0],1],['d',8,50,316,'Diameter',unit(' mm'),1],['r',0,3,366,'Parts that must survive',v=>REL[v][0],1]],{
 title:'From the test rod to your part',hint:'Steel with 600 MPa. Change one thing at a time.',H:392,start:{k:0,d:8,r:0},demo:u=>({k:Math.floor(u*4.99),d:20,r:u>.5?2:0}),
 facts:({k,d,r})=>{const q=limit(600,k,d,r);return {...q,S:q.a*q.b*q.c*q.e}},
 pic(s,W,f){const x0=30,w=W-60,b=w/4-10,y0=176,k=.4,V=[f.e,f.e*f.a,f.e*f.a*f.b,f.S],T=['rod','surface','size','survive'];let o=line(x0-6,y0,x0+w+6,y0,INK,1.6);V.forEach((v,i)=>{const x=x0+i*(b+13);o+=rect(x,y0-v*k,b,v*k,i===3?WARM:BLUE,i===3?.7:.45,INK)+(i&&V[i-1]-v>1?rect(x,y0-V[i-1]*k,b,(V[i-1]-v)*k,MUTED,.18,MUTED):'')+text(x+b/2,y0-V[Math.max(0,i-1)]*k-8,num(v,0),'middle',i===3?WARM:INK)+text(x+b/2,y0+17,T[i],'middle',MUTED)});
  return o+text(24,222,'Endurance limit of the part','start',MUTED)+text(W-24,222,num(f.S,0)+' MPa','end',WARM)},
 talk:(s,f)=>s.k>=3?'A rough skin costs most of all: each scratch can start a crack. Machine the critical place.':'Each difference to the small polished rod multiplies the limit by a factor below 1: '+[f.a,f.b,f.c].map(v=>num(v,2)).join(' · ')+'.',
 goals:[['Bring the limit below 100 MPa.',(s,f)=>f.S<100],['Keep 170 MPa or more for 99% of machined parts with 25 mm or more.',(s,f)=>s.k===2&&s.d>=25&&s.r>=2&&f.S>=170]]});

// K_t of a shoulder 48/40 mm in bending (usual power fit), q after Neuber with the fitted constant for steel in bending
const notchOf=(r,S)=>{const k=S/6.895,A=.246-3.08e-3*k+1.51e-5*k*k-2.67e-8*k**3,kt=.971*(r/40)**-.218,q=1/(1+A/Math.sqrt(r/25.4));return {kt,q,kf:1+q*(kt-1)}};
const notchLab=kit([['r',2,100,276,'Radius of the step',v=>num(v/10,1)+' mm',2],['S',400,1400,326,'Strength of the steel',mpa,50]],{
 title:'How much does a notch hurt?',hint:'Make the corner sharper. Then take a stronger steel.',H:352,start:{r:40,S:600},demo:u=>({r:snap(mix(4,90,wave(u)),2),S:600}),
 // machined shaft, limit of the rod times surface and size factors, divided by K_f
 facts:({r,S})=>{const f=notchOf(r/10,S),e=limit(S,2,40,0);return {...f,s:e.a*e.b*e.e/f.kf}},
 pic(s,W,f){const cy=88,x=W/2+6,R=s.r/10*3.2,a=46,b=62,y1=cy-a,y2=cy-b,rr=Math.min(R,b-a);const up=d=>[[20,cy+d*a],[x-R,cy+d*a],...range(0,1,10).map(t=>{const q=t*Math.acos(1-(b-a)/Math.max(R,b-a));return [x-R+R*Math.sin(Math.min(q,Math.PI/2)),cy+d*(a+R*(1-Math.cos(Math.min(q,Math.PI/2))))]}).filter(p=>Math.abs(p[1]-cy)<=b),[x,cy+d*b],[W-20,cy+d*b]];let o=area([...up(-1),...up(1).reverse()],BLUE,.22,INK);for(const d of [-1,1])for(const i of [1,2,3])o+=`<circle cx="${n(x-R*.7)}" cy="${n(cy+d*(a-1))}" r="${n(3*i*f.kf*.8)}" fill="${WARM}" fill-opacity="${n(clamp((f.kf-1)*.45,.05,.5))}"/>`;
  o+=text(28,cy+5,'40 mm','start',MUTED)+text(W-28,cy+5,'48 mm','end',MUTED)+text(20,182,`K_t = ${num(f.kt,2)}`,'start',INK)+text(W/2,182,`q = ${num(f.q,2)}`,'middle',INK)+text(W-20,182,`K_f = ${num(f.kf,2)}`,'end',WARM);
  return o+bar(W,226,'Amplitude it can bear',f.s/300,WARM,num(f.s,0)+' MPa')},
 talk:(s,f)=>s.r<=6?'A sharp corner: K_t is high. But a tiny notch does not hurt in full, as the hot spot is smaller than the grains can feel.':s.S>=1000?'Strong steel feels a notch nearly in full, and it suffers more from scratches. So the gain is smaller than you hope.':'K_f = 1 + q·(K_t − 1). A rounder step costs nothing and helps most.',
 goals:[['Bring K_f below 1.35.',(s,f)=>f.kf<1.35],['Take a steel of 1200 MPa or more that bears less than 160 MPa.',(s,f)=>s.S>=1200&&f.s<160]]});

const goodLab=kit([['m',-200,600,276,'Steady stress',v=>(v<0?'−':'')+Math.abs(v)+' MPa',10],['a',0,240,326,'Amplitude',mpa,10]],{
 title:'Steady and changing load together',hint:'Move the point. Stay below the line.',H:352,start:{m:100,a:80},demo:u=>({m:snap(mix(-150,450,wave(u)),10),a:100}),
 facts:({m,a})=>{const u=a/200+Math.max(0,m)/600,y=(a+Math.abs(m))/400;return {u,y,n:1/Math.max(u,y,1e-9)}},
 pic(s,W,f){const x0=26,w=W-46,y0=190,H=156,X=v=>x0+(v+200)/800*w,Y=v=>y0-v/250*H;let o=area([[X(-200),y0],[X(-200),Y(200)],[X(0),Y(200)],[X(300),Y(100)],[X(400),y0]],BLUE,.2,'none')+line(x0,y0,x0+w,y0,INK,1.6)+line(X(0),y0,X(0),y0-H-6,INK,1.4)+pathOf([[X(-200),Y(200)],[X(0),Y(200)],[X(600),Y(0)]],BLUE,2.8)+line(X(400),Y(0),X(150),Y(250),INK,1.4,dash)+dot(X(s.m),Y(s.a),f.n<1?WARM:BLUE,6)+text(X(330),Y(100)-12,'Goodman','start',BLUE)+text(X(172),Y(250)+8,'yield','start',INK)+text(X(0)-6,Y(200)-8,'200','end',MUTED)+text(X(600),y0+18,'600','end',MUTED)+text(X(-200),y0+18,'pressure','start',MUTED)+text(X(200),y0+18,'pull','middle',MUTED);
  return o+bar(W,236,'Safety factor',f.n/4,f.n<1?WARM:BLUE,num(Math.min(f.n,99),2))},
 talk:(s,f)=>f.n<1?(f.y>=f.u?'It yields on the very first cycle.':'Above the line of Goodman: a crack will grow.'):s.m<0?'A steady pressure keeps cracks shut. This part can bear the full amplitude.':f.y>f.u?'Safe. Here, yielding is closer than fatigue.':'Safe. Here, fatigue is closer than yielding.',
 goals:[['Bear an amplitude of 150 MPa or more with a safety factor of 1.3.',(s,f)=>s.a>=150&&f.n>=1.3],['Find a point that yields, but would pass Goodman.',(s,f)=>f.y>1&&f.u<1]]});

const misLab=kit([['s',-300,300,276,'Stress σ from bending',v=>(v<0?'−':'')+Math.abs(v)+' MPa',10],['t',0,200,326,'Stress τ from torsion',mpa,10]],{
 title:'One number for two stresses',hint:'Add torsion to bending. S_y is 300 MPa.',H:352,start:{s:80,t:50},demo:u=>({s:200,t:snap(190*wave(u),10)}),
 facts:({s,t})=>({v:Math.hypot(s,Math.sqrt(3)*t),r:Math.hypot(s,2*t)}),
 pic(s,W,f){const cx=W/2,y0=184,k=(W-60)/660,K=.76,X=v=>cx+v*k,Y=v=>y0-v*K;const E=q=>range(0,180,60).map(a=>[X(300*Math.cos(a*rad)),Y(300/q*Math.sin(a*rad))]);let o=area(E(2),BLUE,.18,'none')+pathOf(E(Math.sqrt(3)),BLUE,2.8)+pathOf(E(2),INK,1.8,dash)+line(20,y0,W-20,y0,INK,1.4)+line(cx,y0,cx,30,INK,1.2)+line(cx,y0,X(s.s),Y(s.t),WARM,1.6)+dot(X(s.s),Y(s.t),f.v>300?WARM:BLUE,6)+text(cx+6,34,'τ','start',INK)+text(W-20,y0+18,'σ','end',INK)+text(20,40,'von Mises: blue','start',BLUE)+text(W-20,40,'Tresca: dashed','end',INK);
  return o+bar(W,236,'von Mises stress',f.v/400,f.v>300?WARM:BLUE,num(f.v,0)+' MPa')},
 talk:(s,f)=>`Safety: ${num(300/Math.max(f.v,1),2)} by von Mises, ${num(300/Math.max(f.r,1),2)} by Tresca. `+(s.t===0?'Without torsion, both say the same.':'Tresca is never less careful. In pure torsion, they differ most: by 15%.'),
 goals:[['Find a load that is safe for von Mises, but not for Tresca.',(s,f)=>f.v<300&&f.r>300],['Reach 290 to 310 MPa with torsion alone.',(s,f)=>s.s===0&&Math.abs(f.v-300)<=10]]});

const waveLab=kit([['h',-100,400,276,'Highest stress',v=>(v<0?'−':'')+Math.abs(v)+' MPa',10],['l',-300,300,326,'Lowest stress',v=>(v<0?'−':'')+Math.abs(v)+' MPa',10]],{
 title:'Take a cycle apart',hint:'Move the top and the bottom of the wave.',H:352,start:{h:180,l:20},demo:u=>({h:200,l:snap(mix(-200,120,wave(u)),10)}),
 facts:({h,l})=>{const a=Math.abs(h-l)/2,m=(h+l)/2,u=a/200+Math.max(0,m)/600;return {a,m,R:l/h,n:1/Math.max(u,1e-9)}},
 pic(s,W,f){const x0=24,w=W-140,y0=122,k=.22,Y=v=>y0-v*k;let o=line(x0,y0,x0+w,y0,INK,1.3)+pathOf(range(0,3,120).map(t=>[x0+t/3*w,Y(f.m+(s.h-s.l)/2*Math.sin(t*2*Math.PI))]),WARM,2.8)+line(x0,Y(f.m),x0+w,Y(f.m),BLUE,1.6,dash)+text(W-14,54,`mean ${f.m<0?'−':''}${num(Math.abs(f.m),0)}`,'end',BLUE)+text(W-14,78,`amplitude ${num(f.a,0)}`,'end',WARM)+text(W-14,102,s.h===0?'':`R = ${f.R<0?'−':''}${num(Math.abs(f.R),2)}`,'end',INK)+text(x0+2,y0+14,'0','start',MUTED);
  return o+bar(W,230,'Safety after Goodman',f.n/5,f.n<1?WARM:BLUE,num(Math.min(f.n,99),2))},
 talk:(s,f)=>f.a<1?'No change, no fatigue.':Math.abs(f.m)<1?'Fully reversed: the mean is zero and R = −1. This is the test of the turning rod.':s.l===0?'Repeated: from zero up. R = 0, and the mean is equal to the amplitude.':'Mean: half of the sum. Amplitude: half of the difference. S_e = 200 and S_ut = 600 MPa here.',
 goals:[['Make a fully reversed stress with an amplitude of 150 MPa.',(s,f)=>f.m===0&&f.a===150],['Reach 300 MPa at the top with a safety of 1.8 or more.',(s,f)=>s.h>=300&&f.n>=1.8]]});

const strongLab=kit([['S',400,1800,276,'Strength of the steel S_ut',mpa,50],['k',0,4,326,'Surface',v=>SURF[v][0],1]],{
 title:'Does a stronger steel help?',hint:'Raise the strength. Compare the surfaces.',H:352,start:{S:600,k:2},demo:u=>({S:snap(mix(450,1700,wave(u)),50),k:3}),
 facts:({S,k})=>{const F=S=>{const q=limit(S,k,30,2);return q.a*q.b*q.c*q.e};return {F,e:F(S)}},
 pic(s,W,f){const x0=42,w=W-60,y0=190,H=150,X=S=>x0+(S-400)/1400*w,Y=v=>y0-v/520*H;let o=box(x0,y0,w,H+4);SURF.forEach(([t,g],k)=>{const F=S=>{const q=limit(S,k,30,2);return q.a*q.b*q.c*q.e};o+=pathOf(range(400,1800,40).map(S=>[X(S),Y(F(S))]),k===s.k?WARM:MUTED,k===s.k?3.2:1.4)});o+=dot(X(s.S),Y(f.e),WARM)+text(x0+8,32,'limit of a 30 mm part','start',WARM)+text(x0-6,Y(200)+5,'200','end',MUTED)+text(x0-6,Y(400)+5,'400','end',MUTED)+text(x0,y0+18,'400','start',MUTED)+text(x0+w,y0+18,'S_ut 1800','end',MUTED);
  return o+bar(W,236,'Endurance limit',f.e/520,WARM,num(f.e,0)+' MPa')},
 talk:s=>s.k>=3?'With a rough skin, a stronger steel gives nearly nothing. You pay for strength, and the scratches take it away.':s.S>1400?'Above 1400 MPa, the limit of the rod itself stays at about 700 MPa.':'Strong steel helps only with a good surface.',
 goals:[['Reach 300 MPa or more.',(s,f)=>f.e>=300],['Find a steel above 1000 MPa that stays below 100 MPa in fatigue.',(s,f)=>s.S>1000&&f.e<100]]});

const lineLab=kit([['q',10,300,276,'Amplitude/mean',v=>num(v/100,2),5],['g',5,300,326,'Size of the load',unit('%'),5]],{
 title:'Follow the load to the edge',hint:'Raise the load. Then change the slope.',H:352,start:{q:50,g:50},demo:u=>({q:80,g:snap(mix(20,150,wave(u)),5)}),
 // at 100% the mean is 100 MPa; Se 200, Sut 600, Sy 400
 facts:({q,g})=>{const r=q/100,m=g,a=g*r,G=1/(r/200+1/600),Y=400/(1+r);return {m,a,G,Y,n:Math.min(G,Y)/g,y:Y<G}},
 pic(s,W,f){const x0=36,w=W-56,y0=190,H=150,X=v=>x0+v/620*w,Y=v=>y0-v/250*H,r=s.q/100,e=Math.min(f.G,f.Y);let o=area([[X(0),y0],[X(0),Y(200)],[X(300),Y(100)],[X(400),y0]],BLUE,.2,'none')+box(x0,y0,w,H+4)+line(X(0),Y(200),X(600),Y(0),BLUE,2.6)+line(X(400),y0,X(150),Y(250),INK,2,dash)+line(X(0),y0,X(e),Y(e*r),WARM,1.6)+dot(X(e),Y(e*r),INK,4)+dot(X(300),Y(100),MUTED,4)+(f.m<=620&&f.a<=250?dot(X(f.m),Y(f.a),WARM,6):'')+text(X(610),Y(60),'Goodman','end',BLUE)+text(X(172),Y(236),'yield','start',INK)+text(x0+w,y0+18,'mean stress','end',MUTED);
  return o+bar(W,236,'Safety factor',f.n/4,f.n<1?WARM:BLUE,num(f.n,2))},
 talk:(s,f)=>(f.y?'This flat line meets the yield line first. ':'This line meets Goodman first: fatigue decides. ')+'The corner has the slope 100/300 = 0.33. The safety factor is the length to the edge over the length to your point.',
 goals:[['Let yielding decide.',(s,f)=>f.y],['Reach a safety factor of exactly 1 (±0.03).',(s,f)=>Math.abs(f.n-1)<=.03]]});

const britLab=kit([['a',0,250,276,'Pull σ₁',mpa,10],['b',0,700,326,'Pressure −σ₃',mpa,20]],{
 title:'Cast iron likes pressure',hint:'Add pressure to the pull.',H:352,start:{a:60,b:100},demo:u=>({a:90,b:snap(600*wave(u),20)}),
 facts:({a,b})=>({u:a/200+b/600,n:1/Math.max(a/200+b/600,1e-9)}),
 pic(s,W,f){const x0=W-46,y0=170,k=(W-96)/720,K=.5,X=v=>x0-v*k,Y=v=>y0-v*K;let o=area([[X(0),Y(0)],[X(0),Y(200)],[X(600),Y(0)]],BLUE,.2,'none')+line(20,y0,x0+12,y0,INK,1.5)+line(x0,y0+6,x0,40,INK,1.5)+line(X(0),Y(200),X(600),Y(0),BLUE,2.8)+pathOf([[X(0),Y(200)],[X(200),Y(200)],[X(200),Y(0)]],MUTED,1.4,dash)+dot(X(s.b),Y(s.a),f.u>1?WARM:BLUE,6)+text(x0-6,34,'pull','end',INK)+text(X(600),y0+18,'600','middle',MUTED)+text(X(200),y0+18,'200','middle',MUTED)+text(20,y0-10,'pressure','start',INK)+text(X(330),Y(130),'Coulomb-Mohr','end',BLUE);
  return o+bar(W,222,'Safety factor',f.n/4,f.u>1?WARM:BLUE,num(Math.min(f.n,99),2))},
 talk:(s,f)=>f.u>1?'It breaks. Both parts add up: σ₁/200 − σ₃/600.':s.b>200?'Here, the pressure is above the strength for pull. The part still holds, as pressure closes cracks.':'In pure torsion, σ₁ = −σ₃ = τ. So cast iron breaks at τ = 150 MPa, not at 200.',
 goals:[['Find where pure torsion breaks it (safety 1 ± 0.03).',(s,f)=>s.a>0&&Math.abs(s.a-s.b)<=10&&Math.abs(f.n-1)<.07],['Bear a pressure of 400 MPa or more with a safety of 1.2.',(s,f)=>s.b>=400&&f.n>=1.2]]});

export const RULES=[['Soderberg',m=>200*(1-m/400)],['Goodman',m=>200*(1-m/600)],['Gerber',m=>200*(1-(m/600)**2)],['ASME',m=>200*Math.sqrt(Math.max(0,1-(m/400)**2))]];
const ruleLab=kit([['m',0,390,272,'Mean stress',mpa,10],['k',0,3,322,'Rule',v=>RULES[v][0],1]],{
 title:'Four rules, one question',hint:'Which amplitude is allowed? Change the rule.',H:348,start:{m:200,k:1},demo:u=>({m:200,k:Math.floor(u*3.99)}),
 facts:({m,k})=>({a:RULES[k][1](m),all:RULES.map(r=>r[1](m)),y:400-m}),
 pic(s,W,f){const x0=36,w=W-56,y0=186,H=150,X=v=>x0+v/620*w,Y=v=>y0-v/220*H;let o=box(x0,y0,w,H+4);RULES.forEach(([t,g],k)=>{o+=pathOf(range(0,k===0||k===3?400:600,50).map(m=>[X(m),Y(g(m))]),k===s.k?WARM:MUTED,k===s.k?3.2:1.5)});o+=line(X(200),Y(200),X(400),y0,INK,1.2,dash)+line(X(s.m),y0,X(s.m),Y(f.a),BLUE,1.4)+dot(X(s.m),Y(f.a),WARM)+text(x0+w,y0+18,'mean stress','end',MUTED)+text(x0+w,34,RULES[s.k][0],'end',WARM)+text(x0+w,54,'dashed: yield','end',INK);
  return o+bar(W,232,'Allowed amplitude',f.a/200,WARM,num(f.a,0)+' MPa')},
 talk:(s,f)=>`At ${s.m} MPa: `+RULES.map((r,i)=>r[0]+' '+num(f.all[i],0)).join(', ')+'. '+(f.a>f.y?'But this point would yield: check the first cycle.':'Tests scatter around Gerber. Goodman stays on the safe side.'),
 goals:[['Find where Goodman allows 100 MPa.',(s,f)=>s.k===1&&Math.abs(f.a-100)<.1],['Find a rule that allows a point beyond the yield line.',(s,f)=>f.a>f.y+1]]});

const shaftLab=kit([['M',50,600,256,'Bending moment',unit(' N·m'),10],['T',0,1200,306,'Steady torque',unit(' N·m'),20],['d',25,60,356,'Diameter',unit(' mm'),1]],{
 title:'A turning shaft at its step',hint:'K_f = 1.6 for bending. Change the loads.',H:382,start:{M:300,T:400,d:32},demo:u=>({M:300,T:snap(1100*wave(u),20),d:36}),
 // steel: Se 220 (with all factors), Sut 700, Sy 450
 facts:({M,T,d})=>{const a=1.6*32e3*M/(Math.PI*d**3),t=16e3*T/(Math.PI*d**3),m=Math.sqrt(3)*t;return {a,m,g:1/(a/220+m/700),y:450/Math.hypot(a/1.6,m)}},
 pic(s,W,f){const x0=24,w=W-48,cy=70,a=10+s.d*.42;let o=rect(x0,cy-a,w*.5,2*a,BLUE,.25,INK)+rect(x0+w*.5,cy-a-9,w*.5,2*a+18,BLUE,.25,INK)+[-1,1].map(d=>`<circle cx="${n(x0+w*.5-3)}" cy="${n(cy+d*(a-2))}" r="9" fill="${WARM}" fill-opacity="${n(clamp(.9/f.g,.1,.8))}"/>`).join('')+line(x0-8,cy,x0+w+8,cy,MUTED,1,dash);
  const x1=x0,y=150,b=(W-48)/2-8;o+=text(x1,y,`amplitude ${num(f.a,0)}`,'start',WARM)+rect(x1,y+8,b,8,MUTED,.2,'none')+rect(x1,y+8,b*clamp(f.a/220,0,1),8,WARM,.95,'none')+text(W-24,y,`mean ${num(f.m,0)}`,'end',BLUE)+rect(W-24-b,y+8,b,8,MUTED,.2,'none')+rect(W-24-b,y+8,b*clamp(f.m/700,0,1),8,BLUE,.95,'none');
  return o+bar(W,212,'Safety after Goodman',f.g/3,f.g<1?WARM:BLUE,num(f.g,2))},
 talk:(s,f)=>`The shaft turns, so each fibre is pulled and pressed: bending gives the amplitude. The steady torque gives the mean, √3·τ. Against yielding: ${num(f.y,1)}.`,
 goals:[['Get a safety of 1.5 with the bending of 300 N·m or more and 40 mm or less.',(s,f)=>s.M>=300&&s.d<=40&&f.g>=1.5],['Break it with a bending of 250 N·m or less.',(s,f)=>s.M<=250&&f.g<1]]});

const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y};
const scatLab=kit([['m',200,380,256,'Mean stress in the parts',mpa,10],['a',5,60,306,'Scatter of the load',mpa,5],['b',5,60,356,'Scatter of the strength',mpa,5]],{
 title:'The same factor, a different risk',hint:'Keep the means. Change only the scatter.',H:382,start:{m:300,a:30,b:40},demo:u=>({m:300,a:20,b:snap(mix(5,60,wave(u)),5)}),
 facts:({m,a,b})=>{const z=(400-m)/Math.hypot(a,b);return {z,p:(1-erf(z/Math.SQRT2))/2,n:400/m}},
 pic(s,W,f){const x0=20,w=W-40,y0=166,X=v=>x0+(v-80)/500*w,g=(m,q)=>range(80,580,125).map(v=>[X(v),y0-118*(1-Math.exp(-20/q))*Math.exp(-(((v-m)/q)**2)/2)]),A=g(s.m,s.a),B=g(400,s.b);let o=area([[x0,y0],...A,[x0+w,y0]],WARM,.3,'none')+pathOf(A,WARM,2.4)+area([[x0,y0],...B,[x0+w,y0]],BLUE,.3,'none')+pathOf(B,BLUE,2.4)+line(x0,y0,x0+w,y0,INK,1.5)+text(X(s.m),y0+18,'load','middle',WARM)+text(X(400)+(s.m>350?26:0),y0+18,'strength','middle',BLUE)+text(20,26,`n = ${num(f.n,2)}`,'start',INK)+text(W-20,26,`z = ${num(f.z,1)}`,'end',INK);
  return o+text(24,216,'Parts that fail','start',MUTED)+text(W-24,216,f.p<1e-7?'nearly none':f.p>.1?num(f.p*100,0)+'%':'1 in '+big(Math.round(1/f.p)),'end',f.p>.001?WARM:BLUE)},
 talk:(s,f)=>'Parts fail where a weak piece meets a high load: where both hills overlap. '+(f.p<.001?'Now this is rare.':'Less scatter helps as much as more metal.'),
 goals:[['Get below 1 failure in 100 000 with a factor of 1.35 or less.',(s,f)=>f.n<=1.35&&f.p<1e-5],['Let more than 5% fail with a factor of 1.3 or more.',(s,f)=>f.n>=1.3&&f.p>.05]]});

const powLab=kit([['q',90,130,276,'Real stress/planned stress',unit('%'),1],['k',5,15,326,'Slope: life with stress to the power',unit(''),1]],{
 title:'A small error with a large effect',hint:'Raise the stress by a few percent.',H:352,start:{q:100,k:10},demo:u=>({q:Math.round(mix(92,128,u)),k:10}),
 facts:({q,k})=>({L:(q/100)**-k}),
 pic(s,W,f){const x0=44,w=W-64,y0=190,H=150,X=q=>x0+(q-90)/40*w,Y=v=>y0-Math.min(v,2.6)/2.6*H;let o=box(x0,y0,w,H+4)+line(x0,Y(1),x0+w,Y(1),MUTED,1,dash)+line(X(100),y0,X(100),Y(2.6),MUTED,1,dash)+pathOf(range(90,130,80).map(q=>[X(q),Y((q/100)**-s.k)]),BLUE,3)+dot(X(s.q),Y(f.L),WARM)+text(x0+w,34,'life/planned life','end',BLUE)+text(x0-6,Y(1)+5,'1','end',MUTED)+text(X(100),y0+18,'100%','middle',MUTED);
  return o+bar(W,236,'Life',f.L/3,f.L<1?WARM:BLUE,num(f.L*100,0)+'% of the plan')},
 talk:(s,f)=>`Life = ${num(s.q/100,2)}^(−${s.k}). For welds, the power is about 3 to 5, for smooth steel about 10 or more. So a life is a rough size, not a date.`,
 goals:[['Halve the life (45 to 55%) with a slope of 10.',(s,f)=>s.k===10&&f.L>=.45&&f.L<=.55],['Double the life with less than 8% less stress.',(s,f)=>s.q>92&&f.L>=2]]});

const crackLab=kit([['y',0,30,266,'Years in service',unit(''),1],['t',1,25,316,'Years between checks',unit(''),1]],{
 title:'Catch the crack in time',hint:'Let the years pass. Then check more often.',H:342,start:{y:0,t:12},demo:u=>({y:Math.round(28*u),t:4}),
 // crack grows from 0.5 mm by e^(0.2·years); seen from 4 mm, breaks at 40 mm; the checks stop its growth once seen
 facts:({y,t})=>{const a=y=>.5*Math.exp(.2*y),seen=Math.log(8)/.2,end=Math.log(80)/.2;let k=0;while(k*t<seen)k++;const c=k*t,ok=c<end;return {a,seen,end,c,ok,broke:!ok&&y>=end,now:ok&&y>=c?0:a(y)}},
 pic(s,W,f){const x0=40,w=W-60,y0=186,H=140,X=y=>x0+y/30*w,Y=v=>y0-Math.min(v,46)/46*H,E=f.ok?f.c:Math.min(30,f.end);let o=box(x0,y0,w,H+4)+line(x0,Y(40),x0+w,Y(40),WARM,1.6,dash)+line(x0,Y(4),x0+w,Y(4),BLUE,1.6,dash)+pathOf(range(0,Math.min(s.y,E),60).map(y=>[X(y),Y(f.a(y))]),INK,3);for(let y=s.t;y<=30;y+=s.t)o+=arrow(X(y),y0+16,X(y),y0+3,BLUE,2);o+=(s.y>=E?dot(X(E),Y(f.a(E)),f.ok?BLUE:WARM,6):dot(X(s.y),Y(f.a(s.y)),INK))+text(x0+8,Y(40)-7,'breaks at 40 mm','start',WARM)+text(x0+8,Y(4)-7,'seen from 4 mm','start',BLUE);
  return o+bar(W,226+2,'Crack',Math.min(1,f.now/40),f.broke?WARM:INK,f.broke?'broken':f.ok&&s.y>=f.c?'found and repaired':num(f.now,1)+' mm')},
 talk:(s,f)=>f.ok?`The crack can be seen from year ${num(f.seen,1)} on and would break in year ${num(f.end,1)}. The check in year ${f.c} finds it. A good plan has two checks in this window.`:`No check falls into the window from year ${num(f.seen,1)} to ${num(f.end,1)}. The part breaks before anyone sees the crack.`,
 goals:[['Find a gap of the checks that misses the crack until it breaks.',(s,f)=>f.broke],['Let the crack be found while it is still below 8 mm.',(s,f)=>f.ok&&s.y>=f.c&&f.a(f.c)<8]]});

export const tireLabs={'tire-hole':holeLab,'tire-life':lifeLab,'tire-miner':minerLab,'tire-factors':facLab,'tire-notch':notchLab,'tire-goodman':goodLab,'tire-mises':misLab,'tire-wave':waveLab,'tire-strong':strongLab,'tire-line':lineLab,'tire-brittle':britLab,'tire-rules':ruleLab,'tire-shaft':shaftLab,'tire-scatter':scatLab,'tire-power':powLab,'tire-crack':crackLab};
