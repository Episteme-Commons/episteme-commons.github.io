// Figures to play with for rolling bearings, oil films and springs.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const rpm=unit(' rev/min'),kN=unit(' kN'),big=v=>v>=1e6?num(v/1e6,1)+' million':v>=1e4?num(v/1e3,0)+' 000':num(v,0);
const coil=(x,y0,y1,w,t,c=INK,k=7)=>range(0,k-1,k-1).map(i=>line(x-w,y0+(y1-y0)*(i+.25)/k,x+w,y0+(y1-y0)*(i+.75)/k,c,t)).join('');

const lifeLab=kit([['P',1,15,256,'Load on the bearing',kN,.5],['C',10,80,306,'Load rating C',kN,2],['N',100,3000,356,'Speed',rpm,100]],{
 title:'How long will it roll?',hint:'Double the load.',H:382,start:{P:3,C:30,N:1500},demo:u=>({P:snap(mix(2,10,wave(u)),.5),C:30,N:1500}),
 facts:({P,C,N})=>{const L=(C/P)**3;return {L,h:L*1e6/60/N}},
 pic(s,W,f){const cx=84,cy=104,q=clamp(s.P/15,0,1);let o=circ(cx,cy,66,BLUE,.18)+circ(cx,cy,52,'var(--paper,#fff)',1)+circ(cx,cy,34,BLUE,.18)+circ(cx,cy,20,'var(--paper,#fff)',1);for(let i=0;i<10;i++){const a=(i*36+90+(s.N/60*7)%36)*rad,l=Math.max(0,Math.sin(a));o+=circ(cx+43*Math.cos(a),cy+43*Math.sin(a),8.5,WARM,.12+.85*l*q)}o+=arrow(cx,18,cx,28+s.P*1.6,INK,3.4);
  return o+text(W-14,44,`(C/P)³ = ${f.L>=100?num(f.L,0):num(f.L,1)}`,'end',BLUE)+text(W-14,64,'million turns','end',MUTED)+text(W-14,104,`${big(f.h)} hours`,'end',WARM)+bar(W,212,'Life',Math.log10(Math.max(f.h,10))/5-.2,f.h<5000?WARM:BLUE,num(f.h/8766,1)+' years, day and night')},
 talk:(s,f)=>'Twice the load: an eighth of the life. Twice the speed: half of the hours, since the turns are used up faster. One bearing in ten fails earlier than this.',
 goals:[['Let it live 20 000 hours or more at 1500 rev/min with a load of 5 kN.',(s,f)=>s.N===1500&&s.P===5&&f.h>=2e4],['Use up a bearing within 100 hours.',(s,f)=>f.h<100]]});

export const TYPE=[['ball bearing',30,.3,.56,1.5,3],['cylinder rollers',60,0,1,0,10/3],['tapered rollers',55,.35,.4,1.7,10/3]];
const thrLab=kit([['k',0,2,256,'Type',v=>TYPE[v][0],1],['a',1,20,306,'Load across the shaft',kN,1],['b',0,15,356,'Load along the shaft',kN,1]],{
 title:'Which bearing for which load?',hint:'Push along the shaft. Then change the type.',H:382,start:{k:0,a:5,b:0},demo:u=>({k:Math.floor(u*2.99),a:6,b:4}),
 facts:({k,a,b})=>{const [,C,e,X,Y,p]=TYPE[k],bad=k===1&&b>0,P=k===1||b/a<=e?a:Math.max(a,X*a+Y*b);return {P,bad,h:bad?0:(C/P)**p*1e6/6e4}},
 pic(s,W,f){const cx=110,y=128,g=f.bad?14:0;let o=rect(24,y,172,26,MUTED,.45)+rect(cx-28,y-12,56,12,BLUE,.4)+rect(cx-28+g,y-62,56,12,BLUE,.4);if(s.k===0)o+=circ(cx,y-31,18,WARM,.6);if(s.k===1)o+=rect(cx-19+g/2,y-49,38,36,WARM,.6);if(s.k===2)o+=area([[cx-22,y-44],[cx+20,y-50],[cx+20,y-12],[cx-22,y-17]],WARM,.6,INK);o+=arrow(cx+g,22,cx+g,38+s.a*1.2,INK,3.2)+(s.b?arrow(196+8+s.b*4,y+13,198,y+13,WARM,3.2):'');
  return o+text(W-12,40,`P = ${num(f.P,1)} kN`,'end',BLUE)+text(W-12,62,'does the same harm','end',MUTED)+bar(W,204,'Life at 1000 rev/min',Math.log10(Math.max(f.h,10))/5-.2,f.bad?WARM:BLUE,f.bad?'falls apart':big(f.h)+' h')},
 talk:(s,f)=>f.bad?'Plain cylinder rollers cannot take a push along the shaft. The ring slides away.':s.k===0?(s.b/s.a<=.3?'A small push along the shaft does no harm to a ball bearing.':'Now the push along the shaft counts: P = X·F_r + Y·F_a.'):s.k===1?'Rollers touch along a line. They carry much, but only across.':'Tapered rollers carry much in both directions. They are used in pairs, as in the wheels of a truck.',
 goals:[['Carry 10 kN across and 6 kN along for 1000 hours or more.',(s,f)=>s.a>=10&&s.b>=6&&f.h>=1000],['Find where a push along the shaft does no harm.',(s,f)=>s.b>0&&f.P===s.a&&!f.bad]]});

const fric=H=>{const m=Math.exp(-((H/5e-8)**1.5));return {m,f:.12*m+2*Math.PI**2*H*1000}};
const strLab=kit([['N',0,1500,256,'Speed',rpm,10],['P',1,10,306,'Load per area',unit(' MPa',1),.5],['u',5,60,356,'Thickness of the oil',v=>num(v/1000,3)+' Pa·s',5]],{
 title:'From rubbing to floating',hint:'Start the shaft slowly.',H:382,start:{N:0,P:2,u:20},demo:u=>({N:snap(1200*wave(u),10),P:2,u:20}),
 facts:({N,P,u})=>{const H=u/1000*N/60/(P*1e6);return {H,...fric(H)}},
 pic(s,W,f){const cx=66,cy=100,R=44,r=36,e=1-.75*(1-f.m)*Math.min(1,.45+f.H/6e-7),g=(R-r)*e,a=(1-f.m)*40*rad,x=cx+g*Math.sin(a),y=cy+g*Math.cos(a);let o=circ(cx,cy,R+12,MUTED,.35)+circ(cx,cy,R,'#e8b44a',.45)+circ(x,y,r,BLUE,.5)+line(x,y,x+26*Math.cos(s.N*.9*rad),y+26*Math.sin(s.N*.9*rad),INK,2);const x0=142,w=W-160,y0=170,H=130,X=h=>x0+h/6e-7*w,Y=v=>y0-v/.13*H;o+=box(x0,y0,w,H)+pathOf(range(0,6e-7,90).map(h=>[X(h),Y(fric(h).f)]),BLUE,2.8)+dot(X(Math.min(f.H,6e-7)),Y(Math.min(fric(Math.min(f.H,6e-7)).f,.13)),WARM)+text(x0+w,28,'friction','end',BLUE)+text(x0+w,y0+15,'μN/P','end',MUTED);
  return o+bar(W,216,'Load carried by the metal',f.m,WARM,num(f.m*100,0)+'%')},
 talk:(s,f)=>f.m>.8?`f = ${num(f.f,3)}. Metal rubs on metal. This is where the wear happens, at each start and stop.`:f.m>.03?`f = ${num(f.f,3)}. Mixed: the oil already carries a part.`:`f = ${num(f.f,3)}. Full film: nothing touches. More speed now only costs a little more friction.`,
 goals:[['Float at 200 rev/min or less.',(s,f)=>s.N<=200&&f.m<.03],['Find the lowest friction: below 0.006.',(s,f)=>f.f<.006]]});

const sprLab=kit([['d',20,80,256,'Wire',v=>num(v/10,1)+' mm',2],['D',16,60,306,'Mean diameter of the coils',unit(' mm'),1],['F',20,300,356,'Force',unit(' N'),10]],{
 title:'A pressed spring is a twisted wire',hint:'Make the wire a little thicker.',H:382,start:{d:40,D:32,F:100},demo:u=>({d:40,D:32,F:snap(mix(20,280,wave(u)),10)}),
 // 10 active coils, G = 79 GPa
 facts:({d,D,F})=>{const w=d/10,C=D/w,K=(4*C-1)/(4*C-4)+.615/C,k=79e3*w**4/(8*D**3*10);return {C,K,k,x:F/k,t:K*8*F*D/(Math.PI*w**3)}},
 pic(s,W,f){const cx=W*.3,y1=176,top=clamp(36+f.x*1.1,36,110),w=s.D*1.15;let o=rect(cx-w-12,y1,2*w+24,7,MUTED,.7)+rect(cx-w-12,top-8,2*w+24,7,MUTED,.7)+coil(cx,top,y1,w,clamp(s.d/10*1.25,2,10),BLUE,9)+arrow(cx,top-26,cx,top-10,WARM,3.4);
  return o+text(W-12,48,`k = ${num(f.k,f.k<10?2:0)} N/mm`,'end',BLUE)+text(W-12,72,`sinks ${num(f.x,1)} mm`,'end',INK)+text(W-12,96,`D/d = ${num(f.C,1)}`,'end',f.C<4||f.C>12?WARM:MUTED)+bar(W,216,'Shear stress in the wire',f.t/800,f.t>600?WARM:BLUE,num(f.t,0)+' MPa')},
 talk:(s,f)=>f.C<4?'The coils are too tight. This wire can hardly be wound.':f.C>12?'The coils are very wide: the spring is soft and shaky.':'k goes with d⁴ and with 1/D³. A wire that is 10% thicker makes the spring 46% stiffer.',
 goals:[['Make a spring of 20 N/mm (±1) with D/d between 5 and 10.',(s,f)=>Math.abs(f.k-20)<=1&&f.C>=5&&f.C<=10],['Sink by 30 mm or more, below 600 MPa.',(s,f)=>f.x>=30&&f.t<600]]});

const hourLab=kit([['h',1,60,256,'Needed life',v=>v+' 000 h',1],['N',100,3000,306,'Speed',rpm,100],['P',1,12,356,'Load',kN,.5]],{
 title:'Find the bearing in the catalogue',hint:'Ask for a longer life. The rating grows only slowly.',H:382,start:{h:10,N:1000,P:4},demo:u=>({h:Math.round(mix(2,55,wave(u))),N:1200,P:5}),
 facts:({h,N,P})=>{const L=h*1000*60*N/1e6,C=P*Math.cbrt(L),k=CAT.findIndex(c=>c[1]>=C);return {L,C,k}},
 pic(s,W,f){const x0=24,b=(W-48)/CAT.length;let o='';CAT.forEach(([D,C],i)=>{const r=5+i*1.75,x=x0+b*(i+.5),on=i===f.k;o+=circ(x,80,r,on?WARM:MUTED,on?.75:.25)+circ(x,80,r*.5,'var(--paper,#fff)',1)+text(x,132,num(C,0),'middle',on?WARM:MUTED)});
  return o+text(24,28,'ratings C in kN','start',MUTED)+text(24,170,`${num(f.L,0)} million turns`,'start',INK)+text(W-24,170,`needs C = ${num(f.C,1)} kN`,'end',BLUE)+bar(W,212,'Needed rating',f.C/140,f.k<0?WARM:BLUE,f.k<0?'none here fits':`take ${num(CAT[f.k][1],0)} kN`)},
 talk:(s,f)=>f.k<0?'No bearing in this row is large enough. Use rollers, two bearings, or a lower speed.':'C = P·L^(1/3). Eight times the life needs only twice the rating.',
 goals:[['Find a task for the largest bearing.',(s,f)=>f.k===CAT.length-1],['Run 40 000 h or more with the bearing of 30 kN or a smaller one, at 1000 rev/min or more.',(s,f)=>s.h>=40&&s.N>=1000&&f.k>=0&&f.k<=3]]});
const CAT=[[1,10],[2,14],[3,20],[4,30],[5,44],[6,62],[7,90],[8,130]];

// short bearing (Ocvirk), l/d = 0.5
const somm=e=>(1-e*e)**2/(Math.PI*e*Math.sqrt(Math.PI**2*(1-e*e)+16*e*e))/.25;
const eps=S=>{let a=1e-4,b=.9999;for(let i=0;i<50;i++){const m=(a+b)/2;somm(m)>S?a=m:b=m}return (a+b)/2};
const filLab=kit([['N',100,3000,256,'Speed',rpm,100],['W',1,20,306,'Load',kN,1],['u',5,60,356,'Thickness of the oil',v=>num(v/1000,3)+' Pa·s',5]],{
 title:'Where does the shaft float?',hint:'Change load and speed. Look at the thinnest place.',H:382,start:{N:1000,W:5,u:20},demo:u=>({N:1000,W:Math.round(mix(1,18,wave(u))),u:20}),
 // d = 80 mm, l = 40 mm, c = 40 µm
 facts:({N,W,u})=>{const P=W*1000/(.08*.04),S=1e6*(u/1000)*(N/60)/P,e=eps(S);return {S,e,h:40*(1-e),q:Math.atan2(Math.PI*Math.sqrt(1-e*e),4*e)/rad}},
 pic(s,W,f){const cx=W*.36,cy=104,R=78,r=58,g=(R-r)*f.e,A=f.q*rad,x=cx+g*Math.sin(A),y=cy+g*Math.cos(A);let o=circ(cx,cy,R+10,MUTED,.35)+circ(cx,cy,R,'#e8b44a',.5)+circ(x,y,r,BLUE,.45)+dot(cx,cy,INK,2.5)+line(cx,cy,cx+R*Math.sin(A),cy+R*Math.cos(A),WARM,1.6,dash)+arrow(x,y-r+8,x,y-r+18+s.W*1.6,INK,3.2);for(const k of range(-3,3,6)){const a=A+(k*17-22)*rad,l=8+18*Math.exp(-((k-.6)**2)/3)*f.e;o+=arrow(x+(r+0)*Math.sin(a),y+r*Math.cos(a),x+(r-l)*Math.sin(a),y+(r-l)*Math.cos(a),WARM,1.6)}
  return o+text(W-12,40,`S = ${num(f.S,2)}`,'end',INK)+text(W-12,62,`ε = ${num(f.e,2)}`,'end',BLUE)+bar(W,216,'Thinnest film',f.h/40,f.h<8?WARM:BLUE,num(f.h,1)+' µm')},
 talk:(s,f)=>f.h<8?'The film is nearly as thin as the roughness of both surfaces. Dirt or a warm day may end it.':f.e<.3?'The shaft lies near the centre. Friction is a little higher, and a light load may make it whirl.':'The oil is dragged into the narrow gap and builds up pressure there. The shaft sits beside the lowest point.',
 goals:[['Keep a film of 15 µm or more under 15 kN.',(s,f)=>s.W>=15&&f.h>=15],['Bring the film below 4 µm.',(s,f)=>f.h<4]]});

const idxLab=kit([['c',30,160,276,'Spring index D/d',v=>num(v/10,1),5],['F',50,300,326,'Force',unit(' N'),10]],{
 title:'The inside of the coil suffers most',hint:'Wind the wire tighter. Wire 4 mm.',H:352,start:{c:80,F:150},demo:u=>({c:snap(mix(32,140,wave(u)),5),F:150}),
 facts:({c,F})=>{const C=c/10,D=4*C,K=(4*C-1)/(4*C-4)+.615/C,t=8*F*D/(Math.PI*64);return {K,t,m:K*t,D}},
 pic(s,W,f){const cx=W*.36,cy=104,R=52,k=36/600;let o=circ(cx,cy,R,BLUE,.18)+line(cx-R-26,cy,cx+R+26,cy,MUTED,1.2,dash);const lo=(2-f.K),p=range(-1,1,20).map(x=>{const v=f.t*(x<0?-(f.K)*-x:lo*x);return [cx+x*R,cy-v*k*-1]});o+=area([[cx-R,cy],...p,[cx+R,cy]],WARM,.45,INK)+text(cx-R-14,cy+46,'inside of','middle',MUTED)+text(cx-R-14,cy+62,'the coil','middle',MUTED)+text(W-12,40,`K = ${num(f.K,2)}`,'end',WARM)+text(W-12,62,`D = ${num(f.D,0)} mm`,'end',INK)+text(cx,30,'cut through the wire','middle',INK);
  return o+bar(W,212+10,'Highest shear stress',f.m/900,f.m>600?WARM:BLUE,num(f.m,0)+' MPa')},
 talk:s=>s.c<40?'Very tight: the wire is bent so much that the stress on the inside is far above the mean, and it may crack during winding.':s.c>120?'Very wide: K is near 1, but the long arm makes the torque large, and the spring tangles.':'A good range is 5 to 10. K covers the direct shear and the curve of the wire.',
 goals:[['Find an index where the curve adds less than 10%.',(s,f)=>f.K<1.1],['Carry 250 N or more below 300 MPa.',(s,f)=>s.F>=250&&f.m<300]]});

const mixLab=kit([['a',1,20,256,'High load',kN,.5],['q',0,100,306,'Share of the turns with it',unit('%'),5],['b',1,20,356,'Low load',kN,.5]],{
 title:'A short high load decides',hint:'Give the high load only a few percent of the turns.',H:382,start:{a:10,q:40,b:4},demo:u=>({a:12,q:snap(mix(0,100,wave(u)),5),b:4}),
 facts:({a,q,b})=>{const A=q/100*a**3,B=(1-q/100)*b**3;return {P:Math.cbrt(A+B),p:A/(A+B),m:q/100*a+(1-q/100)*b}},
 pic(s,W,f){const x0=34,w=W-54,y0=120,k=4.4,q=s.q/100*w;let o=box(x0,y0,w,96)+(q>0?rect(x0,y0-s.a*k,q,s.a*k,WARM,.55):'')+(q<w?rect(x0+q,y0-s.b*k,w-q,s.b*k,BLUE,.45):'')+line(x0,y0-f.P*k,x0+w,y0-f.P*k,INK,2.4,dash)+text(x0+w,18,`same harm: ${num(f.P,1)} kN`,'end',INK)+text(x0+w,y0+17,'share of the turns','end',MUTED);
  return o+text(24,172,'Share of the harm','start',MUTED)+rect(24,180,W-48,12,BLUE,.6)+(f.p>.003?rect(24,180,(W-48)*f.p,12,WARM,.9):'')+text(24,212,`high load ${num(f.p*100,0)}%`,'start',WARM)+text(W-24,212,`low load ${num((1-f.p)*100,0)}%`,'end',BLUE)},
 talk:(s,f)=>`The plain mean would be ${num(f.m,1)} kN. But each load counts with its third power, so the equal load is ${num(f.P,1)} kN. Take shares of the turns, not of the time.`,
 goals:[['Let 10% of the turns do more than 75% of the harm.',(s,f)=>s.q===10&&f.p>.75],['Keep the equal load below 6 kN with a high load of 12 kN or more.',(s,f)=>s.a>=12&&s.q>0&&f.P<6]]});

const weiLab=kit([['t',0,80,266,'Time, in lives L₁₀',v=>num(v/10,1),1],['z',1,10,316,'Bearings in the machine',unit(''),1]],{
 title:'Some die young, most live long',hint:'Let the time run. Then use more bearings.',H:342,start:{t:3,z:1},demo:u=>({t:Math.round(75*u),z:1}),
 facts:({t,z})=>{const r=Math.exp(-.10536*(t/10)**1.5);return {r,R:r**z}},
 pic(s,W,f){const x0=22,b=(W-44)/20;let o='';for(let i=0;i<100;i++){const x=x0+b*(i%20+.5),y=38+Math.floor(i/20)*22,q=((i*37)%100+.5)/100,dead=q>f.r;o+=circ(x,y,5.2,dead?WARM:BLUE,dead?.9:.35,dead?WARM:INK,1.2)+(dead?'':circ(x,y,2,'var(--paper,#fff)',1,INK,.8))}
  return o+text(24,166,`${Math.round(f.r*100)} of 100 bearings still run`,'start',BLUE)+bar(W,212,s.z===1?'Chance of one bearing':`Chance that all ${s.z} still run`,f.R,f.R<.5?WARM:INK,num(f.R*100,0)+'%')},
 talk:(s,f)=>s.t===10?'At L₁₀, one in ten has failed. This is what the catalogue promises.':'The middle bearing lives about 3.5 times L₁₀ here (slope 1.5). A machine needs all of its bearings, so the chances multiply.',
 goals:[['Find the life that 99% of single bearings reach.',(s,f)=>s.t>0&&s.z===1&&f.r>=.985&&f.r<.993],['Find a machine that has failed with more than 50% chance by 1.2 lives L₁₀.',(s,f)=>s.z>=6&&s.t<=12&&f.R<.5]]});

const mu=T=>.08*Math.exp(-.03*(T-40));
const oilLab=kit([['N',300,3000,266,'Speed',rpm,100],['k',1,30,316,'Cooling',unit(' W/K'),1]],{
 title:'The bearing finds its own temperature',hint:'Take cooling away. Watch the crossing.',H:342,start:{N:1500,k:20},demo:u=>({N:1500,k:Math.round(mix(25,3,wave(u)))}),
 // W = 8 kN, d = l = 80 mm, r/c = 1000
 facts:({N,k})=>{const v=Math.PI*.08*N/60,g=T=>{const H=mu(T)*N/60/1.25e6;return fric(H).f*8000*v};let t=null;for(let T=20;T<=170;T+=.25)if(g(T)<=k*(T-20)){t=T;break}const F=t?fric(mu(t)*N/60/1.25e6):null;return {g,t,F,ok:t!==null&&F.m<.05}},
 pic(s,W,f){const x0=42,w=W-62,y0=184,H=130,X=T=>x0+(T-20)/150*w,top=Math.max(400,1.7*(f.t?f.g(f.t):1200)),Y=v=>y0-Math.min(v,top)/top*H;let o=box(x0,y0,w,H+6)+pathOf(range(20,170,100).map(T=>[X(T),Y(f.g(T))]),WARM,2.8)+pathOf([[X(20),y0],[X(Math.min(170,20+top/s.k)),Y(s.k*Math.min(150,top/s.k))]],BLUE,2.8)+(f.t?dot(X(f.t),Y(f.g(f.t)),INK):'')+text(x0+w,20,'heat made','end',WARM)+text(x0+w,38,'heat carried away','end',BLUE)+text(x0,y0+18,'20 °C','start',MUTED)+text(x0+w,y0+18,'170 °C','end',MUTED);
  return o+bar(W,226+4,'Oil temperature',f.t?(f.t-20)/150:1,f.ok?BLUE:WARM,f.t?num(f.t,0)+' °C':'keeps rising')},
 talk:(s,f)=>!f.t?'No crossing: the metal rubs, and each degree makes more heat. The bearing seizes.':!f.ok?'It still finds a balance, but the film is broken. Warmer oil now means more friction. Dangerous.':'Safe: if the oil gets warmer, it gets thinner, the friction falls, and the bearing cools down again.',
 goals:[['Let the bearing run away.',(s,f)=>!f.t],['Stay below 60 °C at 1500 rev/min or more.',(s,f)=>s.N>=1500&&f.t!==null&&f.t<60]]});

const dropLab=kit([['m',1,10,256,'Mass',unit(' kg'),1],['h',0,200,306,'Height of the fall',unit(' mm'),5],['k',1,20,356,'Spring',unit(' N/mm'),1]],{
 title:'A mass falls on a spring',hint:'Start with a height of zero.',H:382,start:{m:2,h:50,k:4},demo:u=>({m:2,h:snap(150*wave(u),5),k:5}),
 facts:({m,h,k})=>{const d=m*9.81/k,x=d+Math.sqrt(d*d+2*d*h);return {d,x,q:x/d}},
 pic(s,W,f){const cx=W*.26,y1=166,y=92,a=14+s.m*1.4,H=Math.max(a+6,y-s.h*.32),x=W*.6;let o=rect(cx-40,y1,80,7,MUTED,.7)+coil(cx,y,y1,24,3,BLUE,7)+rect(cx-28,y-5,56,5,INK,.6)+rect(cx-a,Math.max(16,y-5-s.h*.3-2*a*.6),2*a,a*1.2,WARM,.6);const p=clamp(f.x*.7,2,60);o+=rect(x-40,y1,80,7,MUTED,.7)+coil(x,y+p,y1,24,3,BLUE,7)+rect(x-28,y+p-5,56,5,INK,.6)+rect(x-a,y+p-5-a*1.2,2*a,a*1.2,WARM,.6)+line(x-46,y,x+46,y,MUTED,1.2,dash)+text(cx,190,'before','middle',MUTED)+text(x,190,'lowest point','middle',MUTED)+text(W-10,40,`${num(f.x,1)} mm`,'end',WARM)+text(W-10,60,'deep','end',MUTED);
  return o+bar(W,216,'Largest force',f.q/20,f.q>5?WARM:BLUE,num(f.q,1)+' times the weight')},
 talk:(s,f)=>s.h===0?'Even without a fall, a load that is let go at once presses twice as deep as one that is put down slowly.':`Put down slowly, it would sink only ${num(f.d,1)} mm. A softer spring gives a smaller force, but needs more room.`,
 goals:[['Load the spring with exactly twice the weight.',s=>s.h===0],['Fall 100 mm or more with less than 5 times the weight.',(s,f)=>s.h>=100&&f.q<5]]});

const padLab=kit([['p',1,10,266,'Pressure of the pump',unit(' MPa',1),.5],['W',2,80,316,'Load',kN,2]],{
 title:'Floating without turning',hint:'Raise the load until the pad sits down.',H:342,start:{p:4,W:20},demo:u=>({p:4,W:snap(mix(6,38,wave(u)),2)}),
 // effective area 100 cm², supply through a fixed narrow tube: h = 50 µm when half of the pressure is left in the pocket
 facts:({p,W})=>{const q=W*1000/(p*1e6*.01);return {q,h:q<1?50*Math.cbrt(1/q-1):0,s:q<1?3*W*(1-q)/(50*Math.cbrt(1/q-1))*1000:0}},
 pic(s,W,f){const cx=W/2,g=clamp(f.h*.32,0,30),y=122;let o=rect(cx-112,y,224,40,MUTED,.35)+rect(cx-44,y-1,88,13,'#e8b44a',.7)+line(cx,y+58,cx,y+12,'#c98f1f',5)+rect(cx-100,y-g-44,200,44,BLUE,.4)+arrow(cx,24,cx,y-g-48,INK,3.6);if(g>1)o+=rect(cx-100,y-g,200,g,'#e8b44a',.6)+arrow(cx-104,y-g/2,cx-126,y-g/2,'#c98f1f',2.4)+arrow(cx+104,y-g/2,cx+126,y-g/2,'#c98f1f',2.4);o+=text(cx+14,34,`${s.W} kN`,'start',INK)+text(cx+12,y+56,`${num(s.p,1)} MPa`,'start','#a87410');
  return o+bar(W,212,'Thickness of the film',f.h/110,f.h?BLUE:WARM,f.h?num(f.h,0)+' µm':'sits on the metal')},
 talk:(s,f)=>!f.h?`The pump can lift at most ${num(s.p*10,0)} kN: pressure times area.`:`The pocket needs ${num(f.q*100,0)}% of the pump pressure. If the load grows, the gap gets smaller, less oil escapes, and the pressure in the pocket rises. So the pad holds itself.`,
 goals:[['Let the pad sit down.',(s,f)=>!f.h],['Carry 60 kN on a film between 40 and 60 µm.',(s,f)=>s.W===60&&f.h>=40&&f.h<=60]]});

const whiLab=kit([['N',0,9000,266,'Speed of the shaft',rpm,100],['c',1000,4000,316,'Critical speed of the shaft',rpm,100]],{
 title:'The oil pushes the shaft around',hint:'A light load in a plain bearing. Raise the speed.',H:342,start:{N:2000,c:2500},demo:u=>({N:snap(mix(500,8500,u),100),c:2500}),
 facts:({N,c})=>{const w=.48*N;return {w:Math.min(w,c),whip:w>=c}},
 pic(s,W,f){const cx=64,cy=100,R=46,r=31,q=f.whip?14:Math.min(8,s.N/500),a=(s.N*.05)%360*rad;let o=circ(cx,cy,R+10,MUTED,.35)+circ(cx,cy,R,'#e8b44a',.45)+circ(cx,cy,q,'none',1,WARM,1.6)+circ(cx+q*Math.cos(a),cy+q*Math.sin(a),r,BLUE,.45)+dot(cx+q*Math.cos(a),cy+q*Math.sin(a),INK,3);const x0=146,w=W-166,y0=172,H=132,X=v=>x0+v/9000*w,Y=v=>y0-v/9000*H;o+=box(x0,y0,w,H+4)+line(X(0),Y(0),X(9000),Y(9000),MUTED,1.4)+line(x0,Y(s.c),x0+w,Y(s.c),INK,1.2,dash)+pathOf([[X(0),Y(0)],[X(Math.min(9000,s.c/.48)),Y(Math.min(4320,s.c))],[X(9000),Y(Math.min(4320,s.c))]],WARM,3)+dot(X(s.N),Y(f.w),WARM)+text(x0+w,y0+17,'speed','end',MUTED)+text(X(7000),Y(8300),'shaft','end',MUTED)+text(x0+w,Y(Math.min(4320,s.c))+18,'whirl','end',WARM);
  return o+bar(W,212+4,'The centre goes round with',f.w/4500,f.whip?WARM:BLUE,num(f.w,0)+' 1/min')},
 talk:(s,f)=>f.whip?'Oil whip: the whirl has met the critical speed and stays there, even when the shaft turns faster. The swing gets violent.':'The oil in the gap moves with about half of the speed of the shaft and pushes it around with 0.4 to 0.48 times the speed.',
 goals:[['Let the whirl lock to the critical speed.',(s,f)=>f.whip],['Run at 7500 rev/min or more without whip.',(s,f)=>s.N>=7500&&!f.whip]]});

const surLab=kit([['k',10,80,256,'Stiffness of the spring',unit(' N/mm'),5],['m',20,150,306,'Mass of its coils',unit(' g'),10],['N',500,4000,356,'Speed of the camshaft',rpm,100]],{
 title:'A spring has waves of its own',hint:'Keep the own tone far above the tones of the cam.',H:382,start:{k:40,m:60,N:2000},demo:u=>({k:40,m:60,N:snap(mix(800,3800,wave(u)),100)}),
 facts:({k,m,N})=>{const f=Math.sqrt(k*1000/(m/1000))/2;return {f,r:f/(N/60)}},
 pic(s,W,f){const x0=24,w=W-48,y0=166,top=Math.max(600,f.f*1.15),X=v=>x0+v/top*w;let o=line(x0,y0,x0+w,y0,INK,1.5);for(let i=1;i*s.N/60<top&&i<200;i++){const h=100/i**.95;o+=line(X(i*s.N/60),y0,X(i*s.N/60),y0-h,BLUE,3)}o+=line(X(f.f),y0,X(f.f),y0-112,WARM,2.6,dash)+text(X(f.f)-6,y0-116+4,`spring: ${num(f.f,0)} Hz`,X(f.f)>W*.55?'end':'start',WARM)+text(x0+w,y0+18,`up to ${num(top,0)} Hz`,'end',MUTED)+text(x0+8,28,'tones of the cam','start',BLUE);
  return o+bar(W,212,'Own tone/speed of the cam',f.r/25,f.r<13?WARM:BLUE,num(f.r,1))},
 talk:(s,f)=>f.r<13?'A strong tone of the cam can meet the own tone of the spring. Then the coils run to and fro and hit each other.':'Only very weak tones are left near the own tone. A rule asks for a ratio of about 13 or more.',
 goals:[['Reach a ratio of 14 at 3000 rev/min or more.',(s,f)=>s.N>=3000&&f.r>=14],['Bring the ratio below 7.',(s,f)=>f.r<7]]});

export const ballLabs={'ball-life':lifeLab,'ball-type':thrLab,'ball-start':strLab,'ball-spring':sprLab,'ball-catalogue':hourLab,'ball-film':filLab,'ball-index':idxLab,'ball-mix':mixLab,'ball-chance':weiLab,'ball-oil':oilLab,'ball-drop':dropLab,'ball-pad':padLab,'ball-whirl':whiLab,'ball-waves':surLab};
