// Figures for mechanisms and machines: four-bar, piston, gears, planetary gear, cam, unbalanced wheel and a shaking mass.
// Each one has a still drawing, a moving scene and a way to answer on the figure. Angles are in degrees, counted against the clock from the right.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),list=t=>String(t??'').split(' / ').filter(Boolean),nums=t=>String(t).split(' ').map(num),lerp=(a,b,u)=>a+(b-a)*u;
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(3))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"/>`,ring=(x,y,r,c=INK,w=2,extra='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const pin=(x,y)=>`<circle cx="${n(x)}" cy="${n(y)}" r="5" fill="var(--panel)" stroke="${INK}" stroke-width="2.5"/>`;
const ground=(x,y)=>line(x-14,y+16,x+14,y+16)+line(x,y,x-9,y+16)+line(x,y,x+9,y+16)+[-10,-3,4].map(i=>line(x+i+6,y+16,x+i,y+23,INK,1.3)).join('');
const turnOf=(cx,cy)=>(x,y)=>((Math.atan2(cy-y,x-cx)/rad)%360+360)%360;
// ---- Four-bar: a crank, b coupler, c rocker, d frame, t angle of the crank. Null where the links cannot close.
export function barPlan({a,b,c,d,t}){
 [a,b,c,d,t]=[a,b,c,d,t].map(num);const P=[a*Math.cos(t*rad),a*Math.sin(t*rad)],s=Math.hypot(P[0]-d,P[1]);if(s>b+c+1e-9||s<Math.abs(b-c)-1e-9)return null;
 const m=(b*b-c*c+s*s)/(2*s),h=Math.sqrt(Math.max(0,b*b-m*m)),e=[(d-P[0])/s,-P[1]/s],Q=[P[0]+m*e[0]-h*e[1],P[1]+m*e[1]+h*e[0]],mu=Math.acos(Math.max(-1,Math.min(1,(b*b+c*c-s*s)/(2*b*c))))/rad;
 return {P,Q,s,angle:mu,mu:Math.min(mu,180-mu),rocker:Math.atan2(Q[1],Q[0]-d)/rad,ratio:a*Math.sin(Math.atan2(Q[1]-P[1],Q[0]-P[0])-t*rad)/(c*Math.sin(Math.atan2(Q[1]-P[1],Q[0]-P[0])-Math.atan2(Q[1],Q[0]-d)))};
}
function bar4(a){
 const [A,B,C,D]=[a.a,a.b,a.c,a.d].map(num),k=Math.min(312/(A+D+C),66/A,112/C),x0=24+A*k+(312-(A+D+C)*k)/2,y0=136,S=([x,y])=>[x0+x*k,y0-y*k],p=barPlan(a);let o=ring(x0,y0,A*k,MUTED,1.3,dash);
 void a.show;if(!p)return {svg:o,size:[360,250],label:'A four-bar that cannot close',S};
 const P=S(p.P),Q=S(p.Q),M=S([D,0]),mid=(u,v,dx,dy,t)=>text((u[0]+v[0])/2+dx,(u[1]+v[1])/2+dy,t),lab=(t,v)=>a.names==='none'?undefined:t+' '+v;
 o+=ground(x0,y0)+ground(...M)+line(x0,y0,...P,WARM,6)+line(...P,...Q,INK,6)+line(...Q,...M,BLUE,6);
 if(a.show==='centre'){const [u,v]=p.P,w=[p.Q[0]-D,p.Q[1]],q=u*w[1]-v*w[0];if(Math.abs(q)>1e-6){const m=D*w[1]/q,I=S([u*m,v*m]);o+=line(...P,...I,MUTED,1.3,dash)+line(...Q,...I,MUTED,1.3,dash)+dot(...I,WARM,6)+text(I[0]+10,I[1]-8,'I','start',WARM)}}
 if(a.show==='mu'){const f=(q,r)=>{const l=Math.hypot(q[0]-Q[0],q[1]-Q[1]);return [Q[0]+(q[0]-Q[0])/l*r,Q[1]+(q[1]-Q[1])/l*r]},u=f(P,26),v=f(M,26);o+=pathOf([u,[(u[0]+v[0])/2+((u[0]+v[0])/2-Q[0])*.35,(u[1]+v[1])/2+((u[1]+v[1])/2-Q[1])*.35],v],WARM,2.5)+text(Q[0],Q[1]-14,'μ','middle',WARM)}
 o+=pin(x0,y0)+pin(...P)+pin(...Q)+pin(...M);
 return {svg:o+text(180,214,`crank ${say(A)} · coupler ${say(B)}`)+text(180,234,`rocker ${say(C)} · frame ${say(D)}`),size:[360,244],label:'A four-bar: a crank, a coupler, a rocker and the frame between two fixed pins',S,C:[x0,y0]};
}
const barTurns=a=>{for(let t=0;t<360;t+=2)if(!barPlan({...a,t}))return false;return true};
const barRange=a=>{let g=0;const t0=num(a.t);while(g<180&&barPlan({...a,t:t0+g})&&barPlan({...a,t:t0-g}))g++;return Math.max(0,g-1)};
const barScene=a=>{const still=bar4(a),full=barTurns(a),g=full?0:barRange(a),at=u=>num(a.t)+(full?360*u:g*Math.sin(2*Math.PI*u)),pic=u=>bar4({...a,t:at(u)}).svg,trace=[];
 for(let i=0;i<=60;i++){const p=barPlan({...a,t:at(i/60)});if(p)trace.push(still.S(p.Q))}
 return {size:still.size,label:still.label,follow:'Turn the crank',load:pic,steps:[{say:full?'The crank turns fully, and the rocker swings between two limits.':'No full turn: the crank stops where coupler and rocker lie in one line.',draw:u=>pathOf(trace,WARM,1.5,dash)+pic(u)},{say:'The transmission angle μ lies between coupler and rocker. Near 90°, the push moves the rocker best.',draw:()=>pathOf(trace,WARM,1.5,dash)+bar4({...a,show:a.show??'mu'}).svg}]}};
// ---- Piston, rod and crank. t: angle of the crank from the outer dead centre; e: offset of the line of the piston below the crank.
export function pistonPlan({r,l,e=0,t}){[r,l,e,t]=[r,l,e,t].map(num);const y=r*Math.sin(t*rad),f=(y+e)/l,q=Math.sqrt(1-f*f);return {P:[r*Math.cos(t*rad),y],x:r*Math.cos(t*rad)+l*q,v:-r*Math.sin(t*rad)-(y+e)*r*Math.cos(t*rad)/(l*q)}}
function piston(a){
 const r=num(a.r),l=num(a.l),e=num(a.e??0),k=Math.min(286/(2*r+l),78/(r+e/2)),x0=30+r*k,y0=100,p=pistonPlan(a),P=[x0+p.P[0]*k,y0-p.P[1]*k],Q=[x0+p.x*k,y0+e*k];
 let o=ring(x0,y0,r*k,MUTED,1.3,dash)+line(x0+(l-r)*k-8,Q[1]+17,x0+(l+r)*k+24,Q[1]+17)+line(x0+(l-r)*k-8,Q[1]-17,x0+(l+r)*k+24,Q[1]-17);
 o+=box(Q[0]-17,Q[1]-15,34,30)+line(x0,y0,...P,WARM,6)+line(...P,...Q,INK,5)+pin(x0,y0)+pin(...P)+pin(...Q);
 if(a.show==='v'&&Math.abs(p.v)>.02*r){const w=p.v/r*46;o+=arrow(Q[0],Q[1]-30,Q[0]+w,Q[1]-30,WARM,4)}
 return {svg:o+text(180,204,`crank ${say(r)} mm · rod ${say(l)} mm`+(e?` · offset ${say(e)} mm`:'')),size:[360,216],label:'A crank that moves a piston through a rod',C:[x0,y0]};
}
const pistonScene=a=>{const s=piston(a),pic=(u,show='v')=>piston({...a,t:num(a.t)+360*u,show}).svg;return {size:s.size,label:s.label,follow:'Turn the crank',load:pic,steps:[{say:'The arrow shows the velocity. At both ends of the stroke it is zero.',draw:u=>pic(u)},{say:'It is largest a little before the crank stands at 90°, where crank and rod form nearly a right angle.',draw:()=>piston({...a,show:'v'}).svg}]}};
// ---- Gears side by side. z: 'teeth teeth …'; turn: angle of the first one.
const wheel=(x,y,r,z,phase,c,fill=true,h=1)=>{const m=2*r/z,pts=[];for(let i=0;i<z;i++)for(const [s,q] of [[-.27,-1.1],[-.13,.95],[.13,.95],[.27,-1.1]]){const b=phase+(i+s)*2*Math.PI/z,R=r+h*q*m;pts.push([x+R*Math.cos(b),y-R*Math.sin(b)])}return `<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${fill?.2:0}" stroke="${c}" stroke-width="1.8"/>`};
function gears(a){
 const Z=nums(a.z),all=num(a.max??Z.reduce((s,z)=>s+z,0)),k=Math.min(316/(all+4),96/(Math.max(...Z,num(a.max??0)-Z[0])/2+2)),y=112;let o='',x=22+(Z[0]/2+2)*k,p=num(a.turn??0)*rad;const at=[];
 Z.forEach((z,i)=>{if(i){x+=(Z[i-1]+z)/2*k;p=Math.PI+Math.PI/z-p*Z[i-1]/z}const r=z/2*k,c=i%2?BLUE:WARM;at.push([x,r]);o+=wheel(x,y,r,z,p,c)+line(x,y,x+r*.72*Math.cos(p),y-r*.72*Math.sin(p),c,3)+dot(x,y)+(a.ask&&i===Z.length-1?'':text(x,232,z))});
 return {svg:o,size:[360,240],label:'Gears that run together, with their numbers of teeth',at,k,y};
}
const gearScene=a=>{const s=gears(a),Z=nums(a.z),slow=Math.max(1,Z.at(-1)/Z[0]);return {size:s.size,label:s.label,follow:'Turn the first gear',load:u=>gears({...a,turn:-360*slow*u}).svg,steps:[{say:`Each tooth pushes one tooth. While the last gear turns once, the first one turns ${say(Z.at(-1)/Z[0])} times.`,draw:u=>gears({...a,turn:-360*slow*u}).svg},{say:Z.length>2?'The gears between only change the direction. The ratio depends on the first and the last one.':'Neighbours turn in opposite directions. The larger one is slower, with more torque.',draw:()=>s.svg}]}};
// ---- Planetary gear: teeth of sun and ring; fix: ring, sun or carrier. u: turns of the driving part (sun, or ring if the sun is fixed).
export const planetPlan=({sun,ring:R,fix='ring'})=>{const s=num(sun),r=num(R);return fix==='ring'?{sun:1,ring:0,arm:s/(s+r)}:fix==='sun'?{sun:0,ring:1,arm:r/(s+r)}:{sun:1,ring:-s/r,arm:0}};
function planet(a,u=0){
 const s=num(a.sun),r=num(a.ring),p=(r-s)/2,k=96/(r/2+3),x=180,y=112,w=planetPlan(a),fs=2*Math.PI*w.sun*u,g=2*Math.PI*w.arm*u;let o='';const phase=(G)=>G+Math.PI+Math.PI/p-(fs-G)*s/p,G0=g,fr=G0+(phase(G0)-G0)*p/r+Math.PI/r;
 o+=wheel(x,y,r/2*k,r,fr,INK,false,-1)+ring(x,y,(r/2+3)*k,INK,3)+dot(x+(r/2+1.7)*k*Math.cos(2*Math.PI*w.ring*u+Math.PI/2),y-(r/2+1.7)*k*Math.sin(2*Math.PI*w.ring*u+Math.PI/2),INK,4.5);
 const three=(s+r)%3===0?3:2;for(let i=0;i<three;i++){const G=g+i*2*Math.PI/three,R=(s+p)/2*k,X=x+R*Math.cos(G),Y=y-R*Math.sin(G);o+=wheel(X,Y,p/2*k,p,phase(G),BLUE)+line(x,y,X,Y,BLUE,5)+dot(X,Y,BLUE,5)}
 o+=wheel(x,y,s/2*k,s,fs,WARM)+line(x,y,x+s/2*k*.8*Math.cos(fs),y-s/2*k*.8*Math.sin(fs),WARM,4)+dot(x,y);
 return {svg:o+text(180,232,`sun ${s} · ring ${r} · ${a.fix??'ring'} fixed`),size:[360,242],label:'A planetary gear: the sun in the middle, planets on a carrier and the ring outside'};
}
const planetScene=a=>{const s=planet(a),w=planetPlan(a),slow=Math.min(4,1/Math.max(Math.abs(w.arm),a.fix==='carrier'?Math.abs(w.ring):.01));return {size:s.size,label:s.label,follow:'Turn the gear',load:u=>planet(a,slow*u).svg,steps:[{say:{ring:'The sun drives. The planets roll along the fixed ring and take the carrier with them.',sun:'The ring drives. The planets roll around the fixed sun and take the carrier with them.',carrier:'The planets only turn on the spot. So the ring runs against the sun.'}[a.fix??'ring'],draw:u=>planet(a,slow*u).svg},{say:a.fix==='carrier'?`For one turn of the sun, the ring makes ${say(w.ring)} turns.`:`For one turn of the ${a.fix==='sun'?'ring':'sun'}, the carrier makes ${say(w.arm)} turns.`,draw:u=>planet(a,Math.min(1,u*1.2)).svg}]}};
// ---- Cam with a roller. rise, top, back: angles; h: stroke; r0: base radius; law: steady, parabola, harmonic or cycloid; t: angle that has passed.
const LAW={steady:u=>[u,1,0],parabola:u=>u<.5?[2*u*u,4*u,4]:[1-2*(1-u)**2,4*(1-u),-4],harmonic:u=>[(1-Math.cos(Math.PI*u))/2,Math.PI/2*Math.sin(Math.PI*u),Math.PI**2/2*Math.cos(Math.PI*u)],cycloid:u=>[u-Math.sin(2*Math.PI*u)/(2*Math.PI),1-Math.cos(2*Math.PI*u),2*Math.PI*Math.sin(2*Math.PI*u)]};
export function camAt(a,t){const f=LAW[a.law??'cycloid'],h=num(a.h),[r,d,b]=[a.rise,a.top??0,a.back].map(num);t=((t%360)+360)%360;
 if(t<r){const [s,v,w]=f(t/r);return {s:h*s,v:h*v/(r*rad),w:h*w/(r*rad)**2}}if(t<r+d)return {s:h,v:0,w:0};if(t<r+d+b){const [s,v,w]=f((t-r-d)/b);return {s:h*(1-s),v:-h*v/(b*rad),w:-h*w/(b*rad)**2}}return {s:0,v:0,w:0}}
function cam(a){
 const h=num(a.h),r0=num(a.r0),t=num(a.t??0),k=68/(r0+h),x=100,y=150,P=[];for(let i=0;i<360;i+=3){const q=(90-i+t)*rad,R=(r0+camAt(a,i).s)*k;P.push([x+R*Math.cos(q),y-R*Math.sin(q)])}
 const s=camAt(a,t).s,top=y-(r0+s)*k,X=d=>214+d/360*128,Y=v=>184-v/h*96;let o=`<path d="M${P.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${BLUE}" fill-opacity=".18" stroke="${INK}" stroke-width="2.5"/>`+ring(x,y,r0*k,MUTED,1.3,dash)+dot(x,y);
 o+=`<circle cx="${x}" cy="${n(top-7)}" r="7" fill="var(--panel)" stroke="${WARM}" stroke-width="3"/>`+line(x,top-14,x,8,WARM,6)+line(x-9,22,x-9,42,INK,3)+line(x+9,22,x+9,42,INK,3);
 o+=line(214,184,350,184)+line(214,184,214,74)+pathOf(Array.from({length:121},(_,i)=>[X(i*3),Y(camAt(a,i*3).s)]),BLUE,3)+text(214,64,'lift','start')+text(350,216,'angle of the cam','end');
 for(const d of [0,180,360])o+=line(X(d),184,X(d),189)+text(X(d),202,d);
 return {svg:o+(a.t===undefined?'':line(X(t),184,X(t),Y(s),WARM,1.5,dash)+dot(X(t),Y(s),WARM,6)),size:[372,236],label:'A cam that lifts a roller, and the lift over the angle',X,C:[x,y]};
}
const camScene=a=>{const s=cam(a);return {size:s.size,label:s.label,follow:'Turn the cam',load:u=>cam({...a,t:360*u}).svg,steps:[{say:'The cam turns below the roller. The point on the curve shows the lift at this moment.',draw:u=>cam({...a,t:360*u}).svg},{say:'The slope of the curve is the speed, its bend is the acceleration.',draw:()=>s.svg}]}};
// ---- Unbalanced wheel. parts: 'size angle / …' as m·r; fix: angle of the balancing weight, if there is one.
export const rotorPlan=({parts})=>{const L=list(parts).map(p=>nums(p)),S=L.reduce(([x,y],[m,t])=>[x+m*Math.cos(t*rad),y+m*Math.sin(t*rad)],[0,0]);return {L,S,size:Math.hypot(...S),angle:((Math.atan2(-S[1],-S[0])/rad)%360+360)%360}};
function rotor(a){
 const {L,S,size}=rotorPlan(a),big=Math.max(...L.map(l=>l[0]),size),x=100,y=112,spin=num(a.turn??0),at=(R,t)=>[x+R*Math.cos((t+spin)*rad),y-R*Math.sin((t+spin)*rad)];
 let o=ring(x,y,84,INK,3)+dot(x,y);for(const [m,t] of L){const p=at(62,t),q=at(84+12,t);o+=line(x,y,...p,MUTED,1.3,dash)+dot(...p,WARM,5+7*m/big);if(!spin)o+=text(...at(38,t).map((v,i)=>v+(i?5-12*Math.cos(t*rad):12*Math.abs(Math.sin(t*rad)))),say(m))}
 if(a.fix!==undefined){const p=at(84,num(a.fix));o+=`<rect x="${n(p[0]-9)}" y="${n(p[1]-9)}" width="18" height="18" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>`}
 if(a.poly!=='none'){let P=[0,0];const pts=[[0,0]];for(const [m,t] of L){P=[P[0]+m*Math.cos(t*rad),P[1]+m*Math.sin(t*rad)];pts.push(P)}const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),w=Math.max(...X)-Math.min(...X),h=Math.max(...Y)-Math.min(...Y),k=Math.min(120/(w||1),130/(h||1)),f=([u,v])=>[284+(u-(Math.max(...X)+Math.min(...X))/2)*k,y-(v-(Math.max(...Y)+Math.min(...Y))/2)*k];
  pts.slice(1).forEach((p,i)=>{o+=arrow(...f(pts[i]),...f(p),WARM,3)});if(size>big*.01&&a.close)o+=arrow(...f(pts.at(-1)),...f([0,0]),BLUE,3.5);o+=text(284,214,'m·r, one after the other')}
 return {svg:o,size:[372,226],label:'A wheel with weights at some angles, and their m·r as arrows in a row',C:[x,y]};
}
const rotorScene=a=>{const p=rotorPlan(a),full={...a,fix:p.angle,close:1},s=rotor(full);return {size:s.size,label:s.label,follow:'Let the wheel turn',load:u=>rotor({...a,turn:360*u}).svg,steps:[{say:'Each weight pulls outwards with m·r·ω². Put the arrows one after the other.',draw:u=>rotor({...a,turn:360*u||.01}).svg},{say:`The blue arrow closes the row: m·r = ${say(p.size)} at ${say(p.angle)}°. There the balancing weight belongs.`,draw:()=>s.svg}]}};
// ---- A mass on a spring that a force shakes. r: frequency ratio, z: damping ratio; kind: force (size of the motion) or floor (force that reaches the floor).
export const shakeAt=(r,z,kind='force')=>Math.sqrt(kind==='floor'?1+(2*z*r)**2:1)/Math.hypot(1-r*r,2*z*r);
function shake(a,v){
 const r=num(a.r),z=num(a.z),kind=a.kind??'force',X=q=>182+q/3*160,top=num(a.max??4),Y=q=>178-Math.min(q,top)/top*138,M=shakeAt(r,z,kind),up=v===undefined?0:v*Math.min(1,M/2.5)*30,y=84-up;
 let o=line(24,184,142,184)+[30,52,74,96,118].map(x=>line(x+10,184,x,194,INK,1.3)).join('')+box(44,y-26,78,44),c=[[70,y+18]];for(let i=1;i<9;i++)c.push([70+(i%2?9:-9),y+18+(184-y-18)*i/9.0]);c.push([70,184]);o+=pathOf(c,INK,2.5)+line(100,y+18,100,(y+202)/2-6)+box(92,(y+202)/2-6,16,14)+line(100,(y+202)/2+8,100,184);
 o+=line(182,178,350,178)+line(182,178,182,34)+text(182,24,kind==='floor'?'force on the floor':'size of the motion','start')+text(350,212,'r = ω/ωₙ','end');for(const q of [1,2,3])o+=line(X(q),178,X(q),183)+text(X(q),196,q);for(const q of [1,2,3,4])if(q<=top)o+=text(176,Y(q)+5,q,'end');
 if(!a.ask)o+=pathOf(Array.from({length:151},(_,i)=>[X(i/50),Y(shakeAt(Math.max(.001,i/50),z,kind))]),BLUE,3);
 return {svg:o+(a.ask?'':line(X(r),178,X(r),Y(M),WARM,1.5,dash)+dot(X(r),Y(M),WARM,6)),size:[366,222],label:'A machine on a spring and a damper, and the size of its motion against the frequency ratio',X,Y};
}
const shakeScene=a=>{const s=shake(a),r=num(a.r),lag=Math.atan2(2*num(a.z)*r,1-r*r),turns=Math.max(1,Math.round(r*3)),wave=u=>Math.sin(2*Math.PI*turns*u-lag),push=u=>{const f=Math.sin(2*Math.PI*turns*u);return Math.abs(f)<.08?'':arrow(30,84,30,84-34*f,WARM,4)};return {size:s.size,label:s.label,follow:'Shake the machine',load:u=>shake(a,wave(u)).svg+push(u),steps:[{say:r<.8?'The force acts slowly. The machine follows it, nearly as if at rest.':r>1.3?'The force changes too fast. The heavy machine hardly moves, and it moves against the force.':'The force pushes in time with the machine. Each push adds to the swing.',draw:u=>shake(a,wave(u)).svg+push(u)},{say:'The point on the curve shows the size at this frequency ratio.',draw:()=>s.svg}]}};
export const mechDraws={bar4,piston,gears,planet:a=>planet(a),cam,rotor,shake:a=>shake(a)};
export const mechScenes={bar4:barScene,piston:pistonScene,gears:gearScene,planet:planetScene,cam:camScene,rotor:rotorScene,shake:shakeScene};
// Answers on these figures: turn a crank, a cam or a weight (pose), choose a number of teeth, choose a frequency ratio.
export function mechAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='pose'){
  if(draw==='rotor'){const s=rotor({...args,fix:v});return {...s,at:turnOf(...s.C)}}
  if(draw==='cam'){const s=cam({...args,t:v});return {...s,at:x=>(x-214)/128*360}}
  const s=(draw==='piston'?piston:bar4)({...args,t:v}),R=draw==='piston'?pistonPlan({...args,t:v}).P:barPlan({...args,t:v})?.P;void R;return {...s,at:turnOf(...s.C)};
 }
 if(act.kind==='teeth'){const z=nums(args.z),s=gears({...args,z:[...z.slice(0,-1),v].join(' '),max:z.slice(0,-1).reduce((p,q)=>p+q,0)+act.max}),[x,r]=s.at.at(-1);return {...s,svg:s.svg+dot(x+r,s.y,INK,9),at:X=>(X-(x-r))/s.k}}
 if(act.kind==='tune'){const s=shake({...args,r:v});return {...s,svg:s.svg+dot(s.X(v),178,INK,9),at:x=>(x-182)/160*3}}
 return null;
}
export const mechNames={pose:'Angle',teeth:'Number of teeth',tune:'Frequency ratio r'};
