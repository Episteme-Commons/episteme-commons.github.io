// Figures to play with for matter that spreads: random walk, Fick, wet surface, analogy, pool, cup, Stefan flow, Sieverts, drops, bottleneck, tower, walls, blowing, hydrogen.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const spot=(x,y,c,r=2.4)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const rnd=i=>(i*.7549+.31)%1,rnd2=i=>(i*.5698+.17)%1;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const root=(f,a,b)=>{const up=f(b)>0;for(let i=0;i<50;i++){const m=(a+b)/2;(f(m)>0)===up?b=m:a=m}return (a+b)/2};
// saturated vapour: pressure in kPa, density in g/m³
export const pSat=T=>.6112*Math.exp(17.62*T/(243.12+T));
export const rhoV=(T,rh=1)=>rh*pSat(T)/(.4615*(T+273.15))*1000;
// wet-bulb temperature in °C from the balance of heat and vapour, 0.0665 kPa/K at 1 bar
export const wetBulb=(T,p)=>root(t=>pSat(t)-p-.0665*(T-t),-20,T);
const D=25e-6;

const span=t=>t<90?num(t,0)+' s':t<5400?num(t/60,0)+' min':t<1.3e5?num(t/3600,0)+' h':t<4e6?num(t/86400,0)+' days':num(t/2.63e6,0)+' months';
const walkLab=kit([['l',0,7.5,236,'Time',v=>span(10**v),.05],['m',0,1,286,'Fluid',v=>v?'calm water':'calm air',1]],{
 title:'Spreading without any wind',hint:'Let time pass. Then change the fluid.',H:310,start:{l:0,m:0},demo:u=>({l:snap(mix(0,3,wave(u)),.05),m:0}),
 facts:({l,m})=>({s:Math.sqrt(2*(m?.0015:25)*10**l)}),
 pic(s,W,f){const w=W-40;let o=free(rect(20,24,w,118,s.m?BLUE:MUTED,.14))+rect(20,24,w,118,INK,0);for(let i=0;i<150;i++){const g=Math.sqrt(-2*Math.log(clamp(rnd(i),.002,.999)))*Math.cos(2*Math.PI*rnd2(i)),h=Math.sqrt(-2*Math.log(clamp(rnd2(i+9),.002,.999)))*Math.cos(2*Math.PI*rnd(i+5));let x=.05+Math.abs(g)*(.02+f.s/200),y=.5+h*(.04+f.s/118);const fold=v=>{v=Math.abs(v)%2;return v>1?2-v:v};o+=spot(22+(w-4)*fold(x),26+114*fold(y),WARM)}
  return o+text(W-20,18,'box of 20 cm','end',MUTED)+bar(W,184,'Typical way',f.s/200,WARM,f.s>=200?'over 20 cm':f.s<1?num(f.s,2)+' mm':num(f.s,0)+' mm')},
 talk:(s,f)=>f.s>120?'Now the dots are mixed evenly. They still move, but as many go left as right.':s.m?'In water, the molecules bump into others at each step. So the same way takes over 10 000 times longer than in air. Stir!':'Each molecule moves at random. The way grows only with the root of time: twice as far takes four times as long.',
 goals:[['Spread the dots over 10 cm in air.',(s,f)=>!s.m&&f.s>=100],['Do the same in calm water.',(s,f)=>s.m===1&&f.s>=100]]});

const layerLab=kit([['L',1,40,260,'Calm layer of air',unit(' mm'),1],['c',0,20,310,'Air far away',v=>num(v/.23,0)+'% humid',1]],{
 title:'Laundry and the calm layer',hint:'Make the layer thinner. Wind does just that.',H:336,start:{L:15,c:15},demo:u=>({L:Math.round(mix(30,3,wave(u))),c:12}),
 facts:({L,c})=>({J:D*(23-c)/(L/1000)*3600}),
 pic(s,W,f){const x0=70,y0=160,h=124,x1=x0+(W-120)*s.L/40,Y=c=>y0-c/25*h;let o=rect(36,y0-h,x0-36,h,BLUE,.45)+text(30,y0+18,'wet cloth','start',BLUE)+free(rect(x0,y0-h,x1-x0,h,MUTED,.18));for(let i=0;i<90;i++){const v=rnd(i),x=x0+v*(W-24-x0),c=x<x1?mix(23,s.c,(x-x0)/(x1-x0)):s.c;if(rnd2(i)<c/24)o+=spot(x,y0-4-(h-8)*rnd2(i*3+1),BLUE,2)}
  o+=box(x0,y0,W-24-x0,h)+pathOf([[x0,Y(23)],[x1,Y(s.c)],[W-24,Y(s.c)]],WARM,3)+text(W-24,y0-h-10,'vapour in g/m³','end',WARM);
  return o+bar(W,210,'Water that leaves',f.J/400,BLUE,num(f.J,0)+' g/(m²·h)')},
 talk:(s,f)=>f.J<8?'The air is almost full of vapour. There is no slope, so nothing moves. The cloth stays wet.':'Fick: the flux is D times the slope of the line. A thinner layer or drier air makes the slope steeper. The temperature only sets where the line starts.',
 goals:[['Dry the cloth with more than 300 g/(m²·h).',(s,f)=>f.J>300],['Reach the same flux of about 40 g/(m²·h) with a thick layer of at least 20 mm.',(s,f)=>s.L>=20&&Math.abs(f.J-40)<5]]});

const wetLab=kit([['T',5,35,274,'Skin of the water',unit(' °C',1),.5],['r',10,100,324,'Humidity of the air (30 °C)',unit('%'),10]],{
 title:'How cold does a wet surface get?',hint:'Find the temperature where both flows are equal.',H:350,start:{T:30,r:40},demo:u=>({T:snap(mix(30,20,wave(u)),.5),r:40}),
 facts:({T,r})=>{const p=r/100*pSat(30);return {i:20*(30-T),o:20/.0665*(pSat(T)-p),w:wetBulb(30,p)}},
 pic(s,W,f){const cx=W/2,y=122;let o=rect(cx-70,y,140,26,BLUE,.25+.4*clamp((30-s.T)/25,0,1))+text(cx,y+18,num(s.T,1)+' °C','middle',INK);const a=(x,v,c)=>{const L=clamp(Math.abs(v)/5,0,72);return L<3?'':v>0===(c===WARM)?arrow(x,y-6-L,x,y-6,c,3):arrow(x,y-6,x,y-6-L,c,3)};for(const d of [-52,-30])o+=a(cx+d,f.i,WARM);for(const d of [30,52])o+=a(cx+d,f.o,BLUE);
  return o+text(cx-82,60,'heat in','end',WARM)+text(cx+82,60,'vapour','start',BLUE)+bar(W,184,'Heat from the air',Math.abs(f.i)/700,WARM,num(f.i,0)+' W/m²')+bar(W,226,'Heat for the vapour',Math.abs(f.o)/700,BLUE,num(f.o,0)+' W/m²')},
 talk:(s,f)=>f.o<-8?'The surface is so cold that water from the air condenses on it. It gets warmer.':Math.abs(f.i-f.o)<15?`Balance! ${s.r>95?'The air is full, so nothing evaporates and nothing cools.':'This is the wet-bulb temperature. The air warms the water just as fast as the vapour cools it.'}`:f.o>f.i?'More heat leaves with the vapour than comes in. So the water gets colder. Move on.':'Now the air brings more heat than the vapour takes. The water gets warmer.',
 goals:[['Find the balance for air of 40% or less.',(s,f)=>s.r<=40&&Math.abs(f.i-f.o)<15],['Find the balance for air of 100%.',(s,f)=>s.r===100&&Math.abs(f.i-f.o)<8]]});

const twinLab=kit([['c',-.3,3.3,260,'Schmidt number ν/D',v=>num(10**v,10**v<10?1:0),.1],['e',3,5.4,310,'Reynolds number',v=>num(10**v/1000,0)+' 000',.1]],{
 title:'Two layers on one plate',hint:'Change the fluid with the Schmidt number.',H:336,start:{c:1.5,e:3.5},demo:u=>({c:snap(mix(-.3,3,wave(u)),.1),e:3.5}),
 facts:({c,e})=>{const Re=10**e,Sc=10**c;return {k:Sc**(-1/3),d:5/Math.sqrt(Re),Sh:.664*Math.sqrt(Re)*Sc**(1/3)}},
 pic(s,W,f){const x0=40,x1=W-24,y0=142,Y=(x,k)=>y0-k*f.d*1000*Math.sqrt((x-x0)/(x1-x0))*1.05,xs=range(x0,x1,40);let o=area([[x0,y0],...xs.map(x=>[x,Y(x,1)]),[x1,y0]],MUTED,.22)+area([[x0,y0],...xs.map(x=>[x,Y(x,f.k)]),[x1,y0]],BLUE,.45)+pathOf(xs.map(x=>[x,Y(x,1)]),INK,2)+pathOf(xs.map(x=>[x,Y(x,f.k)]),BLUE,2.4)+rect(x0,y0,x1-x0,10,INK,.3);for(const y of [40,70,100])o+=arrow(8,y,34,y,MUTED,1.6);
  return o+text(x0+4,34,'slow layer','start',INK)+text(x0+4,52,'layer of matter','start',BLUE)+text(x1,172,'plate gives off matter','end',MUTED)+bar(W,206,'Sherwood number',Math.log10(f.Sh)/3.7,BLUE,num(f.Sh,0))},
 talk:(s,f)=>f.k>1.08?'Light gases such as hydrogen spread faster than the friction does. Their layer is the thicker one.':f.k>.92?'Sc = 1: both layers are the same. This is nearly the case for vapour in air, and also for heat in air.':'In liquids, D is tiny. So the matter only fills a very thin layer at the wall: thinner by Sc^(1/3). The same happens to heat with Pr.',
 goals:[['Make both layers equally thick.',(s,f)=>Math.abs(f.k-1)<.05],['Make the layer of matter 10 times thinner than the slow layer.',(s,f)=>f.k<=.101]]});

const poolLab=kit([['T',15,35,274,'Water',unit(' °C'),1],['r',20,100,324,'Air of 28 °C, humidity',unit('%'),5]],{
 title:'The thirsty air above a pool',hint:'Warm the water or dry the air.',H:350,start:{T:26,r:60},demo:u=>({T:Math.round(mix(20,34,wave(u))),r:60}),
 facts:({T,r})=>{const cs=rhoV(T),c=rhoV(28,r/100),m=10/1200*(cs-c)*50*3.6;return {cs,c,m,q:m*2440/3600}},
 pic(s,W,f){const y=134;let o=rect(20,y,W-40,24,BLUE,.45)+text(W/2,y+17,'50 m²','middle',INK);for(let i=0;i<70;i++){const v=rnd2(i),c=mix(f.cs,f.c,clamp(v*2.5,0,1));if(rnd(i*3+2)<c/40)o+=spot(24+(W-48)*rnd(i),y-5-98*v,BLUE,2.2)}const L=clamp(Math.abs(f.m)*1.6,0,80);if(L>4)for(const x of [.25,.5,.75])o+=f.m>0?arrow(W*x,y-8,W*x,y-8-L,WARM,3):arrow(W*x,y-8-L,W*x,y-8,WARM,3);
  return o+text(22,18,`air ${num(f.c,0)} g/m³`,'start',MUTED)+text(W-22,18,`at the water ${num(f.cs,0)} g/m³`,'end',BLUE)+bar(W,188,f.m<-.5?'Water gained':'Water lost',Math.abs(f.m)/55,BLUE,num(Math.abs(f.m),1)+' kg/h')+bar(W,226,'Heat with it',Math.abs(f.q)/37,WARM,num(Math.abs(f.q),1)+' kW')},
 talk:(s,f)=>Math.abs(f.m)<1.2?'As much vapour at the water as in the air: no flow. This does not need 100% humidity if the water is cooler than the air.':f.m<0?'The water is colder than the dew point. Now vapour from the air condenses on the pool.':'The vapour at the water depends on the water temperature only. Compare g/m³, not percent.',
 goals:[['Lose more than 30 kg/h.',(s,f)=>f.m>30],['Stop the loss with air of 70% or less.',(s,f)=>s.r<=70&&Math.abs(f.m)<1.2]]});

const cupLab=kit([['L',5,150,278,'Water below the rim',unit(' mm'),5],['r',0,90,328,'Humidity of the room',unit('%'),10]],{
 title:'A glass that dries slower and slower',hint:'Lower the water.',H:354,start:{L:10,r:50},demo:u=>({L:snap(mix(5,150,wave(u)),5),r:50}),
 facts:({L,r})=>{const c=rhoV(20)*(1-r/100);return {c,v:D*c/(L/1000)*86.4}},
 pic(s,W,f){const x=W*.22,w=78,y0=182,h=150,yw=y0-h+s.L*.75;let o=free(rect(x-w/2,yw,w,y0-yw,BLUE,.45))+pathOf([[x-w/2,y0-h],[x-w/2,y0],[x+w/2,y0],[x+w/2,y0-h]],INK,2.6);for(let i=0;i<44;i++){const v=rnd2(i);if(rnd(i*2+1)<(1-v*(1-s.r/100)))o+=spot(x-w/2+5+(w-10)*rnd(i),yw-(yw-(y0-h))*v,BLUE,2)}
  const a=W*.52,ww=W*.48-22,X=L=>a+L/150*ww,V=L=>D*f.c/(L/1000)*86.4,Y=v=>y0-Math.min(v,8)/8*(h-10);o+=box(a,y0,ww,h-10)+pathOf(range(0,150,90).filter(L=>V(L)<=8&&L>1).map(L=>[X(L),Y(V(L))]),INK,2.6)+(f.v<=8?dot(X(s.L),Y(f.v),BLUE):'')+text(a+ww,38,'loss in a day','end',MUTED)+text(a+ww,y0+18,'way to the rim','end',MUTED);
  return o+bar(W,232,'Level falls by',f.v/8,BLUE,num(f.v,f.v<1?2:1)+' mm a day')},
 talk:(s,f)=>'The vapour must cross the calm air up to the rim. '+(s.L>80?'This way is long now, so the last water stays for weeks. Tall narrow vases need little water.':'Each lost millimetre makes the way longer. So the time grows with the square of the way.')+' Any draught makes it faster.',
 goals:[['Lose more than 3 mm a day.',(s,f)=>f.v>3],['Stay below 0.2 mm a day in a room of 50% or less.',(s,f)=>s.r<=50&&f.v<.2]]});

const pushLab=kit([['T',10,96,300,'Water',unit(' °C'),1]],{
 title:'Vapour pushes the air away',hint:'Heat the water below the still air.',H:326,start:{T:40},demo:u=>({T:Math.round(mix(20,94,wave(u)))}),
 facts:({T})=>{const y=Math.min(.999,pSat(T)/101.3),r=Math.log(1/(1-y));return {y,r,k:r/y}},
 pic(s,W,f){const x=W*.2,w=56,y0=168,h=136;let o=free(rect(x-w/2,y0-22,w,22,BLUE,.5))+pathOf([[x-w/2,y0-h],[x-w/2,y0],[x+w/2,y0],[x+w/2,y0-h]],INK,2.4);for(let i=0;i<50;i++){const v=rnd2(i),z=1-(1-f.y)**(1-v);o+=spot(x-w/2+5+(w-10)*rnd(i),y0-26-(h-30)*v,rnd(i*3+1)<z?BLUE:MUTED,2.4)}const L=8+f.y*70;o+=arrow(x+w/2+14,y0-30,x+w/2+14,y0-30-L,WARM,3);
  const a=W*.5,ww=W*.5-22,X=T=>a+(T-10)/90*ww,Y=k=>y0-(Math.min(k,4)-1)/3*(h-12);o+=box(a,y0,ww,h-12)+pathOf(range(10,97,80).map(T=>[X(T),Y(pushLab.facts({T}).k)]),INK,2.6)+dot(X(s.T),Y(f.k),WARM)+text(a-6,y0+4,'1','end',MUTED)+text(a-6,Y(4)+5,'4','end',MUTED)+text(a+8,30,'real / simple','start',MUTED)+text(a+ww,y0+18,'water in °C','end',MUTED);
  return o+bar(W,218,'Simple law of Fick',f.y/4,MUTED,num(f.y,2))+bar(W,256,'Real flow',f.r/4,BLUE,num(f.r,2)+` (+${num((f.k-1)*100,f.k<1.1?1:0)}%)`)},
 talk:(s,f)=>f.k<1.05?'Few vapour molecules: the simple law is good enough.':f.k<1.6?'The air cannot enter the water. So the whole gas drifts up and takes extra vapour along: ln(1/(1 − y)) instead of y.':'Near boiling, the steam pushes all the air out. The flow has no limit from diffusion any more. This is boiling.',
 goals:[['Find where the simple law is wrong by half (50%).',(s,f)=>Math.abs(f.k-1.5)<.05],['Keep the error below 1.5%.',(s,f)=>f.k<1.015]]});

const sieveLab=kit([['p',1,100,250,'Pressure of the hydrogen',unit(' bar'),1],['t',1,10,300,'Wall',unit(' mm'),1],['m',0,1,350,'Material',v=>v?'plastic':'steel',1]],{
 title:'Hydrogen sneaks through steel',hint:'Raise the pressure. Compare steel and plastic.',H:376,start:{p:16,t:2,m:0},demo:u=>({p:Math.round(mix(1,100,wave(u))),t:2,m:0}),
 facts:({p,t,m})=>({F:(m?p:Math.sqrt(p))/t}),
 pic(s,W,f){const x=66,w=18+s.t*5;let o=free(rect(14,24,x-14,130,BLUE,.12))+rect(x,24,w,130,s.m?WARM:MUTED,.28);const pair=(X,Y)=>spot(X-2.6,Y,BLUE,3)+spot(X+2.6,Y,BLUE,3);for(let i=0;i<4+s.p*.3;i++)o+=pair(20+(x-28)*rnd(i),30+118*rnd2(i));const k=clamp(Math.round(f.F*3),2,60);for(let i=0;i<k;i++){const u=rnd(i),X=x+4+(w-8)*u,Y=30+118*rnd2(i);if(rnd2(i*2+3)>u*.8)o+=s.m?pair(X,Y):spot(X,Y,BLUE,3)}
  const a=W*.55,ww=W*.45-22,y0=150,h=116,X=p=>a+p/100*ww,Y=v=>y0-v/12*h;o+=box(a,y0,ww,h)+[0,1].map(m=>pathOf(range(1,m?12:100,50).map(p=>[X(p),Y(m?p:Math.sqrt(p))]),m===s.m?(m?WARM:INK):MUTED,m===s.m?3:1.2)).join('')+(s.m&&s.p>12?'':dot(X(s.p),Y(s.m?s.p:Math.sqrt(s.p)),BLUE))+text(X(14),Y(11)+4,'~ p','start',s.m?WARM:MUTED)+text(X(66),Y(8.1)-12,'~ √p','middle',s.m?MUTED:INK)+text(a+ww,y0+18,'pressure in bar','end',MUTED);
  return o+bar(W,202,'Leak (1 bar, 1 mm = 1)',Math.log10(1+f.F)/2,BLUE,num(f.F,2))},
 talk:s=>s.m?'Plastic takes up whole molecules. So the leak goes with the pressure itself.':'At the steel, each molecule splits into two atoms. So the amount inside goes only with the root of the pressure: four times the pressure gives twice the leak.',
 goals:[['Double the leak of steel with 1 mm, compared with 1 bar.',(s,f)=>!s.m&&s.t===1&&Math.abs(f.F-2)<.13],['Hold more than 80 bar in steel and leak no more than 1.',(s,f)=>!s.m&&s.p>80&&f.F<=1]]});

const dropsLab=kit([['d',20,200,308,'Drop at the start',unit(' µm'),5],['r',10,95,358,'Humidity (20 °C)',unit('%'),5]],{
 title:'Does the drop reach the floor?',hint:'Change the size of the drop.',H:384,start:{d:120,r:50},demo:u=>({d:snap(mix(30,140,wave(u)),5),r:40}),
 // d² law, with Stokes' speed of fall 3e7·d² from a height of 2 m
 facts:({d,r})=>{const p=r/100*pSat(20),w=wetBulb(20,p),K=8*D*(rhoV(w)-rhoV(20,r/100))/1e6,a=(d*1e-6)**2,t=a/K,z=3e7*a*a/(2*K);return {w,K,t,z,floor:z>=2,tf:z>=2?(a-Math.sqrt(a*a-2*K*2/3e7))/K:t}},
 pic(s,W,f){const y0=176,h=140,x=W*.2,a=(s.d*1e-6)**2;let o=line(20,y0,W*.42,y0,INK,2)+text(20,24,'2 m high','start',MUTED);for(const v of range(0,1,7)){const t=v*f.tf,z=Math.min(2,3e7*(a*t-f.K*t*t/2)),r=Math.sqrt(Math.max(0,a-f.K*t))*1e6/14;if(r>.4)o+=`<circle cx="${n(x+v*46)}" cy="${n(y0-h+z/2*(h-4)+8*0)}" r="${n(Math.max(1.4,r*.8))}" fill="${BLUE}" fill-opacity=".6"/>`}
  const b=W*.54,ww=W*.46-22,X=t=>b+t/f.t*ww,Y=q=>y0-q*(h-24);o+=box(b,y0,ww,h-24)+line(b,Y(1),b+ww,y0,BLUE,2.6)+pathOf(range(0,1,60).map(v=>[b+v*ww,Y(Math.sqrt(1-v))]),MUTED,1.6)+text(b+ww*.42,Y(.42)+16,'d²','end',BLUE)+text(b+ww*.72,Y(.72),'d','start',MUTED)+text(b+ww,y0+18,num(f.t,f.t<10?1:0)+' s','end',MUTED);
  return o+bar(W,224,'Life in the air',f.t/60,BLUE,num(f.t,f.t<10?1:0)+' s')+bar(W,262,'Could fall',f.z/4,f.floor?WARM:INK,f.z>20?'over 20 m':num(f.z,2)+' m')},
 talk:(s,f)=>f.floor?'This drop hits the floor before it is dry. Its area shrinks evenly, but it was large enough.':'This drop dries up in the air. d² falls evenly with time, so half the size lives only a quarter as long. Its solid rest can float for hours.',
 goals:[['Let a drop of at least 70 µm dry up within 1 m.',(s,f)=>s.d>=70&&f.z<1],['Bring a drop of 80 µm or less to the floor.',(s,f)=>s.d<=80&&f.floor]]});

const neckLab=kit([['u',-1,1,256,'Speed of the gas',v=>num(10**v,1)+' m/s',.05],['T',200,600,306,'Temperature',unit(' °C'),10]],{
 title:'Find the bottleneck of a reactor',hint:'Change speed and temperature. Which one helps?',H:332,start:{u:0,T:400},demo:u=>({u:0,T:snap(mix(250,560,wave(u)),10)}),
 facts:({u,T})=>{const a=10*10**(.6*u),b=10*Math.exp((T-400)/45),k=1/(1/a+1/b);return {a,b,k,s:k/a}},
 pic(s,W,f){const cx=74,cy=92;let o=`<circle cx="${cx}" cy="${cy}" r="${n(30+26*(f.a/10)**-.5)}" fill="${BLUE}" fill-opacity=".18"/>`+`<circle cx="${cx}" cy="${cy}" r="30" fill="${WARM}" fill-opacity="${n(clamp((s.T-150)/500,.1,1))}" stroke="${INK}" stroke-width="2"/>`;for(let i=0;i<26;i++){const a=i*2.4,r=34+24*rnd(i);if(rnd2(i)<clamp(1-f.s+ (r-34)/40,0,1))o+=spot(cx+r*Math.cos(a),cy+r*Math.sin(a),BLUE,2.4)}
  const a=W*.5,ww=W*.5-22,y0=150,h=112,Y=v=>y0-v*h;o+=box(a,y0,ww,h)+pathOf([[a,Y(1-f.s)],[a+ww*.6,Y(1)],[a+ww,Y(1)]],BLUE,3)+line(a+ww*.6,y0,a+ww*.6,y0-h,MUTED,1,dash)+text(a+ww,y0+18,'way to the gas','end',MUTED)+text(a,26,'matter','start',BLUE)+text(cx,170,'pellet','middle',MUTED);
  const w=W-60,m=w*f.s;return o+text(30,194,'transport','start',BLUE)+text(W-30,194,'reaction','end',WARM)+rect(30,202,m,18,BLUE,.5)+rect(30+m,202,w-m,18,WARM,.5)+text(W/2,190+0,`${num(f.k,1)} mm/s`,'middle',INK)},
 talk:(s,f)=>f.s>.8?'The reaction is fast, but the matter does not get there in time. Only more speed or smaller pellets help.':f.s<.2?'Plenty of matter waits at the surface. Only heat or a better catalyst helps.':'Both parts brake. The strip shows the share of each resistance: 1/k = 1/h_m + 1/k_r.',
 goals:[['Make transport over 90% of the resistance.',(s,f)=>f.s>.9],['Reach more than 25 mm/s in total.',(s,f)=>f.k>25]]});

const towerLab=kit([['w',8,30,290,'Wet-bulb temperature',unit(' °C'),1],['N',.5,3,340,'Size of the packing',v=>num(v,1),.1]],{
 title:'What limits a cooling tower?',hint:'Build a larger tower. Then change the weather.',H:366,start:{w:21,N:1},demo:u=>({w:21,N:snap(mix(.6,3,wave(u)),.1)}),
 // the water must lose 10 K in every case; the air has 32 °C
 facts:({w,N})=>{const e=1-Math.exp(-N),o=w+10*(1-e)/e;return {o,i:o+10,a:o-w}},
 pic(s,W,f){const cx=W*.24,y0=196,k=.75+s.N*.09,X=v=>(30-16*Math.sin(Math.PI*Math.min(1,v*1.15)*.62))*k*1.25;const L=range(0,1,20);let o=area([...L.map(v=>[cx-X(v),y0-132*v]),...L.map(v=>[cx+X(1-v),y0-132*(1-v)])],MUTED,.18,INK);for(let i=0;i<34;i++){const v=rnd2(i)*.36;o+=spot(cx+(X(v)-5)*(2*rnd(i)-1),y0-6-132*v,BLUE,2)}for(const d of [-1,1])o+=arrow(cx+d*(X(0)+26),y0-8,cx+d*(X(0)+4),y0-8,MUTED,2);for(let i=0;i<5;i++)o+=`<circle cx="${n(cx-14+i*9)}" cy="${n(y0-146-6*(i%2)-i*2)}" r="${8+i*1.6}" fill="${MUTED}" fill-opacity=".25"/>`;
  const x=W*.6,Y=T=>y0-(T-5)/55*170;o+=line(x,y0,x,y0-170,INK,1.6)+[10,30,50].map(T=>text(x-6,Y(T)+4,String(T),'end',MUTED)).join('');const it=[[f.i,'water in '+num(f.i,0),WARM],[f.o,'water out '+num(f.o,1),BLUE],[s.w,'wet bulb '+s.w,INK],[32,'air 32',MUTED]].sort((a,b)=>b[0]-a[0]);let last=-99;for(const [T,t,c] of it){const y=Math.max(Y(T)+4,last+16);last=y;o+=line(x,Y(T),x+10,Y(T),c,2.4)+line(x+10,Y(T),x+18,y-4,c,1)+text(x+21,y,t,'start',c)}
  return o+bar(W,236,'Still above the wet bulb',f.a/16,BLUE,num(f.a,1)+' K')},
 talk:(s,f)=>(f.o<32?'The water leaves colder than the air! Evaporation makes this possible. ':'')+(s.N>2.2?'A larger tower hardly helps now: the wet bulb is the wall.':'More surface brings the water closer to the wet-bulb temperature, but never below.'),
 goals:[['Cool the water 10 K below the air of 32 °C.',(s,f)=>f.o<=22],['Get within 1 K of the wet bulb.',(s,f)=>f.a<1]]});

const vapLab=kit([['z',0,1,268,'Place of the foil',v=>v<.02?'warm side':v>.98?'cold side':num(v*100,0)+'% from the warm side',.05],['r',30,80,318,'Humidity in the room',unit('%'),5]],{
 title:'Where does the wall get wet?',hint:'Move the foil from the cold to the warm side.',H:344,start:{z:1,r:50},demo:u=>({z:snap(mix(1,0,wave(u)),.05),r:50}),
 // 20 °C inside, −5 °C and 80% outside, vapour resistance: insulation 1, foil 20
 facts:({z,r})=>{const a=pSat(20)*r/100,b=pSat(-5)*.8,R=21,p=x=>a-(a-b)*(x+(x>z||z<.02?20:0))/R,xs=range(0,1,100).filter(x=>z>.98||x<.995||1);const wet=xs.filter(x=>p(x)>pSat(20-25*x)+1e-9).length/101;return {a,b,p,wet}},
 pic(s,W,f){const x0=56,w=W-104,y0=196,h=150,X=x=>x0+x*w,Y=p=>y0-p/2.4*h;let o=free(rect(x0,y0-h,w,h,WARM,.1));const xs=range(0,1,100);for(const x of xs)if(f.p(x)>pSat(20-25*x))o+=free(rect(X(x)-w/200,y0-h,w/100+.4,h,BLUE,.35));o+=rect(x0,y0-h,w,h,INK,0)+line(X(s.z),y0-h-4,X(s.z),y0+4,INK,5)+pathOf(xs.map(x=>[X(x),Y(pSat(20-25*x))]),WARM,2.6)+pathOf([[X(0),Y(f.a)],...xs.slice(1).map(x=>[X(x),Y(f.p(x))]),[X(1),Y(f.b)]],BLUE,2.6)+text(x0-6,30,'20 °C','end',WARM)+text(X(1)+6,30,'−5 °C','start',BLUE);
  return o+text(x0+4,y0+18,'can hold','start',WARM)+text(X(1)-4,y0+18,'vapour pressure','end',BLUE)+(f.wet?text(X(.8),y0-h+18,'wet','middle',BLUE):'')},
 talk:(s,f)=>f.wet?'Where the vapour pressure reaches the highest possible value, water forms. The foil on the cold side holds the vapour back at the worst place.':'The foil stops the vapour while it is still warm. Behind it, the pressure is low and the wall stays dry. For a cold pipe, the warm side is outside.',
 goals:[['Keep the whole wall dry with 50% or more in the room.',(s,f)=>s.r>=50&&f.wet===0],['Get more than 70% of the wall wet.',(s,f)=>f.wet>.7]]});

const blowLab=kit([['b',0,3,298,'Cold gas through the wall',v=>num(v,1),.1],['G',500,3000,348,'Hot gas',unit(' °C'),100]],{
 title:'A wall that sweats',hint:'Blow cold gas through the pores of the wall.',H:374,start:{b:0,G:1800},demo:u=>({b:snap(mix(0,2.4,wave(u)),.1),G:1800}),
 // b = m·c/h0; the balance of heat gives (Tw − Tc)/(Tg − Tc) = exp(−b)
 facts:({b,G})=>({k:b<1e-6?1:b/(Math.exp(b)-1),w:30+(G-30)*Math.exp(-b)}),
 pic(s,W,f){const x0=24,w=W-48,y0=150,th=26+26*s.b;let o=free(rect(x0,24,w,y0-24,WARM,.12+.4*s.G/3000))+area([[x0,y0],...range(0,1,30).map(v=>[x0+w*v,y0-(6+th*Math.sqrt(v))]),[x0+w,y0]],BLUE,.12+.13*s.b)+rect(x0,y0,w,18,WARM,clamp(f.w/1500,.04,1));for(const y of [44,64])o+=arrow(x0+8,y,x0+66,y,WARM,2.4);if(s.b>.05)for(const v of range(.08,.95,8))o+=arrow(x0+w*v,y0+34,x0+w*v,y0-6-s.b*11,BLUE,1.8);
  return o+text(x0+w-6,46,num(s.G,0)+' °C','end',INK)+bar(W,214,'Heat transfer left',f.k,BLUE,num(f.k*100,0)+'%')+bar(W,250,'Wall',f.w/3000,f.w>1000?WARM:INK,num(f.w,0)+' °C')},
 talk:(s,f)=>s.b<.05?'Without blowing, the wall takes the temperature of the gas.':'The gas helps twice. It takes up heat in the pores, and it pushes the hot layer away: h falls to ln(1 + B)/B. '+(f.w<1000?'The wall survives.':'Still too hot for metal.'),
 goals:[['Cut the heat transfer to less than half.',(s,f)=>f.k<.5],['Keep the wall below 800 °C in gas of 2500 °C or more.',(s,f)=>s.G>=2500&&f.w<800]]});

const boomLab=kit([['m',0,1200,264,'Hydrogen set free',unit(' kg'),20],['x',0,21,314,'Oxygen in the building',unit('%'),1]],{
 title:'Hydrogen under the roof',hint:'Let hydrogen leak in. Then take away the oxygen.',H:340,start:{m:100,x:21},demo:u=>({m:snap(mix(0,1100,wave(u)),20),x:21}),
 // building of 70 000 m³, 1 kg takes 12 m³; well mixed
 facts:({m,x})=>{const V=m*12,c=V/(70000+V)*100;return {c,z:x<5||c<4?0:c<13?1:2}},
 pic(s,W,f){const cx=W*.3,w=112,y0=178;let o=`<path d="M${n(cx-w/2)} ${y0}V74A${w/2} 48 0 0 1 ${n(cx+w/2)} 74V${y0}Z" fill="${f.z===2?WARM:f.z?WARM:BLUE}" fill-opacity="${[.1,.22,.5][f.z]}" stroke="${INK}" stroke-width="3"/>`+rect(cx-16,y0-40,32,40,MUTED,.4);for(let i=0;i<f.c*6;i++){const v=rnd2(i)**.6,y=y0-10-124*v,half=y<74?Math.sqrt(Math.max(0,1-((74-y)/48)**2))*(w/2-6):w/2-6;o+=spot(cx+half*(2*rnd(i)-1),y,BLUE,2.2)}
  const x=W*.66,Y=c=>y0-c/20*150;o+=free(rect(x,Y(13),22,13/20*150-4/20*150,WARM,s.x<5?.08:.25))+free(rect(x,Y(18),22,5/20*150,WARM,s.x<5?.15:.6))+rect(x,Y(20),22,150,INK,0)+line(x-6,Y(f.c),x+28,Y(f.c),BLUE,3)+text(x+34,Y(15)+4,'explodes','start',s.x<5?MUTED:WARM)+text(x+34,Y(8.5)+4,'burns','start',s.x<5?MUTED:WARM)+text(x+34,Y(2)+4,'safe','start',MUTED);
  return o+bar(W,216,'Hydrogen in the gas',f.c/20,BLUE,num(f.c,1)+'%')},
 talk:(s,f)=>s.x<5?'With less than 5% oxygen, no mixture can burn. Small containments are filled with nitrogen for this reason.':['Below 4%, the flame does not spread. But hydrogen is light: under the roof, there can be more than the mean.','From 4%, it burns. Plates with platinum should turn it into water before this point.','From about 13 to 18%, the flame can turn into a detonation.'][f.z],
 goals:[['Get to the point where it can explode.',(s,f)=>f.z===2],['Keep 1000 kg or more without any fire.',(s,f)=>s.m>=1000&&f.z===0]]});

export const massLabs={'mass-walk':walkLab,'mass-layer':layerLab,'mass-wet':wetLab,'mass-twin':twinLab,'mass-pool':poolLab,'mass-cup':cupLab,'mass-push':pushLab,'mass-sieve':sieveLab,'mass-drop':dropsLab,'mass-neck':neckLab,'mass-tower':towerLab,'mass-vap':vapLab,'mass-blow':blowLab,'mass-boom':boomLab};
