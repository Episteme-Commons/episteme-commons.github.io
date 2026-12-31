// Figures to play with for boundary layers, drag and lift: layer on a plate, profiles, wall leaving, wake, falling, sphere drag curve, cyclist, wing angle, slow flight, drag of an aircraft, spinning ball, tail, cloud of dust, chimney.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),G=9.81,lg=Math.log10,D=180/Math.PI;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const curl=(x,y,r,z=1,c=WARM)=>pathOf(range(0,1,26).map(q=>{const t=z*q*10,R=r*(1-q*.85);return [x+R*Math.cos(t),y+R*Math.sin(t)]}),c,1.7);
const root=(F,a,b)=>{for(let i=0;i<60;i++){const m=(a+b)/2;F(m)>0?b=m:a=m}return a};

const plateLab={
 title:'A thin layer grows along a plate',hint:'Walk along the plate. Then change the wind.',height:()=>370,start:{x:.3,u:10},demo:u=>({x:snap(mix(.05,1,wave(u)),.01),u:10}),
 // air 1.5e-5
 facts({x,u}){const re=u*x/1.5e-5,lam=re<5e5,z=clamp((re-5e5)/4e5,0,1),d=mix(5/Math.sqrt(re),.37/re**.2,z*z*(3-2*z))*x*1000,cf=lam?.664/Math.sqrt(re):.0592/re**.2;return {re,lam,d,tau:cf*.6*u*u,xt:.5*15/u}},
 draw(s,W){const f=this.facts(s),x0=26,L=W-52,y=160,k=3.6,X=x=>x0+L*x;const T=x=>this.facts({x:Math.max(x,.001),u:s.u}).d*k;let o=free(area([[x0,y],...range(0,1,120).map(x=>[X(x),y-Math.min(140,T(x))]),[X(1),y]],BLUE,.16))+pathOf(range(0,1,120).map(x=>[X(x),y-Math.min(140,T(x))]),BLUE,2.4)+line(x0,y+2,X(1),y+2,INK,5);if(f.xt<1)o+=line(X(f.xt),y-90,X(f.xt),y+10,WARM,1.4,dash)+text(X(f.xt),y-96,'turns turbulent','middle',WARM);const h=f.d*k,xx=X(s.x),w=32,p=q=>q>=1?1:f.lam?2*q-2*q**3+q**4:q**(1/7);const top=Math.min(140,h*1.35+8),Q=range(0,top/h,30);o+=line(xx,y,xx,y-top,INK,1.2)+pathOf(Q.map(q=>[xx+w*p(q),y-q*h]),WARM,2.6);for(const q of [.3,.6,1])o+=arrow(xx,y-q*h,xx+w*p(q),y-q*h,WARM,1.8);return o+text(20,30,`Re = ${num(f.re/1000,0)} 000`,'start')+text(20,206,`layer ${num(f.d,1)} mm`,'start',BLUE)+text(W-14,206,'drawn much too thick','end',MUTED)+bar(W,240,'Friction at this place',Math.min(1,f.tau/1.2),WARM,num(f.tau,2)+' Pa')+rail(0,1,W).draw(300,'Distance from the front edge',num(s.x,2)+' m','','')+rail(2,30,W).draw(352,'Wind',num(s.u,0)+' m/s','','')},
 grips(s,W){return [grip('x',rail(0,1,W).at(s.x),300,'Distance',num(s.x,2)+' m'),grip('u',rail(2,30,W).at(s.u),352,'Wind',num(s.u,0)+' m/s')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(0,1,W).of(x),.01),.02,1)}:{...s,u:clamp(snap(rail(2,30,W).of(x),1),2,30)}},
 says(s){const f=this.facts(s);return f.lam?`Only within ${num(f.d,1)} mm of the wall is the air slowed. Outside, it does not notice the plate. At 4 times the distance, the layer is twice as thick. A thicker layer means a flatter profile, so the friction falls along the plate.`:`Behind Re = 500 000, the layer is turbulent. It grows faster, but whirls bring fast air to the wall, and the friction jumps up.`},
 goals:[{text:'Find a laminar place where the layer is twice as thick as at 0.1 m, with 10 m/s.',done(s){return s.u===10&&Math.abs(s.x-.4)<.02}},{text:'Find a turbulent place.',done(s){return !plateLab.facts(s).lam}}],
};

const PR=[['straight line',q=>q,.5,1/6],['parabola',q=>2*q-q*q,1/3,2/15],['turbulent, 1/7',q=>q**(1/7),1/8,7/72]];
const missLab={
 title:'How much flow is missing?',hint:'Choose the profile. Then change the thickness.',height:()=>410,start:{k:0,d:20},demo:u=>({k:Math.round(mix(0,2,wave(u))),d:20}),
 // air 10 m/s
 facts:({k,d})=>({ds:PR[k][2]*d,th:PR[k][3]*d,H:PR[k][2]/PR[k][3],F:1.2*100*PR[k][3]*d/1000}),
 draw(s,W){const f=this.facts(s),x0=30,w=W*.42,y=172,k=4.4,h=s.d*k,p=PR[s.k][1],P=range(0,1,40).map(q=>[x0+w*p(q),y-h*q]);let o=free(area([...P,[x0+w,y]],WARM,.28))+pathOf(P,BLUE,3)+line(x0+w,y-h,x0+w,Math.max(12,y-h-24),BLUE,3)+line(x0+w,y,x0+w,y-h,MUTED,1.3,dash)+line(14,y+2,W-14,y+2,INK,5)+line(x0,y,x0,y-h,INK,1.2);for(const q of [.2,.45,.7,.95])o+=arrow(x0,y-h*q,x0+w*p(q),y-h*q,BLUE,2);const X=W*.66;o+=free(rect(X,y-f.ds*k,W-24-X,f.ds*k,WARM,.4))+line(X,y-f.ds*k,W-24,y-f.ds*k,WARM,2)+text(X,y-f.ds*k-8,'as if blocked','start',WARM);return o+bar(W,212,'Missing flow, δ*',f.ds/15,WARM,num(f.ds,2)+' mm')+bar(W,258,'Missing momentum, θ',f.th/15,BLUE,num(f.th,2)+' mm')+text(20,302,`shape δ*/θ = ${num(f.H,2)}`,'start')+text(W-14,302,`drag ${num(f.F,2)} N/m`,'end')+rail(0,2,W).draw(348,'Profile',PR[s.k][0],'','')+rail(5,30,W).draw(394,'Thickness',num(s.d,0)+' mm','','')},
 grips(s,W){return [grip('k',rail(0,2,W).at(s.k),348,'Profile',PR[s.k][0]),grip('d',rail(5,30,W).at(s.d),394,'Thickness',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(0,2,W).of(x)),0,2)}:{...s,d:clamp(snap(rail(5,30,W).of(x),1),5,30)}},
 says(s){const f=this.facts(s);return `The warm area is the flow that the wall has taken away. The outer stream feels a wall that is ${num(f.ds,1)} mm thicker. The missing momentum tells the drag of the plate up to here: ρU²·θ. ${s.k===2?'A full, turbulent profile misses little for its thickness.':'A layer with a large δ*/θ is close to leaving the wall.'}`},
 goals:[{text:'Let the wall seem 10 mm thicker with a parabola.',done(s){return s.k===1&&Math.abs(missLab.facts(s).ds-10)<.2}},{text:'Find the profile with the smallest δ*/θ.',done:s=>s.k===2}],
};

const leaveLab={
 title:'Why the flow leaves a wall',hint:'Raise the pressure along the wall.',height:()=>330,start:{p:0},demo:u=>({p:snap(mix(-6,18,wave(u)),.5)}),
 // Pohlhausen profile: L = -p; separation at L = -12
 facts:({p})=>({slope:2+-p/6,sep:p>12,near:p===12}),
 u(q,p){const L=-p;return 2*q-2*q**3+q**4+L/6*q*(1-q)**3},
 draw(s,W){const f=this.facts(s),x0=W*.36,w=W*.42,y=176,h=138;const P=range(0,1,60).map(q=>[x0+w*this.u(q,s.p),y-h*q]);let o=line(14,y+2,W-14,y+2,INK,5)+line(x0,y,x0,y-h,INK,1.2)+area([[x0,y],...P,[x0,y-h]],BLUE,.16,'none')+pathOf(P,BLUE,3);for(const q of [.06,.12,.22,.36,.52,.7,.9]){const v=this.u(q,s.p);if(Math.abs(v)*w>5)o+=arrow(x0,y-h*q,x0+w*v,y-h*q,v<0?WARM:BLUE,2)}if(s.p)o+=arrow(s.p>0?x0-22:30,30,s.p>0?30:x0-22,30,WARM,clamp(Math.abs(s.p)/3,1.5,5))+text(20,54,'push of the pressure','start',WARM);return o+bar(W,216,'Friction at the wall',clamp(Math.abs(f.slope)/3,0,1),f.sep?WARM:BLUE,f.sep?'backwards':num(Math.max(0,f.slope),2))+rail(-6,18,W).draw(290,'Pressure along the wall',s.p===0?'constant':s.p<0?'falls':'grows','','')},
 grips(s,W){return [grip('p',rail(-6,18,W).at(s.p),290,'Pressure',num(s.p,1))]},
 move(s,id,x,y,W){return {p:clamp(snap(rail(-6,18,W).of(x),.5),-6,18)}},
 says(s){const f=this.facts(s);return s.p<0?'The pressure pushes the air along. Even the slow air at the wall gets faster. Such a layer never leaves the wall.':s.p===0?'On a flat plate, the pressure is constant. Only friction slows the air at the wall.':f.sep?'The slow air at the wall runs backwards. The stream has left the wall, and a wake of whirls begins.':f.slope<.4?'The air at the wall has almost stopped. A little more, and the flow leaves the wall.':'The pressure works against the stream. The fast air outside can bear this, but the slow air at the wall can not.'},
 goals:[{text:'Find the point where the friction at the wall just vanishes.',done:s=>s.p===12},{text:'Make the air run backwards.',done:s=>s.p>12}],
};

const wakeLab={
 title:'Smooth ball, rough ball',hint:'Raise the speed. Then change the surface.',height:()=>390,start:{v:20,k:0},demo:u=>({v:snap(mix(10,90,wave(u)),1),k:0}),
 // golf ball 43 mm; Cd falls from 0.5 to 0.12 (smooth, about Re 3.5e5) or 0.25 (dimples, about Re 5e4)
 facts({v,k}){const re=v*.043/1.5e-5,c=k?5e4:3.5e5,e=k?.25:.12,t=1/(1+Math.exp(-(lg(re)-lg(c))*22)),cd=mix(.5,e,t);return {re,t,cd,F:cd*.6*v*v*Math.PI*.043**2/4,an:mix(82,118,t)}},
 draw(s,W){const f=this.facts(s),cx=W*.33,cy=92,R=40,a=(180-f.an)/D;let o='';for(const g of [-1,1])for(const c of [.05,.5,1.05]){const P=[],xs=R*Math.cos(a)+c*16;for(let x=14-cx;x<=xs;x+=3)P.push([x,root(y=>y*(1-R*R/(x*x+y*y))-c*R,Math.sqrt(Math.max(0,R*R-x*x))*.999+.01,R*4)]);const e=P[P.length-1][1];P.push([W-16-cx,e-f.t*6]);o+=pathOf(P.map(p=>[cx+p[0],cy+g*p[1]]),BLUE,1.6)}const y1=R*1.05*Math.sin(a);for(let i=0;i<4;i++)o+=curl(cx+R*1.35+i*34,cy+(i%2?1:-1)*y1*.4,Math.max(5,y1*.42),i%2?1:-1);o+=`<circle cx="${n(cx)}" cy="${cy}" r="${R}" fill="#ece6da" stroke="${INK}" stroke-width="3"/>`;if(s.k)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(Math.hypot(i,j)<2.6)o+=`<circle cx="${n(cx+i*14+(j%2)*6)}" cy="${n(cy+j*13)}" r="4" fill="none" stroke="${MUTED}"/>`;for(const g of [-1,1])o+=dot(cx+R*Math.cos(a),cy+g*R*Math.sin(a),WARM,4);return o+bar(W,196,'Drag coefficient',f.cd/.55,WARM,num(f.cd,2))+bar(W,242,'Drag',Math.min(1,f.F/3),INK,num(f.F,2)+' N')+rail(5,150,W).draw(310,'Speed',num(s.v,0)+' m/s','','')+rail(0,1,W).draw(366,'Surface',s.k?'dimples':'smooth','','')},
 grips(s,W){return [grip('v',rail(5,150,W).at(s.v),310,'Speed',num(s.v,0)+' m/s'),grip('k',rail(0,1,W).at(s.k),366,'Surface',s.k?'dimples':'smooth')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(5,150,W).of(x),1),5,150)}:{...s,k:clamp(Math.round(rail(0,1,W).of(x)),0,1)}},
 says(s){const f=this.facts(s);return f.t<.3?'The layer is laminar. It leaves the ball already at its widest point (dots), and a wide wake pulls the ball back.':f.t<.7?'Now the layer gets turbulent, and the drag suddenly falls, although the ball is faster.':`The turbulent layer has more energy at the wall. It stays on longer, and the wake is narrow. ${s.k?'The dimples make this happen already at the speed of a golf ball, 70 m/s.':'A smooth ball needs a very high speed for this.'}`},
 goals:[{text:'At 70 m/s, halve the drag of the smooth ball.',done:s=>s.v>=69&&s.v<=71&&s.k===1},{text:'Bring a smooth ball to C_D below 0.2.',done(s){return !s.k&&wakeLab.facts(s).cd<.2}}],
};

const fallLab={
 title:'Falling until nothing changes',hint:'Move the time. Then open a larger parachute.',height:()=>390,start:{t:2,A:.7},demo:u=>({t:snap(mix(0,20,wave(u)),.2),A:.7}),
 // 80 kg, Cd 1
 facts({t,A}){const vt=Math.sqrt(2*80*G/(1.2*A)),v=vt*Math.tanh(G*t/vt);return {vt,v,F:.6*v*v*A,a:G*(1-(v/vt)**2)}},
 draw(s,W){const f=this.facts(s),g=axes(W,200,160,0,20,0,60,[5,10,15,20],[20,40],'time in s','m/s');const V=t=>this.facts({t,A:s.A}).v;return g.svg+pathOf(range(0,6,8).map(t=>[g.X(t),g.Y(G*t)]),MUTED,1.4,dash)+line(g.X(0),g.Y(Math.min(60,f.vt)),g.X(20),g.Y(Math.min(60,f.vt)),WARM,1.4,dash)+pathOf(range(0,20,80).map(t=>[g.X(t),g.Y(V(t))]),BLUE,3)+dot(g.X(s.t),g.Y(f.v),INK,6)+bar(W,270,'Drag, against the weight',f.F/785,WARM,num(100*f.F/784.8,0)+'%')+rail(0,20,W).draw(326,'Time',num(s.t,1)+' s','','')+rail(0,1,W).draw(374,'Area',num(s.A,1)+' m²','','').replace(/$/,'')},
 grips(s,W){return [grip('t',rail(0,20,W).at(s.t),326,'Time',num(s.t,1)+' s'),grip('A',rail(0,1,W).at(lg(s.A/.5)/lg(80)),374,'Area',num(s.A,1)+' m²')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,20,W).of(x),.2),0,20)}:{...s,A:snap(.5*80**clamp(rail(0,1,W).of(x),0,1),.1)}},
 says(s){const f=this.facts(s);return `${f.F>770?'Drag and weight are equal. The speed stays the same.':'The faster you fall, the larger the drag, and the less you speed up.'} The speed at the end is ${num(f.vt,0)} m/s, or ${num(f.vt*3.6,0)} km/h. ${s.A>20?'This is like a jump from a wall of about '+num(f.vt**2/2/G,1)+' m.':'To halve it, you need 4 times the area.'}`},
 goals:[{text:'Open a parachute that lands you with 6 m/s or less.',done(s){return fallLab.facts(s).vt<=6}},{text:'Find when drag is half of the weight, without a parachute.',done(s){return Math.abs(s.A-.7)<.06&&Math.abs(fallLab.facts(s).F/784.8-.5)<.05}}],
};

const cdS=re=>re<.3?24/re:re<2e5?24/re+6/(1+Math.sqrt(re))+.4:mix(.44,.1,clamp((lg(re)-5.35)/.25,0,1));
const RHO=[['oil',900,.1],['water',1000,.001],['air',1.2,1.8e-5]];
const sinkLab={
 title:'From dust to cannonball',hint:'Change the size of the steel ball. Then the fluid.',height:()=>390,start:{d:0,k:1},demo:u=>({d:snap(mix(-2,2,wave(u)),.05),k:1}),
 // d = 10^d mm
 facts({d,k}){const dd=10**d/1000,[,r,m]=RHO[k],F=v=>cdS(r*v*dd/m)*.5*r*v*v*Math.PI/4*dd*dd-(7800-r)*G*Math.PI/6*dd**3,v=root(F,1e-9,1e3),re=r*v*dd/m;return {v,re,cd:cdS(re),st:(7800-r)*G*dd*dd/18/m}},
 draw(s,W){const f=this.facts(s),g=axes(W,216,176,-3,7,-1.5,4.5,[],[],'Re','C_D');let o=g.svg;for(const q of [-2,0,2,4,6])o+=line(g.X(q),g.Y(-1.5),g.X(q),g.Y(4.5),MUTED,.5)+text(g.X(q),234,q?'10'+({'-2':'⁻²',2:'²',4:'⁴',6:'⁶'})[q]:'1','middle',MUTED);for(const q of [-1,0,1,2,3,4])o+=text(g.X(-3)-6,g.Y(q)+4,q>1?'10'+' ²³⁴'[q-1]:num(10**q,1),'end',MUTED);o+=pathOf(range(-3,1.5,20).map(q=>[g.X(q),g.Y(lg(24)-q)]).filter(p=>p[1]<=g.Y(-1.5)),WARM,1.4,dash)+pathOf(range(-3,7,160).map(q=>[g.X(q),g.Y(lg(cdS(10**q)))]),BLUE,3)+dot(g.X(clamp(lg(f.re),-3,7)),g.Y(Math.min(4.5,lg(f.cd))),INK,6);const V=v=>v>=1?num(v,1)+' m/s':v>=1e-3?num(v*1e3,1)+' mm/s':num(v*1e6,1)+' µm/s';return o+text(20,282,`sinks with ${V(f.v)}`,'start')+text(W-14,282,`C_D = ${num(f.cd,f.cd<10?2:0)}`,'end',BLUE)+rail(-2,2,W).draw(326,'Diameter',`${num(10**s.d,s.d<0?3:1)} mm`,'','')+rail(0,2,W).draw(374,'Fluid',RHO[s.k][0],'','')},
 grips(s,W){return [grip('d',rail(-2,2,W).at(s.d),326,'Diameter',`${num(10**s.d,3)} mm`),grip('k',rail(0,2,W).at(s.k),374,'Fluid',RHO[s.k][0])]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(-2,2,W).of(x),.05),-2,2)}:{...s,k:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){const f=this.facts(s);return f.re<1?`Stokes’ law holds (dashed): the drag comes from viscosity. Twice the size sinks 4 times as fast.`:f.re<1000?`Between both worlds. Stokes would say ${num(f.st/f.v,1)} times the true speed. Always check Re at the end.`:f.re<2.3e5?'C_D is almost constant, about 0.4. Twice the size sinks only 1.4 times as fast.':'The layer on the ball got turbulent. C_D has fallen.'},
 goals:[{text:'Find the largest ball in water for which Stokes’ law still holds (Re about 1).',done(s){const f=sinkLab.facts(s);return s.k===1&&f.re>.6&&f.re<1.3}},{text:'Sink a ball so fast that C_D falls below 0.2.',done(s){return sinkLab.facts(s).cd<.2}}],
};

const bikeLab={
 title:'Against the wind',hint:'Ride faster. Then change how you sit.',height:()=>390,start:{v:7,k:0},demo:u=>({v:snap(mix(3,15,wave(u)),.2),k:0}),
 facts:({v,k})=>{const A=[.55,.4,.3,.2][k],F=.6*v*v*A,r=4;return {A,F,r,P:(F+r)*v,E:F+r}},
 draw(s,W){const f=this.facts(s),g=axes(W,200,160,0,16,0,800,[4,8,12,16],[200,400,600],'m/s','W'),P=v=>this.facts({v,k:s.k}).P;return g.svg+area([[g.X(0),g.Y(0)],...range(0,16,60).map(v=>[g.X(v),g.Y(Math.min(800,4*v))]),[g.X(16),g.Y(0)]],MUTED,.3,'none')+pathOf(range(0,16,80).map(v=>[g.X(v),g.Y(P(v))]).filter(p=>p[1]>=g.Y(800)),WARM,3)+line(g.X(0),g.Y(250),g.X(16),g.Y(250),BLUE,1.4,dash)+text(g.X(0)+6,g.Y(250)-6,'a trained rider','start',BLUE)+dot(g.X(s.v),g.Y(Math.min(800,f.P)),INK,6)+text(20,264,`power ${num(f.P,0)} W`,'start',WARM)+text(W-14,264,`energy ${num(f.E,1)} kJ/km`,'end')+rail(1,16,W).draw(312,'Speed',`${num(s.v,1)} m/s = ${num(s.v*3.6,0)} km/h`,'','')+rail(0,3,W).draw(368,'Position',['upright','hands low','time trial','behind another rider'][s.k],'','')},
 grips(s,W){return [grip('v',rail(1,16,W).at(s.v),312,'Speed',num(s.v,1)+' m/s'),grip('k',rail(0,3,W).at(s.k),368,'Position',['upright','hands low','time trial','behind another rider'][s.k])]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(1,16,W).of(x),.1),1,16)}:{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return `The air takes ${num(100*f.F/(f.F+f.r),0)}% of the power, the tyres the rest. Drag grows with V², power with V³. ${s.k===3?'In the wake of another rider, the air already moves with you.':'So a better position helps more than stronger legs.'}`},
 goals:[{text:'Ride 40 km/h (11.1 m/s) with 250 W or less.',done(s){return s.v>=11.1&&bikeLab.facts(s).P<=250}},{text:'Find the speed at which air and tyres cost the same, sitting upright.',done(s){const f=bikeLab.facts(s);return s.k===0&&Math.abs(f.F-f.r)<.35}}],
};

const wingLab={
 title:'How far can you tilt a wing?',hint:'Drag the angle.',height:()=>370,start:{a:2},demo:u=>({a:snap(mix(-2,20,wave(u)),.5)}),
 cl(a){const l=.1*(a+3),st=1/(1+Math.exp((a-16)*1.3));return a<8?l:mix(.75+.02*(18-a)*0,Math.min(l,1.1+(l-1.1)*.75),st)},
 cd(a){const c=this.cl(a),st=1/(1+Math.exp(-(a-15.5)*1.2));return .01+.045*c*c+.22*st},
 facts({a}){return {cl:this.cl(a),cd:this.cd(a),ld:this.cl(a)/this.cd(a),stall:a>=16}},
 draw(s,W){const f=this.facts(s),cx=W*.42,cy=82,c=W*.36,A=-s.a/D,R=(x,y)=>[cx+x*Math.cos(A)-y*Math.sin(A),cy-x*Math.sin(-A)*1+y*Math.cos(A)],Q=(x,y)=>[cx+x*Math.cos(s.a/D)+y*Math.sin(-s.a/D),cy+x*Math.sin(s.a/D)+y*Math.cos(s.a/D)];const th=q=>.6*(.2969*Math.sqrt(q)-.126*q-.3516*q*q+.2843*q**3-.1015*q**4),cam=q=>-.16*q*(1-q);const up=range(0,1,30).map(q=>Q((q-.35)*c,(cam(q)-th(q))*c)),lo=range(0,1,30).reverse().map(q=>Q((q-.35)*c,(cam(q)+th(q))*c));let o='';const turn=f.cl*26,sepn=clamp((s.a-13)/5,0,1);for(const z of [-46,-26,26,46]){const p=[];for(let i=0;i<=40;i++){const x=14+(W-28)*i/40,q=(x-(cx-.35*c))/c,t=clamp(q,0,1),mid=Q((t-.35)*c,(cam(t)+(z<0?-1:1)*th(t))*c)[1]-cy,b=z*.75+mid*(q<0?Math.exp(q*4):1)*(1-(z<0?sepn*.75*t:0)),dn=q>1?(1-sepn)*turn*(1-Math.exp(-(q-1)*2.5)):0;p.push([x,cy+b+dn])}o+=pathOf(p,BLUE,1.6)}o+=area([...up,...lo],'#ece6da',1,INK);if(sepn>.2)for(let i=0;i<4;i++){const [x,y]=Q((.25+i*.28)*c,-22-i*4);o+=curl(x,y,7+i*2+sepn*3,i%2?1:-1)}const e=Q(-.1*c,0);o+=arrow(e[0],e[1],e[0],Math.max(8,e[1]-f.cl*46),WARM,4)+arrow(e[0],e[1],e[0]+f.cd*130+4,e[1],INK,3);return o+bar(W,196,'Lift coefficient',clamp(f.cl/1.7,0,1),WARM,num(f.cl,2))+bar(W,242,'Drag coefficient',f.cd/.4,INK,num(f.cd,3))+text(20,288,`lift/drag = ${num(f.ld,0)}`,'start')+rail(-3,22,W).draw(340,'Angle against the wind',num(s.a,1)+'°','','')},
 grips(s,W){return [grip('a',rail(-3,22,W).at(s.a),340,'Angle',num(s.a,1)+'°')]},
 move(s,id,x,y,W){return {a:clamp(snap(rail(-3,22,W).of(x),.5),-3,22)}},
 says(s){const f=this.facts(s);return s.a>15?'Stall! The air can not follow the upper side any more. The lift breaks down, and the drag shoots up. The pilot must lower the nose.':s.a<=-3?'No lift: the curved wing pushes no air down at −3°.':`The wing turns the air down, so the air pushes the wing up. Each degree adds about 0.1 to C_L. ${f.ld>20?'Here, the wing gives the most lift for its drag.':''}`},
 goals:[{text:'Find the greatest lift.',done(s){return wingLab.facts(s).cl>=1.47}},{text:'Make the wing stall.',done:s=>s.a>=18}],
};

const slowfLab={
 title:'How slowly can it fly?',hint:'Slow down. Then use the flaps and climb.',height:()=>390,start:{v:90,k:0,h:0},demo:u=>({v:snap(mix(90,55,wave(u)),1),k:0,h:0}),
 // W/A = 3000 N/m²
 facts({v,k,h}){const r=1.225*Math.exp(-h/9),cl=3000/(.5*r*v*v),m=k?2.4:1.5;return {r,cl,m,vs:Math.sqrt(6000/(r*m)),ok:cl<=m}},
 draw(s,W){const f=this.facts(s),cx=W/2,y=82,a=f.ok?clamp((f.cl-.3)*(s.k?6:9),0,15):0,c=W*.3,Q=(x,z)=>[cx+x*Math.cos(a/D)-z*Math.sin(a/D),y+x*Math.sin(a/D)+z*Math.cos(a/D)];const wingP=[[-.5,0],[-.46,-.07],[-.3,-.12],[0,-.11],[s.k?.28:.5,s.k?-.05:0],[s.k?.28:.5,.02],[-.3,.05]].map(p=>Q(p[0]*c,p[1]*c));let o=area(wingP,'#ece6da',1,INK);if(s.k)o+=area([[.3,-.04],[.52,.1],[.5,.12],[.3,.02]].map(p=>Q(p[0]*c,p[1]*c)),WARM,.5,INK);const L=f.ok?46:46*f.m/f.cl;o+=arrow(cx,y-14,cx,y-14-L,f.ok?BLUE:WARM,4)+arrow(cx,y+12,cx,y+58,INK,4)+text(cx+10,30,f.ok?'lift':'too little lift','start',f.ok?BLUE:WARM)+text(cx+10,y+56,'weight','start')+arrow(20,y,24+s.v*.5,y,BLUE,2.4);return o+bar(W,180,'C_L needed',Math.min(1,f.cl/2.6),f.ok?BLUE:WARM,num(f.cl,2))+line(20+(W-40)*f.m/2.6,174,20+(W-40)*f.m/2.6,196,INK,3)+text(20,232,`most: ${num(f.m,1)}`,'start')+text(W-14,232,`stalls below ${num(f.vs,0)} m/s`,'end',WARM)+rail(40,130,W).draw(276,'Speed',num(s.v,0)+' m/s','','')+rail(0,1,W).draw(326,'Flaps',s.k?'out':'in','','')+rail(0,11,W).draw(374,'Height',num(s.h,1)+' km','','')},
 grips(s,W){return [grip('v',rail(40,130,W).at(s.v),276,'Speed',num(s.v,0)+' m/s'),grip('k',rail(0,1,W).at(s.k),326,'Flaps',s.k?'out':'in'),grip('h',rail(0,11,W).at(s.h),374,'Height',num(s.h,1)+' km')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(40,130,W).of(x),1),40,130)}:id==='k'?{...s,k:clamp(Math.round(rail(0,1,W).of(x)),0,1)}:{...s,h:clamp(snap(rail(0,11,W).of(x),.5),0,11)}},
 says(s){const f=this.facts(s);return f.ok?`Lift must equal weight, so C_L·ρ·V² is fixed. Slower flight needs a larger C_L, by more angle or by flaps. ${s.h>5?'Up here, the air is thin, and the aircraft must fly faster.':''}`:'The wing can not give this C_L. The aircraft sinks, whatever the pilot pulls.'},
 goals:[{text:'Fly level with 48 m/s or less near the ground.',done(s){const f=slowfLab.facts(s);return s.v<=48&&f.ok&&s.h<1}},{text:'Fly at 10 km height without flaps, as slowly as possible.',done(s){const f=slowfLab.facts(s);return s.h===10&&!s.k&&f.ok&&s.v-f.vs<4}}],
};

const polarLab={
 title:'Too slow costs as much as too fast',hint:'Drag the speed. Then load the aircraft.',height:()=>380,start:{v:100,m:1},demo:u=>({v:snap(mix(40,115,wave(u)),1),m:1}),
 // friction 0.004 V², from lift 64000 m²/V² (kN-like units)
 facts({v,m}){const a=.004*v*v,b=64000*m*m/v/v;return {a,b,s:a+b,vb:Math.sqrt(4000*m),P:(a+b)*v}},
 draw(s,W){const f=this.facts(s),g=axes(W,220,180,30,120,0,90,[40,60,80,100],[30,60],'speed in m/s','drag'),C=(k,c,w)=>pathOf(range(30,120,90).map(v=>[g.X(v),g.Y(this.facts({v,m:s.m})[k])]).filter(p=>p[1]>=g.Y(90)),c,w);return g.svg+C('a',MUTED,2)+C('b',BLUE,2)+C('s',WARM,3.4)+line(g.X(s.v),g.Y(0),g.X(s.v),g.Y(Math.min(90,f.s)),MUTED,1,dash)+text(g.X(44),g.Y(80),'from lift','start',BLUE)+text(g.X(119),g.Y(20),'friction','end',MUTED)+text(20,286,`${num(f.a,0)} + ${num(f.b,0)} = ${num(f.s,0)}`,'start')+text(W-14,286,`power ${num(f.P/1000,2)}`,'end')+rail(.6,1.6,W).draw(346,'Weight',`${num(s.m,2)} ×`,'','')},
 grips(s,W){const g=axes(W,220,180,30,120,0,90,[],[],'','');return [grip('v',g.X(s.v),g.Y(Math.min(90,this.facts(s).s)),'Speed',num(s.v,0)+' m/s'),grip('m',rail(.6,1.6,W).at(s.m),346,'Weight',`${num(s.m,2)} ×`)]},
 move(s,id,x,y,W){const g=axes(W,220,180,30,120,0,90,[],[],'','');return id==='v'?{...s,v:clamp(snap(30+(x-g.X(30))/(g.X(120)-g.X(30))*90,1),34,120)}:{...s,m:clamp(snap(rail(.6,1.6,W).of(x),.05),.6,1.6)}},
 says(s){const f=this.facts(s);return Math.abs(f.a-f.b)<2.5?'Both parts are equal, so the sum is lowest. Here, the aircraft glides furthest, and it flies longest on its jet fuel.':s.v<f.vb?'Too slow: the wing must push hard on little air. Its tip whirls cost more than all friction.':'Too fast: friction grows with V² and rules.'},
 goals:[{text:'Find the lowest drag at normal weight.',done(s){return s.m===1&&Math.abs(s.v-63.2)<2}},{text:'Load 44% more. Find the best speed again.',done(s){return Math.abs(s.m-1.45)<.03&&Math.abs(s.v-polarLab.facts(s).vb)<2}}],
};

const spinLab={
 title:'Bend it like a free kick',hint:'Give the ball spin. Then change its speed.',height:()=>370,start:{w:0,v:25},demo:u=>({w:snap(mix(-10,10,wave(u)),.5),v:25}),
 // football 0.43 kg, R .11; C_L = 1/(2+V/(R w)) ; over 20 m
 facts({w,v}){const om=w*2*Math.PI,S=Math.abs(om)*.11/v,cl=S?1/(2+1/S):0,F=Math.sign(w)*cl*.6*v*v*Math.PI*.11**2,t=20/v;return {S,cl,F,t,y:.5*F/.43*t*t}},
 draw(s,W){const f=this.facts(s),x0=34,L=W-68,yc=88,X=q=>x0+L*q,Y=y=>yc-y*17;let o=free(rect(14,16,W-28,146,BLUE,.08))+line(X(1),yc-31,X(1),yc+31,INK,5)+line(X(0),yc,X(1),yc,MUTED,1.2,dash);for(const q of [-1,0,1,2])o+=dot(X(.47),yc+q*11-5,'#d9d2c3',5);o+=pathOf(range(0,1,40).map(q=>[X(q),Y(f.y*q*q)]),WARM,3);for(const q of [.3,.65]){const y=Y(f.y*q*q);if(Math.abs(f.F)>.2)o+=arrow(X(q),y,X(q),y-f.F*5,BLUE,2.6)}o+=`<circle cx="${n(X(0))}" cy="${yc}" r="13" fill="#fff" stroke="${INK}" stroke-width="2"/>`;if(s.w)o+=pathOf(range(0,1,16).map(q=>{const t=(s.w>0?-1:1)*(q*4)+1;return [X(0)+19*Math.cos(t),yc+19*Math.sin(t)]}),WARM,2.4);return o+text(X(1)+4,yc+48,'goal','middle')+bar(W,196,'Force to the side',Math.abs(f.F)/6,BLUE,num(Math.abs(f.F),1)+' N')+bar(W,242,'Curve over 20 m',Math.min(1,Math.abs(f.y)/5),WARM,num(Math.abs(f.y),1)+' m')+rail(-12,12,W).draw(302,'Spin',num(s.w,1)+' turns/s','','')+rail(12,40,W).draw(354,'Speed',num(s.v,0)+' m/s','','')},
 grips(s,W){return [grip('w',rail(-12,12,W).at(s.w),302,'Spin',num(s.w,1)+' turns/s'),grip('v',rail(12,40,W).at(s.v),354,'Speed',num(s.v,0)+' m/s')]},
 move(s,id,x,y,W){return id==='w'?{...s,w:clamp(snap(rail(-12,12,W).of(x),.5),-12,12)}:{...s,v:clamp(snap(rail(12,40,W).of(x),1),12,40)}},
 says(s){const f=this.facts(s);return s.w===0?'Without spin, both sides are the same. Give the ball some turns.':`On one side, the skin of the ball moves with the air, on the other side against it. The air leaves the ball at an angle, so the ball gets pushed the other way: ${num(Math.abs(f.y),1)} m over 20 m. ${s.v<20?'A slow ball has more time to curve.':'The estimate leaves out that the ball slows down.'}`},
 goals:[{text:'Curve the ball by 3 m.',done(s){return Math.abs(Math.abs(spinLab.facts(s).y)-3)<.2}},{text:'Get a force of 4 N or more to the lower side.',done(s){return spinLab.facts(s).F<=-4}}],
};

const tailLab={
 title:'The back decides',hint:'Stretch the body.',height:()=>360,start:{x:1},demo:u=>({x:snap(mix(1,8,wave(u)),.1)}),
 facts:({x})=>{const p=1.2*Math.exp(-1.1*x),f=.03+.012*x;return {p,f,s:p+f}},
 draw(s,W){const f=this.facts(s),h=19,L=2*h*s.x*.82,x0=48,cy=78;let o='';const nose=range(0,1,16).map(q=>[x0+h-h*Math.cos(q*Math.PI/2),-h*Math.sin(q*Math.PI/2)]),tail=s.x<=1.05?range(0,1,16).map(q=>[x0+h+h*Math.sin(q*Math.PI/2),-h*Math.cos(q*Math.PI/2)]):range(0,1,20).map(q=>[x0+h+(L-h+h*.4)*q,-h*(1-q**1.8)]);const U=[...nose,...tail],end=U[U.length-1][0],wk=clamp(f.p/.4,0,1);const B=x=>x<x0||x>end?(x>end?wk*h*.8:0):Math.max(x>x0+h?wk*h*.8:0,-U.reduce((p,q)=>Math.abs(q[0]-x)<Math.abs(p[0]-x)?q:p)[1]),sm=x=>[-18,-12,-6,0,6,12,18].reduce((t,q)=>t+B(x+q)/7,0);for(const g of [-1,1])for(const z of [10,24])o+=pathOf(range(14,W-14,60).map(x=>[x,cy+g*Math.hypot(z,sm(x)+z*.25)]),BLUE,1.5);o+=area([...U.map(p=>[p[0],cy+p[1]]),...U.slice().reverse().map(p=>[p[0],cy-p[1]])],'#ece6da',1,INK);if(wk>.12)for(let i=0;i<3;i++)if(end+16+i*26<W-20)o+=curl(end+14+i*26,cy+(i%2?6:-6)*wk,4+8*wk,i%2?1:-1);return o+bar(W,166,'Pressure drag from the wake',f.p/.45,WARM,num(f.p,3))+bar(W,212,'Friction on the skin',f.f/.45,BLUE,num(f.f,3))+bar(W,258,'Together, C_D',Math.min(1,f.s/.45),INK,num(f.s,3))+rail(1,8,W).draw(330,'Length against width',num(s.x,1),'','')},
 grips(s,W){return [grip('x',rail(1,8,W).at(s.x),330,'Length',num(s.x,1))]},
 move(s,id,x,y,W){return {x:clamp(snap(rail(1,8,W).of(x),.1),1,8)}},
 says(s){const f=this.facts(s);return s.x<1.6?'A short body leaves a wide wake with low pressure. This pulls it back.':s.x<3.4?'A slim tail lets the pressure rise slowly. The flow stays on, and the wake shrinks.':s.x<5.6?'Hardly any wake is left. Now, friction on the skin counts most. This is about the best length.':'More length only adds skin that rubs.'},
 goals:[{text:'Find the lowest drag.',done(s){return tailLab.facts(s).s<.0962}},{text:'Find the length at which both kinds of drag are equal.',done(s){const f=tailLab.facts(s);return Math.abs(f.p-f.f)<.006}}],
};

const towerLab={
 title:'Wind on a chimney',hint:'Raise the wind. Then change the diameter.',height:()=>390,start:{v:12,d:3},demo:u=>({v:snap(mix(4,40,wave(u)),.5),d:3}),
 // 50 m high, first own frequency 0.33·d Hz
 facts:({v,d})=>{const F=.7*.6*v*v*d*50/1000,f=.2*v/d,f0=.33*d;return {F,M:F*25/1000,f,f0,r:f/f0,vc:f0*d/.2}},
 draw(s,W){const f=this.facts(s),x=W*.4,y=172,w=s.d*4.6,hot=Math.abs(f.r-1)<.12,b=Math.min(20,f.F*.09);let o=line(14,y,W-14,y,INK,4)+area([...range(0,1,16).map(q=>[x-w/2*(1-q*.35)+b*q*q,y-150*q]),...range(0,1,16).reverse().map(q=>[x+w/2*(1-q*.35)+b*q*q,y-150*q])],hot?WARM:'#d9d2c3',1,INK);for(const h of [30,70,110,145])o+=arrow(16,y-h,24+s.v*1.4,y-h,BLUE,2.2);for(let i=0;i<4;i++){const xx=x+w/2+22+i*Math.min(36,(W-x-w/2-40)/4);o+=curl(xx,y-96+(i%2?-10:10),8+w*.12,i%2?1:-1,hot?WARM:MUTED)}return o+text(W-14,24,'whirls seen from above','end',MUTED)+bar(W,206,'Moment at the foot',Math.min(1,f.M/2.6),INK,num(f.M,2)+' MN·m')+bar(W,252,'Whirl frequency',Math.min(1,f.r/3),hot?WARM:BLUE,`${num(f.f,2)} of ${num(f.f0,2)} Hz`)+line(20+(W-40)/3,246,20+(W-40)/3,268,INK,2)+rail(2,45,W).draw(318,'Wind',num(s.v,1)+' m/s','','')+rail(1,6,W).draw(370,'Diameter',num(s.d,1)+' m','','')},
 grips(s,W){return [grip('v',rail(2,45,W).at(s.v),318,'Wind',num(s.v,1)+' m/s'),grip('d',rail(1,6,W).at(s.d),370,'Diameter',num(s.d,1)+' m')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(2,45,W).of(x),.5),2,45)}:{...s,d:clamp(snap(rail(1,6,W).of(x),.1),1,6)}},
 says(s){const f=this.facts(s);return Math.abs(f.r-1)<.12?`Danger! The whirls leave the chimney ${num(f.f,2)} times in a second, just as it likes to swing. It sways across the wind, more and more. A spiral around the top breaks up the whirls.`:`The steady push grows with V²: a storm decides here. But whirls can shake the chimney already at ${num(f.vc,1)} m/s.`},
 goals:[{text:'Find the wind that makes the chimney of 3 m swing.',done(s){return s.d===3&&Math.abs(towerLab.facts(s).r-1)<.05}},{text:'Choose a chimney that does not swing below 40 m/s.',done(s){return towerLab.facts(s).vc>=40}}],
};
export const wingLabs={'bod-plate':plateLab,'bod-miss':missLab,'bod-leave':leaveLab,'bod-wake':wakeLab,'bod-fall':fallLab,'bod-sink':sinkLab,'bod-bike':bikeLab,'bod-wing':wingLab,'bod-slow':slowfLab,'bod-polar':polarLab,'bod-spin':spinLab,'bod-tail':tailLab,'bod-tower':towerLab};
