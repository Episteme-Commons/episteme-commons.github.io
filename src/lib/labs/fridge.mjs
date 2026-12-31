// Figures to play with for refrigerators and heat pumps. R134a from CoolProp (reference h = 200 kJ/kg at 0 °C).
// Rows: T in °C, p in kPa, h_f, h_g, s_f, s_g, v_g; then h and T of vapour at this pressure for s = s_g + 0, 0.02, 0.05, 0.1, 0.15, 0.2
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
export const R134=[[-50,29.45,135.67,367.65,0.74101,1.78057,0.6062,[367.65,372.18,379.2,391.56,404.75,418.8],[-50,-43.7,-34.2,-17.7,-0.8,16.5]],[-40,51.21,148.14,374.0,0.79561,1.76434,0.36108,[374.0,378.73,386.06,398.92,412.63,427.2],[-40,-33.7,-24.1,-7.5,9.6,27.1]],[-30,84.38,160.79,380.32,0.84863,1.75147,0.22594,[380.32,385.24,392.87,406.24,420.46,435.55],[-30,-23.7,-14.0,2.6,19.8,37.5]],[-20,132.73,173.64,386.55,0.90025,1.74132,0.14739,[386.55,391.68,399.61,413.48,428.2,443.8],[-20,-13.7,-4.0,12.7,29.9,47.7]],[-10,200.6,186.7,392.66,0.95065,1.73335,0.09959,[392.66,397.99,406.22,420.58,435.8,451.9],[-10,-3.8,5.9,22.6,39.9,57.8]],[0,292.8,200.0,398.6,1.0,1.72709,0.06931,[398.6,404.13,412.65,427.51,443.22,459.82],[0,6.2,15.8,32.5,49.8,67.7]],[10,414.61,213.58,404.32,1.04847,1.72211,0.04944,[404.32,410.04,418.86,434.21,450.41,467.48],[10,16.1,25.6,42.2,59.5,77.4]],[20,571.71,227.47,409.75,1.09624,1.71804,0.036,[409.75,415.67,424.78,440.62,457.29,474.84],[20,26.0,35.3,51.8,69.0,86.9]],[30,770.2,241.72,414.82,1.1435,1.71449,0.02664,[414.82,420.94,430.35,446.65,463.8,481.81],[30,35.8,45.0,61.2,78.3,96.1]],[40,1016.59,256.41,419.43,1.19048,1.71106,0.01997,[419.43,425.75,435.44,452.22,469.82,488.28],[40,45.6,54.6,70.5,87.3,105.0]],[50,1317.91,271.62,423.44,1.23745,1.70725,0.01509,[423.44,429.95,439.94,457.17,475.22,494.11],[50,55.4,64.0,79.5,96.1,113.6]],[60,1681.78,287.5,426.63,1.28482,1.70242,0.01144,[426.63,433.34,443.61,461.29,479.76,499.06],[60,65.0,73.2,88.1,104.4,121.6]],[70,2116.83,304.28,428.65,1.33318,1.6956,0.00865,[428.65,435.56,446.1,464.21,483.07,502.74],[70,74.5,82.1,96.3,112.0,128.8]],[80,2633.2,322.39,428.81,1.38364,1.68499,0.00645,[428.81,435.91,446.72,465.22,484.43,504.42],[80,83.8,90.5,103.6,118.6,134.8]]];
const D=[0,.02,.05,.1,.15,.2],range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const inD=(v,d)=>{let i=1;while(i<D.length-1&&D[i]<d)i++;return v[i-1]+(v[i]-v[i-1])*(d-D[i-1])/(D[i]-D[i-1])};
export function sat(T){let i=1;while(i<R134.length-1&&R134[i][0]<T)i++;const a=R134[i-1],b=R134[i],u=(T-a[0])/10,l=j=>a[j]+u*(b[j]-a[j]),e=j=>Math.exp(Math.log(a[j])+u*Math.log(b[j]/a[j]));return {T,p:e(1),hf:l(2),hg:l(3),sf:l(4),sg:l(5),v:e(6),at:s=>{const d=s-l(5);return {h:inD(a[7],d)*(1-u)+inD(b[7],d)*u,T:inD(a[8],d)*(1-u)+inD(b[8],d)*u}}}}
const satTp=p=>{let lo=-50,hi=80;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(sat(m).p<p)lo=m;else hi=m}return lo};
// Simple cycle: evaporator a, condenser b in °C, compressor efficiency e, liquid cooled by u kelvin below b
export function cycle({a,b,e=1,u=0}){const A=sat(a),B=sat(b),h3=sat(b-u).hf,i=B.at(A.sg),w=(i.h-A.hg)/e,h2=A.hg+w,q=A.hg-h3,x=(h3-A.hf)/(A.hg-A.hf);return {A,B,h1:A.hg,h2,h2s:i.h,h3,w,q,x,cop:q/w,T2:i.T,r:B.p/A.p,carnot:(a+273.15)/(b-a),vol:A.v/q}}

const loopLab={
 title:'The loop that carries heat uphill',hint:'Drag the boiling line and the condensing line.',height:()=>360,start:{a:-20,b:50},demo:u=>({a:snap(mix(-30,5,wave(u)),1),b:40}),
 facts:cycle,
 draw(s,W){
  const g=axes(W,226,176,130,480,1.4,3.5,[200,300,400],[],'h in kJ/kg',''),f=cycle(s),L=p=>Math.log10(p),A=g.Y(L(f.A.p)),B=g.Y(L(f.B.p));let o=text(g.X(130)-6,40,'p in kPa','start',MUTED);for(const p of [50,200,1000,2000])o+=line(g.X(130)-4,g.Y(L(p)),g.X(130),g.Y(L(p)),MUTED)+text(g.X(130)-7,g.Y(L(p))+5,num(p,0),'end',MUTED);
  return g.svg+o+pathOf([...R134.map(r=>[g.X(r[2]),g.Y(L(r[1]))]),...R134.slice().reverse().map(r=>[g.X(r[3]),g.Y(L(r[1]))])],MUTED,1.6)+area([[g.X(f.h3),A],[g.X(f.h1),A],[g.X(f.h2),B],[g.X(f.h3),B]],WARM,.12,'none')+line(g.X(f.h3),A,g.X(f.h1),A,BLUE,4)+line(g.X(f.h1),A,g.X(f.h2),B,INK,3)+line(g.X(f.h2),B,g.X(f.h3),B,WARM,4)+line(g.X(f.h3),B,g.X(f.h3),A,INK,3)+bar(W,304,'Cooling',f.q/260,BLUE,num(f.q,0)+' kJ/kg')+bar(W,348,'Work of the compressor',f.w/260,INK,num(f.w,0)+' kJ/kg');
 },
 grips(s,W){const g=axes(W,226,176,130,480,1.4,3.5,[],[],'',''),f=cycle(s);return [grip('a',g.X((f.h3+f.h1)/2),g.Y(Math.log10(f.A.p)),'Boiling',num(s.a,0)+' °C'),grip('b',g.X((f.h3+f.h2)/2),g.Y(Math.log10(f.B.p)),'Condensing',num(s.b,0)+' °C')]},
 move(s,id,x,y,W){const T=snap(satTp(10**axes(W,226,176,130,480,1.4,3.5,[],[],'','').iy(y)),1);return id==='a'?{...s,a:clamp(T,-40,Math.min(15,s.b-10))}:{...s,b:clamp(T,Math.max(20,s.a+10),65)}},
 says(s){const f=cycle(s);return `It boils at ${num(s.a,0)} °C and condenses at ${num(s.b,0)} °C. COP = ${num(f.q,0)}/${num(f.w,0)} = ${num(f.cop,1)}. The ideal limit is ${num(f.carnot,1)}. ${s.b-s.a>65?'The lines are far apart: much work, little cooling.':s.b-s.a<35?'The lines are close: this is cheap cooling.':''} Behind the valve, ${num(100*f.x,0)}% is already vapour.`},
 goals:[{text:'Reach a COP of 6 or more.',done(s){return cycle(s).cop>=6}},{text:'Keep a freezer (−25 °C or colder) at a COP of 3 or more.',done(s){return s.a<=-25&&cycle(s).cop>=3}}],
};

const iceLab={
 title:'What ice does to a freezer',hint:'Let the ice grow. The freezer still needs 100 W of cooling.',height:()=>350,start:{d:0},demo:u=>({d:snap(mix(0,12,wave(u)),.5)}),
 // Freezer −18 °C, room 25 °C, condenser 40 °C. Gap 8 K without ice; ice and lost air flow add 2 K per mm
 facts({d}){const gap=8+2*d,c=cycle({a:-18-gap,b:40,e:.6});return {gap,T:-18-gap,cop:c.cop,P:100/c.cop,kwh:100/c.cop*8.76}},
 draw(s,W){
  const f=this.facts(s),t=s.d*2.2;let o='';for(let i=0;i<5;i++){const y=44+i*20;o+=rect(40,y-4-t/2.4,W*.42,8+t/1.2,BLUE,s.d>0?.22:0)+line(40,y,40+W*.42,y,INK,5)}
  return o+text(W*.42+58,64,'inside −18 °C','start',BLUE)+text(W*.42+58,90,`fluid ${num(f.T,0)} °C`,'start')+text(W*.42+58,116,`gap ${num(f.gap,0)} K`,'start',WARM)+bar(W,182,'COP',f.cop/2.2,BLUE,num(f.cop,2))+bar(W,230,'Electric power',f.P/110,WARM,num(f.P,0)+' W')+rail(0,14,W).draw(300,'Ice on the pipes',num(s.d,1)+' mm','0','14 mm');
 },
 grips(s,W){return [grip('d',rail(0,14,W).at(s.d),300,'Ice',num(s.d,1)+' mm')]},
 move(s,id,x,y,W){return {d:clamp(snap(rail(0,14,W).of(x),.5),0,14)}},
 says(s){const f=this.facts(s);return s.d===0?`Clean pipes: ${num(f.kwh,0)} kWh in a year.`:`Ice conducts badly and blocks the air. So the fluid must be colder, and the compressor works against a larger step: ${num(f.kwh,0)} kWh in a year, ${num(f.kwh-iceLab.facts({d:0}).kwh,0)} more than without ice. (A model.)`},
 goals:[{text:'Find how much ice raises the power by a third.',done(s){return Math.abs(iceLab.facts(s).P/iceLab.facts({d:0}).P-1.333)<.03}},{text:'Bring the fluid down to −40 °C.',done(s){return iceLab.facts(s).T===-40}}],
};

const homeLab={
 title:'One part paid, three parts free',hint:'Drag the weather. Drag the temperature of the radiators.',height:()=>400,start:{o:-5,r:45},demo:u=>({o:snap(mix(-15,12,wave(u)),1),r:35}),
 // Real heat pump: 45% of the Carnot limit, 5 K gaps. Power station: 40%
 facts({o,r}){const c=.45*(r+5+273.15)/(r+5-(o-5));return {c,free:c-1,fuel:40*c}},
 draw(s,W){
  const f=this.facts(s),u=(W-40)/7,y=70;return rect(20,y,u,30,WARM,.9)+text(20+u/2,y-8,'1 paid','middle',WARM)+rect(20+u,y,u*f.free,30,BLUE,.6)+text(24+u+u*f.free/2,y+50,`${num(f.free,1)} from outside`,'middle',BLUE)+text(W-20,y+80,`${num(f.c,1)} units of heat`,'end')+bar(W,186,'Heat pump, 100 units of fuel',f.fuel/260,WARM,num(f.fuel,0))+bar(W,232,'Gas boiler, 100 units of fuel',90/260,MUTED,'90')+rail(-20,15,W).draw(300,'Outside',num(s.o,0)+' °C','−20','15 °C')+rail(28,70,W).draw(368,'Water in the radiators',num(s.r,0)+' °C','28 floor','70 old radiator');
 },
 grips(s,W){return [grip('o',rail(-20,15,W).at(s.o),300,'Outside',num(s.o,0)+' °C'),grip('r',rail(28,70,W).at(s.r),368,'Radiators',num(s.r,0)+' °C')]},
 move(s,id,x,y,W){return id==='o'?{...s,o:clamp(snap(rail(-20,15,W).of(x),1),-20,15)}:{...s,r:clamp(snap(rail(28,70,W).of(x),1),28,70)}},
 says(s){const f=this.facts(s);return `COP = ${num(f.c,1)}. A power station of 40% needs 100 units of fuel for 40 units of electric energy. So the house gets ${num(f.fuel,0)} units of heat. ${f.fuel<=91?'Here, the heat pump hardly beats burning the gas at home.':s.r<=35?'A warm floor needs only lukewarm water. This is the best partner.':''} (45% of the Carnot limit.)`},
 goals:[{text:'Reach a COP of 3.3 at 0 °C or colder.',done(s){return s.o<=0&&homeLab.facts(s).c>=3.3}},{text:'Find a case that is no better than the gas boiler.',done(s){return homeLab.facts(s).fuel<=91}}],
};

const flashLab={
 title:'The part that boils away in the valve',hint:'Cool the liquid below its boiling point before the valve.',height:()=>404,start:{b:45,u:0},demo:u=>({b:45,u:snap(mix(0,25,wave(u)),1)}),
 facts:({b,u})=>({...cycle({a:-20,b,u}),h30:sat(b).hf}),
 draw(s,W){
  const f=this.facts(s),y=70,w=W-60;let o='';for(let i=0;i<40;i++){const v=Math.sin(i*12.9898+4)*43758.5,a=v-Math.floor(v),z=Math.sin(i*78.233+2)*23421.6,b=z-Math.floor(z);if(i/40<f.x*1.2)o+=`<circle cx="${n(W*.5+10+a*(w*.5-20))}" cy="${n(y-18+b*36)}" r="${n(3+3*b)}" fill="var(--paper)" stroke="${INK}"/>`}
  return rect(30,y-24,w*.42,48,BLUE,.6)+rect(W*.5,y-24,W*.5-30,48,BLUE,.35)+area([[30+w*.42,y-24],[W*.47,y-4],[W*.47,y+4],[30+w*.42,y+24]],INK,.7)+line(W*.47,y,W*.5,y,BLUE,4)+o+text(30,y+48,`${num(s.b-s.u,0)} °C, liquid`,'start',WARM)+text(W-30,y+48,`−20 °C, ${num(100*f.x,0)}% vapour`,'end',BLUE)+bar(W,162,'Cooling per kg',f.q/200,BLUE,num(f.q,0)+' kJ')+bar(W,210,'Work per kg',f.w/200,INK,num(f.w,0)+' kJ')+text(20,258,`COP ${num(f.cop,2)}`,'start',WARM)+rail(0,30,W).draw(306,'Cooled below boiling by',num(s.u,0)+' K','0','30 K')+rail(25,60,W).draw(376,'Condenser',num(s.b,0)+' °C','25','60 °C');
 },
 grips(s,W){return [grip('u',rail(0,30,W).at(s.u),306,'Cooled by',num(s.u,0)+' K'),grip('b',rail(25,60,W).at(s.b),376,'Condenser',num(s.b,0)+' °C')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap(rail(0,30,W).of(x),1),0,30)}:{...s,b:clamp(snap(rail(25,60,W).of(x),1),25,60)}},
 says(s){const f=this.facts(s);return `The valve keeps h = ${num(f.h3,0)}. At −20 °C, liquid has only ${num(f.A.hf,0)}. The rest must go into vapour: x = ${num(f.x,2)}. This vapour cannot cool any more, but the compressor must press it. ${s.u>0?`The ${num(s.u,0)} K bring ${num(f.h30-f.h3,0)} kJ more cooling for the same work.`:''}`},
 goals:[{text:'Bring the vapour behind the valve below 25%.',done(s){return flashLab.facts(s).x<.25}},{text:'With a condenser of 50 °C or more, reach a COP of 2.8.',done(s){return s.b>=50&&flashLab.facts(s).cop>=2.8}}],
};

const sizeLab={
 title:'Colder means a larger compressor',hint:'Drag the evaporator. Drag the efficiency of the compressor.',height:()=>390,start:{a:-5,e:75},demo:u=>({a:snap(mix(5,-45,wave(u)),1),e:75}),
 // 10 kW of cooling, condenser 40 °C
 facts({a,e}){const c=cycle({a,b:40,e:e/100});return {...c,m:10/c.q,V:3600*10*c.vol,P:10/c.cop}},
 draw(s,W){
  const f=this.facts(s),r=clamp(9*Math.cbrt(f.V),16,70);return `<circle cx="${n(W*.26)}" cy="92" r="${n(r)}" fill="${BLUE}" fill-opacity=".25" stroke="${INK}" stroke-width="2"/>`+text(W*.26,97,num(f.V,0),'middle')+text(W-20,54,'m³ of vapour per hour','end',BLUE)+text(W-20,80,`suction ${num(f.A.p,0)} kPa`,'end')+text(W-20,106,`ratio ${num(f.r,1)}`,'end')+text(W-20,132,`flow ${num(1000*f.m,0)} g/s`,'end')+bar(W,196,'Electric power for 10 kW of cooling',f.P/10,WARM,num(f.P,1)+' kW')+rail(-48,10,W).draw(280,'Evaporator',num(s.a,0)+' °C','−48','10 °C')+rail(50,100,W).draw(350,'Compressor',num(s.e,0)+'%','50%','100%');
 },
 grips(s,W){return [grip('a',rail(-48,10,W).at(s.a),280,'Evaporator',num(s.a,0)+' °C'),grip('e',rail(50,100,W).at(s.e),350,'Compressor',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(-48,10,W).of(x),1),-48,10)}:{...s,e:clamp(snap(rail(50,100,W).of(x),1),50,100)}},
 says(s){const f=this.facts(s);return `The flow of mass hardly changes. But cold vapour is thin: ${num(f.A.v,3)} m³/kg. The compressor must swallow ${num(f.V/sizeLab.facts({a:-5,e:75}).V,1)} times the volume at −5 °C. ${f.A.p<101?'The pressure is below that of the air. Every leak now sucks in air and water.':''}`},
 goals:[{text:'Find where the compressor must be four times as large as at −5 °C.',done(s){return Math.abs(sizeLab.facts(s).V/sizeLab.facts({a:-5,e:75}).V-4)<.2}},{text:'Bring the suction pressure just below 101 kPa.',done(s){const p=sizeLab.facts(s).A.p;return p<101.4&&p>94}}],
};

const twoLab={
 title:'Two stages with a stop in the middle',hint:'Drag the middle pressure. The flash vapour is taken out there.',height:()=>390,start:{m:2.7},demo:u=>({m:snap(mix(1.9,2.95,wave(u)),.02)}),
 // −40 to 40 °C, ideal machines. Flash tank: vapour goes to the second stage; the first stage outlet is cooled to dry vapour in the tank
 facts({m}){const p=10**m,Tm=satTp(p),A=sat(-40),B=sat(40),M=sat(Tm),w1=M.at(A.sg).h-A.hg,h2=A.hg+w1,m2=(h2-M.hf)/(M.hg-B.hf),w2=B.at(M.sg).h-M.hg,q=A.hg-M.hf,w=w1+m2*w2,o=cycle({a:-40,b:40});return {p,Tm,w1,w2:m2*w2,m2,q,w,cop:q/w,one:o.cop,T2:B.at(M.sg).T,T1:o.T2}},
 draw(s,W){
  const g=axes(W,206,150,1.75,3,1.8,2.6,[],[2,2.2,2.4,2.6],'','COP'),f=this.facts(s);let o='';for(const p of [100,200,500])o+=text(g.X(Math.log10(p)),224,p+(p===500?' kPa':''),'middle',MUTED);
  return g.svg+o+line(g.X(1.75),g.Y(f.one),g.X(3),g.Y(f.one),MUTED,1.4,dash)+text(W-14,g.Y(f.one)-7,`one stage ${num(f.one,2)}`,'end',MUTED)+pathOf(range(1.76,2.98,50).map(m=>[g.X(m),g.Y(this.facts({m}).cop)]),WARM,3)+bar(W,266,'Work of stage 1',f.w1/70,BLUE,num(f.w1,0)+' kJ')+bar(W,312,'Work of stage 2',f.w2/70,WARM,num(f.w2,0)+' kJ')+text(20,356,`stop at ${num(f.Tm,0)} °C`,'start')+text(W-20,356,`outlet ${num(f.T2,0)} °C`,'end')+text(20,380,`second stage: ${num(f.m2,2)} times the flow`,'start',MUTED);
 },
 grips(s,W){const g=axes(W,206,150,1.75,3,1.8,2.6,[],[],'','');return [grip('m',g.X(s.m),g.Y(this.facts(s).cop),'Middle pressure',num(10**s.m,0)+' kPa')]},
 move(s,id,x,y,W){return {m:clamp(snap(axes(W,206,150,1.75,3,1.8,2.6,[],[],'','').ix(x),.02),1.78,2.96)}},
 says(s){const f=this.facts(s);return `From 51 to 1017 kPa in one step is a ratio of 20. Now it is ${num(f.p/51.2,1)} and ${num(1016.6/f.p,1)}. ${Math.abs(f.p-228)<20?'Here both ratios are equal: √(51 × 1017) = 228 kPa. The best place is close to it.':''} The vapour from the first valve skips the first stage.`},
 goals:[{text:'Make both pressure ratios equal.',done(s){const p=10**s.m;return Math.abs(p/51.2/(1016.6/p)-1)<.12}},{text:'Beat one stage by 26% or more.',done(s){const f=twoLab.facts(s);return f.cop/f.one>=1.26}}],
};

const airLab={
 title:'Cold air without any other fluid',hint:'Drag the pressure ratio. Make the machines real.',height:()=>400,start:{r:2.5,e:100},demo:u=>({r:snap(mix(2,8,wave(u)),.1),e:100}),
 // Cabin air 295 K, outside 310 K, cp = 1.005
 facts({r,e}){const y=r**(2/7),T2=295+295*(y-1)*100/e,T4=310-310*(1-1/y)*e/100,q=1.005*(295-T4),w=1.005*(T2-295-(310-T4));return {T2,T4,q,w,cop:q/w}},
 draw(s,W){
  const g=axes(W,226,176,-.7,.4,150,600,[-.6,-.3,0,.3],[200,300,400,500],'s in kJ/(kg·K)','T in K'),f=this.facts(s),S=(T,p)=>1.005*Math.log(T/295)-.287*Math.log(p),X=(T,p)=>[g.X(S(T,p)),g.Y(T)],hi=range(f.T2,310,16).map(T=>X(T,s.r)),lo=range(f.T4,295,16).map(T=>X(T,1));
  return g.svg+line(...X(295,1),...hi[0],INK,3)+pathOf(hi,WARM,3)+line(...hi[16],...lo[0],INK,3)+pathOf(lo,BLUE,3)+text(20,292,`cold air: ${num(f.T4-273,0)} °C`,'start',BLUE)+text(W-14,292,`COP ${num(f.cop,2)}`,'end',WARM)+rail(1.5,10,W).draw(334,'Pressure ratio',num(s.r,1),'','')+rail(70,100,W).draw(388,'Both machines',num(s.e,0)+'%','','');
 },
 grips(s,W){return [grip('r',rail(1.5,10,W).at(s.r),334,'Pressure ratio',num(s.r,1)),grip('e',rail(70,100,W).at(s.e),388,'Machines',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(1.5,10,W).of(x),.1),1.5,10)}:{...s,e:clamp(snap(rail(70,100,W).of(x),1),70,100)}},
 says(s){const f=this.facts(s);return `Press the air (up to ${num(f.T2-273,0)} °C), cool it outside, let it work in a turbine. It gives ${num(f.q,0)} kJ of cooling for ${num(f.w,0)} kJ of work. ${s.e<90?'Losses hurt twice here: both machines handle far more work than the difference.':'A low ratio is efficient, but the air is hardly cold.'} Airplanes use this: light, and compressed air is there anyway.`},
 goals:[{text:'Blow air of −40 °C or colder.',done(s){return airLab.facts(s).T4<=233}},{text:'Show that real machines can push the COP below 0.8.',done(s){return airLab.facts(s).cop<.8}}],
};

const heatLab={
 title:'Cold from heat',hint:'Drag all three temperatures. No compressor is needed.',height:()=>430,start:{g:90,o:35,c:7},demo:u=>({g:snap(mix(60,180,wave(u)),2),o:35,c:7}),
 facts({g,o,c}){const G=g+273.15,O=o+273.15,C=c+273.15,e=Math.max(0,1-O/G),r=C/(O-C);return {e,r,max:e*r}},
 draw(s,W){
  const f=this.facts(s),q=clamp(f.max/4,0,1);return rect(20,40,76,28,WARM,.85)+text(58,59,`${num(s.g,0)} °C`,'middle')+rect(W/2-38,112,76,28,MUTED,.4)+text(W/2,131,`${num(s.o,0)} °C`,'middle')+rect(W-96,40,76,28,BLUE,.6)+text(W-58,59,`${num(s.c,0)} °C`,'middle')+arrow(96,62,W/2-40,116,WARM,5)+arrow(W-96,62,W/2+40,116,BLUE,2+6*q)+text(58,30,'heat pays','middle',WARM)+text(W-58,30,'cold room','middle',BLUE)+arrow(100,48,W-100,48,INK,2+4*f.e)+text(W/2,40,`work ${num(100*f.e,0)}%`,'middle')+bar(W,182,'Best cooling per unit of heat',q,BLUE,num(f.max,2))+rail(50,200,W).draw(252,'Driving heat',num(s.g,0)+' °C','50','200 °C')+rail(20,50,W).draw(322,'Outside',num(s.o,0)+' °C','20','50 °C')+rail(-30,15,W).draw(392,'Cold room',num(s.c,0)+' °C','−30','15 °C');
 },
 grips(s,W){return [grip('g',rail(50,200,W).at(s.g),252,'Heat',num(s.g,0)+' °C'),grip('o',rail(20,50,W).at(s.o),322,'Outside',num(s.o,0)+' °C'),grip('c',rail(-30,15,W).at(s.c),392,'Cold room',num(s.c,0)+' °C')]},
 move(s,id,x,y,W){const [a,b,d]={g:[50,200,2],o:[20,50,1],c:[-30,15,1]}[id];return {...s,[id]:clamp(snap(rail(a,b,W).of(x),d),a,b)}},
 says(s){const f=this.facts(s);return `Think of an ideal engine that drives an ideal refrigerator: ${num(f.e,3)} × ${num(f.r,1)} = ${num(f.max,2)}. ${f.max<.7?'So little is hardly worth a machine.':s.g<=95?'The sun or waste heat of an engine is enough for this.':''} Real machines reach 0.7 with one step and 1.2 with two.`},
 goals:[{text:'With heat of 80 °C or less, reach 2 units of cooling per unit of heat.',done(s){return s.g<=80&&heatLab.facts(s).max>=2}},{text:'Freeze at −20 °C with 1 unit or more, with 35 °C outside.',done(s){return s.c<=-20&&s.o>=35&&heatLab.facts(s).max>=1}}],
};

const yearLab={
 title:'Cold days count four times',hint:'Drag the outside temperature. Choose the size of the heat pump.',height:()=>390,start:{o:5,P:8},demo:u=>({o:snap(mix(15,-15,wave(u)),1),P:8}),
 // House: 250 W per K below 20 °C. COP 45% of Carnot to 40 °C, gap 5 K. Heat output falls 1.5% per K below 7 °C
 facts({o,P}){const q=.25*(20-o),c=.45*313.15/(40-o+5),max=P*(1+.015*(o-7)),h=Math.min(q,max),b=q-h;return {q,c,max,h,b,e:h/c+b}},
 draw(s,W){
  const g=axes(W,216,166,-18,18,0,16,[-15,-5,5,15],[4,8,12,16],'outside in °C','kW'),f=this.facts(s),L=k=>range(-18,18,60).map(o=>[g.X(o),g.Y(this.facts({...s,o})[k])]);
  return g.svg+pathOf(L('q'),INK,2)+pathOf(L('max'),BLUE,1.6)+pathOf(L('e'),WARM,3)+text(W-14,52,'black: heat the house needs','end')+text(W-14,72,'blue: the pump can give','end',BLUE)+text(W-14,92,'warm: electric power','end',WARM)+text(20,284,`COP ${num(f.c,1)}, power ${num(f.e,1)} kW`,'start',WARM)+(f.b>0?text(W-14,284,`heater ${num(f.b,1)} kW`,'end'):'')+rail(4,14,W).draw(342,'Size of the heat pump',num(s.P,1)+' kW at 7 °C','4','14 kW');
 },
 grips(s,W){const g=axes(W,216,166,-18,18,0,16,[],[],'','');return [grip('o',g.X(s.o),g.Y(this.facts(s).e),'Outside',num(s.o,0)+' °C'),grip('P',rail(4,14,W).at(s.P),342,'Size',num(s.P,1)+' kW')]},
 move(s,id,x,y,W){return id==='o'?{...s,o:clamp(snap(axes(W,216,166,-18,18,0,16,[],[],'','').ix(x),1),-18,18)}:{...s,P:clamp(snap(rail(4,14,W).of(x),.5),4,14)}},
 says(s){const f=this.facts(s);return `The house needs ${num(f.q,1)} kW. In the cold, it needs more heat, and the COP falls as well. So the power grows with the square of the difference. ${f.b>0?`The pump is too small now. A simple heater must add ${num(f.b,1)} kW, with a COP of 1.`:''}`},
 goals:[{text:'Find where a pump of 8 kW is just large enough.',done(s){const f=yearLab.facts(s);return s.P===8&&Math.abs(f.q-f.max)<.22}},{text:'Get through −15 °C without the heater.',done(s){return s.o<=-15&&yearLab.facts(s).b<=0}}],
};

const gapLab={
 title:'The price of a small heat exchanger',hint:'Drag the size of both heat exchangers.',height:()=>390,start:{A:.5},demo:u=>({A:snap(mix(.3,4,wave(u)),.05)}),
 // Cold room 255 K, outside 295 K. Gap 8 K at size 1. Cycle: 60% of Carnot. Cooling 10 kW. Costs in thousand per year
 facts({A}){const d=8/A,c=.6*(255-d)/(40+2*d),P=10/c;return {d,c,P,k:P*1.2,m:.9*A,t:P*1.2+.9*A}},
 draw(s,W){
  const f=this.facts(s),Y=T=>150-(T-230)*1.3,g=axes(W,326,120,0,4,0,14,[1,2,3,4],[4,8,12],'size','cost per year');
  return line(30,Y(295),W-120,Y(295),WARM,2)+line(30,Y(255),W-120,Y(255),BLUE,2)+line(30,Y(Math.min(320,295+f.d)),W-120,Y(Math.min(320,295+f.d)),INK,3)+line(30,Y(255-f.d),W-120,Y(255-f.d),INK,3)+text(W-112,Y(295)+5,'outside 295','start',WARM)+text(W-112,Y(255)+5,'room 255','start',BLUE)+text(40,Y(275)+5,`gap ${num(f.d,0)} K on both sides`,'start')+text(20,178,`COP ${num(f.c,2)}, ${num(f.P,1)} kW`,'start',WARM)+g.svg+pathOf(range(.3,4,50).map(A=>[g.X(A),g.Y(this.facts({A}).t)]).filter(p=>p[1]>206),INK,3)+pathOf(range(.3,4,50).map(A=>[g.X(A),g.Y(this.facts({A}).k)]).filter(p=>p[1]>206),WARM,1.6)+line(g.X(0),g.Y(0),g.X(4),g.Y(3.6),BLUE,1.6);
 },
 grips(s,W){const g=axes(W,326,120,0,4,0,14,[],[],'','');return [grip('A',g.X(s.A),g.Y(Math.min(14,this.facts(s).t)),'Size',num(s.A,2))]},
 move(s,id,x,y,W){return {A:clamp(snap(axes(W,326,120,0,4,0,14,[],[],'','').ix(x),.05),.3,4)}},
 says(s){const f=this.facts(s);return `The fluid must be ${num(f.d,0)} K colder than the room and ${num(f.d,0)} K hotter than the air. So the compressor sees a step of ${num(40+2*f.d,0)} K in place of 40 K. Electric energy costs ${num(f.k,1)}, the exchangers ${num(f.m,1)}. ${f.t<gapLab.facts({A:1.75}).t+.03?'This is about the best size.':''}`},
 goals:[{text:'Find the cheapest size.',done(s){return gapLab.facts(s).t<Math.min(...range(.5,4,140).map(A=>gapLab.facts({A}).t))+.03}},{text:'Bring the gap down to 3 K.',done(s){return gapLab.facts(s).d<=3}}],
};

const deepLab={
 title:'Down towards zero',hint:'Drag the cold temperature. Share the way among several cycles.',height:()=>400,start:{t:2.3,k:1},demo:u=>({t:snap(mix(2.4,.65,wave(u)),.01),k:1}),
 // Heat goes out at 300 K. Real machines of one stage reach 45% of Carnot, minus 9 points per factor of 2 in T above 1.3; stages split the way evenly
 facts({t,k}){const T=10**t,w=300/T-1,r=(300/T)**(1/k),e=clamp(.5-.16*Math.max(0,Math.log(r)-.25),0,.5);const x=e>0?(1+(r-1)/e)**k-1:Infinity;return {T,w,r,e,real:x}},
 draw(s,W){
  const g=axes(W,206,156,.55,2.45,0,80,[],[20,40,60,80],'','least work in J per J'),f=this.facts(s);let o='';for(const [T,a] of [[4.2,'4.2'],[20,'20'],[77,'77'],[255,'255 K']])o+=text(g.X(Math.log10(T)),224,a,'middle',MUTED);
  return g.svg+o+pathOf(range(.575,2.45,90).map(t=>[g.X(t),g.Y(Math.min(80,300/10**t-1))]),BLUE,3)+bar(W,266,'Ideal machine',Math.log10(1+f.w)/4,BLUE,num(f.w,f.w<10?1:0)+' J')+bar(W,314,'Real machine',f.e>0?Math.min(1,Math.log10(1+f.real)/4):1,WARM,f.e>0?num(f.real,f.real<10?1:0)+' J':'does not get there')+rail(1,6,W).draw(376,'Cycles, one above the other',num(s.k,0),'1','6');
 },
 grips(s,W){const g=axes(W,206,156,.55,2.45,0,80,[],[],'','');return [grip('t',g.X(s.t),g.Y(Math.min(80,this.facts(s).w)),'Cold side',num(10**s.t,10**s.t<20?1:0)+' K'),grip('k',rail(1,6,W).at(s.k),376,'Cycles',num(s.k,0))]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(axes(W,206,156,.55,2.45,0,80,[],[],'','').ix(x),.01),.6,2.42)}:{...s,k:clamp(Math.round(rail(1,6,W).of(x)),1,6)}},
 says(s){const f=this.facts(s);return `Each joule at ${num(f.T,f.T<20?1:0)} K costs at least 300/${num(f.T,f.T<20?1:0)} − 1 = ${num(f.w,1)} J. ${s.k>1?`Each cycle covers a temperature ratio of only ${num(f.r,1)}.`:'One cycle must cover the whole way.'} ${f.e===0?'This is too much for one machine. Add cycles.':''} (The bars grow by powers of ten. The losses are a model.)`},
 goals:[{text:'Reach liquid helium, 4.2 K, with a real machine.',done(s){const f=deepLab.facts(s);return Math.abs(f.T-4.2)<.15&&f.e>0}},{text:'Cool at 77 K with 12 J or less per joule.',done(s){const f=deepLab.facts(s);return Math.abs(f.T-77)<2.5&&f.real<=12}}],
};

// Evaporating at −15 °C (water: 5 °C), condensing at 30 °C, ideal cycle: p1, p2 in kPa, COP, cm³ of vapour per kJ, outlet °C, climate effect (kg CO2 per kg), burns or poisonous
export const FLUIDS=[['R134a',163.9,770.2,4.61,816,37,1400,'safe'],['Propane',291.6,1079,4.55,551,37,3,'burns'],['Isobutane',89.1,404.7,4.68,1517,30,3,'burns'],['Ammonia',236.1,1166.5,4.77,461,99,0,'poisonous'],['CO₂',2290.8,7213.7,2.69,125,70,1,'high pressure'],['Water',.87,4.25,9.61,61657,137,0,'safe']];
const fluidLab={
 title:'No perfect fluid',hint:'Drag along the list. Compare the bars.',height:()=>400,start:{i:0},demo:u=>({i:Math.min(5,Math.floor(6*u))}),
 facts:({i})=>{const f=FLUIDS[i];return {name:f[0],p1:f[1],p2:f[2],cop:f[3],v:f[4],T2:f[5],g:f[6],s:f[7],r:f[2]/f[1]}},
 draw(s,W){
  const f=this.facts(s),l=(x,a,b)=>clamp((Math.log10(x)-a)/(b-a),0.01,1);return text(20,36,f.name,'start',WARM)+text(W-20,36,f.s,'end',f.s==='safe'?BLUE:WARM)+bar(W,72,'Low pressure',l(f.p1,-.5,4),BLUE,num(f.p1,f.p1<10?1:0)+' kPa')+bar(W,118,'High pressure',l(f.p2,-.5,4),WARM,num(f.p2,f.p2<10?1:0)+' kPa')+bar(W,164,'Vapour for each kJ',l(f.v,1.5,5),MUTED,f.v>5000?num(f.v/1000,0)+' litres':num(f.v,0)+' cm³')+bar(W,210,'COP',f.cop/10,INK,num(f.cop,1))+bar(W,256,'Outlet of the compressor',f.T2/150,WARM,num(f.T2,0)+' °C')+bar(W,302,'Climate effect of 1 kg',l(f.g+1,0,3.3),INK,f.g>0?`${num(f.g,0)} kg CO₂`:'none')+rail(0,5,W).draw(368,'Fluid',f.name,'','');
 },
 grips(s,W){return [grip('i',rail(0,5,W).at(s.i),368,'Fluid',FLUIDS[s.i][0])]},
 move(s,id,x,y,W){return {i:clamp(Math.round(rail(0,5,W).of(x)),0,5)}},
 says(s){return ['It does not burn and is not poisonous. But 1 kg that leaks counts like 1400 kg of CO₂.','A very good fluid for heat pumps. It burns, so the amount in a house is small.','In most new home refrigerators. Its pressure is low, so the machine is quiet. 50 g are enough.','The classic of large cold stores. You smell it long before it is dangerous. The outlet gets hot.','Tiny compressors, but thick walls. Near its critical point (31 °C), the simple cycle is weak. For hot water, it is excellent.','No danger at all, but it freezes at 0 °C, and the compressor must swallow enormous volumes in a vacuum. (Shown for 5 °C.)'][s.i]},
 goals:[{text:'Find the fluid with the smallest compressor.',done:s=>s.i===4},{text:'Find the fluid that works in a deep vacuum.',done:s=>s.i===5}],
};
export const fridgeLabs={'ref-loop':loopLab,'ref-ice':iceLab,'ref-home':homeLab,'ref-flash':flashLab,'ref-size':sizeLab,'ref-two':twoLab,'ref-air':airLab,'ref-heat':heatLab,'ref-year':yearLab,'ref-gap':gapLab,'ref-deep':deepLab,'ref-fluid':fluidLab};
