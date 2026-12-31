// Figures to play with for dimensional analysis and models: groups, units, ratios of forces, wind tunnels, ships, pendulums, scaling, vortices, blast, walking and size.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI,G=9.81,lg=Math.log10;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;
const sup=k=>String(k).replace(/./g,c=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c]??c));
const sci=v=>v===0?'0':v>=.01&&v<1e4?num(v,v<1?2:v<100?1:0):`${num(v/10**Math.floor(lg(v)),1)}·10${sup(Math.floor(lg(v)))}`;

// Drag coefficient of a smooth ball (White), good to about 10% below the drag crisis
const cd=re=>24/re+6/(1+Math.sqrt(re))+.4;
const FLUID=[{name:'air',rho:1.2,mu:1.8e-5,c:WARM},{name:'water',rho:1000,mu:1e-3,c:BLUE},{name:'oil',rho:900,mu:.1,c:INK}];
const TEST=FLUID.flatMap((f,i)=>[.005,.02,.05].flatMap(d=>range(0,1,4).map(q=>{const v=.02*10**(q*2.6),re=f.rho*v*d/f.mu;return {i,d,v,re,F:cd(re)*.5*f.rho*v*v*Math.PI*d*d/4}})));
const foldLab={
 title:'45 tests, one curve',hint:'Drag the slider and turn units into groups.',height:()=>370,start:{m:0},demo:u=>({m:snap(wave(u),.02)}),
 facts:({m})=>({done:m>=.98}),
 draw(s,W){const x0=44,x1=W-14,y0=226,y1=34,q=s.m*s.m*(3-2*s.m);let o=line(x0,y0,x1,y0,INK,1.6)+line(x0,y0,x0,y1,INK,1.6);const X0=v=>x0+(lg(v)+1.8)/2.8*(x1-x0),Y0=F=>y0-(lg(F)+9)/11*(y0-y1),X1=r=>x0+(lg(r)+.2)/5.4*(x1-x0),Y1=c=>y0-(lg(c)+.6)/2.6*(y0-y1);if(s.m>.98)o+=pathOf(range(0,5,60).map(k=>[X1(10**k),Y1(cd(10**k))]),MUTED,5);for(const t of TEST)o+=dot(mix(X0(t.v),X1(t.re),q),mix(Y0(t.F),Y1(t.F/(.5*FLUID[t.i].rho*t.v*t.v*Math.PI*t.d*t.d/4)),q),FLUID[t.i].c,4);
  FLUID.forEach((f,i)=>{o+=dot(x0+10+i*78,264,f.c,4)+text(x0+20+i*78,269,f.name,'start')});return o+text(x0+8,28,s.m<.5?'force F':'F / (½ρV²A)','start')+text(x1,246,s.m<.5?'speed V':'ρVd / μ','end')+rail(0,1,W).draw(330,'Plot',s.m<.02?'force against speed':s.m>.98?'group against group':'on the way','','')},
 grips(s,W){return [grip('m',rail(0,1,W).at(s.m),330,'From units to groups',num(100*s.m,0)+'%')]},
 move(s,id,x,y,W){return {m:clamp(snap(rail(0,1,W).of(x),.02),0,1)}},
 says(s){return s.m<.02?'Balls of 5, 20 and 50 mm move through air, water and oil at five speeds. The points form nine lines. For a new ball you would need new tests.':s.m>.98?'All points lie on one curve! It also holds for honey, for hail and for a ball that nobody has tested. You no longer need to know the fluid, only the group ρVd/μ.':'Divide the force by ½ρV²·A, and the speed by μ/(ρd).'},
 goals:[{text:'Bring all tests together on one curve.',done:s=>s.m>=.98}],
};

const unitLab={
 title:'Make the units cancel',hint:'Choose the powers of ρ, V and d until no unit is left.',height:()=>390,start:{a:0,b:0,c:0},demo:u=>{const k=Math.min(3,Math.floor(4*u));return {a:k>0?1:0,b:k>1?1:0,c:k>2?1:0}},
 // group = rho^a V^b d^c / mu; units kg, m, s
 facts:({a,b,c})=>({kg:a-1,m:-3*a+b+c+1,s:1-b}),
 draw(s,W){const f=this.facts(s),cx=W/2;const P=[['ρ',s.a],['V',s.b],['d',s.c]],up=P.filter(p=>p[1]>0).map(p=>p[0]+(p[1]>1?sup(p[1]):'')).join('·')||'1',dn=['μ',...P.filter(p=>p[1]<0).map(p=>p[0]+(p[1]<-1?sup(-p[1]):''))].join('·');let o=text(cx,44,up,'middle',BLUE)+line(cx-46,56,cx+46,56,INK,2)+text(cx,80,dn,'middle',BLUE);[['kg',f.kg],['m',f.m],['s',f.s]].forEach(([u,k],i)=>{const x=W*(.2+.3*i),y=146;o+=line(x-26,y,x+26,y,INK,1.6)+(k?rect(x-15,k>0?y-11*Math.min(5,k):y,30,11*Math.min(5,Math.abs(k)),k>0?WARM:BLUE,.7):`<circle cx="${n(x)}" cy="${y}" r="9" fill="${BLUE}" stroke="${INK}"/>`)+text(x,y+66,k?`${u}${sup(k)}`:`${u} is gone`,'middle',k?WARM:BLUE)});const R=rail(-2,3,W);return o+R.draw(262,'Power of the density ρ, kg/m³',s.a,'','')+R.draw(316,'Power of the speed V, m/s',s.b,'','')+R.draw(370,'Power of the diameter d, m',s.c,'','')},
 grips(s,W){const R=rail(-2,3,W);return [grip('a',R.at(s.a),262,'Power of ρ',String(s.a)),grip('b',R.at(s.b),316,'Power of V',String(s.b)),grip('c',R.at(s.c),370,'Power of d',String(s.c))]},
 move(s,id,x,y,W){return {...s,[id]:clamp(Math.round(rail(-2,3,W).of(x)),-2,3)}},
 says(s){const f=this.facts(s);return !f.kg&&!f.m&&!f.s?'All units are gone. You have found the Reynolds number ρVd/μ without any theory of flow.':`μ has the unit kg/(m·s). ${f.kg?'Begin with kg: only ρ contains it.':f.s?'kg is gone. Now look at the seconds: only V contains them.':'Only metres are left. The diameter can remove them.'}`},
 goals:[{text:'Remove the kilograms first.',done(s){return unitLab.facts(s).kg===0}},{text:'Remove all units.',done(s){const f=unitLab.facts(s);return !f.kg&&!f.m&&!f.s}}],
};

const WHO=[['bacterium',2e-6,3e-5],['water flea',2e-3,5e-3],['pond skater',1e-2,.5],['goldfish',.1,.3],['swimmer',1.8,1.5],['ship',200,10]];
const forceLab={
 title:'Which force rules?',hint:'Drag the point: size and speed in water.',height:()=>390,start:{l:0,v:0},demo:u=>({l:snap(mix(-4,2,wave(u)),.1),v:snap(mix(-3,1,wave(u)),.1)}),
 // log10 of length in m and speed in m/s; water
 facts({l,v}){const L=10**l,V=10**v;return {re:V*L*1e6,fr:V/Math.sqrt(G*L),we:1000*V*V*L/.073}},
 draw(s,W){const f=this.facts(s),g=axes(W,176,140,-6,2.5,-5,1.5,[-6,-3,0],[-4,-2,0],'','');let o=line(g.X(-6),g.Y(-5),g.X(2.5),g.Y(-5),INK,1.6)+line(g.X(-6),g.Y(-5),g.X(-6),g.Y(1.5),INK,1.6);[[-6,'1 µm'],[-3,'1 mm'],[0,'1 m']].forEach(([q,t])=>o+=text(Math.max(48,g.X(q)),194,t,'middle',MUTED));[[-4,'0.1 mm/s'],[-2,'1 cm/s'],[0,'1 m/s']].forEach(([q,t])=>o+=line(g.X(-6)-4,g.Y(q),g.X(-6),g.Y(q),INK,1.4)+text(g.X(-6)+6,g.Y(q)+4,t,'start',MUTED));for(const [t,L,V] of WHO)o+=dot(g.X(lg(L)),g.Y(lg(V)),MUTED,3);const near=WHO.map(w=>[w[0],Math.hypot(lg(w[1])-s.l,(lg(w[2])-s.v))]).sort((a,b)=>a[1]-b[1])[0];o+=text(W-14,218,near[1]<.7?`like a ${near[0]}`:'','end',WARM);
  const B=(y,name,v)=>{const k=clamp(lg(v)/8,-1,1),z=W/2,w=(W-56)/2;return text(20,y-6,name,'start',MUTED)+text(W-14,y-6,sci(v),'end',k<0?BLUE:WARM)+rect(k>=0?z:z+k*w,y,Math.abs(k)*w,11,k<0?BLUE:WARM,.75)+line(z,y-3,z,y+14,INK,2)};return o+B(252,'Reynolds: against friction',f.re)+B(298,'Froude: against weight',f.fr)+B(344,'Weber: against surface tension',f.we)+text(W/2-6,380,'partner rules','end',BLUE)+text(W/2+6,380,'inertia rules','start',WARM)},
 grips(s,W){const g=axes(W,176,140,-6,2.5,-5,1.5,[],[],'','');return [grip('p',g.X(s.l),g.Y(s.v),'Size and speed',`${sci(10**s.l)} m, ${sci(10**s.v)} m/s`)]},
 move(s,id,x,y,W){const g=axes(W,176,140,-6,2.5,-5,1.5,[],[],'','');return {l:clamp(snap(-6+(x-g.X(-6))/(g.X(2.5)-g.X(-6))*8.5,.1),-6,2.5),v:clamp(snap(-5+(g.Y(-5)-y)/(g.Y(-5)-g.Y(1.5))*6.5,.1),-5,1.5)}},
 says(s){const f=this.facts(s);return `Length ${sci(10**s.l)} m, speed ${sci(10**s.v)} m/s. ${f.re<1?'Friction rules. This animal stops at once when it stops to push.':f.re>4e5?'Inertia is far stronger than friction, except close to a wall.':'Inertia rules over friction, but not by very much.'} ${f.we<1?'Surface tension can hold it on the water.':''}`},
 goals:[{text:'Find a place where friction rules over inertia.',done(s){return forceLab.facts(s).re<1}},{text:'Find a place where inertia beats friction, but not surface tension.',done(s){const f=forceLab.facts(s);return f.re>10&&f.we<.5}}],
};

const tunnelLab={
 title:'A small car in the wind tunnel',hint:'Choose the size of the model. Then raise the pressure in the tunnel.',height:()=>390,start:{x:5,p:1},demo:u=>({x:snap(mix(1,10,wave(u)),.5),p:1}),
 // Real car 30 m/s, sound 340 m/s; air at p bar
 facts:({x,p})=>({v:30*x/p,ma:30*x/p/340,F:1/p}),
 draw(s,W){const f=this.facts(s),y=130,car=(x,k,c)=>area([[x,y],[x,y-14*k],[x+12*k,y-17*k],[x+24*k,y-30*k],[x+52*k,y-30*k],[x+66*k,y-17*k],[x+82*k,y-13*k],[x+82*k,y]],c,.75)+[18,64].map(q=>`<circle cx="${n(x+q*k)}" cy="${y}" r="${n(8*k)}" fill="${INK}"/>`).join('');const k=1.35;return line(12,y+11,W-12,y+11,MUTED,2)+car(20,k,MUTED)+car(W*.62,k/s.x,BLUE)+arrow(20,56,20+36,56,MUTED,3)+text(20,40,'30 m/s','start',MUTED)+arrow(W*.62-20,56,W*.62-20+Math.min(W*.42,f.v*.22+6),56,f.ma>.3?WARM:BLUE,3)+text(W*.62-20,40,`${num(f.v,0)} m/s`,'start',f.ma>.3?WARM:BLUE)+text(20,172,'the real car','start',MUTED)+text(W-14,172,`model 1:${num(s.x,1)}`,'end',BLUE)+bar(W,210,'Speed compared with sound',Math.min(1,f.ma),f.ma>.3?WARM:BLUE,`${num(100*f.ma,0)}%`)+rail(1,10,W).draw(284,'The model is smaller by',num(s.x,1)+' ×','','')+rail(1,10,W).draw(350,'Pressure in the tunnel',num(s.p,1)+' bar','1','10 bar')},
 grips(s,W){return [grip('x',rail(1,10,W).at(s.x),284,'Scale',`1:${num(s.x,1)}`),grip('p',rail(1,10,W).at(s.p),350,'Pressure',num(s.p,1)+' bar')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(1,10,W).of(x),.5),1,10)}},
 says(s){const f=this.facts(s);return `The Reynolds number must be the same: V·L·ρ. ${s.p>1?`The dense air helps, so ${num(f.v,0)} m/s are enough.`:`So a model of 1:${num(s.x,1)} needs ${num(f.v,0)} m/s.`} ${f.ma>1?'This is faster than sound. The flow would be a different one!':f.ma>.3?'Above 30% of the speed of sound, the air is pressed together, and the test is wrong.':'The air still behaves like a fluid of constant density. The test is good.'}`},
 goals:[{text:'Find the smallest model that works at 1 bar.',done(s){return s.p===1&&s.x>=3&&s.x<=3.5}},{text:'Make a good test with a model of 1:10.',done(s){return s.x===10&&tunnelLab.facts(s).ma<=.3}}],
};

const shipLab={
 title:'When do the waves look the same?',hint:'Drag the speed of the model. Then change its scale.',height:()=>400,start:{v:4,x:16},demo:u=>({v:snap(mix(.5,5,wave(u)),.1),x:16}),
 // Ship 100 m with 10 m/s
 facts({v,x}){const L=100/x;return {fr:v/Math.sqrt(G*L),fr0:10/Math.sqrt(G*100),waves:L/(2*Math.PI*v*v/G),need:10/Math.sqrt(x),re:v*L/(10*100)}},
 draw(s,W){const f=this.facts(s),P=W-64,ship=(y,c,k)=>{const lam=P/k,a=Math.min(9,lam*.07+1);const X=q=>32+q*P,w=q=>y-a*Math.cos(2*Math.PI*q*k);return area([...range(-.08,1.08,110).map(q=>[X(q),w(q)]),[X(1.08),y+26],[X(-.08),y+26]],BLUE,.3,'none')+pathOf(range(-.08,1.08,110).map(q=>[X(q),w(q)]),BLUE,2.4)+area([[X(0),y-15],[X(1)+8,y-15],[X(1)-8,y+12],[X(.04),y+12]],c,.55)+rect(X(.16),y-33,P*.2,18,c,.5)};return ship(62,MUTED,1/(2*Math.PI*100/G/100))+text(20,24,'ship: 100 m, 10 m/s','start',MUTED)+ship(168,WARM,f.waves)+text(20,122,`model: ${num(100/s.x,1)} m, ${num(s.v,1)} m/s, drawn larger`,'start',WARM)+bar(W,228,'Froude number, ship 0.32',Math.min(1,f.fr/.8),Math.abs(f.fr/f.fr0-1)<.03?BLUE:WARM,num(f.fr,2))+bar(W,276,'Reynolds number, share of the ship',f.re,MUTED,num(100*f.re,1)+'%')+rail(.5,6,W).draw(336,'Speed of the model',num(s.v,1)+' m/s','','')+rail(4,50,W).draw(384,'Scale',`1:${num(s.x,0)}`,'','')},
 grips(s,W){return [grip('v',rail(.5,6,W).at(s.v),336,'Speed',num(s.v,1)+' m/s'),grip('x',rail(4,50,W).at(s.x),384,'Scale',`1:${num(s.x,0)}`)]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(.5,6,W).of(x),.1),.5,6)}:{...s,x:clamp(snap(rail(4,50,W).of(x),1),4,50)}},
 says(s){const f=this.facts(s);return `${Math.abs(f.fr/f.fr0-1)<.03?'Both ships make the same picture of waves: the Froude numbers agree.':f.fr>f.fr0?'The model is too fast. Its waves are too long.':'The model is too slow. Its waves are too short.'} A model of 1:${num(s.x,0)} needs 10/√${num(s.x,0)} = ${num(f.need,1)} m/s. But its Reynolds number is then far too small.`},
 goals:[{text:'Give the model of 1:16 the right waves.',done(s){const f=shipLab.facts(s);return s.x===16&&Math.abs(f.fr/f.fr0-1)<.03}},{text:'Give a model of 1:25 the right waves.',done(s){const f=shipLab.facts(s);return s.x===25&&Math.abs(f.fr/f.fr0-1)<.03}}],
};

const WORLD=[['Moon',1.62],['Mars',3.7],['Earth',9.81],['Jupiter',24.8]];
const swingLab={
 title:'One group, one number',hint:'Drag the ball. Visit another planet.',height:()=>370,start:{l:.5,g:2},demo:u=>({l:snap(mix(.3,2,wave(u)),.05),g:2}),
 facts:({l,g})=>({T:2*Math.PI*Math.sqrt(l/WORLD[g][1])}),
 draw(s,W){const f=this.facts(s),ox=76,oy=20,k=78,a=.32,g=axes(W,214,150,0,2,0,8,[1,2],[4,8],'','');const x0=W*.52,X=l=>x0+l/2*(W-24-x0),Y=T=>196-T/8*150;let o=line(ox-34,oy,ox+34,oy,INK,5)+line(ox,oy,ox+k*s.l*Math.sin(a),oy+k*s.l*Math.cos(a),INK,2)+pathOf(range(-a,a,20).map(q=>[ox+k*s.l*Math.sin(q),oy+k*s.l*Math.cos(q)]),MUTED,1.4,dash)+dot(ox+k*s.l*Math.sin(a),oy+k*s.l*Math.cos(a),WARM,10);o+=line(X(0),Y(0),X(2.1),Y(0),INK,1.5)+line(X(0),Y(0),X(0),Y(8),INK,1.5)+text(X(0)+6,42,'period in s','start')+text(W-14,216,'length','end');WORLD.forEach((w,i)=>o+=pathOf(range(0,2,40).map(l=>[X(l),Y(this.facts({l,g:i}).T)]),i===s.g?BLUE:MUTED,i===s.g?3:1.2));return o+dot(X(s.l),Y(f.T),WARM)+text(20,250,`T = ${num(f.T,2)} s`,'start',WARM)+text(W-14,250,`T·√(g/L) = ${num(f.T*Math.sqrt(WORLD[s.g][1]/s.l),2)}`,'end',BLUE)+rail(0,3,W).draw(320,WORLD[s.g][0],num(WORLD[s.g][1],2)+' m/s²','','')},
 grips(s,W){return [grip('l',76+78*s.l*Math.sin(.32),20+78*s.l*Math.cos(.32),'Length',num(s.l,2)+' m'),grip('g',rail(0,3,W).at(s.g),320,'Planet',WORLD[s.g][0])]},
 move(s,id,x,y,W){return id==='l'?{...s,l:clamp(snap(Math.hypot(x-76,y-20)/78,.05),.1,2)}:{...s,g:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return `Length and planet change, but T·√(g/L) is always 6.28. With only one group, the group must be a constant. One test on Earth is enough for all planets. The mass cannot appear, because nothing else contains kilograms.`},
 goals:[{text:'Find the length that takes 2 s on Earth.',done(s){return s.g===2&&Math.abs(swingLab.facts(s).T-2)<.06}},{text:'Find a pendulum on the Moon that also takes 2 s.',done(s){return s.g===0&&Math.abs(swingLab.facts(s).T-2)<.16}}],
};

const lawLab={
 title:'From model to reality',hint:'Choose the scale. Then choose which number stays equal.',height:()=>390,start:{x:10,k:1},demo:u=>({x:snap(mix(2,50,wave(u)),1),k:1}),
 facts({x,k}){const v=k?.5:-1;return {v,t:1-v,q:2+v,F:2+2*v,P:2+3*v}},
 draw(s,W){const f=this.facts(s),R=[['Speed',f.v],['Time',f.t],['Flow',f.q],['Force',f.F],['Power',f.P]],z=20+(W-40)*.3,w=(W-40)*.7;let o='';R.forEach(([t,e],i)=>{const y=40+i*46,k=lg(s.x**e)/6,F=s.x**e;o+=text(20,y-7,t,'start',MUTED)+text(W-14,y-7,F>=1?`× ${F<1e4?num(F,F<100?1:0):sci(F)}`:`÷ ${num(1/F,1/F<100?1:0)}`,'end',k<0?BLUE:WARM)+rect(k>=0?z:z+k*w,y,Math.max(1.5,Math.abs(k)*w),13,k<0?BLUE:WARM,.75)});o+=line(z,28,z,244,INK,1.6);return o+rail(1,50,W).draw(302,'Reality is larger by',num(s.x,0)+' ×','','')+rail(0,1,W).draw(368,'The same in both',s.k?'Froude number (waves)':'Reynolds number (friction)','','')},
 grips(s,W){return [grip('x',rail(1,50,W).at(s.x),302,'Scale',num(s.x,0)),grip('k',rail(0,1,W).at(s.k),368,'Same',s.k?'Froude':'Reynolds')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(1,50,W).of(x),1),1,50)}:{...s,k:rail(0,1,W).of(x)>.5?1:0}},
 says(s){return s.k?`With waves, V ~ √L. The rest follows: flow = V·L², force = V²·L², power = force · V. At 1:${num(s.x,0)}, one watt in the model means ${sci(s.x**3.5)} W in reality.`:'With friction in the same fluid, V ~ 1/L. The model must be faster, and the force is the same for each size. The model even needs more power than the real thing!'},
 goals:[{text:'Find a rule that gives the same force in model and reality.',done:s=>s.k===0},{text:'With waves, find the scale at which the flow grows by 3125.',done:s=>s.k===1&&s.x===25}],
};

const towLab={
 title:"Froude's trick for the drag of a ship",hint:'Drag the speed of the ship. Then change the scale.',height:()=>400,start:{V:8,x:25},demo:u=>({V:snap(mix(4,12,wave(u)),.25),x:25}),
 // Ship 100 m, wetted area 2400 m²; ITTC-57 friction line; wave part c = 0.0024 (Fr/0.32)^4
 facts({V,x}){const S=2400,cf=re=>.075/(lg(re)-2)**2,cw=.0024*(V/Math.sqrt(G*100)/.32)**4,v=V/Math.sqrt(x),L=100/x,q=500*v*v*S/x/x,Q=500*V*V*S,mf=q*cf(v*L*1e6),mw=q*cw,sf=Q*cf(V*100e6/1.0),sw=Q*cw;return {v,mf,mw,sf,sw,naive:(mf+mw)*x**3}},
 draw(s,W){const f=this.facts(s),w=W-40,two=(y,a,b,name,val)=>text(20,y-8,name,'start',MUTED)+text(W-14,y-8,val,'end')+rect(20,y,w*a/(a+b),20,BLUE,.6)+rect(20+w*a/(a+b),y,w*b/(a+b),20,WARM,.7)+text(26,y+38,`friction ${num(100*a/(a+b),0)}%`,'start',BLUE)+text(W-20,y+38,`waves ${num(100*b/(a+b),0)}%`,'end',WARM);return two(40,f.mf,f.mw,`Model with ${num(f.v,2)} m/s`,`${num(f.mf+f.mw,1)} N`)+two(122,f.sf,f.sw,`Ship with ${num(s.V,1)} m/s`,`${num((f.sf+f.sw)/1000,0)} kN`)+bar(W,206,'If you scale the whole drag',Math.min(1,f.naive/1e6/1.4),MUTED,`${num(f.naive/1000,0)} kN`)+text(20,252,`too much by ${num(100*(f.naive/(f.sf+f.sw)-1),0)}%`,'start',WARM)+rail(3,13,W).draw(312,'Speed of the ship',num(s.V,2)+' m/s','','')+rail(10,100,W).draw(374,'Scale',`1:${num(s.x,0)}`,'','')},
 grips(s,W){return [grip('V',rail(3,13,W).at(s.V),312,'Ship',num(s.V,2)+' m/s'),grip('x',rail(10,100,W).at(s.x),374,'Scale',`1:${num(s.x,0)}`)]},
 move(s,id,x,y,W){return id==='V'?{...s,V:clamp(snap(rail(3,13,W).of(x),.25),3,13)}:{...s,x:clamp(snap(rail(10,100,W).of(x),5),10,100)}},
 says(s){const f=this.facts(s);return `The model has the right waves but far too much friction. So measure ${num(f.mf+f.mw,1)} N and subtract the friction of a plate, ${num(f.mf,1)} N. Scale only the rest, by ${num(s.x,0)}³. Then add the friction of the ship. A larger model makes the correction smaller.`},
 goals:[{text:'Find a speed at which waves make half of the drag of the ship.',done(s){const f=towLab.facts(s);return Math.abs(f.sw/(f.sf+f.sw)-.5)<.05}},{text:'Bring the error of the simple way below 25%.',done(s){const f=towLab.facts(s);return f.naive/(f.sf+f.sw)<1.25}}],
};

const singLab={
 title:'Why does a wire sing in the wind?',hint:'Let the time run. Change the wind and the thickness.',height:()=>390,start:{t:.2,V:5,d:5},demo:u=>({t:snap(u,.02),V:5,d:5}),
 // Strouhal number 0.2; Re = V d / 1.5e-5
 facts:({V,d})=>({f:.2*V/(d/1000),re:V*d/1000/1.5e-5}),
 draw(s,W){const f=this.facts(s),y=92,r=6+s.d*1.0,cx=46,step=2.5*2*r;let o='';for(const g of [-34,0,34])o+=arrow(8,y+g*1.4,24+s.V*.4,y+g*1.4,BLUE,2);for(let i=0;i<16;i++){const x=cx+r+10+step*(i+2*s.t),side=i%2?1:-1;if(x<W-r-8)o+=pathOf(range(0,1,44).map(q=>{const a=side*(q*13),R=Math.min(r*1.05,4+i*r*.25+r*.4)*(1-q*.85);return [x+R*Math.cos(a),y+side*r*.85+R*Math.sin(a)]}),side>0?WARM:INK,2)}return o+dot(cx,y,INK,r)+text(20,196,`${num(f.f,0)} swings per second`,'start',WARM)+text(W-14,196,f.f<20?'too low to hear':f.f>2e4?'too high to hear':'you can hear it','end')+rail(0,1,W).draw(254,'Time',num(s.t,2)+' of a swing','','')+rail(1,40,W).draw(310,'Wind',num(s.V,0)+' m/s','','')+rail(1,20,W).draw(366,'Thickness of the wire',num(s.d,0)+' mm','','')},
 grips(s,W){return [grip('t',rail(0,1,W).at(s.t),254,'Time',num(s.t,2)),grip('V',rail(1,40,W).at(s.V),310,'Wind',num(s.V,0)+' m/s'),grip('d',rail(1,20,W).at(s.d),366,'Wire',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,1,W).of(x),.02),0,1)}:id==='V'?{...s,V:clamp(snap(rail(1,40,W).of(x),1),1,40)}:{...s,d:clamp(snap(rail(1,20,W).of(x),1),1,20)}},
 says(s){const f=this.facts(s);return `Vortices leave the wire on each side in turn. The group f·d/V is about 0.2 over a wide range of Re (here ${num(f.re,0)}). So f = 0.2·V/d = ${num(f.f,0)} per second. One number covers wires, chimneys and bridge cables. If a chimney has the same natural frequency, it starts to swing.`},
 goals:[{text:'Make the wire sing the tone A with 440 per second.',done(s){return Math.abs(singLab.facts(s).f-440)<20}},{text:'Find a wire and a wind that you cannot hear.',done(s){return singLab.facts(s).f<20}}],
};

const blastLab={
 title:'The size of a blast from its photos',hint:'Drag the energy until the curve meets the photos.',height:()=>340,start:{e:13},demo:u=>({e:snap(mix(13,14.6,wave(u)),.02)}),
 // Radii read from the published 1945 photos, t in ms, R in m
 data:[[.38,25.4],[.94,36.3],[1.93,48.7],[3.8,62.9],[15,106.5],[25,130],[62,185]],
 facts:({e})=>({E:10**e,kt:10**e/4.184e12,R:t=>(10**e*(t/1000)**2/1.2)**.2}),
 draw(s,W){const f=this.facts(s),g=axes(W,220,180,0,65,0,200,[20,40,60],[100,200],'time in ms','radius in m');return g.svg+pathOf(range(.01,65,80).map(t=>[g.X(t),g.Y(Math.min(215,f.R(t)))]),BLUE,3)+this.data.map(d=>dot(g.X(d[0]),g.Y(d[1]),WARM)).join('')+rail(12.8,15,W).draw(308,'Energy',`${sci(f.E)} J`,'','')},
 grips(s,W){return [grip('e',rail(12.8,15,W).at(s.e),308,'Energy',`${sci(10**s.e)} J`)]},
 move(s,id,x,y,W){return {e:clamp(snap(rail(12.8,15,W).of(x),.02),12.8,15)}},
 says(s){const f=this.facts(s),d=Math.max(...this.data.map(p=>Math.abs(f.R(p[0])/p[1]-1)));return `Only energy, time and density can matter: R⁵·ρ/(E·t²) has no unit. With the constant 1, this energy means ${num(f.kt,0)} kilotons of TNT. ${d<.09?'The curve meets all photos. In this way, G. I. Taylor found a secret number from pictures in a magazine.':f.R(25)<130?'The curve runs too low.':'The curve runs too high.'}`},
 goals:[{text:'Find the energy that fits all photos.',done(s){const f=blastLab.facts(s);return blastLab.data.every(p=>Math.abs(f.R(p[0])/p[1]-1)<.09)}}],
};

const walkLab={
 title:'When must you start to run?',hint:'Drag the hip up and down. Then change the speed and the planet.',height:()=>400,start:{l:.9,v:1.4,g:2},demo:u=>({l:.9,v:snap(mix(.4,3.4,wave(u)),.1),g:2}),
 facts:({l,v,g})=>({fr:v*v/WORLD[g][1]/l,max:Math.sqrt(WORLD[g][1]*l),like:Math.sqrt(.5*WORLD[g][1]*l)}),
 draw(s,W){const f=this.facts(s),y=196,k=120,cx=W*.36,h=k*s.l,q=f.fr<1?.42:.62,lift=f.fr>=1?12:0;const hip=[cx,y-h*Math.cos(q)-lift];return line(12,y+2,W-12,y+2,INK,4)+line(...hip,hip[0]-h*Math.sin(q),hip[1]+h*Math.cos(q),INK,7)+line(...hip,hip[0]+h*Math.sin(q),hip[1]+h*Math.cos(q),INK,7)+line(...hip,hip[0]+5,hip[1]-h*.42,INK,9)+dot(hip[0]+7,hip[1]-h*.42-12*s.l,INK,9*s.l+2)+pathOf(range(-q,q,20).map(a=>[cx+h*Math.sin(q)+h*Math.sin(a)*1,y-h*Math.cos(a)]),f.fr<1?BLUE:WARM,1.6,dash)+text(W-14,40,f.fr<1?'walking':'running','end',f.fr<1?BLUE:WARM)+text(W-14,62,`limit ${num(f.max,1)} m/s`,'end',MUTED)+bar(W,236,'V²/(g·L)',Math.min(1,f.fr/1.5),f.fr<1?BLUE:WARM,num(f.fr,2))+rail(.2,4,W).draw(306,'Speed',num(s.v,1)+' m/s','','')+rail(0,3,W).draw(372,WORLD[s.g][0],num(WORLD[s.g][1],2)+' m/s²','','')},
 grips(s,W){const q=walkLab.facts(s).fr<1?.42:.62;return [grip('l',W*.36,196-120*s.l*Math.cos(q)-(walkLab.facts(s).fr>=1?12:0),'Leg',num(s.l,2)+' m'),grip('v',rail(.2,4,W).at(s.v),306,'Speed',num(s.v,1)+' m/s'),grip('g',rail(0,3,W).at(s.g),372,'Planet',WORLD[s.g][0])]},
 move(s,id,x,y,W){return id==='l'?{...s,l:clamp(snap((196-y)/108,.05),.3,1.1)}:id==='v'?{...s,v:clamp(snap(rail(.2,4,W).of(x),.1),.2,4)}:{...s,g:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return `In walking, the hip swings over the foot on a circle. This needs the acceleration V²/L towards the foot, and only the weight can give it. ${f.fr<1?`So with a leg of ${num(s.l,2)} m, you can walk up to ${num(f.max,1)} m/s here.`:'Now it is not enough: you leave the ground, and you run.'} Most animals change already at V²/(gL) ≈ 0.5.`},
 goals:[{text:'Find where a grown-up must run on Earth.',done(s){return s.g===2&&s.l===.9&&walkLab.facts(s).fr>=1}},{text:'Run at the same speed at which you walk on Earth.',done(s){return s.v===1.4&&walkLab.facts(s).fr>=1}}],
};

const beastLab={
 title:'Why does an elephant not look like a mouse?',hint:'Make the animal larger. Then make its legs thicker.',height:()=>390,start:{x:1,b:0},demo:u=>({x:snap(mix(1,8,wave(u)),.5),b:0}),
 // Leg diameter grows with L^(1+b/2): b = 1 keeps the stress equal
 facts:({x,b})=>({w:x**3,leg:x**(1+b/2),s:x**3/x**(2+b)}),
 draw(s,W){const f=this.facts(s),y=178,L=Math.min(150,W*.5),cx=W/2,h=L*.52,leg=Math.min(L*.3,L*.055*f.leg/s.x),c=f.s>5?WARM:MUTED;const X=[.1,.24,.7,.84].map(q=>cx-L/2+q*L);return line(12,y+2,W-12,y+2,INK,3)+X.map(x=>rect(x-leg/2,y-h*.6,leg,h*.6,f.s>5?WARM:INK,.85)).join('')+`<ellipse cx="${n(cx)}" cy="${n(y-h*.82)}" rx="${n(L*.55)}" ry="${n(h*.42)}" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="${n(cx+L*.62)}" cy="${n(y-h*1.12)}" r="${n(h*.25)}" fill="${c}" stroke="${INK}" stroke-width="2"/>`+rect(20,y-150,Math.max(3,60/s.x),7,INK,.9)+text(20,y-128,'the first size','start',MUTED)+bar(W,216,'Weight',lg(f.w)/3,INK,`${num(f.w,0)} ×`)+bar(W,262,'Stress in the legs',Math.min(1,f.s/10),f.s>5?WARM:BLUE,f.s>5?`${num(f.s,1)} ×, they break`:`${num(f.s,1)} ×`)+rail(1,10,W).draw(324,'The animal is longer by',num(s.x,1)+' ×','','')+rail(0,1,W).draw(376,'Its legs get thicker',s.b===0?'only in proportion':`${num(f.leg/s.x,2)} × more than that`,'','')},
 grips(s,W){return [grip('x',rail(1,10,W).at(s.x),324,'Size',num(s.x,1)),grip('b',rail(0,1,W).at(s.b),376,'Legs',num(s.b,2))]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(1,10,W).of(x),.5),1,10)}:{...s,b:clamp(snap(rail(0,1,W).of(x),.05),0,1)}},
 says(s){const f=this.facts(s);return s.x===1?'Weight grows with L³, but the area of the legs only with L². What happens when the animal grows?':`${num(s.x,1)} times the length means ${num(f.w,0)} times the weight. The legs have ${num(f.leg**2,0)} times the area, so the stress is ${num(f.s,1)} times as large. ${f.s>5?'Bones fail at about 5 times the stress of standing.':s.b>.9?'With such legs, the stress stays the same, but the animal looks different.':'The legs still hold.'}`},
 goals:[{text:'Let the legs break by growing alone.',done(s){return s.b===0&&beastLab.facts(s).s>5}},{text:'Build an animal 10 times as long that can stand.',done(s){return s.x===10&&beastLab.facts(s).s<=5}}],
};
export const scaleLabs={'dim-fold':foldLab,'dim-unit':unitLab,'dim-force':forceLab,'dim-tunnel':tunnelLab,'dim-ship':shipLab,'dim-swing':swingLab,'dim-law':lawLab,'dim-tow':towLab,'dim-sing':singLab,'dim-blast':blastLab,'dim-walk':walkLab,'dim-beast':beastLab};
