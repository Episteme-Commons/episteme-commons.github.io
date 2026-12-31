// Figures to play with for heat exchangers: flow, mean, size, balance, dirt, chain, pinch, fresh air, cost, condenser, passes, fault.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
export const eps=(N,c,par)=>par?(1-Math.exp(-N*(1+c)))/(1+c):Math.abs(1-c)<1e-6?N/(1+N):(1-Math.exp(-N*(1-c)))/(1-c*Math.exp(-N*(1-c)));
// a small plot box
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);

// hot stream 100 °C is the smaller one, cold 20 °C, Cr = .8
const flowLab={
 title:'Same way or against each other?',hint:'Make the device larger. Then turn the cold stream round.',height:()=>390,start:{N:15,p:1},demo:u=>({N:snap(mix(2,50,wave(u)),1),p:0}),
 facts({N,p}){const c=.8,e=eps(N/10,c,p),ho=100-80*e,co=20+64*e;return {e,ho,co,T:x=>{if(p){const d=80*(1-Math.exp(-N/10*1.8*x))/1.8;return [100-d,20+.8*d]}const D=100-co,h=100-D/.2*(1-Math.exp(-N/10*.2*x));return [h,h-D*Math.exp(-N/10*.2*x)]}}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-92,y0=206,h=140,Y=T=>y0-(T-10)/95*h,X=x=>x0+x*w,V=range(0,1,40);let o='';for(let i=0;i<20;i++){const [a,b]=f.T((i+.5)/20);o+=free(tint(X(i/20),14,w/20+.5,16,(a-20)/80))+free(tint(X(i/20),34,w/20+.5,16,(b-20)/80))}o+=rect(x0,14,w,16,INK,0)+rect(x0,34,w,16,INK,0)+arrow(x0-26,22,x0-5,22,WARM,3)+(s.p?arrow(x0-26,42,x0-5,42,BLUE,3):arrow(x0+w+26,42,x0+w+5,42,BLUE,3));
  o+=box(x0,y0,w,h)+free(area([...V.map(v=>[X(v),Y(f.T(v)[0])]),...V.slice().reverse().map(v=>[X(v),Y(f.T(v)[1])])],WARM,.12))+pathOf(V.map(v=>[X(v),Y(f.T(v)[0])]),WARM,3)+pathOf(V.map(v=>[X(v),Y(f.T(v)[1])]),BLUE,3)+line(x0,Y(f.co),x0+w,Y(f.co),BLUE,1,dash)+text(x0-6,Y(100)+5,'100','end',WARM)+(s.p?text(x0-6,Y(20)+5,'20','end',BLUE):text(x0+w+6,Y(20)+5,'20','start',BLUE));const a=Y(f.ho),b=Y(f.co);o+=s.p?text(x0+w+6,a+(b-a<16?-3:5),num(f.ho,0),'start',WARM)+text(x0+w+6,b+(b-a<16?13:5),num(f.co,0),'start',BLUE):text(x0+w+6,a+5-(Math.abs(a-Y(20))<16?14:0),num(f.ho,0),'start',WARM)+text(x0-6,b+5+(b-Y(100)<16?14:0),num(f.co,0),'end',BLUE);
  return o+bar(W,244,'Heat, against the most possible',f.e,INK,num(100*f.e,0)+'%')+text(20,280,f.co>f.ho?'the cold stream leaves hotter!':'the cold stream leaves cooler','start',f.co>f.ho?WARM:BLUE)+rail(1,50,W).draw(326,'Size, NTU',num(s.N/10,1),'','')+rail(0,1,W).draw(374,'Cold stream',s.p?'same way':'against','','')},
 grips(s,W){return [grip('N',rail(1,50,W).at(s.N),326,'Size',num(s.N/10,1)),grip('p',rail(0,1,W).at(s.p),374,'Cold stream',s.p?'same way':'against')]},
 move(s,id,x,y,W){return id==='N'?{...s,N:clamp(Math.round(rail(1,50,W).of(x)),1,50)}:{...s,p:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return s.p?`Both streams run to one common temperature. ${s.N>25?'More area no longer helps: the difference is used up.':'So the cold one can never leave hotter than the hot one.'}`:f.co>f.ho?'The cold stream leaves where the hot one comes in. So it can get hotter than the hot outlet.':'The difference stays more even along the way. With more area, the outlets cross.'},
 goals:[{text:'Let the cold stream leave hotter than the hot one.',done(s){const f=flowLab.facts(s);return f.co>f.ho}},{text:'Use the device up: same way, outlets closer than 1 K.',done(s){const f=flowLab.facts(s);return s.p===1&&f.ho-f.co<1}}],
};
flowLab.height=()=>392;

const lm=(a,b)=>Math.abs(a-b)<.01?(a+b)/2:(a-b)/Math.log(a/b);
const meanLab={
 title:'The right mean of the difference',hint:'Drag both ends of the curve.',height:()=>330,start:{a:80,b:20},demo:u=>({a:80,b:snap(mix(80,4,wave(u)),2)}),
 facts:({a,b})=>({lm:lm(a,b),am:(a+b)/2,over:(a+b)/2/lm(a,b)-1}),
 draw(s,W){const f=this.facts(s),x0=46,w=W-80,y0=190,h=160,Y=d=>y0-d/100*h,V=range(0,1,40),D=v=>s.a*(s.b/s.a)**v;let o=box(x0,y0,w,h)+free(area([[x0,y0],...V.map(v=>[x0+v*w,Y(D(v))]),[x0+w,y0]],WARM,.25))+pathOf(V.map(v=>[x0+v*w,Y(D(v))]),WARM,3)+line(x0,Y(s.a),x0+w,Y(s.b),MUTED,1.4,dash)+rect(x0,Y(f.lm),w,y0-Y(f.lm),INK,0)+line(x0,Y(f.lm),x0+w,Y(f.lm),INK,2);return o+text(x0-6,Y(0)+5,'0','end',MUTED)+text(x0-6,Y(100)+5,'100 K','end',MUTED)+text(x0+w,y0+18,'along the wall','end',MUTED)+bar(W,242,'Logarithmic mean',f.lm/100,INK,num(f.lm,1)+' K')+bar(W,288,'Simple mean',f.am/100,MUTED,num(f.am,1)+' K')+text(20,322,`simple mean: ${num(100*f.over,f.over<.1?1:0)}% too large`,'start',f.over>.05?WARM:BLUE)},
 grips(s,W){const Y=d=>190-d*1.6;return [grip('a',46,Y(s.a),'First end',num(s.a,0)+' K'),grip('b',W-34,Y(s.b),'Second end',num(s.b,0)+' K')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap((190-y)/1.6,2),2,98)}},
 says(s){const f=this.facts(s);return s.a===s.b?'Both ends are equal, so the difference is the same everywhere. The formula gives 0/0, but the mean is simply this value.':`The difference falls like an exponential, so it sags below the straight line. The box under the black line is as large as the area under the curve. ${f.over<.05?'If the ends differ by less than a factor of 2, the simple mean is nearly right.':''}`},
 goals:[{text:'Make both ends equal.',done:s=>s.a===s.b},{text:'Let the simple mean be 50% too large.',done(s){return meanLab.facts(s).over>=.5}}],
};

const sizeLab={
 title:'When is a device large enough?',hint:'Drag the point to a larger size. Then change the ratio of the streams.',height:()=>360,start:{N:10,c:10},demo:u=>({N:snap(mix(2,58,wave(u)),1),c:10}),
 facts:({N,c})=>({k:eps(N/10,c/10,0),p:eps(N/10,c/10,1),g:eps(N/5,c/10,0)-eps(N/10,c/10,0)}),
 draw(s,W){const f=this.facts(s),x0=42,w=W-66,y0=196,h=164,X=N=>x0+N/60*w,Y=e=>y0-e*h,V=range(0,60,60);let o=box(x0,y0,w,h)+[0,.5,1].map(e=>line(x0,Y(e),x0+w,Y(e),MUTED,.6)+text(x0-6,Y(e)+5,100*e+(e===1?'%':''),'end',MUTED)).join('')+[2,4].map(v=>text(X(v*10),y0+18,v,'middle',MUTED)).join('')+text(x0+w,y0+18,'NTU 6','end',MUTED)+pathOf(V.map(v=>[X(v),Y(eps(v/10,s.c/10,1))]),BLUE,2.4)+pathOf(V.map(v=>[X(v),Y(eps(v/10,s.c/10,0))]),WARM,3)+line(X(s.N),y0,X(s.N),Y(f.k),MUTED,1,dash)+dot(X(s.N),Y(f.p),BLUE,4);
  return o+bar(W,246,'Against each other',f.k,WARM,num(100*f.k,0)+'%')+bar(W,288,'Same way',f.p,BLUE,num(100*f.p,0)+'%')+rail(0,10,W).draw(346,'Smaller stream / larger stream',num(s.c/10,1),'','')},
 grips(s,W){const f=this.facts(s);return [grip('N',42+s.N/60*(W-66),196-164*f.k,'Size',num(s.N/10,1)),grip('c',rail(0,10,W).at(s.c),346,'Ratio',num(s.c/10,1))]},
 move(s,id,x,y,W){return id==='N'?{...s,N:clamp(Math.round((x-42)/(W-66)*60),1,60)}:{...s,c:clamp(Math.round(rail(0,10,W).of(x)),0,10)}},
 says(s){const f=this.facts(s);return s.c===0?'One stream boils or condenses, so its temperature stays. Now all types follow the same curve: 1 − e^(−NTU).':`Twice the size would bring ${num(100*f.g,0)} more points. ${f.g<.08?'The first square metres do most of the work.':'Here more area still pays.'}`},
 goals:[{text:'Reach 80% with equal streams.',done(s){return s.c===10&&sizeLab.facts(s).k>=.799}},{text:'Make both curves the same.',done:s=>s.c===0}],
};
sizeLab.height=()=>364;

const balanceLab={
 title:'The smaller stream changes more',hint:'Open the valve of the water. Then change the oil.',height:()=>380,start:{h:20,c:20},demo:u=>({h:20,c:snap(mix(5,60,wave(u)),1)}),
 // C in 0.1 kW/K, UA 4 kW/K, counterflow, 100 and 20 °C
 facts:({h,c})=>{const H=h/10,C=c/10,m=Math.min(H,C),M=Math.max(H,C),e=eps(4/m,m/M,0),Q=e*m*80;return {Q,ho:100-Q/H,co:20+Q/C,e}},
 draw(s,W){const f=this.facts(s);let o='';const S=(y,C,a,b,l,r,k)=>{const h=10+C*.6;for(let i=0;i<20;i++)o+=free(tint(50+(W-100)*i/20,y-h/2,(W-100)/20+.5,h,(mix(a,b,(i+.5)/20)-20)/80));o+=rect(50,y-h/2,W-100,h,INK,0);o+=k>0?arrow(24,y,44,y,WARM,4):arrow(W-24,y,W-44,y,BLUE,4);o+=text(k>0?W-44:44,y+5,num(k>0?b:a,0)+'°',k>0?'start':'end',k>0?WARM:BLUE)+text(W/2,y-h/2-7,l,'middle',INK)};S(58,s.h,100,f.ho,'oil, comes with 100 °C','',1);S(132,s.c,f.co,20,'water, comes with 20 °C','',-1);
  return o+bar(W,198,'Oil cools by',(100-f.ho)/80,WARM,num(100-f.ho,0)+' K')+bar(W,240,'Water warms by',(f.co-20)/80,BLUE,num(f.co-20,0)+' K')+text(20,274,`heat: ${num(f.Q,0)} kW on both sides`,'start',INK)+rail(5,60,W).draw(318,'Oil, ṁ·c',num(s.h/10,1)+' kW/K','','')+rail(5,60,W).draw(366,'Water, ṁ·c',num(s.c/10,1)+' kW/K','','')},
 grips(s,W){return [grip('h',rail(5,60,W).at(s.h),318,'Oil',num(s.h/10,1)+' kW/K'),grip('c',rail(5,60,W).at(s.c),366,'Water',num(s.c/10,1)+' kW/K')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(Math.round(rail(5,60,W).of(x)),5,60)}},
 says(s){return s.h===s.c?'Equal streams: both change by the same number of kelvin.':`The ${s.h<s.c?'oil':'water'} is the smaller stream, so its temperature changes more. The product ṁ·c·ΔT is the same on both sides.`},
 goals:[{text:'Heat the water above 90 °C.',done(s){return balanceLab.facts(s).co>90}},{text:'Cool the oil below 25 °C.',done(s){return balanceLab.facts(s).ho<25}}],
};

const dirtLab={
 title:'When should you clean?',hint:'Choose the days between two cleanings. Then change the speed of the water.',height:()=>370,start:{d:240,v:10},demo:u=>({d:snap(mix(300,20,wave(u)),10),v:10}),
 // R = Rmax (1-e^(-t/60)), Rmax = .0006/v^1.5; Uclean 1000; a cleaning takes 5 days
 facts:({d,v})=>{const R=.0006/(v/10)**1.5,U=t=>1/(1/1000+R*(1-Math.exp(-t/60)));let s=0;for(let i=0;i<200;i++)s+=U(d*(i+.5)/200)*d/200;return {U,mean:s/(d+5)/1000,end:U(d),R}},
 best:v=>range(10,360,35).reduce((a,b)=>dirtLab.facts({d:b,v}).mean>dirtLab.facts({d:a,v}).mean?b:a),
 draw(s,W){const f=this.facts(s),x0=46,w=W-70,y0=170,h=130,X=t=>x0+t/365*w,Y=u=>y0-(u-400)/650*h;let o=box(x0,y0,w,h)+text(x0-6,Y(1000)+5,'1000','end',MUTED)+text(x0-6,Y(500)+5,'500','end',MUTED)+text(x0+6,y0-h-4,'U','start',INK)+text(x0+w,y0+18,'one year','end',MUTED);for(let t=0;t<365;t+=s.d+5){const e=Math.min(365,t+s.d);o+=free(area([[X(t),y0],...range(0,e-t,24).map(q=>[X(t+q),Y(f.U(q))]),[X(e),y0]],WARM,.18))+pathOf(range(0,e-t,24).map(q=>[X(t+q),Y(f.U(q))]),WARM,2.6);if(e<365)o+=free(rect(X(e),y0-h,Math.max(2,X(e+5)-X(e)),h,BLUE,.5))}
  return o+bar(W,222,'Heat over the year, against clean',(f.mean-.4)/.6,INK,num(100*f.mean,1)+'%')+text(20,262,`${num(365/(s.d+5),1)} cleanings a year, 5 days each`,'start',BLUE)+rail(10,360,W).draw(312,'Clean after',num(s.d,0)+' days','','')+rail(5,25,W).draw(360,'Speed of the water',num(s.v/10,1)+' m/s','','')},
 grips(s,W){return [grip('d',rail(10,360,W).at(s.d),312,'Clean after',num(s.d,0)+' days'),grip('v',rail(5,25,W).at(s.v),360,'Speed',num(s.v/10,1)+' m/s')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(10,360,W).of(x),10),10,360)}:{...s,v:clamp(Math.round(rail(5,25,W).of(x)),5,25)}},
 says(s){const b=this.best(s.v);return s.d<b-20?'So often? Now the days of standstill cost more than the dirt.':s.d>b+20?'The dirt grows fast at first and then reaches a limit. The device works badly for most of the year.':'This is about the best: the loss by dirt and the loss by standstill balance.'},
 goals:[{text:'Find the best time at 1 m/s (within 20 days).',done(s){return s.v===10&&Math.abs(s.d-dirtLab.best(10))<=20}},{text:'Reach 87% of the clean device.',done(s){return dirtLab.facts(s).mean>=.87}}],
};

const chainLab={
 title:'Which side should you improve?',hint:'Raise h in the water. Then help the air.',height:()=>390,start:{i:36,o:17,f:1},demo:u=>({i:36,o:17,f:Math.round(mix(1,20,wave(u)))}),
 // h = 10^(x/10); wall 1 mm steel k = 15
 facts:({i,o,f})=>{const a=10**(i/10),b=10**(o/10),A=1/a,C=1/(b*(1+.85*(f-1))),B=.001/15;return {a,b,A,B,C,U:1/(A+B+C)}},
 draw(s,W){const f=this.facts(s),x0=20,w=W-40,R=f.A+f.B+f.C;let o=free(rect(20,22,W/2-24,84,BLUE,.28))+rect(W/2-4,22,8,84,INK,.5)+free(rect(W/2+4,22,W/2-24,84,WARM,.14))+text(28,38,'water','start',BLUE)+text(W-28,38,'air','end',WARM);const k=Math.min(10,Math.round(1+(s.f-1)*.45));if(s.f>1)for(let i=0;i<k;i++)o+=line(W/2+4,30+68*(i+.5)/k,W/2+56,30+68*(i+.5)/k,INK,2.4);
  let x=x0;for(const [v,c,t] of [[f.A,BLUE,'water'],[f.B,INK,'wall'],[f.C,WARM,'air']]){const l=w*v/R;o+=rect(x,140,Math.max(1,l),22,c,.75);if(l>44)o+=text(x+l/2,133,t,'middle',INK);x+=l}
  return o+text(20,182,'share of the resistance','start',MUTED)+bar(W,216,'U for each m² of tube',Math.log10(f.U/10)/2.6,INK,num(f.U,f.U<100?1:0)+' W/(m²·K)')+rail(23,43,W).draw(276,'h of the water',num(f.a,0),'','')+rail(10,37,W).draw(326,'h of the air',num(f.b,0),'','')+rail(1,20,W).draw(376,'Fins: area on the air side',num(s.f,0)+' ×','','')},
 grips(s,W){return [grip('i',rail(23,43,W).at(s.i),276,'h of the water',num(10**(s.i/10),0)),grip('o',rail(10,37,W).at(s.o),326,'h of the air',num(10**(s.o/10),0)),grip('f',rail(1,20,W).at(s.f),376,'Fins',num(s.f,0)+' ×')]},
 move(s,id,x,y,W){return id==='i'?{...s,i:clamp(Math.round(rail(23,43,W).of(x)),23,43)}:id==='o'?{...s,o:clamp(Math.round(rail(10,37,W).of(x)),10,37)}:{...s,f:clamp(Math.round(rail(1,20,W).of(x)),1,20)}},
 says(s){const f=this.facts(s),R=f.A+f.B+f.C;return f.C/R>.7?`The air holds ${num(100*f.C/R,0)}% of the resistance. A better h in the water changes nearly nothing.`:f.A/R>.5?'Now the water side is the brake.':'The sides are more balanced now. This is what fins are for: they stand on the side with the small h.'},
 goals:[{text:'Raise U ten times with fins alone.',done(s){return s.i===36&&s.o===17&&chainLab.facts(s).U>=10*chainLab.facts({i:36,o:17,f:1}).U}},{text:'Make the water side the largest resistance.',done(s){const f=chainLab.facts(s);return f.A>f.B+f.C}}],
};

const pinchLab={
 title:'The narrow place in a boiler',hint:'Make more steam. Then lower the pressure.',height:()=>390,start:{m:50,p:60},demo:u=>({m:snap(mix(40,85,wave(u)),1),p:60}),
 // gas 600 °C, C 600 kW/K; feed water 60 °C; steam to 570 °C; Tsat = 100 p^.25 (bar); m in kg/s
 facts:({m,p})=>{const Ts=100*p**.25,L=2257*((374-Ts)/274)**.38,q3=2.7*(570-Ts),q1=4.5*(Ts-60),C=600,a=600-m*q3/C,b=a-m*L/C,c=b-m*q1/C;return {Ts,L,Q:[m*q3/1000,m*L/1000,m*q1/1000],a,b,c,pinch:Math.min(b-Ts),out:c}},
 draw(s,W){const f=this.facts(s),x0=44,w=W-64,y0=196,h=166,QT=230,Q=f.Q,X=q=>x0+Math.min(1,q/QT)*w,Y=T=>y0-clamp(T,0,650)/650*h,S=Q[0]+Q[1]+Q[2],bad=f.pinch<=0;let o=box(x0,y0,w,h)+[200,400,600].map(T=>text(x0-6,Y(T)+5,T,'end',MUTED)).join('')+line(X(0),Y(600),X(S),Y(f.c),WARM,3)+pathOf([[X(0),Y(570)],[X(Q[0]),Y(f.Ts)],[X(Q[0]+Q[1]),Y(f.Ts)],[X(S),Y(60)]],BLUE,3)+line(X(Q[0]+Q[1]),Y(f.b),X(Q[0]+Q[1]),Y(f.Ts),INK,3)+text(X(Q[0]+Q[1])-4,Y(f.Ts)+19,'pinch','end',INK)+text(X(S)-4,Y(f.c)-9,num(f.c,0)+'°','end',WARM);
  return o+text(x0+w,y0+18,'heat passed on','end',MUTED)+bar(W,242,'Pinch',f.pinch/150,bad?WARM:INK,bad?'impossible':num(f.pinch,0)+' K')+bar(W,284,'Heat used from the gas',(600-f.c)/560,BLUE,num(100*(600-f.c)/560,0)+'%')+rail(20,90,W).draw(332,'Steam',num(s.m,0)+' kg/s','','')+rail(5,120,W).draw(380,'Pressure',num(s.p,0)+' bar','','')},
 grips(s,W){return [grip('m',rail(20,90,W).at(s.m),332,'Steam',num(s.m,0)+' kg/s'),grip('p',rail(5,120,W).at(s.p),380,'Pressure',num(s.p,0)+' bar')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(Math.round(rail(20,90,W).of(x)),20,90)}:{...s,p:clamp(snap(rail(5,120,W).of(x),5),5,120)}},
 says(s){const f=this.facts(s);return f.pinch<=0?'The lines cross: here the gas would be colder than the boiling water. No area in the world can do this.':f.pinch<16?'A good design: 5 to 15 K are left. A smaller pinch needs much more area.':'Water boils at one temperature, so its line has a flat step. The gas comes closest to it where the boiling starts. This place limits the steam, not the cold end.'},
 goals:[{text:'Bring the pinch to 5 to 15 K.',done(s){const p=pinchLab.facts(s).pinch;return p>=5&&p<=15}},{text:'Use 80% of the heat of the gas, with a pinch of 5 K or more.',done(s){const f=pinchLab.facts(s);return f.pinch>=5&&(600-f.c)/560>=.8}}],
};
pinchLab.height=()=>400;

const freshLab={
 title:'Fresh air without losing the heat',hint:'Let it get cold outside. Then improve the exchanger.',height:()=>370,start:{T:5,e:0},demo:u=>({T:-5,e:snap(mix(0,90,wave(u)),5)}),
 // 0.06 kg/s, room 21 °C
 facts:({T,e})=>{const d=21-T;return {in:T+e/100*d,out:21-e/100*d,Q:.06*1005*d*(1-e/100),all:.06*1005*d}},
 draw(s,W){const f=this.facts(s),q=T=>clamp((T+15)/36,0,1),cx=W/2,cy=92;let o=rect(W-92,34,72,116,'var(--paper,#fff)',1)+free(rect(W-91,35,70,114,WARM,.18))+text(W-56,140,'room 21°','middle',WARM)+line(W-92,34,W-56,14,INK,2)+line(W-20,34,W-56,14,INK,2);const P=(x0,y0,x1,y1,a,b)=>{let z='';for(let i=0;i<14;i++){const v=i/14,x=mix(x0,x1,v),y=mix(y0,y1,v),X=mix(x0,x1,v+1/14),Y=mix(y0,y1,v+1/14);z+=line(x,y,X,Y,q(mix(a,b,v))>.5?WARM:BLUE,13).replace('/>',` opacity="${n(.35+Math.abs(q(mix(a,b,v))-.5)*1.3)}"/>`)}return z};
  o+=P(24,66,cx-22,66,s.T,s.T)+P(cx-22,66,cx+22,118,s.T,f.in)+P(cx+22,118,W-92,118,f.in,f.in)+P(W-92,66,cx+22,66,21,21)+P(cx+22,66,cx-22,118,21,f.out)+P(cx-22,118,24,118,f.out,f.out)+area([[cx,54],[cx+38,92],[cx,130],[cx-38,92]],INK,.08,INK);o+=arrow(24,66,44,66,INK,2)+arrow(44,118,24,118,INK,2)+text(20,50,num(s.T,0)+' °C','start',BLUE)+text(20,144,num(f.out,0)+' °C','start',f.out<0?BLUE:WARM)+text(cx+52,142,num(f.in,0)+'°','middle',WARM);
  return o+bar(W,196,'Heat the room must add',f.Q/2500,WARM,num(f.Q,0)+' W')+text(20,234,f.out<0?'the used air freezes: ice!':'no ice','start',f.out<0?WARM:BLUE)+rail(-20,15,W).draw(290,'Outside',num(s.T,0)+' °C','','')+rail(0,95,W).draw(342,'Effectiveness',num(s.e,0)+'%','','')},
 grips(s,W){return [grip('T',rail(-20,15,W).at(s.T),290,'Outside',num(s.T,0)+' °C'),grip('e',rail(0,95,W).at(s.e),342,'Effectiveness',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(Math.round(rail(-20,15,W).of(x)),-20,15)}:{...s,e:clamp(snap(rail(0,95,W).of(x),5),0,95)}},
 says(s){const f=this.facts(s);return f.out<0?'A very good exchanger cools the used air below 0 °C. Its moisture freezes and blocks the channels. Then a part of the cold air must go round it.':s.e?`The used air warms the fresh air. ${num(s.e,0)}% of the loss is saved.`:'Without an exchanger, all heat of the used air is lost.'},
 goals:[{text:'Keep the loss below 300 W at −10 °C or colder.',done(s){return s.T<=-10&&freshLab.facts(s).Q<300}},{text:'At −10 °C or colder, take the best step without ice.',done(s){return s.T<=-10&&freshLab.facts(s).out>=0&&freshLab.facts({T:s.T,e:s.e+5}).out<0}}],
};
freshLab.height=()=>358;

const costLab={
 title:'How large is best?',hint:'Drag the size to the best place. Then let energy get dearer.',height:()=>370,start:{N:50,s:60},demo:u=>({N:snap(mix(5,90,wave(u)),1),s:90}),
 // device 1000 per NTU and year; s euros per percent
 facts:({N,s})=>{const x=N/10,g=s*100*x/(1+x),c=1000*x;return {g,c,win:g-c,best:Math.sqrt(s/10)-1}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-54,y0=196,h=166,top=Math.max(6000,s.s*93),X=N=>x0+N/100*w,Y=v=>y0-clamp(v/top,0,1)*h,V=range(0,100,60);let o=box(x0,y0,w,h)+pathOf(V.map(v=>[X(v),Y(this.facts({N:v,s:s.s}).g)]),BLUE,2.8)+pathOf(V.filter(v=>v*100<=top).map(v=>[X(v),Y(100*v)]),INK,2.8)+line(X(s.N),Y(f.c),X(s.N),Y(f.g),f.win>0?BLUE:WARM,6)+text(x0+w,Y(this.facts({N:100,s:s.s}).g)-9,'saved energy','end',BLUE)+text(X(top/100*.38)+8,Y(top*.38)+16,'device','start',INK)+[2,4,6,8].map(v=>text(X(v*10),y0+18,v,'middle',MUTED)).join('')+text(x0+w,y0+18,'NTU','end',MUTED);
  const best=this.facts({N:f.best*10,s:s.s}).win;return o+bar(W,250,'Win for each year',f.win/Math.max(1,best),f.win>0?BLUE:WARM,num(f.win,0)+' €')+rail(1,100,W).draw(306,'Size, NTU',num(s.N/10,1),'','')+rail(20,400,W).draw(356,'Value of 1% saved',num(s.s,0)+' €','','')},
 grips(s,W){return [grip('N',rail(1,100,W).at(s.N),306,'Size',num(s.N/10,1)),grip('s',rail(20,400,W).at(s.s),356,'Value',num(s.s,0)+' €')]},
 move(s,id,x,y,W){return id==='N'?{...s,N:clamp(Math.round(rail(1,100,W).of(x)),1,100)}:{...s,s:clamp(snap(rail(20,400,W).of(x),10),20,400)}},
 says(s){const f=this.facts(s);return f.win<0?'This device costs more than it saves.':s.N/10>f.best+.3?'The last pieces of area cost more than they bring.':s.N/10<f.best-.3?'One more piece of area still brings more than it costs.':'Here both curves have the same slope: the next euro just comes back. This is the best size.'},
 goals:[{text:'Find the best size at 60 € (within 0.2).',done(s){return s.s===60&&Math.abs(s.N/10-costLab.facts(s).best)<=.2}},{text:'Make a size of 4 or more the best one.',done(s){const f=costLab.facts(s);return s.N>=40&&Math.abs(s.N/10-f.best)<=.3}}],
};

const condLab={
 title:'Cold water makes a good vacuum',hint:'Let the river get warmer. Then pump more water.',height:()=>380,start:{T:15,m:50},demo:u=>({T:snap(mix(5,30,wave(u)),1),m:50}),
 // 2000 MW, UA 330 MW/K
 facts:({T,m})=>{const C=4.18*m,r=2000/C,N=330/C,t=r/(Math.exp(N)-1),Ts=T+r+t;return {r,t,Ts,p:10*Math.exp(16.57-3978/(Ts+233.5)),out:T+r}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-92,y0=176,h=140,Y=T=>y0-clamp(T,0,60)/60*h,N=330/(4.18*s.m),V=range(0,1,30),T=v=>f.Ts-(f.Ts-s.T)*Math.exp(-N*v);let o=box(x0,y0,w,h)+line(x0,Y(f.Ts),x0+w,Y(f.Ts),WARM,3)+free(area([...V.map(v=>[x0+v*w,Y(T(v))]),[x0+w,Y(f.Ts)],[x0,Y(f.Ts)]],WARM,.14))+pathOf(V.map(v=>[x0+v*w,Y(T(v))]),BLUE,3)+text(x0+8,Y(f.Ts)-9,`steam ${num(f.Ts,0)} °C`,'start',WARM)+text(x0-6,Y(s.T)+5,num(s.T,0)+'°','end',BLUE)+text(x0+w+6,Y(f.out)+5+(f.t<5?6:0),num(f.out,0)+'°','start',BLUE)+text(x0+w,y0+18,'through the tubes','end',MUTED);
  return o+bar(W,226,'Pressure in the condenser',f.p/150,f.p>80?WARM:INK,num(f.p,0)+' mbar')+text(20,262,`${num(f.r,1)} K warmer river water, ${num(f.t,1)} K at the end`,'start',MUTED)+rail(2,32,W).draw(314,'River',num(s.T,0)+' °C','','')+rail(20,90,W).draw(364,'Water',num(s.m,0)+' m³/s','','')},
 grips(s,W){return [grip('T',rail(2,32,W).at(s.T),314,'River',num(s.T,0)+' °C'),grip('m',rail(20,90,W).at(s.m),364,'Water',num(s.m,0)+' m³/s')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(Math.round(rail(2,32,W).of(x)),2,32)}:{...s,m:clamp(Math.round(rail(20,90,W).of(x)),20,90)}},
 says(s){const f=this.facts(s);return f.p>100?'The back pressure is high, so the turbine loses power. This happens in hot summers.':f.r>10?'The water warms up a lot. For the fish in the river, often less than 10 K are allowed.':'Steam gets water at one temperature. This lies above the river by the rise of the water plus some kelvin at the end. The colder the steam, the lower the pressure behind the turbine.'},
 goals:[{text:'Get a vacuum below 30 mbar.',done(s){return condLab.facts(s).p<30}},{text:'Keep below 60 mbar with a river of 25 °C or more.',done(s){return s.T>=25&&condLab.facts(s).p<60}}],
};

const Fcorr=(P,R)=>{if(P<=0)return 1;const S=Math.hypot(R,1),q=(2-P*(R+1-S))/(2-P*(R+1+S));if(!(q>0)||R*P>=1)return 0;const A=Math.abs(R-1)<1e-4?P/(1-P):Math.log((1-P)/(1-R*P))/(R-1);const f=S*A/Math.log(q);return f>0&&f<=1.0001?f:0};
const passLab={
 title:'Tubes that go there and back',hint:'Let the water get warmer. Watch the factor F.',height:()=>390,start:{h:70,c:35},demo:u=>({h:70,c:snap(mix(25,60,wave(u)),1)}),
 // hot 100 -> h, cold 20 -> c, one shell, two tube passes
 facts:({h,c})=>{const P=(c-20)/80,R=(100-h)/(c-20);return {P,R,F:Fcorr(P,R)}},
 draw(s,W){const f=this.facts(s),x0=40,w=W-80,y=30,H=84;let o=`<rect x="${x0}" y="${y}" width="${w}" height="${H}" rx="20" fill="${WARM}" fill-opacity=".16" stroke="${INK}" stroke-width="2.4"/>`;for(const i of [.3,.5,.7])o+=line(x0+w*i,i===.5?y+26:y,x0+w*i,i===.5?y+H:y+H-26,INK,2);const yy=[y+30,y+H-30];o+=pathOf([[x0,yy[1]],[x0+w-22,yy[1]],...range(0,1,10).map(v=>[x0+w-22+12*Math.sin(Math.PI*v),yy[1]-(yy[1]-yy[0])*(1-Math.cos(Math.PI*v))/2]),[x0,yy[0]]],BLUE,5)+arrow(16,yy[1],x0-2,yy[1],BLUE,3)+arrow(x0-2,yy[0],16,yy[0],BLUE,3)+arrow(x0+w*.14,8,x0+w*.14,y-2,WARM,3)+arrow(x0+w*.86,y+H,x0+w*.86,y+H+20,WARM,3)+text(x0+w*.14+10,20,'100 °C','start',WARM)+text(x0+w*.86-10,y+H+18,num(s.h,0)+' °C','end',WARM)+text(16,yy[1]+20,'20°','start',BLUE)+text(16,yy[0]-10,num(s.c,0)+'°','start',BLUE);
  return o+bar(W,176,'Factor F',f.F,f.F<.75?WARM:BLUE,f.F?num(f.F,2):'impossible')+line(20+(W-40)*.75,170,20+(W-40)*.75,190,INK,2)+text(20,214,`needs ${f.F?num(1/f.F,2)+' ×':'endless'} the area of pure counterflow`,'start',MUTED)+rail(30,98,W).draw(272,'Oil leaves with',num(s.h,0)+' °C','','')+rail(22,90,W).draw(324,'Water leaves with',num(s.c,0)+' °C','','')},
 grips(s,W){return [grip('h',rail(30,98,W).at(s.h),272,'Oil out',num(s.h,0)+' °C'),grip('c',rail(22,90,W).at(s.c),324,'Water out',num(s.c,0)+' °C')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(Math.round(rail(30,98,W).of(x)),30,98)}:{...s,c:clamp(Math.round(rail(22,90,W).of(x)),22,90)}},
 says(s){const f=this.facts(s);return !f.F?'One shell with two passes cannot do this, however large it is. Take two shells in a row, or pure counterflow.':f.F<.75?'Below 0.75, F falls like a cliff: a small error in the data needs much more area. Avoid this region.':'Half of the water runs with the oil, half against it. So the device is a bit worse than pure counterflow: Q = U·A·F·ΔT_lm.'},
 goals:[{text:'Go over the cliff: F below 0.75.',done(s){return passLab.facts(s).F<.75}},{text:'Water leaves hotter than the oil, but F stays above 0.75.',done(s){return s.c>s.h&&passLab.facts(s).F>.75}}],
};
passLab.height=()=>340;

const faultLab={
 title:'Dirt or a leaking bypass?',hint:'Bring in one fault at a time. Compare the signs.',height:()=>390,start:{d:0,b:0},demo:u=>({d:snap(mix(0,100,wave(u)),5),b:0}),
 // hot 90 °C, cold 20 °C, equal C, NTU 2; dirt adds resistance and pressure loss, bypass takes a share of the hot stream
 facts:({d,b})=>{const x=1-b/200,UA=2/(1/(.5+.5*x**.8)+d/100*.8),r=1/x,m=Math.min(1,x),N=UA/m,e=eps(N,m,0),Q=e*m*70;return {out:90-Q,cold:20+Q,UA:UA/2,dp:x**1.8*(1+d/100*1.6),Q:Q/70/(2/3)}},
 draw(s,W){const f=this.facts(s),x0=60,w=W-120,y=40,H=66;let o=rect(x0,y,w,H,'var(--paper,#fff)',1);for(let i=0;i<5;i++){const yy=y+H*(i+.5)/5;o+=line(x0,yy,x0+w,yy,WARM,8)+(s.d?line(x0,yy-4,x0+w,yy-4,INK,.6+s.d*.035)+line(x0,yy+4,x0+w,yy+4,INK,.6+s.d*.035):'')}o+=pathOf([[14,y+H/2],[x0,y+H/2]],WARM,5)+arrow(x0+w,y+H/2,W-12,y+H/2,WARM,5);if(s.b)o+=pathOf([[34,y+H/2],[34,y+H+22],[W-36,y+H+22],[W-36,y+H/2]],WARM,1+s.b*.07);else o+=pathOf([[34,y+H/2],[34,y+H+22],[W-36,y+H+22],[W-36,y+H/2]],MUTED,1,dash);o+=text(W/2,y+H+17-1,'bypass','middle',s.b?WARM:MUTED)+text(14,y+6,'90°','start',WARM)+text(W-14,y+6,num(f.out,0)+'°','end',WARM);
  return o+bar(W,174,'Heat',f.Q,INK,num(100*f.Q,0)+'%')+bar(W,218,'UA from the data',f.UA,BLUE,num(100*f.UA,0)+'%')+bar(W,262,'Pressure loss',f.dp/2.7,WARM,num(100*f.dp,0)+'%')+rail(0,100,W).draw(322,'Dirt in the tubes',num(s.d,0)+'%','','')+rail(0,100,W).draw(374,'Bypass lets through',num(s.b/2,0)+'%','','')},
 grips(s,W){return [grip('d',rail(0,100,W).at(s.d),322,'Dirt',num(s.d,0)+'%'),grip('b',rail(0,100,W).at(s.b),374,'Bypass',num(s.b/2,0)+'%')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(0,100,W).of(x),5),0,100)}},
 says(s){return s.d&&s.b?'Two faults at once can hide each other: the pressure loss may even look normal. Then look at UA.':s.d?'Dirt: UA falls slowly, and the pressure loss grows, as the tubes get narrow.':s.b?'Bypass: the outlet gets hotter as with dirt, but the pressure loss falls. This is the sign that tells them apart.':'A healthy device. Each fault makes the outlet hotter. How can you tell them apart?'},
 goals:[{text:'Lose 20% of the heat with a falling pressure loss.',done(s){const f=faultLab.facts(s);return f.Q<=.8&&f.dp<1}},{text:'Hide both faults: heat below 80%, pressure loss within 5% of normal.',done(s){const f=faultLab.facts(s);return f.Q<.8&&Math.abs(f.dp-1)<=.05}}],
};

export const swapLabs={'hx-flow':flowLab,'hx-mean':meanLab,'hx-size':sizeLab,'hx-balance':balanceLab,'hx-dirt':dirtLab,'hx-chain':chainLab,'hx-pinch':pinchLab,'hx-fresh':freshLab,'hx-cost':costLab,'hx-cond':condLab,'hx-pass':passLab,'hx-fault':faultLab};
