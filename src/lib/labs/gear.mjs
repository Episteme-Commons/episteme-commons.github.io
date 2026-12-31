// Figures to play with for gears: pair, idler, string, planetary set, compound train, tooth force, distance, contact ratio, undercut, two inputs, in line, best ratio, hybrid, hunting tooth.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180,deg=180/Math.PI;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const ring=(x,y,r,c=MUTED,d='4 4')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${c}" stroke-dasharray="${d}"/>`;
const gcd=(a,b)=>b?gcd(b,a%b):a;
// outline of a gear with z teeth, module m in pixels, first tooth at the angle g (rad, up is positive). sign −1: teeth inside a ring
const teeth=(x,y,z,m,g,inner=false)=>{const r=z*m/2,s=inner?-1:1,p=[];for(let i=0;i<z;i++)for(const [q,h] of [[-.34,-1.1],[-.27,0],[-.13,.95],[.13,.95],[.27,0],[.34,-1.1]]){const a=g+(i+q*1)*2*Math.PI/z,R=r+s*h*m;p.push([x+R*Math.cos(a),y-R*Math.sin(a)])}return p};
const path=(p,c,o,extra='')=>`<path d="M${p.map(q=>n(q[0])+' '+n(q[1])).join('L')}Z${extra}" fill="${c}" fill-opacity="${o}" fill-rule="evenodd" stroke="${INK}" stroke-width="1.2"/>`;
export const gear=(x,y,z,m,g,c=BLUE,o=.35)=>path(teeth(x,y,z,m,g),c,o)+line(x,y,x+(z*m/2-m*1.4)*Math.cos(g),y-(z*m/2-m*1.4)*Math.sin(g),INK,2)+dot(x,y,'var(--paper,#fff)',3.5);
export const ringGear=(x,y,z,m,g,c=MUTED,o=.35)=>{const R=z*m/2+3.4*m;return path(teeth(x,y,z,m,g,true),c,o,`M${n(x+R)} ${n(y)}A${n(R)} ${n(R)} 0 1 0 ${n(x-R)} ${n(y)}A${n(R)} ${n(R)} 0 1 0 ${n(x+R)} ${n(y)}Z`)};
// angle of a gear with z2 teeth that sits in the direction b from a gear with z1 teeth at the angle g
export const mesh=(z1,g,z2,b=0)=>b+Math.PI+Math.PI/z2-(g-b)*z1/z2;

const pairLab=kit([['a',10,30,256,'Teeth of the motor gear',unit(''),1],['b',10,60,306,'Teeth of the other gear',unit(''),1],['t',0,360,356,'Turn the motor',unit('°'),5]],{
 title:'Less speed, more torque',hint:'Change the teeth. Then turn the motor gear.',H:382,start:{a:20,b:30,t:0},demo:u=>({a:14,b:42,t:snap(360*u,5)}),
 facts:({a,b})=>({i:b/a}),
 pic(s,W,f){const m=Math.min(3.4,(W-60)/(s.a+s.b),150/s.b),r1=s.a*m/2,r2=s.b*m/2,x1=W/2-r2,x2=x1+r1+r2,y=96,g=s.t*rad;let o=gear(x1,y,s.a,m,g,WARM,.45)+gear(x2,y,s.b,m,mesh(s.a,g,s.b));
  return o+bar(W,194,'Output (motor 1200)',1/f.i/2,BLUE,num(1200/f.i,0)+' rev/min')+`` +text(W/2,222,`torque × ${num(f.i,2)}`,'middle',WARM)},
 talk:(s,f)=>f.i>1.02?'Both rims run equally fast. The larger gear has a longer rim, so it turns more slowly and pushes with more torque.':f.i<.98?'Now the output turns faster than the motor, but with less torque.':'Equal gears: only the direction changes.',
 goals:[['Make the output three times slower than the motor.',(s,f)=>Math.abs(f.i-3)<.02],['Make the output faster than the motor.',(s,f)=>f.i<.95]]});

const idleLab=kit([['k',0,2,236,'Gears in between',unit(''),1],['z',10,26,286,'Teeth of these gears',unit(''),1],['t',0,360,336,'Turn the first gear',unit('°'),5]],{
 title:'Do the gears in between matter?',hint:'Add gears and change their size.',H:362,start:{k:1,z:16,t:0},demo:u=>({k:1,z:16,t:snap(360*u,5)}),
 facts:({k})=>({i:28/14,s:k%2?1:-1}),
 pic(s,W,f){const zs=[14,...Array(s.k).fill(s.z),28],m=Math.min(3.6,(W-44)/zs.reduce((a,b)=>a+b)),y=96;let x=W/2-zs.reduce((a,b)=>a+b)*m/2,g=s.t*rad,o='';zs.forEach((z,i)=>{if(i){g=mesh(zs[i-1],g,z)}x+=z*m/2;o+=gear(x,y,z,m,g,i===0?WARM:i===zs.length-1?BLUE:MUTED,.42);x+=z*m/2});
  return o+text(W/2,178,`14 → 28 teeth: the last gear turns by ${num(s.t/2,1)}°`,'middle',INK)+text(W/2,198,f.s>0?'same direction as the first':'against the first','middle',f.s>0?BLUE:WARM)},
 talk:s=>(s.k?'Each rim passes the same speed on. So the size of the gears in between cancels: ':'Only two gears: ')+'the ratio stays 28/14 = 2. '+(s.k%2?'An odd number of idlers keeps the direction.':'Without idlers or with an even number, the direction turns around.'),
 goals:[['Let the last gear turn in the same direction as the first.',(s,f)=>f.s>0&&s.t>=30],['Use two idlers, and turn the last gear by half a turn.',s=>s.k===2&&s.t===360]]});
idleLab.start.k=0;

const stringLab=kit([['u',0,120,268,'String unwound',unit('°'),2]],{
 title:'The curve of a tooth',hint:'Unwind the string from the circle.',H:294,start:{u:20},demo:u=>({u:snap(mix(0,120,wave(u)),2)}),
 facts:({u})=>{const t=u*rad;return {t,L:t,R:Math.sqrt(1+t*t),a:Math.atan(t)*deg}},
 pic(s,W,f){const C=[W*.37,128],r=54,P=t=>[C[0]+r*(Math.cos(t)+t*Math.sin(t)),C[1]-r*(Math.sin(t)-t*Math.cos(t))],T=[C[0]+r*Math.cos(f.t),C[1]-r*Math.sin(f.t)],Q=P(f.t),v=[Q[0]-T[0],Q[1]-T[1]],l=Math.hypot(...v)||1,q=l<3?[0,1]:[v[0]/l,v[1]/l];let o=`<circle cx="${n(C[0])}" cy="${C[1]}" r="${r}" fill="${BLUE}" fill-opacity=".15" stroke="${INK}" stroke-width="2"/>`+pathOf(range(0,120,60).map(d=>P(d*rad)),MUTED,1.2,dash)+pathOf(range(0,f.t,40).map(P),BLUE,3.4)+line(...T,...Q,WARM,2.4)+line(...C,...T,MUTED,1)+dot(...C,INK,3)+dot(...T,'var(--paper,#fff)',4);if(l>=3)o+=line(Q[0]-q[1]*24,Q[1]+q[0]*24,Q[0]+q[1]*24,Q[1]-q[0]*24,INK,2);
  return o+dot(...Q,WARM)+text(C[0],C[1]+18,'base circle','middle',INK)+bar(W,220,'Length of the string / radius',f.L/2.2,WARM,num(f.L,2))},
 talk:(s,f)=>s.u<6?'Near the base circle, the curve starts straight outwards.':`The string always stands at a right angle to the curve (black line). When two such curves touch, they push along one common string. So the direction of the push never changes. Here the end is ${num(f.R,2)} radii from the middle.`,
 goals:[['Bring the end of the string to twice the radius of the circle.',(s,f)=>Math.abs(f.R-2)<.04],['Unwind exactly one radius of string.',(s,f)=>Math.abs(f.L-1)<.03]]});

const PART=['ring','sun','carrier'],PZ=[18,18,54];
// speeds [sun, carrier, ring] when the input turns by 1: held ring: sun drives; held sun: ring drives; held carrier: sun drives
export const planetRun=(h,zs,zr)=>h===0?{in:'sun',out:'carrier',v:[1,zs/(zs+zr),0]}:h===1?{in:'ring',out:'carrier',v:[0,zr/(zs+zr),1]}:{in:'sun',out:'ring',v:[1,0,-zs/zr]};
const planetPic=(x,y,m,[zs,zp,zr],as,ac,ar,held)=>{let o=ringGear(x,y,zr,m,ar,held===0?INK:MUTED,held===0?.3:.35);const R=(zs+zp)*m/2,k=3;const ends=range(0,k-1,k-1).map(i=>ac+i*2*Math.PI/k);for(const b of ends)o+=line(x,y,x+R*Math.cos(b),y-R*Math.sin(b),BLUE,5);o+=gear(x,y,zs,m,as,WARM,held===1?.15:.5);ends.forEach((b,i)=>{const g=b+Math.PI+Math.PI/zp-((as-b))*zs/zp;o+=gear(x+R*Math.cos(b),y-R*Math.sin(b),zp,m,g,BLUE,.35)});return o};
const planetLab=kit([['h',0,2,268,'Held part',v=>'the '+PART[v],1],['t',0,360,318,'Turn the input',unit('°'),5]],{
 title:'One set, three gears',hint:'Hold another part. Watch input and output.',H:344,start:{h:0,t:0},demo:u=>({h:Math.floor(u*2.99),t:snap(u*3%1*360,5)}),
 facts:({h})=>{const r=planetRun(h,PZ[0],PZ[2]),o=h===2?r.v[2]:r.v[1];return {...r,i:1/o}},
 pic(s,W,f){const m=Math.min(3.2,(W-40)/62),x=W/2,y=106,t=s.t*rad,[a,c,b]=f.v.map(v=>v*t);let o=planetPic(x,y,m,PZ,a,c,b+Math.PI/54+0,s.h);return o+text(W/2,222,`${f.in} in, ${f.out} out: ratio ${num(f.i,2)}`,'middle',INK)},
 talk:s=>['Held ring: the carrier follows slowly, 1 + 54/18 = 4 turns of the sun for one of the carrier. This is the usual case.','Held sun: the ring drives, the carrier is only a bit slower, 1 + 18/54 = 1.33.','Held carrier: the planets are only idlers. The ring turns backwards, 54/18 = 3 times slower.'][s.h],
 goals:[['Make a reverse gear.',s=>s.h===2],['Find the smallest reduction.',s=>s.h===1]]});

const trainLab=kit([['b',24,72,250,'Gear B (A has 20 teeth)',unit(''),2],['d',24,72,300,'Gear D (C has 18 teeth)',unit(''),2],['t',0,720,350,'Turn the motor',unit('°'),10]],{
 title:'Two gears on one shaft',hint:'Choose B and D. The ratios multiply.',H:376,start:{b:30,d:54,t:0},demo:u=>({b:50,d:54,t:snap(720*u,10)}),
 facts:({b,d})=>({i1:b/20,i2:d/18,i:b/20*d/18}),
 pic(s,W,f){const m=Math.min((W-36)/(20+s.b+s.b/2+18/2+s.d-s.b/2-9+9),130/Math.max(s.b,s.d),2.6),L=(10+(s.b+20)/2+(18+s.d)/2+s.d/2)*m,x1=(W-L)/2+10*m,x2=x1+(20+s.b)/2*m,x3=x2+(18+s.d)/2*m,y=92,g=s.t*rad,g2=mesh(20,g,s.b),g3=mesh(18,g2,s.d);let o=gear(x3,y,s.d,m,g3,BLUE,.3)+gear(x2,y,s.b,m,g2,MUTED,.3)+gear(x2,y,18,m,g2,WARM,.4)+gear(x1,y,20,m,g,WARM,.5);
  return o+text(x1,y+10*m+18,'A','middle',INK)+text(W-14,18,'D','end',BLUE)+text(W/2,184,`${num(f.i1,2)} × ${num(f.i2,2)} = ${num(f.i,2)}`,'middle',INK)+bar(W,214,'Whole ratio',f.i/15,BLUE,num(f.i,1))},
 talk:(s,f)=>'B and C sit on one shaft and turn together. So the second pair starts from the slow speed of B. '+(f.i>=9?'One pair with this ratio would need a huge wheel.':'Larger B and D give a larger ratio.'),
 goals:[['Reach a ratio of 10 (±0.1).',(s,f)=>Math.abs(f.i-10)<.1],['Reach a ratio of 4 with two equal stages.',(s,f)=>Math.abs(f.i-4)<.12&&Math.abs(f.i1-f.i2)<.13]]});

const forceLab=kit([['T',10,100,262,'Torque',unit(' N·m'),5],['a',14,30,312,'Pressure angle',unit('°'),1],['b',0,30,362,'Slant of the teeth',unit('°'),2]],{
 title:'Where does a tooth push?',hint:'Change the torque, then the two angles.',H:388,start:{T:30,a:20,b:0},demo:u=>({T:Math.round(mix(20,90,wave(u))),a:20,b:0}),
 // pitch diameter 80 mm
 facts:({T,a,b})=>{const t=T/.04;return {t,r:t*Math.tan(a*rad)/Math.cos(b*rad),x:t*Math.tan(b*rad)}},
 pic(s,W,f){const x=W*.34,y=214,m=15,p=teeth(x,y,18,m,Math.PI/2),k=.034,P=[x+m*.5,y-9*m];let o=`<clipPath id="gf"><rect x="10" y="20" width="${n(W*.6)}" height="150"/></clipPath><g clip-path="url(#gf)">`+path(p,BLUE,.25)+`</g>`;const F=[f.t*k,f.r*k];o+=ring(x,y,0)+(f.t*k>4?arrow(P[0],P[1],P[0]+F[0],P[1],WARM,3.4):'')+(F[1]>4?arrow(P[0],P[1],P[0],P[1]+F[1],BLUE,3):'')+arrow(P[0],P[1],P[0]+F[0],P[1]+F[1],INK,2);
  return o+text(W-14,30,`around ${num(f.t,0)} N`,'end',WARM)+text(W-14,52,`to the shaft ${num(f.r,0)} N`,'end',BLUE)+text(W-14,74,`along it ${num(f.x,0)} N`,'end',INK)+bar(W,196,'Load on the shaft (without along)',Math.hypot(f.t,f.r)/3200,INK,num(Math.hypot(f.t,f.r),0)+' N')},
 talk:s=>s.b>0?'Slanted teeth run quietly, but they also push along the shaft: F·tan β. A bearing must hold this.':'Only the red part turns the gear: torque over radius (40 mm). The blue part, F·tan α, bends the shaft and does no work.',
 goals:[['Push with 2000 N around the gear.',(s,f)=>Math.abs(f.t-2000)<1],['Get a push along the shaft of 500 N or more with 50 N·m or less.',(s,f)=>s.T<=50&&f.x>=500]]});

const pairGeo=(z1,z2,al,da)=>{const m=1,a0=(z1+z2)/2,a=a0+da,rb1=z1/2*Math.cos(al),rb2=z2/2*Math.cos(al),aw=Math.acos(Math.min(1,(rb1+rb2)/a)),e1=Math.sqrt((z1/2+1)**2-rb1**2),e2=Math.sqrt((z2/2+1)**2-rb2**2),g=e1+e2-a*Math.sin(aw);return {aw,eps:g/(Math.PI*Math.cos(al)),rb1,rb2,a}};
const apartLab=kit([['e',0,6,266,'Shafts moved apart by',unit(' mm',1),.2]],{
 title:'Two shafts not quite in place',hint:'Pull the shafts apart. Teeth: 20 and 30, module 4 mm.',H:288,start:{e:0},demo:u=>({e:snap(mix(0,6,wave(u)),.2)}),
 facts:({e})=>{const g=pairGeo(20,30,20*rad,e/4);return {al:g.aw*deg,eps:g.eps}},
 pic(s,W,f){const m=13,y=88,x=W*.42,d=s.e/4*m,g=.5*2*Math.PI/20;let o=`<clipPath id="ga"><rect x="12" y="14" width="${W-24}" height="150"/></clipPath><g clip-path="url(#ga)">`+path(teeth(x-10*m,y,20,m,g*0),WARM,.35)+path(teeth(x+15*m+d,y,30,m,Math.PI+Math.PI/30),BLUE,.3);const L=90,c=x+d*.4,A=f.al*rad;o+=line(c-L*Math.sin(A),y-L*Math.cos(A),c+L*Math.sin(A),y+L*Math.cos(A),INK,2,dash)+line(c,y-90,c,y+90,MUTED,1)+`</g>`+dot(c,y,INK,3);
  return o+text(W/2,182,'ratio 30/20 = 1.5 in every case','middle',INK)+bar(W,216,'Pressure angle',f.al/32,BLUE,num(f.al,1)+'°')},
 talk:(s,f)=>(s.e===0?'The dashed line is the line of the push. It touches both base circles.':'The base circles stay the same. So the ratio does not change, only the line of the push gets steeper and the play grows.')+` Pairs of teeth in contact: ${num(f.eps,2)}. `+(f.eps<1?'Below 1! One pair lets go before the next one touches. The gears knock.':''),
 goals:[['Bring the pressure angle to 25° or more.',(s,f)=>f.al>=25],['Find where the teeth lose contact too early.',(s,f)=>f.eps<1]]});

const contactLab=kit([['z',12,60,262,'Teeth of both gears',unit(''),2],['a',15,28,312,'Pressure angle',unit('°'),1]],{
 title:'How many teeth carry the load?',hint:'Change the number of teeth and the angle.',H:338,start:{z:20,a:20},demo:u=>({z:snap(mix(16,60,wave(u)),2),a:20}),
 facts:({z,a})=>({eps:pairGeo(z,z,a*rad,0).eps,cut:z<2/Math.sin(a*rad)**2}),
 pic(s,W,f){const x0=30,w=W-60,p=w/3.3,e=f.eps;let o=text(x0,28,'one row for each pair of teeth','start',MUTED);for(let i=0;i<4;i++){const y=44+i*22,a=x0+i*p*.8,b=Math.min(x0+w,a+e*p*.8);if(a<x0+w)o+=rect(a,y,b-a,14,[BLUE,WARM][i%2],.5)}const y=140;for(let i=0;i<4;i++){const a=x0+i*p*.8,b=a+(e-1)*p*.8,c=x0+(i+1)*p*.8;if(i>0)o+=free0(rect(a,y,Math.max(0,b-a),20,BLUE,.45));o+=free0(rect(i?b:a,y,c-(i?b:a),20,WARM,.45))}o+=line(x0,y+20,x0+4*p*.8,y+20,INK,1.4)+text(x0,y+38,'red: one pair alone','start',WARM)+text(W-30,y+38,'blue: two pairs','end',BLUE);
  return o+bar(W,214,'Contact ratio',(f.eps-1)/1,f.eps<1.2?WARM:BLUE,num(f.eps,2))},
 talk:(s,f)=>`During ${num((f.eps-1)*100,0)}% of the time, two pairs share the load. `+(f.cut?'But with so few teeth, the cutter would dig into the foot. The true value is lower.':'More teeth and a smaller pressure angle raise this share. The gears run more quietly.'),
 goals:[['Raise the contact ratio to 1.8 or more.',(s,f)=>f.eps>=1.8],['Get below 1.4 without undercut.',(s,f)=>f.eps<1.4&&!f.cut]]});
const free0=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');

const cutLab=kit([['z',8,30,272,'Teeth',unit(''),1],['x',0,.6,322,'Cutter pulled out by',v=>num(v,2)+' modules',.05]],{
 title:'When the cutter digs into the foot',hint:'Take fewer teeth. Then pull the cutter out.',H:348,start:{z:20,x:0},demo:u=>({z:Math.round(mix(24,9,wave(u))),x:0}),
 // cutter with straight sides at 20°, tip 1 m deep without the rounding: no undercut if x >= 1 − z·sin²α/2
 facts:({z,x})=>{const need=Math.max(0,1-z*Math.sin(20*rad)**2/2);return {need,u:Math.max(0,need-x)}},
 pic(s,W,f){const cx=W/2,m=34,yp=96,r=s.z*m/2,cy=yp+r;const pts=[];const al=20*rad,rb=r*Math.cos(al),inv=t=>Math.tan(t)-t,half=Math.PI/(2*s.z)+2*s.x*Math.tan(al)/s.z,side=R=>{const c=Math.acos(Math.min(1,rb/R));return half+inv(al)-inv(c)},rt=r+m*(1+s.x),rf=r-m*(1.25-s.x);const flank=range(Math.max(rb,rf),rt,14).map(R=>[R,Math.max(.002,side(R))]);const dig=f.u*.32,base=side(Math.max(rb,rf));const foot=range(rf,Math.max(rb,rf),8).map(R=>{const v=(R-rf)/Math.max(1e-6,rb-rf);return [R,base*(1-dig*Math.sin(Math.PI*Math.min(1,v)))]});const all=rb>rf?[...foot,...flank]:flank;const Pt=(R,a)=>[cx+R*Math.sin(a),cy-R*Math.cos(a)],pitch=2*Math.PI/s.z;let o=`<clipPath id="gc"><rect x="14" y="16" width="${W-28}" height="160"/></clipPath><g clip-path="url(#gc)">`;const outline=[];for(const j of [-3,-2,-1,0,1,2,3]){const c=j*pitch;outline.push(...all.map(([R,a])=>Pt(R,c-a)),...[...all].reverse().map(([R,a])=>Pt(R,c+a)))}o+=`<path d="M${outline.map(p=>n(p[0])+' '+n(p[1])).join('L')}L${n(cx+400)} ${n(cy+200)}L${n(cx-400)} ${n(cy+200)}Z" fill="${f.u>0?WARM:BLUE}" fill-opacity=".3" stroke="${INK}" stroke-width="2"/>`+`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${MUTED}" stroke-dasharray="5 5"/>`+`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rb)}" fill="none" stroke="${WARM}" stroke-dasharray="2 4"/></g>`;
  return o+text(16,194,'grey: pitch circle','start',MUTED)+text(W-16,194,'red: base circle','end',WARM)+bar(W,232,'Depth of the undercut',f.u/.6,WARM,f.u?num(f.u,2)+' modules':'none')},
 talk:(s,f)=>f.u>0?`The cutter reaches below the base circle and eats the foot. The tooth gets weak. Pull the cutter out by ${num(f.need,2)} modules or take 17 teeth or more.`:s.x>.05&&s.z<17?'Shifted teeth: thick at the foot, pointed at the tip. So small gears are possible.':'From about 17 teeth on (for 20°), nothing is cut away.',
 goals:[['Cut a sound gear with 12 teeth or fewer.',(s,f)=>s.z<=12&&f.u===0],['Cut a gear that loses more than a quarter of a module at the foot.',(s,f)=>f.u>.25]]});

const leverLab=kit([['s',-600,600,262,'Sun',v=>num(v,0)+' rev/min',20],['r',-300,300,312,'Ring',v=>num(v,0)+' rev/min',20]],{
 title:'Three speeds on one lever',hint:'Move sun and ring. The carrier follows on the line.',H:338,start:{s:400,r:0},demo:u=>({s:snap(500*Math.cos(u*6.28),20),r:-100}),
 facts:({s,r})=>({c:(30*s+70*r)/100}),
 pic(s,W,f){const x0=44,w=W-88,y=104,k=.12,X={s:x0,c:x0+w*.7,r:x0+w},Y=v=>y-v*k;let o=line(24,y,W-24,y,MUTED,1,dash)+Object.values(X).map(x=>line(x,24,x,184,MUTED,1)).join('')+line(X.s,Y(s.s),X.r,Y(s.r),INK,3);for(const [x,v,c] of [[X.s,s.s,WARM],[X.c,f.c,BLUE],[X.r,s.r,MUTED]])o+=(Math.abs(v*k)>5?arrow(x,y,x,Y(v),c,4):'')+dot(x,Y(v),c);
  return o+text(X.s,200,'sun','middle',WARM)+text(X.c,200,'carrier','middle',BLUE)+text(X.r,200,'ring','middle',MUTED)+text(W/2,226,`carrier: ${num(f.c,0)} rev/min`,'middle',BLUE)},
 talk:(s,f)=>'Sun 30 teeth, ring 70. The three speeds always lie on one straight line. The carrier divides it as 70 to 30, so it is nearer to the ring. '+(Math.abs(f.c)<1?'Now the carrier stands still, although both others turn.':s.r===0?'The ring is held: the line turns about it.':''),
 goals:[['Let the carrier stand still while the sun turns.',(s,f)=>Math.abs(f.c)<1&&Math.abs(s.s)>=100],['Bring the carrier to 80 rev/min with a ring that turns backwards.',(s,f)=>s.r<0&&Math.abs(f.c-80)<3]]});

const lineLab=kit([['a',10,40,256,'Gear 1',unit(' teeth'),1],['c',10,40,306,'Gear 3',unit(' teeth'),1]],{
 title:'Input and output in one line',hint:'Both pairs must have 80 teeth in all.',H:332,start:{a:30,c:30},demo:u=>({a:Math.round(mix(32,16,wave(u))),c:20}),
 facts:({a,c})=>({b:80-a,d:80-c,i:(80-a)/a*(80-c)/c}),
 pic(s,W,f){const k=1.42,yo=70,y2=yo+40*k,g=(x,y,z,c)=>rect(x,y-z*k/2,20,z*k,c,.45);const x1=W*.3,x2=W*.62;let o=line(16,yo,x1+30,yo,INK,4)+line(x2-10,yo,W-16,yo,INK,4)+line(x1-24,y2,x2+44,y2,INK,4)+g(x1,yo,s.a,WARM)+g(x1,y2,f.b,MUTED)+g(x2,y2,s.c,WARM)+g(x2,yo,f.d,BLUE);
  return o+text(16,yo-10,'in','start',INK)+text(W-16,yo-10,'out','end',INK)+text(x1-6,yo+4-0,String(s.a),'end',WARM)+text(x1-6,y2+18,String(f.b),'end',INK)+text(x2+26,y2+18,String(s.c),'start',WARM)+text(x2+26,yo+22,String(f.d),'start',BLUE)+bar(W,212,'Whole ratio',f.i/30,BLUE,num(f.i,2))},
 talk:(s,f)=>`${f.b}/${s.a} × ${f.d}/${s.c} = ${num(f.i,2)}. Equal modules and one shaft distance: z₁ + z₂ = z₃ + z₄. `+(Math.min(s.a,s.c)<17?'A gear with fewer than 17 teeth needs a shifted cutter.':''),
 goals:[['Reach a ratio of 12 with at least 16 teeth on each gear.',(s,f)=>Math.abs(f.i-12)<.15&&Math.min(s.a,s.c)>=16],['Find the largest ratio without undercut (17 teeth or more).',(s,f)=>Math.min(s.a,s.c)>=17&&f.i>13.7]]});

const bestLab=kit([['i',1,30,278,'Ratio',unit('',1),.5],['J',4,400,328,'Load / rotor (inertia)',unit(''),4]],{
 title:'The ratio that starts fastest',hint:'Change the ratio. Then take another load.',H:354,start:{i:2,J:36},demo:u=>({i:snap(mix(1,26,wave(u)),.5),J:36}),
 // acceleration of the load a = T·i/(Jm·i² + JL), against the best value
 facts:({i,J})=>{const b=Math.sqrt(J);return {b,a:2*b*i/(i*i+J)}},
 pic(s,W,f){const x0=40,w=W-60,y0=182,h=140,X=i=>x0+i/30*w;let o=box(x0,y0,w,h)+pathOf(range(.2,30,100).map(i=>[X(i),y0-bestLab.facts({i,J:s.J}).a*h*.92]),INK,2.6)+line(X(f.b),y0,X(f.b),y0-h*.92,BLUE,1.4,dash)+dot(X(s.i),y0-f.a*h*.92,WARM)+text(X(f.b)+(f.b>20?-6:6),y0-10,`√${s.J} = ${num(f.b,1)}`,f.b>20?'end':'start',BLUE)+text(x0+w,y0+18,'ratio','end',MUTED)+text(x0+6,30,'how fast the load speeds up','start',MUTED);
  return o+bar(W,232,'Part of the best value',f.a,f.a>.95?BLUE:WARM,num(f.a*100,0)+'%')},
 talk:(s,f)=>s.i<f.b*.7?'The load is too heavy for the motor. Take a larger ratio.':s.i>f.b*1.4?'Most of the torque goes into the rotor of the motor itself.':'At the best ratio, half of the torque speeds up the rotor and half the load. The curve is flat here, so the exact value hardly matters.',
 goals:[['Find the best ratio for a load of 100 times the rotor or more.',(s,f)=>s.J>=100&&f.a>.995],['Take a ratio twice as large as the best one.',(s,f)=>Math.abs(s.i/f.b-2)<.06]]});

const hybLab=kit([['e',0,4000,262,'Engine (carrier)',v=>num(v,0)+' rev/min',100],['v',0,120,312,'Car (ring)',unit(' km/h'),5]],{
 title:'The gear box of a hybrid car',hint:'Drive the car with and without the engine.',H:338,start:{e:2000,v:60},demo:u=>({e:snap(mix(0,3600,wave(u)),100),v:60}),
 // sun 30 teeth (generator), ring 78; the ring turns with 30 rev/min for each km/h
 facts:({e,v})=>({r:30*v,g:(108*e-78*30*v)/30}),
 pic(s,W,f){const x0=50,w=W-100,y=116,k=.0068,X=[x0,x0+w*78/108,x0+w],Y=v=>y-clamp(v*k,-84,90);let o=line(24,y,W-24,y,MUTED,1,dash)+line(X[0],y-f.g*k,X[2],y-f.r*k,INK,3);[[X[0],f.g,WARM],[X[1],s.e,BLUE],[X[2],f.r,INK]].forEach(([x,v,c])=>{o+=(Math.abs(v*k)>5?arrow(x,y,x,y-v*k,c,4):'')+dot(x,y-v*k,c)});
  o=`<clipPath id="gh"><rect x="0" y="14" width="${W}" height="196"/></clipPath><g clip-path="url(#gh)">${o}</g>`;return o+text(X[0],226,'generator','middle',WARM)+text(X[1],226,'engine','middle',BLUE)+text(X[2]+4,226,'wheels','middle',INK)+text(W-12,24,`generator ${num(f.g,0)} rev/min`,'end',WARM)},
 talk:(s,f)=>s.e===0?'The engine stands still. The electric motor drives the ring, and the generator turns backwards without load.':Math.abs(f.g)<300?'The generator nearly stands still: all power goes straight to the wheels, without the way through the battery.':'Engine speed and car speed are free from each other. The generator takes up the difference. This works like a gear box without steps.',
 goals:[['Drive at 50 km/h or more with the engine off.',s=>s.v>=50&&s.e===0],['Bring the generator to rest while the engine runs at 1500 rev/min or more.',(s,f)=>s.e>=1500&&Math.abs(f.g)<200]]});

const huntLab=kit([['a',12,24,266,'Small gear',unit(' teeth'),1],['b',30,48,316,'Large gear',unit(' teeth'),1],['t',0,60,366,'Turns of the small gear',unit(''),1]],{
 title:'One bad tooth',hint:'Let it run. Which teeth does the red one hit?',H:392,start:{a:12,b:36,t:0},demo:u=>({a:u<.5?12:13,b:36,t:Math.round((u*2%1)*50)}),
 facts:({a,b,t})=>{const h=new Set();for(let i=0;i<=t;i++)h.add(i*a%b);return {h,hit:h.size,all:b/gcd(a,b)}},
 pic(s,W,f){const m=Math.min(4.2,(W-50)/(s.a+s.b),160/s.b),r1=s.a*m/2,r2=s.b*m/2,x1=(W-(r1+r2)*2)/2+r1,x2=x1+r1+r2,y=112,o1=gear(x1,y,s.a,m,0,BLUE,.25),g=mesh(s.a,0,s.b);let o=o1+gear(x2,y,s.b,m,g,BLUE,.2)+dot(x1+r1,y,WARM,4.5);for(const k of f.h){const a=g+(k-.5+.5)*2*Math.PI/s.b+0;o+=dot(x2+r2*Math.cos(a),y-r2*Math.sin(a),WARM,2.6)}
  return o+bar(W,226,'Teeth that get hit',f.hit/s.b,WARM,`${f.hit} of ${s.b}`)},
 talk:(s,f)=>f.all<s.b?`${s.a} and ${s.b} share the factor ${gcd(s.a,s.b)}. The red tooth always hits the same ${f.all} teeth. They wear out quickly.`:`${s.a} and ${s.b} have no common factor. The red tooth hits each of the ${s.b} teeth in turn, so the wear spreads evenly.`,
 goals:[['Let the bad tooth hit every tooth of the large gear.',(s,f)=>f.hit===s.b],['Find a pair in which it hits only 2 teeth, even after 20 turns.',(s,f)=>s.t>=20&&f.hit===2]]});

export const gearLabs={'gear-pair':pairLab,'gear-idle':idleLab,'gear-string':stringLab,'gear-planet':planetLab,'gear-train':trainLab,'gear-force':forceLab,'gear-apart':apartLab,'gear-contact':contactLab,'gear-cut':cutLab,'gear-lever':leverLab,'gear-line':lineLab,'gear-best':bestLab,'gear-hybrid':hybLab,'gear-hunt':huntLab};
