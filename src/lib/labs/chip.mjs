// Figures to play with for cutting metal: chips, forces, power, tool life and chatter.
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
const mm=unit(' mm'),deg=unit('°'),rpm=unit(' rev/min'),N_=unit(' N'),mpm=unit(' m/min'),h2=v=>num(v/100,2);

const carLab=kit([['f',12,45,266,'Shear angle φ',deg,1],['a',-10,30,316,'Rake angle α of the tool',deg,2]],{
 title:'Metal slides like a pack of cards',hint:'Make the shear angle larger.',H:342,start:{f:20,a:10},demo:u=>({f:Math.round(mix(15,42,wave(u))),a:10}),
 facts:({f,a})=>{const F=f*rad,A=a*rad,r=Math.sin(F)/Math.cos(F-A);return {r,t:.25/r,g:1/Math.tan(F)+Math.tan(F-A)}},
 pic(s,W,f){const F=s.f*rad,A=s.a*rad,t0=30,x=W*.52,y=150,L=t0/Math.sin(F),tc=Math.min(t0/f.r,150),P=[x-L*Math.cos(F),y-t0],q=[Math.sin(A),-Math.cos(A)];let o=area([[14,y-t0],P,[x,y],[W-14,y],[W-14,y+22],[14,y+22]],WARM,.45,INK);const len=84;o+=`<clipPath id="cc"><rect x="0" y="14" width="${n(W)}" height="164"/></clipPath><g clip-path="url(#cc)">`+area([P,[P[0]+q[0]*len,P[1]+q[1]*len],[x+q[0]*(len+t0*1.4),y+q[1]*(len+t0*1.4)],[x,y]],WARM,.65,INK);for(let i=1;i<9;i++){const d=i*11;o+=line(P[0]+q[0]*d,P[1]+q[1]*d,x+q[0]*d,y+q[1]*d,INK,1)}o+='</g>'+line(P[0],P[1],x,y,BLUE,3);const c=7*rad;o+=area([[x,y],[x+150*q[0],y+150*q[1]*.82],[x+96,y+150*q[1]*.82],[x+96,y-96*Math.tan(c)]],MUTED,.85,INK);
  return o+text(18,y-t0-8,'0.25 mm','start',INK)+text(18,30,`chip ${num(f.t,2)} mm`,'start',BLUE)+bar(W,216,'Chip ratio r',f.r,BLUE,num(f.r,2))},
 talk:(s,f)=>`Each card slides by a shear strain of ${num(f.g,1)}. ${s.f<22?'A small angle means a long shear plane, a thick chip and much force.':s.a>22?'The edge is thin now. It cuts easily, but it breaks easily.':'A large angle means a short shear plane and a thin chip.'}`,
 goals:[['Get a chip that is less than 1.3 times as thick as the cut.',(s,f)=>f.r>1/1.3],['Get a chip that is 4 times as thick or more.',(s,f)=>f.r<=.25]]});

const latLab=kit([['N',100,2000,256,'Turns',rpm,100],['f',5,50,306,'Feed per turn',v=>num(v/100,2)+' mm',5],['d',1,6,356,'Depth',mm,1]],{
 title:'Fast, but is the motor strong enough?',hint:'Turn a steel bar, 60 mm thick and 240 mm long.',H:382,start:{N:500,f:15,d:2},demo:u=>({N:snap(mix(300,1500,wave(u)),100),f:20,d:3}),
 facts:({N,f,d})=>{const v=Math.PI*.06*N,Q=v/60*1000*f/100*d;return {v,Q,t:240/(f/100*N),P:3*Q/1000,F:300*f/100*d*10}},
 pic(s,W,f){const x0=52,y=92,L=W-90,h=34,q=.52,X=x0+L*q,dd=s.d*2.6;let o=rect(14,y-46,30,92,MUTED,.7)+rect(x0-8,y-h,L*q+8,2*h,WARM,.45)+rect(X,y-h+dd,L*(1-q),2*(h-dd),WARM,.7);for(let i=0;i<4;i++){const u=((i/4+s.N/2300)%1)*2-1;o+=line(x0,y+u*h*.95,X,y+u*h*.95,INK,.7)}o+=area([[X,y+h-dd],[X+9,y+h+34],[X+30,y+h+34],[X+22,y+h-dd+8]],BLUE,.8,INK)+arrow(X+38,y+h+22,X+12,y+h+22,INK,2.4);
  return o+text(W-14,30,`v = ${num(f.v,0)} m/min`,'end',INK)+text(24,186,`time ${f.t<1?num(f.t*60,0)+' s':num(f.t,1)+' min'}`,'start',BLUE)+text(W-14,186,`${num(f.Q/1000,1)} cm³/s`,'end',INK)+bar(W,212,'Power, motor 7.5 kW',f.P/7.5,f.P>7.5?WARM:BLUE,num(f.P,1)+' kW')},
 talk:(s,f)=>f.P>7.5?'The motor stalls. Take less speed, feed or depth.':f.v>250?'The motor can do it. But at this speed, a carbide tool lives only a few minutes.':'P = u·v·f·d with u = 3 J/mm³. The time depends only on feed and turns, not on the depth.',
 goals:[['Finish the cut within 60 s with 7.5 kW or less, 3 mm deep.',(s,f)=>f.t<=1&&f.P<=7.5&&s.d>=3],['Stall the motor.',(s,f)=>f.P>7.5]]});

const tayLab=kit([['V',50,400,266,'Speed',mpm,10],['k',10,60,316,'n of the tool material',h2,5]],{
 title:'A little faster, and the tool dies young',hint:'Double the speed.',H:342,start:{V:100,k:25},demo:u=>({V:snap(mix(80,300,wave(u)),10),k:25}),
 // C = 300 m/min
 facts:({V,k})=>{const T=v=>(300/v)**(100/k);return {T:T(V),of:T,two:2**(100/k),parts:T(V)*V/226}},
 pic(s,W,f){const x0=44,w=W-62,y0=170,H=132,X=v=>x0+(v-50)/350*w,Y=t=>y0-clamp((Math.log10(t)+1)/5,0,1)*H;let o=box(x0,y0,w,H+4)+pathOf(range(50,400,90).map(v=>[X(v),Y(f.of(v))]),BLUE,2.8)+dot(X(s.V),Y(f.T),WARM);[[.1,'0.1'],[10,'10'],[1000,'1000']].forEach(([v,t])=>o+=text(x0-6,Y(v)+5,t,'end',MUTED)+line(x0,Y(v),x0+w,Y(v),MUTED,.6,dash));
  return o+text(x0+w,26,'life in min','end',BLUE)+text(x0+w,y0+15,'400 m/min','end',MUTED)+text(x0,y0+15,'50','start',MUTED)+bar(W,216,'Life',(Math.log10(Math.max(f.T,.1))+1)/5,f.T<10?WARM:BLUE,f.T>=1e4?num(f.T/60,0)+' h':num(f.T,f.T<10?1:0)+' min')},
 talk:(s,f)=>`Twice the speed divides the life by ${num(f.two,0)}. ${s.k<=15?'This is high-speed steel: very touchy.':s.k<=30?'This is like carbide.':'This is like ceramics: they do not mind speed.'}`,
 goals:[['Let the tool live 30 min or more at 200 m/min or more.',(s,f)=>s.V>=200&&f.T>=30],['Kill the tool in less than a minute.',(s,f)=>f.T<1]]});

const marLab=kit([['f',5,60,266,'Feed per turn',v=>num(v/100,2)+' mm',5],['R',2,24,316,'Nose radius of the tool',v=>num(v/10,1)+' mm',2]],{
 title:'A tool leaves a screw of small waves',hint:'Halve the feed.',H:342,start:{f:40,R:4},demo:u=>({f:snap(mix(10,55,wave(u)),5),R:8}),
 facts:({f,R})=>({h:(f/100)**2/(8*R/10)*1000}),
 pic(s,W,f){const k=170,x0=18,w=W-36,p=s.f/100*k,R=s.R/10*k,y0=120,A=.35;let pts=[];for(let x=0;x<=w;x+=2){const u=((x+p/2)%p)-p/2;const y=(R-Math.sqrt(Math.max(0,R*R-u*u)));pts.push([x0+x,y0-y])}let o=area([[x0,172],...pts,[x0+w,172]],WARM,.5,INK);const c=x0+Math.round(w/2/p)*p;const r=Math.min(R,90);o+=pathOf(range(-62,62,30).map(a=>[c+R*Math.sin(a*rad*Math.min(1,60/R+.2)),y0-R+R*Math.cos(a*rad*Math.min(1,60/R+.2))]),BLUE,3);
  return o+text(x0,30,'tool','start',BLUE)+text(W-18,30,`feed ${num(s.f/100,2)} mm`,'end',INK)+line(c-p/2,186,c+p/2,186,INK,2)+bar(W,216,'Height of the marks',f.h/100,f.h>20?WARM:BLUE,num(f.h,1)+' µm')},
 talk:()=>'h = f²/(8R). Half of the feed gives a quarter of the height, but the cut takes twice as long. A large nose helps too, until the part starts to chatter.',
 goals:[['Get marks below 5 µm with a feed of 0.2 mm or more.',(s,f)=>f.h<5&&s.f>=20],['Make marks higher than 60 µm.',(s,f)=>f.h>60]]});

const friLab=kit([['c',300,2000,256,'Cutting force',N_,50],['t',0,1500,306,'Thrust force',N_,50],['a',-10,30,356,'Rake angle α',deg,2]],{
 title:'How strongly does the chip rub?',hint:'Two forces are measured. Change the thrust.',H:382,start:{c:1000,t:200,a:0},demo:u=>({c:1000,t:snap(mix(150,900,wave(u)),50),a:10}),
 facts:({c,t,a})=>{const A=a*rad,F=c*Math.sin(A)+t*Math.cos(A),N=c*Math.cos(A)-t*Math.sin(A);return {F,N,m:F/N,b:Math.atan2(F,N)/rad,R:Math.hypot(c,t)}},
 pic(s,W,f){const A=s.a*rad,x=W*.42,y=150,k=96/Math.max(f.R,900),q=[Math.sin(A),-Math.cos(A)],p=[Math.cos(A),Math.sin(A)];let o=area([[x,y],[x+112*q[0],y+112*q[1]],[x+118,y+112*q[1]],[x+118,y-14]],MUTED,.45,INK)+line(18,y,x,y,WARM,4);const m=[x+40*q[0],y+40*q[1]];const Nx=f.N*k*p[0],Ny=f.N*k*p[1],Fx=f.F*k*q[0],Fy=f.F*k*q[1];o+=arrow(m[0],m[1],m[0]+Nx,m[1]+Ny,INK,3)+arrow(m[0]+Nx,m[1]+Ny,m[0]+Nx+Fx,m[1]+Ny+Fy,WARM,3)+arrow(m[0],m[1],m[0]+Nx+Fx,m[1]+Ny+Fy,BLUE,2.4);
  return o+text(16,34,`N = ${num(f.N,0)} N`,'start',INK)+text(16,54,`F = ${num(f.F,0)} N`,'start',WARM)+text(16,74,`β = ${num(f.b,0)}°`,'start',BLUE)+bar(W,212,'Friction μ = F/N',f.m/1.5,f.m>1?WARM:BLUE,num(f.m,2))},
 talk:(s,f)=>f.m<0?'The friction would point the wrong way. Such a pair of forces cannot come from a simple cut.':f.m>1?'The chip sticks to the tool. A coating or a better coolant lowers this.':'Turn the two measured forces by the rake angle, and you get the pressure and the friction on the tool face.',
 goals:[['Find a cut with μ between 0.45 and 0.55 at a rake angle of 10° or more.',(s,f)=>s.a>=10&&f.m>=.45&&f.m<=.55],['Let the chip stick: μ above 1.2.',(s,f)=>f.m>1.2]]});

const tesLab=kit([['a',10,120,266,'Life at 100 m/min',unit(' min'),5],['b',1,60,316,'Life at 150 m/min',unit(' min'),1]],{
 title:'Two tests give the whole law',hint:'Move the second test up and down.',H:342,start:{a:60,b:20},demo:u=>({a:60,b:Math.round(mix(4,40,wave(u)))}),
 facts:({a,b})=>{const ok=b<a,k=ok?Math.log(1.5)/Math.log(a/b):0;return {ok,k,C:ok?100*a**k:0,V30:ok?100*(a/30)**k:0}},
 pic(s,W,f){const x0=44,w=W-62,y0=170,H=134,X=t=>x0+Math.log10(t)/2.2*w,Y=v=>y0-(Math.log10(v)-Math.log10(50))/Math.log10(12)*H;let o=box(x0,y0,w,H);for(const v of [100,200,400])o+=line(x0,Y(v),x0+w,Y(v),MUTED,.6,dash)+text(x0-6,Y(v)+5,String(v),'end',MUTED);if(f.ok){const p=range(0,2.2,40).map(q=>[10**q,f.C/10**(q*f.k)]).filter(([,v])=>v<=600&&v>=50);o+=pathOf(p.map(([t,v])=>[X(t),Y(v)]),BLUE,2.8)}o+=dot(X(s.a),Y(100),WARM)+dot(X(s.b),Y(150),WARM);[1,10,100].forEach(t=>o+=text(X(t),y0+15,String(t),'middle',MUTED));
  return o+text(x0+w,24,'speed over life','end',MUTED)+text(x0+w,46,f.ok?`C = ${num(f.C,0)} m/min`:'','end',INK)+bar(W,216,'n',f.ok?f.k/.8:0,f.ok?BLUE:WARM,f.ok?num(f.k,3):'not possible')},
 talk:(s,f)=>f.ok?`On two logarithmic axes, the law is a straight line with the slope −n. For a life of 30 min, take ${num(f.V30,0)} m/min.`:'The faster test must give the shorter life.',
 goals:[['Find two tests that belong to n = 0.25 (± 0.01).',(s,f)=>f.ok&&Math.abs(f.k-.25)<=.01],['Find a material with n above 0.5.',(s,f)=>f.k>.5]]});

const milLab=kit([['N',50,1000,256,'Turns',rpm,50],['z',2,12,306,'Teeth',unit(''),1],['f',5,40,356,'Feed per tooth',v=>num(v/100,2)+' mm',5]],{
 title:'Each tooth takes its bite',hint:'Add teeth. Cutter 80 mm, path 300 mm, cut 5 mm deep.',H:382,start:{N:200,z:4,f:10},demo:u=>({N:200,z:2+Math.floor(10.9*wave(u)),f:15}),
 facts:({N,z,f})=>{const F=f/100*z*N,a=Math.sqrt(5*75);return {F,a,t:(300+a)/F,Q:5*50*F/60000,P:3*5*50*F/60000}},
 pic(s,W,f){const cx=92,cy=84,R=54,d=16;let o=area([[14,cy+R],[cx,cy+R],...range(0,Math.acos(1-d/R),12).map(a=>[cx+R*Math.sin(a),cy+R*Math.cos(a)]),[W-14,cy+R-d],[W-14,172],[14,172]],WARM,.45,INK);const g=s.N/37;const p=[];for(let i=0;i<s.z;i++){const a=2*Math.PI*i/s.z+g,b=a+2*Math.PI/s.z*.72;p.push([cx+R*Math.sin(a),cy+R*Math.cos(a)],[cx+R*.8*Math.sin(a+.05),cy+R*.8*Math.cos(a+.05)],[cx+R*.94*Math.sin(b),cy+R*.94*Math.cos(b)])}o+=area(p,BLUE,.55,INK)+circ(cx,cy,9,'var(--paper,#fff)',1);
  return o+arrow(W-24,160,W-24-clamp(f.F*.06,14,90),160,INK,3)+text(W-14,34,`table ${num(f.F,0)} mm/min`,'end',INK)+text(W-14,56,`run-in ${num(f.a,0)} mm`,'end',MUTED)+text(W-14,78,`${num(f.P,1)} kW`,'end',f.P>7.5?WARM:BLUE)+bar(W,212,'Time for one cut',f.t/8,BLUE,f.t<1?num(f.t*60,0)+' s':num(f.t,1)+' min')},
 talk:(s,f)=>f.P>7.5?'This is too much for a motor of 7.5 kW (50 mm wide, 3 J/mm³).':'Table speed = feed per tooth × teeth × turns. The cutter must also run in: √(d·(D − d)).',
 goals:[['Finish within 45 s with 7.5 kW or less.',(s,f)=>f.t<=.75&&f.P<=7.5],['Move the table with 400 to 420 mm/min.',(s,f)=>f.F>=400&&f.F<=420]]});

const merLab=kit([['c',400,2000,256,'Cutting force',N_,50],['t',0,1200,306,'Thrust force',N_,50],['f',15,45,356,'Shear angle φ',deg,1]],{
 title:'Three pairs of forces, one circle',hint:'Turn the shear plane. Rake angle 10°.',H:382,start:{c:1000,t:300,f:25},demo:u=>({c:1100,t:500,f:Math.round(mix(17,43,wave(u)))}),
 facts:({c,t,f})=>{const F=f*rad,A=10*rad;return {R:Math.hypot(c,t),s:c*Math.cos(F)-t*Math.sin(F),n:c*Math.sin(F)+t*Math.cos(F),F:c*Math.sin(A)+t*Math.cos(A),N:c*Math.cos(A)-t*Math.sin(A)}},
 pic(s,W,f){const k=132/f.R,o0=[W*.3,60],R=[o0[0]+s.c*k,o0[1]+s.t*k],m=[(o0[0]+R[0])/2,(o0[1]+R[1])/2];const F=s.f*rad,A=10*rad;const S=[o0[0]+f.s*k*Math.cos(F),o0[1]-f.s*k*Math.sin(F)],M=[o0[0]+f.F*k*Math.sin(A)*1,o0[1]+f.F*k*Math.cos(A)*1];const mv=Math.max(0,24-(m[1]-66)),T=([x,y])=>[x,y+mv+12];const[a,b,c1,s1,p1,h1]=[o0,R,m,S,M,[R[0],o0[1]]].map(T);let o=circ(c1[0],c1[1],66,'none',1,MUTED,1.4)+arrow(...a,...b,INK,3)+arrow(...a,...h1,BLUE,2.4)+arrow(...h1,...b,BLUE,2.4)+arrow(...a,...s1,WARM,2.8)+arrow(...s1,...b,WARM,2.8)+arrow(...a,...p1,MUTED,2.2)+arrow(...p1,...b,MUTED,2.2);
  return o+text(W-10,30,`shear ${num(f.s,0)} N`,'end',WARM)+text(12,30,'machine','start',BLUE)+text(12,48,'tool face','start',MUTED)+text(W-10,186,`total ${num(f.R,0)} N`,'end',INK)+bar(W,216,'Force along the shear plane',f.s/2000,WARM,num(f.s,0)+' N')},
 talk:(s,f)=>`On the tool face: N = ${num(f.N,0)} N and F = ${num(f.F,0)} N. Each pair stands at a right angle, so all corners lie on one circle over the total force.`,
 goals:[['Find a cut in which the shear force is half of the total force.',(s,f)=>Math.abs(f.s/f.R-.5)<.02],['Bring the shear force to 95% of the total force or more.',(s,f)=>f.s/f.R>=.95]]});

const leaLab=kit([['b',10,60,256,'Friction angle β',deg,2],['a',-10,30,306,'Rake angle α',deg,2],['f',8,60,356,'Shear angle φ',deg,1]],{
 title:'The metal takes the easiest way',hint:'Look for the shear angle with the smallest force.',H:382,start:{b:36,a:10,f:15},demo:u=>({b:36,a:10,f:Math.round(mix(12,56,wave(u)))}),
 // force/(τ·w·t0)
 facts:({b,a,f})=>{const c=f=>Math.cos((b-a)*rad)/(Math.sin(f*rad)*Math.cos((f+b-a)*rad)),best=45+a/2-b/2;return {c,F:f+b-a<89?c(f):Infinity,best,min:c(best)}},
 pic(s,W,f){const x0=34,w=W-54,y0=170,H=136,X=v=>x0+(v-8)/52*w,Y=v=>y0-Math.min(v,10)/10*H;const p=range(8,60,120).filter(v=>v+s.b-s.a<89&&f.c(v)<10);return box(x0,y0,w,H)+pathOf(p.map(v=>[X(v),Y(f.c(v))]),BLUE,2.8)+line(X(clamp(f.best,8,60)),y0,X(clamp(f.best,8,60)),Y(f.min),MUTED,1.4,dash)+dot(X(s.f),Y(Math.min(f.F,10)),WARM)+text(x0+8,24,'cutting force','start',BLUE)+text(x0+w,y0+15,'60°','end',MUTED)+text(x0,y0+15,'8°','start',MUTED)+text(clamp(X(f.best),70,W-60),y0+15,`best ${num(f.best,0)}°`,'middle',INK)+bar(W,216,'Force against the smallest one',f.F===Infinity?1:f.min/f.F,f.F/f.min<1.01?BLUE:WARM,f.F===Infinity?'cannot cut':'× '+num(f.F/f.min,2))},
 talk:()=>'φ = 45° + α/2 − β/2. Less friction or more rake gives a larger shear angle and less force. Real metals follow the trend, not the exact number.',
 goals:[['Find the easiest shear angle.',(s,f)=>f.F/f.min<1.002],['Halve the smallest force of the start by friction and rake, below 2.1.',(s,f)=>f.min<2.1]]});

const besLab=kit([['V',60,300,256,'Speed',mpm,5],['t',1,20,306,'Time to change the tool',unit(' min'),1],['e',0,20,356,'Price of an edge',unit(' €'),1]],{
 title:'The cheapest speed',hint:'Search for the lowest point. A machine minute costs 1 €.',H:382,start:{V:80,t:3,e:5},demo:u=>({V:snap(mix(70,260,wave(u)),5),t:3,e:5}),
 // n = 0.25, C = 300, cutting way 226 m
 facts:({V,t,e})=>{const c=v=>{const m=226/v;return m+1+(t+e)*m/(300/v)**4},T=3*(t+e),b=300/T**.25,T2=3*t;return {c,cost:c(V),T,b,min:c(b),fast:300/T2**.25}},
 pic(s,W,f){const x0=34,w=W-54,y0=170,H=136,X=v=>x0+(v-60)/240*w,Y=v=>y0-Math.min(v,10)/10*H;const cut=v=>226/v+1;return box(x0,y0,w,H)+pathOf(range(60,300,60).map(v=>[X(v),Y(cut(v))]),MUTED,1.8,dash)+pathOf(range(60,300,80).filter(v=>f.c(v)<10).map(v=>[X(v),Y(f.c(v))]),BLUE,2.8)+line(X(clamp(f.b,60,300)),y0,X(clamp(f.b,60,300)),Y(f.min),INK,1.3,dash)+dot(X(s.V),Y(f.cost),WARM)+text(x0+8,24,'€ per part','start',BLUE)+text(x0+w,Y(cut(300))+20,'machine only','end',MUTED)+text(x0+w,y0+15,'300 m/min','end',MUTED)+bar(W,216,'Cost of one part',f.cost/10,f.cost<f.min*1.01?BLUE:WARM,num(f.cost,2)+' €')},
 talk:(s,f)=>`Best life ${num(f.T,0)} min, so ${num(f.b,0)} m/min. For the most parts per hour, ${num(f.fast,0)} m/min. ${s.V<f.b?'You are too slow: machine time costs.':'Faster cuts cost tools.'}`,
 goals:[['Find the cheapest speed within 1% of the cost.',(s,f)=>f.cost<f.min*1.01],['Make a speed of 180 m/min or more the cheapest one.',(s,f)=>f.b>=180]]});

const morLab=kit([['v',50,200,256,'Speed',unit('%'),5],['f',50,200,306,'Feed',unit('%'),5],['d',50,200,356,'Depth',unit('%'),5]],{
 title:'You need more metal per minute',hint:'Raise one after the other to 150%.',H:382,start:{v:100,f:100,d:100},demo:u=>u<.33?{v:snap(mix(100,180,wave(u*3)),5),f:100,d:100}:u<.67?{v:100,f:snap(mix(100,180,wave(u*3-1)),5),d:100}:{v:100,f:100,d:snap(mix(100,180,wave(u*3-2)),5)},
 // V·T^0.2·f^0.4·d^0.15 = C, at 100%: 30 min
 facts:({v,f,d})=>({Q:v*f*d/1e6,T:30*((100/v)*(100/f)**.4*(100/d)**.15)**5,F:f*d/1e4}),
 pic(s,W,f){const R=(y,a,v,m,c,t)=>text(24,y,a,'start',INK)+rect(24,y+7,W-48,13,MUTED,.12)+rect(24,y+7,Math.max(1,clamp(v/m,0,1)*(W-48)),13,c,.65)+text(W-24,y,t,'end',c);return R(38,'metal per minute',f.Q,4,BLUE,`${num(100*f.Q,0)}%`)+R(90,'life of the tool',f.T,90,f.T<15?WARM:BLUE,f.T<1?num(f.T*60,0)+' s':`${num(f.T,f.T<10?1:0)} min`)+R(142,'force on tool and part',f.F,4,INK,`${num(100*f.F,0)}%`)+bar(W,212,'Metal per tool',f.Q*f.T/60,f.Q*f.T<30?WARM:BLUE,`${num(100*f.Q*f.T/30,0)}%`)},
 talk:()=>'V·T^0.2·f^0.4·d^0.15 = C. Speed hurts the tool most, depth least. So: first as deep as possible, then the feed, and the speed last. The surface and the force set the limits.',
 goals:[['Double the metal per minute with a tool life of 15 min or more.',(s,f)=>f.Q>=2&&f.T>=15],['Double it by speed alone. Look at the life.',(s,f)=>s.v===200&&s.f===100&&s.d===100]]});

const codLab=kit([['m',0,1,256,'Code',v=>v?'G91 (from the last point)':'G90 (from the origin)',1],['x',-20,60,306,'X',unit(''),10],['y',-20,60,356,'Y',unit(''),10]],{
 title:'Where will the tool go?',hint:'The tool stands at (30, 20). Change the code.',H:382,start:{m:0,x:50,y:40},demo:u=>({m:Math.floor(u*1.99),x:30,y:20}),
 facts:({m,x,y})=>{const X=m?30+x:x,Y=m?20+y:y;return {X,Y,L:Math.hypot(X-30,Y-20)}},
 pic(s,W,f){const x0=66,y0=146,k=1.32,X=v=>x0+v*k,Y=v=>y0-v*k*1.0;let o='';for(let i=-20;i<=100;i+=20)o+=line(X(i),Y(-20),X(i),Y(80),MUTED,.6);for(let j=-20;j<=80;j+=20)o+=line(X(-20),Y(j),X(100),Y(j),MUTED,.6);o+=arrow(X(0),Y(0),X(100)+8,Y(0),INK,1.8)+arrow(X(0),Y(0),X(0),Y(80)-6,INK,1.8)+dot(X(30),Y(20),BLUE)+(f.L?arrow(X(30),Y(20),X(f.X),Y(f.Y),WARM,3.2):'')+text(X(0)-5,Y(0)+16,'0','end',INK);
  return o+text(W-10,40,`(${num(f.X,0)}, ${num(f.Y,0)})`,'end',WARM)+text(24,188,`N20 ${s.m?'G91':'G90'} G01 X${s.x} Y${s.y} F200`.replaceAll('-','−'),'start',INK)+bar(W,214,'Time at 200 mm/min',f.L/200,BLUE,num(f.L/200*60,0)+' s')},
 talk:s=>s.m?'G91: the numbers are steps from the last point. An error in one step moves all later points.':'G90: the numbers are places on the part, counted from the origin.',
 goals:[['Go to (10, 0) with G91.',(s,f)=>s.m===1&&f.X===10&&f.Y===0],['Move the tool by exactly 50 mm.',(s,f)=>Math.abs(f.L-50)<1e-9]]});

const edgLab=kit([['t',1,100,266,'Thickness of the cut',v=>num(v/2,1)+' µm',1],['r',5,60,316,'Radius of the edge',unit(' µm'),5]],{
 title:'No edge is perfectly sharp',hint:'Take a thinner cut.',H:342,start:{t:80,r:20},demo:u=>({t:Math.round(mix(90,4,wave(u))),r:20}),
 facts:({t,r})=>{const T=t/2;return {T,min:.3*r,rub:T<.3*r,u:3*(200/T)**.3}},
 pic(s,W,f){const k=1.35,R=s.r*k,T=f.T*k,x=W*.52,y=132;let o=area([[14,y-T],[x-R*.4-T*.6,y-T],...(f.rub?range(0,1,12).map(u=>[x-R*.5+u*R*.5,y-T*(1-u)*(1-u*.1)]):[[x,y]]),[W-14,y-(f.rub?T*.35:0)],[W-14,172],[14,172]],WARM,.5,INK)+`<path d="M${n(x)} ${n(y)}A${n(R)} ${n(R)} 0 0 1 ${n(x-R)} ${n(y-R)}L${n(x-R)} 22L${n(W-40)} 22L${n(W-40)} ${n(y-24)}Z" fill="${BLUE}" fill-opacity=".45" stroke="${INK}" stroke-width="1.8"/>`;if(!f.rub)o+=area([[x-R*.4-T*.6,y-T],[x-R-T*.8,Math.max(24,y-R-T*2)],[x-R,Math.max(24,y-R-T*2)],[x-R,y-R],[x-R*.7,y-R*.3]],WARM,.8,INK);
  return o+text(18,30,f.rub?'only rubs':'cuts a chip','start',f.rub?WARM:BLUE)+text(18,50,`needs ${num(f.min,1)} µm`,'start',MUTED)+bar(W,212,'Energy per volume',f.u/15,f.rub?WARM:BLUE,num(f.u,1)+' J/mm³')},
 talk:(s,f)=>f.rub?'Below about 0.3 times the edge radius, the metal is pressed under the tool. It hardens and springs back.':'Thin cuts need more energy per volume, since the round edge always ploughs a little.',
 goals:[['Let the tool only rub.',(s,f)=>f.rub],['Cut a chip of 2 µm or less.',(s,f)=>!f.rub&&f.T<=2]]});

const sagLab=kit([['L',50,600,256,'Free length',mm,50],['d',10,80,306,'Diameter',mm,5],['s',0,1,356,'Far end',v=>v?'held by a centre':'free',1]],{
 title:'The bar runs away from the tool',hint:'The tool pushes with 200 N. Make the bar longer.',H:382,start:{L:100,d:40,s:0},demo:u=>({L:snap(mix(100,420,wave(u)),50),d:40,s:0}),
 facts:({L,d,s})=>{const I=Math.PI*d**4/64,w=200*L**3/((s?109.7:3)*2e5*I)*1000;return {w,e:2*w,q:L/d}},
 pic(s,W,f){const x0=44,y=94,k=(W-90)/600,L=s.L*k,h=Math.max(3,s.d*.42),q=Math.min(38,Math.sqrt(f.w)*2.4),y1=u=>s.s?-q*6.75*u*u*(1-u)*1:-q*u*u*(3-u)/2;const up=range(0,1,30).map(u=>[x0+L*u,y+y1(u)-h/2]),lo=range(0,1,30).map(u=>[x0+L*u,y+y1(u)+h/2]);let o=rect(14,y-46,30,92,MUTED,.75)+area([...up,...lo.reverse()],WARM,.5,INK)+line(x0,y,x0+L,y,MUTED,1,dash);const u=s.s?.62:1,tx=x0+L*u,ty=y+y1(u)+h/2;o+=area([[tx,ty],[tx-9,ty+40],[tx+9,ty+40]],BLUE,.75,INK);if(s.s)o+=area([[x0+L+1,y],[x0+L+22,y-10],[x0+L+22,y+10]],MUTED,.9,INK);
  return o+text(W-14,30,`L/d = ${num(f.q,1)}`,'end',INK)+bar(W,212,'Diameter too large by',f.e/200,f.e>30?WARM:BLUE,f.e>=1000?num(f.e/1000,1)+' mm':num(f.e,f.e<10?1:0)+' µm')},
 talk:s=>s.s?'With a centre at the far end, the bar is about 37 times as stiff. It gets thickest near its middle.':'The sag goes with L³/d⁴. The diameter is wrong by twice the sag. Up to L/d = 3 or 4, a free end is fine.',
 goals:[['Turn a bar of 400 mm or more, 30 mm thick or thinner, with an error below 50 µm.',(s,f)=>s.L>=400&&s.d<=30&&f.e<50],['Get an error of more than 1 mm.',(s,f)=>f.e>1000]]});

// one mode: 250 Hz, damping 3%, 20 N/µm; cutting stiffness 2000 N/mm²
const lob=(()=>{const c=[];for(let j=0;j<14;j++)for(let r=1.004;r<1.5;r+=.004){const a=1-r*r,b=2*.03*r,g=1/Math.hypot(a,b)/20000,ph=Math.atan2(-b,a),th=2*(ph+1.5*Math.PI);c.push([j,60*250*r/(th/2/Math.PI+j),1/(2000*g*2*Math.sin(th/2))])}return c})();
const limAt=N=>{let m=9;for(let j=0;j<14;j++){const c=lob.filter(q=>q[0]===j);for(let i=1;i<c.length;i++){const[a,b]=[c[i-1],c[i]];if((a[1]-N)*(b[1]-N)<=0){const t=a[1]===b[1]?0:(N-a[1])/(b[1]-a[1]);m=Math.min(m,a[2]+t*(b[2]-a[2]))}}}return m};
const LIM=range(1500,16000,145).map(N=>[N,limAt(N)]);
const lobLab=kit([['N',1500,16000,266,'Turns',rpm,100],['b',1,40,316,'Width of the cut',v=>num(v/10,1)+' mm',1]],{
 title:'Why does it sing at one speed only?',hint:'Go up until it chatters. Then change the speed.',H:342,start:{N:4000,b:3},demo:u=>({N:snap(mix(3000,15800,u),100),b:12}),
 facts:({N,b})=>{const l=limAt(N);return {l,bad:b/10>l}},
 pic(s,W,f){const x0=30,w=W-46,y0=122,H=94,X=v=>x0+(v-1500)/14500*w,Y=v=>y0-Math.min(v,4)/4*H;let o=area([[X(1500),Y(4)],...LIM.map(([a,b])=>[X(a),Y(b)]),[X(16000),Y(4)]],WARM,.3)+pathOf(LIM.map(([a,b])=>[X(a),Y(b)]),WARM,2.4)+box(x0,y0,w,H)+dot(X(s.N),Y(s.b/10),f.bad?WARM:BLUE,6)+text(x0+6,24,'chatter','start',WARM)+text(x0+w,y0+16,'16 000 rev/min','end',MUTED);const yy=164,A=f.bad?9:1;o+=area([[x0,184],...range(0,1,120).map(u=>[x0+w*u,yy-A*Math.sin(u*70)]),[x0+w,184]],WARM,.45,INK);
  return o+bar(W,216,'Widest quiet cut here',f.l/4,f.bad?WARM:BLUE,f.l>=4?'over 4 mm':num(f.l,1)+' mm')},
 talk:(s,f)=>f.bad?'The tool cuts into the wave of its last pass and shakes itself. Try another speed: faster can be quieter.':'Quiet. At some speeds, each new wave fits exactly on the last one. There, a much wider cut is possible.',
 goals:[['Make it chatter.',(s,f)=>f.bad],['Cut 2 mm wide or more without chatter.',(s,f)=>s.b>=20&&!f.bad]]});

export const chipLabs={'chip-cards':carLab,'chip-lathe':latLab,'chip-taylor':tayLab,'chip-marks':marLab,'chip-rub':friLab,'chip-tests':tesLab,'chip-mill':milLab,'chip-circle':merLab,'chip-least':leaLab,'chip-best':besLab,'chip-more':morLab,'chip-code':codLab,'chip-edge':edgLab,'chip-sag':sagLab,'chip-lobes':lobLab};
