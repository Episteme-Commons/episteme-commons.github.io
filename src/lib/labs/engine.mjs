// Figures to play with for engines and gas turbines. Air: cp = 1.005, cv = 0.718, R = 0.287 kJ/(kg·K), k = 1.4. Start: 100 kPa, 300 K.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const CP=1.005,CV=.718,E=2/7,V1=.861;
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
// Piston cycle: compression r, heat a at constant volume, then heat b at constant pressure (kJ/kg)
export function piston(r,a,b=0){const T2=300*r**.4,p2=100*r**1.4,T3=T2+a/CV,p3=p2*T3/T2,T4=T3+b/CP,rc=T4/T3,v4=V1/r*rc,T5=T4*(v4/V1)**.4,out=CV*(T5-300),w=a+b-out;return {T2,p2,T3,p3,T4,rc,v4,T5,p5:100*T5/300,w,eta:a+b>0?w/(a+b):0,pm:w/(V1-V1/r)}}
// The loop as points (share of the start volume, pressure in kPa)
const loop=(r,f)=>[...range(1,1/r,30).map(v=>[v,100*v**-1.4]),...range(1/r,f.rc/r,8).map(v=>[v,f.p3]),...range(f.rc/r,1,40).map(v=>[v,f.p5*v**-1.4]),[1,100]];

const ottoLab={
 title:'Inside a petrol engine',hint:'Drag the piston to its top place. Drag the heat. Then drag the crank.',height:()=>446,start:{r:8,q:800,u:.5},demo:u=>({r:8,q:800,u:snap(u,.01)}),
 facts:({r,q})=>piston(r,q),
 // u from 0 to 1: up for the first half, down for the second half
 at(s){const f=this.facts(s),x=(1-Math.cos(2*Math.PI*s.u))/2,v=1-x*(1-1/s.r),up=s.u<.5;return {v,p:(up?100:f.p5)*v**-1.4,T:up?300*v**-.4:f.T5*v**-.4}},
 draw(s,W){
  const g=axes(W,206,166,0,1,0,8000,[.2,.4,.6,.8,1],[2000,4000,6000],'volume (1 = bottom)','kPa'),f=this.facts(s),a=this.at(s),L=loop(s.r,f).map(p=>[g.X(p[0]),g.Y(Math.min(p[1],8000))]),X=v=>W-24-v*(W-90),y=292;
  return g.svg+area(L,WARM,.18,'none')+pathOf(L,INK,2.6)+glow(g.X(a.v),g.Y(Math.min(8000,a.p)),WARM)+line(X(1)-2,y-26,W-22,y-26,INK,3)+line(X(1)-2,y+26,W-22,y+26,INK,3)+line(W-22,y-26,W-22,y+26,INK,3)+rect(X(a.v),y-24,W-24-X(a.v),48,tint((a.T-300)/2000),.6)+rect(X(a.v)-12,y-24,12,48,MUTED,1)+line(20,y,X(a.v)-12,y,INK,5)+text(20,338,`${num(a.T,0)} K`,'start',WARM)+text(W-20,338,`efficiency ${num(100*f.eta,0)}%, mean ${num(f.pm,0)} kPa`,'end')+rail(4,14,W).draw(378,'Compression ratio',num(s.r,1),'','')+rail(100,1500,W).draw(430,'Heat',num(s.q,0)+' kJ/kg','','');
 },
 grips(s,W){const g=axes(W,206,166,0,1,0,8000,[],[],'',''),a=this.at(s);return [grip('r',rail(4,14,W).at(s.r),378,'Compression ratio',num(s.r,1)),grip('q',rail(100,1500,W).at(s.q),430,'Heat',num(s.q,0)+' kJ/kg'),grip('u',W-24-a.v*(W-90)-6,292,'Piston',num(100*a.v,0)+'% of the volume')]},
 move(s,id,x,y,W){if(id==='r')return {...s,r:clamp(snap(rail(4,14,W).of(x),.5),4,14)};if(id==='q')return {...s,q:clamp(snap(rail(100,1500,W).of(x),50),100,1500)};const v=clamp((W-30-x)/(W-90),1/s.r,1),c=1-2*(1-v)/(1-1/s.r),u=Math.acos(clamp(c,-1,1))/(2*Math.PI);return {...s,u:snap(s.u<.5&&v>1/s.r+.01?u:1-u,.01)}},
 says(s){const f=this.facts(s);return `Compression: up to ${num(f.T2,0)} K. The spark: up to ${num(f.T3,0)} K and ${num(f.p3/1000,1)} MPa. The way down gives more work than the way up takes. The area is the gain: ${num(f.w,0)} kJ/kg. ${s.r>=11?'So high, petrol would light too early.':''}`},
 goals:[{text:'Raise the efficiency to 60% or more.',done(s){return ottoLab.facts(s).eta>=.6}},{text:'Reach a mean pressure of 900 kPa with a ratio of 9 or less.',done(s){return s.r<=9&&ottoLab.facts(s).pm>=900}}],
};

const dieselLab={
 title:'The fire that keeps on pushing',hint:'Drag the compression. Drag how long the fuel burns.',height:()=>412,start:{r:14,c:3},demo:u=>({r:16,c:snap(mix(1.05,4,wave(u)),.05)}),
 facts({r,c}){const T3=300*r**.4*c;return {...piston(r,0,CP*300*r**.4*(c-1)),T3,otto:1-r**-.4}},
 draw(s,W){
  const g=axes(W,206,166,0,1,0,8000,[.2,.4,.6,.8,1],[2000,4000,6000],'volume (1 = bottom)','kPa'),f=this.facts(s),L=loop(s.r,f).map(p=>[g.X(p[0]),g.Y(Math.min(p[1],8000))]);
  return g.svg+area(L,WARM,.18,'none')+pathOf(L,INK,2.6)+line(g.X(1/s.r),g.Y(Math.min(8000,f.p3)),g.X(s.c/s.r),g.Y(Math.min(8000,f.p3)),WARM,5)+bar(W,286,'This Diesel cycle',f.eta,WARM,num(100*f.eta,1)+'%')+bar(W,332,'Otto with the same ratio',f.otto,MUTED,num(100*f.otto,1)+'%')+rail(8,22,W).draw(396,'Compression ratio',num(s.r,1),'','');
 },
 grips(s,W){const g=axes(W,206,166,0,1,0,8000,[],[],'',''),f=this.facts(s);return [grip('c',g.X(s.c/s.r),g.Y(Math.min(8000,f.p3)),'End of burning',num(s.c,2)+' times the volume'),grip('r',rail(8,22,W).at(s.r),396,'Compression ratio',num(s.r,1))]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(8,22,W).of(x),.5),8,22)}:{...s,c:clamp(snap(axes(W,206,166,0,1,0,8000,[],[],'','').ix(x)*s.r,.05),1.05,4)}},
 says(s){const f=this.facts(s);return `The air alone reaches ${num(f.T2,0)} K, so the fuel lights by itself. It burns while the piston moves away. Peak: ${num(f.T3,0)} K, work ${num(f.w,0)} kJ/kg. ${s.c>2.5?'Fuel that burns late has little way left to push. This costs efficiency.':s.c<1.4?'A short injection is efficient, but gives little work.':''}`},
 goals:[{text:'Bring this cycle above 64%.',done(s){return dieselLab.facts(s).eta>=.64}},{text:'Get 900 kJ/kg of work with 60% or more.',done(s){const f=dieselLab.facts(s);return f.w>=900&&f.eta>=.6}}],
};

// Gas turbine from 300 K: pressure ratio r, inlet T3, efficiencies in percent, regenerator x
export function turbine({r,T,c=100,t=100,x=0}){const y=r**E,T2=300+300*(y-1)*100/c,T4=T-T*(1-1/y)*t/100,wc=CP*(T2-300),wt=CP*(T-T4),q=CP*(T-T2-(T4>T2?x*(T4-T2):0));return {T2,T4,wc,wt,w:wt-wc,q,eta:q>0?(wt-wc)/q:0}}
const lossLab={
 title:'Half of the work goes back',hint:'Make both machines worse. Then change the ratio.',height:()=>420,start:{r:10,c:100,t:100},demo:u=>({r:10,c:snap(mix(100,70,wave(u)),1),t:snap(mix(100,75,wave(u)),1)}),
 facts:({r,c,t})=>turbine({r,c,t,T:1200}),
 draw(s,W){
  const f=this.facts(s),y=74,w=f.wt/650*(W-40);return rect(20,y-26,w,24,WARM,.85)+rect(20,y+4,w*Math.min(1,f.wc/f.wt),24,BLUE,.7)+(f.w>0?rect(20+w*f.wc/f.wt,y+4,w*f.w/f.wt,24,WARM,.35):'')+text(20,y-34,`turbine ${num(f.wt,0)} kJ/kg`,'start',WARM)+text(20,y+46,`compressor ${num(f.wc,0)}`,'start',BLUE)+text(W-20,y+46,f.w>0?`left ${num(f.w,0)}`:'nothing left','end')+bar(W,158,'Efficiency of the plant',Math.max(0,f.eta)/.6,INK,num(100*Math.max(0,f.eta),1)+'%')+bar(W,206,'Share that goes back',Math.min(1,f.wc/f.wt),BLUE,num(100*f.wc/f.wt,0)+'%')+rail(65,100,W).draw(268,'Compressor',num(s.c,0)+'%','','')+rail(65,100,W).draw(324,'Turbine',num(s.t,0)+'%','','')+rail(2,30,W).draw(380,'Pressure ratio',num(s.r,0),'2','30');
 },
 grips(s,W){return [grip('c',rail(65,100,W).at(s.c),268,'Compressor',num(s.c,0)+'%'),grip('t',rail(65,100,W).at(s.t),324,'Turbine',num(s.t,0)+'%'),grip('r',rail(2,30,W).at(s.r),380,'Pressure ratio',num(s.r,0))]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(2,30,W).of(x),1),2,30)}:{...s,[id]:clamp(snap(rail(65,100,W).of(x),1),65,100)}},
 says(s){const f=this.facts(s);return `Gas of 1200 K enters the turbine. ${f.w<=0?'The turbine cannot even drive its compressor. This happened to the first inventors around 1900.':`Real outlets: ${num(f.T2,0)} K and ${num(f.T4,0)} K.`} One point less in the turbine costs more than one point in the compressor, because the turbine does more work.`},
 goals:[{text:'Find a plant that gives nothing any more.',done(s){return lossLab.facts(s).w<=0}},{text:'With 85% and 88% (or less), keep 27% efficiency.',done(s){return s.c<=85&&s.t<=88&&lossLab.facts(s).eta>=.27}}],
};

const peakLab={
 title:'A fair race: the same peak pressure',hint:'Drag the highest pressure that the engine can take. Drag the heat.',height:()=>414,start:{p:6,q:1000},demo:u=>({p:snap(mix(3,10,wave(u)),.1),q:1000}),
 facts({p,q}){const P=p*1000;let lo=1.5,hi=30;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(piston(m,q).p3<P)lo=m;else hi=m}const d=(P/100)**(1/1.4);return {ro:lo,rd:d,o:piston(lo,q),d:piston(d,0,q)}},
 draw(s,W){
  const g=axes(W,206,166,0,1,0,10500,[.2,.4,.6,.8,1],[3000,6000,9000],'volume (1 = bottom)','kPa'),f=this.facts(s),P=L=>L.map(p=>[g.X(p[0]),g.Y(p[1])]);
  return g.svg+line(g.X(0),g.Y(s.p*1000),g.X(1),g.Y(s.p*1000),MUTED,1.4,dash)+area(P(loop(f.rd,f.d)),WARM,.16,'none')+pathOf(P(loop(f.ro,f.o)),BLUE,2.6)+pathOf(P(loop(f.rd,f.d)),WARM,2.6)+bar(W,286,`Otto, r = ${num(f.ro,1)}`,f.o.eta/.8,BLUE,num(100*f.o.eta,1)+'%')+bar(W,332,`Diesel, r = ${num(f.rd,1)}`,f.d.eta/.8,WARM,num(100*f.d.eta,1)+'%')+rail(400,1500,W).draw(398,'Heat for both',num(s.q,0)+' kJ/kg','','');
 },
 grips(s,W){const g=axes(W,206,166,0,1,0,10500,[],[],'','');return [grip('p',g.X(.75),g.Y(s.p*1000),'Peak pressure',num(s.p,1)+' MPa'),grip('q',rail(400,1500,W).at(s.q),398,'Heat',num(s.q,0)+' kJ/kg')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(400,1500,W).of(x),50),400,1500)}:{...s,p:clamp(snap(axes(W,206,166,0,1,0,10500,[],[],'','').iy(y)/1000,.1),3,10)}},
 says(s){const f=this.facts(s);return `The Otto engine needs room for the jump in pressure, so it may press only ${num(f.ro,1)} times. The Diesel engine reaches this pressure with air alone: ${num(f.rd,1)} times. So it wins by ${num(100*(f.d.eta-f.o.eta),1)} points. At the same ratio, the Otto cycle would win.`},
 goals:[{text:'Find a peak pressure at which the Otto cycle reaches 62%.',done(s){return peakLab.facts(s).o.eta>=.62}},{text:'Bring the Diesel cycle 8 points ahead.',done(s){const f=peakLab.facts(s);return f.d.eta-f.o.eta>=.08}}],
};

const bestLab={
 title:'The largest loop between two temperatures',hint:'Drag the temperature after the compression.',height:()=>400,start:{a:450,T:1200},demo:u=>({a:snap(mix(320,1150,wave(u)),10),T:1200}),
 facts({a,T}){const b=300*T/a;return {b,w:CP*(T-b-a+300),max:CP*(Math.sqrt(T)-Math.sqrt(300))**2,eta:1-300/a,r:(a/300)**3.5,v:(a/300)**2.5}},
 draw(s,W){
  const g=axes(W,226,176,-.1,1.5,200,1700,[0,.5,1,1.5],[300,900,1500],'s in kJ/(kg·K)','T in K'),f=this.facts(s),d=CP*Math.log(s.T/s.a),up=range(0,d,30).map(x=>[g.X(x),g.Y(s.a*Math.exp(x/CP))]),dn=range(d,0,30).map(x=>[g.X(x),g.Y(300*Math.exp(x/CP))]);
  return g.svg+line(g.X(-.1),g.Y(s.T),g.X(1.5),g.Y(s.T),MUTED,1.2,dash)+area([...up,...dn],WARM,.2,'none')+pathOf([...up,...dn,up[0]],INK,2.8)+text(20,292,`work ${num(f.w,0)} of ${num(f.max,0)} kJ/kg`,'start',WARM)+text(W-14,292,`efficiency ${num(100*f.eta,0)}%`,'end')+bar(W,322,'Work, as a share of the best',f.w/f.max,WARM,num(100*f.w/f.max,0)+'%')+rail(800,1700,W).draw(386,'Highest temperature',num(s.T,0)+' K','','');
 },
 grips(s,W){const g=axes(W,226,176,-.1,1.5,200,1700,[],[],'','');return [grip('a',g.X(0),g.Y(s.a),'After compression',num(s.a,0)+' K'),grip('T',rail(800,1700,W).at(s.T),386,'Highest',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='T'?(T=>({T,a:Math.min(s.a,T-10)}))(clamp(snap(rail(800,1700,W).of(x),50),800,1700)):{...s,a:clamp(snap(axes(W,226,176,-.1,1.5,200,1700,[],[],'','').iy(y),10),310,s.T-10)}},
 says(s){const f=this.facts(s);return `A gas turbine needs a pressure ratio of ${num(f.r,1)} for this, a piston engine a volume ratio of ${num(f.v,1)}. ${Math.abs(s.a-Math.sqrt(300*s.T))<=15?'Now the gas is equally hot after compression and after expansion. This is the largest loop.':s.a<Math.sqrt(300*s.T)?'The loop is flat. More compression gives more work and more efficiency.':'The loop gets narrow. The efficiency still grows, but the work falls.'}`},
 goals:[{text:'Find the largest work for 1200 K.',done(s){const f=bestLab.facts(s);return s.T===1200&&f.w/f.max>.9995}},{text:'Reach 65% efficiency, whatever it costs.',done(s){return bestLab.facts(s).eta>=.65}}],
};

const regenLab={
 title:'Give the exhaust heat back',hint:'Drag along the curve. Drag how good the heat exchanger is.',height:()=>410,start:{r:12,x:0},demo:u=>({r:6,x:snap(mix(0,1,wave(u)),.05)}),
 facts:({r,x})=>turbine({r,x,c:85,t:88,T:1300}),
 draw(s,W){
  const g=axes(W,206,156,1,30,0,60,[1,5,10,20,30],[20,40,60],'pressure ratio','efficiency in %'),f=this.facts(s),C=(x,c,w)=>pathOf(range(1.2,30,80).map(r=>[g.X(r),g.Y(100*clamp(this.facts({r,x}).eta,0,.6))]),c,w),T=t=>clamp((t-300)/1000,0,1);
  return g.svg+C(0,MUTED,1.6)+C(s.x,WARM,3)+text(W-14,g.Y(8),'grey: without exchanger','end',MUTED)+bar(W,286,'Air behind the compressor',T(f.T2),BLUE,num(f.T2,0)+' K')+bar(W,332,'Exhaust behind the turbine',T(f.T4),WARM,num(f.T4,0)+' K')+rail(0,1,W).draw(394,'Heat exchanger',num(100*s.x,0)+'%','','');
 },
 grips(s,W){const g=axes(W,206,156,1,30,0,60,[],[],'','');return [grip('r',g.X(s.r),g.Y(100*clamp(this.facts(s).eta,0,.6)),'Pressure ratio',num(s.r,1)),grip('x',rail(0,1,W).at(s.x),394,'Heat exchanger',num(100*s.x,0)+'%')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(0,1,W).of(x),.05),0,1)}:{...s,r:clamp(snap(axes(W,206,156,1,30,0,60,[],[],'','').ix(x),.5),1.5,30)}},
 says(s){const f=this.facts(s);return f.T4>f.T2?`The exhaust is ${num(f.T4-f.T2,0)} K hotter than the compressed air. This heat can go into the air, and the fire has less to do. A low ratio leaves the most to give back.`:'The compressed air is already hotter than the exhaust. An exchanger would now cool it. It must stay out.'},
 goals:[{text:'Pass 42% with an exchanger of 85% or less.',done(s){return s.x<=.85&&regenLab.facts(s).eta>=.42}},{text:'Find a ratio at which the exchanger is useless.',done(s){const f=regenLab.facts(s);return f.T4<=f.T2}}],
};

const stepLab={
 title:'Many small steps towards Carnot',hint:'Add stages with coolers and heaters. Switch the heat exchanger on.',height:()=>446,start:{n:1,x:0},demo:u=>({n:Math.round(mix(1,8,wave(u))),x:1}),
 // Ideal machines, 300 K and 1200 K, total ratio 10
 facts({n:N,x}){const y=10**(E/N),wc=CP*300*(y-1)*N,wt=CP*1200*(1-1/y)*N,T2=300*y,T4=1200/y,q=CP*(1200-(x?T4:T2))+CP*(1200-T4)*(N-1);return {y,wc,wt,w:wt-wc,q,T2,T4,eta:(wt-wc)/q}},
 draw(s,W){
  const g=axes(W,226,176,-.8,2.2,200,1300,[0,1,2],[300,750,1200],'s in kJ/(kg·K)','T in K'),f=this.facts(s),d=.287*Math.log(10),D=CP*Math.log(1200/f.T2);let a=[],b=[];
  let x=0;const Cc=[];for(let i=0;i<s.n;i++){Cc.push([x,300],[x,f.T2]);if(i<s.n-1){const e=CP*Math.log(f.y);Cc.push(...range(0,e,6).map(k=>[x-k,f.T2*Math.exp(-k/CP)]));x-=e}}
  const x0=x;x=x0+D;const Tt=[];for(let i=0;i<s.n;i++){Tt.push([x,1200],[x,f.T4]);if(i<s.n-1){const e=CP*Math.log(f.y);Tt.push(...range(0,e,6).map(k=>[x+k,f.T4*Math.exp(k/CP)]));x+=e}}
  const all=[...Cc,...range(0,D,20).map(k=>[x0+k,f.T2*Math.exp(k/CP)]),...Tt,...range(0,CP*Math.log(f.T4/300),20).map(k=>[x-k,f.T4*Math.exp(-k/CP)])].map(p=>[g.X(p[0]),g.Y(p[1])]);
  return g.svg+area(all,WARM,.2,'none')+pathOf(all,INK,2.4)+bar(W,306,'Efficiency (Carnot: 75%)',f.eta/.75,WARM,num(100*f.eta,1)+'%')+text(20,342,`work ${num(f.w,0)} kJ/kg`,'start')+rail(1,8,W).draw(378,'Stages on both sides',num(s.n,0),'','')+rail(0,1,W).draw(430,'Heat exchanger',s.x?'perfect':'none','','');
 },
 grips(s,W){return [grip('n',rail(1,8,W).at(s.n),378,'Stages',num(s.n,0)),grip('x',rail(0,1,W).at(s.x),430,'Heat exchanger',s.x?'perfect':'none')]},
 move(s,id,x,y,W){return id==='n'?{...s,n:clamp(Math.round(rail(1,8,W).of(x)),1,8)}:{...s,x:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){const f=this.facts(s);return s.x?s.n===1?'The exhaust warms the air. Add stages now.':`Heat goes in near 1200 K and out near 300 K. With endlessly many stages, only two level lines are left, and the cycle reaches 75%.`:s.n>1?'More work, but less efficiency: coolers and heaters widen the loop at its bad ends. They need the heat exchanger.':'The simple cycle.'},
 goals:[{text:'Show that stages alone make the efficiency worse than 40%.',done(s){return stepLab.facts(s).eta<.4}},{text:'Pass 72%.',done(s){return stepLab.facts(s).eta>=.72}}],
};

const stirLab={
 title:'An engine that needs only a warm side',hint:'Drag the temperatures. Drag the quality of the heat store inside.',height:()=>424,start:{T:700,x:.5,v:3},demo:u=>({T:700,x:snap(wave(u),.05),v:3}),
 facts({T,x,v}){const l=Math.log(v),w=.287*(T-300)*l,q=.287*T*l+CV*(T-300)*(1-x);return {w,q,s:CV*(T-300),eta:w/q,c:1-300/T}},
 draw(s,W){
  const g=axes(W,206,160,0,1.05,0,1000,[.2,.4,.6,.8,1],[300,600,900],'volume (1 = largest)','kPa'),f=this.facts(s),p=(T,v)=>100*T/300/v,a=1/s.v,U=range(a,1,30).map(v=>[g.X(v),g.Y(Math.min(1000,p(s.T,v)))]),D=range(1,a,30).map(v=>[g.X(v),g.Y(p(300,v))]);
  return g.svg+area([...U,...D],WARM,.2,'none')+pathOf(U,WARM,3)+pathOf(D,BLUE,3)+line(U[0][0],U[0][1],D[30][0],D[30][1],INK,2.6)+line(U[30][0],U[30][1],D[0][0],D[0][1],INK,2.6)+text(W-14,58,`hot side ${num(s.T,0)} K`,'end',WARM)+text(W-14,80,'cold side 300 K','end',BLUE)+bar(W,286,'Efficiency',f.eta,WARM,num(100*f.eta,0)+'%')+bar(W,330,'Carnot limit',f.c,MUTED,num(100*f.c,0)+'%')+rail(0,1,W).draw(390,'Heat store',num(100*s.x,0)+'%','none','perfect');
 },
 grips(s,W){const g=axes(W,206,160,0,1.05,0,1000,[],[],'','');return [grip('T',g.X(1),g.Y(100*s.T/300),'Hot side',num(s.T,0)+' K'),grip('v',g.X(1/s.v),g.Y(100*s.v),'Smallest volume',num(100/s.v,0)+'%'),grip('x',rail(0,1,W).at(s.x),390,'Heat store',num(100*s.x,0)+'%')]},
 move(s,id,x,y,W){const g=axes(W,206,160,0,1.05,0,1000,[],[],'','');return id==='x'?{...s,x:clamp(snap(rail(0,1,W).of(x),.05),0,1)}:id==='T'?{...s,T:clamp(snap(g.iy(y)*3,20),340,1100)}:{...s,v:clamp(snap(1/Math.max(.1,g.ix(x)),.1),1.5,6)}},
 says(s){const f=this.facts(s);return `The gas goes to and fro between a hot and a cold place. On its way, a store of fine wire takes ${num(f.s,0)} kJ/kg and gives ${num(100*s.x,0)}% of it back. ${s.x>=.98?'Now all heat from outside goes in at the highest temperature: the Carnot limit.':s.x<.2?'Without the store, this heat must come from the fire each time.':''} Any heat will do: sun, wood, waste heat.`},
 goals:[{text:'Reach the Carnot limit.',done(s){const f=stirLab.facts(s);return f.eta/f.c>.995}},{text:'Pass 45% with a store of 80% or less.',done(s){return s.x<=.8&&stirLab.facts(s).eta>=.45}}],
};

const benchLab={
 title:'Your engine on the test bench',hint:'Drag the brake and the speed. The fuel follows.',height:()=>400,start:{M:120,N:2000},demo:u=>({M:120,N:snap(mix(1000,5500,wave(u)),100)}),
 // Four-stroke, 2 litres. Willans line: fuel work = 2.5 (brake + friction). Friction mean pressure in kPa grows with the speed
 facts({M,N}){const w=2*Math.PI*N/60,BP=M*w/1000,pf=95+15*(N/1000)**1.5*.9,FP=pf*2/1000*N/120,IP=BP+FP,F=IP/.42,kg=F*3600/43000;return {BP,FP,IP,F,kg,sfc:1000*kg/BP,eta:BP/F,mech:BP/IP,pm:4*Math.PI*M/2,pf}},
 draw(s,W){
  const f=this.facts(s);return text(20,30,`fuel ${num(f.kg,1)} kg/h = ${num(f.F,0)} kW`,'start')+parts(W,40,30,[[f.BP,WARM,.9],[f.FP,INK,.6],[f.F-f.IP,MUTED,.35]],f.F)+text(20,94,`shaft ${num(f.BP,1)}`,'start',WARM)+text(W/2,94,`friction ${num(f.FP,1)}`,'middle')+text(W-20,94,'heat','end',MUTED)+bar(W,130,'Brake efficiency',f.eta/.42,WARM,num(100*f.eta,1)+'%')+bar(W,176,'Mechanical efficiency',f.mech,INK,num(100*f.mech,0)+'%')+bar(W,222,'Fuel for each kWh',Math.min(1,f.sfc/800),BLUE,num(f.sfc,0)+' g')+rail(10,200,W).draw(290,'Torque at the brake',num(s.M,0)+' N·m','10','200')+rail(800,6000,W).draw(360,'Speed',num(s.N,0)+' rpm','800','6000');
 },
 grips(s,W){return [grip('M',rail(10,200,W).at(s.M),290,'Torque',num(s.M,0)+' N·m'),grip('N',rail(800,6000,W).at(s.N),360,'Speed',num(s.N,0)+' rpm')]},
 move(s,id,x,y,W){return id==='M'?{...s,M:clamp(snap(rail(10,200,W).of(x),5),10,200)}:{...s,N:clamp(snap(rail(800,6000,W).of(x),100),800,6000)}},
 says(s){const f=this.facts(s);return `Power = 2π × ${num(s.N/60,1)} × ${num(s.M,0)} = ${num(f.BP,1)} kW. Mean pressure: ${num(f.pm,0)} kPa at the shaft, ${num(f.pf,0)} kPa for friction. ${f.mech<.6?'At low load, the engine works mostly for itself.':'At high load, friction hardly counts.'} (A model of a 2-litre engine.)`},
 goals:[{text:'Get 15 kW with the least fuel: 235 g/kWh or less.',done(s){const f=benchLab.facts(s);return Math.abs(f.BP-15)<1&&f.sfc<=235}},{text:'Find a point where friction takes as much as the shaft gives.',done(s){const f=benchLab.facts(s);return Math.abs(f.mech-.5)<.03}}],
};
const parts=(W,y,h,list,max)=>{let x=20,o='';for(const [v,c,op] of list){const w=Math.max(0,v)/max*(W-40);o+=rect(x,y,w,h,c,op);x+=w}return o};

const knockLab={
 title:'A race between the flame and the rest',hint:'Drag the compression and the octane number. Drag the speed.',height:()=>420,start:{r:12,o:91,N:2000},demo:u=>({r:12,o:91,N:snap(mix(1000,6000,wave(u)),100)}),
 // Flame needs 60 degrees of the crank. End gas pressed to about 3 times the pressure of plain compression. Delay after Douglas and Eyzat, pressure in bar, ms
 facts({r,o,N}){const T=330*r**.32*3**.25,p=r**1.32*3,d=17.68*(o/100)**3.402*p**-1.7*Math.exp(3800/T)*8,f=60/(6*N)*1000;return {T,p,d,f,x:Math.min(1,d/f),knock:d<f}},
 draw(s,W){
  const f=this.facts(s),x0=30,w=W-60,front=f.knock?f.x:1;return rect(x0,36,w,80,BLUE,.18)+rect(x0,36,w*front,80,WARM,.45)+pathOf(range(0,1,12).map(t=>[x0+w*front+(front<1?8*Math.sin(Math.PI*t):0),36+80*t]),WARM,3)+(f.knock?Array.from({length:7},(_,i)=>`<circle cx="${n(x0+w*front+(w*(1-front))*(.25+.5*((i*37)%10)/10))}" cy="${n(46+i*10)}" r="${n(3+5*(1-front))}" fill="${WARM}"/>`).join(''):'')+line(x0,36,x0+w,36,INK,3)+line(x0,116,x0+w,116,INK,3)+line(x0+w,36,x0+w,116,INK,3)+line(x0,36,x0,116,INK,3)+text(x0,28,'spark','start')+text(W-20,140,f.knock?'KNOCK':'burns quietly','end',f.knock?WARM:BLUE)+text(20,140,`rest gas ${num(f.T,0)} K`,'start')+bar(W,176,'The flame needs',f.f/12,WARM,num(f.f,1)+' ms')+bar(W,222,'The rest lights by itself after',Math.min(1,f.d/12),BLUE,num(f.d,1)+' ms')+rail(7,14,W).draw(284,'Compression ratio',num(s.r,1),'','')+rail(80,110,W).draw(340,'Octane number',num(s.o,0),'','')+rail(1000,6000,W).draw(396,'Speed',num(s.N,0)+' rpm','','');
 },
 grips(s,W){return [grip('r',rail(7,14,W).at(s.r),284,'Compression',num(s.r,1)),grip('o',rail(80,110,W).at(s.o),340,'Octane number',num(s.o,0)),grip('N',rail(1000,6000,W).at(s.N),396,'Speed',num(s.N,0)+' rpm')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(7,14,W).of(x),.1),7,14)}:id==='o'?{...s,o:clamp(snap(rail(80,110,W).of(x),1),80,110)}:{...s,N:clamp(snap(rail(1000,6000,W).of(x),100),1000,6000)}},
 says(s){const f=this.facts(s);return f.knock?`The flame has crossed only ${num(100*f.x,0)}% of the room when the hot rest lights at once. A pressure wave hits the piston.`:`The flame wins with ${num(f.d-f.f,1)} ms to spare. ${s.N>4500?'At high speed, there is no time to knock. So knocking is worst at low speed and full load.':''} (A simple model.)`},
 goals:[{text:'Stop the knocking at 2000 rpm with a ratio of 12 or more.',done(s){return s.r>=12&&s.N===2000&&!knockLab.facts(s).knock}},{text:'Find the lowest speed at which 91 octane and a ratio of 12 just do not knock.',done(s){const f=knockLab.facts(s);return s.o===91&&s.r===12&&!f.knock&&f.d-f.f<.25}}],
};

const thrLab={
 title:'Why slow driving wastes fuel',hint:'Close the throttle. Watch the small loop below.',height:()=>416,start:{p:100},demo:u=>({p:snap(mix(100,25,wave(u)),1)}),
 // Otto r = 10. Inlet p, exhaust 105 kPa. Heat goes with the mass of the charge
 facts({p}){const f=piston(10,900),gross=f.pm*p/100*.75,pump=105-p;return {gross,pump,net:gross-pump,loss:pump/gross,eta:.42*(gross-pump-90)/gross,load:(gross-pump-90)/(f.pm*.75-5-90)}},
 draw(s,W){
  const f=this.facts(s),g=axes(W,206,160,0,1.05,0,500,[.2,.4,.6,.8,1],[100,200,300,400],'volume','kPa'),F=piston(10,900),k=s.p/100,C=range(1,.1,40).map(v=>[v,s.p*v**-1.4]),X=range(.1,1,40).map(v=>[v,Math.max(105,F.p5*k*v**-1.4)]),P=L=>L.filter(q=>q[1]<=500).map(q=>[g.X(q[0]),g.Y(q[1])]);
  return g.svg+area(P([...C,...X]),WARM,.18,'none')+area(P([[.1,105],[1,105],[1,s.p],[.1,s.p]]),BLUE,.4,'none')+pathOf(P(C),INK,2.4)+pathOf(P(X),INK,2.4)+line(g.X(.1),g.Y(105),g.X(1),g.Y(105),BLUE,2.4)+line(g.X(.1),g.Y(s.p),g.X(1),g.Y(s.p),BLUE,2.4)+bar(W,286,'Load of the engine',Math.max(0,f.load),MUTED,num(100*f.load,0)+'%')+bar(W,332,'Lost for pulling in air',Math.min(1,f.loss),BLUE,num(100*f.loss,0)+'% of the work')+bar(W,378,'Brake efficiency',Math.max(0,f.eta)/.42,WARM,num(100*Math.max(0,f.eta),0)+'%');
 },
 grips(s,W){const g=axes(W,206,160,0,1.05,0,500,[],[],'','');return [grip('p',g.X(.62),g.Y(s.p),'Inlet pressure',num(s.p,0)+' kPa')]},
 move(s,id,x,y,W){return {p:clamp(snap(axes(W,206,160,0,1.05,0,500,[],[],'','').iy(y),1),25,100)}},
 says(s){const f=this.facts(s);return `The throttle lets the piston pull against a vacuum of ${num(105-s.p,0)} kPa. The blue loop is work that the engine pays. ${s.p<50?'At low load, vacuum and friction eat most of the gain.':''} A diesel engine has no throttle: it takes in full air and only less fuel. This is why it is so good in city traffic. (A model.)`},
 goals:[{text:'Find the load at which the efficiency is halved.',done(s){const f=thrLab.facts(s),a=thrLab.facts({p:100});return Math.abs(f.eta/a.eta-.5)<.04}},{text:'Bring the engine to idle: the load is zero.',done(s){return Math.abs(thrLab.facts(s).load)<.03}}],
};

const bladeLab={
 title:'Gas hotter than the melting point',hint:'Drag the gas temperature. Drag the cooling air.',height:()=>400,start:{T:1300,a:0},demo:u=>({T:1800,a:snap(mix(0,20,wave(u)),.5)}),
 // Cooling air of 800 K. Overall cooling effectiveness 0.7 a/(a+4). Cooling air does only half of the turbine work. Ratio 20
 facts({T,a}){const e=.7*a/(a+4),M=T-e*(T-800),t=turbine({r:20,T,c:87,t:89}),m=1-a/100,wt=t.wt*(m+.5*a/100),w=wt-t.wc,q=t.q*m;return {e,M,w,eta:w/q,life:2**((1200-M)/12),ok:M<=1200}},
 draw(s,W){
  const f=this.facts(s),g=rail(800,2100,W),y=60;let o='';const b=[[.18,.62],[.3,.28],[.5,.2],[.72,.34],[.86,.6],[.7,.52],[.5,.44],[.32,.5]].map(p=>[p[0]*W,20+p[1]*150]);
  o+=area(b,`color-mix(in srgb, ${WARM} ${n(clamp((f.M-800)/6,5,100))}%, ${MUTED})`,.9,INK);for(let i=0;i<4;i++)o+=`<circle cx="${n(W*(.34+.12*i))}" cy="${n(76+(i===0||i===3?6:0))}" r="${n(2+s.a/5)}" fill="${BLUE}"/>`;
  return o+text(20,30,`gas ${num(s.T,0)} K`,'start',WARM)+text(W/2,146,`metal ${num(f.M,0)} K`,'middle',f.ok?BLUE:WARM)+bar(W,184,'Work',f.w/500,WARM,num(f.w,0)+' kJ/kg')+bar(W,230,'Efficiency',f.eta/.5,INK,num(100*f.eta,1)+'%')+g.draw(296,'Gas in front of the turbine',num(s.T,0)+' K','800','2100 K')+rail(0,25,W).draw(366,'Air for cooling',num(s.a,1)+'%','0','25%');
 },
 grips(s,W){return [grip('T',rail(800,2100,W).at(s.T),296,'Gas',num(s.T,0)+' K'),grip('a',rail(0,25,W).at(s.a),366,'Cooling air',num(s.a,1)+'%')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(800,2100,W).of(x),20),1000,2100)}:{...s,a:clamp(snap(rail(0,25,W).of(x),.5),0,25)}},
 says(s){const f=this.facts(s);return `${f.ok?'The metal stays below its limit of 1200 K.':`The metal is ${num(f.M-1200,0)} K too hot. Each 12 K halve its life.`} Air of 800 K flows through the blade and forms a film on it. But this air goes past the fire and does little work. So hotter gas is worth it only while the cooling stays cheap. (A model.)`},
 goals:[{text:'Run with 1600 K or more and keep the metal below 1200 K.',done(s){return s.T>=1600&&bladeLab.facts(s).ok}},{text:'Get 330 kJ/kg with safe metal.',done(s){const f=bladeLab.facts(s);return f.ok&&f.w>=330}}],
};
export const engineLabs={'eng-otto':ottoLab,'eng-diesel':dieselLab,'eng-loss':lossLab,'eng-peak':peakLab,'eng-best':bestLab,'eng-regen':regenLab,'eng-step':stepLab,'eng-stir':stirLab,'eng-bench':benchLab,'eng-knock':knockLab,'eng-thr':thrLab,'eng-blade':bladeLab};
