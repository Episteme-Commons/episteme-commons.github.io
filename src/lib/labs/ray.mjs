// Figures to play with for radiation: colour, fire, pipe in pipe, strings, shields, sun, hole, probe, sky, Earth, network, flask.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const ring=(x,y,r,c,o=0,w=2.4,s=INK)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${n(o)}" stroke="${s}" stroke-width="${w}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const S=5.67e-8;
const root=(f,a,b)=>{for(let i=0;i<60;i++){const m=(a+b)/2;f(m)>0?b=m:a=m}return (a+b)/2}; // f grows
const planck=(l,T)=>3.742e8/(l**5*(Math.exp(Math.min(700,14388/(l*T)))-1));

const colourLab={
 title:'Which colour does heat have?',hint:'Heat the body, from a person up to the Sun.',height:()=>370,start:{t:2.5},demo:u=>({t:snap(mix(2.5,3.76,wave(u)),.02)}),
 facts:({t})=>{const T=10**t;let v=0;for(let i=0;i<30;i++)v+=planck(.4+.3*(i+.5)/30,T)*.01;return {T,peak:2898/T,E:S*T**4,vis:v/(S*T**4)}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,y0=170,h=120,X=l=>x0+(Math.log10(l)+.7)/2.4*w,top=planck(f.peak,f.T);let o='';const B=['#6a3fb5','#2f62d9','#2a9d8f','#e0b020','#d9542b'];for(let i=0;i<5;i++)o+=free(rect(X(.4+.06*i),y0-h-8,X(.46+.06*i)-X(.4+.06*i)+.6,h+8,B[i],.45));o+=text(X(.53),y0-h-15,'light','middle',INK);
  const L=range(-.7,1.7,80).map(q=>10**q),P=L.map(l=>[X(l),y0-h*planck(l,f.T)/top]);o+=free(area([[x0,y0],...P,[x0+w,y0]],WARM,.25))+pathOf(P,WARM,3)+line(x0,y0,x0+w,y0,INK,1.6)+[['0.3',.3],['1',1],['3',3],['10',10],['30',30]].map(([a,l])=>text(X(l),y0+18,a,'middle',MUTED)).join('')+text(x0+w,y0+36,'wavelength in µm','end',MUTED)+line(X(f.peak),y0,X(f.peak),y0-h,INK,1.2,dash);
  return o+bar(W,236,'Sent out by each m²',(Math.log10(f.E)-2)/6,WARM,f.E>1e6?num(f.E/1e6,1)+' MW':f.E>1e4?num(f.E/1e3,0)+' kW':num(f.E,0)+' W')+bar(W,280,'Share of light',f.vis/.45,INK,f.vis<.001?'nothing':num(100*f.vis,1)+'%')+rail(2.4,3.82,W).draw(346,'Temperature',num(f.T,0)+' K','','')},
 grips(s,W){return [grip('t',rail(2.4,3.82,W).at(s.t),346,'Temperature',num(10**s.t,0)+' K')]},
 move(s,id,x,y,W){return {...s,t:clamp(snap(rail(2.4,3.82,W).of(x),.02),2.4,3.82)}},
 says(s){const f=this.facts(s);return `${f.T<400?'People and rooms send out only long waves. A heat camera sees them, your eye does not.':f.T<900?'Hot, but still dark to the eye. You feel it on your skin.':f.T<4200?'The body glows. But most of its radiation is still invisible: an old light bulb is mainly a heater.':'The peak has moved into the light. Our eyes fit the Sun.'} The peak lies at 2898/T = ${num(f.peak,f.peak<1?2:1)} µm. (The curve is drawn against its own peak.)`},
 goals:[{text:'Bring the peak into the light (0.4 to 0.7 µm).',done(s){const p=colourLab.facts(s).peak;return p>=.4&&p<=.7}},{text:'Find the lowest temperature with at least 1% light.',done(s){const v=colourLab.facts(s).vis;return v>=.01&&v<.014}}],
};

const fireLab={
 title:'How close can you sit to the fire?',hint:'Move the person. Then make the fire hotter.',height:()=>330,start:{d:30,T:1100},demo:u=>({d:snap(mix(30,8,wave(u)),1),T:1100}),
 // fire: glowing face of radius 0.35 m, eps 0.6
 facts:({d,T})=>{const h=d/10,F=.35**2/(.35**2+h*h);return {F,q:.6*S*T**4*F}},
 draw(s,W){const f=this.facts(s),y=150,x0=44,X=d=>x0+22+d/50*(W-110),x=X(s.d),L=clamp(f.q/6000,0,1);let o=line(16,y,W-16,y,INK,1.8);const fl=(k,c,a)=>free(area([[x0-24*k,y],[x0-20*k,y-26*k],[x0-9*k,y-20*k],[x0,y-58*k],[x0+9*k,y-24*k],[x0+19*k,y-34*k],[x0+24*k,y]],c,a));o+=fl(1,WARM,.5+.4*(s.T-800)/600)+fl(.55,'#e0b020',.9);
  for(const a of range(-.12,1.1,8)){const e=Math.tan(a*.9);const xe=Math.min(W-16,x0+200),hit=y-24-(x-x0)*e;const ok=hit<y&&hit>y-66;o+=line(x0+14,y-24-10*e,ok?x-9:xe,ok?hit:clamp(y-24-(xe-x0)*e,14,y),WARM,ok?2:.8,ok?'':dash)}
  o+=ring(x,y-58,9,WARM,.15+.8*L,2)+line(x,y-49,x,y-20,INK,4)+line(x,y-20,x-7,y,INK,3)+line(x,y-20,x+7,y,INK,3)+line(x,y-42,x-10,y-30,INK,3);
  return o+text(x,y+19,num(s.d/10,1)+' m','middle',INK)+bar(W,206,'Heat on the face',f.q/6000,f.q>2500?WARM:BLUE,num(f.q/1000,2)+' kW/m²')+line(20+(W-40)*2.5/6,200,20+(W-40)*2.5/6,220,INK,2)+rail(5,50,W).draw(264,'Distance',num(s.d/10,1)+' m','','')+rail(800,1400,W).draw(314,'Flames',num(s.T,0)+' K','','')},
 grips(s,W){return [grip('d',rail(5,50,W).at(s.d),264,'Distance',num(s.d/10,1)+' m'),grip('T',rail(800,1400,W).at(s.T),314,'Flames',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(5,50,W).of(x),1),5,50)}:{...s,T:clamp(snap(rail(800,1400,W).of(x),50),800,1400)}},
 says(s){const f=this.facts(s);return f.q>2500?'Above about 2.5 kW/m² (the black mark), bare skin hurts within a minute. Step back!':`The face sees the fire only as ${num(100*f.F,1)}% of its view. At twice the distance, a quarter is left. The back sees no fire at all, so it stays cold.`},
 goals:[{text:'Find the closest place that does not hurt at 1100 K.',done(s){return s.T===1100&&fireLab.facts(s).q<=2500&&fireLab.facts({d:s.d-1,T:1100}).q>2500}},{text:'Get the double heat with a hotter fire alone.',done(s){return s.d===30&&s.T>=1310}}],
};

const pipesLab={
 title:'Who sees whom?',hint:'Change the size of the inner pipe. Then push it aside.',height:()=>390,start:{r:30,e:0},demo:u=>({r:snap(mix(10,85,wave(u)),5),e:0}),
 // outer radius 1, inner r/100, moved by e (share of the free room)
 facts:({r,e})=>{const R=r/100,d=e/100*(1-R),D=1-d;let k=0;const N=2000;for(let i=0;i<N;i++){const s=-1+2*(i+.5)/N;if(Math.abs(s)*D<R)k++}return {F21:R,here:k/N,F22:1-R,R,d}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=112,K=88,x=cx-f.d*K;let o=ring(cx,cy,K,BLUE,.08,4,BLUE);const N=24;for(let i=0;i<N;i++){const q=-1+2*(i+.5)/N,D=1-f.d,c=Math.sqrt(1-q*q),hit=Math.abs(q)*D<f.R;const t=hit?D*c-Math.sqrt(f.R**2-(D*q)**2):2*c;o+=line(cx-K,cy,cx-K+K*t*c,cy+K*t*q,hit?WARM:BLUE,hit?1.8:1.1,hit?'':dash)}
  o+=ring(x,cy,f.R*K,WARM,.75)+text(x,cy+5,'1','middle',INK)+text(cx+K+12,cy+5,'2','start',BLUE)+dot(cx-K,cy,INK);
  return o+text(20,26,'F₁₂ = 1','start',WARM)+bar(W,236,'F₂₁, for the whole outer wall',f.F21,WARM,num(f.F21,2))+bar(W,280,'From this point alone',f.here,INK,num(f.here,2))+rail(5,95,W).draw(328,'Radius of the inner pipe',num(f.R,2)+' of the outer','','')+rail(-100,100,W).draw(376,'Pushed aside',s.e?num(Math.abs(s.e),0)+'% '+(s.e>0?'towards us':'away'):'no','','')},
 grips(s,W){return [grip('r',rail(5,95,W).at(s.r),328,'Radius',num(s.r/100,2)),grip('e',rail(-100,100,W).at(s.e),376,'Pushed aside',num(s.e,0)+'%')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(5,95,W).of(x),5),5,95)}:{...s,e:clamp(snap(rail(-100,100,W).of(x),10),-100,100)}},
 says(s){const f=this.facts(s);return s.e?'From this point, the inner pipe now looks larger or smaller. But the mean over the whole outer wall has not changed: A₁F₁₂ = A₂F₂₁ holds wherever the pipe lies.':`All rays from the inner pipe hit the outer one, so F₁₂ = 1. From outside, only ${num(100*f.F21,0)}% hit the inner pipe. The rest, F₂₂ = ${num(f.F22,2)}, hits the outer wall again. For balls, take the square of the ratio.`},
 goals:[{text:'Let the outer pipe send half of its rays to itself.',done:s=>s.r===50},{text:'Let this point see 80% inner pipe, with F₂₁ of 0.5 or less.',done(s){const f=pipesLab.facts(s);return f.F21<=.5&&f.here>=.8}}],
};

const stringLab={
 title:'View factors with strings',hint:'Move the upper strip. Count the strings.',height:()=>350,start:{s:0,h:10},demo:u=>({s:0,h:snap(mix(4,20,wave(u)),1)}),
 facts:({s,h})=>{const a=s/10,b=h/10,H=Math.hypot,c=H(a+1,b)+H(1-a,b),d=2*H(a,b);return {c,d,F:(c-d)/2}},
 draw(s,W){const f=this.facts(s),K=66,x0=W/2-33,y0=182,xs=x0+s.s/10*K,ys=y0-s.h/10*K;let o=free(area([[x0,y0],[x0+K,y0],[xs+K,ys],[xs,ys]],WARM,.12))+line(x0,y0,xs+K,ys,WARM,2)+line(x0+K,y0,xs,ys,WARM,2)+line(x0,y0,xs,ys,BLUE,2,dash)+line(x0+K,y0,xs+K,ys,BLUE,2,dash)+line(x0,y0,x0+K,y0,INK,6)+line(xs,ys,xs+K,ys,INK,6)+text(x0+K/2,y0+20,'1','middle',INK);
  return o+text(20,217,`crossed ${num(f.c,2)}`,'start',WARM)+text(W-20,217,`straight ${num(f.d,2)}`,'end',BLUE)+bar(W,256,'F = (crossed − straight)/2',f.F,INK,num(f.F,2))+rail(-10,10,W).draw(316,'Move the upper strip',num(s.s/10,1)+' m','','')},
 grips(s,W){const K=66;return [grip('s',rail(-10,10,W).at(s.s),316,'Moved by',num(s.s/10,1)+' m'),grip('h',W/2-33+s.s/10*K+K/2,182-s.h/10*K,'Distance',num(s.h/10,1)+' m')]},
 move(s,id,x,y,W){return id==='s'?{...s,s:clamp(Math.round(rail(-10,10,W).of(x)),-10,10)}:{...s,h:clamp(Math.round((182-y)/66*10),2,24)}},
 says(s){const f=this.facts(s);return `Two long strips, each 1 m wide. Tie strings from edge to edge: the crossed pair minus the straight pair, divided by twice the width. ${s.h<=3?'Close together, nearly all rays arrive.':f.F<.25?'Most rays now miss the other strip.':''} It works for all long shapes, also for curved ones.`},
 goals:[{text:'Make F larger than 0.8.',done(s){return stringLab.facts(s).F>.8}},{text:'Halve F by a sideways move alone.',done(s){return s.h===10&&stringLab.facts(s).F<=stringLab.facts({s:0,h:10}).F*.66}}],
};
stringLab.goals[1].text='Cut F by a third with a sideways move alone.';
stringLab.goals[1].done=s=>s.h===10&&stringLab.facts(s).F<=stringLab.facts({s:0,h:10}).F*2/3;
stringLab.height=()=>330;

const shieldLab={
 title:'A thin foil against the heat',hint:'Hang foils between the plates. Then polish them.',height:()=>380,start:{k:0,e:80},demo:u=>({k:Math.round(4*wave(u)),e:10}),
 // plates 800 K and 400 K, eps 0.8
 facts:({k,e})=>{const E=e/100,g=k?[.25+1/E,...Array(k-1).fill(2/E-1),.25+1/E]:[1.5],R=g.reduce((a,b)=>a+b),q=S*(800**4-400**4)/R;let c=S*800**4;const T=[800];for(const r of g){c-=q*r;T.push((c/S)**.25)}return {R,q,T,part:1.5/R}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,y=34,H=118,m=f.T.length-1,X=i=>x0+w*i/m,c=T=>(T-400)/400;let o=rect(x0-10,y,10,H,WARM,.9)+rect(x0+w,y,10,H,BLUE,.8)+text(x0-10,y-8,'800 K','start',WARM)+text(x0+w+10,y-8,'400 K','end',BLUE);for(let i=1;i<m;i++)o+=line(X(i),y,X(i),y+H,s.e<30?MUTED:INK,s.e<30?3:4)+text(X(i),y+H+17,num(f.T[i],0),'middle',INK);const a=Math.max(1,9*Math.sqrt(f.q/14500));for(let i=0;i<m;i++)for(const q of [.25,.5,.75]){const L=X(i+1)-X(i)-10;o+=line(X(i)+5,y+H*q,X(i)+5+L-9,y+H*q,WARM,a)+arrow(X(i)+5+L-10,y+H*q,X(i)+5+L,y+H*q,WARM,Math.max(1.6,a*.4))}
  return o+bar(W,212,'Heat',f.q/14600,WARM,num(f.q/1000,f.q<1000?2:1)+' kW/m²')+bar(W,256,'Sum of the resistances',Math.min(1,f.R/160),INK,num(f.R,1))+rail(0,4,W).draw(316,'Foils',num(s.k,0),'','')+rail(2,95,W).draw(366,'Emissivity of the foils',num(s.e/100,2),'','')},
 grips(s,W){return [grip('k',rail(0,4,W).at(s.k),316,'Foils',num(s.k,0)),grip('e',rail(2,95,W).at(s.e),366,'Emissivity',num(s.e/100,2))]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(0,4,W).of(x)),0,4)}:{...s,e:clamp(Math.round(rail(2,95,W).of(x)),2,95)}},
 says(s){const f=this.facts(s);return !s.k?'No foil yet. The two plates look at each other.':s.e<20?`Shiny foils send out little and throw back much. Only ${num(100*f.part,1)}% of the heat is left. The thickness of the foil does not matter, but it must not touch the plates.`:`A foil takes up heat, gets warm and sends it on, in both directions. With the ε of the plates, ${s.k} foil${s.k>1?'s leave':' leaves'} 1/${s.k+1}.`},
 goals:[{text:'Cut the heat below 5% with one foil.',done(s){return s.k===1&&shieldLab.facts(s).part<.05}},{text:'Cut it to 1/5 with foils as dull as the plates (0.8).',done(s){return s.e===80&&s.k===4}}],
};

const MAT=[[.95,.9,'black paint'],[.2,.9,'white paint'],[.95,.1,'solar collector'],[.12,.06,'polished aluminium'],[.65,.25,'zinc-coated steel'],[.6,.9,'concrete']];
const sunLab={
 title:'How hot does a surface get in the sun?',hint:'Drag the point: choose what the surface does with light and with heat.',height:()=>330,start:{a:60,e:90},demo:u=>({a:95,e:snap(mix(95,5,wave(u)),5)}),
 // sun 900 W/m², air and sky 20 °C, h 8, insulated back
 facts:({a,e})=>({T:root(T=>8*(T-293)+e/100*S*(T**4-293**4)-9*a,250,700)-273.15}),
 draw(s,W){const f=this.facts(s),x0=50,w=W-76,y0=208,h=168,k=9;let o='';for(let i=0;i<k;i++)for(let j=0;j<k;j++)o+=free(tint(x0+w*i/k,y0-h*(j+1)/k,w/k+.6,h/k+.6,clamp((this.facts({a:100*(j+.5)/k,e:100*(i+.5)/k}).T-15)/100,0,1)));o+=rect(x0,y0-h,w,h,INK,0)+text(x0,y0+18,'0','middle',MUTED)+text(x0+w,y0+18,'1','middle',MUTED)+text(x0+w/2,y0+20,'ε for heat rays','middle',INK)+text(x0-8,y0-h+8,'1','end',MUTED)+text(x0-8,y0+2,'0','end',MUTED)+text(x0-34,y0-h-14,'α for sunlight','start',INK);
  for(const [a,e] of MAT)o+=dot(x0+w*e,y0-h*a,'var(--paper,#fff)',3);const m=MAT.reduce((p,q)=>Math.hypot(q[0]*100-s.a,q[1]*100-s.e)<Math.hypot(p[0]*100-s.a,p[1]*100-s.e)?q:p),near=Math.hypot(m[0]*100-s.a,m[1]*100-s.e)<=8;
  return o+bar(W,268,near?'Like '+m[2]:'Temperature',(f.T+10)/140,f.T>60?WARM:BLUE,num(f.T,0)+' °C')+text(20,308,`takes up ${num(9*s.a,0)} W/m²`,'start',WARM)},
 grips(s,W){return [grip('p',50+(W-76)*s.e/100,208-168*s.a/100,'Surface',`α ${num(s.a/100,2)}, ε ${num(s.e/100,2)}`)]},
 move(s,id,x,y,W){return {a:clamp(snap((208-y)/168*100,5),5,100),e:clamp(snap((x-50)/(W-76)*100,5),5,100)}},
 says(s){return s.a>=85&&s.e<=20?'It takes up the sunlight and hardly sends out heat: this is what a solar collector wants.':s.a<=30&&s.e>=80?'White for the sun, black for heat rays. Such a roof stays cool.':s.a<=20&&s.e<=20?'Polished metal throws back most light. But what it takes up, it can hardly send out again.':'Sunlight comes in short waves, the plate sends out long ones. So α and ε may differ. The white dots are real materials.'},
 goals:[{text:'Get above 100 °C.',done(s){return sunLab.facts(s).T>100}},{text:'Stay below 32 °C in the full sun.',done(s){return sunLab.facts(s).T<32}}],
};
sunLab.height=()=>322;

const holeLab={
 title:'A hole that is blacker than its walls',hint:'Make the opening smaller. Then change the walls.',height:()=>370,start:{b:60,e:50},demo:u=>({b:snap(mix(80,8,wave(u)),2),e:50}),
 facts:({b,e})=>{const E=e/100,r=(1-Math.cos(b*Math.PI/180))/2;return {r,eff:1/(1+(1/E-1)*r)}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=106,R=70,b=s.b*Math.PI/180,P=a=>[cx+R*Math.sin(a),cy-R*Math.cos(a)];let o=pathOf(range(b,2*Math.PI-b,60).map(P),INK,7);let a=b*.35,p=P(a),I=1;const d=2.399+.12;o+=line(p[0]+38,8,p[0]+38-(38)*.0-0,8,WARM,0);const p1=P(a+Math.PI-.55);const ex=[p[0]-(p1[0]-p[0])*.28,p[1]-(p1[1]-p[1])*.28];o+=arrow(ex[0],ex[1],p[0],p[1],WARM,3.4)+line(p[0],p[1],p1[0],p1[1],WARM,3.4);let q=a+Math.PI-.55,cur=p1,k=0;for(;k<14;k++){I*=1-s.e/100;if(I<.012)break;q+=Math.PI-.55;let z=((q%(2*Math.PI))+2*Math.PI)%(2*Math.PI);const nx=P(z);if(z<b||z>2*Math.PI-b){const v=[nx[0]-cur[0],nx[1]-cur[1]],L=Math.hypot(...v);o+=line(cur[0],cur[1],nx[0],nx[1],WARM,3.4*Math.sqrt(I))+arrow(nx[0],nx[1],nx[0]+v[0]/L*22,nx[1]+v[1]/L*22,WARM,Math.max(1.4,3.4*Math.sqrt(I)));k++;break}o+=line(cur[0],cur[1],nx[0],nx[1],WARM,Math.max(.7,3.4*Math.sqrt(I)));cur=nx}
  return o+bar(W,220,'ε of the wall',s.e/100,MUTED,num(s.e/100,2))+bar(W,264,'ε of the hole',f.eff,INK,num(f.eff,3))+rail(6,90,W).draw(316,'Size of the opening',num(s.b*2,0)+'°','','')+rail(5,95,W).draw(362,'Emissivity of the wall',num(s.e/100,2),'','')},
 grips(s,W){return [grip('b',rail(6,90,W).at(s.b),316,'Opening',num(s.b*2,0)+'°'),grip('e',rail(5,95,W).at(s.e),362,'Emissivity',num(s.e/100,2))]},
 move(s,id,x,y,W){return id==='b'?{...s,b:clamp(snap(rail(6,90,W).of(x),2),6,90)}:{...s,e:clamp(snap(rail(5,95,W).of(x),5),5,95)}},
 says(s){const f=this.facts(s);return f.eff>.98?'A ray that comes in hits the wall many times. Hardly anything comes out again, so the hole is nearly black. Black bodies for tests are built like this.':'At each hit, the wall takes up a part of the ray. With a large opening, the rest soon finds the way out.'},
 goals:[{text:'Make the hole 99% black with walls of 0.5.',done(s){return s.e===50&&holeLab.facts(s).eff>=.99}},{text:'Get a hole of at least 0.9 with walls of 0.2 or less.',done(s){return s.e<=20&&holeLab.facts(s).eff>=.9}}],
};
holeLab.height=()=>380;

const probeLab={
 title:'A thermometer that lies',hint:'Let the gas flow faster. Then put tubes around the probe.',height:()=>380,start:{h:60,k:0},demo:u=>({h:60,k:Math.round(3*wave(u))}),
 // gas 1000 K, wall 700 K, eps .8
 facts:({h,k})=>{let T=700;const t=[];for(let i=0;i<k;i++){const o=T;T=root(x=>2*h*(x-1000)+.8*S*(x**4-o**4),700,1000);t.push(T)}const o=T;T=root(x=>h*(x-1000)+.8*S*(x**4-o**4),700,1000);return {T,err:1000-T,t}},
 draw(s,W){const f=this.facts(s),x0=20,w=W-40,y=36,H=132,cx=W/2,cy=y+H/2;let o=free(rect(x0,y,w,H,WARM,.22))+rect(x0,y-12,w,12,BLUE,.55)+rect(x0,y+H,w,12,BLUE,.55)+text(x0+6,y-17,'wall 700 K','start',BLUE)+text(W-24,y+18,'gas 1000 K','end',WARM);const v=6+s.h*.09;for(const q of [.3,.5,.7])o+=arrow(x0+6,y+H*q,x0+6+v,y+H*q,WARM,2.4);
  f.t.forEach((T,i)=>{const r=18+(s.k-1-i)*13;for(const d of [-1,1])o+=line(cx-44,cy+d*r,cx+44,cy+d*r,INK,3.4)});if(!s.k)for(const d of [-1,1])for(const x of [-18,0,18])o+=arrow(cx+x*.6,cy+d*10,cx+x*1.8,cy+d*(H/2-3),MUTED,1.5,dash);o+=line(cx,cy,W-26,cy,INK,2.4)+dot(cx,cy,WARM,8);
  return o+bar(W,222,'The probe shows',(f.T-600)/400,WARM,num(f.T,0)+' K')+bar(W,266,'Error',f.err/200,INK,num(f.err,0)+' K')+rail(20,400,W).draw(318,'h of the gas flow',num(s.h,0)+' W/(m²·K)','','')+rail(0,3,W).draw(368,'Tubes around the probe',num(s.k,0),'','')},
 grips(s,W){return [grip('h',rail(20,400,W).at(s.h),318,'h',num(s.h,0)),grip('k',rail(0,3,W).at(s.k),368,'Tubes',num(s.k,0))]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(20,400,W).of(x),10),20,400)}:{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){return s.k?'The probe no longer sees the cold wall. It sees a tube that is almost as hot as the gas.':'The probe gets heat from the gas and sends heat to the colder wall. It shows its own temperature, and this lies between both.'},
 goals:[{text:'Bring the error below 20 K.',done(s){return probeLab.facts(s).err<20}},{text:'Bring it below 30 K with a slow gas (60 or less).',done(s){return s.h<=60&&probeLab.facts(s).err<30}}],
};

const skyLab={
 title:'Colder than the air at noon',hint:'Make the roof whiter for the sun. Then let clouds come.',height:()=>390,start:{a:30,c:0},demo:u=>({a:snap(mix(40,2,wave(u)),2),c:0}),
 // air 300 K, sun 900, black in the infrared, window 8..13 um = 32 % of the radiation, h 6
 facts:({a,c})=>{const w=.32*(1-c/100),T=root(T=>S*T**4-(1-w)*S*300**4+6*(T-300)-9*a*(1-.7*c/100),200,420);return {T,d:T-300,out:w*S*300**4,sun:9*a*(1-.7*c/100)}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,y=172;let o=rect(x0,y,w,12,'var(--paper,#fff)',1)+free(rect(x0,y,w,12,INK,s.a/60));o+=ring(52,46,15,'#e0b020',.9,1.5)+arrow(68,62,104,y-6,'#c08a10',3.4)+arrow(106,y-6,106+38*(1-s.a/100),y-6-90*(1-s.a/100),'#c08a10',3.4*Math.sqrt(1-s.a/100));
  const X=W*.7;o+=free(rect(X-44,78,24,16,BLUE,.35))+free(rect(X+20,78,24,16,BLUE,.35));if(s.c)o+=`<ellipse cx="${n(X)}" cy="86" rx="${n(8+20*s.c/100)}" ry="10" fill="${MUTED}" fill-opacity="${n(.3+.6*s.c/100)}"/>`;const k=1-s.c/100;for(const d of [-34,34])o+=arrow(X+d,y-6,X+d,100,WARM,2)+arrow(X+d+7,100,X+d+7,y-6,WARM,2);o+=arrow(X,y-6,X,k>.05?30+60*(1-k):100,WARM,1+4*k)+text(X,22,'space','middle',INK)+text(X+48,90,'air','start',BLUE);
  return o+bar(W,226,'Sun taken up',f.sun/360,'#c08a10',num(f.sun,0)+' W/m²')+bar(W,270,'Escapes through the window',f.out/360,WARM,num(f.out,0)+' W/m²')+text(20,306,`roof ${f.d>=0?'+':'−'}${num(Math.abs(f.d),1)} K against the air`,'start',f.d<0?BLUE:WARM)+rail(0,40,W).draw(342,'Roof takes up sunlight',num(s.a,0)+'%','','')+rail(0,100,W).draw(388,'Clouds',num(s.c,0)+'%','','')},
 grips(s,W){return [grip('a',rail(0,40,W).at(s.a),342,'Sunlight',num(s.a,0)+'%'),grip('c',rail(0,100,W).at(s.c),388,'Clouds',num(s.c,0)+'%')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,40,W).of(x),2),0,40)}:{...s,c:clamp(snap(rail(0,100,W).of(x),10),0,100)}},
 says(s){const f=this.facts(s);return f.d<0?'The roof is colder than the air around it, without any power. Its heat goes through the air into cold space, between 8 and 13 µm.':s.c>50?'Clouds close the window. They send the heat back to the ground, so cloudy nights stay warm.':'The sun brings more than the window lets out. The roof must throw back over 80% of the light.'},
 goals:[{text:'Get the roof colder than the air in full sun.',done(s){return s.c===0&&skyLab.facts(s).d<0}},{text:'Get it at least 8 K colder.',done(s){return skyLab.facts(s).d<=-8}}],
};
skyLab.height=()=>406;

const earthLab={
 title:'Why is the Earth not frozen?',hint:'Take gases out of the air. Then change the ice and the clouds.',height:()=>380,start:{e:78,r:30},demo:u=>({e:snap(mix(0,95,wave(u)),1),r:30}),
 // one layer of air: takes up the share e of the heat rays
 facts:({e,r})=>{const q=1361/4*(1-r/100),Ts=(q/S/(1-e/200))**.25;return {q,T:Ts-273.15,up:S*Ts**4,back:S*Ts**4*e/200}},
 draw(s,W){const f=this.facts(s),y=166,cx=W/2;let o=free(rect(20,y,W-40,16,f.T<0?'var(--paper,#fff)':'#5a8f3c',.9))+line(20,y,W-20,y,INK,2)+free(rect(20,76,W-40,22,BLUE,.08+.5*s.e/100))+text(26,91,'air','start',BLUE);const w=q=>1+q/75;o+=arrow(54,20,54,y-4,'#c08a10',w(f.q))+arrow(72,y-4,86,26,'#c08a10',w(1361/4*s.r/100))+arrow(cx+6,y-4,cx+6,102,WARM,w(f.up))+text(cx-6,132,num(f.up,0),'end',WARM);if(s.e<98)o+=arrow(cx+6,72,cx+6,26,WARM,w(f.up*(1-s.e/100)));o+=arrow(cx+66,102,cx+66,y-4,WARM,w(f.back))+text(cx+78,132,num(f.back,0),'start',WARM)+arrow(cx+66,72,cx+66,26,WARM,w(f.back))+text(46,132,num(f.q,0),'end',INK);
  return o+text(W-20,18,'all in W/m²','end',MUTED)+bar(W,222,'Mean on the ground',(f.T+60)/120,f.T<0?BLUE:WARM,num(f.T,0)+' °C')+line(20+(W-40)*.5,216,20+(W-40)*.5,236,INK,2)+text(20+(W-40)*.5,254,'0 °C','middle',MUTED)+rail(0,100,W).draw(302,'Heat rays that the air holds',num(s.e,0)+'%','','')+rail(5,80,W).draw(352,'Sunlight thrown back',num(s.r,0)+'%','','')},
 grips(s,W){return [grip('e',rail(0,100,W).at(s.e),302,'Air holds',num(s.e,0)+'%'),grip('r',rail(5,80,W).at(s.r),352,'Thrown back',num(s.r,0)+'%')]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(Math.round(rail(0,100,W).of(x)),0,100)}:{...s,r:clamp(Math.round(rail(5,80,W).of(x)),5,80)}},
 says(s){const f=this.facts(s);return s.e<10?'Without water vapour and CO₂, all heat rays leave at once. The ground would have about −18 °C.':f.T<0&&s.r>40?'Ice throws back sunlight, so it gets colder, so there is more ice.':'The air lets sunlight in but takes up heat rays. It sends half of them back down. One layer of air is a very simple model, but it gives about the right 15 °C.'},
 goals:[{text:'Take all these gases out of the air.',done:s=>s.e===0},{text:'Get 2 to 4 K more than today by the air alone.',done(s){const d=earthLab.facts(s).T-earthLab.facts({e:78,r:30}).T;return s.r===30&&d>=2&&d<=4}}],
};

const netLab={
 title:'Three resistances in a row',hint:'Change the inner pipe and the size of the outer one.',height:()=>380,start:{e:50,k:15},demo:u=>({e:snap(mix(5,95,wave(u)),5),k:15}),
 // pipe in pipe, 800 K and 300 K, outer eps 0.3; per m² of the inner pipe
 facts:({e,k})=>{const E=e/100,r=k/10,a=1/E-1,b=1,c=(1/.3-1)/r,q=S*(800**4-300**4)/(a+b+c);return {a,b,c,R:a+b+c,q,r}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=84,ro=68,ri=Math.max(5,ro/f.r);let o=ring(cx,cy,ro,BLUE,.12,5,BLUE)+ring(cx,cy,ri,WARM,.85,1.5+3*(1-s.e/100));if(ro-ri>14)for(let i=0;i<8;i++){const t=i*Math.PI/4+.2;o+=arrow(cx+(ri+3)*Math.cos(t),cy+(ri+3)*Math.sin(t),cx+(ro-5)*Math.cos(t),cy+(ro-5)*Math.sin(t),WARM,1.2+f.q/14000*2)}o+=text(20,26,'800 K','start',WARM)+text(W-20,26,'300 K','end',BLUE);
  const x0=20,w=W-40;let x=x0;for(const [v,c,t] of [[f.a,WARM,'inner skin'],[f.b,MUTED,'view'],[f.c,BLUE,'outer skin']]){const l=w*v/f.R;o+=rect(x,190,l,20,c,.75);if(l>66)o+=text(x+l/2,183,t,'middle',INK);x+=l}
  return o+text(20,230,`${num(f.a,2)} + ${num(f.b,0)} + ${num(f.c,2)} = ${num(f.R,2)}`,'start',INK)+bar(W,266,'Heat, for each m² inside',f.q/23000,WARM,num(f.q/1000,1)+' kW')+rail(5,100,W).draw(318,'ε of the inner pipe',num(s.e/100,2),'','')+rail(11,120,W).draw(368,'Outer pipe is larger by',num(f.r,1)+' ×','','')},
 grips(s,W){return [grip('e',rail(5,100,W).at(s.e),318,'ε inside',num(s.e/100,2)),grip('k',rail(11,120,W).at(s.k),368,'Ratio',num(s.k/10,1))]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(snap(rail(5,100,W).of(x),5),5,100)}:{...s,k:clamp(Math.round(rail(11,120,W).of(x)),11,120)}},
 says(s){const f=this.facts(s);return f.c<.3?'In a large room, the ε of the walls hardly counts: Q = ε₁·A₁·σ(T₁⁴ − T₂⁴) is enough.':f.a>f.b+f.c?'The shiny inner pipe is the main brake.':'Each grey skin has the resistance (1 − ε)/(ε·A), and the way between them 1/(A₁F₁₂). All three carry the same heat.'},
 goals:[{text:'Let the inner skin hold more than 80% of the resistance.',done(s){const f=netLab.facts(s);return f.a/f.R>.8}},{text:'Make the outer skin unimportant (below 10%) with ε 0.5 inside.',done(s){const f=netLab.facts(s);return s.e===50&&f.c/f.R<.1}}],
};

const flaskLab={
 title:'What makes a thermos work?',hint:'Silver the walls. Then make the stopper better.',height:()=>380,start:{e:85,p:10},demo:u=>({e:snap(mix(85,2,wave(u)),1),p:10}),
 // 1 litre at 95 °C, room 20 °C, 0.09 m², vacuum; stopper p/10 W at the start
 facts:({e,p})=>{const E=e/100,G=.09/(2/E-1),pw=p/10/75,Q=T=>G*S*((T+273)**4-293**4)+pw*(T-20);let t=0;for(let T=95;T>60;T-=.5)t+=4186*.5/Q(T-.25);return {rad:G*S*(368**4-293**4),stop:p/10,h:t/3600}},
 draw(s,W){const f=this.facts(s),cx=W/2,y=30;let o=free(rect(cx-26,y+22,52,104,WARM,.55))+rect(cx-30,y+18,60,112,INK,0)+rect(cx-44,y+8,88,136,INK,0);o+=line(cx-30,y+18,cx-30,y+130,s.e<20?MUTED:INK,s.e<20?5:2.5)+line(cx+30,y+18,cx+30,y+130,s.e<20?MUTED:INK,s.e<20?5:2.5)+rect(cx-22,y-6,44,24,'#b08a50',.85);const a=clamp(f.rad/40,.03,1);for(const q of [.35,.6,.85])for(const d of [-1,1])o+=arrow(cx+d*46,y+130*q,cx+d*(52+52*a),y+130*q,WARM,1.2+4*a);o+=arrow(cx,y-8,cx,y-8-3-14*Math.min(1,s.p/30),WARM,1.4+s.p/12)+text(20,y+6,'empty gap','start',BLUE)+line(84,y+10,cx-38,y+40,BLUE,1);
  return o+bar(W,212,'Rays through the gap',f.rad/40,WARM,num(f.rad,f.rad<3?2:0)+' W')+bar(W,256,'Still above 60 °C after',f.h/30,INK,num(f.h,f.h<10?1:0)+' h')+rail(1,90,W).draw(316,'Emissivity of the walls',num(s.e/100,2),'','')+rail(2,40,W).draw(366,'Loss of neck and stopper',num(f.stop,1)+' W','','')},
 grips(s,W){return [grip('e',rail(1,90,W).at(s.e),316,'Emissivity',num(s.e/100,2)),grip('p',rail(2,40,W).at(s.p),366,'Stopper',num(s.p/10,1)+' W')]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(Math.round(rail(1,90,W).of(x)),1,90)}:{...s,p:clamp(snap(rail(2,40,W).of(x),2),2,40)}},
 says(s){const f=this.facts(s);return f.rad<f.stop?'Now the stopper loses more than the whole silvered wall. Better silver would bring little.':'The gap is empty, so neither conduction nor moving air can cross it. Only the rays are left, and silver holds them back.'},
 goals:[{text:'Let the stopper be the larger loss.',done(s){const f=flaskLab.facts(s);return f.stop>f.rad}},{text:'Keep the tea above 60 °C for a day.',done(s){return flaskLab.facts(s).h>=24}}],
};

export const rayLabs={'ray-colour':colourLab,'ray-fire':fireLab,'ray-pipes':pipesLab,'ray-strings':stringLab,'ray-shield':shieldLab,'ray-sun':sunLab,'ray-hole':holeLab,'ray-probe':probeLab,'ray-sky':skyLab,'ray-earth':earthLab,'ray-net':netLab,'ray-flask':flaskLab};
