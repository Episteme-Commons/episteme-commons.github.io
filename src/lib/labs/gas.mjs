// Figures to play with for temperature and ideal gases. Air: R = 0.287 kJ/(kg K). Reduced van der Waals values where a real gas is shown.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {plane} from './sys.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;

const boxLab={
 title:'Why does a gas press?',hint:'Drag the piston. Then drag the temperature.',height:()=>400,start:{V:1,T:300},demo:u=>({V:snap(mix(1,.5,wave(u)),.02),T:300}),
 facts({V,T}){return {p:100*T/300/V}},
 draw(s,W){
  const f=this.facts(s),L=W-70,w=L*s.V,k=.8*Math.sqrt(s.T/300);let o='';
  for(let i=0;i<26;i++){const x=30+rnd(i,1)*(w-16),y=44+rnd(i,2)*132,a=2*PI*rnd(i,3),q=k*(8+14*rnd(i,4));o+=line(x-q*Math.cos(a),y-q*Math.sin(a),x,y,tint((s.T-200)/600),1.4)+ball(x,y,3.4,tint((s.T-200)/600),.9)}
  return rect(22,34,w,152,BLUE,.08)+o+line(22,34,22+L+8,34,INK,3)+line(22,186,22+L+8,186,INK,3)+line(22,34,22,186,INK,3)+rect(22+w,36,10,148,MUTED,.8)+line(32+w,110,Math.min(W-6,w+62),110,INK,3)+bar(W,226,'Pressure',f.p/800,WARM,num(f.p,0)+' kPa')+bar(W,278,'Hits on each cm²',f.p/800/Math.sqrt(s.T/300),BLUE,num(f.p/100/Math.sqrt(s.T/300),2)+' times the start')+rail(200,800,W).draw(350,'Temperature',num(s.T,0)+' K','200 K','800 K');
 },
 grips(s,W){return [grip('V',27+(W-70)*s.V,186,'Volume',num(s.V,2)+' of the start'),grip('T',rail(200,800,W).at(s.T),350,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='V'?{...s,V:clamp(snap((x-27)/(W-70),.02),.34,1)}:{...s,T:clamp(snap(rail(200,800,W).of(x),10),200,800)}},
 says(s){const f=this.facts(s);return s.V<1&&s.T===300?`Less room, the same speed: the molecules hit the wall ${num(1/s.V,2)} times as often. So the pressure is ${num(1/s.V,2)} times as high.`:s.T!==300?`At ${num(s.T,0)} K, the molecules fly ${num(Math.sqrt(s.T/300),2)} times as fast. They hit more often and also harder, so both effects together give the full factor T: ${num(s.T/300,2)}.`:'Every hit of a molecule pushes the wall a little. Billions of hits make an even pressure.'},
 goals:[{text:'Double the pressure with the piston alone.',done(s){return s.T===300&&Math.abs(boxLab.facts(s).p-200)<9}},{text:'Bring the gas to 600 K and keep 200 kPa.',done(s){return Math.abs(s.T-600)<12&&Math.abs(boxLab.facts(s).p-200)<9}}],
};

const zeroLab={
 title:'Search for the coldest point',hint:'Cool the gas. Change the amount of gas and look at the line.',height:()=>370,start:{t:100,m:1},demo:u=>({t:snap(mix(150,-200,wave(u)),5),m:1}),
 facts({t,m}){return {V:m*22.4*(t+273.15)/273.15}},
 draw(s,W){
  const X=t=>30+(t+300)/500*(W-50),Y=V=>240-V*2.9,f=this.facts(s);let o='';for(const m of [.5,1,1.5]){const on=Math.abs(m-s.m)<.01,c=on?WARM:MUTED;o+=line(X(-273.15),Y(0),X(-190),Y(this.facts({t:-190,m}).V),c,on?2:1.2,dash)+line(X(-190),Y(this.facts({t:-190,m}).V),X(200),Y(this.facts({t:200,m}).V),c,on?3:1.4)}
  return line(20,Y(0),W-14,Y(0),INK,1.6)+[-200,-100,0,100,200].map(t=>line(X(t),Y(0),X(t),Y(0)+6,INK,1.3)+text(X(t),Y(0)+24,num(t),'middle',MUTED)).join('')+line(X(0),Y(0),X(0),Y(66),MUTED,1)+text(W-14,Y(0)+44,'°C','end',MUTED)+o+line(X(s.t),Y(0),X(s.t),Y(f.V),WARM,1.3,dash)+glow(X(-273.15),Y(0),BLUE)+text(16,30,`${num(s.t,0)} °C = ${num(s.t+273.15,0)} K`,'start')+text(16,54,`V = ${num(f.V)} L`,'start',WARM)+rail(.5,1.5,W).draw(328,'Amount of gas at 1 atm',num(s.m)+' mol','0.5','1.5 mol');
 },
 grips(s,W){return [grip('t',30+(s.t+300)/500*(W-50),240-this.facts(s).V*2.9,'Temperature',num(s.t,0)+' °C'),grip('m',rail(.5,1.5,W).at(s.m),328,'Amount',num(s.m)+' mol')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap((x-30)/(W-50)*500-300,5),-270,200)}:{...s,m:clamp(snap(rail(.5,1.5,W).of(x),.5),.5,1.5)}},
 says(s){return s.t<-190?'Here a real gas has long become a liquid. So the line is dashed: we only extend it. It ends at −273.15 °C, whatever the gas and the amount.':`From 0 °C, each degree takes away 1/273 of the volume at 0 °C. All the lines aim at the same point, −273.15 °C. Count from there, and V is simply proportional to T.`},
 goals:[{text:'Halve the volume that the gas has at 0 °C.',done(s){return Math.abs(zeroLab.facts(s).V/22.4/s.m-.5)<.015}},{text:'Go below −260 °C with another amount of gas.',done:s=>s.t<=-260&&s.m!==1}],
};

const meetLab={
 title:'Two blocks touch',hint:'Drag the time. Then change the size of the cold block.',height:()=>400,start:{t:0,c:1},demo:u=>({t:snap(6*wave(u),.1),c:1}),
 facts({t,c}){const e=(90+10*c)/(1+c),k=Math.exp(-.5*t*(1+1/c));return {e,A:e+(90-e)*k,B:e+(10-e)*k}},
 draw(s,W){
  const f=this.facts(s),c=W/2,g=44*Math.sqrt(s.c),X=t=>PAD+t/8*(W-2*PAD),Y=T=>306-T*1.3,C=Array.from({length:41},(_,i)=>i/5),q=(f.A-f.B)/80;
  return rect(c-92,30,88,88,tint(f.A/100),.55)+rect(c+4,118-2*g,2*g,2*g,tint(f.B/100),.55)+text(c-48,80,num(f.A,0)+' °C','middle')+text(c+4+g,124-g,num(f.B,0)+' °C','middle')+(q>.02?arrow(c-6-40*q,102,c+8+30*q,102,INK,2+3*q):'')+line(X(0),Y(0),W-PAD+6,Y(0),INK,1.6)+line(X(0),Y(0),X(0),Y(100),INK,1.6)+line(X(0),Y(f.e),X(8),Y(f.e),MUTED,1.2,dash)+text(X(8),Y(f.e)-6,num(f.e,0)+' °C','end',MUTED)+pathOf(C.map(t=>[X(t),Y(this.facts({t,c:s.c}).A)]),WARM,2.6)+pathOf(C.map(t=>[X(t),Y(this.facts({t,c:s.c}).B)]),BLUE,2.6)+line(X(s.t),Y(0),X(s.t),Y(100),INK,1.2,dash)+text(X(8),Y(0)+20,'time','end',MUTED)+rail(.5,2,W).draw(362,'Size of the cold block',num(s.c)+' times the hot one','0.5','2');
 },
 grips(s,W){return [grip('t',PAD+s.t/8*(W-2*PAD),306,'Time',num(s.t)),grip('c',rail(.5,2,W).at(s.c),362,'Cold block',num(s.c)+' times')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap((x-PAD)/(W-2*PAD)*8,.1),0,8)}:{...s,c:clamp(snap(rail(.5,2,W).of(x),.1),.5,2)}},
 says(s){const f=this.facts(s);return f.A-f.B<1.5?`Nothing changes any more: thermal equilibrium. Both have ${num(f.e,0)} °C. Equal temperature does not mean equal energy: the larger block holds more.`:`Heat flows from hot to cold as long as the temperatures differ by ${num(f.A-f.B,0)} K. The smaller the difference, the slower it gets.`},
 goals:[{text:'Wait until both blocks have the same temperature.',done(s){const f=meetLab.facts(s);return f.A-f.B<1.5}},{text:'Choose the blocks so that they meet below 40 °C.',done(s){return meetLab.facts(s).e<40}}],
};

const stateLab={
 title:'One point, three numbers',hint:'Drag the point over the diagram. The curves show constant temperature.',height:()=>370,start:{V:.6,p:150},demo:u=>{const V=mix(.6,.25,wave(u));return {V:snap(V,.01),p:snap(90/V,2)}},
 facts({V,p}){return {T:300*p*V/90}},
 draw(s,W){
  const g=plane(W,286,250,1.2,520),f=this.facts(s);let o='';for(const T of [150,300,600,900]){const c=[];for(let i=0;i<=60;i++){const V=mix(.05,1.2,i/60),p=.3*T/V;if(p<=520)c.push([g.X(V),g.Y(p)])}o+=pathOf(c,T===300?BLUE:MUTED,T===300?2.6:1.3)+text(W-PAD+4,g.Y(.3*T/1.2)+4,T,'start',T===300?BLUE:MUTED)}
  return g.svg+o+area([[g.X(0),g.Y(0)],[g.X(0),g.Y(s.p)],[g.X(s.V),g.Y(s.p)],[g.X(s.V),g.Y(0)]],WARM,.1)+text(W-14,30,num(f.T,0)+' K','end',WARM)+text(W-14,54,`${num(s.p,0)} kPa`,'end')+text(W-14,78,`${num(s.V,2)} m³`,'end')+text(16,344,'1.05 kg of air. Curves in kelvin.','start',MUTED);
 },
 grips(s,W){const g=plane(W,286,250,1.2,520);return [grip('s',g.X(s.V),g.Y(s.p),'State',`${num(s.V,2)} m³, ${num(s.p,0)} kPa`)]},
 move(s,id,x,y,W){const g=plane(W,286,250,1.2,520);return {V:clamp(snap(g.V(x),.01),.15,1.15),p:clamp(snap(g.P(y),5),30,500)}},
 says(s){const f=this.facts(s);return `T = p·V/(m·R) = ${num(s.p,0)} × ${num(s.V,2)}/0.3 = ${num(f.T,0)} K. The size of the shaded box is p·V, so it is proportional to T. Along a curve, the box changes its form but not its size.`},
 goals:[{text:'Go up to 300 kPa or more and stay on the 300 K curve.',done(s){return s.p>=295&&Math.abs(stateLab.facts(s).T-300)<14}},{text:'Keep 150 kPa and reach 500 K.',done(s){return Math.abs(s.p-150)<6&&Math.abs(stateLab.facts(s).T-500)<16}}],
};

const scaleLab={
 title:'Two thermometers disagree',hint:'Drag the true temperature. Drag how unevenly the red liquid grows.',height:()=>380,start:{T:50,b:.4},demo:u=>({T:snap(100*wave(u),1),b:.4}),
 facts({T,b}){return {r:T+b*T*(T-100)/100}},
 draw(s,W){
  const f=this.facts(s),Y=T=>262-T*2,tube=(x,v,c,name)=>rect(x-9,Y(100)-22,18,Y(0)-Y(100)+34,'var(--paper)',1)+rect(x-6,Y(v),12,Y(0)-Y(v)+22,c,.8)+`<circle cx="${n(x)}" cy="${n(Y(0)+26)}" r="16" fill="${c}"/>`+text(x,26,name,'middle',c)+[0,25,50,75,100].map(t=>line(x+10,Y(t),x+18,Y(t),INK,1.3)).join(''),a=W/2-60,b=W/2+60;
  return tube(a,s.T,BLUE,'Thin gas')+tube(b,f.r,WARM,'Liquid')+line(a+12,Y(s.T),b-10,Y(s.T),MUTED,1.2,dash)+text(a-20,Y(s.T)+5,num(s.T,0)+'°','end',BLUE)+text(b+26,Y(f.r)+5,num(f.r,0)+'°','start',WARM)+text(W/2,Y(100)+5,'100','middle',MUTED)+text(W/2,Y(0)+5,'0','middle',MUTED)+rail(-.6,.6,W).draw(346,'Uneven growth',num(s.b,1),'−0.6','0.6');
 },
 grips(s,W){return [grip('T',W/2-60,262-2*s.T,'True temperature',num(s.T,0)+' °C'),grip('b',rail(-.6,.6,W).at(s.b),346,'Uneven growth',num(s.b))]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap((262-y)/2,1),0,100)}:{...s,b:clamp(snap(rail(-.6,.6,W).of(x),.1),-.6,.6)}},
 says(s){const f=this.facts(s);return s.b===0?'This liquid grows evenly, so both agree everywhere.':Math.abs(f.r-s.T)<.5?'Ice and steam were used to mark 0 and 100, so here both agree.':`Both were marked in ice and in steam. Between them, the liquid shows ${num(f.r,0)}° at true ${num(s.T,0)}°. The error is ${num(Math.abs(f.r-s.T),0)} K. All thin gases agree with each other, so they define the scale.`},
 goals:[{text:'Make the error 12 K or more.',done(s){return Math.abs(scaleLab.facts(s).r-s.T)>=12}},{text:'Find a liquid that never errs.',done:s=>s.b===0}],
};

const liftLab={
 title:'Fill a balloon with hot air',hint:'Drag the temperature inside. Then change the size.',height:()=>410,start:{T:340,V:1000},demo:u=>({T:snap(mix(290,390,wave(u)),2),V:1000}),
 facts({T,V}){const o=101.3/.287/280,i=101.3/.287/T;return {o,i,L:V*(o-i)}},
 draw(s,W){
  const f=this.facts(s),x=W/2,r=34+s.V*.021,up=clamp((f.L-300)/500,-1,1),y=112-up*24;
  return line(0,226,W,226,INK,1.4)+rect(x-13,y+r+20,26,18,INK,.5)+line(x-r*.6,y+r*.8,x-12,y+r+20,INK,1.4)+line(x+r*.6,y+r*.8,x+12,y+r+20,INK,1.4)+`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${tint((s.T-280)/110)}" fill-opacity=".45" stroke="${INK}" stroke-width="1.6"/>`+text(x,y+5,num(s.T,0)+' K','middle')+text(14,30,'Outside 280 K','start',BLUE)+text(14,54,num(f.o,2)+' kg/m³','start',BLUE)+text(W-14,30,'Inside','end',WARM)+text(W-14,54,num(f.i,2)+' kg/m³','end',WARM)+bar(W,256,'Lift',f.L/1000,f.L>=300?BLUE:WARM,num(f.L,0)+' kg of 300 needed')+rail(280,400,W).draw(312,'Air inside',num(s.T,0)+' K','280 K','400 K')+rail(500,2500,W).draw(376,'Volume',num(s.V,0)+' m³','500','2500 m³');
 },
 grips(s,W){return [grip('T',rail(280,400,W).at(s.T),312,'Air inside',num(s.T,0)+' K'),grip('V',rail(500,2500,W).at(s.V),376,'Volume',num(s.V,0)+' m³')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(280,400,W).of(x),2),280,400)}:{...s,V:clamp(snap(rail(500,2500,W).of(x),50),500,2500)}},
 says(s){const f=this.facts(s);return `The pressure is equal inside and outside. So ρ goes with 1/T: ${num(f.o,2)} × 280/${num(s.T,0)} = ${num(f.i,2)} kg/m³. The lift is ${num(s.V,0)} × (${num(f.o,2)} − ${num(f.i,2)}) = ${num(f.L,0)} kg.${s.T>380?' At such heat, real cloth would soon be damaged.':''}`},
 goals:[{text:'Lift 300 kg with 1000 m³. Stay below 390 K.',done(s){return s.V===1000&&s.T<390&&liftLab.facts(s).L>=300}},{text:'Lift 300 kg with air of 330 K or less.',done(s){return s.T<=330&&liftLab.facts(s).L>=300}}],
};

// Reduced van der Waals: p = 8T/(3v-1) - 3/v². Largest root of v for a given p and T.
export const wv=(p,T)=>{let v=8*T/(3*p)+3;for(let i=0;i<200;i++){const f=8*T/(3*v-1)-3/v/v-p,d=-24*T/(3*v-1)**2+6/v**3;if(Math.abs(d)<1e-9)break;let w=v-f/d;if(w<.35)w=(v+.35)/2;if(Math.abs(w-v)<1e-10){v=w;break}v=w}return v};
export const zed=(p,T)=>p<1e-6?1:3/8*p*wv(p,T)/T;
const TR=[1.05,1.2,1.5,2,3];
const zLab={
 title:'How wrong is the ideal gas?',hint:'Drag the point over the chart.',height:()=>390,start:{p:.3,T:2},demo:u=>({p:snap(mix(.1,6,wave(u)),.1),T:1.2}),
 facts({p,T}){return {Z:zed(p,T)}},
 draw(s,W){
  const X=p=>PAD+p/8*(W-2*PAD),Y=z=>300-(z-.2)*220,f=this.facts(s);let o='';for(const T of TR){const on=T===s.T;o+=pathOf(Array.from({length:65},(_,i)=>[X(i/8),Y(zed(i/8,T))]),on?WARM:MUTED,on?3:1.3)}
  return line(X(0),Y(.2),X(8)+6,Y(.2),INK,1.6)+line(X(0),Y(.2),X(0),Y(1.35),INK,1.6)+line(X(0),Y(1),X(8),Y(1),BLUE,1.6,dash)+[.4,.6,.8,1,1.2].map(z=>text(X(0)-8,Y(z)+5,num(z),'end',MUTED)).join('')+[0,2,4,6,8].map(p=>text(X(p),Y(.2)+20,p,'middle',MUTED)).join('')+text(X(8),Y(.2)+42,'p / critical pressure','end',MUTED)+o+text(X(0)+8,Y(1.35)+4,'Z','start')+glow(X(s.p),Y(f.Z),WARM)+text(W-14,30,`T = ${num(s.T,2)} × critical`,'end',WARM)+text(16,368,`Z = ${num(f.Z,2)}: ${num(100/f.Z,0)}% of the ideal mass`,'start');
 },
 grips(s,W){return [grip('s',PAD+s.p/8*(W-2*PAD),300-(this.facts(s).Z-.2)*220,'State',`p ${num(s.p)}, T ${num(s.T,2)} times critical`)]},
 move(s,id,x,y,W){const p=clamp(snap((x-PAD)/(W-2*PAD)*8,.1),.1,8),z=.2+(300-y)/220;return {p,T:TR.reduce((a,b)=>Math.abs(zed(p,b)-z)<Math.abs(zed(p,a)-z)-1e-9?b:a)}},
 says(s){const f=this.facts(s);return `${f.Z<.97?'Here the attraction wins. The gas takes less room than the ideal law says, so more of it fits into a tank.':f.Z>1.03?'Here the room of the molecules themselves wins. Less gas fits into the tank.':'Here the ideal law is good.'} The curves come from the van der Waals equation. They show the right picture, but real charts differ in the numbers.`},
 goals:[{text:'Find a state with Z below 0.5.',done(s){return zLab.facts(s).Z<.5}},{text:'Find a state above twice the critical pressure with Z within 3% of 1.',done(s){return s.p>2&&Math.abs(zLab.facts(s).Z-1)<=.03}}],
};

const joinLab={
 title:'Two tanks, one pipe',hint:'Heat the right tank. Change its size.',height:()=>412,start:{T:300,V:1},demo:u=>({T:snap(mix(300,900,wave(u)),10),V:1}),
 facts({T,V}){const p=100*(1+V)/300/(1/300+V/T);return {p,a:p/100,b:p*V/100*300/T}},
 draw(s,W){
  const f=this.facts(s),h=112,w=84,c=W/2,x1=c-20-w,w2=w*Math.sqrt(s.V),h2=h*Math.sqrt(s.V),x2=c+20,y=190,A=Math.round(26*f.a),B=Math.round(26*f.b);let o='';for(let i=0;i<A;i++)o+=ball(x1+6+rnd(i,7)*(w-12),y-h+6+rnd(i,8)*(h-12),3,BLUE,.8);for(let i=0;i<B;i++)o+=ball(x2+6+rnd(i,9)*(w2-12),y-h2+6+rnd(i,10)*(h2-12),3,WARM,.8);
  return rect(x1,y-h,w,h,BLUE,.12)+rect(x2,y-h2,w2,h2,tint((s.T-200)/700),.2)+line(x1+w,y-20,x2,y-20,INK,5)+o+text(x1+w/2,y+20,'300 K','middle',BLUE)+text(x2+w2/2,y+20,num(s.T,0)+' K','middle',WARM)+text(14,28,`Both: ${num(f.p,0)} kPa`,'start')+bar(W,250,'Gas on the left',f.a/2.5,BLUE,num(f.a,2)+' of the start')+rail(200,900,W).draw(314,'Right tank',num(s.T,0)+' K','200 K','900 K')+rail(.5,1.5,W).draw(378,'Size of the right tank',num(s.V)+' times the left','0.5','1.5');
 },
 grips(s,W){return [grip('T',rail(200,900,W).at(s.T),314,'Right tank',num(s.T,0)+' K'),grip('V',rail(.5,1.5,W).at(s.V),378,'Size',num(s.V)+' times')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(200,900,W).of(x),10),200,900)}:{...s,V:clamp(snap(rail(.5,1.5,W).of(x),.1),.5,1.5)}},
 says(s){const f=this.facts(s);return `The pipe makes the pressures equal, but not the temperatures. The total mass stays: p·(V₁/T₁ + V₂/T₂) = constant. So both have ${num(f.p,0)} kPa. ${s.T>300?`The heat pushes gas into the cold tank. It now holds ${num(100*(f.a-1),0)}% more.`:s.T<300?'The cold tank draws gas out of the warm one.':''}`},
 goals:[{text:'Bring both tanks to 150 kPa or more.',done(s){return joinLab.facts(s).p>=149.9}},{text:'Draw more than 15% of the gas out of the left tank.',done(s){return joinLab.facts(s).a<.85}}],
};

const threadLab={
 title:'Turn the tube with the mercury',hint:'Drag the open end around. Drag the length of the thread.',height:()=>410,start:{a:0,h:150},demo:u=>({a:snap(360*u,5)%360,h:150}),
 facts({a,h}){const p=760+h*Math.sin(a*PI/180);return {p,L:200*760/p}},
 draw(s,W){
  const f=this.facts(s),k=.4,c=[W/2,168],d=s.a*PI/180,e=[Math.cos(d),-Math.sin(d)],m=[-e[1],e[0]],B=[c[0]-e[0]*95,c[1]-e[1]*95],q=(l,t)=>[B[0]+e[0]*l+m[0]*t,B[1]+e[1]*l+m[1]*t],T=190,box=(a,b,t)=>[q(a,-t),q(b,-t),q(b,t),q(a,t)],l=f.L*k,H=s.h*k;
  return area(box(0,l,7),BLUE,.3)+area(box(l,l+H,7),INK,.8)+line(...q(0,-9),...q(T,-9),INK,2.4)+line(...q(0,9),...q(T,9),INK,2.4)+line(...q(0,-9),...q(0,9),INK,3.4)+text(14,28,`Air: ${num(f.p,0)} mm Hg`,'start',BLUE)+text(W-14,28,`${num(f.L,0)} mm long`,'end')+text(14,314,'Outside: 760 mm Hg','start',MUTED)+rail(50,200,W).draw(368,'Length of the mercury',num(s.h,0)+' mm','50','200 mm');
 },
 grips(s,W){const d=s.a*PI/180;return [grip('a',W/2+Math.cos(d)*112,168-Math.sin(d)*112,'Open end',num(s.a,0)+' degrees above level'),grip('h',rail(50,200,W).at(s.h),368,'Mercury',num(s.h,0)+' mm')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:(snap(Math.atan2(168-y,x-W/2)*180/PI,5)+360)%360}:{...s,h:clamp(snap(rail(50,200,W).of(x),10),50,200)}},
 says(s){const f=this.facts(s);return `${s.a>0&&s.a<180?'The thread rests on the air':s.a>180?'The thread hangs, and the air outside carries it':'The tube lies flat, so the weight of the thread does not press on the air'}: p = 760 ${s.a>180?'−':'+'} ${num(s.h,0)} × sin ${num(s.a>180?360-s.a:s.a,0)}° = ${num(f.p,0)} mm. At constant temperature p·L stays constant, so L = 200 × 760/${num(f.p,0)} = ${num(f.L,0)} mm.`},
 goals:[{text:'Make the air as long as you can with 150 mm of mercury.',done:s=>s.h===150&&Math.abs(s.a-270)<=5},{text:'Bring the air to a pressure of 900 mm or more.',done(s){return threadLab.facts(s).p>=900}}],
};

const pumpLab={
 title:'Pump a bottle empty',hint:'Drag the number of strokes. Drag the size of the pump.',height:()=>380,start:{n:3,v:1},demo:u=>({n:Math.round(30*wave(u)),v:1}),
 facts({n,v}){return {p:100*(5/(5+v))**n}},
 draw(s,W){
  const X=k=>PAD+k/30*(W-2*PAD),Y=p=>250-p*2,f=this.facts(s);let o='';for(let k=0;k<=30;k++){const p=this.facts({n:k,v:s.v}).p,a=X(k)-(W-2*PAD)/78;o+=rect(a,Y(p),(W-2*PAD)/39,Y(0)-Y(p),k===s.n?WARM:BLUE,k===s.n?.9:k<s.n?.5:.18)}
  return o+line(X(0)-8,Y(0),X(30)+8,Y(0),INK,1.6)+[0,10,20,30].map(k=>text(X(k),Y(0)+22,k,'middle',MUTED)).join('')+text(X(30),Y(0)+44,'strokes','end',MUTED)+text(W-14,34,`${num(f.p,f.p<10?2:0)} kPa`,'end',WARM)+text(W-14,58,`after ${s.n} strokes`,'end')+rail(.5,5,W).draw(336,'Pump',num(s.v)+' L for a bottle of 5 L','0.5 L','5 L');
 },
 grips(s,W){return [grip('n',PAD+s.n/30*(W-2*PAD),250,'Strokes',s.n+' strokes'),grip('v',rail(.5,5,W).at(s.v),336,'Pump',num(s.v)+' L')]},
 move(s,id,x,y,W){return id==='n'?{...s,n:clamp(Math.round((x-PAD)/(W-2*PAD)*30),0,30)}:{...s,v:clamp(snap(rail(.5,5,W).of(x),.5),.5,5)}},
 says(s){const f=this.facts(s);return `At each stroke, the gas spreads from 5 L to ${num(5+s.v)} L. So ${num(500/(5+s.v),1)}% of the pressure is left each time: 100 × (5/${num(5+s.v)})${String(s.n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} = ${num(f.p,2)} kPa. The bars never reach zero. In truth, leaks and the dead room of the pump end it even earlier.`},
 goals:[{text:'Get below 10 kPa with a pump of 1 L.',done(s){return s.v===1&&pumpLab.facts(s).p<10}},{text:'Get below 10 kPa with 4 strokes or fewer.',done(s){return s.n<=4&&pumpLab.facts(s).p<10}}],
};

const vdwLab={
 title:'Molecules with size and attraction',hint:'Drag the temperature. Drag the volume along the curve.',height:()=>430,start:{T:1.3,v:2},demo:u=>({T:snap(mix(1.4,.85,wave(u)),.01),v:2}),
 facts({T,v}){return {p:8*T/(3*v-1)-3/v/v,i:8*T/(3*v),push:8*T/(3*v-1)-8*T/(3*v),pull:3/v/v}},
 draw(s,W){
  const f=this.facts(s),X=v=>PAD+(v-.3)/3.9*(W-2*PAD),Y=p=>270-p*88,c=(T,w,col,d)=>{const q=[];for(let i=0;i<=120;i++){const v=mix(.45,4.2,(i/120)**1.4),p=this.facts({T,v}).p;if(p>-.35&&p<2.7)q.push([X(v),Y(p)])}return pathOf(q,col,w,d?{dash}:{})},id=[];for(let i=0;i<=60;i++){const v=mix(.6,4.2,i/60),p=8*s.T/(3*v);if(p<2.7)id.push([X(v),Y(p)])}
  return line(X(.3),Y(0),X(4.2)+6,Y(0),INK,1.6)+line(X(.3),Y(-.3),X(.3),Y(2.7),INK,1.6)+c(1,1.3,MUTED)+pathOf(id,BLUE,1.6)+c(s.T,3,WARM)+glow(X(1),Y(1),INK)+text(X(1),Y(1)+24,'critical','middle',MUTED)+glow(X(s.v),Y(f.p),WARM)+text(X(4.2),Y(0)+20,'v','end',MUTED)+text(X(.3)+8,Y(2.7)+6,'p','start',MUTED)+text(W-14,30,'Ideal gas','end',BLUE)+text(W-14,54,'With size and attraction','end',WARM)+text(14,328,`Size adds ${num(f.push,2)}`,'start')+text(W-14,328,`attraction takes ${num(f.pull,2)}`,'end')+rail(.8,2,W).draw(388,'Temperature',num(s.T,2)+' × critical','0.8','2');
 },
 grips(s,W){return [grip('v',PAD+(s.v-.3)/3.9*(W-2*PAD),270-clamp(this.facts(s).p,-.3,2.7)*88,'Volume',num(s.v,2)+' times critical'),grip('T',rail(.8,2,W).at(s.T),388,'Temperature',num(s.T,2)+' times critical')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(.3+(x-PAD)/(W-2*PAD)*3.9,.05),.55,4.2)}:{...s,T:clamp(snap(rail(.8,2,W).of(x),.01),.8,2)}},
 says(s){return s.T<.995?'Below the critical temperature, the curve has a wave. A gas cannot follow the part that rises to the right: there it splits into liquid and vapour at one constant pressure.':s.T<1.02?'At the critical temperature, the wave has just vanished. One point is flat: the critical point.':'Above the critical temperature, the gas never becomes a liquid, however hard you press it. The curve falls all the way.'},
 goals:[{text:'Find the temperature at which the wave just vanishes.',done:s=>Math.abs(s.T-1)<.011},{text:'Find a state in which size and attraction cancel: the real pressure is that of the ideal gas.',done(s){const f=vdwLab.facts(s);return Math.abs(f.p-f.i)<.035&&s.v<2.5}}],
};

const SPE=[['Hydrogen',2],['Helium',4],['Nitrogen',28],['Carbon dioxide',44]];
const speedLab={
 title:'How fast do molecules fly?',hint:'Heat the gas. Choose another gas.',height:()=>432,start:{T:300,g:2},demo:u=>({T:snap(mix(200,1500,wave(u)),20),g:2}),
 facts({T,g}){const c=Math.sqrt(3*8314*T/SPE[g][1]);return {c,s:Math.sqrt(1.4*8314*T/SPE[g][1])}},
 draw(s,W){
  const M=(c,T,g)=>{const a=SPE[g][1]/(2*8314*T);return 4/Math.sqrt(PI)*a**1.5*c*c*Math.exp(-a*c*c)},vm=5000,X=c=>PAD+c/vm*(W-2*PAD),f=this.facts(s),top=M(Math.sqrt(2/3)*f.c,s.T,s.g),K=Math.min(170/top,170/.0011),Y=v=>250-v*K,C=(T,g)=>Array.from({length:126},(_,i)=>[X(i*40),Y(Math.min(M(i*40,T,g),176/K))]);
  return area([[X(0),Y(0)],...C(s.T,s.g),[X(vm),Y(0)]],WARM,.2)+pathOf(C(s.T,s.g),WARM,3)+line(X(0),Y(0),X(vm)+6,Y(0),INK,1.6)+[0,1000,2000,3000,4000].map(c=>text(X(c),Y(0)+20,c/1000,'middle',MUTED)).join('')+text(X(vm),Y(0)+42,'speed in km/s','end',MUTED)+line(X(Math.min(f.c,vm)),Y(0),X(Math.min(f.c,vm)),66,BLUE,1.6,dash)+text(16,30,`${SPE[s.g][0]}, ${num(s.T,0)} K`,'start')+text(W-14,30,`c = ${num(f.c,0)} m/s`,'end',BLUE)+rail(200,1500,W).draw(332,'Temperature',num(s.T,0)+' K','200 K','1500 K')+rail(0,3,W).draw(398,'Gas',`${SPE[s.g][0]}, M = ${SPE[s.g][1]}`,'light','heavy');
 },
 grips(s,W){return [grip('T',rail(200,1500,W).at(s.T),332,'Temperature',num(s.T,0)+' K'),grip('g',rail(0,3,W).at(s.g),398,'Gas',SPE[s.g][0])]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(200,1500,W).of(x),20),200,1500)}:{...s,g:clamp(snap(rail(0,3,W).of(x),1),0,3)}},
 says(s){const f=this.facts(s);return `The molecules do not all have one speed. The mean by energy is c = √(3·R·T) = ${num(f.c,0)} m/s. Sound runs with ${num(f.s,0)} m/s in a gas of two-atom molecules, always a bit slower than the molecules. ${s.g<2?'A few fly much faster than the mean. Those above 11 km/s can leave the Earth.':'Four times the temperature gives twice the speed.'}`},
 goals:[{text:'Give nitrogen twice the speed it has at 300 K.',done(s){return s.g===2&&Math.abs(s.T-1200)<=40}},{text:'Find a gas and a temperature with a mean above 3 km/s.',done(s){return speedLab.facts(s).c>3000}}],
};

const glowLab={
 title:'Read a temperature from light',hint:'Heat the body and follow the peak.',height:()=>370,start:{T:1500},demo:u=>({T:snap(mix(900,6000,wave(u)),50)}),
 facts({T}){return {l:2898/T,w:5.67e-8*T**4/1e6}},
 draw(s,W){
  const X=l=>PAD+l/4*(W-2*PAD),f=this.facts(s),P=l=>l<.05?0:1/l**5/(Math.exp(14388/l/s.T)-1),pk=P(f.l),Y=v=>250-v*180,c=Array.from({length:101},(_,i)=>[X(i/25),Y(P(i/25)/pk)]);
  const seen=[['#6a3fd0',.4],['#2f7fe0',.47],['#2fae5f',.54],['#e0b020',.59],['#e06a20',.63],['#c8302a',.7]].map(([k,l],i,a)=>`<rect x="${n(X(l))}" y="${n(Y(1))}" width="${n(X(a[i+1]?.[1]??.76)-X(l))}" height="180" fill="${k}" fill-opacity=".3"/>`).join('');
  return seen+area([...c,[X(4),Y(0)]],WARM,.16)+pathOf(c,WARM,3)+line(X(0),Y(0),X(4)+6,Y(0),INK,1.6)+[0,1,2,3,4].map(l=>text(X(l),Y(0)+20,l,'middle',MUTED)).join('')+text(X(4),Y(0)+42,'wavelength in µm','end',MUTED)+text(X(.58),Y(1)-10,'visible','middle',MUTED)+text(W-14,34,`Peak at ${num(f.l,2)} µm`,'end',WARM)+text(W-14,58,`${num(f.w,2)} MW/m²`,'end')+rail(800,6000,W).draw(328,'Temperature',num(s.T,0)+' K','800 K','6000 K');
 },
 grips(s,W){return [grip('T',rail(800,6000,W).at(s.T),328,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return {T:clamp(snap(rail(800,6000,W).of(x),50),800,6000)}},
 says(s){const f=this.facts(s);return `λ = 2898/${num(s.T,0)} = ${num(f.l,2)} µm. ${f.l>.76?'The peak lies in the infrared, which you do not see. Only the left foot of the curve is visible, so the body glows red or orange.':'Now the peak lies in the visible light, as for the sun.'} Twice the temperature gives 16 times the power. Here all curves are drawn with the same height.`},
 goals:[{text:'Bring the peak into the visible light.',done(s){const l=glowLab.facts(s).l;return l<=.76&&l>=.4}},{text:'Find the temperature of a body with its peak at 2 µm.',done(s){return Math.abs(glowLab.facts(s).l-2)<.04}}],
};
export const gasLabs={'gas-box':boxLab,'gas-zero':zeroLab,'gas-meet':meetLab,'gas-state':stateLab,'gas-scale':scaleLab,'gas-lift':liftLab,'gas-z':zLab,'gas-join':joinLab,'gas-thread':threadLab,'gas-pump':pumpLab,'gas-vdw':vdwLab,'gas-speed':speedLab,'gas-glow':glowLab};
