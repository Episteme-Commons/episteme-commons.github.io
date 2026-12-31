// Figures to play with for the first law. Air: U = 2.5 pV, k = 1.4. Energies in kJ, pressures in kPa, volumes in m³.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {plane} from './sys.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
const signed=(v,d=0)=>(v>0?'+':'')+num(v,d);
// A row with a bar to both sides of the middle.
const both=(W,y,name,v,max,col,label)=>{const c=W/2,X=c+v/max*(W/2-20);return text(14,y-8,name,'start',MUTED)+text(W-14,y-8,label,'end',col)+rect(Math.min(c,X),y,Math.max(.5,Math.abs(X-c)),16,col,.6)+line(c,y-3,c,y+19,INK,1.4)};

const bankLab={
 title:'The energy account of a gas',hint:'Drag the heat. Drag the work.',height:()=>400,start:{Q:40,W:10},demo:u=>({Q:40,W:snap(mix(10,70,wave(u)),2)}),
 facts({Q,W}){return {U:100+Q-W}},
 draw(s,W){
  const f=this.facts(s),x=W/2,h=f.U*.62;
  return rect(x-46,180-h,92,h,tint(f.U/200),.5)+line(x-48,40,x-48,182,INK,3)+line(x+48,40,x+48,182,INK,3)+line(x-48,182,x+48,182,INK,3)+line(x-46,118,x+46,118,INK,1.2,dash)+text(x,172,'U','middle')+(s.Q?s.Q>0?arrow(x-128,100,x-58,100,WARM,2+Math.abs(s.Q)/16):arrow(x-58,100,x-128,100,WARM,2+Math.abs(s.Q)/16):'')+(s.W?s.W>0?arrow(x+58,100,x+128,100,BLUE,2+Math.abs(s.W)/16):arrow(x+128,100,x+58,100,BLUE,2+Math.abs(s.W)/16):'')+text(14,76,'heat','start',WARM)+text(W-14,76,'work','end',BLUE)+text(x,218,`Change of U: ${signed(f.U-100)} kJ`,'middle')+rail(-80,80,W).draw(268,'Heat into the gas, Q',signed(s.Q)+' kJ','−80','+80')+rail(-80,80,W).draw(338,'Work out of the gas, W',signed(s.W)+' kJ','−80','+80');
 },
 grips(s,W){return [grip('Q',rail(-80,80,W).at(s.Q),268,'Heat',signed(s.Q)+' kJ'),grip('W',rail(-80,80,W).at(s.W),338,'Work',signed(s.W)+' kJ')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(-80,80,W).of(x),2),-80,80)}},
 says(s){const f=this.facts(s),d=f.U-100;return `ΔU = Q − W = ${num(s.Q,0)} − ${s.W<0?`(${num(s.W,0)})`:num(s.W,0)} = ${num(d,0)} kJ. ${s.W<0?'Work goes in: something presses the gas.':s.W>0?'The gas pushes and pays for it.':'The volume stays the same.'} ${d<0?'So the gas gets colder.':d>0?'So the gas gets hotter.':'What comes in goes out again. The temperature of an ideal gas stays the same.'}`},
 goals:[{text:'Let the gas get colder although heat flows in.',done(s){return s.Q>0&&bankLab.facts(s).U<100}},{text:'Make the gas 60 kJ richer without any heat.',done(s){return Math.abs(s.Q)<=2&&Math.abs(bankLab.facts(s).U-160)<=3}}],
};

const fridgeLab={
 title:'Cool the kitchen with an open fridge?',hint:'Drag the electric power. Drag how good the fridge is.',height:()=>400,start:{P:150,c:2},demo:u=>({P:snap(300*wave(u),10),c:2}),
 facts({P,c}){return {cold:P*c,hot:P*(1+c),T:P*3.6/(60*.718)}},
 draw(s,W){
  const f=this.facts(s),w=Math.min(300,W-28),x=(W-w)/2,k=v=>1.5+v/130;return rect(x,24,w,170,tint(.35+f.T/60),.16)+rect(x+w/2-38,60,76,134,MUTED,.3)+text(x+w/2,84,'fridge','middle')+rect(x+w/2+38,84,8,100,INK,.7)+line(x+w/2-38,60,x+w/2-70,74,INK,3)+line(x+w/2-70,74,x+w/2-70,194,INK,3)+(s.P?arrow(x+16,134,x+w/2-42,134,BLUE,k(f.cold))+arrow(x+w/2+50,134,x+w-6,134,WARM,k(f.hot)):'')+text(x+8,112,num(f.cold,0)+' W','start',BLUE)+text(x+w-8,112,num(f.hot,0)+' W','end',WARM)+text(x+w/2,50,`electric ${num(s.P,0)} W`,'middle')+bar(W,226,'The kitchen warms by',Math.min(1,f.T/25),WARM,num(f.T,1)+' K each hour')+rail(0,300,W).draw(294,'Electric power',num(s.P,0)+' W','0','300 W')+rail(1,5,W).draw(362,'Heat taken in for each joule of work',num(s.c,1),'1','5');
 },
 grips(s,W){return [grip('P',rail(0,300,W).at(s.P),294,'Power',num(s.P,0)+' W'),grip('c',rail(1,5,W).at(s.c),362,'Quality',num(s.c,1))]},
 move(s,id,x,y,W){return id==='P'?{...s,P:clamp(snap(rail(0,300,W).of(x),10),0,300)}:{...s,c:clamp(snap(rail(1,5,W).of(x),.1),1,5)}},
 says(s){const f=this.facts(s);return `The front takes ${num(f.cold,0)} W out of the kitchen. The back gives ${num(f.hot,0)} W to the same kitchen. The difference is always the electric power, ${num(s.P,0)} W, however good the fridge is. An air conditioner works because its hot side is outside. (60 kg of air, no heat through the walls.)`},
 goals:[{text:'Warm the kitchen by about 10 K each hour.',done(s){return Math.abs(fridgeLab.facts(s).T-10)<.6}},{text:'Find the only way to keep the kitchen from getting warmer.',done:s=>s.P===0}],
};

const pushLab={
 title:'Light a fire with a piston',hint:'Push the piston in. Change how fast you push.',height:()=>380,start:{r:1,q:1},demo:u=>({r:snap(mix(1,20,wave(u)),.5),q:1}),
 // q = 1: no heat lost; q = 0: constant temperature
 facts({r,q}){const e=1+.4*q;return {T:293*r**(e-1),p:100*r**e}},
 draw(s,W){
  const f=this.facts(s),L=W-90,w=Math.max(9,L/s.r),hot=f.T>=500;let o='';for(let i=0;i<24;i++)o+=ball(26+rnd(i,1)*Math.max(1,w-8),52+rnd(i,2)*56,Math.min(3,1+w/20),tint((f.T-293)/500),.9);
  return rect(22,44,w,72,tint((f.T-293)/500),.35)+o+line(20,42,20,118,INK,4)+line(20,42,24+L,42,INK,4)+line(20,118,24+L,118,INK,4)+rect(22+w,46,10,68,MUTED,.9)+line(32+w,80,Math.min(W-6,w+90),80,INK,4)+(hot?text(W-14,152,'cotton burns','end',WARM):'')+text(14,152,`${num(100/s.r,1)}% of the volume`,'start')+bar(W,190,'Temperature',Math.min(1,f.T/1000),WARM,num(f.T-273,0)+' °C')+bar(W,240,'Pressure',Math.min(1,f.p/6700),BLUE,num(f.p/100,1)+' bar')+rail(0,1,W).draw(306,'How fast you push',s.q>.98?'too fast for heat':s.q<.02?'very slowly':'some heat gets out','slow','fast');
 },
 grips(s,W){return [grip('r',27+Math.max(9,(W-90)/s.r),118,'Compression',num(s.r,1)+' times'),grip('q',rail(0,1,W).at(s.q),306,'Speed',num(100*s.q,0)+'% of the way to no heat')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap((W-90)/Math.max(6,x-27),.1),1,20)}:{...s,q:clamp(snap(rail(0,1,W).of(x),.05),0,1)}},
 says(s){const f=this.facts(s);return `${s.q>.98?`No time for heat: all the work stays in the air. Its temperature grows with the volume ratio to the power 0.4, up to ${num(f.T,0)} K.`:s.q<.02?'So slow that all the work leaves as heat. The air stays at the temperature of the room.':'A part of the work leaves as heat.'} Dry cotton starts to burn at about 230 °C. A diesel engine lights its fuel in the same way.`},
 goals:[{text:'Light the cotton: 230 °C or more.',done(s){return pushLab.facts(s).T>=503}},{text:'Press the air to 10% or less and stay below 40 °C.',done(s){return s.r>=9.9&&pushLab.facts(s).T<313}}],
};

const waysLab={
 title:'Two numbers change, one does not',hint:'Drag the corner of the way from 1 to 2.',height:()=>430,start:{V:.1,p:300},demo:u=>({V:.1,p:snap(mix(300,100,wave(u)),5)}),
 facts({V,p}){const W=(100+p)/2*(V-.1)+(p+300)/2*(.3-V);return {W,U:200,Q:200+W}},
 draw(s,W){
  const g=plane(W,214,180,.42,420),f=this.facts(s),A=[g.X(.1),g.Y(100)],B=[g.X(.3),g.Y(300)],C=[g.X(s.V),g.Y(s.p)];
  return g.svg+area([[A[0],g.Y(0)],A,C,B,[B[0],g.Y(0)]],BLUE,.18)+pathOf([A,C,B],WARM,3.2)+glow(...A,INK)+glow(...B,INK)+text(A[0]-8,A[1]+16,'1','end')+text(B[0]+8,B[1]-8,'2','start')+both(W,280,'Work of the gas, W',f.W,300,BLUE,signed(f.W)+' kJ')+both(W,332,'Change of its energy, ΔU',f.U,300,INK,'+200 kJ')+both(W,384,'Heat, Q',f.Q,300,WARM,signed(f.Q)+' kJ');
 },
 grips(s,W){const g=plane(W,214,180,.42,420);return [grip('C',g.X(s.V),g.Y(s.p),'Corner',`${num(s.V,2)} m³, ${num(s.p,0)} kPa`)]},
 move(s,id,x,y,W){const g=plane(W,214,180,.42,420);return {V:clamp(snap(g.V(x),.01),.05,.4),p:clamp(snap(g.P(y),5),20,400)}},
 says(s){const f=this.facts(s);return `U of air is 2.5·p·V. So ΔU = 2.5 × (300 × 0.3 − 100 × 0.1) = 200 kJ, whatever the way. The area under the way is the work, ${num(f.W,0)} kJ. The heat must fit: Q = 200 + ${num(f.W,0)} = ${num(f.Q,0)} kJ. A higher way needs more heat, and gives more work.`},
 goals:[{text:'Find a way with only 25 kJ of work or less.',done(s){return waysLab.facts(s).W<=25}},{text:'Find a way that needs 270 kJ of heat or more.',done(s){return waysLab.facts(s).Q>=270}}],
};

const mixLab={
 title:'Open the valve between two tanks',hint:'Drag the mass and the temperature of the right tank.',height:()=>400,start:{m:2,T:500},demo:u=>({m:2,T:snap(mix(300,800,wave(u)),10)}),
 facts({m,T}){return {T:(300+m*T)/(1+m),mean:(300+T)/2}},
 draw(s,W){
  const f=this.facts(s),c=W/2,w2=54+s.m*17,x1=c-86,x2=c+16;let o='';for(let i=0;i<8;i++)o+=ball(x1+6+rnd(i,1)*58,66+rnd(i,2)*80,3.4,BLUE,.9);for(let i=0;i<Math.round(8*s.m);i++)o+=ball(x2+6+rnd(i,3)*(w2-12),66+rnd(i,4)*80,3.4,WARM,.9);
  return rect(x1,60,70,94,tint(0),.2)+rect(x2,60,w2,94,tint((s.T-300)/500),.35)+line(x1+70,108,x2,108,INK,6)+`<circle cx="${n(c)}" cy="108" r="7" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`+o+text(x1,48,'1 kg, 300 K','start',BLUE)+text(W-14,176,`${num(s.m,1)} kg, ${num(s.T,0)} K`,'end',WARM)+both(W,216,'Energy the hot gas loses',-(s.m*(s.T-f.T)*.718),260,WARM,num(-(s.m*(s.T-f.T)*.718),0)+' kJ')+text(14,262,`Together: ${num(f.T,0)} K`,'start')+text(W-14,262,`plain mean: ${num(f.mean,0)} K`,'end',MUTED)+rail(.2,4,W).draw(308,'Gas on the right',num(s.m,1)+' kg','0.2','4 kg')+rail(300,800,W).draw(374,'Its temperature',num(s.T,0)+' K','300 K','800 K');
 },
 grips(s,W){return [grip('m',rail(.2,4,W).at(s.m),308,'Mass',num(s.m,1)+' kg'),grip('T',rail(300,800,W).at(s.T),374,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(rail(.2,4,W).of(x),.1),.2,4)}:{...s,T:clamp(snap(rail(300,800,W).of(x),10),300,800)}},
 says(s){const f=this.facts(s);return `Take both tanks as one system. No heat and no work cross its boundary, so U stays: 1 × 300 + ${num(s.m,1)} × ${num(s.T,0)} = ${num(1+s.m,1)} × T. T = ${num(f.T,0)} K. The sizes of the tanks and the pressures play no role.`},
 goals:[{text:'Reach about 450 K with gas of 800 K.',done(s){return s.T>=790&&Math.abs(mixLab.facts(s).T-450)<12}},{text:'Find masses for which the plain mean is right, with different temperatures.',done:s=>s.m===1&&s.T>300}],
};

const cpLab={
 title:'Heat when c grows with temperature',hint:'Drag the final temperature. Drag how fast c grows.',height:()=>390,start:{T:800,b:2},demo:u=>({T:snap(mix(320,1300,wave(u)),20),b:2}),
 facts({T,b}){const c=t=>.94+b*1e-4*t;return {q:.94*(T-300)+b*1e-4*(T*T-9e4)/2,q0:c(300)*(T-300),c:c(T),m:c((T+300)/2)}},
 draw(s,W){
  const X=T=>PAD+T/1400*(W-2*PAD),Y=c=>236-c*140,f=this.facts(s),C=t=>.94+s.b*1e-4*t;
  return area([[X(300),Y(0)],[X(300),Y(C(300))],[X(s.T),Y(C(s.T))],[X(s.T),Y(0)]],WARM,.25)+line(X(0),Y(0),W-PAD+8,Y(0),INK,1.6)+line(X(0),Y(0),X(0),Y(1.45),INK,1.6)+[.5,1].map(c=>text(X(0)-6,Y(c)+5,num(c),'end',MUTED)).join('')+[300,700,1100].map(T=>text(X(T),Y(0)+20,T,'middle',MUTED)).join('')+text(W-14,Y(0)+42,'T in K','end',MUTED)+text(X(0)+8,Y(1.45)+4,'c in kJ/(kg·K)','start',MUTED)+line(X(300),Y(C(300)),X(s.T),Y(C(300)),BLUE,1.6,dash)+line(X(100),Y(C(100)),X(1400),Y(C(1400)),INK,2.4)+glow(X((s.T+300)/2),Y(f.m),INK)+text(14,302,`Heat ${num(f.q,0)} kJ/kg`,'start',WARM)+text(W-14,302,`with c of 300 K: ${num(f.q0,0)}`,'end',BLUE)+rail(0,3,W).draw(352,'Growth of c for each 100 K',num(s.b/100,3),'0','0.03');
 },
 grips(s,W){const f=this.facts(s);return [grip('T',PAD+s.T/1400*(W-2*PAD),236-f.c*140,'Final temperature',num(s.T,0)+' K'),grip('b',rail(0,3,W).at(s.b),352,'Growth',num(s.b/100,3)+' for each 100 K')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap((x-PAD)/(W-2*PAD)*1400,20),320,1400)}:{...s,b:clamp(snap(rail(0,3,W).of(x),.1),0,3)}},
 says(s){const f=this.facts(s);return `Heat is the area under c. Its top is a straight line, so take c in the middle: ${num(f.m,3)} × ${num(s.T-300,0)} = ${num(f.q,0)} kJ/kg. With the value of 300 K, you would miss ${num(100*(1-f.q0/f.q),1)}%.`},
 goals:[{text:'Make the simple value wrong by 10% or more.',done(s){const f=cpLab.facts(s);return 1-f.q0/f.q>=.1}},{text:'Put 1000 kJ/kg into the gas.',done(s){return Math.abs(cpLab.facts(s).q-1000)<14}}],
};

const stopLab={
 title:'First nothing moves, then all of it',hint:'Drag the heat. Drag the weight of the piston.',height:()=>450,start:{Q:10,P:200},demo:u=>({Q:snap(120*wave(u),1),P:200}),
 facts({Q,P}){const a=2.5*.1*(P-100);return Q<=a?{a,p:100+Q/.25,V:.1,W:0}:{a,p:P,V:.1+(Q-a)/3.5/P,W:(Q-a)/3.5}},
 draw(s,W){
  const f=this.facts(s),g=plane(W,350,146,.42,420),w=Math.min(130,W*.4),H=60*f.V/.1*.5,y=166;
  return rect(20,y-H,w,H,tint(f.p*f.V/80),.3)+line(18,24,18,y,INK,3)+line(22+w,24,22+w,y,INK,3)+line(18,y,22+w,y,INK,3)+rect(20,y-H-14-(s.P-100)/14,w,14+(s.P-100)/14,MUTED,.8)+line(18,y-29,28,y-29,WARM,5)+line(12+w,y-29,22+w,y-29,WARM,5)+text(W-14,40,`${num(f.p,0)} kPa`,'end',BLUE)+text(W-14,64,`${num(f.V,3)} m³`,'end')+text(W-14,88,`${num(300*f.p*f.V/10,0)} K`,'end',WARM)+text(W-14,120,f.W?'the piston rises':'on the stops','end',f.W?WARM:MUTED)+text(W-14,144,`W = ${num(f.W,0)} kJ`,'end')+g.svg+line(g.X(.1),g.Y(100),g.X(.1),g.Y(f.W?s.P:f.p),WARM,3.4)+(f.W?line(g.X(.1),g.Y(s.P),g.X(f.V),g.Y(s.P),WARM,3.4):'')+glow(g.X(.1),g.Y(100),INK)+glow(g.X(f.V),g.Y(f.p),WARM)+rail(0,150,W).draw(410,'Heat',num(s.Q,0)+' kJ','0','150 kJ');
 },
 grips(s,W){const g=plane(W,350,146,.42,420);return [grip('Q',rail(0,150,W).at(s.Q),410,'Heat',num(s.Q,0)+' kJ'),grip('P',PAD,g.Y(s.P),'Pressure that lifts the piston',num(s.P,0)+' kPa')]},
 move(s,id,x,y,W){const g=plane(W,350,146,.42,420);return id==='Q'?{...s,Q:clamp(snap(rail(0,150,W).of(x),1),0,150)}:{...s,P:clamp(snap(g.P(y),10),110,400)}},
 says(s){const f=this.facts(s);return `The piston lifts at ${num(s.P,0)} kPa. Until then, ${num(f.a,0)} kJ are needed at constant volume: 2.5 × 0.1 × ${num(s.P-100,0)}. ${f.W?`The other ${num(s.Q-f.a,0)} kJ act at constant pressure. Of these, 1/3.5 becomes work: ${num(f.W,1)} kJ.`:'No work so far.'}`},
 goals:[{text:'Bring the volume to 0.2 m³ with the start piston.',done(s){return s.P===200&&Math.abs(stopLab.facts(s).V-.2)<.003}},{text:'Choose a piston that does not move with 60 kJ or more.',done(s){return s.Q>=60&&stopLab.facts(s).W===0}}],
};

const jumpLab={
 title:'Slowly, or all at once',hint:'Drag the pressure at the start.',height:()=>390,start:{r:2},demo:u=>({r:snap(mix(1,10,wave(u)),.1)}),
 // from r·100 kPa and 400 K to 100 kPa without heat
 facts({r}){return {slow:400*r**(-.4/1.4),jump:400*(2.5+1/r)/3.5}},
 draw(s,W){
  const f=this.facts(s),X=r=>PAD+(r-1)/9*(W-2*PAD),Y=T=>250-(T-180)*.94,R=Array.from({length:91},(_,i)=>1+i/10);
  return line(X(1),Y(180),X(10)+6,Y(180),INK,1.6)+line(X(1),Y(180),X(1),Y(410),INK,1.6)+[200,300,400].map(T=>text(X(1)-6,Y(T)+5,T,'end',MUTED)).join('')+[1,4,7,10].map(r=>text(X(r),Y(180)+20,r,'middle',MUTED)).join('')+text(X(1)+8,Y(180)-8,'first pressure in bar','start',MUTED)+text(X(1)+8,Y(410)-2,'T in K','start',MUTED)+pathOf(R.map(r=>[X(r),Y(this.facts({r}).jump)]),WARM,3)+pathOf(R.map(r=>[X(r),Y(this.facts({r}).slow)]),BLUE,3)+line(X(s.r),Y(f.slow),X(s.r),Y(f.jump),INK,1.4,dash)+glow(X(s.r),Y(f.jump),WARM)+glow(X(s.r),Y(f.slow),BLUE)+bar(W,316,'Work, all at once',(400-f.jump)/200,WARM,num(.718*(400-f.jump),0)+' kJ/kg')+bar(W,362,'Work, slowly',(400-f.slow)/200,BLUE,num(.718*(400-f.slow),0)+' kJ/kg');
 },
 grips(s,W){return [grip('r',PAD+(s.r-1)/9*(W-2*PAD),250,'First pressure',num(s.r,1)+' bar')]},
 move(s,id,x,y,W){return {r:clamp(snap(1+(x-PAD)/(W-2*PAD)*9,.1),1,10)}},
 says(s){const f=this.facts(s);return `The air has 400 K and expands to 1 bar without heat. Slowly: p·V to the power 1.4 stays constant, so T₂ = ${num(f.slow,0)} K. If you let the piston go at once, the gas pushes only against 1 bar: cᵥ·(400 − T₂) = p₂·(v₂ − v₁), so T₂ = ${num(f.jump,0)} K. It gives ${num(100*(400-f.jump)/Math.max(.001,400-f.slow),0)}% of the work.`},
 goals:[{text:'Find the pressure at which the jump gives only 65% of the slow work.',done(s){const f=jumpLab.facts(s);return s.r>1&&Math.abs((400-f.jump)/(400-f.slow)-.65)<.012}},{text:'Cool the air slowly below 0 °C.',done(s){return jumpLab.facts(s).slow<273}}],
};

const cycleLab={
 title:'Which heats count for the efficiency?',hint:'Drag the top corner of the cycle.',height:()=>420,start:{p:300,V:.3},demo:u=>({p:snap(mix(150,400,wave(u)),10),V:.3}),
 // 1 (0.1, 100) up to 2 (0.1, p), level to 3 (V, p), down to 4 (V, 100), back
 facts({p,V}){const a=.25*(p-100),b=3.5*p*(V-.1),c=2.5*V*(100-p),d=3.5*100*(.1-V),W=(p-100)*(V-.1);return {q:[a,b,c,d],W,e:W/(a+b||1)}},
 draw(s,W){
  const g=plane(W,216,182,.46,460),f=this.facts(s),P=[[.1,100],[.1,s.p],[s.V,s.p],[s.V,100]].map(([v,p])=>[g.X(v),g.Y(p)]),max=420;
  return g.svg+area(P,BLUE,.18)+[0,1,2,3].map(i=>line(...P[i],...P[(i+1)%4],f.q[i]>0?WARM:BLUE,3.4)).join('')+P.map((q,i)=>i===2?'':glow(...q,INK)).join('')+[0,1,2,3].map(i=>{const y=284+i*22,L=Math.abs(f.q[i])/max*(W/2-60);return text(14,y,['up','right','down','left'][i],'start',MUTED)+rect(W/2+(f.q[i]>0?0:-L),y-11,Math.max(.5,L),13,f.q[i]>0?WARM:BLUE,.6)+text(W-14,y,num(f.q[i],0)+' kJ','end',f.q[i]>0?WARM:BLUE)}).join('')+line(W/2,268,W/2,356,INK,1.4)+text(14,392,`Net work ${num(f.W,0)} kJ`,'start')+text(W-14,392,`efficiency ${num(100*f.e,1)}%`,'end',WARM);
 },
 grips(s,W){const g=plane(W,216,182,.46,460);return [grip('c',g.X(s.V),g.Y(s.p),'Corner',`${num(s.V,2)} m³, ${num(s.p,0)} kPa`)]},
 move(s,id,x,y,W){const g=plane(W,216,182,.46,460);return {V:clamp(snap(g.V(x),.01),.12,.42),p:clamp(snap(g.P(y),10),110,440)}},
 says(s){const f=this.facts(s);return `Heat goes in on the way up and to the right: ${num(f.q[0],0)} + ${num(f.q[1],0)} = ${num(f.q[0]+f.q[1],0)} kJ. It goes out on the other two. The sum of all four is the net work, ${num(f.W,0)} kJ. Efficiency = ${num(f.W,0)}/${num(f.q[0]+f.q[1],0)}. Never divide by the sum with its signs: this is the work itself.`},
 goals:[{text:'Reach an efficiency of 18% or more.',done(s){return cycleLab.facts(s).e>=.18}},{text:'Find a larger loop than the start with a lower efficiency than 16%.',done(s){const f=cycleLab.facts(s);return f.W>40&&f.e<.16}}],
};

const halfLab={
 title:'Heat one half of a cylinder',hint:'Drag the heat of the wire. Drag the size of the left half at the start.',height:()=>410,start:{Q:10,a:.5},demo:u=>({Q:snap(150*wave(u),1),a:.5}),
 // total 0.2 m³ of air at 100 kPa, 300 K; the piston lets no heat through. U = 2.5 p V_total gives p.
 facts({Q,a}){const p=100+Q/2.5/.2,Vr=.2*(1-a)*(100/p)**(1/1.4),Vl=.2-Vr;return {p,Vr,Vl,Tr:300*(p/100)**(.4/1.4),Tl:300*p*Vl/(100*.2*a),W:2.5*(p*Vr-100*.2*(1-a))}},
 draw(s,W){
  const f=this.facts(s),L=W-40,x=20+L*f.Vl/.2;let z='';for(let i=0;i<=8;i++)z+=`${i?'L':'M'}${n(32+i*Math.max(2,(x-70)/8))} ${88+(i%2?-10:10)}`;let o='';for(let i=0;i<20;i++)o+=ball(x+10+rnd(i,1)*Math.max(1,W-34-x),48+rnd(i,2)*78,2.6,tint((f.Tr-300)/400),.9);
  return rect(20,40,x-20,96,tint((f.Tl-300)/900),.4)+rect(x,40,W-20-x,96,tint((f.Tr-300)/400),.25)+`<path d="${z}" fill="none" stroke="${WARM}" stroke-width="3"/>`+o+rect(x-5,40,10,96,INK,.75)+line(18,38,W-18,38,INK,4)+line(18,138,W-18,138,INK,4)+line(18,38,18,138,INK,4)+line(W-18,38,W-18,138,INK,4)+text(20,164,num(f.Tl,0)+' K','start',WARM)+text(W-20,164,num(f.Tr,0)+' K','end',BLUE)+text(W/2,28,`both ${num(f.p,0)} kPa`,'middle')+bar(W,204,'Work on the right half',f.W/50,BLUE,num(f.W,1)+' kJ')+rail(0,150,W).draw(270,'Heat of the wire',num(s.Q,0)+' kJ','0','150 kJ')+rail(.2,.8,W).draw(340,'Left half at the start',num(100*s.a,0)+'% of the room','20%','80%');
 },
 grips(s,W){return [grip('Q',rail(0,150,W).at(s.Q),270,'Heat',num(s.Q,0)+' kJ'),grip('a',rail(.2,.8,W).at(s.a),340,'Left part',num(100*s.a,0)+'%')]},
 move(s,id,x,y,W){return id==='Q'?{...s,Q:clamp(snap(rail(0,150,W).of(x),1),0,150)}:{...s,a:clamp(snap(rail(.2,.8,W).of(x),.05),.2,.8)}},
 says(s){const f=this.facts(s);return `First take both halves as one system: ΔU = Q, so 2.5 × 0.2 × (p − 100) = ${num(s.Q,0)}. Both have ${num(f.p,0)} kPa. Then take the right half alone. It gets no heat, so p·V^k stays constant, and it warms up to ${num(f.Tr,0)} K only by the work of the piston, ${num(f.W,1)} kJ.`.replace('V^k','Vᵏ')},
 goals:[{text:'Double the pressure.',done(s){return Math.abs(halfLab.facts(s).p-200)<4}},{text:'Bring the right half to 400 K without heating it.',done(s){return Math.abs(halfLab.facts(s).Tr-400)<5}}],
};

const kLab={
 title:'How many ways to store energy?',hint:'Mix one-atom and two-atom molecules.',height:()=>380,start:{x:.2},demo:u=>({x:snap(wave(u),.02)}),
 facts({x}){const c=1.5*x+2.5*(1-x);return {c,k:1+1/c,wrong:1.667*x+1.4*(1-x)}},
 draw(s,W){
  const f=this.facts(s);let o='';for(let i=0;i<30;i++){const x=28+rnd(i,1)*(W-60),y=44+rnd(i,2)*86;if((i+.5)/30<s.x)o+=ball(x,y,6,WARM,.9);else{const a=rnd(i,3)*6.3;o+=ball(x-4*Math.cos(a),y-4*Math.sin(a),5,BLUE,.9)+ball(x+4*Math.cos(a),y+4*Math.sin(a),5,BLUE,.9)}}
  return rect(16,32,W-32,112,MUTED,.1)+o+bar(W,178,'Stored at constant volume',f.c/3.5,BLUE,`${num(f.c,2)}·R per mole`)+bar(W,228,'Extra at constant pressure',1/3.5,WARM,'1·R per mole')+text(14,290,`k = (${num(f.c,2)} + 1)/${num(f.c,2)} = ${num(f.k,3)}`,'start')+rail(0,1,W).draw(334,'Share of helium in nitrogen, by moles',num(100*s.x,0)+'%','0','100%');
 },
 grips(s,W){return [grip('x',rail(0,1,W).at(s.x),334,'Helium',num(100*s.x,0)+'%')]},
 move(s,id,x,y,W){return {x:clamp(snap(rail(0,1,W).of(x),.02),0,1)}},
 says(s){const f=this.facts(s);return `Helium flies in 3 directions: 1.5·R. Nitrogen also turns around 2 axes: 2.5·R. Take the mean of these energies, then form k = ${num(f.k,3)}. The mean of the two k would give ${num(f.wrong,3)}, which is wrong${Math.abs(f.wrong-f.k)<.001?' in general, but not for a pure gas':''}.`},
 goals:[{text:'Mix a gas with k = 1.5.',done(s){return Math.abs(kLab.facts(s).k-1.5)<.0055}},{text:'Find the mixture with the highest k.',done:s=>s.x===1}],
};

const quantaLab={
 title:'Motion that waits for heat',hint:'Heat the hydrogen from 20 K to 5000 K.',height:()=>360,start:{t:2.5},demo:u=>({t:snap(mix(1.4,3.65,wave(u)),.01)}),
 facts({t}){const T=10**t;const p=J0=>{let Z=0,E=0,E2=0;for(let J=J0;J<26;J+=2){const e=87.6*J*(J+1),w=(2*J+1)*Math.exp(-(e-87.6*J0*(J0+1))/T);Z+=w;E+=e*w;E2+=e*e*w}return (E2/Z-(E/Z)**2)/T/T},x=6300/T,v=x>60?0:x*x*Math.exp(x)/(Math.exp(x)-1)**2,r=.25*p(0)+.75*p(1);return {T,r,v,c:1.5+r+v}},
 draw(s,W){
  const X=t=>PAD+(t-1.3)/2.4*(W-2*PAD),Y=c=>268-c*62,f=this.facts(s),P=Array.from({length:97},(_,i)=>1.3+i*.025);
  return area([[X(1.3),Y(0)],[X(1.3),Y(1.5)],[X(3.7),Y(1.5)],[X(3.7),Y(0)]],BLUE,.16)+area([[X(1.3),Y(1.5)],...P.map(t=>[X(t),Y(1.5+this.facts({t}).r)]),[X(3.7),Y(1.5)]],WARM,.2)+pathOf(P.map(t=>[X(t),Y(this.facts({t}).c)]),INK,3)+line(X(1.3),Y(0),X(3.7)+6,Y(0),INK,1.6)+line(X(1.3),Y(0),X(1.3),Y(3.6),INK,1.6)+[1.5,2.5,3.5].map(c=>text(X(1.3)-6,Y(c)+5,num(c),'end',MUTED)+line(X(1.3),Y(c),X(3.7),Y(c),MUTED,.8,dash)).join('')+[[1.301,'20'],[2,'100'],[3,'1000']].map(([t,l])=>text(X(t),Y(0)+20,l,'middle',MUTED)).join('')+text(W-14,Y(0)+20,'K','end',MUTED)+text(X(3.2),Y(.7),'flight','middle',BLUE)+text(X(3.2),Y(1.9),'turning','middle',WARM)+line(X(s.t),Y(0),X(s.t),Y(f.c),WARM,1.3,dash)+text(14,28,`${num(f.T,0)} K`,'start')+text(W-14,28,`cᵥ = ${num(f.c,2)}·R`,'end',WARM)+text(14,328,'Hydrogen, per mole','start',MUTED);
 },
 grips(s,W){return [grip('t',PAD+(s.t-1.3)/2.4*(W-2*PAD),268-this.facts(s).c*62,'Temperature',num(10**s.t,0)+' K')]},
 move(s,id,x,y,W){return {t:clamp(snap(1.3+(x-PAD)/(W-2*PAD)*2.4,.01),1.3,3.7)}},
 says(s){const f=this.facts(s);return f.c<1.6?'So cold that the impacts are too weak to turn a molecule. It only flies, like helium.':f.c<2.4?'Some impacts are strong enough to make molecules turn. The specific heat is on its way up.':f.c<2.6?'All molecules turn. This is the value you know for gases with two atoms at room temperature.':'Now the two atoms also begin to swing against each other. Hot gas stores more than cold gas.'},
 goals:[{text:'Make hydrogen store energy like helium.',done(s){return quantaLab.facts(s).c<1.55}},{text:'Bring cᵥ above 3·R.',done(s){return quantaLab.facts(s).c>3}}],
};

const roomLab={
 title:'Where does the heating go?',hint:'Heat the room. Then close the gaps.',height:()=>400,start:{T:10,g:1},demo:u=>({T:snap(mix(0,30,wave(u)),1),g:1}),
 // 50 m³ of air at 100 kPa and 0 °C at the start; g = 1: gaps, g = 0: tight
 facts({T,g}){const K=273+T,p=g?100:100*K/273,m=p*50/.287/K;return {p,m,U:2.5*p*50/1000,out:100*50/.287/273-m}},
 draw(s,W){
  const f=this.facts(s),x=30,w=W-60,m=Math.round(f.m*.55);let o='';for(let i=0;i<m;i++)o+=ball(x+8+rnd(i,1)*(w-16),70+rnd(i,2)*96,3,tint(s.T/40),.9);let e='';if(s.g)for(let i=0;i<Math.round(f.out);i++)e+=ball(x+w+6+rnd(i,3)*18,80+rnd(i,4)*80,2.4,MUTED,.8);
  return area([[x-14,62],[x+w/2,24],[x+w+14,62]],MUTED,.4)+rect(x,62,w,112,tint(s.T/40),.18)+(s.g?rect(x+w-3,110,7,16,'var(--paper)',1):'')+o+e+text(W/2,54,`${num(s.T,0)} °C`,'middle')+bar(W,208,'Energy U of the air in the room',f.U/16,WARM,num(f.U,2)+' MJ')+bar(W,256,'Air in the room',f.m/80,BLUE,num(f.m,1)+' kg')+rail(0,30,W).draw(318,'Temperature',num(s.T,0)+' °C','0 °C','30 °C')+rail(0,1,W).draw(376,'Gaps in the walls',s.g?'open':'tight: '+num(f.p,0)+' kPa','tight','open');
 },
 grips(s,W){return [grip('T',rail(0,30,W).at(s.T),318,'Temperature',num(s.T,0)+' °C'),grip('g',rail(0,1,W).at(s.g),376,'Gaps',s.g?'open':'tight')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(0,30,W).of(x),1),0,30)}:{...s,g:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){const f=this.facts(s);return s.g?`U = 2.5·p·V. The pressure is that of the air outside, and V is fixed. So U stays 12.5 MJ at any temperature! ${f.out>.05?`Hotter air gets thinner: ${num(f.out,1)} kg have left and carried the added energy away.`:''} You heat for comfort, not to store energy in the air.`:`In a tight room, no air can leave. Now U grows with T, and the pressure rises to ${num(f.p,0)} kPa. This would press ${num((f.p-100)*2,0)} kN on a wall of 2 m². No real house is that tight.`},
 goals:[{text:'Press more than 105 kPa into a tight room.',done(s){return roomLab.facts(s).p>105}},{text:'Drive 6 kg of air out by heating.',done(s){return s.g===1&&roomLab.facts(s).out>=5.9}}],
};
export const lawLabs={'law-bank':bankLab,'law-fridge':fridgeLab,'law-push':pushLab,'law-ways':waysLab,'law-mix':mixLab,'law-cp':cpLab,'law-stop':stopLab,'law-jump':jumpLab,'law-cycle':cycleLab,'law-half':halfLab,'law-k':kLab,'law-quanta':quantaLab,'law-room':roomLab};
