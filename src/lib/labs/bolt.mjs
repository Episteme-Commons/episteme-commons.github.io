// Figures to play with for bolts, rivets, welds, clutches and brakes.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const kN=unit(' kN'),mm=unit(' mm'),pc=unit('%'),mu=v=>num(v/100,2),deg=unit('°');
const post=(x,y0,w,v,k,c)=>rect(x,y0-v*k,w,Math.max(v*k,.5),c,.6);
const joint=(cx,y,g,o={})=>rect(cx-56,y-22-g,112,22,BLUE,.3)+rect(cx-56,y,112,22,BLUE,.3)+rect(cx-7,y-24-g,14,48+g,o.c||MUTED,.75)+rect(cx-15,y-36-g,30,12,o.c||MUTED,.75)+rect(cx-15,y+24,30,12,o.c||MUTED,.75);

const preLab=kit([['F',0,60,256,'Preload',kN,2],['P',0,60,306,'Outer force',kN,2],['C',5,50,356,'Share C that the bolt feels',pc,5]],{
 title:'Pull at a tight joint',hint:'Raise the outer force. Which one grows?',H:382,start:{F:30,P:0,C:20},demo:u=>({F:30,P:snap(56*wave(u),2),C:20}),
 facts:({F,P,C})=>{const c=C/100,m=F-(1-c)*P;return m>0||P===0?{b:F+c*P,m,open:false}:{b:P,m:0,open:true}},
 pic(s,W,f){const cx=84,cy=104,g=f.open?9:0;let o=joint(cx,cy,g,{c:f.open?WARM:MUTED});const l=s.P*.5;if(l)o+=[-44,44].map(d=>arrow(cx+d,cy-24-g,cx+d,cy-28-g-l,WARM,3)+arrow(cx+d,cy+24,cx+d,cy+28+l,WARM,3)).join('');const y0=180,k=2;o+=line(166,y0,W-14,y0,INK,1.6)+post(178,y0,34,f.b,k,WARM)+post(228,y0,34,f.m,k,BLUE)+line(172,y0-s.F*k,268,y0-s.F*k,MUTED,1.3,dash)+text(195,y0+17,'bolt','middle',WARM)+text(245,y0+17,'parts','middle',BLUE)+text(195,y0-f.b*k-7,num(f.b,0),'middle',INK)+text(245,y0-f.m*k-7,num(f.m,0),'middle',INK);return o+text(W-14,22,'forces in kN','end',MUTED)},
 talk:(s,f)=>f.open?'The parts have separated. Now the bolt carries all of it, and it feels every change in full.':s.P===0?'The bolt pulls, the parts press back with the same force.':`The bolt got only ${num(s.C/100*s.P,1)} kN more. The rest took pressure off the parts. They open at ${num(s.F/(1-s.C/100),0)} kN.`,
 goals:[['Pull the parts open.',(s,f)=>f.open],['Pull with 40 kN or more. The bolt may feel at most 8 kN more, and the joint stays closed.',(s,f)=>s.P>=40&&!f.open&&f.b-s.F<=8]]});

// plate 10 mm; tearing 120, shear 90, crushing 200 MPa
const rivLab=kit([['p',30,120,266,'Distance of the holes',mm,5],['d',10,36,316,'Rivet',mm,2]],{
 title:'Three ways to fail',hint:'Move the rivets apart. Look which way is the weakest.',H:342,start:{p:40,d:20},demo:u=>({p:snap(mix(35,110,wave(u)),5),d:20}),
 facts:({p,d})=>{const t=Math.max(0,(p-d)*10*.12),s=Math.PI/4*d*d*.09,c=d*10*.2,m=Math.min(t,s,c);return {t,s,c,m,k:m===t?0:m===s?1:2,q:m/(p*1.2)}},
 pic(s,W,f){const cx=W/2,y=66,k=.95;let o=rect(20,y-34,W-40,68,BLUE,.22);for(let i=-4;i<=4;i++){const x=cx+i*s.p*k;if(x>26+s.d*k/2&&x<W-26-s.d*k/2)o+=circ(x,y,s.d*k/2,f.k===1?WARM:MUTED,.7);if(f.k===0&&x>26&&x<W-26)o+=line(x+s.d*k/2,y,Math.min(W-20,x+(s.p-s.d/2)*k),y,WARM,3,dash);if(f.k===2&&x>26+s.d*k/2&&x<W-26-s.d*k/2)o+=pathOf(range(20,160,14).map(a=>[x+(s.d*k/2+3)*Math.cos(a*rad),y+(s.d*k/2+3)*Math.sin(a*rad)]),WARM,3.6)}
  [['plate tears',f.t],['rivet is cut',f.s],['hole is crushed',f.c]].forEach(([a,v],i)=>{const yy=128+i*22,c=i===f.k?WARM:MUTED;o+=text(116,yy+9,a,'end',c)+rect(122,yy,Math.max(1,Math.min(v,125)*.92),11,c,.6)+text(W-14,yy+9,num(v,0)+' kN','end',c)});
  return o+bar(W,212,'Strength left of the full plate',f.q,BLUE,num(f.q*100,0)+'%')},
 talk:(s,f)=>['The plate tears between the holes. Wider steps or thinner rivets help.','The rivet is cut. Thicker rivets help, or a second cover plate: then each rivet is cut twice.','The hole is crushed. The rivet is thick enough. A thicker plate or more rivets help.'][f.k],
 goals:[['Reach 59% of the full plate or more.',(s,f)=>f.q>=.59],['Let the hole be crushed first.',(s,f)=>f.k===2]]});

const cluLab=kit([['o',60,160,256,'Outer radius',mm,5],['i',20,150,306,'Inner radius',mm,5],['F',1,10,356,'Force of the spring',kN,1]],{
 title:'Friction needs a radius',hint:'Make the hole larger. The torque grows!',H:382,start:{o:120,i:60,F:2},demo:u=>({o:120,i:snap(mix(25,110,wave(u)),5),F:4}),
 facts:({o,i,F})=>{const q=Math.min(i,o-5),w=2*.3*F*(o+q)/2,e=2*.3*F*2/3*(o**3-q**3)/(o*o-q*q);return {q,w,e,p:F*1000/(2*Math.PI*q*(o-q))}},
 pic(s,W,f){const cx=88,cy=102,k=.5,a=s.o*k,b=f.q*k;let o=`<path d="M${n(cx-a)} ${cy}a${n(a)} ${n(a)} 0 1 0 ${n(2*a)} 0a${n(a)} ${n(a)} 0 1 0 ${n(-2*a)} 0M${n(cx-b)} ${cy}a${n(b)} ${n(b)} 0 1 1 ${n(2*b)} 0a${n(b)} ${n(b)} 0 1 1 ${n(-2*b)} 0" fill="${WARM}" fill-opacity=".5" fill-rule="evenodd" stroke="${INK}" stroke-width="1.8"/>`+circ(cx,cy,(a+b)/2,'none',1,INK,1.4)+circ(cx,cy,5,INK);const r=(a+b)/2;for(let j=0;j<6;j++){const t=j*60*rad;o+=arrow(cx+r*Math.cos(t),cy+r*Math.sin(t),cx+r*Math.cos(t)-16*Math.sin(t),cy+r*Math.sin(t)+16*Math.cos(t),INK,2.2)}
  return o+text(W-12,44,'even wear','end',MUTED)+text(W-12,64,`${num(f.w,0)} N·m`,'end',BLUE)+text(W-12,94,'even pressure','end',MUTED)+text(W-12,114,`${num(f.e,0)} N·m`,'end',BLUE)+bar(W,212,'Highest pressure, at the inside',f.p/1,f.p>.4?WARM:BLUE,num(f.p,2)+' MPa')},
 talk:(s,f)=>f.p>.4?'The narrow ring gives a large radius, but the lining is pressed too hard. A usual limit is about 0.4 MPa for a dry lining.':'Two faces, μ = 0.3. With even wear, the pressure is highest at the inside, since the inner rings slide the shortest way.',
 goals:[['Pass on 300 N·m or more below 0.4 MPa.',(s,f)=>f.w>=300&&f.p<.4],['Find a ring where both formulas differ by more than 5%.',(s,f)=>f.e/f.w>1.05]]});

const bandLab=kit([['a',30,1080,256,'Angle around the post',v=>v>=360?num(v/360,1)+' turns':v+'°',30],['m',5,60,306,'Friction μ',mu,5],['H',10,300,356,'Your pull',unit(' N'),10]],{
 title:'Hold a ship with one hand',hint:'Wrap the rope around once more.',H:382,start:{a:180,m:30,H:100},demo:u=>({a:snap(mix(60,900,wave(u)),30),m:30,H:100}),
 facts:({a,m,H})=>{const r=Math.exp(m/100*a*rad);return {r,T:H*r}},
 pic(s,W,f){const cx=W*.42,cy=96,R=44;let o=circ(cx,cy,R,MUTED,.4)+circ(cx,cy,5,INK);const p=range(0,s.a,Math.max(8,Math.round(s.a/9))).map(v=>{const t=(90-v)*rad,r=R+3+v/1080*17;return [cx+r*Math.cos(t),cy+r*Math.sin(t),v]});for(let i=1;i<p.length;i++){const w=2+4.5*Math.min(1,Math.log(1+s.H*Math.exp(s.m/100*p[i][2]*rad)/50)/8);o+=line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],WARM,w)}const e=(90-s.a)*rad,re=R+3+s.a/1080*17,ex=cx+re*Math.cos(e),ey=cy+re*Math.sin(e),tx=Math.sin(e),ty=-Math.cos(e);o+=arrow(cx,cy+R+3,cx-62,cy+R+3,BLUE,3)+arrow(ex,ey,ex+48*tx,ey+48*ty,WARM,5)+text(cx-60,cy+R-6,'you','middle',BLUE);
  return o+text(W-12,40,`e^(μθ) = ${f.r>1000?num(f.r/1000,0)+' 000':num(f.r,f.r<10?2:0)}`,'end',INK)+bar(W,212,'The rope holds',Math.log10(Math.max(1,f.T/10))/6,WARM,f.T>=1e4?num(f.T/1000,0)+' kN':num(f.T,0)+' N')},
 talk:s=>`Each further turn multiplies the pull by the same factor, here ${num(Math.exp(s.m/100*2*Math.PI),1)}. The size of the post does not matter. Take θ in radians.`,
 goals:[['Hold 100 kN with 100 N or less.',(s,f)=>f.T>=1e5&&s.H<=100],['Double your pull with less than half a turn.',(s,f)=>s.a<180&&f.r>=2]]});

export const GASKET=[['none',Infinity],['copper',900],['fibre',120],['rubber',15]];
const shaLab=kit([['d',5,14,256,'Bolt, middle part',mm,1],['L',20,140,306,'Length',mm,10],['g',0,3,356,'Gasket',v=>GASKET[v][0],1]],{
 title:'Two springs side by side',hint:'Make the bolt thin and long. Then put in rubber.',H:382,start:{d:12,L:40,g:0},demo:u=>({d:Math.round(mix(14,6,wave(u))),L:80,g:0}),
 // steel, 200 GPa; the pressed zone of the parts has about 500 mm²; stiffness in kN/mm
 facts:({d,L,g})=>{const b=200*Math.PI/4*d*d/L,p=200*500/L,m=1/(1/p+1/GASKET[g][1]);return {b,m,C:b/(b+m)}},
 pic(s,W,f){const cx=92,h=40+s.L*.62,y=106-h/2,w=s.d*1.5,gk=s.g?7:0;let o=rect(cx-52,y,104,h/2-gk/2,BLUE,.3)+rect(cx-52,y+h/2+gk/2,104,h/2-gk/2,BLUE,.3)+(gk?rect(cx-52,y+h/2-gk/2,104,gk,s.g===1?'#c77b3b':s.g===2?'#b9a77a':INK,.8):'')+rect(cx-w/2,y-2,w,h+4,MUTED,.9)+rect(cx-17,y-14,34,12,MUTED,.9)+rect(cx-17,y+h+2,34,12,MUTED,.9);
  return o+text(W-12,48,'stiffness, kN/mm','end',MUTED)+text(W-12,72,`bolt ${num(f.b,0)}`,'end',WARM)+text(W-12,96,`parts ${num(f.m,0)}`,'end',BLUE)+text(W-12,130,`C = ${num(f.C,2)}`,'end',INK)+bar(W,212,'Of 10 kN, the bolt feels',f.C,f.C>.5?WARM:BLUE,num(10*f.C,1)+' kN')},
 talk:(s,f)=>s.g===0?'Without a gasket, both get softer with the length, so C depends only on the areas. The long bolt still helps when the parts settle.':f.C>.5?'The soft gasket makes the parts the softer spring. Now the bolt feels most of the change. A metal gasket or an O-ring in a groove avoids this.':'The gasket is still stiff compared with the bolt.',
 goals:[['Bring C below 0.08.',(s,f)=>f.C<.08],['Let the bolt feel more than 90%.',(s,f)=>f.C>.9]]});

const groLab=kit([['e',0,400,256,'Distance of the force',mm,10],['b',30,150,306,'Distance between the bolts',mm,10],['W',1,20,356,'Force',kN,1]],{
 title:'Which bolt suffers most?',hint:'Move the force away from the bolts.',H:382,start:{e:100,b:80,W:10},demo:u=>({e:snap(300*wave(u),10),b:80,W:10}),
 facts:({e,b,W})=>{const h=b/2,S=8*h*h,M=W*e;const v=[[-h,h],[h,h],[-h,-h],[h,-h]].map(([x,y])=>{const X=M*y/S,Y=-M*x/S-W/4;return {x,y,X,Y,F:Math.hypot(X,Y)}});return {v,max:Math.max(...v.map(q=>q.F)),min:Math.min(...v.map(q=>q.F)),turn:M*h*Math.SQRT2/S}},
 pic(s,W,f){const cx=80,cy=104,k=.45,X=cx+s.e*.46;let o=rect(4,cy-70,10,140,MUTED,.6)+area([[14,cy-54],[cx+48,cy-54],[Math.max(cx+48,X+12),cy-14],[Math.max(cx+48,X+12),cy+14],[cx+48,cy+54],[14,cy+54]],BLUE,.22,INK);f.v.forEach(q=>{const x=cx+q.x*k*1.0,y=cy-q.y*k,l=26/f.max,m=q.F>f.max*.999;o+=circ(x,y,5,m?WARM:'var(--paper,#fff)',1)+arrow(x,y,x+q.X*l*1.4,y-q.Y*l*1.4,m?WARM:BLUE,2.8)});o+=arrow(X,cy-54,X,cy-16,INK,3.6);
  return o+text(W-10,30,`direct: ${num(s.W/4,1)} kN each`,'end',MUTED)+text(W-10,186,`turning: ${num(f.turn,1)} kN each`,'end',MUTED)+bar(W,216,'Largest force on a bolt',f.max/60,f.max>25?WARM:BLUE,num(f.max,1)+' kN')},
 talk:(s,f)=>s.e===0?'The force passes through the centre. All bolts carry the same.':'The right bolts get the worst: there, the direct share and the turning share point down together. On the left, they work against each other.',
 goals:[['Bring the largest force to 6 times the direct share or more.',(s,f)=>f.max>=1.5*s.W],['Hold 10 kN at 300 mm or more with at most 12 kN on each bolt.',(s,f)=>s.W===10&&s.e>=300&&f.max<=12]]});

const stoLab=kit([['v',20,200,256,'Speed',unit(' km/h'),10],['m',800,3000,306,'Car',unit(' kg'),100],['d',10,60,356,'All discs together',unit(' kg'),2]],{
 title:'All the motion turns into heat',hint:'Double the speed.',H:382,start:{v:100,m:1500,d:30},demo:u=>({v:snap(mix(30,190,u),10),m:1500,d:30}),
 facts:({v,m,d})=>{const E=.5*m*(v/3.6)**2;return {E,T:E/(d*500),h:(v/3.6)**2/2/9.81}},
 pic(s,W,f){const cx=80,cy=102,q=clamp(f.T/400,0,1);let o=circ(cx,cy,60,`rgb(${Math.round(150+105*q)},${Math.round(155-75*q)},${Math.round(165-130*q)})`,.85)+circ(cx,cy,24,'var(--paper,#fff)',1)+circ(cx,cy,5,INK);for(let i=0;i<5;i++)o+=circ(cx+14*Math.cos(i*72*rad),cy+14*Math.sin(i*72*rad),2.5,INK);o+=area([[cx+30,cy-46],[cx+68,cy-46],[cx+74,cy-4],[cx+36,cy-4]],BLUE,.75,INK);
  return o+text(W-12,48,`${num(f.E/1000,0)} kJ`,'end',WARM)+text(W-12,68,'as much as a fall','end',MUTED)+text(W-12,86,`from ${num(f.h,0)} m`,'end',MUTED)+bar(W,212,'The discs get hotter by',f.T/500,f.T>300?WARM:BLUE,num(f.T,0)+' K')},
 talk:(s,f)=>f.T>300?'From about 300 °C on, many linings lose friction. One more stop from this speed is dangerous.':'Twice the speed: four times the heat. In a single stop, only the mass of the discs counts, since there is no time for cooling.',
 goals:[['Heat the discs by more than 400 K.',(s,f)=>f.T>400],['Stop 2000 kg or more from 160 km/h or more with less than 160 K.',(s,f)=>s.m>=2000&&s.v>=160&&f.T<160]]});

// stress area 84.3 mm², Sut 830, Se 130
const pulLab=kit([['F',0,60,256,'Preload',kN,2],['P',2,40,306,'Highest outer force',kN,2],['C',10,60,356,'Share C that the bolt feels',pc,5]],{
 title:'Does the bolt survive the pulses?',hint:'Take the preload away.',H:382,start:{F:20,P:16,C:25},demo:u=>({F:snap(mix(4,40,wave(u)),2),P:20,C:25}),
 facts:({F,P,C})=>{const c=C/100,at=p=>F-(1-c)*p>0?F+c*p:Math.max(p,F),hi=at(P),a=(hi-F)*1000/2/84.3,m=F*1000/84.3+a;return {at,hi,a,m,open:F-(1-c)*P<=0,n:1/(a/130+m/830)}},
 pic(s,W,f){const x0=36,w=W-52,y0=172,k=2.05;let o=box(x0,y0,w,136);const p=range(0,1,120).map(u=>[x0+w*u,s.P*(1-Math.cos(u*6*Math.PI))/2]);o+=pathOf(p.map(([x,v])=>[x,y0-v*k]),MUTED,1.8,dash)+pathOf(p.map(([x,v])=>[x,y0-f.at(v)*k]),WARM,3)+text(x0+w,24,'force in the bolt','end',WARM)+text(x0+6,24,'outer force','start',MUTED)+text(x0+w-70,y0+18,'time','end',MUTED);
  return o+bar(W,216,'Safety against fatigue',f.n/4,f.n<1.5?WARM:BLUE,num(f.n,2))},
 talk:(s,f)=>f.open?'The joint opens in each pulse, and the bolt takes the full swing. It will break by fatigue.':`Swing ±${num(f.a,0)} MPa around ${num(f.m,0)} MPa. The mean is high, but the swing kills, not the mean.`,
 goals:[['Let the joint open.',(s,f)=>f.open],['Reach a safety of 1.5 or more with an outer force of 30 kN or more, and a closed joint.',(s,f)=>s.P>=30&&!f.open&&f.n>=1.5]]});

const scrLab=kit([['l',2,40,256,'Rise in one turn',mm,1],['m',2,30,306,'Friction μ',mu,1],['W',1,50,356,'Load',kN,1]],{
 title:'A screw is a ramp around a rod',hint:'Make the thread steeper, until the load slides down.',H:382,start:{l:6,m:15,W:10},demo:u=>({l:Math.round(mix(3,38,wave(u))),m:12,W:10}),
 // mean diameter 36 mm
 facts:({l,m,W})=>{const a=Math.atan(l/(Math.PI*36)),p=Math.atan(m/100);return {a,p,T:W*18*Math.tan(a+p),q:Math.tan(a)/Math.tan(a+p),hold:p>=a,D:W*18*Math.tan(p-a)}},
 pic(s,W,f){const x0=20,y0=164,L=170,h=L*Math.tan(f.a)*1.0;let o=area([[x0,y0],[x0+L,y0],[x0+L,y0-h]],BLUE,.3,INK);const c=Math.cos(f.a),t=Math.sin(f.a),u=.5,bx=x0+L*u,by=y0-h*u,P=(a,b)=>[bx+a*c-b*t,by-a*t-b*c];o+=area([P(-17,0),P(17,0),P(17,24),P(-17,24)],WARM,.7,INK)+arrow(bx,by-66,bx,by-32,INK,3.4)+arrow(bx-72,by-12,bx-24,by-14,BLUE,3.2)+text(bx+8,by-52,`${s.W} kN`,'start',INK)+text(x0+L,y0+18,'one turn: π·36 mm','end',MUTED);
  return o+text(W-10,44,`to lift: ${num(f.T,0)} N·m`,'end',BLUE)+text(W-10,66,f.hold?`to lower: ${num(f.D,0)}`:'slides down','end',f.hold?MUTED:WARM)+bar(W,216,'Efficiency',f.q,f.hold?BLUE:WARM,num(f.q*100,0)+'%')},
 talk:(s,f)=>f.hold?`Slope ${num(f.a/rad,1)}°, friction angle ${num(f.p/rad,1)}°. The screw holds by itself. The price is an efficiency below 50%.`:`Slope ${num(f.a/rad,1)}°, friction angle ${num(f.p/rad,1)}°. The load turns the screw back. It needs a brake.`,
 goals:[['Let the load slide down.',(s,f)=>!f.hold],['Reach an efficiency of 70% or more.',(s,f)=>f.q>=.7]]});

const shoLab=kit([['c',0,150,256,'Arm c of the friction',mm,10],['m',10,60,306,'Friction μ',mu,5],['w',0,1,356,'Drum turns',v=>v?'away from the pivot':'towards the pivot',1]],{
 title:'A brake that pulls itself on',hint:'Raise μ until the brake locks.',H:382,start:{c:60,m:30,w:0},demo:u=>({c:100,m:snap(mix(10,40,wave(u)),5),w:Math.floor(u*1.99)}),
 // lever: hand at a = 600, shoe at b = 250, drum radius 200, hand force 300 N
 facts:({c,m,w})=>{const q=250+(w?1:-1)*m/100*c,lock=q<=0;const N=lock?Infinity:300*600/q;return {lock,N,T:lock?Infinity:m/100*N*.2,k:lock?Infinity:250/q}},
 pic(s,W,f){const x0=34,y=62,k=.38,X=v=>x0+v*k,bx=X(250),dy=16+s.c*.2,R=36;let o=rect(x0-8,y-4,X(600)-x0+12,9,MUTED,.8)+dot(x0,y,'var(--paper,#fff)',6)+rect(bx-20,y+5,40,dy,WARM,.8)+circ(bx,y+5+dy+R,R,BLUE,.28)+circ(bx,y+5+dy+R,4,INK);o=line(x0,y,x0,y+34,INK,4)+line(x0-14,y+34,x0+14,y+34,INK,3)+o+arrow(X(600),y-46,X(600),y-8,INK,3.4)+text(X(600)-8,y-32,'300 N','end',INK);const cy=y+5+dy+R,sg=s.w?1:-1;o+=pathOf(range(-50,50,16).map(a=>[bx+(R-13)*Math.sin(a*rad),cy-(R-13)*Math.cos(a*rad)]),INK,2)+arrow(bx+sg*(R-13)*Math.sin(44*rad),cy-(R-13)*Math.cos(44*rad),bx+sg*(R-13)*Math.sin(60*rad),cy-(R-13)*Math.cos(60*rad),INK,2.4)+arrow(bx,y+dy+1,bx+sg*30,y+dy+1,WARM,3);
  return o+text(W-10,150,f.lock?'locks':`${num(f.T,0)} N·m`,'end',f.lock||f.k>2?WARM:BLUE)+text(W-10,170,'brake torque','end',MUTED)+bar(W,216,'Help by the friction',f.lock?1:f.k/5,f.k>2?WARM:BLUE,f.lock?'no hand needed':`× ${num(f.k,2)}`)},
 talk:(s,f)=>f.lock?'b ≤ μ·c: the friction presses the shoe on without your hand. The brake locks. This is useful in a backstop, and dangerous in a car.':s.w?'The friction pushes the lever up and works against you.':f.k>2?'Strong help, but a small change of μ now changes the torque very much.':'The friction pulls the lever down and helps you.',
 goals:[['Multiply your force by 1.4 or more, but do not lock.',(s,f)=>!f.lock&&f.k>=1.4],['Let the friction work against you.',(s,f)=>f.k<1]]});

const sliLab=kit([['a',5,40,256,'Motor side I₁',v=>num(v/10,1)+' kg·m²',5],['b',5,60,306,'Machine I₂',v=>num(v/10,1)+' kg·m²',5],['T',50,400,356,'Torque of the clutch',unit(' N·m'),25]],{
 title:'Two speeds become one',hint:'Change the torque. What happens to the heat?',H:382,start:{a:20,b:20,T:100},demo:u=>({a:20,b:20,T:snap(mix(75,400,wave(u)),25)}),
 facts:({a,b,T})=>{const A=a/10,B=b/10,w=200*A/(A+B),r=A*B/(A+B);return {w,t:r*200/T,Q:.5*r*4e4/1000,q:B/(A+B)}},
 pic(s,W,f){const x0=36,w=W-54,y0=172,H=128,X=t=>x0+t/8*w,Y=v=>y0-v/200*H,t=Math.min(f.t,8),wa=200-(200-f.w)*t/f.t,wb=f.w*t/f.t;let o=box(x0,y0,w,H+8);o+=area([[X(0),Y(200)],[X(t),Y(wa)],[X(t),Y(wb)],[X(0),Y(0)]],WARM,.22)+line(X(0),Y(200),X(t),Y(wa),WARM,3)+line(X(0),Y(0),X(t),Y(wb),BLUE,3)+(f.t<8?line(X(t),Y(f.w),X(8),Y(f.w),INK,3):'')+text(x0+w,24,'motor side','end',WARM)+text(x0+w,42,'machine','end',BLUE)+text(x0+w,y0+18,'8 s','end',MUTED)+text(x0-6,Y(200)+5,'200','end',MUTED);
  return o+bar(W,216,'Heat in the clutch',f.Q/60,WARM,`${num(f.Q,0)} kJ, ${num(f.q*100,0)}%`)},
 talk:(s,f)=>`Both reach ${num(f.w,0)} rad/s after ${num(f.t,1)} s. More torque makes it shorter, but the heat stays the same: ${num(f.q*100,0)}% of the energy is lost, only by the two inertias.`,
 goals:[['Lose 80% of the energy or more.',(s,f)=>f.q>=.8],['Keep the slip below 0.5 s with a machine of 2 kg·m² or more.',(s,f)=>s.b>=20&&f.t<.5]]});

const conLab=kit([['a',5,45,266,'Half angle of the cone',deg,1],['m',5,50,316,'Friction μ',mu,5]],{
 title:'A cone multiplies the force',hint:'Make the cone slender. Then watch if it still opens.',H:342,start:{a:25,m:25},demo:u=>({a:Math.round(mix(40,8,wave(u))),m:25}),
 // axial force 1 kN, mean radius 100 mm
 facts:({a,m})=>{const N=1/Math.sin(a*rad);return {N,T:m/100*N*100,k:1/Math.sin(a*rad),stick:Math.tan(a*rad)<m/100}},
 pic(s,W,f){const x=104,y=100,L=62,h=L*Math.tan(s.a*rad),r=46;let o=line(14,y,x-L/2,y,INK,5);const A=(sg)=>[[x-L/2,y+sg*(r-h/2)],[x+L/2,y+sg*(r+h/2)]];o+=area([[x-L/2,y-r+h/2],[x+L/2,y-r-h/2],[x+L/2,y+r+h/2],[x-L/2,y+r-h/2]],BLUE,.3,INK);for(const g of [-1,1]){const [p,q]=A(g),nx=-Math.sin(s.a*rad),ny=g*Math.cos(s.a*rad);o+=area([p,q,[q[0]+nx*9,q[1]+ny*9],[p[0]+nx*9,p[1]+ny*9]],MUTED,.8,INK);const mx=x,my=y+g*r,l=clamp(8*f.N,10,64)*.55;o+=arrow(mx+nx*l,my+ny*(10+l),mx,my+ny*10,WARM,3)}o+=arrow(x+L/2+58,y,x+L/2+8,y,INK,3.4)+text(x+L/2+34,y-10,'1 kN','middle',INK);
  return o+text(W-10,30,`presses with ${num(f.N,1)} kN`,'end',WARM)+text(W-10,186,f.stick?'stays stuck':'opens by itself','end',f.stick?WARM:BLUE)+bar(W,216,'Torque',f.T/200,f.stick?WARM:BLUE,`${num(f.T,0)} N·m, × ${num(f.k,1)}`)},
 talk:(s,f)=>f.stick?'tan α < μ: the cone sits tight by itself, like a drill in its holder. A clutch would not let go.':'T = μ·F·r/sin α. A flat disc is a cone with α = 90°.',
 goals:[['Make a cone that sticks.',(s,f)=>f.stick],['Pass on 100 N·m or more with a cone that still opens.',(s,f)=>f.T>=100&&!f.stick]]});

const setLab=kit([['L',10,200,266,'Free length of the bolt',mm,10],['z',0,40,316,'Settling',unit(' µm'),2]],{
 title:'A few micrometres loosen a bolt',hint:'Let the joint settle. Then take a longer bolt.',H:342,start:{L:20,z:0},demo:u=>({L:u<.5?20:120,z:snap(40*wave((u*2)%1),2)}),
 // M10, area 58 mm², 210 GPa, preload 30 kN; the parts are five times as stiff
 facts:({L,z})=>{const k=210*58/L,kj=1/(1/k+1/(5*k)),F=Math.max(0,30-kj*z/1000);return {k,x:30/k*1000,F}},
 pic(s,W,f){const cx=80,h=24+s.L*.62,y=106-h/2;let o=rect(cx-46,y,92,h/2,BLUE,.3)+rect(cx-46,y+h/2,92,h/2,BLUE,.3)+rect(cx-7,y-2,14,h+4,f.F<15?WARM:MUTED,.85)+rect(cx-17,y-13,34,11,MUTED,.9)+rect(cx-17,y+h+2,34,11,MUTED,.9);
  return o+text(W-12,46,'stretched by','end',MUTED)+text(W-12,66,`${num(f.x,0)} µm`,'end',BLUE)+text(W-12,100,'settles by','end',MUTED)+text(W-12,120,`${s.z} µm`,'end',WARM)+bar(W,212,'Preload that is left',f.F/30,f.F<15?WARM:BLUE,num(f.F,0)+' of 30 kN')},
 talk:(s,f)=>f.F===0?'The bolt is loose, and nothing has turned.':'The preload lives in the stretch of the bolt. A short bolt is stretched only by a few µm, so it loses all of it quickly. Long bolts forgive.',
 goals:[['Lose all of the preload.',(s,f)=>f.F===0],['Keep 27 kN or more after settling by 20 µm.',(s,f)=>s.z>=20&&f.F>=27]]});

// two aluminium sheets 2 mm, 70 GPa; glue 0.2 mm; pull 150 N per mm of width
const volk=(l,G)=>{const w=Math.sqrt(G/.2*2/(70000*2)),x=w*l/2;return {w,x,r:x/Math.tanh(x)}};
const lapLab=kit([['l',5,100,266,'Length of the overlap',mm,5],['G',10,1000,316,'Stiffness of the glue, G',unit(' MPa'),10]],{
 title:'The ends of a glued joint do the work',hint:'Make the joint longer. Does the highest stress still fall?',H:342,start:{l:10,G:500},demo:u=>({l:snap(mix(5,90,wave(u)),5),G:500}),
 facts:({l,G})=>{const v=volk(l,G);return {m:150/l,p:150/l*v.r,r:v.r}},
 pic(s,W,f){const c=W/2,k=1.7,h=s.l*k/2,{w,x}=volk(s.l,s.G),y0=158,q=v=>f.m*x*Math.cosh(w*v)/Math.sinh(x);let o=rect(16,30,c+h-16,12,BLUE,.35)+rect(c-h,46,W-16-c+h,12,BLUE,.35)+rect(c-h,42,2*h,4,WARM,.9)+arrow(16,36,2,36,INK,2.6)+arrow(W-16,52,W-2,52,INK,2.6);const K=80/35,p=range(-s.l/2,s.l/2,50).map(v=>[c+v*k,y0-Math.min(q(v)*K,86)]);o+=line(c-h-8,y0,c+h+8,y0,INK,1.5)+area([[c-h,y0],...p,[c+h,y0]],WARM,.45,INK)+line(c-h,y0-f.m*K,c+h,y0-f.m*K,BLUE,1.8,dash);
  return o+text(16,184,`mean ${num(f.m,1)} MPa`,'start',BLUE)+text(W-16,184,`ends × ${num(f.r,1)}`,'end',WARM)+bar(W,216,'Highest stress in the glue',f.p/35,f.p>20?WARM:BLUE,num(f.p,1)+' MPa')},
 talk:(s,f)=>f.r>2?'The middle is nearly idle. More length lowers the mean, but not the peak at the ends. Tapered sheets or softer glue at the ends help more.':'A short joint or a soft glue shares the load evenly.',
 goals:[['Find a joint where the ends carry 5 times the mean.',(s,f)=>f.r>=5],['Bring the highest stress below 5 MPa.',(s,f)=>f.p<5]]});

const desLab=kit([['s',2,10,256,'Slope',pc,1],['v',5,25,306,'Speed',unit(' m/s'),1],['e',0,100,356,'Taken by the engine brake',pc,10]],{
 title:'Ten minutes downhill with 40 tonnes',hint:'Drive slower. Then use the engine brake.',H:382,start:{s:4,v:10,e:0},demo:u=>({s:6,v:Math.round(mix(6,22,wave(u))),e:0}),
 // 400 kg of discs and drums, 500 J/(kg K); cooling 0.3 + 0.045 v kW/K
 facts:({s,v,e})=>{const P=40*9.81*v*s/100*(1-e/100),h=.3+.045*v,at=t=>20+P/h*(1-Math.exp(-h*t/200)),T=at(600);return {P,at,T,m:clamp(.4*(1-Math.max(0,T-250)/500),0,.4)}},
 pic(s,W,f){const x0=42,w=W-62,y0=172,H=132,X=t=>x0+t/600*w,Y=v=>y0-Math.min(v,800)/800*H;let o=rect(x0,Y(800),w,Y(250)-Y(800),WARM,.1)+box(x0,y0,w,H+4)+pathOf(range(0,600,60).map(t=>[X(t),Y(f.at(t))]),f.T>250?WARM:BLUE,3)+text(x0+6,Y(800)+16,'linings fade','start',WARM)+text(x0-5,Y(250)+5,'250','end',MUTED)+text(x0+w,y0+17,'10 min','end',MUTED)+text(x0+w-4,Y(800)+16,`${num(f.P,0)} kW`,'end',INK);
  return o+bar(W,216,'Friction left at the end',f.m/.4,f.m<.25?WARM:BLUE,`μ = ${num(f.m,2)}, ${num(f.T,0)} °C`)},
 talk:(s,f)=>f.m<.1?'The brakes are gone. The truck runs away.':f.T>250?'The hotter the lining, the less friction. The driver presses harder, but the heat stays the same.':'Heat made and heat carried away are in balance. Slower means less heat per second.',
 goals:[['Lose half of the friction or more.',(s,f)=>f.m<=.2],['Drive down 7% or more at 20 m/s or more with cool linings, below 250 °C.',(s,f)=>s.s>=7&&s.v>=20&&f.T<250]]});

export const boltLabs={'bolt-preload':preLab,'bolt-rivet':rivLab,'bolt-clutch':cluLab,'bolt-rope':bandLab,'bolt-share':shaLab,'bolt-group':groLab,'bolt-stop':stoLab,'bolt-pulse':pulLab,'bolt-screw':scrLab,'bolt-shoe':shoLab,'bolt-slip':sliLab,'bolt-cone':conLab,'bolt-settle':setLab,'bolt-glue':lapLab,'bolt-descent':desLab};
