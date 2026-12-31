// Figures to play with for bars that are pulled, pressed or warmed. Forces in kN, stresses in MPa, movements in mm.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,scaleX,glow,chart,tag,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {hatch} from './twist.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const roof=(x0,x1,y)=>line(x0,y,x1,y,INK,4)+Array.from({length:Math.floor((x1-x0)/13)},(_,i)=>line(x0+6+i*13,y,x0+14+i*13,y-9,MUTED,1.3)).join('');

const METALS=[['Steel',200],['Aluminium',70]];
const pullLab={
 title:'Pull a rod',hint:'Drag the arrow to change the force. Drag the upper edge to change the thickness.',height:()=>300,start:{m:0,F:30,d:16},presets:METALS.map(([l],i)=>[l,{m:i}]),
 demo:u=>({m:0,F:snap(60*wave(u),1),d:16}),
 facts({m,F,d}){const A=PI*d*d/4;return {A,s:F*1e3/A,x:F*2e3/(METALS[m][1]*A)}},
 geo:W=>({x0:30,x1:W-140,y:94,k:.85}),
 draw(s,W){
  const f=this.facts(s),g=this.geo(W),e=g.x1+Math.min(f.x*7,56),R=s.d*1.3;return hatch(g.x0,g.y,56)+rect(g.x0,g.y-R,e-g.x0,2*R,s.m?WARM:BLUE,.14)+line(g.x1,g.y-50,g.x1,g.y+50,MUTED,1.3,dash)+(s.F>2?arrow(e,g.y,e+14+s.F*.9,g.y,WARM,4):'')
   +text(mix(g.x0,g.x1,.5),g.y+5,`${METALS[s.m][0]}, 2 m`,'middle',MUTED)+text(g.x1,30,'Stretch drawn larger','middle',MUTED)+text(W-10,g.y-20,num(s.F,0)+' kN','end',WARM)+bar(W,206,'Stress F/A',f.s/400,WARM,num(f.s,0)+' MPa')+bar(W,258,'Stretch FL/(EA)',f.x/8,BLUE,num(f.x,2)+' mm');
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s);return [grip('F',g.x1+Math.min(f.x*7,56)+14+s.F*.9,g.y,'Force',num(s.F,0)+' kN'),grip('d',mix(g.x0,g.x1,.3),g.y-s.d*1.3,'Thickness',num(s.d)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='d')return {...s,d:clamp(snap((g.y-y)/1.3,.5),10,34)};let F=0;while(F<60&&this.grips({...s,F:F+1},W)[0].x<=x+.4)F++;return {...s,F}},
 says(s){const f=this.facts(s);return `A = ${num(f.A,0)} mm². The stress is ${num(f.s,0)} MPa, and the rod gets ${num(f.x,2)} mm longer.${f.s>250?' A soft steel would already yield here.':''} The stress does not ask for the material, but the stretch does.`},
 goals:[{text:'Keep the steel and 30 kN. Halve the stretch.',done:s=>s.m===0&&s.F===30&&pullLab.facts(s).x<=.75},{text:'Make an aluminium rod as stiff as the steel rod of 16 mm.',done:s=>s.m===1&&Math.abs(s.d-16*Math.sqrt(200/70))<=.5}],
};

const heatLab={
 title:'Warm a rod between two walls',hint:'Drag the point to change the temperature. Drag the right wall to change the gap.',height:()=>390,start:{T:20,g:.8},demo:u=>({T:snap(mix(-20,100,wave(u)),1),g:.8}),
 facts({T,g}){const free=.024*T,push=Math.max(0,free-g);return {free,push,s:push/2000*200000}},
 geo:W=>({X:T=>PAD+(T+40)/140*(W-2*PAD),Y:s=>330-s*.62,x0:34,x1:W-120,k:30}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),e=g.x1+Math.min(f.free,s.g)*g.k,w=g.x1+s.g*g.k,hot=clamp(s.T/100,0,1);let o=hatch(g.x0,76,44)+hatch(w,76,44,false)+rect(g.x0,58,e-g.x0,36,WARM,.08+.4*hot)+text((g.x0+g.x1)/2,81,'Steel, 2 m','middle',INK)+text(g.x1-6,26,'Gap and expansion drawn larger','middle',MUTED);
  if(f.push>.01)o+=arrow(w+6+f.s*.15,76,w+2,76,WARM,4);
  const at=T=>[g.X(T),g.Y(this.facts({...s,T}).s)];o+=line(PAD,330,W-PAD,330,MUTED,1.2)+line(g.X(0),334,g.X(0),176,MUTED,1.2)+pathOf([at(-40),at(clamp(s.g/.024,-40,100)),at(100)],BLUE,2.6)+text(PAD,166,'Pressing stress','start',MUTED)+text(W-PAD,372,'Change of temperature','end',MUTED);
  for(const T of [-40,0,50,100])o+=text(g.X(T),350,num(T,0)+'°','middle',MUTED);return o+tag(g.X(s.T)-(s.T>50?54:-54),g.Y(f.s)-12,num(f.s,0)+' MPa',BLUE,W);
 },
 grips(s,W){const g=this.geo(W);return [grip('T',g.X(s.T),g.Y(this.facts(s).s),'Change of temperature',num(s.T,0)+' °C'),grip('g',g.x1+s.g*g.k,46,'Gap',num(s.g)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='T'?{...s,T:clamp(snap((x-PAD)/(W-2*PAD)*140-40,1),-40,100)}:{...s,g:clamp(snap((x-g.x1)/g.k,.1),0,2.5)}},
 says(s){const f=this.facts(s);return `The rod wants to grow by αLΔT = ${num(f.free,2)} mm. ${f.push<.005?'It has room, so there is no stress.':`The gap takes ${num(s.g)} mm. The wall blocks ${num(f.push,2)} mm, which gives ${num(f.s,0)} MPa.`}`},
 goals:[{text:'Close the gap and find the change of temperature that gives 120 MPa.',done:s=>s.g===0&&s.T===50},{text:'Warm it up by 100 °C without any stress.',done:s=>s.T>=99&&s.g>=2.4}],
};

const stepsLab={
 title:'Follow the force through a stepped bar',hint:'Drag the two arrows to the left or right.',height:()=>430,start:{a:20,b:20},demo:u=>({a:snap(60*Math.cos(2*PI*u),2),b:20}),
 facts({a,b}){const u1=(a+b)/120,u2=b/60;return {N1:a+b,N2:b,u1,end:u1+u2,s1:(a+b)/.3,s2:b/.15}},
 draw(s,W){
  const f=this.facts(s),[X]=scaleX(1.2,W),y=66,m=X(.5),e=X(1),A=chart([[0,f.N1],[.5,f.N1],[.5,f.N2],[1,f.N2]],X,W,214,46,120,WARM,'N','Force inside, in kN',{gap:18}),B=chart([[0,0],[.5,f.u1],[1,f.end]],X,W,360,46,2,BLUE,'u','Movement in mm',{gap:18});
  let o=hatch(X(0),y,40)+rect(X(0),y-26,m-X(0),52,BLUE,.14)+rect(m,y-14,e-m,28,BLUE,.14)+text((X(0)+m)/2,y+5,'300 mm²','middle',MUTED)+text((m+e)/2,y+5,'150 mm²','middle',MUTED);
  for(const [x,v,yy] of [[m,s.a,y-36],[e,s.b,y+34]])o+=line(x,y,x,yy,MUTED,1.3,dash)+(Math.abs(v)>1?arrow(x,yy,x+v*.62,yy,WARM,4):'')+text(x-(v>=0?7:-7),yy+(yy<y?-6:16),num(v,0)+' kN',v>=0?'end':'start',WARM);
  return o+A.svg+B.svg+tag(X(.25),A.Y(f.N1)+(f.N1<0?22:-8),num(f.N1,0),WARM,W)+tag(X(.77),A.Y(f.N2)+(f.N2<0?22:-8),num(f.N2,0),WARM,W)+glow(e,B.Y(f.end),BLUE)+tag(e,B.Y(f.end)+(f.end<0?24:-13),num(f.end,2),BLUE,W);
 },
 grips(s,W){const [X]=scaleX(1.2,W);return [grip('a',X(.5)+s.a*.62,30,'Force at the step',num(s.a,0)+' kN'),grip('b',X(1)+s.b*.62,100,'Force at the end',num(s.b,0)+' kN')]},
 move(s,id,x,y,W){const [X]=scaleX(1.2,W);return id==='a'?{...s,a:clamp(snap((x-X(.5))/.62,2),-80,60)}:{...s,b:clamp(snap((x-X(1))/.62,2),-60,60)}},
 says(s){const f=this.facts(s),k=v=>v<0?'pressed':v>0?'pulled':'free of force';return `Cut each part and add the forces on its right. The thick part is ${k(f.N1)} (${num(Math.abs(f.s1),0)} MPa), the thin part is ${k(f.N2)} (${num(Math.abs(f.s2),0)} MPa). Each is 0.5 m of steel. The movements add up to ${num(f.end,2)} mm.`},
 goals:[{text:'Take all force out of the thick part, with a pull at the end.',done:s=>s.b>0&&s.a===-s.b},{text:'Keep the end in its place, although both parts carry force.',done(s){return s.b!==0&&Math.abs(stepsLab.facts(s).end)<.006}}],
};

const wallsLab={
 title:'Push against a wall with a gap',hint:'Drag the force along the bar. Drag the right wall to open a gap.',height:()=>400,start:{x:.6,g:0},demo:u=>({x:snap(mix(.1,.9,wave(u)),.02),g:.2}),
 facts({x,g}){const B=60*Math.max(0,x-g);return {A:60-B,B,move:(60-B)*x/60}},
 geo(W){return {x0:40,x1:W-90}},
 draw(s,W){
  const f=this.facts(s),{x0,x1}=this.geo(W),X=v=>mix(x0,x1,v),y=76,k=34,w=x1+s.g*k,tip=x1+Math.min(s.x,s.g)*k,C=chart([[0,f.A],[s.x,f.A],[s.x,-f.B],[1,-f.B]],X,W,230,46,60,WARM,'N','Force inside, in kN',{gap:18});
  return hatch(x0,y,44)+hatch(w,y,44,false)+rect(x0,y-22,tip-x0,44,BLUE,.14)+line(X(s.x),y-22,X(s.x),y+22,INK,1.6)+arrow(X(s.x)-6,y,X(s.x)+44,y,WARM,5)+text(X(s.x)+8,y-32,'60 kN','middle',WARM)+text(W-8,y+66,'Gap drawn larger','end',MUTED)
   +C.svg+tag(X(s.x/2),C.Y(f.A)-9,num(f.A,0),WARM,W)+tag(X((1+s.x)/2),C.Y(-f.B)+23,num(f.B,0),WARM,W)+bar(W,320,'Left wall holds',f.A/60,WARM,num(f.A,0)+' kN')+bar(W,370,'Right wall holds',f.B/60,BLUE,num(f.B,0)+' kN');
 },
 grips(s,W){const {x0,x1}=this.geo(W);return [grip('x',mix(x0,x1,s.x),76,'Place of the force',num(s.x,2)+' m'),grip('g',x1+s.g*34,44,'Gap at the right wall',num(s.g,2)+' mm')]},
 move(s,id,x,y,W){const {x0,x1}=this.geo(W);return id==='x'?{...s,x:clamp(snap((x-x0)/(x1-x0),.02),.06,.94)}:{...s,g:clamp(snap((x-x1)/34,.05),0,1)}},
 says(s){const f=this.facts(s);return `60 kN would stretch the whole bar of 1 m by 1 mm. Without the right wall, its end moves by ${num(s.x,2)} mm. ${f.B<.01?`The gap is ${num(s.g,2)} mm, so the bar does not touch the wall. The left wall holds everything.`:`The wall blocks ${num(s.x-s.g,2)} mm of this and needs ${num(f.B,0)} kN for it.`}`},
 goals:[{text:'With a gap, let both walls hold 30 kN.',done(s){return s.g>0&&Math.abs(wallsLab.facts(s).B-30)<.6}},{text:'Choose the gap so that the bar just touches the right wall.',done:s=>s.g>0&&Math.abs(s.x-s.g)<.011}],
};

const tiltLab={
 title:'Keep the beam level',hint:'Drag the load along the beam. Drag the right rod sideways to make it thicker.',height:()=>390,start:{x:.5,r:2},demo:u=>({x:snap(mix(.05,.95,wave(u)),.01),r:2}),
 facts({x,r}){return {A:40*(1-x),B:40*x,a:1-x,b:x/r}},
 draw(s,W){
  const f=this.facts(s),x0=64,x1=W-64,y=130,k=52,ya=y+f.a*k,yb=y+f.b*k,px=mix(x0,x1,s.x),py=mix(ya,yb,s.x),w=7*Math.sqrt(s.r);let o=roof(24,W-24,30)+rect(x0-3.5,30,7,ya-30,BLUE,.35)+rect(x1-w/2,30,w,yb-30,BLUE,.35);
  o+=line(x0,y,x1,y,MUTED,1.3,dash)+`<path d="M${n(x0-24)} ${n(ya-24*(yb-ya)/(x1-x0))}L${n(x1+24)} ${n(yb+24*(yb-ya)/(x1-x0))}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`+arrow(px,py+6,px,py+54,WARM,4)+text(px,py+72,'40 kN','middle',WARM);
  return o+text(x0+12,90,`k = 1`,'start',MUTED)+text(x1-18,90,`k = ${num(s.r,2)}`,'end',MUTED)+bar(W,308,'Left rod',f.A/40,WARM,`${num(f.A,1)} kN, sinks ${num(f.a,2)} mm`)+bar(W,360,'Right rod',f.B/40,BLUE,`${num(f.B,1)} kN, sinks ${num(f.b,2)} mm`);
 },
 grips(s,W){const f=this.facts(s),k=52;return [grip('x',mix(64,W-64,s.x),130+mix(f.a,f.b,s.x)*k,'Place of the load',num(s.x,2)+' of the span'),grip('r',W-64+10*s.r,56,'Stiffness of the right rod',num(s.r,2)+' times the left one')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap((x-64)/(W-128),.01),0,1)}:{...s,r:clamp(snap((x-W+64)/10,.25),.25,4)}},
 says(s){const f=this.facts(s);return `The balance alone gives the forces: ${num(f.A,1)} and ${num(f.B,1)} kN. The stiffness then decides how far each side sinks. ${Math.abs(f.a-f.b)<.02?'Both sink by the same amount, so the beam is level: the load sits closer to the stiffer rod.':`The ${f.a>f.b?'left':'right'} side sinks more.`}`},
 goals:[{text:'With a right rod at least twice as stiff, find the place where the beam stays level.',done(s){const f=tiltLab.facts(s);return s.r>=2&&Math.abs(f.a-f.b)<.02}},{text:'Load in the middle: make the right side sink twice as far as the left one.',done(s){const f=tiltLab.facts(s);return Math.abs(s.x-.5)<.006&&Math.abs(f.b-2*f.a)<.03}}],
};

const dropLab={
 title:'Drop a weight on a rod',hint:'Drag the weight up and down. Drag the flange to change the length of the rod.',height:()=>420,start:{h:50,L:1.5},demo:u=>({h:snap(100*wave(u),1),L:1.5}),
 facts({h,L}){const st=.005*L,f=1+Math.sqrt(1+2*h/st);return {st,f,x:st*f}},
 y:s=>40+110+s.L*48,
 draw(s,W){
  const f=this.facts(s),c=W*.3,yb=this.y(s),yw=yb-6-s.h*1,X=h=>W*.56+h/100*(W*.44-26),Y=v=>262-v*.62,p=Array.from({length:41},(_,i)=>{const h=100*(i/40)**2;return [X(h),Y(this.facts({...s,h}).f)]});let o=roof(c-60,c+60,40)+rect(c-4,40,8,yb-40,BLUE,.35)+line(c-30,yb,c+30,yb,INK,6);
  for(const e of [-1,1])o+=rect(e<0?c-34:c+8,yw-26,26,22,WARM,.5);if(s.h>14)o+=arrow(c-48,yw,c-48,yb-6,MUTED,1.5)+text(c-54,(yw+yb)/2,num(s.h,0),'end',MUTED);
  o+=line(X(0),262,W-20,262,MUTED,1.2)+line(X(0),262,X(0),76,MUTED,1.2)+pathOf(p,BLUE,2.4)+glow(X(s.h),Y(f.f),WARM)+text(X(0),58,'Factor','start',MUTED)+text(W-20,281,'Fall in mm','end',MUTED);
  return o+bar(W,342,'Stress if lowered slowly',1/300,INK,'1 MPa')+bar(W,394,'Stress after the fall',f.f/300,WARM,num(f.f,f.f<10?1:0)+' MPa');
 },
 grips(s,W){const c=W*.3,y=this.y(s);return [grip('h',c,y-20-s.h,'Fall',num(s.h,0)+' mm'),grip('L',c+30,y+1,'Length of the rod',num(s.L)+' m')]},
 move(s,id,x,y){return id==='h'?{...s,h:clamp(snap(this.y(s)-20-y,1),0,100)}:{...s,L:clamp(snap((y-150)/48,.1),.5,2.4)}},
 says(s){const f=this.facts(s);return `100 N on 100 mm² of steel. Lowered slowly, the rod stretches by ${num(f.st*1000,1)} µm. After a fall of ${num(s.h,0)} mm, everything is ${num(f.f,f.f<10?1:0)} times larger: 1 + √(1 + 2h/δ). A longer rod is softer and takes the blow better.`},
 goals:[{text:'Put the weight on suddenly, without a fall.',done:s=>s.h===0},{text:'Reach 250 MPa, the yield stress of a soft steel, with only 100 N.',done(s){return dropLab.facts(s).f>=250}},{text:'Keep the fall of 50 mm, but bring the stress below 95 MPa.',done(s){return s.h===50&&dropLab.facts(s).f<95}}],
};

const boltLab={
 title:'A bolt and a tube warm up together',hint:'Drag the end plate to change the temperature. Drag the edge of the tube to change its area.',height:()=>430,start:{T:40,A:600},demo:u=>({T:snap(mix(-50,100,wave(u)),1),A:600}),
 facts({T,A}){const F=7e-6*T/(1/(2e5*300)+1/(1e5*A)),s=F/300,b=-F/A;return {F:F/1e3,s,b,free:[12e-6*T,19e-6*T],e:12e-6*T+s/2e5}},
 geo:W=>({x0:36,x1:W-96,y:96,k:26000}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),e=g.x1+f.e*g.k,h=8+s.A/40,o=[];for(const d of [-1,1])o.push(rect(g.x0,d<0?g.y-16-h:g.y+16,e-g.x0,h,WARM,.3));
  let t=o.join('')+rect(g.x0-10,g.y-9,e-g.x0+20,18,BLUE,.35)+rect(g.x0-8,g.y-52,8,104,MUTED,.5)+rect(e,g.y-52,8,104,MUTED,.5);
  t+=line(g.x1+f.free[0]*g.k,g.y-9,g.x1+f.free[0]*g.k,g.y+66,BLUE,1.6,dash)+line(g.x1+f.free[1]*g.k,g.y-16,g.x1+f.free[1]*g.k,g.y+82,WARM,1.6,dash)+text(W-8,g.y+96,'Dashed: how far each one would go alone','end',MUTED)+text((g.x0+g.x1)/2,g.y+5,'Steel bolt','middle',INK)+text((g.x0+g.x1)/2,30,`Brass tube, ${num(s.A,0)} mm²`,'middle',WARM);
  const m=W/2,B=(y,v,l,c)=>text(16,y-12,l,'start',MUTED)+text(W-16,y-12,`${num(Math.abs(v),0)} MPa, ${v>.5?'pulled':v<-.5?'pressed':'no stress'}`,'end',c)+line(16,y,W-16,y,'var(--line)',9)+line(m,y,m+clamp(v/150,-1,1)*(m-16),y,c,9)+line(m,y-8,m,y+8,INK,1.5);
  return t+B(262,f.s,'Steel bolt',BLUE)+B(318,f.b,'Brass tube',WARM)+text(m,360,`Both forces: ${num(Math.abs(f.F),1)} kN`,'middle',INK)+text(m,396,`${s.T>0?'Warmer':s.T<0?'Colder':'No change:'} ${s.T?'by ':''}${num(Math.abs(s.T),0)} °C`,'middle',MUTED);
 },
 grips(s,W){const g=this.geo(W);return [grip('T',g.x1+this.facts(s).e*g.k+4,g.y-52,'Change of temperature',num(s.T,0)+' °C'),grip('A',mix(g.x0,g.x1,.2),g.y-24-s.A/40,'Area of the tube',num(s.A,0)+' mm²')]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='A')return {...s,A:clamp(snap((g.y-24-y)*40,50),100,1000)};const one=this.facts({...s,T:1}).e*g.k;return {...s,T:clamp(snap((x-4-g.x1)/one,1),-50,100)}},
 says(s){const f=this.facts(s);return `Alone, brass would grow more than steel by 7 × 10⁻⁶ per degree. The plates force one common length, so ${s.T>0?'the bolt is pulled and the tube is pressed':s.T<0?'the bolt is pressed and the tube is pulled':'nothing happens yet'}. The forces are equal, but the stresses are not: ${num(f.s,0)} and ${num(f.b,0)} MPa.`},
 goals:[{text:'Make both stresses equally large.',done:s=>s.A===300&&s.T!==0},{text:'Turn the signs around: press the bolt.',done:s=>s.T<=-20},{text:'Reach 80 MPa in the bolt.',done(s){return boltLab.facts(s).s>=80}}],
};

const fanLab={
 title:'Three rods hold one load',hint:'Drag the joint up or down to change the angle of the outer rods.',height:()=>430,start:{q:60},demo:u=>({q:snap(mix(28,68,wave(u)),1)}),
 facts({q}){const c=Math.cos(q*rad),V=60/(1+2*c**3);return {V,O:V*c*c}},
 draw(s,W){
  const f=this.facts(s),c=W/2,S=Math.min(100,W/2-34),y=40+S/Math.tan(s.q*rad),w=v=>2+v/60*12;let o=roof(c-S-20,c+S+20,40);for(const e of [-1,1])o+=line(c+e*S,40,c,y,WARM,w(f.O));
  return o+line(c,40,c,y,BLUE,w(f.V))+arrow(c,y,c,y+52,INK,4)+text(c+12,y+48,'60 kN','start',INK)+text(c+S+14,64,num(s.q,0)+'°','middle',MUTED)+bar(W,346,'Middle rod',f.V/60,BLUE,num(f.V,1)+' kN')+bar(W,400,'Each outer rod',f.O/60,WARM,num(f.O,1)+' kN');
 },
 grips(s,W){return [grip('q',W/2,40+Math.min(100,W/2-34)/Math.tan(s.q*rad),'Angle of the outer rods',num(s.q,0)+'° to the vertical')]},
 move(s,id,x,y,W){return {q:clamp(snap(Math.atan2(Math.min(100,W/2-34),Math.max(1,y-40))/rad,1),28,70)}},
 says(s){const f=this.facts(s),c=Math.cos(s.q*rad);return `All rods have the same section. If the joint sinks by δ, an outer rod stretches only by δ cos θ, and it is longer. So it carries cos²θ = ${num(c*c,2)} times the force of the middle one, and only the vertical part of this helps. Middle: ${num(f.V,1)} kN, outer: ${num(f.O,1)} kN each.`},
 goals:[{text:'Find the angle at which the middle rod takes one half of the load.',done(s){return Math.abs(fanLab.facts(s).V-30)<.6}},{text:'Make the outer rods nearly useless: the middle one takes at least 90%.',done(s){return fanLab.facts(s).V>=54}}],
};

const clampLab={
 title:'Why do we tighten bolts?',hint:'Drag the point to change the outer pull. Drag the mark on the left to change the preload.',height:()=>450,start:{P:20,F:40},demo:u=>({P:snap(80*wave(u),1),F:40}),
 facts({P,F}){const gap=F-.75*P;return gap>0?{b:F+P/4,p:gap,open:false}:{b:P,p:0,open:P>0}},
 geo:W=>({X:P=>PAD+P/80*(W-2*PAD),Y:F=>282-F*2.5}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),o=s.F/.75;let r=line(PAD,282,W-PAD,282,MUTED,1.2)+line(PAD,282,PAD,62,MUTED,1.2)+line(PAD,282,W-PAD,82,MUTED,1.3,dash)+text(PAD,48,'Force in the bolt, in kN','start',MUTED)+text(W-PAD,318,'Outer pull in kN','end',MUTED);
  for(const v of [0,20,40,60,80])r+=text(g.X(v),299,v,'middle',MUTED);const m=Math.min(80,o);r+=pathOf([[g.X(0),g.Y(s.F)],[g.X(m),g.Y(s.F+m/4)],...(o<80?[[g.X(80),g.Y(80)]]:[])],BLUE,3);if(o<80)r+=line(g.X(o),282,g.X(o),g.Y(o),WARM,1.4,dash)+text(g.X(o)+(o<30?7:-7),274,'plates open',o<30?'start':'end',WARM);
  return r+bar(W,374,'Bolt',f.b/80,BLUE,num(f.b,1)+' kN')+bar(W,426,'Plates pressed with',f.p/80,WARM,num(f.p,1)+' kN');
 },
 grips(s,W){const g=this.geo(W);return [grip('P',g.X(s.P),g.Y(this.facts(s).b),'Outer pull',num(s.P,0)+' kN'),grip('F',PAD-14,g.Y(s.F),'Preload',num(s.F,0)+' kN')]},
 move(s,id,x,y,W){return id==='P'?{...s,P:clamp(snap((x-PAD)/(W-2*PAD)*80,1),0,80)}:{...s,F:clamp(snap((282-y)/2.5,1),0,70)}},
 says(s){const f=this.facts(s);return `The plates are three times as stiff as the bolt. ${f.open?`They are open now, so the bolt carries the whole ${num(s.P,0)} kN.`:`So the bolt feels only a quarter of the outer pull: ${num(s.F,0)} + ${num(s.P,0)}/4 = ${num(f.b,1)} kN. The plates lose the other three quarters.`} The dashed line is a bolt without preload.`},
 goals:[{text:'Pull until the plates open.',done(s){return clampLab.facts(s).open&&s.F>=20}},{text:'Choose a preload that keeps the plates closed at 60 kN.',done(s){return s.P>=60&&!clampLab.facts(s).open}},{text:'Leave the bolt loose. How much of the pull does it feel now?',done:s=>s.F===0&&s.P>=20}],
};

const limitLab={
 title:'Load three rods beyond yield',hint:'Drag the point along the curve. Then take the load away.',height:()=>450,start:{x:.6,off:false},presets:[['Under load',{off:false}],['Load taken away',{off:true}]],demo:u=>({x:snap(6*wave(u),.05),off:false}),
 // Each rod yields at 30 kN. The outer ones stand at 60° to the vertical. The middle one yields at a sink of 1.
 facts({x,off}){const V=30*Math.min(1,x),O=30*Math.min(1,x/4),P=V+O;return off?{V:V-P/1.25,O:O-P/5,P,rest:x-P/37.5}:{V,O,P,rest:x}},
 geo:W=>({X:x=>PAD+x/6*(W-2*PAD),Y:P=>300-P*2.05}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),c=W-Math.min(86,W*.24),y=84,col=v=>v<-.3?BLUE:WARM,w=v=>2+Math.abs(v)/30*7;let o=roof(c-66,c+66,42);for(const e of [-1,1])o+=line(c+e*62,42,c,y,col(f.O),w(f.O));o+=line(c,42,c,y,col(f.V),w(f.V))+(s.off?'':arrow(c,y,c,y+34,INK,3));
  o+=line(PAD,300,W-PAD,300,MUTED,1.2)+line(PAD,300,PAD,150,MUTED,1.2)+text(PAD,136,'Load in kN','start',MUTED)+text(W-PAD,322,'Sinking of the joint','end',MUTED)+line(PAD,g.Y(60),W-PAD,g.Y(60),WARM,1.3,dash)+text(PAD+6,g.Y(60)-7,'60: all three yield','start',WARM)+pathOf([[0,0],[1,37.5],[4,60],[6,60]].map(p=>[g.X(p[0]),g.Y(p[1])]),INK,2.6);
  if(s.off)o+=line(g.X(s.x),g.Y(f.P),g.X(f.rest),300,BLUE,2.4)+glow(g.X(f.rest),300,BLUE);
  return o+bar(W,370,'Middle rod',Math.abs(f.V)/30,col(f.V),`${num(Math.abs(f.V),1)} kN, ${f.V<-.05?'pressed':'pulled'}`)+bar(W,424,'Each outer rod',Math.abs(f.O)/30,col(f.O),`${num(Math.abs(f.O),1)} kN, ${f.O<-.05?'pressed':'pulled'}`);
 },
 grips(s,W){const g=this.geo(W);return [grip('x',g.X(s.x),g.Y(this.facts(s).P),'Sinking of the joint',num(s.x,2)+' times first yield')]},
 move(s,id,x,y,W){return {...s,x:clamp(snap((x-PAD)/(W-2*PAD)*6,.05),.05,6)}},
 says(s){const f=this.facts(s);if(s.off)return s.x<=1?'Nothing yielded, so all rods are free again.':`The middle rod is now too long for its place. The outer rods pull it short again. The forces hold each other in balance without any load: ${num(f.V,1)} + 2 × ${num(f.O,1)} × cos 60° = 0.`;
  return s.x<1?'All rods are elastic. The middle one carries four times as much as an outer one.':s.x<4?`The middle rod yields and stays at 30 kN. The outer ones take each new kilonewton, so the curve is flatter. Load: ${num(f.P,1)} kN.`:'All three rods yield. The load cannot grow any more.'},
 goals:[{text:'Find the load at which the first rod yields.',done:s=>!s.off&&Math.abs(s.x-1)<.03},{text:'Reach the largest load. How much is it above first yield?',done:s=>!s.off&&s.x>=4},{text:'Go there and take the load away. Which rod is pressed now?',done:s=>s.off&&s.x>=3}],
};

const pillarLab={
 title:'A tower with the same stress everywhere',hint:'Drag the foot to make the tower wider or narrower.',height:()=>370,start:{b:2.4},demo:u=>({b:snap(mix(.7,3,wave(u)),.05)}),
 // Height 40 m, 25 kN/m³, 2 MPa under the load at the top. The area grows evenly in the logarithm from 1 to b.
 at({b},x){const k=Math.log(b)/40,A=Math.exp(k*x);return (2+.025*(Math.abs(k)<1e-9?x:(A-1)/k))/A},
 draw(s,W){
  const c=W*.27,y0=74,h=236,w=x=>26*Math.exp(Math.log(s.b)*x/40),L=[],R=[],p=[],X=v=>W*.54+v/3.4*(W*.46-22);for(let i=0;i<=30;i++){const x=40*i/30,y=y0+h*i/30;L.push([c-w(x),y]);R.push([c+w(x),y]);p.push([X(this.at(s,x)),y])}
  let o=area([...L,...R.reverse()],BLUE,.14,INK)+line(8,y0+h,W*.52,y0+h,MUTED,2);for(const d of [-16,0,16])o+=arrow(c+d,y0-32,c+d,y0-3,WARM,3);
  return o+line(X(0),y0,X(0),y0+h,MUTED,1.2)+line(X(2),y0,X(2),y0+h,MUTED,1.3,dash)+pathOf(p,WARM,3)+text(X(0),y0-14,'Stress at each height','start',MUTED)+tag(X(this.at(s,40)),y0+h+22,num(this.at(s,40),2)+' MPa',WARM,W)+text(c,350,`Foot: ${num(s.b,2)} times the area`,'middle',INK);
 },
 grips(s,W){return [grip('b',W*.27+26*s.b,310,'Area of the foot',num(s.b,2)+' times the top')]},
 move(s,id,x,y,W){return {b:clamp(snap((x-W*.27)/26,.05),.6,3)}},
 says(s){const v=this.at(s,40);return `The tower is 40 m high and carries its own weight. At the top, the stress is 2 MPa, at the foot ${num(v,2)} MPa. ${Math.abs(v-2)<.04?'Each layer has just enough new area for the weight above it: A = A₀·e^(γx/σ).':v<2?'The foot has more material than it needs.':'The foot carries more than the top.'}`},
 goals:[{text:'Find the shape with the same stress at every height.',done(s){return Math.abs(pillarLab.at(s,40)-2)<.04}},{text:'Build a straight tower. How much more does the foot carry?',done:s=>s.b===1}],
};
export const rodLabs={'rod-pull':pullLab,'rod-heat':heatLab,'rod-steps':stepsLab,'rod-walls':wallsLab,'rod-tilt':tiltLab,'rod-drop':dropLab,'rod-bolt':boltLab,'rod-fan':fanLab,'rod-clamp':clampLab,'rod-limit':limitLab,'rod-pillar':pillarLab};
