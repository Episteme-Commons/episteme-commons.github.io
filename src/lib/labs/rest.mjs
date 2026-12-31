// Figures to play with for balance: points, beams, trusses, frames and stability.
import {pen} from '../pen.mjs';
import {solveTruss} from '../truss.mjs';
import {PAD,clamp,snap,mix,num,glow,tag,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {hinge,roller} from './free.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const floor=(x0,x1,y)=>line(x0,y,x1,y,INK,3)+Array.from({length:Math.floor((x1-x0)/14)},(_,i)=>line(x0+10+i*14,y,x0+2+i*14,y+8,MUTED,1.2)).join('');

const ringLab={
 title:'Hold a ring at rest',hint:'Drag the tips of the two blue ropes. The copper rope answers.',height:()=>290,start:{ax:60,ay:30,bx:-50,by:50},demo:u=>({ax:snap(70*Math.cos(2*PI*u),10),ay:snap(70*Math.sin(2*PI*u),10),bx:-50,by:50}),
 facts(s){const x=-(s.ax+s.bx),y=-(s.ay+s.by);return {x,y,F:Math.hypot(x,y)}},
 draw(s,W){
  const f=this.facts(s),c=[W*.29,130],k=.8,h=.5,to=(p,x,y,m)=>[p[0]+x*m,p[1]-y*m],a=to(c,s.ax,s.ay,k),b=to(c,s.bx,s.by,k),t=[W*.72+(f.x>0?-1:1)*Math.min(30,Math.abs(f.x)*h/2),130-f.y*h/2],q=to(t,s.ax,s.ay,h),r=to(q,s.bx,s.by,h),big=(p,e,col,w)=>Math.hypot(p[0]-e[0],p[1]-e[1])>7?arrow(...p,...e,col,w):'';
  return text(c[0],24,'The ring','middle',MUTED)+text(W*.72,24,'Tip to tail','middle',MUTED)+big(c,a,BLUE,3.5)+big(c,b,BLUE,3.5)+big(c,to(c,f.x,f.y,k*.8),WARM,4.5)+ball(...c,9,MUTED,.5)+big(t,q,BLUE,3)+big(q,r,BLUE,3)+big(r,t,WARM,4)+text(PAD-30,276,`Third rope: ${num(f.F,0)} N`,'start',WARM)+text(W-PAD+30,276,'Blue: '+[[s.ax,s.ay],[s.bx,s.by]].map(v=>num(Math.hypot(...v),0)).join(' and ')+' N','end',BLUE);
 },
 grips(s,W){return ['a','b'].map((m,i)=>grip(m,W*.29+s[m+'x']*.8,130-s[m+'y']*.8,`Rope ${i+1}`,`${num(Math.hypot(s[m+'x'],s[m+'y']),0)} N`))},
 move(s,id,x,y,W){return {...s,[id+'x']:clamp(snap((x-W*.29)/.8,10),-90,90),[id+'y']:clamp(snap((130-y)/.8,10),-90,90)}},
 says(s){const f=this.facts(s);return `To the side: ${num(s.ax,0)} ${s.bx<0?'−':'+'} ${num(Math.abs(s.bx),0)} = ${num(s.ax+s.bx,0)} N. Upwards: ${num(s.ay,0)} ${s.by<0?'−':'+'} ${num(Math.abs(s.by),0)} = ${num(s.ay+s.by,0)} N. The third rope must cancel both. ${f.F<1?'Here nothing is left to cancel.':'On the right, the three arrows close to a triangle.'}`},
 goals:[{text:'Pull so that the third rope has nothing to do.',done(s){return ringLab.facts(s).F<1&&Math.hypot(s.ax,s.ay)>9}},{text:'Let the third rope pull straight down with 100 N.',done(s){const f=ringLab.facts(s);return f.x===0&&f.y===-100}}],
};

const seesawLab={
 title:'Balance a seesaw',hint:'Drag both boxes along the board. Drag the top of the right box to change its weight.',height:()=>300,start:{a:1,b:3,w:300},demo:u=>({a:snap(mix(.6,2.6,wave(u)),.1),b:3,w:300}),
 facts({a,b,w}){return {A:600*a,B:w*b,q:clamp((w*b-600*a)/90,-9,9)}},geo:W=>({c:W/2,k:Math.min(70,(W-70)/6),y:170}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),q=f.q*rad,at=(d,h=0)=>[g.c+d*g.k*Math.cos(q)+h*Math.sin(q),g.y+d*g.k*Math.sin(q)-h*Math.cos(q)],box=(d,w,c)=>{const h=w*.09;return area([at(d-17/g.k,5),at(d-17/g.k,5+h),at(d+17/g.k,5+h),at(d+17/g.k,5)],c,.28,INK)};
  return floor(20,W-20,g.y+44)+area([[g.c,g.y+4],[g.c-18,g.y+44],[g.c+18,g.y+44]],MUTED,.3,INK)+area([at(-3.2,-5),at(-3.2,5),at(3.2,5),at(3.2,-5)],MUTED,.35,INK)+box(-s.a,600,BLUE)+box(s.b,s.w,WARM)+text(at(-s.a)[0],at(-s.a,72)[1],'600 N','middle',BLUE)+text(at(s.b)[0],at(s.b,18+s.w*.09)[1],num(s.w,0)+' N','middle',WARM)+text(PAD-30,264,`600 × ${num(s.a)} = ${num(f.A,0)} N·m`,'start',BLUE)+text(W-PAD+30,264,`${num(s.w,0)} × ${num(s.b)} = ${num(f.B,0)} N·m`,'end',WARM);
 },
 grips(s,W){const g=this.geo(W),q=this.facts(s).q*rad,at=(d,h=0)=>[g.c+d*g.k*Math.cos(q)+h*Math.sin(q),g.y+d*g.k*Math.sin(q)-h*Math.cos(q)];return [grip('a',...at(-s.a,24),'Left box',num(s.a)+' m'),grip('b',...at(s.b),'Right box',num(s.b)+' m'),grip('w',...at(s.b,5+s.w*.09),'Weight on the right',num(s.w,0)+' N')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='a'?{...s,a:clamp(snap((g.c-x)/g.k,.1),.4,3)}:id==='b'?{...s,b:clamp(snap((x-g.c)/g.k,.1),.4,3)}:{...s,w:clamp(snap((g.y+s.b*g.k*Math.sin(this.facts(s).q*rad)-5-y)/.09,50),100,900)}},
 says(s){const f=this.facts(s);return Math.abs(f.A-f.B)<1?'Both moments are equal, so the board rests. The pivot carries both weights.':`The ${f.A>f.B?'left':'right'} side turns the board: its moment is larger by ${num(Math.abs(f.A-f.B),0)} N·m. Weight and distance count equally.`},
 goals:[{text:'Balance 300 N against 600 N.',done(s){return s.w===300&&Math.abs(seesawLab.facts(s).q)<.01}},{text:'Balance it with the right box at 1.5 m.',done(s){return s.b===1.5&&Math.abs(seesawLab.facts(s).q)<.01}}],
};

const tipLab={
 title:'Will it tip or slide?',hint:'Drag the arrow up or down. Drag its tail to push harder.',height:()=>390,start:{h:1.2,F:60},demo:u=>({h:1.2,F:snap(160*wave(u),5)}),
 facts({h,F}){const slide=160,tip=120/h;return {slide,tip,s:F>=slide&&slide<=tip,t:F>=tip-1e-9&&tip<slide,x:Math.min(.3,F*h/400)}},geo:W=>({x:W/2+10,y:230,k:95}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),b=.3*g.k,H=2*g.k,q=f.t?9*rad:0,e=[g.x+b,g.y],dx=f.s?16:0,R=([x,y])=>[e[0]+(x-e[0])*Math.cos(q)-(y-e[1])*Math.sin(q)+dx,e[1]+(x-e[0])*Math.sin(q)+(y-e[1])*Math.cos(q)],P=[g.x-b,g.y-s.h*g.k];
  let o=floor(20,W-20,g.y)+area([[g.x-b,g.y],[g.x-b,g.y-H],[g.x+b,g.y-H],[g.x+b,g.y]].map(R),BLUE,.18,INK);const m=R([g.x,g.y-H/2]);o+=arrow(...m,m[0],m[1]+52,INK,3)+text(m[0]-6,m[1]+30,'400','end');
  if(s.F>4)o+=arrow(P[0]-12-s.F*.4,P[1],P[0]-3,P[1],WARM,4);o+=text(P[0]-14-s.F*.4,P[1]-12,num(s.F,0)+' N','middle',WARM);const u=f.t?e[0]:g.x+f.x*g.k+dx;o+=arrow(u,g.y+44,u,g.y+6,BLUE,4)+text(u+10,g.y+44,'Floor','start',BLUE);
  const X=v=>PAD-30+(W-2*PAD+60)*v/300;return o+text(PAD-30,308,'Your push','start',MUTED)+text(W-PAD+30,308,f.t?'It tips':f.s?'It slides':'It stands','end',f.t||f.s?WARM:MUTED)+line(X(0),326,X(300),326,'var(--line)',9)+line(X(0),326,X(s.F),326,WARM,9)+line(X(160),316,X(160),340,INK,2.2)+line(X(Math.min(300,f.tip)),312,X(Math.min(300,f.tip)),350,BLUE,2.2)+text(X(160)+6,354,'slides','start',INK)+text(X(Math.min(300,f.tip))+(f.tip>190?-4:6),370,'tips','end',BLUE);
 },
 grips(s,W){const g=this.geo(W);return [grip('F',g.x-.3*g.k-12-s.F*.4,g.y-s.h*g.k,'Push',`${num(s.F,0)} N at ${num(s.h)} m`)]},
 move(s,id,x,y,W){const g=this.geo(W);return {h:clamp(snap((g.y-y)/g.k,.1),.1,2),F:clamp(snap((g.x-.3*g.k-12-x)/.4,5),0,250)}},
 says(s){const f=this.facts(s);return `The cupboard is 0.6 m wide, and µ = 0.4. It slides at 0.4 × 400 = 160 N. It tips when F·h = 400 × 0.3, here at ${num(f.tip,0)} N. ${f.t?'The floor now pushes only at the edge.':f.s?'Sliding comes first at this height.':'The floor force moves towards the edge as you push harder.'}`},
 goals:[{text:'Slide it without tipping.',done(s){return tipLab.facts(s).s}},{text:'Tip it with less than 80 N.',done(s){return s.F<80&&tipLab.facts(s).t}}],
};

const lampLab={
 title:'Two ropes share a lamp',hint:'Drag the two hooks along the ceiling.',height:()=>330,start:{a:40,b:60},demo:u=>({a:snap(mix(32,88,wave(u)),1),b:60}),
 facts({a,b}){const S=Math.sin((a+b)*rad);return {A:200*Math.cos(b*rad)/S,B:200*Math.cos(a*rad)/S}},H:78,
 draw(s,W){
  const f=this.facts(s),k=[W/2,34+this.H],p=[k[0]-this.H/Math.tan(s.a*rad),34],q=[k[0]+this.H/Math.tan(s.b*rad),34],L=.24,dir=(a,d,F)=>[k[0]+d*Math.cos(a*rad)*(8+F*L),k[1]-Math.sin(a*rad)*(8+F*L)];
  return line(10,34,W-10,34,INK,4)+line(...p,...k,INK,2)+line(...q,...k,INK,2)+(f.A>2?arrow(...k,...dir(s.a,-1,f.A),BLUE,4.5):'')+(f.B>2?arrow(...k,...dir(s.b,1,f.B),BLUE,4.5):'')+arrow(...k,k[0],k[1]+58,WARM,4)+text(k[0]+10,k[1]+56,'200 N','start',WARM)+text(p[0]+(s.a>60?-34:26),54,num(s.a,0)+'°','middle',MUTED)+text(q[0]+(s.b>60?34:-26),54,num(s.b,0)+'°','middle',MUTED)+bar(W,240,'Left rope',f.A/250,BLUE,num(f.A,0)+' N')+bar(W,292,'Right rope',f.B/250,BLUE,num(f.B,0)+' N');
 },
 grips(s,W){return [grip('a',W/2-this.H/Math.tan(s.a*rad),34,'Slope of the left rope',num(s.a,0)+'°'),grip('b',W/2+this.H/Math.tan(s.b*rad),34,'Slope of the right rope',num(s.b,0)+'°')]},
 move(s,id,x,y,W){const d=id==='a'?W/2-x:x-W/2;let v=clamp(snap(Math.atan2(this.H,Math.max(d,0))/rad,1),30,90);const o=id==='a'?s.b:s.a;if(v===90&&o===90)v=89;return {...s,[id]:v}},
 says(s){const f=this.facts(s);return `Sideways, both pulls cancel. Upwards, they carry 200 N together. ${s.a===s.b?`Both slope equally, so each pulls with ${num(f.A,0)} N.`:`The steeper rope carries more: ${num(Math.max(f.A,f.B),0)} N against ${num(Math.min(f.A,f.B),0)} N.`} Lami’s rule gives the same: each pull goes with the sine of the angle between the other two forces.`},
 goals:[{text:'Let both ropes pull with exactly 200 N.',done:s=>s.a===30&&s.b===30},{text:'Let one rope carry everything.',done(s){const f=lampLab.facts(s);return Math.min(f.A,f.B)<.5}}],
};

const BR=[[0,1],[1,2],[2,3],[0,4],[1,4],[4,5],[4,2],[2,5],[5,3]],NAMES='ABCDEF';
const nodesOf=h=>[[0,0],[3,0],[6,0],[9,0],[3,h],[6,h]];
const forces=({P,Q,h})=>solveTruss({nodes:nodesOf(h),bars:BR,sup:[[0,'hinge'],[3,'roller']],loads:[[1,0,-P],[2,0,-Q]]}).force;
const truss=(W,y,h,F,faint=()=>false,k=(W-60)/9)=>{const X=x=>30+x*k,p=nodesOf(h).map(([x,v])=>[X(x),y-v*k]);return {p,svg:BR.map((b,i)=>{const [A,B]=b.map(j=>p[j]),v=F[i],z=Math.abs(v)<.05;return line(...A,...B,z?MUTED:v>0?WARM:BLUE,z?1.6:2+Math.min(7,Math.abs(v)/6),faint(i)?'stroke-opacity=".25"':z?dash:'')}).join('')+p.map((q,i)=>ball(...q,4,INK,1)).join('')}};
const trussLab={
 title:'Load a truss',hint:'Drag the two loads and the upper corner.',height:W=>180+5*Math.min((W-60)/9,38),start:{P:30,Q:0,h:4},demo:u=>({P:snap(40*wave(u),2),Q:snap(40*wave(u+.4),2),h:4}),
 geo(W){const k=Math.min((W-60)/9,38);return {k,y:28+5*k,x:(W-9*k)/2}},
 draw(s,W){
  const g=this.geo(W),F=forces(s),t=truss(W,g.y,s.h,F,()=>false,g.k),d=g.x-30;let o=`<g transform="translate(${n(d)} 0)">`+hinge(t.p[0][0],t.p[0][1]+4)+roller(t.p[3][0],t.p[3][1]+4)+t.svg;
  t.p.forEach((q,i)=>o+=text(q[0]+(i===0?-14:i===3?14:i===4?-12:i===5?12:i===2?14:-13),q[1]+(i>3?-6:i===0||i===3?-4:-8),NAMES[i],'middle',INK));
  for(const [i,v] of [[1,s.P],[2,s.Q]])o+=(v>1?arrow(t.p[i][0],t.p[i][1]+8,t.p[i][0],t.p[i][1]+18+v,WARM,4):'')+text(t.p[i][0]+10,t.p[i][1]+34,num(v,0)+' kN','start',WARM);
  o+='</g>';const y=g.y+100;return o+text(PAD-30,y,'Copper: pulled','start',WARM)+text(W-PAD+30,y,'Blue: pressed','end',BLUE)+[['BC',1],['EF',5],['EC',6]].map(([m,i],j)=>text(W*(.2+.3*j),y+34,`${m}: ${num(F[i])} kN`,'middle',Math.abs(F[i])<.05?MUTED:F[i]>0?WARM:BLUE)).join('');
 },
 grips(s,W){const g=this.geo(W);return [grip('P',g.x+3*g.k,g.y+18+s.P,'Load at B',num(s.P,0)+' kN'),grip('Q',g.x+6*g.k,g.y+18+s.Q,'Load at C',num(s.Q,0)+' kN'),grip('h',g.x+3*g.k,g.y-s.h*g.k,'Height of the truss',num(s.h,2)+' m')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='h'?{...s,h:clamp(snap((g.y-y)/g.k,.25),2,5)}:{...s,[id]:clamp(snap(y-g.y-18,2),0,40)}},
 says(s){const F=forces(s);return `The truss works like a high beam. The lower bar BC is pulled with ${num(F[1])} kN, the upper bar EF is pressed with ${num(-F[5])} kN. ${Math.abs(F[6])<.05?'The slanted bar EC carries nothing now.':`The slanted bar EC carries ${num(Math.abs(F[6]))} kN, because the loads at B and C differ.`}`},
 goals:[{text:'Load both joints so that the slanted bar EC carries nothing.',done:s=>s.P>0&&s.P===s.Q},{text:'With 30 kN at both joints, bring BC below 20 kN.',done(s){return s.P===30&&s.Q===30&&forces(s)[1]<20}}],
};

const frameLab={
 title:'When does a frame stand still?',hint:'Drag the upper corner to push the frame. Then choose the number of diagonals.',height:()=>320,start:{d:0,F:0},presets:[['No diagonal',{d:0,F:0}],['One',{d:1,F:0}],['Two',{d:2,F:0}]],demo:u=>({d:0,F:snap(30*Math.sin(2*PI*u),1)}),
 draw(s,W){
  const L=130,x=W/2-L/2,y=196,q=s.d?s.F*.03*rad:s.F*rad,dx=L*Math.sin(q),dy=L*Math.cos(q),A=[x,y],B=[x+L,y],C=[x+L+dx,y-dy],D=[x+dx,y-dy],b=4+s.d;let o=floor(20,W-20,y+21)+hinge(A[0],A[1]+4)+roller(B[0],B[1]+4)+line(...A,...B,INK,4)+line(...B,...C,INK,4)+line(...C,...D,INK,4)+line(...D,...A,INK,4);
  if(s.d)o+=line(...A,...C,s.F>0?WARM:s.F<0?BLUE:INK,s.F?5:3);if(s.d>1)o+=line(...B,...D,s.F<0?WARM:s.F>0?BLUE:INK,s.F?5:3);o+=[A,B,C,D].map(p=>ball(...p,5,INK,1)).join('');if(Math.abs(s.F)>1)o+=arrow(D[0]-(s.F>0?1:-1)*(14+Math.abs(s.F)),D[1]-18,D[0],D[1]-18,WARM,4);
  return o+text(W/2,256,`${b} bars + 3 support forces = ${b+3}`,'middle',INK)+text(W/2,280,'2 × 4 joints = 8 equations','middle',MUTED)+text(W/2,306,s.d===0?'One too few: it can move':s.d===1?'Just enough: it stands':'One to spare: balance is not enough','middle',s.d===1?BLUE:WARM);
 },
 grips(s,W){const q=s.d?s.F*.03*rad:s.F*rad;return [grip('F',W/2+65+130*Math.sin(q)+(s.d?s.F*1.2:0),196-130*Math.cos(q),'Push',num(s.F,0))]},
 move(s,id,x,y,W){return {...s,F:s.d?clamp(snap((x-W/2-65)/1.27,1),-30,30):clamp(snap(Math.asin(clamp((x-W/2-65)/130,-.5,.5))/rad,1),-30,30)}},
 says(s){return s.d===0?`A square of four bars keeps its bar lengths while it leans${s.F?` by ${num(Math.abs(s.F),0)}°`:''}. No bar resists.`:s.d===1?`${s.F?'The diagonal must change its length now, so it resists. ':''}With one diagonal, the frame consists of two triangles. A triangle has only one shape.`:'The frame would stand with one diagonal. With two, their stiffness decides who carries how much. If one breaks, it still stands.'},
 goals:[{text:'Push the frame over by at least 20°.',done:s=>s.d===0&&Math.abs(s.F)>=20},{text:'Resist the same push with as few bars as possible.',done:s=>s.d===1&&Math.abs(s.F)>=20}],
};

const CUTS=[[3,0],[5,6,1],[8,2]];
const sectionLab={
 title:'Cut the truss in two',hint:'Drag the cut sideways. The right part stays.',height:()=>370,start:{c:1},demo:u=>({c:Math.min(2,Math.floor(u*3))}),F:forces({P:30,Q:0,h:4}),
 geo(W){const k=Math.min((W-60)/9,40);return {k,y:34+4*k,x:(W-9*k)/2}},
 draw(s,W){
  const g=this.geo(W),P=nodesOf(4).map(([x,v])=>[g.x+x*g.k,g.y-v*g.k]),xc=g.x+(s.c*3+1.5)*g.k,cut=CUTS[s.c],right=i=>nodesOf(4)[i][0]>s.c*3+1.5;let o='';
  BR.forEach((b,i)=>{const [A,B]=b.map(j=>P[j]),f=cut.includes(i);if(!f)o+=line(...A,...B,INK,right(b[0])&&right(b[1])?4:1.6,right(b[0])&&right(b[1])?'':'stroke-opacity=".3"');else{const r=right(b[0])?A:B,l=r===A?B:A,t=(xc-r[0])/(l[0]-r[0]),e=[xc,r[1]+(l[1]-r[1])*t],v=this.F[i],c=v>0?WARM:BLUE,m=[r[0]+(e[0]-r[0])*.62,r[1]+(e[1]-r[1])*.62];o+=line(...l,...e,INK,1.6,'stroke-opacity=".3"')+line(...r,...e,c,3)+(v>0?arrow(...m,e[0]-12*Math.cos(Math.atan2(r[1]-e[1],r[0]-e[0])),e[1]-12*Math.sin(Math.atan2(r[1]-e[1],r[0]-e[0])),c,5):arrow(...e,...m,c,5))}});
  o+=P.map((p,i)=>ball(...p,right(i)?5:3,INK,right(i)?1:.3)+text(p[0]+(i===4?-12:i===5?12:i===0?-12:i===3?14:12),p[1]+(i>3?-4:20),NAMES[i],'middle',right(i)?INK:MUTED)).join('')+line(xc,16,xc,g.y+44,WARM,2,dash)+arrow(P[3][0],P[3][1]+56,P[3][0],P[3][1]+8,BLUE,4)+text(P[3][0]+10,P[3][1]+74,'10 kN','end',BLUE);
  if(s.c===0)o+=arrow(P[1][0],P[1][1]+8,P[1][0],P[1][1]+48,WARM,4)+text(P[1][0]+10,P[1][1]+48,'30 kN','start',WARM);
  const nm=i=>BR[i].map(j=>NAMES[j]).join('');return o+cut.map((i,j)=>text(PAD-20,282+j*26,`${nm(i)}: ${num(Math.abs(this.F[i]))} kN, ${this.F[i]>0?'pulled':'pressed'}`,'start',this.F[i]>0?WARM:BLUE)).join('');
 },
 grips(s,W){const g=this.geo(W);return [grip('c',g.x+(s.c*3+1.5)*g.k,g.y+44,'Place of the cut','field '+(s.c+1))]},
 move(s,id,x,y,W){const g=this.geo(W);return {c:clamp(Math.round(((x-g.x)/g.k-1.5)/3),0,2)}},
 says(s){return [`At the first field, only AE and AB are cut. Upright: AE × 4/5 = 30 − 10 kN. So the slanted bar carries 25 kN.`,`EC and BC meet at C. Moments about C: 10 × 3 = EF × 4, so EF carries 7.5 kN. Upright: only EC is slanted, so EC × 4/5 = 10 kN.`,`Only two bars are cut. Upright: FD × 4/5 = 10 kN. The bar is pressed, because the support pushes this part up.`][s.c]},
 goals:[{text:'Find the cut that shows the bar with the largest force.',done:s=>s.c===0},{text:'Find the cut where two bars are enough and no load acts on the right part.',done:s=>s.c===2}],
};

const archLab={
 title:'Make an arch flatter',hint:'Drag the top of the arch.',height:()=>360,start:{h:2.4},demo:u=>({h:snap(mix(5.4,1.4,wave(u)),.1)}),facts:({h})=>({H:90/h}),K:W=>Math.min(26,(W-110)/12),
 draw(s,W){
  const f=this.facts(s),k=this.K(W),c=W/2,y=210,p=(x)=>[c+x*k,y-s.h*k*(1-x*x/36)],a=Math.min(90,f.H)*.45;let o=text(c,22,'5 kN on each metre','middle',MUTED);for(let i=-6;i<=6;i+=1.5)o+=arrow(c+i*k,34,c+i*k,52,MUTED,1.6);
  o+=pathOf(Array.from({length:41},(_,i)=>p(-6+i*.3)),BLUE,7);for(const q of [-1,1]){const x=c+q*6*k;o+=hinge(x,y+3)+arrow(x+q*(16+a),y,x+q*7,y,WARM,4)+arrow(x,y+64,x,y+24,INK,3)+text(x-q*8,y+62,'30 kN',q<0?'start':'end')}
  return o+ball(c,y-s.h*k,6,'var(--paper)',1)+bar(W,328,'The feet need a push inwards',f.H/90,WARM,num(f.H)+' kN');
 },
 grips(s,W){return [grip('h',W/2,210-s.h*this.K(W),'Height of the arch',num(s.h)+' m')]},
 move(s,id,x,y,W){return {h:clamp(snap((210-y)/this.K(W),.1),1,5.8)}},
 says(s){const f=this.facts(s);return `Take the left half. About the top hinge: 30 × 6 − 5 × 6 × 3 = 90 kN·m must be held by H × ${num(s.h)} m. So H = ${num(f.H)} kN. The upright forces stay at 30 kN each, whatever the height.`},
 goals:[{text:'Make the force at the foot lean by 45°.',done:s=>s.h===3},{text:'Bring the push below 18 kN.',done(s){return archLab.facts(s).H<18}}],
};

const liftLab={
 title:'Raise a crossed-bar lift',hint:'Drag the right foot inwards.',height:()=>380,start:{q:20},demo:u=>({q:snap(mix(8,62,wave(u)),1)}),facts:({q})=>({F:1000/Math.tan(q*rad)}),L:W=>Math.min(190,W-110),
 draw(s,W){
  const L=this.L(W),x=(W-L)/2-14,y=236,c=L*Math.cos(s.q*rad),h=L*Math.sin(s.q*rad),f=this.facts(s);return floor(14,W-14,y+17)+line(x,y,x+c,y-h,BLUE,6)+line(x,y-h,x+c,y,BLUE,6)+rect(x-14,y-h-20,L+28,12,MUTED,.4)+[[x,y-h],[x+c,y-h]].map(p=>ball(...p,6,MUTED,.5)).join('')+hinge(x,y)+roller(x+c,y)+ball(x+c/2,y-h/2,4,INK,1)+arrow(x+L/2,Math.max(6,y-h-64),x+L/2,y-h-22,WARM,4)+text(x+L/2+10,Math.max(20,y-h-46),'1000 N','start',WARM)+arrow(x+c+34+Math.min(f.F,4000)*.006,y,x+c+10,y,BLUE,4)+bar(W,300,'Level force F',f.F/8000,BLUE,num(f.F,0)+' N')+bar(W,350,'Height',Math.sin(s.q*rad),MUTED,num(100*Math.sin(s.q*rad),0)+' % of a bar');
 },
 grips(s,W){const L=this.L(W);return [grip('q',(W-L)/2-14+L*Math.cos(s.q*rad),236,'Slope of the bars',num(s.q,0)+'°')]},
 move(s,id,x,y,W){const L=this.L(W);return {q:clamp(snap(Math.acos(clamp((x-(W-L)/2+14)/L,0,1))/rad,1),7,65)}},
 says(s){const f=this.facts(s),r=1/Math.tan(s.q*rad);return `Push the foot inwards by 1 mm, and the load rises by ${num(r,2)} mm. No work is lost, so F × 1 mm = 1000 N × ${num(r,2)} mm. This gives F = ${num(f.F,0)} N. The hinges did not appear at all.`},
 goals:[{text:'Find the slope at which F equals the load.',done:s=>s.q===45},{text:'Start it from so low that F is more than 5 times the load.',done(s){return liftLab.facts(s).F>5000}}],
};

const rockLab={
 title:'A block on a round top',hint:'Drag the top of the block to change its height. Drag the point below to tilt it.',height:()=>480,start:{h:2.6,q:0},demo:u=>({h:1.4,q:snap(24*Math.sin(2*PI*u),1)}),
 top(s,W){const q=s.q*rad,a=.5-q;return [W/2+46*(Math.sin(q)+a*Math.cos(q)+s.h*Math.sin(q)),236-46*(Math.cos(q)-a*Math.sin(q)+s.h*Math.cos(q))]},
 U({h},q){return (1+h/2)*Math.cos(q)+q*Math.sin(q)-(1+h/2)},R:W=>rail(-30,30,W),
 draw(s,W){
  const R=46,c=[W/2,236],q=s.q*rad,p=[c[0]+R*Math.sin(q),c[1]-R*Math.cos(q)],T=[Math.cos(q),Math.sin(q)],N=[Math.sin(q),-Math.cos(q)],at=(a,b)=>[p[0]+(a-q*1)*R*T[0]+b*R*N[0],p[1]+(a-q*1)*R*T[1]+b*R*N[1]],m=at(0,s.h/2),X=v=>PAD+(v+30)/60*(W-2*PAD),y=356;
  let o=`<path d="M${n(c[0]-R)} ${c[1]}A${R} ${R} 0 0 1 ${n(c[0]+R)} ${c[1]}Z" fill="${MUTED}" fill-opacity=".25" stroke="${INK}" stroke-width="1.6"/>`+floor(c[0]-80,c[0]+80,c[1])+area([at(-.8,0),at(-.8,s.h),at(.8,s.h),at(.8,0)],BLUE,.2,INK)+arrow(...m,m[0],m[1]+44,INK,3)+line(p[0],p[1]+30,p[0],p[1]-s.h*R*.6,WARM,1.3,dash)+glow(...p,WARM);
  const V=v=>y-this.U(s,v*rad)*420,k=[];for(let i=-30;i<=30;i++)k.push([X(i),V(i)]);o+=text(PAD-30,282,'Potential energy','start',MUTED)+pathOf(k,BLUE,2.8)+glow(X(s.q),V(s.q),WARM);return o+this.R(W).draw(440,'Tilt',num(s.q,0)+'°','−30°','30°');
 },
 grips(s,W){return [grip('h',...this.top(s,W),'Height of the block',num(s.h)+' × radius'),grip('q',this.R(W).at(s.q),440,'Tilt',num(s.q,0)+'°')]},
 move(s,id,x,y,W){return id==='h'?{h:clamp(snap((190-y)/46,.1),.6,3.8),q:0}:{...s,q:clamp(snap(this.R(W).of(x),1),-30,30)}},
 says(s){const q=s.q*rad,M=this.U(s,q)-this.U(s,q*1.02);return `The height is ${num(s.h)} times the radius. ${Math.abs(s.h-2)<.05?'This is the limit: the curve is flat at the top of the arch.':s.h<2?'The energy has its minimum in the middle, so small tilts die out.':'The energy has its peak in the middle, so the smallest push is enough.'}${s.q?(M<0?' At this tilt, the weight turns it back.':' At this tilt, the weight turns it further.'):''}`},
 goals:[{text:'Make a block that comes back after a tilt of 10°.',done(s){return Math.abs(s.q)>=10&&rockLab.U(s,s.q*rad)>0}},{text:'Find the height at the limit of stability.',done:s=>s.h===2}],
};

const poleLab={
 title:'The first model of buckling',hint:'Drag the top of the bar sideways. Drag the point to change the load.',height:()=>470,start:{P:8,q:10},demo:u=>({P:8,q:snap(35*Math.sin(2*PI*u),1)}),R:W=>rail(0,30,W),
 U:({P},q)=>20*Math.sin(q)**2+2*P*(Math.cos(q)-1),facts(s){const q=s.q*rad;return {back:40*Math.sin(q)*Math.cos(q),over:2*s.P*Math.sin(q)}},
 draw(s,W){
  const L=130,c=[W/2,190],q=s.q*rad,t=[c[0]+L*Math.sin(q),c[1]-L*Math.cos(q)],w=W-22,X=v=>PAD+(v+45)/90*(W-2*PAD),y=338,V=v=>y-this.U(s,v*rad)*9;let z=[];const a=t[0]+6;for(let i=0;i<=16;i++)z.push([a+(w-a)*i/16,t[1]+(i>1&&i<15?(i%2?6:-6):0)]);
  let o=line(w,30,w,96,INK,4)+pathOf(z,MUTED,1.8)+line(...c,...t,BLUE,7)+hinge(c[0],c[1]+3)+line(c[0],c[1],c[0],c[1]-L,MUTED,1.1,dash)+(s.P>.5?arrow(t[0],t[1]-14-s.P*1.4,t[0],t[1]-7,WARM,4):'');const k=[];for(let i=-45;i<=45;i++){const v=V(i);if(v>236&&v<372)k.push([X(i),v])}
  return o+text(PAD-30,240,'Energy','start',MUTED)+pathOf(k,BLUE,2.8)+glow(X(s.q),clamp(V(s.q),236,372),WARM)+this.R(W).draw(420,'Load P',num(s.P,0)+' kN','0','30 kN');
 },
 grips(s,W){const q=s.q*rad;return [grip('q',W/2+130*Math.sin(q),190-130*Math.cos(q),'Tilt',num(s.q,0)+'°'),grip('P',this.R(W).at(s.P),420,'Load',num(s.P,0)+' kN')]},
 move(s,id,x,y,W){return id==='P'?{...s,P:clamp(snap(this.R(W).of(x),1),0,30)}:{...s,q:clamp(snap(Math.atan2(x-W/2,Math.max(1,190-y))/rad,1),-45,45)}},
 says(s){const f=this.facts(s);return `Bar of 2 m, spring of 10 kN/m. ${s.q===0?`Upright, all forces cancel. It is ${s.P<20?'stable':s.P===20?'at its limit':'unstable'}, because kL = 20 kN.`:`The spring turns it back with ${num(Math.abs(f.back))} kN·m, and the load turns it over with ${num(Math.abs(f.over))} kN·m. ${Math.abs(f.back-f.over)<.15?'Both are equal, but this balance is unstable.':Math.abs(f.back)>Math.abs(f.over)?'It comes back.':'It falls.'}`}`},
 goals:[{text:'Find the largest load at which a tilt of 5° still goes back.',done:s=>Math.abs(s.q)===5&&s.P===19},{text:'Lean the bar until spring and load just cancel.',done(s){const f=poleLab.facts(s);return Math.abs(s.q)>=10&&Math.abs(f.back-f.over)<.15}}],
};
export const restLabs={'rest-ring':ringLab,'rest-seesaw':seesawLab,'rest-tip':tipLab,'rest-lamp':lampLab,'rest-truss':trussLab,'rest-frame':frameLab,'rest-section':sectionLab,'rest-arch':archLab,'rest-lift':liftLab,'rest-rock':rockLab,'rest-pole':poleLab};
