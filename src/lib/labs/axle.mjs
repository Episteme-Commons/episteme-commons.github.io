// Figures to play with for shafts, keys and couplings.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
import {ground} from './link.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const vec=(x,y,a,b,c,w=3)=>Math.hypot(a,b)<4?'':arrow(x,y,x+a,y+b,c,w);
const nm=unit(' N·m'),mm=unit(' mm');

const powLab=kit([['P',1,30,256,'Power',unit(' kW'),1],['N',300,3000,306,'Speed of the motor',unit(' rev/min'),50],['i',1,10,356,'Gearbox slows it down by',unit(' times'),1]],{
 title:'The slow shaft is the thick one',hint:'Slow the second shaft down.',H:382,start:{P:10,N:1500,i:2},demo:u=>({P:10,N:1500,i:Math.round(mix(1,9,wave(u)))}),
 facts:({P,N,i})=>{const T=9550*P/N,D=T=>Math.cbrt(16e3*T/Math.PI/40);return {T,U:T*i,d:D(T),e:D(T*i)}},
 pic(s,W,f){const a=clamp(f.d*.55,4,40),b=clamp(f.e*.55,4,50),y1=60,y2=134,x0=20;let o=rect(x0,y1-a/2,W/2+24-x0,a,BLUE,.35)+rect(W/2-24,y2-b/2,W-20-W/2+24,b,WARM,.4);const r=24,q=50;o+=rect(W/2-10,y1-r,20,2*r,BLUE,.6)+rect(W/2-10,y1+r,20,q*1.8,WARM,.6);o+=text(20,28,`${num(s.N,0)} rev/min`,'start',BLUE)+text(W-20,92,`${num(s.N/s.i,0)} rev/min`,'end',WARM)+text(W-20,28,`${num(f.T,0)} N·m, ${num(f.d,0)} mm`,'end',BLUE)+text(20,180,`${num(f.U,0)} N·m, ${num(f.e,0)} mm`,'start',WARM);
  return o+bar(W,212,'Torque of the slow shaft',f.U/1500,WARM,num(f.U,0)+' N·m')},
 talk:(s,f)=>'The power stays the same: P = T·ω. '+s.i+' times slower means '+s.i+' times the torque, but only '+num(Math.cbrt(s.i),2)+' times the diameter, as d³ grows with T.',
 goals:[['Make the slow shaft twice as thick as the fast one.',s=>s.i===8],['Bring the slow shaft above 1000 N·m.',(s,f)=>f.U>1000]]});

const bothLab=kit([['M',0,1000,256,'Bending moment',nm,25],['T',0,1000,306,'Torque',nm,25],['d',25,80,356,'Diameter',mm,1]],{
 title:'Bending and torsion at a right angle',hint:'Change both. Then find a diameter for 40 MPa.',H:382,start:{M:375,T:500,d:35},demo:u=>({M:375,T:500,d:Math.round(mix(32,56,wave(u)))}),
 facts:({M,T,d})=>{const e=Math.hypot(M,T);return {e,t:16e3*e/(Math.PI*d**3)}},
 pic(s,W,f){const k=.115,x0=30,y0=168;let o=arrow(x0,y0,x0+Math.max(6,s.T*k),y0,BLUE,3)+(s.M?arrow(x0+s.T*k,y0,x0+s.T*k,y0-s.M*k,WARM,3):'')+line(x0,y0,x0+s.T*k,y0-s.M*k,INK,3)+text(x0,y0+18,'T','start',BLUE)+text(x0+s.T*k+8,y0-s.M*k/2+5,'M','start',WARM)+text(20,28,`T_e = ${num(f.e,0)} N·m`,'start',INK);const cx=W-68,cy=100,r=s.d*.7,g=clamp(f.t/40,0,1.4);o+=circ(cx,cy,r,BLUE,.18);for(const i of [0,1,2,3])o+=circ(cx,cy,r-1.5-i*2.6,'none',1,f.t>40?WARM:BLUE,2.4*clamp(g-(i*.28),0,1)+.01);o+=text(cx,cy+5,`${s.d} mm`,'middle',INK);
  return o+bar(W,212,'Largest shear stress',f.t/80,f.t>40?WARM:BLUE,num(f.t,0)+' MPa')},
 talk:(s,f)=>`T_e = √(${s.M}² + ${s.T}²) = ${num(f.e,0)} N·m, less than the plain sum of ${s.M+s.T}. `+(f.t>40?'The stress is above 40 MPa.':'The stress is below 40 MPa.'),
 goals:[['Stay below 40 MPa with M = 375 and T = 500, not thicker than 45 mm.',(s,f)=>s.M===375&&s.T===500&&s.d<=45&&f.t<=40],['Double the stress of a 60 mm shaft or more: go above 80 MPa.',(s,f)=>f.t>80]]});

const turnLab=kit([['q',0,360,266,'The shaft has turned by',unit('°'),10],['M',100,600,316,'Steady bending',nm,50]],{
 title:'A steady load, a changing stress',hint:'Turn the shaft. Follow the orange point.',H:342,start:{q:40,M:300},demo:u=>({q:snap(360*u,10),M:300}),
 facts:({q,M})=>{const S=32e3*M/(Math.PI*40**3);return {S,s:-S*Math.cos(q*rad)}},
 pic(s,W,f){const cx=70,cy=112,r=46,A=(90-s.q)*rad;let o=circ(cx,cy,r,BLUE,.18)+line(cx-r-8,cy,cx+r+8,cy,MUTED,1.2,dash)+line(cx,cy,cx+r*Math.cos(A),cy-r*Math.sin(A),INK,1.4)+dot(cx+r*Math.cos(A),cy-r*Math.sin(A),WARM,7)+arrow(cx,24,cx,cy-r-10,INK,3)+text(cx+10,38,'load','start',INK)+text(cx,cy-20,'pressed','middle',MUTED)+text(cx,cy+30,'pulled','middle',MUTED);const x0=148,w=W-168,y0=112,X=t=>x0+t/360*w,k=54/100;o+=line(x0,y0,x0+w,y0,INK,1.2)+line(x0,40,x0,186,INK,1.2)+pathOf(range(0,360,60).map(t=>[X(t),y0+f.S*Math.cos(t*rad)*k]),BLUE,2.6)+dot(X(s.q),y0-f.s*k,WARM)+text(x0+w,28,'stress at the point','end',BLUE);
  return o+bar(W,218,'Now',Math.abs(f.s)/100,f.s>0?WARM:BLUE,(f.s<-.5?'−':'')+num(Math.abs(f.s),0)+' MPa')},
 talk:(s,f)=>`Once per turn, the point goes from −${num(f.S,0)} to +${num(f.S,0)} MPa and back. So the bending counts as an amplitude, with a mean of zero. At 1500 rev/min, this makes 2 million cycles per day.`,
 goals:[['Bring the point to its highest pull.',s=>s.q===180],['Find a place where the point feels nothing.',(s,f)=>Math.abs(f.s)<.01]]});

const keyLab=kit([['T',50,800,266,'Torque',nm,25],['l',15,80,316,'Length of the key',mm,1]],{
 title:'Two ways to break a key',hint:'Shaft 45 mm, key 14 × 9 mm. Make the key shorter.',H:342,start:{T:300,l:50},demo:u=>({T:500,l:Math.round(mix(20,75,wave(u)))}),
 // allowed 50 MPa in shear and 100 MPa in crushing
 facts:({T,l})=>{const F=2e3*T/45;return {F,t:F/14/l,c:F/4.5/l}},
 pic(s,W,f){const cx=74,cy=96,r=46,sh=f.t>50,cr=f.c>100;let o=circ(cx,cy,r+17,MUTED,.25)+circ(cx,cy,r,BLUE,.3)+rect(cx-15,cy-r-9,30,10,WARM,.85)+rect(cx-15+(sh?5:0),cy-r+1,30,10,WARM,.85)+line(cx-15,cy-r+1,cx+15,cy-r+1,sh?WARM:INK,sh?3.4:1.4)+arrow(cx-34,cy-r-5,cx-17,cy-r-5,INK,2.6)+arrow(cx+34,cy-r+7,cx+17,cy-r+7,INK,2.6)+text(cx,cy+8,`${s.T} N·m`,'middle',INK);const L=s.l*1.7,x=150;o+=rect(x,64,136*Math.min(1,W/300),30,MUTED,.12)+rect(x,64,Math.min(L,W-160),30,WARM,.6)+text(x,54,`key, ${s.l} mm long`,'start',INK)+text(x,118,`force F = 2T/d`,'start',INK)+text(x,138,`= ${num(f.F/1000,1)} kN`,'start',WARM);
  return o+bar(W,188+4,'Shear (allowed 50)',f.t/100,sh?WARM:BLUE,num(f.t,0)+' MPa')+bar(W,228,'Crushing (allowed 100)',f.c/200,cr?WARM:BLUE,num(f.c,0)+' MPa')},
 talk:(s,f)=>f.t>50?'The key is cut through. This may be wanted: a new key is cheaper than a new gear.':f.c>100?'The sides of the key are crushed. Only half of its height bears, so for a flat key this comes first.':s.l>67?'It holds, but a key longer than 1.5·d does not carry evenly. Better take two.':'It holds. Both stresses go with 1/length.',
 goals:[['Carry 500 N·m with a key of 52 mm or less.',(s,f)=>s.T===500&&s.l<=52&&f.c<=100&&f.t<=50],['Find a key that is crushed, but not cut.',(s,f)=>f.c>100&&f.t<=50]]});

const uni=(b,t)=>Math.cos(b*rad)/(1-(Math.sin(b*rad)*Math.cos(t*rad))**2);
const cardLab=kit([['b',0,45,276,'Angle between the shafts',unit('°'),1],['t',0,360,326,'First shaft has turned by',unit('°'),5]],{
 title:'The secret of the universal joint',hint:'Bend the joint. Then turn it.',H:352,start:{b:10,t:30},demo:u=>({b:30,t:snap(360*u,5)}),
 facts:({b,t})=>({r:uni(b,t),lo:Math.cos(b*rad),hi:1/Math.cos(b*rad)}),
 pic(s,W,f){const cx=100,cy=86,B=s.b*rad,L=84;let o=line(cx-L,cy,cx-12,cy,BLUE,9)+line(cx+12*Math.cos(B),cy-12*Math.sin(B),cx+L*Math.cos(B),cy-L*Math.sin(B),WARM,9)+`<g transform="rotate(${n(-s.b/2)} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${n(4+9*Math.abs(Math.cos(s.t*rad)))}" ry="17" fill="var(--paper,#fff)" stroke="${INK}" stroke-width="2.4"/></g>`+line(cx-14*Math.abs(Math.sin(s.t*rad)),cy-15*Math.cos(s.t*rad),cx+14*Math.abs(Math.sin(s.t*rad)),cy+15*Math.cos(s.t*rad),INK,3)+line(cx+16,cy,cx+L,cy,MUTED,1.2,dash);
  const x0=30,w=W-60,y0=162,X=t=>x0+t/360*w,Y=v=>y0-(v-1)*92;o+=line(x0,y0,x0+w,y0,MUTED,1.2,dash)+pathOf(range(0,360,90).map(t=>[X(t),Y(uni(s.b,t))]),WARM,2.8)+dot(X(s.t),Y(f.r),INK)+text(W-16,24,'speed 2/speed 1','end',WARM)+text(W-16,46,`from ${num(f.lo,2)} to ${num(f.hi,2)}`,'end',INK);
  return o+bar(W,230,'Second shaft now',f.r/1.5,WARM,num(f.r,3)+' · ω₁')},
 talk:(s,f)=>s.b===0?'In line: both shafts turn evenly.':`The first shaft turns evenly, the second one is faster twice and slower twice in each turn. At ${s.b}°, the change is ${num((f.hi-f.lo)*100,0)}% in total.`,
 goals:[['Keep the total change below 2%, but not at zero.',(s,f)=>s.b>0&&f.hi-f.lo<.02],['Find a moment where the second shaft is 20% faster.',(s,f)=>f.r>=1.2]]});

const beltLab=kit([['a',1000,6000,256,'Tight side of the belt',unit(' N'),100],['b',0,3000,306,'Slack side',unit(' N'),100],['x',50,350,356,'Place of the pulley',mm,10]],{
 title:'One belt, two effects',hint:'Change the two pulls. Then move the pulley.',H:382,start:{a:4000,b:1000,x:200},demo:u=>({a:4000,b:snap(mix(0,3000,wave(u)),100),x:200}),
 // bearings 400 mm apart, pulley radius 100 mm, the torque leaves at the right end; 45 MPa allowed
 facts:({a,b,x})=>{const F=a+b,M=F*x*(400-x)/400/1000,T=(a-b)*.1,e=Math.hypot(M,T);return {F,M,T,e,d:Math.cbrt(16e3*e/Math.PI/45)}},
 pic(s,W,f){const x0=30,k=(W-60)/400,y=50,X=v=>x0+v*k;let o=line(x0-10,y,W-10,y,INK,5)+ground([x0,y+5])+ground([X(400),y+5])+rect(X(s.x)-6,y-24,12,48,BLUE,.7)+arrow(X(s.x),y+26,X(s.x),y+32+f.F*.0032,WARM,3.4);const y1=112,y2=172,h=.05;o+=area([[X(0),y1],[X(s.x),y1-f.M*h],[X(400),y1]],WARM,.4)+line(X(0),y1,X(400),y1,INK,1.2)+area([[X(s.x),y2],[X(s.x),y2-f.T*.06],[W-10,y2-f.T*.06],[W-10,y2]],BLUE,.4)+line(X(0),y2,W-10,y2,INK,1.2)+text(14,y1+16,`bending ${num(f.M,0)} N·m`,'start',WARM)+text(14,y2+16,`torque ${num(f.T,0)} N·m`,'start',BLUE);
  return o+text(24,216,'Diameter for 45 MPa','start',MUTED)+text(W-24,216,num(f.d,1)+' mm','end',INK)},
 talk:(s,f)=>'The sum of both pulls bends: '+f.F+' N. The difference turns: '+(s.a-s.b)+' N. A tight slack side bends the shaft for nothing. A pulley next to a bearing bends it least.',
 goals:[['Pass on 300 N·m with a shaft of 35 mm or less.',(s,f)=>f.T>=300&&f.d<=35],['Load the shaft with pure bending, without a torque.',(s,f)=>s.a===s.b]]});

const holLab=kit([['c',0,95,276,'Inner/outer diameter',v=>num(v/100,2),5],['k',0,1,326,'Compare at',v=>v?'the same mass':'the same outside',1]],{
 title:'Take out the lazy core',hint:'Drill the shaft hollow.',H:352,start:{c:0,k:0},demo:u=>({c:snap(mix(0,85,wave(u)),5),k:0}),
 facts:({c,k})=>{const q=c/100,a=k?1/Math.sqrt(1-q*q):1;return {a,m:k?1:1-q*q,t:a**3*(1-q**4),g:a**4*(1-q**4)}},
 pic(s,W,f){const R=k=>Math.min(92,44*k),cy=106,x1=70,x2=W-108,r=R(f.a),q=r*s.c/100;let o=circ(x1,cy,44,BLUE,.3)+`<path d="M${n(x2-r)} ${cy}a${n(r)} ${n(r)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2*r)} 0zM${n(x2-q)} ${cy}a${n(q)} ${n(q)} 0 1 1 ${n(2*q)} 0a${n(q)} ${n(q)} 0 1 1 ${n(-2*q)} 0z" fill="${WARM}" fill-opacity=".45" stroke="${INK}" fill-rule="evenodd"/>`;for(const a of [0,90,180,270]){const c=Math.cos(a*rad),d=Math.sin(a*rad);for(const t of [.33,.66,1])o+=arrow(x1+44*t*c,cy+44*t*d,x1+44*t*c-15*t*d,cy+44*t*d+15*t*c,INK,1.6)}
  return o+text(x1,cy+66,'full','middle',BLUE)+text(20,24,`mass ${num(f.m*100,0)}%`,'start',INK)+bar(W,222,'Strength against torque',f.t/5,WARM,num(f.t*100,0)+'%')},
 talk:(s,f)=>s.c===0?'In a full shaft, the stress grows from the middle outwards. The core hardly works.':s.k===0?`Without the core, ${num((1-f.m)*100,0)}% of the mass is gone, but only ${num((1-f.t)*100,0)}% of the strength.`:s.c>=85?'Very strong for its mass. But a wall this thin may buckle, like a drinking straw.':'The same steel, only further out: stronger, and even more stiff.',
 goals:[['Save 40% of the mass or more and keep 75% of the strength.',(s,f)=>s.k===0&&f.m<=.6&&f.t>=.75],['Triple the strength with the same mass.',(s,f)=>s.k===1&&f.t>=3]]});

const flaLab=kit([['z',2,12,256,'Number of bolts',unit(''),1],['b',6,20,306,'Bolt diameter',mm,1],['R',40,120,356,'Radius of the bolt circle',mm,5]],{
 title:'Move the bolts outwards',hint:'60 MPa in each bolt. Carry 3 kN·m.',H:382,start:{z:4,b:10,R:60},demo:u=>({z:6,b:12,R:snap(mix(45,115,wave(u)),5)}),
 facts:({z,b,R})=>{const A=Math.PI*b*b/4;return {A,T:z*A*60*R/1e6,F:A*60/1000,ok:2*Math.PI*R/z>=2.2*b}},
 pic(s,W,f){const cx=W*.36,cy=104,k=.62;let o=circ(cx,cy,(s.R+18)*k,BLUE,.22)+circ(cx,cy,22*k,MUTED,.6)+circ(cx,cy,s.R*k,'none',1,MUTED,1);for(let i=0;i<s.z;i++){const a=i/s.z*2*Math.PI-Math.PI/2,x=cx+s.R*k*Math.cos(a),y=cy+s.R*k*Math.sin(a),l=8+f.F*.7;o+=circ(x,y,s.b/2*k*1.3,f.ok?WARM:INK,.9)+arrow(x,y,x-l*Math.sin(a),y+l*Math.cos(a),INK,1.8)}
  return o+text(W-14,40,`${num(f.F,1)} kN`,'end',WARM)+text(W-14,58,'per bolt','end',MUTED)+bar(W,212,'Torque it can carry',f.T/6,f.T>=3?BLUE:WARM,num(f.T,2)+' kN·m')},
 talk:(s,f)=>!f.ok?'The bolts stand too close together. No tool fits between them.':'T = z·A·τ·R. A larger circle gives more arm and more room. The bolt diameter counts with its square.',
 goals:[['Carry 3 kN·m with bolts of 12 mm or less.',(s,f)=>f.ok&&s.b<=12&&f.T>=3],['Carry 3 kN·m with only 4 bolts.',(s,f)=>f.ok&&s.z===4&&f.T>=3]]});

// two joints: the middle shaft turns by atan(tan t / cos b1); forks in line undo it, forks across double it
const pair=(a,b,p,t)=>{const m=Math.atan2(Math.sin(t*rad),Math.cos(t*rad)*Math.cos(a*rad))/rad;return uni(a,t)*(p?uni(b,m):Math.cos(b*rad)/(1-(Math.sin(b*rad)*Math.sin(m*rad))**2))};
const dblLab=kit([['a',0,40,256,'Angle of the first joint',unit('°'),1],['b',0,40,306,'Angle of the second joint',unit('°'),1],['p',0,1,356,'Forks of the middle shaft',v=>v?'across':'in line',1]],{
 title:'Two wrongs make a right',hint:'Let the second joint undo the first one.',H:382,start:{a:30,b:0,p:0},demo:u=>({a:30,b:Math.round(30*wave(u)),p:0}),
 facts:({a,b,p})=>{const v=range(0,360,180).map(t=>pair(a,b,p,t)),hi=Math.max(...v),lo=Math.min(...v);return {v,hi,lo,d:hi-lo}},
 pic(s,W,f){const y=48,A=s.a*rad,B=s.b*rad,x1=70,L=90,x2=x1+L*Math.cos(A),y2=y+L*Math.sin(A),e=s.a-s.b;let o=line(14,y,x1-4,y,BLUE,8)+line(x1+4*Math.cos(A),y+4*Math.sin(A),x2-4*Math.cos(A),y2-4*Math.sin(A),INK,6)+line(x2+4,y2,x2+70*Math.cos(e*rad),y2+70*Math.sin(e*rad),WARM,8)+dot(x1,y,'var(--paper,#fff)',6)+dot(x2,y2,'var(--paper,#fff)',6);const x0=30,w=W-60,y0=154,Y=v=>y0-clamp((v-1)*70,-32,46);o+=line(x0,y0,x0+w,y0,MUTED,1.2,dash)+pathOf(range(0,360,90).map(t=>[x0+t/360*w,Y(uni(s.a,t))]),MUTED,1.6)+pathOf(f.v.map((v,i)=>[x0+i/180*w,Y(v)]),WARM,3)+text(W-14,24,'grey: middle shaft','end',MUTED)+text(W-14,42,'orange: last shaft','end',WARM);
  return o+bar(W,212,'Change of the speed at the end',f.d/1.2,f.d<.02?BLUE:WARM,num(f.d*100,0)+'%')},
 talk:(s,f)=>f.d<.02?(s.a?'Equal angles, forks in line: the end turns evenly again. Only the middle shaft shakes.':'No angle, no trouble.'):s.p?'The forks stand across: the second joint adds its error to the first one. A classic mistake when a drive shaft is put together.':'Now make both angles equal.',
 goals:[['Let the last shaft turn evenly, with a first angle of 20° or more.',(s,f)=>s.a>=20&&f.d<.005],['Make it worse than one joint alone.',(s,f)=>s.a>=10&&f.d>1.3*(1/Math.cos(s.a*rad)-Math.cos(s.a*rad))]]});

const planLab=kit([['a',0,600,256,'Vertical bending',nm,25],['b',0,600,306,'Horizontal bending',nm,25],['d',30,60,356,'Diameter',mm,1]],{
 title:'A round shaft knows no direction',hint:'Add bending in the second plane.',H:382,start:{a:400,b:0,d:40},demo:u=>({a:400,b:snap(550*wave(u),25),d:40}),
 facts:({a,b,d})=>{const M=Math.hypot(a,b);return {M,q:Math.atan2(b,a)/rad,s:32e3*M/(Math.PI*d**3)}},
 pic(s,W,f){const cx=80,cy=104,r=s.d*1.05,A=f.q*rad;let o=circ(cx,cy,r,BLUE,.12);for(const i of range(-4,4,8)){const h=i/4.6*r,l=Math.sqrt(r*r-h*h),c=[cx+h*Math.sin(A),cy-h*Math.cos(A)];o+=line(c[0]-l*Math.cos(A),c[1]-l*Math.sin(A),c[0]+l*Math.cos(A),c[1]+l*Math.sin(A),i<0?WARM:i>0?BLUE:INK,i?1+Math.abs(i)*clamp(f.s/160,0,1)*1.2:1.6)}const k=.13,x0=W-104,y0=160;o+=(s.b?arrow(x0,y0,x0+s.b*k,y0,BLUE,3):'')+(s.a?arrow(x0+s.b*k,y0,x0+s.b*k,y0-s.a*k,WARM,3):'')+line(x0,y0,x0+s.b*k,y0-s.a*k,INK,3)+text(W-14,24,`M = ${num(f.M,0)} N·m`,'end',INK)+text(W-14,46,`turned by ${num(f.q,0)}°`,'end',MUTED);
  return o+bar(W,212,'Bending stress',f.s/200,WARM,num(f.s,0)+' MPa')},
 talk:(s,f)=>'Both planes join at a right angle: M = √('+s.a+'² + '+s.b+'²). The bending axis turns, but a round shaft is equally strong in every direction.',
 goals:[['Turn the bending axis by 45° with a stress above 100 MPa.',(s,f)=>s.a>0&&s.a===s.b&&f.s>100],['Add 300 N·m or more and raise the total by less than 25%.',(s,f)=>s.b>=300&&f.M<1.25*s.a]]});

const stiLab=kit([['d',20,90,266,'Diameter',mm,1],['T',50,3000,316,'Torque',nm,50]],{
 title:'Strong enough, but too soft',hint:'Which limit comes first?',H:342,start:{d:40,T:300},demo:u=>({d:Math.round(mix(28,70,u)),T:snap(mix(28,70,u)**3*Math.PI/16e3*42,50)}),
 facts:({d,T})=>({t:16e3*T/(Math.PI*d**3),q:T*1e3/(8e4*Math.PI*d**4/32)*1000/rad}),
 pic(s,W,f){const x0=24,w=W-48,cy=78,r=clamp(s.d*.5,10,44),a=clamp(f.q*22,0,80);let o=rect(x0,cy-r,w,2*r,BLUE,.22);for(const h of [-.75,-.25,.25,.75])o+=pathOf(range(0,1,20).map(t=>{const p=Math.asin(h)+a*rad*t;return [x0+t*w,cy+r*Math.sin(Math.min(p,Math.PI/2))]}),INK,1.3);o+=text(W-24,24,'1 m long','end',MUTED)+text(24,24,`twist ${num(f.q,2)}°`,'start',WARM);
  return o+bar(W,164,'Stress (allowed 45 MPa)',f.t/45/1.6,f.t>45?WARM:BLUE,num(f.t,0)+' MPa')+bar(W,212,'Twist (allowed 1° per metre)',f.q/1.6,f.q>1?WARM:BLUE,num(f.q,2)+'°')},
 talk:(s,f)=>f.q>1&&f.t<=45?'Strong enough, but too soft. A stronger steel would not help: G is the same for all steels.':f.t>45&&f.q<=1?'Stiff enough, but the stress is too high. For thick shafts, strength decides.':f.t>45?'Both limits are passed.':'Both are fine. Stress goes with 1/d³, twist with 1/d⁴.',
 goals:[['Find a shaft that is strong enough, but too soft.',(s,f)=>f.t<=45&&f.q>1],['Find one that is stiff enough, but too weak.',(s,f)=>f.t>45&&f.q<=1]]});

const fuseLab=kit([['l',20,90,266,'Length of the key',mm,1],['t',50,150,316,'Strength of the key',v=>v+'% of the shaft',5]],{
 title:'Who breaks first?',hint:'Shaft 40 mm, square key 10 mm. Make the key the fuse.',H:342,start:{l:80,t:100},demo:u=>({l:Math.round(mix(80,34,wave(u))),t:100}),
 // shaft: π·d³/16·τ, key: w·l·τ·d/2 with τ = 200 MPa of the shaft
 facts:({l,t})=>({S:Math.PI*40**3/16*200/1e6,K:10*l*200*t/100*20/1e6}),
 pic(s,W,f){const x0=30,cy=94,L=(W-60),k=1.35,q=f.K<f.S;let o=rect(x0,cy-27,L,54,BLUE,.28)+rect(W/2-s.l*k/2-4,cy-62,s.l*k+8,124,MUTED,.22)+rect(W/2-s.l*k/2,cy-34,s.l*k,14,WARM,.85);if(q)o+=line(W/2-s.l*k/2-2,cy-27,W/2+s.l*k/2+2,cy-27,'var(--paper,#fff)',3)+line(W/2-s.l*k/2-2,cy-27,W/2+s.l*k/2+2,cy-27,INK,1.4,dash);else o+=pathOf([[x0+22,cy-27],[x0+28,cy-10],[x0+18,cy+6],[x0+26,cy+27]],WARM,3);
  return o+text(W/2,cy+82,'hub','middle',MUTED)+bar(W,214,q?'The key breaks at':'The shaft breaks at',Math.min(f.K,f.S)/3.2,q?BLUE:WARM,num(Math.min(f.K,f.S),2)+' kN·m')},
 talk:(s,f)=>f.K<f.S?`The key gives way at ${num(f.K,2)} kN·m, before the shaft at ${num(f.S,2)}. A cheap fuse.`:'The key is stronger than the shaft. In a jam, the expensive part breaks.',
 goals:[['Let the key break at 70 to 80% of the strength of the shaft.',(s,f)=>f.K/f.S>=.7&&f.K/f.S<=.8],['Make both equally strong (±2%) with the same steel.',(s,f)=>s.t===100&&Math.abs(f.K/f.S-1)<=.02]]});

const swLab=kit([['k',5,200,256,'Stiffness of the coupling',unit(' kN·m/rad'),5],['J',1,10,306,'Inertia of the machine',unit(' kg·m²'),1],['N',300,3000,356,'Speed of the engine',unit(' rev/min'),50]],{
 title:'Two wheels on a soft coupling',hint:'The engine fires twice per turn. Keep away from resonance.',H:382,start:{k:50,J:4,N:1000},demo:u=>({k:50,J:4,N:snap(mix(500,2800,wave(u)),50)}),
 facts:({k,J,N})=>{const f=Math.sqrt(k*1000*(1+J)/J)/2/Math.PI,e=N/30,r=e/f;return {f,e,r,q:1/Math.hypot(1-r*r,.1*r)}},
 pic(s,W,f){const y=74,a=clamp(f.q*4,1,30);let o=line(20,y,W-20,y,INK,5)+rect(58,y-28,16,56,BLUE,.7)+rect(W-74,y-20-s.J*2.4,16,40+s.J*4.8,WARM,.7)+rect(W/2-24,y-18,48,36,MUTED,.5)+pathOf(range(0,8,8).map(i=>[W/2-20+i*5,y+(i%2?11:-11)]),INK,2.2);o+=arrow(48,y-a,48,y+a,BLUE,2.4)+arrow(W-48,y+a/s.J-0,W-48,y-a/s.J-3,WARM,2.4)+text(66,28,'1 kg·m²','middle',BLUE)+text(W-66,22,`${s.J} kg·m²`,'middle',WARM)+text(20,150,`own: ${num(f.f,0)} Hz`,'start',INK)+text(W-20,150,`engine: ${num(f.e,0)} Hz`,'end',WARM);
  return o+bar(W,204,'Shaking torque gets larger by',f.q/6,f.q>1.5?WARM:BLUE,num(f.q,1)+' times')},
 talk:(s,f)=>f.r>1.5?'The engine runs above resonance. The soft coupling keeps the shaking away. At each start, it must pass the resonance.':f.r<.7?'The engine runs below resonance. The shaking goes through, a little larger.':'Near resonance! Take a softer coupling, or another speed.',
 goals:[['Let less than 30% of the shaking through at 1500 rev/min or less.',(s,f)=>s.N<=1500&&f.q<.3],['Hit the resonance: 5 times or more.',(s,f)=>f.q>=5]]});

const heatLab=kit([['h',200,1000,256,'Height of the pump above its feet',mm,50],['t',0,80,306,'Pump gets warmer by',unit(' K'),5],['o',0,80,356,'Set it lower when cold by',v=>num(v/100,2)+' mm',1]],{
 title:'In line when cold is out of line when hot',hint:'Warm the pump. Then set it lower at first.',H:382,start:{h:500,t:0,o:0},demo:u=>({h:500,t:snap(75*wave(u),5),o:0}),
 facts:({h,t,o})=>({g:.012*h*t/1000,e:.012*h*t/1000-o/100}),
 pic(s,W,f){const y0=172,y=100,d=clamp(-f.e*70,-54,54),H=y0-y-d;let o=line(14,y0,W-14,y0,INK,2)+rect(26,y-26,84,52,BLUE,.35)+rect(40,y+26,12,y0-y-26,BLUE,.35)+rect(84,y+26,12,y0-y-26,BLUE,.35)+line(110,y,W/2-3,y,INK,7)+rect(W-110,y+d-26,84,52,WARM,.2+.5*s.t/80)+rect(W-96,y+d+26,12,Math.max(2,H-26),WARM,.2+.5*s.t/80)+rect(W-52,y+d+26,12,Math.max(2,H-26),WARM,.2+.5*s.t/80)+line(W/2+3,y+d,W-110,y+d,INK,7)+line(W/2-24,y,W/2+40,y,MUTED,1.2,dash)+text(68,y+5,'motor','middle',INK)+text(W-68,y+d+5,'pump','middle',INK);
  return o+bar(W,212,f.e<0?'Pump too low by':'Pump too high by',Math.abs(f.e)/.6,Math.abs(f.e)>.05?WARM:BLUE,num(Math.abs(f.e),2)+' mm')},
 talk:(s,f)=>`The feet grow by 0.012 × ${num(s.h/1000,2)} × ${s.t} = ${num(f.g,2)} mm. A fast coupling allows about 0.05 mm. `+(Math.abs(f.e)<=.05?'Now both shafts are in line.':'(The picture shows it much larger.)'),
 goals:[['Be in line (within 0.02 mm) at 50 K or more.',(s,f)=>s.t>=50&&Math.abs(f.e)<=.02],['Make an error of more than 0.5 mm.',(s,f)=>Math.abs(f.e)>.5]]});

const fastLab=kit([['b',0,30,266,'Angle of the joint',unit('°'),1],['N',200,5000,316,'Speed',unit(' rev/min'),100]],{
 title:'Fine for a tractor, bad for a car',hint:'Raise the speed at the same angle.',H:342,start:{b:15,N:500},demo:u=>({b:12,N:snap(mix(500,4500,wave(u)),100)}),
 // second shaft 0.02 kg·m²; torque from its uneven speed
 facts:({b,N})=>{const w=N*Math.PI/30,g=t=>{const c=Math.cos(b*rad),s=Math.sin(b*rad);return w*w*c*s*s*Math.sin(2*t*rad)/(1-(s*Math.cos(t*rad))**2)**2};return {g:t=>.02*g(t),T:.02*Math.max(...range(0,180,180).map(g))}},
 pic(s,W,f){const x0=34,w=W-54,y0=108,k=Math.min(1,72/Math.max(f.T,1e-9)*Math.min(1,.12+f.T/400));let o=line(x0,y0,x0+w,y0,INK,1.2)+line(x0,30,x0,186,INK,1.2)+pathOf(range(0,360,120).map(t=>[x0+t/360*w,y0+f.g(t)*k]),WARM,2.8)+text(x0+w,24,'torque during one turn','end',WARM)+text(x0+w,190,'360°','end',MUTED);
  return o+bar(W,218,'Largest shaking torque',f.T/400,f.T>100?WARM:BLUE,num(f.T,0)+' N·m')},
 talk:(s,f)=>'The second shaft must be made faster and slower twice per turn. This torque grows with ω² and about with sin²β: twice the speed gives four times as much.',
 goals:[['Work at 25° or more and stay below 50 N·m.',(s,f)=>s.b>=25&&s.N>=300&&f.T<50],['Go above 300 N·m with 15° or less.',(s,f)=>s.b<=15&&f.T>300]]});

export const axleLabs={'axle-power':powLab,'axle-both':bothLab,'axle-turn':turnLab,'axle-key':keyLab,'axle-joint':cardLab,'axle-belt':beltLab,'axle-hollow':holLab,'axle-flange':flaLab,'axle-double':dblLab,'axle-planes':planLab,'axle-soft':stiLab,'axle-fuse':fuseLab,'axle-swing':swLab,'axle-heat':heatLab,'axle-fast':fastLab};
