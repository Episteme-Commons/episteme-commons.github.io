// Figures to play with for the motion of rigid bodies: rolling, turning points, energy and spin. g = 10 m/s² unless noted.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {hinge} from './free.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const floor=(x0,x1,y)=>line(x0,y,x1,y,INK,3)+Array.from({length:Math.floor((x1-x0)/14)},(_,i)=>line(x0+10+i*14,y,x0+2+i*14,y+8,MUTED,1.2)).join('');
const push=(x,y,dx,dy,c,w=4)=>Math.hypot(dx,dy)>7?arrow(x,y,x+dx,y+dy,c,w):glow(x,y,c);

const wheelLab={
 title:'Rolling is a shift plus a turn',hint:'Drag the two values. Watch the lowest point of the wheel.',height:()=>390,start:{v:4,w:3},demo:u=>({v:4,w:snap(16*wave(u),.5)}),
 facts:({v,w})=>({low:v-w*.5,top:v+w*.5}),
 draw(s,W){
  const f=this.facts(s),c=[W/2-20,120],R=66,k=9;let o=floor(16,W-16,c[1]+R)+ball(...c,R,MUTED,.12);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;o+=line(...c,c[0]+R*Math.cos(a),c[1]-R*Math.sin(a),MUTED,1.2)}
  for(const [x,y] of [[0,1],[1,0],[0,-1],[-1,0]])o+=push(c[0]+x*R,c[1]-y*R,(s.v+y*s.w*.5)*k,x*s.w*.5*k,y===-1?WARM:BLUE,y===-1?5:3.4);
  const a=rail(0,8,W),b=rail(0,20,W);return o+push(...c,s.v*k,0,INK,3)+text(16,26,`Highest point ${num(f.top)} m/s`,'start',BLUE)+text(16,222,Math.abs(f.low)<.01?'Lowest point at rest':`Lowest point ${num(f.low)} m/s`,'start',WARM)+a.draw(272,'Speed of the axle',num(s.v)+' m/s','0','8')+b.draw(346,'Turning, r = 0.5 m',num(s.w)+' rad/s','0','20');
 },
 grips(s,W){return [grip('v',rail(0,8,W).at(s.v),272,'Speed',num(s.v)+' m/s'),grip('w',rail(0,20,W).at(s.w),346,'Turning',num(s.w)+' rad/s')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(0,8,W).of(x),.5),0,8)}:{...s,w:clamp(snap(rail(0,20,W).of(x),.5),0,20)}},
 says(s){const f=this.facts(s);return `Shift: ${num(s.v)} m/s for every point. Turn: ω·r = ${num(s.w*.5,2)} m/s, forwards at the top and backwards at the bottom. ${Math.abs(f.low)<.01?(s.v?'At the bottom, both cancel. This is rolling without slipping.':'Nothing moves.'):f.low>0?'The lowest point still slides forwards, as with locked brakes.':'The lowest point slides backwards, as when a wheel spins on ice.'}`},
 goals:[{text:'Let the wheel roll without slipping.',done(s){return s.v>0&&Math.abs(wheelLab.facts(s).low)<.01}},{text:'Let it spin on ice: the lowest point slides backwards with 2 m/s or more.',done(s){return wheelLab.facts(s).low<=-2}}],
};

const pushLab={
 title:'Push a rod on ice',hint:'Drag the arrow along the rod. The dark rod shows the start.',height:()=>350,start:{x:.35},demo:u=>({x:snap(.5*Math.cos(2*PI*u),.01)}),
 facts:({x})=>({al:60*x,rest:Math.abs(x)<.005?null:-1/(12*x)}),geo:W=>({k:Math.min(230,W-80),y:178}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),X=v=>W/2+v*g.k,q=f.al*.017,up=.17*g.k*.8,at=v=>[W/2+v*g.k*Math.cos(q),g.y-up-v*g.k*Math.sin(q)];
  return line(X(-.5),g.y,X(.5),g.y,INK,9,'stroke-opacity=".28" stroke-linecap="round"')+line(...at(-.5),...at(.5),BLUE,9,'stroke-linecap="round"')+arrow(...[W/2,g.y],W/2,g.y-up+7,MUTED,2)+glow(...at(0),BLUE)+arrow(X(s.x),g.y+62,X(s.x),g.y+7,WARM,5)+text(X(s.x)+(s.x>.2?-10:10),g.y+58,'10 N',s.x>.2?'end':'start',WARM)+(f.rest!==null&&Math.abs(f.rest)<=.5?ball(X(f.rest),g.y,7,'var(--paper)',1,WARM,2.4)+text(clamp(X(f.rest),52,W-52),g.y+30,'stays at rest','middle',WARM):'')+bar(W,282,'Speeding up of the centre F/m',.5,BLUE,'5 m/s²')+bar(W,330,'Angular acceleration',Math.abs(f.al)/40,WARM,num(Math.abs(f.al))+' rad/s²');
 },
 grips(s,W){const g=this.geo(W);return [grip('x',W/2+s.x*g.k,g.y+62,'Point of the push',num(100*s.x,0)+' cm from the middle')]},
 move(s,id,x,y,W){return {x:clamp(snap((x-W/2)/this.geo(W).k,.01),-.5,.5)}},
 says(s){const f=this.facts(s);return `The rod has 2 kg and 1 m. Its centre always gets 5 m/s², wherever you push. The turn comes from the moment: 10 × ${num(Math.abs(s.x),2)}/(mL²/12) = ${num(Math.abs(f.al))} rad/s². ${f.rest===null?'Through the centre of mass, the rod only shifts.':Math.abs(f.rest)<=.5?`One point does not move at first: ${num(100*Math.abs(f.rest),0)} cm from the middle, on the other side.`:'The point at rest lies outside the rod.'}`},
 goals:[{text:'Push so that the rod only shifts.',done:s=>Math.abs(s.x)<.005},{text:'Push so that one end stays at rest at first.',done:s=>Math.abs(Math.abs(s.x)-1/6)<.012}],
};

const raceLab={
 title:'Who rolls down faster?',hint:'Drag the block down the slope to let time pass. Then move the mass of the wheel.',height:()=>370,start:{k:.75,t:.6},demo:u=>({k:.75,t:1.7*Math.min(1,u*1.15)}),
 facts({k,t}){const a=10*Math.sin(20*rad);return {block:a*t*t/2,roll:a*t*t/2/(1+k),ratio:1/Math.sqrt(1+k),T:Math.sqrt(10/a)}},geo:W=>{const L=Math.min(W-64,420);return {L,x:(W-L*Math.cos(20*rad))/2,y:52}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),c=Math.cos(20*rad),d=Math.sin(20*rad),at=(v,h)=>[g.x+(v*g.L*c)+h*d,g.y+v*g.L*d-h*c],b=f.block/5*.88+.06,r=f.roll/5*.88+.06,q=at(r,15),inner=15*Math.sqrt(clamp(2*s.k-1,0,.94)),base=g.y+g.L*d,p=at(b,0);
  return area([at(0,0),at(1,0),[g.x,base]],MUTED,.15,INK)+area([at(b-13/g.L,1),at(b+13/g.L,1),at(b+13/g.L,20),at(b-13/g.L,20)],WARM,.45,INK)+ball(...q,15,BLUE,.45)+ball(...q,inner,'var(--paper)',1)+line(...q,q[0]+15*Math.cos(r*g.L/15),q[1]+15*Math.sin(r*g.L/15),INK,2)+text(W-16,26,'Copper: slides on ice','end',WARM)+text(W-16,48,'Blue: rolls','end',BLUE)+bar(W,240,'Way of the block',f.block/5,WARM,num(f.block)+' m')+bar(W,286,'Way of the wheel',f.roll/5,BLUE,num(f.roll)+' m')+rail(.3,1,W).draw(336,'I = k·mr², with k',num(s.k,2),'0.3','ring 1');
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s),v=f.block/5*.88+.06;return [grip('t',g.x+v*g.L*Math.cos(20*rad)+10*Math.sin(20*rad),g.y+v*g.L*Math.sin(20*rad)-10*Math.cos(20*rad),'Time',num(s.t,2)+' s'),grip('k',rail(.3,1,W).at(s.k),336,'Mass near the rim',num(s.k,2))]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='k')return {...s,k:clamp(snap(rail(.3,1,W).of(x),.05),.3,1)};const v=clamp((((x-g.x)*Math.cos(20*rad)+(y-g.y)*Math.sin(20*rad))/g.L-.06)/.88,0,1);return {...s,t:snap(Math.sqrt(10*v/(10*Math.sin(20*rad))),.01)}},
 says(s){const f=this.facts(s);return `A part k/(1 + k) of the energy goes into the turn. So the wheel gets 1/(1 + ${num(s.k,2)}) = ${num(100/(1+s.k),0)}% of the acceleration and, at the same height, ${num(100*f.ratio,0)}% of the speed. Mass and radius do not matter.`},
 goals:[{text:'Build a wheel that keeps 80% of the speed.',done(s){return Math.abs(raceLab.facts(s).ratio-.8)<.008}},{text:'Let the block arrive when the wheel is only half way.',done:s=>s.k===1&&s.t>=1.68}],
};

const slideLab={
 title:'The point that stands still',hint:'Drag the foot of the ladder. Drag the blue point along it.',height:()=>330,start:{d:2,p:.3},demo:u=>({d:snap(mix(1,4.6,wave(u)),.05),p:.5}),
 facts({d,p}){const h=Math.sqrt(25-d*d),w=2/h,x=d*(1-p),y=h*p;return {h,w,top:w*d,x,y,vx:w*(h-y),vy:-w*(d-x),v:w*Math.hypot(d-x,h-y),best:d*d/25}},geo:W=>({x:W/2-86,y:228,k:39}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),X=v=>g.x+v*g.k,Y=v=>g.y-v*g.k,m=17,C=[X(s.d),Y(f.h)];
  return floor(16,W-16,g.y)+line(g.x,16,g.x,g.y,INK,4)+line(X(s.d),Y(0),X(0),Y(f.h),INK,5)+line(X(0),Y(f.h),...C,WARM,1.4,dash)+line(X(s.d),Y(0),...C,WARM,1.4,dash)+line(X(f.x),Y(f.y),...C,WARM,1.4,dash)+ball(...C,7,'var(--paper)',1,WARM,2.6)+text(C[0]+12,C[1]-4,'C','start',WARM)+push(X(s.d),Y(0),2*m,0,MUTED,4)+push(X(0),Y(f.h),0,f.top*m,MUTED,4)+push(X(f.x),Y(f.y),f.vx*m,-f.vy*m,BLUE,5)+text(16,276,'Foot 2 m/s','start',MUTED)+text(W-16,276,`Top ${num(f.top,2)} m/s`,'end',MUTED)+text(16,302,`Blue point ${num(f.v,2)} m/s`,'start',BLUE)+text(W-16,302,`ω = ${num(f.w,2)} rad/s`,'end',WARM);
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s);return [grip('d',g.x+s.d*g.k,g.y+4,'Foot',num(s.d,2)+' m'),grip('p',g.x+f.x*g.k,g.y-f.y*g.k,'Point on the ladder',num(5*s.p)+' m from the foot')]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='d')return {...s,d:clamp(snap((x-g.x)/g.k,.05),.6,4.8)};const h=Math.sqrt(25-s.d*s.d),q=((s.d-(x-g.x)/g.k)*s.d+(g.y-y)/g.k*h)/25;return {...s,p:clamp(snap(q,.02),0,1)}},
 says(s){const f=this.facts(s);return `The foot moves sideways and the top moves down. The lines at right angles to both meet in C, the instantaneous centre. ω = 2/${num(f.h,2)} = ${num(f.w,2)} rad/s. Every point moves at a right angle to its line to C, with ω times the distance. ${Math.abs(s.p-f.best)<.03?'Here the point is nearest to C, so it is the slowest, and it moves along the ladder.':''}`},
 goals:[{text:'Find the place where top and foot are equally fast.',done(s){return Math.abs(slideLab.facts(s).top-2)<.06}},{text:'Find the slowest point of the ladder.',done(s){return Math.abs(s.p-slideLab.facts(s).best)<.021}}],
};

const swingLab={
 title:'Where to hang a swinging rod',hint:'Drag the hinge along the rod.',height:()=>390,start:{d:.5},demo:u=>({d:snap(mix(.06,.5,wave(u)),.01)}),
 facts({d}){return {I:1/12+d*d,T:2*PI*Math.sqrt((1/12+d*d)/(9.81*d))}},
 draw(s,W){
  const f=this.facts(s),L=150,q=14*rad,c=[W/2,36],at=v=>[c[0]+Math.sin(q)*(v)*L,c[1]+Math.cos(q)*v*L],P=at(.5-s.d),X=v=>PAD+v/.5*(W-2*PAD),Y=v=>352-Math.min(v-1,2.4)*42;
  return line(...at(0),...at(1),BLUE,9,'stroke-linecap="round"')+line(P[0],P[1]-0,P[0],P[1]+150*(.5+s.d),MUTED,1.2,dash)+hinge(P[0],P[1]).replace(/^/,`<g transform="rotate(180 ${n(P[0])} ${n(P[1])})">`)+'</g>'+arrow(...at(.5),at(.5)[0],at(.5)[1]+40,WARM,4)+glow(...at(.5),WARM)+text(16,30,`Swing ${num(f.T,2)} s`,'start',INK)+text(16,54,`I = ${num(f.I,3)}·m`,'start',BLUE)+line(PAD,352,W-PAD,352,MUTED,1.2)+pathOf(Array.from({length:50},(_,i)=>{const d=.01+i*.01;return [X(d),Y(lap(d))]}),WARM,2.6)+glow(X(s.d),Y(f.T),WARM)+text(PAD,232,'Time of one swing','start',MUTED)+text(PAD,372,'Middle','start',MUTED)+text(W-PAD,372,'end','end',MUTED);
 },
 grips(s,W){const q=14*rad,v=(.5-s.d)*150;return [grip('d',W/2+Math.sin(q)*v,36+Math.cos(q)*v,'Hinge',num(100*s.d,0)+' cm from the middle')]},
 move(s,id,x,y,W){const q=14*rad;return {d:clamp(snap(.5-((x-W/2)*Math.sin(q)+(y-36)*Math.cos(q))/150,.01),.03,.5)}},
 says(s){const f=this.facts(s);return `The rod is 1 m long. I = m(1/12 + ${num(s.d,2)}²) = ${num(f.I,3)}·m. The weight pulls back with the arm ${num(s.d,2)} m. Near the end, I is large. Near the middle, the arm is small. ${Math.abs(s.d-.289)<.03?'Between them lies the fastest swing, at L/√12 = 0.29 m.':'So a best place must lie between them.'}`},
 goals:[{text:'Find the hinge with the fastest swing.',done:s=>Math.abs(s.d-.289)<.03},{text:'Make one swing last longer than 3 s.',done(s){return swingLab.facts(s).T>3}}],
};
const lap=d=>2*PI*Math.sqrt((1/12+d*d)/(9.81*d));

const drumLab={
 title:'A pulley with mass',hint:'Drag the lower edges of the loads. Change the mass of the pulley.',height:()=>400,start:{a:6,b:3,M:2},demo:u=>({a:6,b:3,M:snap(8*wave(u),.5)}),
 facts({a,b,M}){const c=10*(a-b)/(a+b+M/2);return {c,A:a*(10-c),B:b*(10+c)}},
 draw(s,W){
  const f=this.facts(s),x=W/2,R=44,dy=clamp(f.c*4,-34,34),box=(X,m,y,c)=>rect(X-20,y,40,16+m*5,c,.3)+text(X,y+13+m*2.5,num(m,0)+' kg','middle'),ya=120+dy,yb=120-dy;
  return line(x-60,12,x+60,12,INK,3)+line(x,12,x,58,INK,3)+ball(x,58,R,MUTED,.1+s.M*.05)+text(x,86,num(s.M)+' kg','middle')+line(x-R,58,x-R,ya,BLUE,1+f.A/13)+line(x+R,58,x+R,yb,WARM,1+f.B/13)+box(x-R,s.a,ya,BLUE)+box(x+R,s.b,yb,WARM)+text(16,30,`a = ${num(Math.abs(f.c),2)} m/s²`,'start',INK)+bar(W,262,'Pull in the left rope',f.A/90,BLUE,num(f.A)+' N')+bar(W,308,'Pull in the right rope',f.B/90,WARM,num(f.B)+' N')+rail(0,8,W).draw(360,'Pulley, a solid disc',num(s.M)+' kg','0','8 kg');
 },
 grips(s,W){const f=this.facts(s),dy=clamp(f.c*4,-34,34);return [grip('a',W/2-44,136+dy+s.a*5,'Left load',num(s.a,0)+' kg'),grip('b',W/2+44,136-dy+s.b*5,'Right load',num(s.b,0)+' kg'),grip('M',rail(0,8,W).at(s.M),360,'Mass of the pulley',num(s.M)+' kg')]},
 move(s,id,x,y,W){if(id==='M')return {...s,M:clamp(snap(rail(0,8,W).of(x),.5),0,8)};const old=id==='a'?136+clamp(this.facts(s).c*4,-34,34)+s.a*5:136-clamp(this.facts(s).c*4,-34,34)+s.b*5;return {...s,[id]:clamp(snap(s[id]+(y-old)/8,1),1,9)}},
 says(s){const f=this.facts(s);return `The pulley acts like an extra mass M/2 at the rope: a = ${num(10*Math.abs(s.a-s.b),0)}/(${num(s.a,0)} + ${num(s.b,0)} + ${num(s.M/2,2)}) = ${num(Math.abs(f.c),2)} m/s². ${s.M===0?'Without mass, it needs no moment, so both pulls are equal.':s.a===s.b?'Both loads are equal, so nothing speeds up.':`The pulls differ by ${num(Math.abs(f.A-f.B))} N. This difference turns the pulley.`}`},
 goals:[{text:'Make both rope pulls equal, although the loads move.',done:s=>s.M===0&&s.a!==s.b},{text:'Let the loads speed up with half of g or more.',done(s){return Math.abs(drumLab.facts(s).c)>=5}}],
};

const crankLab={
 title:'From turning to sliding',hint:'Drag the crank pin around.',height:()=>390,start:{q:35},demo:u=>({q:snap(360*u,1)%360}),
 facts({q}){const s=Math.sin(q*rad),c=Math.cos(q*rad),r=Math.sqrt(1-s*s/9);return {v:3*(s+s*c/3/r),x:.3*c+.9*r,b:Math.asin(s/3)/rad,wr:3*c/.9/r}},
 draw(s,W){
  const k=Math.min((W-84)/1.5,230),c=[30+.3*k,116],f=this.facts(s),p=[c[0]+.3*k*Math.cos(s.q*rad),c[1]-.3*k*Math.sin(s.q*rad)],d=[c[0]+f.x*k,c[1]],X=v=>PAD+v/360*(W-2*PAD),Y=v=>296-v*17,m=14;
  return `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(.3*k)}" fill="none" stroke="${MUTED}" stroke-width="1.3" ${dash}/>`+line(d[0]-30,c[1]+17,W-10,c[1]+17,INK,2.4)+line(d[0]-30,c[1]-17,W-10,c[1]-17,INK,2.4)+line(...c,...p,INK,6)+line(...p,...d,INK,5)+rect(d[0]-13,c[1]-15,28,30,BLUE,.4)+ball(...c,6,MUTED,.8)+push(...p,-Math.sin(s.q*rad)*3*m,-Math.cos(s.q*rad)*3*m,WARM,4)+push(d[0],c[1]-28,-f.v*m,0,BLUE,4.5)+text(16,26,`Crank ${num(s.q,0)}°`,'start',WARM)+text(W-16,26,`Piston ${num(Math.abs(f.v),2)} m/s`,'end',BLUE)+line(PAD,296,W-PAD,296,MUTED,1.2)+pathOf(Array.from({length:73},(_,i)=>[X(5*i),Y(this.facts({q:5*i}).v)]),BLUE,2.6)+glow(X(s.q),Y(f.v),BLUE)+text(PAD,226,'Speed towards the crank','start',MUTED)+text(X(0),370,'0°','middle',MUTED)+text(X(180),370,'180°','middle',MUTED)+text(X(360),370,'360°','middle',MUTED);
 },
 grips(s,W){const k=Math.min((W-84)/1.5,230);return [grip('q',30+.3*k+.3*k*Math.cos(s.q*rad),116-.3*k*Math.sin(s.q*rad),'Crank angle',num(s.q,0)+'°')]},
 move(s,id,x,y,W){const k=Math.min((W-84)/1.5,230);let q=Math.atan2(116-y,x-30-.3*k)/rad;q=snap((q+360)%360,1)%360;return {q}},
 says(s){const f=this.facts(s);return `The pin always moves with 0.3 × 10 = 3 m/s. The rod cannot stretch, so pin and piston have the same speed along the rod. The rod is 0.9 m long and leans by ${num(Math.abs(f.b),0)}°. ${Math.abs(f.v)<.1?'In the dead centre, the pin moves across the rod, and the piston stands still.':Math.abs(f.v)>3.13?'Here the piston is even faster than the pin.':''}`},
 goals:[{text:'Find where the piston is fastest.',done(s){return Math.abs(crankLab.facts(s).v)>3.15}},{text:'Bring the piston to its inner dead centre, near the crank.',done:s=>Math.abs(s.q-180)<=2}],
};

const spoolLab={
 title:'Which way does the spool roll?',hint:'Drag the end of the thread. Drag the edge of the inner cylinder.',height:()=>320,start:{a:20,r:32},demo:u=>({a:snap(90*wave(u),1),r:32}),
 facts({a,r}){const d=Math.cos(a*rad)-r/64;return {d,to:Math.abs(d)<.03?0:d>0?1:-1,crit:Math.acos(r/64)/rad}},
 draw(s,W){
  const f=this.facts(s),R=64,c=[W/2-20+f.to*22,130],p=[c[0]+s.r*Math.sin(s.a*rad),c[1]+s.r*Math.cos(s.a*rad)],D=[Math.cos(s.a*rad),-Math.sin(s.a*rad)],e=[p[0]+D[0]*92,p[1]+D[1]*92],g=c[1]+R,t=(g-p[1])/D[1],h=[p[0]+D[0]*t,g];
  return floor(16,W-16,g)+ball(...c,R,BLUE,.14)+ball(...c,s.r,BLUE,.35)+glow(...c,INK)+(s.a>8?line(...p,...h,WARM,1.6,dash):'')+arrow(...p,...e,WARM,4.5)+ball(c[0],g,6,INK,1)+(f.to?arrow(W/2-20-f.to*10,234,W/2-20+f.to*56,234,BLUE,4.5):'')+text(W/2-20,264,f.to>0?'It rolls towards you':f.to<0?'It rolls away from you':'It does not roll','middle',f.to<0?WARM:INK)+text(16,298,`Thread ${num(s.a,0)}°`,'start',WARM)+text(W-16,298,`limit ${num(f.crit,0)}°`,'end',MUTED);
 },
 grips(s,W){const f=this.facts(s),c=[W/2-20+f.to*22,130];return [grip('a',c[0]+s.r*Math.sin(s.a*rad)+92*Math.cos(s.a*rad),c[1]+s.r*Math.cos(s.a*rad)-92*Math.sin(s.a*rad),'Slope of the thread',num(s.a,0)+'°'),grip('r',c[0]-s.r,c[1],'Inner radius',num(s.r/64,2)+'·R')]},
 move(s,id,x,y,W){const f=this.facts(s),c=[W/2-20+f.to*22,130];if(id==='r')return {...s,r:clamp(snap(c[0]-x,1),12,54)};const u=x-c[0],v=c[1]-y,q=Math.atan2(v,u)+Math.asin(clamp(s.r/Math.max(s.r+1,Math.hypot(u,v)),0,1));return {...s,a:clamp(snap(q/rad,1),0,90)}},
 says(s){const f=this.facts(s);return `Take moments about the contact point, the black dot. ${f.to>0?'The line of the thread meets the floor behind the contact, so the pull rolls the spool towards you.':f.to<0?'The line of the thread meets the floor in front of the contact, so the pull rolls it away.':'The line of the thread passes through the contact. The pull has no moment, so the spool can only slide.'} The limit has cos α = r/R = ${num(s.r/64,2)}.`},
 goals:[{text:'Let the spool roll away from you.',done(s){return spoolLab.facts(s).to<0}},{text:'Pull so that it does not roll at all.',done(s){return spoolLab.facts(s).to===0}}],
};

const skidLab={
 title:'Slip first, roll later',hint:'Drag the body along its way. Then change its shape.',height:()=>420,start:{t:.4,k:.4},demo:u=>({t:snap(3*Math.min(1,1.15*u),.02),k:.4}),
 facts({t,k}){const T=3.5*k/(1+k),v=t<T?7-2*t:7-2*T,w=t<T?2*t/k:v,x=t<T?7*t-t*t:7*T-T*T+v*(t-T);return {T,v,w,x,end:7/(1+k),xT:7*T-T*T,lost:k/(1+k)}},
 draw(s,W){
  const f=this.facts(s),k=(W-76)/20,X=x=>34+x*k,y=92,U=v=>PAD+v/3*(W-2*PAD),Y=v=>304-v*18,q=X(f.x),r=18,rail1=rail(.4,1,W),turn=s.t<f.T?s.t*s.t/s.k:f.T*f.T/s.k+f.v*(s.t-f.T);
  const b=[q+r*Math.sin(turn),y-r-r*Math.cos(turn)];return floor(16,W-16,y)+line(X(0),y-1,X(Math.min(f.x,f.xT)),y-1,WARM,5)+ball(q,y-r,r,BLUE,.3)+line(q,y-r,...b,INK,2.6)+text(16,28,s.t<f.T?'It still slips':'It rolls','start',s.t<f.T?WARM:BLUE)+text(W-16,28,num(s.t,2)+' s','end',MUTED)+line(PAD,304,W-PAD,304,MUTED,1.2)+line(U(f.T),304,U(f.T),Y(7),MUTED,1.2,dash)+pathOf([[U(0),Y(7)],[U(f.T),Y(f.end)],[U(3),Y(f.end)]],WARM,2.8)+pathOf([[U(0),Y(0)],[U(f.T),Y(f.end)]],BLUE,2.8)+glow(U(s.t),Y(f.v),WARM)+glow(U(s.t),Y(f.w),BLUE)+text(PAD,150,'Speeds in m/s','start',MUTED)+text(W-PAD,Y(f.end)-12,num(f.end,2),'end',INK)+text(PAD+6,Y(7)-8,'7','start',WARM)+text(PAD,324,'copper v','start',WARM)+text(W-PAD,324,'blue ω·r','end',BLUE)+rail1.draw(380,'I = k·mr², with k',num(s.k,2),'ball 0.4','ring 1');
 },
 grips(s,W){return [grip('t',34+this.facts(s).x*(W-76)/20,74,'Time',num(s.t,2)+' s'),grip('k',rail(.4,1,W).at(s.k),380,'Shape',num(s.k,2))]},
 move(s,id,x,y,W){if(id==='k')return {...s,k:clamp(snap(rail(.4,1,W).of(x),.05),.4,1)};const g=(x-34)/((W-76)/20);let b=0,e=1e9;for(let i=0;i<=150;i++){const t=i*.02,d=Math.abs(this.facts({...s,t}).x-g);if(d<e){e=d;b=t}}return {...s,t:snap(b,.02)}},
 says(s){const f=this.facts(s);return `It starts with 7 m/s and without a turn. Friction slows the shift and speeds up the turn. After ${num(f.T,2)} s both fit, and the body rolls with v₀/(1 + k) = ${num(f.end,2)} m/s. ${num(100*f.lost,0)}% of the energy has become heat. A rougher floor only shortens the time, not the end speed.`},
 goals:[{text:'Go to the moment when the ball begins to roll.',done(s){return s.k===.4&&Math.abs(s.t-1)<=.06}},{text:'Find the shape that loses half of its energy.',done:s=>s.k===1}],
};

const fallLab={
 title:'What the hinge feels',hint:'Drag the free end of the rod down.',height:()=>400,start:{q:60},demo:u=>({q:snap(90*wave(u),1)}),
 facts({q}){const s=Math.sin(q*rad),c=Math.cos(q*rad);return {s,c,along:2.5*s,across:.25*c,F:Math.hypot(2.5*s,.25*c),tip:1.5*c}},
 draw(s,W){
  const f=this.facts(s),L=Math.min(200,W-110),h=[W/2-L/2,42],e=[h[0]+L*f.c,h[1]+L*f.s],m=[(h[0]+e[0])/2,(h[1]+e[1])/2],k=30;
  return hinge(h[0],h[1]-2).replace(/^/,`<g transform="rotate(180 ${n(h[0])} ${n(h[1])})">`)+'</g>'+line(h[0],h[1],h[0]+L,h[1],MUTED,1.2,dash)+line(...h,...e,BLUE,9,'stroke-linecap="round"')+arrow(...m,m[0],m[1]+k,INK,4)+text(m[0]-8,m[1]+k+4,'W','end')+push(e[0],e[1],-f.s*f.tip*30,f.c*f.tip*30,WARM,4)+bar(W,282,'Hinge, along the rod',f.along/2.5,BLUE,num(f.along,2)+' W')+bar(W,328,'Hinge, across the rod',f.across/2.5,BLUE,num(f.across,2)+' W')+bar(W,374,'Tip, across the rod',f.tip/2.5,WARM,num(f.tip,2)+' g');
 },
 grips(s,W){const L=Math.min(200,W-110);return [grip('q',W/2-L/2+L*Math.cos(s.q*rad),42+L*Math.sin(s.q*rad),'Angle below level',num(s.q,0)+'°')]},
 move(s,id,x,y,W){const L=Math.min(200,W-110);return {q:clamp(snap(Math.atan2(y-42,Math.max(0,x-W/2+L/2))/rad,1),0,90)}},
 says(s){const f=this.facts(s);return `You let go of the level rod, and it has now turned by ${num(s.q,0)}°. Energy gives ω² = 3g·sin φ/L. So the hinge must hold W·sin φ and also pull the middle on its circle: together 2.5·W·sin φ = ${num(f.along,2)} W. ${s.q<6?'At the start, the hinge carries only a quarter of the weight.':f.tip>1?'The tip still gains speed faster than in free fall.':''}`},
 goals:[{text:'Go to the start. How much does the hinge carry?',done:s=>s.q<=2},{text:'Find the place with the largest hinge force.',done:s=>s.q>=88}],
};

const BODY=[4.25,9.25,13],MEM={};
const spinPath=a=>{if(MEM[a])return MEM[a];const f=w=>[(BODY[1]-BODY[2])*w[1]*w[2]/BODY[0],(BODY[2]-BODY[0])*w[2]*w[0]/BODY[1],(BODY[0]-BODY[1])*w[0]*w[1]/BODY[2]],add=(p,q,h)=>p.map((v,i)=>v+h*q[i]),h=.02,out=[];
 let w=[.06,.06,.06],r=Math.SQRT1_2,q=a===0?[r,0,0,r]:a===1?[1,0,0,0]:[r,-r,0,0];w[a]=3;
 const dq=(q,[x,y,z])=>[(-q[1]*x-q[2]*y-q[3]*z)/2,(q[0]*x+q[2]*z-q[3]*y)/2,(q[0]*y+q[3]*x-q[1]*z)/2,(q[0]*z+q[1]*y-q[2]*x)/2];
 for(let i=0;i<=500;i++){out.push({w,q});const a1=f(w),a2=f(add(w,a1,h/2)),a3=f(add(w,a2,h/2)),a4=f(add(w,a3,h)),wm=add(w,a1,h/2),b=dq(q,w),mid=dq(add(q,b,h/2),wm);w=w.map((v,j)=>v+h*(a1[j]+2*a2[j]+2*a3[j]+a4[j])/6);q=add(q,mid,h);const l=Math.hypot(...q);q=q.map(v=>v/l)}return MEM[a]=out};
const turned=([w,x,y,z],[a,b,c])=>[(1-2*(y*y+z*z))*a+2*(x*y-w*z)*b+2*(x*z+w*y)*c,2*(x*y+w*z)*a+(1-2*(x*x+z*z))*b+2*(y*z-w*x)*c,2*(x*z-w*y)*a+2*(y*z+w*x)*b+(1-2*(x*x+y*y))*c];
const AXES=['long axis, least I','middle axis','thin axis, largest I'];
const bookLab={
 title:'Throw a book into the air',hint:'Drag the time. Then choose another axis for the spin.',height:()=>416,start:{a:0,t:1},demo:u=>({a:1,t:snap(10*u,.02)}),
 facts({a,t}){const p=spinPath(a);return {p,now:p[Math.round(t/.02)],flips:Math.min(...p.map(v=>v.w[a]))<0}},
 draw(s,W){
  const f=this.facts(s),c=[W/2,112],k=40,V=v=>{const [x,y,z]=turned(f.now.q,v),X=x*.94+z*.34,Z=-x*.34+z*.94;return [c[0]+X*k,c[1]-(y*.95-Z*.31)*k,y*.31+Z*.95]},d=[1.5,1,.25];
  const faces=[0,1,2].flatMap(i=>[-1,1].map(g=>{const j=(i+1)%3,l=(i+2)%3,P=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>{const p=[0,0,0];p[i]=g*d[i];p[j]=u*d[j];p[l]=v*d[l];return V(p)});return {P,z:P.reduce((a,p)=>a+p[2],0),c:i===2?(g>0?WARM:BLUE):MUTED}})).sort((a,b)=>a.z-b.z);
  const X=v=>PAD+v/10*(W-2*PAD),Y=v=>272-v*11;return line(c[0],14,c[0],212,MUTED,1.2,dash)+faces.slice(3).map(q=>area(q.P,'var(--paper)',1,INK)+area(q.P,q.c,.45,INK)).join('')+line(PAD,272,W-PAD,272,MUTED,1.2)+pathOf(f.p.filter((_,i)=>i%5===0).map((v,i)=>[X(i*.1),Y(v.w[s.a])]),WARM,2.6)+glow(X(s.t),Y(f.now.w[s.a]),WARM)+text(PAD,224,'Turning about the chosen axis','start',MUTED)+line(PAD,312,W-PAD,312,'var(--line)',8)+text(PAD-8,336,'0 s','start',MUTED)+text(W-PAD+8,336,'10 s','end',MUTED)+rail(0,2,W).draw(386,'Spin about',AXES[s.a],'long','thin');
 },
 grips(s,W){return [grip('t',PAD+s.t/10*(W-2*PAD),312,'Time',num(s.t)+' s'),grip('a',rail(0,2,W).at(s.a),386,'Axis',AXES[s.a])]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap((x-PAD)/(W-2*PAD)*10,.02),0,10)}:{...s,a:clamp(snap(rail(0,2,W).of(x),1),0,2)}},
 says(s){const f=this.facts(s);return f.flips?'About the middle axis, a tiny error grows quickly. The book flips over, turns on, and flips back, again and again. No moment acts from outside.':'About this axis, a small error stays small. The book only wobbles a little.'},
 goals:[{text:'Find the axis on which the book flips over.',done(s){const f=bookLab.facts(s);return s.a===1&&f.now.w[1]<-1.5}},{text:'Check the axis with the largest I for 9 s.',done:s=>s.a===2&&s.t>=9}],
};

const chimneyLab={
 title:'Where a falling chimney breaks',hint:'Drag the cut along the chimney.',height:()=>390,start:{x:.6},demo:u=>({x:snap(mix(.05,.95,wave(u)),.01)}),
 facts:({x})=>({M:27*x*(1-x)**2/4,a:1.5*x}),
 draw(s,W){
  const X=v=>PAD+v*(W-2*PAD),y=132,Y=v=>296-v*62,f=this.facts(s);let o=hinge(X(0),y+9)+rect(X(0),y-8,X(1)-X(0),16,BLUE,.2);
  for(let i=1;i<=8;i++){const v=i/8;o+=arrow(X(v),y-12-v*1.5*36,X(v),y-10,v>2/3+.01?WARM:MUTED,2.4)}
  o+=line(X(0),y-10-36,X(1),y-10-36,INK,1.4,dash)+text(X(0)-6,y-52,'g','end')+line(X(0),y-10,X(1),y-10-54,MUTED,1)+text(PAD,26,'Speeding up of each piece','start',MUTED)+line(X(s.x),y-20,X(s.x),y+22,WARM,3);
  return o+line(PAD,296,W-PAD,296,MUTED,1.2)+pathOf(Array.from({length:51},(_,i)=>[X(i/50),Y(this.facts({x:i/50}).M)]),WARM,2.8)+glow(X(s.x),Y(f.M),WARM)+text(PAD,216,'Bending moment inside','start',MUTED)+text(PAD,316,'Foot','start',MUTED)+text(W-PAD,316,'top','end',MUTED)+text(16,350,`Cut at ${num(100*s.x,0)}% of the length`,'start',INK)+text(16,374,`Moment ${num(100*f.M,0)}% of the largest`,'start',WARM);
 },
 grips(s,W){return [grip('x',PAD+s.x*(W-2*PAD),154,'Cut',num(100*s.x,0)+'%')]},
 move(s,id,x,y,W){return {x:clamp(snap((x-PAD)/(W-2*PAD),.01),.02,.98)}},
 says(s){const f=this.facts(s);return `The chimney is drawn level. All pieces share one ω and one α, so the outer third must fall faster than g. The rest of the chimney pulls it down, and this bends it. ${Math.abs(s.x-1/3)<.03?'The bending is largest at one third of the height. There most falling chimneys break.':`This piece speeds up with ${num(f.a,2)} g.`}`},
 goals:[{text:'Find the cut with the largest bending moment.',done:s=>Math.abs(s.x-1/3)<.03},{text:'Find the piece that falls exactly with g.',done:s=>Math.abs(s.x-2/3)<.016}],
};
export const goLabs={'go-wheel':wheelLab,'go-push':pushLab,'go-race':raceLab,'go-slide':slideLab,'go-swing':swingLab,'go-drum':drumLab,'go-crank':crankLab,'go-spool':spoolLab,'go-skid':skidLab,'go-fall':fallLab,'go-book':bookLab,'go-chimney':chimneyLab};
