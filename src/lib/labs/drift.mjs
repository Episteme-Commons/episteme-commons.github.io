// Figures to play with for the motion of fluids: views, lines, material rate, small squares, vortices, frames, measuring and mixing.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI;
const frac=v=>v-Math.floor(v),rnd=(i,k)=>frac(Math.sin(i*12.9898+k*78.233)*43758.5);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;

const watchLab={
 title:'Ride with the drop or stay with the sensor',hint:'Drag the drop through the channel. Then move the sensor.',height:()=>350,start:{d:.1,p:.6},demo:u=>({d:snap(mix(0,1,wave(u)),.02),p:.6}),
 // Speed grows evenly from 2 to 10 m/s over 1 m
 facts:({d,p})=>({vd:2+8*d,vp:2+8*p,a:(2+8*d)*8}),
 draw(s,W){const f=this.facts(s),X=v=>26+v*(W-60),h=v=>52*2/(2+8*v)+3,y=92,up=range(0,1,40).map(v=>[X(v),y-h(v)]),lo=range(0,1,40).map(v=>[X(v),y+h(v)]).reverse();let o=area([...up,...lo],BLUE,.2,'none')+pathOf(up,INK,4)+pathOf(lo,INK,4);for(const v of [.02,.25,.5,.75])o+=arrow(X(v),y,X(v)+(2+8*v)*3.6,y,BLUE,1.8);o+=line(X(s.p),20,X(s.p),y-h(s.p),MUTED,2);
  const g=axes(W,300,110,0,1,0,12,[],[4,8,12],'place','speed in m/s');return o+dot(X(s.p),y-h(s.p)+4,WARM,4)+g.svg+line(g.X(0),g.Y(2),g.X(1),g.Y(10),MUTED,2)+line(g.X(0),g.Y(f.vp),g.X(1),g.Y(f.vp),WARM,1.6,dash)+dot(g.X(s.d),g.Y(f.vd),BLUE)+text(g.X(1),g.Y(f.vp)+(f.vp>6?18:-8),`sensor ${num(f.vp,1)}, always`,'end',WARM)+text(g.X(0)+10,206,`drop ${num(f.vd,1)}`,'start',BLUE)},
 grips(s,W){const X=v=>26+v*(W-60);return [grip('d',X(s.d),92,'Drop',num(this.facts(s).vd,1)+' m/s'),grip('p',X(s.p),24,'Sensor',num(this.facts(s).vp,1)+' m/s')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap((x-26)/(W-60),.02),0,1)}},
 says(s){const f=this.facts(s);return `The sensor stays and always reads ${num(f.vp,1)} m/s: the flow is steady. The drop moves on and gets faster: ${num(f.vd,1)} m/s now, with an acceleration of ${num(f.a,0)} m/s². ${Math.abs(s.d-s.p)<.03?'When the drop passes the sensor, both agree.':''}`},
 goals:[{text:'Bring the drop to twice its speed at the inlet.',done(s){return Math.abs(watchLab.facts(s).vd-4)<.1}},{text:'Let drop and sensor agree at 8 m/s or more.',done(s){return Math.abs(s.d-s.p)<.015&&s.d>=.75}}],
};

const smokeLab={
 title:'Three lines in a turning wind',hint:'Let the time run. Then change how fast the wind turns.',height:()=>380,start:{t:3,k:.6},demo:u=>({t:snap(mix(.2,4,wave(u)),.1),k:.6}),
 facts:({t,k})=>({x:2*t,y:k*t*t/2,a:Math.atan(k*t/2)*D}),
 draw(s,W){const X=v=>24+v*(W-60)/8,Y=v=>206-v*(W-60)/8*Math.min(1,680/W/2),P=range(0,s.t,30),f=this.facts(s),m=Math.tan(f.a/D);let o=line(X(0),Y(0),X(8.2),Y(0),MUTED,1);
  o+=pathOf(P.map(q=>[X(2*q),Y(s.k*q*q/2)]),BLUE,3)+pathOf(P.map(q=>[X(2*(s.t-q)),Y(s.k*(s.t*s.t-q*q)/2)]),MUTED,9)+line(X(0),Y(0),X(Math.min(8,5.6/Math.max(.01,m))),Y(Math.min(8,5.6/Math.max(.01,m))*m),WARM,2,dash)+dot(X(f.x),Y(f.y),BLUE)+rect(X(0)-7,Y(0),14,14,INK,.7);return o+text(W-14,34,'way of one particle','end',BLUE)+text(W-14,54,'smoke now','end',MUTED)+text(W-14,74,'wind now','end',WARM)+rail(.2,4,W).draw(270,'Time',num(s.t,1)+' s','0.2','4 s')+rail(0,1,W).draw(342,'The wind turns by',num(s.k,1)+' m/s each second','0','1')},
 grips(s,W){return [grip('t',rail(.2,4,W).at(s.t),270,'Time',num(s.t,1)+' s'),grip('k',rail(0,1,W).at(s.k),342,'Turning',num(s.k,1))]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(.2,4,W).of(x),.1),.2,4)}:{...s,k:clamp(snap(rail(0,1,W).of(x),.1),0,1)}},
 says(s){const f=this.facts(s);return s.k===0?'The wind is steady. All three lines are the same.':`The first particle is ${num(f.x,1)} m away and ${num(f.y,1)} m up. Its way bends up, but the smoke bends down. The dashed line shows the wind at this moment: ${num(f.a,0)}°. If you read the wind from the smoke, you are wrong.`},
 goals:[{text:'Make all three lines the same.',done:s=>s.k===0},{text:'Bring the present wind to 45°.',done(s){return Math.abs(smokeLab.facts(s).a-45)<2}}],
};

const boatLab={
 title:'A thermometer on a boat',hint:'The river gets warmer downstream, and the sun heats it. Drag the speed of the boat.',height:()=>330,start:{v:0,g:.5},demo:u=>({v:snap(mix(-3,5,wave(u)),.25),g:.5}),
 // Water moves with 2 m/s. Heating at a fixed place: 0.9 °C per hour. Gradient in °C per km
 facts:({v,g})=>({local:.9,move:v*3.6*g,all:.9+v*3.6*g}),
 draw(s,W){const f=this.facts(s),y=80,z=W/2,k=(W/2-30)/13;let o='';for(let i=0;i<12;i++)o+=rect(16+i*(W-32)/12,y,(W-32)/12+.5,34,WARM,.05+.055*i*s.g/1).replace(/stroke="[^"]*"/,'stroke="none"');o+=arrow(30,y+17,30+44,y+17,BLUE,3)+text(80,y+22,'2 m/s','start',BLUE);const x=z+s.v*6;o+=area([[x-26,y-10],[x+26,y-10],[x+18,y+4],[x-18,y+4]],INK,.8)+line(x,y-10,x,y-40,WARM,4)+dot(x,y-10,WARM,4);if(Math.abs(s.v)>.1)o+=arrow(x+Math.sign(s.v)*30,y-4,x+Math.sign(s.v)*(34+7*Math.abs(s.v)),y-4,INK,3);
  return o+line(z,150,z,176,INK,1.4)+rect(Math.min(z,z+k*f.all),154,Math.abs(k*f.all),18,f.all>=0?WARM:BLUE,.8)+text(20,196,`the thermometer rises by ${num(f.all,1)} °C per hour`,'start',f.all>=0?WARM:BLUE)+rail(-4,6,W).draw(240,'Boat, against the bank',num(s.v,2)+' m/s','−4','6 m/s')+rail(0,1,W).draw(306,'Warmer downstream by',num(s.g,1)+' °C per km','','')},
 grips(s,W){return [grip('v',rail(-4,6,W).at(s.v),240,'Boat',num(s.v,2)+' m/s'),grip('g',rail(0,1,W).at(s.g),306,'Change along the river',num(s.g,1)+' °C/km')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(-4,6,W).of(x),.25),-4,6)}:{...s,g:clamp(snap(rail(0,1,W).of(x),.1),0,1)}},
 says(s){const f=this.facts(s);return `0.9 from the sun at a fixed place, and ${num(f.move,1)} because the boat ${s.v<0?'goes to colder places':s.v>0?'reaches warmer places':'does not move'}. ${s.v===2?'The boat drifts with the water. This rate belongs to a drop: the material derivative DT/Dt.':s.v===0?'An anchored boat shows only the local rate ∂T/∂t.':'Each speed gives another reading in the same river.'}`},
 goals:[{text:'Measure the rate that a drop of water feels.',done:s=>s.v===2&&s.g>0},{text:'Find a speed at which the thermometer stands still.',done(s){return Math.abs(boatLab.facts(s).all)<.12}}],
};

const patchLab={
 title:'What happens to a small square?',hint:'Change the three numbers of the flow.',height:()=>420,start:{a:0,b:.6,c:0},demo:u=>({a:0,b:snap(mix(0,1,wave(u)),.1),c:0}),
 // u = a x + b y, v = c x - a y. Shape after one unit of time (exact)
 facts({a,b,c}){const q=a*a+b*c,r=Math.sqrt(Math.abs(q)),C=q>=0?Math.cosh(r):Math.cos(r),S=r<1e-9?1:q>=0?Math.sinh(r)/r:Math.sin(r)/r;return {w:(c-b)/2,g:b+c,a,M:[C+a*S,b*S,c*S,C-a*S]}},
 draw(s,W){const f=this.facts(s),k=30,cx=W/2,cy=100,[p,q,r,t]=f.M,P=(x,y)=>[cx+k*(p*x+q*y),cy-k*(r*x+t*y)];return area([[-1,-1],[1,-1],[1,1],[-1,1]].map(v=>[cx+k*v[0],cy-k*v[1]]),MUTED,.08)+area([P(-1,-1),P(1,-1),P(1,1),P(-1,1)],BLUE,.35)+line(...P(-1,0),...P(1,0),WARM,2.4)+line(...P(0,-1),...P(0,1),WARM,2.4)+text(16,196,`turns ${num(f.w,2)}`,'start',WARM)+text(W/2,196,`closes ${num(f.g,2)}`,'middle',BLUE)+text(W-14,196,`stretches ${num(s.a,1)}`,'end')+rail(-1,1,W).draw(250,'a:  u grows along x, v falls along y',num(s.a,1),'','')+rail(-1,1,W).draw(316,'b:  u grows across, along y',num(s.b,1),'','')+rail(-1,1,W).draw(382,'c:  v grows across, along x',num(s.c,1),'','')},
 grips(s,W){return [grip('a',rail(-1,1,W).at(s.a),250,'a',num(s.a,1)+' 1/s'),grip('b',rail(-1,1,W).at(s.b),316,'b',num(s.b,1)+' 1/s'),grip('c',rail(-1,1,W).at(s.c),382,'c',num(s.c,1)+' 1/s')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(-1,1,W).of(x),.1),-1,1)}},
 says(s){const f=this.facts(s),z=v=>Math.abs(v)<.01;return z(s.a)&&z(f.g)&&z(f.w)?'Nothing happens. The square only moves along.':z(s.a)&&z(f.g)?'It turns like a solid wheel. No angle changes, so there is no viscous stress.':z(f.w)?'It changes its shape without turning. This is a flow without vorticity.':z(s.a)?'It turns and shears at once. This is the usual case near a wall.':'All of it at once. The area stays the same, since the fluid is a liquid.'},
 goals:[{text:'Turn the square without changing its shape.',done(s){return Math.abs(s.a)<.01&&Math.abs(s.b+s.c)<.01&&Math.abs(s.b)>.2}},{text:'Shear it without turning it.',done(s){return Math.abs(s.a)<.01&&Math.abs(s.b-s.c)<.01&&Math.abs(s.b)>.2}}],
};

const jetLab={
 title:'Water that hits a wall',hint:'Drag the drop anywhere.',height:()=>370,start:{x:1.6,y:.8},demo:u=>{const x=mix(.6,2.7,wave(u));return {x:snap(x,.1),y:snap(1.5/x,.1)}},
 facts:({x,y})=>({u:2*x,v:-2*y,V:2*Math.hypot(x,y),a:4*Math.hypot(x,y),psi:2*x*y}),
 draw(s,W){const k=Math.min(80,(W-50)/3.1),x0=30,y0=266,X=v=>x0+k*v,Y=v=>y0-k*v,f=this.facts(s),top=3,L=(c,col,w)=>pathOf(range(Math.max(.02,c/top),3,60).map(x=>[X(x),Y(c/x)]),col,w);let o='';for(const c of [.3,1,2,3.5])o+=L(c,MUTED,1.2);const l=.16;return o+L(s.x*s.y,BLUE,3)+line(X(0),y0,X(3.1),y0,INK,4)+line(X(0),y0,X(0),Y(3),MUTED,1,dash)+arrow(X(s.x),Y(s.y),X(s.x+l*f.u),Y(s.y+l*f.v),BLUE,4)+arrow(X(s.x),Y(s.y),X(s.x+.075*4*s.x),Y(s.y+.075*4*s.y),WARM,4)+text(20,302,`speed ${num(f.V,1)} m/s`,'start',BLUE)+text(W-14,302,`acceleration ${num(f.a,1)} m/s²`,'end',WARM)+text(20,328,`u = ${num(f.u,1)}, v = ${num(f.v,1)}`,'start')+text(W-14,328,`ψ = ${num(f.psi,1)} m²/s`,'end')},
 grips(s,W){const k=Math.min(80,(W-50)/3.1);return [grip('p',30+k*s.x,266-k*s.y,'Drop',`${num(s.x,1)} m, ${num(s.y,1)} m`)]},
 move(s,id,x,y,W){const k=Math.min(80,(W-50)/3.1);return {x:clamp(snap((x-30)/k,.1),0,2.8),y:clamp(snap((266-y)/k,.1),0,2.9)}},
 says(s){const f=this.facts(s);return s.x===0&&s.y===0?'Here, the water stands still: the stagnation point. The pressure is highest.':`The field is u = 2x, v = −2y. The speed (blue) follows the line x·y = ${num(s.x*s.y,2)}. The acceleration (red) points away from the corner. ${s.y>s.x?'So the drop is braked now.':'So the drop gets faster now.'}`},
 goals:[{text:'Find the place where the water stands still.',done:s=>s.x===0&&s.y===0},{text:'Find a place with 12 m/s² on the line x·y = 4.',done(s){return Math.abs(jetLab.facts(s).a-12)<.5&&Math.abs(s.x*s.y-4)<.2}}],
};

const tubeLab={
 title:'The flow between two lines',hint:'Drag the place along the channel. Then move the inner line.',height:()=>370,start:{x:1.4,p:4},demo:u=>({x:snap(mix(1.2,2.8,wave(u)),.1),p:4}),
 // psi = 4xy; outer line psi = 12
 facts:({x,p})=>({y1:p/(4*x),y2:12/(4*x),Q:12-p,b:(12-p)/(4*x),u:4*x}),
 draw(s,W){const k=Math.min(80,(W-50)/3.1),x0=30,y0=252,X=v=>x0+k*v,Y=v=>y0-k*v,f=this.facts(s),L=c=>range(Math.max(.05,c/4/2.9),3,60).map(x=>[X(x),Y(c/(4*x))]);return area([...L(12),...L(s.p).reverse()],BLUE,.22,'none')+pathOf(L(12),BLUE,3)+pathOf(L(s.p),BLUE,3)+line(X(0),y0,X(3.1),y0,INK,4)+range(0,1,4).map(q=>{const y=f.y1+q*(f.y2-f.y1);return arrow(X(s.x),Y(y),X(s.x)+f.u*4,Y(y),WARM,2)}).join('')+line(X(s.x),Y(f.y1),X(s.x),Y(f.y2),INK,3)+text(20,286,`width ${num(f.b,2)} m × ${num(f.u,1)} m/s`,'start',WARM)+text(W-14,286,`= ${num(f.Q,1)} m²/s`,'end',BLUE)+rail(1,11,W).draw(344,'Inner line',`ψ = ${num(s.p,1)}`,'','')},
 grips(s,W){const k=Math.min(80,(W-50)/3.1);return [grip('x',30+k*s.x,252-k*12/(4*s.x),'Place',num(s.x,1)+' m'),grip('p',rail(1,11,W).at(s.p),344,'Inner line',num(s.p,1))]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap((x-30)/Math.min(80,(W-50)/3.1),.1),1.1,2.8)}:{...s,p:clamp(snap(rail(1,11,W).of(x),.5),1,11)}},
 says(s){const f=this.facts(s);return `Between ψ = ${num(s.p,1)} and ψ = 12 flow ${num(f.Q,1)} m²/s for each metre of depth, at every place. Nothing crosses the lines. So where the lines come closer, the water must be faster.`},
 goals:[{text:'Find where the water between the lines has 10 m/s.',done(s){return Math.abs(tubeLab.facts(s).u-10)<.1}},{text:'Choose the line so that 3 m²/s flow in between.',done(s){return tubeLab.facts(s).Q===3}}],
};

const swirlLab={
 title:'Does the cork turn about itself?',hint:'Drag the cork. Let the time run. Change the core.',height:()=>400,start:{r:.5,t:.12,c:.35},demo:u=>({r:.7,t:snap(u,.01),c:.35}),
 // Rankine vortex, largest speed 1 at the core radius c; time in turns of the core
 facts({r,t,c}){const inside=r<=c,V=inside?r/c:c/r,way=2*Math.PI*t*V/r*c,self=inside?2*Math.PI*t:0;return {inside,V,way,self}},
 draw(s,W){const f=this.facts(s),cx=100,cy=104,R=82,x=cx+R*s.r*Math.cos(-f.way),y=cy+R*s.r*Math.sin(-f.way),q=-f.self,g=axes(W,176,130,0,1,0,1.1,[],[],'','');const X=v=>206+v*(W-226),Y=v=>176-v*120;let o=`<circle cx="${cx}" cy="${cy}" r="${R+8}" fill="${BLUE}" fill-opacity=".15" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${n(R*s.c)}" fill="${WARM}" fill-opacity=".2" stroke="${WARM}"/><circle cx="${cx}" cy="${cy}" r="${n(R*s.r)}" fill="none" stroke="${MUTED}" stroke-dasharray="4 4"/>`+dot(x,y,'var(--paper)',12)+line(x-12*Math.cos(q),y-12*Math.sin(q),x+12*Math.cos(q),y+12*Math.sin(q),INK,2.4)+line(x,y,x+12*Math.sin(q),y-12*Math.cos(q),WARM,3);
  return o+line(X(0),Y(0),X(1),Y(0),INK,1.6)+line(X(0),Y(0),X(0),Y(1.1),INK,1.6)+pathOf(range(0,1,60).map(r=>[X(r),Y(r<=s.c?r/s.c:s.c/r)]),BLUE,3)+dot(X(s.r),Y(f.V),WARM)+text(X(0)+4,36,'speed','start',BLUE)+text(20,226,`speed ${num(100*f.V,0)}%`,'start',BLUE)+text(W-14,226,f.inside?'turns about itself':'keeps its direction','end',WARM)+rail(0,1,W).draw(290,'Time',num(s.t,2)+' turns of the core','0','1')+rail(.1,.9,W).draw(364,'Size of the core',num(s.c,2)+' of the tank','','')},
 grips(s,W){const f=this.facts(s);return [grip('r',100+82*s.r*Math.cos(-f.way),104+82*s.r*Math.sin(-f.way),'Cork',num(s.r,2)+' of the radius'),grip('t',rail(0,1,W).at(s.t),290,'Time',num(s.t,2)),grip('c',rail(.1,.9,W).at(s.c),364,'Core',num(s.c,2))]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(Math.hypot(x-100,y-104)/82,.05),.1,.95)}:id==='t'?{...s,t:clamp(snap(rail(0,1,W).of(x),.01),0,1)}:{...s,c:clamp(snap(rail(.1,.9,W).of(x),.05),.1,.9)}},
 says(s){const f=this.facts(s);return f.inside?'Inside the core, the water turns like a solid wheel: V = ω·r. The cork turns about itself as it goes round. Here, there is vorticity.':'Outside the core, V falls as 1/r. The inner side of the cork feels faster water, the curved path turns it the other way, and both cancel. No vorticity, although the water goes round.'},
 goals:[{text:'Put the cork where the water is fastest.',done(s){return swirlLab.facts(s).V>.99}},{text:'Take the cork half way round without turning it.',done(s){const f=swirlLab.facts(s);return !f.inside&&Math.abs(f.way-Math.PI)<.35}}],
};

const drainLab={
 title:'Into the drain',hint:'Mix two simple flows: a sink and a vortex.',height:()=>400,start:{m:1,k:2},demo:u=>({m:1,k:snap(mix(0,4,wave(u)),.25)}),
 // V_r = -m/r, V_t = k/r in dm and dm/s; start at 10 dm
 facts:({m,k})=>({a:Math.atan2(m,k)*D,T:50/m,V:Math.hypot(m,k),turns:k/m*Math.log(10)/(2*Math.PI)}),
 draw(s,W){const f=this.facts(s),cx=W/2,cy=116,R=98;let o=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${BLUE}" fill-opacity=".13" stroke="${INK}" stroke-width="2"/>`;for(let j=0;j<6;j++)o+=pathOf(range(0,Math.log(10),90).map(q=>{const r=R*Math.exp(-q),A=j*Math.PI/3+q*s.k/s.m;return [cx+r*Math.cos(A),cy-r*Math.sin(A)]}),j?MUTED:BLUE,j?1.4:3.4);return o+`<circle cx="${cx}" cy="${cy}" r="${n(R/10)}" fill="${INK}"/>`+text(16,238,`angle ${num(f.a,0)}° to the circle`,'start',BLUE)+text(W-14,238,`${num(f.turns,1)} turns`,'end',WARM)+rail(.25,3,W).draw(294,'Sink',num(s.m,2),'','')+rail(0,4,W).draw(364,'Vortex',num(s.k,2),'0','4')},
 grips(s,W){return [grip('m',rail(.25,3,W).at(s.m),294,'Sink',num(s.m,2)),grip('k',rail(0,4,W).at(s.k),364,'Vortex',num(s.k,2))]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(rail(.25,3,W).of(x),.25),.25,3)}:{...s,k:clamp(snap(rail(0,4,W).of(x),.25),0,4)}},
 says(s){const f=this.facts(s);return `Both flows have no vorticity, so you may add them. Both fall as 1/r, so the angle is the same at each place: ${num(f.a,0)}°. The way in takes ${num(f.T,0)} s, however fast it swirls. Near the drain, the speed is ten times that at the rim.`},
 goals:[{text:'Let the water run straight into the drain.',done:s=>s.k===0},{text:'Let it go round 3 times or more on its way.',done(s){return drainLab.facts(s).turns>=3}},{text:'Make a spiral of 45°.',done:s=>s.k===s.m}],
};

const turnLab={
 title:'Shear is stretching at an angle',hint:'Turn the small line in the flow between two plates.',height:()=>340,start:{q:10},demo:u=>({q:snap(mix(0,180,wave(u)),1)}),
 // u = y (rate 1)
 facts:({q})=>({e:.5*Math.sin(2*q/D),w:-(Math.sin(q/D)**2)}),
 draw(s,W){const f=this.facts(s),cx=96,cy=110,L=58,c=Math.cos(s.q/D),v=Math.sin(s.q/D);let o=line(20,30,172,30,INK,4)+line(20,190,172,190,INK,3);for(const h of [-60,-36,-12,12,36,60])o+=arrow(cx,cy-h,cx+h*.62,cy-h,MUTED,1.4);o+=line(cx-L*c,cy+L*v,cx+L*c,cy-L*v,f.e>.02?WARM:f.e<-.02?BLUE:INK,5);const g=(W-206)/180,X=q=>200+q*g,Y=e=>110-e*130;return o+line(X(0),Y(0),X(180),Y(0),INK,1.4)+line(X(0),Y(-.5),X(0),Y(.5),INK,1.4)+pathOf(range(0,180,60).map(q=>[X(q),Y(.5*Math.sin(2*q/D))]),MUTED,2.4)+dot(X(s.q),Y(f.e),WARM)+text(X(0)+4,34,'stretching','start',MUTED)+bar(W,240,f.e<-.001?'Gets shorter':'Gets longer',Math.abs(f.e)*2,f.e<0?BLUE:WARM,num(f.e,2)+' of the rate')+bar(W,290,'Turns, clockwise',-f.w,INK,num(-f.w,2)+' of the rate')},
 grips(s,W){return [grip('q',96+58*Math.cos(s.q/D),110-58*Math.sin(s.q/D),'Line',num(s.q,0)+'°')]},
 move(s,id,x,y){let q=Math.atan2(110-y,x-96)*D;if(q<-90)q=180;return {q:clamp(snap(q,1),0,180)}},
 says(s){const f=this.facts(s);return `At ${num(s.q,0)}°, the line changes its length by ${num(100*f.e,0)}% of the shear rate. ${Math.abs(s.q-45)<=2?'This is the strongest stretching. Drops and threads get long in this direction.':Math.abs(s.q-135)<=2?'This is the strongest pressing.':s.q<3||s.q>177?'A line along the flow keeps its length and does not turn. So long fibres line up with the flow.':'It also turns towards the flow.'}`},
 goals:[{text:'Find the direction of the strongest stretching.',done:s=>Math.abs(s.q-45)<=2},{text:'Find a direction in which the line rests.',done:s=>s.q<=2||s.q>=178}],
};

const wheelLab={
 title:'The same drop, seen from a wheel',hint:'Let the time run. Turn the wheel faster.',height:()=>390,start:{t:.4,w:1.5},demo:u=>({t:snap(u,.02),w:1.5}),
 // The drop flies straight with 1 radius per second; the wheel turns with w rad/s
 facts:({t,w})=>({q:w*t*D,cor:2*w,cen:w*w*t}),
 draw(s,W){const R=Math.min(70,(W-60)/4),y=108,A=20+R,B=W-20-R;let o='';for(const [x,k] of [[A,0],[B,1]])o+=`<circle cx="${n(x)}" cy="${y}" r="${n(R)}" fill="${BLUE}" fill-opacity=".12" stroke="${INK}" stroke-width="2"/>`+range(0,3,3).map(i=>{const q=i*Math.PI/2+(k?0:s.w*s.t);return line(x,y,x+R*Math.cos(q),y-R*Math.sin(q),i?MUTED:WARM,i?1.4:3)}).join('');const P=range(0,s.t,40),rel=P.map(t=>[B+R*t*Math.cos(-s.w*t),y-R*t*Math.sin(-s.w*t)]);return o+line(A,y,A+R*s.t,y,BLUE,3)+dot(A+R*s.t,y,BLUE)+pathOf(rel,BLUE,3)+dot(...rel[40],BLUE)+text(A,30,'from the ground','middle')+text(B,30,'from the wheel','middle')+text(20,218,`the wheel has turned ${num(this.facts(s).q,0)}°`,'start',WARM)+rail(0,1,W).draw(276,'Time',num(s.t,2)+' s','0','1 s')+rail(0,6,W).draw(350,'Speed of the wheel',num(s.w,1)+' rad/s','0','6 rad/s')},
 grips(s,W){return [grip('t',rail(0,1,W).at(s.t),276,'Time',num(s.t,2)+' s'),grip('w',rail(0,6,W).at(s.w),350,'Wheel',num(s.w,1)+' rad/s')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,1,W).of(x),.02),0,1)}:{...s,w:clamp(snap(rail(0,6,W).of(x),.1),0,6)}},
 says(s){const f=this.facts(s);return s.w===0?'The wheel rests. Both see the same straight line.':`From the ground, nothing pushes the drop: it flies straight. On the wheel, you see it bend to the side. To explain this, you must add the Coriolis acceleration 2·Ω·V = ${num(f.cor,1)} and the centrifugal one Ω²·r.`},
 goals:[{text:'Let both views agree.',done:s=>s.w===0&&s.t>.3},{text:'Let the drop reach the rim exactly opposite to where it aimed.',done(s){return s.t===1&&Math.abs(s.w-Math.PI)<.12}}],
};

const pivLab={
 title:'Two flashes, one speed',hint:'Choose the time between the flashes.',height:()=>380,start:{t:20,v:12},demo:u=>({t:snap(mix(20,200,wave(u)),10),v:12}),
 // One pixel = 0.05 mm
 facts({t,v}){const px=v*t/50;return {px,err:10/px,ok:px<=16}},
 draw(s,W){const f=this.facts(s),k=3;let o=rect(20,26,W-40,128,INK,.85);for(let i=0;i<26;i++){const x=30+rnd(i,21)*(W-60),y=36+rnd(i,22)*108,u=f.px*k*(1+.12*(rnd(i,23)-.5)),v=f.px*k*.25*(rnd(i,24)-.5);o+=`<circle cx="${n(x)}" cy="${n(y)}" r="2.6" fill="${WARM}"/>`;if(x+u<W-22)o+=`<circle cx="${n(x+u)}" cy="${n(y+v)}" r="2.6" fill="var(--paper)"/>`}const a=16*k*2;return o+rect(W/2-a/2,42,a,a,'none',0).replace(/stroke="[^"]*"/,`stroke="${BLUE}"`)+bar(W,196,'Uncertainty of the speed',Math.min(1,f.err/25),f.err<=2&&f.ok?BLUE:WARM,f.ok?num(f.err,1)+'%':'pairs are lost')+rail(5,250,W).draw(268,'Time between the flashes',num(s.t,0)+' µs','5','250 µs')+rail(2,40,W).draw(340,'Speed of the air',num(s.v,0)+' m/s','2','40 m/s')},
 grips(s,W){return [grip('t',rail(5,250,W).at(s.t),268,'Time',num(s.t,0)+' µs'),grip('v',rail(2,40,W).at(s.v),340,'Air',num(s.v,0)+' m/s')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(5,250,W).of(x),5),5,250)}:{...s,v:clamp(snap(rail(2,40,W).of(x),1),2,40)}},
 says(s){const f=this.facts(s);return `The grains move ${num(f.px,1)} pixels between the pictures. The computer finds a shift to about 0.1 pixel, so the error is ${num(f.err,1)}%. ${f.ok?f.err>3?'Wait longer to see a larger shift.':'A good choice.':'But they leave the blue window of 32 pixels (half of it is the limit), and the computer cannot find them again.'}`},
 goals:[{text:'Measure air of 12 m/s with an error of 1% or less.',done(s){const f=pivLab.facts(s);return s.v===12&&f.ok&&f.err<=1}},{text:'Do the same at 40 m/s.',done(s){const f=pivLab.facts(s);return s.v===40&&f.ok&&f.err<=1}}],
};

const mixLab={
 title:'How to mix without stirring wildly',hint:'Let the time run. Compare shearing with stretching and folding.',height:()=>380,start:{t:2,k:0},demo:u=>({t:snap(mix(0,8,wave(u)),.25),k:1}),
 facts({t,k}){const L=k?Math.exp(t):Math.hypot(1,t);return {L,b:1000/L}},
 draw(s,W){const f=this.facts(s),x=24,y=24,w=W-48,h=136;let o=rect(x,y,w,h,MUTED,.06);if(s.k){const m=Math.min(32,Math.max(1,Math.round(f.L/3)));const b=h/2/m;for(let i=0;i<m;i++)o+=rect(x,y+i*h/m,Math.min(w,w*f.L/3/m+(m>1?w:0)*.0+ (m>1?w:0)),b,WARM,.8).replace(/stroke="[^"]*"/,'stroke="none"')}else{const q=Math.atan(s.t),c=x+w/2,d=y+h/2,l=Math.min(w/2,34*f.L),t=34/f.L;const u=[Math.sin(q),-Math.cos(q)],z=[Math.cos(q),Math.sin(q)];const P=(a,b)=>[clamp(c+u[0]*a+z[0]*b,x,x+w),clamp(d+u[1]*a+z[1]*b,y,y+h)];o+=area([P(-l,-t),P(l,-t),P(l,t),P(-l,t)],WARM,.8,'none')}return o+bar(W,204,'Length of the dye',Math.log10(f.L)/3.5,WARM,num(f.L,f.L<10?1:0)+' ×')+rail(0,8,W).draw(276,'Time × rate',num(s.t,2),'0','8')+rail(0,1,W).draw(346,'Kind of mixer',s.k?'stretch and fold':'shear only','','')},
 grips(s,W){return [grip('t',rail(0,8,W).at(s.t),276,'Time',num(s.t,2)),grip('k',rail(0,1,W).at(s.k),346,'Mixer',s.k?'stretch and fold':'shear')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,8,W).of(x),.25),0,8)}:{...s,k:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return `The strip of dye is ${num(f.L,1)} times as long and only 1/${num(f.L,1)} as thick. ${s.k?'Stretching grows as e to the power of the time. A baker folds the dough so that it fits on the table.':'Shear lets the length grow only evenly with time.'} When the strips are thin enough, the molecules do the rest.`},
 goals:[{text:'Make the dye 1000 times as long.',done(s){return mixLab.facts(s).L>=1000}},{text:'Find how far simple shear comes in the longest time.',done:s=>s.k===0&&s.t===8}],
};
export const driftLabs={'kin-watch':watchLab,'kin-smoke':smokeLab,'kin-boat':boatLab,'kin-patch':patchLab,'kin-jet':jetLab,'kin-tube':tubeLab,'kin-swirl':swirlLab,'kin-drain':drainLab,'kin-turn':turnLab,'kin-wheel':wheelLab,'kin-piv':pivLab,'kin-mix':mixLab};
