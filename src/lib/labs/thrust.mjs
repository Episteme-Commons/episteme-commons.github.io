// Figures to play with for forces of a flow: turned jets, nozzles, plates, blades, bends, belts, wheels, steps, gates, rockets, propellers, wind and water hammer.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;

const turnLab={
 title:'Turn the jet and feel the push',hint:'Drag the end of the jet around.',height:()=>330,start:{q:40},demo:u=>({q:snap(mix(0,170,wave(u)),1)}),
 // 10 kg/s with 10 m/s: momentum 100 N
 facts:({q})=>({x:100*(1-Math.cos(q/D)),y:-100*Math.sin(q/D),F:200*Math.sin(q/2/D)}),
 draw(s,W){const cx=W*.42,cy=116,L=84,c=Math.cos(s.q/D),v=Math.sin(s.q/D),f=this.facts(s),k=.36,ox=W-104,oy=250;return line(14,cy,cx,cy,BLUE,12)+line(cx,cy,cx+L*c,cy-L*v,BLUE,12)+arrow(30,cy,cx-20,cy,'var(--paper)',2)+arrow(cx+20*c,cy-20*v,cx+64*c,cy-64*v,'var(--paper)',2)+pathOf([-30,30].map(u=>[cx+Math.cos(s.q/2/D)*u+Math.sin(s.q/2/D)*18,cy-Math.sin(s.q/2/D)*u+Math.cos(s.q/2/D)*18]),INK,5)+arrow(cx+Math.sin(s.q/2/D)*24,cy+Math.cos(s.q/2/D)*24,cx+Math.sin(s.q/2/D)*(24+f.F*.24+.1),cy+Math.cos(s.q/2/D)*(24+f.F*.24+.1),WARM,5)
  +arrow(ox,oy,ox+100*k*2,oy,MUTED,3)+arrow(ox,oy,ox+100*k*2*c,oy-100*k*2*v,BLUE,3)+(f.F>4?arrow(ox+100*k*2*c,oy-100*k*2*v,ox+100*k*2,oy,WARM,3):'')+text(20,228,'momentum each second','start',MUTED)+text(20,248,'in 100 N, out 100 N','start',BLUE)+bar(W,300,'Force on the blade',f.F/200,WARM,num(f.F,0)+' N')},
 grips(s,W){return [grip('q',W*.42+84*Math.cos(s.q/D),116-84*Math.sin(s.q/D),'End of the jet',num(s.q,0)+'°')]},
 move(s,id,x,y,W){let q=Math.atan2(116-y,x-W*.42)*D;if(q<-60)q=180;return {q:clamp(snap(q,1),0,180)}},
 says(s){const f=this.facts(s);return s.q===0?'The jet goes straight on. Its momentum does not change, so there is no force.':`The water keeps its speed, but its arrow turns by ${num(s.q,0)}°. The difference of the two arrows is the force: ${num(f.F,0)} N. ${s.q>175?'Turned back fully, it is twice the momentum of the jet.':s.q>85&&s.q<95?'At 90°, the force points at 45°, not along the jet.':'On the blade, it points to the outside of the curve.'}`},
 goals:[{text:'Get twice the momentum of the jet.',done(s){return s.q>=176}},{text:'Find the angle at which the force is as large as the momentum of the jet.',done(s){return Math.abs(turnLab.facts(s).F-100)<2}}],
};

const plateLab={
 title:'Why does double the speed push four times?',hint:'Drag the speed of the jet. Then change its width.',height:()=>390,start:{v:10,d:20},demo:u=>({v:snap(mix(4,20,wave(u)),1),d:20}),
 facts({v,d}){const A=Math.PI*(d/1000)**2/4,m=1000*A*v;return {m,F:m*v}},
 draw(s,W){const f=this.facts(s),y=92,X=W-90,h=s.d*.9;let o=rect(14,y-h/2,X-14,h,BLUE,.25).replace(/stroke="[^"]*"/,'stroke="none"')+area([[X-14,y-h/2],[X-6,22],[X,22],[X,162],[X-6,162],[X-14,y+h/2]],BLUE,.25,'none');const p=s.v*9,k=Math.floor((X-20)/p);for(let i=0;i<=k;i++)o+=line(X-16-i*p,y-h/2,X-16-i*p,y+h/2,BLUE,2);return o+line(X+4,16,X+4,168,INK,8)+arrow(X+12,y,X+14+Math.min(66,f.F*.45),y,WARM,5)+text(20,34,'marks each 1/100 s','start',MUTED)+bar(W,200,'Water each second',f.m/14.2,BLUE,num(f.m,1)+' kg/s')+bar(W,246,'Force',f.F/283,WARM,num(f.F,0)+' N')+rail(2,20,W).draw(312,'Speed',num(s.v,0)+' m/s','','')+rail(10,30,W).draw(366,'Width of the jet',num(s.d,0)+' mm','','')},
 grips(s,W){return [grip('v',rail(2,20,W).at(s.v),312,'Speed',num(s.v,0)+' m/s'),grip('d',rail(10,30,W).at(s.d),366,'Width',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(2,20,W).of(x),1),2,20)}:{...s,d:clamp(snap(rail(10,30,W).of(x),1),10,30)}},
 says(s){const f=this.facts(s);return `Each second, ${num(f.m,1)} kg arrive, and each kilogram brings ${num(s.v,0)} kg·m/s. So F = ṁ·V = ${num(f.F,0)} N. More speed brings more water and also more momentum in each kilogram. So the speed counts twice.`},
 goals:[{text:'Bring four times the force without changing the width.',done:s=>s.v===20&&s.d===20},{text:'With only 10 m/s, more than double the force of 31 N.',done(s){return s.v===10&&plateLab.facts(s).F>63}}],
};

const noseLab={
 title:'Does a nozzle push or pull at its bolts?',hint:'Drag the outlet of the nozzle.',height:()=>340,start:{d:60},demo:u=>({d:snap(mix(95,35,wave(u)),1)}),
 // 100 mm pipe, 20 l/s, no friction
 facts({d}){const A=Math.PI*.01/4,a=Math.PI*(d/1000)**2/4,V=.02/A,v=.02/a,p=500*(v*v-V*V);return {V,v,p:p/1000,pA:p*A,m:20*(v-V),R:p*A-20*(v-V)}},
 draw(s,W){const f=this.facts(s),y=88,H=44,h=44*s.d/100,x0=W*.3,x1=W*.68;const up=[[14,y-H],[x0,y-H],[x1,y-h]],lo=[[14,y+H],[x0,y+H],[x1,y+h]];let o=area([...up,[W-10,y-h],[W-10,y+h],...[...lo].reverse()],BLUE,.22,'none')+pathOf(up,INK,4)+pathOf(lo,INK,4)+line(x0,y-H-14,x0,y-H,INK,6)+line(x0,y+H,x0,y+H+14,INK,6);return o+arrow(20,y,20+4*f.V,y,BLUE,3)+arrow(x1+4,y,x1+4+Math.min(74,4*f.v),y,BLUE,3)+bar(W,180,'Pressure pushes the water',f.pA/3000,BLUE,num(f.pA,0)+' N')+bar(W,226,'Needed to speed it up',f.m/3000,MUTED,num(f.m,0)+' N')+bar(W,272,'The rest pulls at the bolts',f.R/3000,WARM,num(f.R,0)+' N')+text(20,322,`inlet ${num(f.p,0)} kPa`,'start',BLUE)+text(W-14,322,`outlet ${num(f.v,1)} m/s`,'end')},
 grips(s,W){return [grip('d',W*.68,88-44*s.d/100,'Outlet',num(s.d,0)+' mm')]},
 move(s,id,x,y){return {d:clamp(snap((88-y)/44*100,1),32,100)}},
 says(s){const f=this.facts(s);return s.d===100?'Without a nozzle, nothing changes, and the bolts are free.':`The pressure at the inlet pushes the water with ${num(f.pA,0)} N. Only ${num(f.m,0)} N are needed to speed it up. The walls hold back the rest, ${num(f.R,0)} N. So the water pushes the nozzle forward, and the bolts are pulled.`},
 goals:[{text:'Find an outlet that pulls with 1000 N at the bolts.',done(s){return Math.abs(noseLab.facts(s).R-1000)<70}},{text:'Free the bolts completely.',done(s){return noseLab.facts(s).R<1}}],
};

const chaseLab={
 title:'Run away from the jet',hint:'Let the blade move. Then put many blades on a wheel.',height:()=>390,start:{u:0,k:0},demo:u=>({u:snap(mix(0,28,wave(u)),1),k:0}),
 // Jet 30 m/s, 0.001 m², flat plate
 facts({u,k}){const w=30-u,m=k?30:w,F=m*w;return {w,m,F,P:F*u/1000}},
 draw(s,W){const f=this.facts(s),y=70,X=W*.5+s.u*(W*.38)/30;let o=rect(14,y-9,X-14,18,BLUE,.35).replace(/stroke="[^"]*"/,'stroke="none"')+arrow(20,y,20+60,y,INK,3)+line(X,y-34,X,y+34,INK,8);if(s.k)for(const d of [-46,-92])if(X+d>90)o+=line(X+d,y-34,X+d,y-12,INK,6);return o+(s.u?arrow(X-30,y+48,X-30+s.u*1.3+2,y+48,WARM,3):'')+text(20,136,'jet 30 m/s','start',BLUE)+text(W-14,136,`sees ${num(f.w,0)} m/s`,'end',WARM)+bar(W,172,'Water that hits',f.m/30,BLUE,num(f.m,0)+' kg/s')+bar(W,218,'Force',f.F/900,WARM,num(f.F,0)+' N')+bar(W,264,'Power, of 13.5 kW in the jet',f.P/13.5,INK,num(f.P,2)+' kW')+rail(0,30,W).draw(328,'Speed of the blade',num(s.u,0)+' m/s','','')+rail(0,1,W).draw(374,'Blades',s.k?'a wheel with many':'only one','','')},
 grips(s,W){return [grip('u',rail(0,30,W).at(s.u),328,'Blade',num(s.u,0)+' m/s'),grip('k',rail(0,1,W).at(s.k),374,'Blades',s.k?'many':'one')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap(rail(0,30,W).of(x),1),0,30)}:{...s,k:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return s.u===30?'The blade runs as fast as the jet. The water never pushes it.':`Sit on the blade: the jet comes with 30 − ${num(s.u,0)} = ${num(f.w,0)} m/s. ${s.k?'With a wheel, the next blade always catches the water that the last one missed. So all 30 kg/s work.':`One blade runs away, and the jet behind it gets longer. So only ${num(f.m,0)} kg/s hit it.`} The power is force times speed.`},
 goals:[{text:'Get the most power from one blade.',done:s=>!s.k&&s.u===10},{text:'Get the most power from a wheel.',done:s=>!!s.k&&s.u===15}],
};

const bendLab={
 title:'Two arrows into the bend',hint:'Turn the outlet. Then change the pressure and the speed.',height:()=>400,start:{q:90,p:100,v:4},demo:u=>({q:snap(mix(10,180,wave(u)),5),p:100,v:4}),
 // Area 0.01 m²
 facts({q,p,v}){const a=p*10,b=10*v*v;return {a,b,N:a+b,F:2*(a+b)*Math.sin(q/2/D),dir:q/2}},
 draw(s,W){const f=this.facts(s),cx=W*.45,cy=134,L=72,c=Math.cos(s.q/D),v=Math.sin(s.q/D),k=.016,a=f.N*k;const tx=Math.sin(s.q/2/D),ty=Math.cos(s.q/2/D);return line(cx-L,cy,cx,cy,INK,34)+line(cx,cy,cx+L*c,cy-L*v,INK,34)+`<circle cx="${n(cx)}" cy="${cy}" r="17" fill="${INK}"/>`+line(cx-L,cy,cx,cy,'var(--paper)',26)+line(cx,cy,cx+L*c,cy-L*v,'var(--paper)',26)+`<circle cx="${n(cx)}" cy="${cy}" r="13" fill="var(--paper)"/>`+arrow(cx-L-2,cy,cx-L-2+a+6,cy,BLUE,4)+arrow(cx+(L+2)*c,cy-(L+2)*v,cx+(L-4-a)*c,cy-(L-4-a)*v,BLUE,4)+arrow(cx+16*tx,cy+16*ty,cx+(17+f.F*k*1.0)*tx,cy+(17+f.F*k*1.0)*ty,WARM,5)+text(20,232,`each end ${num(f.N,0)} N`,'start',BLUE)+text(W-14,232,`bend ${num(f.F,0)} N`,'end',WARM)+text(20,256,`pressure ${num(f.a,0)} N, motion ${num(f.b,0)} N`,'start')+rail(0,300,W).draw(314,'Pressure above the air',num(s.p,0)+' kPa','','')+rail(0,15,W).draw(372,'Speed',num(s.v,1)+' m/s','','')},
 grips(s,W){return [grip('q',W*.45+72*Math.cos(s.q/D),134-72*Math.sin(s.q/D),'Outlet',num(s.q,0)+'°'),grip('p',rail(0,300,W).at(s.p),314,'Pressure',num(s.p,0)+' kPa'),grip('v',rail(0,15,W).at(s.v),372,'Speed',num(s.v,1)+' m/s')]},
 move(s,id,x,y,W){if(id==='q'){let q=Math.atan2(134-y,x-W*.45)*D;if(q<-60)q=180;return {...s,q:clamp(snap(q,5),0,180)}}return id==='p'?{...s,p:clamp(snap(rail(0,300,W).of(x),10),0,300)}:{...s,v:clamp(snap(rail(0,15,W).of(x),.5),0,15)}},
 says(s){const f=this.facts(s);return `At each cut, the arrow p·A + ṁ·V points into the bend, also at the outlet. Add both arrows: the bend is pushed outwards with ${num(f.F,0)} N. ${f.a>4*f.b?'Nearly all of it comes from the pressure. Even still water would push.':f.b>f.a?'Here, the motion gives the larger part.':'Pressure and motion both count.'}`},
 goals:[{text:'Let the bend feel no force, although pressure and speed stay.',done:s=>s.q===0&&s.p>0&&s.v>0},{text:'Give the motion a larger part than the pressure.',done(s){const f=bendLab.facts(s);return f.b>f.a}}],
};

const beltLab={
 title:'Sand on a belt: where does half the power go?',hint:'Drag the speed of the belt. Then change the sand.',height:()=>372,start:{v:2,m:50},demo:u=>({v:snap(mix(.5,4,wave(u)),.1),m:50}),
 facts:({v,m})=>({F:m*v,P:m*v*v,E:m*v*v/2}),
 draw(s,W){const f=this.facts(s),y=120,x0=54,x1=W-34;let o=line(x0,y,x1,y,INK,5)+line(x0,y+28,x1,y+28,INK,3)+`<circle cx="${x0}" cy="${y+14}" r="14" fill="${MUTED}" stroke="${INK}"/><circle cx="${n(x1)}" cy="${y+14}" r="14" fill="${MUTED}" stroke="${INK}"/>`;const h=Math.min(34,s.m/s.v*.32);o+=area([[86,y-3],[96,y-3-h],[x1,y-3-h],[x1,y-3]],WARM,.6,'none');for(let i=0;i<7;i++)o+=dot(82+(i%2)*9,18+i*13,WARM,2+s.m/50);return o+arrow(130,y+14,130+s.v*22,y+14,BLUE,4)+text(W-14,30,`${num(s.m/s.v,0)} kg on each metre`,'end',WARM)+bar(W,184,'Power of the motor',f.P/1600,INK,num(f.P,0)+' W')+bar(W,230,'Motion of the sand gets',f.E/1600,BLUE,num(f.E,0)+' W')+rail(.5,4,W).draw(296,'Speed of the belt',num(s.v,1)+' m/s','','')+rail(10,100,W).draw(348,'Sand',num(s.m,0)+' kg/s','','')},
 grips(s,W){return [grip('v',rail(.5,4,W).at(s.v),296,'Speed',num(s.v,1)+' m/s'),grip('m',rail(10,100,W).at(s.m),348,'Sand',num(s.m,0)+' kg/s')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(.5,4,W).of(x),.1),.5,4)}:{...s,m:clamp(snap(rail(10,100,W).of(x),5),10,100)}},
 says(s){const f=this.facts(s);return `The belt must bring ${num(s.m,0)} kg to ${num(s.v,1)} m/s each second: F = ${num(f.F,0)} N, and F·V = ${num(f.P,0)} W. The sand has only half of it as motion. The other half becomes heat, because the sand slides until it is as fast as the belt.`},
 goals:[{text:'Carry the same 50 kg/s with only 50 W.',done:s=>s.m===50&&s.v===1},{text:'Bring the motor to 900 W with a belt of 3 m/s.',done:s=>s.v===3&&s.m===100}],
};

const cupLab={
 title:'The best cup, the best speed',hint:'Drag the point along the curve. Then bend the cup.',height:()=>390,start:{x:.2,q:90},demo:u=>({x:snap(mix(.05,.95,wave(u)),.01),q:165}),
 facts:({x,q})=>({e:2*x*(1-x)*(1-Math.cos(q/D)),left:1-2*x*(1-x)*(1-Math.cos(q/D))}),
 draw(s,W){const f=this.facts(s),g=axes(W,196,150,0,1,0,1,[.5,1],[.5,1],'blade / jet','share of the power');const cx=W-70,cy=44,q=s.q/D,R=20;let o=g.svg+pathOf(range(0,1,60).map(x=>[g.X(x),g.Y(this.facts({x,q:s.q}).e)]),BLUE,3)+line(g.X(.5),g.Y(0),g.X(.5),g.Y(this.facts({x:.5,q:s.q}).e),MUTED,1.4,dash)+dot(g.X(s.x),g.Y(f.e),WARM);o+=arrow(cx-60,cy+20,cx,cy+20,BLUE,4)+pathOf(range(0,q,20).map(a=>[cx+R*Math.sin(a),cy+20-R*(1-Math.cos(a))]),INK,5)+arrow(cx+R*Math.sin(q),cy+20-R*(1-Math.cos(q)),cx+R*Math.sin(q)+34*Math.cos(q),cy+20-R*(1-Math.cos(q))-34*Math.sin(q),BLUE,3);return o+bar(W,276,'Still in the water',f.left,MUTED,num(100*f.left,0)+'%')+rail(60,180,W).draw(344,'The cup turns the water by',num(s.q,0)+'°','60','180')},
 grips(s,W){const g=axes(W,196,150,0,1,0,1,[],[],'','');return [grip('x',g.X(s.x),g.Y(this.facts(s).e),'Speed of the blade',num(s.x,2)+' of the jet'),grip('q',rail(60,180,W).at(s.q),344,'Cup',num(s.q,0)+'°')]},
 move(s,id,x,y,W){const g=axes(W,196,150,0,1,0,1,[],[],'','');return id==='x'?{...s,x:clamp(snap((x-g.X(0))/(g.X(1)-g.X(0)),.01),0,1)}:{...s,q:clamp(snap(rail(60,180,W).of(x),5),60,180)}},
 says(s){const f=this.facts(s);return `The wheel takes ${num(100*f.e,0)}% of the energy of the jet. ${Math.abs(s.x-.5)<.02&&s.q>=175?'The water leaves with no speed at all. It has given everything. But it would not get out of the way of the next cup.':Math.abs(s.x-.5)<.02?'Half the speed of the jet is best for each shape.':s.x<.5?'The wheel is too slow: the water leaves with much speed.':'The wheel is too fast: the water hardly pushes.'}`},
 goals:[{text:'Get the most from flat blades.',done:s=>s.q===90&&Math.abs(s.x-.5)<=.02},{text:'Take 95% or more of the energy.',done(s){return cupLab.facts(s).e>=.95}}],
};

const splitLab={
 title:'The jet on a slanted plate',hint:'Turn the plate.',height:()=>360,start:{q:75},demo:u=>({q:snap(mix(20,150,wave(u)),1)}),
 facts:({q})=>({F:Math.sin(q/D),a:(1+Math.cos(q/D))/2,b:(1-Math.cos(q/D))/2,x:Math.sin(q/D)**2}),
 draw(s,W){const f=this.facts(s),cx=W/2+10,cy=112,c=Math.cos(s.q/D),v=Math.sin(s.q/D),L=88,w=22,nx=-v,ny=-c;const P=(t,h)=>[cx+c*t+nx*h,cy-v*t+ny*h];return line(...P(-L,-4),...P(L,-4),INK,8)+line(14,cy,cx-w/2/v*.8,cy,BLUE,w)+area([P(0,0),P(L,0),P(L,w*f.a),P(0,w*f.a)],BLUE,1,'none')+area([P(0,0),P(-L,0),P(-L,w*f.b),P(0,w*f.b)],BLUE,1,'none')+`<circle cx="${n(cx-6)}" cy="${cy}" r="${w/2}" fill="${BLUE}"/>`+arrow(...P(0,-10),...P(0,-14-52*f.F),WARM,5)+bar(W,244,'Water along the plate, forward',f.a,BLUE,num(100*f.a,0)+'%')+bar(W,290,'Water that turns back',f.b,MUTED,num(100*f.b,0)+'%')+bar(W,336,'Force, at a right angle to the plate',f.F,WARM,num(100*f.F,0)+'%')},
 grips(s,W){return [grip('q',W/2+10+88*Math.cos(s.q/D),112-88*Math.sin(s.q/D),'Plate',num(s.q,0)+'°')]},
 move(s,id,x,y,W){let q=Math.atan2(112-y,x-W/2-10)*D;if(q<-60)q=165;return {q:clamp(snap(q,1),15,165)}},
 says(s){const f=this.facts(s);return s.q===90?'At a right angle, the water splits evenly and the force is largest.':`Without friction, the plate cannot push along itself. So the momentum along the plate stays, and the water must split into ${num(100*f.a,0)}% and ${num(100*f.b,0)}%. The force is ${num(100*f.F,0)}% of the largest one.`},
 goals:[{text:'Send three quarters of the water forward and one quarter back.',done:s=>Math.abs(s.q-60)<=2},{text:'Split the water evenly.',done:s=>s.q===90}],
};

const stepLab={
 title:'A sudden step costs energy',hint:'Drag the wall of the wide pipe.',height:()=>350,start:{d:120},demo:u=>({d:snap(mix(85,190,wave(u)),1)}),
 // 80 mm and 6 m/s before the step
 facts({d}){const v=6*(80/d)**2;return {v,dp:v*(6-v),ideal:(36-v*v)/2,h:(6-v)**2/2,loss:(6-v)**2/36}},
 draw(s,W){const f=this.facts(s),y=96,k=.38,a=80*k,b=s.d*k,X=W*.36;let o=area([[14,y-a],[X,y-a],[X,y-b],[W-10,y-b],[W-10,y+b],[X,y+b],[X,y+a],[14,y+a]],BLUE,.2,'none')+pathOf([[14,y-a],[X,y-a],[X,y-b],[W-10,y-b]],INK,4)+pathOf([[14,y+a],[X,y+a],[X,y+b],[W-10,y+b]],INK,4)+arrow(30,y,30+54,y,BLUE,4)+arrow(W-70,y,W-70+9*f.v,y,BLUE,4);const r=b-a;if(r>6)for(const g of [-1,1])o+=pathOf(range(0,1,40).map(t=>{const q=t*11,z=r*.42*(1-t*.8);return [X+14+r*.9+z*1.7*Math.cos(q),y+g*(a+r/2)+g*z*Math.sin(q)]}),WARM,2);return o+bar(W,214,'Pressure rise without loss',f.ideal/18,MUTED,num(f.ideal,1)+' kPa')+bar(W,260,'Real pressure rise',f.dp/18,BLUE,num(f.dp,1)+' kPa')+bar(W,306,'Lost in the whirls',f.h/18,WARM,num(f.h,1)+' kPa')},
 grips(s,W){return [grip('d',W-60,96-s.d*.38,'Wide pipe',num(s.d,0)+' mm')]},
 move(s,id,x,y){return {d:clamp(snap((96-y)/.38,1),80,200)}},
 says(s){const f=this.facts(s);return s.d<=81?'Without a step, nothing is lost.':`The wide pipe slows the water to ${num(f.v,2)} m/s, and the pressure rises by ${num(f.dp,1)} kPa. The whirls behind the step turn ${num(100*f.loss,0)}% of the energy of motion into heat. Momentum still gives the right answer, because it needs no knowledge of the whirls.`},
 goals:[{text:'Find the width with the largest real pressure rise.',done(s){return stepLab.facts(s).dp>8.97}},{text:'Lose half of the energy of motion.',done(s){return Math.abs(stepLab.facts(s).loss-.5)<.02}}],
};

const rocketLab={
 title:'Why are rockets mostly fuel?',hint:'Burn the fuel. Then change the speed of the gas.',height:()=>390,start:{b:.5,c:3},demo:u=>({b:snap(mix(0,.93,wave(u)),.01),c:3}),
 facts:({b,c})=>({v:-c*Math.log(1-b),last:c*Math.log(1/(1-b))}),
 draw(s,W){const f=this.facts(s),g=axes(W,186,150,0,1,0,10,[.5,1],[4,8],'share of the mass burnt','km/s'),top=1-Math.exp(-10/s.c),rx=W-52;return g.svg+line(g.X(0),g.Y(8),g.X(1),g.Y(8),MUTED,1.4,dash)+pathOf(range(0,Math.min(.985,top),80).map(b=>[g.X(b),g.Y(-s.c*Math.log(1-b))]),BLUE,3)+dot(g.X(s.b),g.Y(f.v),WARM)+bar(W,266,'Left of the start mass',1-s.b,INK,num(100*(1-s.b),0)+'%')+rail(2,4.5,W).draw(336,'Speed of the gas',num(s.c,1)+' km/s','2','4.5 km/s')},
 grips(s,W){const g=axes(W,186,150,0,1,0,10,[],[],'','');return [grip('b',g.X(s.b),g.Y(Math.min(10,this.facts(s).v)),'Burnt',num(100*s.b,0)+'%'),grip('c',rail(2,4.5,W).at(s.c),336,'Gas',num(s.c,1)+' km/s')]},
 move(s,id,x,y,W){const g=axes(W,186,150,0,1,0,10,[],[],'','');const c=id==='c'?clamp(snap(rail(2,4.5,W).of(x),.1),2,4.5):s.c,b=id==='b'?(x-g.X(0))/(g.X(1)-g.X(0)):s.b;return {c,b:clamp(snap(b,.01),0,Math.floor((1-Math.exp(-10/c))*100)/100)}},
 says(s){const f=this.facts(s);return `With ${num(100*s.b,0)}% burnt, the rocket has ${num(f.v,1)} km/s: ${num(s.c,1)}·ln(${num(1/(1-s.b),2)}). The curve gets steep at the end, because then the rocket is light. ${f.v>=8?'This is enough for an orbit, if there were no air and no weight.':'An orbit needs about 8 km/s (dashed), and more with air and weight.'}`},
 goals:[{text:'Fly faster than the gas that you throw out.',done(s){return rocketLab.facts(s).v>s.c*1.02}},{text:'Reach 8 km/s and keep 15% of the mass or more.',done(s){return rocketLab.facts(s).v>=8&&s.b<=.85}}],
};

const gateLab={
 title:'The push on a gate, without its pressure',hint:'Drag the water level. Then lift the gate.',height:()=>390,start:{h:2,a:.4},demo:u=>({h:2,a:snap(mix(.2,1.1,wave(u)),.02)}),
 // h before, a = depth after; per metre width; no loss
 facts({h,a}){const V=a*Math.sqrt(2*9.81/(a+h)),q=V*h,v=q/a,P=9.81*(h*h-a*a)/2,M=q*(v-V);return {V,v,q,P,M,F:P-M,still:9.81*(h-a)**2/2}},
 draw(s,W){const f=this.facts(s),y=190,k=62,X=W*.46;return area([[14,y-k*s.h],[X,y-k*s.h],[X,y-k*s.a*1.0],[X+30,y-k*s.a],[W-10,y-k*s.a],[W-10,y],[14,y]],BLUE,.25,'none')+line(14,y-k*s.h,X,y-k*s.h,BLUE,3)+line(X,y-k*s.a,W-10,y-k*s.a,BLUE,3)+line(10,y,W-10,y,INK,5)+line(X+3,14,X+3,y-k*s.a,INK,8)+area([[24,y-k*s.h],[24,y],[24+k*s.h*.4,y]],MUTED,.3)+area([[W-20,y-k*s.a],[W-20,y],[W-20-k*s.a*.4,y]],MUTED,.3)+arrow(X+10,y-k*(s.h+2*s.a)/3-4,X+14+Math.min(70,f.F*3.4),y-k*(s.h+2*s.a)/3-4,WARM,5)+text(20,220,`${num(f.V,1)} m/s`,'start',BLUE)+text(W-14,220,`${num(f.v,1)} m/s`,'end',BLUE)+bar(W,256,'Pressure at both ends',f.P/50,MUTED,num(f.P,1)+' kN')+bar(W,302,'Speeds up the water',Math.max(0,f.M)/50,BLUE,num(f.M,1)+' kN')+bar(W,348,'Left for the gate',f.F/50,WARM,num(f.F,1)+' kN')},
 grips(s,W){return [grip('h',50,190-62*s.h,'Level',num(s.h,2)+' m'),grip('a',W*.46+3,190-62*s.a,'Depth after the gate',num(s.a,2)+' m')]},
 move(s,id,x,y){const v=snap((190-y)/62,.02);if(id==='h'){const h=clamp(v,1.2,2.7);return {h,a:Math.min(s.a,snap(h*.6,.02))}}return {...s,a:clamp(v,.1,snap(s.h*.6,.02))}},
 says(s){const f=this.facts(s);return `The pressure at both ends gives ½·ρ·g·(h₁² − h₂²). A part of it speeds up the water. The rest, ${num(f.F,1)} kN for each metre, is held by the gate. If the pressure were as in still water, it would be ${num(f.still,1)} kN. We never had to know the pressure on the gate itself.`},
 goals:[{text:'Lower the force on the gate below 5 kN, with 2 m of water.',done(s){return s.h===2&&gateLab.facts(s).F<5}},{text:'Let 4 m³/s flow through each metre.',done(s){return Math.abs(gateLab.facts(s).q-4)<.15}}],
};

const propLab={
 title:'Push much air gently',hint:'Make the propeller larger. The thrust stays at 1000 N.',height:()=>380,start:{A:.5,v:20},demo:u=>({A:snap(mix(.2,6,wave(u)),.1),v:20}),
 // Thrust = rho A (V+w/2) w = 1000 N, air 1.2
 facts({A,v}){const w=-v+Math.sqrt(v*v+2*1000/(1.2*A)),P=1000*(v+w/2)/1000;return {w,P,e:v/(v+w/2)}},
 draw(s,W){const f=this.facts(s),y=94,R=Math.sqrt(s.A/6)*70,X=W*.42,a=R*Math.sqrt((s.v+f.w/2)/Math.max(4,s.v)),b=R*Math.sqrt((s.v+f.w/2)/(s.v+f.w)),A0=Math.min(84,a);const S=t=>t*t*(3-2*t),pr=range(0,1,40).map(t=>[14+t*(W-28),t<.42?mix(A0,R,S(t/.42)):mix(R,b,S(Math.min(1,(t-.42)/.4)))]);return area([...pr.map(p=>[p[0],y-p[1]]),...pr.map(p=>[p[0],y+p[1]]).reverse()],BLUE,.18,'none')+pathOf(pr.map(p=>[p[0],y-p[1]]),BLUE,2)+pathOf(pr.map(p=>[p[0],y+p[1]]),BLUE,2)+line(X,y-R,X,y+R,INK,7)+arrow(20,y,20+s.v*1.2+1,y,BLUE,3)+arrow(W*.66,y,W*.66+Math.min(W*.3,(s.v+f.w)*1.2),y,WARM,3)+text(20,204,`flies ${num(s.v,0)} m/s`,'start',BLUE)+text(W-14,204,`wake ${num(s.v+f.w,1)} m/s`,'end',WARM)+bar(W,242,'Useful part of the power',f.e,BLUE,num(100*f.e,0)+'%')+rail(.2,6,W).draw(308,'Area of the propeller',num(s.A,1)+' m²','','')+rail(0,60,W).draw(362,'Speed of flight',num(s.v,0)+' m/s','','')},
 grips(s,W){return [grip('A',rail(.2,6,W).at(s.A),308,'Area',num(s.A,1)+' m²'),grip('v',rail(0,60,W).at(s.v),362,'Flight',num(s.v,0)+' m/s')]},
 move(s,id,x,y,W){return id==='A'?{...s,A:clamp(snap(rail(.2,6,W).of(x),.1),.2,6)}:{...s,v:clamp(snap(rail(0,60,W).of(x),1),0,60)}},
 says(s){const f=this.facts(s);return s.v===0?`This is hovering. The propeller needs ${num(f.P,1)} kW only to throw air down. A larger one needs less: this is why helicopters have large rotors.`:`The air gets ${num(f.w,1)} m/s faster. This takes ${num(f.P,1)} kW, and ${num(100*f.e,0)}% of it moves the plane. The rest stays in the wake. Much air with a small gain in speed is better than little air with a large one.`},
 goals:[{text:'Reach 85% or more at 20 m/s.',done(s){return s.v===20&&propLab.facts(s).e>=.85}},{text:'Hover with less than 15 kW.',done(s){return s.v===0&&propLab.facts(s).P<15}}],
};

const windLab={
 title:'How much may a turbine slow the wind?',hint:'Drag the speed behind the turbine.',height:()=>330,start:{r:.8},demo:u=>({r:snap(mix(.95,.05,wave(u)),.01)}),
 facts:({r})=>({c:.5*(1+r)*(1-r*r),pass:(1+r)/2,take:1-r*r}),
 draw(s,W){const f=this.facts(s),y=74,R=40,X=W*.45,a=R*Math.sqrt((1+s.r)/2),b=Math.min(66,R*Math.sqrt((1+s.r)/2/Math.max(.02,s.r))),S=t=>t*t*(3-2*t),pr=range(0,1,40).map(t=>[14+t*(W-28),t<.45?mix(a,R,S(t/.45)):mix(R,b,S((t-.45)/.55))]);return area([...pr.map(p=>[p[0],y-p[1]]),...pr.map(p=>[p[0],y+p[1]]).reverse()],BLUE,.18,'none')+pathOf(pr.map(p=>[p[0],y-p[1]]),BLUE,2)+pathOf(pr.map(p=>[p[0],y+p[1]]),BLUE,2)+line(X,y-R,X,y+R,INK,6)+arrow(20,y,64,y,BLUE,4)+arrow(W-76,y,W-75+44*s.r,y,WARM,4)+bar(W,176,'Air that goes through',f.pass,BLUE,num(100*f.pass,0)+'%')+bar(W,222,'Energy taken from this air',f.take,MUTED,num(100*f.take,0)+'%')+bar(W,268,'Power from the wind',f.c,WARM,num(100*f.c,1)+'%')+text(20,316,'speed behind','start',WARM)+text(W-14,316,num(100*s.r,0)+'% of the wind','end',WARM)},
 grips(s,W){return [grip('r',W-75+44*s.r,74,'Speed behind',num(100*s.r,0)+'%')]},
 move(s,id,x,y,W){return {r:clamp(snap((x-W+75)/44,.01),0,1)}},
 says(s){const f=this.facts(s);return `${num(100*f.pass,0)}% of the air goes through, and it gives ${num(100*f.take,0)}% of its energy. The product is ${num(100*f.c,1)}%. ${Math.abs(s.r-1/3)<.02?'This is the best possible value, 16/27: the limit of Betz.':s.r>1/3?'You could slow the wind more.':'You slow it too much, and the air goes around the turbine.'}`},
 goals:[{text:'Find the best speed behind the turbine.',done(s){return windLab.facts(s).c>.592}},{text:'Take all the energy out of the air. How much power is it?',done:s=>s.r===0}],
};

const hammerLab={
 title:'Close the valve too fast',hint:'Let the pressure wave run. Then close the valve more slowly.',height:()=>400,start:{t:.3,c:.1,v:2},demo:u=>({t:snap(mix(0,2,u),.02),c:.1,v:2}),
 // Pipe 600 m, wave 1200 m/s: 2L/a = 1 s
 facts({t,c,v}){const J=1200*v/1000;return {J,top:c<=1?J:J/c,fast:c<=1}},
 // Head wave from the linear theory, valve closes evenly in c seconds, x from 0 (tank) to 1 (valve)
 p(x,t,s){const V=t=>clamp(t/s.c,0,1),g=t=>t>0?V(t):0;let q=0;for(let k=0;k<4;k++)q+=(k%2?-1:1)*(g(t-k-(1-x)/2)-g(t-k-(1+x)/2));return q*1.2*s.v},
 draw(s,W){const f=this.facts(s),x0=24,x1=W-30,y=62,N=30;let o='';for(let i=0;i<N;i++){const p=this.p((i+.5)/N,s.t,s)/6;o+=rect(x0+i*(x1-x0)/N,y-12,(x1-x0)/N+.4,24,p>=0?WARM:BLUE,Math.min(.95,.06+Math.abs(p))).replace(/stroke="[^"]*"/,'stroke="none"')}o+=line(x0,y-12,x1,y-12,INK,3)+line(x0,y+12,x1,y+12,INK,3)+rect(x0-14,y-44,16,60,BLUE,.35)+line(x1+4,y-22,x1+4,y+22,INK,8);const g=axes(W,212,110,0,2,-6,6,[1,2],[-6,0,6],'time in s','MPa at the valve');return o+text(W-14,34,s.t<s.c?'valve closing':'valve closed','end')+g.svg+line(g.X(0),g.Y(0),g.X(2),g.Y(0),MUTED,1)+pathOf(range(0,2,160).map(t=>[g.X(t),g.Y(this.p(1,t,s))]),WARM,2.6)+line(g.X(s.t),g.Y(-6),g.X(s.t),g.Y(6),INK,1.4,dash)+rail(0,2,W).draw(292,'Time',num(s.t,2)+' s','','')+rail(.1,4,W).draw(338,'The valve closes in',num(s.c,1)+' s','','')+rail(.5,5,W).draw(384,'Speed of the water before',num(s.v,1)+' m/s','','')},
 grips(s,W){return [grip('t',rail(0,2,W).at(s.t),292,'Time',num(s.t,2)+' s'),grip('c',rail(.1,4,W).at(s.c),338,'Closing',num(s.c,1)+' s'),grip('v',rail(.5,5,W).at(s.v),384,'Water',num(s.v,1)+' m/s')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,2,W).of(x),.02),0,2)}:id==='c'?{...s,c:clamp(snap(rail(.1,4,W).of(x),.1),.1,4)}:{...s,v:clamp(snap(rail(.5,5,W).of(x),.5),.5,5)}},
 says(s){const f=this.facts(s);return `The wave runs 600 m to the tank and back in 1 s. ${f.fast?`The valve is closed before the wave is back. So the pressure rises by the full ρ·a·V = ${num(f.J,1)} MPa.`:`The valve is still closing when the first wave comes back and helps. So the pressure rises only by ${num(f.top,2)} MPa instead of ${num(f.J,1)}.`} Then it swings below the start and could tear the water apart.`},
 goals:[{text:'Keep the rise below 1 MPa without slowing the water.',done(s){return s.v===2&&hammerLab.facts(s).top<1}},{text:'Watch the moment of low pressure in the whole pipe.',done(s){return hammerLab.p(.9,s.t,s)<-.8*hammerLab.facts(s).J&&hammerLab.p(.3,s.t,s)<-.8*hammerLab.facts(s).J}}],
};
export const thrustLabs={'mom-turn':turnLab,'mom-plate':plateLab,'mom-nose':noseLab,'mom-chase':chaseLab,'mom-bend':bendLab,'mom-belt':beltLab,'mom-cup':cupLab,'mom-split':splitLab,'mom-step':stepLab,'mom-rocket':rocketLab,'mom-gate':gateLab,'mom-prop':propLab,'mom-wind':windLab,'mom-hammer':hammerLab};
