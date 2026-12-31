// Figures to play with for welding and brazing.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const mm=unit(' mm'),lerp=(T,x)=>{for(let i=1;i<T.length;i++)if(x<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*clamp((x-a)/(c-a),0,1);}return T[T.length-1][1];};
const half=(x,y,a,b,c,o)=>`<path d="M${n(x-a)} ${n(y)}A${n(a)} ${n(b)} 0 0 0 ${n(x+a)} ${n(y)}Z" fill="${c}" fill-opacity="${o}"/>`;

const arcLab=kit([['I',100,350,256,'Current (at 25 V)',v=>v+' A',10],['v',2,15,306,'Speed of the arc',v=>v+' mm/s',1],['e',40,90,356,'Share that reaches the plate',v=>v+'%',5]],{
 title:'How large is the seam?',hint:'Move the arc faster. The plate is 10 mm thick.',H:382,start:{I:200,v:5,e:80},demo:u=>({I:250,v:Math.round(mix(3,14,wave(u))),e:80}),
 facts:({I,v,e})=>{const P=25*I,H=P*e/100/v,A=.06*H;return {P,H,A,d:Math.sqrt(A/1.728)}},
 pic(s,W,f){const x=W/2,y=74,k=7.4,d=f.d*k;return rect(20,y,W-40,74,BLUE,.18)+half(x,y,1.1*d+16,Math.min(74,d+12),WARM,.22)+half(x,y,1.1*d,Math.min(74,d),WARM,.75)+arrow(x,22,x,y-6,WARM,4)+text(x+12,40,`${num(f.P/1000,1)} kW`,'start',INK)+text(20,168,`seam ${num(f.A,0)} mm²`,'start',WARM)+text(W-20,168,'light: hot, not melted','end',MUTED)+bar(W,212,'Heat for each mm of seam',f.H/2000,WARM,num(f.H,0)+' J')},
 talk:(s,f)=>f.d>=10?'The seam goes through the whole plate. It may drop out below.':'Heat per mm = power that arrives, divided by speed. A faster arc leaves a thinner seam, and less heat beside it.',
 goals:[['Melt through the whole plate.',(s,f)=>f.d>=10],['Use 6 kW or more, with at most 500 J/mm.',(s,f)=>f.P>=6000&&f.H<=500]]});

const zoneLab=kit([['Y',0,20,266,'Distance from the seam',mm,1],['H',300,2000,316,'Heat per mm of seam',v=>v+' J',100]],{
 title:'How hot did this place get?',hint:'Move the point away from the seam.',H:342,start:{Y:2,H:800},demo:u=>({Y:Math.round(mix(0,18,wave(u))),H:1000}),
 facts:({Y,H})=>{const T=y=>25+1/(4.13*.0044*10*y/H+1/1485);return {T:T(Y),at:T,w:(1/705-1/1485)*H/(4.13*.044)}},
 pic(s,W,f){const x0=30,y0=166,w=W-46,X=y=>x0+y/20*w,Y=T=>y0-T/1600*140;return rect(x0,y0-140,X(Math.min(20,f.w))-x0,140,WARM,.16)+box(x0,y0,w,146)+pathOf(range(0,20,60).map(y=>[X(y),Y(f.at(y))]),WARM,3)+line(x0,Y(730),x0+w,Y(730),MUTED,1.4,dash)+text(x0+w,Y(730)-6,'730 °C: steel changes','end',MUTED)+dot(X(s.Y),Y(f.T),BLUE,6)+text(x0+w,y0+15,'mm from the seam','end',MUTED)+text(x0+w,34,'highest temperature','end',WARM)+bar(W,216,'Highest temperature here',f.T/1510,WARM,num(f.T,0)+' °C')},
 talk:(s,f)=>s.Y===0?'This is the edge of the seam. Here the steel just melts.':f.T>=730?`This place belongs to the heat-affected zone. It did not melt, but its structure changed. The zone is ${num(f.w,1)} mm wide.`:'It got warm, but the structure of the steel did not change.',
 goals:[['Find a place outside the zone, at most 4 mm away.',(s,f)=>f.T<730&&s.Y<=4],['Make the zone wider than 7 mm.',(s,f)=>f.w>7]]});

const spotLab=kit([['I',4,16,266,'Current',v=>v+' kA',1],['t',50,400,316,'Time',v=>v+' ms',25]],{
 title:'A weld without a flame',hint:'Raise the current. The resistance is 100 µΩ.',H:342,start:{I:6,t:200},demo:u=>({I:Math.round(mix(5,13,wave(u))),t:200}),
 facts:({I,t})=>{const Q=I*I*1e6*1e-4*t/1000,d=Math.sqrt(4*.3*Q/10/(2*Math.PI));return {Q,d}},
 pic(s,W,f){const x=W/2,k=9,r=f.d*k/2;let o=rect(20,84,W-40,18,BLUE,.25)+rect(20,103,W-40,18,BLUE,.25);
  o+=fill([[x-46,30],[x+46,30],[x+30,82],[x-30,82]],'#c98a4b',.6)+fill([[x-46,175],[x+46,175],[x+30,123],[x-30,123]],'#c98a4b',.6);
  return o+`<ellipse cx="${n(x)}" cy="102.5" rx="${n(r)}" ry="${n(Math.min(16,4+r*.35))}" fill="${WARM}" fill-opacity=".85"/>`+text(24,60,'copper','start',MUTED)+text(24,150,`lens ${num(f.d,1)} mm`,'start',WARM)+arrow(W-40,34,W-40,78,INK,2.4)+arrow(W-40,172,W-40,126,INK,2.4)+bar(W,216,'Heat I²·R·t',f.Q/4000,WARM,num(f.Q,0)+' J')},
 talk:(s,f)=>f.d<4?'The lens is small. This joint tears easily.':f.d>8?'Too much: liquid metal sprays out between the sheets.':'A good lens. The heat appears between the two sheets, because the resistance is largest there.',
 goals:[['Get twice the heat of the start, without more time.',(s,f)=>f.Q>=1440&&s.t<=200],['Make a lens of 5 to 7 mm in 100 ms or less.',(s,f)=>f.d>=5&&f.d<=7&&s.t<=100]]});

const gapLab=kit([['w',5,100,266,'Width of the gap',v=>num(v/100,2)+' mm',5],['a',0,120,316,'Angle of the drop on the metal',v=>v+'°',10]],{
 title:'The filler climbs by itself',hint:'Make the gap narrower.',H:342,start:{w:80,a:40},demo:u=>({w:snap(mix(20,100,wave(u)),5),a:20}),
 facts:({w,a})=>({h:2*1.3*Math.cos(a*Math.PI/180)/(8000*9.81*w/1e5)*1000}),
 pic(s,W,f){const x=W*.36,g=3+s.w*.2,y0=172,H=140,h=clamp(f.h/100,0,1)*H;let o=rect(x-46,y0-H,46,H,BLUE,.3)+rect(x+g,y0-H,46,H,BLUE,.3)+rect(20,y0,x+g+60-20,8,WARM,.7)+rect(x,y0-h,g,h,WARM,.9);
  const c=W-62,y=110,R=26,t=s.a*Math.PI/180,hh=t<.05?2:R*(1-Math.cos(t))/Math.max(.35,Math.sin(t))*(t>Math.PI/2?.8:1);
  o+=line(c-44,y,c+44,y,INK,2)+`<path d="M${n(c-R)} ${y}Q${n(c)} ${n(y-2*hh)} ${n(c+R)} ${y}Z" fill="${WARM}" fill-opacity=".8"/>`+text(c,y+18,s.a<=30?'spreads out':s.a<90?'spreads a little':'stays a ball','middle',MUTED);
  return o+bar(W,216,'Height, joint 100 mm',f.h/100,WARM,f.h<=0?'0 mm':num(f.h,0)+' mm')},
 talk:(s,f)=>f.h<=0?'The liquid does not wet the metal, so it does not enter. Oxide does this. Clean the metal and use a flux.':f.h>=100?'The gap is full. A narrow gap pulls the filler up by capillary force.':'The gap is only partly full. Try half the width: the height doubles.',
 goals:[['Fill the whole gap.',(s,f)=>f.h>=100],['Keep the filler out of a gap of 0.2 mm or less.',(s,f)=>f.h<=0&&s.w<=20]]});

const wireLab=kit([['w',2,16,266,'Wire (1.2 mm) per minute',v=>v+' m',1],['v',2,15,316,'Speed along the seam',v=>v+' mm/s',1]],{
 title:'What goes in must come out',hint:'Feed more wire.',H:342,start:{w:8,v:5},demo:u=>({w:Math.round(mix(3,15,wave(u))),v:5}),
 facts:({w,v})=>{const A=Math.PI*.36*w*1000/60/v;return {A,h:Math.sqrt(2*A)}},
 pic(s,W,f){const x=90,y=168,k=8,h=f.h*k;return rect(x-22,24,22,y-24,BLUE,.28)+rect(x-60,y,W-70,16,BLUE,.28)+fill([[x,y],[x+h,y],[x,y-h]],WARM,.75)+line(x,y,x+h/2,y-h/2,INK,2.4)+text(x+h/2+8,y-h/2-6,`throat ${num(.7071*f.h,1)} mm`,'start',INK)+text(W-12,34,`area ${num(f.A,0)} mm²`,'end',WARM)+bar(W,216,'Leg of the seam',f.h/15,WARM,num(f.h,1)+' mm')},
 talk:(s,f)=>`Area = wire cross-section × wire speed ÷ travel speed. The leg grows only with the root: for twice the leg, you need four times the wire.`,
 goals:[['Double the leg of the start (15.5 mm or more).',(s,f)=>f.h>=15.4],['Lay a leg of 5 to 6 mm at 10 mm/s or more.',(s,f)=>f.h>=5&&f.h<=6&&s.v>=10]]});

const dutyLab=kit([['I',100,500,266,'Current',v=>v+' A',10],['D',1,10,316,'Welding, of every 10 minutes',v=>v+' min',1]],{
 title:'How long may the source work?',hint:'The plate says: 300 A at 60%.',H:342,start:{I:350,D:6},demo:u=>({I:350,D:1+Math.round(9*wave(u))}),
 facts:({I,D})=>({q:I*I*D/10/54000,max:300*Math.sqrt(6/D)}),
 pic(s,W,f){const x0=24,y0=158,w=W-40,k=w/10,h=s.I/500*120;let o='';for(let i=0;i<10;i++)o+=rect(x0+i*k+1,y0-(i<s.D?h:4),k-2,i<s.D?h:4,i<s.D?(f.q>1?WARM:BLUE):MUTED,i<s.D?.6:.3);const y=y0-Math.min(1,f.max/500)*120;return o+line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y,x0+w,y,INK,2,dash)+text(x0+w,y-6,`limit ${num(f.max,0)} A`,'end',INK)+text(x0,y0+18,'ten minutes: weld, then cool','start',MUTED)+bar(W,216,'Heating, compared with the limit',f.q,f.q>1?WARM:BLUE,num(100*f.q,0)+'%')},
 talk:(s,f)=>f.q>1?'Too hot. The copper heats with the square of the current. Weld for less time, or with less current.':'Allowed. The limit follows I²·time = constant, so half the time does not allow twice the current, only 1.41 times.',
 goals:[['Weld without a break, with at least 230 A.',(s,f)=>s.D===10&&s.I>=230&&f.q<=1],['Use 400 A without overheating.',(s,f)=>s.I>=400&&f.q<=1]]});

const mixLab=kit([['c',5,60,256,'Carbon',v=>num(v/100,2)+'%',1],['m',0,200,306,'Manganese',v=>num(v/100,1)+'%',10],['r',0,200,356,'Cr + Mo + V',v=>num(v/100,1)+'%',10]],{
 title:'Is this steel easy to weld?',hint:'Add alloy elements.',H:382,start:{c:20,m:60,r:0},demo:u=>({c:18,m:snap(mix(40,160,wave(u)),10),r:snap(mix(0,120,wave(u)),10)}),
 facts:({c,m,r})=>({a:[c/100,m/600,r/500],ce:c/100+m/600+r/500}),
 pic(s,W,f){const x0=22,k=(W-40)/1.2,y=84;let x=x0,o='';f.a.forEach((v,i)=>{o+=rect(x,y,v*k,40,[INK,BLUE,WARM][i],.6);x+=v*k});return o+line(x0,y+40,x0+1.2*k,y+40,INK,1.6)+[.4,.55].map(v=>line(x0+v*k,y-20,x0+v*k,y+48,MUTED,1.6,dash)).join('')+text(x0+.2*k,y-26,'easy','middle',BLUE)+text(x0+.475*k,y-26,'care','middle',MUTED)+text(x0+.85*k,y-26,'heat the plate first','middle',WARM)+text(x0,y+66,'dark: C','start',INK)+text(x0+74,y+66,'blue: Mn/6','start',BLUE)+text(x0+170,y+66,'copper: Cr…/5','start',WARM)+bar(W,212,'Carbon equivalent',f.ce/1.2,f.ce>.55?WARM:BLUE,num(f.ce,2)+'%')},
 talk:(s,f)=>f.ce<.4?'The zone beside the seam stays soft enough. Weld it as it is.':f.ce<.55?'It can harden. Use dry electrodes, and heat a thick plate a little.':'This steel gets hard and brittle beside the seam. Heat the plate first, and let it cool slowly.',
 goals:[['Get a difficult steel (above 0.55%) with at most 0.15% carbon.',(s,f)=>f.ce>.55&&s.c<=15],['Use 1.5% manganese, and stay easy.',(s,f)=>s.m>=150&&f.ce<.4]]});

const lapLab=kit([['t',5,40,266,'Thickness of the sheet',v=>num(v/10,1)+' mm',5],['L',2,30,316,'Overlap',mm,1]],{
 title:'What breaks first?',hint:'Pull the joint. Then make the overlap longer.',H:342,start:{t:20,L:3},demo:u=>({t:20,L:Math.round(mix(2,14,wave(u)))}),
 facts:({t,L})=>{const a=30*t,b=100*L;return {a,b,F:Math.min(a,b),joint:b<a}},
 pic(s,W,f){const x=W/2,k=4.2,h=Math.max(5,s.t*.9),l=s.L*k,g=f.joint?9:0,y=100;let o=f.joint?rect(20,y-h-3,x+l/2-20-g,h,BLUE,.45)+rect(x-l/2+g,y+3,W-20-x+l/2-g,h,BLUE,.45)+rect(x-l/2+g,y-3,Math.max(2,l-2*g),6,WARM,.4):rect(20,y-h-3,x+l/2-20,h,BLUE,.45)+rect(x-l/2,y+3,(W-20-x)*.45+l/2,h,BLUE,.45)+rect(x+(W-20-x)*.45+10,y+3,(W-20-x)*.55-10,h,BLUE,.45)+rect(x-l/2,y-3,l,6,WARM,.9);
  return o+arrow(60,y-h-18,18,y-h-18,WARM,3)+arrow(W-60,y+h+22,W-18,y+h+22,WARM,3)+text(x,40,f.joint?'the filler shears':'the sheet tears','middle',f.joint?WARM:BLUE)+text(x,178,`sheet ${num(f.a,0)} · joint ${num(f.b,0)} N/mm`,'middle',MUTED)+bar(W,216,'Breaks at, per mm of width',f.F/1200,f.joint?WARM:BLUE,num(f.F,0)+' N')},
 talk:(s,f)=>f.joint?'The filler holds 100 MPa in shear, the sheet 300 MPa in tension. The joint needs a longer overlap.':'The joint is now stronger than the sheet. More overlap brings nothing. With these metals, three times the thickness is enough.',
 goals:[['Let the sheet break first.',(s,f)=>!f.joint],['Do it with a sheet of 3.5 mm or more.',(s,f)=>!f.joint&&s.t>=35]]});

const pointLab=kit([['u',60,90,256,'Open voltage of the source',v=>v+' V',5],['m',10,50,306,'Voltage lost per ampere',v=>num(v/100,2)+' V',5],['L',1,10,356,'Length of the arc',mm,1]],{
 title:'Your hand shakes. Does the current?',hint:'Change the length of the arc.',H:382,start:{u:80,m:20,L:2},demo:u=>({u:80,m:20,L:1+Math.round(8*wave(u))}),
 facts:({u,m,L})=>{const U=20+4*L,I=(u-U)*100/m;return {U,I,P:U*I,best:u*u/4*100/m,dI:400/m}},
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=i=>x0+Math.min(i,700)/700*w,Y=U=>y0-U/100*142;const e=Math.min(700,s.u*100/s.m);return box(x0,y0,w,146)+line(x0,Y(s.u),X(e),Y(s.u-e*s.m/100),BLUE,3)+line(x0,Y(f.U),x0+w,Y(f.U),WARM,3)+(f.I<=700?dot(X(f.I),Y(f.U),INK,6):'')+text(x0+w,Y(f.U)-7,'arc','end',WARM)+text(x0+8,Y(s.u)-7,'source','start',BLUE)+text(x0+w,y0+15,'current','end',MUTED)+text(x0+w,34,`${num(f.I,0)} A, ${num(f.U,0)} V`,'end',INK)+bar(W,212,'Change per mm of length',f.dI/40,WARM,num(f.dI,0)+' A')},
 talk:(s,f)=>`The power is ${num(f.P/1000,1)} kW. The largest one, at half the open voltage, is ${num(f.best/1000,1)} kW. A steep source keeps the current nearly constant.`,
 goals:[['1 mm more length may change the current by at most 10 A.',(s,f)=>f.dI<=10],['Find the arc length with the largest power.',(s,f)=>f.P>=.999*f.best]]});

const coolLab=kit([['T',25,400,266,'Plate before welding',v=>v+' °C',25],['H',500,3000,316,'Heat per mm of seam',v=>v+' J',100]],{
 title:'Slow down the cooling',hint:'This steel gets hard above 30 °C per second.',H:342,start:{T:25,H:1000},demo:u=>({T:snap(mix(25,350,wave(u)),25),H:1000}),
 facts:({T,H})=>{const R=t=>2*Math.PI*.04*(550-t)**2/H;return {R:R(T),at:R}},
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=t=>x0+t/400*w,Y=r=>y0-Math.min(r,100)/100*142;return rect(x0,y0-142,w,Y(30)-(y0-142),WARM,.13)+box(x0,y0,w,146)+pathOf(range(0,400,60).map(t=>[X(t),Y(f.at(t))]),BLUE,3)+line(x0,Y(30),x0+w,Y(30),WARM,1.6,dash)+text(x0+w,Y(30)-7,'hard and brittle above','end',WARM)+dot(X(s.T),Y(f.R),INK,6)+text(x0+w,y0+15,'plate temperature','end',MUTED)+bar(W,216,'Cooling at 550 °C, per second',f.R/100,f.R>30?WARM:BLUE,num(f.R,1)+' °C')},
 talk:(s,f)=>f.R>30?'Too fast. A warmer plate counts with the square of the temperature difference.':'Slow enough. A warm plate and much heat both slow the cooling, but much heat also makes a wide zone.',
 goals:[['Stay below 30 °C/s with at most 1000 J/mm.',(s,f)=>f.R<30&&s.H<=1000],['Stay below 30 °C/s with a cold plate.',(s,f)=>f.R<30&&s.T===25]]});

const echoLab=kit([['t',4,40,266,'Echo after',v=>v+' µs',1],['a',0,70,316,'Angle of the beam',v=>v+'°',5]],{
 title:'Where is the crack?',hint:'The plate is 50 mm thick. Wait for the echo.',H:342,start:{t:6,a:0},demo:u=>({t:Math.round(mix(6,36,u)),a:60}),
 facts:({t,a})=>{const c=a?3.24:5.92,p=c*t/2,q=a*Math.PI/180,z=p*Math.cos(q),m=z%100;return {c,p,x:p*Math.sin(q),z:m>50?100-m:m,raw:z,q}},
 pic(s,W,f){const x0=44,y0=36,k=2.5,P=[[x0,y0]];for(let d=50;d<f.raw;d+=50)P.push([x0+k*d*Math.tan(f.q),y0+(P.length%2?125:0)]);P.push([x0+k*f.x,y0+k*f.z]);return rect(16,y0,W-32,125,BLUE,.16)+rect(x0-12,y0-14,24,14,INK,.7)+pathOf(P,WARM,2.6)+dot(...P[P.length-1],WARM,6)+text(W-20,y0-8,`path ${num(f.p,1)} mm`,'end',MUTED)+text(20,178,`${num(f.x,0)} mm beside the probe`,'start',MUTED)+bar(W,216,'Depth of the flaw',f.z/50,WARM,num(f.z,1)+' mm')},
 talk:(s,f)=>(s.a?'A slanted beam uses shear waves, 3240 m/s. ':'A straight beam uses pressure waves, 5920 m/s. ')+(f.raw>50?'The wave was reflected by the back wall before it met the flaw.':'The sound goes there and back, so the path is speed × time ÷ 2.'),
 goals:[['With a straight beam, find a flaw 30 mm deep (within 1 mm).',(s,f)=>!s.a&&Math.abs(f.z-30)<=1&&f.raw<50],['Look 40 mm to the side, at a depth of 20 to 30 mm.',(s,f)=>f.x>=40&&f.x<=60&&f.z>=20&&f.z<=30]]});

const planeLab=kit([['q',10,85,256,'Angle of the cut',v=>v+'°',1],['h',3,12,306,'Leg of the weld',mm,1],['c',0,1,356,'Force',v=>v?'across the seam':'along the seam',1]],{
 title:'Why 0.707 times the leg?',hint:'Turn the cut. The load is 500 N per mm of seam.',H:382,start:{q:20,h:6,c:0},demo:u=>({q:Math.round(mix(15,80,wave(u))),h:8,c:0}),
 facts:({q,h,c})=>{const g=x=>(Math.sin(x)+Math.cos(x))*(c?Math.sin(x):1),a=q*Math.PI/180,m=c?67.5:45;return {w:h/(Math.sin(a)+Math.cos(a)),tau:500/h*g(a),max:500/h*g(m*Math.PI/180),at:x=>500/h*g(x*Math.PI/180)}},
 pic(s,W,f){const x=28,y=160,k=9.5,h=s.h*k,a=s.q*Math.PI/180,w=f.w*k,X=q=>172+(q-10)/75*(W-184),top=500/3*1.45,Y=t=>160-t/top*110;return fill([[x,y],[x+h,y],[x,y-h]],WARM,.45)+line(x,y+2,x+h+10,y+2,INK,2)+line(x,y,x,Math.min(y-h-6,50),INK,2)+line(x,y,x+w*Math.cos(a),y-w*Math.sin(a),INK,3)+text(x,182,`cut ${num(f.w,1)} mm`,'start',INK)+box(172,160,W-184,120)+pathOf(range(10,85,50).map(q=>[X(q),Y(f.at(q))]),BLUE,2.6)+dot(X(s.q),Y(f.tau),WARM,5)+text(W-12,34,'shear stress','end',BLUE)+text(W-12,176,'angle','end',MUTED)+bar(W,212,'Shear stress in this cut',f.tau/top,WARM,num(f.tau,0)+' MPa')},
 talk:(s,f)=>f.tau>=.999*f.max?(s.c?'This is the worst cut for a cross load: 67.5°, 1.21·F/(h·L). The rule with 0.707·h gives 1.41, so it is on the safe side.':'This is the worst cut: 45°, the thinnest one, 0.707 times the leg.'):'A weld breaks along the cut with the largest stress. Search for it.',
 goals:[['Force along the seam: find the worst cut.',(s,f)=>!s.c&&f.tau>=.9995*f.max],['Force across the seam: find the worst cut.',(s,f)=>s.c===1&&f.tau>=.999*f.max]]});

const keyLab=kit([['P',1,20,266,'Power of the laser',v=>num(v/2,1)+' kW',1],['d',2,30,316,'Diameter of the spot',v=>num(v/10,1)+' mm',1]],{
 title:'When does light drill?',hint:'Focus the beam to a smaller spot.',H:342,start:{P:6,d:12},demo:u=>({P:6,d:Math.round(mix(4,20,wave(u)))}),
 facts:({P,d})=>{const p=P/2,D=d/10,q=p/(Math.PI*D*D/4),key=q>=10;return {p,q,key,w:key?2*D:2*Math.sqrt(.3*p*2000/(Math.PI*500)),h:key?.7*p*1000/(10*2*D*50):Math.sqrt(.3*p*2000/(Math.PI*500))}},
 pic(s,W,f){const x=W/2,y=60,k=11,h=Math.min(114,f.h*k),w=Math.max(3,f.w*k/2),b=Math.max(2,s.d/10*k/2);return rect(20,y,W-40,116,BLUE,.18)+(f.key?fill([[x-w*1.5,y],[x+w*1.5,y],[x+w,y+8],[x+w*.7,y+h],[x-w*.7,y+h],[x-w,y+8]],WARM,.8):half(x,y,w,h,WARM,.8))+fill([[x-24,14],[x+24,14],[x+b,y],[x-b,y]],WARM,.25)+text(24,40,f.key?'deep and narrow':'flat and wide','start',f.key?WARM:BLUE)+text(W-24,40,`${num(f.h,1)} mm deep`,'end',INK)+bar(W,216,'Power density, limit 10',f.q/20,f.key?WARM:BLUE,num(f.q,1)+' kW/mm²')},
 talk:(s,f)=>f.key?'The metal boils and the vapour holds a narrow hole open. The light goes in deep. (Simple energy model, 50 mm/s.)':'The heat only flows in from the surface. Half the spot diameter gives four times the power density.',
 goals:[['Make a keyhole with at most 2 kW.',(s,f)=>f.key&&f.p<=2],['Use 8 kW or more without a keyhole.',(s,f)=>!f.key&&f.p>=8]]});

const CL=[36,56,71,90,112],NM=['short lap','cover plate','cross plate','butt seam','ground flush'];
const lifeLab=kit([['S',40,200,256,'Stress range',v=>v+' MPa',5],['c',0,4,306,'Detail',v=>`${NM[v]}, ${CL[v]}`,1],['f',235,960,356,'Yield point of the steel',v=>v+' MPa',25]],{
 title:'A stronger steel. A longer life?',hint:'Try every slider. One does nothing.',H:382,start:{S:100,c:2,f:235},demo:u=>u<.5?{S:100,c:2,f:235+snap(700*wave(u*2),25)}:{S:100,c:Math.round(2+2*wave(u*2-1)),f:235},
 facts:({S,c})=>({N:2*(CL[c]/S)**3}),
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=N=>x0+clamp((Math.log10(N)+1.5)/3.5,0,1)*w,Y=S=>y0-(Math.log10(S)-1.5)/.9*140;const L=C=>range(-1.5,2,50).map(l=>[l,C*(2/10**l)**(1/3)]).filter(p=>p[1]>=33&&p[1]<=240).map(p=>[X(10**p[0]),Y(p[1])]);return box(x0,y0,w,146)+CL.map((C,i)=>pathOf(L(C),i===s.c?BLUE:MUTED,i===s.c?3.4:1)).join('')+dot(X(f.N),Y(s.S),WARM,6)+text(x0+w,34,'stress range over life','end',INK)+text(x0,y0+15,'0.03','start',MUTED)+text(x0+w,y0+15,'100 million','end',MUTED)+bar(W,212,'Life, logarithmic',(Math.log10(f.N)+1.5)/3.5,BLUE,`${num(f.N,f.N<10?2:0)} million`)},
 talk:(s,f)=>s.f>=700?'The steel is much stronger, and the life is the same. The crack is already there, and it only has to grow.':'Life goes with 1/S³. The shape of the detail sets the line: the number is the stress range for 2 million cycles.',
 goals:[['Reach 10 million cycles.',(s,f)=>f.N>=10],['Take a steel of 700 MPa or more, and still break before 1 million.',(s,f)=>s.f>=700&&f.N<1]]});

const FY=[[20,1],[200,.95],[300,.88],[400,.72],[500,.45],[600,.2],[700,.09]];
const stayLab=kit([['T',20,700,266,'Heat the part to',v=>v+' °C',20],['f',250,700,316,'Yield point when cold',v=>v+' MPa',50]],{
 title:'Let the stress flow away',hint:'Heat the welded part.',H:342,start:{T:100,f:250},demo:u=>({T:snap(mix(20,680,wave(u)),20),f:250}),
 facts:({T,f})=>({r:lerp(FY,T),s:f*lerp(FY,T)}),
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=t=>x0+(t-20)/680*w,Y=v=>y0-v/700*140,C=FY.map(p=>[X(p[0]),Y(p[1]*s.f)]);return box(x0,y0,w,146)+pathOf(C,BLUE,3)+pathOf([...FY.filter(p=>p[0]<s.T).map(p=>[X(p[0]),Y(p[1]*s.f)]),[X(s.T),Y(f.s)],[x0,Y(f.s)]],WARM,3)+dot(X(s.T),Y(f.s),WARM,6)+text(x0+w,34,'what the steel can hold','end',BLUE)+text(x0+w,y0+15,'temperature','end',MUTED)+bar(W,216,'Stress left after cooling',f.r,WARM,num(f.s,0)+' MPa')},
 talk:(s,f)=>f.r>.8?'Hardly anything happens. The steel still holds nearly the whole stress.':f.r>.3?'The steel gets soft and gives way. Part of the stress is gone, and it does not come back.':'The hot steel cannot hold more than this. After slow cooling, only this small stress stays.',
 goals:[['Remove at least three quarters of the stress.',(s,f)=>f.r<=.25],['In a steel of 600 MPa or more, leave at most 100 MPa.',(s,f)=>s.f>=600&&f.s<=100]]});

export const weldLabs={'weld-arc':arcLab,'weld-zone':zoneLab,'weld-spot':spotLab,'weld-gap':gapLab,'weld-wire':wireLab,'weld-duty':dutyLab,'weld-mix':mixLab,'weld-lap':lapLab,'weld-point':pointLab,'weld-cool':coolLab,'weld-echo':echoLab,'weld-plane':planeLab,'weld-key':keyLab,'weld-life':lifeLab,'weld-stay':stayLab};
