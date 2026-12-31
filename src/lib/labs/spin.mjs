// Figures to play with for balancing, inertia forces of engines, flywheels, governors and gyroscopes.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
import {pin,ground,rod} from './link.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180,deg=180/Math.PI,P2=2*Math.PI,rps=N=>N*Math.PI/30;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const vec=(x,y,a,b,c,w=3)=>Math.hypot(a,b)<4?'':arrow(x,y,x+a,y+b,c,w);

const wheelLab=kit([['m',0,60,258,'Too much on one side',unit(' g'),1],['v',10,200,308,'Speed of the car',unit(' km/h'),5]],{
 title:'A few grams on a car wheel',hint:'Drive faster.',H:334,start:{m:20,v:60},demo:u=>({m:20,v:snap(mix(30,180,wave(u)),5)}),
 facts:({m,v})=>{const w=v/3.6/.3;return {w,F:m/1000*.2*w*w}},
 pic(s,W,f,u=0){const cx=W/2,cy=102,A=(s.v*7+s.m)%360*rad,r=52,F=clamp(f.F*.5,0,30);let o=circ(cx,cy,72,MUTED,.35)+circ(cx,cy,r,BLUE,.2)+[0,72,144,216,288].map(a=>line(cx,cy,cx+r*Math.cos(A+a*rad),cy+r*Math.sin(A+a*rad),INK,2)).join('')+pin([cx,cy],5)+rect(cx+r*Math.cos(A)-6,cy+r*Math.sin(A)-6,12,12,WARM,.95)+vec(cx+r*Math.cos(A),cy+r*Math.sin(A),F*Math.cos(A),F*Math.sin(A),WARM,3.4);
  return o+bar(W,212,'It pulls outwards with',f.F/240,WARM,num(f.F,0)+' N')},
 talk:(s,f)=>`The wheel turns ${num(f.w/P2,0)} times in a second. So the pull changes its direction as often. ${s.m} g weigh only ${num(s.m*.00981,1)} N.`,
 goals:[['Reach a pull of 100 N with 20 g or less.',(s,f)=>s.m<=20&&f.F>=100],['Keep the pull below 10 N at 150 km/h or more.',(s,f)=>s.v>=150&&f.F<10]]});

const balLab=kit([['m',10,60,254,'Your weight',unit(' g'),5],['r',50,150,304,'at the radius',unit(' mm'),10],['a',0,355,354,'at the angle',unit('°'),5]],{
 title:'Balance the disc',hint:'Place the blue weight so that the arrows close.',H:380,start:{m:20,r:100,a:180},demo:u=>({m:50,r:100,a:snap(mix(120,235,u),5)}),
 facts:({m,r,a})=>{const x=3000+m*r*Math.cos(a*rad),y=4000+m*r*Math.sin(a*rad);return {x,y,R:Math.hypot(x,y)}},
 pic(s,W,f){const cx=W*.27,cy=108,k=.42,P=(r,a)=>[cx+r*k*Math.cos(a*rad),cy-r*k*Math.sin(a*rad)];let o=circ(cx,cy,68,MUTED,.25)+pin([cx,cy],4);o+=dot(...P(100,0),WARM,7)+dot(...P(100,90),WARM,8)+dot(...P(s.r,s.a),BLUE,3+Math.sqrt(s.m))+text(cx+28,cy+24,'30 g','start',WARM)+text(cx+12,cy-44,'40 g','start',WARM);
  const g=.0135,ax=W*.74,ay=134,q=[[ax,ay],[ax+3000*g,ay],[ax+3000*g,ay-4000*g]],e=[ax+f.x*g,ay-f.y*g];o+=arrow(...q[0],...q[1],WARM,3)+arrow(...q[1],...q[2],WARM,3)+arrow(...q[2],...e,BLUE,3)+(f.R>300?line(...e,ax,ay,INK,2,dash):'')+dot(ax,ay,INK,3)+text(W-14,24,'arrows of m·r','end',INK);
  return o+bar(W,208,'Still too much',f.R/9000,f.R<300?BLUE:WARM,num(f.R/1000,1)+' kg·mm')},
 talk:(s,f)=>f.R<300?'The three arrows close. The centre of mass is on the axle.':'The orange arrows are 3 and 4 kg·mm, at a right angle. Your blue arrow must lead back to the start.',
 goals:[['Balance the disc: less than 0.3 kg·mm left.',(s,f)=>f.R<300],['Do it with a weight of 35 g or less.',(s,f)=>f.R<300&&s.m<=35]]});

const coupLab=kit([['d',0,300,262,'Distance of the two masses',unit(' mm'),20],['N',300,3000,312,'Speed',unit(' rev/min'),300],['c',0,100,362,'Second pair of weights',unit('%'),10]],{
 title:'Balanced at rest, shaking in motion',hint:'Move the masses apart. Then add the second pair.',H:388,start:{d:60,N:1500,c:0},demo:u=>({d:snap(300*wave(u),20),N:2400,c:0}),
 facts:({d,N,c})=>{const F=.05*.1*rps(N)**2;return {F,M:F*d/1000*(1-c/100),B:F*d/400*(1-c/100)}},
 pic(s,W,f){const x0=40,k=(W-80)/400,cy=100,x1=x0+200*k-s.d*k/2,x2=x0+200*k+s.d*k/2,L=clamp(f.F*.06,6,30),b=clamp(f.B*.11,0,46);let o=rect(x0+34*k,cy-34,332*k,68,BLUE,.18,INK)+line(x0-14,cy,W-x0+14,cy,INK,5)+rect(x1-6,cy-46,12,12,WARM,.95)+rect(x2-6,cy+34,12,12,WARM,.95)+arrow(x1,cy-48,x1,cy-50-L,WARM,3)+arrow(x2,cy+48,x2,cy+50+L,WARM,3);if(s.c>0){const h=4+8*s.c/100;o+=rect(x1-h/2,cy+34,h,h,INK,.8)+rect(x2-h/2,cy-34-h,h,h,INK,.8)}
  o+=ground([x0-8,cy+8])+ground([W-x0+8,cy+8])+vec(x0-8,cy-8,0,b,BLUE)+vec(W-x0+8,cy+8,0,-b,BLUE);
  return o+bar(W,214,'Force in each bearing',f.B/420,f.B>100?WARM:BLUE,num(f.B,0)+' N')},
 talk:(s,f)=>s.d===0?'Both masses are in one plane. Forces and couple are zero.':s.c>=100?'The second pair makes an equal couple the other way. Now the rotor is balanced dynamically. This took weights in two planes.':'The two pulls are equal and opposite, so the shaft stays still on rails. But they are not on one line. They tilt the shaft, and the bearings must hold it.',
 goals:[['Load the bearings with more than 250 N.',(s,f)=>f.B>250],['Remove the load at 200 mm and 2000 rev/min or more.',(s,f)=>s.d>=200&&s.N>=2000&&f.B<1]]});

const pistLab=kit([['l',2.5,8,276,'Rod/crank l/r',unit('',1),.1],['t',0,360,326,'Crank angle',unit('°'),5]],{
 title:'Two waves in one force',hint:'Turn the crank. Then change the length of the rod.',H:352,start:{l:3,t:40},demo:u=>({l:3,t:snap(360*u,5)}),
 facts:({l,t})=>({p:Math.cos(t*rad),s:Math.cos(2*t*rad)/l,top:1+1/l,F:Math.cos(t*rad)+Math.cos(2*t*rad)/l}),
 pic(s,W,f){const cx=52,cy=156,r=20,L=r*s.l*.62,A=s.t*rad,P=[cx+r*Math.sin(A),cy-r*Math.cos(A)],y=cy-r*Math.cos(A)-Math.sqrt(Math.max(0,L*L-(r*Math.sin(A))**2)),sh=0;let o=circ(cx,cy,r,'none',1,MUTED,1.2)+rod([cx,cy],P,INK,5)+rod(P,[cx,y],BLUE,4)+rect(cx-15,y-10,30,18,WARM,.6)+pin([cx,cy],4)+vec(cx+24,y,0,-f.F*24,WARM,3);
  const x0=112,w=W-132,y0=112,h=56,X=t=>x0+t/360*w;o+=line(x0,y0,x0+w,y0,INK,1.2)+line(x0,40,x0,184,INK,1.2)+pathOf(range(0,360,60).map(t=>[X(t),y0-h*Math.cos(t*rad)]),BLUE,1.8)+pathOf(range(0,360,90).map(t=>[X(t),y0-h*Math.cos(2*t*rad)/s.l]),INK,1.8,dash)+pathOf(range(0,360,90).map(t=>[X(t),y0-h*(Math.cos(t*rad)+Math.cos(2*t*rad)/s.l)]),WARM,3)+dot(X(s.t),y0-h*f.F,WARM)+text(x0+w,22,'primary: blue, secondary: dashed','end',INK);
  return o+text(x0+w,186,'sum: orange','end',WARM)+bar(W,226,'Largest force',f.top/1.5,WARM,num(f.top,2)+' · m·r·ω²')},
 talk:(s,f)=>`At the top, both waves add up: 1 + 1/${num(s.l,1)}. At the bottom, they work against each other: 1 − 1/${num(s.l,1)} = ${num(1-1/s.l,2)}. The dashed wave turns over twice per turn.`,
 goals:[['Keep the largest force below 1.2.',(s,f)=>f.top<1.2],['Find a place where the sum is nearly zero.',(s,f)=>Math.abs(f.F)<.05]]});

// torque with p pushes per turn, each a half sine over half a turn, mean 1
const push=(p,x)=>{let T=0;for(let i=0;i<p;i++){const y=((x-i/p)%1+1)%1;if(y<.5)T+=Math.PI/p*Math.sin(P2*y)}return T};
const swing=p=>{const K=240,e=[0];for(let i=0;i<K;i++)e.push(e[i]+(push(p,(i+.5)/K)-1)/K);const hi=Math.max(...e),lo=Math.min(...e),m=e.reduce((a,b)=>a+b)/e.length;return {e:e.map(v=>v-m),D:hi-lo}};
const MS={};const swingOf=p=>MS[p]??=swing(p);
const flyLab=kit([['J',.2,5,276,'Moment of inertia',unit(' kg·m²',1),.1],['p',1,4,326,'Pushes per turn',unit(''),1]],{
 title:'A store for energy',hint:'Make the flywheel larger. Look at the speed.',H:352,start:{J:.5,p:1},demo:u=>({J:snap(mix(.3,4,wave(u)),.1),p:1}),
 // 600 J of work per turn at 60 rad/s mean speed
 facts:({J,p})=>{const S=swingOf(p),dE=600*S.D;return {S,dE,C:dE/(J*3600)}},
 pic(s,W,f){const x0=26,w=W-46,X=x=>x0+x/2*w,y1=94,h1=20;const xs=range(0,2,120),T=xs.map(x=>[X(x),y1-h1*push(s.p,x)]),ym=y1-h1;let o=area([[X(0),ym],...T,[X(2),ym]],WARM,.35)+pathOf(T,WARM,2.6)+line(x0,ym,x0+w,ym,INK,1.4,dash)+line(x0,y1,x0+w,y1,INK,1)+text(x0+w,18,'torque: pushes (orange), load (dashed)','end',WARM);
  const y2=160,E=f.S.e,sp=xs.map(x=>[X(x),y2-clamp(600*E[Math.round((x%1)*240)]/(s.J*3600)*160,-34,34)]);o+=line(x0,y2,x0+w,y2,MUTED,1.2,dash)+pathOf(sp,BLUE,3)+text(x0+w,122,'speed','end',BLUE);
  return o+bar(W,232,'Swing of the speed',f.C/.3,f.C>.03?WARM:BLUE,num(f.C*100,1)+'% of the mean')},
 talk:(s,f)=>`In one swing, ${num(f.dE,0)} J go into the wheel and out again. `+(f.C>.03?'A larger wheel changes its speed less for the same energy.':'The speed is now nearly even.')+' More pushes per turn make the swing itself smaller.',
 goals:[['Get below 4% with one push per turn.',(s,f)=>s.p===1&&f.C<.04],['Get below 4% with 1 kg·m² or less.',(s,f)=>s.J<=1&&f.C<.04]]});

const partLab=kit([['c',0,100,264,'Balanced part of the piston',unit('%'),5],['t',0,360,314,'Crank angle',unit('°'),5]],{
 title:'You can only turn the shaking around',hint:'Change the counterweight.',H:340,start:{c:0,t:30},demo:u=>({c:snap(100*wave(u/1),5),t:snap(720*u%360,5)}),
 facts:({c,t})=>({y:(1-c/100)*Math.cos(t*rad),x:-c/100*Math.sin(t*rad),max:Math.max(c/100,1-c/100)}),
 pic(s,W,f){const cx=70,cy=128,r=24,A=s.t*rad,P=[cx+r*Math.sin(A),cy-r*Math.cos(A)],y=cy-r*Math.cos(A)-Math.sqrt(66*66-(r*Math.sin(A))**2),q=8+16*s.c/100;let o=rect(cx-20,20,4,62,MUTED,.8)+rect(cx+16,20,4,62,MUTED,.8)+area(range(-50,50,12).map(a=>[cx-(r+q)*Math.sin(A+a*rad),cy+(r+q)*Math.cos(A+a*rad)]).concat([[cx,cy]]),INK,.45)+rod([cx,cy],P,INK,6)+rod(P,[cx,y],BLUE,4)+rect(cx-15,y-10,30,18,WARM,.6)+pin([cx,cy],4);
  const X=W*.7,Y=104,k=62;o+=line(X-74,Y,X+74,Y,MUTED,1,dash)+line(X,Y-76,X,Y+76,MUTED,1,dash)+pathOf(range(0,360,72).map(t=>[X-s.c/100*Math.sin(t*rad)*k,Y-(1-s.c/100)*Math.cos(t*rad)*k]),BLUE,2.4)+vec(X,Y,f.x*k,-f.y*k,WARM,3.4)+text(X,18,'force on the frame','middle',WARM);
  return o+bar(W,218,'Largest force',f.max,WARM,num(f.max*100,0)+'% of m·r·ω²')},
 talk:s=>s.c===0?'Without a counterweight, the frame shakes only up and down, with full force.':s.c===100?'Now the frame shakes only from side to side, again with full force. Nothing is won.':s.c===50?'The best case: a force of constant size, half as large, that turns against the crank.':'The arrow runs along an ellipse. What is taken away in height comes back in width.',
 goals:[['Make the largest force as small as possible.',(s,f)=>f.max<=.5],['Shake the frame only from side to side.',s=>s.c===100]]});

export const ENG=[['1',[0]],['2 in line, 180°',[0,180]],['3 in line',[0,120,240]],['4 in line',[0,180,180,0]],['6 in line',[0,120,240,240,120,0]]];
const engLab=kit([['e',0,4,276,'Cylinders',v=>ENG[v][0],1],['t',0,360,326,'Crank angle',unit('°'),5]],{
 title:'Let the pistons help each other',hint:'Add cylinders. Watch both sums.',H:352,start:{e:0,t:30},demo:u=>({e:Math.floor(u*4.99),t:snap(u*1800%360,5)}),
 facts:({e,t})=>{const c=ENG[e][1],S=k=>Math.hypot(c.reduce((a,p)=>a+Math.cos(k*p*rad),0),c.reduce((a,p)=>a+Math.sin(k*p*rad),0));return {p:S(1),s:S(2)}},
 pic(s,W,f){const c=ENG[s.e][1],k=(W-60)/6,x0=W/2-(c.length-1)*k/2;let o='';c.forEach((p,i)=>{const x=x0+i*k,A=(s.t+p)*rad,F=Math.cos(A)+Math.cos(2*A)/3.5,y=78-22*Math.cos(A);o+=rect(x-15,30,3,76,MUTED,.8)+rect(x+12,30,3,76,MUTED,.8)+rect(x-12,y-8,24,16,WARM,.55)+rod([x,y+4],[x,136-22*Math.cos(A)],BLUE,3)+rod([x,136],[x,136-22*Math.cos(A)],INK,6)+vec(x,y-9,0,-F*18,WARM,2.6)});o+=line(x0-24,136,x0+(c.length-1)*k+24,136,INK,4);
  return o+bar(W,198,'Sum of the primary forces',f.p/2,BLUE,num(f.p,0)+' · m·r·ω²')+bar(W,234,'Sum of the secondary forces',f.s/4,INK,num(f.s,0)+' · m·r·ω²·r/l')},
 talk:s=>['One piston shakes the frame with everything it has.','One goes up while the other goes down. But at twice the speed, both swing together.','The three arrows close, also at twice the angle. A couple along the engine is left.','The primary forces cancel. At twice the angle, 0° and 360° are the same: all four add up.','Two mirrored halves of three. Forces and couples are zero. This engine is known for its smooth run.'][s.e],
 goals:[['Find an engine with no primary, but a large secondary force of 4.',(s,f)=>f.p<.01&&f.s>3.9],['Find the engine with neither forces nor couples.',s=>s.e===4]]});

const sizeLab=kit([['N',100,1500,254,'Speed of the shaft',unit(' rev/min'),50],['C',1,10,304,'Allowed swing of the speed',unit('%'),1],['D',.3,1.5,354,'Diameter of the rim',unit(' m',1),.1]],{
 title:'How heavy must the flywheel be?',hint:'It must store a swing of 800 J.',H:380,start:{N:200,C:2,D:.6},demo:u=>({N:snap(mix(150,1200,wave(u)),50),C:2,D:.8}),
 facts:({N,C,D})=>{const J=800/(rps(N)**2*C/100);return {J,m:4*J/D/D,v:rps(N)*D/2}},
 pic(s,W,f){const cx=W*.34,cy=100,R=s.D*56,t=clamp(1.6*Math.sqrt(f.m)/s.D*.6,2,R*.55);let o=`<path d="M${n(cx-R)} ${cy}a${n(R)} ${n(R)} 0 1 0 ${n(2*R)} 0a${n(R)} ${n(R)} 0 1 0 ${n(-2*R)} 0zM${n(cx-R+t)} ${cy}a${n(R-t)} ${n(R-t)} 0 1 1 ${n(2*(R-t))} 0a${n(R-t)} ${n(R-t)} 0 1 1 ${n(-2*(R-t))} 0z" fill="${WARM}" fill-opacity=".5" stroke="${INK}" fill-rule="evenodd"/>`+[0,60,120].map(a=>line(cx-(R-t)*Math.cos(a*rad),cy-(R-t)*Math.sin(a*rad),cx+(R-t)*Math.cos(a*rad),cy+(R-t)*Math.sin(a*rad),INK,2)).join('')+pin([cx,cy],5);
  return o+text(W-14,40,'J = ΔE/(ω²·C)','end',INK)+text(W-14,62,`= ${num(f.J,f.J<10?1:0)} kg·m²`,'end',WARM)+text(W-14,100,`rim: ${num(f.v,0)} m/s`,'end',BLUE)+bar(W,208,'Mass of the rim',f.m/800,f.m>200?WARM:BLUE,num(f.m,0)+' kg')},
 talk:(s,f)=>'Twice the speed: a quarter of the inertia. Twice the diameter: a quarter of the mass. Half the allowed swing: twice the mass.',
 goals:[['Get below 50 kg at 300 rev/min or less.',(s,f)=>s.N<=300&&f.m<50],['Hold the swing at 1% or less with 20 kg or less.',(s,f)=>s.C<=1&&f.m<=20]]});

const planeLab=kit([['z',-300,900,262,'Place of the unbalance',unit(' mm'),20],['L',200,800,312,'Distance of the planes A and B',unit(' mm'),20]],{
 title:'Two planes, two weights',hint:'Move the orange mass along the shaft.',H:338,start:{z:200,L:600},demo:u=>({z:snap(mix(-200,800,wave(u)),20),L:500}),
 facts:({z,L})=>({b:15*z/L,a:15-15*z/L}),
 pic(s,W,f){const X=z=>24+(z+300)/1200*(W-48),cy=98,k=2.1,cl=v=>clamp(v*k,-78,78);let o=line(14,cy,W-14,cy,INK,6)+line(X(0),cy-34,X(0),cy+34,BLUE,5)+line(X(s.L),cy-34,X(s.L),cy+34,BLUE,5)+vec(X(s.z),cy,0,-15*k,WARM,4)+dot(X(s.z),cy,WARM,6)+vec(X(0),cy,0,cl(f.a),BLUE,3.4)+vec(X(s.L),cy,0,cl(f.b),BLUE,3.4)+text(X(0)-8,cy+52,'A','end',BLUE)+text(X(s.L)+8,cy+52,'B','start',BLUE)+text(X(s.z),cy-44,'15 g·m','middle',WARM);
  return o+text(14,196,`weight in A: ${num(Math.abs(f.a),1)} g·m`,'start',BLUE)+text(W-14,196,`in B: ${num(Math.abs(f.b),1)} g·m`,'end',BLUE)+text(14,216,f.a<-.01?'A: on the side of the mass':'A: opposite side','start',f.a<-.01?WARM:MUTED)+text(W-14,216,f.b<-.01?'B: on the side of the mass':'B: opposite side','end',f.b<-.01?WARM:MUTED)},
 talk:(s,f)=>f.a<-.01||f.b<-.01?'The mass sits outside of the planes. One weight must now be larger than the unbalance, and the other one pulls on its side.':'Like a load on a beam: the nearer plane takes the larger share. Moments about A give B: 15·z/L.',
 goals:[['Give both planes the same weight.',(s,f)=>Math.abs(f.a-f.b)<.3],['Make a weight of 30 g·m or more necessary.',(s,f)=>Math.max(Math.abs(f.a),Math.abs(f.b))>=30]]});

const sumLab=kit([['a',20,100,266,'First area',unit(' J'),5],['b',20,120,316,'Second area',v=>`−${v} J`,5],['c',10,100,366,'Third area',unit(' J'),5]],{
 title:'Add the areas one after the other',hint:'Change the areas and watch the energy below.',H:392,start:{a:50,b:40,c:70},demo:u=>({a:50,b:80,c:snap(mix(20,100,wave(u)),5)}),
 facts:({a,b,c})=>{const E=[0,a,a-b,a-b+c,a-b+c-40,a-b+c+20,0];return {E,d:-(a-b+c+20),D:Math.max(...E)-Math.min(...E)}},
 pic(s,W,f){const x0=22,w=W-44,q=w/6,A=[s.a,-s.b,s.c,-40,60,f.d],y1=62,y2=164,k=.42;let o=line(x0,y1,x0+w,y1,INK,1.3,dash);A.forEach((v,i)=>{const p=range(0,1,16).map(x=>[x0+(i+x)*q,y1-v*k*Math.sin(Math.PI*x)]);o+=area(p,v>0?WARM:BLUE,.4,INK)+text(x0+(i+.5)*q,y1+(v>0?-1:1)*Math.max(4,Math.abs(v)*k*.4)+(v>0?6:5),(v>0?'+':'−')+Math.abs(v),'middle',INK)});
  const e=[];let acc=0;A.forEach((v,i)=>range(0,1,12).forEach(x=>{e.push([x0+(i+x)*q,y2-.28*(acc+v*(1-Math.cos(Math.PI*x))/2)])})===undefined&&(acc+=v));const hi=Math.max(...f.E),lo=Math.min(...f.E);o+=line(x0,y2,x0+w,y2,MUTED,1,dash)+pathOf(e,INK,2.8)+line(x0,y2-.28*hi,x0+w,y2-.28*hi,WARM,1)+line(x0,y2-.28*lo,x0+w,y2-.28*lo,WARM,1);
  return o+bar(W,224,'Largest swing ΔE',f.D/220,WARM,`${hi} − (${lo<0?'−'+-lo:lo}) = ${f.D} J`)},
 talk:(s,f)=>`Energies at the crossings: ${f.E.map(v=>v<0?'−'+-v:v).join(', ')}. The last area must be ${f.d<0?'−'+-f.d:f.d} J, as the sum over a cycle is zero. The largest single area is ${Math.max(s.a,s.b,s.c,60,Math.abs(f.d))} J.`,
 goals:[['Find a cycle where ΔE is larger than each single area.',(s,f)=>f.D>Math.max(s.a,s.b,s.c,60,Math.abs(f.d))],['Get ΔE = 60 J.',(s,f)=>f.D===60]]});

const MAT=[['cast iron',7200,40],['steel',7850,200],['aluminium',2700,120]];
const rimLab=kit([['k',0,2,264,'Rim made of',v=>MAT[v][0],1],['D',.2,3,314,'Diameter',unit(' m',1),.1],['N',100,6000,364,'Speed',unit(' rev/min'),100]],{
 title:'A rim pulls itself apart',hint:'Raise the speed.',H:390,start:{k:0,D:1,N:600},demo:u=>({k:0,D:1,N:snap(mix(300,1800,wave(u)),100)}),
 facts:({k,D,N})=>{const v=rps(N)*D/2,m=MAT[k];return {v,s:m[1]*v*v/1e6,q:m[1]*v*v/1e6/m[2],E:v*v/2}},
 pic(s,W,f){const cx=W*.3,cy=102,R=34+12*s.D,b=f.q>1,g=clamp(f.q,0,1);let o='';for(const i of range(0,5,5)){const a=(i*60+15)*rad,d=b?12:0,p=range(-28,28,10).map(t=>[cx+d*Math.cos(a)+R*Math.cos(a+t*rad),cy+d*Math.sin(a)+R*Math.sin(a+t*rad)]);o+=pathOf(b?p:range(-31,31,10).map(t=>[cx+R*Math.cos(a+t*rad),cy+R*Math.sin(a+t*rad)]),b?WARM:BLUE,9)+vec(cx+(R+8+d)*Math.cos(a),cy+(R+8+d)*Math.sin(a),20*g*Math.cos(a),20*g*Math.sin(a),WARM,2.6)}o+=pin([cx,cy],5);
  return o+text(W-14,46,`${num(f.v,0)} m/s`,'end',BLUE)+text(W-14,70,`${num(f.E/1000,1)} kJ per kg`,'end',INK)+bar(W,218,'Stress ρ·v²',f.q,b?WARM:BLUE,`${num(f.s,0)} of ${MAT[s.k][2]} N/mm²`)},
 talk:(s,f)=>f.q>1?'Too fast. Each piece wants to fly straight on, and the rim cannot hold it.':'The stress only knows the density and the speed of the rim. A thicker rim is not stronger: it pulls more, too.',
 goals:[['Store more than 5 kJ per kg without breaking.',(s,f)=>f.E>5000&&f.q<=1],['Break a rim of steel.',(s,f)=>s.k===1&&f.q>1]]});

const govLab=kit([['N',30,300,266,'Speed',unit(' rev/min'),5],['M',0,20,316,'Weight on the sleeve',unit(' kg'),1]],{
 title:'Balls that watch the speed',hint:'Raise the speed. Then load the sleeve.',H:342,start:{N:50,M:0},demo:u=>({N:snap(mix(50,260,wave(u)),5),M:10}),
 // two balls of 2 kg each, all arms 300 mm
 facts:({N,M})=>{const h=(2+M)/2*9.81/rps(N)**2*1000;return {h,c:Math.min(1,h/300),q:Math.acos(Math.min(1,h/300))*deg}},
 pic(s,W,f){const cx=W*.4,y0=28,k=.27,L=300*k,A=f.q*rad,x=L*Math.sin(A),y=L*Math.cos(A),ys=y0+2*y;let o=line(cx,y0-12,cx,214,INK,4)+rod([cx,y0],[cx-x,y0+y],BLUE,4)+rod([cx,y0],[cx+x,y0+y],BLUE,4)+rod([cx-x,y0+y],[cx,ys],BLUE,3)+rod([cx+x,y0+y],[cx,ys],BLUE,3)+rect(cx-12-s.M*.5,ys-4-s.M*.4,24+s.M,8+s.M*.8,INK,.55)+dot(cx-x,y0+y,WARM,9)+dot(cx+x,y0+y,WARM,9)+pin([cx,y0],3);const xr=W-60;o+=line(xr,y0,xr,y0+y,INK,1.4)+line(xr-5,y0,xr+5,y0,INK,1.4)+line(xr-5,y0+y,xr+5,y0+y,INK,1.4)+text(xr+44,y0+y+18,`h = ${num(f.c*300,0)} mm`,'end',INK);
  return o+text(W-14,212,f.c>=1?'hanging down':`sleeve up by ${num(2*300*(1-f.c),0)} mm`,'end',WARM)},
 talk:(s,f)=>f.c>=1?'Too slow: gravity wins, and the balls hang down.':f.h<60?'The arms are almost level. A change of speed now moves the sleeve very little: the governor is nearly blind.':'h = (m + M)/m · g/ω². A small change of speed moves the sleeve, and the sleeve moves the valve.',
 goals:[['Lift the sleeve by 270 to 330 mm without a load.',(s,f)=>s.M===0&&Math.abs(600*(1-f.c)-300)<=30],['Lift the sleeve by 200 mm or more with a load of 10 kg or more.',(s,f)=>s.M>=10&&600*(1-f.c)>=200]]});

const gyroLab=kit([['N',-3000,3000,266,'Spin of the rotor',v=>(v<0?'−':'')+Math.abs(v)+' rev/min',300],['w',-10,10,316,'Ship turns by',v=>(v<0?'−':'')+Math.abs(v)+'°/s',1]],{
 title:'A rotor that does not want to turn',hint:'Change the spin and the turn of the ship. Seen from the side, the bow is on the right.',H:342,start:{N:3000,w:0},demo:u=>({N:3000,w:Math.round(9*Math.sin(u*6.28))}),
 // spin arrow to the bow (+x), turn arrow up (+z): dL/dt = Ω×L = +y (away from the viewer at the port side)... moment on the ship = −Ω×L
 facts:({N,w})=>({M:-100*rps(N)*w*rad/1000}),
 pic(s,W,f){const cx=W/2,cy=110,a=clamp(f.M*4.2,-14,14);let o=`<g transform="rotate(${n(a)} ${n(cx)} ${cy})">`+area([[36,cy+8],[W-24,cy-4],[W-60,cy+44],[58,cy+44]],BLUE,.25,INK)+rect(cx-60,cy+12,120,20,MUTED,.35)+line(cx-50,cy+22,cx+50,cy+22,INK,3)+`<ellipse cx="${n(cx)}" cy="${cy+22}" rx="6" ry="17" fill="${WARM}" stroke="${INK}"/>`+vec(cx,cy+22,s.N/3000*70,0,WARM,3.4)+`</g>`;o+=vec(cx,cy-14,0,-s.w*6,INK,3.4)+(s.w?text(cx+10,cy-20-Math.max(0,s.w*6)+14,'turn of the ship','start',INK):'')+line(16,170,W-16,170,MUTED,1.4,dash)+text(16,24,'orange: arrow of the spin','start',WARM);
  return o+bar(W,204+4,'Moment on the ship',Math.abs(f.M)/5.5,WARM,num(Math.abs(f.M),1)+' kN·m')},
 talk:(s,f)=>Math.abs(f.M)<.01?'No turn or no spin: no moment.':(f.M>0?'The bow goes down, the stern goes up.':'The bow goes up, the stern goes down.')+' The ship turns to the '+(s.w>0?'left':'right')+', and the rotor pushes at a right angle to this. M = J·ω·Ω.',
 goals:[['Push the bow down.',(s,f)=>f.M>1],['Keep the turn, but bring the moment below 1 kN·m at 5°/s or more.',(s,f)=>Math.abs(s.w)>=5&&Math.abs(s.N)>=300&&Math.abs(f.M)<1]]});

const trialLab=kit([['m',0,20,262,'Weight on the rotor',unit(' g'),1],['a',0,350,312,'at the angle',unit('°'),10]],{
 title:'Balance a fan on site',hint:'Try a weight. See how the arrow of the shaking changes.',H:338,start:{m:0,a:0},demo:u=>({m:Math.round(12*Math.min(1,u*2)),a:snap(mix(0,250,Math.max(0,u*2-1)),10)}),
 // unknown machine: start 6 mm/s at 40°; 1 g gives 0.5 mm/s, 30° behind the weight
 facts:({m,a})=>{const x=6*Math.cos(40*rad)+.5*m*Math.cos((a-30)*rad),y=6*Math.sin(40*rad)+.5*m*Math.sin((a-30)*rad);return {x,y,v:Math.hypot(x,y)}},
 pic(s,W,f){const cx=66,cy=106,A=s.a*rad;let o=circ(cx,cy,46,MUTED,.25)+range(0,300,5).map(a=>line(cx,cy,cx+40*Math.cos(a*rad),cy-40*Math.sin(a*rad),BLUE,4)).join('')+pin([cx,cy],5)+(s.m?dot(cx+46*Math.cos(A),cy-46*Math.sin(A),WARM,3+s.m*.35):'')+text(cx,176,'the fan','middle',MUTED);const X=W*.68,Y=112,k=8.4,p=[X+6*Math.cos(40*rad)*k,Y-6*Math.sin(40*rad)*k],e=[X+f.x*k,Y-f.y*k];o+=circ(X,Y,k*6,'none',1,MUTED,1)+circ(X,Y,k*1,BLUE,.25,BLUE,1)+arrow(X,Y,...p,INK,2.4)+(s.m?arrow(...p,...e,WARM,2.8):'')+vec(X,Y,f.x*k,-f.y*k,BLUE,3.4)+text(W-12,24,'black: at first','end',INK)+text(W-12,42,'orange: effect','end',WARM);
  return o+bar(W,214,'Shaking now (blue)',f.v/12,f.v<1?BLUE:WARM,num(f.v,1)+' mm/s')},
 talk:(s,f)=>s.m===0?'First run: 6 mm/s at 40°. Now add a trial weight.':f.v<1?'The effect of the weight is just the opposite of the first arrow. Done, without knowing where the dirt sits.':'The orange arrow is the effect of your weight. It grows with the mass and turns with the angle. Make it end in the small circle.',
 goals:[['Bring the shaking below 1 mm/s.',(s,f)=>f.v<1],['Make it worse than 10 mm/s.',(s,f)=>f.v>10]]});

export const FORM=[['thin ring',.5],['flat disc',.6],['best disc',1]],STO=[['steel',7850,600],['aluminium',2700,300],['titanium',4430,700],['carbon fibre',1600,1500]];
const storeLab=kit([['k',0,2,256,'Shape',v=>FORM[v][0],1],['s',0,3,306,'Material',v=>STO[v][0],1],['q',10,100,356,'Part of the allowed stress',unit('%'),5]],{
 title:'Energy in one kilogram',hint:'Change shape and material.',H:382,start:{k:0,s:0,q:50},demo:u=>({k:Math.floor(u*2.99),s:0,q:50}),
 facts:({k,s,q})=>({e:FORM[k][1]*STO[s][2]*1e6*q/100/STO[s][1]/3600}),
 pic(s,W,f){const cx=W*.4,cy=88,P=[[[-90,-14],[-70,-14],[-70,14],[-90,14]],[[-90,-9],[90,-9],[90,9],[-90,9]],[...range(-90,90,20).map(x=>[x,-(4+32*Math.exp(-((x/42)**2)))]),...range(90,-90,20).map(x=>[x,4+32*Math.exp(-((x/42)**2))])]][s.k],M=p=>area(p.map(([x,y])=>[cx+x,cy+y]),WARM,.5,INK);let o=line(cx,24,cx,152,MUTED,1.2,dash)+M(P)+(s.k===0?M(P.map(([x,y])=>[-x,y]))+line(cx-70,cy,cx+70,cy,INK,2):'')+text(W-14,24,'cut through the wheel','end',MUTED);
  return o+bar(W,190,'Energy',f.e/160,WARM,`${num(f.e,1)} Wh per kg`)},
 talk:(s,f)=>s.s===3&&s.k>0?'In reality, fibres only hold along their length. So wheels of carbon fibre are built as rings.':'E/m = K·σ/ρ, with K = '+num(FORM[s.k][1],1)+'. Light and strong wins. A battery stores about 150 to 250 Wh per kg, but it ages with each cycle.',
 goals:[['Store more than 20 Wh per kg in steel.',(s,f)=>s.s===0&&f.e>20],['Store more than 100 Wh per kg in a ring.',(s,f)=>s.k===0&&f.e>100]]});

export const spinLabs={'spin-wheel':wheelLab,'spin-disc':balLab,'spin-couple':coupLab,'spin-piston':pistLab,'spin-fly':flyLab,'spin-part':partLab,'spin-engine':engLab,'spin-size':sizeLab,'spin-planes':planeLab,'spin-areas':sumLab,'spin-rim':rimLab,'spin-gov':govLab,'spin-gyro':gyroLab,'spin-trial':trialLab,'spin-store':storeLab};
