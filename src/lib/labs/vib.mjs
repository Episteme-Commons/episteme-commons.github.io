// Figures to play with for vibrations: free swing, decay, resonance, mounts, whirling shafts, beams, two masses, absorbers and self-excited motion.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
import {ground} from './link.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180,P2=2*Math.PI;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const vec=(x,y,a,b,c,w=3)=>Math.hypot(a,b)<4?'':arrow(x,y,x+a,y+b,c,w);
const coil=(x,y0,y1,w=8,c=INK,k=7)=>pathOf([[x,y0],...range(0,2*k,2*k).map(i=>[x+(i%2?w:-w),y0+(y1-y0)*(.08+.84*i/(2*k))]),[x,y1]],c,2);
const wall=(x,y,w)=>rect(x,y,w,5,MUTED,.7);
export const gain=(r,z)=>1/Math.hypot(1-r*r,2*z*r),pass=(r,z)=>Math.hypot(1,2*z*r)*gain(r,z);

const freeLab=kit([['m',1,20,256,'Mass',unit(' kg'),1],['k',100,2000,306,'Spring',unit(' N/m'),50],['z',0,60,356,'Damping ratio ζ',v=>num(v/100,2),2]],{
 title:'Let go and watch',hint:'Change mass, spring and damping.',H:382,start:{m:5,k:500,z:6},demo:u=>({m:Math.round(mix(3,18,wave(u))),k:500,z:6}),
 facts:({m,k,z})=>{const w=Math.sqrt(k/m),q=z/100,d=w*Math.sqrt(1-q*q);return {w,d,T:P2/d,x:t=>Math.exp(-q*w*t)*(Math.cos(d*t)+q*w/d*Math.sin(d*t))}},
 pic(s,W,f){const cx=48,y=92+14*Math.min(1,s.m/20),h=16+s.m;let o=wall(cx-30,16,60)+coil(cx,21,y,9,BLUE,4+Math.round(s.k/500))+rect(cx-20,y,40,h,WARM,.6);const x0=104,w=W-124,y0=94,H=52;o+=line(x0,y0,x0+w,y0,INK,1.2)+line(x0,30,x0,160,INK,1.2)+pathOf(range(0,3,200).map(t=>[x0+t/3*w,y0-f.x(t)*H]),WARM,2.6);if(f.T<3)o+=line(x0+f.T/3*w,y0-H,x0+f.T/3*w,y0+8,MUTED,1,dash);o+=text(x0+w,176,'3 seconds','end',MUTED);
  return o+bar(W,212,'Swings in a second',1/f.T/4,BLUE,num(1/f.T,2)+' Hz')},
 talk:(s,f)=>s.z===0?'Without damping, it would swing for ever.':s.z>=40?'With so much damping, it hardly passes zero. The swing is slower now: ω_d = ω_n·√(1 − ζ²).':'Heavy is slow, stiff is fast. The damping changes the height of the peaks, but hardly the time between them.',
 goals:[['Make it swing once per second (±2%).',(s,f)=>Math.abs(1/f.T-1)<.02],['Reach more than 5 Hz.',(s,f)=>1/f.T>5]]});

const logLab=kit([['z',5,200,266,'Damping ratio ζ',v=>num(v/1000,3),5],['c',1,10,316,'Count the swings',unit(''),1]],{
 title:'Read the damping from the peaks',hint:'Compare the first peak with a later one.',H:342,start:{z:20,c:1},demo:u=>({z:snap(mix(10,120,wave(u)),5),c:3}),
 facts:({z,c})=>{const q=z/1000,d=P2*q/Math.sqrt(1-q*q);return {d,x:Math.exp(-c*d),y:t=>Math.exp(-d*t)*Math.cos(P2*t)}},
 pic(s,W,f){const x0=26,w=W-46,y0=106,H=74,X=t=>x0+t/10.5*w;let o=line(x0,y0,x0+w,y0,INK,1.2)+pathOf(range(0,10.5,420).map(t=>[X(t),y0-H*f.y(t)]),BLUE,2.2)+pathOf(range(0,10.5,60).map(t=>[X(t),y0-H*Math.exp(-f.d*t)]),MUTED,1.4,dash)+dot(X(0),y0-H,INK)+dot(X(s.c),y0-H*f.x,WARM)+text(W-20,24,'10 mm at the start','end',INK)+text(W-20,42,`${num(10*f.x,2)} mm after ${s.c}`,'end',WARM);
  return o+bar(W,218,'Decrement ln(x₀/xₙ)/n',f.d/1.3,WARM,num(f.d,3))},
 talk:(s,f)=>`ζ ≈ δ/2π = ${num(f.d/P2,3)}. `+(s.z<=20?'One swing changes the peak only a little. Over many swings, you can read it better.':'Each peak is smaller by the same factor: '+num(Math.exp(-f.d),2)+'.'),
 goals:[['Halve the peak in 10 swings (4.8 to 5.8 mm).',(s,f)=>s.c===10&&f.x>.48&&f.x<.58],['Lose more than 70% in one swing.',(s,f)=>s.c===1&&f.x<.3]]});

const curve=(W,fn,s,f,top,name,col,extra='')=>{const x0=112,w=W-132,y0=172,H=136,X=r=>x0+r/3*w,Y=v=>y0-Math.min(v,top*1.02)/top*H;return {X,Y,o:box(x0,y0,w,H)+line(x0,Y(1),x0+w,Y(1),MUTED,1,dash)+pathOf(range(0,3,150).map(r=>[X(r),Y(fn(r,s.z/100))]),col,2.8)+extra+dot(X(s.r),Y(f),WARM)+text(x0+w,y0+15,'speed r','end',MUTED)+text(x0+w,26,name,'end',col)+text(x0-6,Y(1)+5,'1','end',MUTED)}};
const forceLab=kit([['r',0,3,266,'Speed r = ω/ωₙ',unit('',2),.05],['z',2,60,316,'Damping ζ',v=>num(v/100,2),2]],{
 title:'Drive it through resonance',hint:'Raise the speed slowly.',H:342,start:{r:.2,z:10},demo:u=>({r:snap(mix(.2,2.6,wave(u)),.05),z:10}),
 facts:({r,z})=>({M:gain(r,z/100),ph:Math.atan2(2*z/100*r,1-r*r)/rad}),
 pic(s,W,f){const a=clamp(f.M*7,1,44),y=74,cx=48;let o=wall(cx-30,176,60)+coil(cx-10,y+34,176,7,BLUE,6)+line(cx+14,y+34,cx+14,130,INK,2)+rect(cx+8,120,12,24,INK,.4)+line(cx+14,144,cx+14,176,INK,2)+rect(cx-24,y,48,34,WARM,.55)+line(cx-34,y+17-a,cx-34,y+17+a,WARM,3)+line(cx-40,y+17-a,cx-28,y+17-a,WARM,3)+line(cx-40,y+17+a,cx-28,y+17+a,WARM,3);const c=curve(W,gain,s,f.M,6,'times the static way',BLUE);
  return o+c.o+bar(W,222,'Lags behind the force by',f.ph/180,INK,num(f.ph,0)+'°')},
 talk:(s,f)=>f.M>3?`Resonance: the swing is ${num(f.M,1)} times the static way. Only the damping limits it.`:s.r<.6?'Slow: the machine follows the force. The spring decides.':s.r>1.6?'Fast: the mass is too lazy to follow. It moves against the force, only a little.':'Near resonance. Here, damping helps most.',
 goals:[['Reach a factor of 10 or more.',(s,f)=>f.M>=10],['Stay below 1.5 for this and every speed.',(s,f)=>s.z>=36&&s.r>.7&&s.r<1.1&&f.M<1.5]]});

const floorLab=kit([['r',0,3,266,'Speed r = ω/ωₙ',unit('',2),.05],['z',2,60,316,'Damping ζ',v=>num(v/100,2),2]],{
 title:'What reaches the floor?',hint:'Find where the springs start to help.',H:342,start:{r:.5,z:10},demo:u=>({r:2.4,z:snap(mix(4,58,wave(u)),2)}),
 facts:({r,z})=>({T:pass(r,z/100)}),
 pic(s,W,f){const cx=48,y=66,L=clamp(f.T*16,3,40);let o=rect(cx-34,150,68,8,MUTED,.7)+coil(cx-12,y+34,150,7,BLUE,6)+line(cx+14,y+34,cx+14,114,INK,2)+rect(cx+8,106,12,22,INK,.4)+line(cx+14,128,cx+14,150,INK,2)+rect(cx-24,y,48,34,WARM,.55)+arrow(cx,y-22,cx,y-4,INK,3)+arrow(cx,160,cx,160+L*.8,WARM,3.4)+text(cx,34,'force','middle',INK);const c=curve(W,pass,s,f.T,6,'part that reaches the floor',WARM);
  return o+c.o+line(c.X(Math.SQRT2),40,c.X(Math.SQRT2),172,BLUE,1.2,dash)+text(c.X(Math.SQRT2)+4,60,'√2','start',BLUE)+bar(W,216+6,'Force on the floor',f.T/3,f.T>1?WARM:BLUE,num(f.T*100,0)+'%')},
 talk:(s,f)=>s.r<1.4?'Below √2, the springs make it worse than no springs at all. The machine must run faster, or the springs must be softer.':'Above √2, the springs help. But here, more damping makes it worse: the damper is a second path for the force.',
 goals:[['Let less than 15% reach the floor.',(s,f)=>f.T<.15],['Find the point where the damping does not matter.',s=>Math.abs(s.r-Math.SQRT2)<.04]]});

const shaftLab=kit([['v',0,300,266,'Speed',unit(' rad/s'),5],['d',.2,3,316,'Sag under the weight',unit(' mm',1),.1]],{
 title:'A shaft that bends out',hint:'Raise the speed. The black dot is the centre of mass.',H:342,start:{v:40,d:1},demo:u=>({v:snap(mix(30,220,wave(u)),5),d:1}),
 facts:({v,d})=>{const c=Math.sqrt(9810/d),r=v/c;return {c,r,q:r*r*gain(r,.04)}},
 pic(s,W,f){const x0=26,x1=W-26,m=W/2,cy=106,b=clamp(f.q*9,0,58)*1,up=f.r<1?1:-1;let o=line(x0-12,cy,x1+12,cy,MUTED,1.2,dash)+pathOf(range(0,1,40).map(t=>[mix(x0,x1,t),cy-b*Math.sin(Math.PI*t)]),INK,5)+pathOf(range(0,1,40).map(t=>[mix(x0,x1,t),cy+b*Math.sin(Math.PI*t)]),MUTED,1.4,dash)+rect(m-9,cy-b-38,18,76,WARM,.55)+dot(m,cy-b-up*10,INK,4.5)+ground([x0,cy+6])+ground([x1,cy+6]);
  return o+text(W-14,24,`critical: ${num(f.c,0)} rad/s`,'end',BLUE)+bar(W,216,'Shaft bends out by',f.q/12,f.q>4?WARM:BLUE,num(f.q,1)+' times e')},
 talk:(s,f)=>f.r<.8?'The heavy side points outwards. The shaft bends out a little, and the force grows.':f.r<1.25?'The critical speed! Bending makes force, and force makes bending. Do not stay here.':'Above the critical speed, the disc turns about its centre of mass. The heavy side points inwards, and the shaft runs quietly.',
 goals:[['Bend the shaft by more than 8 e.',(s,f)=>f.q>8],['Run at 200 rad/s or more, with less than 1.5 e.',(s,f)=>s.v>=200&&f.q<1.5]]});

const sprLab=kit([['a',1,20,256,'Spring 1',unit(' N/mm'),1],['b',1,20,306,'Spring 2',unit(' N/mm'),1],['w',0,1,356,'Arrangement',v=>v?'in a row':'side by side',1]],{
 title:'Two springs, two ways',hint:'Change the arrangement.',H:382,start:{a:4,b:8,w:0},demo:u=>({a:4,b:Math.round(mix(2,18,wave(u))),w:u>.5?1:0}),
 facts:({a,b,w})=>{const k=w?a*b/(a+b):a+b;return {k,d:98.1/k,f:Math.sqrt(k*1000/10)/P2}},
 pic(s,W,f){const cx=W*.32,y=clamp(70+f.d*.9,76,142),t=k=>1.4+k*.12;let o=wall(cx-46,14,92);const co=(x,a,b,k)=>coil(x,a,b,9,k===s.a?BLUE:INK,5);if(s.w){const q=19+(y-19)*(f.k?1/s.a/(1/s.a+1/s.b):.5);o+=coil(cx,19,q,9,BLUE,4)+coil(cx,q,y,9,INK,4)+text(cx+18,(19+q)/2+5,'1','start',BLUE)+text(cx+18,(q+y)/2+5,'2','start',INK)}else o+=coil(cx-26,19,y,9,BLUE,6)+coil(cx+26,19,y,9,INK,6)+text(cx-42,50,'1','end',BLUE)+text(cx+42,50,'2','start',INK);
  o+=rect(cx-40,y,80,28,WARM,.6)+text(cx,y+19,'10 kg','middle',INK)+text(W-14,60,`sinks ${num(f.d,1)} mm`,'end',INK)+text(W-14,84,`${num(f.f,2)} Hz`,'end',WARM);
  return o+bar(W,214,'Both together',f.k/40,WARM,num(f.k,1)+' N/mm')},
 talk:s=>s.w?'In a row, both feel the full weight, and both ways add up. The pair is softer than the softest spring.':'Side by side, both move by the same way and share the weight. The stiffnesses add up.',
 goals:[['Make a pair that is softer than 2 N/mm from springs of 3 N/mm or more.',(s,f)=>s.a>=3&&s.b>=3&&f.k<2],['Reach 10 Hz or more.',(s,f)=>f.f>=10]]});

const doorLab=kit([['z',5,250,276,'Damping ratio ζ',v=>num(v/100,2),5],['t',0,3,326,'Time',unit(' s',1),.1]],{
 title:'Close the door quickly, but softly',hint:'Change the damping. Then run the time.',H:352,start:{z:20,t:.4},demo:u=>({z:[20,100,220][Math.floor(u*2.99)],t:snap(u*3%1*3,.1)}),
 facts:({z,t})=>{const q=z/100,w=4,x=t=>{if(Math.abs(q-1)<1e-6)return Math.exp(-w*t)*(1+w*t);if(q<1){const d=w*Math.sqrt(1-q*q);return Math.exp(-q*w*t)*(Math.cos(d*t)+q*w/d*Math.sin(d*t))}const g=Math.sqrt(q*q-1),a=-w*(q-g),b=-w*(q+g);return (a*Math.exp(b*t)-b*Math.exp(a*t))/(a-b)};let e=0;for(const t of range(0,6,600))if(Math.abs(x(t))>.05)e=t;return {x,y:x(t),e}},
 pic(s,W,f){const px=30,py=136,A=f.y*80*rad,L=84;let o=line(px,py,px+L+10,py,MUTED,2,dash)+line(px,py,px+L*Math.cos(A),py-L*Math.sin(A),WARM,7)+dot(px,py,INK,5)+text(px,162,'door from above','start',MUTED);const x0=150,w=W-170,y0=118,H=76;o+=line(x0,y0,x0+w,y0,INK,1.2)+line(x0,30,x0,176,INK,1.2)+pathOf(range(0,3,120).map(t=>[x0+t/3*w,y0-H*f.x(t)]),BLUE,2.8)+dot(x0+s.t/3*w,y0-H*f.y,WARM)+text(x0+w,24,'angle over 3 s','end',BLUE);
  return o+bar(W,226,'Closed (within 5%) after',f.e/4,f.e>1.5?WARM:BLUE,num(f.e,1)+' s')},
 talk:(s,f)=>s.z<65?'Too little damping: the door swings past the frame and comes back.':s.z>130?'Too much damping: the oil lets the door only creep.':'Near ζ = 1: the door closes fast and does not swing through.',
 goals:[['Close it in 1.3 s or less.',(s,f)=>f.e<=1.3],['Let it creep: 3 s or more, without swinging.',(s,f)=>s.z>100&&f.e>=3]]});

const phaseLab=kit([['r',.1,2.5,266,'Speed r = ω/ωₙ',unit('',2),.05],['z',5,60,316,'Damping ζ',v=>num(v/100,2),5]],{
 title:'Who holds the force?',hint:'Change the speed. The four arrows always close.',H:342,start:{r:.4,z:15},demo:u=>({r:snap(mix(.3,2.2,u),.05),z:20}),
 facts:({r,z})=>{const M=gain(r,z/100);return {k:M,c:2*z/100*r*M,m:r*r*M}},
 pic(s,W,f){const big=Math.max(f.k,f.m,f.c,1),g=Math.min(150/Math.max(f.k,f.m,1.2),96/Math.max(f.c,.4)),x=W/2-g*Math.max(f.k,f.m)/2+Math.max(0,(f.m-f.k)*g),y=134,A=[x,y],B=[x+f.k*g,y],C=[B[0],y-f.c*g],D=[C[0]-f.m*g,C[1]];let o=arrow(...A,...B,BLUE,3.4)+(f.c*g>4?arrow(...B,...C,INK,3.4):'')+(f.m*g>4?arrow(...C,...D,MUTED,3.4):'')+arrow(...A,...D,WARM,4)+dot(...A,INK,3.5);o+=text(14,24,'spring','start',BLUE)+text(80,24,'damper','start',INK)+text(152,24,'mass','start',MUTED)+text(W-14,24,'driving force','end',WARM);
  return o+[['Spring',f.k,BLUE],['Damper',f.c,INK],['Mass',f.m,MUTED]].map(([t,v,c],i)=>{const w=(W-48)/3-8,x=24+i*(w+12);return text(x,176,t,'start',c)+rect(x,184,w,8,MUTED,.25)+rect(x,184,w*clamp(v/5,0,1),8,c,.95)+text(x,212,num(v,2)+' F','start',c)}).join('')},
 talk:s=>s.r<.8?'Slow: the spring carries nearly the whole force. The motion is in step.':s.r<1.2?'At resonance, spring and mass cancel each other. Only the damper is left to hold the force.':'Fast: the mass takes the force. It moves against it, half a turn behind.',
 goals:[['Let the damper hold the force alone.',(s,f)=>Math.abs(f.c-1)<.01],['Let the mass take more than 4 times what the spring takes.',(s,f)=>f.m>4*f.k]]});

const mountLab=kit([['N',300,3000,266,'Speed of the machine',unit(' rev/min'),50],['d',.2,20,316,'Sag of the mounts',unit(' mm',1),.2]],{
 title:'Choose the mounts by their sag',hint:'Make the mounts softer until they help.',H:342,start:{N:1500,d:.6},demo:u=>({N:1500,d:snap(mix(.4,14,wave(u)),.2)}),
 facts:({N,d})=>{const w=Math.sqrt(9810/d),r=N*Math.PI/30/w;return {w,r,T:1/Math.abs(r*r-1),c:w*30/Math.PI}},
 pic(s,W,f){const cx=W*.36,y=62+s.d*2.2,b=158;let o=rect(cx-86,b,172,8,MUTED,.7)+[-52,52].map(d=>coil(cx+d,y+38,b,8,BLUE,5)).join('')+rect(cx-66,y,132,38,WARM,.55)+text(cx,y+24,'100 kg','middle',INK)+text(W-12,40,`own: ${num(f.c,0)} rev/min`,'end',BLUE)+text(W-12,62,`r = ${num(f.r,2)}`,'end',INK);
  return o+bar(W,216,'Force that reaches the floor',f.T,f.T>=1?WARM:BLUE,f.T>5?'far too much':num(f.T*100,0)+'%')},
 talk:(s,f)=>f.r<Math.SQRT2?'These mounts are too stiff. They make it worse than no mounts.':'r = '+num(f.r,1)+'. A slow machine needs very soft mounts: at half the speed, four times the sag for the same result.',
 goals:[['Let 10% or less through at 1500 rev/min or less.',(s,f)=>s.N<=1500&&f.T<=.1],['Find mounts that make it at least 5 times worse.',(s,f)=>f.T>=5]]});

const BEAM=[['cantilever',3],['two supports',48],['fixed at both ends',192]];
const beamLab=kit([['w',0,2,256,'Held as',v=>BEAM[v][0],1],['L',300,2000,306,'Length',unit(' mm'),50],['m',1,50,356,'Mass',unit(' kg'),1]],{
 title:'A beam is a spring',hint:'A steel bar, 40 × 10 mm. Change its supports.',H:382,start:{w:0,L:800,m:5},demo:u=>({w:Math.floor(u*2.99),L:800,m:5}),
 // E·I = 200 GPa · 40·10³/12 mm⁴ = 666.7 N·m²
 facts:({w,L,m})=>{const k=BEAM[w][1]*2000/3/(L/1000)**3;return {k,f:Math.sqrt(k/m)/P2,d:m*9810/k}},
 pic(s,W,f){const l=60+s.L/2000*(W-110),x0=(W-l)/2,y0=78,b=clamp(f.d*1.1,1,56),q=11+Math.sqrt(s.m)*2,Y=t=>s.w===0?b*(3*t*t-t**3)/2:s.w===1?b*(t<.5?3*t-4*t**3:3*(1-t)-4*(1-t)**3):b*(t<.5?12*t*t-16*t**3:12*(1-t)**2-16*(1-t)**3),X=t=>x0+t*l,at=s.w===0?1:.5;let o=pathOf(range(0,1,40).map(t=>[X(t),y0+Y(t)]),BLUE,5);if(s.w!==1)o+=rect(x0-10,y0-26,10,52,MUTED,.8);if(s.w===2)o+=rect(x0+l,y0-26,10,52,MUTED,.8);if(s.w===1)o+=ground([x0,y0+5])+ground([x0+l,y0+5]);o+=rect(X(at)-q/2-(at===1?q/2:0),y0+Y(at)-3-q,q,q,WARM,.8);
  return o+text(14,24,`k = ${num(f.k/1000,f.k<1e4?1:0)} N/mm`,'start',BLUE)+text(W-14,24,`sinks ${num(f.d,f.d<10?1:0)} mm`,'end',INK)+bar(W,212,'Natural frequency',f.f/60,WARM,num(f.f,1)+' Hz')},
 talk:(s,f)=>'k = '+BEAM[s.w][1]+'·EI/L³. Twice the length: 8 times softer, and 2.8 times slower. Fixed ends make it 4 times stiffer than two supports.',
 goals:[['Reach 25 Hz with 20 kg or more.',(s,f)=>s.m>=20&&f.f>=25],['Go below 1 Hz.',(s,f)=>f.f<1]]});

const unbLab=kit([['r',0,4,266,'Speed r = ω/ωₙ',unit('',2),.05],['z',2,60,316,'Damping ζ',v=>num(v/100,2),2]],{
 title:'An unbalance drives the machine',hint:'Go far beyond resonance.',H:342,start:{r:.3,z:10},demo:u=>({r:snap(mix(.2,3.8,wave(u)),.05),z:10}),
 facts:({r,z})=>({q:r*r*gain(r,z/100)}),
 pic(s,W,f){const cx=54,y=66,a=s.r*400%360*rad;let o=wall(cx-36,170,72)+coil(cx-20,y+52,170,7,BLUE,5)+coil(cx+20,y+52,170,7,BLUE,5)+rect(cx-32,y,64,52,MUTED,.4)+`<circle cx="${cx}" cy="${y+26}" r="19" fill="none" stroke="${INK}" stroke-width="1.6"/>`+line(cx,y+26,cx+19*Math.cos(a),y+26-19*Math.sin(a),INK,2)+dot(cx+19*Math.cos(a),y+26-19*Math.sin(a),WARM,6)+text(cx,40,'m·e turns','middle',WARM);const x0=120,w=W-140,y0=172,H=136,X=r=>x0+r/4*w,Y=v=>y0-Math.min(v,5.1)/5*H;o+=box(x0,y0,w,H)+line(x0,Y(1),x0+w,Y(1),MUTED,1,dash)+pathOf(range(0,4,160).map(r=>[X(r),Y(r*r*gain(r,s.z/100))]),BLUE,2.8)+dot(X(s.r),Y(f.q),WARM)+text(x0+w,26,'M·X/(m·e)','end',BLUE)+text(x0-6,Y(1)+5,'1','end',MUTED)+text(x0+w,y0+18,'r','end',MUTED);
  return o+bar(W,216+4,'Swing',f.q/5,f.q>1.5?WARM:BLUE,num(f.q,2)+' · m·e/M')},
 talk:(s,f)=>s.r<.6?'Slow: the force of the unbalance is still tiny, as it grows with ω².':s.r>2.2?'Fast: the swing stays at m·e/M, however fast you go. The machine turns about its common centre of mass.':'Resonance: the swing is limited only by the damping. Below r ≈ 0.7 there is little to see, so run-ups can surprise.',
 goals:[['Find a place far above resonance where the swing is within 10% of m·e/M.',(s,f)=>s.r>2&&Math.abs(f.q-1)<.1],['Reach a swing of 5 or more.',(s,f)=>f.q>=5]]});

const discLab=kit([['a',.1,.9,276,'Place of disc 1',v=>num(v*1000,0)+' mm',.05],['b',.1,.9,326,'Place of disc 2',v=>num(v*1000,0)+' mm',.05]],{
 title:'Two discs on one shaft',hint:'Move the discs. Compare the estimate with the exact value.',H:352,start:{a:.3,b:.7},demo:u=>({a:snap(mix(.1,.5,wave(u)),.05),b:.7}),
 // steel shaft, 20 mm thick, 1 m long, 10 kg each
 facts:({a,b})=>{const EI=200e9*Math.PI*.02**4/64,G=(x,y)=>{const p=Math.min(x,y),q=1-Math.max(x,y);return q*p*(1-q*q-p*p)/(6*EI)},A=10*G(a,a),B=10*G(b,b),C=10*G(a,b),hz=v=>1/Math.sqrt(v)/P2;return {f1:hz(A),f2:hz(B),dun:hz(A+B),ex:hz((A+B+Math.sqrt((A-B)**2+4*C*C))/2)}},
 pic(s,W,f){const x0=30,w=W-60,y=68;let o=line(x0-14,y,x0+w+14,y,INK,5)+ground([x0,y+5])+ground([x0+w,y+5])+rect(x0+s.a*w-6,y-32,12,64,WARM,.7)+rect(x0+s.b*w-6,y-32,12,64,BLUE,.7)+text(14,24,`1 alone: ${num(f.f1,1)} Hz`,'start',WARM)+text(W-14,24,`2 alone: ${num(f.f2,1)} Hz`,'end',BLUE);
  return o+bar(W,156,'Estimate of Dunkerley',f.dun/30,INK,num(f.dun,1)+' Hz')+bar(W,204,'Exact',f.ex/30,WARM,num(f.ex,1)+' Hz')},
 talk:(s,f)=>`1/ω² = 1/ω₁² + 1/ω₂² gives ${num((1-f.dun/f.ex)*100,1)}% too little. `+(Math.abs(s.a-s.b)<.01?'Both discs at one place act as one disc of 20 kg. Then the estimate is exact.':'A disc in the middle slows the shaft most. Near a bearing, it hardly counts.'),
 goals:[['Get the exact value above 20 Hz.',(s,f)=>f.ex>20],['Make the estimate exact.',(s,f)=>f.ex-f.dun<.01]]});

const twoLab=kit([['a',1,10,256,'Mass 1',unit(' kg'),1],['b',1,10,306,'Mass 2',unit(' kg'),1],['p',0,1,356,'Phase of the swing',v=>num(v*360,0)+'°',.05]],{
 title:'Two masses that float freely',hint:'Run the phase. Find the point that stays still.',H:382,start:{a:2,b:6,p:0},demo:u=>({a:2,b:6,p:snap(u*2%1,.05)}),
 facts:({a,b,p})=>{const m=a*b/(a+b);return {m,f:Math.sqrt(3000/m)/P2,x:b/(a+b)}},
 pic(s,W,f){const y=92,c=Math.cos(s.p*P2)*26,L=W-120,x1=60-0+c*f.x*1.2,x2=60+L-c*(1-f.x)*1.2,q=v=>20+Math.sqrt(v)*7,N=60+L*f.x;let o=line(20,y+34,W-20,y+34,MUTED,1.4);const pts=[[x1,y],...range(0,20,20).map(i=>[x1+q(s.a)/2+(x2-x1-q(s.a)/2-q(s.b)/2)*(i+.5)/21,y+(i%2?8:-8)]),[x2,y]];o+=pathOf(pts,INK,2)+rect(x1-q(s.a)/2,y-q(s.a)/2,q(s.a),q(s.a),WARM,.95)+rect(x2-q(s.b)/2,y-q(s.b)/2,q(s.b),q(s.b),BLUE,.95)+line(N,y-34,N,y+34,MUTED,1.6,dash)+text(N,y-42,'stays still','middle',INK)+text(14,152,`reduced mass ${num(f.m,2)} kg`,'start',INK)+text(W-14,152,'k = 3 N/mm','end',MUTED);
  return o+bar(W,196,'Frequency',f.f/13,WARM,num(f.f,2)+' Hz')},
 talk:(s,f)=>s.a===s.b?'Equal masses: the middle stays still. Each mass swings on half of the spring, which is twice as stiff.':'The still point lies nearer to the heavier mass. The lighter one swings more: m₁·x₁ = m₂·x₂. The frequency is higher than with one end fixed.',
 goals:[['Put the still point exactly in the middle.',s=>s.a===s.b],['Reach 12 Hz.',(s,f)=>f.f>=12]]});

export const absorb=(r,u,g,z)=>Math.sqrt(((2*z*r)**2+(r*r-g*g)**2)/((2*z*r)**2*(r*r-1+u*r*r)**2+(u*g*g*r*r-(r*r-1)*(r*r-g*g))**2+1e-9));
const absLab=kit([['r',.6,1.5,256,'Speed r = ω/ωₙ',unit('',2),.02],['u',2,30,306,'Mass of the absorber',unit('%'),1],['z',0,40,356,'Its damping ζ',v=>num(v/100,2),1]],{
 title:'A small mass calms a large one',hint:'First run at r = 1. Then change the speed a little.',H:382,start:{r:.8,u:10,z:0},demo:u=>({r:1,u:10,z:Math.round(30*wave(u))}),
 // the absorber is tuned to 1/(1 + µ) when damped, and to 1 without damping
 facts:({r,u,z})=>{const m=u/100,g=z>0?1/(1+m):1,F=x=>absorb(x,m,g,z/100);return {F,q:F(r),top:Math.max(...range(.6,1.5,450).map(F))}},
 pic(s,W,f){const cx=44,y=78,q=12+s.u*.7;let o=wall(cx-28,170,56)+coil(cx,y+42,170,8,BLUE,5)+rect(cx-26,y,52,42,WARM,.55)+coil(cx,y-22,y,5,INK,3)+rect(cx-q/2,y-22-q,q,q,INK,.75);const x0=106,w=W-126,y0=170,H=130,X=r=>x0+(r-.6)/.9*w,Y=v=>y0-Math.min(v,10.2)/10*H;o+=box(x0,y0,w,H)+pathOf(range(.6,1.5,150).map(r=>[X(r),Y(1/Math.abs(1-r*r+1e-9))]),MUTED,1.6,dash)+pathOf(range(.6,1.5,220).map(r=>[X(r),Y(f.F(r))]),BLUE,2.8)+dot(X(s.r),Y(f.q),WARM)+text(x0+w,24,'dashed: without absorber','end',MUTED);
  return o+bar(W,212,'Swing of the machine',f.q/10,f.q>3?WARM:BLUE,f.q>50?'very large':num(f.q,2)+' · F/k')},
 talk:(s,f)=>s.z===0?(Math.abs(s.r-1)<.01?'The machine stands still. The small mass swings and gives exactly the opposite force.':'Without damping, one peak has become two. A small change of the speed can hit one of them.'):`With damping, both peaks are lower: at most ${num(f.top,1)}. This works for every speed.`,
 goals:[['Let the machine stand still.',(s,f)=>f.q<.02],['Keep the highest peak below 4 for all speeds.',(s,f)=>f.top<4]]});

const MEM={};const selfRun=v=>MEM[v]??=(()=>{const z=.03-.0015*v,b=.05,h=.05,out=[];let x=.12,y=0;const a=(x,y)=>-x-2*(z+b*x*x)*y;for(let i=0;i<=2600;i++){if(i%5===0)out.push(x);const k1=a(x,y),xm=x+h/2*y,ym=y+h/2*k1,k2=a(xm,ym);x+=h*ym;y+=h*k2}const A=Math.max(...out.slice(-60).map(Math.abs));return {out,A,z}})();
const selfLab=kit([['v',0,60,266,'Speed of the wind',unit(' m/s'),2],['g',20,120,316,'Stiffness of the wing',unit('%'),10]],{
 title:'A steady wind, a growing swing',hint:'Raise the speed of the wind.',H:342,start:{v:10,g:100},demo:u=>({v:snap(mix(8,54,u),2),g:100}),
 facts:({v,g})=>{const e=Math.min(60,Math.round(v/Math.sqrt(g/100)));return {...selfRun(e),f:3*Math.sqrt(g/100)}},
 pic(s,W,f){const x0=26,w=W-46,y0=104,H=46;let o=line(x0,y0,x0+w,y0,INK,1.2)+pathOf(f.out.map((x,i)=>[x0+i/520*w,y0-clamp(x,-1.6,1.6)*H]),f.z<0?WARM:BLUE,2)+text(x0,24,`own tone: ${num(f.f,1)} Hz`,'start',INK)+text(W-20,24,`damping ζ = ${f.z<0?'−':''}${num(Math.abs(f.z),3)}`,'end',f.z<0?WARM:BLUE)+text(x0+w,184,'time','end',MUTED);
  return o+bar(W,218,'Swing at the end',f.A/1.6,f.z<0?WARM:BLUE,f.z<0?'grows by itself':'dies away')},
 talk:(s,f)=>f.z<0?'The wind now gives more energy per swing than the damping takes. A tiny push is enough. The tone stays the own tone of the wing, whatever the wind does.':'The damping still wins: each push dies away. But look at ζ: the wind takes damping away.',
 goals:[['Start the flutter.',(s,f)=>f.z<0],['Stay stable at 20 m/s or more.',(s,f)=>s.v>=20&&f.z>0]]});

export const vibLabs={'vib-free':freeLab,'vib-peaks':logLab,'vib-force':forceLab,'vib-floor':floorLab,'vib-shaft':shaftLab,'vib-springs':sprLab,'vib-door':doorLab,'vib-phase':phaseLab,'vib-mount':mountLab,'vib-beam':beamLab,'vib-unbalance':unbLab,'vib-discs':discLab,'vib-two':twoLab,'vib-absorber':absLab,'vib-self':selfLab};
