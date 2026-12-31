// Figures to play with for heating and cooling in time: lump, Biot, depth, roast, map of models, ramp, belt, shock, ground, bar, fire, riser, flash, core.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail,erfc} from './metal.mjs';
import {axes} from './flow.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const ring=(x,y,r,c,o=1,s='none',w=1.6)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const heat=(x,y,r,q)=>ring(x,y,r,BLUE,.12+.4*(1-clamp(q,0,1)))+ring(x,y,r,WARM,.65*clamp(q,0,1),INK);
const clock=t=>t<60?`${num(t,t<10?1:0)} s`:t<3600?`${num(t/60,t<600?1:0)} min`:t<172800?`${num(t/3600,1)} h`:`${num(t/86400,t<8.64e5?1:0)} days`;
// Plate of thickness 2L cooled on both sides: share of the excess at x/L.
const roots=new Map(),zeta=Bi=>{if(!roots.has(Bi)){const z=[];for(let i=0;i<14;i++){let a=i*Math.PI+1e-9,b=i*Math.PI+Math.PI/2-1e-9;for(let k=0;k<60;k++){const m=(a+b)/2;m*Math.tan(m)>Bi?b=m:a=m}z.push((a+b)/2)}roots.set(Bi,z)}return roots.get(Bi)};
export const plate=(Bi,Fo,x)=>Fo<=0?1:zeta(Bi).reduce((s,z)=>s+4*Math.sin(z)/(2*z+Math.sin(2*z))*Math.exp(-z*z*Fo)*Math.cos(z*x),0);

const lumpLab={
 title:'A ball cools down',hint:'Let the time run. Then change the ball and the wind.',height:()=>400,start:{t:0,d:12,h:100},demo:u=>({t:snap(mix(0,300,wave(u)),5),d:12,h:100}),
 // steel, rho c = 3.744 MJ/(m³K), 800 to 25 °C
 facts:({t,d,h})=>{const tau=3.744e6*d/6000/h;return {tau,T:25+775*Math.exp(-t/tau),Bi:h*d/6000/40}},
 draw(s,W){const f=this.facts(s),g=axes(W,190,150,0,300,0,800,[100,200,300],[200,400,600,800],'s','°C');let o=g.svg+pathOf(range(0,300,60).map(t=>[g.X(t),g.Y(25+775*Math.exp(-t/f.tau))]),WARM,3)+line(g.X(0),g.Y(25),g.X(300),g.Y(25),BLUE,1.2,dash);if(f.tau<300)o+=line(g.X(f.tau),g.Y(0),g.X(f.tau),g.Y(310),MUTED,1,dash)+text(g.X(f.tau)+5,g.Y(310)-6,'τ','start',MUTED);
  o+=heat(W-56,70,5+s.d*.7,(f.T-25)/775);
  return o+bar(W,264,'Time constant τ',f.tau/300,INK,num(f.tau,0)+' s')+text(20,298,`Bi = ${num(f.Bi,3)}`,'start',MUTED)+text(W-20,298,`${num(f.T,0)} °C`,'end',WARM)+rail(4,40,W).draw(340,'Diameter of the ball',num(s.d,0)+' mm','','')+rail(20,400,W).draw(388,'h: air, wind, spray',num(s.h,0),'','')},
 grips(s,W){const g=axes(W,190,150,0,300,0,800,[],[],'','');return [grip('t',g.X(s.t),g.Y(this.facts(s).T),'Time',num(s.t,0)+' s'),grip('d',rail(4,40,W).at(s.d),340,'Diameter',num(s.d,0)+' mm'),grip('h',rail(20,400,W).at(s.h),388,'h',num(s.h,0)+' W/(m²·K)')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(axes(W,190,150,0,300,0,800,[],[],'','').ix(x),5),0,300)}:id==='d'?{...s,d:clamp(snap(rail(4,40,W).of(x),1),4,40)}:{...s,h:clamp(snap(rail(20,400,W).of(x),10),20,400)}},
 says(s){const f=this.facts(s),k=s.t/f.tau;return `After ${num(k,1)} time constants, ${num(100*Math.exp(-k),0)}% of the difference is left. ${k<.3?'A hot ball loses heat fastest, as the difference is largest.':k>3?'It is nearly at the temperature of the air.':'Each further τ takes away 63% of what is left.'}`},
 goals:[{text:'Wait exactly one time constant.',done(s){return s.t>0&&Math.abs(s.t/lumpLab.facts(s).tau-1)<=.035}},{text:'Bring this ball of 12 mm below 100 °C within 60 s.',done(s){return s.d>=12&&s.t<=60&&lumpLab.facts(s).T<=100}}],
};

const biLab={
 title:'One temperature or many?',hint:'Change the Biot number. Then let the plate cool.',height:()=>380,start:{b:-1,m:70},demo:u=>({b:0,m:snap(mix(95,20,wave(u)),1)}),
 // b = log10 Bi; m = share left in the middle in %
 facts({b,m}){const Bi=10**b,z=zeta(Bi)[0],q=m/100;let a=1e-5,c=60/Math.min(1,z*z);for(let i=0;i<60;i++){const k=Math.sqrt(a*c);plate(Bi,k,0)>q?a=k:c=k}const Fo=(a+c)/2;return {Bi,Fo,mid:plate(Bi,Fo,0),skin:plate(Bi,Fo,1)}},
 draw(s,W){const f=this.facts(s),x0=60,w=W-120,y0=180,h=140,Y=v=>y0-v*h;let o='';for(let i=0;i<24;i++)o+=tint(x0+w*i/24,y0-h,w/24+.5,h,plate(f.Bi,f.Fo,Math.abs((i+.5)/12-1)));o+=rect(x0,y0-h,w,h,INK,0)+pathOf(range(-1,1,40).map(x=>[x0+w*(x+1)/2,Y(plate(f.Bi,f.Fo,Math.abs(x)))]),INK,3);
  for(const d of [-1,1]){const X=d<0?x0:x0+w;o+=pathOf(range(0,42,14).map(v=>[X+d*v,Y(f.skin*Math.exp(-v/11))]),WARM,2.4)}
  return o+text(20,28,'air','start',BLUE)+text(W/2,28,'plate','middle',MUTED)+bar(W,222,'Middle',f.mid,WARM,num(100*f.mid,0)+'% left')+bar(W,266,'Skin',f.skin,BLUE,num(100*f.skin,0)+'% left')+rail(-2,2,W).draw(320,'Biot number',num(f.Bi,f.Bi<.1?3:f.Bi<1?2:1),'','')+rail(100,5,W).draw(368,'Time',`Fo = ${num(f.Fo,f.Fo<1?2:1)}`,'','')},
 grips(s,W){return [grip('b',rail(-2,2,W).at(s.b),320,'Biot number',num(10**s.b,3)),grip('m',rail(100,5,W).at(s.m),368,'Time','middle '+num(s.m,0)+'%')]},
 move(s,id,x,y,W){return id==='b'?{...s,b:clamp(snap(rail(-2,2,W).of(x),.1),-2,2)}:{...s,m:clamp(Math.round(rail(100,5,W).of(x)),5,99)}},
 says(s){const f=this.facts(s);return f.Bi<=.1?'The air is the slow part. The inside levels out at once, so one number tells the whole story.':f.Bi>10?'The body is the slow part. Its skin has almost the temperature of the fluid, and more flow would change nothing.':'Both parts count. The skin runs ahead, and the middle follows later.'},
 goals:[{text:'Cool the plate to half with almost one temperature (less than 2% between middle and skin).',done(s){const f=biLab.facts(s);return s.m<=50&&f.mid-f.skin<.02}},{text:'Let the skin be cold (below 10%) while the middle still keeps 80%.',done(s){const f=biLab.facts(s);return f.mid>=.795&&f.skin<.1}}],
};

const STUFF=[['copper',117],['steel',12],['concrete',.6],['water, still',.14],['wood',.1]];
const deepLab={
 title:'How deep does the heat get?',hint:'Choose the material. Then let the time run.',height:()=>370,start:{m:2,t:2},demo:u=>({m:2,t:snap(mix(0,5.5,wave(u)),.1)}),
 facts:({m,t})=>{const a=STUFF[m][1],s=10**t;return {a,s,half:.954*Math.sqrt(a*s),deep:Math.sqrt(12*a*s)}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-66,D=200,y0=164,h=126,q=x=>erfc(x/2/Math.sqrt(f.a*f.s));let o=tint(20,y0-h,26,h,1)+rect(20,y0-h,26,h,INK,0);for(let i=0;i<30;i++)o+=tint(x0+w*i/30,y0-h,w/30+.5,h,q((i+.5)/30*D));o+=pathOf(range(0,D,60).map(x=>[x0+w*x/D,y0-h*q(x)]),INK,3)+line(x0,y0,x0+w,y0,INK,1.6);for(const v of [50,100,150,200])o+=text(x0+w*v/D,y0+18,v,'middle',MUTED);o+=text(W-20,y0+36,'mm','end',MUTED);if(f.half<D)o+=line(x0+w*f.half/D,y0,x0+w*f.half/D,y0-h/2,BLUE,1.4,dash)+dot(x0+w*f.half/D,y0-h/2,BLUE,4);
  return o+bar(W,236,'Half of the change has reached',f.half/D,BLUE,f.half>=1000?num(f.half/1000,1)+' m':num(f.half,f.half<10?1:0)+' mm')+rail(0,4,W).draw(304,'Material',STUFF[s.m][0],'','')+rail(0,6,W).draw(356,'Time',clock(f.s),'','')},
 grips(s,W){return [grip('m',rail(0,4,W).at(s.m),304,'Material',STUFF[s.m][0]),grip('t',rail(0,6,W).at(s.t),356,'Time',clock(10**s.t))]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(Math.round(rail(0,4,W).of(x)),0,4)}:{...s,t:clamp(snap(rail(0,6,W).of(x),.1),0,6)}},
 says(s){const f=this.facts(s);return `α = ${f.a} mm²/s. The depth grows with √t: four times the time gives only twice the depth. ${s.m===0?'Copper passes a change on within a second.':s.m>=3?'Here, 10 cm take many hours. So a cellar stays cool.':''}`},
 goals:[{text:'Bring half of the change 100 mm deep into concrete.',done(s){return s.m===2&&Math.abs(deepLab.facts(s).half-100)<=6}},{text:'Do the same in copper.',done(s){return s.m===0&&Math.abs(deepLab.facts(s).half-100)<=6}}],
};

const roastLab={
 title:'Twice the roast, twice the time?',hint:'Choose the weight. Watch the middle.',height:()=>390,start:{m:1,t:60},demo:u=>({m:snap(mix(1,8,wave(u)),.5),t:150}),
 // ball of meat, a = 0.14 mm²/s, skin at 95 °C at once, start 5 °C; done at 60 °C in the middle
 facts:({m,t})=>{const R=1000*(m/1050*3/4/Math.PI)**(1/3),T=q=>{let s=0;for(let i=1;i<40;i++)s+=(q<.01?1:Math.sin(i*Math.PI*q)/(i*Math.PI*q))*(-1)**(i+1)*2*Math.exp(-((i*Math.PI)**2)*.14*t*60/R/R);return 95-90*clamp(s,0,1)};return {R,T,mid:T(0),done:R*R/.14/Math.PI**2*Math.log(2*90/35)/60}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=108,S=78/125;let o='';for(let i=10;i>0;i--){const r=f.R*S*i/10,q=(f.T((i-.5)/10)-5)/90;o+=ring(cx,cy,r,'var(--paper,#fff)')+ring(cx,cy,r,BLUE,.12+.4*(1-q))+ring(cx,cy,r,WARM,.65*q)}o+=ring(cx,cy,f.R*S,'none',1,INK,2)+text(20,34,`${num(2*f.R/10,0)} cm wide`,'start',MUTED)+text(W-20,34,'oven','end',WARM);
  return o+bar(W,226,'Middle',f.mid/95,f.mid>=60?WARM:BLUE,num(f.mid,0)+' °C')+line(20+(W-40)*60/95,220,20+(W-40)*60/95,240,INK,2)+bar(W,272,'Time it needs',f.done/420,INK,clock(f.done*60))+rail(.5,8,W).draw(328,'Weight',num(s.m,1)+' kg','','')+rail(0,420,W).draw(378,'Time in the oven',clock(s.t*60),'','')},
 grips(s,W){return [grip('m',rail(.5,8,W).at(s.m),328,'Weight',num(s.m,1)+' kg'),grip('t',rail(0,420,W).at(s.t),378,'Time',num(s.t,0)+' min')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(rail(.5,8,W).of(x),.5),.5,8)}:{...s,t:clamp(snap(rail(0,420,W).of(x),5),5,420)}},
 says(s){const f=this.facts(s);return `The time goes with the square of the width, so with m^(2/3). ${f.mid>=75?'The middle is dry now. You could have stopped long ago.':f.mid>=60?'Done!':'Still raw inside.'} A hotter oven would only burn the skin: the way inside sets the time.`},
 goals:[{text:'Get a roast of 4 kg or more just right: 60 to 65 °C in the middle.',done(s){const T=roastLab.facts(s).mid;return s.m>=4&&T>=60&&T<=65}},{text:'Find the weight that needs four times as long as 1 kg.',done:s=>s.m===8}],
};

const mapLab={
 title:'Which model may you use?',hint:'Drag the point: Biot number across, Fourier number up.',height:()=>390,start:{b:-1.5,f:0},demo:u=>({b:snap(mix(-1.8,1.8,wave(u)),.1),f:-.3}),
 facts({b,f}){const Bi=10**b,Fo=10**f,z=zeta(Bi)[0],A=4*Math.sin(z)/(2*z+Math.sin(2*z)),e=plate(Bi,Fo,0);return {Bi,Fo,exact:e,lump:Math.exp(-Bi*Fo),one:A*Math.exp(-z*z*Fo),thick:Fo<=.05?1:null}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-92,y0=206,h=170,X=b=>x0+(b+2)/4*w,Y=v=>y0-(v+2)/4*h;let o=free(rect(X(-2),Y(2),X(-1)-X(-2),h,BLUE,.22))+free(rect(X(-1),Y(2),X(2)-X(-1),Y(-.7)-Y(2),WARM,.2))+free(rect(X(-1),Y(-1.3),X(2)-X(-1),Y(-2)-Y(-1.3),INK,.14))+rect(x0,y0-h,w,h,INK,0)+text((X(-2)+X(-1))/2,Y(.1),'lump','middle',BLUE)+text(X(.6),Y(1.2),'one term','middle',WARM)+text(X(.6),Y(-1.75),'thick body','middle',INK)+text(X(.6),Y(-1.08),'full series','middle',MUTED);
  for(const v of [-2,-1,0,1,2]){o+=text(X(v),y0+18,10**v,'middle',MUTED);if(v%2===0)o+=text(x0-6,Y(v)+5,10**v,'end',MUTED)}o+=text(W-20,y0+38,'Bi','end',MUTED)+text(x0-20,y0-h-10,'Fo','start',MUTED);
  const p=v=>num(100*v,100*v<1?2:0)+'%';return o+bar(W,276,'True excess in the middle',f.exact,INK,p(f.exact))+bar(W,320,'The lump says',f.lump,Math.abs(f.lump-f.exact)<.05?BLUE:WARM,p(f.lump))+bar(W,364,'One term says',f.one,Math.abs(f.one-f.exact)<.02?BLUE:WARM,p(f.one))},
 grips(s,W){return [grip('p',46+(s.b+2)/4*(W-92),206-(s.f+2)/4*170,'Point',`Bi ${num(10**s.b,2)}, Fo ${num(10**s.f,2)}`)]},
 move(s,id,x,y,W){return {b:clamp(snap((x-46)/(W-92)*4-2,.1),-2,2),f:clamp(snap((206-y)/170*4-2,.1),-2,2)}},
 says(s){return s.b<=-1?'Small Bi: the lump is right at any time. This is the easiest model, so check for it first.':s.f>=-.7?'Late enough: one exponential describes it all. Tables give A and ζ for each Bi.':s.f<=-1.3?'So early that the middle has not noticed anything. The body acts as if it had no end.':'A small gap between the models. Here one needs some more terms, or a computer.'},
 goals:[{text:'Find a place where the lump is wrong by more than 30 points.',done(s){const f=mapLab.facts(s);return Math.abs(f.lump-f.exact)>.3}},{text:'Find a place where all three values agree within 2 points and half is left.',done(s){const f=mapLab.facts(s);return Math.abs(f.exact-.5)<.12&&Math.abs(f.lump-f.exact)<.02&&Math.abs(f.one-f.exact)<.02}}],
};

const rampLab={
 title:'A thermometer runs behind',hint:'Change the time constant. Then change how fast the oven heats.',height:()=>380,start:{t:40,r:1,m:0},demo:u=>({t:snap(mix(5,80,wave(u)),1),r:1,m:0}),
 // m 0: ramp of r K/s for 200 s from 20 °C; m 1: swings of 60 K with period 100 s
 val({t,r,m},x){if(!m)return [20+r*x,20+r*(x-t*(1-Math.exp(-x/t)))];const w=2*Math.PI/100,A=60*r/2,p=1/(1+(w*t)**2);return [140+A*Math.sin(w*x),140+A*(p*Math.sin(w*x)-w*t*p*Math.cos(w*x)+w*t*p*Math.exp(-x/t))]},
 facts(s){const w=2*Math.PI/100;return s.m?{lag:Math.atan(w*s.t)/w,left:1/Math.hypot(1,w*s.t),err:null}:{err:s.r*s.t,left:null,lag:s.t}},
 draw(s,W){const f=this.facts(s),g=axes(W,206,166,0,200,0,240,[50,100,150,200],[100,200],'s','°C');let o=g.svg+[0,1].map(i=>pathOf(range(0,200,100).map(x=>[g.X(x),g.Y(clamp(this.val(s,x)[i],0,440))]).filter(p=>p[1]>=36),i?WARM:BLUE,3)).join('')+text(g.X(6),52,'oven','start',BLUE)+text(g.X(6),72,'thermometer','start',WARM);
  o+=s.m?bar(W,274,'Swing that it still shows',f.left,WARM,num(100*f.left,0)+'%')+text(20,308,`${num(f.lag,0)} s behind`,'start',MUTED):bar(W,274,'Error',f.err/160,WARM,'−'+num(f.err,0)+' K')+text(20,308,`always ${num(s.t,0)} s behind`,'start',MUTED);
  return o+rail(1,80,W).draw(348,'Time constant of the thermometer',num(s.t,0)+' s','','')+rail(0,1,W).draw(394,'The oven',s.m?'swings':'heats evenly','','')},
 grips(s,W){return [grip('t',rail(1,80,W).at(s.t),348,'Time constant',num(s.t,0)+' s'),grip('m',rail(0,1,W).at(s.m),394,'Oven',s.m?'swings':'heats evenly')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(1,80,W).of(x),1),1,80)}:{...s,m:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return s.m?'A slow sensor makes each swing smaller and shows it later. A controller that trusts it reacts too late.':'After some time constants, the error stays the same: τ times the rate. The curve is right, only late.'},
 goals:[{text:'Keep the error of an even rise below 5 K.',done(s){return s.m===0&&rampLab.facts(s).err<5}},{text:'Let a swing shrink to less than 30%.',done(s){return s.m===1&&rampLab.facts(s).left<.3}}],
};
rampLab.height=()=>408;

const beltLab={
 title:'Parts on a belt',hint:'Set the speed of the belt. Then choose the oven.',height:()=>390,start:{v:20,T:400},demo:u=>({v:snap(mix(6,60,wave(u)),1),T:400}),
 // oven 4 m, tau 200 s, start 25 °C; then 2 m in air with tau 400 s; v in mm/s
 facts:({v,T})=>{const t=4000/v,e=25+(T-25)*(1-Math.exp(-t/200));return {t,e,out:25+(e-25)*Math.exp(-2000/v/400),at:x=>x<4?25+(T-25)*(1-Math.exp(-x*1000/v/200)):25+(e-25)*Math.exp(-(x-4)*1000/v/400),rate:v/1000/.25*3600}},
 draw(s,W){const f=this.facts(s),x0=20,w=W-40,X=x=>x0+w*x/6,y=78;let o=free(rect(X(0),30,X(4)-X(0),62,WARM,.1+.45*(s.T-200)/600))+rect(X(0),30,X(4)-X(0),62,INK,0)+line(x0,y+14,x0+w,y+14,INK,4);for(let i=0;i<8;i++){const x=(i+.5)*.75;o+=`<rect x="${n(X(x)-8)}" y="${y-4}" width="16" height="16" fill="var(--paper,#fff)"/>`+tint(X(x)-8,y-4,16,16,(f.at(x)-25)/600)+rect(X(x)-8,y-4,16,16,INK,0)}
  o+=text(X(2),50,`oven ${num(s.T,0)} °C`,'middle',WARM)+text(X(5),50,'air','middle',BLUE);
  const y0=210,h=94,Y=T=>y0-T/800*h;o+=line(x0,y0,x0+w,y0,INK,1.6)+pathOf(range(0,6,80).map(x=>[X(x),Y(f.at(x))]),WARM,3)+line(X(0),Y(320),X(4),Y(320),BLUE,1.2,dash)+line(X(0),Y(340),X(4),Y(340),BLUE,1.2,dash)+text(X(4)+6,Y(330)-22,'320 to 340','start',BLUE)+text(X(4),y0+18,'4 m','middle',MUTED);
  return o+bar(W,256,'At the end of the oven',f.e/800,f.e>=320&&f.e<=340?BLUE:WARM,num(f.e,0)+' °C')+text(20,290,`${clock(f.t)} inside`,'start',MUTED)+text(W-20,290,`${num(f.rate,0)} parts/h`,'end',MUTED)+rail(5,60,W).draw(332,'Speed of the belt',num(s.v,0)+' mm/s','','')+rail(200,800,W).draw(380,'Oven',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('v',rail(5,60,W).at(s.v),332,'Speed',num(s.v,0)+' mm/s'),grip('T',rail(200,800,W).at(s.T),380,'Oven',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(5,60,W).of(x),1),5,60)}:{...s,T:clamp(snap(rail(200,800,W).of(x),10),200,800)}},
 says(s){const f=this.facts(s);return f.t>600?'After more than 3 time constants, each part has the temperature of the oven. This is slow but safe: a stop of the belt does no harm.':s.T>600?'A very hot oven is fast. But if the belt stops for a minute, the parts are ruined.':'Time in the oven = length/speed. The part comes out before it has reached the temperature of the oven.'},
 goals:[{text:'Let the parts come out between 320 and 340 °C.',done(s){const e=beltLab.facts(s).e;return e>=320&&e<=340}},{text:'Do this with at least 500 parts an hour.',done(s){const f=beltLab.facts(s);return f.e>=320&&f.e<=340&&f.rate>=500}}],
};

const shockLab={
 title:'Why does hot glass crack in cold water?',hint:'Choose heating or cooling. Then change the thickness.',height:()=>390,start:{d:-60,L:4},demo:u=>({d:snap(mix(-100,100,wave(u)),10),L:4}),
 // plate L mm thick, h = 1500, k = 1, E alpha/(1-nu) = 0.8 MPa/K; largest skin stress over time
 facts({d,L}){const Bi=1500*L/2000;let b=0,F=0;for(const Fo of range(-3,.3,40)){const f=10**Fo,m=range(0,1,20).reduce((s,x,i)=>s+plate(Bi,f,x)*(i===0||i===20?.5:1),0)/20,v=m-plate(Bi,f,1);if(v>b){b=v;F=f}}return {Bi,part:b,Fo:F,s:-.8*d*b}},
 draw(s,W){const f=this.facts(s),cx=W/2,w=30+s.L*7,x0=cx-w/2,y=34,h=126,hot=s.d>0;let o=free(rect(20,y,W-40,h,hot?WARM:BLUE,.18));const T=x=>hot?1-plate(f.Bi,f.Fo,x):plate(f.Bi,f.Fo,x);for(let i=0;i<20;i++)o+=`<rect x="${n(x0+w*i/20)}" y="${y+8}" width="${n(w/20+.5)}" height="${h-16}" fill="var(--paper,#fff)"/>`+tint(x0+w*i/20,y+8,w/20+.5,h-16,T(Math.abs((i+.5)/10-1)));o+=rect(x0,y+8,w,h-16,INK,0);
  const br=f.s>30;for(const d of [-1,1]){const X=cx+d*w/2;for(const q of [.27,.73]){const Y=y+8+(h-16)*q;o+=f.s>1?arrow(X-d*5,Y-2,X-d*5,Y-16,WARM,2)+arrow(X-d*5,Y+2,X-d*5,Y+16,WARM,2):f.s<-1?arrow(X-d*5,Y-16,X-d*5,Y-3,BLUE,2)+arrow(X-d*5,Y+16,X-d*5,Y+3,BLUE,2):''}if(br)o+=pathOf([[X,y+44],[X-d*w*.14,y+50],[X-d*w*.2,y+42],[X-d*w*.36,y+52]],INK,2.4)}
  o+=text(26,y+20,hot?'hot water':'cold water','start',hot?WARM:BLUE);
  return o+bar(W,206,f.s>=0?'Skin is pulled':'Skin is pressed',Math.abs(f.s)/80,f.s>0?WARM:BLUE,num(Math.abs(f.s),0)+' MPa')+line(20+(W-40)*30/80,200,20+(W-40)*30/80,220,INK,2)+text(20,246,br?'pulled above 30 MPa: it cracks':'holds','start',br?WARM:BLUE)+text(W-20,246,`Bi = ${num(f.Bi,1)}`,'end',MUTED)+rail(-150,150,W).draw(318,'Water against glass',(s.d>0?'+':'')+num(s.d,0)+' K','','')+rail(.5,15,W).draw(370,'Thickness of the glass',num(s.L,1)+' mm','','')},
 grips(s,W){return [grip('d',rail(-150,150,W).at(s.d),318,'Water',num(s.d,0)+' K'),grip('L',rail(.5,15,W).at(s.L),370,'Thickness',num(s.L,1)+' mm')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(-150,150,W).of(x),5),-150,150)}:{...s,L:clamp(snap(rail(.5,15,W).of(x),.5),.5,15)}},
 says(s){const f=this.facts(s);return s.d>0?'The hot skin wants to grow, but the cold middle holds it. So the skin is pressed, and glass can stand much pressing.':f.s>30?'The skin shrinks first. The warm middle does not let it, so the skin is pulled apart. Tiny scratches grow into cracks.':'Thin glass has a small Bi. Skin and middle cool almost together, so the stress stays small.'},
 goals:[{text:'Break the glass.',done(s){return shockLab.facts(s).s>30}},{text:'Let a cold shock of 100 K or more do no harm.',done(s){return s.d<=-100&&shockLab.facts(s).s<=30}}],
};

const groundLab={
 title:'The seasons under your feet',hint:'Turn the months. Then dig deeper.',height:()=>390,start:{t:0,z:2},demo:u=>({t:snap(12*u,.25),z:3}),
 // mean 10 °C, swing 12 K, a = 0.6 mm²/s, year
 facts({t,z}){const d=Math.sqrt(.6e-6*31557600/Math.PI),A=12*Math.exp(-z/d);return {d,A,lag:z/d/(2*Math.PI)*12,T:x=>10+12*Math.exp(-x/d)*Math.cos(2*Math.PI*(t-6.5)/12-x/d),here:10+A*Math.cos(2*Math.PI*(t-6.5)/12-z/d)}},
 draw(s,W){const f=this.facts(s),x0=64,w=W-90,y0=44,h=190,X=T=>x0+(T+4)/28*w,Y=z=>y0+z/12*h;let o='';for(let i=0;i<24;i++)o+=tint(20,y0+h*i/24,W-40,h/24+.5,(f.T((i+.5)/2)+2)/24);o+=line(20,y0,W-20,y0,INK,2.4);for(const v of [-1,1])o+=pathOf(range(0,12,40).map(z=>[X(10+v*12*Math.exp(-z/f.d)),Y(z)]),INK,1.1,dash);o+=pathOf(range(0,12,60).map(z=>[X(f.T(z)),Y(z)]),INK,3);for(const v of [0,10,20])o+=text(X(v),34,v+'°','middle',MUTED);for(const v of [4,8,12])o+=text(26,Y(v)-4,v+' m','start',INK);o+=line(20,Y(s.z),W-20,Y(s.z),INK,1,dash);
  const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
  return o+bar(W,274,`Swing at ${num(s.z,1)} m`,f.A/12,WARM,'± '+num(f.A,1)+' K')+text(20,308,`${num(f.lag,1)} months late`,'start',MUTED)+text(W-20,308,`now ${num(f.here,1)} °C`,'end',INK)+rail(0,12,W).draw(350,'Month',M[Math.floor(s.t)%12],'','')},
 grips(s,W){const f=this.facts(s);return [grip('z',64+(f.here+4)/28*(W-90),44+s.z/12*190,'Depth',num(s.z,1)+' m'),grip('t',rail(0,12,W).at(s.t),350,'Month',num(s.t,1))]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap((y-44)/190*12,.2),0,12)}:{...s,t:clamp(snap(rail(0,12,W).of(x),.25),0,12)}},
 says(s){const f=this.facts(s);return s.z>8?'Down here it is always about 10 °C. A heat pump can take warmth here in winter and cooling in summer.':Math.abs(f.lag-6)<.8?'Half a year late: it is warmest here in winter! The summer has only just arrived.':'The wave gets smaller and later on its way down. Each 2.5 m leave 37% of the swing.'},
 goals:[{text:'Find the depth where it is warmest in January.',done(s){return Math.abs(groundLab.facts(s).lag-6)<=.3}},{text:'Find the first depth where the swing is below 1 K.',done(s){const A=groundLab.facts(s).A;return A<1&&A>.8}}],
};
groundLab.height=()=>366;

const barLab={
 title:'Corners cool first',hint:'Let the time run. Then change the shape of the bar.',height:()=>390,start:{t:10,r:1},demo:u=>({t:snap(mix(4,60,wave(u)),1),r:1}),
 // long bar 2L x 2L r, skin cold at once (Bi = 100); t = 100 Fo
 facts:({t,r})=>{const P=x=>plate(100,t/100,x),Q=y=>plate(100,t/100/r/r,y);return {P,Q,mid:P(0)*Q(0),one:P(0),corner:P(.8)*Q(1-.2/r),edge:P(0)*Q(1-.2/r)}},
 draw(s,W){const f=this.facts(s),S=66,w=2*S,h=Math.min(2*S*s.r,180),k=h/(2*S*s.r),cx=W/2,cy=30+90,N=16,M=Math.max(8,Math.round(N*Math.min(s.r,1.4)));let o='';for(let i=0;i<N;i++)for(let j=0;j<M;j++)o+=tint(cx-S+w*i/N,cy-h/2+h*j/M,w/N+.4,h/M+.4,f.P(Math.abs((i+.5)/N*2-1))*f.Q(Math.abs((j+.5)/M*2-1)));o+=rect(cx-S,cy-h/2,w,h,INK,0)+dot(cx,cy,INK,3)+dot(cx+S*.8,cy-h/2+S*.2*k,INK,3)+text(cx+8,cy+5,`${num(100*f.mid,0)}%`,'start',INK)+text(cx+S+6,cy-h/2+S*.2*k+5,`${num(100*f.corner,0)}%`,'start',INK);
  return o+bar(W,252,'Middle of the bar',f.mid,WARM,num(100*f.mid,0)+'% left')+bar(W,296,'Middle of an endless plate',f.one,MUTED,num(100*f.one,0)+'% left')+rail(1,80,W).draw(340,'Time',`Fo = ${num(s.t/100,2)}`,'','')+rail(1,4,W).draw(382,'Height against width',num(s.r,1)+' ×','','')},
 grips(s,W){return [grip('t',rail(1,80,W).at(s.t),340,'Time','Fo '+num(s.t/100,2)),grip('r',rail(1,4,W).at(s.r),382,'Shape',num(s.r,1)+' ×')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(Math.round(rail(1,80,W).of(x)),1,80)}:{...s,r:clamp(snap(rail(1,4,W).of(x),.1),1,4)}},
 says(s){const f=this.facts(s);return s.r>=2.5?'A flat bar behaves almost like a plate. The far sides bring little.':`Multiply the two plates: ${num(f.one,2)} × ${num(f.mid/f.one,2)} = ${num(f.mid,2)}. The corners lose heat on two sides, so they cool first and crack first.`},
 goals:[{text:'Let the square bar have half of its excess in the middle.',done(s){return s.r===1&&Math.abs(barLab.facts(s).mid-.5)<=.03}},{text:'Find a shape that differs from a plate by less than 5 points at Fo = 0.4 or later.',done(s){const f=barLab.facts(s);return s.t>=40&&f.one-f.mid<.05&&f.one>.2}}],
};
barLab.height=()=>396;

const fireLab={
 title:'Minutes in a fire',hint:'Let the fire burn. Then make the cover thicker.',height:()=>390,start:{c:20,t:0},demo:u=>({c:30,t:snap(mix(0,120,wave(u)),1)}),
 // skin at 1000 °C at once, concrete a = 0.6 mm²/s
 facts:({c,t})=>{const T=x=>t<=0?20:20+980*erfc(x/2/Math.sqrt(.6*t*60));let a=.1,b=2000;for(let i=0;i<50;i++){const m=(a+b)/2;20+980*erfc(c/2/Math.sqrt(.6*m*60))>500?b=m:a=m}return {T,steel:T(c),end:b,str:clamp(1.0-(T(c)-350)/400,0,1)}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-66,D=150,y=34,h=130;let o='';for(let i=0;i<30;i++)o+=tint(x0+w*i/30,y,w/30+.5,h,(f.T((i+.5)*5)-20)/980);o+=rect(x0,y,w,h,INK,0);for(let i=0;i<5;i++)o+=pathOf([[24,y+12+i*26],[34,y+4+i*26],[42,y+12+i*26]],WARM,3);const X=x0+w*s.c/D;o+=line(X,y,X,y+h,INK,6)+pathOf(range(0,D,50).map(x=>[x0+w*x/D,y+h-(f.T(x)-20)/980*(h-6)]),INK,2.4)+text(X+8,y+20,`${num(f.steel,0)} °C`,'start',INK);
  return o+text(20,y+h+18,'fire','start',WARM)+text(Math.max(X,92),y+h+18,'steel bar','middle',INK)+bar(W,226,'Strength of the steel that is left',f.str,f.str<.63?WARM:BLUE,num(100*f.str,0)+'%')+bar(W,272,'Time until 500 °C',f.end/240,INK,num(f.end,0)+' min')+rail(5,80,W).draw(326,'Cover of concrete',num(s.c,0)+' mm','','')+rail(0,180,W).draw(376,'The fire burns for',num(s.t,0)+' min','','')},
 grips(s,W){return [grip('c',rail(5,80,W).at(s.c),326,'Cover',num(s.c,0)+' mm'),grip('t',rail(0,180,W).at(s.t),376,'Time',num(s.t,0)+' min')]},
 move(s,id,x,y,W){return id==='c'?{...s,c:clamp(snap(rail(5,80,W).of(x),1),5,80)}:{...s,t:clamp(Math.round(rail(0,180,W).of(x)),0,180)}},
 says(s){const f=this.facts(s);return f.steel>500?'The bar is too hot. Steel keeps only about 60% of its strength at 500 °C, and the beam sags.':`Twice the cover gives four times the time. This is a rough model: real fires heat up slowly, and water in the concrete also helps, so real times are longer.`},
 goals:[{text:'Find the cover that gives 90 minutes.',done(s){const e=fireLab.facts(s).end;return e>=90&&e<=96}},{text:'Let a bar fail within 15 minutes.',done(s){const f=fireLab.facts(s);return s.t<=15&&f.steel>500}}],
};

const castLab={
 title:'Who gets solid last?',hint:'Let the metal cool. Then change the size of the riser.',height:()=>400,start:{t:0,d:40},demo:u=>({t:snap(mix(0,140,wave(u)),2),d:70}),
 // casting: plate 40 mm (V/A = 20 mm), riser: cylinder h = d, V/A = d/6; C = 0.35 min/cm² -> t = C m²; C = 0.35 s/mm²
 facts:({t,d})=>{const a=.35*20**2,b=.35*(d/6)**2;return {a,b,A:Math.min(1,Math.sqrt(t/a)),B:Math.min(1,Math.sqrt(t/b)),ok:b>=1.2*a}},
 draw(s,W){const f=this.facts(s),k=Math.min(.78,(W-60)/390),x0=24,y1=172,L=170*k,H=40*k*1.6,D=s.d*k;let o=free(rect(12,26,W-24,158,MUTED,.18));const xr=x0+L+14;const layer=(x,y,w,h,q)=>rect(x,y,w,h,BLUE,.45)+(q<1?`<rect x="${n(x+w/2*q)}" y="${n(y+h/2*q)}" width="${n(w*(1-q))}" height="${n(h*(1-q))}" fill="var(--paper,#fff)"/>`+free(rect(x+w/2*q,y+h/2*q,w*(1-q),h*(1-q),WARM,.8)):'');
  o+=layer(x0,y1-H,L,H,f.A)+rect(x0+L,y1-H*.7,14,H*.4,f.B<1&&f.A<1?WARM:BLUE,.5)+layer(xr,y1-D,D,D,f.B)+text(x0+L/2,y1-H-10,'casting','middle',MUTED)+text(xr+D/2,y1-D-8,'riser','middle',MUTED);if(s.t>=Math.min(f.a,f.b)&&!f.ok&&f.b<f.a&&s.t>f.b)o+=ring(x0+L/2,y1-H/2,4+5*(1-Math.sqrt(f.b/f.a)),INK,.9);
  return o+bar(W,226,'Casting is solid after',f.a/420,BLUE,num(f.a,0)+' s')+bar(W,272,'Riser is solid after',f.b/420,f.ok?BLUE:WARM,num(f.b,0)+' s')+rail(20,200,W).draw(334,'Size of the riser',num(s.d,0)+' mm','','')+rail(0,420,W).draw(386,'Time after pouring',num(s.t,0)+' s','','')},
 grips(s,W){return [grip('d',rail(20,200,W).at(s.d),334,'Riser',num(s.d,0)+' mm'),grip('t',rail(0,420,W).at(s.t),386,'Time',num(s.t,0)+' s')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(20,200,W).of(x),2),20,200)}:{...s,t:clamp(snap(rail(0,420,W).of(x),2),0,420)}},
 says(s){const f=this.facts(s);return f.ok?(s.d>150?'It works, but this riser wastes much metal. It must be cut off and melted again.':'The riser stays liquid longest and feeds the casting while it shrinks. The hole forms in the riser, not in the part.'):'The riser gets solid too early. The casting shrinks on, no metal follows, and a hole stays inside.'},
 goals:[{text:'Find the smallest riser that lasts 20% longer than the casting.',done(s){const f=castLab.facts(s);return f.ok&&!castLab.facts({...s,d:s.d-2}).ok}},{text:'Wait until the casting is half solid by thickness.',done(s){return Math.abs(castLab.facts(s).A-.5)<=.02}}],
};

const flashLab={
 title:'Measure α with a flash',hint:'Read the time at which the back is half warm.',height:()=>396,start:{t:20,L:3,m:1},demo:u=>({t:snap(mix(5,400,wave(u)),5),L:3,m:1}),
 // t in ms; back: 1+2 sum (-1)^n exp(-n² pi² Fo)
 back:F=>F<=0?0:Math.max(0,1+2*range(1,14,13).reduce((s,k)=>s+(-1)**k*Math.exp(-k*k*Math.PI**2*F),0)),
 facts({t,L,m}){const a=[8,12,97,117][m];return {a,B:flashLab.back(a*t/1000/L/L),half:.1388*L*L/a*1000,guess:.1388*L*L/(t/1000)}},
 draw(s,W){const f=this.facts(s),g=axes(W,186,146,0,400,0,1,[100,200,300,400],[],'ms','back face');let o=g.svg+text(g.X(0)-6,g.Y(1)+5,'1','end',MUTED)+text(g.X(0)-6,g.Y(.5)+5,'½','end',MUTED)+line(g.X(0),g.Y(.5),g.X(400),g.Y(.5),MUTED,1,dash)+pathOf(range(0,400,100).map(t=>[g.X(t),g.Y(this.back(f.a*t/1000/s.L/s.L))]),WARM,3);
  const x=W-76,w=6+s.L*4;o+=rect(x-w/2,92,w,62,INK,.35)+arrow(x-w/2-34,123,x-w/2-4,123,WARM,4)+text(x,84,'disc','middle',MUTED);
  return o+bar(W,258,'α, if this is the half time',f.guess/160,Math.abs(f.B-.5)<.03?BLUE:MUTED,num(f.guess,f.guess<100?1:0)+' mm²/s')+text(20,290,`back at ${num(100*f.B,0)}%`,'start',Math.abs(f.B-.5)<.03?BLUE:WARM)+rail(1,8,W).draw(336,'Thickness of the disc',num(s.L,1)+' mm','','')+rail(0,3,W).draw(384,'Material',['nickel alloy','steel','aluminium','copper'][s.m],'','')},
 grips(s,W){const g=axes(W,186,146,0,400,0,1,[],[],'','');return [grip('t',g.X(s.t),g.Y(this.facts(s).B),'Time',num(s.t,0)+' ms'),grip('L',rail(1,8,W).at(s.L),336,'Thickness',num(s.L,1)+' mm'),grip('m',rail(0,3,W).at(s.m),384,'Material',['nickel alloy','steel','aluminium','copper'][s.m])]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(axes(W,186,146,0,400,0,1,[],[],'','').ix(x),2),2,400)}:id==='L'?{...s,L:clamp(snap(rail(1,8,W).of(x),.5),1,8)}:{...s,m:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return Math.abs(f.B-.5)<.03?`Right. α = 0.139·L²/t½ = ${num(f.guess,1)} mm²/s. You did not need the energy of the flash or a true temperature.`:s.m>1&&s.L<2.5?'In thin metal discs, all is over within some milliseconds. The flash itself must be much shorter.':'Move the point to the height ½. Its time gives α.'},
 goals:[{text:'Measure α of steel.',done(s){return s.m===1&&Math.abs(flashLab.facts(s).B-.5)<.02}},{text:'Make copper slow enough: half time above 60 ms, and measure it.',done(s){const f=flashLab.facts(s);return s.m===3&&f.half>60&&Math.abs(f.B-.5)<.02}}],
};

const coreLab={
 title:'How much time is left?',hint:'Let the cooling fail. Then see what water brings.',height:()=>390,start:{w:0,q:60},demo:u=>({w:0,q:snap(mix(20,200,wave(u)),5)}),
 // fuel 60 MJ/K from 300 °C, limit 1200 °C; w = water above the core in t, boils first (2.1 MJ/kg)
 facts:({w,q})=>{const boil=w*2100/q/60,heat=60*900/q/60;return {boil,heat,t:boil+heat}},
 draw(s,W){const f=this.facts(s),M=Math.max(60,Math.ceil(f.t/60)*60),g=axes(W,190,150,0,M,0,1400,[M/4,M/2,M*3/4,M],[300,1200],'min','fuel in °C');let o=g.svg+line(g.X(0),g.Y(1200),g.X(M),g.Y(1200),WARM,1.6,dash)+text(g.X(0)+8,g.Y(1200)-8,'the tubes burst and burn','start',WARM)+pathOf([[g.X(0),g.Y(300)],[g.X(f.boil),g.Y(300)],[g.X(f.t),g.Y(1200)]],INK,3)+dot(g.X(f.t),g.Y(1200),WARM,5);if(s.w)o+=text((g.X(0)+g.X(f.boil))/2,g.Y(300)-10,f.boil/M>.3?'water boils away':'','middle',BLUE);
  return o+bar(W,264,'Time until damage',f.t/240,WARM,num(f.t,0)+' min')+rail(0,150,W).draw(316,'Water above the core',num(s.w,0)+' t','','')+rail(10,200,W).draw(368,'Decay heat',num(s.q,0)+' MW','','')},
 grips(s,W){return [grip('w',rail(0,150,W).at(s.w),316,'Water',num(s.w,0)+' t'),grip('q',rail(10,200,W).at(s.q),368,'Decay heat',num(s.q,0)+' MW')]},
 move(s,id,x,y,W){return id==='w'?{...s,w:clamp(snap(rail(0,150,W).of(x),5),0,150)}:{...s,q:clamp(snap(rail(10,200,W).of(x),5),10,200)}},
 says(s){const f=this.facts(s);return s.w?`The water keeps the fuel at one temperature while it boils away: ${num(f.boil,0)} minutes. Only then does the fuel heat up.`:'Without water, m·c·dT/dt = P. A straight line, and no h appears in it. So the first hour, when the decay heat is large, decides.'},
 goals:[{text:'Win at least one hour at 60 MW or more.',done(s){return s.q>=60&&coreLab.facts(s).t>=60}},{text:'Without water, win at least one hour.',done(s){return s.w===0&&coreLab.facts(s).t>=60}}],
};

export const coolLabs={'tr-lump':lumpLab,'tr-bi':biLab,'tr-deep':deepLab,'tr-roast':roastLab,'tr-map':mapLab,'tr-ramp':rampLab,'tr-belt':beltLab,'tr-shock':shockLab,'tr-ground':groundLab,'tr-bar':barLab,'tr-fire':fireLab,'tr-cast':castLab,'tr-flash':flashLab,'tr-core':coreLab};
