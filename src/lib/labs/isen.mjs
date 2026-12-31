// Figures to play with for ideal and real machines. Air: cp = 1.005, R = 0.287 kJ/(kg·K), k = 1.4.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {satP} from './water.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const CP=1.005,R=.287,E=2/7;

const threeLab={
 title:'One ratio gives all the others',hint:'Press the piston. Change the gas.',height:()=>400,start:{p:4,k:1.4},demo:u=>({p:snap(mix(1,20,wave(u)),.1),k:1.4}),
 facts({p,k}){const T=p**((k-1)/k);return {T:300*T,d:p/T}},
 draw(s,W){
  const f=this.facts(s),w=(W-60)/f.d;let o='';for(let i=0;i<34;i++)o+=ball(24+rnd(i,1)*Math.max(2,w-8),50+rnd(i,2)*52,3,tint((f.T-300)/500),.95);
  return rect(20,44,w,64,tint((f.T-300)/500),.25)+o+line(18,42,W-36,42,INK,3.4)+line(18,110,W-36,110,INK,3.4)+line(18,42,18,110,INK,3.4)+rect(20+w,44,9,64,MUTED,.9)+arrow(W-14,76,Math.min(W-24,33+w),76,INK,3)+bar(W,146,'Temperature',f.T/1200,WARM,num(f.T,0)+' K')+bar(W,192,'Density',f.d/20,BLUE,num(f.d,2)+' times')+bar(W,238,'Pressure',s.p/20,INK,num(s.p,1)+' times')+rail(1,20,W).draw(304,'Pressure ratio',num(s.p,1),'1','20')+rail(1.1,1.67,W).draw(370,'k of the gas',num(s.k,2),'1.1 large molecules','1.67');
 },
 grips(s,W){return [grip('p',rail(1,20,W).at(s.p),304,'Pressure ratio',num(s.p,1)+' times'),grip('k',rail(1.1,1.67,W).at(s.k),370,'k',num(s.k,2))]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(1,20,W).of(x),.1),1,20)}:{...s,k:clamp(snap(rail(1.1,1.67,W).of(x),.01),1.1,1.67)}},
 says(s){const f=this.facts(s),a=(s.k-1)/s.k;return `The temperature grows with the exponent (k − 1)/k = ${num(a,3)}, the density with 1/k = ${num(1/s.k,3)}. Both exponents add up to 1, and both factors multiply to ${num(f.T/300,2)} × ${num(f.d,2)} = ${num(s.p,1)}. ${s.k>1.6?'Single atoms store energy only in flight, so they get hottest.':s.k<1.2?'Large molecules hide much energy inside. The gas stays cool.':''}`},
 goals:[{text:'Double the temperature of air.',done(s){return Math.abs(s.k-1.4)<.006&&Math.abs(threeLab.facts(s).T-600)<8}},{text:'Reach 600 K with less than 7 times the pressure.',done(s){return s.p<7&&threeLab.facts(s).T>=600}}],
};

const realLab={
 title:'The real machine ends further right',hint:'Drag the real outlet along the line of constant pressure. Change the ratio.',height:()=>420,start:{e:80,r:6,m:0},demo:u=>({e:snap(mix(100,55,wave(u)),1),r:6,m:u>.5?1:0}),
 // m = 0 compressor from 300 K, m = 1 turbine from 1200 K
 facts({e,r,m}){const A=m?1200:300,S=m?A*r**-E:A*r**E,T=m?A-e/100*(A-S):A+(S-A)*100/e;return {A,S,T,wi:CP*Math.abs(S-A),w:CP*Math.abs(T-A),ds:CP*Math.log(T/S)}},
 ax(s,W){const f=this.facts({...s,e:50});return s.m?axes(W,236,186,-.05,.45,400,1300,[0,.2,.4],[600,900,1200],'s − s₁ in kJ/(kg·K)','T in K'):axes(W,236,186,-.05,.45,250,1200,[0,.2,.4],[300,600,900],'s − s₁ in kJ/(kg·K)','T in K')},
 draw(s,W){
  const g=this.ax(s,W),f=this.facts(s),L=(T0,c)=>pathOf(range(-.05,.45,40).map(x=>[g.X(x),g.Y(T0*Math.exp(x/CP))]).filter(q=>q[1]>40),c,1.4);
  return g.svg+L(f.A,MUTED)+L(f.S,MUTED)+line(g.X(0),g.Y(f.A),g.X(0),g.Y(f.S),BLUE,3)+line(g.X(0),g.Y(f.A),g.X(f.ds),g.Y(f.T),WARM,3)+glow(g.X(0),g.Y(f.A),INK)+glow(g.X(0),g.Y(f.S),BLUE)+text(14,298,`ideal ${num(f.wi,0)} kJ/kg`,'start',BLUE)+text(W-14,298,`real ${num(f.w,0)} kJ/kg`,'end',WARM)+rail(2,15,W).draw(340,'Pressure ratio',num(s.r,1),'2','15')+rail(0,1,W).draw(400,'Machine',s.m?'turbine':'compressor','','');
 },
 grips(s,W){const g=this.ax(s,W),f=this.facts(s);return [grip('e',g.X(f.ds),g.Y(f.T),'Efficiency',num(s.e,0)+'%'),grip('r',rail(2,15,W).at(s.r),340,'Pressure ratio',num(s.r,1)+' times'),grip('m',rail(0,1,W).at(s.m),400,'Machine',s.m?'turbine':'compressor')]},
 move(s,id,x,y,W){if(id==='r')return {...s,r:clamp(snap(rail(2,15,W).of(x),.5),2,15)};if(id==='m')return {...s,m:rail(0,1,W).of(x)>=.5?1:0};const g=this.ax(s,W),ds=Math.max(0,g.ix(x));let b=100,d=9;for(let e=50;e<=100;e++){const q=Math.abs(this.facts({...s,e}).ds-ds);if(q<d){d=q;b=e}}return {...s,e:b}},
 says(s){const f=this.facts(s);return s.m?`Ideal: down to ${num(f.S,0)} K. The real turbine gives only ${num(s.e,0)}% of the ideal work, so its gas leaves hotter, at ${num(f.T,0)} K. Real drop on top: ${num(f.A-f.T,0)}/${num(f.A-f.S,0)}.`:`Ideal: up to ${num(f.S,0)} K. The real compressor needs more, so its air leaves at ${num(f.T,0)} K. Ideal rise on top: ${num(f.S-f.A,0)}/${num(f.T-f.A,0)} = ${num(s.e,0)}%.`},
 goals:[{text:'Find the efficiency of a compressor with ratio 6 that brings air of 300 K to 575 K.',done(s){return !s.m&&s.r===6&&Math.abs(realLab.facts(s).T-575)<5}},{text:'Build a turbine that wastes 100 kJ/kg or more of the ideal work.',done(s){const f=realLab.facts(s);return s.m===1&&f.wi-f.w>=100}}],
};

const steamLab={
 title:'How wet does the steam leave?',hint:'Drag the outlet pressure. Drag the efficiency.',height:()=>410,start:{p:1.7,e:85},demo:u=>({p:snap(mix(2.5,.7,wave(u)),.02),e:85}),
 // Steam of 6 MPa and 500 °C: h = 3423, s = 6.883 (IAPWS-IF97); p is log10 of the outlet pressure in kPa
 facts({p,e}){const P=10**p,r=satP(P),x=(6.883-r.sf)/(r.sg-r.sf),hs=r.hf+x*(r.hg-r.hf),w=(3423-hs)*e/100,h=3423-w;return {P,T:r.T,xs:x,hs,w,h,x:(h-r.hf)/(r.hg-r.hf)}},
 draw(s,W){
  const g=axes(W,236,186,6.6,8.4,2000,3500,[7,7.5,8],[2000,2500,3000,3500],'s in kJ/(kg·K)','h in kJ/kg'),f=this.facts(s),r=satP(f.P),sr=f.x<=1?r.sf+f.x*(r.sg-r.sf):r.sg+(f.h-r.hg)/(r.T+(r.T<200?273.15:0));
  const dome=[2.6,2.2,1.8,1.4,1,.7].map(p=>satP(10**p)).map(q=>[g.X(q.sg),g.Y(q.hg)]);const K=r.T<200?r.T+273.15:r.T;
  return g.svg+pathOf(dome.filter(q=>q[0]<=W-PAD+4),BLUE,2.4)+text(g.X(8.1),g.Y(2720),'dry','start',MUTED)+text(g.X(8.1),g.Y(2380),'wet','start',BLUE)+line(g.X(6.883),g.Y(3423),g.X(6.883),g.Y(f.hs),BLUE,3)+line(g.X(6.883),g.Y(3423),g.X(sr),g.Y(f.h),WARM,3)+line(g.X(6.883),g.Y(f.hs),g.X(Math.min(8.4,r.sg)),g.Y(f.hs+(Math.min(8.4,r.sg)-6.883)*K),MUTED,1.4)+glow(g.X(6.883),g.Y(3423),INK)+glow(g.X(6.883),g.Y(f.hs),BLUE)+glow(g.X(sr),g.Y(f.h),WARM)+text(14,298,`work ${num(f.w,0)} kJ/kg`,'start',WARM)+text(W-14,298,f.x<1?`water ${num(100*(1-f.x),1)}%`:'dry','end',BLUE)+rail(.7,2.6,W).draw(340,'Outlet pressure',num(f.P,f.P<20?1:0)+' kPa','5','400 kPa')+rail(60,100,W).draw(400,'Efficiency',num(s.e,0)+'%','','');
 },
 grips(s,W){return [grip('p',rail(.7,2.6,W).at(s.p),340,'Outlet pressure',num(10**s.p,1)+' kPa'),grip('e',rail(60,100,W).at(s.e),400,'Efficiency',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(.7,2.6,W).of(x),.02),.7,2.6)}:{...s,e:clamp(snap(rail(60,100,W).of(x),1),60,100)}},
 says(s){const f=this.facts(s);return `Ideal: s stays 6.88, so x = ${num(Math.min(1,f.xs),3)} and h = ${num(f.hs,0)}. Real: ${num(s.e,0)}% of ${num(3423-f.hs,0)} = ${num(f.w,0)} kJ/kg. ${f.x<.88?'More than 12% water: the drops would soon damage the blades.':f.x<1?'The steam is a little wet. This is allowed.':'The steam leaves dry. More work is possible.'} Losses make the steam drier, but they cost work.`},
 goals:[{text:'Get 1000 kJ/kg or more with at most 12% water.',done(s){const f=steamLab.facts(s);return f.w>=1000&&f.x>=.88}},{text:'With 85%, find an outlet pressure at which the steam is just dry.',done(s){return s.e===85&&Math.abs(steamLab.facts(s).x-1)<.012}}],
};

const curveLab={
 title:'Two ways to press air',hint:'Drag the final volume. Compare the areas.',height:()=>400,start:{v:.5,k:1.4},demo:u=>({v:snap(mix(1,.15,wave(u)),.01),k:1.4}),
 facts({v,k}){return {a:v**-k,i:1/v,wa:(v**(1-k)-1)/(k-1),wi:-Math.log(v),T:300*v**(1-k)}},
 draw(s,W){
  const g=axes(W,236,186,0,1.05,0,12,[.2,.4,.6,.8,1],[4,8,12],'volume (1 = start)','pressure in bar'),f=this.facts(s),L=(e,a)=>range(a,1,60).map(v=>[g.X(v),g.Y(v**-e)]).filter(q=>q[1]>44);
  return g.svg+area([...range(s.v,1,40).map(v=>[g.X(v),g.Y(Math.min(12,v**-s.k))]),...range(s.v,1,40).reverse().map(v=>[g.X(v),g.Y(Math.min(12,1/v))])],WARM,.3)+pathOf(L(s.k,.1),WARM,3)+pathOf(L(1,.08),BLUE,3)+text(W-14,60,`no heat: ${num(f.a,1)} bar, ${num(f.T,0)} K`,'end',WARM)+text(W-14,84,`cooled: ${num(f.i,1)} bar, 300 K`,'end',BLUE)+glow(g.X(s.v),g.Y(Math.min(12,f.i)),BLUE)+text(14,304,`work in: ${num(86.1*f.wa,0)} and ${num(86.1*f.wi,0)} kJ/kg`,'start')+rail(1.1,1.67,W).draw(360,'k of the gas',num(s.k,2),'1.1','1.67');
 },
 grips(s,W){const g=axes(W,236,186,0,1.05,0,12,[],[],'','');return [grip('v',g.X(s.v),g.Y(Math.min(12,this.facts(s).a)),'Volume',num(100*s.v,0)+'%'),grip('k',rail(1.1,1.67,W).at(s.k),360,'k',num(s.k,2))]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(axes(W,236,186,0,1.05,0,12,[],[],'','').ix(x),.01),.12,1)}:{...s,k:clamp(snap(rail(1.1,1.67,W).of(x),.01),1.1,1.67)}},
 says(s){const f=this.facts(s);return `Without heat, the gas gets hot and pushes back harder: p = ${num(s.v,2)} to the power −${num(s.k,2)} = ${num(f.a,1)} bar. With cooling it is only ${num(f.i,1)} bar. The area between the curves, ${num(86.1*(f.wa-f.wi),0)} kJ/kg, is the price for the missing cooling (closed cylinder).`},
 goals:[{text:'Reach 8 bar without heat in air.',done(s){return Math.abs(s.k-1.4)<.006&&Math.abs(curveLab.facts(s).a-8)<.4}},{text:'Find a volume where the pressure without heat is twice that with cooling.',done(s){const f=curveLab.facts(s);return Math.abs(f.a/f.i-2)<.06}}],
};

const hotLab={
 title:'Cold gas is cheap to press',hint:'Drag both inlet temperatures. This is why a gas turbine works.',height:()=>400,start:{a:300,b:600,r:10},demo:u=>({a:300,b:snap(mix(300,1600,wave(u)),20),r:10}),
 facts({a,b,r}){return {c:CP*a*(r**E-1),t:CP*b*(1-r**-E)}},
 draw(s,W){
  const f=this.facts(s),net=f.t-f.c;
  return bar(W,46,'Compressor takes',f.c/1100,BLUE,num(f.c,0)+' kJ/kg')+bar(W,96,'Turbine gives',f.t/1100,WARM,num(f.t,0)+' kJ/kg')+text(14,156,net>=0?'left for the generator':'missing','start')+text(W-14,156,`${num(net,0)} kJ/kg`,'end',net>=0?WARM:BLUE)+rail(220,400,W).draw(214,'Air into the compressor',num(s.a,0)+' K','220','400 K')+rail(300,1800,W).draw(286,'Gas into the turbine',num(s.b,0)+' K','300','1800 K')+rail(2,30,W).draw(358,'Pressure ratio of both',num(s.r,0),'2','30');
 },
 grips(s,W){return [grip('a',rail(220,400,W).at(s.a),214,'Cold side',num(s.a,0)+' K'),grip('b',rail(300,1800,W).at(s.b),286,'Hot side',num(s.b,0)+' K'),grip('r',rail(2,30,W).at(s.r),358,'Ratio',num(s.r,0)+' times')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(220,400,W).of(x),5),220,400)}:id==='b'?{...s,b:clamp(snap(rail(300,1800,W).of(x),20),300,1800)}:{...s,r:clamp(snap(rail(2,30,W).of(x),1),2,30)}},
 says(s){const f=this.facts(s),z=s.a*s.r**E;return `Both machines are ideal and share the same ratio. The work goes with the inlet temperature. The gas must enter the turbine hotter than ${num(z,0)} K, the outlet of the compressor, or nothing is left. ${s.r>=20?'A large ratio needs very hot gas.':''}`},
 goals:[{text:'Make the turbine just drive the compressor, with nothing left.',done(s){const f=hotLab.facts(s);return Math.abs(f.t-f.c)<7&&f.c>50}},{text:'Leave 300 kJ/kg for the generator with 1400 K or less.',done(s){const f=hotLab.facts(s);return s.b<=1400&&f.t-f.c>=300}}],
};

const nozzleLab={
 title:'Half the energy is not half the speed',hint:'Drag the efficiency of the nozzle. Drag the inlet temperature.',height:()=>390,start:{e:90,T:500,r:3},demo:u=>({e:snap(mix(100,20,wave(u)),1),T:500,r:3}),
 facts({e,T,r}){const d=T*(1-r**-E);return {d,c0:Math.sqrt(2010*d),c:Math.sqrt(20.1*e*d),To:T-d*e/100}},
 draw(s,W){
  const f=this.facts(s),y=88;return area([[20,y-44],[W*.55,y-16],[W*.55,y+16],[20,y+44]],tint((s.T-250)/900),.4)+pathOf([[20,y-44],[W*.55,y-16]],INK,3)+pathOf([[20,y+44],[W*.55,y+16]],INK,3)+arrow(W*.55+4,y,W*.55+10+f.c/1400*W*.42,y,WARM,7)+text(28,y+5,`${num(s.T,0)} K`,'start')+text(W-14,y+44,`${num(f.To,0)} K`,'end')+bar(W,176,'Energy of the motion',s.e/100,WARM,num(s.e,0)+'% of ideal')+bar(W,224,'Speed',f.c/f.c0,BLUE,`${num(f.c,0)} m/s, ${num(100*f.c/f.c0,0)}%`)+rail(20,100,W).draw(286,'Efficiency',num(s.e,0)+'%','20%','100%')+rail(250,1500,W).draw(354,'Inlet temperature',num(s.T,0)+' K','250','1500 K');
 },
 grips(s,W){return [grip('e',rail(20,100,W).at(s.e),286,'Efficiency',num(s.e,0)+'%'),grip('T',rail(250,1500,W).at(s.T),354,'Inlet',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(snap(rail(20,100,W).of(x),1),20,100)}:{...s,T:clamp(snap(rail(250,1500,W).of(x),10),250,1500)}},
 says(s){const f=this.facts(s);return `The pressure falls to a third. Ideal: ${num(f.d,0)} K of cooling and ${num(f.c0,0)} m/s. The efficiency counts energies, so the speed is √${num(s.e/100,2)} = ${num(Math.sqrt(s.e/100),2)} of this. The lost energy stays in the gas and keeps it warmer. The inlet temperature also acts through its root.`},
 goals:[{text:'Find the efficiency at which half of the ideal speed is left.',done:s=>Math.abs(s.e-25)<=1},{text:'Reach 800 m/s with 90%.',done(s){return s.e===90&&Math.abs(nozzleLab.facts(s).c-800)<10}}],
};

const stageLab={
 title:'Many small machines in a row',hint:'Add stages. Swap the compressor for a turbine.',height:()=>400,start:{N:2,m:0,e:85},demo:u=>({N:Math.round(mix(1,12,wave(u))),m:0,e:85}),
 // Total ratio 20 for all numbers of stages
 facts({N,m,e}){const r=20**(1/N),q=r**E;if(m){const f=1-e/100*(1-1/q);return {r,all:(1-f**N)/(1-20**-E),T:1400*f**N,I:1400*20**-E}}const f=1+(q-1)*100/e;return {r,all:(20**E-1)/(f**N-1),T:300*f**N,I:300*20**E}},
 draw(s,W){
  const f=this.facts(s),w=(W-40)/s.N;let o='';const T0=s.m?1400:300,q=f.r**E,k=s.m?1-s.e/100*(1-1/q):1+(q-1)*100/s.e;for(let i=0;i<s.N;i++){const h=s.m?20+60*(i+1)/s.N:80-60*i/s.N,h2=s.m?20+60*(i+1.6)/s.N:80-60*(i+.6)/s.N;o+=area([[20+i*w+1,90-h/2],[20+(i+1)*w-1,90-h2/2],[20+(i+1)*w-1,90+h2/2],[20+i*w+1,90+h/2]],tint((T0*k**i-300)/1100),.7)}
  return o+line(8,90,W-8,90,INK,3)+text(14,154,`${num(T0,0)} K`,'start')+text(W-14,154,`${num(f.T,0)} K (ideal ${num(f.I,0)} K)`,'end')+bar(W,192,'Efficiency of each stage',s.e/100,MUTED,num(s.e,0)+'%')+bar(W,240,'Efficiency of the whole machine',f.all,WARM,num(100*f.all,1)+'%')+rail(1,12,W).draw(306,'Stages (total ratio 20)',num(s.N,0)+(s.N===1?' stage':' stages'),'1','12')+rail(0,1,W).draw(370,'Machine',s.m?'turbine':'compressor','compressor','turbine');
 },
 grips(s,W){return [grip('N',rail(1,12,W).at(s.N),306,'Stages',num(s.N,0)+' stages'),grip('m',rail(0,1,W).at(s.m),370,'Machine',s.m?'turbine':'compressor')]},
 move(s,id,x,y,W){return id==='N'?{...s,N:clamp(Math.round(rail(1,12,W).of(x)),1,12)}:{...s,m:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){const f=this.facts(s);return s.N===1?'One stage: both efficiencies are the same.':s.m?'The loss of one stage warms the gas. The next stage turns a part of this heat into work. So the whole turbine is better than its stages.':'The loss of one stage warms the air. The next stage must press hotter air. So the whole compressor is worse than its stages.'},
 goals:[{text:'Build a turbine that beats 89% with stages of 85%.',done(s){return s.m===1&&stageLab.facts(s).all>.89}},{text:'Let the compressor fall below 79%.',done(s){return s.m===0&&stageLab.facts(s).all<.79}}],
};

const coolLab={
 title:'Where to stop and cool',hint:'Drag the pressure in the middle. Drag how well the cooler works.',height:()=>400,start:{m:2,e:100,r:12},demo:u=>({m:snap(mix(1,12,wave(u)),.1),e:100,r:12}),
 facts({m,e,r}){const a=m**E,T=300+300*(a-1)*(1-e/100),w1=CP*300*(a-1),w2=CP*T*((r/m)**E-1);return {T,w1,w2,w:w1+w2,one:CP*300*(r**E-1),iso:86.1*Math.log(r)}},
 draw(s,W){
  const g=axes(W,226,176,1,12,180,320,[1,4,8,12],[200,250,300],'pressure in the middle in bar','kJ/kg'),f=this.facts(s);
  return g.svg+line(g.X(1),g.Y(f.one),g.X(12),g.Y(f.one),MUTED,1.6,dash)+text(W-14,g.Y(f.one)-8,'one stage','end',MUTED)+line(g.X(1),g.Y(f.iso),g.X(12),g.Y(f.iso),BLUE,1.6,dash)+text(W-14,g.Y(f.iso)-8,'always 300 K','end',BLUE)+pathOf(range(1,12,80).map(m=>[g.X(m),g.Y(this.facts({...s,m}).w)]),WARM,3)+text(14,292,`stage 1: ${num(f.w1,0)}`,'start')+text(W-14,292,`stage 2: ${num(f.w2,0)} kJ/kg`,'end')+rail(0,100,W).draw(346,'Cooler takes out',num(s.e,0)+'% of the heat','0','100%');
 },
 grips(s,W){const g=axes(W,226,176,1,12,180,320,[],[],'','');return [grip('m',g.X(s.m),g.Y(this.facts(s).w),'Middle pressure',num(s.m,1)+' bar'),grip('e',rail(0,100,W).at(s.e),346,'Cooler',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(axes(W,226,176,1,12,180,320,[],[],'','').ix(x),.1),1,12)}:{...s,e:clamp(snap(rail(0,100,W).of(x),5),0,100)}},
 says(s){const f=this.facts(s);return `From 1 to 12 bar in one stage: ${num(f.one,0)} kJ/kg. With the stop at ${num(s.m,1)} bar: ${num(f.w,0)} kJ/kg. ${s.e===100&&Math.abs(s.m-Math.sqrt(12))<=.15?'This is √(1 × 12) = 3.46 bar, the best place. Both stages need the same work.':s.e<5?'Without cooling, the stop is useless.':'Endlessly many coolers would bring it to the blue line.'}`},
 goals:[{text:'Find the best pressure in the middle.',done(s){return s.e===100&&Math.abs(s.m-3.46)<=.15}},{text:'Save 25 kJ/kg with a cooler of 60% or less.',done(s){const f=coolLab.facts(s);return s.e<=60&&f.one-f.w>=25}}],
};

const turboLab={
 title:'A turbine that drives its compressor',hint:'Drag the ratio of the compressor. Drag the gas temperature.',height:()=>420,start:{r:10,T:1300,e:90},demo:u=>({r:snap(mix(3,20,wave(u)),.5),T:1300,e:90}),
 facts({r,T,e}){const w=CP*300*(r**E-1)/.85,d=w/1.15,ds=d/(e/100),S=T-ds,q=S>50?(T/S)**4:999,left=r/q;return {w,d,ds,S,q,left,T4:T-d,c:left>1?Math.sqrt(2*1150*(T-d)*(1-left**-.25)):0}},
 draw(s,W){
  const f=this.facts(s),y=88;return area([[26,y-44],[W*.36,y-20],[W*.36,y+20],[26,y+44]],BLUE,.4)+area([[W*.62,y-20],[W*.8,y-34],[W*.8,y+34],[W*.62,y+20]],WARM,.5)+line(26,y,W*.8,y,INK,4)+rect(W*.4,y-42,W*.18,20,WARM,.8)+text(W*.49,y-48,`${num(s.T,0)} K`,'middle',WARM)+(f.left>1?arrow(W*.8+4,y,W*.8+8+f.c/1100*W*.17,y,WARM,6):'')+text(14,y+66,'1 bar, 300 K','start',BLUE)+text(W-14,y+66,f.left>1?`${num(f.left,2)} bar left`:'too little!','end',f.left>1?INK:WARM)+bar(W,192,'Work on the shaft',f.w/700,INK,num(f.w,0)+' kJ/kg')+bar(W,238,'Speed of the jet',f.c/1200,WARM,num(f.c,0)+' m/s')+rail(2,30,W).draw(308,'Ratio of the compressor',num(s.r,1),'2','30')+rail(800,1900,W).draw(378,'Gas in front of the turbine',num(s.T,0)+' K','800','1900 K');
 },
 grips(s,W){return [grip('r',rail(2,30,W).at(s.r),308,'Ratio',num(s.r,1)+' times'),grip('T',rail(800,1900,W).at(s.T),378,'Gas',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(2,30,W).of(x),.5),2,30)}:{...s,T:clamp(snap(rail(800,1900,W).of(x),20),800,1900)}},
 says(s){const f=this.facts(s);return `The compressor (85%) needs ${num(f.w,0)} kJ/kg. So the gas really cools by ${num(f.w,0)}/1.15 = ${num(f.d,0)} K. The ideal drop is ${num(f.d,0)}/0.9 = ${num(f.ds,0)} K, and it sets the pressure: ${f.S>50?`(${num(s.T,0)}/${num(f.S,0)})⁴ = ${num(f.q,2)}`:'more than there is'}. ${f.left>1?'What is left of the pressure pushes the jet.':'The engine cannot run.'}`},
 goals:[{text:'Get a jet of 800 m/s or more with a ratio of 10.',done(s){return s.r===10&&turboLab.facts(s).c>=800}},{text:'Find an engine that cannot run.',done(s){return turboLab.facts(s).left<=1}}],
};

const bottleLab={
 title:'Follow the gas that stays',hint:'Open the bottle. The marked gas pushes the rest out.',height:()=>390,start:{p:500,q:1},demo:u=>({p:snap(mix(500,100,wave(u)),5),q:1}),
 facts({p,q}){const n=1+.4*q,x=(p/500)**(1/n);return {x,T:300*(p/500)/x}},
 draw(s,W){
  const f=this.facts(s),x=28,w=W*.62,y=40,h=100;let o='';for(let i=0;i<60;i++){const stay=i/60<f.x,u=rnd(i,1),v=rnd(i,2);if(stay)o+=ball(x+6+u*(w-12),y+6+v*(h-12),3.6,tint((f.T-180)/120),.95);else o+=ball(x+w+28+u*(W-x-w-40),y+10+v*80,2.6,MUTED,.6)}
  return rect(x,y,w,h,BLUE,.1)+line(x+w,y+38,x+w+18,y+38,INK,3)+line(x+w,y+62,x+w+18,y+62,INK,3)+o+text(x,168,`${num(s.p,0)} kPa, ${num(f.T,0)} K`,'start')+bar(W,212,'Gas that is still inside',f.x,BLUE,num(100*f.x,1)+'%')+rail(100,500,W).draw(276,'Pressure in the bottle',num(s.p,0)+' kPa','100','500 kPa')+rail(0,1,W).draw(346,'Heat from the wall',s.q>.98?'none (fast)':s.q<.02?'as much as it needs':'some','much','none');
 },
 grips(s,W){return [grip('p',rail(100,500,W).at(s.p),276,'Pressure',num(s.p,0)+' kPa'),grip('q',rail(0,1,W).at(s.q),346,'Speed',num(100*s.q,0)+'% of the way to no heat')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(100,500,W).of(x),5),100,500)}:{...s,q:clamp(snap(rail(0,1,W).of(x),.05),0,1)}},
 says(s){const f=this.facts(s);return `The gas that stays once filled only ${num(100*f.x,0)}% of the bottle. It expands to the full volume and pushes the rest out. ${s.q>.98?`No heat: it cools to ${num(f.T,0)} K. The valve makes losses, but outside this gas.`:s.q<.02?'The wall keeps it at 300 K, so the share is just the ratio of the pressures.':''} Cold gas is denser, so more of it stays.`},
 goals:[{text:'Empty the bottle fast to 100 kPa.',done:s=>s.p===100&&s.q>=.98},{text:'Keep exactly half of the gas, without heat from the wall.',done(s){return s.q>=.98&&Math.abs(bottleLab.facts(s).x-.5)<.01}}],
};

const pistonLab={
 title:'The gas that never leaves',hint:'Drag the clearance and the pressure ratio.',height:()=>414,start:{c:5,r:6,u:.5},demo:u=>({c:5,r:6,u:snap(u,.01)}),
 // n = 1.3; swept volume 1. u is the way of the crank: 0 to 0.5 out, 0.5 to 1 in
 facts({c,r}){const a=c/100,b=a*r**(1/1.3);return {a,b,e:1+a-b}},
 draw(s,W){
  const g=axes(W,222,172,0,1.35,0,16,[0,.5,1],[5,10,15],'volume (1 = stroke)','bar'),f=this.facts(s),V=1+f.a,V2=V*s.r**(-1/1.3);
  const re=range(f.a,Math.min(f.b,V),30).map(v=>[g.X(v),g.Y(s.r*(f.a/v)**1.3)]),co=range(V,V2,30).map(v=>[g.X(v),g.Y((V/v)**1.3)]),ok=f.b<V;
  return g.svg+(ok?area([...re,[g.X(V),g.Y(1)],...co,[g.X(f.a),g.Y(s.r)]],BLUE,.14):'')+pathOf(re,WARM,3)+(ok?line(g.X(f.b),g.Y(1),g.X(V),g.Y(1),BLUE,3)+pathOf(co,INK,2.6)+line(g.X(V2),g.Y(s.r),g.X(f.a),g.Y(s.r),INK,2.6):'')+line(g.X(f.a),g.Y(0),g.X(f.a),g.Y(16),MUTED,1.2,dash)+text(14,290,`fresh gas fills ${num(Math.max(0,100*f.e),0)}% of the stroke`,'start',BLUE)+rail(1,20,W).draw(338,'Clearance',num(s.c,1)+'% of the stroke','','')+rail(1,16,W).draw(396,'Pressure ratio',num(s.r,1),'','');
 },
 grips(s,W){return [grip('c',rail(1,20,W).at(s.c),338,'Clearance',num(s.c,1)+'%'),grip('r',rail(1,16,W).at(s.r),396,'Pressure ratio',num(s.r,1)+' times')]},
 move(s,id,x,y,W){return id==='c'?{...s,c:clamp(snap(rail(1,20,W).of(x),.5),1,20)}:{...s,r:clamp(snap(rail(1,16,W).of(x),.5),1,16)}},
 says(s){const f=this.facts(s);return `A little gas stays in the gap at the end of the stroke. On the way back it expands first (warm curve). Only then does the valve open for fresh gas: 1 + ${num(f.a,3)} − ${num(f.a,3)} × ${num(s.r,1)} to the power 1/1.3 = ${num(f.e,2)}. ${f.e<=0?'Now the old gas fills the whole stroke. Nothing is pumped any more!':'So the ratio of one stage is limited to about 4 to 6.'}`},
 goals:[{text:'Let the old gas take away half of the stroke.',done(s){return Math.abs(pistonLab.facts(s).e-.5)<.02}},{text:'Keep 85% fresh gas or more at a ratio of 8.',done(s){return s.r===8&&pistonLab.facts(s).e>=.85}}],
};

const skyLab={
 title:'Will this air rise into a storm?',hint:'Lift the bubble. Change how fast the air around it gets colder.',height:()=>400,start:{z:1,g:6.5},demo:u=>({z:snap(3*wave(u),.05),g:6.5}),
 // Dry bubble starts 1 K warmer than the ground air of 20 °C
 facts({z,g}){return {b:21-9.76*z,a:20-g*z,d:1+(g-9.76)*z}},
 draw(s,W){
  const g=axes(W,250,200,-20,30,0,3,[-20,0,20],[1,2,3],'°C','height in km'),f=this.facts(s);
  return g.svg+line(g.X(21),g.Y(0),g.X(21-29.28),g.Y(3),WARM,2.4)+line(g.X(20),g.Y(0),g.X(clamp(20-3*s.g,-20,30)),g.Y(3),BLUE,2.4)+text(W-14,g.Y(2.8),'bubble','end',WARM)+text(W-14,g.Y(2.5),'air around','end',BLUE)+(Math.abs(f.d)>.15?arrow(g.X(f.b)+20,g.Y(s.z)+(f.d>0?10:-10),g.X(f.b)+20,g.Y(s.z)+(f.d>0?-18:18),f.d>0?WARM:BLUE,4):'')+text(14,322,f.d>0?`bubble ${num(f.d,1)} K warmer: it rises on`:`bubble ${num(-f.d,1)} K colder: it sinks back`,'start',f.d>0?WARM:BLUE)+rail(-2,14,W).draw(368,'The air around cools by',num(s.g,1)+' K per km','−2','14');
 },
 grips(s,W){const g=axes(W,250,200,-20,30,0,3,[],[],'','');return [grip('z',g.X(this.facts(s).b),g.Y(s.z),'Height',num(s.z,2)+' km'),grip('g',rail(-2,14,W).at(s.g),368,'Air around',num(s.g,1)+' K per km')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap(axes(W,250,200,-20,30,0,3,[],[],'','').iy(y),.05),0,3)}:{...s,g:clamp(snap(rail(-2,14,W).of(x),.1),-2,14)}},
 says(s){return `The bubble expands and pays with its own energy: 9.8 K per kilometre, always. ${s.g>9.76?'The air around cools faster, so the bubble stays warmer and rises more and more. Such air is unstable.':s.g<0?'Here it gets warmer with height. Smoke stays near the ground.':'The air around cools more slowly, so the bubble soon becomes the colder one. Such air is stable.'}`},
 goals:[{text:'Find the height at which the start bubble stops.',done(s){return s.g===6.5&&Math.abs(skyLab.facts(s).d)<.18}},{text:'Let the bubble at 2 km be more than 4 K warmer than the air around.',done(s){return Math.abs(s.z-2)<=.1&&skyLab.facts(s).d>4}}],
};

const surgeLab={
 title:'Keep away from the edge',hint:'Drag the valve behind the compressor. Then change its speed.',height:()=>390,start:{v:1,N:100},demo:u=>({v:snap(mix(1.6,.62,wave(u)),.01),N:100}),
 // Model curve: pressure ratio 1 + 3 (N)² (1 − ((m − 0.55 N)/(0.6 N))²), valve: p = 1 + 3 (m/v)²
 facts({v,N}){const a=N/100,P=m=>1+3*a*a*(1.05-((m-.6*a)/(.62*a))**2);let lo=.2*a,hi=1.22*a;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(P(m)>1+4*(m/v)**2)lo=m;else hi=m}const m=(lo+hi)/2;return {m,p:P(m),surge:m<.62*a,choke:m>1.08*a,P,room:m/(.6*a)-1}},
 draw(s,W){
  const g=axes(W,236,186,0,1.5,1,5,[.5,1,1.5],[1,2,3,4,5],'mass flow (1 = plan)','pressure ratio'),f=this.facts(s),C=N=>{const q=this.facts({v:1,N}),a=N/100;return pathOf(range(.6*a,1.22*a,40).map(m=>[g.X(m),g.Y(Math.max(1,q.P(m)))]),N===s.N?BLUE:MUTED,N===s.N?3:1.2)};
  return g.svg+[70,85,100].filter(N=>N!==s.N).map(C).join('')+C(s.N)+pathOf(range(.3,1.12,30).map(a=>[g.X(.6*a),g.Y(1+3.15*a*a)]),WARM,2.4,dash)+text(g.X(.05),g.Y(4.6),'surge','start',WARM)+pathOf(range(0,1.5,50).map(m=>[g.X(m),g.Y(1+4*(m/s.v)**2)]).filter(q=>q[1]>46),INK,1.3)+text(14,302,f.surge?'SURGE: the flow swings back':f.choke?'choked: sound speed in the blades':`${num(100*f.room,0)}% away from surge`,'start',f.surge?WARM:INK)+rail(.5,2,W).draw(348,'Valve behind the compressor',num(100*s.v/2,0)+'% open','25%','100%');
 },
 grips(s,W){const g=axes(W,236,186,0,1.5,1,5,[],[],'',''),f=this.facts(s);return [grip('N',g.X(f.m),g.Y(clamp(f.p,1,5)),'Speed',num(s.N,0)+'%'),grip('v',rail(.5,2,W).at(s.v),348,'Valve',num(50*s.v,0)+'% open')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(.5,2,W).of(x),.01),.5,2)}:{...s,N:clamp(snap(100*Math.sqrt(Math.max(.05,(axes(W,236,186,0,1.5,1,5,[],[],'','').iy(y)-1)/3)),1),55,110)}},
 says(s){const f=this.facts(s);return f.surge?'Too little flow: it breaks away from the blades. The pressure pushes the air back, and then it starts again, many times. This can destroy the machine.':f.choke?'So much flow that the air reaches the speed of sound between the blades. More is not possible.':'Closing the valve moves the point to the left and up. Plants keep 10 to 20% distance from the dashed line and open a bypass before they reach it. (Model curves.)'},
 goals:[{text:'Close the valve until the compressor surges.',done(s){return surgeLab.facts(s).surge}},{text:'Stay 10 to 20% away from surge at a ratio of 3.5 or more.',done(s){const f=surgeLab.facts(s);return f.room>=.1&&f.room<=.2&&f.p>=3.5}}],
};
export const isenLabs={'isen-three':threeLab,'isen-real':realLab,'isen-steam':steamLab,'isen-curve':curveLab,'isen-hot':hotLab,'isen-nozzle':nozzleLab,'isen-stage':stageLab,'isen-cool':coolLab,'isen-turbo':turboLab,'isen-bottle':bottleLab,'isen-piston':pistonLab,'isen-sky':skyLab,'isen-surge':surgeLab};
