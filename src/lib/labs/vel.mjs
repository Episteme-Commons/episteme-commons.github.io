// Figures to play with for velocities and accelerations: turning link, ladder, wheel, piston, disc, centres, velocity picture, Kennedy, slotted lever, parts of the acceleration, steering, stretched arm, rod length, press.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
import {four,rod,pin,ground} from './link.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180,deg=180/Math.PI;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const ring=(p,r,c=MUTED)=>`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}" fill="none" stroke="${c}" stroke-dasharray="4 4"/>`;
// an arrow from p by the vector v (up is positive), left out if it is very short
const vec=(p,v,c,w=3)=>Math.hypot(...v)<4?'':arrow(p[0],p[1],p[0]+v[0],p[1]-v[1],c,w);
const cross=(p,c=WARM)=>line(p[0]-6,p[1]-6,p[0]+6,p[1]+6,c,2.6)+line(p[0]-6,p[1]+6,p[0]+6,p[1]-6,c,2.6);

const spinLab=kit([['w',0,10,270,'Speed ω',unit(' rad/s'),1],['a',-60,60,320,'Change of speed α',unit(' rad/s²'),5]],{
 title:'Even turning is also acceleration',hint:'Change ω and α. The link has 0.5 m.',H:346,start:{w:4,a:0},demo:u=>({w:Math.round(mix(2,9,wave(u))),a:0}),
 facts:({w,a})=>({v:.5*w,n:.5*w*w,t:.5*a,r:Math.hypot(.5*w*w,.5*a)}),
 pic(s,W,f){const O=[W*.34,108],L=80,th=50*rad,e=[Math.cos(th),Math.sin(th)],q=[-e[1],e[0]],P=[O[0]+L*e[0],O[1]-L*e[1]],k=1.45;let o=ring(O,L)+ground(O)+rod(O,P)+pin(O);if(s.w)o+=vec(P,q.map(x=>x*f.v*13),INK,2);if(f.n)o+=vec(P,e.map(x=>-x*f.n*k),BLUE);if(f.t)o+=vec(P,q.map(x=>x*f.t*k*1.4),WARM);o+=pin(P);
  return o+text(W-14,28,`v = ${num(f.v,1)} m/s`,'end',INK)+text(W-14,50,`ω²r = ${num(f.n,1)} m/s²`,'end',BLUE)+text(W-14,72,`αr = ${num(f.t,1)} m/s²`,'end',WARM)+bar(W,220,'Whole acceleration',f.r/60,WARM,num(f.r,1)+' m/s²')},
 talk:s=>s.w===0?(s.a?'The link starts from rest: only the part along the path.':'At rest and no change: no acceleration.'):s.a===0?'Even turning: the speed stays, but its direction turns. This needs ω²r towards the pin. Twice ω gives four times as much.':'Now ω changes too. A second part αr stands along the path. Both parts add with Pythagoras.',
 goals:[['Get an acceleration only along the path.',(s,f)=>s.w===0&&Math.abs(s.a)>0],['Make both parts equally large (at least 4 m/s²).',(s,f)=>f.n>=4&&Math.abs(f.n-Math.abs(f.t))<.8]]});

const ladderLab=kit([['t',5,85,266,'Angle to the floor',unit('°'),1]],{
 title:'The point that stands still',hint:'Let the ladder slide down.',H:292,start:{t:70},demo:u=>({t:Math.round(mix(80,12,wave(u)))}),
 // 4 m long, the top moves down with 1 m/s
 facts:({t})=>{const x=4*Math.cos(t*rad),y=4*Math.sin(t*rad);return {x,y,w:1/x,v:y/x}},
 pic(s,W,f){const k=37,x0=70,y0=190,A=[x0,y0-f.y*k],B=[x0+f.x*k,y0],I=[B[0],A[1]];let o=line(x0,y0,W-20,y0,INK,2.4)+line(x0,y0,x0,20,INK,2.4)+line(...A,...I,WARM,1.2,dash)+line(...B,...I,WARM,1.2,dash)+rod(A,B)+pin(A)+pin(B)+cross(I)+vec(A,[0,-34],INK)+vec(B,[clamp(f.v*34,0,W-24-B[0]),0],INK);
  return o+text(I[0]+12,I[1]-6,'centre','start',WARM)+text(x0-8,A[1]+26,'1 m/s','end',INK)+bar(W,222,'Speed of the foot',f.v/6,BLUE,num(f.v,2)+' m/s')},
 talk:(s,f)=>`The top moves down, so the centre lies level with it. The foot moves right, so the centre lies above it. All points turn around the cross with ${num(f.w,2)} rad/s at this moment. `+(s.t<20?'Near the floor, the top would need a very fast foot. In reality, it leaves the wall.':'The next moment, the centre is somewhere else.'),
 goals:[['Make foot and top equally fast.',(s,f)=>Math.abs(f.v-1)<.02],['Make the foot three times as fast as the top.',(s,f)=>Math.abs(f.v-3)<.15]]});

const wheelLab=kit([['r',0,100,236,'Distance from the axle',unit('%'),5],['p',0,360,286,'Angle of the point',unit('°'),5]],{
 title:'A wheel turns about its contact point',hint:'Move the point around the rolling wheel.',H:312,start:{r:60,p:40},demo:u=>({r:100,p:snap(360*u,5)}),
 // the axle has 10 m/s
 facts:({r,p})=>{const x=r/100*Math.cos(p*rad),y=r/100*Math.sin(p*rad);return {x,y,vx:10*(1+y),vy:-10*x,v:10*Math.hypot(1+y,x)}},
 pic(s,W,f){const R=66,C=[W*.36,96],I=[C[0],C[1]+R],P=[C[0]+R*f.x,C[1]-R*f.y],k=3.4;let o=line(16,I[1],W-16,I[1],INK,2.4)+`<circle cx="${n(C[0])}" cy="${C[1]}" r="${R}" fill="${BLUE}" fill-opacity=".12" stroke="${INK}" stroke-width="3"/>`+line(...I,...P,WARM,1.6,dash)+vec(C,[34,0],MUTED,2)+pin(C)+cross(I)+vec(P,[f.vx*k,f.vy*k],INK)+dot(P[0],P[1],WARM);
  return o+text(W-16,26,'axle: 10 m/s','end',MUTED)+bar(W,206-8,'Speed of the point',f.v/20,BLUE,num(f.v,1)+' m/s')},
 talk:(s,f)=>f.v<.3?'This point rests for a moment. It only comes down and goes up again. So a rolling wheel does not rub.':f.v>19.5?'The top point runs twice as fast as the car.':'The velocity stands at a right angle to the dashed line from the contact point. Its size is ω times this distance.',
 goals:[['Find the point of the wheel that rests.',(s,f)=>f.v<.3],['Find a point with twice the speed of the car.',(s,f)=>f.v>19.9]]});

const pist=(t,m,r=.05,w=314.159)=>{const T=t*rad;return {x:r*(1-Math.cos(T))+r*(m-Math.sqrt(m*m-Math.sin(T)**2)),v:r*w*(Math.sin(T)+Math.sin(2*T)/(2*Math.sqrt(m*m-Math.sin(T)**2))),a:r*w*w*(Math.cos(T)+Math.cos(2*T)/m)}};
const pistonLab=kit([['t',0,360,306,'Crank angle from the top',unit('°'),5],['N',1000,6000,356,'Speed',v=>num(v,0)+' rev/min',500]],{
 title:'Stop, race, stop',hint:'Turn the crank and watch both curves.',H:382,start:{t:40,N:3000},demo:u=>({t:snap(360*u,5),N:3000}),
 facts:({t,N})=>pist(t,3,.05,N*Math.PI/30),
 pic(s,W,f){const cx=58,y0=182,k=560,A=[cx+.05*k*Math.sin(s.t*rad),y0-.05*k*Math.cos(s.t*rad)],Y=y0-.2*k+f.x*k;let o=line(cx-20,y0-.2*k-22,cx-20,y0-.1*k+18,INK,2.4)+line(cx+20,y0-.2*k-22,cx+20,y0-.1*k+18,INK,2.4)+ring([cx,y0],.05*k)+ground([cx,y0])+rod([cx,y0],A,WARM)+rod(A,[cx,Y],MUTED)+rect(cx-18,Y-14,36,26,BLUE,.45)+pin([cx,y0])+pin(A)+pin([cx,Y],3);
  const a=122,w=W-140,w0=s.N*Math.PI/30,X=t=>a+t/360*w,dr=(m,h,key,big,c,name)=>line(a,m,a+w,m,INK,1.2)+line(a,m-h,a,m+h,INK,1.2)+pathOf(range(0,360,90).map(t=>[X(t),m-pist(t,3,.05,w0)[key]/big*h]),c,2.6)+dot(X(s.t),m-f[key]/big*h,c)+text(key==='a'?a+w/2:a+w,m-h+2,name,key==='a'?'middle':'end',c);
  o+=dr(64,40,'v',.05*w0*1.06,BLUE,'speed')+dr(162,46,'a',.05*w0*w0*1.34,WARM,'acceleration');
  return o+text(18,240,`${num(Math.abs(f.v),1)} m/s`,'start',BLUE)+text(W-18,240,`${num(Math.abs(f.a)/9.81,0)} times g`,'end',WARM)+text(18,264,'speed','start',MUTED)+text(W-18,264,'acceleration','end',MUTED)},
 talk:s=>s.t%180===0?'At the ends the piston stands still, but its acceleration is large. It must turn back.':'The speed is largest a bit before 90°, where the acceleration is zero. Twice the engine speed gives twice the piston speed, but four times the acceleration.',
 goals:[['Find where the piston is fastest (acceleration nearly zero).',(s,f)=>Math.abs(f.a)<.05*.05*(s.N*Math.PI/30)**2],['Load the piston with more than 1000 times g.',(s,f)=>Math.abs(f.a)>9810]]});

const discLab=kit([['w',0,3,262,'Disc turns with',unit(' rad/s',1),.5],['v',-2,2,312,'You walk outwards with',unit(' m/s',1),.5]],{
 title:'Walking on a turning disc',hint:'Let the disc turn, then walk.',H:338,start:{w:1,v:0},demo:u=>({w:1.5,v:1}),
 facts:({w,v})=>({c:2*w*v,z:w*w*2}),
 pic(s,W,f){const C=[W/2,112],R=88,th=35*rad,e=[Math.cos(th),Math.sin(th)],q=[-e[1],e[0]],P=[C[0]+48*e[0],C[1]-48*e[1]];let o=`<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="${BLUE}" fill-opacity=".12" stroke="${INK}" stroke-width="2"/>`+line(C[0],C[1],C[0]+R*e[0],C[1]-R*e[1],MUTED,1,dash);if(s.w)o+=pathOf(range(200,200+s.w*40,24).map(t=>[C[0]+(R-12)*Math.cos(t*rad),C[1]-(R-12)*Math.sin(t*rad)]),INK,2.4)+vec([C[0]+(R-12)*Math.cos((195+s.w*40)*rad),C[1]-(R-12)*Math.sin((195+s.w*40)*rad)],[-Math.sin((200+s.w*40)*rad)*10,Math.cos((200+s.w*40)*rad)*10],INK,2.4);
  o+=vec(P,e.map(x=>x*s.v*20),INK)+vec(P,q.map(x=>x*f.c*9),WARM)+vec(P,e.map(x=>-x*f.z*5),BLUE)+pin(C)+dot(P[0],P[1],INK,6);
  return o+text(12,22,'way','start',INK)+text(12,40,'to the pin','start',BLUE)+text(W-12,22,'sideways','end',WARM)+bar(W,226,'Coriolis part 2·ω·v',Math.abs(f.c)/12,WARM,num(Math.abs(f.c),1)+' m/s²')},
 talk:s=>s.w===0?'The disc stands still. You walk in a straight line, no push is needed.':s.v===0?'You stand on the disc. Only the part to the middle acts, ω²r at 2 m.':(s.v>0?'Outside, the disc runs faster. So it must push you forward, in the sense of turning.':'Further in, the disc is slower. So it must hold you back.')+' One half of 2·ω·v comes from this, the other half from your turning direction.',
 goals:[['Feel a sideways push of 8 m/s² or more.',(s,f)=>Math.abs(f.c)>=8],['Turn the disc fast, at 2 rad/s or more, without any sideways push.',(s,f)=>s.w>=2&&f.c===0]]});

const FB=[35,80,65,100],om=t=>{const [a,b,c,d]=FB,f=four(a,b,c,d,t),th=t*rad,ph=Math.atan2(f.B[1]-f.A[1],f.B[0]-f.A[0]),ps=Math.atan2(f.B[1],f.B[0]-d);return {f,th,ph,ps,w3:a*Math.sin(ps-th)/(b*Math.sin(ph-ps)),w4:a*Math.sin(th-ph)/(c*Math.sin(ps-ph))}};
const draw4=(W,x0,y0,k,f)=>{const P=p=>[x0+p[0]*k,y0-p[1]*k],O=P([0,0]),D=P([FB[3],0]),A=P(f.A),B=P(f.B);return {P,O,D,A,B,o:line(O[0],y0+15,D[0],y0+15,MUTED,1.2)+ground(O)+ground(D)+rod(O,A,WARM)+rod(A,B,MUTED)+rod(D,B,BLUE)+pin(O)+pin(D)+pin(A)+pin(B)}};
const cutL=(p,q,r,s)=>{const d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]);if(Math.abs(d)<1e-6)return null;const t=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d;return [p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]};
const centreLab=kit([['t',0,360,302,'Crank',unit('°'),5]],{
 title:'The centre of the coupler',hint:'Turn the crank and watch the cross.',H:328,start:{t:75},demo:u=>({t:snap(360*u,5)}),
 // crank with 10 rad/s, lengths in mm
 facts:({t})=>{const z=om(t),I=cutL([0,0],z.f.A,[100,0],z.f.B),va=350,vb=Math.abs(z.w4)*650;return {...z,I,va,vb,w:Math.abs(z.w3)*10}},
 pic(s,W,f){const g=draw4(W,W*.36,176,.85,f.f),I=f.I&&g.P(f.I),ok=I&&I[1]>12&&I[1]<200&&I[0]>10&&I[0]<W-10,u=(z,ang,L)=>[-Math.sin(ang)*L*Math.sign(z),Math.cos(ang)*L*Math.sign(z)];let o='';for(const [p,q] of [[g.O,g.A],[g.D,g.B]]){const v=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...v);if(ok)o+=line(...q,...I,WARM,1.2,dash);else{const S=f.I&&((I[0]-q[0])*v[0]+(I[1]-q[1])*v[1]<0)?-1:1;let m=0;while(m<240&&q[0]+S*v[0]/l*m>8&&q[0]+S*v[0]/l*m<W-8&&q[1]+S*v[1]/l*m>10&&q[1]+S*v[1]/l*m<205)m+=4;o+=line(...q,q[0]+S*v[0]/l*m,q[1]+S*v[1]/l*m,WARM,1.2,dash)}}
  o+=g.o+vec(g.A,u(1,f.th,34),INK)+vec(g.B,u(f.w4,f.ps,34*f.vb/f.va),INK);if(ok)o+=cross(I);
  return o+text(W-12,22,ok?'cross: the centre':'centre outside','end',WARM)+bar(W,224,'Pin at the crank',f.va/700,INK,'0.35 m/s')+bar(W,260,'Pin at the rocker',f.vb/700,BLUE,num(f.vb/1000,2)+' m/s')},
 talk:(s,f)=>f.w<.35?'Crank and rocker are parallel here. The centre is infinitely far away: the coupler only shifts, and both pins have the same speed.':f.vb<25?'The rocker pin stands still. So the centre lies right on it: crank and coupler form one line.':'Lengthen both arms: they meet in the centre. The pin that lies closer to it is slower.',
 goals:[['Find a position where the rocker stops.',(s,f)=>f.vb<30],['Find a position where both pins are equally fast.',(s,f)=>Math.abs(f.vb-f.va)<18]]});

const polyLab=kit([['t',0,360,292,'Crank',unit('°'),5]],{
 title:'Draw the picture of velocities',hint:'Turn the crank. The triangle follows.',H:318,start:{t:60},demo:u=>({t:snap(360*u,5)}),
 facts:({t})=>{const z=om(t),A=[-35*Math.sin(z.th),35*Math.cos(z.th)],B=[-65*z.w4*Math.sin(z.ps),65*z.w4*Math.cos(z.ps)];return {...z,va:A,vb:B,ab:Math.hypot(B[0]-A[0],B[1]-A[1]),b:Math.hypot(...B)}},
 pic(s,W,f){const g=draw4(W,58,150,.8,f.f),u=(z,ang,L)=>[-Math.sin(ang)*L*Math.sign(z),Math.cos(ang)*L*Math.sign(z)],O=[W*.8,104],k=1.2,P=v=>[O[0]+v[0]*k,O[1]-v[1]*k],a=P(f.va),b=P(f.vb);let o=g.o+vec(g.A,u(1,f.th,30),WARM)+vec(g.B,u(f.w4,f.ps,30*f.b/35),BLUE)+vec(O,f.va.map(x=>x*k),WARM)+vec(O,f.vb.map(x=>x*k),BLUE)+(f.ab>3?line(...a,...b,INK,2.4):'')+dot(O[0],O[1],INK,3)+text(W-12,22,'velocities','end',MUTED);
  return o+bar(W,206,'Rocker pin',f.b/80,BLUE,num(f.b/100,2)+' m/s')+bar(W,244,'Coupler: one pin around the other',f.ab/80,INK,num(f.ab/100,2)+' m/s')},
 talk:(s,f)=>f.ab<2.5?'The third side has no length: the coupler does not turn now.':f.b<2.5?'The blue arrow is gone: the rocker stops and turns back.':'Red is known. Blue must be at a right angle to the rocker, black at a right angle to the coupler. Three directions and one length fix the triangle.',
 goals:[['Find where the coupler does not turn.',(s,f)=>f.ab<2.5],['Find where the rocker turns back.',(s,f)=>f.b<2.5]]});

const kenLab=kit([['t',0,360,302,'Crank',unit('°'),5]],{
 title:'Three centres in one line',hint:'Follow the point where both lines meet.',H:328,start:{t:40},demo:u=>({t:snap(360*u,5)}),
 facts:({t})=>{const z=om(t),I=cutL(z.f.A,z.f.B,[0,0],[100,0]);return {...z,x:I?I[0]:1e9}},
 pic(s,W,f){const x0=W*.42,k=.7,y0=130,g=draw4(W,x0,y0,k,f.f),X=x0+f.x*k,ok=X>12&&X<W-12;let o=line(8,y0,W-8,y0,MUTED,1,dash);const v=[g.B[0]-g.A[0],g.B[1]-g.A[1]],p=q=>[g.A[0]+v[0]*q,g.A[1]+v[1]*q];let lo=0,hi=1;while(lo>-30&&p(lo)[0]>8&&p(lo)[0]<W-8&&p(lo)[1]>12&&p(lo)[1]<y0+6&&!(ok&&Math.abs(p(lo)[1]-y0)<3))lo-=.02;while(hi<30&&p(hi)[0]<W-8&&p(hi)[0]>8&&p(hi)[1]>12&&p(hi)[1]<y0+6&&!(ok&&Math.abs(p(hi)[1]-y0)<3))hi+=.02;o+=line(...p(lo),...p(hi),WARM,1.2,dash)+g.o;if(ok)o+=cross([X,y0]);
  return o+text(W/2,176,ok?`to the crank ${num(Math.abs(f.x),0)}, to the rocker ${num(Math.abs(f.x-100),0)} mm`:'the lines meet far outside','middle',WARM)+bar(W,216,'ω rocker / ω crank',Math.abs(f.w4)/1.1,BLUE,num(f.w4,2))+`` +text(W/2,250,f.w4<-.02?'against the crank':f.w4>.02?'with the crank':'rocker stops','middle',INK)},
 talk:(s,f)=>'The line of the coupler cuts the line of the frame. This is the common centre of crank and rocker: '+(Math.abs(f.w4)<.03?'it lies on the crank shaft now, so the rocker stops.':(f.x>0&&f.x<100)?'it lies between both shafts, so they turn against each other.':'it lies outside, so both turn in the same sense.')+' The ratio of the distances gives the ratio of the speeds.',
 goals:[['Find a position where the rocker stops.',(s,f)=>Math.abs(f.w4)<.04],['Let the rocker turn half as fast as the crank.',(s,f)=>Math.abs(Math.abs(f.w4)-.5)<.03]]});

const leverLab=kit([['t',0,360,316,'Crank from the outer end',unit('°'),5],['d',1.2,4,366,'Distance of the pins / crank',v=>num(v,1),.1]],{
 title:'Slow lever, fast lever',hint:'Turn the crank. Then bring both pins closer.',H:392,start:{t:40,d:2.5},demo:u=>({t:snap(360*u,5),d:2.5}),
 facts:({t,d})=>{const c=Math.cos(t*rad),q=1+d*d+2*d*c;return {w:(1+d*c)/q,out:1/(1+d),inn:1/(d-1),s:Math.abs(-d*Math.sin(t*rad)/Math.sqrt(q))}},
 pic(s,W,f){const r=28,x0=74,y0=196,C=[x0,y0-s.d*r],A=[C[0]+r*Math.sin(s.t*rad),C[1]-r*Math.cos(s.t*rad)],v=[A[0]-x0,A[1]-y0],l=Math.hypot(...v),L=Math.max(l+16,(s.d+1)*r+14),T=[x0+v[0]/l*L,y0+v[1]/l*L];let o=ring(C,r)+rod([x0,y0],T,BLUE,10)+ground([x0,y0])+rod(C,A,WARM)+pin([x0,y0])+pin(C)+rect(A[0]-7,A[1]-7,14,14,WARM,.8);
  const a=W*.52,w=W*.48-20,lo=-Math.max(1,f.inn),hi=.7,Y=q=>30+(hi-q)/(hi-lo)*150,X=t=>a+t/360*w;o+=line(a,Y(0),a+w,Y(0),INK,1.2)+line(a,30,a,180,INK,1.2)+pathOf(range(0,360,120).map(t=>[X(t),Y(leverLab.facts({t,d:s.d}).w)]),BLUE,2.6)+dot(X(s.t),Y(f.w),WARM)+text(a+w,24,'ω lever / ω crank','end',BLUE);
  return o+bar(W,236,'Lever now',Math.abs(f.w)/Math.max(1,f.inn),BLUE,num(f.w,2)+' of the crank')+bar(W,272,'Block slides in the lever',f.s,INK,num(f.s,2)+' r·ω')},
 talk:(s,f)=>Math.abs(f.w)<.03?'Crank and lever form a right angle: the lever rests. The block slides with the full speed r·ω, and still 2·ω·v is zero.':s.t%180===0?'At this end the block does not slide. So there is no Coriolis part, although the lever turns.':f.w>0?'Outer half: long arm, slow lever. This is the working stroke.':'Inner half: short arm. The lever runs back fast.',
 goals:[['Stop the lever.',(s,f)=>Math.abs(f.w)<.03],['Let the lever run back twice as fast as the crank turns.',(s,f)=>f.w<=-1.9]]});

const partsLab=kit([['r',.1,1,246,'Block at',v=>num(v,1)+' m',.1],['w',0,6,296,'Rod turns with',unit(' rad/s',1),.5],['v',0,3,346,'Block slides out with',unit(' m/s',1),.5]],{
 title:'Add the parts at a right angle',hint:'Change all three. Both sliding and turning are even.',H:372,start:{r:.4,w:5,v:0},demo:u=>({r:snap(mix(.2,1,wave(u)),.1),w:4,v:1.5}),
 facts:({r,w,v})=>{const i=r*w*w,c=2*w*v;return {i,c,t:Math.hypot(i,c),g:Math.atan2(c,i)*deg}},
 pic(s,W,f){const O=[36,142],L=W-70,P=[O[0]+s.r*L*.86+8,O[1]],m=Math.max(f.i,f.c,1),k=Math.min(3.4,74/Math.max(f.c,1),(P[0]-O[0]+0)/Math.max(f.i,1));let o=rod(O,[O[0]+L,O[1]],MUTED,7)+ground(O)+pin(O)+rect(P[0]-10,P[1]-9,20,18,BLUE,.6)+vec(P,[-f.i*k,0],BLUE)+vec(P,[0,f.c*k],WARM)+(f.i>0&&f.c>0?line(P[0]-f.i*k,P[1],P[0]-f.i*k,P[1]-f.c*k,MUTED,1,dash)+line(P[0],P[1]-f.c*k,P[0]-f.i*k,P[1]-f.c*k,MUTED,1,dash)+vec(P,[-f.i*k,f.c*k],INK,2.4):'')+vec([P[0]+12,P[1]+18],[s.v*11,0],INK,2);
  return o+text(W-14,24,`2·ω·v = ${num(f.c,1)}`,'end',WARM)+text(12,24,`r·ω² = ${num(f.i,1)}`,'start',BLUE)+bar(W,196,'Whole acceleration',f.t/70,INK,num(f.t,1)+' m/s²')},
 talk:(s,f)=>f.t===0?'Without turning, even sliding needs no acceleration.':s.v===0?'Only the part to the pin.':`Pythagoras: √(${num(f.i,1)}² + ${num(f.c,1)}²) = ${num(f.t,1)} m/s². The Coriolis part does not depend on the place r.`,
 goals:[['Make both parts equally large (at least 5 m/s²).',(s,f)=>f.i>=5&&Math.abs(f.i-f.c)<.3],['Let the block slide with 2 m/s or more without any acceleration.',(s,f)=>s.v>=2&&f.t===0]]});

const steerLab=kit([['i',5,40,268,'Inner front wheel',unit('°'),1],['o',5,40,318,'Outer front wheel',unit('°'),1]],{
 title:'All wheels around one point',hint:'Turn both front wheels until the lines meet.',H:344,start:{i:30,o:30},demo:u=>({i:30,o:Math.round(mix(30,22,wave(u)))}),
 // wheelbase 2.6 m, track 1.5 m; right turn
 facts:({i,o})=>{const a=2.6/Math.tan(i*rad),b=2.6/Math.tan(o*rad)-1.5;return {a,b,best:Math.atan(2.6/(a+1.5))*deg,d:Math.abs(b-a)/((a+b)/2+.75)}},
 pic(s,W,f){const k=26,x=46,yF=60,yR=yF+2.6*k,xr=x+1.5*k;const wh=(cx,cy,g)=>`<rect x="${n(cx-4)}" y="${n(cy-10)}" width="8" height="20" rx="2" fill="${INK}" transform="rotate(${g} ${n(cx)} ${n(cy)})"/>`;let o=rect(x,yF-6,1.5*k,2.6*k+12,BLUE,.2)+line(8,yR,W-8,yR,MUTED,1,dash);const beam=(cx,D,c)=>{const X=cx+D*k,e=Math.min(1,(W-10-cx)/(X-cx));return line(cx,yF,cx+(X-cx)*e,yF+(yR-yF)*e,c,2)+(X<W-10?dot(X,yR,c,5):'')};o+=beam(x,f.b+1.5,WARM)+beam(xr,f.a,BLUE)+wh(x,yF,s.o)+wh(xr,yF,s.i)+wh(x,yR,0)+wh(xr,yR,0);
  return o+text(x-10,28,'outer','start',WARM)+text(xr-4,28,'inner','start',BLUE)+bar(W,206,'Wheels fight each other',f.d,f.d<.04?BLUE:WARM,f.d<.04?'no':num(f.d*100,0)+'%')},
 talk:(s,f)=>f.d<.04?`Both lines meet on the rear axle, ${num(f.a,1)} m beside the car. All four wheels roll without slip.`:s.o>=s.i?'Parallel wheels have no common centre. In a tight bend, the tyres must rub. The outer wheel needs a smaller angle, as it runs on the larger circle.':'The lines meet the rear axle at two different points. Correct the outer wheel.',
 goals:[['Let the car roll freely with the inner wheel at 30° or more.',(s,f)=>s.i>=30&&f.d<.04],['Do the same in a wide bend with 12° or less.',(s,f)=>s.i<=12&&f.d<.04]]});

const armLab=kit([['q',0,150,286,'Elbow',unit('°'),2]],{
 title:'The stretched arm gets stuck',hint:'Stretch the arm. Watch the speed of the elbow.',H:312,start:{q:80},demo:u=>({q:snap(mix(110,2,wave(u)),2)}),
 // two links of 0.5 m; the hand shall move outwards with 0.2 m/s: R = 2·0.5·cos(q/2)
 facts:({q})=>({R:Math.cos(q/2*rad),w:q<.5?Infinity:.2/(.5*Math.sin(q/2*rad)),j:Math.sin(q/2*rad)}),
 pic(s,W,f){const L=(W-96)/2,O=[36,170],h=s.q/2*rad,E=[O[0]+L*Math.cos(h),O[1]-L*Math.sin(h)],H=[O[0]+2*L*Math.cos(h),O[1]];let o=line(16,O[1]+15,W-16,O[1]+15,INK,1.4)+line(O[0]+2*L,O[1]-30,O[0]+2*L,O[1]+14,WARM,2,dash)+ground(O)+rod(O,E,BLUE,11)+rod(E,H,MUTED,9)+pin(O,6)+pin(E,6)+vec(H,[34,0],INK)+dot(H[0],H[1],WARM);
  return o+text(W-14,24,'hand: 0.2 m/s outwards','end',INK)+bar(W,222,'The elbow must turn with',Math.min(1,f.w/8),f.w>3?WARM:BLUE,f.w===Infinity?'impossible':num(f.w,1)+' rad/s')},
 talk:(s,f)=>s.q<=4?'The arm is straight. No speed of the motors moves the hand further out. This is a singular position. On the other hand, the arm can carry a large load here without effort.':f.w>2?'Close to the straight arm, small steps of the hand need very fast joints. The control must slow down or go around.':'Here, a small speed of the elbow is enough.',
 goals:[['Find the singular position.',s=>s.q===0],['Move the hand with less than 0.5 rad/s in the elbow.',(s,f)=>f.w<.5]]});

const shakeLab=kit([['m',1.5,8,300,'Rod length / crank',v=>num(v,1),.5],['t',0,360,350,'Crank angle from the top',unit('°'),5]],{
 title:'A short rod shakes the engine',hint:'Make the rod longer.',H:376,start:{m:3,t:0},demo:u=>({m:snap(mix(1.5,8,wave(u)),.5),t:0}),
 facts:({m,t})=>({one:Math.cos(t*rad),two:Math.cos(2*t*rad)/m,s:Math.cos(t*rad)+Math.cos(2*t*rad)/m,top:1+1/m,bot:1-1/m}),
 pic(s,W,f){const a=30,w=W-50,y=104,h=48,X=t=>a+t/360*w,c=(g,col,k,d)=>pathOf(range(0,360,120).map(t=>[X(t),y-g(t)*h]),col,k,d);let o=line(a,y,a+w,y,INK,1.2)+line(a,y-84,a,y+84,INK,1.2)+c(t=>Math.cos(t*rad),MUTED,1.6)+c(t=>Math.cos(2*t*rad)/s.m,BLUE,1.8)+c(t=>Math.cos(t*rad)+Math.cos(2*t*rad)/s.m,WARM,3)+line(X(s.t),y-80,X(s.t),y+80,MUTED,1,dash)+dot(X(s.t),y-f.s*h,WARM);
  return o+text(a+w*.5,24,'sum','middle',WARM)+text(a+w*.5+36,24,'once a turn','start',MUTED)+text(a+w*.5-24,24,'twice a turn','end',BLUE)+bar(W,216,'At the top',f.top/1.7,WARM,num(f.top,2)+' rω²')+bar(W,252,'At the bottom',Math.abs(f.bot)/1.7,INK,num(f.bot,2)+' rω²')},
 talk:s=>s.m<4?'With a short rod, the top needs much more force than the bottom. The difference shakes twice in each turn. A long flat part appears near the bottom.':'A long rod brings the motion close to a pure cosine. But the engine gets higher and the rod heavier. Car engines use about 3 to 4.',
 goals:[['Keep the load at the top below 1.15 rω².',(s,f)=>f.top<1.15],['Make the top load at least three times the bottom load.',(s,f)=>f.top>=3*f.bot]]});

const pressLab=kit([['t',90,180,296,'Crank angle',unit('°'),1],['T',50,300,346,'Torque of the motor',unit(' N·m'),10]],{
 title:'Slow means strong',hint:'Bring the crank close to the lowest point.',H:372,start:{t:110,T:200},demo:u=>({t:Math.round(mix(100,176,wave(u))),T:200}),
 // r = 50 mm, l = 200 mm; F = T/(v/ω)
 facts:({t,T})=>{const T0=t*rad,q=50*Math.sin(T0)*(1+Math.cos(T0)/Math.sqrt(16-Math.sin(T0)**2));return {arm:q,F:q<1e-6?Infinity:T/q}},
 pic(s,W,f){const cx=W*.3,y0=60,k=.5,A=[cx+50*k*Math.sin(s.t*rad),y0-50*k*Math.cos(s.t*rad)],Y=y0+k*(-50*Math.cos(s.t*rad)+Math.sqrt(40000-(50*Math.sin(s.t*rad))**2));let o=ring([cx,y0],50*k)+ground([cx,y0])+rod([cx,y0],A,WARM)+rod(A,[cx,Y],MUTED)+rect(cx-24,Y-8,48,18,BLUE,.5)+pin([cx,y0])+pin(A)+pin([cx,Y],3)+rect(cx-40,y0+250*k+12,80,14,INK,.4);
  const a=W*.62,w=W*.38-20,yb=196,h=150,X=t=>a+(t-90)/90*w,V=F=>yb-Math.min(1,F/100)*h;o+=box(a,yb,w,h)+pathOf(range(90,179.4,90).map(t=>[X(t),pressLab.facts({t,T:s.T}).F]).filter(p=>p[1]<=100).map(p=>[p[0],V(p[1])]),WARM,2.6)+(f.F<100?dot(X(s.t),V(f.F),WARM):'')+text(a+w,38,'force','end',WARM);
  return o+bar(W,242,'Force of the press',f.F/100,WARM,f.F>1000?'limit: the frame':num(f.F,1)+' kN')},
 talk:(s,f)=>s.t>=178?'At the lowest point, the ram stands still. In theory, the force has no limit. In practice, the frame breaks or the press jams.':'Power in = power out: T·ω = F·v. The ram moves '+num(f.arm,0)+' mm for each radian of the crank, so F = T divided by this way.',
 goals:[['Reach 50 kN with at most 200 N·m.',(s,f)=>s.T<=200&&f.F>=50],['Keep the force below 1.5 kN.',(s,f)=>f.F<1.5]]});

export const velLabs={'vel-spin':spinLab,'vel-ladder':ladderLab,'vel-wheel':wheelLab,'vel-piston':pistonLab,'vel-disc':discLab,'vel-centre':centreLab,'vel-poly':polyLab,'vel-ken':kenLab,'vel-lever':leverLab,'vel-parts':partsLab,'vel-steer':steerLab,'vel-arm':armLab,'vel-shake':shakeLab,'vel-press':pressLab};
