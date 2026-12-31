// Figures to play with for fluids at rest: tubes, gates, curved walls, floating bodies, moving tanks, dams and silos.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const G=9.81,range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),rad=q=>q*Math.PI/180;
const dot=(x,y,c,s)=>`<circle cx="${n(x)}" cy="${n(y)}" r="4.5" fill="${c}" stroke="${INK}"/>`+(s?text(x+9,y+5,s,'start',c):'');

const TUBE=[['oil',800],['water',1000],['mercury',13600]];
const tubeLab={
 title:'A bent tube against a pressure',hint:'Drag the pressure. Then choose the liquid in the tube.',height:()=>430,start:{p:3,k:1},demo:u=>({p:snap(mix(0,8,wave(u)),.25),k:1}),
 facts:({p,k})=>({h:p*1000/(TUBE[k][1]*G)}),
 draw(s,W){const f=this.facts(s),a=W*.34,b=W*.6,y0=126,z=Math.min(94,f.h/2*92),c=[WARM,BLUE,MUTED][s.k],r=8;let o=rect(a-r,20,2*r,198,'var(--paper)',1)+rect(b-r,20,2*r,198,'var(--paper)',1);return o+`<path d="M${n(a)} ${n(y0+z)}V210Q${n(a)} 226 ${n(a+16)} 226H${n(b-16)}Q${n(b)} 226 ${n(b)} 210V${n(y0-z)}" fill="none" stroke="${c}" stroke-width="15" stroke-opacity=".75"/>`+rect(24,20,a-r-24,30,WARM,.3)+text(30,40,`${num(s.p,2)} kPa`,'start')+text(b+14,34,'open','start',MUTED)+line(a+10,y0+z,b+34,y0+z,MUTED,1,dash)+line(b+34,y0+z,b+34,y0-z,INK,1.6)+text(b+40,y0+5,f.h<1?num(1000*f.h,0)+' mm':num(f.h,2)+' m','start',c)+rail(0,30,W).draw(290,'Pressure above that of the air',num(s.p,2)+' kPa','0','30 kPa')+rail(0,2,W).draw(364,'Liquid',TUBE[s.k][0],'oil','mercury')},
 grips(s,W){return [grip('p',rail(0,30,W).at(s.p),290,'Pressure',num(s.p,2)+' kPa'),grip('k',rail(0,2,W).at(s.k),364,'Liquid',TUBE[s.k][0])]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(0,30,W).of(x),.25),0,30)}:{...s,k:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){const f=this.facts(s);return `The column of ${TUBE[s.k][0]} must carry the pressure: h = ${num(1000*s.p,0)}/(${TUBE[s.k][1]} × 9.81) = ${num(f.h,3)} m. ${f.h>2?'This needs a tube higher than a room. Take a heavier liquid.':f.h>0&&f.h<.01?'You can hardly read this. Take a lighter liquid.':''} The width of the tube does not matter.`},
 goals:[{text:'Measure 20 kPa or more with a tube shorter than 250 mm.',done(s){return s.p>=20&&tubeLab.facts(s).h<.25}},{text:'Measure 0.5 kPa with 60 mm or more.',done(s){return s.p===.5&&tubeLab.facts(s).h>=.06}}],
};

const wallLab={
 title:'Water against a wall',hint:'Drag the water level.',height:()=>360,start:{H:2},demo:u=>({H:snap(mix(1,7,wave(u)),.25)}),
 facts:({H})=>({p:G*H,F:G*H*H/2,M:G*H**3/6}),
 draw(s,W){const f=this.facts(s),b=246,k=26,x=W*.56,t=b-s.H*k,w=p=>p*1.05;return rect(20,t,x-20,b-t,BLUE,.22)+rect(x,30,16,b-30,INK,.45)+area([[x,t],[x,b],[x-w(f.p),b]],BLUE,.35)+range(.2,1,4).map(q=>arrow(x-w(f.p*q),t+q*(b-t),x-1,t+q*(b-t),BLUE,1.8)).join('')+line(20,b,W-20,b,INK,3)+arrow(x-80,b-s.H*k/3,x-1,b-s.H*k/3,WARM,5)+text(W-14,60,`F = ${num(f.F,0)} kN`,'end',WARM)+text(W-14,84,'per metre','end',MUTED)+text(W-14,124,`${num(f.p,0)} kPa`,'end',BLUE)+text(W-14,148,'at the bottom','end',MUTED)+bar(W,304,'Moment at the foot',f.M/900,INK,num(f.M,0)+' kN·m per metre')},
 grips(s,W){return [grip('H',50,246-s.H*26,'Water level',num(s.H,2)+' m')]},
 move(s,id,x,y){return {H:clamp(snap((246-y)/26,.25),.5,8)}},
 says(s){const f=this.facts(s);return `The pressure grows evenly down to ${num(f.p,0)} kPa. The mean is half of it, and the area grows with H. So the force grows with H², and the moment even with H³. The force acts at one third of the height: ${num(s.H/3,2)} m.`},
 goals:[{text:'Find the level at which the force is four times that of 2 m.',done:s=>s.H===4},{text:'Find the level at which the moment is 27 times that of 2 m.',done:s=>s.H===6}],
};

const sq=(b,d,kg,q)=>{const t=Math.tan(rad(q)),BM=b*b/12/d;return {BM,GM:BM+d/2-kg,yB:BM*t,zB:d/2+BM*t*t/2,GZ:Math.sin(rad(q))*(BM+d/2-kg+BM*t*t/2)}};
const shipLab={
 title:'Why a ship comes back',hint:'Lean the ship. Then change its width and the height of its centre of gravity.',height:()=>430,start:{q:8,b:9,g:2.5},demo:u=>({q:14*Math.sin(2*Math.PI*u),b:9,g:2.5}),
 facts:({q,b,g})=>sq(b,2,g,q),
 draw(s,W){const f=this.facts(s),k=Math.min(17,(W-70)/12),cx=W/2,wy=118,Q=rad(s.q),R=(x,z)=>[cx+k*(x*Math.cos(Q)+(z-2)*Math.sin(Q)),wy-k*((z-2)*Math.cos(Q)-x*Math.sin(Q))],B=R(f.yB,f.zB),C=R(0,s.g);const mz=f.zB+f.yB/Math.max(1e-6,Math.abs(Math.tan(Q)))*Math.sign(Math.tan(Q)||1);return rect(20,wy,W-40,74,BLUE,.22)+area([R(-s.b/2,0),R(s.b/2,0),R(s.b/2,4),R(-s.b/2,4)],MUTED,.35)+line(...R(0,0),...R(0,5.4),MUTED,1,dash)+arrow(B[0],B[1]+2,B[0],B[1]-44,BLUE,3.4)+arrow(C[0],C[1],C[0],C[1]+44,WARM,3.4)+dot(...B,BLUE)+dot(...C,WARM)+text(20,212,`GM = ${num(f.GM,2)} m`,'start',f.GM>0?BLUE:WARM)+text(W-14,212,Math.abs(s.q)<.5?'upright':f.GZ*s.q>0?'comes back':'leans on','end',f.GZ*s.q>0?BLUE:WARM)+rail(-15,15,W).draw(256,'Lean',num(s.q,0)+'°','','')+rail(4,12,W).draw(322,'Width',num(s.b,1)+' m','','')+rail(.5,5,W).draw(388,'Centre of gravity above the bottom',num(s.g,1)+' m','','')},
 grips(s,W){return [grip('q',rail(-15,15,W).at(s.q),256,'Lean',num(s.q,0)+'°'),grip('b',rail(4,12,W).at(s.b),322,'Width',num(s.b,1)+' m'),grip('g',rail(.5,5,W).at(s.g),388,'Centre of gravity',num(s.g,1)+' m')]},
 move(s,id,x,y,W){const [a,b,d]={q:[-15,15,1],b:[4,12,.5],g:[.5,5,.1]}[id];return {...s,[id]:clamp(snap(rail(a,b,W).of(x),d),a,b)}},
 says(s){const f=this.facts(s);return `The side that sinks deeper gets more buoyancy. So B (blue) moves to this side by ${num(Math.abs(f.yB),2)} m. ${f.GM>0?'It moves further than G (red). The two forces turn the ship back.':'But G (red) has moved further. The two forces turn the ship over.'} BM = b²/(12·d) = ${num(f.BM,2)} m. (Draught 2 m)`},
 goals:[{text:'Tip the ship over by raising its load only.',done(s){return s.b===9&&shipLab.facts(s).GM<0}},{text:'With G at 3.5 m or higher, make it stable again.',done(s){return s.g>=3.5&&shipLab.facts(s).GM>.1}}],
};

const tiltLab={
 title:'Read a tiny pressure',hint:'Lay the tube down. The height stays, the length grows.',height:()=>370,start:{a:60,p:150},demo:u=>({a:snap(mix(80,8,wave(u)),1),p:150}),
 facts:({a,p})=>({h:p/(800*G)*1000,L:p/(800*G)*1000/Math.sin(rad(a))}),
 draw(s,W){const f=this.facts(s),x0=70,y0=170,k=Math.min((W-110)/360,1.5),T=Math.min(360*k,140/Math.sin(rad(s.a))),X=d=>x0+d*Math.cos(rad(s.a)),Y=d=>y0-d*Math.sin(rad(s.a)),d=Math.min(T,f.L*k);return rect(24,y0-4,46,30,WARM,.6)+line(x0-4,y0+4,X(T),Y(T),MUTED,12)+line(x0-4,y0+4,X(T),Y(T),'var(--paper)',9)+line(x0-4,y0+4,X(d),Y(d),WARM,8)+line(x0,y0,W-20,y0,MUTED,1,dash)+line(X(d),Y(d),X(d),y0,BLUE,1.6)+text(24,216,`height ${num(f.h,1)} mm`,'start',BLUE)+text(W-14,216,`length ${num(f.L,0)} mm`,'end',WARM)+rail(4,90,W).draw(268,'Angle of the tube',num(s.a,0)+'°','4°','90°')+rail(0,400,W).draw(336,'Pressure',num(s.p,0)+' Pa','0','400 Pa')},
 grips(s,W){return [grip('a',rail(4,90,W).at(s.a),268,'Angle',num(s.a,0)+'°'),grip('p',rail(0,400,W).at(s.p),336,'Pressure',num(s.p,0)+' Pa')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(4,90,W).of(x),1),4,90)}:{...s,p:clamp(snap(rail(0,400,W).of(x),10),0,400)}},
 says(s){const f=this.facts(s);return `${num(s.p,0)} Pa lift oil (800 kg/m³) by ${num(f.h,1)} mm, whatever the angle is. Along the tube, this is ${num(f.L,0)} mm: ${num(1/Math.sin(rad(s.a)),1)} times as long. ${s.a<8?'But now, an error of 1° in the angle changes the result by a tenth or more.':''}`},
 goals:[{text:'Stretch the reading to five times the height.',done(s){return Math.abs(1/Math.sin(rad(s.a))-5)<.25}},{text:'Read 40 Pa with 50 mm or more.',done(s){return s.p===40&&tiltLab.facts(s).L>=50}}],
};

const gateLab={
 title:'A gate that leans',hint:'Drag the gate deeper. Then change its angle.',height:()=>410,start:{t:1,a:60},demo:u=>({t:snap(mix(0,3,wave(u)),.1),a:60}),
 // 2 m long along the slope, 1 m wide
 facts({t,a}){const S=Math.sin(rad(a)),hc=t+S,yc=t/S+1;return {hc,F:G*hc*2,e:1/3/yc,p1:G*t,p2:G*(t+2*S)}},
 draw(s,W){const f=this.facts(s),k=34,x0=W*.62,y0=40,C=Math.cos(rad(s.a)),S=Math.sin(rad(s.a)),P=(d,v)=>[x0-(d-1)*k*C-v*S,y0+(s.t+d*S)*k-v*C],q=p=>p*.9,E=1+f.e;return rect(20,y0,W-40,190,BLUE,.13)+line(20,y0,W-20,y0,BLUE,2)+area([P(0,0),P(2,0),P(2,q(f.p2)),P(0,q(f.p1))],BLUE,.4)+line(...P(0,0),...P(2,0),INK,6)+dot(...P(1,0),MUTED)+arrow(...P(E,q(f.p1+(f.p2-f.p1)*E/2)+30),...P(E,3),WARM,5)+text(24,200,`F = ${num(f.F,1)} kN`,'start',WARM)+text(W-26,200,`${num(1000*f.e,0)} mm below the middle`,'end',WARM)+rail(0,3,W).draw(288,'Depth of the upper edge',num(s.t,1)+' m','0','3 m')+rail(15,90,W).draw(362,'Angle to the level',num(s.a,0)+'°','15°','90°')},
 grips(s,W){return [grip('t',rail(0,3,W).at(s.t),288,'Upper edge',num(s.t,1)+' m'),grip('a',rail(15,90,W).at(s.a),362,'Angle',num(s.a,0)+'°')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(0,3,W).of(x),.1),0,3)}:{...s,a:clamp(snap(rail(15,90,W).of(x),5),15,90)}},
 says(s){const f=this.facts(s);return `The middle (grey) lies ${num(f.hc,2)} m deep, so F = 9.81 × ${num(f.hc,2)} × 2 m². The force acts lower, because the pressure is larger there. ${s.t===0?'With the edge at the surface, the pressure is a triangle: two thirds down.':f.e<.12?'At this depth, the pressure is almost even, and the force is close to the middle.':''}`},
 goals:[{text:'Move the force as far from the middle as possible.',done(s){return gateLab.facts(s).e>.33}},{text:'Reach 60 kN on the gate.',done(s){return Math.abs(gateLab.facts(s).F-60)<1.2}}],
};

const curveLab={
 title:'Split the force on a curved wall',hint:'Change the radius. Then move the water to the other side.',height:()=>420,start:{R:2,k:0},demo:u=>({R:snap(mix(1,4,wave(u)),.1),k:0}),
 facts:({R,k})=>({h:G*R*R/2,v:G*Math.PI*R*R/4,F:G*R*R*Math.hypot(.5,Math.PI/4),a:Math.atan(Math.PI/2)*180/Math.PI}),
 draw(s,W){const f=this.facts(s),k=36,r=s.R*k,cx=W/2-60,y0=36,q=rad(f.a),px=cx+r*Math.cos(q),py=y0+r*Math.sin(q),arc=range(0,90,24).map(a=>[cx+r*Math.cos(rad(a)),y0+r*Math.sin(rad(a))]);const inside=s.k===0;let o=inside?area([[24,y0],...arc,[24,y0+r]],BLUE,.25,'none'):area([...arc.slice().reverse(),[W-24,y0],[W-24,y0+r]],BLUE,.25,'none');o+=pathOf(arc,INK,5)+(inside?line(24,y0+r,cx,y0+r,INK,3):line(cx,y0+r,W-24,y0+r,INK,3));const L=52,dx=L*Math.cos(q),dy=L*Math.sin(q);o+=inside?arrow(px-dx,py-dy,px-2,py-3,WARM,5):arrow(px+dx,py+dy,px+3,py+4,WARM,5);return o+line(cx,y0,px,py,MUTED,1,dash)+dot(cx,y0,INK)+text(20,212,`${num(f.h,1)} kN ${inside?'→':'←'}`,'start',BLUE)+text(W/2,212,`${num(f.v,1)} kN ${inside?'↓':'↑'}`,'middle',BLUE)+text(W-14,212,`${num(f.F,1)} kN`,'end',WARM)+bar(W,250,'Whole force per metre of length',f.F/150,WARM,num(f.F,0)+' kN')+rail(.5,4,W).draw(312,'Radius',num(s.R,1)+' m','0.5','4 m')+rail(0,1,W).draw(380,'The water is',s.k?'below the curve':'above the curve','above','below')},
 grips(s,W){return [grip('R',rail(.5,4,W).at(s.R),312,'Radius',num(s.R,1)+' m'),grip('k',rail(0,1,W).at(s.k),380,'Water',s.k?'below':'above')]},
 move(s,id,x,y,W){return id==='R'?{...s,R:clamp(snap(rail(.5,4,W).of(x),.1),.5,4)}:{...s,k:rail(0,1,W).of(x)>.5?1:0}},
 says(s){return `Level part: as on a flat wall of ${num(s.R,1)} m. Upright part: the weight of ${s.k?'the water that is missing above the curve. It pushes up':'the water above the curve. It pushes down'}. The whole force points ${s.k?'to':'away from'} the centre of the circle, because each small push does.`},
 goals:[{text:'Reach 100 kN per metre.',done(s){return Math.abs(curveLab.facts(s).F-100)<4}},{text:'Let the water push up.',done:s=>s.k===1}],
};

const openLab={
 title:'A gate that opens by itself',hint:'Raise the water. Then move the hinge.',height:()=>370,start:{H:1.2,c:.8},demo:u=>({H:snap(mix(.8,3.6,wave(u)),.05),c:.8}),
 facts({H,c}){const F=H<=2?G*H*H/2:G*(H-1)*2,z=H<=2?H/3:1-1/(3*(H-1)),lim=c<2/3?3*c:1+1/(3*(1-c));return {F,z,M:F*(z-c),lim,open:z>c}},
 draw(s,W){const f=this.facts(s),b=220,k=46,x=W*.6,h=b-s.c*k,q=f.open?rad(-26):0,P=v=>[x+(v-s.c)*k*Math.sin(-q),h-(v-s.c)*k*Math.cos(q)];return rect(20,b-s.H*k,x-20,s.H*k,BLUE,.22)+(f.open?area([[x,b],[x+70,b],[x,b-26]],BLUE,.3,'none'):'')+(s.H>2?rect(x-3,b-s.H*k-14,8,(s.H-2)*k+12,MUTED,.5):'')+line(20,b,W-20,b,INK,3)+line(...P(0),...P(2),INK,7)+`<circle cx="${n(x)}" cy="${n(h)}" r="7" fill="var(--paper)" stroke="${INK}" stroke-width="3"/>`+arrow(x-74,b-f.z*k,x-5,b-f.z*k,WARM,5)+text(W-14,50,f.open?'open':'closed','end',f.open?WARM:BLUE)+text(W-14,76,`force ${num(f.F,0)} kN`,'end',WARM)+text(W-14,102,`at ${num(f.z,2)} m`,'end',WARM)+rail(.4,.95,W).draw(300,'Height of the hinge',num(s.c,2)+' m','0.4','0.95 m')},
 grips(s,W){return [grip('H',50,220-s.H*46,'Water level',num(s.H,2)+' m'),grip('c',rail(.4,.95,W).at(s.c),300,'Hinge',num(s.c,2)+' m')]},
 move(s,id,x,y,W){return id==='H'?{...s,H:clamp(snap((220-y)/46,.05),.4,4)}:{...s,c:clamp(snap(rail(.4,.95,W).of(x),.05),.4,.95)}},
 says(s){const f=this.facts(s);return f.open?`The force now acts above the hinge (${num(f.z,2)} m over ${num(s.c,2)} m). It pushes the upper half out, and the water runs off. No motor, no sensor.`:`The force acts below the hinge and keeps the gate shut. With rising water, it moves up towards the middle of the gate. This gate opens at ${num(f.lim,2)} m.`},
 goals:[{text:'With the hinge at 0.80 m, find the level at which it just opens.',done(s){return Math.abs(s.c-.8)<.001&&Math.abs(s.H-openLab.facts(s).lim)<.05}},{text:'Build a gate that opens before the water reaches 1.6 m.',done(s){const f=openLab.facts(s);return f.open&&s.H<=1.6}}],
};

const logLab={
 title:'Will the log float upright?',hint:'Drag the point: how light is the wood, how tall is the cylinder?',height:()=>370,start:{s:.6,h:.4},demo:u=>({s:.6,h:snap(mix(.3,1.2,wave(u)),.05)}),
 facts({s,h}){const lim=1/Math.sqrt(8*s*(1-s));return {lim,ok:h<lim,GM:1/(16*s*h)-h*(1-s)/2}},
 draw(s,W){const g=axes(W,236,196,0,1,0,2,[.2,.4,.6,.8],[.5,1,1.5,2].filter(v=>v%1===0),'density compared with water','height/diameter'),f=this.facts(s),P=range(.02,.98,80).map(v=>[v,1/Math.sqrt(8*v*(1-v))]).filter(q=>q[1]<=2).map(q=>[g.X(q[0]),g.Y(q[1])]),y=314,d=34,H=s.h*d,q=f.ok?0:rad(90),cx=W*.3,c=(x,z)=>[cx+x*Math.cos(q)+z*Math.sin(q),y-z*Math.cos(q)+x*Math.sin(q)],sub=f.ok?s.s*H:s.s*d,z0=f.ok?-sub:-H/2;const body=f.ok?[[cx-d/2,y+sub],[cx+d/2,y+sub],[cx+d/2,y+sub-H],[cx-d/2,y+sub-H]]:[[cx-H/2,y+sub],[cx+H/2,y+sub],[cx+H/2,y+sub-d],[cx-H/2,y+sub-d]];return g.svg+area([...P,[g.X(1),g.Y(0)],[g.X(0),g.Y(0)]],BLUE,.16,'none')+pathOf(P,BLUE,3)+text(g.X(.5),g.Y(.22),'stands','middle',BLUE)+text(g.X(.5),g.Y(1.4),'falls over','middle',WARM)+rect(20,y,W-40,36,BLUE,.2)+area(body,WARM,.6)+text(W-26,y+24,`GM ${num(f.GM,2)} diameters`,'end')},
 grips(s,W){const g=axes(W,236,196,0,1,0,2,[],[],'','');return [grip('p',g.X(s.s),g.Y(s.h),'Log',`${num(1000*s.s,0)} kg/m³, H/d = ${num(s.h,2)}`)]},
 move(s,id,x,y,W){const g=axes(W,236,196,0,1,0,2,[],[],'','');return {s:clamp(snap(g.ix(x),.02),.04,.96),h:clamp(snap(g.iy(y),.05),.1,2)}},
 says(s){const f=this.facts(s);return `At this density, the log may be ${num(f.lim,2)} diameters tall. ${f.ok?'So it stands.':'So it lies down.'} Half-heavy wood is the worst case. Very light wood has a wide base on the water. Very heavy wood has G and B close together.`},
 goals:[{text:'Let a log that is as tall as wide (H/d = 1) stand.',done(s){return s.h===1&&logLab.facts(s).ok}},{text:'Find the tallest log that stands at 500 kg/m³.',done(s){return s.s===.5&&s.h===.7}}],
};

const pullLab={
 title:'The tank drives off',hint:'Drag the acceleration. Then change the filling.',height:()=>380,start:{a:2,f:.5},demo:u=>({a:snap(mix(0,8,wave(u)),.25),f:.5}),
 // 2 m long, 1 m high
 facts({a,f}){const t=a/G,dry=f-t<0,back=dry?Math.sqrt(4*f*t):f+t,x=dry?back/t:2;return {t,dry,back,x,q:Math.atan(t)*180/Math.PI,spill:back>1.0001,p:G*back}},
 draw(s,W){const f=this.facts(s),k=(W-110)/2,x0=44,b=170,H=108,h=Math.min(1.12,f.back)*H,fr=f.dry?0:(s.f-f.t)*H;return area([[x0,b],[x0,b-h],[x0+f.x*k,b-fr],[x0+f.x*k,b]],BLUE,.4,'none')+line(x0,b-H,x0,b,INK,4)+line(x0,b,x0+2*k,b,INK,4)+line(x0+2*k,b,x0+2*k,b-H,INK,4)+line(x0,b-s.f*H,x0+2*k,b-s.f*H,MUTED,1,dash)+`<circle cx="${n(x0+40)}" cy="${b+13}" r="10" fill="${MUTED}"/><circle cx="${n(x0+2*k-40)}" cy="${b+13}" r="10" fill="${MUTED}"/>`+(s.a>0?arrow(x0+2*k+8,b-40,x0+2*k+12+s.a*4,b-40,WARM,4):'')+text(20,34,f.spill?'it spills':`tilt ${num(f.q,0)}°`,'start',f.spill?WARM:BLUE)+text(W-14,34,`back wall ${num(f.p,1)} kPa`,'end',BLUE)+rail(0,9,W).draw(258,'Acceleration',num(s.a,2)+' m/s²','0','9 m/s²')+rail(.1,.95,W).draw(332,'Filling',num(100*s.f,0)+'%','10%','95%')},
 grips(s,W){return [grip('a',rail(0,9,W).at(s.a),258,'Acceleration',num(s.a,2)+' m/s²'),grip('f',rail(.1,.95,W).at(s.f),332,'Filling',num(100*s.f,0)+'%')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,9,W).of(x),.25),0,9)}:{...s,f:clamp(snap(rail(.1,.95,W).of(x),.05),.1,.95)}},
 says(s){const f=this.facts(s);return `The water feels g downwards and a to the back. Its surface stands at a right angle to both together: tan α = ${num(s.a,2)}/9.81. ${f.dry?'The front of the floor is dry now.':f.spill?'':'The middle keeps its level.'} An open tanker with a full load may speed up only gently.`},
 goals:[{text:'Find the acceleration at which a half-full tank just begins to spill.',done(s){return s.f===.5&&s.a>=4.75&&s.a<=5}},{text:'Dry the front of the floor without spilling.',done(s){const f=pullLab.facts(s);return f.dry&&!f.spill}}],
};

const spinLab={
 title:'A bucket that turns',hint:'Turn it faster.',height:()=>370,start:{w:4,f:.2},demo:u=>({w:snap(mix(0,14,wave(u)),.5),f:.2}),
 // Radius 0.2 m, height 0.4 m
 facts({w,f}){const z=w*w*.04/(2*G),dry=z/2>f,wall=dry?w*.2*Math.sqrt(f/G):f+z/2,r0=dry?Math.sqrt(Math.max(0,.04-2*G*wall/(w*w))):0;return {z,dry,wall,mid:dry?0:f-z/2,r0,spill:wall>.4,p:G*wall}},
 draw(s,W){const f=this.facts(s),k=330,cx=W*.42,b=196,Z=r=>Math.max(0,f.dry?s.w*s.w*(r*r-f.r0*f.r0)/(2*G):f.mid+s.w*s.w*r*r/(2*G)),P=range(-.2,.2,40).map(r=>[cx+r*k,b-Math.min(.43,Z(r))*k]);return area([[cx-.2*k,b],...P,[cx+.2*k,b]],BLUE,.4,'none')+pathOf(P,BLUE,3)+line(cx-.2*k,b-.4*k,cx-.2*k,b,INK,4)+line(cx-.2*k,b,cx+.2*k,b,INK,4)+line(cx+.2*k,b,cx+.2*k,b-.4*k,INK,4)+line(cx-.2*k,b-s.f*k,cx+.2*k,b-s.f*k,MUTED,1,dash)+text(W-12,70,`wall ${num(100*f.wall,0)} cm`,'end',BLUE)+text(W-12,96,f.dry?'middle dry':`middle ${num(100*f.mid,0)} cm`,'end',BLUE)+text(W-12,130,f.spill?'it spills':'','end',WARM)+rail(0,20,W).draw(262,'Speed of turning',num(s.w,1)+' rad/s','0','20 rad/s')+rail(.05,.35,W).draw(332,'Filling',num(100*s.f,0)+' cm','5','35 cm')},
 grips(s,W){return [grip('w',rail(0,20,W).at(s.w),262,'Turning',num(s.w,1)+' rad/s'),grip('f',rail(.05,.35,W).at(s.f),332,'Filling',num(100*s.f,0)+' cm')]},
 move(s,id,x,y,W){return id==='w'?{...s,w:clamp(snap(rail(0,20,W).of(x),.5),0,20)}:{...s,f:clamp(snap(rail(.05,.35,W).of(x),.01),.05,.35)}},
 says(s){const f=this.facts(s);return `At the wall, the pull to the outside is ${num(s.w*s.w*.2/G,1)} times g. The surface is a parabola with a height of ω²R²/2g = ${num(100*f.z,0)} cm. ${f.dry?'The bottom shows a dry circle.':'The wall gains exactly what the middle loses.'} Telescope mirrors are cast in this way.`},
 goals:[{text:'Find the speed at which the middle just gets dry (20 cm of water).',done(s){return Math.abs(s.f-.2)<.001&&s.w>=13.5&&s.w<=14.5}},{text:'Dry the middle without spilling.',done(s){const f=spinLab.facts(s);return f.dry&&!f.spill}}],
};

const slopLab={
 title:'Loose water in a ship',hint:'Make the tank wider. Then put walls into it.',height:()=>390,start:{w:6,k:1},demo:u=>({w:snap(mix(2,10,wave(u)),.5),k:1}),
 // Ship: 10 m wide, 1200 m³ under water, GM 0.8 m with solid load. Tank 20 m long, water, half full
 facts({w,k}){const loss=20*w**3/12/k**2/1200;return {loss,GM:.8-loss}},
 draw(s,W){const f=this.facts(s),q=rad(f.GM>0?9:19),k=Math.min(22,(W-70)/11),cx=W/2,wy=112,R=(x,z)=>[cx+k*(x*Math.cos(q)+z*Math.sin(q)),wy-k*(z*Math.cos(q)-x*Math.sin(q))],T=Math.tan(q);let o='';const c=s.w/s.k;for(let i=0;i<s.k;i++){const a=-s.w/2+i*c,b=a+c,m=(a+b)/2,z=x=>clamp(-1.6+(x-m)*T,-2.6,-.6);o+=area([R(a,-2.6),R(b,-2.6),...range(b,a,12).map(x=>R(x,z(x)))],WARM,.65,'none')+area([R(a,-2.6),R(b,-2.6),R(b,-.6),R(a,-.6)],WARM,.05)}return rect(20,wy,W-40,86,BLUE,.18)+area([R(-5,-3),R(5,-3),R(5,1.6),R(-5,1.6)],MUTED,.25)+o+bar(W,236,'GM with the loose water',Math.max(0,f.GM)/.8,f.GM>.3?BLUE:WARM,num(f.GM,2)+' m')+rail(2,10,W).draw(294,'Width of the tank',num(s.w,1)+' m','2','10 m')+rail(1,5,W).draw(360,'Rooms side by side',num(s.k,0),'','')},
 grips(s,W){return [grip('w',rail(2,10,W).at(s.w),294,'Width',num(s.w,1)+' m'),grip('k',rail(1,5,W).at(s.k),360,'Rooms',num(s.k,0))]},
 move(s,id,x,y,W){return id==='w'?{...s,w:clamp(snap(rail(2,10,W).of(x),.5),2,10)}:{...s,k:clamp(Math.round(rail(1,5,W).of(x)),1,5)}},
 says(s){const f=this.facts(s);return `The water runs to the lower side and pulls the ship further over. This takes ${num(f.loss,2)} m from GM. The width counts with its cube. ${s.k>1?`${num(s.k,0)} rooms divide the loss by ${num(s.k*s.k,0)}.`:'One wall in the middle would leave only a quarter.'} ${f.GM<0?'This ship turns over.':''}`},
 goals:[{text:'Make the ship unstable.',done(s){return slopLab.facts(s).GM<0}},{text:'Keep GM above 0.6 m with a tank of 10 m.',done(s){return s.w===10&&slopLab.facts(s).GM>.6}}],
};

const damLab={
 title:'Water pushes, and water lifts',hint:'Make the dam thicker. Then drain the water below it.',height:()=>400,start:{B:18,u:100},demo:u=>({B:snap(mix(14,34,wave(u)),1),u:100}),
 // Triangle, 30 m high, concrete 2.4, friction 0.7
 facts({B,u}){const F=.5*G*900,V=.5*G*2.4*B*30,U=u/100*.5*G*B*30;return {F,V,U,S:.7*(V-U)/F}},
 draw(s,W){const f=this.facts(s),k=3.6,b=150,x=W*.3,w=s.B*k,h=30*k,go=f.S<1?14:0;return rect(20,b-h,x-20+go,h,BLUE,.22)+line(20,b,W-20,b,INK,3)+area([[x+go,b-h],[x+go,b],[x+go+w,b]],MUTED,.4)+(s.u>0?area([[x+go,b],[x+go,b+44*s.u/100],[x+go+w,b]],BLUE,.4):'')+arrow(x+go-70,b-h/3,x+go-2,b-h/3,BLUE,5)+arrow(x+go+w/3,b-h/3,x+go+w/3,b-6,WARM,5)+text(W-14,50,f.S<1?'it slides':f.S<1.5?'too little reserve':'safe','end',f.S<1.5?WARM:BLUE)+bar(W,250,'Friction compared with the push',f.S/2.5,f.S<1?WARM:BLUE,num(f.S,2)+' ×')+rail(12,50,W).draw(310,'Width of the foot',num(s.B,0)+' m','12','50 m')+rail(0,100,W).draw(376,'Water pressure below the dam',num(s.u,0)+'%','','')},
 grips(s,W){return [grip('B',rail(12,50,W).at(s.B),310,'Foot',num(s.B,0)+' m'),grip('u',rail(0,100,W).at(s.u),376,'Uplift',num(s.u,0)+'%')]},
 move(s,id,x,y,W){return id==='B'?{...s,B:clamp(snap(rail(12,50,W).of(x),1),12,50)}:{...s,u:clamp(snap(rail(0,100,W).of(x),5),0,100)}},
 says(s){const f=this.facts(s);return `Push: ${num(f.F/1000,1)} MN per metre. Weight: ${num(f.V/1000,1)} MN. Water in cracks below lifts with ${num(f.U/1000,1)} MN, and only the rest presses on the rock. ${s.u===100?'This takes 42% of the weight. A drain near the water side helps more than much concrete.':''}`},
 goals:[{text:'Without any drain, make the dam safe (1.5 or more).',done(s){return s.u===100&&damLab.facts(s).S>=1.5}},{text:'Make it safe with a foot of 30 m or less.',done(s){return s.B<=30&&damLab.facts(s).S>=1.5}}],
};

const siloLab={
 title:'Grain is not a liquid',hint:'Fill the silo. Then change its width.',height:()=>420,start:{z:6,D:4},demo:u=>({z:snap(mix(1,28,wave(u)),.5),D:4}),
 // 8 kN/m³, friction × side ratio 0.2
 facts({z,D}){const L=8*D/.8,p=L*(1-Math.exp(-.8*z/D));return {p,L,liq:8*z,wall:1-p/(8*z)}},
 draw(s,W){const f=this.facts(s),b=204,k=5.6,w=s.D*9,x=30,g=axes(W,204,164,0,30,0,120,[],[40,80,120],'','');const X=v=>W*.52+v/30*(W*.44-14),Y=p=>b-p/120*160;return rect(x+40-w/2,b-s.z*k,w,s.z*k,WARM,.5)+line(x+40-w/2,b-30*k,x+40-w/2,b,INK,3)+line(x+40+w/2,b-30*k,x+40+w/2,b,INK,3)+line(x+40-w/2,b,x+40+w/2,b,INK,3)+line(X(0),b,X(30),b,INK,1.6)+line(X(0),b,X(0),b-166,INK,1.6)+text(X(0)-6,Y(100)+5,'100','end',MUTED)+text(X(0)-6,Y(50)+5,'50','end',MUTED)+text(X(0)+6,34,'kPa at the bottom','start',MUTED)+line(X(0),Y(0),X(15),Y(120),BLUE,2,dash)+pathOf(range(0,30,50).map(z=>[X(z),Y(siloLab.facts({z:Math.max(z,.01),D:s.D}).p)]),WARM,3)+text(X(15)+4,Y(108),'liquid','start',BLUE)+text(20,234,`bottom ${num(f.p,0)} kPa`,'start',WARM)+text(W-14,234,`walls carry ${num(100*f.wall,0)}%`,'end')+rail(1,30,W).draw(296,'Height of the grain',num(s.z,1)+' m','1','30 m')+rail(2,8,W).draw(370,'Diameter',num(s.D,1)+' m','2','8 m')+`<circle cx="${n(X(s.z))}" cy="${n(Y(f.p))}" r="5" fill="${WARM}" stroke="${INK}"/>`},
 grips(s,W){return [grip('z',rail(1,30,W).at(s.z),296,'Height',num(s.z,1)+' m'),grip('D',rail(2,8,W).at(s.D),370,'Diameter',num(s.D,1)+' m')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap(rail(1,30,W).of(x),.5),1,30)}:{...s,D:clamp(snap(rail(2,8,W).of(x),.5),2,8)}},
 says(s){const f=this.facts(s);return `Grain rubs on the walls, and the walls carry a part of it. So the pressure at the bottom never passes ${num(f.L,0)} kPa. A liquid of the same weight would give ${num(f.liq,0)} kPa. This is why sand runs through an hourglass at an even rate. (A simple model)`},
 goals:[{text:'Let the walls carry 80% or more.',done(s){return siloLab.facts(s).wall>=.8}},{text:'Fill 20 m or more, but keep the bottom below 30 kPa.',done(s){return s.z>=20&&siloLab.facts(s).p<30}}],
};
export const hydroLabs={'hyd-tube':tubeLab,'hyd-wall':wallLab,'hyd-ship':shipLab,'hyd-tilt':tiltLab,'hyd-gate':gateLab,'hyd-curve':curveLab,'hyd-open':openLab,'hyd-log':logLab,'hyd-pull':pullLab,'hyd-spin':spinLab,'hyd-slop':slopLab,'hyd-dam':damLab,'hyd-silo':siloLab};
