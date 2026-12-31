// Figures to play with for steam power cycles. Steam values from IAPWS-IF97 (if97.mjs, water.mjs). Pressures in kPa, temperatures in °C.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {satP,satT,ROWS} from './water.mjs';
import {steam,atS,atH} from './if97.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const MPa=p=>p>=1000?num(p/1000,1)+' MPa':num(p,p<20?1:0)+' kPa';
const ts=(W,y0=226)=>axes(W,y0,y0-46,0,9,0,650,[0,2,4,6,8],[0,200,400,600],'s in kJ/(kg·K)','T in °C');
const dome=g=>pathOf([...ROWS.map(r=>[g.X(r[6]),g.Y(r[0])]),...ROWS.slice().reverse().map(r=>[g.X(r[7]),g.Y(r[0])])],MUTED,1.6);
// The way of water at the pressure p from T1 up to T3 (superheated), as points (s, T)
const heat=(p,T1,T3)=>{const r=satP(p);return [...range(T1,r.T,14).map(T=>[satT(T).sf,T]),[r.sg,r.T],...(T3>r.T?range(r.T,T3,14).slice(1).map(T=>[steam(p,T).s,T]):[])]};
// Rankine cycle with ideal or real machines
export function rankine({p,T,c,e=1,ep=1}){const a=satP(c),h1=a.hf,wp=a.vf*(p-c)/ep,h2=h1+wp,i=steam(p,T),o=atS(c,i.s),w=e*(i.h-o.h),h4=i.h-w,q=i.h-h2;return {h1,h2,h3:i.h,s3:i.s,h4,wp,w,q,eta:(w-wp)/q,x:(h4-a.hf)/(a.hg-a.hf),net:w-wp,Tc:a.T,s4:atH(c,h4).s}}

const buildLab={
 title:'Build your own steam cycle',hint:'Drag the boiling line, the hottest point and the cold line.',height:()=>330,start:{b:235,T:400,k:60},demo:u=>({b:snap(mix(180,320,wave(u)),1),T:500,k:45}),
 facts:({b,T,k})=>rankine({p:satT(b).p,T,c:satT(k).p}),
 draw(s,W){
  const g=ts(W),f=this.facts(s),p=satT(s.b).p,up=heat(p,s.k,s.T),P=([a,t])=>[g.X(a),g.Y(t)];
  return g.svg+area([...up.map(P),P([f.s3,s.k])],WARM,.16,'none')+dome(g)+pathOf(up.map(P),WARM,3)+line(g.X(f.s3),g.Y(s.T),g.X(f.s3),g.Y(s.k),INK,3)+line(g.X(f.s3),g.Y(s.k),g.X(satT(s.k).sf),g.Y(s.k),BLUE,3)+text(20,292,`efficiency ${num(100*f.eta,1)}%`,'start',WARM)+text(W-14,292,f.x<1?`water at the end ${num(100*(1-f.x),0)}%`:'dry at the end','end',f.x<.88?WARM:BLUE)+text(20,316,`boiler ${MPa(p)}`,'start',MUTED)+text(W-14,316,`condenser ${MPa(satT(s.k).p)}`,'end',MUTED);
 },
 grips(s,W){const g=ts(W);return [grip('b',g.X((satT(s.b).sf+satT(s.b).sg)/2),g.Y(s.b),'Boiling point',num(s.b,0)+' °C'),grip('T',g.X(this.facts(s).s3),g.Y(s.T),'Hottest steam',num(s.T,0)+' °C'),grip('k',g.X(3.2),g.Y(s.k),'Condenser',num(s.k,0)+' °C')]},
 move(s,id,x,y,W){const T=ts(W).iy(y);if(id==='b')return {...s,b:clamp(snap(T,1),130,350),T:Math.max(s.T,clamp(snap(T,1),130,350)+10)};if(id==='T')return {...s,T:clamp(snap(T,5),s.b+10,620)};return {...s,k:clamp(snap(T,1),30,120)}},
 says(s){const f=this.facts(s);return `Turbine ${num(f.w,0)}, pump ${num(f.wp,0)}, boiler ${num(f.q,0)} kJ/kg. The shaded area is the work, the area under the warm line is the heat. ${f.x<.88?'The steam gets too wet for the blades. Use hotter steam or a lower pressure.':'The outlet is dry enough.'}`},
 goals:[{text:'Reach 38% with ideal machines.',done(s){return buildLab.facts(s).eta>=.38}},{text:'Reach 38% with at most 12% water at the end.',done(s){const f=buildLab.facts(s);return f.eta>=.38&&f.x>=.88}}],
};

const pumpLab={
 title:'How far should you condense?',hint:'Drag how much steam is left when you press it back to 3 MPa.',height:()=>330,start:{x:.6},demo:u=>({x:snap(mix(.85,0,wave(u)),.01)}),
 // Condenser at 10 kPa, boiler at 3 MPa, turbine inlet 500 °C, ideal machines
 facts({x}){const a=satP(10),t=steam(3000,500),w=t.h-atS(10,t.s).h;if(x===0)return {w,c:a.vf*2990,v:a.vf};const s1=a.sf+x*(a.sg-a.sf),r=satP(3000),h1=a.hf+x*(a.hg-a.hf);const h2=s1<r.sf?1008.4+(s1-r.sf)*500:atS(3000,s1).h;return {w,c:Math.max(a.vf*2990,h2-h1),v:x*a.vg+(1-x)*a.vf}},
 draw(s,W){
  const f=this.facts(s);let o='';for(let i=0;i<60;i++){const v=Math.sin(i*12.9898+4)*43758.5,u=v-Math.floor(v),a=Math.sin(i*78.233+2)*23421.6,b=a-Math.floor(a);if(i/60<s.x)o+=ball(30+u*(W-60),44+b*50*(1),2.6,WARM,.8)}
  return rect(20,36,W-40,92,BLUE,.06)+rect(20,128-34*(1-s.x),W-40,34*(1-s.x),BLUE,.7)+o+text(20,152,`volume: ${f.v<.01?'1 litre':num(f.v,1)+' m³'} per kg`,'start')+bar(W,190,'Turbine gives',f.w/1300,WARM,num(f.w,0)+' kJ/kg')+bar(W,238,'Pressing it back takes',f.c/1300,BLUE,num(f.c,0)+' kJ/kg')+rail(0,.9,W).draw(302,'Steam that is left',num(100*s.x,0)+'%','all water','90%');
 },
 grips(s,W){return [grip('x',rail(0,.9,W).at(s.x),302,'Steam',num(100*s.x,0)+'%')]},
 move(s,id,x,y,W){return {x:clamp(snap(rail(0,.9,W).of(x),.01),0,.9)}},
 says(s){const f=this.facts(s);return s.x===0?`Only water is left. The pump needs ${num(f.c,0)} kJ/kg, ${num(100*f.c/f.w,1)}% of the turbine work. This is the trick of every steam plant.`:`${num(100*f.c/f.w,0)}% of the turbine work goes back into the compressor. The work is the volume times the pressure step, and steam has a huge volume. Real machines would also make losses twice.`},
 goals:[{text:'Bring the work for pressing below 1% of the turbine work.',done(s){const f=pumpLab.facts(s);return f.c/f.w<.01}},{text:'Find how much steam uses up half of the turbine work.',done(s){const f=pumpLab.facts(s);return Math.abs(f.c/f.w-.5)<.02}}],
};

const chainLab={
 title:'From coal to the socket',hint:'Drag the three efficiencies. The plant always gives 600 MW.',height:()=>400,start:{b:85,c:38,g:97},demo:u=>({b:90,c:snap(mix(30,48,wave(u)),1),g:97}),
 facts({b,c,g}){const e=b*c*g/1e6;return {e,F:600/e,m:600/e/24,st:600/e*(1-b/100),co:600/e*b/100*(1-c/100),sh:600/e*b*c/1e4*(1-g/100)}},
 draw(s,W){
  const f=this.facts(s),L=[['Chimney',f.st,MUTED],['Condenser',f.co,BLUE],['Shaft, generator',f.sh,INK],['Electric power',600,WARM]];let o=text(20,26,`Fuel: ${num(f.F,0)} MW`,'start')+text(W-20,26,`${num(f.m,0)} kg/s of coal`,'end'),y=66;
  for(const [a,v,c] of L){o+=bar(W,y,a,v/1600,c,num(v,0)+' MW');y+=41}
  return o+rail(70,96,W).draw(258,'Boiler',num(s.b,0)+'%','','')+rail(28,50,W).draw(318,'Steam cycle',num(s.c,0)+'%','','')+rail(90,99,W).draw(378,'Shaft and generator',num(s.g,0)+'%','','');
 },
 grips(s,W){return [grip('b',rail(70,96,W).at(s.b),258,'Boiler',num(s.b,0)+'%'),grip('c',rail(28,50,W).at(s.c),318,'Cycle',num(s.c,0)+'%'),grip('g',rail(90,99,W).at(s.g),378,'Generator',num(s.g,0)+'%')]},
 move(s,id,x,y,W){const [a,b]={b:[70,96],c:[28,50],g:[90,99]}[id];return {...s,[id]:clamp(snap(rail(a,b,W).of(x),1),a,b)}},
 says(s){const f=this.facts(s);return `The three efficiencies multiply: ${num(100*f.e,1)}%. One point more in the cycle saves ${num(f.m-this.facts({...s,c:s.c+1}).m,1)} kg/s of coal, or ${num((f.m-this.facts({...s,c:s.c+1}).m)*86.4,0)} tonnes a day. (24 MJ/kg.)`},
 goals:[{text:'Get by with 60 kg/s of coal or less.',done(s){return chainLab.facts(s).m<=60}},{text:'Bring the condenser below 650 MW.',done(s){return chainLab.facts(s).co<650}}],
};

const meanLab={
 title:'Where does the heat go in?',hint:'Drag the boiler pressure. Drag the steam temperature.',height:()=>400,start:{p:3.6,T:450},demo:u=>({p:snap(mix(3,4.25,wave(u)),.02),T:500}),
 // p is log10 of kPa. Condenser at 10 kPa. Three pieces: warm the water, boil it, superheat it
 facts({p,T}){const P=10**p,a=satP(10),r=satP(P),i=steam(P,T),q=[r.hf-a.hf,r.hg-r.hf,i.h-r.hg],d=[r.sf-a.sf,r.sg-r.sf,i.s-r.sg],Q=i.h-a.hf,S=i.s-a.sf;return {P,q,d,Tm:Q/S,Q,S,eta:1-(a.T+273.15)/(Q/S),b:r.T}},
 draw(s,W){
  const f=this.facts(s),g=axes(W,226,176,0,8,300,800,[0,2,4,6,8],[400,600,800],'entropy that comes in','mean T in K'),C=[BLUE,MUTED,WARM];let x=0,o='';
  f.q.forEach((q,i)=>{const T=q/Math.max(f.d[i],1e-6);if(f.d[i]>.001)o+=area([[g.X(x),g.Y(300)],[g.X(x),g.Y(T)],[g.X(x+f.d[i]),g.Y(T)],[g.X(x+f.d[i]),g.Y(300)]],C[i],.45);x+=f.d[i]});
  return g.svg+o+line(g.X(0),g.Y(f.Tm),g.X(f.S),g.Y(f.Tm),INK,2,dash)+line(g.X(0),g.Y(319),g.X(f.S),g.Y(319),BLUE,2)+text(20,292,`water ${num(f.q[0],0)}`,'start',BLUE)+text(W/2,292,`boil ${num(f.q[1],0)}`,'middle',MUTED)+text(W-14,292,`superheat ${num(f.q[2],0)}`,'end',WARM)+rail(3,4.25,W).draw(330,'Boiler pressure',MPa(f.P),'','')+rail(380,650,W).draw(386,'Steam',num(s.T,0)+' °C','','');
 },
 grips(s,W){return [grip('p',rail(3,4.25,W).at(s.p),330,'Pressure',MPa(10**s.p)),grip('T',rail(380,650,W).at(s.T),386,'Steam',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(3,4.25,W).of(x),.02),3,4.25)}:{...s,T:clamp(snap(rail(380,650,W).of(x),5),380,650)}},
 says(s){const f=this.facts(s);return `Heat goes in at a mean of ${num(f.Tm,0)} K (dashed) and out at 319 K. So η = 1 − 319/${num(f.Tm,0)} = ${num(100*f.eta,1)}%. The steam has ${num(s.T+273,0)} K, but most heat goes in while water gets warm and boils at ${num(f.b,0)} °C.`},
 goals:[{text:'Bring the mean temperature to 540 K.',done(s){return meanLab.facts(s).Tm>=540}},{text:'Reach 540 K with steam of 500 °C or less.',done(s){return s.T<=500&&meanLab.facts(s).Tm>=540}}],
};

const riverLab={
 title:'The river sets the vacuum',hint:'Drag the river temperature. Drag the flow of cooling water.',height:()=>400,start:{r:15,m:50},demo:u=>({r:snap(mix(5,30,wave(u)),1),m:50}),
 // Boiler 8 MPa, 500 °C. m: kg of river water per kg of steam. The steam condenses 5 K above the water that leaves
 facts({r,m}){let T=r+20;let f;for(let i=0;i<12;i++){f=rankine({p:8000,T:500,c:satT(T).p,e:.87,ep:.8});T=r+(f.h4-f.h1)/4.18/m+5}return {...f,T,c:satT(T).p,out:T-5,mw:f.net*90/1000}},
 draw(s,W){
  const f=this.facts(s),y=t=>150-(t-0)/60*110;return line(30,y(s.r),W-120,y(f.out),BLUE,4)+line(30,y(f.T),W-120,y(f.T),WARM,4)+text(W-112,y(f.T)+5,`${num(f.T,0)} °C steam`,'start',WARM)+text(30,y(s.r)+20,`${num(s.r,0)} °C`,'start',BLUE)+text(W-112,Math.max(y(f.out)+5,y(f.T)+24),`${num(f.out,0)} °C river`,'start',BLUE)+bar(W,196,'Pressure in the condenser',f.c/16,MUTED,num(f.c,1)+' kPa')+bar(W,244,'Electric power',f.mw/110,WARM,num(f.mw,1)+' MW')+rail(2,32,W).draw(312,'River',num(s.r,0)+' °C','2','32 °C')+rail(20,120,W).draw(376,'Cooling water',num(s.m,0)+' kg per kg','20','120');
 },
 grips(s,W){return [grip('r',rail(2,32,W).at(s.r),312,'River',num(s.r,0)+' °C'),grip('m',rail(20,120,W).at(s.m),376,'Cooling water',num(s.m,0)+' times the steam')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(2,32,W).of(x),1),2,32)}:{...s,m:clamp(snap(rail(20,120,W).of(x),2),20,120)}},
 says(s){const f=this.facts(s);return `The steam condenses at ${num(f.T,0)} °C, and the boiling pressure at this temperature is ${num(f.c,1)} kPa. Nobody pumps the vacuum. ${s.m<36?'Little water gets hot. This costs vacuum, and fish.':s.m>90?'More water hardly helps now, but its pumps need power.':''} (90 kg/s of steam.)`},
 goals:[{text:'Bring the condenser below 4 kPa.',done(s){return riverLab.facts(s).c<4}},{text:'With a river of 25 °C or more, keep the pressure at 6 kPa or less.',done(s){return s.r>=25&&riverLab.facts(s).c<=6}}],
};

const combiLab={
 title:'One fire, two machines',hint:'Drag the gas turbine. Drag the steam part behind it.',height:()=>350,start:{g:35,s:30},demo:u=>({g:38,s:snap(mix(0,36,wave(u)),1)}),
 facts:({g,s})=>({a:g,b:(100-g)*s/100,t:g+(100-g)*s/100}),
 draw(s,W){
  const f=this.facts(s),w=W-40;return text(20,34,'100 MJ of gas','start')+rect(20,44,w,26,MUTED,.35)+text(20,96,'gas turbine','start',WARM)+rect(20,104,w*f.a/100,26,WARM,.85)+rect(20+w*f.a/100,104,w*(100-f.a)/100,26,MUTED,.25)+text(W-20,96,`exhaust ${num(100-f.a,0)}`,'end',MUTED)+text(20+w*f.a/100,156,'steam','start',BLUE)+rect(20,164,w*f.a/100,26,WARM,.25)+rect(20+w*f.a/100,164,w*f.b/100,26,BLUE,.85)+rect(20+w*f.t/100,164,w*(100-f.t)/100,26,MUTED,.25)+text(20,220,`together ${num(f.t,1)} MJ of work`,'start')+rail(20,45,W).draw(262,'Gas turbine',num(s.g,0)+'%','','')+rail(0,40,W).draw(326,'Steam, from the exhaust',num(s.s,0)+'%','','');
 },
 grips(s,W){return [grip('g',rail(20,45,W).at(s.g),262,'Gas turbine',num(s.g,0)+'%'),grip('s',rail(0,40,W).at(s.s),326,'Steam part',num(s.s,0)+'%')]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(snap(rail(20,45,W).of(x),1),20,45)}:{...s,s:clamp(snap(rail(0,40,W).of(x),1),0,40)}},
 says(s){const f=this.facts(s);return `The steam gets only what the gas turbine leaves: ${num(100-f.a,0)} MJ. So ${num(s.g,0)} + ${num(100-f.a,0)} × ${num(s.s/100,2)} = ${num(f.t,1)}. ${f.t>=60?'The best plants of the world are here.':''} Heat goes in at 1500 °C and out at 30 °C. One machine alone cannot use this whole range.`},
 goals:[{text:'Pass 60%.',done(s){return combiLab.facts(s).t>=60}},{text:'Let both machines give the same work, more than 25 MJ each.',done(s){const f=combiLab.facts(s);return f.b>25&&Math.abs(f.a-f.b)<.9}}],
};

const reheatLab={
 title:'Back to the boiler, but when?',hint:'Drag the pressure at which the steam goes back to the boiler.',height:()=>400,start:{q:2,T:500},demo:u=>({q:snap(mix(1.4,3.8,wave(u)),.05),T:500}),
 // Boiler 8 MPa, 500 °C, condenser 10 kPa, ideal machines. q is log10 of the reheat pressure
 facts({q,T}){const P=10**q,a=satP(10),h2=a.hf+a.vf*7990,i=steam(8000,500),m=atS(P,i.s),r=steam(P,Math.max(T,m.T)),o=atS(10,r.s),w=i.h-m.h+r.h-o.h-a.vf*7990,Q=i.h-h2+r.h-m.h;return {P,m,r,o,w,Q,eta:w/Q,s3:i.s,gain:100*(w/Q-rankine({p:8000,T:500,c:10}).eta)}},
 draw(s,W){
  const g=ts(W),f=this.facts(s),P=([a,t])=>[g.X(a),g.Y(t)],up=heat(8000,46,500),rh=range(f.m.T,Math.max(s.T,f.m.T),12).filter(T=>T>=satP(f.P).T).map(T=>[steam(f.P,T).s,T]);if(f.m.x<1)rh.unshift([f.s3,f.m.T],[satP(f.P).sg,f.m.T]);
  return g.svg+area([...up.map(P),P([f.s3,f.m.T]),...rh.map(P),P([f.r.s,46])],WARM,.14,'none')+dome(g)+pathOf(up.map(P),WARM,3)+line(g.X(f.s3),g.Y(500),g.X(f.s3),g.Y(f.m.T),INK,3)+pathOf(rh.map(P),WARM,3)+line(g.X(f.r.s),g.Y(s.T),g.X(f.r.s),g.Y(f.o.T),INK,3)+(f.o.x>=1&&f.o.T>50?pathOf(range(46,f.o.T,10).map(T=>P([steam(10,T).s,T])),BLUE,3):'')+line(g.X(f.o.x<1?f.r.s:8.15),g.Y(46),g.X(.65),g.Y(46),BLUE,3)+text(20,292,`efficiency ${num(100*f.eta,1)}%`,'start',WARM)+text(W-14,292,f.o.x<1?`water ${num(100*(1-f.o.x),0)}%`:'dry','end',BLUE)+rail(1.3,3.85,W).draw(334,'Reheat at',MPa(f.P),'','')+rail(300,600,W).draw(388,'Reheat to',num(s.T,0)+' °C','','');
 },
 grips(s,W){return [grip('q',rail(1.3,3.85,W).at(s.q),334,'Reheat pressure',MPa(10**s.q)),grip('T',rail(300,600,W).at(s.T),388,'Reheat to',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(1.3,3.85,W).of(x),.05),1.3,3.85)}:{...s,T:clamp(snap(rail(300,600,W).of(x),10),300,600)}},
 says(s){const f=this.facts(s);return `Without reheat: 39.4% and 19% water. Now: ${f.gain>=0?'+':'−'}${num(Math.abs(f.gain),1)} points. ${f.gain<0?'The extra heat goes in colder than the rest. This pulls the efficiency down.':f.P>3500?'So early, the outlet is still wet.':'A good pressure is about a quarter to a sixth of the boiler pressure.'}`},
 goals:[{text:'Gain more than 1.4 points.',done(s){return reheatLab.facts(s).gain>1.4}},{text:'Gain at least one point and keep the water at 8% or less.',done(s){const f=reheatLab.facts(s);return f.gain>=1&&f.o.x>=.92}}],
};

const feedLab={
 title:'Take a little steam to warm the water',hint:'Drag the pressure at which the steam is taken out.',height:()=>400,start:{q:1.6},demo:u=>({q:snap(mix(1.2,3.8,wave(u)),.05)}),
 // One open heater. Boiler 8 MPa, 500 °C, condenser 10 kPa, ideal machines
 facts({q}){const P=10**q,a=satP(10),b=satP(P),i=steam(8000,500),m=atS(P,i.s),o=atS(10,i.s),hc=a.hf+a.vf*(P-10),y=(b.hf-hc)/(m.h-hc),h2=b.hf+b.vf*(8000-P),w=i.h-m.h+(1-y)*(m.h-o.h)-(1-y)*a.vf*(P-10)-b.vf*(8000-P),Q=i.h-h2;return {P,y,w,Q,eta:w/Q,T:b.T}},
 draw(s,W){
  const g=axes(W,206,156,1,3.9,39,43,[],[39,40,41,42,43],'','efficiency in %'),f=this.facts(s);let o='';for(const p of [10,100,1000])o+=text(g.X(Math.log10(p)),224,p===1000?'1 MPa':p+(p===10?' kPa':''),'middle',MUTED);
  return g.svg+o+line(g.X(1),g.Y(39.4),g.X(3.9),g.Y(39.4),MUTED,1.3,dash)+text(g.X(2.2),g.Y(39.4)+14,'without: 39.4%','start',MUTED)+pathOf(range(1.02,3.88,60).map(q=>[g.X(q),g.Y(100*this.facts({q}).eta)]),WARM,3)+bar(W,262,'Steam taken out',f.y/.4,BLUE,num(100*f.y,1)+'%')+bar(W,310,'Work per kg',f.w/1300,WARM,num(f.w,0)+' kJ')+bar(W,358,'Heat from the fire per kg',f.Q/3300,INK,num(f.Q,0)+' kJ')+text(20,392,`water enters the boiler with ${num(f.T,0)} °C`,'start');
 },
 grips(s,W){const g=axes(W,206,156,1,3.9,39,43,[],[],'','');return [grip('q',g.X(s.q),g.Y(100*this.facts(s).eta),'Pressure',MPa(10**s.q))]},
 move(s,id,x,y,W){return {q:clamp(snap(axes(W,206,156,1,3.9,39,43,[],[],'','').ix(x),.05),1.05,3.85)}},
 says(s){const f=this.facts(s);return `The turbine gives less, because ${num(100*f.y,0)}% of the steam leaves early. But the fire saves even more. ${f.T<90?'So late, the steam is lukewarm and warms the water only a little.':f.T>230?'So early, the steam has hardly worked yet.':'The best place warms the water about half of the way to the boiling point of 295 °C.'}`},
 goals:[{text:'Find the best pressure.',done(s){return feedLab.facts(s).eta>=.42}},{text:'Save 25% of the heat of the fire per kilogram of steam.',done(s){return feedLab.facts(s).Q<=.75*3199}}],
};

const nucLab={
 title:'Wet steam from a reactor',hint:'Drag the pressure at which the water is taken out of the steam.',height:()=>400,start:{q:3.3,T:0},demo:u=>({q:snap(mix(3.6,1.6,wave(u)),.05),T:0}),
 // Dry saturated steam of 6 MPa. At 10^q kPa, all drops are taken out. Then maybe reheated by T kelvin
 facts({q,T}){const P=10**q,r=satP(P),i=satP(6000);T=Math.min(T,270-r.T);const m=atS(P,i.sg),n2=T>0?steam(P,r.T+T):{h:r.hg,s:r.sg},o=atS(10,n2.s);return {P,Tb:r.T,x1:m.x,x2:o.x,s1:i.sg,s2:n2.s,out:1-m.x,dT:T}},
 draw(s,W){
  const g=axes(W,226,180,2,9,0,400,[2,4,6,8],[0,100,200,300,400],'s in kJ/(kg·K)','T in °C'),f=this.facts(s);
  const D=pathOf([...ROWS.filter(r=>r[6]>=2).map(r=>[g.X(r[6]),g.Y(r[0])]),...ROWS.slice().reverse().filter(r=>r[7]<=9).map(r=>[g.X(r[7]),g.Y(r[0])])].filter(p=>p[1]>42),MUTED,1.6);
  return g.svg+D+line(g.X(f.s1),g.Y(275.6),g.X(f.s1),g.Y(f.Tb),INK,3)+line(g.X(f.s1),g.Y(f.Tb),g.X(satP(f.P).sg),g.Y(f.Tb),BLUE,3)+(s.T>0?line(g.X(satP(f.P).sg),g.Y(f.Tb),g.X(f.s2),g.Y(f.Tb+f.dT),WARM,3):'')+line(g.X(f.s2),g.Y(f.Tb+f.dT),g.X(f.s2),g.Y(46),INK,3)+line(g.X(f.s2),g.Y(46),g.X(2),g.Y(46),BLUE,3)+line(g.X(f.s1),g.Y(f.Tb),g.X(f.s1),g.Y(46),MUTED,1.2,dash)+text(20,292,`first end: ${num(100*(1-f.x1),0)}% water`,'start')+text(W-14,292,`last end: ${num(Math.max(0,100*(1-f.x2)),0)}%`,'end')+rail(1.5,3.7,W).draw(334,'Water taken out at',MPa(f.P),'','')+rail(0,100,W).draw(388,'Heated after it by',num(s.T,0)+' K','','');
 },
 grips(s,W){return [grip('q',rail(1.5,3.7,W).at(s.q),334,'Pressure',MPa(10**s.q)),grip('T',rail(0,100,W).at(s.T),388,'Heating',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(1.5,3.7,W).of(x),.05),1.5,3.7)}:{...s,T:clamp(snap(rail(0,100,W).of(x),5),0,100)}},
 says(s){const f=this.facts(s),a=1-f.x1,b=1-f.x2;return `Without the separator, the steam would end with 30% water (dashed). ${Math.abs(a-b)<.02?'Now both ends are equally wet.':a>b?'The first part is the wet one.':'The last part is the wet one.'} Reheating with fresh steam gives a drier end, and this is why real plants do it.`},
 goals:[{text:'Make both ends equally wet, without heating.',done(s){const f=nucLab.facts(s);return s.T===0&&Math.abs(f.x1-f.x2)<.012}},{text:'Keep the water at both ends at 16% or less.',done(s){const f=nucLab.facts(s);return f.x1>=.84&&f.x2>=.84}}],
};

const pinchLab={
 title:'Where the two lines almost touch',hint:'Drag the steam pressure. Drag the smallest gap.',height:()=>400,start:{q:3.4,d:20},demo:u=>({q:snap(mix(2.7,4,wave(u)),.05),d:10}),
 // 500 kg/s of gas, 1.1 kJ/(kg K), 600 °C. Water enters with 40 °C, steam leaves with 540 °C
 facts({q,d}){const P=10**q,r=satP(P),C=550,o=steam(P,540).h,m=C*(600-r.T-d)/(o-r.hf),out=r.T+d-m*(r.hf-167.5)/C,Q=C*(600-out)/1000;return {P,T:r.T,m,out,Q,q1:m*(o-r.hg)/1000,q2:m*(o-r.hf)/1000,w:m*(o-atS(5,steam(P,540).s).h)*.87/1000}},
 draw(s,W){
  const g=axes(W,226,176,0,300,0,600,[0,100,200,300],[0,200,400,600],'heat in MW','T in °C'),f=this.facts(s);
  return g.svg+line(g.X(0),g.Y(600),g.X(f.Q),g.Y(f.out),WARM,3)+pathOf([[g.X(0),g.Y(540)],[g.X(f.q1),g.Y(f.T)],[g.X(f.q2),g.Y(f.T)],[g.X(f.Q),g.Y(40)]],BLUE,3)+line(g.X(f.q2),g.Y(f.T),g.X(f.q2),g.Y(f.T+s.d),INK,3)+text(g.X(f.q2)+6,g.Y(f.T+s.d)-12,'pinch','start')+text(20,292,`steam ${num(f.m,0)} kg/s, ${num(f.w,0)} MW`,'start',BLUE)+text(W-14,292,`chimney ${num(f.out,0)} °C`,'end',WARM)+rail(2.5,4.1,W).draw(334,'Steam pressure',MPa(f.P),'','')+rail(3,60,W).draw(388,'Smallest gap',num(s.d,0)+' K','','');
 },
 grips(s,W){return [grip('q',rail(2.5,4.1,W).at(s.q),334,'Pressure',MPa(10**s.q)),grip('d',rail(3,60,W).at(s.d),388,'Gap',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(2.5,4.1,W).of(x),.05),2.5,4.1)}:{...s,d:clamp(snap(rail(3,60,W).of(x),1),3,60)}},
 says(s){const f=this.facts(s);return `Water boils at ${num(f.T,0)} °C, and the gas must stay ${num(s.d,0)} K hotter there. This fixes the steam flow. ${f.P<900?'Low pressure takes much heat, but each kilogram does less work.':f.P>7000?'High pressure gives strong steam, but much heat goes up the chimney.':'More heat or better steam: one pressure cannot have both.'} So large plants use two or three pressures.`},
 goals:[{text:'Bring the chimney below 130 °C.',done(s){return pinchLab.facts(s).out<130}},{text:'Get 86 MW from the steam turbine.',done(s){return pinchLab.facts(s).w>=86}}],
};

const loadLab={
 title:'Half power: valve or softer fire?',hint:'Drag the pressure at the turbine. Compare both ways.',height:()=>330,start:{p:8,w:0},demo:u=>({p:snap(mix(8,2,wave(u)),.1),w:u>.5?1:0}),
 // Boiler 8 MPa, 500 °C. w = 0: a valve lowers the pressure (h stays). w = 1: the whole boiler works at the lower pressure with 500 °C. Flow goes with p
 facts({p,w}){const P=1000*p,i=w?steam(P,500):atH(P,steam(8000,500).h),h=i.h,o=atS(10,i.s),W0=steam(8000,500).h-atS(10,steam(8000,500).s).h,d=h-o.h,f=satP(10).hf+(w?P:8000)*.00101;return {T:i.T??500,d,q:h-f,eta:(d-(w?P:8000)*.00101)/(h-f),load:p/8*d/W0,x:o.x}},
 draw(s,W){
  const f=this.facts(s),a=this.facts({...s,w:0}),b=this.facts({...s,w:1});return bar(W,42,'Power of the plant',f.load,WARM,num(100*f.load,0)+'%')+bar(W,92,'Efficiency with a valve',a.eta/.42,s.w?MUTED:INK,num(100*a.eta,1)+'%')+bar(W,142,'Efficiency with a softer boiler',b.eta/.42,s.w?INK:MUTED,num(100*b.eta,1)+'%')+text(20,196,`turbine inlet: ${num(s.w?500:f.T,0)} °C`,'start')+text(W-20,196,`water ${num(100*(1-f.x),0)}%`,'end',BLUE)+rail(1.5,8,W).draw(236,'Pressure at the turbine',num(s.p,1)+' MPa','','')+rail(0,1,W).draw(300,'Way',s.w?'softer boiler':'valve','valve','softer boiler');
 },
 grips(s,W){return [grip('p',rail(1.5,8,W).at(s.p),236,'Pressure',num(s.p,1)+' MPa'),grip('w',rail(0,1,W).at(s.w),300,'Way',s.w?'softer boiler':'valve')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(1.5,8,W).of(x),.1),1.5,8)}:{...s,w:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){return s.p>=7.9?'Full power: both ways are the same.':s.w?'The whole boiler works at a lower pressure. The steam stays at 500 °C, and no valve destroys anything. But the thick walls follow slowly.':'The valve keeps h, but the entropy grows. The steam gets a little cooler and can do less work. But a valve acts in a second.'},
 goals:[{text:'Run at half power with a valve.',done(s){return s.w===0&&Math.abs(loadLab.facts(s).load-.5)<.02}},{text:'Run at half power or less with 35% efficiency or more.',done(s){const f=loadLab.facts(s);return f.load<=.5&&f.eta>=.355}}],
};

const TIMES=[['1 s',0],['1 min',1.778],['1 hour',3.556],['1 day',4.937],['1 month',6.414],['1 year',7.5]];
const decayLab={
 title:'The heat that no switch can stop',hint:'Drag the time after the shutdown. Drag the size of the reactor.',height:()=>390,start:{t:0,P:3000},demo:u=>({t:snap(mix(0,7.5,wave(u)),.02),P:3000}),
 // Rule P/P0 = 0.066 t^-0.2 after long operation. t is log10 of seconds
 facts({t,P}){const f=.066*10**(-.2*t);return {f,q:P*f,w:P*f*1000/2257,sum:P*.066/.8*10**(.8*t)/1000}},
 draw(s,W){
  const g=axes(W,206,156,0,7.5,0,7,[],[2,4,6],'','% of full power'),f=this.facts(s);let o='';TIMES.forEach(([a,t],i)=>{if(i!==4&&i!==2)o+=text(g.X(t),224,a,i?i===5?'end':'middle':'start',MUTED)});
  return g.svg+o+pathOf(range(0,7.5,60).map(t=>[g.X(t),g.Y(6.6*10**(-.2*t))]),WARM,3)+bar(W,262,'Heat now',f.q/200,WARM,num(f.q,f.q<10?1:0)+' MW')+bar(W,310,'Water that boils away',f.w/90,BLUE,num(f.w,1)+' kg/s')+rail(100,4500,W).draw(366,'Heat of the reactor at full power',num(s.P,0)+' MW','','');
 },
 grips(s,W){const g=axes(W,206,156,0,7.5,0,7,[],[],'','');return [grip('t',g.X(s.t),g.Y(100*this.facts(s).f),'Time',s.t<1.78?num(10**s.t,0)+' s':s.t<3.55?num(10**s.t/60,0)+' min':s.t<4.94?num(10**s.t/3600,0)+' h':num(10**s.t/86400,0)+' days'),grip('P',rail(100,4500,W).at(s.P),366,'Reactor',num(s.P,0)+' MW')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(axes(W,206,156,0,7.5,0,7,[],[],'','').ix(x),.02),0,7.5)}:{...s,P:clamp(snap(rail(100,4500,W).of(x),50),100,4500)}},
 says(s){const f=this.facts(s);return `The chain reaction has stopped, but the split atoms go on decaying. ${s.t<2?'In the first minute, it falls fast.':s.t>6?'Even now, the fuel needs a pool of water.':'Now it falls slowly: ten times longer brings it only to 63%.'} This is why cooling must work without power from outside.`},
 goals:[{text:'Find the heat of a 3000 MW reactor after one hour.',done(s){return s.P===3000&&Math.abs(s.t-3.556)<.05}},{text:'Find when a reactor of 3000 MW or more gives less than 10 MW.',done(s){return s.P>=3000&&decayLab.facts(s).q<10}}],
};

const creepLab={
 title:'Ten more degrees, half the life',hint:'Drag the steam temperature. Drag the thickness of the tube wall.',height:()=>400,start:{T:560,w:20},demo:u=>({T:snap(mix(520,650,wave(u)),2),w:30}),
 // Rule of thumb: +12 K halves the life; life goes with stress to the power -5; 30 mm at 600 °C lasts 100 000 h. Thermal stress goes with the square of the wall
 facts({T,w}){const h=1e5*2**((600-T)/12)*(w/30)**5;return {h,y:h/8000,eta:rankine({p:16000,T:Math.min(T,690),c:5}).eta,start:240*(w/30)**2}},
 draw(s,W){
  const f=this.facts(s),k=clamp((s.T-500)/160,0,1),r=20+s.w*.7;return `<circle cx="${n(W*.24)}" cy="86" r="${n(r+12)}" fill="color-mix(in srgb, ${WARM} ${n(20+70*k)}%, ${MUTED})" stroke="${INK}" stroke-width="2"/><circle cx="${n(W*.24)}" cy="86" r="26" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`+text(W*.24,91,`${num(s.T,0)}`,'middle')+text(W-20,66,`lasts ${f.y>=100?'over 100':num(f.y,f.y<10?1:0)} years`,'end',f.y<12?WARM:INK)+text(W-20,92,`efficiency ${num(100*f.eta,1)}%`,'end',WARM)+text(W-20,118,`warm start ${num(f.start/60,1)} h`,'end',BLUE)+bar(W,186,'Life in hours',(Math.log10(Math.max(f.h,100))-2)/5,f.y<12?WARM:BLUE,f.h>=1e6?'over 1 million':num(Math.round(f.h/1000)*1000,0))+rail(500,660,W).draw(262,'Steam',num(s.T,0)+' °C','500','660 °C')+rail(10,60,W).draw(332,'Wall',num(s.w,0)+' mm','10','60 mm');
 },
 grips(s,W){return [grip('T',rail(500,660,W).at(s.T),262,'Steam',num(s.T,0)+' °C'),grip('w',rail(10,60,W).at(s.w),332,'Wall',num(s.w,0)+' mm')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(500,660,W).of(x),2),500,660)}:{...s,w:clamp(snap(rail(10,60,W).of(x),1),10,60)}},
 says(s){const f=this.facts(s);return `Hot steel under stress stretches slowly. This is creep. 12 K more halve the life. ${f.start>400?'A thick wall lasts long, but it must be warmed slowly, or it cracks.':''} 50 K more steam temperature gives only about 1 to 2 points. (Rules of thumb for one steel.)`},
 goals:[{text:'Run with 610 °C for 100,000 hours or more.',done(s){return s.T>=610&&creepLab.facts(s).h>=1e5}},{text:'Do the same with 600 °C, but start within 5 hours.',done(s){const f=creepLab.facts(s);return s.T>=600&&f.h>=1e5&&f.start<=300}}],
};
export const vapourLabs={'ran-build':buildLab,'ran-pump':pumpLab,'ran-chain':chainLab,'ran-mean':meanLab,'ran-river':riverLab,'ran-combi':combiLab,'ran-reheat':reheatLab,'ran-feed':feedLab,'ran-nuc':nucLab,'ran-pinch':pinchLab,'ran-load':loadLab,'ran-decay':decayLab,'ran-creep':creepLab};
