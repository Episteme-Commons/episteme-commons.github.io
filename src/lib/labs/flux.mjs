// Figures to play with for the balance of mass: openings, pipes, profiles, tanks, mixing, plates, towers, rooms and meters.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;

const doorLab={
 title:'How much goes through the net?',hint:'Turn the net in the river.',height:()=>280,start:{q:0},demo:u=>({q:snap(mix(0,80,wave(u)),1)}),
 facts:({q})=>({s:Math.cos(q/D)}),
 draw(s,W){const cx=W/2,cy=110,L=70,f=this.facts(s),ux=Math.sin(s.q/D)*L,uy=Math.cos(s.q/D)*L;let o='';for(let y=26;y<=194;y+=14){const inside=Math.abs(y-cy)<uy;o+=line(16,y,W-26,y,inside?BLUE:MUTED,inside?2.4:1)+arrow(W-40,y,W-18,y,inside?BLUE:MUTED,inside?2.4:1)}return o+line(cx-ux,cy+uy,cx+ux,cy-uy,INK,6)+line(cx,cy,cx+46*Math.cos(s.q/D),cy+46*Math.sin(s.q/D),WARM,2,dash)+bar(W,238,'Flow through the net',f.s,BLUE,num(100*f.s,0)+'%')},
 grips(s,W){return [grip('q',W/2+70*Math.sin(s.q/D),110-70*Math.cos(s.q/D),'Edge of the net',num(s.q,0)+'°')]},
 move(s,id,x,y,W){return {q:clamp(snap(Math.atan2(x-W/2,110-y)*D,1),0,90)}},
 says(s){return `The river sees ${num(100*this.facts(s).s,0)}% of the net, which itself keeps its size. Only the part of the velocity along the dashed line passes: V·cos ${num(s.q,0)}°.${s.q>=88?' Now the water runs along the net, and nothing passes.':''}`},
 goals:[{text:'Let only half of the water pass.',done:s=>Math.abs(s.q-60)<=1},{text:'Let nothing pass.',done:s=>s.q>=89}],
};

const pipeLab={
 title:'Squeeze the pipe',hint:'Drag the wall of the narrow part.',height:()=>330,start:{d:90,t:.3},demo:u=>({d:snap(mix(100,40,wave(u)),1),t:snap(u,.01)}),
 // Wide part 100 mm and 1 m/s
 facts:({d})=>({v:(100/d)**2}),
 draw(s,W){const f=this.facts(s),y=92,X=q=>14+q*(W-28),h=q=>q<.4?52:q>.55?52*s.d/100:mix(52,52*s.d/100,.5-.5*Math.cos((q-.4)/.15*Math.PI)),P=range(0,1,60),up=P.map(q=>[X(q),y-h(q)]),lo=P.map(q=>[X(q),y+h(q)]);let o=area([...up,...[...lo].reverse()],BLUE,.18,'none');
  // Slices of equal volume
  let vol=0;const cum=P.map((q,i)=>i?vol+=(h(q)/52)**2/60:0),at=v=>{const i=cum.findIndex(c=>c>=v);return i<1?0:P[i-1]+(v-cum[i-1])/(cum[i]-cum[i-1])/60};for(let v=((s.t*.12)%.12);v<vol-.03;v+=.12){const a=at(v),b=at(v+.03);o+=area([[X(a),y-h(a)],[X(b),y-h(b)],[X(b),y+h(b)],[X(a),y+h(a)]],BLUE,.55,'none')}
  return o+pathOf(up,INK,4)+pathOf(lo,INK,4)+text(20,172,'1 m/s','start')+text(W-16,172,`${num(f.v,2)} m/s`,'end',WARM)+bar(W,216,'Area of the narrow part',(s.d/100)**2,BLUE,num(s.d*s.d/100,0)+'%')+rail(0,1,W).draw(290,'Time',num(s.t,2),'','')},
 grips(s,W){return [grip('d',14+.8*(W-28),92-52*s.d/100,'Diameter',num(s.d,0)+' mm'),grip('t',rail(0,1,W).at(s.t),290,'Time',num(s.t,2))]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,1,W).of(x),.01),0,1)}:{...s,d:clamp(snap((92-y)/52*100,1),30,100)}},
 says(s){return `Each blue slice has the same volume. In the narrow part it must get longer, so it moves faster. ${num(s.d,0)}% of the diameter means ${num(s.d*s.d/100,0)}% of the area and ${num(this.facts(s).v,2)} times the speed.`},
 goals:[{text:'Bring the water to four times its speed.',done(s){return Math.abs(pipeLab.facts(s).v-4)<.2}},{text:'Double the speed. It takes less than you think.',done(s){return Math.abs(pipeLab.facts(s).v-2)<.08}}],
};

const hotLab={
 title:'Heat the air in a straight pipe',hint:'Drag the outlet temperature. Then change the outlet pressure.',height:()=>370,start:{T:400,p:100},demo:u=>({T:snap(mix(300,900,wave(u)),10),p:100}),
 // Inlet 300 K, 100 kPa, 10 m/s
 facts:({T,p})=>({r:p/(.287*T),v:10*T/300*100/p,m:100/(.287*300)*10}),
 draw(s,W){const f=this.facts(s),L=20,R=W-20,T=q=>q<.3?300:q>.7?s.T:mix(300,s.T,(q-.3)/.4),pp=q=>q<.7?100:mix(100,s.p,Math.min(1,(q-.7)/.15));let o=rect(L,40,R-L,70,BLUE,.1);let q=.02;while(q<.98){const v=T(q)/300*100/pp(q);o+=range(0,3,3).map(j=>dot(L+q*(R-L),51+j*16,T(q)>450?WARM:BLUE,3.4)).join('');q+=.045*v}o+=line(L,40,R,40,INK,4)+line(L,110,R,110,INK,4);for(let i=0;i<5;i++)o+=line(L+(.32+.09*i)*(R-L),118,L+(.35+.09*i)*(R-L),132,WARM,3);return o+text(20,160,'10 m/s','start')+text(W-16,160,`${num(f.v,1)} m/s`,'end',WARM)+bar(W,200,'Density at the outlet',f.r/2.4,BLUE,num(f.r,2)+' kg/m³')+rail(300,900,W).draw(266,'Outlet temperature',num(s.T,0)+' K','300','900 K')+rail(50,200,W).draw(334,'Outlet pressure',num(s.p,0)+' kPa','','')},
 grips(s,W){return [grip('T',rail(300,900,W).at(s.T),266,'Temperature',num(s.T,0)+' K'),grip('p',rail(50,200,W).at(s.p),334,'Pressure',num(s.p,0)+' kPa')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(300,900,W).of(x),10),300,900)}:{...s,p:clamp(snap(rail(50,200,W).of(x),5),50,200)}},
 says(s){const f=this.facts(s);return `The same mass must leave as enters. The gas ${f.r<1.15?'is thinner and needs more room':f.r>1.18?'is denser and needs less room':'has its first density'}, so it leaves with ${num(f.v,1)} m/s. V₁·A₁ = V₂·A₂ does not hold for a gas: use ρ·V·A.`},
 goals:[{text:'Double the speed by heating alone.',done:s=>s.T===600&&s.p===100},{text:'Heat to 600 K or more, and still keep 10 m/s.',done(s){return s.T>=600&&Math.abs(hotLab.facts(s).v-10)<.3}}],
};

const tankLab={
 title:'A bank account of water',hint:'Set both taps. Then let the time run.',height:()=>400,start:{a:6,b:2,t:60},demo:u=>({a:6,b:2,t:snap(mix(0,200,wave(u)),2)}),
 // Base 1 m², start level 0.6 m, full at 1.2 m
 facts({a,b,t}){const r=(a-b)/1000,h=clamp(.6+r*t,0,1.2),end=r>0?.6/r:r<0?-.6/r:Infinity;return {r,h,end}},
 draw(s,W){const f=this.facts(s),x=60,w=W/2-70,y0=170,k=110,X=t=>W/2+34+t/300*(W/2-50);return rect(x,y0-k*f.h,w,k*f.h,BLUE,.4)+pathOf([[x,30],[x,y0],[x+w,y0],[x+w,30]],INK,4)+(s.a?line(x+24,14,x+24,y0-k*f.h,BLUE,s.a*.9):'')+(s.b&&f.h>0?line(x+w,y0-6,x+w+16,y0-6,WARM,s.b*.9)+line(x+w+16,y0-6,x+w+20,y0+16,WARM,s.b*.9):'')+line(X(0),y0,X(300),y0,INK,1.4)+line(X(0),y0,X(0),30,INK,1.4)+pathOf(range(0,300,60).map(t=>[X(t),y0-k*this.facts({...s,t}).h]),MUTED,2)+dot(X(s.t),y0-k*f.h,BLUE)+text(X(0)+4,26,'level','start',BLUE)+text(20,208,`level ${num(f.h*1000,0)} mm`,'start',BLUE)+text(W-14,208,`${num(f.r*1000,1)} mm/s`,'end')+rail(0,10,W).draw(262,'In',num(s.a,1)+' l/s','','')+rail(0,10,W).draw(318,'Out',num(s.b,1)+' l/s','','')+rail(0,300,W).draw(374,'Time',num(s.t,0)+' s','','')},
 grips(s,W){return [grip('a',rail(0,10,W).at(s.a),262,'In',num(s.a,1)+' l/s'),grip('b',rail(0,10,W).at(s.b),318,'Out',num(s.b,1)+' l/s'),grip('t',rail(0,300,W).at(s.t),374,'Time',num(s.t,0)+' s')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,300,W).of(x),2),0,300)}:{...s,[id]:clamp(snap(rail(0,10,W).of(x),.5),0,10)}},
 says(s){const f=this.facts(s);return f.r===0?'In and out are equal. The level stays, although the water in the tank is always new.':`${num(Math.abs(f.r)*1000,1)} l/s ${f.r>0?'stay in':'leave'} the tank. On 1 m², each litre is 1 mm. It is ${f.r>0?'full':'empty'} after ${num(f.end,0)} s. The level shows the sum of the past. Its slope shows the flows now.`},
 goals:[{text:'Keep the level steady with both taps open.',done:s=>s.a===s.b&&s.a>0},{text:'Empty the tank in 120 s.',done(s){const f=tankLab.facts(s);return Math.abs(f.r+.005)<1e-9}}],
};

const profLab={
 title:'Slow water at the wall counts more',hint:'Move the ring outwards. Then change the shape of the flow.',height:()=>400,start:{x:.5,k:0},demo:u=>({x:snap(mix(0,1,wave(u)),.02),k:0}),
 // k = 0: parabola. k > 0: power law with 1/n, n = 2 + 8k. Speeds relative to the middle
 facts({x,k}){const u=r=>k?Math.pow(Math.max(0,1-r),1/(2+8*k)):1-r*r,N=400;let all=0,part=0;for(let i=0;i<N;i++){const r=(i+.5)/N,q=2*r*u(r)/N;all+=q;if(r<x)part+=q}return {u:u(x),mean:all,share:part/all}},
 draw(s,W){const f=this.facts(s),cx=80,cy=88,R=62,x0=180,L=W-x0-30;let o=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${BLUE}" fill-opacity=".13" stroke="${INK}" stroke-width="4"/>`+(s.x>.01?`<circle cx="${cx}" cy="${cy}" r="${n(R*s.x)}" fill="${BLUE}" fill-opacity=".3" stroke="${WARM}" stroke-width="4"/>`:'');const U=r=>this.facts({...s,x:Math.abs(r)}).u;const P=range(-1,1,60).map(r=>[x0+L*U(r),cy-R*r]);return o+line(x0,cy-R-2,x0+L,cy-R-2,INK,4)+line(x0,cy+R+2,x0+L,cy+R+2,INK,4)+area([[x0,cy-R],...[...P].reverse(),[x0,cy+R]],BLUE,.2,'none')+pathOf(P,BLUE,3)+line(x0+L*f.mean,cy-R,x0+L*f.mean,cy+R,WARM,2,dash)+arrow(x0,cy-R*s.x,x0+L*Math.max(.03,f.u),cy-R*s.x,WARM,3)+text(x0,176,`mean ${num(100*f.mean,0)}% of the middle`,'middle',WARM)+bar(W,218,'Area inside the ring',s.x*s.x,MUTED,num(100*s.x*s.x,0)+'%')+bar(W,264,'Flow inside the ring',f.share,BLUE,num(100*f.share,0)+'%')+rail(0,1,W).draw(328,'Ring',num(s.x,2)+' of the radius','','')+rail(0,1,W).draw(380,'Kind of flow',s.k?`turbulent, 1/${num(2+8*s.k,0)}`:'laminar','','')},
 grips(s,W){return [grip('x',rail(0,1,W).at(s.x),328,'Ring',num(s.x,2)),grip('k',rail(0,1,W).at(s.k),380,'Flow',s.k?'turbulent':'laminar')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(0,1,W).of(x),.02),0,1)}:{...s,k:clamp(snap(rail(0,1,W).of(x),.125),0,1)}},
 says(s){const f=this.facts(s);return `The inner ${num(100*s.x*s.x,0)}% of the area carry ${num(100*f.share,0)}% of the flow. The mean speed is ${num(f.mean,2)} times that in the middle, ${s.k?'because mixing makes a turbulent flow nearly even':'exactly one half for a parabola in a round pipe'}. The outer rings are long, so slow water near the wall counts strongly.`},
 goals:[{text:'Find the ring that holds half of the laminar flow.',done(s){return s.k===0&&Math.abs(profLab.facts(s).share-.5)<.03}},{text:'Find a flow with a mean of 82% of the middle.',done(s){return Math.abs(profLab.facts(s).mean-.817)<.012}}],
};

const joinLab={
 title:'Add flows, not speeds',hint:'Drag the size and the speed of the second pipe.',height:()=>370,start:{d:50,v:3},demo:u=>({d:snap(mix(20,100,wave(u)),5),v:3}),
 // First pipe 100 mm, 2 m/s. The joint pipe has 100 mm
 facts:({d,v})=>({V:2+v*(d/100)**2,q1:Math.PI*.01/4*2000,q2:Math.PI*(d/1000)**2/4*v*1000}),
 draw(s,W){const f=this.facts(s),y=130,H=26,b=H*s.d/100,m=W*.46,a=[Math.cos(.9),Math.sin(.9)],P=(t,u)=>[m-a[0]*t+a[1]*u,y-a[1]*t-a[0]*u];const T=u=>(H-a[0]*u)/a[1],mx=m-H*a[0]/a[1];return area([P(T(b),b),P(118,b),P(118,-b),P(T(-b),-b)],WARM,.35,'none')+line(...P(T(b),b),...P(118,b),INK,3)+line(...P(T(-b),-b),...P(118,-b),INK,3)+rect(14,y-H,W-28,2*H,BLUE,.22).replace(/stroke="[^"]*"/,'stroke="none"')+line(14,y+H,W-14,y+H,INK,3)+line(14,y-H,mx-b/a[1],y-H,INK,3)+line(mx+b/a[1],y-H,W-14,y-H,INK,3)+arrow(24,y,24+22,y,BLUE,4)+arrow(...P(96,0),...P(96-11*s.v,0),WARM,4)+arrow(W-90,y,W-90+11*f.V,y,INK,4)+text(20,y+50,'2 m/s','start',BLUE)+text(W-16,y+50,`${num(f.V,2)} m/s`,'end')+bar(W,222,'Share of the second pipe',f.q2/(f.q1+f.q2),WARM,num(100*f.q2/(f.q1+f.q2),0)+'%')+rail(20,100,W).draw(284,'Its diameter',num(s.d,0)+' mm','','')+rail(0,6,W).draw(342,'Its speed',num(s.v,1)+' m/s','','')},
 grips(s,W){return [grip('d',rail(20,100,W).at(s.d),284,'Diameter',num(s.d,0)+' mm'),grip('v',rail(0,6,W).at(s.v),342,'Speed',num(s.v,1)+' m/s')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(20,100,W).of(x),5),20,100)}:{...s,v:clamp(snap(rail(0,6,W).of(x),.25),0,6)}},
 says(s){const f=this.facts(s);return `${num(f.q1,1)} + ${num(f.q2,1)} = ${num(f.q1+f.q2,1)} l/s. In the joint pipe, this makes ${num(f.V,2)} m/s. The second pipe adds its speed times (${num(s.d,0)}/100)² = ${num((s.d/100)**2,2)}. A small pipe helps little, even when it is fast.`},
 goals:[{text:'Double the speed in the joint pipe.',done(s){return Math.abs(joinLab.facts(s).V-4)<.12}},{text:'Bring 1 m/s more with a pipe of 50 mm.',done:s=>s.d===50&&s.v===4}],
};

const saltLab={
 title:'Wash the salt out',hint:'Let the time run. Then change the flow of fresh water.',height:()=>390,start:{t:60,q:10},demo:u=>({t:snap(mix(0,300,wave(u)),5),q:10}),
 // 1000 l, 20 kg of salt
 facts({t,q}){const T=1000/q;return {T,c:Math.exp(-t/T),n:t/T}},
 draw(s,W){const f=this.facts(s),g=axes(W,220,180,0,300,0,100,[100,200],[50,100],'time in s','salt in %');return g.svg+line(g.X(0),g.Y(100),g.X(Math.min(300,f.T)),g.Y(100-100*Math.min(300,f.T)/f.T),MUTED,1.6,dash)+pathOf(range(0,300,60).map(t=>[g.X(t),g.Y(100*Math.exp(-t/f.T))]),BLUE,3)+rect(W-86,24,68,72,BLUE,.1)+rect(W-86,24,68,72,WARM,.75*f.c)+arrow(W-104,34,W-84,34,BLUE,3)+arrow(W-20,86,W-4,86,WARM,3)+dot(g.X(s.t),g.Y(100*f.c),WARM)+rail(0,300,W).draw(308,'Time',num(s.t,0)+' s','','')+rail(4,40,W).draw(364,'Fresh water',num(s.q,0)+' l/s','','')},
 grips(s,W){return [grip('t',rail(0,300,W).at(s.t),308,'Time',num(s.t,0)+' s'),grip('q',rail(4,40,W).at(s.q),364,'Flow',num(s.q,0)+' l/s')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,300,W).of(x),5),0,300)}:{...s,q:clamp(snap(rail(4,40,W).of(x),1),4,40)}},
 says(s){const f=this.facts(s);return `The tank changes its water once in V/Q = ${num(f.T,0)} s. After ${num(f.n,2)} such times, ${num(100*f.c,0)}% of the salt is still there. The dashed line shows what would happen if no fresh water left with the salt. ${f.n>=3?'After three changes, 95% is gone.':''}`},
 goals:[{text:'Change the water exactly once. How much salt is left?',done(s){return Math.abs(saltLab.facts(s).n-1)<.03}},{text:'Bring the salt below 5% in 150 s or less.',done(s){return s.t<=150&&saltLab.facts(s).c<.05}}],
};

const slopeLab={
 title:'The same litres, another level',hint:'Fill the tank. Then tilt its walls.',height:()=>380,start:{h:.5,k:1},demo:u=>({h:snap(mix(0.1,1.4,wave(u)),.02),k:1}),
 // Round tank with radius r = 0.2 + k h, 10 l/s
 facts({h,k}){const r=.2+k*h,V=q=>Math.PI*(.04*q+.2*k*q*q+k*k*q**3/3);return {r,A:Math.PI*r*r,v:.01/(Math.PI*r*r),V:V(h),t:V(h)/.01}},
 draw(s,W){const f=this.facts(s),cx=W/2,y0=196,k=112,X=(h,g)=>cx+g*k*(.2+s.k*h)*Math.min(1,(W/2-14)/(k*(.2+1.5*s.k))),top=1.5;return area([[X(0,-1),y0],[X(0,1),y0],[X(s.h,1),y0-k*s.h],[X(s.h,-1),y0-k*s.h]],BLUE,.4,'none')+pathOf([[X(top,-1),y0-k*top],[X(0,-1),y0],[X(0,1),y0],[X(top,1),y0-k*top]],INK,4)+line(cx,14,cx,y0-k*s.h,BLUE,5)+line(X(s.h,-1),y0-k*s.h,X(s.h,1),y0-k*s.h,WARM,4)+text(20,226,`surface ${num(f.A,2)} m²`,'start',WARM)+text(W-14,226,`rises ${num(f.v*1000,1)} mm/s`,'end',BLUE)+bar(W,266,'Time to get here, with 10 l/s',f.t/600,INK,num(f.t,0)+' s')+rail(0,1,W).draw(342,'Slope of the walls',num(s.k,1)+' m wider per m','0','1')},
 grips(s,W){return [grip('h',W/2,196-112*s.h,'Level',num(s.h,2)+' m'),grip('k',rail(0,1,W).at(s.k),342,'Slope',num(s.k,1))]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap((196-y)/112,.02),0,1.4)}:{...s,k:clamp(snap(rail(0,1,W).of(x),.1),0,1)}},
 says(s){const f=this.facts(s);return `The tank holds ${num(f.V*1000,0)} litres. The next litre spreads over the surface of this moment, ${num(f.A,2)} m². So the level rises with Q/A(h) = ${num(f.v*1000,1)} mm/s${s.k?', and more and more slowly':', always the same with straight walls'}.`},
 goals:[{text:'Make the level rise evenly, at every height.',done:s=>s.k===0},{text:'With the steepest slope of the walls, find the level that rises with 5 mm/s.',done(s){return s.k===1&&Math.abs(slopeLab.facts(s).v*1000-5)<.4}}],
};

const plateLab={
 title:'Where does the missing air go?',hint:'Drag the edge of the layer upwards. Then change the shape.',height:()=>380,start:{d:30,k:0},demo:u=>({d:snap(mix(4,50,wave(u)),1),k:0}),
 // U = 10 m/s, layer d in mm, u/U = (y/d)^(p), p from 1 to 1/7
 facts({d,k}){const p=1/(1+6*k);return {p,out:10*d/1000/(1+p),inn:10*d/1000,up:10*d/1000*(1-1/(1+p)),disp:d*p/(1+p)}},
 draw(s,W){const f=this.facts(s),L=70,R=W-90,y0=196,h=s.d*2.8,H=y0-h,k=5.4;let o=line(L,y0,R+66,y0,INK,6)+pathOf(range(0,1,40).map(q=>[L+q*(R-L),y0-h*Math.sqrt(q)]),MUTED,2)+`<rect x="${L}" y="${n(H)}" width="${n(R-L)}" height="${n(h)}" fill="none" stroke="${WARM}" stroke-width="2.4" stroke-dasharray="6 5"/>`;for(const q of range(.08,.96,5)){o+=arrow(L-k*10,y0-h*q,L,y0-h*q,BLUE,2)+arrow(R,y0-h*q,R+k*10*Math.pow(q,f.p),y0-h*q,BLUE,2)}for(const q of [.25,.5,.75])o+=arrow(L+q*(R-L),H,L+q*(R-L),H-4-60*f.up/f.inn,WARM,3);return o+bar(W,232,'Leaves at the end',f.out/f.inn,BLUE,num(100*f.out/f.inn,0)+'%')+bar(W,278,'Leaves through the top',f.up/f.inn,WARM,num(100*f.up/f.inn,0)+'%')+rail(0,1,W).draw(352,'Shape',s.k===0?'straight':`power 1/${num(1+6*s.k,0)}`,'','')},
 grips(s,W){return [grip('d',W-90,196-s.d*2.8,'Height of the layer',num(s.d,0)+' mm'),grip('k',rail(0,1,W).at(s.k),352,'Shape',s.k===0?'straight':'fuller')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap((196-y)/2.8,1),4,52)}:{...s,k:clamp(snap(rail(0,1,W).of(x),1/6),0,1)}},
 says(s){const f=this.facts(s);return `In: 10 m/s × ${num(s.d,0)} mm = ${num(f.inn,2)} m²/s. The plate slows the air, so only ${num(f.out,2)} leave at the end. The rest, ${num(f.up,3)} m²/s, must go up. It is as if the plate were ${num(f.disp,1)} mm thicker: the displacement thickness.`},
 goals:[{text:'Send only 1/8 of the air through the top.',done(s){return Math.abs(plateLab.facts(s).up/plateLab.facts(s).inn-.125)<.01}},{text:'With the straight shape, push the flow up by 20 mm.',done(s){return s.k===0&&s.d===40}}],
};

const gapLab={
 title:'Press the oil out of the gap',hint:'Drag the upper disc down.',height:()=>330,start:{h:10,r:100},demo:u=>({h:snap(mix(20,1.5,wave(u)),.5),r:100}),
 // Disc comes down with 10 mm/s
 facts:({h,r})=>({u:.01*r/(2*h),Q:Math.PI*(r/1000)**2*.01*1000}),
 draw(s,W){const f=this.facts(s),cx=W/2,k=(W/2-62)/150,y0=150,g=s.h*4,R=s.r*k,a=Math.min(48,Math.sqrt(f.u)*46);let o=rect(cx-R,y0-g,2*R,g,BLUE,.35)+rect(cx-R,y0,2*R,14,INK,.8)+rect(cx-R,y0-g-14,2*R,14,INK,.8);for(const z of [-1,1])o+=arrow(cx+z*R,y0-g/2,cx+z*(R+a),y0-g/2,WARM,Math.max(1.5,Math.min(6,g/4)));for(const q of [-.6,.6])o+=arrow(cx+q*R,20,cx+q*R,44,INK,3);return o+text(20,196,`out: ${num(f.u,f.u<1?2:1)} m/s`,'start',WARM)+text(W-14,196,`${num(f.Q,2)} l/s, any gap`,'end',BLUE)+bar(W,230,'Speed at the edge',Math.min(1,f.u/1),WARM,num(f.u/.01,0)+' × the disc')+rail(50,150,W).draw(300,'Radius',num(s.r,0)+' mm','','')},
 grips(s,W){return [grip('h',W/2,150-s.h*4-7,'Gap',num(s.h,1)+' mm'),grip('r',rail(50,150,W).at(s.r),300,'Radius',num(s.r,0)+' mm')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap((143-y)/4,.5),.5,20)}:{...s,r:clamp(snap(rail(50,150,W).of(x),5),50,150)}},
 says(s){const f=this.facts(s);return `The disc comes down with 10 mm/s and pushes π·R²·V = ${num(f.Q,2)} l/s out. This passes the edge 2·π·R·h. So u = V·R/(2h) = ${num(f.u,2)} m/s. Half the gap means twice the speed. This is why a wet plate slips out so quickly at the end.`},
 goals:[{text:'Let the oil leave with 0.5 m/s from the disc of 100 mm.',done(s){return s.r===100&&s.h===1}},{text:'Get the same 0.5 m/s with a gap of 1.5 mm.',done(s){return s.h===1.5&&Math.abs(gapLab.facts(s).u-.5)<.01}}],
};

const demand=t=>40+22*Math.exp(-((t-8)**2)/5)+0+80*Math.exp(-((t-7.5)**2)/4)+90*Math.exp(-((t-19)**2)/5)+44*Math.exp(-((t-13)**2)/9);
const DAY=(()=>{const N=240;let q=0;const c=[0];for(let i=0;i<N;i++){q+=demand((i+.5)/10)*360/1000;c.push(q)}return c})();
const towerLab={
 title:'The town and its water tower',hint:'Go through the day. Then set the pumps.',height:()=>400,start:{t:9,p:60},demo:u=>({t:snap(mix(0,24,u),.25),p:snap(DAY[240]/86.4,1)}),
 // Volumes in m³; tower starts with 900 m³, holds 1500
 facts({t,p}){const at=t=>900+p*3.6*t-DAY[Math.round(t*10)],a=range(0,24,96).map(at);return {d:demand(t),v:at(t),lo:Math.min(...a),hi:Math.max(...a),end:at(24)}},
 draw(s,W){const f=this.facts(s),g=axes(W,150,120,0,24,0,180,[6,12,18],[60,120],'hour','l/s'),P=range(0,24,96);const B=Y=>306-Y/1500*62,T=range(0,24,96).map(t=>[g.X(t),B(clamp(this.facts({...s,t}).v,-100,1700))]);return g.svg+area([...P.map(t=>[g.X(t),g.Y(demand(t))]),[g.X(24),g.Y(s.p)],[g.X(0),g.Y(s.p)]],WARM,.2,'none')+pathOf(P.map(t=>[g.X(t),g.Y(demand(t))]),WARM,3)+line(g.X(0),g.Y(s.p),g.X(24),g.Y(s.p),BLUE,3)+line(g.X(0),B(0),g.X(24),B(0),INK,2)+line(g.X(0),B(1500),g.X(24),B(1500),MUTED,1.4,dash)+pathOf(T,BLUE,3)+line(g.X(s.t),30,g.X(s.t),150,INK,1.4,dash)+dot(g.X(s.t),B(clamp(f.v,-100,1700)),BLUE)+text(g.X(0),230,`in the tower: ${num(f.v,0)} m³`,'start',BLUE)+rail(40,120,W).draw(368,'Pumps',num(s.p,0)+' l/s','','')},
 grips(s,W){const g=axes(W,150,120,0,24,0,180,[],[],'','');return [grip('t',g.X(s.t),30,'Time',num(s.t,2)+' h'),grip('p',rail(40,120,W).at(s.p),368,'Pumps',num(s.p,0)+' l/s')]},
 move(s,id,x,y,W){const g=axes(W,150,120,0,24,0,180,[],[],'','');return id==='t'?{...s,t:clamp(snap((x-g.X(0))/(g.X(24)-g.X(0))*24,.25),0,24)}:{...s,p:clamp(snap(rail(40,120,W).of(x),1),40,120)}},
 says(s){const f=this.facts(s);return `Now the town takes ${num(f.d,0)} l/s and the pumps bring ${num(s.p,0)}. The tower ${s.p>f.d+1?'fills':s.p<f.d-1?'gives water':'is at a turning point'}. ${f.lo<0?'On this day it runs empty.':f.hi>1500?'On this day it overflows.':Math.abs(f.end-900)<60?'At midnight it holds as much as a day before: the pumps match the mean demand.':'It does not run empty, but tomorrow starts with another level.'}`},
 goals:[{text:'Set the pumps so that each day ends as it began.',done(s){return Math.abs(towerLab.facts(s).end-900)<60}},{text:'Find the moment when the tower is lowest on such a day.',done(s){const f=towerLab.facts(s);return Math.abs(f.end-900)<60&&f.v-f.lo<25}}],
};

const roomLab={
 title:'Fresh air for a room',hint:'Let the time run. Change the fresh air and the size of the room.',height:()=>400,start:{t:1,q:30,V:60},demo:u=>({t:snap(mix(0,4,wave(u)),.05),q:30,V:60}),
 // One person gives 18 l CO2 per hour; outside 420 ppm
 facts({t,q,V}){const end=420+18000/q,T=V/q,c=end-(end-420)*Math.exp(-t/T);return {end,T,c}},
 draw(s,W){const f=this.facts(s),g=axes(W,170,140,0,4,400,2200,[1,2,3],[1000,2000],'hours','CO₂ in ppm');return g.svg+line(g.X(0),g.Y(1000),g.X(4),g.Y(1000),MUTED,1.4,dash)+line(g.X(0),g.Y(Math.min(2200,f.end)),g.X(4),g.Y(Math.min(2200,f.end)),WARM,1.6,dash)+pathOf(range(0,4,60).map(t=>[g.X(t),g.Y(this.facts({...s,t}).c)]),BLUE,3)+dot(g.X(s.t),g.Y(f.c),BLUE)+text(g.X(4),230,`in the end ${num(f.end,0)} ppm`,'end',WARM)+rail(0,4,W).draw(276,'Time',num(s.t,2)+' h','','')+rail(10,80,W).draw(328,'Fresh air',num(s.q,0)+' m³/h','','')+rail(20,200,W).draw(380,'Room',num(s.V,0)+' m³','','')},
 grips(s,W){return [grip('t',rail(0,4,W).at(s.t),276,'Time',num(s.t,2)+' h'),grip('q',rail(10,80,W).at(s.q),328,'Fresh air',num(s.q,0)+' m³/h'),grip('V',rail(20,200,W).at(s.V),380,'Room',num(s.V,0)+' m³')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,4,W).of(x),.05),0,4)}:id==='q'?{...s,q:clamp(snap(rail(10,80,W).of(x),1),10,80)}:{...s,V:clamp(snap(rail(20,200,W).of(x),5),20,200)}},
 says(s){const f=this.facts(s);return `One person breathes out about 18 litres of CO₂ per hour. In the end, the fresh air carries away as much: 420 + 18 000/${num(s.q,0)} = ${num(f.end,0)} ppm. The size of the room does not matter for this. It only sets the time V/Q = ${num(f.T,1)} h.`},
 goals:[{text:'Keep the air below 1000 ppm for ever.',done(s){return roomLab.facts(s).end<=1000}},{text:'With 15 m³/h, stay below 1000 ppm for 2 h.',done(s){return s.q===15&&s.t>=2&&roomLab.facts(s).c<1000}}],
};

const soundLab={
 title:'Measure the flow with sound',hint:'Change the speed of the water and the angle of the sound.',height:()=>394,start:{v:2,q:45},demo:u=>({v:snap(mix(0,5,wave(u)),.1),q:45}),
 // Pipe 100 mm, sound 1480 m/s, path at angle q to the pipe
 facts({v,q}){const L=.1/Math.sin(q/D),c=1480,w=v*Math.cos(q/D),a=L/(c+w)*1e6,b=L/(c-w)*1e6;return {L,a,b,dt:(b-a)*1000}},
 draw(s,W){const f=this.facts(s),y=92,H=48,cx=W/2,w=H/Math.tan(s.q/D),k=Math.min(1,(W/2-24)/w);let o=rect(14,y-H,W-28,2*H,BLUE,.18)+line(14,y-H,W-14,y-H,INK,4)+line(14,y+H,W-14,y+H,INK,4);for(const h of [-30,0,30])o+=arrow(24,y+h,24+8*s.v+1,y+h,BLUE,2);const A=[cx-w*k,y+H],B=[cx+w*k,y-H];return o+arrow(A[0]+5,A[1],B[0]+5,B[1],WARM,3)+arrow(B[0]-5,B[1],A[0]-5,A[1],INK,3)+rect(A[0]-11,A[1]+2,22,10,INK,.8)+rect(B[0]-11,B[1]-12,22,10,INK,.8)+text(20,186,`with the flow ${num(f.a,3)} µs`,'start',WARM)+text(20,208,`against it ${num(f.b,3)} µs`,'start')+bar(W,248,'Difference',f.dt/1200,BLUE,num(f.dt,0)+' ns')+rail(-1,6,W).draw(306,'Speed of the water',num(s.v,1)+' m/s','','')+rail(25,90,W).draw(368,'Angle to the pipe',num(s.q,0)+'°','','')},
 grips(s,W){return [grip('v',rail(-1,6,W).at(s.v),306,'Speed',num(s.v,1)+' m/s'),grip('q',rail(25,90,W).at(s.q),368,'Angle',num(s.q,0)+'°')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(-1,6,W).of(x),.1),-1,6)}:{...s,q:clamp(snap(rail(25,90,W).of(x),1),25,90)}},
 says(s){const f=this.facts(s);return s.q===90?'Straight across the pipe, both ways take the same time. The meter is blind.':`The two pulses differ by only ${num(Math.abs(f.dt),0)} billionths of a second, ${num(Math.abs(f.dt)/10/f.a,2)}% of the time. ${s.v<0?'The sign shows that the water flows back.':'From the two times, the speed of sound drops out. So the meter does not need the temperature.'}`},
 goals:[{text:'Find an angle at which the meter sees nothing.',done:s=>s.q===90&&s.v!==0},{text:'Let the meter show a flow backwards.',done(s){return soundLab.facts(s).dt<-20}}],
};
export const fluxLabs={'con-door':doorLab,'con-pipe':pipeLab,'con-hot':hotLab,'con-tank':tankLab,'con-prof':profLab,'con-join':joinLab,'con-salt':saltLab,'con-slope':slopeLab,'con-plate':plateLab,'con-gap':gapLab,'con-tower':towerLab,'con-room':roomLab,'con-sound':soundLab};
