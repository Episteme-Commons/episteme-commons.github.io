// Figures to play with for mechanisms: freedoms, wiper, inversions, slider-crank, Grashof, quick return, transmission angle, offset, shaper, toggle, design, supports, robot arm.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const rad=Math.PI/180,deg=180/Math.PI,ac=x=>Math.acos(clamp(x,-1,1))*deg;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
export const pin=(p,r=5)=>`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="var(--paper,#fff)" stroke="${INK}" stroke-width="2"/>`;
export const rod=(p,q,c=BLUE,w=8)=>`<path d="M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-opacity=".75"/>`;
export const ground=p=>`<path d="M${n(p[0])} ${n(p[1])}l-9 14h18z" fill="var(--paper,#fff)" stroke="${INK}" stroke-width="1.6"/>`+line(p[0]-14,p[1]+15,p[0]+14,p[1]+15,INK,2);
const circle=(p,r,c=MUTED)=>`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}" fill="none" stroke="${c}" stroke-dasharray="4 4"/>`;
// four-bar: crank a from O, coupler b, rocker c from D, frame d. Null if the links do not reach.
export const four=(a,b,c,d,t)=>{const A=[a*Math.cos(t*rad),a*Math.sin(t*rad)],dx=d-A[0],dy=-A[1],s=Math.hypot(dx,dy);if(s>b+c+1e-9||s<Math.abs(b-c)-1e-9||s<1e-9)return null;const u=(b*b-c*c+s*s)/(2*s),h=Math.sqrt(Math.max(0,b*b-u*u));return {A,D:[d,0],s,B:[A[0]+dx/s*u-dy/s*h,A[1]+dy/s*u+dx/s*h]}};
const psi=(f,d)=>Math.atan2(f.B[1],f.B[0]-d)*deg;
const mu=(a,b,c,d,t)=>{const s2=a*a+d*d-2*a*d*Math.cos(t*rad),m=ac((b*b+c*c-s2)/(2*b*c));return Math.min(m,180-m)};
const muMin=(a,b,c,d)=>Math.min(mu(a,b,c,d,0),mu(a,b,c,d,180));
export const swing=(a,b,c,d)=>ac((d*d+c*c-(b+a)**2)/(2*d*c))-ac((d*d+c*c-(b-a)**2)/(2*d*c));
const back=(a,b,c,d)=>{const g=x=>ac((x*x+d*d-c*c)/(2*x*d)),al=g(b-a)-g(b+a);return {al,q:(180+Math.abs(al))/(180-Math.abs(al))}};
const grashof=(a,b,c,d)=>{const s=[a,b,c,d].sort((x,y)=>x-y);return {sum:s[0]+s[3],rest:s[1]+s[2],S:s[0],ok:s[0]+s[3]<=s[1]+s[2]+1e-9,close:s[3]<s[0]+s[1]+s[2]}};
const kind=(a,b,c,d)=>{const g=grashof(a,b,c,d);if(!g.close)return 'cannot be closed';if(!g.ok)return 'triple rocker';return g.S===d?'double crank':g.S===a||g.S===c?'crank-rocker':'double rocker'};

const NAMES=['triangle','four-bar','five-bar','four-bar with a cross bar','three equal parallel bars'],CNT=[[3,3],[4,4],[5,5],[5,6],[5,6]];
const countLab=kit([['k',0,4,232,'Mechanism',v=>NAMES[v],1],['p',-30,30,282,'Push the first bar',unit('°'),2],['r',-30,30,332,'Push the last bar',unit('°'),2]],{
 title:'Does it move?',hint:'Choose a frame of bars and push it.',H:358,start:{k:0,p:0,r:0},demo:u=>({k:[1,2,4][Math.floor(u*2.99)],p:snap(28*Math.sin(u*18.8),2),r:snap(-20*Math.sin(u*18.8),2)}),
 facts:({k,p,r})=>{const [m,j]=CNT[k];return {n:m,j,M:3*(m-1)-2*j,real:k===4?1:3*(m-1)-2*j}},
 pic(s,W,f){const y0=150,L=92,cx=W/2,P=(x,y)=>[cx+x,y0-y],q=s.p*rad;let bars=[],pins=[],G=[];const O=P(-62,0),D=P(62,0);G=[O,D];
  if(s.k===0){bars=[[O,P(0,96)],[D,P(0,96)]];pins=[O,D,P(0,96)]}
  else if(s.k===2){const A=P(-62+62*Math.sin(q-.35),62*Math.cos(q-.35)),b=s.r*rad+.35,B=P(62+62*Math.sin(b),62*Math.cos(b)),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,d=Math.hypot(B[0]-A[0],B[1]-A[1]),l=110,h=Math.sqrt(Math.max(0,l*l-d*d/4)),C=[mx+(B[1]-A[1])/d*h*.6,my-(B[0]-A[0])/d*h*.6];bars=[[O,A],[A,C],[C,B],[B,D]];pins=[O,A,C,B,D]}
  else{const t=s.k===3?0:q,A=P(-62+L*Math.sin(t),L*Math.cos(t)),B=P(62+L*Math.sin(t),L*Math.cos(t));bars=[[O,A],[A,B],[B,D]];pins=[O,A,B,D];if(s.k===3)bars.push([O,B]);if(s.k===4){const M=P(0,0),N=P(L*Math.sin(t),L*Math.cos(t));bars.push([M,N]);pins.push(M,N);G.push(M)}}
  let o=line(24,y0+15,W-24,y0+15,INK,1.4)+G.map(ground).join('')+bars.map(([a,b],i)=>rod(a,b,i===1&&s.k?WARM:BLUE)).join('')+pins.map(p=>pin(p)).join('');
  return o+text(W/2,20,`${f.n} links, ${f.j} pins`,'middle',MUTED)+text(W/2,192,`M = 3·${f.n-1} − 2·${f.j} = ${num(f.M,0)}`,'middle',f.M===f.real?INK:WARM)},
 talk:(s,f)=>['M = 0: a stiff triangle. Pushing does nothing. The frame counts as one of the links.','M = 1: one push moves everything in a fixed way. The second push has nothing left to say.','M = 2: two pushes are needed. Each end can move by itself.','The cross bar makes two triangles. M = 0, and nothing moves. (Two bars at one pin with a third one count as two pins.)','M = 0, but it moves! The third equal bar only repeats what the other two demand. The formula cannot see lengths.'][s.k],
 goals:[['Find the one that needs two inputs.',(s,f)=>f.M===2],['Find the one that moves although the formula says 0. Push it.',s=>s.k===4&&Math.abs(s.p)>=10]]});

// one four-bar on the screen
const show=(W,y0,x0,k,a,b,c,d,t,extra='')=>{const f=four(a,b,c,d,t),P=p=>[x0+p[0]*k,y0-p[1]*k],O=P([0,0]),D=P([d,0]);let o=line(O[0],O[1]+15,D[0],D[1]+15,MUTED,1.4)+ground(O)+ground(D)+circle(O,a*k)+extra;const A=f?P(f.A):P([a*Math.cos(t*rad),a*Math.sin(t*rad)]);if(f){const B=P(f.B);o+=rod(O,A,WARM)+rod(A,B,MUTED)+rod(D,B,BLUE)+pin(A)+pin(B)}else{const v=[D[0]-A[0],D[1]-A[1]],l=Math.hypot(...v);o+=rod(O,A,WARM)+rod(A,[A[0]+v[0]/l*b*k,A[1]+v[1]/l*b*k],MUTED)+pin(A)}return {o:o+pin(O)+pin(D),f,P}};
const wiperLab=kit([['a',10,60,262,'Crank',unit(' mm'),2],['t',0,360,312,'Motor',unit('°'),5]],{
 title:'A wiper drive',hint:'Turn the motor. Then take a longer crank.',H:338,start:{a:20,t:60},demo:u=>({a:20,t:snap(360*u,5)}),
 facts:({a,t})=>{const f=four(a,80,70,100,t);return {ok:a<=50,f,w:a<=50?swing(a,80,70,100):0}},
 pic(s,W,f){const k=1.25,x0=W/2-62-8,y0=150,D=[x0+100*k,y0];let e='';if(f.ok){const c=70*k,lim=[ac((1e4+4900-(80+s.a)**2)/14000),ac((1e4+4900-(80-s.a)**2)/14000)].map(v=>(180-v)*rad);e=area([D,...range(lim[0],lim[1],20).map(v=>[D[0]+c*Math.cos(v),D[1]-c*Math.sin(v)])],BLUE,.15)}
  return show(W,y0,x0,k,s.a,80,70,100,s.t,e).o+text(20,24,'crank','start',WARM)+text(W-20,24,'wiper','end',BLUE)+bar(W,208,'Swing of the wiper',f.w/110,BLUE,f.ok?num(f.w,0)+'°':'motor jams')},
 talk:(s,f)=>!f.f?'The motor is stuck: the links do not reach. Here S + L is larger than P + Q.':!f.ok?'It moves here, but it cannot go all the way round: the condition of Grashof is broken.':s.a>=48?'Just at the limit. At one point, all links lie in one line, and the wiper can turn over to the wrong side.':'The crank turns fully, the wiper only swings. A longer crank gives a larger swing.',
 goals:[['Let the wiper swing by 60° or more.',(s,f)=>f.w>=60],['Make the motor jam.',(s,f)=>!f.f]]});

const HOLD=['neighbour of the shortest','the shortest link','the other neighbour','opposite the shortest'],WHAT=['crank-rocker','double crank','crank-rocker','double rocker'];
const invPts=(h,t)=>{const f=four(30,80,70,100,t),p=[[0,0],f.A,f.B,[100,0]],[i,j]=[[0,3],[0,1],[1,2],[3,2]][h],o=p[i],v=[p[j][0]-o[0],p[j][1]-o[1]],l=Math.hypot(...v);let q=p.map(([x,y])=>[((x-o[0])*v[0]+(y-o[1])*v[1])/l,(-(x-o[0])*v[1]+(y-o[1])*v[0])/l]);return q};
const invertLab=kit([['h',0,3,258,'Held link',v=>HOLD[v],1],['t',0,360,308,'Turn',unit('°'),5]],{
 title:'Same links, other motion',hint:'Hold another link fixed.',H:334,start:{h:0,t:60},demo:u=>({h:Math.floor(u*3.99),t:snap(u*4%1*360,5)}),
 facts:({h})=>({w:WHAT[h]}),
 pic(s,W,f){const all=range(0,360,72).map(t=>invPts(s.h,t)),fl=all.flat(),lo=i=>Math.min(...fl.map(p=>p[i])),hi=i=>Math.max(...fl.map(p=>p[i])),k=Math.min((W-60)/(hi(0)-lo(0)),160/(hi(1)-lo(1)),1.3),cx=(hi(0)+lo(0))/2,cy=(hi(1)+lo(1))/2,P=p=>[W/2+(p[0]-cx)*k,114-(p[1]-cy)*k],q=invPts(s.h,s.t).map(P),L=[[0,3],[0,1],[1,2],[3,2]],fx=L[s.h];let o='';for(const i of [0,1,2,3])if(!fx.includes(i))o+=pathOf(all.map(a=>P(a[i])),MUTED,1.4,dash);
  o+=L.map(([a,b],i)=>i===s.h?line(...q[a],...q[b],INK,3):rod(q[a],q[b],i===1?WARM:i===2?MUTED:BLUE)).join('')+fx.map(i=>ground(q[i])).join('')+q.map(p=>pin(p)).join('');return o+text(W/2,220,f.w,'middle',INK)},
 talk:s=>['One arm turns, the other swings. This drives wipers and pumps.','The shortest link stands still. Now both arms turn all the way, one of them unevenly.','Again one arm turns and one swings, with other lengths.','Both arms only swing, but the short link between them turns fully.'][s.h]+' The angles between the links stay the same in all four cases.',
 goals:[['Find the version in which both arms turn.',s=>s.h===1],['Find the version in which both arms only swing.',s=>s.h===3]]});

const slideLab=kit([['r',10,55,250,'Crank',unit(' mm'),5],['t',0,360,300,'Crank angle',unit('°'),5]],{
 title:'Piston and crank',hint:'Turn the crank. Where can the piston not push it?',H:326,start:{r:30,t:20},demo:u=>({r:30,t:snap(360*u,5)}),
 facts:({r,t})=>{const l=130,s=Math.sin(t*rad),c=Math.cos(t*rad),q=Math.sqrt(l*l-r*r*s*s);return {x:r*c+q,h:2*r,e:Math.abs(s*(1+r*c/q))}},
 pic(s,W,f){const x0=64,y0=100,k=(W-118)/(185),A=[x0+s.r*k*Math.cos(s.t*rad),y0-s.r*k*Math.sin(s.t*rad)],X=x0+f.x*k,l=130*k;let o=line(x0+(130-s.r)*k-20,y0+17,x0+(130+s.r)*k+22,y0+17,INK,2)+line(x0+(130-s.r)*k-20,y0-17,x0+(130+s.r)*k+22,y0-17,INK,2)+rect(X-16,y0-15,32,30,BLUE,.4)+circle([x0,y0],s.r*k)+ground([x0,y0])+rod([x0,y0],A,WARM)+rod(A,[X,y0],MUTED)+pin([x0,y0])+pin(A)+pin([X,y0],4);const a=x0+(130-s.r)*k,b=x0+(130+s.r)*k;o+=line(a,y0+30,b,y0+30,WARM,2)+text((a+b)/2,y0+48,`stroke ${f.h} mm`,'middle',WARM);
  return o+bar(W,196,'Push that turns the crank',f.e/1.1,BLUE,num(f.e*100,0)+'%')},
 talk:(s,f)=>f.e<.05?'Dead centre: crank and rod lie in one line. Any force of the piston only presses on the bearing. A flywheel carries the crank over this point.':f.e>.97?'Here, the piston force turns the crank best. This is a bit before the crank stands upright.':'The stroke is twice the crank. The rod length changes only how evenly the piston moves.',
 goals:[['Stop the engine exactly at a dead centre.',(s,f)=>s.t>0&&f.e<.02],['Make a stroke of 80 mm.',(s,f)=>f.h===80]]});

const sector=(a,b,c,d)=>{const ts=range(-180,180,180).filter(t=>four(a,b,c,d,t));return {ts,share:ts.length/181}};
const fan=(O,r,ts)=>ts.map(t=>line(O[0],O[1],O[0]+r*Math.cos(t*rad),O[1]-r*Math.sin(t*rad),WARM,1.6)).join('').replaceAll('stroke-width','stroke-opacity=".22" stroke-width');
const pickT=(ts)=>ts.length?ts.reduce((p,t)=>Math.abs(t-65)<Math.abs(p-65)?t:p):65;
const fourLab=kit([['a',20,160,276,'Left arm',unit(' mm'),10],['b',20,160,326,'Coupler',unit(' mm'),10],['c',20,160,376,'Right arm (frame 100 mm)',unit(' mm'),10]],{
 title:'Who can turn all the way?',hint:'Change the lengths and watch the red area.',H:402,start:{a:60,b:90,c:100},demo:u=>({a:snap(mix(20,110,wave(u)),10),b:90,c:100}),
 facts:({a,b,c})=>({...grashof(a,b,c,100),k:kind(a,b,c,100)}),
 pic(s,W,f){const k=.6,x0=W/2-34,y0=112,z=sector(s.a,s.b,s.c,100);let o=show(W,y0,x0,k,s.a,s.b,s.c,100,pickT(z.ts),fan([x0,y0],s.a*k,z.ts)).o;
  return o+text(W/2,20,f.k,'middle',f.ok?BLUE:WARM)+bar(W,196,'Shortest + longest',f.sum/320,f.ok?BLUE:WARM,f.sum+' mm')+bar(W,234,'The other two',f.rest/320,INK,f.rest+' mm')},
 talk:(s,f)=>!f.close?'The longest link is longer than all the others together. You cannot even connect them.':f.sum===f.rest?'Exactly at the limit: all links can lie in one line, and there the motion can go on in two ways.':!f.ok?'The rule is broken. No link can turn fully. The red area shows how far the left arm gets.':f.k==='double crank'?'The frame is the shortest link: both arms turn fully.':f.k==='double rocker'?'The coupler is the shortest link: both arms swing, the coupler turns.':'The shortest arm turns fully, the other swings.',
 goals:[['Build a double crank.',(s,f)=>f.k==='double crank'&&f.sum<f.rest],['Build one in which no link turns fully.',(s,f)=>f.k==='triple rocker']]});

const quickLab=kit([['b',62,118,292,'Coupler',unit(' mm'),2],['t',0,360,342,'Crank',unit('°'),5]],{
 title:'Slow there, fast back',hint:'Change the coupler. Compare both times.',H:368,start:{b:90,t:60},demo:u=>({b:76,t:snap(360*u,5)}),
 facts:({b,t})=>({...back(30,b,60,90),f:four(30,b,60,90,t),w:swing(30,b,60,90)}),
 pic(s,W,f){const k=.95,x0=50,y0=122;let o=show(W,y0,x0,k,30,s.b,60,90,s.t).o;const a=W*.63,ww=W*.37-20,h=84,X=t=>a+t/360*ww,all=range(0,360,72).map(t=>[t,180-psi(four(30,s.b,60,90,t),90)]),lo=Math.min(...all.map(p=>p[1])),hi=Math.max(...all.map(p=>p[1])),Y=v=>y0-(v-lo)/(hi-lo)*h;o+=box(a,y0+4,ww,h+12)+pathOf(all.map(p=>[X(p[0]),Y(p[1])]),BLUE,2.6)+dot(X(s.t),Y(180-psi(f.f,90)),WARM)+text(a+ww,y0+22,'crank','end',MUTED)+text(a+4,y0-h-16,'rocker','start',BLUE);
  const w=W-60,m=w*(180+Math.abs(f.al))/360;return o+text(30,188,'one turn of the crank','start',MUTED)+rect(30,196,m,20,BLUE,.4)+rect(30+m,196,w-m,20,WARM,.5)+text(34,232,'slow stroke','start',BLUE)+text(W-30,232,'fast','end',WARM)+text(W-30,188,'q = '+num(f.q,2),'end',INK)},
 talk:(s,f)=>f.q<1.02?'Both strokes take the same time. This needs b² + c² = d² + r².':'Between the two limits, the crank turns by '+num(180+Math.abs(f.al),0)+'° one way and '+num(180-Math.abs(f.al),0)+'° the other way. At constant speed, angles are times.',
 goals:[['Reach a time ratio of 1.25 or more.',(s,f)=>f.q>=1.25],['Make both strokes equally long in time.',(s,f)=>f.q<1.01]]});

const muLab=kit([['d',50,104,266,'Frame',unit(' mm'),2],['t',0,360,316,'Crank',unit('°'),5]],{
 title:'How well does the push arrive?',hint:'Look for the worst position of the crank.',H:342,start:{d:100,t:70},demo:u=>({d:100,t:snap(360*u,5)}),
 facts:({d,t})=>({m:mu(25,75,55,d,t),w:muMin(25,75,55,d),f:four(25,75,55,d,t)}),
 pic(s,W,f){const k=1.45,x0=62,y0=126,z=show(W,y0,x0,k,25,75,55,s.d,s.t),B=z.P(f.f.B),u=(p)=>{const v=[p[0]-B[0],p[1]-B[1]],l=Math.hypot(...v);return [v[0]/l,v[1]/l]},a=u(z.P(f.f.A)),e=[u(z.P([s.d,0]))[1],-u(z.P([s.d,0]))[0]],F=54,sgn=(-a[0]*e[0]-a[1]*e[1])>=0?1:-1,sh=Math.sin(f.m*rad)*F;let o=z.o+arrow(B[0],B[1],B[0]-a[0]*F,B[1]-a[1]*F,INK,2)+arrow(B[0],B[1],B[0]+e[0]*sh*sgn,B[1]+e[1]*sh*sgn,WARM,3.4);
  return o+bar(W,190,'Angle μ now',f.m/90,f.m<40?WARM:BLUE,num(f.m,0)+'°')+bar(W,226,'Worst μ in one turn',f.w/90,f.w<40?WARM:INK,num(f.w,0)+'°')},
 talk:(s,f)=>f.m<40?'Most of the push (black) goes into the bearing. Only the red part turns the rocker. Friction may stop it.':'The red arrow is the part that turns the rocker: F·sin μ. The worst angle comes when crank and frame lie in one line, at 0° or 180°.',
 goals:[['Find a position with less than 35°.',(s,f)=>f.m<35],['Choose a frame so that μ never falls below 45°.',(s,f)=>f.w>=45]]});

const rangeLab=kit([['x',10,224,262,'Fourth link',unit(' mm'),2]],{
 title:'How long may the fourth link be?',hint:'The others have 50, 70 and 100 mm.',H:288,start:{x:60},demo:u=>({x:snap(mix(10,224,wave(u)),2)}),
 facts:({x})=>({...grashof(50,x,70,100),z:sector(50,x,70,100).share}),
 pic(s,W,f){const k=.78,x0=W/2-40,y0=108,z=sector(50,s.x,70,100);let o=f.close?show(W,y0,x0,k,50,s.x,70,100,pickT(z.ts),fan([x0,y0],50*k,z.ts)).o:text(W/2,90,'cannot be closed','middle',WARM);const X=v=>30+(v-0)/230*(W-60),y=192;o+=[[0,20,1],[20,80,0],[80,120,1],[120,220,0]].map(([a,b,c])=>rect(X(a),y-11,X(b)-X(a),22,c?BLUE:MUTED,c?.5:.15)).join('')+line(X(s.x),y-18,X(s.x),y+18,WARM,4)+[20,80,120,220].map(v=>text(X(v),y+28,String(v),'middle',MUTED)).join('');
  return o+text(30,y-18,f.ok?'S + L ≤ P + Q':'S + L > P + Q','start',f.ok?BLUE:WARM)},
 talk:(s,f)=>!f.close?'50 + 70 + 100 = 220 mm: a longer link cannot be closed.':s.x<=20?'x is the shortest: x + 100 ≤ 50 + 70. The short coupler turns, both arms swing.':s.x<80?'No link turns fully. 50 is the shortest or x is, but 100 is too long for the rest.':s.x<=100?'x lies in between: 50 + 100 ≤ 70 + x, so x is at least 80. The arm of 50 mm turns.':s.x<=120?'x is the longest now: 50 + x ≤ 70 + 100, so x is at most 120.':'x is too long. The arm of 50 mm only swings.',
 goals:[['Let the arm of 50 mm turn fully.',s=>s.x>=80&&s.x<=120],['Find a short link that also fulfils the rule.',s=>s.x<=20]]});

const offLab=kit([['e',0,70,284,'Offset of the slide',unit(' mm'),5],['t',0,360,334,'Crank',unit('°'),5]],{
 title:'A slide that passes beside the shaft',hint:'Move the slide line down.',H:360,start:{e:0,t:50},demo:u=>({e:50,t:snap(360*u,5)}),
 facts:({e,t})=>{const r=40,l=120,A=Math.asin(e/(l+r))*deg,B=Math.asin(e/(l-r))*deg;return {h:Math.sqrt((l+r)**2-e*e)-Math.sqrt((l-r)**2-e*e),al:B-A,q:(180+B-A)/(180-B+A)}},
 pic(s,W,f){const k=(W-90)/165,x0=56,y0=66,r=40,l=120,e=s.e,A=[r*Math.cos(s.t*rad),r*Math.sin(s.t*rad)],x=A[0]+Math.sqrt(l*l-(A[1]+e)**2),P=(p)=>[x0+p[0]*k,y0-p[1]*k],o1=Math.sqrt((l+r)**2-e*e),o2=Math.sqrt((l-r)**2-e*e),Y=y0+e*k;let o=line(P([o2,0])[0]-18,Y+11,P([o1,0])[0]+18,Y+11,INK,2)+line(x0,y0,...P([o1,-e]),MUTED,1,dash)+line(x0,y0,...P([o2,-e]),MUTED,1,dash)+rect(P([x,0])[0]-13,Y-10,26,20,BLUE,.4)+circle([x0,y0],r*k)+ground([x0,y0])+rod([x0,y0],P(A),WARM)+rod(P(A),P([x,-e]),MUTED)+pin([x0,y0])+pin(P(A))+pin(P([x,-e]),4);
  return o+bar(W,206,'Stroke',f.h/110,BLUE,num(f.h,1)+' mm')+bar(W,244,'Time ratio slow / fast',f.q/1.6,WARM,num(f.q,2))},
 talk:(s,f)=>s.e===0?'Without offset, the stroke is 2·r = 80 mm, and both ways take the same time.':'Both ends are right triangles with the height e: √((l + r)² − e²) and √((l − r)² − e²). The dashed lines do not lie in one line any more. So one stroke takes longer.',
 goals:[['Reach a stroke of more than 90 mm.',(s,f)=>f.h>90],['Get a time ratio between 1.15 and 1.25.',(s,f)=>f.q>1.15&&f.q<1.25]]});

const shaperLab=kit([['r',10,70,300,'Crank (distance 100 mm)',unit(' mm'),5],['t',0,360,350,'Crank angle',unit('°'),5]],{
 title:'The shaping machine',hint:'Turn the crank. Find where the lever turns back.',H:376,start:{r:30,t:90},demo:u=>({r:50,t:snap(360*u,5)}),
 facts:({r,t})=>{const p=Math.asin(r/100)*deg,x=r*Math.cos(t*rad),y=100+r*Math.sin(t*rad);return {p,v:Math.atan2(x,y)*deg,q:(180+2*p)/(180-2*p)}},
 pic(s,W,f){const x0=W*.28,y0=196,k=.98,L=172,C=[x0,y0-100*k],A=[x0+s.r*k*Math.cos(s.t*rad),C[1]-s.r*k*Math.sin(s.t*rad)],T=[x0+L*Math.sin(f.v*rad),y0-L*Math.cos(f.v*rad)];let o=[-1,1].map(d=>line(x0,y0,x0+d*L*Math.sin(f.p*rad),y0-L*Math.cos(f.p*rad),MUTED,1,dash)).join('')+circle(C,s.r*k)+rod([x0,y0],T,BLUE,10)+ground([x0,y0])+rod(C,A,WARM)+pin([x0,y0])+pin(C)+rect(A[0]-7,A[1]-7,14,14,WARM,.8)+pin(A,3);
  const a=W*.62,ww=W*.38-22,h=60,X=t=>a+t/360*ww,m=120,V=t=>m-shaperLab.facts({r:s.r,t}).v/45*h;o+=line(a,m,a+ww,m,INK,1.4)+line(a,m-h-6,a,m+h+6,INK,1.4)+pathOf(range(0,360,72).map(t=>[X(t),V(t)]),BLUE,2.6)+dot(X(s.t),V(s.t),WARM)+text(a+4,m-h-12,'lever','start',BLUE)+text(a+ww,m+h+20,'crank','end',MUTED);
  return o+bar(W,250,'Time ratio slow / fast',f.q/3,WARM,num(f.q,2))},
 talk:(s,f)=>f.p-Math.abs(f.v)<.6?'The lever turns back here. Crank and lever form a right angle: sin φ = r/d.':'While the pin is far from the pivot, the lever moves slowly: this is the cutting stroke. Near the pivot, the same speed turns the lever fast.',
 goals:[['Return twice as fast as you cut.',(s,f)=>Math.abs(f.q-2)<.02],['Stop where the lever turns back.',(s,f)=>f.p-Math.abs(f.v)<.6]]});

const toggleLab=kit([['b',1,45,280,'Angle to the straight line',unit('°'),1],['F',50,500,330,'Force of the hand',unit(' N'),50]],{
 title:'A small force becomes huge',hint:'Push the knee towards the straight line.',H:356,start:{b:35,F:100},demo:u=>({b:Math.round(mix(38,2,wave(u))),F:100}),
 facts:({b,F})=>({P:F/(2*Math.tan(b*rad)),k:1/(2*Math.tan(b*rad)),s:2*100*(1-Math.cos(b*rad))}),
 pic(s,W,f){const L=(W-120)/2,y0=136,x0=34,h=L*Math.sin(s.b*rad),c=L*Math.cos(s.b*rad),A=[x0,y0],B=[x0+c,y0-h],C=[x0+2*c,y0];const g=clamp(12+f.P/60,12,W-30-C[0]>14?Math.max(14,W-44-C[0]):14);let o=line(x0+10,y0+15,W-20,y0+15,INK,1.6)+rect(C[0]-4,y0-14,18,28,BLUE,.4)+ground(A)+rod(A,B)+rod(B,C)+pin(A)+pin(B)+pin(C)+arrow(B[0],B[1]-44,B[0],B[1]-8,WARM,3)+text(B[0]+10,B[1]-24>16?B[1]-24:16,s.F+' N','start',WARM)+rect(W-24,y0-24,12,39,INK,.5);
  return o+bar(W,190,'Force of the slide',Math.log10(Math.max(1,f.P/10))/3.2,BLUE,num(f.P,0)+' N')+bar(W,228,'Way that is left (links 100 mm)',f.s/60,INK,num(f.s,2)+' mm')},
 talk:(s,f)=>s.b<=5?'Nearly straight: the end hardly moves, so its force is huge. In a real press, the frame bends and sets the limit.':'Work in = work out. The knee moves much, the end only a little. So P = F/(2·tan β).',
 goals:[['Press with 2000 N or more by a hand force of 100 N.',(s,f)=>s.F<=100&&f.P>=2000],['Reach 1000 N with an angle of 10° or more.',(s,f)=>s.b>=10&&f.P>=1000]]});

const designLab=kit([['w',20,120,278,'Swing you want',unit('°'),5],['d',80,300,328,'Frame (rocker 60 mm)',unit(' mm'),10]],{
 title:'From the task to the links',hint:'Choose the swing. The other lengths follow.',H:354,start:{w:100,d:100},demo:u=>({w:snap(mix(30,100,wave(u)),5),d:150}),
 facts:({w,d})=>{const c=60,r=c*Math.sin(w/2*rad),b=Math.sqrt(d*d+r*r-c*c);return {r,b,m:muMin(r,b,c,d),ok:grashof(r,b,c,d).ok}},
 pic(s,W,f){const k=Math.min(1.1,(W-110)/s.d),y0=114,x0=(W-s.d*k)/2,D=[x0+s.d*k,y0],O=[x0,y0],lim=[1,-1].map(j=>{const L=f.b+j*f.r,g=ac((L*L+s.d*s.d-3600)/(2*L*s.d))*rad;return {B:[x0+L*k*Math.cos(g),y0-L*k*Math.sin(g)],A:[x0+j*f.r*k*Math.cos(g),y0-j*f.r*k*Math.sin(g)]}});let o=line(O[0],y0+15,D[0],y0+15,MUTED,1.4)+ground(O)+ground(D)+circle(O,f.r*k)+area([D,lim[0].B,...range(0,1,12).slice(1,-1).map(v=>{const a=Math.atan2(y0-lim[0].B[1],lim[0].B[0]-D[0]),b=Math.atan2(y0-lim[1].B[1],lim[1].B[0]-D[0]),t=mix(a,b,v);return [D[0]+60*k*Math.cos(t),y0-60*k*Math.sin(t)]}),lim[1].B],BLUE,.15);for(const {A,B} of lim)o+=rod(O,A,WARM,6)+rod(A,B,MUTED,6)+rod(D,B,BLUE,6)+pin(A,4)+pin(B,4);
  return o+pin(O)+pin(D)+text(W/2,184,`crank ${num(f.r,1)} mm, coupler ${num(f.b,1)} mm`,'middle',INK)+bar(W,222,'Worst transmission angle',f.m/90,f.m<40?WARM:BLUE,num(f.m,0)+'°')},
 talk:(s,f)=>(f.m<40?'The push arrives badly at the worst place. Take a smaller swing. A longer frame helps only a little. ':'This works: the push always arrives well. ')+'Crank r = c·sin(swing/2). Coupler from b² + c² = d² + r², so both strokes take the same time.',
 goals:[['Swing by 80° or more, and keep the worst angle at 48° or more.',(s,f)=>s.w>=80&&f.m>=48],['Build it small: frame at most 100 mm, worst angle at least 60°.',(s,f)=>s.d<=100&&f.m>=60]]});

const holdLab=kit([['k',2,4,250,'Taken freedoms',v=>v+' of 3',1],['T',0,120,300,'Warmer by',unit(' K'),10]],{
 title:'Hold it just right',hint:'Heat the steel bar. Then change the supports.',H:326,start:{k:4,T:0},demo:u=>({k:4,T:snap(120*wave(u),10)}),
 // steel: 12e-6 per K, 200 GPa, length 1 m
 facts:({k,T})=>({s:k===4?2.4*T:0,e:.012*T}),
 pic(s,W,f){const y=92,x0=44,L=W-110,sw=s.k===2?.28:0,ex=s.k===4?0:f.e*14,e=x0+L+ex,A=[x0,y],B=[x0+(L+ex)*Math.cos(sw),y+(L+ex)*Math.sin(sw)],bow=s.k===4?s.T/120*16:0;let o=`<path d="M${n(A[0])} ${n(A[1])}Q${n((A[0]+B[0])/2)} ${n((A[1]+B[1])/2-2*bow)} ${n(B[0])} ${n(B[1])}" stroke="${WARM}" stroke-width="18" fill="none" stroke-linecap="round" stroke-opacity="${n(.3+.6*s.T/120)}"/>`+ground([x0,y+6])+pin([x0,y]);if(s.k===3)o+=`<circle cx="${n(e-6)}" cy="${y+17}" r="8" fill="none" stroke="${INK}" stroke-width="2"/>`+line(e-30,y+26,e+16,y+26,INK,2);if(s.k===4)o+=ground([B[0],y+6])+pin(B);if(s.k===3&&s.T)o+=arrow(e-26,y-24,e+8,y-24,BLUE,2.4);
  return o+text(W/2,24,['falls down','held, and free to grow','held twice along the bar'][s.k-2],'middle',s.k===3?BLUE:WARM)+bar(W,196,'Stress in the bar',f.s/300,WARM,num(f.s,0)+' N/mm²')},
 talk:s=>['One pin takes two freedoms. The bar can still turn: too few supports.','Pin and roller take exactly three. The bar grows by '+num(1.2*s.T/100,2)+' mm and stays without stress.','Two pins take four freedoms. The bar cannot grow, so heat turns into stress: E·α·ΔT = 2.4 N/mm² for each kelvin.'][s.k-2],
 goals:[['Heat the bar by 100 K or more, held and without stress.',s=>s.k===3&&s.T>=100],['Reach a stress of 235 N/mm², where steel yields.',(s,f)=>f.s>=235]]});

const TIP=[100,80],armLab=kit([['p',0,120,286,'First motor',unit('°'),2],['q',-130,130,336,'Second motor',unit('°'),2]],{
 title:'Two ways to the same point',hint:'Bring the hand to the red ring.',H:362,start:{p:90,q:0},demo:u=>({p:snap(mix(20,90,wave(u)),2),q:snap(mix(100,-60,wave(u)),2)}),
 facts:({p,q})=>{const a=p*rad,b=(p+q)*rad,x=100*Math.cos(a)+70*Math.cos(b),y=100*Math.sin(a)+70*Math.sin(b);return {x,y,d:Math.hypot(x-TIP[0],y-TIP[1]),r:Math.hypot(x,y),e:(Math.hypot(x,y)+70)*rad*.1}},
 pic(s,W,f){const k=1.02,x0=W*.3,y0=200,P=p=>[x0+p[0]*k,y0-p[1]*k],O=P([0,0]),E=P([100*Math.cos(s.p*rad),100*Math.sin(s.p*rad)]),H=P([f.x,f.y]),T=P(TIP);let o=line(20,y0+15,W-20,y0+15,INK,1.6)+pathOf(range(0,120,40).map(t=>P([170*Math.cos(t*rad),170*Math.sin(t*rad)])),MUTED,1,dash)+`<circle cx="${n(T[0])}" cy="${n(T[1])}" r="11" fill="none" stroke="${WARM}" stroke-width="3"/>`+ground(O)+rod(O,E,BLUE,11)+rod(E,H,MUTED,9)+pin(O,6)+pin(E)+dot(H[0],H[1],f.d<8?WARM:INK,5);
  return o+bar(W,244,'Hand to ring',f.d/200,f.d<8?BLUE:INK,num(f.d,0)+' mm')},
 talk:(s,f)=>f.d<8?`Reached, with the elbow ${s.q<0?'up':'down'}. There is a second way to the same point. An error of 0.1° in each motor moves the hand by up to ${num(f.e,2)} mm: errors in a row add up.`:'Two motors, two freedoms: enough for a place in the plane. For the direction of the hand, you need a third motor.',
 goals:[['Reach the ring with the elbow up.',(s,f)=>f.d<8&&s.q<0],['Reach it with the elbow down.',(s,f)=>f.d<8&&s.q>0]]});

export const linkLabs={'link-count':countLab,'link-wiper':wiperLab,'link-invert':invertLab,'link-slide':slideLab,'link-four':fourLab,'link-quick':quickLab,'link-mu':muLab,'link-range':rangeLab,'link-offset':offLab,'link-shaper':shaperLab,'link-toggle':toggleLab,'link-design':designLab,'link-hold':holdLab,'link-arm':armLab};
