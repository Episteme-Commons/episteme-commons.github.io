// Figures to play with for mixtures and moist air. T in °C, ω in g per kg of dry air, p in kPa (101.3 if not given).
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
export const pg=T=>.6112*Math.exp(17.62*T/(243.12+T));
export const om=(pv,p=101.3)=>622*pv/(p-pv);
export const pv=(w,p=101.3)=>w*p/(622+w);
export const dew=v=>{const L=Math.log(v/.6112);return 243.12*L/(17.62-L)};
export const full=T=>om(pg(T));
export const heat=(T,w)=>1.005*T+w/1000*(2501+1.88*T);
export const wetBulb=(T,w)=>{let lo=-20,hi=T;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(heat(m,full(m))<heat(T,w))lo=m;else hi=m}return lo};
const spot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;
const frac=v=>v-Math.floor(v),rnd=(i,k)=>frac(Math.sin(i*12.9898+k*78.233)*43758.5);
const chart=(W,y0,h,x0,x1,w1,xs,ys)=>{const g=axes(W,y0,h,x0,x1,0,w1,xs,ys,'T in °C','g/kg'),L=k=>pathOf(range(x0,x1,60).map(T=>[T,om(k*pg(T))]).filter(q=>q[1]<=w1).map(q=>[g.X(q[0]),g.Y(q[1])]),k===1?INK:MUTED,k===1?2.4:1.2,k===1?undefined:dash);return {...g,svg:g.svg+L(1)+L(.5),P:(T,w)=>[g.X(T),g.Y(w)]}};

const shareLab={
 title:'Two gases, one room',hint:'Change the amount of each gas. Then change the volume.',height:()=>430,start:{a:60,b:60,V:1},demo:u=>({a:60,b:snap(mix(10,100,wave(u)),2),V:1}),
 facts:({a,b,V})=>{const k=8.314*300/1000/V;return {A:a*k,B:b*k,p:(a+b)*k,y:b/(a+b)}},
 draw(s,W){
  const f=this.facts(s),w=(W-60)*Math.sqrt(s.V/2),h=84*Math.sqrt(s.V/2);let o=rect(20,24,w,h,MUTED,.08);for(let i=0;i<s.a/4;i++)o+=ball(20+7+rnd(i,1)*(w-14),24+7+rnd(i,2)*(h-14),4,BLUE,.9);for(let i=0;i<s.b/4;i++)o+=ball(20+7+rnd(i,3)*(w-14),24+7+rnd(i,4)*(h-14),4,WARM,.9);
  const k=(W-40)/420;return o+rect(20,140,f.A*k,16,BLUE,.8)+rect(20+f.A*k,140,Math.max(0,Math.min(W-40-f.A*k,f.B*k)),16,WARM,.8)+text(20,130,`${num(f.A,0)} kPa`,'start',BLUE)+text(W-20,130,`+ ${num(f.B,0)} = ${num(f.p,0)} kPa`,'end',WARM)+rail(10,120,W).draw(218,'Blue gas',num(s.a,0)+' mol','10','120')+rail(10,120,W).draw(294,'Red gas',num(s.b,0)+' mol','10','120')+rail(.5,2,W).draw(370,'Volume',num(s.V,1)+' m³','0.5','2 m³');
 },
 grips(s,W){return [grip('a',rail(10,120,W).at(s.a),218,'Blue gas',num(s.a,0)+' mol'),grip('b',rail(10,120,W).at(s.b),294,'Red gas',num(s.b,0)+' mol'),grip('V',rail(.5,2,W).at(s.V),370,'Volume',num(s.V,1)+' m³')]},
 move(s,id,x,y,W){return id==='V'?{...s,V:clamp(snap(rail(.5,2,W).of(x),.1),.5,2)}:{...s,[id]:clamp(snap(rail(10,120,W).of(x),2),10,120)}},
 says(s){const f=this.facts(s);return `Change one gas: the pressure of the other one does not move. Each gas behaves as if it were alone. The red gas has ${num(100*f.y,0)}% of the molecules, so it has ${num(100*f.y,0)}% of the pressure. (300 K)`},
 goals:[{text:'Make a total of 100 kPa in which red has one quarter.',done(s){const f=shareLab.facts(s);return Math.abs(f.p-100)<3&&Math.abs(f.y-.25)<.02}},{text:'Double both pressures without adding gas.',done:s=>s.a===60&&s.b===60&&s.V===.5}],
};

const chartLab={
 title:'Read the chart of moist air',hint:'Drag the point anywhere below the border.',height:()=>350,start:{T:32,w:18},demo:u=>({T:snap(mix(12,38,wave(u)),.5),w:8}),
 facts({T,w}){const v=pv(w);return {phi:v/pg(T),Td:dew(v),v,h:heat(T,w)}},
 draw(s,W){const g=chart(W,226,186,0,42,28,[10,20,30,40],[10,20]),f=this.facts(s),[X,Y]=g.P(s.T,s.w),x=g.X(f.Td);return g.svg+line(X,Y,x,Y,BLUE,2,dash)+line(x,Y,x,226,BLUE,1.4,dash)+spot(x,Y,BLUE)+text(g.X(0)+14,62,`dew point ${num(f.Td,0)} °C`,'start',BLUE)+text(g.X(31.5),62,'100%')+text(g.X(42),g.Y(13),'50%','end',MUTED)+bar(W,304,'Relative humidity',f.phi,WARM,num(100*f.phi,0)+'%')},
 grips(s,W){const g=chart(W,226,186,0,42,28,[],[]),[X,Y]=g.P(s.T,s.w);return [grip('p',X,Y,'Air',`${num(s.T,1)} °C, ${num(s.w,1)} g/kg`)]},
 move(s,id,x,y,W){const g=chart(W,226,186,0,42,28,[],[]),T=clamp(snap(g.ix(x),.5),2,42);return {T,w:clamp(snap(g.iy(y),.5),1,Math.max(1,Math.floor(2*Math.min(28,full(T)))/2))}},
 says(s){const f=this.facts(s);return `Each kilogram of dry air carries ${num(s.w,1)} g of water. At ${num(s.T,1)} °C, it could carry ${num(full(s.T),1)} g. ${f.phi>.95?'The air is full. A little colder, and water drips.':`Cool it to ${num(f.Td,0)} °C, and the first drops appear.`}`},
 goals:[{text:'Find air of 25 °C with 50%.',done(s){return s.T===25&&Math.abs(chartLab.facts(s).phi-.5)<.03}},{text:'Find air above 30 °C with a dew point of about 10 °C.',done(s){return s.T>30&&Math.abs(chartLab.facts(s).Td-10)<.7}}],
};

const roomLab={
 title:'Why heated rooms are dry',hint:'Make it colder outside. Then add water.',height:()=>380,start:{o:5,a:0},demo:u=>({o:snap(mix(18,-15,wave(u)),1),a:0}),
 // Outside air at 100% is heated to 21 °C
 facts({o,a}){const w=full(o),W=w+a;return {w,W,phi:Math.min(1,pv(W)/pg(21)),day:a*2.9}},
 draw(s,W){const f=this.facts(s),M=full(21),h=100,y=30,b=(W-90)/2;return rect(24,y,b,h,MUTED,.08)+rect(24,y+h*(1-f.w/M),b,h*f.w/M,BLUE,.5)+rect(66+b,y,b,h,MUTED,.08)+rect(66+b,y+h*(1-Math.min(1,f.W/M)),b,h*Math.min(1,f.W/M),BLUE,.5)+arrow(30+b,y+50,60+b,y+50,WARM,3)+text(24,y+h+22,`outside ${num(s.o,0)} °C`,'start',MUTED)+text(W-24,y+h+22,'room 21 °C','end',WARM)+bar(W,194,'Relative humidity in the room',f.phi,WARM,num(100*f.phi,0)+'%')+rail(-20,20,W).draw(272,'Outside, 100% humid',num(s.o,0)+' °C','−20','20 °C')+rail(0,10,W).draw(346,'Water that you add',num(s.a,1)+' g/kg','0','10')},
 grips(s,W){return [grip('o',rail(-20,20,W).at(s.o),272,'Outside',num(s.o,0)+' °C'),grip('a',rail(0,10,W).at(s.a),346,'Added water',num(s.a,1)+' g/kg')]},
 move(s,id,x,y,W){return id==='o'?{...s,o:clamp(snap(rail(-20,20,W).of(x),1),-20,20)}:{...s,a:clamp(snap(rail(0,10,W).of(x),.5),0,10)}},
 says(s){const f=this.facts(s);return `The boxes show how full the air of 21 °C would be. Outside air is “100% humid”, but it brings only ${num(f.w,1)} g/kg. ${s.a>0?`To add ${num(s.a,1)} g/kg to 100 m³ of fresh air each hour, you need ${num(f.day,0)} litres a day.`:'Heating adds no water. It only makes the limit larger.'}`},
 goals:[{text:'Make the room drier than 15%.',done(s){return roomLab.facts(s).phi<.15}},{text:'Keep 40 to 50% with −10 °C outside.',done(s){const p=roomLab.facts(s).phi;return s.o===-10&&p>=.4&&p<=.5}}],
};

const paneLab={
 title:'When does the window get wet?',hint:'The room has 20 °C. Drag the humidity, the weather and the window.',height:()=>430,start:{f:50,o:0,U:1.1},demo:u=>({f:50,o:snap(mix(12,-15,wave(u)),1),U:3}),
 facts({f,o,U}){const Ts=20-U/7.7*(20-o),Td=dew(f/100*pg(20));return {Ts,Td,wet:Td>Ts,limit:Math.min(1,pg(Ts)/pg(20))}},
 draw(s,W){const f=this.facts(s),x=W*.4;let o=rect(x,24,s.U>3?8:s.U>1.6?16:24,118,BLUE,.25);if(f.wet)for(let i=0;i<Math.min(40,6+8*(f.Td-f.Ts));i++)o+=`<ellipse cx="${n(x+(s.U>3?8:s.U>1.6?16:24)+2+rnd(i,5)*7)}" cy="${n(30+rnd(i,6)*106)}" rx="2.6" ry="4" fill="${BLUE}"/>`;return o+text(x-10,60,`outside ${num(s.o,0)} °C`,'end',MUTED)+text(W-14,46,`glass ${num(f.Ts,1)} °C`,'end',f.wet?BLUE:INK)+text(W-14,74,`dew point ${num(f.Td,1)} °C`,'end',BLUE)+text(W-14,102,`dry up to ${num(100*f.limit,0)}%`,'end',WARM)+text(W-14,130,f.wet?'wet':'dry','end',f.wet?BLUE:INK)+rail(20,90,W).draw(208,'Humidity in the room',num(s.f,0)+'%','20','90%')+rail(-20,15,W).draw(286,'Outside',num(s.o,0)+' °C','−20','15 °C')+rail(.6,5.8,W).draw(364,'Heat through the window',num(s.U,1)+' W/(m²·K)','three panes','one pane')},
 grips(s,W){return [grip('f',rail(20,90,W).at(s.f),208,'Humidity',num(s.f,0)+'%'),grip('o',rail(-20,15,W).at(s.o),286,'Outside',num(s.o,0)+' °C'),grip('U',rail(.6,5.8,W).at(s.U),364,'Window',num(s.U,1))]},
 move(s,id,x,y,W){const [a,b,d]={f:[20,90,1],o:[-20,15,1],U:[.6,5.8,.1]}[id];return {...s,[id]:clamp(snap(rail(a,b,W).of(x),d),a,b)}},
 says(s){const f=this.facts(s);return `Compare two temperatures: the glass has ${num(f.Ts,1)} °C, the dew point is ${num(f.Td,1)} °C. ${f.wet?'The glass is colder, so water drips. Bring in fresh air, or choose a better window.':'The glass is warmer, so it stays dry.'}`},
 goals:[{text:'Keep a single pane (5.5 or more) dry at −5 °C.',done(s){return s.U>=5.5&&s.o===-5&&!paneLab.facts(s).wet}},{text:'Make even a good window (1.1 or less) wet.',done(s){return s.U<=1.1&&paneLab.facts(s).wet}}],
};

const coolLab={
 title:'Inside an air conditioner',hint:'Drag the temperature behind the cooler. Then drag the reheating.',height:()=>400,start:{a:24,b:24},demo:u=>({a:snap(mix(28,6,wave(u)),.5),b:28}),
 facts({a,b}){const w1=om(.6*pg(30)),w2=Math.min(w1,full(a)),B=Math.max(a,b);return {w1,w2,B,water:w1-w2,q:heat(30,w1)-heat(a,w2),dry:heat(30,w1)-heat(a,w1),re:heat(B,w2)-heat(a,w2),phi:pv(w2)/pg(B),Td:dew(.6*pg(30))}},
 draw(s,W){const g=chart(W,226,186,0,38,24,[10,20,30],[8,16,24]),f=this.facts(s),D=Math.max(s.a,Math.min(30,f.Td)),b=range(D,s.a,20).map(T=>g.P(T,full(T)));return g.svg+line(...g.P(30,f.w1),...g.P(D,f.w1),BLUE,4)+(s.a<f.Td?pathOf(b,BLUE,4):'')+line(...g.P(s.a,f.w2),...g.P(f.B,f.w2),WARM,4)+spot(...g.P(30,f.w1),INK)+text(g.X(0)+14,66,`water ${num(f.water,1)} g/kg`,'start',BLUE)+text(g.X(0)+14,90,`end: ${num(100*f.phi,0)}%`,'start',WARM)+bar(W,308,'Heat to take out',f.q/70,BLUE,`${num(f.q,0)} kJ/kg`)+bar(W,356,'Heat to add again',f.re/70,WARM,`${num(f.re,0)} kJ/kg`)},
 grips(s,W){const g=chart(W,226,186,0,38,24,[],[]),f=this.facts(s),[x,y]=g.P(s.a,f.w2),[X]=g.P(f.B,f.w2);return [grip('a',x,y,'Behind the cooler',num(s.a,1)+' °C'),grip('b',Math.max(X,x+26),y,'After reheating',num(f.B,1)+' °C')]},
 move(s,id,x,y,W){const T=snap(chart(W,226,186,0,38,24,[],[]).ix(x),.5);return id==='a'?{a:clamp(T,3,29),b:Math.max(s.b,clamp(T,3,29))}:{...s,b:clamp(T,s.a,32)}},
 says(s){const f=this.facts(s);return s.a>f.Td?`The air is still warmer than its dew point (${num(f.Td,0)} °C). It gets cooler, but no water leaves, and it feels damp.`:`Below ${num(f.Td,0)} °C, water drips off. Of the ${num(f.q,0)} kJ, ${num(f.water*2.5,0)} belong to the water alone. After reheating, the air has ${num(f.B,1)} °C and ${num(100*f.phi,0)}%.`},
 goals:[{text:'Deliver air of 20 °C with 50%.',done(s){const f=coolLab.facts(s);return f.B===20&&Math.abs(f.phi-.5)<.02}},{text:'Use more than 60 kJ/kg of heat in both steps together, and end at 24 °C or more.',done(s){const f=coolLab.facts(s);return f.B>=24&&f.q+f.re>60}}],
};

const matLab={
 title:'Cooling with nothing but water',hint:'Drag the outside air. It then blows through a wet mat.',height:()=>400,start:{T:36,w:14},demo:u=>({T:38,w:snap(mix(4,30,wave(u)),.5)}),
 facts({T,w}){const t=wetBulb(T,w),e=.85,T2=T-e*(T-t),w2=w+e*(full(t)-w);return {t,T2,w2,d:T-T2,phi:pv(w)/pg(T),phi2:pv(w2)/pg(T2)}},
 draw(s,W){const g=chart(W,226,186,10,45,32,[20,30,40],[10,20,30]),f=this.facts(s);return g.svg+line(...g.P(s.T,s.w),...g.P(f.t,full(f.t)),BLUE,1.4,dash)+arrow(...g.P(s.T,s.w),...g.P(f.T2,f.w2),BLUE,4)+text(g.X(10)+14,66,`out: ${num(f.T2,0)} °C, ${num(100*f.phi2,0)}%`,'start',BLUE)+text(g.X(10)+14,90,`limit ${num(f.t,0)} °C`,'start')+bar(W,308,'Relative humidity outside',f.phi,MUTED,num(100*f.phi,0)+'%')+bar(W,356,'Cooler by',f.d/22,BLUE,num(f.d,0)+' K')},
 grips(s,W){const g=chart(W,226,186,10,45,32,[],[]);return [grip('p',...g.P(s.T,s.w),'Outside air',`${num(s.T,1)} °C, ${num(s.w,1)} g/kg`)]},
 move(s,id,x,y,W){const g=chart(W,226,186,10,45,32,[],[]),T=clamp(snap(g.ix(x),.5),16,45);return {T,w:clamp(snap(g.iy(y),.5),2,Math.floor(2*Math.min(32,full(T)))/2)}},
 says(s){const f=this.facts(s);return `The water needs heat to evaporate, and the air pays for it. So the air moves up to the left, with almost constant h, towards the wet-bulb temperature of ${num(f.t,0)} °C. ${f.d>12?'In a dry climate, this is excellent cooling for a little fan power.':f.d<4?'In moist air, this hardly helps. It only makes the room damp.':''} (85% of the way)`},
 goals:[{text:'Find a climate where the air gets 15 K cooler.',done(s){return matLab.facts(s).d>=15}},{text:'Find hot air (35 °C or more) that gets less than 4 K cooler.',done(s){return s.T>=35&&matLab.facts(s).d<4}}],
};

const pressLab={
 title:'Water in compressed air',hint:'Press moist air. Then cool it.',height:()=>400,start:{p:120,T:30},demo:u=>({p:snap(mix(100,1000,wave(u)),10),T:25}),
 // Inlet: 25 °C, 60%, 100 kPa
 facts({p,T}){const y=.6*pg(25)/100,w1=622*y/(1-y),most=pg(T)<p*.98?om(pg(T),p):Infinity,w2=Math.min(w1,most);return {y,w1,most,w2,drip:w1-w2,Td:dew(y*p)}},
 draw(s,W){const f=this.facts(s),h=170,k=Math.max(18,h*(.1+.9*100/s.p)),y=196;let o=rect(28,196-h,110,h,MUTED,.06)+rect(28,y-k,110,k,BLUE,.12)+rect(28,y-k-8,110,8,INK,.8);for(let i=0;i<18;i++)o+=ball(36+rnd(i,7)*94,y-4-rnd(i,8)*(k-8),2.6,i/18<f.drip/f.w1?MUTED:BLUE,i/18<f.drip/f.w1?.15:.9);if(f.drip>0)o+=rect(28,y-2-14*f.drip/f.w1,110,2+14*f.drip/f.w1,BLUE,.8);
  return o+text(W-14,60,`${num(s.p,0)} kPa`,'end')+text(W-14,88,`dew point ${num(f.Td,0)} °C`,'end',BLUE)+text(W-14,116,`water out: ${num(f.drip,1)} g/kg`,'end',WARM)+bar(W,238,'Water still in the air',f.w2/f.w1,BLUE,`${num(f.w2,1)} of ${num(f.w1,1)} g/kg`)+rail(100,1200,W).draw(306,'Pressure',num(s.p,0)+' kPa','100','1200 kPa')+rail(5,60,W).draw(372,'Cooled to',num(s.T,0)+' °C','5','60 °C')},
 grips(s,W){return [grip('p',rail(100,1200,W).at(s.p),306,'Pressure',num(s.p,0)+' kPa'),grip('T',rail(5,60,W).at(s.T),372,'Cooled to',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(100,1200,W).of(x),10),100,1200)}:{...s,T:clamp(snap(rail(5,60,W).of(x),1),5,60)}},
 says(s){const f=this.facts(s);return `Pressing raises the pressure of the vapour to ${num(f.y*s.p,1)} kPa. The limit at ${num(s.T,0)} °C stays ${num(pg(s.T),1)} kPa. ${f.drip>0?`So ${num(100*f.drip/f.w1,0)}% of the water must leave. Without a separator, it rusts the pipes.`:'So nothing drips yet.'}`},
 goals:[{text:'Find the pressure at which the first water drips at 25 °C.',done(s){return s.T===25&&s.p>=160&&s.p<=180}},{text:'Remove 90% of the water.',done(s){const f=pressLab.facts(s);return f.drip/f.w1>=.9}}],
};

const hallLab={
 title:'One flow of air for heat and breath',hint:'Fill the hall with people. Choose how cold the air comes in.',height:()=>400,start:{n:40,T:16},demo:u=>({n:snap(mix(0,100,wave(u)),2),T:14}),
 // Room 24 °C, 50%. Lamps 5 kW; each person 75 W sensible and 55 W latent
 facts({n:k,T}){const S=5+.075*k,L=.055*k,m=S/(1.02*(24-T)),w=om(.5*pg(24)),d=L/2.5/m;return {S,L,m,w,d,ws:w-d,shf:S/(S+L)}},
 draw(s,W){const g=chart(W,226,186,5,30,16,[10,20,30],[4,8,12,16]),f=this.facts(s);return g.svg+arrow(...g.P(s.T,f.ws),...g.P(24,f.w),WARM,4)+spot(...g.P(24,f.w),WARM)+text(g.X(5)+12,62,`factor ${num(f.shf,2)}`,'start',WARM)+text(g.X(5)+12,86,`in: ${num(f.ws,1)} g/kg`,'start',BLUE)+bar(W,308,'Flow of air',f.m/4,BLUE,num(f.m,1)+' kg/s')+rail(0,100,W).draw(372,'People',num(s.n,0),'0','100')},
 grips(s,W){const g=chart(W,226,186,5,30,16,[],[]),f=this.facts(s);return [grip('T',...g.P(s.T,f.ws),'Supply air',num(s.T,1)+' °C'),grip('n',rail(0,100,W).at(s.n),372,'People',num(s.n,0))]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(chart(W,226,186,5,30,16,[],[]).ix(x),.5),9,21)}:{...s,n:clamp(snap(rail(0,100,W).of(x),2),0,100)}},
 says(s){const f=this.facts(s);return `Lamps and people give ${num(f.S,1)} kW of heat and ${num(f.L,1)} kW in vapour. The heat sets the flow: ${num(f.m,2)} kg/s. The vapour then sets how dry the air must be: ${num(f.d,1)} g/kg below the room. ${s.T<13?'Little air is enough, but it feels like a cold draught.':''}`},
 goals:[{text:'Cool the full hall (100 people) with 1 kg/s or less.',done(s){return s.n===100&&hallLab.facts(s).m<=1}},{text:'With a flow of 2 kg/s, bring the air in at 18 °C or warmer.',done(s){return s.T>=18&&Math.abs(hallLab.facts(s).m-2)<.08}}],
};

const passLab={
 title:'Air that slips through the cooler',hint:'Drag the temperature of the tubes. Add rows of tubes.',height:()=>400,start:{t:12,n:2},demo:u=>({t:8,n:Math.round(mix(1,8,wave(u)))}),
 facts({t,n:k}){const b=.6**k,w=full(t);return {b,T:t+b*(30-t),w:w+b*(16-w)}},
 draw(s,W){const g=chart(W,226,186,0,36,20,[10,20,30],[5,10,15,20]),f=this.facts(s);let o='';for(let i=1;i<=s.n;i++){const b=.6**i;o+=spot(...g.P(s.t+b*(30-s.t),full(s.t)+b*(16-full(s.t))),i===s.n?WARM:MUTED,i===s.n?6:3.4)}return g.svg+line(...g.P(30,16),...g.P(s.t,full(s.t)),BLUE,2.4)+o+spot(...g.P(30,16),INK)+text(g.X(0)+14,62,`out ${num(f.T,1)} °C`,'start',WARM)+text(g.X(0)+14,86,`${num(f.w,1)} g/kg`,'start',WARM)+bar(W,304,'Air that slips past',f.b,MUTED,num(100*f.b,0)+'%')+rail(1,8,W).draw(368,'Rows of tubes',num(s.n,0),'1','8')},
 grips(s,W){const g=chart(W,226,186,0,36,20,[],[]);return [grip('t',...g.P(s.t,full(s.t)),'Tubes',num(s.t,1)+' °C'),grip('n',rail(1,8,W).at(s.n),368,'Rows',num(s.n,0))]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(chart(W,226,186,0,36,20,[],[]).ix(x),.5),2,20)}:{...s,n:clamp(Math.round(rail(1,8,W).of(x)),1,8)}},
 says(s){const f=this.facts(s);return `Each row lets 60% of the difference pass, so ${num(s.n,0)} rows leave 0.6 to the power ${num(s.n,0)} = ${num(f.b,3)}. The air ends ${num(100*(1-f.b),0)}% of the way to the state at the tubes. ${full(s.t)>16?'These tubes are warmer than the dew point. In truth, no water would move.':''}`},
 goals:[{text:'Let less than 5% of the air slip past.',done(s){return passLab.facts(s).b<.05}},{text:'With 3 rows or fewer, dry the air to 9 g/kg.',done(s){return s.n<=3&&passLab.facts(s).w<=9}}],
};

const lakeLab={
 title:'Which way does the air move?',hint:'Drag the temperature of the water along the border.',height:()=>330,start:{t:22},demo:u=>({t:snap(mix(4,33,wave(u)),.5)}),
 facts({t}){const w=full(t),T=30+.6*(t-30),e=10+.6*(w-10);return {w,T,e,Td:dew(pv(10)),dw:w-10,dT:t-30,dh:heat(t,w)-heat(30,10)}},
 draw(s,W){const g=chart(W,236,196,0,40,34,[10,20,30,40],[10,20,30]),f=this.facts(s);return g.svg+line(...g.P(30,10),...g.P(s.t,f.w),BLUE,1.4,dash)+arrow(...g.P(30,10),...g.P(f.T,f.e),WARM,4)+spot(...g.P(30,10),INK)+text(g.X(0)+14,60,f.dT<0?'colder':f.dT>0?'warmer':'same T','start',WARM)+text(g.X(0)+14,84,f.dw<-.35?'drier':f.dw>.35?'moister':'same water','start',BLUE)+text(g.X(0)+14,108,f.dh<0?'air loses energy':'air gains energy','start')},
 grips(s,W){return [grip('t',...chart(W,236,196,0,40,34,[],[]).P(s.t,full(s.t)),'Water',num(s.t,1)+' °C')]},
 move(s,id,x,y,W){return {t:clamp(snap(chart(W,236,196,0,40,34,[],[]).ix(x),.5),2,33.5)}},
 says(s){const f=this.facts(s);return `The film of air on the water is full at ${num(s.t,1)} °C. So the air (30 °C, 10 g/kg) moves straight towards this point. ${f.dw<-.35?'The water is colder than the dew point of 14 °C. Cold water dries the air!':Math.abs(f.dw)<=.35?'This is the dew point. Only the temperature changes.':f.dT<0?(f.dh>0?'The air gets colder, but the vapour brings more energy than the cooling takes. The water cools down.':'The air gets colder and moister, and it loses energy to the water.'):'A cooling tower with hot water works like this.'}`},
 goals:[{text:'Dry the air with water.',done(s){return lakeLab.facts(s).dw<-.35}},{text:'Cool the air without changing its water.',done(s){return Math.abs(lakeLab.facts(s).dw)<=.35}},{text:'Find where neither side gains energy (the wet bulb).',done(s){return Math.abs(lakeLab.facts(s).dh)<1.3}}],
};

const cloudLab={
 title:'At which height does the cloud begin?',hint:'Drag the temperature and the dew point at the ground.',height:()=>360,start:{T:28,d:16},demo:u=>({T:28,d:snap(mix(4,26,wave(u)),1)}),
 facts:({T,d})=>{const z=(T-d)/8;return {z,Tz:T-9.8*z}},
 draw(s,W){const g=axes(W,306,266,-25,36,0,4,[-20,0,20],[1,2,3,4],'T in °C','km'),f=this.facts(s),z=Math.min(4,f.z);let o='';if(z<4){const y=g.Y(z);for(let i=0;i<7;i++)o+=`<circle cx="${n(W*.68+(i-3)*17)}" cy="${n(y-13-8*rnd(i,9))}" r="${n(12+7*rnd(i,10))}" fill="${MUTED}" fill-opacity=".28"/>`}
  return g.svg+o+line(g.X(s.T),g.Y(0),g.X(s.T-9.8*z),g.Y(z),WARM,3.4)+line(g.X(s.d),g.Y(0),g.X(s.d-1.8*z),g.Y(z),BLUE,3.4)+line(g.X(s.T-9.8*z),g.Y(z),g.X(s.T-9.8*z-5*(4-z)),g.Y(4),INK,3.4)+line(g.X(-25),g.Y(z),g.X(36),g.Y(z),MUTED,1,dash)+text(W-14,60,f.z<4?`${num(1000*f.z,0)} m`:'above 4 km','end',WARM)},
 grips(s,W){const g=axes(W,306,266,-25,36,0,4,[],[],'','');return [grip('T',g.X(s.T),g.Y(0),'Air',num(s.T,0)+' °C'),grip('d',g.X(s.d),g.Y(0)-(s.T-s.d<4?22:0),'Dew point',num(s.d,0)+' °C')]},
 move(s,id,x,y,W){const v=snap(axes(W,306,266,-25,36,0,4,[],[],'','').ix(x),1);return id==='T'?{...s,T:clamp(v,Math.max(5,s.d),35)}:{...s,d:clamp(v,-5,s.T)}},
 says(s){const f=this.facts(s);return f.z===0?'The air is full at the ground. The cloud lies on the street: fog.':`The air cools by 9.8 K per km, its dew point by 1.8 K. They meet after (${num(s.T,0)} − ${num(s.d,0)})/8 = ${num(f.z,1)} km. Above, water condenses and gives off heat. So the air cools by only about 5 K per km and keeps on rising.`},
 goals:[{text:'Bring the cloud down to 500 m.',done(s){return cloudLab.facts(s).z===.5}},{text:'Put the cloud on the ground.',done(s){return s.T===s.d}},{text:'Make a clear sky up to 3 km.',done(s){return cloudLab.facts(s).z>=3}}],
};

const fogLab={
 title:'Why you see your breath',hint:'Drag the outside temperature. Then drag the mixture along the line.',height:()=>390,start:{o:20,m:50},demo:u=>({o:snap(mix(25,-5,wave(u)),1),m:35}),
 // Breath: 34 °C, 30 g/kg. Outside: 80%
 facts({o,m}){const w0=om(.8*pg(o)),at=k=>({T:o+k*(34-o),w:w0+k*(30-w0)}),x=k=>{const q=at(k);return q.w-full(q.T)},M=at(m/100);let best=-9;for(let k=0;k<=1;k+=.02)best=Math.max(best,x(k));return {w0,M,over:x(m/100),best,phi:pv(M.w)/pg(M.T)}},
 draw(s,W){const g=chart(W,226,186,-10,38,36,[0,10,20,30],[10,20,30]),f=this.facts(s),L=range(0,1,60).map(k=>[s.o+k*(34-s.o),f.w0+k*(30-f.w0)]),U=L.filter(q=>q[1]>full(q[0]));return g.svg+(U.length>1?area([...U,...U.slice().reverse().map(q=>[q[0],full(q[0])])].map(q=>g.P(...q)),BLUE,.4):'')+line(...g.P(s.o,f.w0),...g.P(34,30),WARM,3)+spot(...g.P(34,30),WARM)+text(g.X(-10)+14,62,f.best>0?'you see it':'invisible','start',f.best>0?BLUE:MUTED)+text(g.X(-10)+14,86,`mixture ${num(100*f.phi,0)}%`,'start',WARM)+rail(-10,30,W).draw(338,'Outside, 80% humid',num(s.o,0)+' °C','−10','30 °C')},
 grips(s,W){const g=chart(W,226,186,-10,38,36,[],[]),f=this.facts(s);return [grip('m',...g.P(f.M.T,f.M.w),'Share of breath',num(s.m,0)+'%'),grip('o',rail(-10,30,W).at(s.o),338,'Outside',num(s.o,0)+' °C')]},
 move(s,id,x,y,W){if(id==='o')return {...s,o:clamp(snap(rail(-10,30,W).of(x),1),-10,30)};const T=chart(W,226,186,-10,38,36,[],[]).ix(x);return {...s,m:clamp(snap(100*(T-s.o)/(34-s.o),2),2,98)}},
 says(s){const f=this.facts(s);return f.best>0?`Both airs are below 100%. But the border is curved, and the straight line crosses it. ${f.over>0?`This mixture has ${num(f.over,1)} g/kg too much. It hangs in the air as tiny drops.`:'Move the mixture into the blue area.'}`:'The line stays below the border. The mixture never becomes full, so your breath is invisible.'},
 goals:[{text:'Find the warmest weather in which you just see your breath.',done(s){const b=fogLab.facts(s).best;return b>0&&fogLab.facts({...s,o:s.o+1}).best<=0}},{text:'Make a mixture with 3 g/kg too much water.',done(s){return fogLab.facts(s).over>=3}}],
};

const sortLab={
 title:'The price of sorting molecules',hint:'Drag the share of CO₂. Then make the plant worse or better.',height:()=>390,start:{y:-1,e:50},demo:u=>({y:snap(mix(-.4,-3.4,wave(u)),.05),e:20}),
 // 300 K. Burning coal for 1 kg of CO2 gives about 10.6 MJ of heat and 4.2 MJ of electric energy
 facts({y,e}){const Y=10**y,w=8.314*300/44*Math.log(1/Y);return {Y,w,real:w*100/e,part:w*100/e/4200}},
 draw(s,W){const f=this.facts(s),k=Math.round(f.Y*240);let o='';for(let i=0;i<240;i++){const c=(i*97)%240<Math.max(1,k);o+=`<circle cx="${n(26+(i%24)*(W-52)/23)}" cy="${26+Math.floor(i/24)*10}" r="${c?4:2.4}" fill="${c?WARM:BLUE}" fill-opacity="${c?1:.35}"/>`}return o+bar(W,164,'Least work for 1 kg of CO₂',f.w/500,BLUE,num(f.w,0)+' kJ')+bar(W,212,'Share of the power of its coal',f.part,WARM,num(100*f.part,0)+'%')+rail(-3.4,-.3,W).draw(290,'CO₂ in the gas',f.Y<.01?num(100*f.Y,2)+'%':num(100*f.Y,0)+'%','air','half')+rail(5,100,W).draw(360,'Quality of the plant',num(s.e,0)+'%','5%','ideal')},
 grips(s,W){return [grip('y',rail(-3.4,-.3,W).at(s.y),290,'CO₂',num(100*10**s.y,2)+'%'),grip('e',rail(5,100,W).at(s.e),360,'Quality',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='y'?{...s,y:clamp(snap(rail(-3.4,-.3,W).of(x),.05),-3.4,-.3)}:{...s,e:clamp(snap(rail(5,100,W).of(x),1),5,100)}},
 says(s){const f=this.facts(s);return `w = R·T·ln(1/y): ${num(f.w,0)} kJ/kg. The gas from the air is 300 times as thin as in a chimney, but the least work is only about 4 times as large, because of the logarithm. ${f.part>1?'This plant needs more than the coal gave. Better not burn it.':s.y<-3?'Real plants for air reach 5 to 10%.':'Real plants at a chimney reach about 25%.'}`},
 goals:[{text:'Find a plant that needs more than burning the coal gave.',done(s){return sortLab.facts(s).part>1}},{text:'Bring the real work below 10%, with 12% of CO₂ or less.',done(s){const f=sortLab.facts(s);return f.Y<=.121&&f.part<.1&&s.e<=40}}],
};
export const moistLabs={'wet-share':shareLab,'wet-chart':chartLab,'wet-room':roomLab,'wet-pane':paneLab,'wet-cool':coolLab,'wet-mat':matLab,'wet-press':pressLab,'wet-hall':hallLab,'wet-pass':passLab,'wet-lake':lakeLab,'wet-cloud':cloudLab,'wet-fog':fogLab,'wet-sort':sortLab};
