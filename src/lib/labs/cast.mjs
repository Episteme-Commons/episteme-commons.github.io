// Figures to play with for casting: freezing, risers, filling and defects.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const mm=unit(' mm'),cm=unit(' cm'),pc=unit('%'),HOT='#f08a24',SAND='#d9c49a',SOLID='#8f99a8',G=9.81;
const sand=(x,y,w,h)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${SAND}" fill-opacity=".55"/>`;
const fill=(x,y,w,h,c,o=.95)=>w>0&&h>0?`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${c}" fill-opacity="${o}"/>`:'';

const freLab=kit([['t',10,100,256,'Thickness',mm,5],['w',50,200,306,'Length and width',mm,10],['m',0,20,356,'Time since pouring',unit(' min',1),.5]],{
 title:'From the skin to the middle',hint:'Let the time run. Then make the plate thicker.',H:382,start:{t:40,w:200,m:0},demo:u=>({t:50,w:150,m:snap(9*u,.5)}),
 facts:({t,w,m})=>{const T=t/10,L=w/10,M=L*L*T/(2*L*L+4*L*T),e=2.35*M*M;return {M,e,s:Math.min(1,Math.sqrt(m/e))}},
 pic(s,W,f){const k=.92,w=s.w*k,h=s.t*k,x=W/2-w/2,y=98-h/2,q=f.s*Math.min(w,h)/2;return sand(20,30,W-40,138)+fill(x,y,w,h,SOLID)+fill(x+q,y+q,w-2*q,h-2*q,HOT)+`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${INK}" stroke-width="1.8"/>`+(f.s>=1?`<ellipse cx="${n(W/2)}" cy="98" rx="${n(w*.16)}" ry="${n(Math.max(2,h*.07))}" fill="${INK}"/>`:'')+text(24,186,`V/A = ${num(f.M,2)} cm`,'start',BLUE)+text(W-24,186,`frozen after ${num(f.e,1)} min`,'end',INK)+bar(W,216,'Frozen',f.s>=1?1:s.m/f.e,f.s>=1?WARM:BLUE,f.s>=1?'all, with a hole':num(100*Math.min(1,s.m/f.e),0)+'% of the time')},
 talk:(s,f)=>f.s>=1?'The last liquid in the middle had too little volume. A hole is left there.':'The layer grows fast at first, then slower: each millimetre must push its heat through more warm sand.',
 goals:[['Wait until this casting is frozen.',(s,f)=>f.s>=1],['Make a casting that needs more than 10 min.',(s,f)=>f.e>10]]});

const riLab=kit([['d',40,160,256,'Riser, d = h',mm,5],['t',20,80,306,'Thickness of the plate',mm,5],['u',0,100,356,'Time',v=>v+'% of the end',5]],{
 title:'Where does the hole end up?',hint:'Start with a small riser and let the time run.',H:382,start:{d:60,t:40,u:0},demo:u=>({d:u<.5?60:120,t:40,u:snap(100*((u*2)%1),5)}),
 // plate 200 × 200 mm; riser cylinder, all its faces cool
 facts:({d,t,u})=>{const T=t/10,M=400*T/(800+80*T),R=d/60,ec=2.35*M*M,er=2.35*R*R,e=Math.max(ec,er)*u/100;return {M,R,ec,er,c:Math.min(1,Math.sqrt(e/ec)),r:Math.min(1,Math.sqrt(e/er)),good:R>=1.2*M,end:u===100}},
 pic(s,W,f){const k=.78,w=200*k,h=s.t*k,x=24,y=176-h,d=s.d*k,rx=x+w+14,ry=176-d-0,qc=f.c*h/2,qr=f.r*d/2;let o=sand(16,30,W-32,152)+fill(x,y,w+16,h,SOLID)+fill(rx,176-d,d,d,SOLID)+fill(x+qc,y+qc,w-qc+ (f.r<1&&f.c<1?16:-qc),h-2*qc,HOT)+fill(rx+qr,176-d+qr,d-2*qr,d-2*qr,HOT);if(f.end)o+=f.good?`<ellipse cx="${n(rx+d/2)}" cy="${n(176-d*.72)}" rx="${n(d*.2)}" ry="${n(d*.16)}" fill="${INK}"/>`:`<ellipse cx="${n(x+w/2)}" cy="${n(y+h/2)}" rx="26" ry="${n(Math.max(3,h*.12))}" fill="${INK}"/>`;
  return o+text(24,24,`plate ${num(f.ec,1)} min`,'start',INK)+text(W-24,24,`riser ${num(f.er,1)} min`,'end',f.good?BLUE:WARM)+bar(W,212,'Modulus, riser/plate',f.R/f.M/2,f.good?BLUE:WARM,num(f.R/f.M,2))},
 talk:(s,f)=>f.good?'The riser stays liquid longer and feeds the plate. The hole sits in the riser, which you cut off.':f.R>f.M?'The riser freezes only a little later. This is too close: aim for 1.2 times the modulus.':'The riser freezes first. It even takes metal out of the plate.',
 goals:[['Get a sound plate: let the time run to the end.',(s,f)=>f.end&&f.good],['Feed a plate of 60 mm or more with a riser of at most 135 mm.',(s,f)=>s.t>=60&&s.d<=135&&f.good]]});

const sprLab=kit([['h',50,500,256,'Height of the sprue',mm,10],['A',50,1000,306,'Smallest area',unit(' mm²'),50],['V',1,20,356,'Mould',unit(' litres'),1]],{
 title:'Fill it, but not too fast',hint:'Make the sprue four times as high.',H:382,start:{h:100,A:100,V:3},demo:u=>({h:snap(mix(60,480,wave(u)),10),A:300,V:3}),
 facts:({h,A,V})=>{const v=Math.sqrt(2*G*h/1000);return {v,Q:v*A/1000,t:V/(v*A/1000)}},
 pic(s,W,f){const x=74,y1=176,h=s.h*.27,w=4+Math.sqrt(s.A)*.42,mw=30+s.V*5.5,mh=44;let o=sand(16,24,W-32,160)+area([[x-22,y1-h-16],[x+22,y1-h-16],[x+w*.8,y1-h],[x+w/2,y1],[x-w/2,y1],[x-w*.8,y1-h]],HOT,.95,INK)+fill(x-w/2,y1-8,70,8,HOT)+rect(x+60,y1-mh,mw,mh,HOT,.75);
  return o+text(x+60,42,`v = ${num(f.v,1)} m/s`,'start',BLUE)+text(x+60,62,`flow ${num(f.Q,2)} l/s`,'start',INK)+bar(W,212,'Time to fill',f.t/30,f.t>20?WARM:BLUE,num(f.t,1)+' s')},
 talk:(s,f)=>f.t>20?'Slow. A thin wall would freeze before the mould is full.':f.v>2.5?'The metal is fast. It splashes, takes in air and washes sand away.':'v = √(2gh). Four times the height gives only twice the speed.',
 goals:[['Fill 10 litres or more within 10 s.',(s,f)=>s.V>=10&&f.t<=10],['Reach a speed of 3 m/s.',(s,f)=>f.v>=3]]});

export const METAL=[['aluminium',1.3,2700,6.5],['steel',2,7850,3],['grey iron',1,7200,0]];
const patLab=kit([['L',100,1000,256,'Length of the part',mm,50],['a',0,10,306,'To machine at each end',mm,1],['k',0,2,356,'Metal',v=>METAL[v][0],1]],{
 title:'Make the model a little too large',hint:'Change the metal, then the length.',H:382,start:{L:300,a:0,k:0},demo:u=>({L:500,a:4,k:Math.floor(2.99*u)}),
 facts:({L,a,k})=>{const c=L+2*a;return {c,p:c*(1+METAL[k][1]/100),s:c*METAL[k][1]/100}},
 pic(s,W,f){const x=26,k=(W-60)/1100*1,w=v=>60+(v-100)*.19,R=(y,a,v,c)=>rect(x,y,w(v),24,c,.6)+text(x,y-6,a,'start',INK)+text(W-14,y-6,num(v,1)+' mm','end',c);return R(38,'pattern of wood',f.p+(f.p-s.L)*4,'#c79a5b').replace(num(f.p+(f.p-s.L)*4,1),num(f.p,1))+R(92,'casting, cold',f.c+(f.c-s.L)*4,SOLID).replace(num(f.c+(f.c-s.L)*4,1),num(f.c,1))+R(146,'finished part',s.L,BLUE)+bar(W,212,'Shrinks as a solid by',f.s/22,WARM,num(f.s,1)+' mm')},
 talk:()=>'First add the metal for machining, then the shrinkage: (L + 2a)·(1 + s). The differences are drawn larger than they are.',
 goals:[['Make a pattern that is 20 mm or more longer than the part, without machining.',(s,f)=>s.a===0&&f.p-s.L>=19.9],['Find a grey iron part with a pattern of 400 to 410 mm, machined at both ends.',(s,f)=>s.k===2&&s.a>0&&f.p>=400&&f.p<=410]]});

const rulLab=kit([['t',5,80,256,'Thickness of the plate',mm,5],['w',100,600,306,'Length and width',mm,50],['b',2,8,356,'Loss of volume β',pc,1]],{
 title:'Time or volume: which rule decides?',hint:'Make the plate thin and wide.',H:382,start:{t:50,w:200,b:4},demo:u=>({t:snap(mix(75,8,wave(u)),5),w:400,b:5}),
 facts:({t,w,b})=>{const T=t/10,L=w/10,V=L*L*T,M=V/(2*L*L+4*L*T),d1=6*1.2*M*10,d2=Math.cbrt(4*b/100*V/.14/Math.PI)*10;return {M,d1,d2,d:Math.max(d1,d2),vol:d2>d1}},
 pic(s,W,f){const k=.32,x=20,w=s.w*k*.72,h=Math.max(3,s.t*k*1.2),d=f.d*k*1.2;let o=rect(x,166-h,w,h,SOLID,.8)+rect(x+w+10,166-d,d,d,HOT,.8)+line(x+w,166-Math.min(h,8)/2,x+w+10,166-Math.min(h,8)/2,SOLID,5);
  return o+text(24,30,`time rule: ${num(f.d1,0)} mm`,'start',f.vol?MUTED:WARM)+text(24,50,`volume rule: ${num(f.d2,0)} mm`,'start',f.vol?WARM:MUTED)+bar(W,212,'Riser needed, d = h',f.d/350,f.vol?WARM:BLUE,`${num(f.d,0)} mm`)},
 talk:(s,f)=>f.vol?'Thin and wide: it freezes fast, but it needs much liquid. The volume decides.':'Chunky: the riser is large anyway, since it must freeze last. The time decides.',
 goals:[['Find a plate where the volume decides.',(s,f)=>f.vol],['Find a plate for which both rules agree within 3 mm.',(s,f)=>Math.abs(f.d1-f.d2)<=3]]});

const tapLab=kit([['h',50,300,256,'Height of the sprue',mm,10],['c',20,100,306,'Depth of the cup',mm,5],['r',20,100,356,'Lower area/upper area',pc,5]],{
 title:'Falling metal gets thin',hint:'Start with a straight sprue, 100%. Then make it narrow below.',H:382,start:{h:150,c:50,r:100},demo:u=>({h:150,c:50,r:snap(mix(100,35,wave(u)),5)}),
 // liquid iron, 7000 kg/m³; pressure at the top of the sprue against the air
 facts:({h,c,r})=>{const v2=Math.sqrt(2*G*(h+c)/1000),v1=v2*r/100,p=7000*(G*c/1000-v1*v1/2)/1000;return {v2,v1,p,need:Math.sqrt(c/(h+c))*100,air:p<-.01}},
 pic(s,W,f){const cx=92,y0=52,k=.4,H=s.h*k,t=22,b=22*s.r/100,cup=s.c*.3;let o=sand(16,y0,W-32,H+12)+area([[cx-44,y0-cup],[cx+44,y0-cup],[cx+44,y0],[cx-44,y0]],HOT,.95,INK)+area([[cx-t,y0],[cx+t,y0],[cx+b,y0+H],[cx-b,y0+H]],HOT,.95,INK);if(f.air)for(let i=0;i<5;i++){const y=y0+10+i*H/6;o+=arrow(cx-t-24,y,cx-t+(t-b)*(y-y0)/H-1,y,BLUE,2)+dot(cx-t+10+(t-b)*(y-y0)/H*.8,y+3,'#fff',3)}
  return o+text(W-20,82,`top ${num(f.v1,1)} m/s`,'end',INK)+text(W-20,102,`bottom ${num(f.v2,1)} m/s`,'end',INK)+text(W-20,130,`needs ≤ ${num(f.need,0)}%`,'end',MUTED)+bar(W,212,'Upper pressure against the air',Math.min(1,Math.abs(f.p)/15),f.air?WARM:BLUE,num(f.p,1)+' kPa')},
 talk:(s,f)=>f.air?'The pressure is below the one of the air. The sand lets air through, and bubbles get into the metal.':'The sprue is narrow enough: it stays full, and no air comes in. This is A_top/A_bottom = √(h_bottom/h_top).',
 goals:[['Stop the bubbles.',(s,f)=>!f.air],['Stop them with a lower area of 60% or more.',(s,f)=>!f.air&&s.r>=60]]});

const gatLab=kit([['g',5,60,266,'Gates/sprue, area',v=>num(v/10,1)+' : 1',5],['h',50,400,316,'Height of the metal above',mm,25]],{
 title:'Where is the narrowest place?',hint:'Open the gates wider than the sprue.',H:342,start:{g:5,h:200},demo:u=>({g:snap(mix(5,60,wave(u)),5),h:200}),
 facts:({g,h})=>{const v=Math.sqrt(2*G*h/1000),r=g/10,q=Math.min(1,r);return {v,q,vg:v*q/r,press:r<1}},
 pic(s,W,f){const x=62,y=128,H=s.h*.18+14,a=16,b=a*Math.min(3.4,s.g/10);let o=sand(16,30,W-32,148)+area([[x-22,y-H-14],[x+22,y-H-14],[x+a/2+3,y-H],[x+a/2,y],[x-a/2,y],[x-a/2-3,y-H]],HOT,.95,INK)+fill(x-a/2,y,130,f.press?22:14,HOT)+line(x-a/2,y+22,x+122,y+22,INK,1.4)+rect(x+122,y+22-b,34,b,HOT,.9)+rect(x+156,y-46,44,68,SOLID,.25);const L=clamp(f.vg*22,6,70);o+=arrow(x+128,y+22-b/2,x+134+L,y+22-b/2,WARM,3);
  return o+text(W-24,48,f.press?'gates are the choke':'sprue is the choke','end',f.press?WARM:BLUE)+text(W-24,68,`flow ${num(f.q*100,0)}%`,'end',INK)+bar(W,216,'Speed into the mould',f.vg/3,f.vg>.5?WARM:BLUE,num(f.vg,2)+' m/s')},
 talk:(s,f)=>f.vg<=.5?'Calm enough for aluminium: below about 0.5 m/s, the skin of the stream does not fold in.':f.press?'The gates keep the runner full. This is good for iron, but the jet is fast.':'The stream slows down in the wide gates. For clean aluminium, go below about 0.5 m/s.',
 goals:[['Reach a speed of 0.5 m/s or less.',(s,f)=>f.vg<=.5],['Reach a jet of more than 2.5 m/s.',(s,f)=>f.vg>2.5]]});

const shpLab=kit([['q',2,30,266,'Height/diameter',v=>num(v/10,1),1],['k',0,1,316,'Riser',v=>v?'beside the casting':'on top of it',1]],{
 title:'The best shape for the same metal',hint:'All risers hold one litre. Which one stays hot longest?',H:342,start:{q:20,k:0},demo:u=>({q:Math.round(mix(3,28,wave(u))),k:Math.floor(u*1.99)}),
 facts:({q,k})=>{const r=q/10,d=Math.cbrt(4000/(Math.PI*r)),A=Math.PI*d*d*r+(k?2:1)*Math.PI*d*d/4,M=1000/A,B=k?1:.5,D=Math.cbrt(4000/(Math.PI*B)),Mb=1000/(Math.PI*D*D*B+(k?2:1)*Math.PI*D*D/4);return {d,M,t:2.35*M*M,rel:(M/Mb)**2}},
 pic(s,W,f){const cx=94,k=6.2,w=f.d*k/1.35,h=w*s.q/10,y=s.k?168:148;let o=sand(16,24,150,154);o+=s.k?rect(24,150,24,18,SOLID,.8)+line(48,160,cx-w/2,160,SOLID,8):rect(24,148,134,22,SOLID,.8);const hh=Math.min(h,122);o+=rect(cx-w/2,y-hh,w,hh,HOT,.85)+arrow(cx+w/2+2,y-hh/2,cx+w/2+18,y-hh/2,WARM,2)+arrow(cx-w/2-2,y-hh/2,cx-w/2-18,y-hh/2,WARM,2)+arrow(cx,y-hh-1,cx,y-hh-13,WARM,2);
  return o+text(W-14,48,`d = ${num(f.d,1)} cm`,'end',INK)+text(W-14,70,`V/A = ${num(f.M,2)} cm`,'end',BLUE)+text(W-14,92,`${num(f.t,1)} min`,'end',WARM)+bar(W,216,'Time against the best shape',f.rel,f.rel>.99?BLUE:WARM,num(f.rel*100,0)+'%')},
 talk:s=>s.k?'All faces lose heat. The best is h = d.':'The lower face sits on the hot casting and loses no heat. The best is h = d/2.',
 goals:[['Find the best riser on top.',(s,f)=>s.k===0&&f.rel>.999],['Find the best riser beside the casting.',(s,f)=>s.k===1&&f.rel>.999]]});

const skiLab=kit([['b',20,200,256,'Thickness of the slab',mm,10],['t',0,40,306,'Time',unit(' min'),1],['k',0,1,356,'Cooled from',v=>v?'both sides':'one side',1]],{
 title:'Twice as thick: four times as long',hint:'Let the time run.',H:382,start:{b:100,t:0,k:0},demo:u=>({b:120,t:Math.round(36*u),k:1}),
 // s = 25 mm · √(t in min)
 facts:({b,t,k})=>{const s=25*Math.sqrt(t),need=b/(k?2:1);return {s:Math.min(s,need),e:(need/25)**2,done:s>=need}},
 pic(s,W,f){const x0=20,k=.52,w=s.b*k,q=f.s*k;let o=fill(x0,30,w,126,HOT)+fill(x0,30,q,126,SOLID)+(s.k?fill(x0+w-q,30,q,126,SOLID):'')+`<rect x="${n(x0)}" y="30" width="${n(w)}" height="126" fill="none" stroke="${INK}" stroke-width="1.8"/>`;const gx=158,gw=W-176,X=t=>gx+t/40*gw,Y=v=>156-v/160*122;o+=box(gx,156,gw,126)+pathOf(range(0,40,60).map(t=>[X(t),Y(25*Math.sqrt(t))]),BLUE,2.8)+dot(X(s.t),Y(25*Math.sqrt(s.t)),WARM)+text(gx+gw,174,'40 min','end',MUTED)+text(gx+6,36,'layer, mm','start',BLUE);
  return o+bar(W,212,'Solid layer',f.done?1:f.s/(s.b/(s.k?2:1)),f.done?WARM:BLUE,`${num(f.s,0)} mm`)},
 talk:(s,f)=>`Solid after ${num(f.e,1)} min. s = k·√t. ${s.k?'From both sides, only half of the thickness counts: a quarter of the time.':'The first 25 mm take one minute, the next 25 mm take three.'}`,
 goals:[['Freeze a slab of 200 mm.',(s,f)=>s.b===200&&f.done],['Freeze 100 mm or more within 5 min.',(s,f)=>s.b>=100&&s.t<=5&&f.done]]});

const belLab=kit([['h',50,300,266,'Height of the mould',mm,10],['t',0,40,316,'Time',unit(' s'),1]],{
 title:'From below, the metal pushes back',hint:'Let the time run. Compare both moulds.',H:342,start:{h:200,t:0},demo:u=>({h:280,t:Math.round(38*u)}),
 // sprue 300 mm, mould 0.1 m², gate 500 mm²
 facts:({h,t})=>{const H=.3,g=Math.sqrt(2*G),r=.0005/.1,y=x=>{const z=Math.sqrt(H)-x*r*g/2;return z>0?H-z*z:H};const e=2/(r*g)*(Math.sqrt(H)-Math.sqrt(Math.max(0,H-h/1000))),top=h/1000/(r*Math.sqrt(2*G*H));return {y:Math.min(y(t),h/1000)*1000,yt:Math.min(h,t/top*h),e,top,q:e/top}},
 pic(s,W,f){const k=.4,b=166,D=(x,lv,a)=>{const h=s.h*k;return sand(x,b-128,126,136)+rect(x+48,b-h,70,h,'#fff',.6)+fill(x+49,b-lv*k,68,lv*k,HOT)};let o=D(16,f.yt)+D(158,f.y);o+=fill(30,b-120,8,120-s.h*k-0>0?120-s.h*k:1,HOT)+fill(30,b-s.h*k-8,40,7,HOT)+fill(172,b-120,8,120,HOT)+fill(172,b-7,36,7,HOT);
  return o+text(79,32,`from the top ${num(f.top,1)} s`,'middle',INK)+text(221,32,`below ${num(f.e,1)} s`,'middle',INK)+bar(W,216,'Below against top',f.q/2,BLUE,`${num(f.q,2)} times as long`)},
 talk:(s,f)=>f.q>1.99?'The mould is as high as the sprue: exactly twice as long.':'The higher the metal stands, the less height is left to push it. But it rises calmly and folds in less oxide.',
 goals:[['Find a mould that takes twice as long from below.',(s,f)=>f.q>1.99],['Fill a mould of 200 mm or more completely from below.',(s,f)=>s.h>=200&&s.t>=f.e]]});

const corLab=kit([['k',0,2,256,'Metal',v=>METAL[v][0],1],['V',1,20,306,'Core of sand',unit(' litres'),1],['h',50,400,356,'Metal above the mould',mm,25]],{
 title:'Liquid metal lifts the core and the lid',hint:'Change aluminium to iron.',H:382,start:{k:0,V:2,h:100},demo:u=>({k:Math.floor(2.99*u),V:8,h:200}),
 // lid area 0.12 m², core 1600 kg/m³
 facts:({k,V,h})=>{const r=METAL[k][2];return {c:(r-1600)*G*V/1000,l:r*G*h/1000*.12}},
 pic(s,W,f){const x=36,w=W-110,y=104,a=26+s.V*3.4,h=16+s.V*1.3,cy=y+30;let o=sand(20,34,W-76,144)+rect(x,y,w,60,HOT,.85)+rect(x+w/2-a,cy-h/2+2,2*a,h,SAND,1)+rect(x-10,cy-5,w/2-a+10,10,SAND,1)+rect(x+w/2+a,cy-5,w/2-a+10,10,SAND,1);const l=clamp(f.c/14,6,46);o+=arrow(x+w/2,cy,x+w/2,cy-l,BLUE,4);for(const q of [.12,.3,.7,.88])o+=arrow(x+w*q,y,x+w*q,y-clamp(f.l/60,6,56),WARM,3);
  return o+text(24,24,`core pushed up by ${num(f.c,0)} N`,'start',BLUE)+bar(W,212,'Lid pushed up by',f.l/4000,WARM,`${num(f.l,0)} N = ${num(f.l/G,0)} kg`)},
 talk:()=>'The core floats like a cork. The lid gets the pressure ρ·g·h on its whole area. Clamps or weights must hold it down.',
 goals:[['Lift the lid with more than 200 kg.',(s,f)=>f.l/G>200],['Load the core with less than 100 N, with 5 litres or more.',(s,f)=>s.V>=5&&f.c<100]]});

const musLab=kit([['r',1,150,266,'Freezing range of the alloy',unit(' K'),1],['g',5,100,316,'Fall of the temperature',unit(' K/cm'),5]],{
 title:'A clean front or a mushy zone?',hint:'Take an alloy with a wide freezing range.',H:342,start:{r:5,g:20},demo:u=>({r:Math.round(mix(3,140,wave(u))),g:20}),
 facts:({r,g})=>({w:r/g*10}),
 pic(s,W,f){const x0=20,w=W-40,k=2.6,z=Math.min(f.w*k,w-70),x1=x0+56;let o=fill(x0,36,x1-x0+z,120,SOLID)+fill(x1,36,w-56,120,HOT,.95);const m=8;for(let i=0;i<m;i++){const y=36+120*(i+.5)/m;o+=area([[x1-1,y-6.5],[x1+Math.max(2,z),y],[x1-1,y+6.5]],SOLID,1);for(let j=1;j<Math.floor(z/11);j++){const x=x1+j*11,q=6*(1-j*11/z);o+=line(x,y-q-1,x,y+q+1,SOLID,2.6)}}if(z>60)for(let i=0;i<7;i++)o+=dot(x1+9+i%3*8,46+i*15,INK,2);
  return o+text(x0+4,28,'solid','start',INK)+text(x1+z/2+4,28,z>70?'mushy':'','middle',INK)+text(x0+w,28,'liquid','end',WARM)+text(24,178,z>60?'many small pores':'one large hole at the end','start',z>60?WARM:BLUE)+bar(W,216,'Width of the mushy zone',f.w/100,f.w>23?WARM:BLUE,num(f.w,0)+' mm')},
 talk:(s,f)=>f.w>23?'The last liquid must creep between the arms of the crystals. It gets stuck and leaves small pores everywhere.':'A smooth front moves inwards. The liquid follows easily, and a riser takes the whole hole.',
 goals:[['Make a mushy zone of 50 mm or more.',(s,f)=>f.w>=50],['Keep it below 10 mm for an alloy with a range of 60 K or more.',(s,f)=>s.r>=60&&f.w<10]]});

const denLab=kit([['q',0,20,266,'Cooling rate',v=>num(10**(v/10),10**(v/10)<10?1:0)+' K/s',1]],{
 title:'Fast cooling makes fine crystals',hint:'Cool faster.',H:292,start:{q:2},demo:u=>({q:Math.round(20*wave(u))}),
 facts:({q})=>({l:50*10**(-q/30)}),
 pic(s,W,f){const x0=20,y0=24,w=W-40,h=146,L=f.l*1.35;let o=`<rect x="${x0}" y="${y0}" width="${n(w)}" height="${h}" fill="${HOT}" fill-opacity=".35" stroke="${INK}"/>`;const st=Math.max(L*1.9,34);for(let x=x0+st/2;x<x0+w-4;x+=st){o+=line(x,y0+h,x,y0+8,SOLID,Math.max(2,L*.22));for(let y=y0+h-6;y>y0+14;y-=L*.62){const q=Math.min(st*.42,(y-y0)*.35);o+=line(x-q,y-q*.25,x,y,SOLID,Math.max(1.4,L*.16))+line(x+q,y-q*.25,x,y,SOLID,Math.max(1.4,L*.16))}}
  return o+bar(W,212,'Distance of the arms',f.l/50,f.l>30?WARM:BLUE,num(f.l,0)+' µm')},
 talk:(s,f)=>f.l>30?'Slow, as in thick sand castings. Pores and brittle particles between the arms can grow large.':f.l>16?'Medium, as in a metal mould.':'Fast, as in thin die castings. Pores stay small, and the part stands more load cycles.',
 goals:[['Halve the distance from 50 µm to 25 µm or less.',(s,f)=>f.l<=25.1]]});

const feeLab=kit([['t',10,60,256,'Thickness of the plate',mm,5],['L',50,400,306,'From the riser to the end',mm,10],['c',0,1,356,'Chill at the end',v=>v?'yes':'no',1]],{
 title:'How far can a riser feed?',hint:'Make the plate longer.',H:382,start:{t:25,L:80,c:0},demo:u=>({t:25,L:snap(mix(60,300,wave(u)),10),c:0}),
 // rule for steel plates: 2t next to the riser + 2.5t at the end; a chill adds 50 mm
 facts:({t,L,c})=>{const r=2*t,e=2.5*t+50*c;return {r,e,max:r+e,bad:Math.max(0,L-r-e)}},
 pic(s,W,f){const k=.46,x=62,h=8+s.t*.6,y=150,w=s.L*k,e=Math.min(f.e,s.L)*k,r=Math.min(f.r,s.L)*k;let o=rect(16,58,46,92,HOT,.85)+rect(x,y-h,w,h,SOLID,.55)+fill(x+1,y-h+1,r,h-2,WARM,.35)+fill(x+w-e,y-h+1,e-1,h-2,BLUE,.35)+(s.c?rect(x+w,y-h-8,12,h+16,INK,.8):'');if(f.bad)for(let i=0;i<Math.max(1,f.bad*k/9);i++)o+=dot(x+r+5+i*9,y-h/2+(i%2?3:-3),INK,2.4);
  return o+text(18,50,'riser','start',WARM)+text(x+6,y+18,'fed by the riser','start',WARM)+text(W-12,y+18,'cooled by the end','end',BLUE)+text(W-12,40,`reaches ${num(f.max,0)} mm`,'end',INK)+bar(W,212,'Length with pores',f.bad/200,f.bad?WARM:BLUE,num(f.bad,0)+' mm')},
 talk:(s,f)=>f.bad?'In between, the plate freezes everywhere at once, and the path closes. Use a second riser, a chill, or a thicker plate.':'At the end, the extra face cools the metal, so the freezing runs towards the riser. The path stays open. This is a rule for steel plates.',
 goals:[['Get pores in the plate.',(s,f)=>f.bad>0],['Feed 150 mm or more without pores, with a plate of 25 mm or less.',(s,f)=>s.L>=150&&s.t<=25&&!f.bad]]});

export const castLabs={'cast-freeze':freLab,'cast-riser':riLab,'cast-sprue':sprLab,'cast-pattern':patLab,'cast-rules':rulLab,'cast-taper':tapLab,'cast-gate':gatLab,'cast-shape':shpLab,'cast-skin':skiLab,'cast-below':belLab,'cast-core':corLab,'cast-mush':musLab,'cast-arms':denLab,'cast-feed':feeLab};
