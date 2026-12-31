// Figures to play with for fast gas flow: cone of sound, stopping a stream, de Laval nozzle, choking, shocks, Pitot tube, leaking tank, pipe with friction, bubbles in water, slanted shocks and a rocket nozzle.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const root=(F,a,b)=>{for(let i=0;i<60;i++){const m=(a+b)/2;F(m)>0?b=m:a=m}return a};
// Air, gamma = 1.4
export const tr=M=>1+.2*M*M, pr=M=>tr(M)**-3.5, ar=M=>(tr(M)/1.2)**3/M;
export const machOf=(A,fast)=>fast?root(M=>ar(M)-A,1,6):root(M=>A-ar(M),1e-3,1);
export const behind=M=>Math.sqrt((1+.2*M*M)/(1.4*M*M-.2)), jump=M=>1+7/6*(M*M-1), keep=M=>jump(M)*pr(M)/pr(behind(M));

const coneLab={
 title:'Can the air hear it coming?',hint:'Make the aircraft faster. Then change the temperature.',height:()=>370,start:{v:200,T:15},demo:u=>({v:snap(mix(0,680,wave(u)),5),T:15}),
 facts({v,T}){const c=Math.sqrt(1.4*287*(T+273.15)),M=v/c;return {c,M,mu:M>1?Math.asin(1/M)*D:90}},
 draw(s,W){const f=this.facts(s),x=W*.66,y=96,o0=rect(14,14,W-28,166,BLUE,.08);let o=free(o0),k=13;for(let i=1;i<=7;i++){const r=i*k,cx=x-f.M*r;const p=range(0,2*Math.PI,60).map(t=>[cx+r*Math.cos(t),y+r*Math.sin(t)]);let run=[];for(const q of p){if(q[0]>14&&q[0]<W-14&&q[1]>14&&q[1]<180)run.push(q);else{if(run.length>1)o+=pathOf(run,BLUE,1.3);run=[]}}if(run.length>1)o+=pathOf(run,BLUE,1.3)}if(f.M>1.001)for(const g of [-1,1]){const t=Math.tan(f.mu/D),L=Math.min(x-16,80/t);o+=line(x,y,x-L,y+g*L*t,WARM,3)}o+=area([[x+9,y],[x-10,y-5],[x-10,y+5]],INK,1,INK);return o+text(20,34,f.M<1?'sound runs ahead':f.M<1.03?'sound piles up':`cone ${num(f.mu,0)}°`,'start',f.M<1?BLUE:WARM)+bar(W,214,'Mach number',Math.min(1,f.M/2.2),f.M<1?BLUE:WARM,num(f.M,2))+line(20+(W-40)/2.2,208,20+(W-40)/2.2,230,INK,2)+text(20,262,`speed of sound ${num(f.c,0)} m/s`,'start')+rail(0,700,W).draw(300,'Speed',num(s.v,0)+' m/s','','')+rail(-60,40,W).draw(350,'Air',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('v',rail(0,700,W).at(s.v),300,'Speed',num(s.v,0)+' m/s'),grip('T',rail(-60,40,W).at(s.T),350,'Air',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(0,700,W).of(x),5),0,700)}:{...s,T:clamp(snap(rail(-60,40,W).of(x),1),-60,40)}},
 says(s){const f=this.facts(s);return f.M<.3?'Each circle is a sound from an earlier moment. The air ahead hears the aircraft and makes room in time. Its density hardly changes.':f.M<1?'The circles crowd together ahead. The warning gets short.':f.M<1.05?'The aircraft flies with its own sound. All warnings arrive at once, as a wall.':'The aircraft has left its sound behind. All of it fills a cone with sin μ = 1/M. You hear nothing until the edge of the cone passes over you: the bang.'},
 goals:[{text:'Make a cone of 30°.',done(s){const f=coneLab.facts(s);return f.M>1&&Math.abs(f.mu-30)<1}},{text:'Fly faster than sound with less than 300 m/s.',done(s){return s.v<300&&coneLab.facts(s).M>=1}}],
};

const stopLab={
 title:'Stop the stream, and it gets hot',hint:'Make the stream faster.',height:()=>370,start:{M:.5,T:250},demo:u=>({M:snap(mix(0,3,wave(u)),.05),T:220}),
 facts:({M,T})=>({T0:T*tr(M),r:1/pr(M),v:M*Math.sqrt(1.4*287*T),rho:tr(M)**2.5}),
 draw(s,W){const f=this.facts(s),y=88,xb=W*.68;let o='';const R=26;for(const z of [-44,-26,-9,9,26,44]){const p=range(14,W-14,50).map(x=>{const d=x-xb,a=Math.abs(z)<12?1:1;const b=x<xb-60?0:Math.min(1,(x-xb+60)/60)*R*1.25;return [x,y+Math.sign(z)*Math.hypot(z,b)]});o+=pathOf(p.filter(q=>q[0]<xb-6||Math.abs(q[1]-y)>R*.95),BLUE,1.5)}o+=arrow(18,y,24+Math.min(xb-80,18+s.M*38),y,BLUE,3.4);o+=`<path d="M ${n(xb+R)} ${y-R} A ${R} ${R} 0 0 0 ${n(xb+R)} ${y+R} L ${W-14} ${y+R} L ${W-14} ${y-R} Z" fill="#ece6da" stroke="${INK}" stroke-width="3"/>`+`<circle cx="${n(xb-3)}" cy="${y}" r="${n(6+Math.min(12,s.M*4))}" fill="${WARM}" fill-opacity="${n(.25+.2*s.M)}"/>`;return o+text(20,28,`${num(f.v,0)} m/s`,'start',BLUE)+text(W-14,28,`here ${num(f.T0-273.15,0)} °C`,'end',WARM)+bar(W,176,'Temperature when stopped',Math.min(1,f.T0/900),WARM,num(f.T0,0)+' K')+line(20+(W-40)*s.T/900,170,20+(W-40)*s.T/900,192,INK,2)+bar(W,222,'Pressure when stopped',Math.min(1,Math.log10(f.r)/1.6),BLUE,`${num(f.r,f.r<10?2:1)} × p`)+rail(0,3,W).draw(290,'Mach number',num(s.M,2),'','')+rail(200,320,W).draw(344,'Temperature of the stream',num(s.T,0)+' K','','')},
 grips(s,W){return [grip('M',rail(0,3,W).at(s.M),290,'Mach number',num(s.M,2)),grip('T',rail(200,320,W).at(s.T),344,'Stream',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='M'?{...s,M:clamp(snap(rail(0,3,W).of(x),.05),0,3)}:{...s,T:clamp(snap(rail(200,320,W).of(x),5),200,320)}},
 says(s){const f=this.facts(s);return `The energy of motion turns into heat: T₀ = T·(1 + 0.2·M²). At this nose, the air is ${num(f.T0-s.T,0)} K warmer than the stream. ${s.M<=.3?'So slow, you hardly notice it.':s.M<1.5?'If no energy is lost, the pressure rises as well.':'At such speeds, the heat decides which metal you can use.'}`},
 goals:[{text:'Double the pressure by stopping the stream.',done(s){return Math.abs(stopLab.facts(s).r-2)<.12}},{text:'Heat air of 220 K to over 300 °C at the nose.',done(s){return s.T===220&&stopLab.facts(s).T0>573}}],
};

const shapeA=x=>x<.35?1+1.4*((.35-x)/.35)**2:1+1.1*((x-.35)/.65)**1.6; // throat at 0.35, outlet 2.1
const lavalLab={
 title:'First narrow, then wide',hint:'Walk through the nozzle.',height:()=>370,start:{x:0},demo:u=>({x:snap(wave(u),.01)}),
 facts({x}){const A=shapeA(x),M=Math.abs(x-.35)<.004?1:machOf(A,x>.35),t=1/tr(M);return {A,M,p:pr(M),T:t,rho:t**2.5,v:M*Math.sqrt(t)/Math.sqrt(1/1.2)}},
 draw(s,W){const f=this.facts(s),x0=20,L=W-40,y=86,k=26,X=q=>x0+L*q,P=range(0,1,60),u=P.map(q=>[X(q),y-k*shapeA(q)]),l=P.slice().reverse().map(q=>[X(q),y+k*shapeA(q)]);let o=free(area([...u,...l],BLUE,.15))+pathOf(u,INK,4)+pathOf(l,INK,4)+line(X(.35),y-k,X(.35),y+k,WARM,1.3,dash)+text(X(.35),y-k-10,'throat','middle',WARM);const xs=clamp(X(s.x),x0+11,x0+L-11),nn=Math.round(5+20*f.rho),h=k*f.A;for(let i=0;i<nn;i++){const a=(i*.7549+.3)%1,b=((i*.5698+.1)%1)*2-1;o+=`<circle cx="${n(xs-9+18*a)}" cy="${n(y+b*(h-6))}" r="2" fill="${INK}"/>`}o+=line(xs-11,y-h,xs-11,y+h,BLUE,1.4)+line(xs+11,y-h,xs+11,y+h,BLUE,1.4);const S=(yy,name,v,c,t)=>bar(W,yy,name,v,c,t);return o+S(182,'Speed',f.v/1.7,BLUE,`M = ${num(f.M,2)}`)+S(226,'Pressure',f.p,WARM,num(100*f.p,0)+'% of p₀')+S(270,'Density',f.rho,INK,num(100*f.rho,0)+'%')+text(20,316,`area ${num(f.A,2)} × throat`,'start')+text(W-14,316,`T = ${num(300*f.T,0)} K`,'end',WARM)+rail(0,1,W).draw(352,'','','','')},
 grips(s,W){return [grip('x',rail(0,1,W).at(s.x),352,'Place',num(100*s.x,0)+'%')]},
 move(s,id,x,y,W){return {x:clamp(snap(rail(0,1,W).of(x),.01),0,1)}},
 says(s){const f=this.facts(s);return Math.abs(s.x-.35)<.02?'The narrowest place. Only here can the gas pass the speed of sound.':s.x<.35?'Slower than sound, a gas behaves like water: a narrow channel makes it faster. Its density hardly falls at first.':`Faster than sound, the density falls more quickly than the speed grows. So the gas needs more room to get still faster. ${s.x>.85?'It got cold, too: heat has turned into motion.':''}`},
 goals:[{text:'Find where the gas has twice the speed of sound.',done(s){return Math.abs(lavalLab.facts(s).M-2)<.03}},{text:'Find where the pressure has fallen to 90% of the tank.',done(s){return Math.abs(lavalLab.facts(s).p-.9)<.02}}],
};

const chokeLab={
 title:'Pull as hard as you like',hint:'Lower the pressure outside. Then warm the tank.',height:()=>370,start:{b:.95,T:300},demo:u=>({b:snap(mix(1,.05,wave(u)),.01),T:300}),
 // tank 5 bar, 1 cm²
 facts({b,T}){const p=Math.max(b,.52828),M=Math.sqrt(5*(p**(-1/3.5)-1)),m=1e-4*5e5*p*Math.sqrt(1.4/287/(T/tr(M)))*M,max=.040418*50/Math.sqrt(300);return {p,M,m,r:m/max,ch:b<=.5283,v:M*Math.sqrt(1.4*287*T/tr(M))}},
 draw(s,W){const f=this.facts(s),y=60,g=axes(W,238,110,0,1,0,1.25,[.2,.4,.6,.8,1],[.5,1],'outside / tank','flow');let o=free(area([[16,y-40],[W*.4,y-40],[W*.55,y-11],[W*.55,y+11],[W*.4,y+40],[16,y+40]],BLUE,.12+.25))+pathOf([[16,y-40],[W*.4,y-40],[W*.55,y-11]],INK,4)+pathOf([[16,y+40],[W*.4,y+40],[W*.55,y+11]],INK,4);const L=f.M*70;if(f.M>.02)o+=arrow(W*.55+4,y,W*.55+10+L,y,f.ch?WARM:BLUE,5);if(f.ch)for(const z of [-1,1])o+=pathOf(range(0,1,20).map(q=>[W*.55+q*70,y+z*(11+q*16*(.5283-s.b)/.5)]),WARM,1.6);o+=text(24,y+5,'5 bar','start')+text(W-14,y-30,`${num(5*s.b,1)} bar`,'end')+text(W-14,y+36,`M = ${num(f.M,2)}`,'end',f.ch?WARM:BLUE);return o+g.svg+pathOf(range(0,1,80).map(q=>[g.X(q),g.Y(this.facts({b:Math.max(.001,q),T:s.T}).r)]),BLUE,3)+line(g.X(.5283),g.Y(0),g.X(.5283),g.Y(1.25),WARM,1.4,dash)+dot(g.X(s.b),g.Y(f.r),INK,6)+text(20,302,`${num(1000*f.m,0)} g/s`,'start')+text(W-14,302,`${num(f.v,0)} m/s`,'end')+rail(200,900,W).draw(350,'Tank',num(s.T,0)+' K','','')},
 grips(s,W){const g=axes(W,238,110,0,1,0,1.25,[],[],'','');return [grip('b',g.X(s.b),g.Y(this.facts(s).r),'Outside',num(5*s.b,2)+' bar'),grip('T',rail(200,900,W).at(s.T),350,'Tank',num(s.T,0)+' K')]},
 move(s,id,x,y,W){const g=axes(W,238,110,0,1,0,1.25,[],[],'','');return id==='b'?{...s,b:clamp(snap((x-g.X(0))/(g.X(1)-g.X(0)),.01),.02,1)}:{...s,T:clamp(snap(rail(200,900,W).of(x),10),200,900)}},
 says(s){const f=this.facts(s);return f.ch?`Choked! In the throat, the air moves as fast as sound. The news of a lower pressure can not get upstream, so the flow stays at ${num(1000*f.m,0)} g/s. Only the tank can change it.`:`The lower the pressure outside, the faster the air: M = ${num(f.M,2)}. Go on.`},
 goals:[{text:'Find the highest pressure outside that still gives the full flow.',done:s=>s.b>=.51&&s.b<=.53},{text:'Keep the flow choked, but let only 60% through.',done(s){return Math.abs(chokeLab.facts(s).r-.6)<.02&&chokeLab.facts(s).ch}}],
};

const NB={x0:.3,A:x=>x<.3?1+1.2*((.3-x)/.3)**2:1+((x-.3)/.7)**1.3}; // outlet 2
const backLab={
 title:'A shock that you can move',hint:'Lower the pressure outside, slowly.',height:()=>370,start:{b:.98},demo:u=>({b:snap(mix(.98,.06,wave(u)),.01)}),
 // exit area ratio 2: 0.937, 0.513, 0.094
 full(As){const M=machOf(As,true),k=keep(M),Me=machOf(2*k,false);return {pe:k*pr(Me),M,k,Me}},
 facts({b}){const p1=pr(machOf(2,false)),p3=pr(machOf(2,true)),p2=p3*jump(machOf(2,true));if(b>=p1){return {mode:0,p1,p2,p3}}if(b>=p2){const As=root(A=>b-this.full(A).pe,1.0001,2);return {mode:1,As,...this.full(As),p1,p2,p3}}return {mode:b>p3+.012?2:b>p3-.012?3:4,p1,p2,p3}},
 p(x,s,f){const A=NB.A(x);if(f.mode===0){const Me=Math.sqrt(5*(s.b**(-1/3.5)-1)),As=2/ar(Me);return pr(machOf(A/As,false))}if(x<NB.x0)return pr(machOf(A,false));if(f.mode===1&&A>f.As)return f.k*pr(machOf(A*f.k,false));return pr(machOf(A,true))},
 draw(s,W){const f=this.facts(s),x0=44,L=W-60-14,y=56,k=17,X=q=>x0+L*q,P=range(0,1,80),u=P.map(q=>[X(q),y-k*NB.A(q)]),l=P.slice().reverse().map(q=>[X(q),y+k*NB.A(q)]);let o=free(area([...u,...l],BLUE,.15))+pathOf(u,INK,3.4)+pathOf(l,INK,3.4);const xs=f.mode===1?.3+.7*(f.As-1)**(1/1.3):f.mode>1?1:0;if(f.mode===1){const h=k*f.As;o+=line(X(xs),y-h,X(xs),y+h,WARM,5)}if(f.mode===2)for(const z of [-1,1])o+=line(X(1),y+z*34,X(1)+15,y+z*12,WARM,3);if(f.mode===4)for(const z of [-1,1])o+=line(X(1),y+z*34,X(1)+15,y+z*48,BLUE,2,dash)+line(X(1),y+z*34,X(1)+15,y+z*26,BLUE,2,dash);const Y=p=>276-150*p;o+=line(x0,Y(0),X(1),Y(0),INK,1.6)+line(x0,Y(0),x0,Y(1.04),INK,1.6)+text(x0-6,Y(1)+4,'1','end',MUTED)+text(x0-6,Y(.5)+4,'0.5','end',MUTED)+text(x0+6,Y(1.04),'p / p₀','start',MUTED)+line(X(NB.x0),y-20,X(NB.x0),Y(0),MUTED,1,dash)+line(x0,Y(.5283),X(1),Y(.5283),MUTED,1,dash);const N=[];for(const q of range(0,1,160)){if(f.mode===1&&N.length&&q>=xs&&N[N.length-1][2]<xs)N.push([X(xs),Y(this.p(xs-.002,s,f)),q]);N.push([X(q),Y(this.p(q,s,f)),q])}o+=pathOf(N.map(a=>a.slice(0,2)),WARM,3)+dot(X(1),Y(s.b),INK,5)+text(X(NB.x0)+6,Y(.02)-4,'throat','start',MUTED);return o+rail(0,1,W).draw(340,'Pressure outside, against the tank',num(s.b,2),'','')},
 grips(s,W){return [grip('b',rail(0,1,W).at(s.b),340,'Outside',num(s.b,2))]},
 move(s,id,x,y,W){return {b:clamp(snap(rail(0,1,W).of(x),.01),.03,.99)}},
 says(s){const f=this.facts(s);return ['Everything is slower than sound. The pressure falls to the throat and rises again.',`The throat is choked. Behind it, the gas is faster than sound, up to M = ${num(f.M||1,2)}. Then a shock (thick line) brings it back, with a jump of the pressure.`,'The shock has left the nozzle. Inside, nothing changes any more. Outside, slanted shocks raise the pressure of the jet.','The jet fits: it leaves with just the pressure of the outside, without any shock. This is the design point.','The outside is emptier than the jet. The gas widens further behind the nozzle.'][f.mode]},
 goals:[{text:'Put the shock near the middle of the wide part.',done(s){const f=backLab.facts(s);return f.mode===1&&f.As>1.3&&f.As<1.5}},{text:'Find the pressure at which the jet fits.',done(s){return backLab.facts(s).mode===3}}],
};

const shockLab={
 title:'What a shock does to a gas',hint:'Raise the speed ahead of the shock.',height:()=>370,start:{M:1.5},demo:u=>({M:snap(mix(1,4,wave(u)),.05)}),
 facts:({M})=>{const p=jump(M),r=6*M*M/(M*M+5);return {M2:behind(M),p,r,T:p/r,k:keep(M)}},
 draw(s,W){const f=this.facts(s),xm=W/2,y0=18,y1=112;let o=free(rect(16,y0,xm-16,y1-y0,BLUE,.1))+free(rect(xm,y0,W-16-xm,y1-y0,WARM,clamp(.1+.08*f.T,.1,.5)))+line(xm,y0,xm,y1,WARM,5);const N=11;for(let i=0;i<N*6;i++){const a=(i*.7549+.3)%1,b=(i*.5698+.1)%1;if(i<N)o+=`<circle cx="${n(22+a*(xm-32))}" cy="${n(y0+6+b*(y1-y0-12))}" r="2.4" fill="${INK}"/>`;if(i<N*f.r)o+=`<circle cx="${n(xm+8+a*(W-xm-32))}" cy="${n(y0+6+b*(y1-y0-12))}" r="2.4" fill="${INK}"/>`}o+=arrow(24,65,30+s.M*24,65,BLUE,4)+arrow(xm+10,65,xm+16+f.M2*f.T**.5*24,65,BLUE,4)+text(20,134,`M₁ = ${num(s.M,2)}`,'start',BLUE)+text(W-14,134,`M₂ = ${num(f.M2,2)}`,'end',BLUE);return o+bar(W,168,'Pressure',Math.min(1,f.p/18.5),WARM,`${num(f.p,1)} ×`)+bar(W,212,'Density',f.r/6,INK,`${num(f.r,2)} ×`)+bar(W,256,'p₀ that is left',f.k,BLUE,num(100*f.k,0)+'%')+rail(1,4,W).draw(330,'Speed ahead of the shock',`M = ${num(s.M,2)}`,'','')},
 grips(s,W){return [grip('M',rail(1,4,W).at(s.M),330,'Speed',`M = ${num(s.M,2)}`)]},
 move(s,id,x,y,W){return {M:clamp(snap(rail(1,4,W).of(x),.05),1,4)}},
 says(s){const f=this.facts(s);return s.M<1.05?'At M = 1, the shock is no more than a sound wave.':`Within less than a thousandth of a millimetre, the gas is pressed together, heated to ${num(f.T,2)} times its temperature and slowed below the speed of sound. No heat leaves, so T₀ stays. But order is lost: ${num(100*(1-f.k),0)}% of p₀ is gone. ${f.r>4?'However strong the shock, the density can never grow more than 6 times.':''}`},
 goals:[{text:'Find the shock that costs half of p₀.',done(s){return Math.abs(shockLab.facts(s).k-.5)<.02}},{text:'Raise the pressure tenfold.',done(s){return Math.abs(shockLab.facts(s).p-10)<.4}}],
};

const pitotLab={
 title:'When does Bernoulli start to lie?',hint:'Fly faster.',height:()=>330,start:{M:.2},demo:u=>({M:snap(mix(.05,1,wave(u)),.01)}),
 facts:({M})=>{const q=1/pr(M)-1,B=Math.sqrt(q/.7);return {q,B,e:B/M-1}},
 draw(s,W){const f=this.facts(s),g=axes(W,206,166,0,1,0,1.2,[.2,.4,.6,.8,1],[.5,1],'true Mach number','shown');return g.svg+line(g.X(0),g.Y(0),g.X(1),g.Y(1),MUTED,1.6,dash)+pathOf(range(.01,1,60).map(M=>[g.X(M),g.Y(this.facts({M}).B)]),WARM,3)+line(g.X(s.M),g.Y(s.M),g.X(s.M),g.Y(f.B),WARM,4)+dot(g.X(s.M),g.Y(s.M),BLUE)+dot(g.X(s.M),g.Y(f.B),WARM)+line(g.X(.3),g.Y(0),g.X(.3),g.Y(.7),BLUE,1.2,dash)+text(20,266,`Bernoulli shows ${num(100*f.e,1)}% too much`,'start',WARM)+rail(0,1,W).draw(308,'','','','')},
 grips(s,W){return [grip('M',rail(0,1,W).at(s.M),308,'Speed',`M = ${num(s.M,2)}`)]},
 move(s,id,x,y,W){return {M:clamp(snap(rail(0,1,W).of(x),.01),.02,1)}},
 says(s){const f=this.facts(s);return s.M<=.3?'Up to M = 0.3, the air is hardly squeezed in front of the tube. Bernoulli is good enough.':`The tube squeezes the air, so it gets denser, and the pressure rises more than ½ρV². Whoever uses Bernoulli reads ${num(100*f.e,1)}% too much speed. Use the formula with p₀/p instead.`},
 goals:[{text:'Find where the error of the speed reaches 5%.',done(s){return Math.abs(pitotLab.facts(s).e-.05)<.0025}},{text:'Find the error at the speed of a jet, M = 0.8.',done:s=>Math.abs(s.M-.8)<.006}],
};

const tankLab={
 title:'A leaking air tank',hint:'Move the time. Then change the hole.',height:()=>370,start:{t:0,d:3},demo:u=>({t:snap(mix(0,60,wave(u)),1),d:3}),
 // 1 m³, 10 bar, 300 K, room 1 bar, isothermal
 facts({t,d}){const A=Math.PI/4*(d/1000)**2,tau=1/(.040418*287*A*Math.sqrt(300))/60,p0=10,pc=1/.52828,tc=tau*Math.log(p0/pc);let p;if(t<=tc)p=p0*Math.exp(-t/tau);else{p=pc;const n=60,dt=(t-tc)/n;for(let i=0;i<n;i++){const r=Math.min(1,1/p),M=Math.sqrt(5*Math.max(0,r**(-1/3.5)-1)),q=M/tr(M)**3/.5787;p=Math.max(1,p-p*q*dt/tau)}}return {tau,tc,p,ch:p>1/.5283,m:p*1e5/287/300,l:p*1e5*.040418*A/Math.sqrt(300)*1000}},
 draw(s,W){const f=this.facts(s),g=axes(W,222,184,0,60,0,10.5,[15,30,45,60],[5,10],'minutes','bar'),P=range(0,60,60).map(t=>[g.X(t),g.Y(this.facts({t,d:s.d}).p)]);return g.svg+line(g.X(0),g.Y(1),g.X(60),g.Y(1),MUTED,1.3,dash)+line(g.X(0),g.Y(1/.5283),g.X(60),g.Y(1/.5283),WARM,1.3,dash)+text(g.X(60),g.Y(1/.5283)-8,'choked above','end',WARM)+pathOf(P,BLUE,3)+dot(g.X(s.t),g.Y(f.p),INK,6)+text(20,282,`${num(f.p,1)} bar`,'start',BLUE)+text(W-14,282,`loses ${num(f.ch?f.l:0,1)} g/s`,'end',WARM).replace('loses 0 g/s','flow falls to zero')+rail(0,60,W).draw(318,'Time',num(s.t,0)+' min','','')+rail(1,8,W).draw(358,'Hole',num(s.d,1)+' mm','','')},
 grips(s,W){return [grip('t',rail(0,60,W).at(s.t),318,'Time',num(s.t,0)+' min'),grip('d',rail(1,8,W).at(s.d),358,'Hole',num(s.d,1)+' mm')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,60,W).of(x),1),0,60)}:{...s,d:clamp(snap(rail(1,8,W).of(x),.5),1,8)}},
 says(s){const f=this.facts(s);return `While the hole is choked, the loss is proportional to the pressure in the tank. So the pressure falls by the same share in each minute: it halves every ${num(f.tau*Math.log(2),1)} min. ${f.ch?'The room does not matter yet.':'Now the hole is no longer choked, and the last bit takes longer.'}`},
 goals:[{text:'Find when a hole of 3 mm has let out half of the pressure.',done(s){return s.d===3&&Math.abs(tankLab.facts(s).p-5)<.25}},{text:'Find a hole that needs 30 to 40 minutes to halve the pressure.',done(s){const h=tankLab.facts(s).tau*Math.log(2);return h>30&&h<=45}}],
};

const FL=M=>(1-M*M)/(1.4*M*M)+(2.4/2.8)*Math.log(1.2*M*M/(1+.2*M*M)); // f L*/d
const pipeGLab={
 title:'Friction makes a gas faster',hint:'Make the pipe longer.',height:()=>392,start:{L:6,M:.3},demo:u=>({L:snap(mix(5,60,wave(u)),1),M:.3}),
 // d = 50 mm, f = 0.02; inlet M wanted
 facts({L,M}){const a=.02*L/.05,mx=root(m=>a-FL(m),.02,.9999),Mi=Math.min(M,mx),ch=M>=mx,rest=FL(Mi)-a,Mo=rest<1e-3?1:root(m=>rest-FL(m),Mi,1);return {Mi,ch,Mo,max:FL(M)*.05/.02,pr:Mi/Mo*Math.sqrt(tr(Mi)/tr(Mo))}},
 draw(s,W){const f=this.facts(s),g=axes(W,206,112,0,60,0,1.1,[20,40,60],[.5,1],'m','Mach number'),x1=g.X(s.L);let o=free(rect(g.X(0),22,x1-g.X(0),30,BLUE,.25))+line(g.X(0),22,x1,22,INK,4)+line(g.X(0),52,x1,52,INK,4)+arrow(g.X(0)+3,37,g.X(0)+10+f.Mi*50,37,BLUE,3)+(x1+8+f.Mo*24<W?arrow(x1+3,37,x1+6+f.Mo*24,37,WARM,3):'');const F0=FL(f.Mi);o+=g.svg+line(g.X(0),g.Y(1),g.X(60),g.Y(1),MUTED,1.3,dash)+pathOf(range(0,s.L,60).map(x=>{const r=F0-.4*x;return [g.X(x),g.Y(r<1e-3?1:root(m=>r-FL(m),f.Mi,1))]}),WARM,3);return o+text(20,278,`outlet ${num(100*f.pr,0)}% of the inlet pressure`,'start')+rail(5,60,W).draw(322,'Length of the pipe',num(s.L,0)+' m','','')+rail(.1,.6,W).draw(372,'Mach number wanted at the inlet',num(s.M,2),'','')},
 grips(s,W){return [grip('L',rail(5,60,W).at(s.L),322,'Length',num(s.L,0)+' m'),grip('M',rail(.1,.6,W).at(s.M),372,'Inlet',num(s.M,2))]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(snap(rail(5,60,W).of(x),1),5,60)}:{...s,M:clamp(snap(rail(.1,.6,W).of(x),.01),.1,.6)}},
 says(s){const f=this.facts(s);return f.ch?`Choked by friction. The outlet has M = 1, and the pipe takes only M = ${num(f.Mi,2)} at its inlet. A longer pipe lets even less through.`:`Friction lowers the pressure. The gas gets thinner, and must move faster: from M = ${num(f.Mi,2)} to ${num(f.Mo,2)}. This sounds odd, but the energy comes from the pressure. The limit for this flow is ${num(f.max,0)} m.`},
 goals:[{text:'Find the longest pipe, in whole metres, that still takes M = 0.4.',done(s){const f=pipeGLab.facts(s);return Math.abs(s.M-.4)<.006&&!f.ch&&f.Mo>.63}},{text:'Bring a gas from below M = 0.3 to exactly M = 1 at the outlet.',done(s){const f=pipeGLab.facts(s);return f.Mi<.3&&f.Mo>.93}}],
};

const bubLab={
 title:'Water with bubbles',hint:'Add bubbles. Then raise the pressure.',height:()=>370,start:{a:.05,p:1},demo:u=>({a:snap(mix(.01,.95,wave(u)),.01),p:1}),
 facts:({a,p})=>{const r=1000*(1-a)+1.2*p*a,k=(1-a)/(1000*1480**2)+a/(1.4*p*1e5);return {c:1/Math.sqrt(r*k)}},
 draw(s,W){const f=this.facts(s);let o=free(rect(16,16,W-32,80,BLUE,.3*(1-s.a)+.06));const N=Math.round(3+s.a*46);for(let i=0;i<N;i++)o+=`<circle cx="${n(24+((i*.7549+.3)%1)*(W-48))}" cy="${n(24+((i*.5698+.1)%1)*64)}" r="${n(3+5*s.a)}" fill="#fbf9f3" stroke="${BLUE}"/>`;const g=axes(W,226,100,0,1,0,3.4,[.2,.4,.6,.8],[],'share of gas','m/s');o+=g.svg;for(const q of [1,2,3])o+=text(g.X(0)-6,g.Y(q)+4,String(10**q),'end',MUTED);o+=pathOf(range(0,1,100).map(a=>[g.X(a),g.Y(Math.log10(this.facts({a,p:s.p}).c))]),WARM,3)+dot(g.X(s.a),g.Y(Math.log10(f.c)),INK,6);return o+text(W-14,118,`sound: ${num(f.c,0)} m/s`,'end',WARM)+rail(0,1,W).draw(304,'Share of gas in the volume',num(100*s.a,0)+'%','','')+rail(1,70,W).draw(354,'Pressure',num(s.p,0)+' bar','','')},
 grips(s,W){return [grip('a',rail(0,1,W).at(s.a),304,'Gas',num(100*s.a,0)+'%'),grip('p',rail(1,70,W).at(s.p),354,'Pressure',num(s.p,0)+' bar')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,1,W).of(x),.01),0,1)}:{...s,p:clamp(snap(rail(1,70,W).of(x),1),1,70)}},
 says(s){const f=this.facts(s);return s.a===0?'Pure water is stiff: sound runs with 1480 m/s.':s.a===1?'Pure air: about 340 m/s.':`The mix is as soft as the gas and as heavy as the water. So sound crawls: ${num(f.c,0)} m/s, far slower than in both parts alone. A mix of steam and water therefore chokes early. After a pipe break, this limits what can flow out.`},
 goals:[{text:'Find the slowest sound at 1 bar.',done(s){return s.p===1&&Math.abs(s.a-.5)<.06}},{text:'Raise the slowest sound to more than 150 m/s.',done(s){return Math.abs(s.a-.5)<.06&&bubLab.facts(s).c>150}}],
};

const obl=(M,d)=>{const t=Math.tan(d/D),F=b=>2/Math.tan(b)*(M*M*Math.sin(b)**2-1)/(M*M*(1.4+Math.cos(2*b))+2)-t;const m=Math.asin(1/M);let top=m,best=-9;for(const b of range(m,Math.PI/2,300)){const v=F(b);if(v>best){best=v;top=b}}if(best<0)return null;const b=root(F,m,top),Mn=M*Math.sin(b);return {b:b*D,k:keep(Mn),M:behind(Mn)/Math.sin(b-d/D)}};
const rampLab={
 title:'Slow down in small steps',hint:'Choose the number of ramps. Then their slope.',height:()=>370,start:{k:0,d:8},demo:u=>({k:Math.round(mix(0,3,wave(u))),d:10}),
 // flight at M = 2.5
 facts({k,d}){let M=2.5,p=1;const steps=[];for(let i=0;i<k;i++){const o=obl(M,d);if(!o)return {bad:true,p:0,steps,M};steps.push(o);p*=o.k;M=o.M}const e=keep(Math.max(1,M));return {p:p*e,steps,M,end:e}},
 draw(s,W){const f=this.facts(s),x0=24,y0=66,L=W*.54;let o='',x=x0,y=y0,a=0;const P=[[x,y]],seg=s.k?L/s.k:L;const lines=[];for(let i=0;i<s.k;i++){a+=s.d;const b=f.steps[i];if(b)lines.push([x,y,b.b+a-s.d]);x+=seg*Math.cos(a/D);y+=seg*Math.sin(a/D)*.62;P.push([x,y])}if(!s.k)P.push([x0+L,y0]);const e=P[P.length-1],yb=170;o+=area([...P,[W-14,e[1]],[W-14,18],[x0,18]].map((p,i)=>i>=P.length+1?[p[0],p[0]===x0?y0-1:Math.min(...P.map(q=>q[1]))-26]:p),'#d9d2c3',1,'none')+pathOf([...P,[W-14,e[1]]],INK,4);const cow=Math.min(yb,e[1]+58);o+=line(e[0]+2,cow,W-14,cow,INK,4);for(const [lx,ly,b] of lines){const t=Math.tan(b/D),X=Math.min(e[0]+4,W-20),Y=Math.min(cow,ly+(X-lx)*t);o+=line(lx,ly,Y>=cow?lx+(cow-ly)/t:X,Y,BLUE,2)}o+=line(e[0]+8,e[1]+2,e[0]+8,cow-2,WARM,5);for(const q of [104,130,154])if(q<cow+20)o+=arrow(14,q,58,q,BLUE,2);return o+text(20,30,'flight at M = 2.5','start')+bar(W,204,'Pressure p₀ that is left',f.p,f.p>.8?BLUE:WARM,f.bad?'—':num(100*f.p,0)+'%')+text(20,250,f.bad?'too steep, the shock jumps ahead':`last shock at M = ${num(f.M,2)}`,'start',WARM)+rail(0,3,W).draw(290,'Ramps in front of the inlet',String(s.k),'','')+rail(2,15,W).draw(344,'Slope of each ramp',num(s.d,1)+'°','','')},
 grips(s,W){return [grip('k',rail(0,3,W).at(s.k),290,'Ramps',String(s.k)),grip('d',rail(2,15,W).at(s.d),344,'Slope',num(s.d,1)+'°')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}:{...s,d:clamp(snap(rail(2,15,W).of(x),.5),2,15)}},
 says(s){const f=this.facts(s);return f.bad?'The ramp is too steep for this speed. The shock leaves the edge and stands in front of the engine.':s.k===0?'One strong shock stops the air. Half of p₀ is lost, and with it much of the thrust.':`Each slanted shock (blue) is weak and costs little. The last, straight shock (thick) now meets slower air. So ${num(100*f.p,0)}% of p₀ reach the engine. This is why fast jets have ramps or a cone in the inlet.`},
 goals:[{text:'Keep 90% of p₀ or more.',done(s){return rampLab.facts(s).p>=.9}},{text:'Keep 70% or more with one ramp only.',done(s){return s.k===1&&rampLab.facts(s).p>=.7}}],
};

const rockLab={
 title:'One nozzle, many heights',hint:'Climb. Then change the wide end.',height:()=>380,start:{h:0,A:8},demo:u=>({h:snap(mix(0,40,wave(u)),1),A:12}),
 // p0 = 50 bar, gamma 1.2
 facts({h,A}){const g=1.2,t=M=>1+.1*M*M,a=M=>(2/2.2*t(M))**(2.2/.4)/M,M=root(m=>a(m)-A,1.001,9),pe=50*t(M)**-6,pa=1.013*Math.exp(-h/7.4),cf=Math.sqrt(2*g*g/.2*(2/2.2)**(2.2/.2)*(1-(pe/50)**(1/6))),C=cf+(pe-pa)/50*A;const Mo=root(m=>pa-50*t(m)**-6,1.001,40),Ao=a(Mo),co=Math.sqrt(2*g*g/.2*(2/2.2)**11*(1-(pa/50)**(1/6)));return {M,pe,pa,C,co,Ao,eff:C/co}},
 draw(s,W){const f=this.facts(s),x0=30,y=86,r=9,R=r*Math.sqrt(s.A),L=W*.36,X=q=>x0+48+q*L,sh=q=>r+(R-r)*Math.sin(q*Math.PI/2)**.9;const U=[[x0,y-22],[x0+20,y-22],[x0+48,y-r],...range(0,1,24).map(q=>[X(q),y-sh(q)])];let o=free(area([...U,...U.slice().reverse().map(p=>[p[0],2*y-p[1]])],WARM,.25))+pathOf(U,INK,4)+pathOf(U.map(p=>[p[0],2*y-p[1]]),INK,4);const q=clamp(Math.log(f.pe/f.pa)/2.5,-1,1),J=range(0,1,20).map(t=>[X(1)+t*(W-22-X(1)),y-clamp(R*(1+q*.75*Math.sin(t*2)),4,76)]);o+=free(area([...J,...J.slice().reverse().map(p=>[p[0],2*y-p[1]])],WARM,.18))+pathOf(J,WARM,1.8)+pathOf(J.map(p=>[p[0],2*y-p[1]]),WARM,1.8);return o+bar(W,190,'Pressure at the end of the nozzle',Math.min(1,f.pe/1.4),WARM,num(f.pe,2)+' bar')+bar(W,236,'Pressure outside',Math.min(1,f.pa/1.4),BLUE,num(f.pa,2)+' bar')+text(20,282,`thrust ${num(100*f.eff,0)}% of the best for this height`,'start')+rail(0,40,W).draw(318,'Height',num(s.h,0)+' km','','')+rail(3,60,W).draw(366,'Wide end, against the throat',`${num(s.A,0)} ×`,'','')},
 grips(s,W){return [grip('h',rail(0,40,W).at(s.h),318,'Height',num(s.h,0)+' km'),grip('A',rail(3,60,W).at(s.A),366,'Wide end',`${num(s.A,0)} ×`)]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(0,40,W).of(x),1),0,40)}:{...s,A:clamp(snap(rail(3,60,W).of(x),1),3,60)}},
 says(s){const f=this.facts(s);return Math.abs(f.pe/f.pa-1)<.12?'The jet leaves with just the pressure outside. At this height, the nozzle fits.':f.pe<f.pa?`The nozzle is too wide. The outside squeezes the jet and pushes on the end of the nozzle. ${f.pe<.4*f.pa?'In truth, the jet would leave the wall and shake the nozzle.':''}`:'The nozzle is too short. The jet bursts open outside, and this push is lost. So upper stages have very wide nozzles.'},
 goals:[{text:'Find the nozzle that fits at sea level.',done(s){const f=rockLab.facts(s);return s.h===0&&Math.abs(f.pe/f.pa-1)<.12}},{text:'Find the height at which a nozzle of 40 fits.',done(s){const f=rockLab.facts(s);return Math.abs(s.A-40)<1.5&&Math.abs(f.pe/f.pa-1)<.12}}],
};
export const soundLabs={'mach-cone':coneLab,'mach-stop':stopLab,'mach-laval':lavalLab,'mach-choke':chokeLab,'mach-back':backLab,'mach-shock':shockLab,'mach-pitot':pitotLab,'mach-tank':tankLab,'mach-pipe':pipeGLab,'mach-bub':bubLab,'mach-ramp':rampLab,'mach-rock':rockLab};
