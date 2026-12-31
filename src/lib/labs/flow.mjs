// Figures to play with for flows through machines. Air: cp = 1.005 kJ/(kg·K), R = 0.287, k = 1.4.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
// Axes with numbers. xs and ys are the values that get a label.
export const axes=(W,y0,h,x0,x1,v0,v1,xs,ys,xl,yl)=>{const X=x=>PAD+(x-x0)/(x1-x0)*(W-2*PAD),Y=v=>y0-(v-v0)/(v1-v0)*h;return {X,Y,ix:p=>x0+(p-PAD)/(W-2*PAD)*(x1-x0),iy:p=>v0+(y0-p)/h*(v1-v0),svg:line(PAD,y0,W-PAD+8,y0,INK,1.6)+line(PAD,y0,PAD,y0-h-8,INK,1.6)+xs.map(x=>text(X(x),y0+20,num(x),'middle',MUTED)).join('')+ys.map(v=>text(PAD-6,Y(v)+5,num(v),'end',MUTED)).join('')+text(W-14,y0+42,xl,'end',MUTED)+text(PAD+8,y0-h-6,yl,'start',MUTED)}};

const pipeLab={
 title:'The same mass at every place',hint:'Drag the narrow part. Drag the speed at the inlet.',height:()=>370,start:{d:60,c:2},demo:u=>({d:snap(mix(100,40,wave(u)),2),c:2}),
 facts({d,c}){return {c2:c*(100/d)**2,m:1000*c*Math.PI*.0025}},
 draw(s,W){
  const f=this.facts(s),y=104,r=48,q=r*s.d/100,a=W*.36,b=W*.5;let o='';
  // Dots at equal steps of time: their distance shows the speed.
  let x=8;for(let i=0;i<40&&x<W-8;i++){const w=x<a?0:x>b?1:(x-a)/(b-a),R=mix(r,q,w),v=s.c*(r/R)**2;for(const k of [-.6,0,.6])o+=ball(x,y+k*R,3.2,BLUE,.9);x+=Math.max(5,v*2.6)}
  return area([[0,y-r],[a,y-r],[b,y-q],[W,y-q],[W,y+q],[b,y+q],[a,y+r],[0,y+r]],BLUE,.16)+pathOf([[0,y-r],[a,y-r],[b,y-q],[W,y-q]],INK,3)+pathOf([[0,y+r],[a,y+r],[b,y+q],[W,y+q]],INK,3)+o+text(14,38,`${num(s.c,1)} m/s`,'start')+text(W-14,38,`${num(f.c2,1)} m/s`,'end',WARM)+text(W/2,184,`mass flow at both ends: ${num(f.m,1)} kg/s`,'middle')+rail(30,100,W).draw(240,'Diameter of the narrow part',num(s.d,0)+' mm','30','100 mm')+rail(.5,4,W).draw(314,'Speed at the inlet (100 mm)',num(s.c,1)+' m/s','0.5','4');
 },
 grips(s,W){return [grip('d',rail(30,100,W).at(s.d),240,'Diameter',num(s.d,0)+' mm'),grip('c',rail(.5,4,W).at(s.c),314,'Speed',num(s.c,1)+' m/s')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(30,100,W).of(x),2),30,100)}:{...s,c:clamp(snap(rail(.5,4,W).of(x),.1),.5,4)}},
 says(s){const f=this.facts(s);return `Water keeps its density, so c·A is the same at both ends. The area is (${num(s.d,0)}/100)² = ${num((s.d/100)**2,2)} of the first one. So the water is ${num(f.c2/s.c,2)} times as fast. The dots are pictures at equal steps of time: far apart means fast.`},
 goals:[{text:'Make the water four times as fast, not twice.',done(s){return Math.abs(s.d-50)<1.1}},{text:'Get 10 kg/s through the pipe.',done(s){return Math.abs(pipeLab.facts(s).m-10)<.45}}],
};

const pushLab={
 title:'Who pushes the gas in?',hint:'Push one kilogram through the boundary. Change its temperature.',height:()=>400,start:{x:.2,T:300},demo:u=>({x:snap(wave(u),.02),T:300}),
 facts({x,T}){return {u:.718*T,w:.287*T*x,h:1.005*T}},
 draw(s,W){
  const f=this.facts(s),L=30+s.T/500*70,bx=W*.56,x=bx-L+s.x*L,y=50,h=70;let o='';for(let i=0;i<14;i++)o+=ball(x+6+rnd(i,1)*(L-12),y+7+rnd(i,2)*(h-14),3.2,tint((s.T-250)/300),.95);
  return rect(0,y,W,h,MUTED,.12)+line(0,y,W,y,INK,3)+line(0,y+h,W,y+h,INK,3)+rect(x,y,L,h,tint((s.T-250)/300),.4)+o+arrow(Math.max(2,x-46),y+h/2,x-3,y+h/2,INK,4)+line(bx,y-14,bx,y+h+14,WARM,2.4,dash)+text(bx+6,y-10,'boundary','start',WARM)+text(14,y+h+24,'fluid behind','start',MUTED)+text(W-14,y+h+24,'machine','end',MUTED)+bar(W,182,'Internal energy u',f.u/600,BLUE,num(f.u,0)+' kJ')+bar(W,230,'Flow work so far',f.w/600,WARM,num(f.w,0)+' kJ')+rail(0,1,W).draw(290,'Part of the kilogram inside',num(100*s.x,0)+'%','0','100%')+rail(250,550,W).draw(358,'Temperature',num(s.T,0)+' K','250','550 K');
 },
 grips(s,W){return [grip('x',rail(0,1,W).at(s.x),290,'Inside',num(100*s.x,0)+'%'),grip('T',rail(250,550,W).at(s.T),358,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(0,1,W).of(x),.02),0,1)}:{...s,T:clamp(snap(rail(250,550,W).of(x),10),250,550)}},
 says(s){const f=this.facts(s);return `The fluid behind pushes with p through the volume v. At the end this is p·v = R·T = ${num(.287*s.T,0)} kJ for one kilogram of air. Together with u = ${num(f.u,0)} kJ, the machine receives h = ${num(f.h,0)} kJ. ${s.x>.99?'All of it is in now.':''}`},
 goals:[{text:'Push the full kilogram in.',done:s=>s.x>.99},{text:'Find the temperature at which one kilogram brings 400 kJ of enthalpy.',done(s){return Math.abs(pushLab.facts(s).h-400)<6}}],
};

const smallLab={
 title:'Is this term worth your time?',hint:'Drag the speed, the height and the warming.',height:()=>400,start:{c:45,z:100,T:20},demo:u=>({c:snap(mix(10,600,wave(u)),5),z:100,T:20}),
 facts({c,z,T}){return {k:c*c/2000,p:9.81*z/1000,h:1.005*T}},
 draw(s,W){
  const f=this.facts(s),top=Math.max(5,f.k,f.p,f.h);
  return bar(W,40,'Energy of the speed',f.k/top,WARM,num(f.k,f.k<10?2:0)+' kJ/kg')+bar(W,90,'Energy of the height',f.p/top,BLUE,num(f.p,2)+' kJ/kg')+bar(W,140,'Energy to warm air',f.h/top,INK,num(f.h,1)+' kJ/kg')+rail(0,700,W).draw(214,'Speed',num(s.c,0)+' m/s','0','700 m/s')+rail(0,1000,W).draw(284,'Height',num(s.z,0)+' m','0','1000 m')+rail(0,300,W).draw(354,'Warming',num(s.T,0)+' K','0','300 K');
 },
 grips(s,W){return [grip('c',rail(0,700,W).at(s.c),214,'Speed',num(s.c,0)+' m/s'),grip('z',rail(0,1000,W).at(s.z),284,'Height',num(s.z,0)+' m'),grip('T',rail(0,300,W).at(s.T),354,'Warming',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='c'?{...s,c:clamp(snap(rail(0,700,W).of(x),5),0,700)}:id==='z'?{...s,z:clamp(snap(rail(0,1000,W).of(x),20),0,1000)}:{...s,T:clamp(snap(rail(0,300,W).of(x),2),0,300)}},
 says(s){const f=this.facts(s);return `½c² = ${num(s.c,0)}²/2000 = ${num(f.k,2)} kJ/kg, and g·z = ${num(f.p,2)} kJ/kg. This speed is worth ${num(f.k/1.005,1)} K of warming, and this height ${num(f.p/1.005,1)} K. ${f.k>.1*f.h?'Keep the speed in your balance.':'You may leave the speed out.'}`},
 goals:[{text:'Find the speed that is worth 100 K of warming.',done(s){return Math.abs(smallLab.facts(s).k-100.5)<3}},{text:'Let the height be worth as much as 100 m/s.',done(s){return Math.abs(smallLab.facts(s).p-5)<.35}}],
};

const turbineLab={
 title:'Where does the energy of the steam go?',hint:'Drag the outlet enthalpy, the outlet speed and the heat loss.',height:()=>450,start:{h:2400,c:180,q:100},demo:u=>({h:snap(mix(3000,2300,wave(u)),10),c:180,q:100}),
 // 5 kg/s, in with 3420 kJ/kg and 50 m/s
 facts({h,c,q}){const H=5*(3420-h),K=5*(c*c-2500)/2000;return {H,K,P:H-K-q}},
 draw(s,W){
  const f=this.facts(s),x=W/2,k=70/6000;
  const A=5*3420*k/3.4,wOut=5*s.h*k/3.4,wP=Math.max(1,f.P)*k/3.4;
  return area([[x-60,86],[x+60,46],[x+60,154],[x-60,114]],MUTED,.35)+line(x-60,100,x+92,100,INK,3)+arrow(6,100,x-62,100,WARM,A/6)+arrow(x+62,138,W-6,138,BLUE,wOut/6)+arrow(x+62,72,W-6,72,INK,Math.max(1.5,wP/2.4))+text(14,70,'3420 kJ/kg','start',WARM)+text(W-14,166,`${num(s.h,0)} kJ/kg`,'end',BLUE)+text(W-14,54,`${num(f.P/1000,2)} MW`,'end')+text(x,184,`from the enthalpy ${num(f.H,0)} kW`,'middle')+text(x,206,`into speed ${num(f.K,0)} kW, heat loss ${num(s.q,0)} kW`,'middle',MUTED)+rail(2200,3200,W).draw(264,'Enthalpy at the outlet',num(s.h,0)+' kJ/kg','2200','3200')+rail(50,500,W).draw(334,'Speed at the outlet',num(s.c,0)+' m/s','50','500 m/s')+rail(0,500,W).draw(404,'Heat loss',num(s.q,0)+' kW','0','500 kW');
 },
 grips(s,W){return [grip('h',rail(2200,3200,W).at(s.h),264,'Outlet enthalpy',num(s.h,0)+' kJ/kg'),grip('c',rail(50,500,W).at(s.c),334,'Outlet speed',num(s.c,0)+' m/s'),grip('q',rail(0,500,W).at(s.q),404,'Heat loss',num(s.q,0)+' kW')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(2200,3200,W).of(x),10),2200,3200)}:id==='c'?{...s,c:clamp(snap(rail(50,500,W).of(x),10),50,500)}:{...s,q:clamp(snap(rail(0,500,W).of(x),10),0,500)}},
 says(s){const f=this.facts(s);return `P = 5 × (3420 − ${num(s.h,0)}) − 5 × (${num(s.c,0)}² − 50²)/2000 − ${num(s.q,0)} = ${num(f.P,0)} kW. Without both small terms, you would say ${num(f.H,0)} kW, ${num(100*(f.H/f.P-1),1)}% too much.`},
 goals:[{text:'Get 4 MW out of the shaft.',done(s){return Math.abs(turbineLab.facts(s).P-4000)<60}},{text:'Let the outlet steam carry away more than 500 kW as speed.',done(s){return turbineLab.facts(s).K>500}}],
};

const pumpLab={
 title:'A drop of water, a cloud of steam',hint:'Drag the final pressure. Swap water for air.',height:()=>390,start:{p:10,g:0},demo:u=>({p:snap(mix(1,20,wave(u)),.5),g:u>.5?1:0}),
 facts({p,g}){const v=q=>g?.861*q**(-1/1.4):.001;return {v,w:g?3.5*86.1*(p**(2/7)-1):.1*(p-1)}},
 draw(s,W){
  const g=axes(W,226,176,0,1,0,20,[0,.5,1],[10,20],'v in m³/kg','p in bar'),f=this.facts(s),P=Array.from({length:41},(_,i)=>1+(s.p-1)*i/40),Q=P.map(p=>[g.X(f.v(p)),g.Y(p)]);
  return g.svg+area([[g.X(0),g.Y(1)],...Q,[g.X(0),g.Y(s.p)]],WARM,.3)+pathOf(Q,WARM,3)+glow(...Q[0],INK)+text(W-14,60,s.g?'air':'water','end',s.g?WARM:BLUE)+text(W-14,84,`${num(f.w,s.g?0:2)} kJ/kg`,'end',WARM)+rail(0,1,W).draw(326,'What do you press?',s.g?'air':'water','water','air');
 },
 grips(s,W){const g=axes(W,226,176,0,1,0,20,[],[],'','');return [grip('p',PAD,g.Y(s.p),'Final pressure',num(s.p,1)+' bar'),grip('g',rail(0,1,W).at(s.g),326,'Fluid',s.g?'air':'water')]},
 move(s,id,x,y,W){const g=axes(W,226,176,0,1,0,20,[],[],'','');return id==='p'?{...s,p:clamp(snap(g.iy(y),.5),1,20)}:{...s,g:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){const f=this.facts(s),o=this.facts({p:s.p,g:1-s.g}).w;return `The least work is the area beside the curve, ∫v dp. ${s.g?`Air has a large volume, so it needs ${num(f.w,0)} kJ/kg. Water to the same pressure needs ${num(o,2)} kJ/kg.`:`One kilogram of water has only one litre. It needs ${num(f.w,2)} kJ/kg. Air to the same pressure needs ${num(o,0)} kJ/kg.`} So a power plant condenses its steam before it presses it.`},
 goals:[{text:'Bring water to 15 bar or more. Can you still see the area?',done:s=>!s.g&&s.p>=15},{text:'Find the pressure at which air needs 200 kJ/kg.',done(s){return s.g===1&&Math.abs(pumpLab.facts(s).w-200)<9}}],
};

const nozzleLab={
 title:'From heat to speed',hint:'Drag the drop of the enthalpy. Drag the speed at the inlet.',height:()=>390,start:{h:80,c:0},demo:u=>({h:snap(800*wave(u),5),c:0}),
 facts({h,c}){return {c2:Math.sqrt(c*c+2000*h)}},
 draw(s,W){
  const g=axes(W,226,172,0,800,0,1400,[0,400,800],[500,1000],'drop of h in kJ/kg','speed in m/s'),f=this.facts(s),P=Array.from({length:81},(_,i)=>i*10);
  return g.svg+pathOf(P.map(h=>[g.X(h),g.Y(Math.sqrt(2000*h))]),MUTED,1.8,dash)+pathOf(P.map(h=>[g.X(h),g.Y(Math.sqrt(s.c**2+2000*h))]),BLUE,3)+line(g.X(s.h),g.Y(0),g.X(s.h),g.Y(f.c2),WARM,1.6,dash)+text(W-14,206,`${num(f.c2,0)} m/s`,'end',WARM)+rail(0,600,W).draw(326,'Speed at the inlet',num(s.c,0)+' m/s','0','600 m/s');
 },
 grips(s,W){const g=axes(W,226,172,0,800,0,1400,[],[],'','');return [grip('h',g.X(s.h),g.Y(this.facts(s).c2),'Drop of enthalpy',num(s.h,0)+' kJ/kg'),grip('c',rail(0,600,W).at(s.c),326,'Inlet speed',num(s.c,0)+' m/s')]},
 move(s,id,x,y,W){const g=axes(W,226,172,0,800,0,1400,[],[],'','');return id==='h'?{...s,h:clamp(snap(g.ix(x),5),0,800)}:{...s,c:clamp(snap(rail(0,600,W).of(x),10),0,600)}},
 says(s){const f=this.facts(s),f0=Math.sqrt(2000*s.h);return `c₂ = √(${num(s.c,0)}² + 2 × ${num(s.h*1000,0)}) = ${num(f.c2,0)} m/s. The first drop counts most: four times the drop gives only twice the speed. ${s.c?`Without the inlet speed it would be ${num(f0,0)} m/s, so ${num(s.c,0)} m/s at the inlet add only ${num(f.c2-f0,0)} m/s.`:''}`},
 goals:[{text:'Leave with 1000 m/s from rest.',done(s){return s.c<=10&&Math.abs(nozzleLab.facts(s).c2-1000)<9}},{text:'Let 200 m/s at the inlet add less than 25 m/s at the outlet.',done(s){return Math.abs(s.c-200)<=5&&s.h>0&&nozzleLab.facts(s).c2-Math.sqrt(2000*s.h)<25}}],
};

const swapLab={
 title:'Two flows side by side',hint:'Drag both flows. Then turn the cold flow round.',height:()=>470,start:{h:3,c:2,r:1},demo:u=>({h:3,c:snap(mix(1,5,wave(u)),.1),r:1}),
 // Water 80 °C in, cold water 15 °C in, UA = 12 kW/K. r = 1: opposite directions
 facts({h,c,r}){const a=h*4.18,b=c*4.18,m=Math.min(a,b),M=Math.max(a,b),C=m/M,N=12/m,e=r?Math.abs(C-1)<1e-6?N/(1+N):(1-Math.exp(-N*(1-C)))/(1-C*Math.exp(-N*(1-C))):(1-Math.exp(-N*(1+C)))/(1+C),Q=e*m*65;return {a,b,Q,th:80-Q/a,tc:15+Q/b}},
 at(s,x){const f=this.facts(s),k=s.r?12*(1/f.a-1/f.b):12*(1/f.a+1/f.b),g=Math.abs(k)<1e-9?x:(1-Math.exp(-k*x))/(1-Math.exp(-k)),q=f.Q*g;return [80-q/f.a,s.r?f.tc-q/f.b:15+q/f.b]},
 draw(s,W){
  const f=this.facts(s),g=axes(W,216,160,0,1,0,90,[],[20,50,80],'way along the pipe','°C'),X=Array.from({length:41},(_,i)=>i/40),A=X.map(x=>[g.X(x),g.Y(this.at(s,x)[0])]),B=X.map(x=>[g.X(x),g.Y(this.at(s,x)[1])]),mid=A[20],m2=B[20];
  return g.svg+area([...A,...[...B].reverse()],MUTED,.14)+pathOf(A,WARM,3.2)+pathOf(B,BLUE,3.2)+arrow(mid[0]-14,mid[1]-10,mid[0]+16,mid[1]-10,WARM,2)+(s.r?arrow(m2[0]+16,m2[1]+13,m2[0]-14,m2[1]+13,BLUE,2):arrow(m2[0]-14,m2[1]+13,m2[0]+16,m2[1]+13,BLUE,2))+text(14,278,`hot out ${num(f.th,1)} °C`,'start',WARM)+text(W-14,278,`cold out ${num(f.tc,1)} °C`,'end',BLUE)+rail(1,5,W).draw(324,'Hot flow',num(s.h,1)+' kg/s','1','5 kg/s')+rail(1,5,W).draw(384,'Cold flow',num(s.c,1)+' kg/s','1','5 kg/s')+rail(0,1,W).draw(444,'Directions',s.r?'opposite':'the same','same','opposite');
 },
 grips(s,W){return [grip('h',rail(1,5,W).at(s.h),324,'Hot flow',num(s.h,1)+' kg/s'),grip('c',rail(1,5,W).at(s.c),384,'Cold flow',num(s.c,1)+' kg/s'),grip('r',rail(0,1,W).at(s.r),444,'Directions',s.r?'opposite':'the same')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:rail(0,1,W).of(x)>=.5?1:0}:{...s,[id]:clamp(snap(rail(1,5,W).of(x),.1),1,5)}},
 says(s){const f=this.facts(s);return `The hot water loses ${num(s.h,1)} × 4.18 × ${num(80-f.th,1)} = ${num(f.Q,0)} kW, and the cold water gains the same. ${s.r?f.tc>f.th?'The cold flow leaves hotter than the hot flow leaves. This works because it meets the hottest water last.':'Try a small cold flow: it can leave hotter than the hot flow leaves.':'In the same direction, both temperatures only move towards each other. The cold flow can never pass the hot one.'}`},
 goals:[{text:'Bring the cold flow out at 70 °C or more.',done(s){return swapLab.facts(s).tc>=70}},{text:'Same direction: bring both outlets within 3 K.',done(s){const f=swapLab.facts(s);return !s.r&&f.th-f.tc<3}}],
};

const fillLab={
 title:'Why does a filled tank get hot?',hint:'Drag the final pressure. Drag what the tank holds at the start.',height:()=>400,start:{p:300,a:0},demo:u=>({p:snap(mix(50,1000,wave(u)),10),a:0}),
 // 1 m³, pipe air 300 K; start a kPa and 300 K
 facts({p,a}){const m1=a/.287/300,d=2.5*Math.max(0,p-a)/1.005/300,m=m1+d;return {m1,d,m,T:m>0?Math.max(p,a)/.287/m:420}},
 draw(s,W){
  const f=this.facts(s),x=W*.42,w=W*.5,N=Math.round(f.m*3.4),old=Math.round(f.m1*3.4);let o='';for(let i=0;i<N;i++)o+=ball(x+7+rnd(i,1)*(w-14),49+rnd(i,2)*96,3,i<old?BLUE:WARM,.95);
  return rect(x,42,w,110,tint((f.T-280)/160),.28)+line(0,84,x,84,INK,3)+line(0,108,x,108,INK,3)+arrow(16,96,x-6,96,BLUE,4)+text(14,70,'air 300 K','start',BLUE)+o+text(W-14,30,`${num(Math.max(s.p,s.a),0)} kPa`,'end')+text(14,180,`${num(f.T,0)} K`,'start',WARM)+text(W-14,180,`${num(f.m1,2)} + ${num(f.d,2)} kg`,'end')+bar(W,216,'Temperature above the pipe',(f.T-300)/120,WARM,`+${num(f.T-300,0)} K`)+rail(0,1000,W).draw(282,'Final pressure',num(s.p,0)+' kPa','0','1000 kPa')+rail(0,500,W).draw(352,'Pressure at the start',s.a?num(s.a,0)+' kPa':'empty','empty','500 kPa');
 },
 grips(s,W){return [grip('p',rail(0,1000,W).at(s.p),282,'Final pressure',num(s.p,0)+' kPa'),grip('a',rail(0,500,W).at(s.a),352,'Start',s.a?num(s.a,0)+' kPa':'empty')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(0,1000,W).of(x),10),Math.max(10,s.a),1000)}:{p:Math.max(s.p,clamp(snap(rail(0,500,W).of(x),10),0,500)),a:clamp(snap(rail(0,500,W).of(x),10),0,500)}},
 says(s){const f=this.facts(s);return s.a?`2.5·V·Δp = Δm·cₚ·300, so Δm = ${num(f.d,2)} kg. The old air was at 300 K and only gets pressed. All together: T = p·V/(m·R) = ${num(f.T,0)} K.`:'Each kilogram comes with h = 1.005 × 300 kJ. Inside it needs only u = 0.718·T. So T = 1.4 × 300 = 420 K, at any final pressure! The air behind did the extra work.'},
 goals:[{text:'Start with 100 kPa or more and still get above 400 K.',done(s){return s.a>=100&&fillLab.facts(s).T>400}},{text:'Fill the tank with only 30 K of warming, with 2 kg or more of new air.',done(s){const f=fillLab.facts(s);return Math.abs(f.T-330)<4&&f.d>=2}}],
};

const emptyLab={
 title:'The gas that stays pays',hint:'Let air out. Change how fast you do it.',height:()=>390,start:{p:1000,q:1},demo:u=>({p:snap(mix(1000,100,wave(u)),10),q:1}),
 // 1 m³ of air, 1000 kPa, 300 K; q = 1 no heat, q = 0 constant temperature
 facts({p,q}){const e=1+.4*q,T=300*(p/1000)**((e-1)/e);return {T,m:p/.287/T}},
 draw(s,W){
  const f=this.facts(s),x=W*.1,w=W*.5,N=Math.round(f.m*4.2);let o='';for(let i=0;i<N;i++)o+=ball(x+7+rnd(i,1)*(w-14),49+rnd(i,2)*96,3,INK,.8);
  return rect(x,42,w,110,tint((f.T-150)/150),.34)+o+line(x+w,84,x+w+40,84,INK,3)+line(x+w,108,x+w+40,108,INK,3)+(s.p>100?arrow(x+w+4,96,W-10,96,BLUE,4):'')+text(W-14,70,`${num(s.p,0)} kPa`,'end')+text(x,180,`${num(f.T-273,0)} °C`,'start',f.T<273?BLUE:WARM)+text(W-14,180,`${num(f.m,2)} kg left`,'end')+bar(W,216,'Part of the mass that is still inside',f.m/11.614,BLUE,num(100*f.m/11.614,0)+'%')+rail(100,1000,W).draw(282,'Pressure',num(s.p,0)+' kPa','100','1000 kPa')+rail(0,1,W).draw(348,'How fast?',s.q>.98?'no time for heat':s.q<.02?'very slowly':'some heat comes in','slow','fast');
 },
 grips(s,W){return [grip('p',rail(100,1000,W).at(s.p),282,'Pressure',num(s.p,0)+' kPa'),grip('q',rail(0,1,W).at(s.q),348,'Speed',num(100*s.q,0)+'% of the way to no heat')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(100,1000,W).of(x),10),100,1000)}:{...s,q:clamp(snap(rail(0,1,W).of(x),.05),0,1)}},
 says(s){const f=this.facts(s);return `The air that stays expands and pushes the rest out. ${s.q>.98?'It gets no heat for this, so it pays with its own energy.':s.q<.02?'The room gives heat back all the time, so it stays at 27 °C.':'The room gives back a part.'} Cold air is dense: at ${num(s.p,0)} kPa, ${num(f.m,2)} kg are still inside. When a fast emptied bottle warms up again, its pressure rises once more.`},
 goals:[{text:'Cool the air below −100 °C.',done(s){return emptyLab.facts(s).T<173}},{text:'Leave only 10% of the mass inside.',done(s){return Math.abs(emptyLab.facts(s).m/11.614-.1)<.006}}],
};

const bleedLab={
 title:'A turbine with a side door',hint:'Drag the point where steam leaves. Drag how much leaves.',height:()=>420,start:{h:2900,y:.25},demo:u=>({h:2900,y:snap(.6*wave(u),.01)}),
 // 20 kg/s from 3300 to 2400 kJ/kg
 facts({h,y}){const a=20*(3300-h),b=20*(1-y)*(h-2400);return {a,b,P:a+b,loss:20*y*(h-2400),Q:20*y*(h-420)}},
 draw(s,W){
  const f=this.facts(s),L=PAD,R=W-PAD,X=h=>L+(3300-h)/900*(R-L),x=X(s.h),H=70,k=1-s.y,y=136;
  return rect(L,y-H,x-L,H,WARM,.4)+rect(x,y-H*k,R-x,H*k,WARM,.22)+line(L,y,R+8,y,INK,1.6)+(s.y?arrow(x,y-H+4,x,28,BLUE,2+s.y*10):'')+text(Math.max(60,Math.min(W-60,x)),20,`${num(20*s.y,1)} kg/s to the factory`,'middle',BLUE)+text(L,y+22,'3300','start',MUTED)+text(R,y+22,'2400 kJ/kg','end',MUTED)+text((L+x)/2,y-H/2+5,x-L>70?`${num(f.a/1000,1)} MW`:'','middle')+text((x+R)/2,y-6,R-x>70?`${num(f.b/1000,1)} MW`:'','middle')+bar(W,204,'Shaft power',f.P/18000,WARM,num(f.P/1000,2)+' MW')+bar(W,254,'Heat for the factory',f.Q/36000,BLUE,num(f.Q/1000,1)+' MW')+rail(2400,3300,W).draw(318,'Enthalpy where steam leaves',num(s.h,0)+' kJ/kg','2400','3300')+rail(0,.6,W).draw(386,'Share that leaves',num(100*s.y,0)+'%','0','60%');
 },
 grips(s,W){return [grip('h',rail(2400,3300,W).at(s.h),318,'Enthalpy',num(s.h,0)+' kJ/kg'),grip('y',rail(0,.6,W).at(s.y),386,'Share',num(100*s.y,0)+'%')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(2400,3300,W).of(x),10),2400,3300)}:{...s,y:clamp(snap(rail(0,.6,W).of(x),.01),0,.6)}},
 says(s){const f=this.facts(s);return `Before the door: 20 × ${num(3300-s.h,0)} = ${num(f.a,0)} kW. Behind it: ${num(20*(1-s.y),1)} × ${num(s.h-2400,0)} = ${num(f.b,0)} kW. The door costs ${num(f.loss/1000,2)} MW of power and gives ${num(f.Q/1000,1)} MW of heat (the water comes back with 420 kJ/kg).`},
 goals:[{text:'Give the factory 10 MW of heat and lose less than 1 MW of power.',done(s){const f=bleedLab.facts(s);return Math.abs(f.Q-10000)<400&&f.loss<1000}},{text:'Let the turbine give exactly half its power before the door and half behind it.',done(s){const f=bleedLab.facts(s);return s.y>0&&Math.abs(f.a-f.b)<250}}],
};

const rocketLab={
 title:'Why do rockets like light gas?',hint:'Drag the mass of the molecules. Drag the temperature of the chamber.',height:()=>390,start:{M:18,T:3500},demo:u=>({M:snap(mix(30,2,wave(u)),1),T:3500}),
 // Ideal gas, k = 1.3, all the enthalpy down to 1/3 of T0 becomes speed
 facts({M,T}){const c=1.3/.3*8.314/M;return {cp:c,c:Math.sqrt(2*c*1000*T*2/3)/1000}},
 draw(s,W){
  const g=axes(W,220,166,0,32,0,12,[2,10,20,30],[4,8,12],'molar mass in g/mol','km/s'),f=this.facts(s),P=Array.from({length:61},(_,i)=>2+i*.5);
  return g.svg+pathOf(P.map(M=>[g.X(M),g.Y(this.facts({M,T:s.T}).c)]),BLUE,3)+line(g.X(s.M),g.Y(0),g.X(s.M),g.Y(f.c),WARM,1.6,dash)+text(W-14,60,`${num(f.c,1)} km/s`,'end',WARM)+text(W-14,84,`c_p = ${num(f.cp,1)} kJ/(kg·K)`.replace('c_p','cₚ'),'end')+rail(1000,4000,W).draw(320,'Chamber temperature',num(s.T,0)+' K','1000','4000 K');
 },
 grips(s,W){const g=axes(W,220,166,0,32,0,12,[],[],'','');return [grip('M',g.X(s.M),g.Y(this.facts(s).c),'Molar mass',num(s.M,0)+' g/mol'),grip('T',rail(1000,4000,W).at(s.T),320,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){const g=axes(W,220,166,0,32,0,12,[],[],'','');return id==='M'?{...s,M:clamp(snap(g.ix(x),1),2,30)}:{...s,T:clamp(snap(rail(1000,4000,W).of(x),50),1000,4000)}},
 says(s){const f=this.facts(s);return `${s.M<=3?'This is hydrogen, H₂. A reactor could heat it without burning it.':s.M>=17&&s.M<=19?'This is steam, from burning hydrogen with oxygen.':s.M>=25?'Such gas comes from solid fuel or kerosene.':'Between hydrogen and steam lie mixtures of both.'} A kilogram of light gas has more molecules, so it stores more heat per kelvin. The speed grows with √(T/M). (Model: k = 1.3, the gas cools to a third of its temperature.)`},
 goals:[{text:'Reach 8 km/s with no more than 3000 K.',done(s){return s.T<=3000&&rocketLab.facts(s).c>=8}},{text:'Find how hot steam (18 g/mol) must be for 2.5 km/s.',done(s){return s.M===18&&Math.abs(rocketLab.facts(s).c-2.5)<.05}}],
};

const tempLab={
 title:'Does a valve cool the gas?',hint:'Drag the pressure before the valve. Choose the fluid.',height:()=>390,start:{p:10,g:0},demo:u=>({p:snap(mix(1,20,wave(u)),.5),g:0}),
 // 0 ideal gas, 1 CO2 (about 1.1 K for each bar near 27 °C)
 facts({p,g}){return {T0:27,T:27-(g?1.1*(p-1):0)}},
 draw(s,W){
  const f=this.facts(s),y=96;let o='';for(let i=0;i<26;i++){const l=i<13;o+=ball(l?14+rnd(i,1)*(W/2-44):W/2+26+rnd(i,1)*(W/2-44),y-22+rnd(i,2)*44,4,tint(((l?f.T0:f.T)+10)/50),.9)}
  return rect(0,y-32,W/2-10,64,MUTED,.12+.02*s.p)+rect(W/2+10,y-32,W/2-10,64,MUTED,.1)+line(0,y-32,W,y-32,INK,3)+line(0,y+32,W,y+32,INK,3)+area([[W/2-12,y-32],[W/2+12,y-32],[W/2,y-5]],INK,.8)+area([[W/2-12,y+32],[W/2+12,y+32],[W/2,y+5]],INK,.8)+o+text(14,48,`${num(s.p,1)} bar, ${num(f.T0,0)} °C`,'start')+text(W-14,48,`1 bar, ${num(f.T,1)} °C`,'end',f.T<26?BLUE:INK)+bar(W,168,'Enthalpy before',.7,WARM,'h')+bar(W,216,'Enthalpy behind',.7,WARM,'the same h')+rail(1,20,W).draw(280,'Pressure before the valve',num(s.p,1)+' bar','1','20 bar')+rail(0,1,W).draw(346,'Gas',s.g?'carbon dioxide':'ideal gas','ideal','CO₂');
 },
 grips(s,W){return [grip('p',rail(1,20,W).at(s.p),280,'Pressure',num(s.p,1)+' bar'),grip('g',rail(0,1,W).at(s.g),346,'Gas',s.g?'carbon dioxide':'ideal gas')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(1,20,W).of(x),.5),1,20)}:{...s,g:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){return s.g?'The molecules of carbon dioxide attract each other. Behind the valve they are further apart, and this costs speed. So the gas gets colder, by about 1.1 K for each bar near room temperature, though h is the same.':'No work, hardly any heat, hardly any change of speed: h stays. In an ideal gas, h depends only on T, so T stays too. The lost pressure can never do work again.'},
 goals:[{text:'Cool the gas to about 10 °C.',done(s){return Math.abs(tempLab.facts(s).T-10)<1}},{text:'Find a drop of 15 bar or more without any cooling.',done:s=>s.g===0&&s.p>=16}],
};
const levelLab={
 title:'The level that lies',hint:'Let water out. Then let bubbles form.',height:()=>400,start:{m:80,a:0},demo:u=>({m:80,a:snap(.4*wave(u),.01)}),
 facts({m,a}){return {L:m/(1-a)}},
 draw(s,W){
  const f=this.facts(s),x=W/2-60,w=120,y=206,k=1.35,top=Math.min(125,f.L),h=top*k;let o='';const N=Math.round(s.a*90);for(let i=0;i<N;i++)o+=`<circle cx="${n(x+8+rnd(i,1)*(w-16))}" cy="${n(y-6-rnd(i,2)*Math.max(1,h-12))}" r="4.2" fill="var(--paper)" stroke="${BLUE}" stroke-width="1.2"/>`;
  return rect(x,y-h,w,h,BLUE,.34)+o+line(x,28,x,y,INK,3)+line(x+w,28,x+w,y,INK,3)+line(x,y,x+w,y,INK,3)+line(x-14,y-100*k,x+w+14,y-100*k,WARM,1.8,dash)+text(x-18,y-100*k+5,'normal','end',WARM)+arrow(x+w+34,y-h,x+w+4,y-h,INK,2.4)+text(W-14,y-h-10,`${num(f.L,0)}%`,'end')+text(W-14,y-4,`water ${num(s.m,0)}%`,'end',BLUE)+rail(20,100,W).draw(272,'Water that is left',num(s.m,0)+'%','20%','100%')+rail(0,.5,W).draw(342,'Share of bubbles in the volume',num(100*s.a,0)+'%','0','50%');
 },
 grips(s,W){return [grip('m',rail(20,100,W).at(s.m),272,'Water',num(s.m,0)+'%'),grip('a',rail(0,.5,W).at(s.a),342,'Bubbles',num(100*s.a,0)+'%')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(rail(20,100,W).of(x),1),20,100)}:{...s,a:clamp(snap(rail(0,.5,W).of(x),.01),0,.5)}},
 says(s){const f=this.facts(s);return `Level = water/(1 − bubbles) = ${num(s.m,0)}%/${num(1-s.a,2)} = ${num(f.L,0)}%. ${f.L>=100&&s.m<95?`The level looks fine, but ${num(100-s.m,0)}% of the water is missing!`:s.a>.02?'The bubbles lift the water. A level tells the volume, not the mass.':'Without bubbles, the level tells the truth.'} When the pressure falls, water near boiling makes more bubbles.`},
 goals:[{text:'Lose half of the water and still show 90% or more.',done(s){return s.m<=50&&levelLab.facts(s).L>=90}},{text:'Bring a tank with 80% of its water to exactly the normal level.',done(s){return Math.abs(s.m-80)<=1&&Math.abs(levelLab.facts(s).L-100)<2}}],
};
export const flowLabs={'flow-level':levelLab,'flow-pipe':pipeLab,'flow-push':pushLab,'flow-small':smallLab,'flow-turbine':turbineLab,'flow-pump':pumpLab,'flow-nozzle':nozzleLab,'flow-swap':swapLab,'flow-valve':tempLab,'flow-fill':fillLab,'flow-empty':emptyLab,'flow-bleed':bleedLab,'flow-rocket':rocketLab};
