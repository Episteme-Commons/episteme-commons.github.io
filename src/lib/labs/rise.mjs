// Figures to play with for free convection: lift, wall, gap, cell, fins, chimney, loop, turn, mix, orbit, cold water, plume, radiator.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
// air near 300 K: nu 16e-6, alpha 22.5e-6, k .026
const RA=(dT,L,T=300)=>9.81*dT*L**3/(T*16e-6*22.5e-6);
const wallNu=Ra=>Ra<1e9?.59*Ra**.25:.1*Ra**(1/3);
const sci=v=>{const e=Math.floor(Math.log10(v));return `${num(v/10**e,1)}·10${String(e).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')}`};

const liftLab={
 title:'Warm air is light',hint:'Heat the air in the balloon.',height:()=>330,start:{T:20},demo:u=>({T:snap(mix(20,120,wave(u)),5)}),
 // balloon 2800 m³, 600 kg without air, outside 15 °C 1.225
 facts:({T})=>{const r=1.225*288.15/(T+273.15);return {r,f:9.81*(1.225-r),load:2800*(1.225-r)-600,b:(1.225-r)/1.225}},
 draw(s,W){const f=this.facts(s),up=clamp(f.load/250,0,1)*46,cx=W*.36,cy=104-up;let o=line(20,206,W-20,206,INK,2);const P=range(0,1,40).map(v=>{const a=Math.PI*2*v-Math.PI/2;return [cx+46*Math.cos(a)*(Math.sin(a)>0?1-.35*Math.sin(a):1),cy+50*Math.sin(a)]});o+=free(area(P,WARM,.1+.6*(s.T-15)/110))+pathOf(P,INK,2)+line(cx-24,cy+42,cx-10,cy+76,INK,1.3)+line(cx+24,cy+42,cx+10,cy+76,INK,1.3)+rect(cx-11,cy+76,22,16,INK,.6);
  const a=(x,F,c,d,t)=>arrow(x,120,x,120+d*Math.max(6,F/14),c,3)+text(x,d>0?120+Math.max(6,F/14)+16:120-Math.max(6,F/14)-8,t,'middle',c);o+=a(W*.78,2800*(1.225-f.r),BLUE,-1,'lift')+a(W*.78,600,INK,1,'load')+text(W*.78+12,124,'','start',INK);
  return o+text(W-20,26,num(s.T,0)+' °C inside','end',WARM)+bar(W,246,'Air inside weighs',f.r/1.225,INK,num(f.r,2)+' kg/m³')+rail(15,130,W).draw(310,'Air in the balloon',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('T',rail(15,130,W).at(s.T),310,'Air',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return {...s,T:clamp(snap(rail(15,130,W).of(x),5),15,130)}},
 says(s){const f=this.facts(s);return f.load>0?'The air inside is so much lighter that the balloon rises. No force pulls the warm air up: the cold air around it sinks and pushes it.':`Each m³ of warm air gets a lift of ${num(f.f,1)} N. That is ρ·β·ΔT·g: ${num(100*f.b,0)}% less weight. The balloon needs more.`},
 goals:[{text:'Let the balloon rise.',done(s){return liftLab.facts(s).load>0}},{text:'Find the lowest temperature for this (steps of 5 K).',done(s){return liftLab.facts(s).load>0&&liftLab.facts({T:s.T-5}).load<=0}}],
};

const wallLab={
 title:'The layer that climbs a wall',hint:'Make the wall higher. Then make it warmer.',height:()=>380,start:{L:5,d:20},demo:u=>({L:snap(mix(2,25,wave(u)),1),d:20}),
 facts:({L,d})=>{const Ra=RA(d,L/10),Nu=wallNu(Ra);return {Ra,Nu,h:Nu*.026/(L/10)}},
 draw(s,W){const f=this.facts(s),x0=70,y0=184,h=30+5*s.L,xt=1e9/(f.Ra/(s.L**3)),yc=Math.cbrt(xt),D=z=>(z<yc?6+13*(z/8)**.25:6+13*(yc/8)**.25+(z-yc)*1.6)*(20/s.d)**.12;let o=rect(x0-16,y0-h,16,h,WARM,.3+.6*s.d/80)+line(20,y0,W-20,y0,INK,1.6);const Z=range(0,1,40).map(v=>v*s.L);
  o+=free(area([[x0,y0],...Z.map(z=>[x0+D(z),y0-h*z/s.L]),[x0,y0-h]],WARM,.28))+pathOf(Z.map(z=>[x0+D(z),y0-h*z/s.L]),WARM,2);for(const v of [.25,.55,.85])o+=arrow(x0+5,y0-h*v+10,x0+5,y0-h*v-8,WARM,2);if(yc<s.L){const y=y0-h*yc/s.L;o+=line(x0-16,y,x0+60,y,INK,1,dash)+text(x0+66,y+5,'turbulent above here','start',INK);for(let i=0;i<5;i++){const z=yc+(s.L-yc)*(i+.6)/5.2,c=y0-h*z/s.L,r=Math.min(6,D(z)*.32);if(h*(s.L-yc)/s.L>30)o+=pathOf(range(0,1,12).map(q=>[x0+D(z)*.62+r*(1-.7*q)*Math.cos(q*7),c+r*(1-.7*q)*Math.sin(q*7)]),WARM,1.5)}}
  return o+text(W-20,30,`Ra = ${sci(f.Ra)}`,'end',INK)+text(W-20,52,`Nu = ${num(f.Nu,0)}`,'end',INK)+bar(W,230,'h of the calm air',f.h/8,WARM,num(f.h,1)+' W/(m²·K)')+rail(1,30,W).draw(304,'Height',num(s.L/10,1)+' m','','')+rail(5,80,W).draw(356,'Warmer than the air by',num(s.d,0)+' K','','')},
 grips(s,W){return [grip('L',rail(1,30,W).at(s.L),304,'Height',num(s.L/10,1)+' m'),grip('d',rail(5,80,W).at(s.d),356,'Difference',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(snap(rail(1,30,W).of(x),1),1,30)}:{...s,d:clamp(snap(rail(5,80,W).of(x),5),5,80)}},
 says(s){const f=this.facts(s);return f.Ra>1e9?'Above Ra = 10⁹, whirls form. From here on, h no longer depends on the height at all.':'The warm air climbs and pulls more air along, so the layer gets thicker. A higher wall has a slightly smaller mean h. Even 16 times the ΔT only doubles h.'},
 goals:[{text:'Make the upper part turbulent.',done(s){return wallLab.facts(s).Ra>1e9}},{text:'Raise h of the wall of 0.5 m by a quarter.',done(s){return s.L===5&&wallLab.facts(s).h>=1.25*wallLab.facts({L:5,d:20}).h}}],
};

const gapNu=(x,dT)=>Math.max(1,.42*(RA(dT,x/1000,283)*.71/.71)**.25*(1000/x)**-.3);
const windowLab={
 title:'How wide should the gap in a window be?',hint:'Widen the gap between both panes.',height:()=>390,start:{x:4,d:20},demo:u=>({x:snap(mix(3,40,wave(u)),1),d:20}),
 facts:({x,d})=>{const Nu=gapNu(x,d);return {Nu,h:Nu*25/x,U:1/(1/8+1/23+1/(Nu*25/x+4.5))}},
 draw(s,W){const f=this.facts(s),cx=66,w=s.x*1.5,y=26,H=140;let o=rect(cx-7,y,7,H,WARM,.5)+rect(cx+w,y,7,H,BLUE,.5)+text(cx-12,y+H+17,'in','end',WARM)+text(cx+w+12,y+H+17,'out','start',BLUE);if(f.Nu>1.02){const a=w/2-3,k=Math.min(3,1+f.Nu);o+=arrow(cx+4,y+H-16,cx+4,y+16,WARM,k)+arrow(cx+w-4,y+16,cx+w-4,y+H-16,BLUE,k)}else for(const q of [.25,.5,.75])o+=text(cx+w/2,y+H*q+4,'·','middle',MUTED);
  const g=axes(W/2+14,0,0,0,1,0,1,[],[],'','');const X=v=>W*.53+v/40*(W*.47-22),Y=v=>158-v/6*126;o+=line(X(0),158,X(40),158,INK,1.5)+line(X(0),158,X(0),28,INK,1.5)+pathOf(range(3,40,60).map(v=>[X(v),Y(this.facts({x:v,d:s.d}).U)]),INK,2.6)+dot(X(s.x),Y(f.U),WARM)+text(X(0)+8,38,'U','start',MUTED)+text(X(40),176,'gap in mm','end',MUTED);
  return o+bar(W,218,'Loss of the window, U',f.U/5,WARM,num(f.U,2)+' W/(m²·K)')+text(20,258,f.Nu>1.02?`Nu = ${num(f.Nu,1)}: air turns in the gap`:'Nu = 1: the air is still','start',f.Nu>1.02?WARM:BLUE)+rail(3,40,W).draw(314,'Gap',num(s.x,0)+' mm','','')+rail(5,40,W).draw(366,'Difference of the panes',num(s.d,0)+' K','','')},
 grips(s,W){return [grip('x',rail(3,40,W).at(s.x),314,'Gap',num(s.x,0)+' mm'),grip('d',rail(5,40,W).at(s.d),366,'Difference',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(3,40,W).of(x),1),3,40)}:{...s,d:clamp(snap(rail(5,40,W).of(x),5),5,40)}},
 says(s){const f=this.facts(s);return f.Nu>1.02?'The air now turns in a circle: up at the warm pane, down at the cold one. It carries heat, so a wider gap brings nothing more.':'Still air is a good insulator. A wider gap makes it better, as long as the air stays calm. Radiation crosses the gap in any case.'},
 goals:[{text:'Find the gap with the smallest loss at 20 K (within 1 mm).',done(s){if(s.d!==20)return false;const v=range(3,40,37).map(x=>windowLab.facts({x,d:20}).U),m=3+v.indexOf(Math.min(...v));return Math.abs(s.x-m)<=1}},{text:'Let the air turn at a gap of 14 mm or less.',done(s){return s.x<=14&&windowLab.facts(s).Nu>1.02}}],
};

const cellLab={
 title:'When does a layer start to turn?',hint:'Heat the layer from below, bit by bit. Then turn it over.',height:()=>370,start:{L:12,d:4},demo:u=>({L:12,d:snap(mix(-10,25,wave(u)),1)}),
 // d > 0: hot below
 facts:({L,d})=>{const Ra=RA(Math.abs(d),L/1000),on=d>0&&Ra>1708;return {Ra:Ra*Math.sign(d),on,Nu:on?1+1.44*(1-1708/Ra):1}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,H=16+s.L*4.6,y=150-H,hot=s.d>0;let o=rect(x0,y-9,w,9,hot?BLUE:s.d<0?WARM:MUTED,.65)+rect(x0,y+H,w,9,hot?WARM:s.d<0?BLUE:MUTED,.65);for(let i=0;i<8;i++){const q=s.d===0?.5:hot?(i+.5)/8:1-(i+.5)/8;if(!f.on)o+=tint(x0,y+H*i/8,w,H/8+.5,q)}
  if(f.on){const k=Math.max(2,2*Math.round(w/H/2)),c=w/k,a=Math.min(1,Math.sqrt((f.Ra-1708)/4000)+.35);for(let i=0;i<k;i++){const cx=x0+c*(i+.5),dir=i%2?1:-1;for(const r of [.42,.24])o+=pathOf(range(0,1,30).map(q=>{const t=2*Math.PI*q;return [cx+c*r*Math.cos(t),y+H/2+H*r*Math.sin(t)]}),dir>0?WARM:BLUE,1+1.5*a);const yy=y+H/2;o+=arrow(cx-dir*c*.42,yy+7,cx-dir*c*.42,yy-7,WARM,2.4)}}
  const g=Math.max(0,f.Ra);return o+bar(W,206,'Ra, starts to turn at 1708',g/1708/2.5,f.on?WARM:BLUE,f.Ra<0?'heated above':num(g,0))+line(20+(W-40)*.4,200,20+(W-40)*.4,220,INK,2)+bar(W,250,'Heat against still air',f.Nu/2.5,INK,num(f.Nu,2)+' ×')+rail(3,16,W).draw(306,'Layer of air',num(s.L,0)+' mm','','')+rail(-10,30,W).draw(356,'Bottom warmer by',num(s.d,0)+' K','','')},
 grips(s,W){return [grip('L',rail(3,16,W).at(s.L),306,'Layer',num(s.L,0)+' mm'),grip('d',rail(-10,30,W).at(s.d),356,'Bottom warmer by',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(Math.round(rail(3,16,W).of(x)),3,16)}:{...s,d:clamp(Math.round(rail(-10,30,W).of(x)),-10,30)}},
 says(s){const f=this.facts(s);return s.d<=0?'The light, warm air lies on top already. It stays calm, however large the difference is.':f.on?'Warm air rises in some places and cold air sinks between them. Rolls or six-sided cells form by themselves, as in a pan with thin oil.':'The warm air below wants to rise. But friction and conduction kill each small motion.'},
 goals:[{text:'Let the layer start to turn.',done(s){return cellLab.facts(s).on}},{text:'Keep 16 mm calm with a difference of 5 K or more.',done(s){return s.L>=16&&Math.abs(s.d)>=5&&!cellLab.facts(s).on}}],
};

const finGap={
 title:'How close may cooling fins stand?',hint:'Change the gap between the fins. Then let them get hotter.',height:()=>390,start:{s:3,d:40},demo:u=>({s:snap(mix(2,20,wave(u)),.5),d:40}),
 // Bar-Cohen: plates 100 mm high, base 150 mm wide, fins 1 mm thick
 facts:({s,d})=>{const S=s/1000,El=RA(d,S,320)*S/.1,Nu=(576/El**2+2.873/Math.sqrt(El))**-.5,h=Nu*.027/S,k=.15/(S+.001);return {h,k,Q:h*k*2*.1*.03*d}},
 draw(s,W){const f=this.facts(s),x0=26,w=W-52,y=30,H=112,N=Math.min(50,Math.floor(150/(s.s+1))),p=(s.s+1)/150*w;let o=rect(x0,y+H,w,8,INK,.4);for(let i=0;i<=N;i++){const x=x0+i*p;if(x>x0+w)break;o+=line(x,y,x,y+H,INK,2);const D=Math.min(p/2,p/s.s*0+5*w/150*(40/s.d)**.25);if(i<N&&x+p<=x0+w+1)o+=free(area([[x,y+H],[x+D,y],[x,y]],WARM,.35))+free(area([[x+p,y+H],[x+p-D,y],[x+p,y]],WARM,.35))}
  const best=this.best(s.d);return o+text(W/2,y+H+26,'each fin has its own warm layer','middle',WARM)+bar(W,206,'h',f.h/8,BLUE,num(f.h,1)+' W/(m²·K)')+bar(W,248,'Fin area',f.k/50,MUTED,num(f.k,0)+' fins')+bar(W,290,'Heat',f.Q/(this.facts({s:best,d:s.d}).Q*1.1),WARM,num(f.Q,0)+' W')+rail(2,20,W).draw(336,'Gap',num(s.s,1)+' mm','','')+rail(10,80,W).draw(382,'Fins warmer by',num(s.d,0)+' K','','')},
 best:d=>range(2,20,36).reduce((a,b)=>finGap.facts({s:b,d}).Q>finGap.facts({s:a,d}).Q?b:a),
 grips(s,W){return [grip('s',rail(2,20,W).at(s.s),336,'Gap',num(s.s,1)+' mm'),grip('d',rail(10,80,W).at(s.d),382,'Difference',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='s'?{...s,s:clamp(snap(rail(2,20,W).of(x),.5),2,20)}:{...s,d:clamp(snap(rail(10,80,W).of(x),10),10,80)}},
 says(s){const b=this.best(s.d);return s.s<b-1?'Too close: the layers of two neighbours meet. The air between them is warm and hardly moves.':s.s>b+1?'Too wide: each fin works well, but there are too few of them.':'About right: the two layers just meet at the top. This is s = 2.7·L/Ra^(1/4).'},
 goals:[{text:'Get the most heat at 40 K (gap within 0.5 mm).',done(s){return s.d===40&&Math.abs(s.s-finGap.best(40))<=.5}}],
};
finGap.height=()=>400;
finGap.goals.push({text:'Get 60 W out of the block.',done(s){return finGap.facts(s).Q>=60}});

const chimneyLab={
 title:'What pulls the smoke up?',hint:'Build the chimney higher. Then make the gas hotter.',height:()=>380,start:{H:20,T:100},demo:u=>({H:snap(mix(5,80,wave(u)),5),T:150}),
 // outside 10 °C 1.247 kg/m³; losses 8 velocity heads
 facts:({H,T})=>{const r=1.247*283.15/(T+273.15),p=(1.247-r)*9.81*H,v=Math.sqrt(2*p/(8*r));return {r,p,v,m:r*v}},
 draw(s,W){const f=this.facts(s),cx=W*.36,y0=188,h=20+s.H*1.55,w=13,q=(s.T-10)/290;let o=line(20,y0,W-20,y0,INK,1.6)+rect(cx-34,y0-22,68,22,INK,.25);o+=free(rect(cx-w,y0-22-h,2*w,h,WARM,.15+.55*q))+line(cx-w,y0-22,cx-w,y0-22-h,INK,3)+line(cx+w,y0-22,cx+w,y0-22-h,INK,3);const L=8+f.v*2.2;for(const v of [.2,.55,.9])if(h*v>18)o+=arrow(cx,y0-22-h*v+L/2,cx,y0-22-h*v-L/2,WARM,2.6);
  const X=W*.68;o+=rect(X,y0-22-h,16,h,BLUE,.55)+rect(X+44,y0-22-h,16,h,WARM,.35)+text(X+8,y0+17,num(1.247*s.H,0),'middle',BLUE)+text(X+52,y0+17,num(f.r*s.H,0),'middle',WARM)+text(X+30,y0+35,'kg for each m²','middle',MUTED);
  return o+bar(W,258,'Draught',f.p/500,INK,num(f.p,0)+' Pa')+text(20,294,`speed of the gas ${num(f.v,1)} m/s`,'start',WARM)+rail(5,90,W).draw(336,'Height',num(s.H,0)+' m','','')+rail(20,300,W).draw(386,'Gas',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('H',rail(5,90,W).at(s.H),336,'Height',num(s.H,0)+' m'),grip('T',rail(20,300,W).at(s.T),386,'Gas',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='H'?{...s,H:clamp(snap(rail(5,90,W).of(x),5),5,90)}:{...s,T:clamp(snap(rail(20,300,W).of(x),10),20,300)}},
 says(s){const f=this.facts(s);return `The column of cold air outside is heavier than the hot one inside. The difference pushes from below: Δρ·g·H. ${s.T>250?'Hotter gas brings less and less: it is already light, and its volume grows.':'So a chimney pushes, it does not pull.'}`},
 goals:[{text:'Reach a draught of 200 Pa.',done(s){return chimneyLab.facts(s).p>=200}},{text:'Double the speed of the gas from the start.',done(s){return chimneyLab.facts(s).v>=2*chimneyLab.facts({H:20,T:100}).v}}],
};
chimneyLab.height=()=>406;

const loopLab={
 title:'A loop that needs no pump',hint:'Raise the heat after the shutdown. Then lift the cooler.',height:()=>390,start:{P:30,H:4},demo:u=>({P:snap(mix(5,100,wave(u)),5),H:6}),
 // V^3 = beta g H P /(c K); scaled: 20 MW... P in MW, V in t/s, dT; beta 2.5e-3, rho 720, c 5.6
 facts:({P,H})=>{if(H<=0)return {m:0,dT:99,hot:285+99};const m=Math.cbrt(2.5e-3*720*9.81*H*P*1000/5.6*720/22)/1000,dT=P/m/5.6;return {m,dT,hot:285+dT}},
 draw(s,W){const f=this.facts(s),x1=W*.24,x2=W*.76,yc=146,ys=yc-s.H*9,ok=f.m>0,t=Math.min(ys,yc)-26,b=Math.max(yc,ys)+30;const pipe=(p,c)=>pathOf(p,INK,13)+pathOf(p,c,9.5);let o=pipe([[x1,yc],[x1,t],[x2,t],[x2,ys]],ok?WARM:MUTED)+pipe([[x2,ys],[x2,b],[x1,b],[x1,yc]],ok?BLUE:MUTED);o+=rect(x1-19,yc-20,38,40,WARM,.9)+rect(x2-19,ys-16,38,32,BLUE,.9)+text(x1-24,yc+5,'core','end',INK)+text(x2+24,ys+5,'cooler','start',INK);if(ok){const k=6+f.m*22;o+=arrow(W/2-k,t,W/2+k,t,'var(--paper,#fff)',3)+arrow(W/2+k,b,W/2-k,b,'var(--paper,#fff)',3)}
  return o+line(W/2,yc,W/2,ys,INK,1.4,dash)+text(W/2+8,(yc+ys)/2+5,num(s.H,0)+' m','start',INK)+bar(W,216,'Flow by itself',f.m/1.6,BLUE,num(f.m*1000,0)+' kg/s')+bar(W,260,'Water leaves the core at',(f.hot-270)/75,f.hot>330?WARM:INK,ok?num(f.hot,0)+' °C':'boils')+rail(5,150,W).draw(320,'Heat after shutdown',num(s.P,0)+' MW','','')+rail(-2,10,W).draw(370,'Cooler above the core',num(s.H,0)+' m','','')},
 grips(s,W){return [grip('P',rail(5,150,W).at(s.P),320,'Heat',num(s.P,0)+' MW'),grip('H',rail(-2,10,W).at(s.H),370,'Cooler above the core',num(s.H,0)+' m')]},
 move(s,id,x,y,W){return id==='P'?{...s,P:clamp(snap(rail(5,150,W).of(x),5),5,150)}:{...s,H:clamp(Math.round(rail(-2,10,W).of(x)),-2,10)}},
 says(s){const f=this.facts(s);return s.H<=0?'The cold water already lies at the lowest place. Nothing pushes it through the core, so the loop stands still and the core boils.':f.hot>330?'It flows, but the water gets very hot. A higher cooler would help.':'Hot water in the left leg is light, cold water in the right leg is heavy. Their difference drives the loop: the more heat, the more flow (V³ ~ P·H).'},
 goals:[{text:'Double the flow with heat alone.',done(s){return s.H===4&&loopLab.facts(s).m>=2*loopLab.facts({P:15,H:4}).m*.999&&s.P>=120}},{text:'Stop the loop by moving the cooler.',done:s=>s.H<=0}],
};
loopLab.goals[0]={text:'Get 1.5 times the flow of the start with heat alone.',done(s){return s.H===4&&loopLab.facts(s).m>=1.5*loopLab.facts({P:30,H:4}).m}};

const turnLab={
 title:'Hot side up, down or upright?',hint:'Turn the warm plate.',height:()=>340,start:{a:90},demo:u=>({a:snap(180*wave(u),10)}),
 // hot face looks up at a = 0, sideways at 90, down at 180; plate 0.4 m square, 30 K
 facts:({a})=>{const up=.54*RA(30,.1)**.25*.026/.1,dn=.27*RA(30,.1)**.25*.026/.1,c=Math.abs(Math.sin(a*Math.PI/180)),v=.59*(RA(30,.4)*c)**.25*.026/.4;return {h:a<90?Math.max(up*(1-a/90)**.3,v):Math.max(dn,v),up,dn}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=126,t=s.a*Math.PI/180,L=62,d=[Math.cos(t),Math.sin(t)],m=[Math.sin(t),-Math.cos(t)],P=(u,v)=>[cx+d[0]*u+m[0]*v,cy+d[1]*u+m[1]*v];let o=area([P(-L,0),P(L,0),P(L,-9),P(-L,-9)],MUTED,.5,INK)+area([P(-L,0),P(L,0),P(L,4),P(-L,4)],WARM,.9,WARM);
  if(s.a<=30)for(const u of [-36,0,36]){const p=P(u,8);o+=pathOf(range(0,1,16).map(q=>[p[0]+5*Math.sin(q*7),p[1]-62*q]),WARM,2)+arrow(p[0]+4,p[1]-58,p[0]+5,p[1]-70,WARM,2)}else if(s.a>=150){o+=free(area([P(-L,5),P(L,5),P(L-14,17),P(-L+14,17)],WARM,.35));for(const k of [-1,1]){const p=P(k*(L-4),12);o+=arrow(p[0]-Math.sign(p[0]-cx)*22,p[1],p[0]+Math.sign(p[0]-cx)*4,p[1],WARM,2)+arrow(p[0]+Math.sign(p[0]-cx)*12,p[1]-4,p[0]+Math.sign(p[0]-cx)*12,p[1]-34,WARM,2)}}
  else{const e=L*(d[1]>0?-1:1);o+=free(area([P(-e,5),P(e,5),P(e,20)],WARM,.4))+arrow(...P(-e*.5,11),...P(e*.95,15),WARM,2.4)}
  return o+text(20,32,s.a<80?'hot side up':s.a>100?'hot side down':'upright','start',WARM)+bar(W,246,'h of the hot side',f.h/7,WARM,num(f.h,1)+' W/(m²·K)')+rail(0,180,W).draw(310,'Turned by',num(s.a,0)+'°','up','down')},
 grips(s,W){return [grip('a',rail(0,180,W).at(s.a),310,'Turned by',num(s.a,0)+'°')]},
 move(s,id,x,y,W){return {...s,a:clamp(snap(rail(0,180,W).of(x),10),0,180)}},
 says(s){return s.a>=160?'The warm air lies trapped under the plate. It can only creep to the edges, so h is about half.':s.a<=20?'Warm air leaves in plumes, and cold air falls in between them.':'Only the part of gravity along the plate drives the layer: use g·cos θ in Ra, with θ from the upright position. The simple formulas for level and upright plates are joined here by eye.'},
 goals:[{text:'Find the worst position.',done(s){return s.a>=170}},{text:'Find the position with the largest h.',done(s){return turnLab.facts(s).h>=Math.max(...range(0,180,18).map(a=>turnLab.facts({a}).h))-1e-9}}],
};

const windLab={
 title:'Fan or lift: who wins?',hint:'Turn on a fan. Then make the plate warmer.',height:()=>360,start:{u:0,d:20},demo:u=>({u:snap(mix(0,3,wave(u)),.1),d:20}),
 // plate 0.5 m, flow upwards
 facts:({u,d})=>{const Re=u*.5/16e-6,N=wallNu(RA(d,.5)),F=.664*Math.sqrt(Re)*.89,Ri=u?RA(d,.5)*.71/Re**2:1e4;return {N,F,Ri,Nu:Math.cbrt(N**3+F**3),h:Math.cbrt(N**3+F**3)*.026/.5}},
 draw(s,W){const f=this.facts(s),g=axes(W,186,136,0,3,0,14,[],[],'','h');const Y=(k,u)=>g.Y(this.facts({u,d:s.d})[k]*.052);let o=g.svg+[0,1,2,3].map(v=>text(g.X(v),205,num(v),'middle',MUTED)).join('')+text(g.X(3),226,'fan in m/s','end',MUTED)+[5,10].map(v=>text(g.X(0)-6,g.Y(v)+5,v,'end',MUTED)).join('');const U=range(0,3,60);o+=pathOf(U.map(u=>[g.X(u),Y('N',u)]),WARM,2,dash)+pathOf(U.map(u=>[g.X(u),Y('F',u)]),BLUE,2,dash)+pathOf(U.map(u=>[g.X(u),Y('Nu',u)]),INK,3)+dot(g.X(s.u),Y('Nu',s.u),INK)+text(g.X(3)-4,Y('N',3)+16,'lift alone','end',WARM)+text(g.X(1.35),g.Y(.8),'fan alone','start',BLUE);
  const z=Math.log10(f.Ri);return o+bar(W,262,'Ri = Gr/Re²',(z+2)/4,z>1?WARM:z<-1?BLUE:INK,f.Ri>99?'over 100':num(f.Ri,2))+rail(0,3,W).draw(304,'Fan',num(s.u,1)+' m/s','','')+rail(5,80,W).draw(350,'Warmer than the air by',num(s.d,0)+' K','','')},
 grips(s,W){return [grip('u',rail(0,3,W).at(s.u),304,'Fan',num(s.u,1)+' m/s'),grip('d',rail(5,80,W).at(s.d),350,'Difference',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap(rail(0,3,W).of(x),.1),0,3)}:{...s,d:clamp(snap(rail(5,80,W).of(x),5),5,80)}},
 says(s){const f=this.facts(s);return f.Ri>10?'The lift decides. The fan does not count yet.':f.Ri<.1?'The fan decides. You may forget the lift.':'Both count here: Nu³ = Nu_F³ + Nu_N³. The larger one soon hides the other. This holds if the fan blows upwards. If it blows down, the two work against each other.'},
 goals:[{text:'Find a place where both count (Ri between 0.1 and 10).',done(s){const r=windLab.facts(s).Ri;return r>.1&&r<10}},{text:'Let the fan decide (Ri below 0.1).',done(s){return windLab.facts(s).Ri<.1}}],
};
windLab.height=()=>372;

const orbitLab={
 title:'A candle without weight',hint:'Take the candle from the Earth to the Moon and into orbit.',height:()=>330,start:{g:100},demo:u=>({g:snap(100-100*wave(u),1)}),
 facts:({g})=>({v:Math.sqrt(g/100),q:.25+.75*Math.min(1,(g/100)**.25)}),
 draw(s,W){const f=this.facts(s),cx=W/2,y=182,G=s.g/100,k=G**.25,H=16+58*k,w=16+(1-k)*8;let o=rect(cx-13,y,26,30,MUTED,.35)+line(cx,y,cx,y-9,INK,2.4);const F=(H,w,b)=>range(0,1,40).map(v=>{const a=2*Math.PI*v,c=Math.cos(a),q=(1-c)/2;return [cx+w*Math.sin(a)*(1-(.55*k)*q),y-6-b+(b*2)*(1-q)*0-(H-0)*q+w*.5*(1-q)]});const yellow=clamp((G-.05)*2,0,1);
  o+=free(area(F(H,w,0),BLUE,.35+.45*(1-yellow)))+free(area(F(H*.86,w*.7,0),WARM,.85*yellow))+pathOf(F(H,w,0),yellow>.4?WARM:BLUE,2);if(G>.02)for(const d of [-1,1]){const L=14+44*f.v;o+=arrow(cx+d*44,y-10,cx+d*30,y-10-L*.35,BLUE,2)+arrow(cx+d*30,y-70,cx+d*30,y-70-L*.6,WARM,2)}
  return o+text(20,32,s.g>=100?'on the Earth':s.g>30?'':s.g>=14&&s.g<=19?'on the Moon':s.g===0?'in orbit':'','start',INK)+bar(W,244,'Fresh air that comes to the flame',f.v,BLUE,num(100*f.v,0)+'%')+rail(0,100,W).draw(308,'Weight',num(s.g,0)+'%','','')},
 grips(s,W){return [grip('g',rail(0,100,W).at(s.g),308,'Weight',num(s.g,0)+'%')]},
 move(s,id,x,y,W){return {...s,g:clamp(Math.round(rail(0,100,W).of(x)),0,100)}},
 says(s){return s.g===0?'Nothing is light or heavy here. The hot gas stays where it is, and air comes only by diffusion. The flame is a small, dim, blue ball.':s.g<30?'The flame gets round and weak: less fresh air comes in.':'Hot gas rises and pulls fresh air in from below. This makes the long, bright flame.'},
 goals:[{text:'Go to the Moon (about 17% of the weight).',done:s=>s.g>=15&&s.g<=18},{text:'Go into orbit.',done:s=>s.g===0}],
};

// density of water near 4 °C
const RHO=T=>999.975*(1-((T-3.983)**2*(T+301.797))/(522528.9*(T+69.349)));
const lakeLab={
 title:'Why does a lake freeze from above?',hint:'Let the autumn come: cool the surface.',height:()=>350,start:{T:15},demo:u=>({T:snap(15-15*wave(u),.5)}),
 // bottom of the lake follows the surface down to 4 °C
 facts:({T})=>({s:RHO(T),bottom:Math.max(4,Math.min(15,T)),sinks:T>4}),
 draw(s,W){const f=this.facts(s),x0=20,w=W*.46-20,y=44,H=132;let o='';for(let i=0;i<8;i++){const T=s.T>=4?s.T:mix(s.T,4,Math.min(1,i/3));o+=free(rect(x0,y+H*i/8,w,H/8+.5,BLUE,.15+.045*(15-T)))}o+=rect(x0,y,w,H,INK,0)+(s.T<=0?rect(x0,y-7,w,9,'var(--paper,#fff)',1)+text(x0+w/2,y-13,'ice','middle',BLUE):text(x0+w/2,y-10,num(s.T,1)+' °C','middle',BLUE))+text(x0+w/2,y+H-8,num(f.bottom,1)+' °C','middle',INK);
  if(f.sinks)for(const q of [.2,.8])o+=arrow(x0+w*q,y+16,x0+w*q,y+H-34,BLUE,2.4);else o+=text(x0+w/2,y+H/2+4,'calm','middle',MUTED);if(f.sinks)o+=arrow(x0+w/2,y+H-32,x0+w/2,y+18,WARM,2.4);
  const X=v=>W*.56+v/15*(W*.44-22),Y=r=>176-(r-999)/1.05*130;o+=line(X(0),176,X(15),176,INK,1.5)+line(X(0),176,X(0),40,INK,1.5)+pathOf(range(0,15,50).map(T=>[X(T),Y(Math.max(999,RHO(T)))]),INK,2.6)+line(X(4),176,X(4),Y(RHO(4)),MUTED,1,dash)+dot(X(s.T),Y(f.s),BLUE)+text(X(0)+6,36,'density','start',MUTED)+text(X(4),195,'4','middle',MUTED)+text(X(15),195,'15 °C','end',MUTED);
  return o+text(20,234,`surface water: ${num(f.s,2)} kg/m³`,'start',BLUE)+rail(0,15,W).draw(290,'Water at the surface',num(s.T,1)+' °C','','')},
 grips(s,W){return [grip('T',rail(0,15,W).at(s.T),290,'Surface',num(s.T,1)+' °C')]},
 move(s,id,x,y,W){return {...s,T:clamp(snap(rail(0,15,W).of(x),.5),0,15)}},
 says(s){return s.T>4?'Cold water at the top is heavier and sinks. So the whole lake turns over and cools together.':s.T>0?'Below 4 °C, colder water is lighter! It stays on top, and the turning stops. Heat now leaves only by conduction.':'Ice forms on top, and the fish live on in water of 4 °C. β of water is negative between 0 and 4 °C.'},
 goals:[{text:'Find the temperature where the lake stops turning.',done:s=>s.T===4},{text:'Freeze the surface.',done:s=>s.T===0}],
};
lakeLab.height=()=>314;

const plumeLab={
 title:'Smoke that does not reach the roof',hint:'Make the fire larger. Then warm the air under the roof.',height:()=>390,start:{Q:20,g:0},demo:u=>({Q:snap(mix(20,1000,wave(u)),20),g:.5}),
 // plume rise in stable air: 3.8 Q^(1/4) (dT/dz)^(-3/8), m; hall 15 m; Q convective kW
 facts:({Q,g})=>{const z=g?5.54*Q**.25*(g)**-.375:99;return {top:Math.min(15,z),hits:z>=15,T:15*g,dT:25*Q**(2/3)*Math.max(1,Math.min(15,z))**(-5/3)}},
 draw(s,W){const f=this.facts(s),x0=26,x1=W-26,y0=190,H=150,Y=z=>y0-z/15*H,cx=W*.42;let o='';for(let i=0;i<10;i++)o+=free(rect(x0,Y(15*(i+1)/10),x1-x0,H/10+.5,WARM,.03*s.g*(i+1)));o+=line(x0,y0,x1,y0,INK,2.4)+line(x0,y0,x0,y0-H,INK,2.4)+line(x1,y0,x1,y0-H,INK,2.4)+line(x0,y0-H,x1,y0-H,INK,2.4);const r=z=>5+z*2.6,t=f.top;const k=4+Math.sqrt(s.Q)*.5;o+=free(area([...range(0,t,20).map(z=>[cx-r(z),Y(z)]),...range(t,0,20).map(z=>[cx+r(z),Y(z)])],INK,.28))+free(area([[cx-k*.7,y0],[cx,y0-k*1.7],[cx+k*.7,y0]],WARM,.9));const e=f.hits?x1-cx-6:62;o+=free(rect(Math.max(x0+1,cx-e),Y(t),Math.min(cx+e,x1-1)-Math.max(x0+1,cx-e),13,INK,.4));for(const z of [3,7])if(z<t-1)for(const d of [-1,1])o+=arrow(cx+d*(r(z)+32),Y(z),cx+d*(r(z)+8),Y(z),BLUE,2);o+=rect(x1-34,y0-H,16,7,f.hits?WARM:BLUE,1)+text(x1-10,y0-H+26,'detector','end',f.hits?WARM:BLUE);
  return o+bar(W,236,'Smoke rises to',f.top/15,f.hits?WARM:INK,num(f.top,1)+' m')+text(20,276,f.hits?'the detector gives alarm':'no alarm','start',f.hits?WARM:BLUE)+rail(10,1000,W).draw(322,'Heat of the fire',num(s.Q,0)+' kW','','')+rail(0,1.5,W).draw(372,'Air gets warmer upwards by',num(s.g,1)+' K/m','','')},
 grips(s,W){return [grip('Q',rail(10,1000,W).at(s.Q),322,'Fire',num(s.Q,0)+' kW'),grip('g',rail(0,1.5,W).at(s.g),372,'Warmer upwards by',num(s.g,1)+' K/m')]},
 move(s,id,x,y,W){return id==='Q'?{...s,Q:clamp(snap(rail(10,1000,W).of(x),10),10,1000)}:{...s,g:clamp(snap(rail(0,1.5,W).of(x),.1),0,1.5)}},
 says(s){const f=this.facts(s);return f.hits?'The plume pulls in air from the sides, gets wider and cooler, and still reaches the roof.':'On its way up, the plume mixes with cool air from below. High up, the air around it is already warmer. There the smoke is no longer light, so it stops and spreads.'},
 goals:[{text:'Hold the smoke of the small fire below the roof.',done(s){return !plumeLab.facts(s).hits}},{text:'With 1 K/m or more, make a fire that is found.',done(s){return s.g>=1&&plumeLab.facts(s).hits}}],
};

const heaterLab={
 title:'Radiator: air or rays?',hint:'Make the radiator hotter. Then polish it.',height:()=>370,start:{T:60,e:90},demo:u=>({T:snap(mix(30,90,wave(u)),5),e:90}),
 facts:({T,e})=>{const d=T-20,c=wallNu(RA(d,.5,273+(T+20)/2))*.027/.5*d,r=e/100*5.67e-8*((T+273.15)**4-293.15**4);return {c,r,s:c+r,share:r/(c+r)}},
 draw(s,W){const f=this.facts(s),x=W/2-26,y=52,H=104,w=52;let o=rect(x,y,w,H,WARM,.2+.7*(s.T-20)/80);for(let i=1;i<5;i++)o+=line(x+w*i/5,y+6,x+w*i/5,y+H-6,INK,1);const a=f.c/600*34+6;for(const q of [.2,.5,.8])o+=arrow(x+w*q,y-4,x+w*q,y-4-a,BLUE,3);const b=f.r/700*60+4;for(const q of [.2,.5,.8])for(const d of [-1,1]){const x0=d<0?x-6:x+w+6;o+=pathOf(range(0,1,24).map(v=>[x0+d*b*v,y+H*q+4*Math.sin(v*b/3)]),WARM,2)}
  return o+text(20,30,'warm air','start',BLUE)+text(W-20,30,'rays','end',WARM)+bar(W,192,'Warm air',f.c/700,BLUE,num(f.c,0)+' W/m²')+bar(W,236,'Rays',f.r/700,WARM,num(f.r,0)+' W/m²')+text(20,274,`rays give ${num(100*f.share,0)}%`,'start',WARM)+rail(25,90,W).draw(312,'Surface',num(s.T,0)+' °C','','')+rail(5,95,W).draw(360,'Emissivity',num(s.e/100,2),'polished','painted')},
 grips(s,W){return [grip('T',rail(25,90,W).at(s.T),312,'Surface',num(s.T,0)+' °C'),grip('e',rail(5,95,W).at(s.e),360,'Emissivity',num(s.e/100,2))]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(25,90,W).of(x),5),25,90)}:{...s,e:clamp(snap(rail(5,95,W).of(x),5),5,95)}},
 says(s){const f=this.facts(s);return s.e<30?'Polished metal hardly sends out rays. Such a radiator is weak, but a good shield behind it would be made of this.':f.share>.5?'In calm air, the rays carry more than the air! So never forget them. The colour does not matter much: most paints have 0.9 or more.':'Air and rays share the work about equally.'},
 goals:[{text:'Let the rays give less than 20%.',done(s){return heaterLab.facts(s).share<.2}},{text:'Give off 800 W/m².',done(s){return heaterLab.facts(s).s>=800}}],
};
heaterLab.height=()=>384;

export const riseLabs={'nat-lift':liftLab,'nat-wall':wallLab,'nat-window':windowLab,'nat-cell':cellLab,'nat-fins':finGap,'nat-chimney':chimneyLab,'nat-loop':loopLab,'nat-turn':turnLab,'nat-fan':windLab,'nat-orbit':orbitLab,'nat-lake':lakeLab,'nat-plume':plumeLab,'nat-heater':heaterLab};
