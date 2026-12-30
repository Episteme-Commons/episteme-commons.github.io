// Figures for motion: a throw, two carts that meet, a weight over a pulley, a turning person with weights, a track with a loop, and a standing wave.
// Each one has a still drawing, a moving scene and a way to answer on the figure. Units are m, kg and s.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),lerp=(a,b,u)=>a+(b-a)*u,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(3))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"/>`,ring=(x,y,r,c=INK,w=2,extra='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const floor=(x1,x2,y)=>line(x1,y,x2,y)+Array.from({length:Math.floor((x2-x1)/16)},(_,i)=>line(x1+i*16+10,y,x1+i*16+3,y+8,INK,1.2)).join('');
// ---- A throw. v: speed, angle: degrees above the ground, h: start height, goal: distance of a flag.
export function throwPlan({v,angle,h=0,g=9.81}){[v,angle,h,g]=[v,angle,h,g].map(num);const x=v*Math.cos(angle*rad),y=v*Math.sin(angle*rad),T=(y+Math.sqrt(y*y+2*g*h))/g;return {T,R:x*T,H:h+y*y/(2*g),at:t=>[x*t,h+y*t-g*t*t/2],vel:t=>[x,y-g*t]}}
function toss(a,u){
 const v=num(a.v),h=num(a.h??0),g=num(a.g??9.81),p=throwPlan(a),goal=a.goal===undefined?0:num(a.goal),k=Math.min(296/Math.max(v/g*Math.sqrt(v*v+2*g*h),goal),150/(h+v*v/(2*g))),S=([x,y])=>[34+x*k,190-y*k],s=S([0,h]);
 let o=floor(16,350,190);if(h)o+=box(16,s[1],18,190-s[1])+both(8,s[1],8,190)+text(42,(s[1]+200)/2,say(h)+' m','start');
 if(goal){const [x]=S([goal,0]);o+=line(x,190,x,164,INK,2.5)+`<path d="M${n(x)} 164l16 6l-16 6Z" fill="${WARM}"/>`+text(x,212,say(goal)+' m')}
 if(u!==undefined){const t=p.T*u,q=S(p.at(t)),w=p.vel(t),c=34/v;o+=pathOf(Array.from({length:41},(_,i)=>S(p.at(t*i/40))),BLUE,2.5)+arrow(...q,q[0]+w[0]*c,q[1],MUTED,2)+(Math.abs(w[1])*c>9?arrow(...q,q[0],q[1]-w[1]*c,WARM,2.5):'')+dot(...q,INK,7)}
 else o+=(a.path?pathOf(Array.from({length:41},(_,i)=>S(p.at(p.T*i/40))),BLUE,2.5):'')+arrow(...s,s[0]+46*Math.cos(num(a.angle)*rad),s[1]-46*Math.sin(num(a.angle)*rad),WARM,4)+dot(...s,INK,7);
 return {svg:o,size:[366,222],label:`A ball thrown with ${say(v)} m/s from ${h?say(h)+' m above':''} the ground`,S,s};
}
const tossScene=a=>{const s=toss(a),p=throwPlan(a);return {size:s.size,label:s.label,follow:'Throw the ball',load:u=>toss(a,u).svg,steps:[{say:'The arrow to the right stays the same. The arrow up shrinks, then turns down.',draw:u=>toss(a,u).svg},{say:`It flies for ${say(p.T)} s, rises to ${say(p.H)} m and lands after ${say(p.R)} m.`,draw:()=>toss(a,1).svg}]}};
// ---- Two carts on a line. m1, v1, m2, v2, e: 1 elastic, 0 they stick.
export function crashPlan({m1,v1,m2,v2,e=0}){[m1,v1,m2,v2,e]=[m1,v1,m2,v2,e].map(num);const c=(m1*v1+m2*v2)/(m1+m2);return {c,w1:c-e*(v1-v2)*m2/(m1+m2),w2:c+e*(v1-v2)*m1/(m1+m2),lost:m1*m2/(m1+m2)*(v1-v2)**2*(1-e*e)/2}}
function crash(a,u){
 const p=crashPlan(a),m=[num(a.m1),num(a.m2)],v=[num(a.v1),num(a.v2)],w=m.map(x=>30+26*Math.cbrt(x/Math.max(...m))),top=Math.max(...v.map(Math.abs),Math.abs(p.w1),Math.abs(p.w2)),hide=[a.ask,a.who].some(Boolean),t=u===undefined?-1:hide?.98*u-1:2*u-1,f=(t<0?v:[p.w1,p.w2]),k=80/top,y=124,X=[180-w[0]+f[0]*k*t,180+f[1]*k*t];let o=floor(8,352,y+10);
 X.forEach((x,i)=>{const c=i?BLUE:WARM;o+=`<rect x="${n(x)}" y="${n(y-w[i]*.7)}" width="${n(w[i])}" height="${n(w[i]*.7)}" fill="${c}" fill-opacity=".25" stroke="${INK}" stroke-width="2"/>`+dot(x+9,y+4)+dot(x+w[i]-9,y+4)+text(x+w[i]/2,y-w[i]*.35+5,say(m[i])+' kg');const l=f[i]*46/top,yy=y-w[i]*.7-16-i*4,q=x+w[i]/2;if(Math.abs(l)>9)o+=arrow(q-l/2,yy,q+l/2,yy,c,3.5)});
 if(!a.ask||t<0)o+=text(20,30,(t<0?'before: ':'after: ')+f.map(z=>say(z)+' m/s').join(' and '),'start');
 return {svg:o,size:[360,176],label:'Two carts on a line that meet, with their masses and velocities',top,y};
}
const crashScene=a=>{const s=crash(a),p=crashPlan(a);return {size:s.size,label:s.label,follow:'Let them meet',load:u=>crash(a,u).svg,steps:[{say:'The forces between both are equal and opposite. So the sum of all m·v stays the same.',draw:u=>crash(a,u).svg},{say:`After it: ${say(p.w1)} and ${say(p.w2)} m/s. ${p.lost>1e-6?say(p.lost)+' J turn into heat.':'No kinetic energy is lost.'}`,draw:()=>crash(a,.85).svg}]}};
// ---- A hanging weight m1 pulls m2 over a pulley. angle: slope of m2 (90: both hang), mu: friction.
export function pullPlan({m1,m2,angle=0,mu=0,g=9.81}){[m1,m2,angle,mu,g]=[m1,m2,angle,mu,g].map(num);const N=angle===90?0:m2*g*Math.cos(angle*rad),D=m1*g-m2*g*Math.sin(angle*rad),f=clamp(D,-mu*N,mu*N),acc=(D-f)/(m1+m2);return {a:acc,N,f,S:m1*(g-acc)}}
function pull(a,u=0){
 const p=pullPlan(a),A=num(a.angle??0),go=(p.a>0?1:p.a<0?-1:0)*u*u*(A===90?40:36),m=[num(a.m1),num(a.m2)],big=num(a.max??Math.max(...m)),H=x=>18+44*x/big;let o='',s={};
 const load=(x,y,q,c,t)=>`<rect x="${n(x-19)}" y="${n(y)}" width="38" height="${n(H(q))}" fill="${c}" fill-opacity=".25" stroke="${INK}" stroke-width="2"/>`+text(x,y+H(q)/2+5,t);
 const name=q=>say(q)+' kg';
 if(A===90){const y=96;o=line(180,14,180,40)+line(150,14,210,14)+line(150,44,150,y-go)+line(210,44,210,y+go)+ring(180,44,30,INK,3)+dot(180,44)+load(150,y-go,m[1],BLUE,'')+load(210,y+go,m[0],WARM,'')+text(122,y-go+H(m[1])/2+5,name(m[1]),'end')+(a.ask?'':text(238,y+go+H(m[0])/2+5,name(m[0]),'start'));s={x:210,y}}
 else{const c=Math.cos(A*rad),q=Math.sin(A*rad),T=[270,A?Math.max(44,196-230*Math.tan(A*rad)):76],B=[T[0]-(A?(196-T[1])/Math.tan(A*rad):230),A?196:76],P=[T[0]+18*c-4*q,T[1]-18*q-4*c],d=108-go,C=[T[0]-d*c,T[1]+d*q],y=P[1]+36+go;
  o=`<path d="M${n(B[0])} ${n(B[1])}L${n(T[0])} ${n(T[1])}L${n(T[0])} 204L${n(B[0])} 204Z" fill="${BLUE}" fill-opacity=".08" stroke="${INK}" stroke-width="2"/>`+line(...T,...P,INK,3);
  o+=`<g transform="translate(${n(C[0])} ${n(C[1])}) rotate(${n(-A)})"><rect x="-23" y="-36" width="46" height="36" fill="${BLUE}" fill-opacity=".25" stroke="${INK}" stroke-width="2"/></g>`+text(C[0]-18*q,C[1]-18*c+5,name(m[1]));
  const e=[C[0]+23*c-18*q,C[1]-23*q-18*c];o+=line(...e,P[0]-14*q,P[1]-14*c)+ring(...P,14,INK,3)+dot(...P,INK,3)+line(P[0]+14,P[1],P[0]+14,y)+load(P[0]+14,y,m[0],WARM,'')+(a.ask?'':text(P[0]+40,y+H(m[0])/2+5,name(m[0]),'start'));
  if(A)o+=text(B[0]+44,199,say(A)+'°','start');s={x:P[0]+14,y}}
 return {svg:o,size:[372,212],label:'A hanging weight that pulls another one over a pulley',...s,H,big};
}
const pullScene=a=>{const s=pull(a),p=pullPlan(a);return {size:s.size,label:s.label,follow:'Let it go',load:u=>pull(a,u).svg,steps:[{say:Math.abs(p.a)<1e-6?'Nothing moves. Weight, slope and friction hold each other.':'The rope ties both together. So they have the same acceleration.',draw:u=>pull(a,u).svg},{say:`Acceleration ${say(Math.abs(p.a))} m/s², force in the rope ${say(p.S)} N.`,draw:()=>s.svg}]}};
// ---- A turning table, seen from above. J: without the weights, m: each of two weights, r: their distance now, to: later, w: speed at r.
export const spinPlan=({J,m,r,to,w})=>{[J,m,r,to,w]=[J,m,r,to,w].map(num);const I=q=>J+2*m*q*q;return {I1:I(r),I2:I(to),w2:w*I(r)/I(to),gain:I(r)/I(to)}};
function whirl(a,at,turn=0){void a.w;
 const r=at??num(a.r),k=88/num(a.max??Math.max(num(a.r),num(a.to??0))),x=110,y=106,c=Math.cos(turn),s=Math.sin(turn);let o=ring(x,y,96,MUTED,1.3,dash)+`<circle cx="${x}" cy="${y}" r="30" fill="${BLUE}" fill-opacity=".18" stroke="${INK}" stroke-width="2.5"/>`;
 for(const q of [1,-1])o+=line(x,y,x+q*92*c,y-q*92*s,INK,3)+dot(x+q*r*k*c,y-q*r*k*s,WARM,11);o+=dot(x,y,INK,5)+text(220,70,'J = '+say(num(a.J))+' kg·m²','start')+text(220,96,'2 × '+say(num(a.m))+' kg','start')+text(220,122,'r = '+say(r)+' m','start');
 return {svg:o,size:[366,212],label:'A turning table from above, with two weights that can slide on a bar',C:[x,y],k};
}
const whirlScene=a=>{const p=spinPlan({...a,to:a.to??a.r}),r=num(a.r),q=num(a.to??a.r),T=[0];for(let i=1;i<=100;i++){const z=lerp(r,q,clamp((i/100-.3)/.4,0,1));T.push(T[i-1]+(num(a.J)+2*num(a.m)*r*r)/(num(a.J)+2*num(a.m)*z*z))}const pic=u=>whirl(a,lerp(r,q,clamp((u-.3)/.4,0,1)),2*Math.PI*2*T[Math.round(u*100)]/T[30]*.3).svg,s=whirl(a);return {size:s.size,label:s.label,follow:'Move the weights',load:pic,steps:[{say:'No outside torque acts. So J·ω stays the same while the weights move.',draw:pic},{say:`J goes from ${say(p.I1)} to ${say(p.I2)} kg·m². The speed goes from ${say(num(a.w))} to ${say(p.w2)} rad/s.`,draw:()=>whirl(a,q).svg}]}};
// ---- A track that falls from the height h and runs through a loop with the radius R. No friction.
export const loopPlan=({h,R})=>{h=num(h);R=num(R);const c=-2*(h/R-1)/3;return {need:2.5*R,through:h>=2.5*R-1e-9,leaves:h>=2.5*R-1e-9||h<=R?null:Math.acos(c)/rad,top:Math.max(0,2*9.81*(h-2*R)),N:q=>2*(h/R-1)+3*Math.cos(q*rad)}};
const loopRun=a=>{const h=num(a.h),R=num(a.R),g=9.81,L=1.9*R,W=[];const ramp=s=>[-4.2*R+3.4*R*s,h*(1+Math.cos(Math.PI*s))/2];for(let i=0;i<=80;i++)W.push(ramp(i/80));const p=loopPlan(a),end=p.through?360:p.leaves??Math.acos(1-h/R)/rad;for(let i=1;i<=90;i++){const q=end*i/90*rad;W.push([R*Math.sin(q),R-R*Math.cos(q)])}
 if(p.through)W.push([L,0]);else if(p.leaves){const q=p.leaves*rad,v=Math.sqrt(2*g*(h-R+R*Math.cos(q))),[x,y]=W.at(-1),T=(v*Math.sin(q)+Math.sqrt((v*Math.sin(q))**2+2*g*y))/g;for(let i=1;i<=30;i++){const t=T*i/30;const z=[x+v*Math.cos(q)*t,y+v*Math.sin(q)*t-g*t*t/2];if((z[0])**2+(z[1]-R)**2>R*R*1.0001)break;W.push(z)}}
 const T=[0];for(let i=1;i<W.length;i++){const d=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]),v=Math.sqrt(Math.max(.02*g*h,2*g*(h-(W[i][1]+W[i-1][1])/2)));T.push(T[i-1]+d/v)}return u=>{const t=u*T.at(-1);let i=T.findIndex(z=>z>=t);if(i<1)return W[0];const f=(t-T[i-1])/(T[i]-T[i-1]||1);return [lerp(W[i-1][0],W[i][0],f),lerp(W[i-1][1],W[i][1],f)]}};
function loop(a,at){
 const h=num(a.h),R=num(a.R),top=Math.max(num(a.max??h),2*R),k=Math.min(300/(6.1*R),160/top),S=([x,y])=>[34+(x+4.2*R)*k,190-y*k],s=S([-4.2*R,h]),c=S([0,R]);
 const o=pathOf(Array.from({length:41},(_,i)=>S([-4.2*R+3.4*R*i/40,h*(1+Math.cos(Math.PI*i/40))/2])),INK,3)+line(...S([-.8*R,0]),...S([1.9*R,0]),INK,3)+ring(...c,R*k,INK,3)+line(...c,c[0]+R*k*.7,c[1]-R*k*.7,MUTED,1.3,dash)+text(c[0]-4,c[1]+18,`R = ${say(R)} m`)+(a.ask?'':both(s[0]-14,s[1],s[0]-14,190)+text(s[0]+4,206,`h = ${say(h)} m`));
 const b=at?S(at):s;return {svg:o+dot(b[0],b[1]-(at?0:8),WARM,8),size:[360,216],label:'A track that falls and then runs through a round loop',s,k};
}
const loopScene=a=>{const s=loop(a),run=loopRun(a),p=loopPlan(a),pic=u=>loop(a,run(u)).svg;return {size:s.size,label:s.label,follow:'Let it roll',load:pic,steps:[{say:p.through?'It is fast enough. The track still pushes at the top, or just stops pushing there.':p.leaves?'It is too slow. The push of the track falls to zero, and the body leaves the loop.':'It does not even reach half the height of the loop, and rolls back.',draw:pic},{say:`At the top, it needs v² = g·R at least. This gives h = 2.5·R = ${say(p.need)} m.`,draw:()=>s.svg}]}};
// ---- A standing wave. L: length, loops: number of halves; ends: fixed, or pipe (closed on the left, open on the right).
export const waveAt=(x,{loops=1,ends='fixed'})=>Math.sin(Math.PI*x*(ends==='pipe'?num(loops)-.5:num(loops)));
function wave(a,q=1){
 const y=96,X=t=>40+280*t,n0=a.loops,pipe=a.ends==='pipe',P=q=>Array.from({length:121},(_,i)=>[X(i/120),y-44*q*waveAt(i/120,a)]);
 const o=(pipe?line(40,44,320,44,INK,3)+line(40,148,320,148,INK,3)+line(40,44,40,148,INK,4):line(40,60,40,132,INK,5)+line(320,60,320,132,INK,5))+line(40,y,320,y,MUTED,1.3,dash)+(a.ask?'':pathOf(P(1),MUTED,1.3,dash)+pathOf(P(-1),MUTED,1.3,dash)+pathOf(P(q),BLUE,3.5))+both(40,168,320,168)+text(180,188,a.L===undefined?'L':`L = ${say(num(a.L))} m`);
 return {svg:o,size:[360,200],label:pipe?'Air in a pipe with one closed end':'A string between two fixed ends',y};
}
const waveScene=a=>{const s=wave(a),pic=u=>wave(a,Math.cos(2*Math.PI*3*u)).svg;return {size:s.size,label:s.label,follow:'Let it swing',load:pic,steps:[{say:a.ends==='pipe'?'At the closed end, the air rests. At the open end, it swings most.':'The ends rest. The points between swing up and down in place.',draw:pic},{say:a.ends==='pipe'?`${say(2*num(a.loops)-1)} quarter waves fit into the pipe.`:`${say(num(a.loops))} half waves fit between the ends.`,draw:()=>s.svg}]}};
export const moveDraws={toss:a=>toss(a),crash:a=>crash(a),pull:a=>pull(a),whirl:a=>whirl(a),loop:a=>loop(a),wave:a=>wave(a)};
export const moveScenes={toss:tossScene,crash:crashScene,pull:pullScene,whirl:whirlScene,loop:loopScene,wave:waveScene};
// Answers on these figures: throw at an angle, set a speed after a crash, a balancing weight, a distance from the axis, a start height, a number of half waves.
export function moveAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='throw'){const s=toss({...args,angle:v});return {...s,at:(x,y)=>Math.atan2(s.s[1]-y,x-s.s[0])/rad,svg:s.svg+dot(s.s[0]+58*Math.cos(v*rad),s.s[1]-58*Math.sin(v*rad),INK,9)}}
 if(act.kind==='speed'){const s=crash({...args,ask:1}),k=130/Math.max(Math.abs(act.min),Math.abs(act.max)),y=162;return {...s,size:[360,196],svg:s.svg+line(50,y,310,y,MUTED,1.3)+line(180,y-7,180,y+7)+text(180,y+26,'0')+text(312,y+26,'after')+(Math.abs(v)*k>9?line(180,y,180+v*k,y,args.who==='1'?WARM:BLUE,6):'')+dot(180+v*k,y,INK,9),at:x=>(x-180)/k}}
 if(act.kind==='weight'){const s=pull({...args,m1:v,max:act.max,ask:1});return {...s,svg:s.svg+dot(s.x,s.y+s.H(v),INK,9),at:(x,y)=>(y-s.y-18)/44*s.big}}
 if(act.kind==='reach'){const s=whirl({...args,max:act.max},v);return {...s,svg:s.svg+dot(s.C[0]+v*s.k,s.C[1],INK,9),at:(x,y)=>Math.hypot(x-s.C[0],y-s.C[1])/s.k}}
 if(act.kind==='drop'){const s=loop({...args,h:v,max:act.max,ask:1});return {...s,svg:s.svg+dot(s.s[0],s.s[1]-8,INK,9),at:(x,y)=>(182-y)/s.k}}
 if(act.kind==='halves'){const s=wave({...args,loops:v});return {...s,svg:s.svg+dot(40+280/(args.ends==='pipe'?2*v-1:v),s.y,INK,9),at:x=>args.ends==='pipe'?(280/Math.max(1,x-40)+1)/2:280/Math.max(1,x-40)}}
 return null;
}
export const moveNames={throw:'Angle',speed:'Speed after it, in m/s',weight:'Mass in kg',reach:'Distance from the axis, in m',drop:'Height in m',halves:'Number'};
