// Figures to play with for free-body diagrams: where you cut, what a support can do, and which force appears. Forces in N or kN.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,scaleX,glow,chart,tag,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const ground=(x0,x1,y)=>line(x0,y,x1,y,INK,3)+Array.from({length:Math.floor((x1-x0)/14)},(_,i)=>line(x0+10+i*14,y,x0+2+i*14,y+8,MUTED,1.2)).join('');
export const hinge=(x,y)=>area([[x,y],[x-10,y+17],[x+10,y+17]],MUTED,.3,INK)+line(x-15,y+17,x+15,y+17,INK,2);
export const roller=(x,y)=>ball(x,y+8,8,MUTED,.3)+line(x-15,y+17,x+15,y+17,INK,2);

const CR=[['A',40],['B',60],['C',100]];
const stackLab={
 title:'Cut a stack open',hint:'Drag the cut up or down. Drag the point to pull at the upper crate.',height:()=>330,start:{k:1,P:0},demo:u=>({k:1+Math.min(2,Math.floor(u*3)),P:0}),R:W=>rail(0,40,W),
 facts({k,P}){const w=CR.slice(0,k).reduce((a,c)=>a+c[1],0);return {w,N:w-P}},
 draw(s,W){
  const f=this.facts(s),a=W*.27,b=W*.73,h=52,y0=48;let o=ground(a-50,a+50,y0+3*h);CR.forEach(([m,w],i)=>{o+=rect(a-34,y0+i*h,68,h,i<s.k?BLUE:MUTED,i<s.k?.25:.1)+text(a,y0+i*h+h/2+5,`${m}  ${w} N`,'middle')});
  o+=line(a-60,y0+s.k*h,a+66,y0+s.k*h,WARM,2.6,dash)+text(a,24,'All together','middle',MUTED)+text(b,24,'Free body','middle',MUTED)+rect(b-26,y0+10,52,s.k*30,BLUE,.25);
  const e=y0+10+s.k*30;o+=arrow(b,y0+10+s.k*15,b,e+26+f.w*.12,INK,3)+text(b+8,e+30+f.w*.12,num(f.w,0)+' N','start')+(f.N>.5?arrow(b-16,e+8+f.N*.3+12,b-16,e+3,WARM,3.5):'')+text(b-24,e+26,num(f.N,0)+' N','end',WARM)+(s.P?arrow(b,y0+8,b,y0-8-s.P*.2,BLUE,3)+text(b+10,y0,num(s.P,0)+' N','start',BLUE):'');
  return o+this.R(W).draw(286,'Pull at the upper crate',num(s.P,0)+' N','0','40 N');
 },
 grips(s,W){return [grip('k',W*.27+66,48+s.k*52,'Cut below crate',CR[s.k-1][0]),grip('P',this.R(W).at(s.P),286,'Pull',num(s.P,0)+' N')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round((y-48)/52),1,3)}:{...s,P:clamp(snap(this.R(W).of(x),1),0,40)}},
 says(s){const f=this.facts(s);return `Everything above the cut is your body. Its weight is ${num(f.w,0)} N${s.P?`, and you pull up with ${num(s.P,0)} N`:''}. So ${s.k===3?'the floor':'crate '+CR[s.k][0]} pushes up with ${num(f.N,0)} N.${s.k>1?' The forces between the crates inside do not appear.':''}`},
 goals:[{text:'Find the cut with a push of 100 N, without pulling.',done:s=>s.P===0&&s.k===2},{text:'Take the push between A and B down to zero.',done:s=>s.k===1&&s.P===40}],
};

const holdLab={
 title:'What does each support do?',hint:'Drag the tail of the load to turn it. Drag its point along the beam.',height:()=>330,start:{x:2,fx:40,fy:80},demo:u=>({x:snap(mix(.5,5,wave(u)),.1),fx:40,fy:80}),
 facts({x,fx,fy}){const B=fy*x/4;return {B,Ay:fy-B,Ax:-fx}},
 geo:W=>({x0:70,k:(W-116)/5,y:150}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),X=v=>g.x0+v*g.k,p=X(s.x);let o=hinge(X(0),g.y+7)+roller(X(4),g.y+7)+rect(X(0)-6,g.y-7,5*g.k+12,14,BLUE,.18)+arrow(p-s.fx,g.y-10-s.fy,p,g.y-9,WARM,4)+text(p-s.fx,g.y-22-s.fy,num(Math.hypot(s.fx,s.fy),0)+' N','middle',WARM);
  const up=(x,v,t)=>Math.abs(v)<1?'':v>0?arrow(x,g.y+34+Math.max(16,v*.7),x,g.y+30,BLUE,4):arrow(x,g.y+30,x,g.y+34+Math.max(16,-v*.7),BLUE,4);
  o+=up(X(0),f.Ay)+up(X(4),f.B)+text(X(0)+10,g.y+62,num(f.Ay,0)+' N','start',BLUE)+text(X(4)+10,g.y+62,num(f.B,0)+' N','start',BLUE);
  if(Math.abs(f.Ax)>2)o+=f.Ax>0?arrow(X(0)-16-f.Ax*.4,g.y,X(0)-12,g.y,BLUE,4):arrow(X(0)-12,g.y,X(0)-16+f.Ax*.4,g.y,BLUE,4);
  return o+text(12,g.y-22,num(Math.abs(f.Ax),0)+' N','start',BLUE)+text(X(0),310,'Hinge','middle',MUTED)+text(X(4),310,'Roller','middle',MUTED);
 },
 grips(s,W){const g=this.geo(W),p=g.x0+s.x*g.k;return [grip('t',p-s.fx,g.y-10-s.fy,'Direction of the load',num(s.fx,0)+' N to the side'),grip('x',p,g.y,'Place of the load',num(s.x)+' m')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='x'?{...s,x:clamp(snap((x-g.x0)/g.k,.1),0,5)}:{...s,fx:clamp(snap(g.x0+s.x*g.k-x,10),-60,60),fy:clamp(snap(g.y-10-y,10),0,100)}},
 says(s){const f=this.facts(s);return `The roller only pushes straight up: ${num(f.B,0)} N. The hinge stops both shifts: ${num(Math.abs(f.Ax),0)} N to the side and ${num(Math.abs(f.Ay),0)} N ${f.Ay<-.5?'down. The load now lies beyond the roller, so the hinge must hold the beam down.':'up.'}`},
 goals:[{text:'Turn the load so that the hinge has no force to the side.',done:s=>s.fx===0&&s.fy>0},{text:'Make the hinge pull the beam down.',done(s){return holdLab.facts(s).Ay<-1}}],
};

const pushLab={
 title:'Push two blocks on ice',hint:'Drag the top of a block to change its mass. Drag the arrow to push harder.',height:()=>350,start:{F:40,a:3,b:5},demo:u=>({F:40,a:snap(mix(1,8,wave(u)),.5),b:5}),
 facts({F,a,b}){const g=F/(a+b);return {a:g,C:b*g}},
 geo:W=>({m:W/2+16,y:140,w:64}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),H=m=>18+m*9,ha=H(s.a),hb=H(s.b),y2=292,q=34;let o=ground(14,W-14,g.y)+rect(g.m-g.w,g.y-ha,g.w,ha,BLUE,.22)+rect(g.m,g.y-hb,g.w,hb,WARM,.2)+text(g.m-g.w/2,g.y-6,num(s.a)+' kg','middle')+text(g.m+g.w/2,g.y-6,num(s.b)+' kg','middle')+arrow(g.m-g.w-10-s.F,g.y-14,g.m-g.w-2,g.y-14,WARM,4)+text(g.m-g.w-10-s.F,g.y-30,num(s.F,0)+' N','start',WARM);
  const ca=Math.min(ha,60),cb=Math.min(hb,60),C=16+f.C*.3;o+=text(14,190,'Cut between them:','start',MUTED)+rect(g.m-g.w-q,y2-ca,g.w,ca,BLUE,.22)+rect(g.m+q+16,y2-cb,g.w,cb,WARM,.2);
  return o+arrow(g.m-g.w-q-8-s.F*.75,y2-13,g.m-g.w-q-2,y2-13,WARM,3)+arrow(g.m-q+C,y2-13,g.m-q+2,y2-13,INK,3)+arrow(g.m+q+14-C,y2-31,g.m+q+14,y2-31,INK,3)+text(g.m+8,y2+24,`Both push with ${num(f.C)} N`,'middle')+text(W-14,190,`a = ${num(f.a,2)} m/s²`,'end',BLUE);
 },
 grips(s,W){const g=this.geo(W);return [grip('F',g.m-g.w-10-s.F,g.y-14,'Push',num(s.F,0)+' N'),grip('a',g.m-g.w/2,g.y-18-s.a*9,'Mass of the first block',num(s.a)+' kg'),grip('b',g.m+g.w/2,g.y-18-s.b*9,'Mass of the second block',num(s.b)+' kg')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='F'?{...s,F:clamp(snap(g.m-g.w-10-x,2),10,70)}:{...s,[id]:clamp(snap((g.y-18-y)/9,.5),1,10)}},
 says(s){const f=this.facts(s);return `Both together: a = ${num(s.F,0)}/${num(s.a+s.b)} = ${num(f.a,2)} m/s². Only the first block pushes the second one: ${num(s.b)} × ${num(f.a,2)} = ${num(f.C)} N. The first block keeps ${num(s.F-f.C)} N for itself.`},
 goals:[{text:'Pass on exactly half of your push.',done:s=>s.a===s.b},{text:'Pass on more than 80% of your push.',done(s){return pushLab.facts(s).C/s.F>.8}}],
};

const pullLab={
 title:'A rope over a pulley',hint:'Drag the free end of the rope around the pulley.',height:()=>330,start:{q:90},demo:u=>({q:snap(mix(0,160,wave(u)),1)}),
 facts:({q})=>({F:200*Math.cos(q*rad/2)}),
 draw(s,W){
  const f=this.facts(s),R=30,c=[W/2+20,128],a=s.q*rad,d=[-Math.sin(a),Math.cos(a)],p=[c[0]-d[1]*R,c[1]+d[0]*R],e=[p[0]+d[0]*82,p[1]+d[1]*82],b=[c[0]+d[0]*0,c[1]],arc=[];for(let i=0;i<=30;i++){const t=(180-s.q)*rad*i/30;arc.push([c[0]+R*Math.cos(t),c[1]-R*Math.sin(t)])}
  const v=[100*d[0],100+100*d[1]],k=.8;return line(c[0]+R,c[1],c[0]+R,c[1]+90,INK,2.4)+rect(c[0]+R-15,c[1]+90,30,26,MUTED,.3)+text(c[0]+R+22,c[1]+108,'100 N','start',MUTED)+pathOf(arc,INK,2.4)+line(...p,...e,INK,2.4)+ball(...c,R-3,MUTED,.14)+text(e[0]+(d[0]<-.3?-2:-12),e[1]+(d[1]>.5?22:d[1]<-.5?-14:-16),'100 N','middle',MUTED)
   +arrow(...c,c[0],c[1]+100*k,BLUE,2.4)+arrow(...c,c[0]+100*k*d[0],c[1]+100*k*d[1],BLUE,2.4)+(f.F>12?arrow(...c,c[0]+k*v[0],c[1]+k*v[1],WARM,5):'')+bar(W,304,'Force of the rope on the pulley',f.F/200,WARM,num(f.F,0)+' N');
 },
 grips(s,W){const a=s.q*rad,d=[-Math.sin(a),Math.cos(a)];return [grip('q',W/2+20-d[1]*30+d[0]*82,128+d[0]*30+d[1]*82,'Angle between both parts of the rope',num(s.q,0)+'°')]},
 move(s,id,x,y,W){let q=Math.atan2(W/2+20-x,y-128)/rad;const r=Math.hypot(W/2+20-x,y-128);q-=Math.asin(clamp(30/Math.max(r,31),0,1))/rad;if(q<-90)q=160;return {q:clamp(snap(q,1),0,160)}},
 says(s){const f=this.facts(s);return `Cut the rope on both sides: each part pulls with 100 N along its own line. With ${num(s.q,0)}° between them, they add up to ${num(f.F,0)} N along the line in the middle. The axle must hold this.`},
 goals:[{text:'Load the axle as much as possible.',done:s=>s.q===0},{text:'Find the angle at which the axle carries 100 N.',done:s=>s.q===120}],
};

const spreadLab={
 title:'Replace a spread load by one force',hint:'Drag the two upper corners of the load.',height:()=>340,start:{a:1,b:4},demo:u=>({a:snap(6*wave(u),.5),b:snap(6*wave(u+.35),.5)}),
 facts({a,b}){const R=3*(a+b);return {R,x:R?2*(a+2*b)/(a+b):3,A:2*a+b,B:a+2*b}},
 draw(s,W){
  const f=this.facts(s),[X]=scaleX(6,W),y=166,k=17,h=v=>s.a+(s.b-s.a)*v/6;let o=area([[X(0),y-8],[X(0),y-8-s.a*k],[X(6),y-8-s.b*k],[X(6),y-8]],BLUE,.16,BLUE);for(let i=0;i<=8;i++){const v=i*.75;if(h(v)>.5)o+=arrow(X(v),y-8-h(v)*k,X(v),y-10,BLUE,1.8)}
  o+=rect(X(0),y-7,X(6)-X(0),14,MUTED,.2)+hinge(X(0),y+7)+roller(X(6),y+7);if(f.R)o+=arrow(X(f.x),22,X(f.x),y-10,WARM,5)+tag(X(f.x),30,num(f.R)+' kN',WARM,W)+line(X(0),y+52,X(f.x),y+52,WARM,1.5)+line(X(f.x),y+10,X(f.x),y+58,WARM,1.2,dash)+text(X(f.x/2),y+46,num(f.x,2)+' m','middle',WARM);
  return o+bar(W,262,'Left support',f.A/18,BLUE,num(f.A)+' kN')+bar(W,312,'Right support',f.B/18,BLUE,num(f.B)+' kN');
 },
 grips(s,W){const [X]=scaleX(6,W);return [grip('a',X(0),158-s.a*17,'Load at the left',num(s.a)+' kN/m'),grip('b',X(6),158-s.b*17,'Load at the right',num(s.b)+' kN/m')]},
 move(s,id,x,y){return {...s,[id]:clamp(snap((158-y)/17,.5),0,6)}},
 says(s){const f=this.facts(s);return f.R?`The area of the load is its size: (${num(s.a)} + ${num(s.b)})/2 × 6 m = ${num(f.R)} kN. It acts at the centroid of the area, ${num(f.x,2)} m from the left. The supports cannot tell the difference.`:'No load, no reactions.'},
 goals:[{text:'Move the single force to 4 m from the left.',done:s=>s.a===0&&s.b>0},{text:'Let the left support carry 10 kN and the right one 8 kN.',done:s=>s.a===4&&s.b===2}],
};

const meetLab={
 title:'Three forces meet at one point',hint:'Drag the load along the beam. Drag the upper end of the rope.',height:()=>380,start:{x:2,h:3},demo:u=>({x:snap(mix(.4,4,wave(u)),.1),h:3}),
 facts({x,h}){const Ax=100*x/h,Ay=100*(1-x/4);return {Ax,Ay,A:Math.hypot(Ax,Ay),T:Math.hypot(Ax,100*x/4),a:Math.atan2(Ay,Ax)/rad}},
 geo:W=>({x0:44,k:Math.min(62,(W-84)/4),y:262}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),P=(x,y)=>[g.x0+x*g.k,g.y-y*g.k],c=s.h*(4-s.x)/4,L=(p,q,col)=>line(...p,...q,col,1.4,dash);let o=line(g.x0,14,g.x0,g.y+40,INK,4)+rect(g.x0,g.y-6,4*g.k,12,BLUE,.2)+line(...P(4,0),...P(0,s.h),INK,2.4)+arrow(P(s.x,0)[0],g.y+4,P(s.x,0)[0],g.y+62,WARM,4)+text(P(s.x,0)[0]+8,g.y+60,'100 N','start',WARM);
  o+=L(P(s.x,0),P(s.x,Math.max(c,0)+.5),WARM)+L(P(0,0),P(s.x,c),BLUE)+glow(...P(s.x,c),INK);const q=Math.min(1.1,.35+f.A/150)*g.k,t=Math.min(1.1,.35+f.T/150)*g.k,H=Math.hypot(4,s.h);o+=arrow(...P(0,0),g.x0+q*Math.cos(f.a*rad),g.y-q*Math.sin(f.a*rad),BLUE,4.5)+arrow(...P(4,0),P(4,0)[0]-t*4/H,g.y-t*s.h/H,BLUE,4.5);
  return o+text(PAD-30,360,`Hinge ${num(f.A,0)} N`,'start',BLUE)+text(W-PAD+30,360,`Rope ${num(f.T,0)} N`,'end',BLUE);
 },
 grips(s,W){const g=this.geo(W);return [grip('x',g.x0+s.x*g.k,g.y,'Place of the load',num(s.x)+' m'),grip('h',g.x0,g.y-s.h*g.k,'Height of the rope at the wall',num(s.h)+' m')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='x'?{...s,x:clamp(snap((x-g.x0)/g.k,.1),.2,4)}:{...s,h:clamp(snap((g.y-y)/g.k,.1),.8,3.8)}},
 says(s){const f=this.facts(s);return `You know the lines of the load and of the rope. They cross at the black point. The third force must go through it too, or it would turn the beam. So the hinge pushes at ${num(f.a,0)}° to the level line, with ${num(f.A,0)} N.`},
 goals:[{text:'Make the hinge push exactly level.',done:s=>s.x===4},{text:'Make the hinge push at 45°.',done(s){return Math.abs(meetLab.facts(s).a-45)<1}}],
};

const stepLab={
 title:'Pull a roller over a step',hint:'Drag the tip of the arrow in any direction. Drag the step to change its height.',height:()=>370,start:{h:20,fx:200,fy:0},demo:u=>({h:20,fx:snap(560*wave(u),5),fy:0}),
 facts({h,fx,fy}){const v=50-h,s=Math.sqrt(2500-v*v),M=(fx*v+fy*s)/100,need=400*s/100,F=Math.hypot(fx,fy);return {v,s,M,need,F,N:Math.max(0,(need-M)*100/s),up:M>=need-1e-6}},
 geo:W=>({x:W*.36,y:236,k:1.7}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),R=50*g.k,c=[g.x,g.y-R],e=[g.x+f.s*g.k,g.y-s.h*g.k];let o=ground(10,e[0],g.y)+area([[e[0],e[1]],[W-10,e[1]],[W-10,g.y+8],[e[0],g.y+8]],MUTED,.22,INK)+ball(...c,R,BLUE,.14)+arrow(...c,c[0],c[1]+64,INK,3)+text(c[0]-8,c[1]+58,'400 N','end')+line(...c,...e,MUTED,1.3,dash)+glow(...e,f.up?WARM:INK);
  if(f.F>8)o+=arrow(...c,c[0]+s.fx*.24,c[1]-s.fy*.24,WARM,4.5);if(f.N>1)o+=arrow(c[0],g.y+16+f.N*.09+12,c[0],g.y+5,BLUE,4);
  return o+bar(W,304,'Turning effect of your pull at the edge',f.M/f.need/1.25,f.up?WARM:BLUE,num(f.M/f.need*100,0)+' %')+line(PAD-30+(W-2*PAD+60)/1.25,296,PAD-30+(W-2*PAD+60)/1.25,312,INK,2.4)+text(W/2,346,f.up?'It lifts off the floor':`The floor still pushes with ${num(f.N,0)} N`,'middle',f.up?WARM:MUTED);
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s),c=[g.x,g.y-50*g.k];return [grip('F',c[0]+s.fx*.24,c[1]-s.fy*.24,'Pull',num(f.F,0)+' N'),grip('h',Math.min(W-16,g.x+f.s*g.k+26),g.y-s.h*g.k,'Height of the step',num(s.h)+' cm')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='h'?{...s,h:clamp(snap((g.y-y)/g.k,1),4,34)}:{...s,fx:clamp(snap((x-g.x)/.24,5),0,700),fy:clamp(snap((g.y-50*g.k-y)/.24,5),0,360)}},
 says(s){const f=this.facts(s);return `Your pull is ${num(f.F,0)} N. Take moments about the edge, because the force of the edge is unknown. The weight has the arm ${num(f.s,0)} cm. ${f.up?'Your pull wins: the floor force is zero.':'The weight still wins.'} A pull at a right angle to the dashed line needs only ${num(400*f.s/50,0)} N.`},
 goals:[{text:'Lift it over 20 cm with a level pull below 550 N.',done(s){const f=stepLab.facts(s);return s.h===20&&s.fy===0&&f.up&&f.F<550}},{text:'Lift it over the same step with less than 350 N.',done(s){const f=stepLab.facts(s);return s.h===20&&f.up&&f.F<350}}],
};

const ballsLab={
 title:'Two balls in a channel',hint:'Drag the right wall to make the channel wider.',height:()=>400,start:{w:32},demo:u=>({w:snap(mix(22,38,wave(u)),.1)}),
 facts({w}){const x=w-20,y=Math.sqrt(400-x*x);return {x,y,H:100*x/y,C:2000/y}},
 draw(s,W){
  const f=this.facts(s),k=5,x0=W/2-90,y=238,A=[x0+50,y-50],B=[x0+(s.w-10)*k,y-50-f.y*k],x1=x0+s.w*k,a=v=>14+Math.min(v,260)*.16;
  return line(x0,24,x0,y,INK,4)+line(x0,y,x1,y,INK,4)+line(x1,24,x1,y,INK,4)+ball(...A,50,BLUE,.18)+ball(...B,50,WARM,.18)+line(...A,...B,MUTED,1.3,dash)+arrow(B[0],B[1],B[0],B[1]+36,INK,3)+arrow(x1+a(f.H),B[1],x1+3,B[1],WARM,4)+arrow(x0-a(f.H),A[1],x0-3,A[1],WARM,4)+arrow(x0+50,y+34,x0+50,y+4,BLUE,4)+text(x0+60,y+30,'200 N','start',BLUE)
   +bar(W,322,'Each wall pushes',f.H/300,WARM,num(f.H,0)+' N')+bar(W,372,'The balls push each other',f.C/300,INK,num(f.C,0)+' N');
 },
 grips(s,W){return [grip('w',W/2-90+s.w*5,40,'Width of the channel',num(s.w)+' cm')]},
 move(s,id,x,y,W){return {w:clamp(snap((x-W/2+90)/5,.1),20,38.5)}},
 says(s){const f=this.facts(s);return `Radius 10 cm, weight 100 N each. Take the upper ball alone: its three forces meet at its centre. The dashed line leans by ${num(Math.atan2(f.x,f.y)/rad,0)}° from the upright. Its push carries 100 N, so it is ${num(f.C,0)} N, and the wall needs ${num(f.H,0)} N. The floor always carries 200 N.`},
 goals:[{text:'Make each wall push with 100 N.',done(s){return Math.abs(ballsLab.facts(s).H-100)<1.2}},{text:'Let the balls push each other with twice the weight of one ball.',done(s){return Math.abs(ballsLab.facts(s).C-200)<2}}],
};

const twoLab={
 title:'Two masses on one rope',hint:'Drag the points to change the masses.',height:()=>430,start:{a:5,b:3},demo:u=>({a:snap(mix(1,8,wave(u)),.5),b:3}),R:W=>rail(1,8,W),
 facts({a,b}){return {T:20*a*b/(a+b),a:10*(a-b)/(a+b)}},
 draw(s,W){
  const f=this.facts(s),c=W/2,y=60,q=clamp(f.a*5,-36,36),box=(x,yy,m,v)=>{const h=16+m*4.5;return line(x,y,x,yy,INK,2.4)+rect(x-22,yy,44,h,x<c?BLUE:WARM,.22)+text(x,yy+h/2+5,num(m),'middle')+arrow(x+(x<c?-34:34),yy+4,x+(x<c?-34:34),yy+4-f.T*.4-6,BLUE,3)+arrow(x+(x<c?-34:34),yy+10,x+(x<c?-34:34),yy+16+m*10*.4,INK,3)};
  return line(c-60,14,c+60,14,INK,4)+line(c,14,c,y,INK,2.4)+ball(c,y,30,MUTED,.16)+box(c-30,140+q,s.a)+box(c+30,140-q,s.b)+text(14,30,`2T = ${num(2*f.T)} N`,'start',MUTED)+text(W-14,y,`a = ${num(Math.abs(f.a),2)} m/s²`,'end',BLUE)+this.R(W).draw(286,'Left mass',num(s.a)+' kg','','')+this.R(W).draw(342,'Right mass',num(s.b)+' kg','','')+bar(W,408,'Pull in the rope',f.T/80,BLUE,num(f.T)+' N');
 },
 grips(s,W){return [grip('a',this.R(W).at(s.a),286,'Left mass',num(s.a)+' kg'),grip('b',this.R(W).at(s.b),342,'Right mass',num(s.b)+' kg')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(this.R(W).of(x),.5),1,8)}},
 says(s){const f=this.facts(s);return s.a===s.b?`Both weigh the same. Nothing speeds up, and the rope pulls with ${num(f.T)} N, the weight of one mass.`:`The pull of ${num(f.T)} N lies between the two weights, ${num(s.a*10)} N and ${num(s.b*10)} N. The ceiling holds 2T = ${num(2*f.T)} N, less than both weights together, because the common centre speeds up downwards.`},
 goals:[{text:'Get a pull of 30 N with two different masses.',done(s){return s.a!==s.b&&Math.abs(twoLab.facts(s).T-30)<.05}},{text:'Let the heavy one fall with more than 7 m/s².',done(s){return Math.abs(twoLab.facts(s).a)>7}}],
};

const flatLab={
 title:'Pull a rope straight',hint:'Drag the lamp up to make the rope flatter.',height:()=>310,start:{s:3},demo:u=>({s:snap(mix(5.5,.3,wave(u)),.05)}),
 facts:({s})=>({T:100*Math.hypot(10,s)/s}),K:W=>Math.min(21,(W-70)/20),
 draw(s,W){
  const f=this.facts(s),k=this.K(W),c=W/2,y=40,p=[c,y+s.s*k],u=[10/Math.hypot(10,s.s),s.s/Math.hypot(10,s.s)],a=Math.min(20+f.T*.07,k*9);
  return [-1,1].map(q=>line(c+q*10*k,14,c+q*10*k,y+60,INK,4)+line(c+q*10*k,y,...p,INK,2.2)+arrow(...p,p[0]+q*u[0]*a,p[1]-u[1]*a,BLUE,4.5)).join('')+line(c-10*k,y,c+10*k,y,MUTED,1.1,dash)+arrow(p[0],p[1]+4,p[0],p[1]+50,WARM,4)+text(c+10,p[1]+48,'200 N','start',WARM)+text(c-10*k+8,y+90,`Sag ${num(s.s,2)} m of 20 m`,'start',MUTED)+bar(W,274,'Pull in the rope',f.T/5000,BLUE,num(f.T,0)+' N');
 },
 grips(s,W){return [grip('s',W/2,40+s.s*this.K(W),'Sag',num(s.s,2)+' m')]},
 move(s,id,x,y,W){return {s:clamp(snap((y-40)/this.K(W),.05),.1,6)}},
 says(s){const f=this.facts(s);return `Only the upright parts of the two pulls carry the lamp, 100 N on each side. The pull must be ${num(f.T/200,1)} times the load. Half of the sag would double it, so nobody can pull the rope straight.`},
 goals:[{text:'Find the sag at which the rope pulls with the weight of the lamp.',done(s){return Math.abs(flatLab.facts(s).T-200)<2}},{text:'Reach 2000 N.',done(s){return Math.abs(flatLab.facts(s).T-2000)<30}}],
};

const thirdLab={
 title:'One support too many',hint:'Drag the middle support up or down.',height:()=>418,start:{d:0},demo:u=>({d:snap(25+45*Math.sin(2*PI*u),1)}),
 facts({d}){const B=Math.max(0,50-d),A=(80-B)/2;return {B,A,MB:4*A-80,Mm:A*A/20}},
 draw(s,W){
  const f=this.facts(s),[X]=scaleX(8,W),y=80,EI=10667,sag=x=>{const z=Math.min(x,8-x);return 1e3*(10*x*(512-16*x*x+x**3)/(24*EI)-f.B*z*(192-4*z*z)/(48*EI))},k=.62,p=Array.from({length:41},(_,i)=>[X(i/5),y+sag(i/5)*k]),M=chart(Array.from({length:41},(_,i)=>{const x=i/5,z=Math.min(x,8-x);return [x,f.A*z-5*z*z]}),X,W,250,46,80,WARM,'M','Bending moment in kN·m',{gap:32,fill:.16});
  let o='';for(let i=0;i<=12;i++){const x=i*8/12;o+=arrow(X(x),y+sag(x)*k-34,X(x),y+sag(x)*k-7,MUTED,1.6)}o+=pathOf(p,BLUE,7)+hinge(X(0),y+4)+roller(X(8),y+4)+roller(X(4),y+4+s.d*k)+(f.B<=0?text(X(4)+22,y+18+s.d*k,'no contact','start',WARM):'');
  return o+M.svg+tag(X(4),M.Y(f.MB)+(f.MB<0?22:-10),num(f.MB,0),WARM,W)+bar(W,350,'Middle support',f.B/80,BLUE,num(f.B,0)+' kN')+bar(W,398,'Each outer support',f.A/80,BLUE,num(f.A,0)+' kN');
 },
 grips(s,W){return [grip('d',scaleX(8,W)[0](4),92+s.d*.62,'The middle support sinks by',num(s.d,0)+' mm')]},
 move(s,id,x,y){return {d:clamp(snap((y-92)/.62,1),-20,70)}},
 says(s){const f=this.facts(s);return `Each reaction changes with the height of the support, although the load of 10 kN/m stays the same. Balance only says: all three together carry 80 kN. The stiffness of the beam decides the rest. ${f.B<=0?'The middle support has sunk so far that it helps no more.':`Here, the middle one carries ${num(f.B,0)} kN.`}`},
 goals:[{text:'Let all three supports carry the same.',done(s){const f=thirdLab.facts(s);return Math.abs(f.A-f.B)<1}},{text:'Bring the moment over the middle support to zero.',done:s=>s.d===10}],
};
export const freeLabs={'free-stack':stackLab,'free-hold':holdLab,'free-push':pushLab,'free-pulley':pullLab,'free-spread':spreadLab,'free-meet':meetLab,'free-step':stepLab,'free-balls':ballsLab,'free-two':twoLab,'free-flat':flatLab,'free-third':thirdLab};
