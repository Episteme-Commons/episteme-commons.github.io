// Figures to play with for boiling and condensing: curve, burnout, drop, quench, film, tubes, air, bubble, tube flow, limit, heat pipe, rod, flooding.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const bub=(x,y,r)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="var(--paper,#fff)" fill-opacity=".85" stroke="${BLUE}" stroke-width="1.4"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const rnd=i=>(i*.7549+.31)%1,rnd2=i=>(i*.5698+.17)%1;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);

// Water at 1 bar, typical values: log of excess in K against log of flux in kW/m²
const PTS=[[0,-.05],[.7,1],[1.477,3.079],[2.079,1.477],[2.5,1.75],[3.1,2.5]];
export const boilQ=l=>{if(l<=PTS[0][0])return PTS[0][1];for(let i=1;i<PTS.length;i++)if(l<=PTS[i][0]){const [a,b]=PTS[i-1],[c,d]=PTS[i],v=(l-a)/(c-a);const e=i===2?Math.sin(v*Math.PI/2)*.35+v*.65:i===3?mix(v,(1-Math.cos(Math.PI*v))/2,.75):v;return b+(d-b)*e}return PTS.at(-1)[1]};
const zone=T=>T<5?0:T<=30?1:T<120?2:3,ZONE=['calm water','bubbles','partly dry','film of steam'];
const pan=(W,y0,h,z,q)=>{let o=free(rect(20,y0-h,W-40,h,BLUE,.2))+rect(20,y0,W-40,12,WARM,.4+.18*z);if(z===0)for(const x of [.25,.5,.75])o+=pathOf(range(0,1,16).map(v=>[20+(W-40)*x+7*Math.sin(v*6),y0-6-(h-16)*v]),WARM,1.5);if(z===1||z===2){const k=Math.round(z===1?6+34*q:20);for(let i=0;i<k;i++){const v=rnd2(i),x=30+(W-60)*rnd(i);o+=bub(x,y0-5-(h-14)*v,2.5+3.5*v)}}if(z===2)for(let i=0;i<4;i++)o+=free(rect(34+i*(W-68)/4,y0-7,(W-68)/6,7,'var(--paper,#fff)',.95));if(z===3){o+=pathOf([[20,y0-9],...range(0,1,40).map(v=>[20+(W-40)*v,y0-9-3*Math.sin(v*26)]),[W-20,y0-9]],BLUE,1.6)+free(rect(20,y0-8,W-40,8,'var(--paper,#fff)',.95));for(const x of [.2,.5,.8])o+=bub(20+(W-40)*x,y0-22,8)}return o};

const curveLab={
 title:'A hotter wall can boil less',hint:'Raise the temperature of the wall.',height:()=>390,start:{l:.6},demo:u=>({l:snap(mix(.3,3,wave(u)),.02)}),
 facts:({l})=>{const T=10**l,q=10**boilQ(l);return {T,q,z:zone(T),h:q/T}},
 draw(s,W){const f=this.facts(s),x0=52,w=W-76,y0=282,h=130,X=l=>x0+l/3.1*w,Y=v=>y0-(v+.2)/3.5*h;let o=pan(W,100,78,f.z,clamp(f.q/1200,0,1))+text(W/2,132,ZONE[f.z],'middle',f.z>1?WARM:BLUE);o+=box(x0,y0,w,h)+[[1,'10'],[2,'100'],[3,'1000']].map(([v,t])=>line(x0,Y(v),x0+w,Y(v),MUTED,.5)+text(x0-6,Y(v)+5,t,'end',MUTED)+text(X(v),y0+18,t,'middle',MUTED)).join('')+text(x0-34,y0-h-8,'q in kW/m²','start',MUTED)+text(x0+w,y0+36,'wall above the boiling point, K','end',MUTED)+pathOf(range(0,3.1,80).map(l=>[X(l),Y(boilQ(l))]),INK,3)+dot(X(s.l),Y(boilQ(s.l)),WARM);
  return o+text(x0+w,y0-8,`q = ${num(f.q,f.q<20?1:0)}`,'end',WARM)+rail(0,3.1,W).draw(366,'Wall above the boiling point',num(f.T,f.T<10?1:0)+' K','','')},
 grips(s,W){return [grip('l',rail(0,3.1,W).at(s.l),366,'Excess temperature',num(10**s.l,0)+' K')]},
 move(s,id,x,y,W){return {...s,l:clamp(snap(rail(0,3.1,W).of(x),.02),0,3.1)}},
 says(s){return ['The water is hot but calm. It rises in slow streams.','Bubbles stir the water and carry heat away. Twice the excess gives about 8 times the heat or more.','So many bubbles that parts of the wall get dry. A hotter wall now gives off less heat.','The water floats on a film of steam. Steam conducts badly. Only at very high temperature, radiation helps.'][zone(10**s.l)]+' Both axes go in steps of ten.'},
 goals:[{text:'Find the largest heat flux.',done(s){return curveLab.facts(s).q>1100}},{text:'Find the film point where the flux is smallest.',done(s){const f=curveLab.facts(s);return f.T>100&&f.q<34}}],
};

const burnT=(q,film)=>{const g=Math.log10(q);let a=film?2.079:0,b=film?3.35:1.477;const F=l=>l>3.1?2.5+(l-3.1)*2.2:boilQ(l);for(let i=0;i<50;i++){const m=(a+b)/2;F(m)<g?a=m:b=m}return 10**((a+b)/2)};
const burnLab={
 title:'Burnout of a heater',hint:'Turn up the power step by step. Then try to go back.',height:()=>380,start:{g:2,f:0},demo:u=>{const g=mix(2,3.16,wave(u));return {g:snap(g,.02),f:g>3.08||(u>.5&&g>1.5)?1:0}},
 facts:({g,f})=>{const q=10**g;return {q,T:burnT(q,f)}},
 draw(s,W){const f=this.facts(s),t=clamp((f.T-100)/900,0,1);let o=free(rect(20,24,W-40,96,BLUE,.2));const y=78;if(s.f)o+=free(`<rect x="44" y="${y-17}" width="${W-88}" height="34" rx="17" fill="var(--paper,#fff)" fill-opacity=".95"/>`);else for(let i=0;i<8+28*f.q/1200;i++)o+=bub(48+(W-96)*rnd(i),y-12-38*rnd2(i),2+3*rnd2(i));o+=`<rect x="44" y="${y-9}" width="${W-88}" height="18" rx="9" fill="${WARM}" fill-opacity="${n(.35+.65*t)}" stroke="${INK}" stroke-width="2"/>`+text(W/2,112,s.f?'a film of steam around the rod':'bubbles around the rod','middle',s.f?WARM:BLUE);
  const x0=52,w=W-76,y0=262,h=112,X=l=>x0+l/3.35*w,Y=v=>y0-(v+.2)/3.5*h;o+=box(x0,y0,w,h)+pathOf(range(0,3.1,80).map(l=>[X(l),Y(boilQ(l))]),MUTED,2)+line(x0,Y(s.g),x0+w,Y(s.g),INK,1,dash)+dot(X(Math.log10(f.T)),Y(s.g),WARM)+text(x0+8,y0-h+6,'q','start',MUTED)+text(x0+w,y0+18,'wall temperature','end',MUTED);
  return o+bar(W,306,'Rod',(f.T+100)/1500,f.T>600?WARM:INK,num(f.T+100,0)+' °C')+rail(1,3.2,W).draw(366,'Power',num(f.q,0)+' kW/m²','','')},
 grips(s,W){return [grip('g',rail(1,3.2,W).at(s.g),366,'Power',num(10**s.g,0)+' kW/m²')]},
 move(s,id,x,y,W){const g=clamp(snap(rail(1,3.2,W).of(x),.02),1,3.2);return {g,f:g>3.079?1:g<1.477?0:s.f}},
 says(s){return s.f?(10**s.g>900?'The rod jumps by about 1000 K within seconds! Steam can only take this heat if the rod gets very hot.':'You turned the power down, but the film stays. Only below about 30 kW/m² the water reaches the rod again.'):'The power is given, so the rod must find a temperature that fits. Below the top of the curve, bubbles do the work.'},
 goals:[{text:'Go over the top of the curve.',done:s=>s.f===1},{text:'Stay on bubbles with at least 1000 kW/m².',done:s=>s.f===0&&10**s.g>=1000}],
};

const dropLab={
 title:'The dancing drop',hint:'Heat the pan. When does the drop live longest?',height:()=>330,start:{T:120},demo:u=>({T:snap(mix(110,320,wave(u)),5)}),
 // life of a 4 mm drop in s, after typical tests: 1 s at 150..160, longest near 220
 facts:({T})=>{const L=T<150?mix(Math.log(60),0,(T-100)/50):T<175?0:T<220?mix(0,Math.log(70),(T-175)/45):Math.log(70)-(T-220)/180*1.1;return {t:Math.exp(L),film:T>=200}},
 draw(s,W){const f=this.facts(s),cx=W*.32,y=112;let o=rect(20,y,W*.6-24,12,WARM,(s.T-90)/280);const g=s.T>=175?clamp((s.T-175)/45,0,1)*12:0;if(s.T<175)o+=area([...range(0,Math.PI,20).map(a=>[cx+30*Math.cos(a),y-15*Math.sin(a)])],BLUE,.5,INK)+(s.T>105?range(0,1,Math.round((s.T-100)/5)).map((v,i)=>bub(cx-22+44*rnd(i),y-3-16*rnd2(i)-(s.T-100)*.25*rnd2(i+3),2+2*rnd(i+2))).join(''):'');else{o+=`<ellipse cx="${n(cx)}" cy="${n(y-g-15)}" rx="20" ry="15" fill="${BLUE}" fill-opacity=".5" stroke="${INK}"/>`;for(const d of [-1,1])o+=arrow(cx+d*8,y-g/2,cx+d*42,y-g/2,WARM,2)}
  const x0=W*.68,w=W*.32-22,y0=150,h=118,X=T=>x0+(T-100)/250*w,Y=t=>y0-t/75*h;o+=box(x0,y0,w,h)+pathOf(range(105,350,60).map(T=>[X(T),Y(this.facts({T}).t)]),INK,2.6)+dot(X(s.T),Y(f.t),BLUE)+text(x0+6,y0-h-2,'life','start',MUTED)+text(x0+w,y0+18,'pan','end',MUTED);
  return o+text(20,154,s.T<150?'the drop lies on the pan':s.T<200?'it hisses and bursts':'it floats on its own steam','start',f.film?WARM:BLUE)+bar(W,204,'The drop lives',f.t/72,BLUE,num(f.t,0)+' s')+rail(105,350,W).draw(270,'Pan',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('T',rail(105,350,W).at(s.T),270,'Pan',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return {...s,T:clamp(snap(rail(105,350,W).of(x),5),105,350)}},
 says(s){return s.T<150?'The drop touches the pan and boils. The hotter the pan, the faster it is gone.':s.T<200?'The heat flux is at its largest. The drop is gone in a second.':'A thin film of steam carries the drop and holds the heat back. So it lives for a minute. The exact temperatures depend on pan and drop.'},
 goals:[{text:'Boil the drop away in one second.',done(s){return dropLab.facts(s).t<1.5}},{text:'Let it live for more than 65 s.',done(s){return dropLab.facts(s).t>65}}],
};
dropLab.height=()=>300;

// quench of a steel plate 10 mm (both sides), lumped, 800 -> 100 °C bath; m: 0 calm water, 1 stirred, 2 oil
const RUNS={};
const run=m=>RUNS[m]??=(()=>{const C=3.9e6*.005/1000,out=[[0,800]];let T=800,t=0;while(t<240){const e=T-(m===2?60:100);const q=e<1?0:m===0?10**boilQ(Math.log10(e)):m===1?Math.max(10**boilQ(Math.log10(e)),e>250?900*(e/600):Math.min(1500,10**boilQ(Math.log10(Math.min(e,30))))):(e>540?150:e>300?150+(540-e)*2.5:e*e*.006);T-=q/C*.1;t+=.1;out.push([t,T])}return out})();
const at=(m,t)=>run(m)[Math.min(2400,Math.round(t*10))][1];
const quenchLab={
 title:'Red-hot steel in a bath',hint:'Let the time run. Then change the bath.',height:()=>380,start:{t:0,m:0},demo:u=>({t:snap(mix(0,230,wave(u)),2),m:0}),
 facts:({t,m})=>{const T=at(m,t),r=(at(m,Math.max(0,t-.5))-at(m,t+.5));const t3=run(m).find(p=>p[1]<300)?.[0]??999;return {T,r,t3}},
 draw(s,W){const f=this.facts(s),k=clamp((f.T-300)/500,0,1),film=s.m!==1&&f.T>(s.m?590:220),z=f.T<125?0:film?2:1;let o=free(rect(20,20,W*.36,112,s.m===2?'#b08a50':BLUE,.25))+rect(20,20,W*.36,112,INK,0);const cx=20+W*.18;if(film)o+=free(rect(cx-19,38,38,76,'var(--paper,#fff)',.95));if(z===1)for(let i=0;i<22;i++)o+=bub(cx+(i%2?1:-1)*(16+18*rnd(i)),110-76*rnd2(i),2+2.5*rnd(i));o+=rect(cx-12,44,24,64,WARM,.1+.9*k);
  const x0=W*.56,w=W*.44-22,y0=150,h=124,X=t=>x0+t/240*w,Y=T=>y0-T/850*h;o+=box(x0,y0,w,h)+[0,1,2].map(m=>pathOf(range(0,240,60).map(t=>[X(t),Y(at(m,t))]),m===s.m?WARM:MUTED,m===s.m?3:1.2)).join('')+dot(X(s.t),Y(f.T),WARM)+text(x0-5,Y(800)+5,'800','end',MUTED)+text(x0+w,y0+18,'4 min','end',MUTED);
  return o+text(20,152,z===2?'film of steam':z===1?'bubbles':'calm','start',z===1?WARM:BLUE)+bar(W,204,'Steel',f.T/800,WARM,num(f.T,0)+' °C')+bar(W,248,'Cools with',f.r/50,INK,num(f.r,1)+' K/s')+rail(0,240,W).draw(312,'Time',num(s.t,0)+' s','','')+rail(0,2,W).draw(362,'Bath',['hot calm water','strong water jet','oil'][s.m],'','')},
 grips(s,W){return [grip('t',rail(0,240,W).at(s.t),312,'Time',num(s.t,0)+' s'),grip('m',rail(0,2,W).at(s.m),362,'Bath',['hot calm water','strong water jet','oil'][s.m])]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,240,W).of(x),2),0,240)}:{...s,m:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){return ['In hot calm water, a film of steam protects the steel for a long time. Then the film breaks, and it suddenly cools very fast. Such a jump bends and cracks parts.','A strong jet tears the film away at once. The steel cools fast and gets hard, but the stress is large.','Oil is fast while the steel is red and gets slow near the end. So parts bend less. The numbers are typical, not exact.'][s.m]},
 goals:[{text:'Find the moment when the film breaks in calm water.',done(s){return s.m===0&&s.t>4&&quenchLab.facts(s).r>15}},{text:'Get below 300 °C within 40 s.',done(s){return s.t<=40&&quenchLab.facts(s).T<300}}],
};

// Nusselt film for steam at 1 bar
const nus=(d,L)=>(9.81*960**2*2.257e6*.68**3/(.00029*L*d))**.25;
const filmLab={
 title:'The wet film on a cold wall',hint:'Make the wall colder. Then make it higher.',height:()=>380,start:{d:10,L:5},demo:u=>({d:10,L:snap(mix(1,20,wave(u)),1)}),
 facts:({d,L})=>{const h=.943*nus(d,L/10);return {h,q:h*d,end:.68/(h*.75)*1000,m:h*d*L/10/2.257e6*3600}},
 draw(s,W){const f=this.facts(s),x0=76,y=24,H=40+6.4*s.L,D=v=>6+150*f.end*v**.25;let o=rect(x0-20,y,20,H,BLUE,.35+s.d/80)+area([[x0,y],...range(.0,1,30).map(v=>[x0+D(v)-6,y+H*v]),[x0,y+H]],BLUE,.45,BLUE);for(const v of [.3,.6,.9])if(H>70||v===.6)o+=arrow(x0+4,y+H*v-10,x0+4,y+H*v+8,BLUE,2);for(let i=0;i<4;i++){const yy=y+H*(i+.5)/4;o+=arrow(x0+D((i+.5)/4)+30,yy,x0+D((i+.5)/4)+6,yy,WARM,2.4-i*.35)}
  return o+text(W-20,36,'steam, 100 °C','end',WARM)+text(W-20,58,`film at the end ${num(f.end,2)} mm`,'end',BLUE)+bar(W,222,'Mean h',f.h/14000,WARM,num(f.h,0)+' W/(m²·K)')+bar(W,266,'Water, for 1 m of width',f.m/330,BLUE,num(f.m,0)+' kg/h')+rail(2,40,W).draw(318,'Wall colder by',num(s.d,0)+' K','','')+rail(1,20,W).draw(368,'Height',num(s.L/10,1)+' m','','')},
 grips(s,W){return [grip('d',rail(2,40,W).at(s.d),318,'Colder by',num(s.d,0)+' K'),grip('L',rail(1,20,W).at(s.L),368,'Height',num(s.L/10,1)+' m')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(2,40,W).of(x),2),2,40)}:{...s,L:clamp(Math.round(rail(1,20,W).of(x)),1,20)}},
 says(s){return `All heat must pass the water film, so h = k/δ. The film gets thicker on its way down, with x^(1/4). ${s.L>12?'The lower part of a high wall works badly.':s.d>24?'A colder wall gives more water, so a thicker film. h falls, but the heat still grows.':'So short walls have the better h.'}`},
 goals:[{text:'Get h above 11 000.',done(s){return filmLab.facts(s).h>11000}},{text:'Collect 150 kg of water per hour.',done(s){return filmLab.facts(s).m>=150}}],
};

const layLab={
 title:'Why do condenser tubes lie level?',hint:'Lay the tube down. Then put more tubes below it.',height:()=>370,start:{l:0,k:1},demo:u=>({l:u<.3?0:1,k:Math.round(mix(1,20,wave(u)))}),
 // tube 25 mm x 2 m, 10 K
 facts:({l,k})=>({h:l?.729*nus(10,.025)*k**-.25:.943*nus(10,2),one:.943*nus(10,2)}),
 draw(s,W){const f=this.facts(s);let o='';if(!s.l){for(const x of [W/2-50,W/2,W/2+50])o+=rect(x-8,20,16,160,INK,.25)+area([[x+8,20],...range(0,1,20).map(v=>[x+8+12*v**.25,20+160*v]),[x+8,180]],BLUE,.5,BLUE)+area([[x-8,20],...range(0,1,20).map(v=>[x-8-12*v**.25,20+160*v]),[x-8,180]],BLUE,.5,BLUE)}
  else{const m=Math.min(s.k,8),r=m<5?14:8,g=m>1?148/(m-1):0;for(let i=0;i<m;i++){const y=m>1?26+g*i:90,t=2.5+5*(1-1/(1+i*.6));for(const x of [W/2-70,W/2,W/2+70])o+=`<ellipse cx="${n(x)}" cy="${n(y+1)}" rx="${n(r+t)}" ry="${n(r+t)}" fill="${BLUE}" fill-opacity=".45"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="var(--paper,#fff)" stroke="${INK}" stroke-width="3"/>`+(i<m-1||m===1?line(x,y+r+t,x,y+r+t+Math.max(3,g-2*r-10),BLUE,1.6+i*.4):'')}}
  return o+bar(W,226,'Mean h',f.h/15000,WARM,num(f.h,0)+' W/(m²·K)')+text(20,264,`${num(f.h/f.one,1)} times the upright tube`,'start',INK)+rail(0,1,W).draw(306,'Tubes',s.l?'level':'upright','','')+rail(1,40,W).draw(354,'Level rows, one below the other',s.l?num(s.k,0):'–','','')},
 grips(s,W){return [grip('l',rail(0,1,W).at(s.l),306,'Tubes',s.l?'level':'upright'),grip('k',rail(1,40,W).at(s.k),354,'Rows',num(s.k,0))]},
 move(s,id,x,y,W){return id==='l'?{...s,l:rail(0,1,W).of(x)>.5?1:0}:{...s,k:clamp(Math.round(rail(1,40,W).of(x)),1,40)}},
 says(s){return !s.l?'The water runs down 2 m of tube, so the film gets thick.':s.k===1?'The water only runs half around a thin tube and drops off. The film stays thin.':`Water from above drips on the tubes below, so their film is thicker: h ~ N^(−1/4). ${s.k>=20?'So one leaves gaps or puts sheets in between.':''}`},
 goals:[{text:'Double h without another tube.',done(s){return s.k===1&&layLab.facts(s).h>=2*layLab.facts(s).one}},{text:'How many rows can you stack until the gain is lost?',done(s){return s.l===1&&layLab.facts(s).h<=1.03*layLab.facts(s).one&&layLab.facts(s).h>.97*layLab.facts(s).one}}],
};

const Tsat=p=>3978/(16.57-Math.log(p))-233.5; // kPa
const airLab={
 title:'A little air spoils a condenser',hint:'Let air leak in. Then start the pump.',height:()=>370,start:{a:0,p:0},demo:u=>({a:snap(mix(0,60,wave(u)),2),p:0}),
 // air in tenths of a percent at the tubes; the pump takes away 85 %
 facts:({a,p})=>{const y=a/10*(p?.15:1);return {y,h:1/(1/10000+(1/10000)*1.0*(y/1)**.8),T:Tsat(7*(1-y/100)),part:7*(1-y/100)}},
 draw(s,W){const f=this.facts(s),x0=84,y=20,H=132;let o=rect(x0-22,y,22,H,BLUE,.5)+free(rect(x0,y,7,H,BLUE,.4));const d=10+f.y*11;o+=free(rect(x0+7,y,Math.min(d,90),H,MUTED,.14+.05*f.y));for(let i=0;i<Math.round(f.y*8);i++)o+=dot(x0+12+Math.min(d-6,84)*rnd(i),y+6+(H-12)*rnd2(i),MUTED,3.4);const k=clamp(f.h/10000,.1,1);for(const v of [.2,.5,.8])o+=arrow(W-24,y+H*v,x0+10+Math.min(d,90),y+H*v,WARM,1+4*k);if(s.p)o+=arrow(x0+14,y+H-6,x0+14,y+H+22,MUTED,4);
  return o+text(x0-28,y+H/2,'tube','end',BLUE)+text(W-20,y+H+17,'steam','end',WARM)+text(x0+24,y+H+17,s.p?'air pump':'','start',MUTED)+bar(W,214,'h on the steam side',f.h/10000,WARM,num(f.h,0)+' W/(m²·K)')+text(20,254,`${num(f.y,1)}% air at the tubes`,'start',INK)+rail(0,60,W).draw(300,'Air that leaks in',num(s.a/10,1)+'%','','')+rail(0,1,W).draw(350,'Air pump',s.p?'on':'off','','')},
 grips(s,W){return [grip('a',rail(0,60,W).at(s.a),300,'Air',num(s.a/10,1)+'%'),grip('p',rail(0,1,W).at(s.p),350,'Pump',s.p?'on':'off')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,60,W).of(x),2),0,60)}:{...s,p:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return f.y<.05?'Clean steam rushes to the cold tube and turns into water. Nothing is in its way.':`Steam disappears at the tube, but the air stays behind and collects there. New steam must find its way through this layer. ${s.p?'The pump sucks air out at the coldest place, where most of it is.':'1% of air can already halve h.'}`},
 goals:[{text:'Halve h.',done(s){const h=airLab.facts(s).h;return h<=5100}},{text:'With 4% leaking in, keep h above 5500.',done(s){return s.a>=40&&airLab.facts(s).h>5500}}],
};

const seedLab={
 title:'How does a bubble get born?',hint:'Change the size of the scratch. Then heat the wall.',height:()=>370,start:{l:.3,d:5},demo:u=>({l:snap(mix(-.6,1.6,wave(u)),.05),d:5}),
 // r in µm = 10^l; 2 sigma / r; dp/dT 3.6 kPa/K (water, 1 bar)
 facts:({l,d})=>{const r=10**l,p=2*.059/r*1000;return {r,p,need:p/3.6,have:d*3.6,ok:d*3.6>=p}},
 draw(s,W){const f=this.facts(s),cx=W/2,y=118,R=clamp(8+22*(s.l+.7),6,58);let o=free(rect(20,20,W-40,y-20,BLUE,.18))+area([[20,y],[cx-R*.9,y],[cx,y+R*1.1],[cx+R*.9,y],[W-20,y],[W-20,y+66],[20,y+66]],MUTED,.35,INK);const up=f.ok?1:.55;o+=area([[cx-R*.9,y],[cx,y+R*1.1],[cx+R*.9,y],...range(0,Math.PI,24).map(a=>[cx+R*.9*Math.cos(a),y-R*.9*up*Math.sin(a)])],'var(--paper,#fff)',.95,BLUE);if(f.ok)for(let i=0;i<3;i++)o+=bub(cx+(i-1)*9,y-R-16-i*18<30?34+i*4:y-R-14-i*18,5+2*i);else o+=arrow(cx,y-R*.6-20,cx,y-R*.55-3,BLUE,2.4);
  return o+text(28,38,`radius ${num(f.r,f.r<3?1:0)} µm`,'start',BLUE)+bar(W,222,'Pressure the skin of water needs',f.p/120,BLUE,num(f.p,0)+' kPa')+bar(W,264,'Pressure the hot steam has',f.have/120,f.ok?WARM:MUTED,num(f.have,0)+' kPa')+rail(-.7,1.7,W).draw(312,'Scratch',num(f.r,1)+' µm','','')+rail(1,40,W).draw(360,'Wall above the boiling point',num(s.d,0)+' K','','')},
 grips(s,W){return [grip('l',rail(-.7,1.7,W).at(s.l),312,'Scratch',num(10**s.l,1)+' µm'),grip('d',rail(1,40,W).at(s.d),360,'Wall',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='l'?{...s,l:clamp(snap(rail(-.7,1.7,W).of(x),.05),-.7,1.7)}:{...s,d:clamp(Math.round(rail(1,40,W).of(x)),1,40)}},
 says(s){const f=this.facts(s);return f.ok?'The steam is strong enough to push the water away. The bubble grows and leaves, and a rest of gas stays for the next one.':`The skin of the water presses with 2σ/r, and a small bubble is pressed strongest. Here ${num(f.need,1)} K are needed. So a very smooth pot can get too hot and then boil over in one burst.`},
 goals:[{text:'Let bubbles grow at 5 K.',done(s){return s.d===5&&seedLab.facts(s).ok}},{text:'Let even a scratch of 1 µm or less work.',done(s){return s.l<=0&&seedLab.facts(s).ok}}],
};

const flowLab={
 title:'Boiling inside a tube',hint:'Heat the tube more. Then let more water in.',height:()=>400,start:{q:50,G:10},demo:u=>({q:snap(mix(20,150,wave(u)),5),G:10}),
 // steam share grows with x; inlet 20 K cold; dry at x = .75; units: x = (q z*1.25 / G - .12)
 facts:({q,G})=>{const X=z=>q*z*.125/G/1.0*1.6-.12;return {X,end:X(1),dry:(.75+.12)*G/(q*.2)}},
 draw(s,W){const f=this.facts(s),x0=54,y0=214,H=190,w=44;let o=free(rect(x0,y0-H,w,H,BLUE,.35));for(let i=0;i<46;i++){const z=(i+.5)/46,x=f.X(z),y=y0-H*z;if(x<=0){if(x>-.05)o+=bub(x0+(i%2?4:w-4),y,2.2);continue}if(x<.12)for(const k of [0,1])o+=bub(x0+7+(w-14)*rnd(i+k*9),y,2.5+22*x);else if(x<.75){const e=12*(1-(x-.12)/.63)+1.2;o+=free(rect(x0+e,y-H/92-.5,w-2*e,H/46+1.2,'var(--paper,#fff)',1));if(i%3===0)o+=dot(x0+w*(.35+.3*rnd(i)),y,BLUE,1.4)}else o+=free(rect(x0-.5,y-H/92-.5,w+1,H/46+1.2,'var(--paper,#fff)',1))+(x<1&&i%2?dot(x0+w*rnd(i),y,BLUE,1.2):'')}
  o+=line(x0,y0,x0,y0-H,INK,3)+line(x0+w,y0,x0+w,y0-H,INK,3);if(f.dry<1)o+=line(x0-3,y0-H*f.dry,x0-3,y0-H,WARM,6)+line(x0+w+3,y0-H*f.dry,x0+w+3,y0-H,WARM,6);o+=arrow(x0+w/2,y0+18,x0+w/2,y0+2,BLUE,3);
  const g=x0+w+44,gw=W-g-24,TT=z=>f.X(z)<0?.25+.1*(f.X(z)+.12)/.12:z<f.dry?.35:.35+.6*Math.min(1,(z-f.dry)*6);o+=line(g,y0,g+gw,y0,INK,1.5)+line(g,y0,g,y0-H,INK,1.5)+pathOf(range(0,1,60).map(z=>[g+gw*TT(z),y0-H*z]),WARM,3)+text(g+gw,y0+18,'wall temperature','end',WARM);const L=[[f.X(1)>0?.12/(s.q*.2/s.G):2,'bubbles'],[(.24)*s.G/(s.q*.2),'film of water'],[f.dry,'dry wall']];for(const [z,t] of L)if(z<.97&&!(t==='bubbles'&&.12*s.G/(s.q*.2)*H<18))o+=line(g,y0-H*z,g+gw,y0-H*z,MUTED,.7,dash)+text(g+gw,y0-H*z-5,t,'end',t==='dry wall'?WARM:BLUE);
  return o+bar(W,262,'Steam at the end',clamp(f.end,0,1),f.end>.75?WARM:BLUE,num(100*clamp(f.end,0,1),0)+'%')+rail(10,150,W).draw(326,'Heat',num(s.q,0)+' kW/m²','','')+rail(5,40,W).draw(378,'Water',num(s.G/10,1)+' kg/s','','')},
 grips(s,W){return [grip('q',rail(10,150,W).at(s.q),326,'Heat',num(s.q,0)+' kW/m²'),grip('G',rail(5,40,W).at(s.G),378,'Water',num(s.G/10,1)+' kg/s')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(10,150,W).of(x),5),10,150)}:{...s,G:clamp(Math.round(rail(5,40,W).of(x)),5,40)}},
 says(s){const f=this.facts(s);return f.dry<1?'High up, the film of water is used up. Only steam touches the wall, and the wall gets very hot. This is dryout.':f.end>.12?'First single bubbles, then a core of steam with a thin film of water at the wall. This film cools very well.':'The water only warms up and makes the first bubbles.'},
 goals:[{text:'Dry out the upper end.',done(s){return flowLab.facts(s).dry<.9}},{text:'Take 120 kW/m² or more without a dry wall.',done(s){return s.q>=120&&flowLab.facts(s).dry>1}}],
};
flowLab.start={q:30,G:10};

// Zuber for water: rough fits of the properties against p in bar
const zub=(p,g)=>{const T=100*p**.25,hfg=2257*(Math.max(.1,374-T)/274)**.38,rv=.6*p**.94*(1+Math.max(0,p-60)/220),sg=.059*(Math.max(.1,374-T)/274)**1.23,dr=Math.max(20,958-3.2*p);return .149*hfg*Math.sqrt(rv)*(sg*9.81*g*dr)**.25};
const limitLab={
 title:'How far can you push boiling?',hint:'Raise the pressure. Then take the boiler to the Moon.',height:()=>350,start:{p:1,g:100},demo:u=>({p:Math.round(mix(1,200,wave(u))),g:100}),
 facts:({p,g})=>({q:zub(p,Math.max(g,.1)/100)}),
 draw(s,W){const f=this.facts(s),x0=50,w=W-74,y0=190,h=156,X=p=>x0+p/210*w,Y=q=>y0-q/5000*h,V=range(1,210,60);return box(x0,y0,w,h)+[2000,4000].map(q=>line(x0,Y(q),x0+w,Y(q),MUTED,.6)+text(x0-6,Y(q)+5,q/1000+' MW','end',MUTED)).join('')+[70,155].map(p=>line(X(p),y0,X(p),y0-h,MUTED,.8,dash)).join('')+text(X(70),y0-h-6,'BWR','middle',MUTED)+text(X(155),y0-h-6,'PWR','middle',MUTED)+(s.g<100?pathOf(V.map(p=>[X(p),Y(zub(p,1))]),MUTED,1.6,dash):'')+pathOf(V.map(p=>[X(p),Y(zub(p,Math.max(s.g,.1)/100))]),INK,3)+dot(X(s.p),Y(f.q),WARM)+text(x0+w,y0+18,'pressure','end',MUTED)+bar(W,238,'Largest flux with bubbles',f.q/5000,WARM,num(f.q/1000,2)+' MW/m²')+rail(1,210,W).draw(292,'Pressure',num(s.p,0)+' bar','','')+rail(0,100,W).draw(340,'Weight',s.g<1?'almost none':num(s.g,0)+'%','','')},
 grips(s,W){return [grip('p',rail(1,210,W).at(s.p),292,'Pressure',num(s.p,0)+' bar'),grip('g',rail(0,100,W).at(s.g),340,'Weight',num(s.g,0)+'%')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(Math.round(rail(1,210,W).of(x)),1,210)}:{...s,g:clamp(Math.round(rail(0,100,W).of(x)),0,100)}},
 says(s){return s.g<60?'With less weight, the bubbles leave the wall slowly. The limit falls with g^(1/4), so the Moon still reaches 64% of it.':s.p>110?'Near the critical point, water and steam get alike. Heat of boiling and surface tension vanish, and so does the limit.':'Denser steam needs less room at the wall, so the limit first grows. It is highest at about a third of the critical pressure. This holds for a calm pool. In a reactor, the water also flows.'},
 goals:[{text:'Find the best pressure (within 15 bar).',done(s){if(s.g!==100)return false;const V=range(1,210,209),b=V.reduce((a,p)=>zub(p,1)>zub(a,1)?p:a);return Math.abs(s.p-b)<=15}},{text:'Go to the Moon (15 to 18% weight).',done:s=>s.g>=15&&s.g<=18}],
};
limitLab.height=()=>358;

const pipeLab={
 title:'A pipe that moves heat by itself',hint:'Raise the power. Then tilt the pipe.',height:()=>370,start:{P:40,a:0},demo:u=>({P:40,a:snap(mix(0,60,wave(u)),2)}),
 // water at 60 °C, wick can lift 300 W level; hot end up makes it harder; length 0.3 m
 facts:({P,a})=>{const max=Math.max(0,180*(1-Math.sin(a*Math.PI/180)*2.4));return {max,ok:P<=max,m:P/2.36,dT:P<=max?P*.05:999}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=98,L=112,t=s.a*Math.PI/180*.6,c=Math.cos(t),q=Math.sin(t),P=(u,v)=>[cx+u*c+v*q,cy-u*q+v*c];let o=area([P(-L,-19),P(L,-19),P(L,19),P(-L,19)],'var(--paper,#fff)',1,INK);const wet=f.ok?1:Math.max(.25,f.max/s.P);for(const v of [-15,15])o+=line(...P(-L+3,v),...P(-L+3+(2*L-6)*wet,v),BLUE,6)+(wet<1?line(...P(-L+3+(2*L-6)*wet,v),...P(L-3,v),WARM,3):'');const k=1+s.P/60;o+=arrow(...P(L-24,0),...P(-L+24,0),WARM,k)+arrow(...P(-20,-15),...P(26,-15),'var(--paper,#fff)',2);for(const u of [70,88,106])o+=arrow(...P(u-6,44),...P(u-6,24),WARM,2.4);for(const u of [-104,-86,-68])o+=arrow(...P(u,-24),...P(u,-44),BLUE,2.4);
  return o+text(...P(0,5),'','middle',INK)+text(20,186,'cold end','start',BLUE)+text(W-20,186,'hot end','end',WARM)+bar(W,226,'The wick can carry',f.max/180,BLUE,num(f.max,0)+' W')+text(20,264,f.ok?`only ${num(f.dT,1)} K between the ends`:'the hot end is dry!','start',f.ok?BLUE:WARM)+rail(5,200,W).draw(308,'Power',num(s.P,0)+' W','','')+rail(-10,60,W).draw(358,'Hot end raised by',num(s.a,0)+'°','','')},
 grips(s,W){return [grip('P',rail(5,200,W).at(s.P),308,'Power',num(s.P,0)+' W'),grip('a',rail(-10,60,W).at(s.a),358,'Tilt',num(s.a,0)+'°')]},
 move(s,id,x,y,W){return id==='P'?{...s,P:clamp(snap(rail(5,200,W).of(x),5),5,200)}:{...s,a:clamp(snap(rail(-10,60,W).of(x),2),-10,60)}},
 says(s){const f=this.facts(s);return !f.ok?'The wick cannot bring enough water back to the hot end. It dries out, and the pipe is just a bad piece of metal.':s.a<0?'The cold end lies higher, so the water runs back with the help of its weight.':'Water boils at the hot end, steam flows to the cold end and condenses there. The wick sucks the water back. A copper rod of this size would need some 100 K for the same power.'},
 goals:[{text:'Dry out the hot end with 40 W.',done(s){return s.P===40&&!pipeLab.facts(s).ok}},{text:'Carry 200 W.',done(s){return s.P>=200&&pipeLab.facts(s).ok}}],
};

const rodLab={
 title:'The most dangerous place on a fuel rod',hint:'Raise the power. Then pump less water.',height:()=>390,start:{P:100,m:100},demo:u=>({P:snap(mix(80,170,wave(u)),2),m:100}),
 // real flux 600 kW/m² mean x 1.5 cos shape; limit falls with the heat taken up so far
 facts:({P,m})=>{const q=z=>P/100*(.35+1.02*Math.sin(Math.PI*z)),H=z=>P/100*(.35*z+1.02*(1-Math.cos(Math.PI*z))/Math.PI),c=z=>Math.max(.1,(3.75-1.75*H(z)/(m/100))*(m/100)**.35);let b=9,at=0;for(const z of range(0,1,100)){const r=c(z)/q(z);if(r<b){b=r;at=z}}return {q,c,min:b,at}},
 draw(s,W){const f=this.facts(s),x0=70,y0=220,H=196,w=W-96,X=v=>x0+v/4.4*w,V=range(0,1,50);let o=rect(24,y0-H,16,H,WARM,.35);for(const z of V)o+=free(rect(25,y0-H*z-H/50,14,H/50+.5,WARM,clamp(f.q(z)/2,0,1)));o+=box(x0,y0,w,H)+pathOf(V.map(z=>[X(Math.min(4.4,f.q(z))),y0-H*z]),WARM,3)+pathOf(V.map(z=>[X(Math.min(4.4,f.c(z))),y0-H*z]),INK,3)+line(X(Math.min(4.4,f.q(f.at))),y0-H*f.at,X(Math.min(4.4,f.c(f.at))),y0-H*f.at,f.min<1?WARM:BLUE,4)+text(x0,y0+18,'real flux','start',WARM)+text(x0+w,y0+18,'limit','end',INK)+arrow(54,y0+4,54,y0-30,BLUE,3);
  return o+bar(W,266,'Smallest ratio limit / real',f.min/3,f.min<1.3?WARM:BLUE,num(f.min,2))+line(20+(W-40)*1.3/3,260,20+(W-40)*1.3/3,280,INK,2)+rail(50,200,W).draw(324,'Power',num(s.P,0)+'%','','')+rail(30,120,W).draw(374,'Water',num(s.m,0)+'%','','')},
 grips(s,W){return [grip('P',rail(50,200,W).at(s.P),324,'Power',num(s.P,0)+'%'),grip('m',rail(30,120,W).at(s.m),374,'Water',num(s.m,0)+'%')]},
 move(s,id,x,y,W){return id==='P'?{...s,P:clamp(snap(rail(50,200,W).of(x),2),50,200)}:{...s,m:clamp(snap(rail(30,120,W).of(x),2),30,120)}},
 says(s){const f=this.facts(s);return f.min<1?'Burnout: at this height the real flux passes the limit.':f.min<1.3?'Below about 1.3 (black mark), the reserve is too small. The reactor must shut down before this.':'The rod gives most heat in the middle. But the water gets hotter on its way up, so the limit falls. So the smallest reserve lies above the middle. The curves are simplified.'},
 goals:[{text:'Bring the ratio down to 1.3 with power alone.',done(s){const r=rodLab.facts(s).min;return s.m===100&&r<=1.3&&r>=1.2}},{text:'Let the pump fail to 50% or less, and save the rod (1.3).',done(s){return s.m<=50&&rodLab.facts(s).min>=1.3}}],
};

const floodLab={
 title:'Water comes back to a dry core',hint:'Let the time run. Then pump faster.',height:()=>390,start:{t:0,v:25},demo:u=>({t:snap(mix(0,200,wave(u)),4),v:25}),
 // rod 3.7 m, front speed v mm/s, starts at 700 °C, decay heat warms the dry part with 3 K/s, steam in front cools
 facts:({t,v})=>{const T=z=>{const tz=z*3700/v;if(t>=tz)return 130;const lead=Math.min(t,tz*.55);return 700+3*lead-Math.max(0,t-lead)*1.2};const w=Math.min(1,v*t/3700),peak=700+3*.55*3700/v;return {T,front:w,peak,now:w>=1?130:Math.max(...range(w+.001,1,40).map(T)),end:3700/v}},
 draw(s,W){const f=this.facts(s),y0=214,H=190,x0=24,w=86;let o=free(rect(x0,y0-H*f.front,w,H*f.front,BLUE,.35))+rect(x0,y0-H,w,H,INK,0);for(const k of [.2,.5,.8])for(const z of range(0,.97,28))o+=free(rect(x0+w*k-5,y0-H*(z+.036),10,H*.037,WARM,clamp((f.T(z+.015)-100)/1000,.06,1)));for(let i=0;i<14;i++)if(f.front<1&&f.front>0)o+=dot(x0+4+(w-8)*rnd(i),y0-H*Math.min(.98,f.front+.03+.16*rnd2(i)),BLUE,1.6);const g=150,gw=W-g-24,X=T=>g+T/1300*gw;o+=line(g,y0,g+gw,y0,INK,1.5)+line(g,y0,g,y0-H,INK,1.5)+line(X(1200),y0,X(1200),y0-H,WARM,1.2,dash)+text(X(1200)+6,y0-H-7,'1200 °C','end',WARM)+pathOf(range(0,1,80).map(z=>[X(Math.max(0,f.T(z))),y0-H*z]),WARM,3)+text(g+gw,y0+18,'rod temperature','end',MUTED);
  return o+bar(W,264,'Hottest place now',f.now/1300,f.now>1200?WARM:INK,num(f.now,0)+' °C')+rail(0,240,W).draw(320,'Time',num(s.t,0)+' s','','')+rail(10,60,W).draw(372,'Speed of the front',num(s.v,0)+' mm/s','','')},
 grips(s,W){return [grip('t',rail(0,240,W).at(s.t),320,'Time',num(s.t,0)+' s'),grip('v',rail(10,60,W).at(s.v),372,'Speed',num(s.v,0)+' mm/s')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,240,W).of(x),4),0,240)}:{...s,v:clamp(Math.round(rail(10,60,W).of(x)),10,60)}},
 says(s){const f=this.facts(s);return f.peak>1200?'Too slow: above 1200 °C, the tubes react fast with steam. This makes hydrogen and even more heat.':f.front>=1?'The whole rod is wet again and stays near the boiling point.':'The water rises from below. In front of it, steam with drops cools a little. The upper part still gets hotter, as decay heat goes on. (A simple model.)'},
 goals:[{text:'Wet the whole rod.',done(s){return floodLab.facts(s).front>=1}},{text:'Wet it within 80 s.',done(s){return s.t<=80&&floodLab.facts(s).front>=1}}],
};

export const boilLabs={'boil-curve':curveLab,'boil-burn':burnLab,'boil-drop':dropLab,'boil-quench':quenchLab,'boil-film':filmLab,'boil-lay':layLab,'boil-air':airLab,'boil-seed':seedLab,'boil-tube':flowLab,'boil-limit':limitLab,'boil-pipe':pipeLab,'boil-rod':rodLab,'boil-flood':floodLab};
