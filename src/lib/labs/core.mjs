// Figures to play with for steady conduction: walls, pipes, balls, critical radius, sources, layers, fuel, decay heat, ground and grain.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const ring=(x,y,r,c,o=1,s='none',w=1.6)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
// Rings from outside to inside, coloured by share q(r) of the hottest temperature.
const disc=(x,y,r1,r2,q,k=12)=>{let o='';for(let i=k;i>0;i--){const a=r1+(r2-r1)*i/k,t=clamp(q((i-.5)/k),0,1);o+=ring(x,y,a,'var(--paper,#fff)')+ring(x,y,a,BLUE,.12+.4*(1-t))+ring(x,y,a,WARM,.65*t)}return o};

const sliceLab={
 title:'What does a slice do?',hint:'Bend the curve. Then move the slice.',height:()=>390,start:{b:30,x:50},demo:u=>({b:30*Math.cos(2*Math.PI*u),x:50}),
 // wall 0.1 m, k = 2, 60 °C and 20 °C at the faces; b = bow in the middle in K; T = 60-40s+4b s(1-s)
 T:(s,q)=>60-40*q+4*s.b*q*(1-q),
 facts({b,x}){const q=x/100,g=q=>(-40+4*b*(1-2*q))/.1,d=.05;return {qin:-2*g(q-d),qout:-2*g(q+d),net:-2*(g(q+d)-g(q-d)),src:2*8*b/.01}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-92,y0=176,h=140,Y=T=>y0-(T+0)/90*h,X=q=>x0+q*w,q=s.x/100;let o=rect(x0,y0-h,w,h,MUTED,.1)+free(rect(X(q-.05),y0-h,w*.1,h,WARM,.25))+pathOf(range(0,1,40).map(v=>[X(v),Y(this.T(s,v))]),WARM,3)+pathOf([[X(0),Y(60)],[X(1),Y(20)]],MUTED,1.2,dash)+text(x0-6,Y(60)+4,'60 °C','end',WARM)+text(X(1)+6,Y(20)+4,'20 °C','start',BLUE);
  const A=(x,v)=>Math.abs(v)<60?'':arrow(x-Math.sign(v)*6,y0+16,x-Math.sign(v)*6+clamp(v/28,-44,44),y0+16,INK,3);o+=A(X(q)-42,f.qin)+A(X(q)+14,f.qout);
  return o+bar(W,228,'Flows in on the left',Math.abs(f.qin)/3300,INK,num(f.qin,0)+' W/m²')+bar(W,272,'Flows out on the right',Math.abs(f.qout)/3300,INK,num(f.qout,0)+' W/m²')+text(20,308,Math.abs(s.b)<.5?'in = out':f.net>0?`the slice must make ${num(f.net,0)} W/m²`:`the slice must swallow ${num(-f.net,0)} W/m²`,'start',Math.abs(s.b)<.5?BLUE:WARM)+rail(10,90,W).draw(364,'Place of the slice',num(s.x,0)+' mm','','')},
 grips(s,W){const Y=T=>176-T/90*140;return [grip('b',W/2,Y(this.T(s,.5)),'Curve',num(s.b,0)+' K above the line'),grip('x',rail(10,90,W).at(s.x),364,'Slice',num(s.x,0)+' mm')]},
 move(s,id,x,y,W){return id==='b'?{...s,b:clamp(snap((176-y)/140*90-40,2),-30,40)}:{...s,x:clamp(snap(rail(10,90,W).of(x),5),10,90)}},
 says(s){return Math.abs(s.b)<.5?'A straight line: what enters each slice also leaves it. This is a steady wall without a source.':s.b>0?'The curve bends down. More leaves the slice than enters it. In a steady state, this needs a source, such as an electric current.':'The curve bends up. More enters than leaves. In a steady state, something must swallow heat, such as a chemical reaction. Otherwise the slice warms up.'},
 goals:[{text:'Find the shape for a wall without a source.',done:s=>Math.abs(s.b)<.5},{text:'Let no heat pass the left face (a flat start).',done:s=>Math.abs(s.b-10)<.5}],
};

const pipeLab={
 title:'Wall, pipe or ball?',hint:'Choose the shape. Then drag the radius.',height:()=>400,start:{g:1,r:35},demo:u=>({g:Math.round(mix(0,2,wave(u))),r:35}),
 // from 20 mm (100 °C) to 80 mm (0 °C)
 share:(g,r)=>g===0?(80-r)/60:g===1?Math.log(80/r)/Math.log(4):(1/r-1/80)/(1/20-1/80),
 facts({g,r}){const S=pipeLab.share,q=[1,20/r,400/r/r][g];return {T:100*S(g,r),q,mid:100*S(g,50)}},
 draw(s,W){const f=this.facts(s),g=axes(W,150,116,20,80,0,100,[20,40,60,80],[50,100],'mm','°C');let o=g.svg;for(const k of [0,1,2])o+=pathOf(range(20,80,40).map(r=>[g.X(r),g.Y(100*this.share(k,r))]),k===s.g?WARM:MUTED,k===s.g?3.4:1.2,k===s.g?'':dash);
  o+=line(g.X(s.r),150,g.X(s.r),34,MUTED,1,dash);const cx=W/2,cy=252,q=v=>this.share(s.g,20+60*v);
  if(s.g===0){for(let i=0;i<12;i++)o+=tint(cx-60+i*10,cy-42,10.6,84,q((i+.5)/12));o+=line(cx-60+(s.r-20)*2,cy-42,cx-60+(s.r-20)*2,cy+42,INK,1.6)}else{o+=disc(cx,cy,13,52,q)+ring(cx,cy,13,WARM,s.g===2?.95:.75,INK)+ring(cx,cy,52,'none',1,INK)+ring(cx,cy,s.r*.65,'none',1,INK,1.4);if(s.g===2)o+=`<ellipse cx="${n(cx)}" cy="${cy}" rx="52" ry="14" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="4 4"/>`}
  return o+text(20,222,`${num(f.T,0)} °C`,'start',WARM)+text(W-20,222,`flux ${num(100*f.q,0)}%`,'end',INK)+text(W-20,240,'of inside','end',MUTED)+rail(0,2,W).draw(338,'Shape',['flat wall','pipe','hollow ball'][s.g],'','')+rail(20,80,W).draw(388,'Radius',num(s.r,0)+' mm','','')},
 grips(s,W){const g=axes(W,150,116,20,80,0,100,[],[],'','');return [grip('g',rail(0,2,W).at(s.g),338,'Shape',['flat wall','pipe','ball'][s.g]),grip('r',rail(20,80,W).at(s.r),388,'Radius',num(s.r,0)+' mm')]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(Math.round(rail(0,2,W).of(x)),0,2)}:{...s,r:clamp(snap(rail(20,80,W).of(x),1),20,80)}},
 says(s){return s.g===0?'The area stays the same, so the slope stays the same: a straight line.':s.g===1?'The same heat finds more room further out: A ~ r. So the slope falls as 1/r, and the curve is a logarithm.':'The area of a ball grows with r². So the slope falls as 1/r², and most of the drop lies near the inside.'},
 goals:[{text:'Find the radius in the pipe where half of the drop is done.',done:s=>s.g===1&&Math.abs(s.r-40)<=1},{text:'Find where the flux in the ball is a quarter of the inner one.',done:s=>s.g===2&&Math.abs(s.r-40)<=1}],
};

const critLab={
 title:'Can insulation make it worse?',hint:'Drag the outer radius. Then choose the bare radius.',height:()=>410,start:{r1:2,r:3,h:10},demo:u=>({r1:2,r:snap(mix(2,30,wave(u)),.5),h:10}),
 // k = 0.1, 60 K
 loss:(r1,r,h)=>2*Math.PI*60/(Math.log(r/r1)/.1+1000/(h*r)),
 facts({r1,r,h}){const L=critLab.loss;return {q:L(r1,r,h),bare:L(r1,r1,h),rc:100/h,a:Math.log(r/r1)/.1/(2*Math.PI),b:1000/(h*r)/(2*Math.PI)}},
 draw(s,W){const f=this.facts(s),top=Math.max(this.loss(s.r1,Math.max(s.r1,f.rc),s.h),f.bare)*1.15,g=axes(W,180,140,0,40,0,top,[10,20,30,40],[],'radius in mm','loss');let o=g.svg+pathOf(range(s.r1,40,60).map(r=>[g.X(r),g.Y(this.loss(s.r1,r,s.h))]),WARM,3)+line(g.X(0),g.Y(f.bare),g.X(40),g.Y(f.bare),MUTED,1.2,dash)+text(g.X(40),g.Y(f.bare)-6,'bare','end',MUTED)+line(g.X(f.rc),g.Y(0),g.X(f.rc),44,BLUE,1.4,dash)+text(g.X(f.rc)+5,g.Y(0)-10,'k/h','start',BLUE);
    return o+bar(W,254,'In the layer',f.a/3,INK,num(f.a,2)+' m·K/W')+bar(W,298,'From surface to air',f.b/3,BLUE,num(f.b,2)+' m·K/W')+rail(1,15,W).draw(350,'Radius of the bare wire',num(s.r1,0)+' mm','','')+rail(5,50,W).draw(398,'h of the air',num(s.h,0),'','')},
 grips(s,W){const f=this.facts(s),top=Math.max(this.loss(s.r1,Math.max(s.r1,f.rc),s.h),f.bare)*1.15,g=axes(W,180,140,0,40,0,top,[],[],'','');return [grip('r',g.X(s.r),g.Y(f.q),'Outer radius',num(s.r,1)+' mm'),grip('r1',rail(1,15,W).at(s.r1),350,'Wire',num(s.r1,0)+' mm'),grip('h',rail(5,50,W).at(s.h),398,'h',num(s.h,0)+' W/(m²·K)')]},
 move(s,id,x,y,W){const g=axes(W,180,140,0,40,0,1,[],[],'','');if(id==='r')return {...s,r:clamp(snap(g.ix(x),.5),s.r1,40)};if(id==='r1'){const r1=clamp(snap(rail(1,15,W).of(x),1),1,15);return {...s,r1,r:Math.max(s.r,r1)}}return {...s,h:clamp(snap(rail(5,50,W).of(x),5),5,50)}},
 says(s){const f=this.facts(s);return s.r1>=f.rc?'This body is already thicker than k/h. So each layer helps from the start, as on a water pipe.':s.r<=f.rc+.3?`More plastic makes the surface larger, and the air takes away more. The loss is ${num(100*f.q/f.bare-100,0)}% above that of the bare wire. Good for a cable!`:f.q>f.bare?'The layer wins now, but the loss is still above that of the bare wire.':'Only from here on does the layer save heat compared with the bare wire.'},
 goals:[{text:'Find the radius with the largest loss.',done(s){return s.r1<critLab.facts(s).rc&&Math.abs(s.r-critLab.facts(s).rc)<.6}},{text:'Lose less than half of what the bare body loses.',done(s){const f=critLab.facts(s);return f.q<f.bare/2}}],
};

const heatLab={
 title:'A plate that makes heat',hint:'Change the thickness. Then cool one side less.',height:()=>400,start:{L:20,c:1},demo:u=>({L:snap(mix(8,40,wave(u)),1),c:1}),
 // 10 MW/m³, k = 20; right side: c = share of the cooling (1 same as left, 0 insulated); h left 20 kW/(m²K), water 40 °C
 facts({L,c}){const l=L/1000,g=1e7,k=20,h=2e4,hr=h*c+1e-6;const a=(g*l+hr*g*l*l/2/k)/(k+hr*l+k*hr/h),b=k*a/h,T=x=>40+b+a*x-g*x*x/2/k,xm=clamp(a*k/g,0,l);return {T,xm:xm*1000,Tm:T(xm),q1:k*a/1e3,q2:(g*l-k*a)/1e3,T1:T(0),T2:T(l)}},
 draw(s,W){const f=this.facts(s),w=(W-130)*s.L/40,x0=W/2-w/2,y0=180,h=140,Y=T=>y0-T/Math.max(150,f.Tm*1.15)*h;let o='';for(let i=0;i<16;i++)o+=tint(x0+w*i/16,y0-h,w/16+.5,h,f.T((i+.5)/16*s.L/1000)/420);o+=rect(x0,y0-h,w,h,INK,0)+pathOf(range(0,1,40).map(q=>[x0+q*w,Y(f.T(q*s.L/1000))]),INK,3)+line(x0+w*f.xm/s.L,y0,x0+w*f.xm/s.L,Y(f.Tm),INK,1.3,dash);
  const m=400;o+=arrow(x0-6,y0-30,x0-8-46*clamp(f.q1/m,0,1),y0-30,WARM,3);if(f.q2>2)o+=arrow(x0+w+6,y0-30,x0+w+8+46*clamp(f.q2/m,0,1),y0-30,WARM,3);
  return o+text(20,28,`hottest ${num(f.Tm,0)} °C`,'start',WARM)+text(W-20,28,`${num(f.xm,1)} mm from the left`,'end',INK)+bar(W,220,'Leaves on the left',f.q1/m,WARM,num(f.q1,0)+' kW/m²')+bar(W,264,'Leaves on the right',f.q2/m,WARM,num(f.q2,0)+' kW/m²')+rail(4,40,W).draw(328,'Thickness',num(s.L,0)+' mm','','')+rail(0,1,W).draw(382,'Cooling on the right',s.c?num(100*s.c,0)+'%':'none, insulated','','')},
 grips(s,W){return [grip('L',rail(4,40,W).at(s.L),328,'Thickness',num(s.L,0)+' mm'),grip('c',rail(0,1,W).at(s.c),382,'Cooling on the right',num(100*s.c,0)+'%')]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(snap(rail(4,40,W).of(x),1),4,40)}:{...s,c:clamp(snap(rail(0,1,W).of(x),.05),0,1)}},
 says(s){const f=this.facts(s);return s.c===0?'No heat leaves on the right, so the curve is flat there. The plate works like one half of a plate of twice the thickness.':s.c===1?`Both halves send their heat to their own side. The middle is ${num(f.Tm-f.T1,0)} K hotter than the surfaces. Twice the thickness makes this 4 times larger.`:'The hottest place moves to the side with less cooling. Each side gets the heat made between it and the hottest place.'},
 goals:[{text:'Keep a plate of 25 mm or more below 90 °C.',done(s){return s.L>=25&&heatLab.facts(s).Tm<90}},{text:'Bring the hottest place right to a surface.',done(s){return heatLab.facts(s).xm>=s.L-.01}}],
};

const rodLab={
 title:'Thin rod, thick rod',hint:'Change the radius. Then choose what stays the same.',height:()=>400,start:{R:5,m:0},demo:u=>({R:snap(mix(2,10,wave(u)),.5),m:0}),
 // k = 3; m 0: 255 MW/m³ stays; m 1: 20 kW/m stays
 facts:({R,m})=>{const r=R/1000,g=m?20000/(Math.PI*r*r):2.55e8,q=g*Math.PI*r*r;return {g,q,d:g*r*r/12,qs:g*r/2}},
 draw(s,W){const f=this.facts(s),cx=W*.28,cy=96,R=s.R*6,M=2600,sc=clamp(f.d/1500,0,1);let o=disc(cx,cy,0,R,v=>.15+sc*(1-v*v)*.85,10)+ring(cx,cy,R,'none',1,INK,2);for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,l=6+18*clamp(f.qs/2000000,0,1);o+=arrow(cx+(R+3)*Math.cos(a),cy+(R+3)*Math.sin(a),cx+(R+3+l)*Math.cos(a),cy+(R+3+l)*Math.sin(a),WARM,2)}
  const x0=W*.58,w=W*.36,y0=164,h=126;o+=line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6)+pathOf(range(0,1,24).map(q=>[x0+w*q*s.R/10,y0-clamp(f.d*(1-q*q)/M,0,1)*h]),WARM,3)+text(x0+w,y0+18,'radius','end',MUTED)+text(x0+6,y0-h-2,'T above surface','start',MUTED);
  return o+bar(W,220,'Middle above the surface',f.d/M,WARM,num(f.d,0)+' K')+bar(W,264,'Flux at the surface',f.qs/2e6,INK,num(f.qs/1e6,2)+' MW/m²')+text(20,300,`${num(f.q/1000,1)} kW from each metre`,'start',MUTED)+rail(1,10,W).draw(346,'Radius',num(s.R,1)+' mm','','')+rail(0,1,W).draw(392,'Stays the same',s.m?'kW per metre':'kW per volume','','')},
 grips(s,W){return [grip('R',rail(1,10,W).at(s.R),346,'Radius',num(s.R,1)+' mm'),grip('m',rail(0,1,W).at(s.m),392,'Fixed',s.m?'kW per metre':'kW per volume')]},
 move(s,id,x,y,W){return id==='R'?{...s,R:clamp(snap(rail(1,10,W).of(x),.5),2,10)}:{...s,m:rail(0,1,W).of(x)>.5?1:0}},
 says(s){return s.m?'With the same power for each metre, the drop is q\'/(4πk) = 531 K in every rod, thin or thick. But a thin rod has less surface, so its flux is larger.':'With the same source in each litre, the drop grows with R², as heat is made in more places and has a longer way.'},
 goals:[{text:'Find what never changes the drop.',done:s=>s.m===1&&Math.abs(s.R-5)>=2},{text:'Keep the source per volume and get the drop below 200 K.',done(s){return s.m===0&&rodLab.facts(s).d<200}}],
};

const orderLab={
 title:'Which layer goes inside?',hint:'Swap the two layers. Then change their thickness.',height:()=>390,start:{o:1,t:30},demo:u=>({o:1,t:snap(mix(10,60,wave(u)),5)}),
 // pipe 30 mm, 200 °C; layers k .03 and .09, air 20 °C with h = 10
 calc(o,t){const r1=30,r2=30+t,r3=30+2*t,k=o?[.09,.03]:[.03,.09],a=Math.log(r2/r1)/k[0],b=Math.log(r3/r2)/k[1],c=1000/(10*r3),q=2*Math.PI*180/(a+b+c),v=q/2/Math.PI;return {q,Tm:200-v*a,Ts:200-v*(a+b),k}},
 facts(s){const f=orderLab.calc(s.o,s.t),g=orderLab.calc(1-s.o,s.t);return {...f,other:g.q,flat:1}},
 draw(s,W){const f=this.facts(s),cx=W*.3,cy=100,S=80/150,c=[f.k[0]<.05?BLUE:WARM,f.k[1]<.05?BLUE:WARM];let o=ring(cx,cy,(30+2*s.t)*S,'var(--paper,#fff)',1)+ring(cx,cy,(30+2*s.t)*S,c[1],.3,INK)+ring(cx,cy,(30+s.t)*S,'var(--paper,#fff)',1)+ring(cx,cy,(30+s.t)*S,c[0],.3,INK)+ring(cx,cy,30*S,WARM,.9,INK);
  const x=W*.62;o+=text(x,44,'inner layer','start',MUTED)+text(x,62,`k = ${f.k[0]}`,'start',c[0])+text(x,90,'outer layer','start',MUTED)+text(x,108,`k = ${f.k[1]}`,'start',c[1])+text(x,136,`between: ${num(f.Tm,0)} °C`,'start',INK)+text(x,154,`outside: ${num(f.Ts,0)} °C`,'start',INK);
  return o+bar(W,216,'Loss of each metre',f.q/150,WARM,num(f.q,1)+' W')+bar(W,262,'With the layers swapped',f.other/150,MUTED,num(f.other,1)+' W')+rail(0,1,W).draw(322,'Inside lies',s.o?'the poor insulator':'the good insulator','','')+rail(5,60,W).draw(374,'Thickness of each layer',num(s.t,0)+' mm','','')},
 grips(s,W){return [grip('o',rail(0,1,W).at(s.o),322,'Order',s.o?'poor inside':'good inside'),grip('t',rail(5,60,W).at(s.t),374,'Thickness',num(s.t,0)+' mm')]},
 move(s,id,x,y,W){return id==='o'?{...s,o:rail(0,1,W).of(x)>.5?1:0}:{...s,t:clamp(snap(rail(5,60,W).of(x),5),5,60)}},
 says(s){return s.o?'The good insulator lies outside, where the heat has much room. There it holds back less than it could.':`The good insulator lies inside, where the area is small. This is the better order. But check that it can stand 200 °C: if not, a layer for hot places must go first.`},
 goals:[{text:'Find the better order.',done:s=>s.o===0},{text:'Let the wrong order cost at least 40% more.',done(s){const a=orderLab.calc(1,s.t).q,b=orderLab.calc(0,s.t).q;return s.o===1&&a/b>=1.4}}],
};

const coneLab={
 title:'Heat in a cone',hint:'Make the cold end wider or narrower.',height:()=>380,start:{a:1,x:50},demo:u=>({a:snap(mix(1,5,wave(u)),.25),x:50}),
 // 100 mm long, left area 1 cm², right a cm², area grows evenly; k = 50, 100 K to 0
 facts:({a,x})=>{const I=q=>Math.abs(a-1)<1e-6?q:Math.log(1+(a-1)*q)/(a-1),S=I(1),q=x/100;return {T:100*(1-I(q)/S),Q:50*1e-4*100/(.1*S),share:v=>1-I(v)/S,mean:1/S}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-92,cy=66,H=q=>11*Math.sqrt(1+(s.a-1)*q);let o='';for(let i=0;i<20;i++){const p=i/20,q=(i+1)/20,P=[[x0+w*p,cy-H(p)],[x0+w*q+.5,cy-H(q)],[x0+w*q+.5,cy+H(q)],[x0+w*p,cy+H(p)]],t=f.share((p+q)/2);o+=free(area(P,BLUE,.12+.4*(1-t)))+free(area(P,WARM,.65*t))}
  o+=pathOf(range(0,1,20).map(q=>[x0+w*q,cy-H(q)]),INK,2)+pathOf(range(0,1,20).map(q=>[x0+w*q,cy+H(q)]),INK,2)+line(x0,cy-H(0),x0,cy+H(0),INK,3)+line(x0+w,cy-H(1),x0+w,cy+H(1),INK,3)+text(x0-6,cy+5,'100°','end',WARM)+text(x0+w+6,cy+5,'0°','start',BLUE);
  const y0=216,h=84,Y=t=>y0-t*h;o+=line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h-6,INK,1.6)+pathOf(range(0,1,40).map(q=>[x0+w*q,Y(f.share(q))]),WARM,3)+line(x0,Y(1),x0+w,Y(0),MUTED,1.1,dash)+line(x0+w*s.x/100,cy+H(s.x/100),x0+w*s.x/100,Y(f.T/100),MUTED,1,dash)+text(x0+8,Y(1)-10,'temperature','start',MUTED);
  return o+bar(W,262,'Heat',f.Q/20,WARM,num(f.Q,1)+' W')+rail(.25,5,W).draw(324,'Area of the cold end',num(s.a,2)+' cm²','','')},
 grips(s,W){const f=this.facts(s);return [grip('x',46+(W-92)*s.x/100,216-f.T/100*84,'Place',`${num(s.x,0)} mm, ${num(f.T,0)} °C`),grip('a',rail(.25,5,W).at(s.a),324,'Cold end',num(s.a,2)+' cm²')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(.25,5,W).of(x),.25),.25,5)}:{...s,x:clamp(snap((x-46)/(W-92)*100,2),0,100)}},
 says(s){const f=this.facts(s);return `${Math.abs(s.a-1)<.01?'With the same area everywhere, the line is straight.':s.a>1?'The curve is steep at the narrow end: the same heat must squeeze through less area.':'Now the cold end is narrow, and the curve is steepest there.'} At the mark: ${num(f.T,0)} °C. ${Math.abs(s.a-1)<.01?'':`The mean area for heat is ${num(f.mean,2)} cm², a bit less than the usual mean of ${num((1+s.a)/2,2)}.`}`},
 goals:[{text:'Let more than 11 W pass.',done(s){return coneLab.facts(s).Q>11}},{text:'Bring the middle of the bar below 38 °C.',done(s){return coneLab.facts({...s,x:50}).T<38}}],
};

const decayLab={
 title:'Heat that you can not switch off',hint:'Let time pass after the shutdown.',height:()=>380,start:{t:0,p:3000},demo:u=>({t:snap(mix(0,7,wave(u)),.1),p:3000}),
 // Way and Wigner after two years at power; t = log10 of seconds
 facts:({t,p})=>{const s=10**t,Y=6.3e7,f=.066*(s**-.2-(s+Y)**-.2);return {f,P:p*f,kg:p*f*1000/2257}},
 draw(s,W){const f=this.facts(s),g=axes(W,196,156,0,7.5,0,7,[],[2,4,6],'time','% of full power');let o=g.svg+pathOf(range(0,7.4,70).map(t=>[g.X(t),g.Y(100*this.facts({t,p:1}).f)]),WARM,3);for(const [v,l] of [[0,'1 s'],[1.78,'1 min'],[3.56,'1 h'],[4.94,'1 day'],[6.41,'month']])o+=line(g.X(v),196,g.X(v),190,INK,1.4)+text(g.X(v),214,l,'middle',MUTED);
  return o+text(W-20,56,`${num(100*f.f,2)}%`,'end',WARM)+bar(W,284,'Water that boils away',f.kg/90,BLUE,num(f.kg,f.kg<10?1:0)+' kg/s')+text(W-20,78,`${num(f.P,f.P<10?1:0)} MW`,'end',INK)+rail(500,4000,W).draw(348,'Full power of the reactor',num(s.p,0)+' MW','','')},
 grips(s,W){const g=axes(W,196,156,0,7.5,0,7,[],[],'','');return [grip('t',g.X(s.t),g.Y(100*this.facts(s).f),'Time',num(10**s.t,0)+' s'),grip('p',rail(500,4000,W).at(s.p),348,'Full power',num(s.p,0)+' MW')]},
 move(s,id,x,y,W){const g=axes(W,196,156,0,7.5,0,7,[],[],'','');return id==='t'?{...s,t:clamp(snap(g.ix(x),.02),0,7.3)}:{...s,p:clamp(snap(rail(500,4000,W).of(x),100),500,4000)}},
 says(s){const f=this.facts(s);return s.t<2?'The chain reaction stops within seconds. But the fission products go on breaking apart, and nothing can stop this.':s.t<5.2?`Even now, ${num(f.P,0)} MW must leave the core. Without pumps, the water boils away. This is what melted the cores in Fukushima.`:'After weeks, a pool of water is enough. After some years, moving air can cool the fuel.'},
 goals:[{text:'Go to one hour after the shutdown.',done:s=>Math.abs(s.t-3.556)<=.05},{text:'Find when a reactor of 3000 MW or more makes less than 10 MW.',done(s){return s.p>=3000&&decayLab.facts(s).P<10}}],
};

// Only the parts of a line that lie in the picture.
const inside=(P,W,b,c,w,opt)=>{let o='',r=[];for(const p of [...P,null]){if(p&&p[1]<=b&&p[0]>=20&&p[0]<=W-20)r.push(p);else{if(r.length>1)o+=pathOf(r,c,w,opt);r=[]}}return o};
const groundLab={
 title:'A warm pipe in the ground',hint:'Dig the pipe deeper. Then change the soil.',height:()=>400,start:{z:.5,k:1},demo:u=>({z:snap(mix(.3,2.5,wave(u)),.1),k:1}),
 // d = 0.2 m, pipe 60 °C, surface 5 °C
 facts:({z,k})=>{const R=Math.acosh(2*z/.2)/(2*Math.PI*k);return {R,q:55/R}},
 draw(s,W){const f=this.facts(s),cx=W/2,y0=44,S=130/2.9,a=.1,c=Math.sqrt(s.z**2-a*a),cy=y0+s.z*S;let o=free(rect(20,y0,W-40,140,MUTED,.18))+line(20,y0,W-20,y0,INK,2)+text(24,30,'surface 5 °C','start',BLUE);const T0=Math.acosh(s.z/a);
  // lines of equal temperature: circles around (0, c·coth v) with radius c/sinh v
  for(const q of [.8,.6,.4,.2]){const v=T0*q,yc=c/Math.tanh(v),r=c/Math.sinh(v);o+=inside(range(0,1,72).map(p=>[cx+r*S*Math.sin(p*6.2832),y0+yc*S-r*S*Math.cos(p*6.2832)]),W,y0+140,WARM,1.5,`stroke-opacity="${.35+.6*q}"`)}
  for(const e of [-1.9,-1.1,-.4,.4,1.1,1.9]){const P=range(0,1,40).map(q=>{const v=T0*(1-q)+1e-6,D=Math.cosh(v)-Math.cos(Math.PI-Math.abs(e)*1.2);return [cx+Math.sign(e)*c*Math.sin(Math.PI-Math.abs(e)*1.2)/D*S,y0+c*Math.sinh(v)/D*S]});o+=inside(P,W,y0+140,INK,1,'')}
  o+=ring(cx,cy,Math.max(a*S,4),WARM,.95,INK);
  return o+bar(W,226,'Loss of each metre',f.q/300,WARM,num(f.q,0)+' W')+text(20,262,`R = ${num(f.R,2)} m·K/W`,'start',MUTED)+rail(.2,2.9,W).draw(318,'Depth of the axis',num(s.z,1)+' m','','')+rail(.3,2.5,W).draw(372,'Soil',`k = ${num(s.k,1)}, ${s.k<.7?'dry':s.k<1.6?'damp':'wet'}`,'','')},
 grips(s,W){return [grip('z',rail(.2,2.9,W).at(s.z),318,'Depth',num(s.z,1)+' m'),grip('k',rail(.3,2.5,W).at(s.k),372,'k of the soil',num(s.k,1))]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap(rail(.2,2.9,W).of(x),.1),.2,2.9)}:{...s,k:clamp(snap(rail(.3,2.5,W).of(x),.1),.3,2.5)}},
 says(s){return `Heat (black) crosses the lines of equal temperature at right angles. ${s.z>1.5?'Deeper hardly helps now: the resistance grows only with the logarithm of the depth.':'Near the surface, each step down still helps.'} ${s.k>1.6?'Wet soil carries heat well, so keep the insulation dry.':'The kind of soil counts more than the depth.'}`},
 goals:[{text:'Get the loss below 76 W with soil of k = 0.8 or more.',done(s){return s.k>=.8&&groundLab.facts(s).q<76}},{text:'Lose more than 250 W from a pipe at 1 m or deeper.',done(s){return s.z>=1&&groundLab.facts(s).q>250}}],
};

const grainLab={
 title:'Heat that goes astray',hint:'Turn the grain. Then make it stronger.',height:()=>390,start:{a:30,m:4},demo:u=>({a:snap(mix(0,90,wave(u)),2),m:4}),
 // slope of T points to the right; k along the grain m, across 1
 facts:({a,m})=>{const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t),x=m*c*c+s*s,y=(m-1)*c*s;return {x,y,g:Math.atan2(y,x)*180/Math.PI,q:Math.hypot(x,y)}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=104,R=70,t=s.a*Math.PI/180;let o='';for(let i=0;i<12;i++)o+=tint(cx-120+i*20,cy-R,20.5,2*R,1-(i+.5)/12);for(let i=-7;i<=7;i++){const d=i*16,nx=Math.sin(t),ny=Math.cos(t);const P=range(-190,190,60).map(q=>[cx+q*Math.cos(t)+d*nx,cy-q*Math.sin(t)+d*ny]).filter(p=>Math.abs(p[0]-cx)<=120&&Math.abs(p[1]-cy)<=R);if(P.length>1)o+=pathOf(P,INK,1,'stroke-opacity=".45"')}
  o+=rect(cx-120,cy-R,240,2*R,INK,0)+arrow(cx,cy,cx+72,cy,MUTED,3)+text(cx+76,cy+18,'slope of T','middle',MUTED);const L=84/f.q;o+=arrow(cx,cy,cx+f.x*L,cy-f.y*L*.95,WARM,5)+text(20,26,'hot','start',WARM)+text(W-20,26,'cold','end',BLUE);
  return o+bar(W,224,'Heat leaves the slope by',f.g/60,WARM,num(f.g,0)+'°')+bar(W,268,'Heat straight across',f.x/s.m,INK,num(f.x,2)+' × k across')+rail(0,90,W).draw(324,'Turn of the grain',num(s.a,0)+'°','','')+rail(1,20,W).draw(376,'k along against across',num(s.m,0)+' ×','','')},
 grips(s,W){return [grip('a',rail(0,90,W).at(s.a),324,'Grain',num(s.a,0)+'°'),grip('m',rail(1,20,W).at(s.m),376,'Ratio',num(s.m,0)+' ×')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,90,W).of(x),1),0,90)}:{...s,m:clamp(snap(rail(1,20,W).of(x),1),1,20)}},
 says(s){return s.m===1?'The same k in all directions: heat runs straight down the slope of T, whatever the grain does.':s.a===0||s.a===90?'The slope lies along or across the grain. Only then does the heat follow it.':'The heat bends towards the grain, where its way is easier. k is now a matrix with two main directions, like stress.'},
 goals:[{text:'Turn the heat by more than 45°.',done(s){return grainLab.facts(s).g>45}},{text:'With a ratio of at least 5, let the heat run straight.',done(s){return s.m>=5&&grainLab.facts(s).g<.5}}],
};

const damLab={
 title:'A dam that heats itself',hint:'Choose the thickness of one pour.',height:()=>380,start:{L:4,g:80},demo:u=>({L:snap(mix(1,6,wave(u)),.2),g:80}),
 // steady upper bound q̇L²/8k, k = 2.5; time to spread L²/(π²a), a = 1e-6
 facts:({L,g})=>{const d=g*L*L/8/2.5,day=(L*L/Math.PI**2/1e-6)/86400,cap=60*(1-Math.exp(-d/60));return {d,cap,day,crack:cap>20}},
 draw(s,W){const f=this.facts(s),x0=W/2-W*.4*s.L/6,w=W*.8*s.L/6,y=30,h=110;let o='';for(let i=0;i<20;i++){const q=(i+.5)/20;o+=tint(x0+w*i/20,y,w/20+.5,h,f.cap/60*4*q*(1-q))}o+=rect(x0,y,w,h,INK,0)+pathOf(range(0,1,30).map(q=>[x0+w*q,y+h-6-(h-22)*f.cap/60*4*q*(1-q)]),INK,3);
  if(f.crack)for(const q of [.12,.36,.66,.9])for(const [a,b] of [[y,1],[y+h,-1]])o+=pathOf([[x0+w*q,a],[x0+w*q+4,a+b*9],[x0+w*q-2,a+b*17],[x0+w*q+3,a+b*25]],INK,2);
  return o+bar(W,186,'Middle above the surface',f.cap/60,f.crack?WARM:BLUE,num(f.cap,0)+' K')+line(20+(W-40)/3,180,20+(W-40)/3,200,INK,2)+text(20,224,f.crack?'above 20 K: cracks':'below 20 K: safe','start',f.crack?WARM:BLUE)+bar(W,262,'Days until it cools',f.day/45,INK,num(f.day,1)+' days')+rail(.6,6,W).draw(314,'Thickness of the pour',num(s.L,1)+' m','','')+rail(20,150,W).draw(366,'Heat of the cement',num(s.g,0)+' W/m³','','')},
 grips(s,W){return [grip('L',rail(.6,6,W).at(s.L),314,'Thickness',num(s.L,1)+' m'),grip('g',rail(20,150,W).at(s.g),366,'Heat',num(s.g,0)+' W/m³')]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(snap(rail(.6,6,W).of(x),.2),.6,6)}:{...s,g:clamp(snap(rail(20,150,W).of(x),5),20,150)}},
 says(s){const f=this.facts(s);return f.crack?'The hot middle wants to be longer than the cold skin. So the skin is pulled, and concrete tears easily.':`The skin can follow the middle. The rule is L²: half the thickness gives a quarter of the difference and a quarter of the time. (Simple model: the cement sets for only some days, so real values stay below ${num(f.d,0)} K.)`},
 goals:[{text:'Pour at least 2 m without cracks.',done(s){return s.L>=2&&!damLab.facts(s).crack}},{text:'With 100 W/m³ or more, stay safe.',done(s){return s.g>=100&&!damLab.facts(s).crack}}],
};

export const coreLabs={'cd-slice':sliceLab,'cd-pipe':pipeLab,'cd-crit':critLab,'cd-heat':heatLab,'cd-rod':rodLab,'cd-order':orderLab,'cd-cone':coneLab,'cd-decay':decayLab,'cd-ground':groundLab,'cd-grain':grainLab,'cd-dam':damLab};
