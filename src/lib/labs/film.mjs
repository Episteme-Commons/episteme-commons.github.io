// Figures to play with for fluids: sticking layers, viscosity, films, tubes, bubbles, bearings, thin gas.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {pg} from './moist.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const frac=v=>v-Math.floor(v),rnd=(i,k)=>frac(Math.sin(i*12.9898+k*78.233)*43758.5);
const ground=(a,b,y)=>line(a,y,b,y,INK,3)+range(a+8,b-4,14).map(x=>line(x,y,x-6,y+7,MUTED,1)).join('');
const len=m=>m<1e-6?num(m*1e9,m<1e-8?1:0)+' nm':m<1e-3?num(m*1e6,m<1e-5?1:0)+' µm':m<1?num(m*1e3,m<.01?1:0)+' mm':num(m,m<10?1:0)+' m';

const pushLab={
 title:'Push it sideways and wait',hint:'Drag the force. Then let time pass.',height:()=>350,start:{F:20,t:2},demo:u=>({F:30,t:snap(mix(0,10,wave(u)),.25)}),
 // Rubber: shear modulus 100 Pa·scale; honey 100 Pa·s. Stress in Pa. Lean = stress/G or stress·t/μ
 facts:({F,t})=>({solid:F/100*(1-Math.exp(-t*4)),fluid:F*t/100,rate:F/100}),
 draw(s,W){const f=this.facts(s),w=(W-70)/2-34,h=90,y=140,B=(x,k,c)=>{const d=clamp(k*32,0,34);return area([[x,y],[x+w,y],[x+w+d,y-h],[x+d,y-h]],c,.35)+range(1,4,3).map(i=>line(x+d*i/5,y-h*i/5,x+w+d*i/5,y-h*i/5,INK,1)).join('')+arrow(x+d-2,y-h-9,x+d+10+s.F*1.1,y-h-9,WARM,3)+ground(x-6,x+w+8,y)};return B(24,f.solid,MUTED)+B(W/2+14,f.fluid,WARM)+text(24,y+30,'rubber','start',MUTED)+text(W/2+14,y+30,'honey','start',WARM)+text(24,y+52,num(f.solid,2),'start')+text(W/2+14,y+52,`${num(f.fluid,2)}${f.fluid>1.06?' and on':''}`,'start')+rail(0,40,W).draw(248,'Shear stress',num(s.F,0)+' Pa','0','40 Pa')+rail(0,10,W).draw(318,'Time',num(s.t,1)+' s','0','10 s')},
 grips(s,W){return [grip('F',rail(0,40,W).at(s.F),248,'Shear stress',num(s.F,0)+' Pa'),grip('t',rail(0,10,W).at(s.t),318,'Time',num(s.t,1)+' s')]},
 move(s,id,x,y,W){return id==='F'?{...s,F:clamp(snap(rail(0,40,W).of(x),1),0,40)}:{...s,t:clamp(snap(rail(0,10,W).of(x),.25),0,10)}},
 says(s){const f=this.facts(s);return s.F===0?'Without a load, both rest.':`The rubber leans over by ${num(s.F/100,2)} and holds. Its angle answers the force. The honey keeps moving at ${num(f.rate,2)} each second. Its speed answers the force. Even a tiny force moves it, if you wait.`},
 goals:[{text:'With 5 Pa or less, let the honey lean over more than the rubber.',done(s){const f=pushLab.facts(s);return s.F>0&&s.F<=5&&f.fluid>f.solid*1.5}},{text:'Bring the honey to 2 or more.',done(s){return pushLab.facts(s).fluid>=2}}],
};

const pointLab={
 title:'How small may “a point” be?',hint:'Shrink the cube of air. Look at how its density jumps.',height:()=>380,start:{e:-6},demo:u=>({e:snap(mix(-5.5,-8.4,wave(u)),.1)}),
 facts({e}){const L=10**e,N=2.45e25*L**3;return {L,N,j:1/Math.sqrt(N),Kn:6.8e-8/L}},
 draw(s,W){const f=this.facts(s),g=axes(W,170,130,0,30,0,2,[],[1],'time','density');const P=range(0,60,60).map(i=>[g.X(i/2),g.Y(clamp(1+f.j*2*(rnd(i,3)+rnd(i,4)+rnd(i,5)-1.5),0,2))]);return g.svg+line(g.X(0),g.Y(1),g.X(30),g.Y(1),MUTED,1,dash)+pathOf(P,f.j<.02?BLUE:WARM,2.4)+bar(W,250,'Jumps of the density',clamp(1+Math.log10(f.j)/5,0.01,1),f.j<.02?BLUE:WARM,f.j<.0001?'below 0.01%':num(100*f.j,f.j<.01?2:0)+'%')+rail(-8.6,-5,W).draw(330,'Side of the cube',len(f.L),'2.5 nm','10 µm')},
 grips(s,W){return [grip('e',rail(-8.6,-5,W).at(s.e),330,'Side',len(10**s.e))]},
 move(s,id,x,y,W){return {e:clamp(snap(rail(-8.6,-5,W).of(x),.1),-8.6,-5)}},
 says(s){const f=this.facts(s);return `The cube holds ${f.N>=1e6?num(f.N/1e6,f.N<1e7?1:0)+' million':num(f.N,f.N<10?1:0)} molecules. ${f.j<.01?'They come and go, but the mean stays. So “the density at a point” has a meaning.':f.j<.2?'The number of molecules in it changes all the time. The model starts to fail.':'Now there is no density any more, only single molecules.'}`},
 goals:[{text:'Find the size at which the density jumps by about 1%.',done(s){const j=pointLab.facts(s).j;return j>.008&&j<.013}},{text:'Shrink the cube to a single molecule.',done(s){return pointLab.facts(s).N<1.7}}],
};

const filmLab={
 title:'Layers that pull each other along',hint:'Drag the plate up or down. Change its speed and the fluid.',height:()=>430,start:{h:1,V:.4,m:1},demo:u=>({h:1,V:snap(mix(0,1,wave(u)),.05),m:1}),
 // m: 0 water 0.001, 1 olive oil 0.08, 2 glycerine 1.5
 facts({h,V,m}){const mu=[.001,.08,1.5][m];return {mu,g:V/(h/1000),t:mu*V/(h/1000)}},
 draw(s,W){const f=this.facts(s),y=160,t=y-s.h*42,a=44,b=W-30;let o=ground(20,W-20,y)+rect(20,t,W-40,y-t,WARM,[.04,.12,.22][s.m])+rect(20,t-10,W-40,10,INK,.8);for(const k of range(.2,1,4))o+=arrow(a,y-k*(y-t),a+Math.max(2,k*s.V*(b-a)),y-k*(y-t),BLUE,2);return o+line(a,y,a+s.V*(b-a),t,INK,1.6)+text(20,200,`du/dy = ${num(f.g,0)} 1/s`,'start',BLUE)+text(W-20,200,`τ = ${num(f.t,f.t<10?2:0)} Pa`,'end',WARM)+rail(0,1,W).draw(278,'Speed of the plate',num(s.V,2)+' m/s','0','1 m/s')+rail(0,2,W).draw(352,'Fluid',['water','olive oil','glycerine'][s.m],'water','glycerine')},
 grips(s,W){return [grip('h',W-42,160-s.h*42-5,'Gap',num(s.h,1)+' mm'),grip('V',rail(0,1,W).at(s.V),278,'Speed',num(s.V,2)+' m/s'),grip('m',rail(0,2,W).at(s.m),352,'Fluid',['water','olive oil','glycerine'][s.m])]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap((155-y)/42,.1),.2,2.6)}:id==='V'?{...s,V:clamp(snap(rail(0,1,W).of(x),.05),0,1)}:{...s,m:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){const f=this.facts(s);return `The lowest layer sticks to the floor, the highest one to the plate. Between them, the speed grows evenly: ${num(s.V,2)} m/s over ${num(s.h,1)} mm. Times μ = ${f.mu} Pa·s, this gives ${num(f.t,f.t<10?2:0)} Pa.`},
 goals:[{text:'With olive oil, reach 100 Pa.',done(s){return s.m===1&&filmLab.facts(s).t>=100}},{text:'Move the plate on glycerine with less than 200 Pa, at 0.3 m/s or more.',done(s){return s.m===2&&s.V>=.3&&filmLab.facts(s).t<200}}],
};

export const muAir=T=>1.716e-5*((T+273.15)/273.15)**1.5*(273.15+111)/(T+273.15+111);
export const muWater=T=>2.414e-5*10**(247.8/(T+133.15));
export const muOil=T=>.35*Math.exp(-.045*(T-20)+.00013*(T-20)**2);
const warmLab={
 title:'Heat makes oil thin and air thick',hint:'Drag the temperature.',height:()=>340,start:{T:20},demo:u=>({T:snap(mix(5,95,wave(u)),1)}),
 facts:({T})=>({air:muAir(T),water:muWater(T),oil:muOil(T)}),
 draw(s,W){const g=axes(W,260,210,0,100,0,1.8,[0,25,50,75,100].filter(v=>v%50===0),[.5,1,1.5],'T in °C','μ compared with 20 °C'),r={air:muAir(20),water:muWater(20),oil:muOil(20)},c={air:BLUE,water:INK,oil:WARM},f=this.facts(s);let o='',i=0;for(const k of ['air','water','oil']){const h={air:muAir,water:muWater,oil:muOil}[k];o+=pathOf(range(0,100,80).map(T=>[T,h(T)/r[k]]).filter(q=>q[1]<=1.8).map(q=>[g.X(q[0]),g.Y(q[1])]),c[k],3)+`<circle cx="${n(g.X(s.T))}" cy="${n(g.Y(Math.min(1.8,f[k]/r[k])))}" r="4" fill="${c[k]}"/>`+text(W-14,58+22*i++,`${k} ${num(f[k]/r[k],2)}`,'end',c[k])}return g.svg+line(g.X(s.T),g.Y(0),g.X(s.T),g.Y(1.8),MUTED,1,dash)+o},
 grips(s,W){const g=axes(W,260,210,0,100,0,1.8,[],[],'','');return [grip('T',g.X(s.T),g.Y(0),'Temperature',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return {T:clamp(snap(axes(W,260,210,0,100,0,1.8,[],[],'','').ix(x),1),0,100)}},
 says(s){const f=this.facts(s);return `At ${num(s.T,0)} °C: air ${num(f.air*1e3,3)}, water ${num(f.water*1e3,2)}, engine oil ${num(f.oil*1e3,0)} thousandths of a Pa·s. In a liquid, molecules must break out of a cage, and heat helps. In a gas, faster molecules carry more speed from layer to layer.`},
 goals:[{text:'Find where water has half the viscosity of 20 °C.',done(s){return Math.abs(muWater(s.T)/muWater(20)-.5)<.015}},{text:'Bring the oil down to one tenth.',done(s){return muOil(s.T)/muOil(20)<=.1}}],
};

const slopeLab={
 title:'A block on a film of oil',hint:'Tilt the slope. Change the film.',height:()=>410,start:{a:15,h:.1},demo:u=>({a:snap(mix(4,40,wave(u)),1),h:.1}),
 // 10 kg, 0.05 m², 0.05 Pa·s
 facts({a,h}){const G=98.1*Math.sin(a*Math.PI/180);return {G,V:G*h/1000/(.05*.05),t:G/.05}},
 draw(s,W){const f=this.facts(s),A=s.a*Math.PI/180,x0=30,y0=176,L=Math.min((W-70)/Math.cos(A),150/Math.max(.05,Math.sin(A))),X=d=>x0+d*Math.cos(A),Y=d=>y0-d*Math.sin(A),d=L*.62,p=(u,v)=>[X(d+u)-v*Math.sin(A),Y(d+u)-v*Math.cos(A)];return line(x0,y0,X(L),Y(L),INK,3)+line(x0,y0,X(L),y0,MUTED,1.4)+area([p(-26,0),p(26,0),p(26,2+s.h*18),p(-26,2+s.h*18)],WARM,.6,'none')+area([p(-26,2+s.h*18),p(26,2+s.h*18),p(26,30+s.h*18),p(-26,30+s.h*18)],BLUE,.4)+arrow(...p(-26,18),...p(-34-Math.min(60,f.V*16),18),BLUE,3)+text(W-16,204,`${num(f.V,2)} m/s`,'end',BLUE)+text(20,204,`pull ${num(f.G,0)} N`,'start',WARM)+rail(1,45,W).draw(282,'Slope',num(s.a,0)+'°','1°','45°')+rail(.02,.5,W).draw(356,'Film of oil',num(s.h,2)+' mm','0.02','0.5 mm')},
 grips(s,W){return [grip('a',rail(1,45,W).at(s.a),282,'Slope',num(s.a,0)+'°'),grip('h',rail(.02,.5,W).at(s.h),356,'Film',num(s.h,2)+' mm')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(1,45,W).of(x),1),1,45)}:{...s,h:clamp(snap(rail(.02,.5,W).of(x),.02),.02,.5)}},
 says(s){const f=this.facts(s);return `The block speeds up until the oil pulls back with the same ${num(f.G,0)} N. Then τ = ${num(f.t,0)} Pa, and V = τ·h/μ = ${num(f.V,2)} m/s. ${s.a<4?'Even a tiny slope moves it. A dry block would stay.':'Twice the film, twice the speed.'} (10 kg, 0.05 m², 0.05 Pa·s)`},
 goals:[{text:'Let the block slide at 2 m/s on 30°.',done(s){return s.a===30&&Math.abs(slopeLab.facts(s).V-2)<.25}},{text:'On 40° or more, keep it below 1 m/s.',done(s){return s.a>=40&&slopeLab.facts(s).V<1}}],
};

const KIND=[['paste',g=>g>0?30+.3*g:0],['paint',g=>9*Math.sqrt(g)],['oil',g=>.8*g],['starch',g=>.08*g**1.5]];
const kindLab={
 title:'Four characters',hint:'Choose a fluid. Then stir faster.',height:()=>410,start:{k:2,g:40},demo:u=>({k:1,g:snap(mix(2,100,wave(u)),2)}),
 facts({k,g}){const t=KIND[k][1](g);return {t,a:t/g}},
 draw(s,W){const g=axes(W,226,176,0,100,0,90,[20,40,60,80,100].filter(v=>v%40===0),[30,60,90],'du/dy in 1/s','τ in Pa'),f=this.facts(s);let o='';KIND.forEach((K,i)=>{o+=pathOf([...(i?[]:[[g.X(0),g.Y(0)]]),...range(i?0:.01,100,60).map(v=>[g.X(v),g.Y(K[1](v))])],i===s.k?WARM:MUTED,i===s.k?3.4:1.3)});return g.svg+o+line(g.X(0),g.Y(0),g.X(s.g),g.Y(f.t),BLUE,2,dash)+bar(W,304,'Apparent viscosity τ/(du/dy)',f.a/3,BLUE,num(f.a,2)+' Pa·s')+rail(0,3,W).draw(368,'Fluid',KIND[s.k][0],'','')},
 grips(s,W){const g=axes(W,226,176,0,100,0,90,[],[],'','');return [grip('g',g.X(s.g),g.Y(this.facts(s).t),'Rate of shear',num(s.g,0)+' 1/s'),grip('k',rail(0,3,W).at(s.k),368,'Fluid',KIND[s.k][0])]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(snap(axes(W,226,176,0,100,0,90,[],[],'','').ix(x),2),2,100)}:{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){return ['Below 30 Pa, nothing moves. So toothpaste stays on the brush. Above, it flows easily.','The faster you brush, the thinner it gets. On the wall, it is thick again and does not run.','A straight line through zero: Newton’s law. The dashed slope is always the same.','Stir slowly, and it flows. Hit it, and it is almost solid.'][s.k]},
 goals:[{text:'Find a fluid that gets thicker when you stir it faster.',done:s=>s.k===3},{text:'Bring the paint down to an apparent viscosity of 1 Pa·s.',done(s){return s.k===1&&Math.abs(kindLab.facts(s).a-1)<.04}}],
};

const tubeLab={
 title:'Water that climbs',hint:'Drag the width of the tube. Then change the contact angle.',height:()=>430,start:{d:2,q:10},demo:u=>({d:snap(mix(5,.6,wave(u)),.1),q:10}),
 // rho g = 9810, sigma = 0.073
 facts:({d,q})=>({h:4*.073*Math.cos(q*Math.PI/180)/(9810*d/1000)*1000}),
 draw(s,W){const f=this.facts(s),y=170,k=2.6,w=8+s.d*7,x=W*.36,t=y-clamp(f.h*k,-50,140),b=w/2*Math.cos(s.q*Math.PI/180)*.8;return rect(20,y,W-40,62,BLUE,.35)+rect(x-w/2-4,24,4,196,MUTED,.5)+rect(x+w/2,24,4,196,MUTED,.5)+rect(x-w/2,24,w,Math.max(0,196),'var(--paper)',1)+`<path d="M${n(x-w/2)} ${n(t-b)}Q${n(x)} ${n(t+b)} ${n(x+w/2)} ${n(t-b)}V220H${n(x-w/2)}Z" fill="${BLUE}" fill-opacity=".5" stroke="${BLUE}"/>`+text(W-16,60,`${num(f.h,1)} mm`,'end',BLUE)+text(W-16,86,f.h>0?'above the surface':f.h<0?'below the surface':'','end',MUTED)+rail(.2,6,W).draw(292,'Inner diameter',num(s.d,1)+' mm','0.2','6 mm')+rail(0,150,W).draw(366,'Contact angle',num(s.q,0)+'°','0° clean glass','150° wax')},
 grips(s,W){return [grip('d',rail(.2,6,W).at(s.d),292,'Diameter',num(s.d,1)+' mm'),grip('q',rail(0,150,W).at(s.q),366,'Contact angle',num(s.q,0)+'°')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(.2,6,W).of(x),.1),.2,6)}:{...s,q:clamp(snap(rail(0,150,W).of(x),5),0,150)}},
 says(s){const f=this.facts(s);return s.q===90?'At 90°, the edge pulls only sideways. The water neither climbs nor sinks.':`The edge pulls ${f.h>0?'up':'down'}. Its length grows with d, the weight with d². So half the diameter means twice the height. ${Math.abs(f.h)>53?'(The picture ends here, the number is right.)':''}`},
 goals:[{text:'Let the water climb 50 mm or more.',done(s){return tubeLab.facts(s).h>=50}},{text:'Push the water down by 10 mm.',done(s){return tubeLab.facts(s).h<=-10}},{text:'Find the angle at which nothing happens.',done:s=>s.q===90}],
};

const boilLab={
 title:'Bubbles in cold water',hint:'Drag the pressure at the inlet. Then heat the water.',height:()=>412,start:{p:100,T:20},demo:u=>({p:snap(mix(120,42,wave(u)),2),T:20}),
 // The pump pulls the pressure down by 50 kPa, then pushes it up
 facts({p,T}){const v=pg(T);return {v,low:p-50,ok:p-50>v,need:v+50}},
 at:(p,x)=>x<.35?p-50*Math.sin(x/.35*Math.PI/2)**2:p-50+(150)*Math.sin((x-.35)/.65*Math.PI/2)**2,
 draw(s,W){const g=axes(W,226,176,0,1,-40,280,[],[0,100,200],'way through the pump','kPa'),f=this.facts(s);let o='',i=0;for(const x of range(0,1,60)){const p=this.at(s.p,x);if(p<=f.v)for(let j=0;j<2;j++)o+=`<circle cx="${n(g.X(x)+4*rnd(i,1)-2)}" cy="${n(g.Y(f.v)-6-20*rnd(i++,2))}" r="${n(2+3*rnd(i,3))}" fill="var(--paper)" stroke="${BLUE}"/>`}return g.svg+line(g.X(0),g.Y(f.v),g.X(1),g.Y(f.v),WARM,2,dash)+pathOf(range(0,1,60).map(x=>[g.X(x),g.Y(Math.max(f.v,this.at(s.p,x)))]),BLUE,3)+o+text(g.X(1),g.Y(f.v)+(f.v>60?18:-7),`boils at ${num(f.v,0)} kPa`,'end',WARM)+rail(40,160,W).draw(304,'Pressure at the inlet',num(s.p,0)+' kPa','40','160 kPa')+rail(5,95,W).draw(374,'Water',num(s.T,0)+' °C','5','95 °C')},
 grips(s,W){return [grip('p',rail(40,160,W).at(s.p),304,'Inlet',num(s.p,0)+' kPa'),grip('T',rail(5,95,W).at(s.T),374,'Water',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(40,160,W).of(x),2),40,160)}:{...s,T:clamp(snap(rail(5,95,W).of(x),1),5,95)}},
 says(s){const f=this.facts(s);return f.ok?`The lowest pressure is ${num(f.low,0)} kPa, above ${num(f.v,1)} kPa. The water stays liquid. The pump needs at least ${num(f.need,0)} kPa at its inlet.`:`The pressure would fall to ${num(f.low,0)} kPa. But at ${num(f.v,1)} kPa, the water boils. Where the pressure rises again, the bubbles collapse and hammer on the metal.`},
 goals:[{text:'Make cold water (20 °C or less) boil in the pump.',done(s){return s.T<=20&&!boilLab.facts(s).ok}},{text:'Pump water of 90 °C without bubbles.',done(s){return s.T>=90&&boilLab.facts(s).ok}}],
};

const wallLab={
 title:'A curved profile',hint:'Drag the point through the film. Change its thickness.',height:()=>370,start:{y:.5,h:3},demo:u=>({y:snap(mix(0,1,wave(u)),.05),h:3}),
 // Oil: 900 kg/m³, 0.3 Pa·s, on a vertical wall. y as a share of h
 facts({y,h}){const H=h/1000,Y=y*H,k=900*9.81/.3;return {u:k*(H*Y-Y*Y/2),max:k*H*H/2,g:k*(H-Y),t:900*9.81*(H-Y),mean:k*H*H/3}},
 draw(s,W){const f=this.facts(s),x0=50,w=W-110,X=v=>x0+v*w,Y=u=>190-u/.38*140,P=range(0,1,40).map(v=>[X(v*s.h/5),Y(wallLab.facts({y:v,h:s.h}).u)]),xs=X(s.y*s.h/5),ys=Y(f.u),slope=f.g*(5/1000/w)*(140/.38),d=34/Math.hypot(1,slope);return rect(x0-14,34,14,164,INK,.35)+rect(x0,34,w*s.h/5,164,WARM,.13)+line(x0,190,x0+w*s.h/5,190,MUTED,1)+pathOf(P,BLUE,3)+line(xs-d,ys+d*slope,xs+d,ys-d*slope,WARM,2.6)+line(xs,ys,xs,190,MUTED,1,dash)+text(x0+w*s.h/5+6,60,'air','start',MUTED)+text(20,226,`speed ${num(100*f.u,1)} cm/s`,'start',BLUE)+text(W-16,226,`τ = ${num(f.t,1)} Pa`,'end',WARM)+text(20,252,`mean ${num(100*f.mean,1)} cm/s`,'start',MUTED)+rail(1,5,W).draw(320,'Thickness of the film',num(s.h,1)+' mm','1','5 mm')},
 grips(s,W){const f=this.facts(s),w=W-110;return [grip('y',50+s.y*s.h/5*w,190-f.u/.38*140,'Place in the film',num(s.y*s.h,2)+' mm'),grip('h',rail(1,5,W).at(s.h),320,'Thickness',num(s.h,1)+' mm')]},
 move(s,id,x,y,W){return id==='y'?{...s,y:clamp(snap((x-50)/(W-110)*5/s.h,.05),0,1)}:{...s,h:clamp(snap(rail(1,5,W).of(x),.1),1,5)}},
 says(s){const f=this.facts(s);return `The slope of the profile here is ${num(f.g,0)} 1/s. ${s.y===0?'At the wall, it is steepest: the wall carries the weight of the whole film.':s.y===1?'At the surface, it is zero. Air hardly pulls.':'The layer here carries only the oil that lies outside of it.'} The speed grows with h², the flow with h³.`},
 goals:[{text:'Find the place without friction.',done:s=>s.y===1},{text:'Find the largest stress in a film of 4 mm.',done:s=>s.y===0&&s.h===4}],
};

const discLab={
 title:'Where does a disc feel the oil?',hint:'Drag the ring. Then change the size of the disc.',height:()=>400,start:{r:.5,R:50},demo:u=>({r:snap(mix(.1,1,wave(u)),.05),R:50}),
 // h = 0.2 mm, 0.1 Pa·s, 100 rad/s
 facts({r,R}){const T=Math.PI*.1*100*(R/1000)**4/(2*.0002);return {T,P:100*T,in:r**4,V:r*R/10}},
 draw(s,W){const f=this.facts(s),k=80/80,cx=92,cy=118,R=s.R*k,r=s.r*R;return `<circle cx="${cx}" cy="${cy}" r="${n(R)}" fill="${MUTED}" fill-opacity=".15" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${n(r)}" fill="${BLUE}" fill-opacity=".45" stroke="${BLUE}" stroke-width="2"/>`+text(W-16,56,`up to ${num(s.r*s.R,0)} mm`,'end',BLUE)+text(W-16,82,`${num(100*s.r**2,0)}% of the area`,'end',BLUE)+text(W-16,108,`${num(100*f.in,0)}% of the torque`,'end',WARM)+text(W-16,146,`T = ${num(f.T,2)} N·m`,'end')+text(W-16,172,`P = ${num(f.P,0)} W`,'end')+bar(W,240,'Torque inside the ring',f.in,WARM,num(100*f.in,0)+'%')+rail(20,80,W).draw(310,'Radius of the disc',num(s.R,0)+' mm','20','80 mm')},
 grips(s,W){return [grip('r',92+s.r*s.R,118,'Ring',num(s.r*s.R,0)+' mm'),grip('R',rail(20,80,W).at(s.R),310,'Disc',num(s.R,0)+' mm')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(Math.abs(x-92)/s.R,.05),.05,1)}:{...s,R:clamp(snap(rail(20,80,W).of(x),2),20,80)}},
 says(s){const f=this.facts(s);return `Further out, the speed is larger, the ring is longer, and the lever is longer. Together: r³. So the inner ${num(100*s.r,0)}% of the radius give only ${num(100*f.in,0)}% of the torque. Twice the radius means 16 times the torque.`},
 goals:[{text:'Find the ring that holds half of the torque.',done(s){return Math.abs(discLab.facts(s).in-.5)<.04}},{text:'Bring the loss down to 5 W or less.',done(s){return discLab.facts(s).P<=5}}],
};

const midLab={
 title:'A plate between two walls',hint:'Drag the plate up and down. Then use two different oils.',height:()=>400,start:{x:.3,q:1},demo:u=>({x:snap(mix(.12,.88,wave(u)),.02),q:1}),
 // Gap 6 mm, 1 m/s, 0.5 m²; lower oil 0.1 Pa·s, upper q times
 facts({x,q}){const lo=.1/(x*.006)*.5,up=.1*q/((1-x)*.006)*.5;return {lo,up,F:lo+up,best:1/(1+Math.sqrt(q))}},
 draw(s,W){const f=this.facts(s),a=34,b=158,Y=x=>b-x*(b-a),k=v=>Math.min(W*.42,v*.7);return ground(20,W-20,b)+line(20,a,W-20,a,INK,3)+rect(20,a,W-40,Y(s.x)-a,BLUE,.08+.05*s.q)+rect(20,Y(s.x),W-40,b-Y(s.x),WARM,.15)+rect(50,Y(s.x)-3,W-90,6,INK,.9)+text(20,222,`below ${num(f.lo,0)}`,'start',WARM)+text(W*.36,222,`above ${num(f.up,0)}`,'start',BLUE)+rect(20,184,k(f.lo),14,WARM,.8)+rect(20+k(f.lo),184,k(f.up),14,BLUE,.8)+text(W-16,222,`together ${num(f.F,0)} N`,'end')+rail(1,9,W).draw(300,'Oil above, compared with below',num(s.q,1)+' ×','1','9 ×')},
 grips(s,W){return [grip('x',W-52,158-s.x*124,'Plate',num(6*s.x,1)+' mm'),grip('q',rail(1,9,W).at(s.q),300,'Upper oil',num(s.q,1)+' ×')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap((158-y)/124,.02),.1,.9)}:{...s,q:clamp(snap(rail(1,9,W).of(x),.5),1,9)}},
 says(s){const f=this.facts(s);return `Both films rub, so the forces add up. ${Math.abs(s.x-f.best)<=.02?`This is the best place. The gaps have the ratio √${num(s.q,1)} = ${num(Math.sqrt(s.q),2)}.`:s.x<.2||s.x>.8?'One film is very thin now, and its force shoots up.':'Look for the place with the smallest force.'}`},
 goals:[{text:'With equal oils, find the smallest force.',done(s){return s.q===1&&Math.abs(s.x-.5)<.015}},{text:'Find the best place when the upper oil is 4 times as thick.',done(s){return s.q===4&&Math.abs(s.x-1/3)<=.015}}],
};

const bearLab={
 title:'A bearing finds its own temperature',hint:'Drag the oil temperature. It moves to the point where both lines meet.',height:()=>400,start:{T:10,v:1},demo:u=>({T:snap(mix(0,60,wave(u)),1),v:1}),
 // Heat of friction 50 v² e^(-0.03T) W; cooling 0.6 W/K. T above the hall
 facts({T,v}){const q=50*v*v*Math.exp(-.03*T),c=.6*T;let t=0;for(let i=0,lo=0,hi=200;i<40;i++){t=(lo+hi)/2;if(50*v*v*Math.exp(-.03*t)>.6*t)lo=t;else hi=t}return {q,c,t,net:q-c}},
 draw(s,W){const g=axes(W,226,176,0,80,0,120,[20,40,60,80],[40,80,120],'K above the hall','W'),f=this.facts(s);return g.svg+pathOf(range(0,80,60).map(T=>[T,this.facts({T,v:s.v}).q]).filter(q=>q[1]<=120).map(q=>[g.X(q[0]),g.Y(q[1])]),WARM,3)+line(g.X(0),g.Y(0),g.X(80),g.Y(48),BLUE,3)+line(g.X(s.T),g.Y(Math.min(120,f.q)),g.X(s.T),g.Y(f.c),INK,2)+(Math.abs(f.net)>1.2?arrow(g.X(s.T),g.Y(0)-12,g.X(s.T)+(f.net>0?26:-26),g.Y(0)-12,INK,3):'')+text(W-14,58,`friction ${num(f.q,0)} W`,'end',WARM)+text(W-14,80,`cooling ${num(f.c,0)} W`,'end',BLUE)+rail(.5,2,W).draw(330,'Speed of the shaft',num(s.v,2)+' ×','half','double')},
 grips(s,W){const g=axes(W,226,176,0,80,0,120,[],[],'','');return [grip('T',g.X(s.T),g.Y(Math.min(120,this.facts(s).q)),'Oil',num(s.T,0)+' K'),grip('v',rail(.5,2,W).at(s.v),330,'Speed',num(s.v,2)+' ×')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(axes(W,226,176,0,80,0,120,[],[],'','').ix(x),1),0,80)}:{...s,v:clamp(snap(rail(.5,2,W).of(x),.05),.5,2)}},
 says(s){const f=this.facts(s);return Math.abs(f.net)<=1.2?`Balance: friction heats with ${num(f.q,0)} W, and the hall takes the same. A disturbance dies out by itself.`:f.net>0?'Friction gives more heat than leaves. The oil gets hotter and thinner, and friction falls.':'More heat leaves than friction gives. The oil cools down and gets thicker again.'},
 goals:[{text:'Find the balance at normal speed.',done(s){return s.v===1&&Math.abs(bearLab.facts(s).net)<=1.2}},{text:'Find the balance at double speed.',done(s){return s.v===2&&Math.abs(bearLab.facts(s).net)<=1.2}}],
};

const thinLab={
 title:'Thin air in a small channel',hint:'Lower the pressure. Then change the channel.',height:()=>410,start:{p:5,d:-4},demo:u=>({p:snap(mix(5,1,wave(u)),.1),d:-4}),
 // p as power of ten in Pa, d as power of ten in m; air 20 °C, free path 68 nm at 101 kPa
 facts({p,d}){const P=10**p,l=6.8e-8*101325/P,Kn=l/10**d;return {P,l,Kn,rho:P/(287*293),more:1+6*Kn}},
 draw(s,W){const f=this.facts(s),a=34,b=134,k=Math.round(clamp(6+16*(s.p-1),6,70)),step=clamp(f.Kn*100,3,260);let o='';for(let i=0;i<k;i++)o+=ball(30+rnd(i,11)*(W-60),a+8+rnd(i,12)*(b-a-16),2.6,BLUE,.8);let x=40,y=a+50,q=.7,P=[[x,y]];for(let i=0;i<60&&x<W-30&&x>24;i++){let l=step*(.6+.8*rnd(i,13)),nx=x+l*Math.cos(q),ny=y+l*Math.sin(q);if(ny>b-3||ny<a+3){const e=ny>b-3?b-3:a+3,t=(e-y)/(ny-y);nx=x+(nx-x)*t;ny=e;q=(ny>a+20?-1:1)*(.4+1.2*rnd(i,14))}else q=(rnd(i,15)-.42)*3;nx=clamp(nx,24,W-26);P.push([nx,ny]);x=nx;y=ny}return line(20,a,W-20,a,INK,3)+line(20,b,W-20,b,INK,3)+o+pathOf(P,WARM,1.8)+text(20,164,`free path ${len(f.l)}`,'start',WARM)+text(W-16,164,`Kn ${f.Kn<.001?'below 0.001':num(f.Kn,f.Kn<.1?3:f.Kn<10?1:0)}`,'end')+bar(W,206,'Kind of flow',clamp((Math.log10(f.Kn)+3)/5,.01,1),f.Kn<.01?BLUE:WARM,f.Kn<.01?'smooth fluid':f.Kn<.1?'slips at the wall':f.Kn<10?'in between':'single molecules')+rail(-2,5,W).draw(284,'Pressure',f.P>=1000?num(f.P/1000,f.P<1e4?1:0)+' kPa':num(f.P,f.P<10?2:0)+' Pa','0.01 Pa','100 kPa')+rail(-6,-1,W).draw(358,'Height of the channel',len(10**s.d),'1 µm','10 cm')},
 grips(s,W){return [grip('p',rail(-2,5,W).at(s.p),284,'Pressure',num(10**s.p,s.p<1?2:0)+' Pa'),grip('d',rail(-6,-1,W).at(s.d),358,'Height',len(10**s.d))]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(-2,5,W).of(x),.1),-2,5)}:{...s,d:clamp(snap(rail(-6,-1,W).of(x),.1),-6,-1)}},
 says(s){const f=this.facts(s);return `Half the pressure: half as many carriers, but each flies twice as far. So μ stays the same. ${f.Kn>10?'Here, molecules meet only the walls. Viscosity has lost its meaning.':f.Kn>.01?'But near the walls, the gas slips. More passes than the normal formula says.':'The walls hold the gas, and it behaves like a smooth fluid.'}`},
 goals:[{text:'At normal pressure (100 kPa), find a channel where air slips.',done(s){return s.p===5&&thinLab.facts(s).Kn>=.01}},{text:'In a pipe of 1 cm, reach single molecules.',done(s){return s.d===-2&&thinLab.facts(s).Kn>10}}],
};

const STUFF=[['water',-12,'a millionth of a millionth of a second'],['pitch',2,'some minutes'],['glass, 550 °C',1.5,'half a minute'],['rock of the mantle',10.5,'1000 years'],['glacier ice',5,'about a day']];
const timeLab={
 title:'Solid or fluid? Ask the clock',hint:'Choose a material. Then drag how long the load lasts.',height:()=>350,start:{k:3,t:0},demo:u=>({k:1,t:snap(mix(-3,7,wave(u)),.25)}),
 facts({k,t}){const D=STUFF[k][1]-t;return {D,flow:1-1/(1+10**(-D))}},
 draw(s,W){const f=this.facts(s),q=clamp(f.flow,0,1),w=80,h=70-46*q,b=134,ww=w+110*q;return ground(20,W-20,b)+`<path d="M${n(W/2-ww/2)} ${b}Q${n(W/2-ww/2+4)} ${n(b-h)} ${n(W/2-ww/2+14+20*q)} ${n(b-h)}H${n(W/2+ww/2-14-20*q)}Q${n(W/2+ww/2-4)} ${n(b-h)} ${n(W/2+ww/2)} ${b}Z" fill="${q>.5?BLUE:MUTED}" fill-opacity=".45" stroke="${INK}" stroke-width="2"/>`+text(W/2,36,q>.9?'flows':q<.1?'springs back':'does both','middle',q>.5?BLUE:INK)+rail(0,4,W).draw(212,'Material',STUFF[s.k][0],'','')+rail(-4,16,W).draw(290,'The load lasts',['0.1 ms','1 ms','10 ms','0.1 s','1 s','10 s','2 minutes','17 minutes','3 hours','1 day','12 days','4 months','3 years','32 years','300 years','3000 years','32,000 years','300,000 years','3 million years','30 million years','300 million years'][Math.round(s.t)+4],'0.1 ms','300 million years')},
 grips(s,W){return [grip('k',rail(0,4,W).at(s.k),212,'Material',STUFF[s.k][0]),grip('t',rail(-4,16,W).at(s.t),290,'Time','10^'+num(s.t,1)+' s')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(0,4,W).of(x)),0,4)}:{...s,t:clamp(snap(rail(-4,16,W).of(x),1),-4,16)}},
 says(s){const f=this.facts(s);return `This material forgets its shape after ${STUFF[s.k][2]} (roughly). ${f.flow>.9?'The load lasts much longer. So it flows like a liquid.':f.flow<.1?'The load is over long before. So it answers like a solid.':'Load and memory last about equally long.'}`},
 goals:[{text:'Let the rock of the mantle flow.',done(s){return s.k===3&&timeLab.facts(s).flow>.9}},{text:'Make pitch behave like a solid.',done(s){return s.k===1&&timeLab.facts(s).flow<.1}}],
};
export const filmLabs={'vis-push':pushLab,'vis-point':pointLab,'vis-film':filmLab,'vis-warm':warmLab,'vis-slope':slopeLab,'vis-kind':kindLab,'vis-tube':tubeLab,'vis-boil':boilLab,'vis-wall':wallLab,'vis-disc':discLab,'vis-mid':midLab,'vis-bear':bearLab,'vis-thin':thinLab,'vis-time':timeLab};
