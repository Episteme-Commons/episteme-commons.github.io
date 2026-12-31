// Figures to play with for cams: turning cam, laws of motion, size, program, force, pressure angle, lift-off, offset, undercut, flat follower, springy valve, jamming, nose.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
import {pin,ground} from './link.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180,deg=180/Math.PI,P2=2*Math.PI;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="1.8"/>`;
export const LAWS=['constant speed','parabolic','harmonic','cycloidal','3-4-5'];
// a rise by 1 in the time 1: lift, speed and acceleration at x
export const law=(k,x)=>k===0?{s:x,v:1,a:0}:k===1?(x<.5?{s:2*x*x,v:4*x,a:4}:{s:1-2*(1-x)**2,v:4*(1-x),a:-4}):k===2?{s:(1-Math.cos(Math.PI*x))/2,v:Math.PI/2*Math.sin(Math.PI*x),a:Math.PI**2/2*Math.cos(Math.PI*x)}:k===3?{s:x-Math.sin(P2*x)/P2,v:1-Math.cos(P2*x),a:P2*Math.sin(P2*x)}:{s:10*x**3-15*x**4+6*x**5,v:30*x*x*(1-x)**2,a:60*x*(1-x)*(1-2*x)};
export const PEAK=[[1,Infinity],[2,4],[1.571,4.935],[2,6.283],[1.875,5.774]];
// lift of a program {k, up, top, back} at the cam angle t in degrees: value 0..1 and slope per rad
export const prog=(p,t)=>{t=((t%360)+360)%360;if(t<p.up){const l=law(p.k,t/p.up);return {s:l.s,d:l.v/(p.up*rad)}}t-=p.up;if(t<p.top)return {s:1,d:0};t-=p.top;if(t<p.back){const l=law(p.k,t/p.back);return {s:1-l.s,d:-l.v/(p.back*rad)}}return {s:0,d:0}};
// centre path and surface of a cam with roller; angles count so that the angle t stands on top
const shape=(p,h,r0,ro,t,e=0)=>range(0,360,180).slice(0,-1).map(a=>{const q=prog(p,a),y0=Math.sqrt(r0*r0-e*e),x=e,y=y0+h*q.s,al=Math.atan((h*q.d-e)/y),g=(a-t)*rad,rot=(X,Y)=>[X*Math.cos(g)-Y*Math.sin(g),X*Math.sin(g)+Y*Math.cos(g)];return {c:rot(x,y),f:rot(x-ro*Math.sin(al),y-ro*Math.cos(al))}});
const camPic=(cx,cy,k,p,h,r0,ro,t,e=0)=>{const S=shape(p,h,r0,ro,t,e),q=S.map(o=>[cx+o.f[0]*k,cy-o.f[1]*k]);return area(q,BLUE,.35,INK)+pin([cx,cy],4)};
const follower=(x,y,ro,top,c=WARM)=>rect(x-5,top,10,y-top,c,.5)+circ(x,y,ro,'var(--paper,#fff)',1)+circ(x,y,2.5,INK);
const STD={k:3,up:110,top:50,back:100};

const turnLab=kit([['h',4,24,276,'Lift',unit(' mm'),1],['t',0,360,326,'Cam angle',unit('°'),5]],{
 title:'An egg lifts a valve',hint:'Turn the cam.',H:352,start:{h:18,t:20},demo:u=>({h:18,t:snap(360*u,5)}),
 facts:({h,t})=>({s:h*prog(STD,t).s,z:t<110?0:t<=160?1:t<260?2:3}),
 pic(s,W,f){const cx=W*.27,cy=160,k=1.25,y=cy-(28+f.s)*k;let o=camPic(cx,cy,k,STD,s.h,28,8,s.t)+follower(cx,y,8*k,18)+rect(cx-18,34,11,18,MUTED,.4)+rect(cx+7,34,11,18,MUTED,.4);const a=W*.56,w=W*.44-20,y0=150,H=96,X=t=>a+t/360*w,Y=v=>y0-v/24*H;o+=box(a,y0,w,H+6)+pathOf(range(0,360,90).map(t=>[X(t),Y(s.h*prog(STD,t).s)]),BLUE,2.6)+dot(X(s.t),Y(f.s),WARM)+text(a+4,y0-H-14,'lift','start',BLUE)+text(a+w,y0+18,'one turn','end',MUTED);
  return o+text(W-20,196,['rise','rest at the top','return','rest'][f.z],'end',WARM)+bar(W,232,'Valve is open by',f.s/24,WARM,num(f.s,1)+' mm')},
 talk:(s,f)=>['The radius of the cam grows. It pushes the valve open.','This part of the cam is a piece of a circle. The valve stays open.','The radius gets smaller. A spring pushes the valve back.','Here the cam is the base circle. The valve is closed.'][f.z],
 goals:[['Hold the valve fully open.',(s,f)=>f.z===1],['Open the valve by exactly half, on the way back.',(s,f)=>f.z===2&&Math.abs(f.s/s.h-.5)<.03]]});

const lawLab=kit([['k',0,4,280,'Law',v=>LAWS[v],1],['x',0,1,330,'Part of the rise',v=>num(v*100,0)+'%',.05]],{
 title:'Five ways to go up',hint:'Change the law. Look at the lowest curve.',H:356,start:{k:0,x:.3},demo:u=>({k:Math.floor(u*4.99),x:snap(u*5%1,.05)}),
 facts:({k})=>({v:PEAK[k][0],a:PEAK[k][1],jump:k<3}),
 pic(s,W,f){const x0=92,w=W-112,X=x=>x0+x*w,xs=range(0,1,60),l=law(s.k,s.x);let o='';const row=(y,h,big,key,name,c)=>{const g=key==='a'&&s.k===0?[]:xs.map(x=>[X(x),y-law(s.k,x)[key]/big*h]);if(key==='v')g.unshift([X(0),y]),g.push([X(1),y]);if(key==='a'&&s.k)g.unshift([X(0),y]),g.push([X(1),y]);return line(x0,y,x0+w,y,INK,1)+(g.length?pathOf(g,c,2.6):[[0,-1],[1,1]].map(([x,d])=>arrow(X(x),y,X(x),y+d*h,c,3)).join('')+text(X(.5),y-10,'endless','middle',c))+(key==='a'&&s.k===0?'':dot(X(s.x),y-l[key]/big*h,c))+text(14,y-6,name,'start',c)};
  o+=row(72,48,1,'s','lift',INK)+row(142,50,2.1,'v','speed',BLUE)+row(206,38,6.6,'a','acceler.',WARM);
  return o+text(14,160,`peak ${num(f.v,2)}`,'start',MUTED)+text(14,224,s.k?`peak ${num(f.a,2)}`:'peak ∞','start',MUTED)},
 talk:(s)=>['The speed jumps from zero to full. This needs an endless force for a moment: a hard knock.','The smallest peak of all, but the acceleration jumps three times. The machine shakes.','Smooth inside, but it starts with a jump of the acceleration. Good only without rests.','Acceleration starts and ends at zero. The peak is higher, but nothing jumps. Good for fast cams.','A polynomial. No jumps, and a lower peak than the cycloid.'][s.k],
 goals:[['Find the law with the smallest peak of the acceleration.',s=>s.k===1],['Find a law without jumps and with a peak below 6.',(s,f)=>!f.jump&&f.a<6]]});

const slopeMax=(p,h,r0,e=0)=>{let m=0,b=0,at=0;for(let a=0;a<360;a+=1){const q=prog(p,a),g=Math.atan((h*q.d-e)/(Math.sqrt(r0*r0-e*e)+h*q.s))*deg;if(g>m)m=g,at=a;if(g<b)b=g}return {up:m,down:-b,at}};
const sizeLab=kit([['r',20,60,284,'Smallest radius r₀',unit(' mm'),1],['b',40,150,334,'Angle for the rise',unit('°'),5]],{
 title:'How large must the cam be?',hint:'Bring the angle below 30°.',H:360,start:{r:24,b:70},demo:u=>({r:Math.round(mix(22,56,wave(u))),b:80}),
 facts:({r,b})=>{const p={k:3,up:b,top:40,back:120};return {p,...slopeMax(p,20,r)}},
 pic(s,W,f){const cx=W/2-20,cy=162,k=1.02,q=prog(f.p,f.at),y=cy-(s.r+20*q.s)*k,A=f.up*rad;let o=camPic(cx,cy,k,f.p,20,s.r,8,f.at)+follower(cx,y,8*k,20);const F=52;o+=arrow(cx,y,cx+F*Math.sin(A),y-F*Math.cos(A),INK,3)+line(cx,y,cx,y-62,MUTED,1.2,dash)+arrow(cx,y,cx+F*Math.sin(A),y,WARM,2.4);
  return o+text(W-14,40,'push of the cam','end',INK)+text(W-14,60,'bends the rod','end',WARM)+bar(W,238,'Largest angle in the rise',f.up/60,f.up>30?WARM:BLUE,num(f.up,0)+'°')},
 talk:(s,f)=>f.up>30?'The cam pushes much to the side. The rod may jam in its guide. Take a larger cam, or more angle for the rise.':'Most of the push goes along the rod. The price is a larger cam or a slower rise.',
 goals:[['Get below 30° with r₀ of 35 mm or less.',(s,f)=>f.up<30&&s.r<=35],['Get below 30° with a rise of 90° or less.',(s,f)=>f.up<30&&s.b<=90]]});

const progLab=kit([['u',30,180,234,'Rise',unit('°'),5],['o',0,150,284,'Rest at the top',unit('°'),5],['b',30,180,334,'Return',unit('°'),5],['N',60,1200,384,'Speed',unit(' rev/min'),60]],{
 title:'Write a program',hint:'Share the 360° between the four parts.',H:410,start:{u:90,o:60,b:90,N:300},demo:u=>({u:snap(mix(60,140,wave(u)),5),o:60,b:90,N:300}),
 facts:({u,o,b,N})=>({r:360-u-o-b,ms:u/360*60000/N,ok:u+o+b<=360}),
 pic(s,W,f){const x0=30,w=W-60,y0=136,h=84,p={k:3,up:s.u,top:s.o,back:s.b},X=t=>x0+t/360*w;let o=box(x0,y0,w,h);if(f.ok)o+=pathOf(range(0,360,120).map(t=>[X(t),y0-prog(p,t).s*h*.9]),BLUE,3);let a=0;for(const [d,c,nm] of [[s.u,WARM,'rise'],[s.o,MUTED,'rest'],[s.b,BLUE,'return'],[Math.max(0,f.r),MUTED,'rest']]){const e=Math.min(360,a+d);if(e>a)o+=rect(X(a),y0+4,X(e)-X(a),20,c,.4)+(e-a>=45?text(X((a+e)/2),y0+18,nm,'middle',INK):'');a=e}
  return o+text(x0,40,f.ok?`rest at the bottom: ${f.r}°`:`${-f.r}° too much!`,'start',f.ok?INK:WARM)+text(W-30,20,`the rise takes ${num(f.ms,0)} ms`,'end',WARM)+text(x0,y0+44,'0°','start',MUTED)+text(x0+w,y0+44,'360°','end',MUTED)},
 talk:(s,f)=>!f.ok?'All parts together must give 360°.':'Time = angle/speed. At '+s.N+' rev/min, one degree takes '+num(60000/s.N/360,2)+' ms. A longer rise is gentler, but takes time from the rests.',
 goals:[['Give the rise 20 ms or less, and keep it at 120° or more.',(s,f)=>f.ok&&f.ms<=20&&s.u>=120],['Make all four parts equal.',(s,f)=>s.u===90&&s.o===90&&s.b===90]]});

const forceLab=kit([['k',1,4,258,'Law',v=>LAWS[v],1],['N',100,1500,308,'Speed',unit(' rev/min'),50],['b',60,150,358,'Angle for the rise',unit('°'),5]],{
 title:'Force to move the valve',hint:'Raise the speed. Lift 20 mm, mass 0.3 kg.',H:384,start:{k:3,N:600,b:90},demo:u=>({k:3,N:snap(mix(200,1400,wave(u)),50),b:90}),
 facts:({k,N,b})=>{const w=N*Math.PI/30,T=b*rad/w;return {T,v:PEAK[k][0]*.02/T,a:PEAK[k][1]*.02/T/T,F:.3*PEAK[k][1]*.02/T/T}},
 pic(s,W,f){const x0=40,w=W-60,y0=90,h=64,X=x=>x0+x*w,top=500;let o=line(x0,y0,x0+w,y0,INK,1.2)+line(x0,y0-h-6,x0,y0+h+6,INK,1.2);const g=range(0,1,80).map(x=>[X(x),y0-clamp(law(s.k,x).a/PEAK[s.k][1]*f.F/top,-1.05,1.05)*h]);o+=pathOf([[X(0),y0],...g,[X(1),y0]],WARM,3)+text(x0+8,24,'force during the rise','start',WARM)+text(x0+w,y0-8,'time','end',MUTED)+line(x0-4,y0-h,x0+4,y0-h,INK,1)+text(x0-6,y0-h+5,'500','end',MUTED);
  return o+bar(W,186,'Largest speed',f.v/4,BLUE,num(f.v,2)+' m/s')+bar(W,222,'Largest force',f.F/top,WARM,num(f.F,0)+' N')},
 talk:(s,f)=>'Twice the speed of the cam means four times the force. Half the angle does the same. The first half pushes, the second half brakes: there, only the spring holds the contact.',
 goals:[['Keep the force below 60 N at 900 rev/min or more, without jumps.',(s,f)=>s.N>=900&&s.k>=3&&f.F<60],['Reach more than 500 N.',(s,f)=>f.F>500]]});

const sideLab=kit([['t',0,360,276,'Cam angle',unit('°'),5],['r',22,60,326,'Smallest radius',unit(' mm'),1]],{
 title:'The side push changes all the time',hint:'Turn the cam and watch the angle.',H:352,start:{t:20,r:22},demo:u=>({t:snap(360*u,5),r:28}),
 facts:({t,r})=>{const q=prog(STD,t);return {a:Math.atan(18*q.d/(r+18*q.s))*deg,side:300*18*q.d/(r+18*q.s),...slopeMax(STD,18,r)}},
 pic(s,W,f){const cx=W*.27,cy=156,k=1.05,q=prog(STD,s.t),y=cy-(s.r+18*q.s)*k,A=f.a*rad,F=48;let o=camPic(cx,cy,k,STD,18,s.r,7,s.t)+follower(cx,y,7*k,16)+arrow(cx,y,cx+F*Math.sin(A),y-F*Math.cos(A),INK,3);const a=W*.58,w=W*.42-20,ym=92,X=t=>a+t/360*w,Y=v=>ym-v/50*56;o+=line(a,ym,a+w,ym,INK,1.2)+line(a,30,a,154,INK,1.2)+pathOf(range(0,360,90).map(t=>{const z=prog(STD,t);return [X(t),Y(Math.atan(18*z.d/(s.r+18*z.s))*deg)]}),BLUE,2.6)+line(a,Y(30),a+w,Y(30),WARM,1,dash)+dot(X(s.t),Y(f.a),WARM)+text(a+w,Y(30)-6,'30°','end',WARM)+text(a+w,22,'angle φ','end',BLUE);
  return o+bar(W,232,'Side force (300 N to lift)',Math.abs(f.side)/220,WARM,num(Math.abs(f.side),0)+' N')},
 talk:(s,f)=>Math.abs(f.a)<1?'In the rests, the cam is round. It pushes straight up.':f.a>0?'During the rise, the slope pushes the rod to one side: F·tan φ. The guide must hold this.':'During the return, the side force points the other way. But only the spring acts then.',
 goals:[['Find the worst place in the rise.',(s,f)=>f.a>f.up-.6],['Choose a cam that stays below 30° all the time.',(s,f)=>f.up<30&&f.down<30]]});

const jumpLab=kit([['N',300,3000,266,'Speed of the cam',unit(' rev/min'),50],['F',50,600,316,'Spring at the start',unit(' N'),10],['m',.1,.5,366,'Mass of the valve',unit(' kg',2),.05]],{
 title:'When the valve flies off',hint:'Raise the speed until the contact is lost.',H:392,start:{N:900,F:100,m:.2},demo:u=>({N:snap(mix(600,2400,wave(u)),50),F:200,m:.2}),
 // 3-4-5 rise of 10 mm over 70°, spring 10 N/mm; force between cam and valve
 facts:({N,F,m})=>{const w=N*6,T=70/w,g=x=>{const l=law(4,x);return F+100*l.s+m*.01*l.a/T/T};let lo=1e9;for(const x of range(0,1,100))lo=Math.min(lo,g(x));return {g,lo}},
 pic(s,W,f){const x0=46,w=W-66,y0=150,h=118,top=Math.max(600,...range(0,1,40).map(f.g)),X=x=>x0+x*w,Y=v=>y0-v/top*h,g=range(0,1,80).map(x=>[x,f.g(x)]);let o=box(x0,y0,w,h)+pathOf(range(0,1,20).map(x=>[X(x),Y(s.F+100*law(4,x).s)]),MUTED,1.6,dash)+pathOf(g.map(([x,v])=>[X(x),Y(Math.max(v,-top*.22))]),BLUE,3)+(f.lo<0?area([...g.filter(p=>p[1]<0).map(([x,v])=>[X(x),Y(Math.max(v,-top*.22))]),...g.filter(p=>p[1]<0).slice(-1).map(p=>[X(p[0]),y0]),...g.filter(p=>p[1]<0).slice(0,1).map(p=>[X(p[0]),y0])],WARM,.5):'');
  return o+text(x0+w,24,'force on the cam','end',BLUE)+text(x0+w,42,'dashed: spring alone','end',MUTED)+bar(W,218,'Smallest contact force',Math.max(0,f.lo)/400,f.lo<0?WARM:BLUE,f.lo<0?'contact lost':num(f.lo,0)+' N')},
 talk:(s,f)=>f.lo<0?'In the second half of the rise, the valve must brake. The spring is too weak, so the valve flies on and then hits the cam.':'The spring is strong enough. In the second half of the rise, the mass takes away much of its force.',
 goals:[['Run at 2000 rev/min or more without losing contact.',(s,f)=>s.N>=2000&&f.lo>0],['Lose contact at 1200 rev/min or less.',(s,f)=>s.N<=1200&&f.lo<0]]});

const offLab=kit([['e',-15,15,294,'Guide moved aside',unit(' mm'),1],['r',25,50,344,'Smallest radius',unit(' mm'),1]],{
 title:'Move the guide aside',hint:'Move it to both sides. Watch rise and return.',H:370,start:{e:0,r:28},demo:u=>({e:Math.round(12*Math.sin(u*6.28)),r:28}),
 facts:({e,r})=>slopeMax({k:3,up:90,top:60,back:140},18,r,e),
 pic(s,W,f){const p={k:3,up:90,top:60,back:140},cx=W/2,cy=144,k=1.05,q=prog(p,f.at),y=cy-(Math.sqrt(s.r*s.r-s.e*s.e)+18*q.s)*k,x=cx+s.e*k,A=f.up*rad;let o=camPic(cx,cy,k,p,18,s.r,7,f.at,s.e)+follower(x,y,7*k,16)+line(cx,20,cx,cy,MUTED,1,dash)+arrow(x,y,x+46*Math.sin(A),y-46*Math.cos(A),INK,3);
  return o+bar(W,214,'Worst angle in the rise',f.up/60,f.up>30?WARM:BLUE,num(f.up,0)+'°')+bar(W,250,'Worst angle in the return',f.down/60,f.down>45?WARM:INK,num(f.down,0)+'°')},
 talk:(s,f)=>s.e===0?'The guide points to the shaft. The short rise is steeper than the long return.':s.e>0?'Moved to this side, the rise gets easier and the return steeper. In the return, only the weak spring pushes, so this is a good trade.':'On this side, the rise gets worse. For a cam that turns the other way, it would be right.',
 goals:[['Bring the rise below 30° with r₀ of 30 mm or less.',(s,f)=>s.r<=30&&f.up<30],['Make both worst angles equal (within 1°).',(s,f)=>Math.abs(f.up-f.down)<1]]});

const underLab=kit([['o',2,20,276,'Radius of the roller',unit(' mm'),1],['r',16,50,326,'Smallest radius of the path',unit(' mm'),2]],{
 title:'A roller too large for its cam',hint:'Take a larger roller. Watch the nose.',H:352,start:{o:6,r:24},demo:u=>({o:Math.round(mix(4,18,wave(u))),r:22}),
 // smallest radius of curvature of the outer side of the centre path, lift 16 mm, 60° up, no rest, 60° down
 facts:({o,r})=>{const p={k:2,up:60,top:0,back:60},g=a=>{const q=prog(p,a),R=r+16*q.s,t=a*rad;return [R*Math.sin(t),R*Math.cos(t)]};let m=1e9;for(let a=30;a<=90;a+=1){const e=1,A=g(a-e),B=g(a),C=g(a+e),x1=(C[0]-A[0])/2/(e*rad),y1=(C[1]-A[1])/2/(e*rad),x2=(C[0]-2*B[0]+A[0])/(e*rad)**2,y2=(C[1]-2*B[1]+A[1])/(e*rad)**2,c=(y1*x2-x1*y2)/(x1*x1+y1*y1)**1.5;if(c>1e-6)m=Math.min(m,1/c)}return {p,m,s:m-o}},
 pic(s,W,f){const cx=W/2,cy=172,k=2,S=shape(f.p,16,s.r,s.o,60),P=o=>[cx+o[0]*k,cy-o[1]*k];let o=`<clipPath id="gu"><rect x="10" y="10" width="${W-20}" height="196"/></clipPath><g clip-path="url(#gu)">`+area(S.map(q=>P(q.f)),f.s<0?WARM:BLUE,.35,INK)+pathOf([...S,S[0]].map(q=>P(q.c)),MUTED,1.4,dash)+circ(cx,cy-(s.r+16)*k,s.o*k,'var(--paper,#fff)',.5)+circ(cx,cy-(s.r+16)*k,2,INK)+pin([cx,cy],4)+`</g>`;
  return o+text(12,24,'dashed: path of the roller centre','start',MUTED)+bar(W,236,'Radius left at the nose',Math.max(0,f.s)/12,f.s<0?WARM:BLUE,f.s<0?'cut away!':num(f.s,1)+' mm')},
 talk:(s,f)=>f.s<0?'The surface makes a loop. The cutter removes the nose, and the follower does not reach its full lift.':f.s<2?'The nose is nearly a knife edge. It will wear quickly.':`The path has a radius of ${num(f.m,1)} mm at the nose. The cam keeps this minus the radius of the roller.`,
 goals:[['Cut the nose away.',(s,f)=>f.s<0],['Use a roller of 10 mm or more and keep 4 mm of radius at the nose.',(s,f)=>s.o>=10&&f.s>=4]]});

const flatLab=kit([['e',2,16,266,'Eccentricity',unit(' mm'),1],['t',0,360,316,'Cam angle',unit('°'),5]],{
 title:'The contact wanders',hint:'Turn the round cam below the flat plate.',H:342,start:{e:10,t:0},demo:u=>({e:10,t:snap(360*u,5)}),
 facts:({e,t})=>({s:e*(1-Math.cos(t*rad)),x:e*Math.sin(t*rad),w:2*e}),
 pic(s,W,f){const cx=W*.34,k=1.5,cy=148,R=32,C=[cx+s.e*Math.sin(s.t*rad)*k,cy+s.e*Math.cos(s.t*rad)*k],y=C[1]-R*k;let o=circ(...C,R*k,BLUE,.3)+pin(C,2.5)+line(cx,cy,...C,WARM,2)+pin([cx,cy],4)+rect(cx-34,y-9,68,9,WARM,.6)+rect(cx-5,14,10,y-23,WARM,.4)+line(cx,y-9,cx,cy,MUTED,1,dash)+dot(C[0],y,INK,4.5);const a=W*.68,w=W*.32-18,y0=150,h=100,X=t=>a+t/360*w;o+=box(a,y0,w,h)+pathOf(range(0,360,60).map(t=>[X(t),y0-s.e*(1-Math.cos(t*rad))/32*h]),BLUE,2.6)+dot(X(s.t),y0-f.s/32*h,WARM)+text(a+w,38,'lift','end',BLUE);
  return o+bar(W,226,'Contact beside the rod',Math.abs(f.x)/16,INK,num(Math.abs(f.x),1)+' mm')},
 talk:(s,f)=>'The cam always pushes straight up, so there is no pressure angle. But the contact moves aside by ds/dθ = e·sin θ. The plate must reach at least '+s.e+' mm to each side.',
 goals:[['Lift the plate by 24 mm.',(s,f)=>Math.abs(f.s-24)<.3],['Bring the contact 15 mm or more beside the rod.',(s,f)=>Math.abs(f.x)>=15]]});

// springy valve train, no damping: response of x'' = wn²(s − x); amplitude left after the rise in parts of the lift
const shake=(k,p)=>{const N=2400,dt=1/N,w2=(P2*p)**2;let x=0,v=0;const out=[[0,0]];for(let i=0;i<N*1.6;i++){const t=(i+.5)*dt,s=t<1?law(k,t).s:1;v+=w2*(s-x)*dt;x+=v*dt;if(i%24===23)out.push([(i+1)*dt,x])}return {out,amp:Math.hypot(x-1,v/(P2*p))}};
const MEM={};const shakeOf=(k,p)=>MEM[k+'/'+p]??=shake(k,p);
const springLab=kit([['k',1,4,262,'Law',v=>LAWS[v],1],['p',1,8,312,'Own swings during the rise',unit('',2),.25]],{
 title:'The valve swings after the cam',hint:'Change the law and the stiffness of the parts.',H:338,start:{k:2,p:2},demo:u=>({k:1+Math.floor(u*3.99),p:3.5}),
 facts:({k,p})=>shakeOf(k,p),
 pic(s,W,f){const x0=30,w=W-50,y0=164,h=112,X=x=>x0+x/1.6*w,Y=v=>y0-v*h;let o=box(x0,y0,w,h+24)+pathOf(range(0,1.6,80).map(x=>[X(x),Y(x<1?law(s.k,x).s:1)]),MUTED,2,dash)+pathOf(f.out.map(([x,v])=>[X(x),Y(v)]),WARM,2.8)+text(x0+w,y0+18,'time','end',MUTED)+text(X(.98),30,'dashed: cam, red: valve','end',INK);
  return o+bar(W,218,'Swing that is left',f.amp/.3,f.amp>.03?WARM:BLUE,num(f.amp*100,1)+'% of the lift')},
 talk:(s,f)=>(f.amp<.01?'Very little shaking is left. ':f.amp>.05?'The valve swings on after the rise. It may hit its seat or lose contact. ':'Some shaking is left. ')+'Stiff, light parts swing many times during the rise and follow well. Laws without jumps excite less.',
 goals:[['Keep the rest below 0.5% of the lift with at most 5 swings.',(s,f)=>s.p<=5&&f.amp<.005],['Make it shake by more than 20%.',(s,f)=>f.amp>.2]]});

const jamLab=kit([['f',10,60,276,'Pressure angle',unit('°'),1],['b',20,100,326,'Length of the guide',unit(' mm'),5],['u',.05,.3,376,'Friction',unit('',2),.01]],{
 title:'More force makes it worse',hint:'Make the guide shorter until the rod locks.',H:402,start:{f:30,b:60,u:.12},demo:u=>({f:40,b:snap(mix(90,20,wave(u)),5),u:.15}),
 // contact 50 mm below the guide: friction / push = µ·tanφ·(2·50 + b)/b
 facts:({f,b,u})=>{const T=Math.tan(f*rad),a=T*(50+b)/b,c=T*50/b,q=u*(a+c);return {a,c,q}},
 pic(s,W,f){const cx=W*.36,yb=128,L=s.b*.95,k=26;let o=rect(cx-34,yb-L,26,L,MUTED,.4)+rect(cx+8,yb-L,26,L,MUTED,.4)+rect(cx-8,14,16,176-14,WARM,.45)+circ(cx,184,9,'var(--paper,#fff)',1);const A=s.f*rad;o+=arrow(cx-44*Math.sin(A),184+44*Math.cos(A)-6,cx-4*Math.sin(A),184+4*Math.cos(A)-6+0,INK,3);const g=(y,v,d)=>{const l=Math.min(70,v*k);return l<5?'':arrow(cx+d*(40+l),y,cx+d*38,y,BLUE,3)};o+=g(yb-4,f.a,1)+g(yb-L+4,f.c,-1);
  return o+text(W-14,40,'blue: the guide','end',BLUE)+text(W-14,58,'pushes back','end',BLUE)+text(W-14,176,'push of the cam','end',INK)+bar(W,238,'Push eaten by friction',f.q,f.q>=1?WARM:INK,f.q>=1?'locked':num(f.q*100,0)+'%')},
 talk:(s,f)=>f.q>=1?'The friction is larger than the part that lifts. Both grow with the force, so more force does not help. The rod is locked.':`The side force F·tan φ acts below the guide. So both ends of the guide are pressed, by ${num(f.a,1)} and ${num(f.c,1)} times the lifting force.`,
 goals:[['Lock the rod.',(s,f)=>f.q>=1],['Lose less than 15% at an angle of 40° or more.',(s,f)=>s.f>=40&&f.q<.15]]});

const noseLab=kit([['N',300,3500,262,'Speed of the cam',unit(' rev/min'),100],['r',3,20,312,'Radius of the nose',unit(' mm'),1]],{
 title:'Why the nose wears at idle speed',hint:'Slow the engine down. Then make the nose rounder.',H:338,start:{N:2500,r:6},demo:u=>({N:snap(mix(3300,400,wave(u)),100),r:6}),
 // spring 500 N at full lift, moving mass 0.15 kg, braking at the nose 0.045·ω² m/s² per rad²; roller 10 mm, width 12 mm
 facts:({N,r})=>{const w=N*Math.PI/30,F=Math.max(0,500-.15*.0246*w*w);return {F,s:Math.sqrt(F*113000/(Math.PI*12)*(1/r+1/10))}},
 pic(s,W,f){const cx=W*.3,y=84,k=4,g=clamp(f.s/800,0,1);let o=`<path d="M${n(cx-66)} 184Q${n(cx-s.r*k*.95)} ${n(y+30)} ${n(cx-s.r*k*.75)} ${n(y+s.r*k*.35)}A${n(s.r*k)} ${n(s.r*k)} 0 0 1 ${n(cx+s.r*k*.75)} ${n(y+s.r*k*.35)}Q${n(cx+s.r*k*.95)} ${n(y+30)} ${n(cx+66)} 184Z" fill="${BLUE}" fill-opacity=".3" stroke="${INK}" stroke-width="2"/>`+circ(cx,y-34,34,'var(--paper,#fff)',1)+circ(cx,y-34,3,INK);for(const i of [1,2,3])o+=`<ellipse cx="${n(cx)}" cy="${n(y+6*i)}" rx="${6+6*i}" ry="${4+5*i}" fill="${WARM}" fill-opacity="${n(.28*g)}"/>`;if(f.F>20)o+=arrow(cx+58,20,cx+58,20+f.F*.1,WARM,3.4);
  return o+text(W-14,46,`spring − braking`,'end',INK)+text(W-14,66,`= ${num(f.F,0)} N`,'end',WARM)+bar(W,222-6,'Pressure in the contact',f.s/900,f.s>650?WARM:BLUE,num(f.s,0)+' N/mm²')},
 talk:(s,f)=>s.N<1200?'At low speed, nothing takes force away from the spring. The nose carries the full load, and the oil film is thin.':'At high speed, the valve brakes at the nose. This takes away a part of the spring force. The pressure goes with the root of the force and of 1/r.',
 goals:[['Bring the pressure above 700 N/mm².',(s,f)=>f.s>700],['Stay below 480 N/mm² at 1000 rev/min or less.',(s,f)=>s.N<=1000&&f.s<480]]});

export const camLabs={'cam-turn':turnLab,'cam-law':lawLab,'cam-size':sizeLab,'cam-prog':progLab,'cam-force':forceLab,'cam-side':sideLab,'cam-jump':jumpLab,'cam-offset':offLab,'cam-under':underLab,'cam-flat':flatLab,'cam-spring':springLab,'cam-jam':jamLab,'cam-nose':noseLab};
