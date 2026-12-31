// Figures to play with for the second law: direction, engines, heat pumps and their limits. Temperatures in kelvin.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
// Hot body, engine and cold body with beams as wide as their energy. h, w and l are parts of h = 1.
const beams=(W,y,w,l,hot,cold,Q,P,L)=>{const x=W*.4,H=62,k=H;return rect(20,y,W*.76-20,26,WARM,.5)+text(30,y+18,hot,'start')+rect(20,y+154,W*.76-20,26,BLUE,.45)+text(30,y+172,cold,'start')+area([[x-H/2,y+26],[x+H/2,y+26],[x+H/2,y+74],[x-H/2,y+74]],WARM,.4)+area([[x-H/2,y+74],[x-H/2+l*k,y+74],[x-H/2+l*k,y+154],[x-H/2,y+154]],BLUE,.35)+(w>0?area([[x+H/2-w*k,y+74],[x+H/2,y+74],[W-52,y+74],[W-52,y+74+w*k],[x+H/2-w*k,y+74+w*k]],INK,.3)+text(W-48,y+79+w*k/2,P,'start'):'')+text(x-H/2-8,y+56,Q,'end',WARM)+text(x-H/2-8,y+136,L,'end',BLUE)};

const wayLab={
 title:'Energy allows both ways',hint:'Drag the coffee to a new temperature. The room keeps the energy balance.',height:()=>370,start:{T:80},demo:u=>({T:snap(mix(80,24,wave(u)),1)}),
 // 1 kg of coffee from 80 °C, a small closed room worth 10 kg of water from 20 °C, c = 4.18
 facts({T}){const R=20+(80-T)/10;return {R,S:4.18*(Math.log((T+273)/353)+10*Math.log((R+273)/293))*1000}},
 draw(s,W){
  const f=this.facts(s),g=axes(W,270,120,10,100,-60,80,[20,40,60,80,100],[-50,0,50],'coffee in °C','entropy in J/K');
  return rect(14,24,W-28,88,tint((f.R-10)/60),.16)+rect(W/2-26,56,52,50,tint((s.T-10)/90),.75)+`<path d="M${n(W/2+26)} 66q22 4 0 28" fill="none" stroke="${INK}" stroke-width="4"/>`+text(W/2,46,`${num(s.T,0)} °C`,'middle')+text(24,100,`room ${num(f.R,1)} °C`,'start',MUTED)+g.svg+line(g.X(10),g.Y(0),g.X(100),g.Y(0),INK,1)+pathOf(range(10,100,60).map(T=>[g.X(T),g.Y(clamp(this.facts({T}).S,-60,80))]),MUTED,2)+pathOf(range(26,80,40).map(T=>[g.X(T),g.Y(clamp(this.facts({T}).S,-60,80))]),BLUE,3.4)+glow(g.X(80),g.Y(0),INK)+text(14,344,`Total entropy ${f.S>0?'+':''}${num(f.S,1)} J/K`,'start',f.S<-.05?WARM:BLUE);
 },
 grips(s,W){const g=axes(W,270,120,10,100,-60,80,[],[],'','');return [grip('T',g.X(s.T),g.Y(clamp(this.facts(s).S,-60,80)),'Coffee',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return {T:clamp(snap(axes(W,270,120,10,100,-60,80,[],[],'','').ix(x),1),10,100)}},
 says(s){const f=this.facts(s);return `The energy balance is right at every point of this curve. ${s.T>80?'But the coffee got hotter while the room got colder: the total entropy fell. This never happens by itself.':s.T===80?'This is the start.':s.T<=26&&s.T>=25?'Here both are equally warm, and the entropy is highest. Nothing moves on from here.':s.T<25?'Now the coffee is colder than the room. It would have to go down the hill again. This never happens by itself.':'The entropy grows, so this can happen by itself. The way back cannot.'}`},
 goals:[{text:'Find where everything comes to rest.',done:s=>s.T>=25&&s.T<=26},{text:'Find a state with the right energy and less entropy than at the start.',done(s){return wayLab.facts(s).S<-1}}],
};

const claimLab={
 title:'Which engines can exist?',hint:'Set the work that an inventor promises. Then change the temperatures.',height:()=>460,start:{w:30,H:600,L:300},demo:u=>({w:snap(70*wave(u),1),H:600,L:300}),
 facts({w,H,L}){const m=1-L/H;return {m,S:(100-w)/L-100/H}},
 draw(s,W){
  const f=this.facts(s),ok=f.S>=-.002;
  return beams(W,24,s.w/100,1-s.w/100,`${num(s.H,0)} K`,`${num(s.L,0)} K`,'100 kJ',`${num(s.w,0)} kJ`,`${num(100-s.w,0)} kJ`)+(ok?'':line(W*.4-58,60,W*.4+58,160,WARM,5)+line(W*.4+58,60,W*.4-58,160,WARM,5))+rail(0,100,W).draw(262,'Promised work',num(s.w,0)+' kJ','0','100 kJ')+line(rail(0,100,W).at(100*f.m),250,rail(0,100,W).at(100*f.m),274,WARM,3)+text(rail(0,100,W).at(100*f.m),290,'limit','middle',WARM)+rail(300,1500,W).draw(346,'Hot side',num(s.H,0)+' K','300','1500 K')+rail(250,500,W).draw(414,'Cold side',num(s.L,0)+' K','250','500 K');
 },
 grips(s,W){return [grip('w',rail(0,100,W).at(s.w),262,'Work',num(s.w,0)+' kJ'),grip('H',rail(300,1500,W).at(s.H),346,'Hot side',num(s.H,0)+' K'),grip('L',rail(250,500,W).at(s.L),414,'Cold side',num(s.L,0)+' K')]},
 move(s,id,x,y,W){if(id==='w')return {...s,w:clamp(snap(rail(0,100,W).of(x),1),0,100)};if(id==='H')return {...s,H:Math.max(s.L+10,clamp(snap(rail(300,1500,W).of(x),10),300,1500))};return {...s,L:Math.min(s.H-10,clamp(snap(rail(250,500,W).of(x),10),250,500))}},
 says(s){const f=this.facts(s);return `The limit is 1 − ${num(s.L,0)}/${num(s.H,0)} = ${num(100*f.m,1)}%. ${Math.abs(s.w-100*f.m)<=.6?'This is the ideal engine: no friction, no gaps, endlessly slow.':s.w>100*f.m?'The energy balance is right, but the engine throws away too little heat. It cannot exist.':`This engine can exist. It gets ${num(s.w/f.m,0)}% of what is possible.`}`},
 goals:[{text:'Turn 50 kJ into a promise that is just possible, by the temperatures alone.',done(s){return Math.abs(s.w-50)<=1&&Math.abs(claimLab.facts(s).m-.5)<=.012&&(s.H!==600||s.L!==300)}},{text:'Find an engine that nobody can build.',done(s){return claimLab.facts(s).S<-.005}}],
};

const pumpLab={
 title:'Heat from the cold',hint:'Drag the outside temperature. Drag how good the machine is.',height:()=>440,start:{T:0,e:40},demo:u=>({T:snap(mix(15,-25,wave(u)),1),e:40}),
 // Gives 10 kW at 35 °C in the radiators
 facts({T,e}){const m=308/(35-T),c=Math.max(1,m*e/100);return {m,c,P:10/c}},
 draw(s,W){
  const f=this.facts(s),q=1-1/f.c,x=W/2,k=66;
  return area([[W*.52,24],[W*.76,2],[W-12,24]],MUTED,.5)+rect(W*.55,24,W*.4,118,tint(.75),.3)+rect(0,142,W,5,MUTED,.8)+text(W*.75,50,'35 °C','middle',WARM)+text(20,40,`${num(s.T,0)} °C`,'start',BLUE)+text(20,62,'outside','start',MUTED)+rect(W*.55-34,72,34,70,INK,.35)+arrow(16,112,W*.55-38,112,BLUE,2+q*18)+arrow(W*.55+4,112,W-24,112,WARM,20)+arrow(W*.55-17,40,W*.55-17,70,INK,2+18/f.c)+bar(W,176,'Heat for the house',1,WARM,'10 kW')+bar(W,224,'from the cold air',q,BLUE,num(10*q,1)+' kW')+bar(W,272,'from the socket',1/f.c,INK,num(f.P,2)+' kW')+rail(-30,20,W).draw(338,'Outside',num(s.T,0)+' °C','−30','+20 °C')+rail(10,100,W).draw(406,'Share of the best COP',num(s.e,0)+'%','10%','100%');
 },
 grips(s,W){return [grip('T',rail(-30,20,W).at(s.T),338,'Outside',num(s.T,0)+' °C'),grip('e',rail(10,100,W).at(s.e),406,'Quality',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(-30,20,W).of(x),1),-30,20)}:{...s,e:clamp(snap(rail(10,100,W).of(x),1),10,100)}},
 says(s){const f=this.facts(s);return `Best COP = 308/(35 − ${s.T<0?`(${num(s.T,0)})`:num(s.T,0)}) = ${num(f.m,1)}. This machine reaches ${num(f.c,1)}, so each kilowatt from the socket brings ${num(f.c,1)} kW into the house. Even air of −20 °C holds a lot of internal energy.`},
 goals:[{text:'Find the outside temperature for a COP of 3 with this machine (40%).',done(s){return s.e===40&&Math.abs(pumpLab.facts(s).c-3)<.09}},{text:'Heat the house with less than 1 kW at 5 °C or colder.',done(s){return s.T<=5&&pumpLab.facts(s).P<1}}],
};

const carnotLab={
 title:'Four steps of the best engine',hint:'Lead the point around the cycle. Change the hot side.',height:()=>465,start:{t:.4,H:390},demo:u=>({t:snap(4*u%4,.02),H:390}),
 // One mole step with doubling volume; c_v = 2.5 R; cold side 300 K
 facts({t,H}){const a=(H/300)**2.5,l=Math.log(2),w=[H*l,2.5*(H-300),-300*l,-2.5*(H-300)],i=Math.min(3,Math.floor(t)),u=t-i;let v,T;if(i===0){v=2**u;T=H}else if(i===1){T=mix(H,300,u);v=2*(H/T)**2.5}else if(i===2){T=300;v=a*2**(1-u)}else{T=mix(300,H,u);v=(H/T)**2.5}
  let W=0,Q=0;for(let j=0;j<i;j++){W+=w[j];if(j===0)Q=w[0]}W+=u*w[i];const q=i===0?u*w[0]:w[0],c=i<2?0:i===2?u*300*l:300*l;return {i,v,T,p:T/v/300,W:W*8.314/1000,q:q*8.314/1000,c:c*8.314/1000,e:1-300/H}},
 draw(s,W){
  const g=axes(W,226,180,0,5.2,0,1.5,[1,2,3,4,5],[.5,1],'volume','pressure'),f=this.facts(s),P=range(0,3.999,120).map(t=>{const q=this.facts({...s,t});return [g.X(q.v),g.Y(q.p)]}),name=['takes in heat, hot','cools down alone','gives off heat, cold','warms up alone'][f.i];
  return g.svg+area(P,BLUE,.14)+pathOf(P.slice(0,31),WARM,3.4)+pathOf(P.slice(30,61),INK,2.4)+pathOf(P.slice(60,91),BLUE,3.4)+pathOf([...P.slice(90),P[0]],INK,2.4)+text(W-14,52,`step ${f.i+1}: ${name}`,'end',[WARM,INK,BLUE,INK][f.i])+text(W-14,76,`${num(f.T,0)} K`,'end')+bar(W,300,'Heat taken in so far',f.q/2.5,WARM,num(f.q,2)+' kJ')+bar(W,344,'Heat given off so far',f.c/2.5,BLUE,num(f.c,2)+' kJ')+text(14,384,`Work so far ${num(f.W,2)} kJ`,'start')+rail(320,420,W).draw(428,'Hot side (cold side 300 K)',num(s.H,0)+' K','320','420 K');
 },
 grips(s,W){const g=axes(W,226,180,0,5.2,0,1.5,[],[],'',''),f=this.facts(s);return [grip('t',g.X(f.v),g.Y(f.p),'Way around the cycle',num(100*s.t/4,0)+'%'),grip('H',rail(320,420,W).at(s.H),428,'Hot side',num(s.H,0)+' K')]},
 move(s,id,x,y,W){if(id==='H')return {...s,H:clamp(snap(rail(320,420,W).of(x),5),320,420)};const g=axes(W,226,180,0,5.2,0,1.5,[],[],'','');let b=s.t,d=1e9;for(const t of range(0,3.98,199)){const f=this.facts({...s,t}),e=Math.hypot(g.X(f.v)-x,g.Y(f.p)-y);if(e<d-1e-9){d=e;b=t}}return {...s,t:snap(b,.02)}},
 says(s){const f=this.facts(s);return `${['The gas expands at the hot side. All the heat becomes work for now.','No heat. The gas pays for the work itself and cools down to 300 K.','To come back, the gas must be pressed. This is cheap when it is cold, but it must give off heat.','No heat. The work makes the gas hot again. It gives back exactly what step 2 gave.'][f.i]} After one round: efficiency = 1 − 300/${num(s.H,0)} = ${num(100*f.e,1)}%.`},
 goals:[{text:'Bring the point to the end of step 3.',done:s=>s.t>=2.9&&s.t<=3.1},{text:'Choose a hot side for an efficiency of 25%.',done:s=>s.H===400}],
};

const sideLab={
 title:'Hotter fire or colder river?',hint:'Drag both temperatures and compare the gains.',height:()=>420,start:{H:600,L:300},demo:u=>({H:snap(mix(500,1400,wave(u)),10),L:300}),
 facts({H,L}){const e=1-L/H;return {e,a:1-L/(H+50)-e,b:1-(L-50)/H-e}},
 draw(s,W){
  const f=this.facts(s),g=axes(W,200,150,300,1500,0,1,[300,900,1500],[.5,1],'hot side in K','limit');
  return g.svg+pathOf(range(s.L,1500,80).map(H=>[g.X(H),g.Y(1-s.L/H)]),WARM,3)+pathOf(range(Math.max(300,s.L-50),1500,80).map(H=>[g.X(H),g.Y(1-(s.L-50)/H)]),BLUE,1.8,dash)+text(W-14,g.Y(.18),`limit ${num(100*f.e,1)}%`,'end',WARM)+bar(W,276,'Hot side 50 K hotter',f.a/.15,WARM,`+${num(100*f.a,1)} points`)+bar(W,322,'Cold side 50 K colder',f.b/.15,BLUE,`+${num(100*f.b,1)} points`)+rail(280,400,W).draw(388,'Cold side',num(s.L,0)+' K','280','400 K');
 },
 grips(s,W){const g=axes(W,200,150,300,1500,0,1,[],[],'','');return [grip('H',g.X(s.H),g.Y(this.facts(s).e),'Hot side',num(s.H,0)+' K'),grip('L',rail(280,400,W).at(s.L),388,'Cold side',num(s.L,0)+' K')]},
 move(s,id,x,y,W){const g=axes(W,200,150,300,1500,0,1,[],[],'','');return id==='H'?{...s,H:clamp(snap(g.ix(x),10),410,1500)}:{...s,L:clamp(snap(rail(280,400,W).of(x),5),280,400)}},
 says(s){const f=this.facts(s);return `At these temperatures, 50 K at the cold side are worth ${num(f.b/f.a,1)} times as much as 50 K at the hot side. But a river of 250 K is ice, so nature sets the cold side. Engineers can only raise the hot side, and each step there helps less than the one before.`},
 goals:[{text:'Reach a limit of 70%.',done(s){return Math.abs(sideLab.facts(s).e-.7)<.008}},{text:'Find a case where the colder side helps 4 times as much or more.',done(s){const f=sideLab.facts(s);return f.b/f.a>=4}}],
};

const houseLab={
 title:'Why cold days cost so much',hint:'Drag the outside temperature. Drag the temperature of the radiators.',height:()=>400,start:{T:5,R:45},demo:u=>({T:snap(mix(18,-20,wave(u)),1),R:45}),
 // Loss 0.4 kW/K at 20 °C inside; the machine reaches 45% of the best COP
 facts({T,R}){const Q=.4*(20-T),c=.45*(R+273)/(R-T);return {Q,c,P:Q/c}},
 draw(s,W){
  const g=axes(W,226,176,-20,20,0,16,[-20,0,20],[5,10,15],'outside in °C','kW'),f=this.facts(s),X=range(-20,20,60);
  return g.svg+pathOf(X.map(T=>[g.X(T),g.Y(this.facts({...s,T}).Q)]),WARM,2.6)+pathOf(X.map(T=>[g.X(T),g.Y(this.facts({...s,T}).P)]),BLUE,3)+line(g.X(s.T),g.Y(f.P),g.X(s.T),g.Y(f.Q),INK,1.4,dash)+glow(g.X(s.T),g.Y(f.P),BLUE)+text(W-14,58,`heat ${num(f.Q,1)} kW`,'end',WARM)+text(W-14,82,`electric ${num(f.P,2)} kW`,'end',BLUE)+text(W-14,106,`COP ${num(f.c,1)}`,'end')+rail(28,65,W).draw(334,'Temperature of the radiators',num(s.R,0)+' °C','28 (warm floor)','65 °C');
 },
 grips(s,W){const g=axes(W,226,176,-20,20,0,16,[],[],'','');return [grip('T',g.X(s.T),226,'Outside',num(s.T,0)+' °C'),grip('R',rail(28,65,W).at(s.R),334,'Radiators',num(s.R,0)+' °C')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(axes(W,226,176,-20,20,0,16,[],[],'','').ix(x),1),-20,18)}:{...s,R:clamp(snap(rail(28,65,W).of(x),1),28,65)}},
 says(s){const f=this.facts(s),z=this.facts({T:s.T,R:30});return `Two things go wrong together on a cold day: the house loses more heat, and the COP falls. So the electric power grows much faster than the heat. ${s.R>32?`A warm floor of 30 °C would need only ${num(z.P,2)} kW instead of ${num(f.P,2)} kW.`:'A warm floor has a large area, so it can be cooler than radiators. This saves work.'}`},
 goals:[{text:'Save a third of the start power at 5 °C, only by the radiators.',done(s){return s.T===5&&houseLab.facts(s).P<=houseLab.facts({T:5,R:45}).P*.67}},{text:'Find the day on which the house needs 4 kW of electric power with radiators of 45 °C.',done(s){return s.R===45&&Math.abs(houseLab.facts(s).P-4)<.2}}],
};

const plantLab={
 title:'From the coal to the river',hint:'Drag the efficiency. Drag the water flow of the river.',height:()=>420,start:{e:36,m:40},demo:u=>({e:snap(mix(25,60,wave(u)),1),m:40}),
 facts({e,m}){const Q=80000/e;return {Q,L:Q-800,coal:Q/20,dT:(Q-800)/4.18/m}},
 draw(s,W){
  const f=this.facts(s);
  return beams(W,24,s.e/100,1-s.e/100,`coal ${num(f.coal,0)} kg/s`,`river +${num(f.dT,1)} K`,`${num(f.Q,0)} MW`,'800',`${num(f.L,0)} MW`)+rail(20,65,W).draw(270,'Efficiency',num(s.e,0)+'%','20%','65%')+rail(10,100,W).draw(338,'Water through the condenser',num(s.m,0)+' t/s','10','100 t/s')+text(14,396,`Coal in one day: ${num(f.coal*86.4,0)} t`,'start');
 },
 grips(s,W){return [grip('e',rail(20,65,W).at(s.e),270,'Efficiency',num(s.e,0)+'%'),grip('m',rail(10,100,W).at(s.m),338,'Water',num(s.m,0)+' t/s')]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(snap(rail(20,65,W).of(x),1),20,65)}:{...s,m:clamp(snap(rail(10,100,W).of(x),1),10,100)}},
 says(s){const f=this.facts(s);return `The plant always gives 800 MW. It needs 800/${num(s.e/100,2)} = ${num(f.Q,0)} MW from the fire, and ${num(f.L,0)} MW must go to the river. ${s.e<50?'More heat goes to the river than into the wires!':'Now more than half of the heat becomes work.'} One day of 1 point more saves about ${num(f.coal*86.4/(s.e+1),0)} t of coal.`},
 goals:[{text:'Warm the river by less than 5 K with 36% efficiency.',done(s){return s.e===36&&plantLab.facts(s).dT<5}},{text:'Halve the heat to the river of the start.',done(s){return Math.abs(plantLab.facts(s).L-711)<30}}],
};

const rowLab={
 title:'Two engines share the way',hint:'Drag the temperature between them.',height:()=>410,start:{T:900,H:1200},demo:u=>({T:snap(mix(1100,400,wave(u)),10),H:1200}),
 // 1000 kJ enter at H, the last cold side has 300 K
 facts({T,H}){const Q=1000*T/H;return {Q,a:1-T/H,b:1-300/T,A:1000-Q,B:Q-1000*300/H,L:300000/H}},
 draw(s,W){
  const f=this.facts(s),Y=T=>206-(T-300)/900*170,x=W*.36,k=.045,box=(a,b,w,c)=>rect(x-34,Y(a)+4,68,Math.max(4,Y(b)-Y(a)-8),c,.4)+(w>0?arrow(x+36,(Y(a)+Y(b))/2,x+40+w*k*2.2,(Y(a)+Y(b))/2,INK,2+w*k/3):'');
  return line(20,Y(s.H),W-14,Y(s.H),WARM,3)+text(W-14,Y(s.H)-8,`${num(s.H,0)} K`,'end',WARM)+line(20,Y(300),W-14,Y(300),BLUE,3)+text(W-14,Y(300)-8,'300 K','end',BLUE)+box(s.H,s.T,f.A,WARM)+box(s.T,300,f.B,BLUE)+line(20,Y(s.T),W-14,Y(s.T),INK,2,dash)+bar(W,248,'Upper engine',f.A/750,WARM,`${num(f.A,0)} kJ, ${num(100*f.a,0)}%`)+bar(W,296,'Lower engine',f.B/750,BLUE,`${num(f.B,0)} kJ, ${num(100*f.b,0)}%`)+rail(700,1200,W).draw(370,'Hot side',num(s.H,0)+' K','700','1200 K');
 },
 grips(s,W){return [grip('T',30,206-(s.T-300)/900*170,'Middle temperature',num(s.T,0)+' K'),grip('H',rail(700,1200,W).at(s.H),370,'Hot side',num(s.H,0)+' K')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(300+(206-y)/170*900,10),310,s.H-10)}:(H=>({H,T:Math.min(s.T,H-10)}))(clamp(snap(rail(700,1200,W).of(x),10),700,1200))},
 says(s){const f=this.facts(s);return `Q/T stays the same along the chain: 1000/${num(s.H,0)}. So the work of each engine goes with its difference in kelvin, and its efficiency goes with the ratio. Together they always give ${num(f.A+f.B,0)} kJ, wherever you cut.`},
 goals:[{text:'Give both engines the same work.',done(s){const f=rowLab.facts(s);return Math.abs(f.A-f.B)<18}},{text:'Give both engines the same efficiency.',done(s){const f=rowLab.facts(s);return Math.abs(f.a-f.b)<.012}}],
};

const threeLab={
 title:'Work, warm houses and a river',hint:'Drag the work. Drag the heat for the houses.',height:()=>420,start:{w:400,q:200},demo:u=>({w:snap(mix(200,800,wave(u)),10),q:200}),
 // 1000 kJ at 1000 K in; houses at 400 K, river at 300 K
 facts({w,q}){const r=1000-w-q;return {r,S:q/400+r/300-1}},
 draw(s,W){
  const f=this.facts(s),b=(y,name,v,T,c)=>text(14,y-8,name,'start',MUTED)+text(W-14,y-8,`${num(v,0)} kJ`,'end',c)+rect(14,y,Math.max(1,Math.max(0,v)/1000*(W-28)),14,c,.6),col=f.S<-.004||f.r<0?WARM:BLUE;
  return b(44,'Heat in at 1000 K',1000,1000,WARM)+b(90,'Work',s.w,0,INK)+b(136,'Houses at 400 K',s.q,400,WARM)+b(182,'River at 300 K',f.r,300,BLUE)+text(14,234,'Sum of Q/T that leaves, minus 1000/1000','start',MUTED)+text(W-14,258,`${f.S>0?'+':''}${num(f.S,2)} kJ/K`,'end',col)+text(14,258,f.r<0?'more goes out than in':f.S<-.004?'impossible':f.S<.012?'ideal':'possible, with losses','start',col)+rail(0,1000,W).draw(314,'Work',num(s.w,0)+' kJ','0','1000 kJ')+rail(0,1000,W).draw(384,'Heat for the houses',num(s.q,0)+' kJ','0','1000 kJ');
 },
 grips(s,W){return [grip('w',rail(0,1000,W).at(s.w),314,'Work',num(s.w,0)+' kJ'),grip('q',rail(0,1000,W).at(s.q),384,'Houses',num(s.q,0)+' kJ')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(0,1000,W).of(x),10),0,1000)}},
 says(s){const f=this.facts(s);return `Energy: ${num(s.w,0)} + ${num(s.q,0)} + ${num(f.r,0)} = 1000 kJ. Entropy: ${num(s.q,0)}/400 + ${num(f.r,0)}/300 − 1 = ${num(f.S,2)} kJ/K. ${f.r<0?'The river would have to give heat.':f.S<-.004?'A negative sum cannot exist.':f.S<.012?'Zero: this is the best machine for these numbers.':`The losses cost 300 × ${num(f.S,2)} = ${num(300*f.S,0)} kJ of work.`}`},
 goals:[{text:'Find an ideal plant that gives the houses 400 kJ.',done(s){const f=threeLab.facts(s);return Math.abs(s.q-400)<=10&&f.r>=0&&Math.abs(f.S)<.04}},{text:'Send nothing to the river, and stay possible.',done(s){const f=threeLab.facts(s);return Math.abs(f.r)<=10&&f.S>=0}}],
};

const chainLab={
 title:'One kilowatt-hour of gas, twice used',hint:'Drag the flame, the outside air and the quality of both machines.',height:()=>450,start:{F:1000,e:60,T:0},demo:u=>({F:1000,e:snap(mix(20,100,wave(u)),1),T:0}),
 // Room 300 K; the waste heat of the engine also goes into the room
 facts({F,e,T}){const w=e/100*(1-300/F),c=Math.max(1,e/100*300/(27-T));return {w,c,a:1-w,b:w*c,H:1-w+w*c}},
 draw(s,W){
  const f=this.facts(s),y=94;
  return rect(14,y-34,62,68,WARM,.5)+text(45,y+5,'1 kWh','middle')+arrow(78,y,W*.36,y,WARM,9)+rect(W*.36+2,y-24,52,48,MUTED,.6)+text(W*.36+28,y+5,'engine','middle')+arrow(W*.36+56,y,W*.66,y,INK,2+f.w*9)+rect(W*.66+2,y-24,52,48,MUTED,.6)+text(W*.66+28,y+5,'pump','middle')+text((W*.36+56+W*.66)/2,y-14,num(f.w,2),'middle')+arrow(W*.36+28,y-26,W*.36+28,30,WARM,2+f.a*9)+text(W*.36+36,42,num(f.a,2),'start',WARM)+arrow(W*.66+28,y-26,W*.66+28,30,WARM,2+Math.min(3,f.b)*6)+text(W*.66+38,42,num(f.b,2),'start',WARM)+arrow(W*.66+28,y+62,W*.66+28,y+26,BLUE,3)+text(W*.66+16,y+58,`${num(s.T,0)} °C`,'end',BLUE)+bar(W,184,'Heat in the room',f.H/8,WARM,num(f.H,2)+' kWh')+bar(W,232,'With a simple boiler',1/8,MUTED,'1 kWh')+rail(500,2000,W).draw(300,'Flame',num(s.F,0)+' K','500','2000 K')+rail(10,100,W).draw(364,'Share of the limits',num(s.e,0)+'%','10%','100%')+rail(-30,20,W).draw(428,'Outside',num(s.T,0)+' °C','−30','+20 °C');
 },
 grips(s,W){return [grip('F',rail(500,2000,W).at(s.F),300,'Flame',num(s.F,0)+' K'),grip('e',rail(10,100,W).at(s.e),364,'Quality',num(s.e,0)+'%'),grip('T',rail(-30,20,W).at(s.T),428,'Outside',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='F'?{...s,F:clamp(snap(rail(500,2000,W).of(x),50),500,2000)}:id==='e'?{...s,e:clamp(snap(rail(10,100,W).of(x),1),10,100)}:{...s,T:clamp(snap(rail(-30,20,W).of(x),1),-30,20)}},
 says(s){const f=this.facts(s);return `The engine turns ${num(f.w,2)} kWh into work, and its other ${num(f.a,2)} kWh warm the room. The heat pump turns the work into ${num(f.w,2)} × ${num(f.c,1)} = ${num(f.b,2)} kWh of heat. Together ${num(f.H,2)} kWh from one. The boiler burns the same gas and breaks no law, but it wastes the high temperature of the flame.`},
 goals:[{text:'Double the heat of the boiler with machines of 50% or less.',done(s){return s.e<=50&&chainLab.facts(s).H>=2}},{text:'Reach 7 kWh or more.',done(s){return chainLab.facts(s).H>=7}}],
};

const sunLab={
 title:'How hot should a solar collector be?',hint:'Drag the temperature of the collector. Then make its insulation better.',height:()=>400,start:{T:350,a:500},demo:u=>({T:snap(mix(310,690,wave(u)),5),a:500}),
 facts({T,a}){const c=Math.max(0,.8-(T-300)/a),e=1-300/T;return {c,e,P:1000*c*e,best:Math.sqrt(300*(300+.8*a))}},
 draw(s,W){
  const g=axes(W,230,180,300,1500,0,1,[300,700,1100,1500],[.5,1],'collector in K','share'),f=this.facts(s),X=range(300,1500,120);
  return g.svg+pathOf(X.map(T=>[g.X(T),g.Y(this.facts({...s,T}).c)]),WARM,2)+pathOf(X.map(T=>[g.X(T),g.Y(this.facts({...s,T}).e)]),BLUE,2)+area([[g.X(300),g.Y(0)],...X.map(T=>[g.X(T),g.Y(this.facts({...s,T}).P/1000)]),[g.X(1500),g.Y(0)]],INK,.16)+pathOf(X.map(T=>[g.X(T),g.Y(this.facts({...s,T}).P/1000)]),INK,3)+text(W-14,62,'collector','end',WARM)+text(W-14,84,'engine','end',BLUE)+text(W-14,106,`work ${num(f.P,0)} W`,'end')+rail(200,2000,W).draw(338,'Insulation (K until all is lost)',num(.8*s.a,0)+' K','160','1600 K');
 },
 grips(s,W){const g=axes(W,230,180,300,1500,0,1,[],[],'','');return [grip('T',g.X(s.T),g.Y(this.facts(s).P/1000),'Collector',num(s.T,0)+' K'),grip('a',rail(200,2000,W).at(s.a),338,'Insulation',num(.8*s.a,0)+' K')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(axes(W,230,180,300,1500,0,1,[],[],'','').ix(x),5),300,1500)}:{...s,a:clamp(snap(rail(200,2000,W).of(x),25),200,2000)}},
 says(s){const f=this.facts(s);return `From 1000 W of sunlight, the collector keeps ${num(1000*f.c,0)} W as heat. An ideal engine turns ${num(100*f.e,0)}% of this into work: ${num(f.P,0)} W. ${Math.abs(s.T-f.best)<=8?'This is the best temperature.':s.T<f.best?'Hotter would be better: the engine gains more than the collector loses.':'Cooler would be better: the collector loses too much.'}`},
 goals:[{text:'Find the best temperature for the start insulation.',done(s){return s.a===500&&Math.abs(s.T-sunLab.facts(s).best)<=8}},{text:'Get 250 W or more out of 1000 W of sunlight.',done(s){return sunLab.facts(s).P>=250}}],
};

const paceLab={
 title:'A perfect engine gives no power',hint:'Drag the temperature inside the engine. Change the source.',height:()=>400,start:{x:950,H:1000},demo:u=>({x:snap(mix(990,550,wave(u)),5),H:1000}),
 // 1 kW/K on both sides, cold side 300 K, no losses inside the engine
 facts({x,H}){const c=300/(2-H/x),q=H-x,ok=2-H/x>0&&c<x;return {c:ok?c:x,q,P:ok?q*(1-c/x):0,e:ok?1-c/x:0,lim:1-300/H,best:(H+Math.sqrt(300*H))/2}},
 draw(s,W){
  const g=axes(W,226,176,400,1500,0,250,[500,900,1300],[100,200],'inside the engine, hot part, in K','power in kW'),f=this.facts(s),lo=(s.H+300)/2,X=range(lo,s.H,90);
  return g.svg+area([[g.X(lo),g.Y(0)],...X.map(x=>[g.X(x),g.Y(this.facts({...s,x}).P)]),[g.X(s.H),g.Y(0)]],BLUE,.14)+pathOf(X.map(x=>[g.X(x),g.Y(this.facts({...s,x}).P)]),BLUE,3)+line(g.X(s.H),g.Y(0),g.X(s.H),g.Y(235),WARM,2,dash)+text(W-14,58,`${num(f.P,0)} kW`,'end',BLUE)+text(W-14,82,`efficiency ${num(100*f.e,0)}%`,'end')+text(W-14,106,`limit ${num(100*f.lim,0)}%`,'end',WARM)+rail(600,1500,W).draw(334,'Source',num(s.H,0)+' K','600','1500 K');
 },
 grips(s,W){const g=axes(W,226,176,400,1500,0,250,[],[],'','');return [grip('x',g.X(s.x),g.Y(this.facts(s).P),'Inside the engine',num(s.x,0)+' K'),grip('H',rail(600,1500,W).at(s.H),334,'Source',num(s.H,0)+' K')]},
 move(s,id,x,y,W){const c=(v,H)=>clamp(v,Math.ceil((H+300)/10)*5,H);if(id==='x')return {...s,x:c(snap(axes(W,226,176,400,1500,0,250,[],[],'','').ix(x),5),s.H)};const H=clamp(snap(rail(600,1500,W).of(x),25),600,1500);return {H,x:c(s.x,H)}},
 says(s){const f=this.facts(s);return `${num(f.q,0)} kW flow through the gap of ${num(f.q,0)} K into the engine. ${f.q<1?'Without a gap, no heat flows: the best efficiency, and no power at all.':`Inside, it works between ${num(s.x,0)} and ${num(f.c,0)} K.`} ${Math.abs(s.x-f.best)<=8?`Here is the most power. The efficiency is 1 − √(300/${num(s.H,0)}) = ${num(100*(1-Math.sqrt(300/s.H)),0)}%.`:'More gap means more heat, but a worse engine.'}`},
 goals:[{text:'Find the most power for a source of 1000 K.',done(s){return s.H===1000&&Math.abs(s.x-paceLab.facts(s).best)<=10}},{text:'Bring the engine to its best efficiency. What is the price?',done:s=>s.x===s.H}],
};

const coldLab={
 title:'The price of cold',hint:'Drag the cold sample towards absolute zero.',height:()=>400,start:{t:2.2,e:100},demo:u=>({t:snap(mix(2.4,.2,wave(u)),.01),e:100}),
 facts({t,e}){const T=10**t;return {T,w:(300/T-1)*100/e}},
 draw(s,W){
  const g=axes(W,226,176,0,2.5,-2,4.5,[],[],'temperature in K','watts for 1 W'),f=this.facts(s),Y=w=>g.Y(clamp(Math.log10(w),-2,4.5));
  return g.svg+[[0,'1'],[1,'10'],[2,'100']].map(([t,l])=>text(g.X(t),246,l,'middle',MUTED)).join('')+[[0,'1'],[2,'100'],[4,'10⁴']].map(([v,l])=>text(PAD-6,g.Y(v)+5,l,'end',MUTED)+line(PAD,g.Y(v),W-PAD,g.Y(v),MUTED,.7,dash)).join('')+pathOf(range(0,2.47,100).map(t=>[g.X(t),Y(this.facts({t,e:s.e}).w)]),BLUE,3)+text(W-14,58,`${f.T<10?num(f.T,1):num(f.T,0)} K`,'end')+text(W-14,82,`${f.w<10?num(f.w,2):num(f.w,0)} W for 1 W`,'end',BLUE)+rail(5,100,W).draw(334,'Share of the best COP',num(s.e,0)+'%','5%','100%');
 },
 grips(s,W){const g=axes(W,226,176,0,2.5,-2,4.5,[],[],'',''),f=this.facts(s);return [grip('t',g.X(s.t),g.Y(clamp(Math.log10(f.w),-2,4.5)),'Sample',`${num(f.T,1)} K`),grip('e',rail(5,100,W).at(s.e),334,'Quality',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(axes(W,226,176,0,2.5,-2,4.5,[],[],'','').ix(x),.01),0,2.46)}:{...s,e:clamp(snap(rail(5,100,W).of(x),1),5,100)}},
 says(s){const f=this.facts(s);return `The least work for 1 J from ${num(f.T,1)} K to a room of 300 K is 300/T − 1. ${f.T>200?'Freezers live here. The work is less than the heat.':f.T>60?'Liquid nitrogen has 77 K. Such cold is still cheap.':f.T>3?'Liquid helium has 4.2 K. It cools the magnets of hospitals.':'Each step to half the temperature doubles the price. So nobody ever reaches zero.'}`},
 goals:[{text:'Cool to 4.2 K, the temperature of liquid helium.',done(s){return Math.abs(coldLab.facts(s).T-4.2)<.2}},{text:'Find a case where a real machine (20% or less) needs 1000 W or more.',done(s){return s.e<=20&&coldLab.facts(s).w>=1000}}],
};
export const secondLabs={'second-way':wayLab,'second-claim':claimLab,'second-pump':pumpLab,'second-carnot':carnotLab,'second-side':sideLab,'second-house':houseLab,'second-plant':plantLab,'second-row':rowLab,'second-three':threeLab,'second-chain':chainLab,'second-sun':sunLab,'second-pace':paceLab,'second-cold':coldLab};
