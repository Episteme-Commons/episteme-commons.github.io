// Figures to play with for friction: slopes, ropes, screws, jamming, jumps and what happens at the surface.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180,tan=d=>Math.tan(d*rad),sin=d=>Math.sin(d*rad),cos=d=>Math.cos(d*rad);
const floor=(x0,x1,y)=>line(x0,y,x1,y,INK,3)+Array.from({length:Math.floor((x1-x0)/14)},(_,i)=>line(x0+10+i*14,y,x0+2+i*14,y+8,MUTED,1.2)).join('');
// A block on a slope that rises to the right: point at d along the slope and h above it.
const along=(x,y,a)=>(d,h=0)=>[x+d*cos(a)-h*sin(a),y-d*sin(a)-h*cos(a)];
const block=(at,d,w,h,c)=>area([at(d-w/2,1),at(d+w/2,1),at(d+w/2,h),at(d-w/2,h)],c,.3,INK);

const slopeLab={
 title:'Tilt the board',hint:'Drag the high end of the board. Drag µ to change the surface.',height:()=>400,start:{a:15,m:.5},demo:u=>({a:snap(mix(5,40,wave(u)),1),m:.5}),
 facts({a,m}){return {pull:100*sin(a),limit:100*m*cos(a),slides:tan(a)>m+1e-9}},geo:W=>{const L=Math.min(W-90,280);return {L,x:(W-L)/2-10,y:232}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),at=along(g.x,g.y,s.a),d=f.slides?32:g.L*.6,m=at(d,18),r=rail(0,1,W);
  return floor(16,W-16,g.y+4)+line(...at(0),...at(g.L),INK,5)+block(at,d,46,34,f.slides?WARM:BLUE)+arrow(...m,m[0],m[1]+46,INK,2.6)+(f.slides?'':arrow(...at(d-22,3),...at(d-22+Math.max(16,f.pull*.9),3),BLUE,4))+text(16,28,`Slope ${num(s.a,0)}°`,'start',INK)+bar(W,284,'Weight pulls along the board',f.pull/100,WARM,num(f.pull,0)+' N')+bar(W,330,'Friction can hold',f.limit/100,BLUE,num(f.limit,0)+' N')+r.draw(368,'Static coefficient µ',num(s.m,2),'0','1');
 },
 grips(s,W){const g=this.geo(W);return [grip('a',...along(g.x,g.y,s.a)(g.L),'Slope',num(s.a,0)+'°'),grip('m',rail(0,1,W).at(s.m),368,'Coefficient',num(s.m,2))]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='a'?{...s,a:clamp(snap(Math.atan2(g.y-y,Math.max(1,x-g.x))/rad,1),0,45)}:{...s,m:clamp(snap(rail(0,1,W).of(x),.05),.05,1)}},
 says(s){const f=this.facts(s);return `tan ${num(s.a,0)}° = ${num(tan(s.a),2)}, and µ = ${num(s.m,2)}. ${f.slides?'The slope is steeper than friction can hold, so the block slides.':`The block rests. Friction is ${num(f.pull,0)} N, exactly what balance needs, not the full ${num(f.limit,0)} N.`}`},
 goals:[{text:'With µ = 0.5, find the first angle at which it slides.',done(s){return s.m===.5&&slopeLab.facts(s).slides&&s.a<=28}},{text:'Let the block rest at 40° or more.',done(s){return s.a>=40&&!slopeLab.facts(s).slides}}],
};

const wallLab={
 title:'Hold a book against the wall',hint:'Drag your hand to press harder. Drag the weight below the book.',height:()=>330,start:{N:45,G:10},demo:u=>({N:snap(mix(10,60,wave(u)),1),G:10}),
 facts({N,G}){return {limit:.5*N,falls:G>.5*N+1e-9}},geo:W=>({x:Math.max(70,W/2-90)}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),y=f.falls?96:56,x=g.x,h=x+44+s.N*1.7;let o=line(x-2,16,x-2,216,INK,4);for(let i=0;i<12;i++)o+=line(x-14,34+i*15,x-4,24+i*15,MUTED,1.2);
  o+=rect(x,y,40,76,f.falls?WARM:BLUE,.28)+arrow(h,y+38,x+44,y+38,INK,4)+text(h+14,y+18,num(s.N,0)+' N','middle')+arrow(x+20,y+78,x+20,y+84+s.G*1.1,WARM,4)+text(x+32,y+92+s.G*.7,num(s.G,0)+' N','start',WARM)+arrow(x-24,y+70,x-24,y+64-Math.min(s.G,f.limit)*1.1,BLUE,4);
  return o+bar(W,264,'Weight to hold',s.G/40,WARM,num(s.G,0)+' N')+bar(W,310,'Largest friction 0.5·N',f.limit/40,BLUE,num(f.limit,1)+' N');
 },
 grips(s,W){const x=this.geo(W).x,y=this.facts(s).falls?96:56;return [grip('N',x+44+s.N*1.7,y+38,'Your hand',num(s.N,0)+' N'),grip('G',x+20,y+84+s.G*1.1,'Weight',num(s.G,0)+' N')]},
 move(s,id,x,y,W){const g=this.geo(W).x,t=this.facts(s).falls?96:56;return id==='N'?{...s,N:clamp(snap((x-g-44)/1.7,1),0,80)}:{...s,G:clamp(snap((y-t-84)/1.1,1),4,40)}},
 says(s){const f=this.facts(s);return f.falls?`The book slides down. You press with ${num(s.N,0)} N, so friction gives at most ${num(f.limit,1)} N. The weight needs ${num(s.G,0)} N.`:`The book rests. Friction is ${num(s.G,0)} N upwards, because balance needs this. Press harder, and it stays ${num(s.G,0)} N: only the reserve grows.`},
 goals:[{text:'Hold 20 N with the smallest press that works.',done:s=>s.G===20&&s.N>=40&&s.N<=42},{text:'Let the book fall although you press with 60 N or more.',done(s){return s.N>=60&&wallLab.facts(s).falls}}],
};

const coneLab={
 title:'The cone that never slides',hint:'Drag the end of the rod. It pushes a light block on the floor.',height:()=>330,start:{x:70,y:100},demo:u=>({x:snap(85*Math.cos(2*PI*u),2),y:110}),
 facts({x,y}){const F=Math.hypot(x,y);return {F,a:Math.atan2(Math.abs(x),y)/rad,slides:Math.abs(x)>.4*y+1e-9}},
 draw(s,W){
  const c=[W/2,196],f=this.facts(s),t=.4*170,d=f.slides?-Math.sign(s.x)*22:0,p=[c[0]+s.x+d,c[1]-14-s.y];
  return area([[c[0]+d,c[1]-14],[c[0]+d-t,12],[c[0]+d+t,12]],BLUE,.13)+line(c[0]+d,c[1]-14,c[0]+d-t,12,BLUE,1.3,dash)+line(c[0]+d,c[1]-14,c[0]+d+t,12,BLUE,1.3,dash)+floor(16,W-16,c[1])+rect(c[0]+d-34,c[1]-14,68,13,f.slides?WARM:BLUE,.35)+arrow(...p,c[0]+d,c[1]-14,f.slides?WARM:INK,5)+text(16,170,`Lean ${num(f.a,0)}°`,'start',f.slides?WARM:INK)+bar(W,254,'Push along the floor',Math.abs(s.x)/160,WARM,num(Math.abs(s.x),0)+' N')+bar(W,302,'Friction can hold 0.4·N',.4*s.y/160,BLUE,num(.4*s.y,0)+' N');
 },
 grips(s,W){const f=this.facts(s),d=f.slides?-Math.sign(s.x)*22:0;return [grip('F',W/2+s.x+d,182-s.y,'Push',`${num(f.F,0)} N at ${num(f.a,0)}°`)]},
 move(s,id,x,y,W){return {x:clamp(snap(x-W/2,2),-110,110),y:clamp(snap(182-y,2),20,160)}},
 says(s){const f=this.facts(s);return `The rod leans by ${num(f.a,0)}°. The friction angle is arctan 0.4 = 22°. ${f.slides?'Outside the cone, even a small push makes the block slide.':'Inside the cone, a harder push also raises the limit. So no push along this line is hard enough to move the block.'}`},
 goals:[{text:'Push with more than 150 N, lean by at least 15°, and do not slide.',done(s){const f=coneLab.facts(s);return f.F>150&&f.a>=15&&!f.slides}},{text:'Make it slide with less than 60 N.',done(s){const f=coneLab.facts(s);return f.F<60&&f.slides}}],
};

const slantLab={
 title:'The best angle to pull',hint:'Drag the end of the rope. Drag µ to change the floor.',height:()=>420,start:{a:0,m:.5},demo:u=>({a:snap(mix(-10,65,wave(u)),1),m:.5}),
 P:(a,m)=>500*m/(cos(a)+m*sin(a)),
 draw(s,W){
  const P=this.P(s.a,s.m),N=500-P*sin(s.a),r=rail(0,1,W),x=W/2-70,c=[x+44,150],R=74,p=[c[0]+R*cos(s.a),c[1]-R*sin(s.a)],X=v=>PAD+(v+20)/100*(W-2*PAD),Y=v=>330-Math.min(v,700)*.17,pts=Array.from({length:51},(_,i)=>[X(-20+2*i),Y(this.P(-20+2*i,s.m))]),best=Math.atan(s.m)/rad;
  return floor(16,W-16,180)+rect(x-44,122,88,57,BLUE,.25)+(s.a<0?arrow(...p,...c,WARM,4.5):arrow(...c,...p,WARM,4.5))+line(...c,c[0]+R+16,c[1],MUTED,1.2,dash)+text(x,156,'500 N','middle')+text(16,26,`Pull needed: ${num(P,0)} N`,'start',WARM)+text(16,48,`Floor carries: ${num(N,0)} N`,'start',BLUE)+line(PAD,330,W-PAD,330,MUTED,1.2)+pathOf(pts,WARM,2.6)+line(X(best),330,X(best),Y(this.P(best,s.m)),MUTED,1.3,dash)+glow(X(s.a),Y(P),WARM)+text(PAD,216,'Pull in N','start',MUTED)+text(X(0),348,'0°','middle',MUTED)+text(X(80),348,'80°','middle',MUTED)+(best>12&&best<70?text(X(best),348,num(best,0)+'°','middle',INK):'')+r.draw(388,'Kinetic coefficient µ',num(s.m,2),'0','1');
 },
 grips(s,W){const c=[W/2-26,150];return [grip('a',c[0]+74*cos(s.a),c[1]-74*sin(s.a),'Slant of the rope',num(s.a,0)+'°'),grip('m',rail(0,1,W).at(s.m),388,'Coefficient',num(s.m,2))]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(Math.atan2(150-y,Math.max(1,x-W/2+26))/rad,1),-20,80)}:{...s,m:clamp(snap(rail(0,1,W).of(x),.05),.1,1)}},
 says(s){const P=this.P(s.a,s.m),b=Math.atan(s.m)/rad;return `${s.a<0?'You push down at a slant. This presses the box on the floor and adds friction.':s.a===0?'A level pull must beat the friction of the full weight.':'The rope also lifts. This takes load off the floor, but less of the pull points forwards.'} The best angle has tan α = µ, here ${num(b,0)}°. Then ${num(this.P(b,s.m),0)} N are enough. Now you need ${num(P,0)} N.`},
 goals:[{text:'Find the best angle for µ = 0.5.',done:s=>s.m===.5&&Math.abs(s.a-26.6)<2.6},{text:'Find it again for a floor with µ = 0.8.',done:s=>s.m===.8&&Math.abs(s.a-38.7)<2.8}],
};

const bandLab={
 title:'Friction changes its mind',hint:'Drag the pull along the lower line. Drag the top of the slope.',height:()=>350,start:{a:20,P:50},demo:u=>({a:20,P:snap(mix(30,310,wave(u)),5)}),
 facts({a,P}){const g=500*sin(a),l=.25*500*cos(a),lo=g-l,hi=g+l;return {g,l,lo,hi,up:P>hi+1e-9,down:P<lo-1e-9,f:P>hi?-l:P<lo?l:g-P}},geo:W=>{const L=Math.min(W-70,300);return {L,x:(W-L)/2-6,y:224}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),at=along(g.x,g.y,s.a),d=g.L*(f.up?.66:f.down?.26:.46),r=rail(0,450,W),X=v=>r.at(clamp(v,0,450)),y=300;let o=area([at(0),at(g.L),[at(g.L)[0],g.y]],MUTED,.15,INK)+block(at,d,50,36,f.up||f.down?WARM:BLUE);
  if(s.P>8)o+=arrow(...at(d+25,20),...at(d+31+s.P*.2,20),WARM,4.5);if(Math.abs(f.f)>4)o+=arrow(...at(d,-9),...at(d+Math.sign(f.f)*(12+Math.abs(f.f)*.35),-9),BLUE,4.5);
  o+=text(16,24,f.up?'It moves up':f.down?'It slides down':'It rests','start',f.up||f.down?WARM:INK)+text(16,46,Math.abs(f.f)<1?'No friction':`Friction ${num(Math.abs(f.f),0)} N ${f.f>0?'up':'down'} the slope`,'start',BLUE);
  return o+line(X(0),y,X(450),y,'var(--line)',9)+(f.hi>0?line(X(f.lo),y,X(f.hi),y,BLUE,9):'')+text(PAD-30,y-18,'Pull P','start',MUTED)+text(W-PAD+30,y-18,num(s.P,0)+' N','end',WARM)+text(clamp((X(f.lo)+X(f.hi))/2,70,W-70),y+30,'rests between '+num(Math.max(0,f.lo),0)+' and '+num(f.hi,0),'middle',BLUE);
 },
 grips(s,W){const g=this.geo(W);return [grip('P',rail(0,450,W).at(s.P),300,'Pull',num(s.P,0)+' N'),grip('a',...along(g.x,g.y,s.a)(g.L),'Slope',num(s.a,0)+'°')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='P'?{...s,P:clamp(snap(rail(0,450,W).of(x),5),0,450)}:{...s,a:clamp(snap(Math.atan2(g.y-y,Math.max(1,x-g.x))/rad,1),5,40)}},
 says(s){const f=this.facts(s);return `Along the slope, the weight pulls down with ${num(f.g,0)} N. Friction can give up to ${num(f.l,0)} N in both directions. ${f.up?'Your pull beats both.':f.down?'Pull and friction together are too weak.':s.P>f.g+1?'You pull more than the weight needs, so friction points down.':s.P<f.g-1?'You pull less than the weight needs, so friction helps upwards.':'You carry the slope part of the weight alone.'}`},
 goals:[{text:'Pull so that friction is almost zero.',done(s){return Math.abs(bandLab.facts(s).f)<5}},{text:'Make the slope so flat that the block needs no pull.',done(s){return s.P===0&&!bandLab.facts(s).down}}],
};

const climbLab={
 title:'How high may you climb?',hint:'Drag the person along the ladder. Drag the foot of the ladder.',height:()=>370,start:{s:.2,d:2.6},demo:u=>({s:snap(mix(.05,1,wave(u)),.05),d:2.6}),
 facts({s,d}){const h=Math.sqrt(25-d*d),H=(200*.5+700*s)*d/h;return {h,H,need:H/900,slips:H/900>.4+1e-9}},geo:W=>({x:W/2-88,y:240,k:42}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),top=[g.x,g.y-f.h*g.k],foot=[g.x+s.d*g.k,g.y],p=[mix(foot[0],top[0],s.s),mix(foot[1],top[1],s.s)],r=v=>PAD-30+(W-2*PAD+60)*Math.min(1,v/.9);
  let o=floor(16,W-16,g.y)+line(g.x-2,14,g.x-2,g.y,INK,4)+line(...foot,...top,f.slips?WARM:INK,5);for(let i=1;i<10;i++){const c=[mix(foot[0],top[0],i/10),mix(foot[1],top[1],i/10)];o+=line(c[0]-5,c[1],c[0]+5,c[1],MUTED,1.6)}
  o+=arrow(p[0],p[1],p[0],p[1]+46,WARM,4)+arrow(g.x-4-f.H*.05-8,top[1],g.x-4,top[1],BLUE,4)+arrow(foot[0]+18+f.H*.09,g.y-8,foot[0]+6,g.y-8,BLUE,4)+text(foot[0]+20+f.H*.09,g.y-14,'Friction','start',BLUE)+text(W-16,28,f.slips?'It slips':'It stands','end',f.slips?WARM:INK);
  return o+text(PAD-30,300,'µ needed at the foot','start',MUTED)+text(W-PAD+30,300,num(f.need,2),'end',f.slips?WARM:BLUE)+line(r(0),316,r(.9),316,'var(--line)',9)+line(r(0),316,r(f.need),316,f.slips?WARM:BLUE,9)+line(r(.4),304,r(.4),328,INK,2.2)+text(r(.4),348,'µ = 0.4','middle',INK);
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s);return [grip('s',g.x+s.d*g.k*(1-s.s),g.y-f.h*g.k*s.s,'Person',`${num(100*s.s,0)}% up`),grip('d',g.x+s.d*g.k,g.y+4,'Foot of the ladder',num(s.d)+' m')]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='d')return {...s,d:clamp(snap((x-g.x)/g.k,.1),1,4)};const f=this.facts(s),bx=-s.d*g.k,by=-f.h*g.k,q=((x-g.x-s.d*g.k)*bx+(y-g.y)*by)/(bx*bx+by*by);return {...s,s:clamp(snap(q,.05),0,1)}},
 says(s){const f=this.facts(s);return `The smooth wall pushes with ${num(f.H,0)} N, and the floor must give the same friction. It carries 900 N in all, so it needs µ = ${num(f.need,2)}. ${f.slips?'This is more than 0.4.':'A step higher moves the weight away from the foot, so the need grows.'}`},
 goals:[{text:'Place the foot so that you can stand at the very top.',done(s){return s.s>=.95&&!climbLab.facts(s).slips}},{text:'Let the ladder slip with the person below the middle.',done(s){return s.s<.5&&climbLab.facts(s).slips}}],
};

const beltLab={
 title:'A hand holds a ship',hint:'Drag the number of turns and µ. Copper marks where the rope pulls hard.',height:()=>400,start:{t:.5,m:.3},demo:u=>({t:snap(mix(.25,3,wave(u)),.25),m:.3}),
 facts({t,m}){return {k:Math.exp(m*2*PI*t)}},
 draw(s,W){
  const f=this.facts(s),c=[W/2,112],q=2*PI*s.t,big=Math.log(f.k)||1,at=v=>{const r=44+v*q/(2*PI)*11,a=PI-v*q;return [c[0]+r*Math.cos(a),c[1]-r*Math.sin(a)]},N=Math.round(40*s.t)+8;let o=ball(...c,43,MUTED,.25);
  for(let i=0;i<N;i++){const v=i/N;o+=line(...at(v),...at((i+1)/N),mixInk(v),2+6*(1-v)*Math.min(1,big/4))}
  const a=at(0),b=at(1),d=[Math.sin(PI-q),Math.cos(PI-q)],e=[b[0]+d[0]*52,b[1]+d[1]*52];o+=line(...a,a[0],208,WARM,8*Math.min(1,big/4)+2)+rect(a[0]-26,208,52,26,WARM,.35)+text(a[0]-32,226,'Load','end',WARM)+arrow(...b,...e,BLUE,3)+text(clamp(e[0]+(e[0]<c[0]?-8:8),46,W-46),clamp(e[1]+(e[1]<c[1]?-10:18),16,190),'100 N',e[0]<c[0]?'end':'start',BLUE);
  const r=rail(.25,3,W),r2=rail(.1,.6,W),v=100*f.k;return o+text(W-16,226,v>=1e4?num(v/1000,0)+' kN':v>=1000?num(v/1000,1)+' kN':num(v,0)+' N','end',WARM)+text(W-16,206,'It can hold','end',MUTED)+r.draw(292,'Turns around the post',num(s.t,2),'0.25','3')+r2.draw(362,'Coefficient µ',num(s.m,2),'0.1','0.6');
 },
 grips(s,W){return [grip('t',rail(.25,3,W).at(s.t),292,'Turns',num(s.t,2)),grip('m',rail(.1,.6,W).at(s.m),362,'Coefficient',num(s.m,2))]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(.25,3,W).of(x),.25),.25,3)}:{...s,m:clamp(snap(rail(.1,.6,W).of(x),.05),.1,.6)}},
 says(s){const f=this.facts(s),h=Math.exp(s.m*PI);return `Each half turn multiplies the pull by exp(${num(s.m,2)}·π) = ${num(h,2)}. With ${num(2*s.t,1)} half ${s.t===.5?'turn':'turns'}, the hand of 100 N can hold ${num(f.k,f.k<100?1:0)} times as much. The thickness of the post does not matter.`},
 goals:[{text:'Hold 10 kN with µ of 0.3 or less.',done(s){return s.m<=.3&&beltLab.facts(s).k>=100}},{text:'Hold at least 400 N with half a turn.',done(s){return s.t===.5&&beltLab.facts(s).k>=4}}],
};
const mixInk=v=>v<.34?WARM:v<.67?INK:BLUE;

const screwLab={
 title:'Unroll a screw',hint:'Drag the high end of the thread to change the pitch. Drag µ.',height:()=>430,start:{p:6,m:.12},demo:u=>({p:snap(mix(2,30,wave(u)),1),m:.12}),
 facts({p,m}){const l=Math.atan(p/(PI*36))/rad,f=Math.atan(m)/rad;return {l,f,eta:tan(l)/tan(l+f),locks:l<f-1e-9}},eta:(p,m)=>{const t=p/(PI*36);return t*(1-t*m)/(t+m)},
 geo:W=>{const B=Math.min(W-90,330);return {B,x:(W-B)/2-10,y:166,k:B/(PI*36)}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),X=v=>PAD+v/30*(W-2*PAD),Y=v=>332-v*110,h=s.p*g.k,at=along(g.x,g.y,f.l),q=Math.min(30,PI*36*s.m),r=rail(0,.3,W);
  return area([[g.x,g.y],[g.x+g.B,g.y],[g.x+g.B,g.y-h]],BLUE,.18,INK)+block(at,g.B*.45,40,28,f.locks?BLUE:WARM)+arrow(...at(g.B*.45,30).map((v,i)=>v-(i?44:0)),...at(g.B*.45,30),INK,3.5)+text(at(g.B*.45,30)[0]+10,at(g.B*.45,30)[1]-28,'Load','start')+text(g.x+g.B/2,g.y+22,'one turn: π × 36 mm','middle',MUTED)+text(g.x+g.B+8,g.y-h/2+16,num(s.p,0)+' mm','start',BLUE)
  +rect(PAD,Y(1),X(q)-PAD,110,BLUE,.1)+text(PAD+5,Y(1)+18,X(q)-PAD>112?'locks itself':'locks','start',BLUE)+line(PAD,332,W-PAD,332,MUTED,1.2)+line(PAD,Y(.5),W-PAD,Y(.5),MUTED,1,dash)+text(PAD-6,Y(.5)+5,'50%','end',MUTED)+pathOf(Array.from({length:41},(_,i)=>[X(i*.75),Y(this.eta(i*.75,s.m))]),WARM,2.6)+glow(X(s.p),Y(f.eta),WARM)+text(W-PAD,Y(1)-8,`Efficiency ${num(100*f.eta,0)}%`,'end',WARM)+text(PAD,350,'Pitch 0','start',MUTED)+text(W-PAD,350,'30 mm','end',MUTED)+r.draw(396,'Coefficient µ',num(s.m,2),'0','0.3');
 },
 grips(s,W){const g=this.geo(W);return [grip('p',g.x+g.B,g.y-s.p*g.k,'Pitch',num(s.p,0)+' mm'),grip('m',rail(0,.3,W).at(s.m),396,'Coefficient',num(s.m,2))]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='p'?{...s,p:clamp(snap((g.y-y)/g.k,1),1,30)}:{...s,m:clamp(snap(rail(0,.3,W).of(x),.01),.02,.3)}},
 says(s){const f=this.facts(s);return `The thread climbs at ${num(f.l,1)}°, and the friction angle is ${num(f.f,1)}°. ${f.locks?'The thread is flatter, so the load cannot turn the screw back. The price: less than half of your work lifts the load.':'The thread is steeper, so the load turns the screw back when you let go. It needs a brake.'}`},
 goals:[{text:'Build a screw that locks itself and still reaches 40%.',done(s){const f=screwLab.facts(s);return f.locks&&f.eta>=.4}},{text:'Reach an efficiency above 75%.',done(s){return screwLab.facts(s).eta>.75}}],
};

const jamLab={
 title:'A shelf that holds by jamming',hint:'Drag the load. Drag the lower end of the sleeve.',height:()=>340,start:{x:170,h:60},demo:u=>({x:snap(mix(40,250,wave(u)),5),h:60}),
 facts({x,h}){return {limit:2*h,jams:x>2*h+1e-9,N:100*x/h}},geo:W=>{const k=Math.min(.9,(W-90)/260);return {k,x:Math.max(44,(W-300*k)/2),y:70}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),d=f.jams?0:46,q=f.jams?3.5*rad:0,h=s.h*g.k,X=v=>g.x+v*g.k,y=g.y+d;
  let o=rect(g.x-9,12,18,236,MUTED,.3)+rect(g.x-15,y,30,h,BLUE,.3)+line(g.x+14,y+4,X(265),y+4+Math.sin(q)*200,INK,4);const yl=y+4+(s.x/265)*Math.sin(q)*200;o+=arrow(X(s.x),yl,X(s.x),yl+52,WARM,5)+text(X(s.x)+(s.x>200?-8:8),yl+50,'100 N',s.x>200?'end':'start',WARM);
  if(f.jams)o+=arrow(g.x-9-Math.min(60,f.N*.1)+0,y+h-4,g.x-11,y+h-4,BLUE,4)+arrow(g.x+15+Math.min(60,f.N*.1),y+13,g.x+12,y+13,BLUE,4);
  o+=line(X(Math.min(260,f.limit)),g.y-30,X(Math.min(260,f.limit)),236,MUTED,1.4,dash)+text(clamp(X(f.limit),70,W-70),g.y-38,'limit h/(2µ)','middle',MUTED)+text(W-16,240,f.jams?'It holds':'It slides','end',f.jams?BLUE:WARM);
  return o+bar(W,282,'Friction it needs',.25,WARM,'100 N')+bar(W,326,'Friction it can give, 2·µ·N',Math.min(1,.5*f.N/400),BLUE,num(.5*f.N,0)+' N');
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s),d=f.jams?0:46;return [grip('x',g.x+s.x*g.k,g.y+d+4+(f.jams?s.x/265*Math.sin(3.5*rad)*200:0),'Load',num(s.x,0)+' mm'),grip('h',g.x,g.y+d+s.h*g.k,'Length of the sleeve',num(s.h,0)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W),d=this.facts(s).jams?0:46;return id==='x'?{...s,x:clamp(snap((x-g.x)/g.k,5),20,260)}:{...s,h:clamp(snap((y-g.y-d)/g.k,5),40,120)}},
 says(s){const f=this.facts(s);return `The load tilts the sleeve, so it presses at two corners with N = 100 × ${num(s.x,0)}/${num(s.h,0)} = ${num(f.N,0)} N. With µ = 0.25, the limit is ${num(f.limit,0)} mm. ${f.jams?'Beyond it, a heavier load only jams the sleeve more.':'Closer than that, it slides, for every load.'}`},
 goals:[{text:'Let the sleeve slide with the load at 200 mm or more.',done(s){return s.x>=200&&!jamLab.facts(s).jams}},{text:'Jam it with the load closer than 100 mm.',done(s){return s.x<100&&jamLab.facts(s).jams}}],
};

const jumpLab={
 title:'Why a door squeals',hint:'Drag the handle slowly to the right. Then change the spring.',height:()=>390,start:{u:15,k:1},demo:u=>({u:snap(60*u,1),k:1}),
 facts({u,k}){const first=40/k,j=20/k,c=u<first-1e-9?0:1+Math.floor((u-first)/j+1e-9),x=c*j;return {jump:j,count:c,x,F:k*(u-x)}},
 draw(s,W){
  const f=this.facts(s),k=(W-196)/60,bx=28+f.x*k,hx=122+s.u*k,y=96,X=v=>PAD+v/60*(W-2*PAD),Y=v=>262-v*2.1;let o=floor(16,W-16,y)+rect(bx,y-40,44,39,BLUE,.3);const N=12,p=[[bx+44,y-20]];for(let i=0;i<=N;i++)p.push([mix(bx+52,hx-8,i/N),y-20+(i%2?9:-9)*(i&&i<N?1:0)]);p.push([hx,y-20]);
  o+=pathOf(p,WARM,2.4)+text(16,26,f.count?`${f.count} ${f.count===1?'jump':'jumps'}`:'No jump yet','start',BLUE)+text(W-16,26,`Spring ${num(f.F,0)} N`,'end',WARM);
  const pts=[[0,0]];for(let u=40/s.k;u<=60.001;u+=f.jump)pts.push([u,40],[u,20]);const l=pts.at(-1);if(l[0]<60)pts.push([60,l[1]+s.k*(60-l[0])]);
  return o+line(PAD,262,W-PAD,262,MUTED,1.2)+line(PAD,Y(40),W-PAD,Y(40),MUTED,1,dash)+line(PAD,Y(30),W-PAD,Y(30),MUTED,1,dash)+text(PAD-6,Y(40)+2,'40','end',MUTED)+text(PAD-6,Y(30)+7,'30','end',MUTED)+text(PAD,Y(40)-12,'Spring force in N','start',MUTED)+pathOf(pts.map(([a,b])=>[X(a),Y(b)]),WARM,2.2)+glow(X(s.u),Y(f.F),WARM)+text(PAD,280,'Handle 0','start',MUTED)+text(W-PAD,280,'60 mm','end',MUTED)+rail(1,5,W).draw(346,'Stiffness of the spring',num(s.k)+' N/mm','1','5');
 },
 grips(s,W){return [grip('u',122+s.u*(W-196)/60,76,'Handle',num(s.u,0)+' mm'),grip('k',rail(1,5,W).at(s.k),346,'Stiffness',num(s.k)+' N/mm')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap((x-122)*60/(W-196),1),0,60)}:{...s,k:clamp(snap(rail(1,5,W).of(x),.5),1,5)}},
 says(s){const f=this.facts(s);return `At rest, friction holds up to 40 N. In motion it gives only 30 N. The spring grows to 40 N, the block shoots forwards by 2 × (40 − 30)/${num(s.k)} = ${num(f.jump,1)} mm, and the spring falls to 20 N. ${s.k>=4?'A stiff spring makes short, quick jumps.':'Then the next jump is loaded.'}`},
 goals:[{text:'Pull until the block has jumped twice.',done(s){return jumpLab.facts(s).count===2}},{text:'Make each jump 5 mm or shorter.',done(s){return jumpLab.facts(s).jump<=5}}],
};

// Heights of 40 small peaks, fixed, so that each visit shows the same surface.
const PEAK=Array.from({length:40},(_,i)=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v)});
const touchLab={
 title:'Where two faces really touch',hint:'Drag the load. Drag the edge of the block to make its face smaller.',height:()=>370,start:{F:1,w:1},demo:u=>({F:snap(mix(.5,4,wave(u)),.1),w:1}),
 facts({F,w}){const c=20,m=Math.round(20*w)/1,p=PEAK.slice(c-m,c+m),sum=d=>p.reduce((a,h)=>a+Math.max(0,d-(1-h)),0),need=F*.9;let a=0,b=9;for(let i=0;i<40;i++){const d=(a+b)/2;if(sum(d)<need)a=d;else b=d}return {d:a,m,A:F*.5,touch:p.filter(h=>a>1-h).length}},
 draw(s,W){
  const f=this.facts(s),L=Math.min(W-40,440),e=L/40,x0=(W-L)/2,y=196,H=46,top=y-H+f.d*18,bx=x0+(20-f.m)*e,bw=2*f.m*e;let o='';
  const prof=[[x0,y+34]];PEAK.forEach((h,i)=>{const X=x0+(i+.5)*e,Y=y-H+(1-h)*18*1,cut=i>=20-f.m&&i<20+f.m&&Y<top;prof.push([X-e*.5,y]);if(cut){const q=clamp((top-Y)/18,0,1)*e*.4;prof.push([X-q,top],[X+q,top]);o+=line(X-q-1,top,X+q+1,top,WARM,5)}else prof.push([X,Y])});prof.push([x0+L,y],[x0+L,y+34]);
  return rect(bx,top-74,bw,74,BLUE,.22)+area(prof,MUTED,.35,INK)+o+arrow(W/2,top-86-s.F*8,W/2,top-76,WARM,5)+text(W/2+14,top-86,num(s.F)+' kN','start',WARM)+text(x0,y+54,'Peaks drawn far too high','start',MUTED)+bar(W,298,'Face that you see',s.w,BLUE,num(1000*s.w,0)+' mm²')+bar(W,346,'Face that touches',f.A/2,WARM,num(f.A,2)+' mm²');
 },
 grips(s,W){const f=this.facts(s),L=Math.min(W-40,440),top=150+f.d*18;return [grip('F',W/2,top-86-s.F*8,'Load',num(s.F)+' kN'),grip('w',(W-L)/2+(20+f.m)*L/40,top-36,'Size of the face',num(1000*s.w,0)+' mm²')]},
 move(s,id,x,y,W){const L=Math.min(W-40,440),top=150+this.facts(s).d*18;return id==='F'?{...s,F:clamp(snap((top-86-y)/8,.1),.5,4)}:{...s,w:clamp(snap((x-W/2)/(L/2),.1),.3,1)}},
 says(s){const f=this.facts(s);return `The peaks yield until they carry the load: A = F/H = ${num(1000*s.F,0)}/2000 = ${num(f.A,2)} mm². ${s.w<1?'A smaller face has fewer peaks, and each is pressed flatter. The sum stays the same.':'Double the load, and the touching area doubles. So friction doubles too.'}`},
 goals:[{text:'Shrink the face to 300 mm². Watch the area that touches.',done:s=>s.w===.3},{text:'Get 1.5 mm² or more of true contact.',done(s){return touchLab.facts(s).A>=1.5}}],
};

const clutchLab={
 title:'How large should the hole be?',hint:'Drag the inner edge of the ring-shaped lining.',height:W=>420,start:{r:.25},demo:u=>({r:snap(mix(.05,.95,wave(u)),.01)}),
 facts({r}){return {even:2/3*(1-r**3)/(1-r*r),worn:(1+r)/2,most:r*(1-r*r)/(2/(3*Math.sqrt(3)))}},
 draw(s,W){
  const f=this.facts(s),c=[W/2,104],R=86,X=v=>PAD+v*(W-2*PAD),Y=v=>330-v*104;let o='';const N=9;for(let i=0;i<N;i++){const a=mix(s.r,1,i/N),b=mix(s.r,1,(i+1)/N),m=(a+b)/2;o+=`<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(m*R)}" fill="none" stroke="${WARM}" stroke-opacity="${n(.12+.75*Math.min(1,s.r/m))}" stroke-width="${n((b-a)*R+.4)}"/>`}
  o+=ball(...c,R,'none',0)+ball(...c,s.r*R,'var(--paper)',1);const L=(g,col,w,d)=>pathOf(Array.from({length:49},(_,i)=>{const r=i/50;return [X(r),Y(g(clutchLab.facts({r})))]}),col,w,d);
  return o+text(12,24,'Dark: high','start',MUTED)+text(12,44,'pressure','start',MUTED)+line(PAD,330,W-PAD,330,MUTED,1.2)+L(v=>v.even,BLUE,2,dash)+L(v=>v.worn,BLUE,2.4)+L(v=>v.most,WARM,2.8)+glow(X(s.r),Y(f.worn),BLUE)+glow(X(s.r),Y(f.most),WARM)+text(PAD,350,'No hole','start',MUTED)+text(W-PAD,350,'thin ring','end',MUTED)+text(PAD-30,378,'Mean arm of friction, worn in','start',BLUE)+text(W-PAD+30,378,num(f.worn,2)+'·R','end',BLUE)+text(PAD-30,404,'Torque at the allowed pressure','start',WARM)+text(W-PAD+30,404,num(100*f.most,0)+'%','end',WARM);
 },
 grips(s,W){return [grip('r',W/2+s.r*86,104,'Inner radius',num(s.r,2)+'·R')]},
 move(s,id,x,y,W){return {r:clamp(snap((x-W/2)/86,.01),.02,.95)}},
 says(s){const f=this.facts(s);return `A worn-in lining has p·r constant, so its inner edge is pressed hardest. ${s.r<.5?'A small hole leaves the lining overloaded near the middle, so the whole force must stay small.':s.r>.65?'A large hole gives a long arm, but little area is left.':'Near r = R/√3, the allowed pressure gives the most torque.'} New and worn-in arms differ by ${num(100*(f.even/f.worn-1),1)}%.`},
 goals:[{text:'Find the hole that gives the most torque.',done:s=>Math.abs(s.r-.577)<.03},{text:'Make new and worn-in linings differ by less than 1%.',done(s){const f=clutchLab.facts(s);return f.even/f.worn<1.01}}],
};
export const rubLabs={'rub-slope':slopeLab,'rub-wall':wallLab,'rub-cone':coneLab,'rub-slant':slantLab,'rub-band':bandLab,'rub-climb':climbLab,'rub-belt':beltLab,'rub-screw':screwLab,'rub-jam':jamLab,'rub-jump':jumpLab,'rub-touch':touchLab,'rub-clutch':clutchLab};
