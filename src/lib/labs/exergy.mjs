// Figures to play with for exergy. T0 is the temperature of the surroundings. Air: cp = 1.005, R = 0.287 kJ/(kg·K). Water: c = 4.18.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
// One full bar cut into named parts
const parts=(W,y,h,list,max)=>{let x=20,o=rect(20,y,W-40,h,MUTED,.12);for(const [v,c,op] of list){const w=Math.max(0,v)/max*(W-40);o+=rect(x,y,w,h,c,op);x+=w}return o};

const gradeLab={
 title:'What is this heat worth?',hint:'Drag the temperature of the heat. Drag the temperature outside.',height:()=>330,start:{T:400,o:300},demo:u=>({T:snap(mix(310,1500,wave(u)),10),o:300}),
 facts:({T,o})=>({x:100*(1-o/T)}),
 draw(s,W){const f=this.facts(s);return text(20,40,'100 kJ of heat','start')+parts(W,52,54,[[f.x,WARM,.95],[100-f.x,BLUE,.3]],100)+text(20,132,`can become work: ${num(f.x,0)} kJ`,'start',WARM)+text(20,158,`must go outside: ${num(100-f.x,0)} kJ`,'start',BLUE)+rail(300,1500,W).draw(218,'Temperature of the heat',num(s.T,0)+' K','300','1500 K')+rail(250,320,W).draw(288,'Temperature outside',num(s.o,0)+' K','250','320 K')},
 grips(s,W){return [grip('T',rail(300,1500,W).at(s.T),218,'Heat',num(s.T,0)+' K'),grip('o',rail(250,320,W).at(s.o),288,'Outside',num(s.o,0)+' K')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(300,1500,W).of(x),10),320,1500)}:{...s,o:clamp(snap(rail(250,320,W).of(x),1),250,320)}},
 says(s){const f=this.facts(s);return `The amount is always 100 kJ. Its worth is 1 − ${num(s.o,0)}/${num(s.T,0)} = ${num(f.x,0)}%. ${s.T<350?'Lukewarm heat is nearly worthless.':s.T>1200?'Very hot heat is almost as good as electric energy.':'The hotter the source, the more of it can become work.'}`},
 goals:[{text:'Find heat that is worth exactly half.',done(s){return Math.abs(gradeLab.facts(s).x-50)<=1}},{text:'Raise the worth above 30% with heat of 400 K.',done(s){return s.T===400&&gradeLab.facts(s).x>=30}}],
};

const fallLab={
 title:'Heat falls, and work is lost',hint:'Drag the hot and the cold body.',height:()=>400,start:{a:1000,b:500},demo:u=>({a:1000,b:snap(mix(950,320,wave(u)),10)}),
 facts:({a,b})=>({x1:1000*(1-300/a),x2:1000*(1-300/b),s:1000/b-1000/a}),
 draw(s,W){
  const f=this.facts(s),Y=T=>230-(T-300)/900*190,x=70;let o='';for(const T of [300,600,900,1200])o+=line(x-26,Y(T),W-20,Y(T),MUTED,.7)+text(x-30,Y(T)+5,num(T,0),'end',MUTED);
  return o+text(x+10,250,'outside: 300 K','start',MUTED)+rect(x,Y(s.a)-8,70,16,WARM,.9)+rect(W-90,Y(s.b)-8,70,16,tint((s.b-300)/900),.9)+arrow(x+76,Y(s.a),W-96,Y(s.b),INK,3)+text(W/2+10,Math.min(Y(s.a),Y(s.b))-14>30?Math.min(Y(s.a),Y(s.b))-14:30,'1000 kJ','middle')+bar(W,290,'Exergy before',f.x1/1000,WARM,num(f.x1,0)+' kJ')+bar(W,336,'Exergy after',f.x2/1000,BLUE,num(f.x2,0)+' kJ')+text(20,378,`destroyed: ${num(f.x1-f.x2,0)} kJ`,'start');
 },
 grips(s,W){const Y=T=>230-(T-300)/900*190;return [grip('a',105,Y(s.a),'Hot body',num(s.a,0)+' K'),grip('b',W-55,Y(s.b),'Cold body',num(s.b,0)+' K')]},
 move(s,id,x,y){const T=snap(300+(230-y)/190*900,10);return id==='a'?{...s,a:clamp(T,s.b,1200)}:{...s,b:clamp(T,300,s.a)}},
 says(s){const f=this.facts(s);return s.a===s.b?'No gap, no loss. But then the heat has no reason to flow.':`All 1000 kJ arrive. Still, ${num(f.x1-f.x2,0)} kJ of possible work are gone. The entropy says the same: 300 K × ${num(f.s,3)} kJ/K = ${num(300*f.s,0)} kJ.${s.b===300?' At 300 K, nothing is left.':''}`},
 goals:[{text:'Destroy exactly 500 kJ.',done(s){const f=fallLab.facts(s);return Math.abs(f.x1-f.x2-500)<9}},{text:'Keep a gap of 200 K or more and destroy less than 80 kJ.',done(s){const f=fallLab.facts(s);return s.a-s.b>=200&&f.x1-f.x2<80}}],
};

const WAYS=[['Electric heater',1],['Gas boiler',.95],['Heat pump, COP 4',4],['Waste heat of 40 °C',0]];
const houseLab={
 title:'Four ways to warm a room',hint:'Choose the source. Change the weather.',height:()=>370,start:{w:0,o:273},demo:u=>({w:Math.min(3,Math.floor(4*u)),o:273}),
 // 10 kW of heat at 293 K are needed. The fourth way pays with heat of 313 K.
 facts({w,o}){const need=10*(1-o/293),pay=w<3?10/WAYS[w][1]:10*(1-o/313);return {need,pay,e:need/pay}},
 draw(s,W){
  const f=this.facts(s),x=W*.56;return area([[x,96],[x+W*.19,46],[x+W*.38,96]],MUTED,.3,INK)+rect(x+W*.04,96,W*.3,64,WARM,.35)+text(x+W*.19,134,'20 °C','middle')+text(x-8,60,`${num(s.o-273,0)} °C`,'end',BLUE)+text(20,100,'need: 10 kW','start')+text(20,122,'of heat','start')+bar(W,190,'Exergy that you pay',f.pay/11,INK,num(f.pay,2)+' kW')+bar(W,238,'Exergy that the room needs',f.need/11,WARM,num(f.need,2)+' kW')+rail(0,3,W).draw(296,'Source',WAYS[s.w][0],'','')+rail(253,290,W).draw(352,'Outside',num(s.o-273,0)+' °C','','');
 },
 grips(s,W){return [grip('w',rail(0,3,W).at(s.w),296,'Source',WAYS[s.w][0]),grip('o',rail(253,290,W).at(s.o),352,'Outside',num(s.o-273,0)+' °C')]},
 move(s,id,x,y,W){return id==='w'?{...s,w:clamp(Math.round(rail(0,3,W).of(x)),0,3)}:{...s,o:clamp(snap(rail(253,290,W).of(x),1),253,290)}},
 says(s){const f=this.facts(s);return `Second-law efficiency: ${num(100*f.e,0)}%. ${['All electric energy becomes heat, so 100% by the first law. But it could do much more.','The flame of 2000 °C warms a room of 20 °C. The quality is wasted.','The pump lifts free heat from outside. (Here, its COP stays 4 in any weather.)','The quality of the source fits the need. Very little is wasted.'][s.w]}`},
 goals:[{text:'Find a source with more than 55%.',done(s){return houseLab.facts(s).e>.55}},{text:'Show that even an electric heater can reach 12%, if it is cold enough.',done(s){return s.w===0&&houseLab.facts(s).e>=.12}}],
};

const sliceLab={
 title:'Cut the heat into slices',hint:'Drag the start temperature. Add slices.',height:()=>390,start:{T:360,k:3},demo:u=>({T:360,k:Math.round(mix(1,20,wave(u)))}),
 // 1 kg of water, T0 = 290 K
 facts({T,k}){const a=4.18*(T-290-290*Math.log(T/290)),d=(T-290)/k;let s=0;for(let i=0;i<k;i++)s+=4.18*d*(1-290/(T-i*d));return {q:4.18*(T-290),a,s}},
 draw(s,W){
  const g=axes(W,236,186,0,1.05,280,380,[0,.5,1],[290,320,350,380],'entropy it can give off, kJ/(kg·K)','T in K'),f=this.facts(s),S=T=>4.18*Math.log(T/290),d=(s.T-290)/s.k;let o='';
  for(let i=0;i<s.k;i++){const a=s.T-i*d,b=a-d;o+=area([[g.X(S(b)),g.Y(290)],[g.X(S(b)),g.Y(a)],[g.X(S(a)),g.Y(a)],[g.X(S(a)),g.Y(290)]],WARM,.22,'none')}
  return g.svg+o+line(g.X(0),g.Y(290),g.X(1.05),g.Y(290),BLUE,2.4)+pathOf(range(290,s.T,40).map(T=>[g.X(S(T)),g.Y(T)]),WARM,3)+text(14,304,`slices: ${num(f.s,1)}`,'start',MUTED)+text(W-14,304,`exact: ${num(f.a,1)} of ${num(f.q,0)} kJ`,'end',WARM)+rail(1,20,W).draw(356,'Slices',num(s.k,0),'1','20');
 },
 grips(s,W){const g=axes(W,236,186,0,1.05,280,380,[],[],'','');return [grip('T',g.X(4.18*Math.log(s.T/290)),g.Y(s.T),'Water',num(s.T,0)+' K'),grip('k',rail(1,20,W).at(s.k),356,'Slices',num(s.k,0)+' slices')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(1,20,W).of(x)),1,20)}:{...s,T:clamp(snap(axes(W,236,186,0,1.05,280,380,[],[],'','').iy(y),1),295,372)}},
 says(s){const f=this.facts(s);return `The water cools while it gives heat, so each slice is worth less than the one before. ${s.k<4?'A few slices count too much, because each one uses its hottest temperature.':''} The exact sum is the area above the blue line: ${num(100*f.a/f.q,0)}% of the energy. Heat that stays at ${num(s.T,0)} K would be worth ${num(100*(1-290/s.T),0)}%, about twice as much.`},
 goals:[{text:'Bring the slices within 6% of the exact value.',done(s){const f=sliceLab.facts(s);return s.T>=330&&f.s/f.a<1.06}},{text:'Find water that holds 21 kJ of exergy per kilogram.',done(s){return Math.abs(sliceLab.facts(s).a-21)<.6}}],
};

const tankLab={
 title:'Full, empty, and nothing in between',hint:'Drag the pressure in the tank, also below that of the air.',height:()=>390,start:{r:2},demo:u=>({r:snap(mix(4,0,wave(u)),.05)}),
 // 1 m³ of air at the outside temperature, p0 = 100 kPa. Exergy = p0 V (r ln r − r + 1)
 facts:({r})=>({w:100*((r>0?r*Math.log(r):0)-r+1),iso:100*(r>0?r*Math.log(r):0),air:100*(r-1)}),
 draw(s,W){
  const g=axes(W,330,170,0,4,0,270,[0,1,2,3,4],[0,100,200],'pressure in bar','kJ per m³'),f=this.facts(s),q=clamp(s.r/4,0,1);let o='';for(let i=0;i<70;i++){const v=Math.sin(i*12.9898+4)*43758.5,u=v-Math.floor(v),a=Math.sin(i*78.233+2)*23421.6,b=a-Math.floor(a);if(i/70<q)o+=`<circle cx="${n(34+u*(W*.42-28))}" cy="${n(38+b*62)}" r="2.6" fill="${BLUE}"/>`}
  return rect(26,30,W*.42,78,BLUE,.1)+line(26,30,26+W*.42,30,INK,3)+line(26,108,26+W*.42,108,INK,3)+line(26,30,26,108,INK,3)+line(26+W*.42,30,26+W*.42,108,INK,3)+o+(Math.abs(s.r-1)>.04?(s.r>1?arrow(30+W*.42,69,30+W*.42+24+14*s.r,69,WARM,4):arrow(30+W*.42+60,69,34+W*.42,69,WARM,4)):'')+text(W-14,132,`${num(f.w,1)} kJ`,'end',WARM)+g.svg+pathOf(range(0,4,80).map(r=>[g.X(r),g.Y(this.facts({r}).w)]),WARM,3);
 },
 grips(s,W){const g=axes(W,330,170,0,4,0,270,[],[],'','');return [grip('r',g.X(s.r),g.Y(this.facts(s).w),'Pressure',num(s.r,2)+' bar')]},
 move(s,id,x,y,W){return {...s,r:clamp(snap(axes(W,330,170,0,4,0,270,[],[],'','').ix(x),.05),0,4)}},
 says(s){const f=this.facts(s);return s.r===0?'An empty tank is worth 100 kJ per m³: the outside air can press a piston into it with 100 kPa.':s.r===1?'The same pressure and temperature as outside: the dead state. It is worth nothing.':s.r>1?`The gas could do ${num(f.iso,0)} kJ while it expands at constant temperature. But ${num(f.air,0)} kJ of it only push the outside air away. ${num(f.w,0)} kJ are left.`:`The pressure is lower than outside. Now the atmosphere does the work: ${num(f.w,0)} kJ.`},
 goals:[{text:'Find the tank that is worth nothing.',done:s=>s.r===1},{text:'Find a pressure above 1 bar with the same worth as an empty tank.',done(s){return s.r>1&&Math.abs(tankLab.facts(s).w-100)<4}}],
};

const coldLab={
 title:'Cold is worth something too',hint:'Drag the temperature of the heat to both sides of the surroundings.',height:()=>330,start:{T:400},demo:u=>({T:snap(mix(80,700,wave(u)),5)}),
 facts:({T})=>({x:Math.abs(1-300/T)}),
 draw(s,W){
  const g=axes(W,250,200,50,800,0,3,[100,300,500,700],[1,2,3],'temperature in K','work per kJ of heat'),f=this.facts(s);
  return g.svg+pathOf(range(75,300,60).map(T=>[g.X(T),g.Y(300/T-1)]),BLUE,3)+pathOf(range(300,800,30).map(T=>[g.X(T),g.Y(1-300/T)]),WARM,3)+line(g.X(300),g.Y(0),g.X(300),g.Y(3),MUTED,1.4,dash)+text(g.X(300)+6,g.Y(2.6),'outside','start',MUTED)+line(g.X(50),g.Y(1),g.X(800),g.Y(1),MUTED,.8,dash)+text(20,318,`1 kJ at ${num(s.T,0)} K: ${num(f.x,2)} kJ of work`,'start',s.T<300?BLUE:WARM);
 },
 grips(s,W){const g=axes(W,250,200,50,800,0,3,[],[],'','');return [grip('T',g.X(s.T),g.Y(this.facts(s).x),'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return {...s,T:clamp(snap(axes(W,250,200,50,800,0,3,[],[],'','').ix(x),5),75,800)}},
 says(s){const f=this.facts(s);return s.T===300?'As warm as outside: worth nothing.':s.T>300?'Hot heat: a part of it can become work. It never reaches 1, the dashed line.':`An ideal refrigerator needs ${num(f.x,2)} kJ to take out 1 kJ here. ${f.x>1?'So this cold is worth more than the same amount of electric energy.':'Below 150 K, the cold is worth more than the heat itself.'}`},
 goals:[{text:'Find cold that is worth twice its heat.',done(s){return s.T<300&&Math.abs(coldLab.facts(s).x-2)<=.16}},{text:'Find hot heat that is worth as much as cold at 200 K.',done(s){return s.T>300&&Math.abs(coldLab.facts(s).x-.5)<=.012}}],
};

const turbLab={
 title:'One turbine, two efficiencies',hint:'Drag the real outlet temperature. Drag the inlet temperature.',height:()=>400,start:{a:1100,d:90},demo:u=>({a:1100,d:snap(mix(100,50,wave(u)),1)}),
 // Pressure falls to 1/6, T0 = 300 K. d is the isentropic efficiency in percent.
 facts({a,d}){const S=a*6**(-2/7),T=a-(a-S)*d/100,ds=1.005*Math.log(T/a)+.287*Math.log(6),w=1.005*(a-T);return {S,T,ds,w,x:300*ds,e:100*w/(w+300*ds)}},
 draw(s,W){
  const f=this.facts(s),m=1.005*(s.a-f.S);return text(20,34,`ideal turbine: ${num(m,0)} kJ/kg, ends at ${num(f.S,0)} K`,'start',MUTED)+parts(W,46,30,[[f.w,WARM,.9],[f.x,INK,.7],[m-f.w-f.x,BLUE,.45]],m)+text(20,100,`work ${num(f.w,0)}`,'start',WARM)+text(20,122,`destroyed for good ${num(f.x,0)}`,'start')+text(20,144,`still in the warm gas ${num(Math.max(0,m-f.w-f.x),0)}`,'start',BLUE)+bar(W,180,'Isentropic efficiency',s.d/100,MUTED,num(s.d,0)+'%')+bar(W,226,'Second-law efficiency',f.e/100,WARM,num(f.e,0)+'%')+rail(50,100,W).draw(294,'Outlet of the real turbine',num(f.T,0)+' K','poor','ideal')+rail(400,1600,W).draw(364,'Inlet',num(s.a,0)+' K','400','1600 K');
 },
 grips(s,W){return [grip('d',rail(50,100,W).at(s.d),294,'Outlet',num(this.facts(s).T,0)+' K'),grip('a',rail(400,1600,W).at(s.a),364,'Inlet',num(s.a,0)+' K')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(50,100,W).of(x),1),50,100)}:{...s,a:clamp(snap(rail(400,1600,W).of(x),20),400,1600)}},
 says(s){const f=this.facts(s);return s.d===100?'The ideal turbine loses nothing. Both efficiencies are 100%.':`Destroyed: 300 K × ${num(f.ds,3)} = ${num(f.x,0)} kJ/kg. ${s.a>=700?'Friction in hot gas is not all lost: it leaves as heat that is still worth something. So the second value is higher.':'Now the gas leaves colder than the surroundings. Friction warms it towards the dead state, so all of it is lost, and more.'}`},
 goals:[{text:'Lift the second-law value 8 points above the isentropic one.',done(s){return turbLab.facts(s).e-s.d>=8}},{text:'Find an inlet where the second-law value is the lower one.',done(s){return s.d<100&&turbLab.facts(s).e<s.d-.5}}],
};

const exchLab={
 title:'The gap between the lines is the loss',hint:'Turn the cold stream around. Drag the size of the exchanger.',height:()=>444,start:{N:1,c:0},demo:u=>({N:snap(mix(.2,6,wave(u)),.1),c:u>.5?1:0}),
 // Both streams 1 kW/K. Hot inlet 500 K, cold inlet 300 K, T0 = 290 K. c = 1: opposite flow
 facts({N,c}){const e=c?N/(1+N):(1-Math.exp(-2*N))/2,q=200*e,h=500-q,k=300+q;return {q,h,k,loss:290*(Math.log(h/500)+Math.log(k/300))}},
 at({N,c},x){const f=exchLab.facts({N,c});if(c)return [500-f.q*x,f.k-f.q*x];const m=400,d=100*Math.exp(-2*N*x);return [m+d,m-d]},
 draw(s,W){
  const g=axes(W,216,166,0,1,280,520,[],[300,400,500],'along the exchanger','T in K'),f=this.facts(s),H=range(0,1,40).map(x=>[g.X(x),g.Y(this.at(s,x)[0])]),C=range(0,1,40).map(x=>[g.X(x),g.Y(this.at(s,x)[1])]);
  return g.svg+area([...H,...C.slice().reverse()],MUTED,.2,'none')+pathOf(H,WARM,3)+pathOf(C,BLUE,3)+arrow(H[18][0],H[18][1],H[23][0],H[23][1],WARM,4)+(s.c?arrow(C[23][0],C[23][1],C[18][0],C[18][1],BLUE,4):arrow(C[18][0],C[18][1],C[23][0],C[23][1],BLUE,4))+bar(W,290,'Heat that is handed over',f.q/200,WARM,num(f.q,0)+' of 200 kW')+text(20,330,`exergy destroyed: ${num(f.loss,1)} kW`,'start')+rail(.2,6,W).draw(374,'Size of the exchanger',num(s.N,1),'','')+rail(0,1,W).draw(430,'Cold stream',s.c?'opposite':'same direction','','');
 },
 grips(s,W){return [grip('N',rail(.2,6,W).at(s.N),374,'Size',num(s.N,1)),grip('c',rail(0,1,W).at(s.c),430,'Cold stream',s.c?'opposite direction':'same direction')]},
 move(s,id,x,y,W){return id==='N'?{...s,N:clamp(snap(rail(.2,6,W).of(x),.1),.2,6)}:{...s,c:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){const f=this.facts(s);return `${s.c?`The gap is ${num(500-f.k,0)} K everywhere. The cold stream can leave hotter than the hot one does.`:'In the same direction, both streams meet at 400 K at best. Half of the heat stays in the hot stream, however large the exchanger is.'} Loss per kW of heat: ${num(f.loss/f.q,3)} kW.`},
 goals:[{text:'Hand over more than 150 kW.',done(s){return exchLab.facts(s).q>150}},{text:'Destroy less than 12 kW and still hand over 150 kW or more.',done(s){const f=exchLab.facts(s);return f.q>=150&&f.loss<12}}],
};

const mixLab={
 title:'A lukewarm bath from hot and cold',hint:'Drag the hot water. The bath is always 40 °C.',height:()=>390,start:{h:60},demo:u=>({h:snap(mix(95,42,wave(u)),1)}),
 // 100 kg at 313 K from water of 283 K and hot water. T0 = 283 K
 facts({h}){const m=100*30/(h+273-283),x=T=>4.18*(T-283-283*Math.log(T/283)),a=m*x(h+273),b=100*x(313);return {m,a,b,q:4.18*3000}},
 draw(s,W){
  const f=this.facts(s),H=88,h1=H*f.m/100;return rect(24,36+H-h1,60,h1,WARM,.7)+rect(104,36+h1,60,H-h1,BLUE,.5)+rect(24,36,60,H,'none',0)+arrow(172,80,W*.68,80,INK,3)+rect(W-80,36,56,H,tint(.45),.6)+text(54,144,`${num(f.m,0)} kg`,'middle',WARM)+text(134,144,`${num(100-f.m,0)} kg`,'middle',BLUE)+text(W-52,144,'100 kg','middle')+bar(W,186,'Energy',f.q/13000,MUTED,`${num(f.q/1000,1)} MJ, always`)+bar(W,234,'Exergy of the hot water',f.a/1800,WARM,num(f.a,0)+' kJ')+bar(W,282,'Exergy of the bath',f.b/1800,BLUE,num(f.b,0)+' kJ')+rail(40,95,W).draw(346,'Hot water',num(s.h,0)+' °C','40','95 °C');
 },
 grips(s,W){return [grip('h',rail(40,95,W).at(s.h),346,'Hot water',num(s.h,0)+' °C')]},
 move(s,id,x,y,W){return {...s,h:clamp(snap(rail(40,95,W).of(x),1),40,95)}},
 says(s){const f=this.facts(s);return `The cold water has 10 °C, like the surroundings. Mixing destroys ${num(f.a-f.b,0)} kJ, or ${num(100*(1-f.b/f.a),0)}% of the exergy. ${s.h>70?'Heating water far above the need and mixing it down is a waste. A heat pump feels this at once.':s.h<=45?'Warm the water only as far as you need it.':''}`},
 goals:[{text:'Destroy less than a fifth of the exergy.',done(s){const f=mixLab.facts(s);return 1-f.b/f.a<.2}},{text:'Destroy more exergy than the bath holds at the end.',done(s){const f=mixLab.facts(s);return f.a-f.b>f.b}}],
};

const chainLab={
 title:'Where does the fuel go?',hint:'Drag the steam temperature, the turbine and the condenser.',height:()=>430,start:{m:520,e:85,c:308},demo:u=>({m:snap(mix(450,900,wave(u)),10),e:85,c:308}),
 // Model for 100 kJ of fuel exergy: burning −30, chimney −4, 90 kJ of heat go to the steam at the mean temperature m. T0 = 293 K
 facts({m,e,c}){const B=90*(1-293/m),w=e/100*90*(1-c/m),q=90-w,t=293*(q/c-90/m),k=q*(1-293/c);return {B,w,q,t,k,g:66-B}},
 draw(s,W){
  const f=this.facts(s),L=[['Burning',30,WARM,.95],['Chimney',4,MUTED,.8],['From flame to steam',f.g,WARM,.55],['Turbine',f.t,INK,.7],['Condenser',f.k,BLUE,.8],['Work',f.w,BLUE,.35]];let o='',y=34,left=100;
  for(const [a,v,c,p] of L){const w0=(W-40)*(left-v)/100;o+=text(20,y,a,'start',MUTED)+text(W-20,y,`${num(v,1)}`,'end')+rect(20,y+6,W-40,9,MUTED,.12)+rect(a==='Work'?20:20+w0,y+6,(W-40)*v/100,9,c,p);left-=v;y+=33}
  return o+rail(400,1000,W).draw(268,'Mean steam temperature',num(s.m,0)+' K','','')+rail(60,100,W).draw(324,'Turbine efficiency',num(s.e,0)+'%','','')+rail(296,350,W).draw(380,'Condenser',num(s.c-273,0)+' °C','23','77 °C');
 },
 grips(s,W){return [grip('m',rail(400,1000,W).at(s.m),268,'Steam',num(s.m,0)+' K'),grip('e',rail(60,100,W).at(s.e),324,'Turbine',num(s.e,0)+'%'),grip('c',rail(296,350,W).at(s.c),380,'Condenser',num(s.c-273,0)+' °C')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(rail(400,1000,W).of(x),10),400,1000)}:id==='e'?{...s,e:clamp(snap(rail(60,100,W).of(x),1),60,100)}:{...s,c:clamp(snap(rail(296,350,W).of(x),1),296,350)}},
 says(s){const f=this.facts(s);return `The numbers are exergy, from 100 kJ of fuel. The condenser gives off ${num(f.q,0)} kJ of energy, but only ${num(f.k,1)} kJ of exergy. The boiler side destroys ${num(30+f.g,0)} kJ. ${f.g>30?'Hotter steam helps most.':''} (A simple model.)`},
 goals:[{text:'Get 45 kJ of work or more.',done(s){return chainLab.facts(s).w>=45}},{text:'Bring the step from flame to steam below 12 kJ.',done(s){return chainLab.facts(s).g<12}}],
};

const gapLab={
 title:'The same gap at another temperature',hint:'Drag the temperature level. Drag the gap.',height:()=>402,start:{T:600,d:20},demo:u=>({T:Math.round(10**mix(3.1,1.4,wave(u))),d:20}),
 // 1 kJ flows from T to T − d. T0 = 300 K. Loss = T0 d / (T (T − d))
 facts:({T,d})=>({x:300*d/(T*(T-d)),f:300/T}),
 at(W){const r=rail(Math.log10(20),Math.log10(1500),W);return r},
 draw(s,W){
  const g=axes(W,206,156,1.3,3.18,0,1,[],[0,.5,1],'','kJ destroyed per kJ of heat'),f=this.facts(s),r=this.at(W);let o='';for(const T of [20,100,300,1000])o+=text(g.X(Math.log10(T)),224,num(T,0)+(T===1000?' K':''),'middle',MUTED);
  const P=range(1.3,3.17,90).map(q=>[q,10**q]).filter(q=>q[1]>s.d+1).map(q=>[g.X(q[0]),300*s.d/(q[1]*(q[1]-s.d))]).filter(q=>q[1]>0&&q[1]<1.02).map(q=>[q[0],g.Y(q[1])]);
  return g.svg+o+pathOf(P,WARM,3)+glow(g.X(Math.log10(s.T)),g.Y(Math.min(1,f.x)),WARM)+text(20,258,`destroyed: ${num(f.x,f.x<.1?3:2)} kJ`,'start',WARM)+r.draw(306,'Temperature level',num(s.T,0)+' K','20','1500 K')+rail(1,50,W).draw(374,'Gap',num(s.d,0)+' K','1','50 K');
 },
 grips(s,W){return [grip('T',this.at(W).at(Math.log10(s.T)),306,'Level',num(s.T,0)+' K'),grip('d',rail(1,50,W).at(s.d),374,'Gap',num(s.d,0)+' K')]},
 move(s,id,x,y,W){const c=q=>({...q,T:Math.max(q.T,q.d+5)});return id==='T'?c({...s,T:clamp(Math.round(10**this.at(W).of(x)),20,1500)}):c({...s,d:clamp(Math.round(rail(1,50,W).of(x)),1,50)})},
 says(s){const f=this.facts(s);return `Loss = T₀·ΔT/(T·(T − ΔT)). It falls with the square of the temperature. ${s.T>800?'In a boiler, a gap of 20 K hardly matters.':s.T<120?'In very cold plants, each kelvin of gap is expensive. So their exchangers are huge and work with 1 to 3 K.':'Near room temperature, the gap is worth a look.'}`},
 goals:[{text:'At 80 K or less, keep the loss below 0.1 kJ.',done(s){return s.T<=80&&gapLab.facts(s).x<.1}},{text:'Find a level where a gap of 20 K costs less than 0.01 kJ.',done(s){return s.d===20&&gapLab.facts(s).x<.01}}],
};

const sepLab={
 title:'The price of pulling things apart',hint:'Drag the share of the gas that you want. Drag how good the plant is.',height:()=>370,start:{x:-1,e:20},demo:u=>({x:snap(mix(-.3,-3.4,wave(u)),.05),e:20}),
 // x is log10 of the share. CO2: 44 g/mol, T0 = 300 K
 facts({x,e}){const y=10**x,w=8.314*300*Math.log(1/y)/1000;return {y,w,t:w/44*1e6/3600,r:w/44*1e6/3600/(e/100)}},
 draw(s,W){
  const f=this.facts(s);let o='';const cols=20,rows=6,N=cols*rows,k=Math.max(f.y*N,0);for(let i=0;i<N;i++){const j=(i*47)%N;o+=`<circle cx="${n(26+(i%cols)*(W-52)/(cols-1))}" cy="${n(34+Math.floor(i/cols)*14)}" r="4" fill="${j<k&&(k>=1||j===0)?WARM:BLUE}" opacity="${j<k?.95:.25}"/>`}
  const label=f.y>=.01?num(100*f.y,f.y>=.1?0:1)+'%':num(1e6*f.y,0)+' ppm';
  return o+text(20,140,`${label} of the gas is CO₂`,'start',WARM)+bar(W,176,'Least work',f.t/800,BLUE,num(f.t,0)+' kWh per tonne')+bar(W,224,'Real plant',f.r/2500,WARM,num(f.r,0)+' kWh per tonne')+rail(-3.6,-.1,W).draw(290,'Share of CO₂',label,'250 ppm','80%')+rail(5,60,W).draw(356,'Second-law efficiency',num(s.e,0)+'%','','');
 },
 grips(s,W){return [grip('x',rail(-3.6,-.1,W).at(s.x),290,'Share',num(100*10**s.x,2)+'%'),grip('e',rail(5,60,W).at(s.e),356,'Efficiency',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(-3.6,-.1,W).of(x),.05),-3.6,-.1)}:{...s,e:clamp(snap(rail(5,60,W).of(x),1),5,60)}},
 says(s){const f=this.facts(s);return `Least work: R·T₀·ln(1/x) = ${num(f.w,1)} kJ per mole. ${f.y<.001?'This is about the outside air. The ideal work is only 2 to 3 times that of a chimney with 10%. But a plant must move a huge amount of air, so its efficiency is low.':f.y>.3?'A rich gas gives its CO₂ almost for free.':'This is like the gas in a chimney.'}`},
 goals:[{text:'Set the outside air, about 420 ppm.',done(s){return Math.abs(sepLab.facts(s).y*1e6-420)<40}},{text:'Find a share where the least work is below 20 kWh per tonne.',done(s){return sepLab.facts(s).t<20}}],
};

const costLab={
 title:'The best size is not the largest',hint:'Drag the size. Then change the price of the exergy.',height:()=>354,start:{A:20,p:10},demo:u=>({A:snap(mix(20,200,wave(u)),2),p:10}),
 // Cost per year in thousand: machine 0.1 A, lost exergy 40 p / A
 facts:({A,p})=>({m:.1*A,l:40*p/A,t:.1*A+40*p/A,best:20*Math.sqrt(p)}),
 draw(s,W){
  const g=axes(W,226,176,0,200,0,40,[0,50,100,150,200],[10,20,30,40],'size in m²','cost per year'),f=this.facts(s),L=(k,c,w)=>pathOf(range(4,200,90).map(A=>[g.X(A),g.Y(this.facts({...s,A})[k])]).filter(q=>q[1]>48),c,w);
  return g.svg+L('m',BLUE,1.8)+L('l',WARM,1.8)+L('t',INK,3)+text(20,290,`machine ${num(f.m,1)}`,'start',BLUE)+text(W-20,290,`lost exergy ${num(f.l,1)}`,'end',WARM)+rail(2,40,W).draw(338,'Price of exergy',num(s.p,0),'','');
 },
 grips(s,W){const g=axes(W,226,176,0,200,0,40,[],[],'','');return [grip('A',g.X(s.A),g.Y(Math.min(40,this.facts(s).t)),'Size',num(s.A,0)+' m²'),grip('p',rail(2,40,W).at(s.p),338,'Price',num(s.p,0))]},
 move(s,id,x,y,W){return id==='A'?{...s,A:clamp(snap(axes(W,226,176,0,200,0,40,[],[],'','').ix(x),2),4,200)}:{...s,p:clamp(snap(rail(2,40,W).of(x),1),2,40)}},
 says(s){const f=this.facts(s);return `Together: ${num(f.t,1)}. ${Math.abs(s.A-f.best)<=4?'This is the best size. Here both parts cost the same.':s.A<f.best?'Too small: the lost exergy costs more than a larger machine.':'Too large: the last square metres do not pay for themselves.'} Expensive energy makes larger machines pay off.`},
 goals:[{text:'Find the best size for the price 10.',done(s){return s.p===10&&Math.abs(s.A-costLab.facts(s).best)<=4}},{text:'Find a price at which 110 m² or more is the best size, and set this size.',done(s){return s.A>=110&&Math.abs(s.A-costLab.facts(s).best)<=5}}],
};
export const exergyLabs={'exg-grade':gradeLab,'exg-fall':fallLab,'exg-house':houseLab,'exg-slice':sliceLab,'exg-tank':tankLab,'exg-cold':coldLab,'exg-turb':turbLab,'exg-exch':exchLab,'exg-mix':mixLab,'exg-chain':chainLab,'exg-gap':gapLab,'exg-sep':sepLab,'exg-cost':costLab};
