// Figures to play with for lathe, mill, shaper, drill and grinding wheel.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const mm=unit(' mm'),rad=Math.PI/180;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;

const coneLab=kit([['D',30,80,256,'Large diameter',mm,2],['d',10,80,306,'Small diameter',mm,2],['l',40,300,356,'Length of the cone',mm,20]],{
 title:'How do you turn a cone?',hint:'Change the diameters. The bar is 300 mm long.',H:382,start:{D:50,d:50,l:100},demo:u=>({D:60,d:snap(mix(20,60,wave(u)),2),l:160}),
 facts:({D,d,l})=>({a:Math.atan((D-d)/2/l)/rad,off:300*(D-d)/2/l,bad:d>D}),
 pic(s,W,f){const k=(W-60)/300,x0=30,y=96,c=x0+s.l*k,R=s.D/2*k,r=s.d/2*k;let o=fill([[x0,y-r],[c,y-R],[x0+300*k,y-R],[x0+300*k,y+R],[c,y+R],[x0,y+r]],BLUE,.3)+pathOf([[x0,y-r],[c,y-R],[x0+300*k,y-R],[x0+300*k,y+R],[c,y+R],[x0,y+r],[x0,y-r]],INK,2)+line(14,y,W-14,y,MUTED,1.2,dash);
  const t=[(x0+c)/2,y+(R+r)/2+4];o+=fill([[t[0],t[1]],[t[0]-9,t[1]+24],[t[0]+9,t[1]+24]],WARM,.9);return o+text(16,34,`half angle ${num(f.a,2)}°`,'start',WARM)+text(W-16,178,'tool moves along the slope','end',MUTED)+bar(W,212,'Shift of the tailstock instead',Math.abs(f.off)/40,Math.abs(f.off)>15?WARM:BLUE,num(f.off,1)+' mm')},
 talk:(s,f)=>f.off===0?'No cone yet: both diameters are equal.':Math.abs(f.off)>15?'The shift is too large for the centres. Turn the small slide of the lathe to the half angle. This works for short, steep cones.':'A slim cone: shift the tailstock by half the difference of the diameters, scaled to the whole bar.',
 goals:[['Make a slim cone that needs a shift of 5 to 10 mm.',(s,f)=>f.off>=5&&f.off<=10],['Make a cone with a half angle of 10° or more.',(s,f)=>f.a>=10]]});

const HC=[15,16,17,18,19,20,21,23,27,29,31,33,37,39,41,43,47,49];
const dialLab=kit([['N',2,100,266,'Equal parts',unit(''),1],['k',0,40,316,'Cuts already made',unit(''),1]],{
 title:'Forty turns for one',hint:'Choose the number of teeth. Then cut.',H:342,start:{N:28,k:3},demo:u=>({N:24,k:Math.floor(24*u)}),
 facts:({N,k})=>{const w=Math.floor(40/N),h=HC.find(c=>40*c%N===0),p=h?(40*h/N)-w*h:0;return {w,h,p,ok:h!==undefined,k:Math.min(k,N)}},
 pic(s,W,f){const c=[76,98],R=62;let o=circ(...c,R,BLUE,.18);for(let i=0;i<s.N;i++){const a=(i-f.k)*2*Math.PI/s.N-Math.PI/2,q=[Math.cos(a),Math.sin(a)];o+=line(c[0]+(R-(i<f.k?14:4))*q[0],c[1]+(R-(i<f.k?14:4))*q[1],c[0]+R*q[0],c[1]+R*q[1],i<f.k?WARM:MUTED,i<f.k?2.6:1)}
  const C=[W-72,98],r=50;if(f.ok)for(let i=0;i<f.h;i++){const a=i*2*Math.PI/f.h-Math.PI/2;o+=`<circle cx="${n(C[0]+r*Math.cos(a))}" cy="${n(C[1]+r*Math.sin(a))}" r="${i===f.p%f.h||i===0?4:2}" fill="${i===f.p%f.h?WARM:INK}"/>`}
  o+=arrow(c[0],22,c[0],34,WARM,3);return o+text(C[0],C[1]-4,`${f.w} turn${f.w===1?'':'s'}`,'middle',INK)+text(C[0],C[1]+14,f.ok?(f.p?`+ ${f.p} holes`:'exactly'):'and ?','middle',WARM)+text(c[0],182,'part','middle',MUTED)+text(C[0],182,f.ok?`circle of ${f.h}`:'no circle fits','middle',MUTED)+bar(W,216,'Crank: 40/N turns',Math.min(1,40/s.N/10),BLUE,num(40/s.N,3))},
 talk:(s,f)=>!f.ok?`No circle of the plate has a multiple of ${s.N} for this fraction. You need a second movement with change gears (differential indexing).`:f.p?`40/${s.N} = ${f.w?f.w+' and ':''}${f.p}/${f.h}. Turn ${f.w?`${f.w} full turn${f.w>1?"s":""} and `:''}${f.p} holes further on the circle with ${f.h} holes.`:'Only full turns. No hole circle is needed.',
 goals:[['Find a number of 20 or more that needs full turns only.',(s,f)=>f.ok&&!f.p&&s.N>=20],['Find a number that this plate cannot do.',(s,f)=>!f.ok]]});

const boreLab=kit([['d',4,40,256,'Diameter of the drill',mm,2],['h',10,100,306,'Thickness of the plate',mm,5],['q',60,150,356,'Angle of the tip',v=>v+'°',2]],{
 title:'The tip must get through, too',hint:'Use a larger drill. Cutting speed 25 m/min.',H:382,start:{d:10,h:30,q:118},demo:u=>({d:snap(mix(6,38,wave(u)),2),h:40,q:118}),
 facts:({d,h,q})=>{const A=d/2/Math.tan(q/2*rad),N=25000/Math.PI/d,f=.02*d;return {A,N,f,t:(h+A)/(N*f)*60}},
 pic(s,W,f){const k=Math.min(1.1,130/(s.h+f.A+6)),x=84,y=34,r=s.d/2*k,e=y+(s.h+f.A)*k;return rect(20,y,x-r-20,s.h*k,BLUE,.3)+rect(x+r,y,150-x-r,s.h*k,BLUE,.3)+fill([[x-r,16],[x+r,16],[x+r,e-f.A*k],[x,e],[x-r,e-f.A*k]],MUTED,.55)+line(160,y+s.h*k,160,e,WARM,3)+text(168,y+s.h*k+10,`tip ${num(f.A,1)} mm`,'start',WARM)+text(W-10,44,`${num(f.N,0)} rev/min`,'end',INK)+text(W-10,64,`feed ${num(f.f,2)} mm`,'end',INK)+bar(W,212,'Time for one hole',f.t/50,BLUE,num(f.t,1)+' s')},
 talk:(s,f)=>`The way is ${s.h} + ${num(f.A,1)} mm. With a tip of 118°, the extra way is 0.3 times the diameter. A larger drill turns slower, but its feed grows, so the time per mm stays the same.`,
 goals:[['Make the extra way longer than 15 mm.',(s,f)=>f.A>15],['Drill 60 mm or more in less than 25 s.',(s,f)=>s.h>=60&&f.t<25]]});

const planeLab=kit([['L',100,400,256,'Length of the stroke',mm,20],['V',10,40,306,'Speed while cutting',v=>v+' m/min',2],['m',4,10,356,'Time back / time cutting',v=>num(v/10,1),1]],{
 title:'The way back earns nothing',hint:'Make the way back faster.',H:382,start:{L:300,V:20,m:10},demo:u=>({L:300,V:20,m:Math.round(mix(10,4,wave(u)))}),
 facts:({L,V,m})=>{const c=L/V/1000*60,T=c*(1+m/10);return {c,T,N:60/T,time:300/.5*T/60,use:1/(1+m/10)}},
 pic(s,W,f){const x0=24,w=W-44,y=128,a=w*f.c/4.8,b=a*s.m/10;return rect(40,64,W*.6*s.L/400,18,BLUE,.35)+text(40,102,`plate, ${s.L} mm of stroke`,'start',MUTED)+fill([[40+W*.6*s.L/400,64],[40+W*.6*s.L/400+16,28],[40+W*.6*s.L/400+30,28],[40+W*.6*s.L/400+30,48]],WARM,.8)+rect(x0,y,a,22,BLUE,.7)+rect(x0+a,y,b,22,WARM,.5)+text(x0,y+40,`cut ${num(f.c,2)} s`,'start',BLUE)+text(x0+w,y+40,`back ${num(f.T-f.c,2)} s`,'end',WARM)+bar(W,212,'Time, 300 mm wide, feed 0.5',f.time/45,INK,num(f.time,1)+' min')},
 talk:(s,f)=>`${num(f.N,0)} double strokes per minute. The tool cuts only ${num(100*f.use,0)}% of the time. A crank with a slotted lever makes the way back faster, but it can never take away the whole loss.`,
 goals:[['Cut during at least 70% of the time.',(s,f)=>f.use>=.7],['Finish a stroke length of 300 mm or more within 10 min.',(s,f)=>s.L>=300&&f.time<=10]]});

const biteLab=kit([['a',2,40,256,'Depth of the cut',mm,2],['p',0,100,306,'Way of the tooth in the cut',v=>v+'%',5],['m',0,1,356,'Direction',v=>v?'down milling':'up milling',1]],{
 title:'Begin thin, or begin thick?',hint:'Move the tooth. Then change the direction.',H:382,start:{a:16,p:30,m:0},demo:u=>({a:20,p:5*Math.round(20*(u*2%1)),m:u<.5?0:1}),
 facts:({a,p,m})=>{const e=Math.acos(1-a/50),q=m?e*(1-p/100):e*p/100;return {e,q,h:.2*Math.sin(q),max:.2*Math.sin(Math.min(e,Math.PI/2))}},
 pic(s,W,f){const c=[W*.5,72],R=66,k=R/50,y=c[1]+R,g=s.m?1:-1;const sg=1,P=q=>[c[0]+sg*R*Math.sin(q),c[1]+R*Math.cos(q)],T=P(f.q),X=c[0]+R*Math.sin(f.e);
  let o=rect(14,y,W-28,34,BLUE,.3)+fill([[X,y],...range(f.e,0,20).map(q=>P(q)).slice(0,20),[c[0],y]].reverse(),BLUE,.3)+fill([[X,y-s.a*k],[W-14,y-s.a*k],[W-14,y],...range(0,f.e,20).map(q=>P(q))],BLUE,.3)+circ(...c,R-5,MUTED,.12,MUTED,1.4)+pathOf(range(0,f.e,24).map(q=>P(q)),WARM,2);
  o+=dot(...T,WARM,7);const d=(s.m?-1:1),t=[Math.cos(f.q)*d,-Math.sin(f.q)*d];o+=arrow(...T,T[0]+30*t[0],T[1]+30*t[1],WARM,3)+arrow(W-22,y+22,W-72,y+22,INK,2.6)+text(W-78,y+26,'feed','end',MUTED);
  return o+text(16,34,s.m?'presses down':'lifts the part','start',INK)+bar(W,212,'Thickness of the chip now',f.h/.2,WARM,num(f.h,3)+' mm')},
 talk:(s,f)=>s.m?'Down milling: the tooth starts with a thick chip and leaves with zero. Good surface and long tool life, but the feed screw must have no play.':'Up milling: the tooth starts with a chip of zero. It rubs before it cuts, and it lifts the part. But it pushes against the feed, so play does no harm.',
 goals:[['Down milling: stand where the chip is thickest.',(s,f)=>s.m===1&&f.h>=.99*f.max&&s.p<=5],['Up milling: reach a chip of 0.19 mm.',(s,f)=>!s.m&&f.h>=.19]]});

const gritLab=kit([['v',50,800,256,'Speed of the part',v=>v+' mm/s',50],['d',5,60,306,'Depth of the pass',v=>v+' µm',5],['V',15,60,356,'Speed of the wheel',v=>v+' m/s',5]],{
 title:'Ten thousand tiny tools',hint:'Move the part faster.',H:382,start:{v:200,d:10,V:30},demo:u=>({v:snap(mix(100,800,wave(u)),50),d:20,V:30}),
 facts:({v,d,V})=>({h:Math.sqrt(4*v/(V*1000*2*15)*Math.sqrt(d/1000/200))*1000,Q:v*d/1000*20}),
 pic(s,W,f){const x=W/2,y=118,k=9;let o=rect(16,y,W-32,46,BLUE,.28)+`<path d="M16 26H${W-16}V${y-30}H16Z" fill="${MUTED}" fill-opacity=".12"/>`;for(let i=0;i<6;i++){const X=38+i*(W-76)/5,q=i*1.3,s1=13+3*Math.sin(q*2);o+=fill([[X-s1,y-26],[X-4,y-44],[X+s1,y-30],[X+8,y-8],[X,y+f.h*k*.5]],INK,.55)}
  o+=pathOf([[x+10,y],[x+34,y-f.h*3],[x+60,y-f.h*4]],WARM,Math.max(1.5,f.h));return o+arrow(W-70,40,W-24,40,INK,2.6)+text(W-76,44,'wheel','end',MUTED)+text(20,182,`removes ${num(f.Q,0)} mm³/s, width 20 mm`,'start',MUTED)+bar(W,212,'Chip of one grain',f.h/8,f.h>5?WARM:BLUE,num(f.h,2)+' µm')},
 talk:(s,f)=>f.h>5?'Each grain is pushed hard. Grains break out early: the wheel acts softer, and it loses its shape. The surface gets rough.':f.h<2?'Each grain scratches only a little. It gets dull and stays in the wheel: the wheel acts harder, and the part gets hot.':'The wheel stays sharp: dull grains break out at the right time.',
 goals:[['Remove 100 mm³/s with a chip of at most 4 µm.',(s,f)=>f.Q>=100&&f.h<=4],['Make the wheel act soft (above 5 µm).',(s,f)=>f.h>5]]});

export const latheLabs={'lathe-cone':coneLab,'lathe-dial':dialLab,'lathe-bore':boreLab,'lathe-stroke':planeLab,'lathe-bite':biteLab,'lathe-grit':gritLab};
