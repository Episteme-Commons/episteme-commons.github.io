// Figures to play with for laminar and turbulent flow: dye, stress in a pipe, fourth power, profiles, wall law, ducts, gaps, loss against flow, inlet, falling film, mud, warm bearing and whirls.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI,G=9.81,lg=Math.log10;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;
const S=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const rnd=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5;return v-Math.floor(v)};

const LIQ=[['syrup',1e-3],['light oil',2e-5],['water',1e-6]];
const dyeLab={
 title:"Reynolds' experiment",hint:'Open the tap. Then change the pipe and the liquid.',height:()=>390,start:{v:.3,d:10,k:1},demo:u=>({v:snap(mix(.05,.6,wave(u)),.01),d:10,k:2}),
 facts:({v,d,k})=>({re:v*d/1000/LIQ[k][1],w:S((v*d/1000/LIQ[k][1]-2300)/1700)}),
 draw(s,W){const f=this.facts(s),y=88,H=16+s.d*.75,x0=16,x1=W-16;let o=free(rect(x0,y-H,x1-x0,2*H,BLUE,.13))+line(x0,y-H,x1,y-H,INK,3)+line(x0,y+H,x1,y+H,INK,3)+line(x0,y,x0+26,y,INK,5);const wob=(q,j)=>{let z=0;for(let i=1;i<6;i++)z+=Math.sin(q*(7+9*i)+i*i*1.7+j*(1+i*.8))/i;return z*.42};const P=range(0,1,120),a=q=>f.w*S(q*2.4)*H*.8;if(f.w>.02)for(let j=1;j<5;j++)o+=pathOf(P.filter(q=>q>.12*j).map(q=>[x0+26+q*(x1-x0-26),y+clamp(a(q)*wob(q,j),-H+3,H-3)]),WARM,1.1);o+=pathOf(P.map(q=>[x0+26+q*(x1-x0-26),y+clamp(a(q)*wob(q,0),-H+3,H-3)]),WARM,f.w>.5?1.6:3);
  return o+bar(W,172,'Reynolds number',clamp(lg(Math.max(1,f.re))/5,0,1),f.re<2300?BLUE:WARM,num(f.re,0))+line(20+(W-40)*lg(2300)/5,166,20+(W-40)*lg(2300)/5,188,INK,2)+text(20+(W-40)*lg(2300)/5,204,'2300','middle')+rail(0,1,W).draw(254,'Speed',num(s.v,2)+' m/s','','')+rail(5,40,W).draw(310,'Diameter',num(s.d,0)+' mm','','')+rail(0,2,W).draw(366,'Liquid',LIQ[s.k][0],'','')},
 grips(s,W){return [grip('v',rail(0,1,W).at(s.v),254,'Speed',num(s.v,2)+' m/s'),grip('d',rail(5,40,W).at(s.d),310,'Diameter',num(s.d,0)+' mm'),grip('k',rail(0,2,W).at(s.k),366,'Liquid',LIQ[s.k][0])]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(0,1,W).of(x),.01),.01,1)}:id==='d'?{...s,d:clamp(snap(rail(5,40,W).of(x),1),5,40)}:{...s,k:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){const f=this.facts(s);return f.re<2300?`The dye stays a thin line: the flow is laminar. Viscosity calms each small disturbance. ${s.k<2?'Try water.':''}`:f.re<4000?'In between, the line breaks up in some places and calms down again.':'Whirls carry the dye through the whole pipe: the flow is turbulent. Speed, size and low viscosity all help the disturbances to grow.'},
 goals:[{text:'Make water turbulent in the pipe of 10 mm.',done(s){return s.k===2&&s.d===10&&dyeLab.facts(s).re>=4000}},{text:'Keep water laminar with 0.1 m/s or more.',done(s){return s.k===2&&s.v>=.1&&dyeLab.facts(s).re<2300}}],
};

const plugLab={
 title:'A plug of oil inside the pipe',hint:'Drag the edge of the plug.',height:()=>370,start:{r:.5},demo:u=>({r:snap(mix(.05,1,wave(u)),.02)}),
 // R = 20 mm, L = 1 m, dp = 4 kPa, mu = 0.2: tau_w = 40 Pa, u_max = 2 m/s
 facts:({r})=>({push:4000*Math.PI*(.02*r)**2,tau:40*r,u:2*(1-r*r),A:2*Math.PI*.02*r}),
 draw(s,W){const f=this.facts(s),y=84,R=58,x0=16,x1=W*.56,r=R*s.r;let o=free(rect(x0,y-R,x1-x0,2*R,BLUE,.12))+line(x0,y-R,x1,y-R,INK,4)+line(x0,y+R,x1,y+R,INK,4)+rect(x0+24,y-r,x1-x0-48,2*r,WARM,.3)+arrow(x0,y,x0+22,y,BLUE,5);for(const g of [-1,1])for(const q of [.35,.6])o+=arrow(x0+(q+.14)*(x1-x0),y+g*r,x0+(q+.14)*(x1-x0)-6-26*s.r,y+g*r,WARM,3);const a=x1+20,w=W-a-16;o+=line(a,y-R,a,y+R,INK,1.4)+pathOf(range(-1,1,40).map(q=>[a+w*(1-q*q),y+R*q]),BLUE,3)+line(a,y,a+w,y-R,WARM,2.4)+line(a,y,a+w,y+R,WARM,2.4)+dot(a+w*(1-s.r**2),y-r,BLUE)+dot(a+w*s.r,y-r,WARM);return o+text(a,164,'speed','start',BLUE)+text(W-14,164,'stress','end',WARM)+bar(W,206,'Pressure pushes the plug',f.push/5.03,BLUE,num(f.push,2)+' N')+bar(W,252,'Stress at its side',f.tau/40,WARM,num(f.tau,0)+' Pa')+bar(W,298,'Speed at its side',f.u/2,BLUE,num(f.u,2)+' m/s')+text(20,348,`radius ${num(20*s.r,1)} mm`,'start')},
 grips(s,W){return [grip('r',W*.56-34,84-58*s.r,'Radius of the plug',num(20*s.r,1)+' mm')]},
 move(s,id,x,y){return {r:clamp(snap(Math.abs(84-y)/58,.02),.04,1)}},
 says(s){const f=this.facts(s);return `The pressure pushes on the end, Δp·πr². The friction holds the side, τ·2πrL. The end grows with r², the side with r. So the stress must grow evenly with r: ${num(f.tau,0)} Pa here. ${s.r>.96?'At the wall, the speed is zero and the stress is largest.':'More stress means a steeper profile, and adding up gives a parabola.'}`},
 goals:[{text:'Find where the speed is half of that in the middle.',done(s){return Math.abs(plugLab.facts(s).u-1)<.05}},{text:'Find the largest stress.',done:s=>s.r===1}],
};

const fourLab={
 title:'The fourth power',hint:'Drag the wall of the blood vessel. Then share the area between many tubes.',height:()=>370,start:{r:1,k:1},demo:u=>({r:snap(mix(1,.5,wave(u)),.01),k:1}),
 facts:({r,k})=>({q:r**4/k,p:k/r**4,a:r*r}),
 draw(s,W){const f=this.facts(s),cx=W/2,cy=92,R=70;let o=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="4 4"/>`;if(s.k===1)o+=`<circle cx="${cx}" cy="${cy}" r="${n(R*s.r)}" fill="${WARM}" fill-opacity=".35" stroke="${INK}" stroke-width="4"/>`;else{const a=R*s.r/Math.sqrt(s.k),m=Math.ceil(Math.sqrt(s.k)),st=2*a+3;for(let i=0;i<s.k;i++){const row=Math.floor(i/m),col=i%m,rows=Math.ceil(s.k/m),cnt=row===rows-1?s.k-m*(rows-1):m;o+=`<circle cx="${n(cx+(col-(cnt-1)/2)*st)}" cy="${n(cy+(row-(rows-1)/2)*st)}" r="${n(a)}" fill="${WARM}" fill-opacity=".35" stroke="${INK}" stroke-width="2.4"/>`}}return o+bar(W,196,'Open area',f.a,MUTED,num(100*f.a,0)+'%')+bar(W,242,'Flow with the same pressure',f.q,WARM,num(100*f.q,f.q<.1?1:0)+'%')+text(20,290,'pressure for the full flow','start')+text(W-14,290,`${num(f.p,1)} ×`,'end',WARM)+rail(1,16,W).draw(346,'The area is shared by',s.k===1?'one tube':`${s.k} tubes`,'','')},
 grips(s,W){return [grip('r',W/2+70*s.r*Math.cos(.7),92-70*s.r*Math.sin(.7),'Radius',num(100*s.r,0)+'%'),grip('k',rail(1,16,W).at(s.k),346,'Tubes',String(s.k))]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(Math.hypot(x-W/2,y-92)/70,.01),.3,1)}:{...s,k:clamp(Math.round(rail(1,16,W).of(x)),1,16)}},
 says(s){const f=this.facts(s);return `${s.k>1?`${s.k} thin tubes with the same area have far more wall, so only ${num(100/s.k,0)}% as much would flow through them. `:''}${num(100*s.r,0)}% of the radius means ${num(100*f.a,0)}% of the area, but ${num(100*s.r**4,0)}% of the flow. The narrow tube has less room, and all of its fluid is close to a wall.`},
 goals:[{text:'Halve the flow of one tube. How little does it take?',done(s){return s.k===1&&Math.abs(fourLab.facts(s).q-.5)<.03}},{text:'Share the area so that only a tenth flows.',done(s){return s.k>1&&Math.abs(fourLab.facts(s).q-.1)<.02}}],
};

// Turbulent profile: power law with 1/n, n from Re; laminar parabola below 2300. Mean speed 1
const flatLab={
 title:'Same flow, two faces',hint:'Drag the Reynolds number.',height:()=>340,start:{re:3},demo:u=>({re:snap(mix(3,6,wave(u)),.05)}),
 facts({re}){const Re=10**re,lam=Re<2300,k=lam?0:clamp(6+(re-3.6)*1.15,6,10),mid=lam?2:(k+1)*(2*k+1)/(2*k*k),f=lam?64/Re:.316/Re**.25,fl=64/Re;return {Re,lam,k,mid,f,ratio:f/fl}},
 draw(s,W){const f=this.facts(s),y=92,R=62,x0=34,L=(W-90)/2,u=q=>f.lam?2*(1-q*q):f.mid*Math.max(0,1-Math.abs(q))**(1/f.k),P=range(-1,1,120);let o=line(x0-14,y-R,W-14,y-R,INK,4)+line(x0-14,y+R,W-14,y+R,INK,4)+pathOf(P.map(q=>[x0+L*2*(1-q*q),y+R*q]),MUTED,1.6,dash)+area([[x0,y-R],...P.map(q=>[x0+L*u(q),y+R*q]),[x0,y+R]],BLUE,.2,'none')+pathOf([[x0,y-R],...P.map(q=>[x0+L*u(q),y+R*q]),[x0,y+R]],BLUE,3)+line(x0,y-R,x0,y+R,INK,1.4);for(const q of [-.8,-.4,0,.4,.8])o+=arrow(x0,y+R*q,x0+L*u(q),y+R*q,BLUE,1.8);return o+line(x0+L,y-R,x0+L,y+R,WARM,1.6,dash)+text(x0+L,176,'mean','middle',WARM)+text(20,204,`middle ${num(f.mid,2)} × mean`,'start',BLUE)+text(W-14,204,f.lam?'laminar':'turbulent','end')+bar(W,244,'Friction, against a laminar flow',clamp(lg(f.ratio+1)/3,0,1),WARM,`${num(f.ratio,1)} ×`)+rail(2.5,6,W).draw(312,'Reynolds number',num(f.Re,0),'','')},
 grips(s,W){return [grip('re',rail(2.5,6,W).at(s.re),312,'Reynolds number',num(10**s.re,0))]},
 move(s,id,x,y,W){return {re:clamp(snap(rail(2.5,6,W).of(x),.05),2.5,6)}},
 says(s){const f=this.facts(s);return f.lam?'In layers, the fluid forms a parabola. The middle is twice as fast as the mean. It is the calmest way to flow, with the least friction.':`Whirls carry fast fluid to the wall and slow fluid back. The profile gets flat in the middle and steep at the wall. The friction is ${num(f.ratio,1)} times as large as in a laminar flow at the same Re (dashed), if that were possible.`},
 goals:[{text:'Find a flow in which the middle is only 20% faster than the mean.',done(s){return Math.abs(flatLab.facts(s).mid-1.2)<.02}},{text:'Find where the whirls make 30 times the friction.',done(s){return Math.abs(flatLab.facts(s).ratio/30-1)<.12}}],
};

const layerLab={
 title:'A walk away from the wall',hint:'Drag the point away from the wall.',height:()=>370,start:{y:0.3},demo:u=>({y:snap(mix(0,3,wave(u)),.05)}),
 // y+ from 1 to 1000, Spalding's law
 facts({y}){const Y=10**y;let lo=0,hi=40;const F=u=>u+Math.exp(-.41*5)*(Math.exp(.41*u)-1-.41*u-(.41*u)**2/2-(.41*u)**3/6);for(let i=0;i<60;i++){const m=(lo+hi)/2;F(m)<Y?lo=m:hi=m}const u=lo,e=.41*Math.exp(-.41*5)*(Math.exp(.41*u)-1-.41*u-(.41*u)**2/2);return {Y,u,vis:1/(1+e)}},
 draw(s,W){const f=this.facts(s),g=axes(W,226,180,0,3,0,28,[],[10,20],'distance y⁺','u / u*');let o=free(rect(g.X(0),g.Y(28),g.X(lg(5))-g.X(0),g.Y(0)-g.Y(28),BLUE,.14))+free(rect(g.X(lg(5)),g.Y(28),g.X(lg(30))-g.X(lg(5)),g.Y(0)-g.Y(28),MUTED,.1))+g.svg;[[0,'1'],[1,'10'],[2,'100'],[3,'1000']].forEach(([q,t])=>o+=text(g.X(q),244,t,'middle',MUTED));return o+pathOf(range(0,lg(14),30).map(q=>[g.X(q),g.Y(10**q)]),BLUE,1.6,dash)+pathOf(range(lg(7),3,30).map(q=>[g.X(q),g.Y(Math.log(10**q)/.41+5)]),WARM,1.6,dash)+pathOf(range(0,3,60).map(q=>[g.X(q),g.Y(this.facts({y:q}).u)]),INK,3)+dot(g.X(s.y),g.Y(f.u),WARM)+text(W-20,204,f.Y<5?'viscous layer':f.Y<30?'in between':'log layer','end',f.Y<5?BLUE:f.Y<30?INK:WARM)+bar(W,298,'Stress carried by viscosity',f.vis,BLUE,num(100*f.vis,0)+'%')+bar(W,344,'Stress carried by whirls',1-f.vis,WARM,num(100*(1-f.vis),0)+'%')},
 grips(s,W){const g=axes(W,226,180,0,3,0,28,[],[],'','');return [grip('y',g.X(s.y),g.Y(this.facts(s).u),'Distance',`y⁺ = ${num(10**s.y,0)}`)]},
 move(s,id,x,y,W){const g=axes(W,226,180,0,3,0,28,[],[],'','');return {y:clamp(snap((x-g.X(0))/(g.X(3)-g.X(0))*3,.05),0,3)}},
 says(s){const f=this.facts(s);return `At y⁺ = ${num(f.Y,0)}, the speed is ${num(f.u,1)}·u*. ${f.Y<5?'So close to the wall, there is no room for whirls. The profile is a straight line, u/u* = y⁺.':f.Y<30?'Both kinds of friction work here. In this thin layer, the whirls are born.':'Whirls carry the stress now. The speed follows a logarithm, which is the same for pipes, wings and rivers.'} In water with u* = 0.05 m/s, this is ${num(f.Y*.02,2)} mm from the wall.`},
 goals:[{text:'Find where viscosity and whirls carry the same stress.',done(s){return Math.abs(layerLab.facts(s).vis-.5)<.07}},{text:'Find where the speed is 15·u*.',done(s){return Math.abs(layerLab.facts(s).u-15)<.4}}],
};

const ductLab={
 title:'How wide is a channel that is not round?',hint:'Drag the corner. The area stays at 100 cm².',height:()=>380,start:{a:10},demo:u=>({a:snap(mix(10,40,wave(u)),1)}),
 facts:({a})=>{const b=100/a,P=2*(a+b);return {b,P,d:400/P,re:400/P*100}},
 draw(s,W){const f=this.facts(s),k=Math.min(6.2,(W-40)/42),cx=W/2,cy=100,w=s.a*k,h=f.b*k,r=f.d*k/2;return rect(cx-w/2,cy-h/2,w,h,BLUE,.25)+`<rect x="${n(cx-w/2)}" y="${n(cy-h/2)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${WARM}" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${n(r)}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>`+text(20,214,`${num(s.a,0)} cm × ${num(f.b,1)} cm`,'start')+text(W-14,214,`edge ${num(f.P,0)} cm`,'end',WARM)+bar(W,250,'Hydraulic diameter 4·A/edge',f.d/11.3,BLUE,num(f.d,1)+' cm')+bar(W,300,'Friction loss, against a square',Math.min(1,10/f.d/5),WARM,`${num(10/f.d,2)} ×`)+text(20,356,'dashed: the pipe that acts the same','start')},
 grips(s,W){const f=this.facts(s),k=Math.min(6.2,(W-40)/42);return [grip('a',W/2+s.a*k/2,100-f.b*k/2,'Width',num(s.a,0)+' cm')]},
 move(s,id,x,y,W){return {a:clamp(snap(2*(x-W/2)/Math.min(6.2,(W-40)/42),1),7,40)}},
 says(s){const f=this.facts(s);return `The pressure pushes on the area, and the wall holds back along the edge. So their ratio counts: d = 4·A/edge = ${num(f.d,1)} cm. ${s.a>25?'A flat channel has much wall for little area. It loses far more pressure at the same speed.':s.a===10?'For a square, this is just its side.':'The flatter it gets, the smaller this diameter.'} Use it for Re and for the loss in turbulent flow.`},
 goals:[{text:'Halve the hydraulic diameter of the square.',done(s){return Math.abs(ductLab.facts(s).d-5)<.15}},{text:'Make a tall channel. Does it matter which side is the long one?',done(s){return s.a<10}}],
};

const gapLab={
 title:'Pull with the wall, push with pressure',hint:'Drag the pressure to both sides.',height:()=>340,start:{p:.3},demo:u=>({p:snap(mix(-2,1.5,wave(u)),.05)}),
 // Upper wall moves with V = 1; u = Y + 3 p Y (1-Y); Q = 1/2 + p/2
 facts:({p})=>({q:.5+p/2,low:1+3*p,up:1-3*p,back:p<-1/3}),
 draw(s,W){const f=this.facts(s),y0=176,H=128,x0=W*.42,k=W*.24,u=q=>q+3*s.p*q*(1-q),P=range(0,1,50);let o=line(16,y0,W-16,y0,INK,5)+line(16,y0-H,W-16,y0-H,INK,5)+arrow(W-90,y0-H-14,W-30,y0-H-14,INK,3)+area([[x0,y0],...P.map(q=>[x0+k*u(q),y0-H*q]),[x0,y0-H]],BLUE,.2,'none')+line(x0,y0,x0,y0-H,INK,1.4)+line(x0,y0,x0+k,y0-H,MUTED,1.6,dash)+pathOf(P.map(q=>[x0+k*u(q),y0-H*q]),BLUE,3);for(const q of [.15,.3,.45,.6,.75,.9]){const v=u(q);if(Math.abs(v)>.06)o+=arrow(x0,y0-H*q,x0+k*v,y0-H*q,v<0?WARM:BLUE,2)}return o+bar(W,214,'Flow through the gap',Math.abs(f.q)/1.5,f.q<0?WARM:BLUE,`${num(f.q,2)} V·h`)+text(20,258,`stress below ${num(f.low,1)}`,'start')+text(W-14,258,`above ${num(f.up,1)} μV/h`,'end')+rail(-2,2,W).draw(312,'Pressure',Math.abs(s.p)<.01?'none':s.p>0?'pushes forward':'pushes back','','')},
 grips(s,W){return [grip('p',rail(-2,2,W).at(s.p),312,'Pressure',num(s.p,2))]},
 move(s,id,x,y,W){return {p:clamp(snap(rail(-2,2,W).of(x),.05),-2,2)}},
 says(s){const f=this.facts(s);return `The straight line of the moving wall and the parabola of the pressure simply add up. ${Math.abs(f.q)<.03?'Now both cancel: nothing flows through, although the oil moves. This happens inside a bearing.':f.back?'Near the resting wall, the oil flows backwards.':s.p>1/3?'In the middle, the oil is faster than the wall.':'All the oil moves forwards.'}`},
 goals:[{text:'Stop the flow through the gap.',done(s){return Math.abs(gapLab.facts(s).q)<.03}},{text:'Free the resting wall from any stress.',done(s){return Math.abs(gapLab.facts(s).low)<.1}}],
};

const lossLab={
 title:'Double the flow. What does the loss do?',hint:'Drag the flow. Then make the wall rough.',height:()=>390,start:{q:2.8,k:0},demo:u=>({q:snap(mix(2.6,5.8,wave(u)),.05),k:0}),
 // f from 64/Re, or Haaland with roughness k*0.02 of d; blended between 2300 and 4000
 f(Re,k){const l=64/Re,t=k<.001?.316/Re**.25:(-1.8*lg((k*.02/3.7)**1.11+6.9/Re))**-2;const t0=Re>1e5&&k<.001?(-1.8*lg(6.9/Re))**-2:t;return Re<2300?l:Re>4000?t0:mix(l,t0,(Re-2300)/1700)},
 facts({q,k}){const R=10**q,h=r=>this.f(r,k)*r*r;return {R,h:h(R),two:h(2*R)/h(R),f:this.f(R,k)}},
 draw(s,W){const f=this.facts(s),g=axes(W,226,184,2.5,6.3,4,11,[],[],'flow (each line ×10)','loss (each line ×100)');let o=g.svg;for(const q of [3,4,5,6])o+=line(g.X(q),g.Y(4),g.X(q),g.Y(11),MUTED,.7);for(const q of [6,8,10])o+=line(g.X(2.5),g.Y(q),g.X(6.3),g.Y(q),MUTED,.7);const H=q=>lg(this.f(10**q,s.k)*10**(2*q));return o+pathOf(range(2.5,6.3,120).map(q=>[g.X(q),g.Y(clamp(H(q),4,11))]),BLUE,3)+line(g.X(s.q),g.Y(H(s.q)),g.X(s.q+lg(2)),g.Y(H(s.q)),INK,2)+line(g.X(s.q+lg(2)),g.Y(H(s.q)),g.X(s.q+lg(2)),g.Y(clamp(H(s.q+lg(2)),4,11)),WARM,4)+text(20,284,`Re = ${num(f.R,0)}`,'start')+text(W-14,284,`twice the flow: ${num(f.two,1)} × the loss`,'end',WARM)+rail(0,1,W).draw(346,'Wall',s.k<.001?'smooth':`bumps ${num(s.k*2,1)}% of d`,'','')},
 grips(s,W){const g=axes(W,226,184,2.5,6.3,4,11,[],[],'','');return [grip('q',g.X(s.q),g.Y(clamp(lg(this.f(10**s.q,s.k)*10**(2*s.q)),4,11)),'Flow',`Re = ${num(10**s.q,0)}`),grip('k',rail(0,1,W).at(s.k),346,'Wall',num(s.k*2,1)+'%')]},
 move(s,id,x,y,W){const g=axes(W,226,184,2.5,6.3,4,11,[],[],'','');return id==='q'?{...s,q:clamp(snap(2.5+(x-g.X(2.5))/(g.X(6.3)-g.X(2.5))*3.8,.05),2.5,6)}:{...s,k:clamp(snap(rail(0,1,W).of(x),.05),0,1)}},
 says(s){const f=this.facts(s);return f.R*2<=2300?'Laminar: twice the flow needs exactly twice the pressure.':f.R<4000?'Here, the flow changes its kind. The loss jumps up.':f.two>3.9?'The wall is fully rough. The bumps stand in the flow like small bodies, and the loss grows with the square: 4 times.':`Turbulent over a ${s.k<.001?'smooth':'slightly rough'} wall: ${num(f.two,1)} times. The slope of the curve tells you the kind of flow, without looking into the pipe.`},
 goals:[{text:'Find a smooth flow with a factor of 3.4.',done(s){return s.k===0&&Math.abs(lossLab.facts(s).two-3.36)<.05}},{text:'Find a flow with a factor of almost 4.',done(s){const f=lossLab.facts(s);return f.R>4000&&f.two>3.95}}],
};

const inletLab={
 title:'The flow needs a run-up',hint:'Walk along the pipe. Then change the Reynolds number.',height:()=>350,start:{x:10,re:500},demo:u=>({x:snap(mix(0,60,wave(u)),1),re:800}),
 // x in diameters; laminar length 0.06 Re, turbulent 25 d
 facts({x,re}){const L=re<2300?.06*re:25;return {L,g:Math.min(1,Math.sqrt(x/L)),done:x>=L}},
 u(q,g){const e=Math.max(.02,g),t=(1-Math.abs(q))/e,shape=t>=1?1:2*t-t*t;return shape},
 draw(s,W){const f=this.facts(s),y=88,R=52,x0=20,L=W-56,k=L/90,X=x=>x0+x*k;let o=free(rect(x0,y-R,L+16,2*R,BLUE,.1))+line(x0,y-R,x0+L+16,y-R,INK,4)+line(x0,y+R,x0+L+16,y+R,INK,4);const e=Math.min(90,f.L),B=range(0,1,40).map(q=>[X(e*q),y-R+R*Math.sqrt(q*e/f.L)]);o+=pathOf(B,WARM,2,dash)+pathOf(B.map(p=>[p[0],2*y-p[1]]),WARM,2,dash);const mean=g=>{let a=0;for(let i=0;i<100;i++){const r=(i+.5)/100;a+=2*r*this.u(r,g)/100}return a},m=mean(f.g),kk=15,P=range(-1,1,50);o+=area([[X(s.x),y-R],...P.map(q=>[X(s.x)+kk*this.u(q,f.g)/m,y+R*q]),[X(s.x),y+R]],BLUE,.45,'none')+line(X(s.x),y-R,X(s.x),y+R,INK,1.6);return o+text(20,170,'dashed: edge of the slowed layer','start',WARM)+bar(W,210,'Middle, against the mean',1/m/2,BLUE,`${num(1/m,2)} ×`)+text(20,254,`run-up ${num(f.L,0)} diameters`,'start')+rail(100,3000,W).draw(312,'Reynolds number',num(s.re,0),'','')},
 grips(s,W){return [grip('x',20+s.x*(W-56)/90,88,'Place',`${num(s.x,0)} d`),grip('re',rail(100,3000,W).at(s.re),312,'Re',num(s.re,0))]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap((x-20)/((W-56)/90),1),0,88)}:{...s,re:clamp(snap(rail(100,3000,W).of(x),50),100,3000)}},
 says(s){const f=this.facts(s);return `At the inlet, all the fluid is equally fast. The wall slows the outer layers first, so the middle must speed up. ${f.done?'Here, the profile no longer changes.':'Here, the profile still changes, and the loss is larger than the formula says.'} ${s.re<2300?`Laminar flow needs 0.06·Re = ${num(f.L,0)} diameters.`:'Whirls mix so well that about 25 diameters are enough.'}`},
 goals:[{text:'Find a flow that is ready after 12 diameters.',done(s){return Math.abs(inletLab.facts(s).L-12)<=1&&s.x>=12}},{text:'Find a laminar flow that needs more than 100 diameters.',done(s){return s.re<2300&&inletLab.facts(s).L>100}}],
};

const filmLab={
 title:'Paint on a wall',hint:'Make the layer thicker. Then tilt the wall.',height:()=>390,start:{h:.2,a:90},demo:u=>({h:snap(mix(.05,.5,wave(u)),.01),a:90}),
 // rho = 1200, mu = 2 Pa s, h in mm
 facts({h,a}){const g=1200*G*Math.sin(a/D),H=h/1000;return {u:g*H*H/2/2*1000,q:g*H**3/3/2,tau:g*H}},
 draw(s,W){const f=this.facts(s),c=Math.cos(s.a/D),v=Math.sin(s.a/D),ox=W*.6,oy=176,L=140,t=16+s.h*90,P=(x,y)=>[ox-L*x*c-t*y*v,oy-L*x*v-t*y*c*1];const q0=.38;let o=line(...P(0,0),...P(1,0),INK,7)+area([P(0,0),P(1,0),P(1,1),P(0,1)],BLUE,.25,'none')+line(...P(0,1),...P(1,1),BLUE,2);const k=Math.min(70,14+f.u*2.2)/L;o+=pathOf(range(0,1,30).map(y=>P(q0+.45-k*(2*y-y*y),y)),WARM,3)+line(...P(q0+.45,0),...P(q0+.45,1),MUTED,1.4,dash);for(const y of [.35,.65,.95])o+=arrow(...P(q0+.45,y),...P(q0+.45-k*(2*y-y*y),y),WARM,2.4);return o+line(ox,oy,ox-60,oy,MUTED,1.2,dash)+text(20,30,`surface ${num(f.u,f.u<1?2:1)} mm/s`,'start',WARM)+text(20,216,'in one minute','start',MUTED)+text(W-14,216,`${num(f.u*60,0)} mm`,'end',WARM)+bar(W,250,'Stress at the wall',Math.min(1,f.tau/6),INK,num(f.tau,1)+' Pa')+rail(.05,.5,W).draw(316,'Thickness of the layer',num(s.h,2)+' mm','','')+rail(5,90,W).draw(370,'Slope of the wall',num(s.a,0)+'°','','')},
 grips(s,W){return [grip('h',rail(.05,.5,W).at(s.h),316,'Thickness',num(s.h,2)+' mm'),grip('a',rail(5,90,W).at(s.a),370,'Slope',num(s.a,0)+'°')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(.05,.5,W).of(x),.01),.05,.5)}:{...s,a:clamp(snap(rail(5,90,W).of(x),5),5,90)}},
 says(s){const f=this.facts(s);return `Each layer carries the weight of all layers outside of it. So the stress is largest at the wall, and the surface is fastest: ${num(f.u,2)} mm/s. Twice the thickness means 4 times this speed and 8 times the flow. This is why two thin coats are better than a thick one.`},
 goals:[{text:'Make a tear that runs 30 mm in one minute.',done(s){return Math.abs(filmLab.facts(s).u*60-30)<3}},{text:'Bring the speed of the surface to about 1/4 with the thickness alone.',done:s=>s.a===90&&Math.abs(s.h-.1)<.006}],
};

const mudLab={
 title:'Mud that will not flow',hint:'Raise the pressure. Then change the mud.',height:()=>370,start:{p:1,y:10},demo:u=>({p:snap(mix(0,1.5,wave(u)),.05),y:10}),
 // R = 50 mm, plastic viscosity 0.05 Pa s; p = pressure fall in kPa/m
 facts({p,y}){const tw=p*1000*.05/2,c=tw>0?y/tw:9,flow=c<1,U=q=>flow?tw*.05/2/.05*((q<=c?(1-c)**2:(1-c)**2-(q-c)**2)):0;const a=Math.min(1,c);return {tw,c,flow,U,um:U(0),ratio:flow?1-4/3*a+a**4/3:0}},
 draw(s,W){const f=this.facts(s),y=90,R=58,x0=70,x1=W-16,k=(x1-x0-20)/22;let o=line(16,y-R,x1,y-R,INK,4)+line(16,y+R,x1,y+R,INK,4)+free(rect(16,y-R,x1-16,2*R,WARM,.1));const c=Math.min(1,f.c);o+=free(rect(16,y-R*c,x1-16,2*R*c,WARM,.28));const L=v=>Math.min(x1-x0-8,v*k);o+=line(x0,y-R,x0,y+R,INK,1.4)+pathOf(range(-1,1,80).map(q=>[x0+L(f.U(Math.abs(q))),y+R*q]),BLUE,3)+(f.flow&&L(f.um)>14?[-.8,-.4,0,.4,.8].map(q=>L(f.U(Math.abs(q)))>8?arrow(x0,y+R*q,x0+L(f.U(Math.abs(q))),y+R*q,BLUE,2):'').join(''):'');return o+text(x1,172,f.flow?`core ${num(100*c,0)}% of the radius`:'stands still','end',WARM)+bar(W,206,'Stress at the wall',Math.min(1,f.tw/50),INK,num(f.tw,1)+' Pa')+line(20+(W-40)*s.y/50,200,20+(W-40)*s.y/50,222,WARM,3)+text(20,254,f.flow?`middle ${num(f.um,1)} m/s`:'0 m/s','start',BLUE)+rail(0,2,W).draw(302,'Fall of pressure',num(s.p*1000,0)+' Pa/m','','')+rail(0,40,W).draw(352,'Stress to start the mud',num(s.y,0)+' Pa','','')},
 grips(s,W){return [grip('p',rail(0,2,W).at(s.p),302,'Pressure',num(s.p*1000,0)+' Pa/m'),grip('y',rail(0,40,W).at(s.y),352,'Mud',num(s.y,0)+' Pa')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(0,2,W).of(x),.05),0,2)}:{...s,y:clamp(snap(rail(0,40,W).of(x),1),0,40)}},
 says(s){const f=this.facts(s);return s.y===0?'Without a starting stress, this is a normal liquid with its parabola.':!f.flow?`The stress at the wall is only ${num(f.tw,1)} Pa, less than the mud needs. It holds like a solid body.`:`Where the stress stays below ${num(s.y,0)} Pa, the mud moves as a solid core, ${num(100*f.c,0)}% of the radius. Only the ring at the wall is sheared. Toothpaste, fresh concrete and drilling mud flow like this.`},
 goals:[{text:'Find the pressure at which the mud of 10 Pa just stands still.',done(s){return s.y===10&&s.p===.4}},{text:'Let a core of a quarter of the radius slide through.',done(s){const f=mudLab.facts(s);return f.flow&&s.y>0&&Math.abs(f.c-.25)<.03}}],
};

const warmLab={
 title:'How hot does a bearing get?',hint:'Change the speed. Then change the gap.',height:()=>390,start:{v:5,h:.06},demo:u=>({v:snap(mix(1,14,wave(u)),.5),h:.06}),
 // Area 0.01 m², oil 0.1 Pa s at 40 °C falling by half each 15 K, cooling 6 W/K, room 20 °C
 heat({v,h},T){return .1*2**(-(T-40)/15)*v*v*.01/(h/1000)},
 facts(s){let a=20,b=400;for(let i=0;i<60;i++){const m=(a+b)/2;this.heat(s,m)>6*(m-20)?a=m:b=m}return {T:a,P:6*(a-20),mu:.1*2**(-(a-40)/15),cold:this.heat(s,40)}},
 draw(s,W){const f=this.facts(s),g=axes(W,220,176,20,120,0,600,[40,80,120],[200,400],'oil in °C','W');return g.svg+pathOf(range(20,120,80).map(T=>[g.X(T),g.Y(this.heat(s,T))]).filter(p=>p[1]>=g.Y(600)),WARM,3)+line(g.X(20),g.Y(0),g.X(120),g.Y(600),BLUE,3)+(f.T<=120?dot(g.X(f.T),g.Y(f.P),INK,6):'')+text(W-16,44,'cooling','end',BLUE)+text(W-16,64,'friction','end',WARM)+text(20,286,`${num(f.T,0)} °C`,'start',f.T>90?WARM:BLUE)+text(W-14,286,`${num(f.P,0)} W, oil ${num(f.mu*1000,0)} mPa·s`,'end')+rail(0,16,W).draw(336,'Speed of the shaft',num(s.v,1)+' m/s','','')+rail(.02,.2,W).draw(376,'Gap',num(s.h*1000,0)+' µm','','')},
 grips(s,W){return [grip('v',rail(0,16,W).at(s.v),336,'Speed',num(s.v,1)+' m/s'),grip('h',rail(.02,.2,W).at(s.h),376,'Gap',num(s.h*1000,0)+' µm')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(0,16,W).of(x),.5),0,16)}:{...s,h:clamp(snap(rail(.02,.2,W).of(x),.01),.02,.2)}},
 says(s){const f=this.facts(s);return `Friction heats the oil, warm oil rubs less, and the bearing finds its own temperature: ${num(f.T,0)} °C. With the cold oil of 40 °C you would expect ${num(f.cold,0)} W, but it is ${num(f.P,0)} W. ${f.T>90?'This is too hot. Most oils should stay below 90 °C.':'You can never calculate the friction without the temperature.'}`},
 goals:[{text:'Bring the oil to 80 °C.',done(s){return Math.abs(warmLab.facts(s).T-80)<2}},{text:'Run at 10 m/s and stay below 65 °C.',done(s){return s.v===10&&warmLab.facts(s).T<65}}],
};

const whirlLab={
 title:'Large whirls feed small ones',hint:'Stir harder. Then take a thicker liquid.',height:()=>370,start:{e:0,v:0},demo:u=>({e:snap(mix(-2,3,wave(u)),.1),v:0}),
 // log10 of power in W/kg, log10 of viscosity over water; bowl 100 mm
 facts({e,v}){const nu=1e-6*10**v,eps=10**e,k=(nu**3/eps)**.25*1000,re=(eps*.1)**(1/3)*.1/nu;return {k,re,n:(100/k)**3}},
 draw(s,W){const f=this.facts(s);let o=free(rect(16,16,W-32,140,BLUE,.12));const curl=(x,y,r,c,w,z)=>pathOf(range(0,1,40).map(q=>{const a=z*q*11,R=r*(1-q*.88);return [x+R*Math.cos(a),y+R*Math.sin(a)]}),c,w);let size=100,row=0,x=24;const steps=clamp(Math.floor(Math.log2(100/f.k)),0,9);for(let i=0;i<=Math.min(6,steps);i++){const r=Math.max(2.2,46/2**i),c=i%2?WARM:INK;const cnt=[1,1,2,3,4,5,6][i],cx=x+r;for(let j=0;j<cnt;j++)o+=curl(cx,86+(j-(cnt-1)/2)*Math.min(2.3*r+4,120/cnt),r,c,Math.max(.8,2.4-i*.3),j%2?1:-1);x+=2*r+Math.min(10,(W-270)/6+4)}return o+text(20,182,'largest 100 mm','start')+text(W-14,182,`smallest ${num(f.k,f.k<.1?3:f.k<1?2:1)} mm`,'end',WARM)+bar(W,216,'Cells for a full computation',clamp(lg(f.n)/14,0,1),INK,f.n>1e6?`${num(f.n/1e6,0)} million`:num(f.n,0))+rail(-3,4,W).draw(286,'Power of the mixer',`${num(10**s.e,s.e<0?3:s.e<1?1:0)} W/kg`,'','')+rail(0,3,W).draw(346,'Viscosity',`${num(10**s.v,s.v<1?1:0)} × water`,'','')},
 grips(s,W){return [grip('e',rail(-3,4,W).at(s.e),286,'Power',`${num(10**s.e,3)} W/kg`),grip('v',rail(0,3,W).at(s.v),346,'Viscosity',`${num(10**s.v,1)} × water`)]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(snap(rail(-3,4,W).of(x),.1),-3,4)}:{...s,v:clamp(snap(rail(0,3,W).of(x),.1),0,3)}},
 says(s){const f=this.facts(s);return `The mixer makes whirls as large as the bowl. They break into smaller ones, and these again, until viscosity turns them into heat. This happens at ${num(f.k,2)} mm. ${f.k<.02?'So small whirls can hurt living cells, which are about as large.':'More power only makes the smallest ones smaller, and only slowly.'}`},
 goals:[{text:'Make whirls as small as 0.01 mm, the size of a living cell.',done(s){return whirlLab.facts(s).k<=.0105}},{text:'Let no whirl be smaller than 1 mm, with 1 W/kg or more.',done(s){return s.e>=0&&whirlLab.facts(s).k>=1}}],
};
export const pipeLabs={'lam-dye':dyeLab,'lam-plug':plugLab,'lam-four':fourLab,'lam-flat':flatLab,'lam-layer':layerLab,'lam-duct':ductLab,'lam-gap':gapLab,'lam-loss':lossLab,'lam-inlet':inletLab,'lam-film':filmLab,'lam-mud':mudLab,'lam-warm':warmLab,'lam-whirl':whirlLab};
