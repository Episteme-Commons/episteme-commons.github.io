// Moving figures for the questions. Each scene is made of pure functions of time, so it can be tested without a browser.
//  load(u)  the figure under a share u of its load (0 to 1). It shows how things move, never a value that is asked for.
//  steps    the solution in pictures, shown only after the answer: [{say, draw(u)}].
import {pen,plainDraw,trussPlan,rigPlan,crankPlan,slidePlan,roller,ironPlan,grains,gasPlan,steamPlan,plant,pathPlan,cylinder,enginePlan,heatPlan,airPlan} from './diagrams.mjs';
import {flowScenes,flowAct} from './flow.mjs';
import {heatScenes,heatAct} from './heat.mjs';
import {mechScenes,mechAct} from './mech.mjs';
import {partsScenes,partsAct} from './parts.mjs';
import {makeScenes,makeAct} from './make.mjs';
import {shopScenes,shopAct} from './shop.mjs';
import {opsScenes,opsAct} from './ops.mjs';
import {ctrlScenes,ctrlAct} from './ctrl.mjs';
import {respScenes,respAct} from './resp.mjs';
import {freqScenes,freqAct} from './freq.mjs';
import {stateScenes,stateAct} from './state.mjs';
import {deepScenes,deepAct} from './deep.mjs';
import {researchScenes,researchAct} from './research.mjs';
import {solveScenes,solveAct} from './solve.mjs';
import {modelScenes,modelAct} from './model.mjs';
import {chanceScenes,chanceAct} from './chance.mjs';
import {matrixScenes,matrixAct} from './matrix.mjs';
import {moveScenes,moveAct} from './move.mjs';
import {mathsScenes,mathsAct} from './maths.mjs';
import {solveBeam} from './beam.mjs';
import {solveTruss} from './truss.mjs';
const {line,arrow,both,curl,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
export const say=x=>{const v=Math.abs(x)<1e-9?0:Number(x.toPrecision(Math.abs(x)>=1000?5:3));return String(v).replace('-','−')};
// Reads '12 kN' or '−4 MPa'. A symbol such as P or 2L gives null.
export function amount(t){
 const m=/^\s*([−-]?)\s*(\d[\d ]*(?:\.\d+)?)(?:\s+(\D.*)|°|)$/.exec(String(t??''));
 return m?{x:Number(m[2].replaceAll(' ',''))*(m[1]?-1:1),unit:(m[3]??'').trim()}:null;
}
const within=(t,unit)=>{const m=new RegExp('(\\d+(?:\\.\\d+)?) '+unit+'\\b').exec(String(t??''));return m?Number(m[1]):null};
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const fade=(u,s)=>`<g opacity="${n(Math.max(0,Math.min(1,u)))}">${s}</g>`;
// The part of a line [[x,y],…] up to x = end.
const upTo=(pts,end)=>{const out=[];for(let i=0;i<pts.length;i++){if(pts[i][0]<=end)out.push(pts[i]);else{const a=pts[i-1];if(a&&pts[i][0]>a[0])out.push([end,lerp(a[1],pts[i][1],(end-a[0])/(pts[i][0]-a[0]))]);break}}return out};
const area=(pts,X,Y,c)=>pts.length<2?'':`<path d="M${n(X(pts[0][0]))} ${n(Y(0))}${pts.map(p=>`L${n(X(p[0]))} ${n(Y(p[1]))}`).join('')}L${n(X(pts.at(-1)[0]))} ${n(Y(0))}Z" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="2"/>`;

// ---- A stress element that turns, with arrows in scale
function turned(cx,cy,h,deg,{sx,sy,t},big,note=''){
 const len=v=>v===0?0:10+22*Math.abs(v)/big,side=(a,s,q)=>{
  const c=Math.cos(a),d=Math.sin(a),px=cx+c*(h+4),py=cy-d*(h+4),l=len(s);
  let o=Math.abs(s)<big*.004?'':s>0?arrow(px,py,px+c*l,py-d*l):arrow(px+c*l,py-d*l,px,py);
  if(Math.abs(q)>=big*.004){const k=Math.sign(q)*Math.min(h*.75,6+h*.7*Math.abs(q)/big),m=h-7,ax=cx+c*m,ay=cy-d*m;o+=arrow(ax+d*k,ay+c*k,ax-d*k,ay-c*k,WARM,2.5)}
  return o};
 const a=deg*rad;
 return `<g transform="rotate(${n(-deg)} ${cx} ${cy})">${box(cx-h,cy-h,2*h,2*h)}</g>`+side(a,sx,t)+side(a+Math.PI,sx,t)+side(a+Math.PI/2,sy,-t)+side(a-Math.PI/2,sy,-t)+note;
}
export function atAngle({sx,sy,t},deg){const c=(sx+sy)/2,d=(sx-sy)/2,a=2*deg*rad;return {sx:c+d*Math.cos(a)+t*Math.sin(a),sy:c-d*Math.cos(a)-t*Math.sin(a),t:-d*Math.sin(a)+t*Math.cos(a)}}
export const principalAngle=({sx,sy,t})=>Math.atan2(2*t,sx-sy)/2/rad;
// Numbers come as plain text: sx, sy, t; cut turns to a given angle; z is the third principal stress if it matters.
function mohr({sx='0',sy='0',t='0',cut,z,unit='MPa'}){
 const s={sx:amount(sx)?.x,sy:amount(sy)?.x,t:amount(t)?.x};if(Object.values(s).some(v=>v===undefined))return null;
 const c=(s.sx+s.sy)/2,R=Math.hypot((s.sx-s.sy)/2,s.t),hi=c+R,lo=c-R,out=z===undefined?null:amount(z).x,U=unit?' '+unit:'';
 const ends=[0,hi,lo,...(out===null?[]:[out])],top=Math.max(...ends),low=Math.min(...ends),k=Math.min(190/(top-low||1),190/(2*Math.max(R,(top-low)/3)||1));
 const X=v=>238+(v-(top+low)/2)*k,Y=v=>132+v*k,big=Math.max(Math.abs(s.sx),Math.abs(s.sy),Math.abs(s.t),Math.abs(hi),Math.abs(lo),1e-9);
 const el=(deg,v)=>turned(64,132,24,deg,v,big),axes=arrow(126,132,352,132,MUTED,1.5)+arrow(X(0),22,X(0),252,MUTED,1.5)+text(350,122,'σ','end',MUTED)+text(X(0)+(X(0)>300?-8:8),250,'τ',X(0)>300?'end':'start',MUTED);
 const a0=Math.atan2(s.t,s.sx-c),A=[s.sx,s.t],B=[s.sy,-s.t],ptA=[X(A[0]),Y(A[1])],ptB=[X(B[0]),Y(B[1])];
 const labelled=(p,l,c0=INK)=>dot(...p,c0)+text(p[0]+(p[0]>300?-9:9),p[1]+(p[1]>132?16:-9),l,p[0]>300?'end':'start',c0);
 const spoke=line(...ptA,...ptB,MUTED,1.5,dash),ring=(from,to)=>{const p=[];for(let i=0;i<=60;i++){const a=lerp(from,to,i/60);p.push([X(c+R*Math.cos(a)),Y(R*Math.sin(a))])}return pathOf(p,BLUE)};
 const full=ring(0,2*Math.PI),faces=dot(...ptA)+dot(...ptB),size=[360,265],base=axes+el(0,s);
 const steps=[{say:`Each face of the element is one point. The x-face lies at (${say(s.sx)}, ${say(s.t)}), the y-face at (${say(s.sy)}, ${say(-s.t)}).`,draw:u=>base+labelled([lerp(X(0),ptA[0],u),lerp(132,ptA[1],u)],'x-face')+labelled([lerp(X(0),ptB[0],u),lerp(132,ptB[1],u)],'y-face')},
  {say:`The centre is the mean of both normal stresses: (${say(s.sx)} + ${say(s.sy)})/2 = ${say(c)}${U}.`,draw:u=>base+faces+line(...ptA,lerp(ptA[0],ptB[0],u),lerp(ptA[1],ptB[1],u),MUTED,1.5,dash)+fade(u*2-1,labelled([X(c),132],say(c)))}];
 if(R>1e-9)steps.push({say:s.t===0?`The radius is half of the difference: ${say(R)}${U}. This is the largest shear stress in this plane.`:`The radius is √(${say(Math.abs(s.sx-s.sy)/2)}² + ${say(Math.abs(s.t))}²) = ${say(R)}${U}. This is the largest shear stress in this plane.`,draw:u=>base+spoke+faces+ring(a0,a0+2*Math.PI*u)+dot(X(c),132)});
 if(cut===undefined&&s.t!==0){const p=principalAngle(s);steps.push({say:`Turn the element by ${say(Math.abs(p))}° ${p>0?'against the clock':'with the clock'}. On the circle, this is twice the angle. The shear stress is gone.`,draw:u=>{const g=a0*(1-u),v=atAngle(s,p*u);return axes+el(p*u,v)+full+line(X(c),132,X(c+R*Math.cos(g)),Y(R*Math.sin(g)),WARM,2)+dot(X(c+R*Math.cos(g)),Y(R*Math.sin(g)),WARM)}})}
 if(cut!==undefined){const g0=amount(cut).x,v1=atAngle(s,g0);steps.push({say:`Turn the element by ${say(Math.abs(g0))}°, and the radius by ${say(2*Math.abs(g0))}°. Now the face carries ${say(v1.sx)}${U} straight to it and ${say(Math.abs(v1.t))}${U} along it.`,draw:u=>{const g=a0-2*g0*rad*u;return axes+el(g0*u,atAngle(s,g0*u))+full+line(X(c),132,X(c+R*Math.cos(g)),Y(R*Math.sin(g)),WARM,2)+dot(X(c+R*Math.cos(g)),Y(R*Math.sin(g)),WARM)+fade(u*2-1,text(X(c+R*Math.cos(g)),Y(R*Math.sin(g))+(Math.sin(g)>0?20:-10),say(v1.sx),'middle',WARM))}})}
 else{const turnEl=el(principalAngle(s),{sx:hi,sy:lo,t:0});steps.push({say:`The circle meets the axis at the principal stresses: ${say(c)} ± ${say(R)}, so ${say(hi)} and ${say(lo)}${U}.`,draw:u=>axes+turnEl+full+fade(u,labelled([X(hi),132],say(hi),WARM)+dot(X(lo),132,WARM)+text(X(lo)-(X(lo)>150?9:-9),X(lo)>150?123:150,say(lo),X(lo)>150?'end':'start',WARM))});
  if(out!==null){const all=[hi,lo,out].sort((a,b)=>b-a),w=(all[0]-all[2])/2,m=(all[0]+all[2])/2;steps.push({say:`The third principal stress is ${say(out)}${U}. The largest circle goes from ${say(all[2])} to ${say(all[0])}. Its radius ${say(w)}${U} is the largest shear stress of all.`,draw:u=>axes+turnEl+full+dot(X(hi),132,WARM)+dot(X(lo),132,WARM)+dot(X(out),132,WARM)+`<circle cx="${n(X(m))}" cy="132" r="${n(w*k*u)}" fill="none" stroke="${WARM}" stroke-width="2.5"/>`})}}
 return {size,label:'An element and its Mohr circle',steps};
}
function element(args){
 const parts=['sx','sy','t'].map(k=>args[k]===undefined?0:amount(args[k])?.x??(/^[−-]/.test(args[k])?-60:60)),still=plainDraw('element',args);
 const big=Math.max(...parts.map(Math.abs),1),[ex,ey]=[(parts[0]-.3*parts[1])/big,(parts[1]-.3*parts[0])/big],g=parts[2]/big;
 const h=46,at=(x,y,u)=>[180+x*h*(1+.22*ex*u)+y*h*.2*g*u,125-(y*h*(1+.22*ey*u)+x*h*.2*g*u)];
 return {size:still.size,label:still.label,load:u=>still.svg+pathOf([[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(p=>at(...p,u)),WARM,2.5),
  steps:(args.sx===undefined||amount(args.sx))&&(args.sy===undefined||amount(args.sy))&&(args.t===undefined||amount(args.t))?mohr({sx:args.sx,sy:args.sy,t:args.t,unit:amount(args.sx??args.t)?.unit})?.steps:undefined,stepSize:[360,265]};
}

// ---- Beams
const listOf=t=>String(t??'').split(',').map(x=>x.trim()).filter(Boolean),pairOf=t=>{const i=t.indexOf(':');return [t.slice(0,i),t.slice(i+1)]};
export function readBeam({L,sup,P,M,q,tri}){
 let exact=true,force='kN';const val=(l,c=1)=>{const up=/^↑/.test(l),a=amount(l.replace('↑',''));if(!a){exact=false;return (up?-1:1)*(/^[−-]/.test(l)?-1:1)*c}if(a.unit)force=a.unit.split(/[/·]/)[0];return up?-a.x:a.x};
 const span=Number(L),model={L:span,supports:listOf(sup).map(t=>{const [k,v]=pairOf(t);return [k,Number(v)]}),
  P:listOf(P).map(pairOf).map(([v,l])=>[Number(v),val(l,span)]),M:listOf(M).map(pairOf).map(([v,l])=>[Number(v),val(l,span)]),
  q:[...listOf(q).map(pairOf).map(([r,l])=>{const [a,b]=r.split('-').map(Number),w=val(l);return [a,b,w,w]}),...listOf(tri).map(pairOf).map(([r,l])=>{const [a,b]=r.split('-').map(Number),w=val(l);return a<b?[a,b,0,w]:[b,a,w,0]})]};
 return {model,exact,force};
}
function beam(args){
 if(args.rods||String(Object.values(args)).includes('?'))return null;
 const still=plainDraw('beam',{...args,section:undefined}),{model,exact,force}=readBeam(args);let r;try{r=solveBeam(model)}catch{return null}
 // Tiny leftovers of the calculation are zero.
 const top=Math.max(...r.M.map(p=>Math.abs(p[1])),1e-12)/model.L*1e-6;for(const s of r.reactions){if(Math.abs(s.force)<top)s.force=0;if(Math.abs(s.moment)<top)s.moment=0}
 const L=model.L,metres=listOf(args.dim).every(t=>/^\d/.test(pairOf(t)[1])&&/ m$/.test(pairOf(t)[1])),told=exact&&metres,X=v=>50+v*280/L;
 const deep=Math.max(...r.sag.map(p=>Math.abs(p[1])))||1,bent=u=>pathOf(r.sag.map(([v,y])=>[X(v),100-y/deep*24*u]),WARM,4);
 const scale=(l,y0)=>{const m=Math.max(...l.map(p=>Math.abs(p[1])))||1;return v=>y0-v/m*40},Yv=scale(r.V,240),Ym=scale(r.M,345),frame=(y0,k)=>line(50,y0,330,y0,INK,1.5)+text(36,y0+5,k,'end');
 const v0=frame(240,'V'),m0=frame(345,'M'),unit=force+'·m',even=r.M.every(p=>Math.abs(p[1]-r.M[0][1])<1e-6*Math.abs(r.M[0][1])),peak=r.M.reduce((a,b)=>Math.abs(b[1])>Math.abs(a[1])*(1+1e-6)?b:a),pos=r.M.reduce((a,b)=>b[1]>a[1]?b:a),neg=r.M.reduce((a,b)=>b[1]<a[1]?b:a);
 const push=u=>r.reactions.map(({x,force:f,moment:m})=>{const y=f>=0?1:-1,big=Math.abs(f)>1e-9;return (big?arrow(X(x),y>0?108+44*u+8:92-44*u-8,X(x),y>0?108:92,BLUE):'')+(told&&big?fade(u,text(X(x)+(X(x)>250?-10:10),y>0?148:58,say(Math.abs(f)),X(x)>250?'end':'start',BLUE)):'')+(Math.abs(m)>1e-9?fade(u,curl(X(x),100,24,m>0?30:150,m>0?-210:390,BLUE)):'')}).join('');
 const mark=(p,Y)=>dot(X(p[0]),Y(p[1]),WARM)+(told?text(X(p[0])+(X(p[0])>280?-6:X(p[0])<80?6:0),Y(p[1])+(p[1]<0?18:-9),say(p[1]),X(p[0])>280?'end':X(p[0])<80?'start':'middle',WARM):'');
 const ends=[...new Set([pos,neg])].filter(p=>Math.abs(p[1])>.02*Math.abs(peak[1])),other=ends.find(p=>p[1]*peak[1]<0),names=r.reactions.map(s=>say(Math.abs(s.force))+' '+force+(s.force<0?' downwards':''));
 const wall=r.reactions.find(s=>Math.abs(s.moment)>1e-9),end=(p)=>p[0]<1e-6?'at the left end':p[0]>L-1e-6?'at the right end':'at '+say(p[0])+' m';
 return {size:[380,190],label:still.label,load:u=>still.svg+bent(u),stepSize:[380,412],steps:[
  {say:told?names.every(t=>/^0 /.test(t))&&!wall?'The supports have nothing to carry. The loads balance each other.':`The supports push back with ${names.join(', ').replace(/, ([^,]*)$/,' and $1')}${wall?`, and the clamp holds with ${say(Math.abs(wall.moment))} ${unit}`:''}.`:'The supports push back, so that all forces and moments balance.',draw:u=>still.svg+push(u)},
  {say:'Walk along the beam. A point load makes the shear jump, and a spread load makes it slope.',draw:u=>still.svg+push(1)+v0+area(upTo(r.V,L*u),X,Yv,BLUE)+line(X(L*u),110,X(L*u),285,MUTED,1,dash)},
  {say:'The moment changes by the area under the shear line.',draw:u=>still.svg+push(1)+v0+area(r.V,X,Yv,BLUE)+m0+area(upTo(r.M,L*u),X,Ym,WARM)+line(X(L*u),200,X(L*u),390,MUTED,1,dash)},
  {say:told?even?`The moment is ${say(Math.abs(peak[1]))} ${unit} all along the beam.`:`The largest moment is ${say(Math.abs(peak[1]))} ${unit}, ${end(peak)}.${other?` With the other sign, it reaches ${say(Math.abs(other[1]))} ${unit}, ${end(other)}.`:''}`:'The moment has its peak where the shear changes its sign, or at a clamp.',draw:u=>still.svg+push(1)+v0+area(r.V,X,Yv,BLUE)+m0+area(r.M,X,Ym,WARM)+fade(u,ends.map(p=>mark(p,Ym)).join(''))+bent(u)}]};
}

// ---- Shafts and bars in a row
const sizeOf=(parts,unit,power)=>{const l=parts.map(p=>within(p[0],unit));return l.every(x=>x)?{real:l,s:l.map(x=>x**power)}:{real:null,s:parts.map(()=>1)}};
// The inner torque or force in each part of a row. loads: [position, value]. Two walls share by stiffness.
export function inRow(lengths,stiff,loads,left,right){
 const m=lengths.length,tail=i=>loads.filter(l=>l[0]>i).reduce((s,l)=>s+l[1],0);
 if(!left&&!right)return lengths.map((_,i)=>tail(i));
 if(!left)return lengths.map((_,i)=>-loads.filter(l=>l[0]<=i).reduce((s,l)=>s+l[1],0));
 const free=lengths.map((_,i)=>tail(i));if(!right)return free;
 const soft=lengths.map((l,i)=>l/stiff[i]),R=free.reduce((s,f,i)=>s+f*soft[i],0)/soft.reduce((a,b)=>a+b,0);return Array.from({length:m},(_,i)=>free[i]-R);
}
const loadsOf=(t,free)=>{const l=(t?String(t).split(' / '):[]).map(x=>x.split('|')).map(([i,s,g])=>({i:+i,a:amount(s.replace(/^.*: /,'')),g:+g}));const lost=l.filter(x=>!x.a);
 if(lost.length===1&&free&&l.length>1){const s=l.reduce((q,x)=>q+(x.a?x.a.x*x.g:0),0);lost[0].a={x:Math.abs(s),unit:l.find(x=>x.a)?.unit};lost[0].g=-Math.sign(s)}
 return {exact:l.every(x=>x.a),unit:l.find(x=>x.a?.unit)?.a.unit??'',list:l.map(x=>[x.i,(x.a?.x??1)*x.g])}};
function shaft(args){
 const parts=args.parts.split(' / ').map(p=>p.split('|')),lens=parts.map(p=>+p[2]),still=plainDraw('shaft',args),{real,s}=sizeOf(parts,'mm',4),{exact,unit,list}=loadsOf(args.torques,!args.left&&!args.right);
 if(!list.length)return null;
 const T=inRow(lens,s,list,args.left,args.right),k=230/lens.reduce((a,b)=>a+b,0),xs=[65];lens.forEach((l,i)=>xs.push(xs[i]+l*k));
 const turn=[0];T.forEach((t,i)=>turn.push(turn[i]+t*lens[i]/s[i]));const most=Math.max(...turn.map(Math.abs))||1;
 const lines=u=>parts.map((p,i)=>[-60,-20,20,60].map(a=>{const q=[];for(let j=0;j<=14;j++){const w=j/14,b=(a+75*u*lerp(turn[i],turn[i+1],w)/most)*rad;if(Math.abs(b)<Math.PI/2)q.push([lerp(xs[i],xs[i+1],w),105-p[1]/2*Math.sin(b)])}return q.length>1?pathOf(q,WARM,1.8):''}).join('')).join('');
 const big=Math.max(...T.map(Math.abs))||1,Y=v=>235-v/big*36,row=T.flatMap((t,i)=>[[xs[i],t],[xs[i+1],t]]),I=x=>x,peak=T.reduce((a,t,i)=>Math.abs(t)>Math.abs(T[a])+1e-9?i:a,0);
 const stress=real&&exact&&/^N·m$/.test(unit)?T.map((t,i)=>16*Math.abs(t)*1000/(Math.PI*real[i]**3)):null;
 const steps=[{say:exact?`Cut each part and add the torques on one side: ${T.map(t=>say(Math.abs(t))).join(' and ')} ${unit}.`:'Cut each part. The inner torque balances all outer torques on one side.',draw:u=>still.svg+line(65,235,295,235,INK,1.5)+text(52,240,'T','end')+area(upTo(row,lerp(65,295,u)),I,Y,BLUE)+(exact?fade(u*2-1,T.map((t,i)=>text((xs[i]+xs[i+1])/2,Y(t)+(t<0?18:-7),say(Math.abs(t)),'middle',BLUE)).join('')):'')},
  {say:stress?`The stress goes with T/d³: ${stress.map(v=>say(v)).join(' and ')} MPa. It grows evenly from the axis to the surface.`:`The stress grows evenly from the axis to the surface.${T.length>1&&!stress?' Part '+(peak+1)+' carries the largest torque.':''}`,draw:u=>still.svg+lines(u)+line(65,235,295,235,INK,1.5)+text(52,240,'T','end')+area(row,I,Y,BLUE)+`<circle cx="335" cy="235" r="26" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+[8,16,24].map(r=>arrow(335+r,235,335+r,235-r*u-.5,WARM,2)).join('')}];
 return {size:still.size,label:still.label,load:u=>still.svg+lines(u),steps,stepSize:[370,285]};
}
function steps(args){
 if(args.gap!==undefined||!args.forces)return null;
 const parts=args.parts.split(' / ').map(p=>p.split('|')),lens=parts.map(p=>+p[2]),still=plainDraw('steps',args),{real,s}=sizeOf(parts,'mm²',1),{exact,unit,list}=loadsOf(args.forces,false);
 const F=inRow(lens,s,list,args.left,args.right),k=230/lens.reduce((a,b)=>a+b,0),xs=[65];lens.forEach((l,i)=>xs.push(xs[i]+l*k));
 const big=Math.max(...F.map(Math.abs))||1,Y=v=>220-v/big*34,row=F.flatMap((t,i)=>[[xs[i],t],[xs[i+1],t]]),I=x=>x;
 const long=F.map((f,i)=>f*lens[i]*k/s[i]),most=Math.max(...long.map(Math.abs))||1,moved=u=>{let x=65;return parts.map((p,i)=>{const w=lens[i]*k+long[i]/most*20*u,o=`<rect x="${n(x)}" y="${n(100-p[1]/2)}" width="${n(w)}" height="${p[1]}" fill="none" stroke="${WARM}" stroke-width="2.5" stroke-dasharray="6 4"/>`;x+=w;return o}).join('')};
 const st=real&&exact&&unit==='kN'?F.map((f,i)=>f*1000/real[i]):null;
 return {size:still.size,label:still.label,load:u=>still.svg+moved(u),stepSize:[360,270],steps:[
  {say:exact?`Cut each part and add the forces on one side: ${F.map(f=>(f<0?'a push of ':'a pull of ')+say(Math.abs(f))+' '+unit).join(', then ')}.`:'Cut each part. Its inner force balances all outer forces on one side.',draw:u=>still.svg+line(65,220,295,220,INK,1.5)+text(52,225,'F','end')+area(upTo(row,lerp(65,295,u)),I,Y,BLUE)},
  {say:(st?`Divide by the area: ${st.map(v=>say(v)).join(' and ')} MPa. `:'')+(args.left&&args.right?'What one part gains in length, the other one loses.':'Then add the changes of length of all parts.'),draw:u=>still.svg+moved(u)+line(65,220,295,220,INK,1.5)+text(52,225,'F','end')+area(row,I,Y,BLUE)}]};
}
// ---- Pressure vessel
function vessel(args){
 const still=plainDraw('vessel',args),mm=t=>within(t,'mm')??(within(t,'m')===null?null:within(t,'m')*1000),d=mm(args.d),t=mm(args.t),p=within(args.p,'MPa'),known=d&&t&&p,h=known?p*d/2/t:0;
 const shell=(u,on)=>`<path d="M70 ${n(60-9*u)}H290C${n(330+9*u)} ${n(60-9*u)} ${n(330+9*u)} ${n(170+9*u)} 290 ${n(170+9*u)}H70C${n(30-9*u)} ${n(170+9*u)} ${n(30-9*u)} ${n(60-9*u)} 70 ${n(60-9*u)}Z" fill="none" stroke="${WARM}" stroke-width="2.5" stroke-dasharray="6 4"/>`+on;
 const inside=u=>[90,135,225,270].map(x=>arrow(x,112,x,112-34*u-1,WARM,2)+arrow(x,118,x,118+34*u+1,WARM,2)).join('');
 const ring=u=>{let s=`<path d="M100 150A80 80 0 0 1 260 150H250A70 70 0 0 0 110 150Z" fill="${BLUE}" fill-opacity=".3" stroke="${INK}" stroke-width="2"/>`;for(const x of [125,150,180,210,235])s+=arrow(x,146,x,146-34*u-1,WARM,2);return s+arrow(105,152,105,156+36*u,BLUE)+arrow(255,152,255,156+36*u,BLUE)+text(180,166,'p on d × L','middle',WARM)+text(268,186,'σ on t × L','start',BLUE)};
 const cap=u=>{let s=`<path d="M190 60H120C70 60 70 160 120 160H190" fill="none" stroke="${INK}" stroke-width="5"/>`;for(const y of [80,95,110,125,140])s+=arrow(140,y,140-34*u-1,y,WARM,2);return s+arrow(192,60,196+40*u,60,BLUE)+arrow(192,160,196+40*u,160,BLUE)+text(150,190,'p on πd²/4','middle',WARM)+text(246,65,'σ on πd × t','start',BLUE)};
 return {size:still.size,label:still.label,load:u=>still.svg+shell(u,inside(u)),stepSize:[360,205],steps:[
  {say:`Cut the vessel along its length. The pressure pushes on d × L, and two walls hold it: hoop stress = pd/(2t)${known?` = ${say(h)} MPa`:''}.`,draw:ring},
  {say:`Cut it across. The pressure pushes on πd²/4, and the ring πd·t holds it: longitudinal stress = pd/(4t)${known?` = ${say(h/2)} MPa`:''}, half as much.`,draw:cap}]};
}
// ---- Fatigue: a point that moves away from zero until it meets the limit line
function fatigue({mean,amp,se,limit,name='Goodman',unit='MPa'}){
 const [m,a,e,s]=[mean,amp,se,limit].map(v=>amount(v)?.x);if([m,a,e,s].some(v=>v===undefined))return null;
 const X=v=>60+v/s*250,Y=v=>200-v/Math.max(e,a)*150,f=1/(a/e+m/s),axes=arrow(60,200,345,200,MUTED,1.5)+arrow(60,200,60,22,MUTED,1.5)+text(345,222,'mean stress','end',MUTED)+text(68,24,'amplitude','start',MUTED),lim=line(X(0),Y(e),X(s),Y(0),BLUE,3)+text(54,Y(e)+5,say(e),'end',BLUE)+text(X(s),192,say(s),'start',BLUE);
 return {size:[380,232],label:'Mean stress against amplitude with a limit line',steps:[
  {say:`Split the stress into its mean and its amplitude: ${say(m)} and ${say(a)} ${unit}.`,draw:u=>axes+line(X(m*u),200,X(m*u),Y(a*u),MUTED,1.3,dash)+line(60,Y(a*u),X(m*u),Y(a*u),MUTED,1.3,dash)+dot(X(m*u),Y(a*u))},
  {say:`Draw the ${name} line from the endurance limit ${say(e)} to ${say(s)} ${unit}.`,draw:u=>axes+dot(X(m),Y(a))+line(X(0),Y(e),lerp(X(0),X(s),u)+.01,lerp(Y(e),Y(0),u),BLUE,3)+fade(u,text(54,Y(e)+5,say(e),'end',BLUE)+text(X(s),192,say(s),'start',BLUE))},
  {say:f>1?`Let the load grow. The point reaches the line at ${say(f)} times the load. This is the safety factor.`:`The point lies ${f>.999?'on':'beyond'} the line: the factor is ${say(f)}.`,draw:u=>axes+lim+line(60,200,X(m*lerp(1,f,u)),Y(a*lerp(1,f,u)),WARM,2)+dot(X(m),Y(a))+dot(X(m*lerp(1,f,u)),Y(a*lerp(1,f,u)),WARM)}]};
}
function cycle(args){
 const still=plainDraw('cycle',args),H=+(args.hi??1),L=+(args.lo??0),up=Math.max(H,0),dn=Math.min(L,0),Y=v=>30+150*(up-v)/(up-dn);
 const unit=amount(args.top)?.unit??'',names=amount(args.top)&&(args.low===undefined||amount(args.low)),mean=(H+L)/2,half=(H-L)/2,middle=u=>line(50,Y(mean),lerp(50,284,u)+.01,Y(mean),WARM,1.8,dash);
 return {size:still.size,label:still.label,steps:names?[{say:`The mean lies halfway: (${say(H)} + ${say(L)})/2 = ${say(mean)} ${unit}.`,draw:u=>still.svg+middle(u)},{say:`The amplitude is the distance from the mean to the peak: ${say(half)} ${unit}.`,draw:u=>still.svg+middle(1)+arrow(69,Y(mean),69,lerp(Y(mean),Y(H),u)-.5,WARM)}]:undefined,load:u=>{const i=120*u,v=(H+L)/2+(H-L)/2*Math.sin(i*Math.PI/20),s=v/Math.max(Math.abs(H),Math.abs(L)),w=20+7*s;return still.svg+dot(50+i*1.9,Y(v),WARM,6)+box(332-w/2,95-w,w,2*w)+(Math.abs(s)>.03?(s>0?arrow(332,92-w,332,92-w-22*s,WARM)+arrow(332,98+w,332,98+w+22*s,WARM):arrow(332,92-w+22*s,332,92-w,WARM)+arrow(332,98+w-22*s,332,98+w,WARM)):'')}};
}
// ---- Yield limits: the stress state grows until it meets the hexagon and the ellipse
function yielding({s1,s2,yield:limit,unit='MPa'}){
 const [a,b,y]=[s1,s2,limit].map(v=>amount(v)?.x);if([a,b,y].some(v=>v===undefined))return null;
 const still=plainDraw('envelope',{}),X=v=>170+v/y*92,Y=v=>140-v/y*92,tr=y/Math.max(Math.abs(a),Math.abs(b),Math.abs(a-b)),vm=y/Math.sqrt(a*a-a*b+b*b),ray=f=>line(170,140,X(a*f),Y(b*f),WARM,2);
 return {size:still.size,label:still.label,steps:[
  {say:`Mark the state (${say(a)}, ${say(b)}) ${unit}. The limits meet the axes at the yield stress, ${say(y)} ${unit}.`,draw:u=>still.svg+ray(u)+dot(X(a*u),Y(b*u))},
  {say:`Let all stresses grow together. Tresca’s hexagon is reached at ${say(tr)} times the load.`,draw:u=>still.svg+ray(lerp(1,tr,u))+dot(X(a),Y(b))+dot(X(a*lerp(1,tr,u)),Y(b*lerp(1,tr,u)),WARM)},
  {say:Math.abs(vm-tr)<1e-6?'The ellipse of von Mises touches the hexagon at this point, so both rules agree.':`The ellipse of von Mises is reached at ${say(vm)} times the load. Tresca is on the safe side.`,draw:u=>still.svg+ray(lerp(tr,vm,u))+dot(X(a),Y(b))+dot(X(a*tr),Y(b*tr),WARM)+dot(X(a*lerp(tr,vm,u)),Y(b*lerp(tr,vm,u)),BLUE)}]};
}
// ---- Bending stress over a section. M in kN·m, sizes in mm; a positive M pulls the lower side.
function stress({M,parts,round}){
 const m=amount(M)?.x,[D,d]=round?String(round).split(' ').map(Number):[0,0],P=parts?parts.split(' / ').map(p=>p.split(' ').map(Number)):[],still=plainDraw('section',{parts,round});
 const W=round?D:Math.max(...P.map(p=>p[0]+p[2])),H=round?D:Math.max(...P.map(p=>p[1]+p[3])),k=Math.min(150/W,130/H),A=P.reduce((s,p)=>s+p[2]*p[3],0),c=round?D/2:P.reduce((s,p)=>s+p[2]*p[3]*(p[1]+p[3]/2),0)/A,I=round?Math.PI*(D**4-(d||0)**4)/64:P.reduce((s,[,y,w,h])=>s+w*h**3/12+w*h*(y+h/2-c)**2,0);
 const Y=v=>16+v*k,far=Math.max(c,H-c),x0=300,g=u=>{const w=v=>(v-c)/far*48*u*(m<0?-1:1);let s=line(x0,Y(0),x0,Y(H),INK,1.5)+line(x0+w(0),Y(0),x0+w(H),Y(H),WARM,2.5);for(let i=0;i<=6;i++){const v=H*i/6;if(Math.abs(w(v))>9)s+=arrow(x0,Y(v),x0+w(v),Y(v),WARM,2)}return s},axis=line(60,Y(c),350,Y(c),WARM,1.5,dash);
 const st=v=>Math.abs(m)*1e6*Math.abs(v-c)/I,pulled=m<0?0:H,pressed=m<0?H:0;
 return {size:[380,Math.ceil(Y(H)+14)],label:'A cross-section and its bending stress',steps:[
  {say:`The neutral axis goes through the centroid, ${say(H-c)} mm above the lower edge. I = ${say(I/1e6)} × 10⁶ mm⁴.`,draw:u=>still.svg+line(60,Y(c),lerp(60,350,u),Y(c),WARM,1.5,dash)},
  {say:`The stress grows evenly with the distance from the axis: ${say(st(pulled))} MPa of pulling and ${say(st(pressed))} MPa of pressing at the edges.`,draw:u=>still.svg+axis+g(u)}]};
}
function hang(args){
 const still=plainDraw('hang',args),own=/weight/.test(args.w??''),heavy=args.W!==undefined;if(!own&&!heavy)return null;
 return {size:still.size,label:still.label,load:u=>{let s=still.svg;const k=own&&!heavy?v=>2*v-v*v:v=>v;for(let i=1;i<=6;i++){const y=32+140*i/6,z=y+22*u*k(i/6);s+=line(168,z,192,z,WARM,2)}return s+`<rect x="168" y="32" width="24" height="${n(140+22*u)}" fill="none" stroke="${WARM}" stroke-width="2.5" stroke-dasharray="6 4"/>`}};
}
function parallel(args){
 if(args.down==='0')return null;const still=plainDraw('parallel',args),B=args.bars.split(' / ').length,w=200/B;
 return {size:still.size,label:still.label,load:u=>still.svg+line(70,68+16*u,290,68+16*u,WARM,6)+Array.from({length:B},(_,i)=>{const x=80+w*(i+.5),b=5*u;return `<path d="M${n(x-14)} ${n(76+16*u)}Q${n(x-14-2*b)} ${n(123+8*u)} ${n(x-14)} 170M${n(x+14)} ${n(76+16*u)}Q${n(x+14+2*b)} ${n(123+8*u)} ${n(x+14)} 170" stroke="${WARM}" stroke-width="2.5" fill="none"/>`}).join('')};
}
function bar(args){
 const still=plainDraw('bar',args),top=x=>args.M===undefined?0:-14*(1-((x-180)/90)**2);
 return {size:still.size,label:still.label,load:u=>{const wide=args.P===undefined?0:10*u,pt=(x,y)=>[180+(x-180)*(1+wide/90),y-top(x)*u-(args.P===undefined?0:(y-105)*.12*u)],edge=y=>Array.from({length:19},(_,i)=>pt(90+10*i,y));
  const twist=args.T===undefined?'':[-60,-20,20,60].map(a=>{const q=[];for(let i=0;i<=18;i++){const b=(a+75*u*i/18)*rad;if(Math.abs(b)<Math.PI/2)q.push(pt(90+10*i,105-25*Math.sin(b)))}return q.length>1?pathOf(q,WARM,1.8):''}).join('');
  return still.svg+pathOf([...edge(80),...edge(130).reverse(),pt(90,80)],WARM,2.5)+twist}};
}
// Reads a truss drawing as a model. Loads without a number count as 1.
export function readTruss({nodes,bars,sup,P=''}){
 const {N,at,list}=trussPlan(nodes),b=list(bars).map(t=>t.split('-').map(Number)),L=list(P).map(t=>{const [i,d,l]=t.split(':');return {i:+i,d:{down:[0,-1],up:[0,1],right:[1,0],left:[-1,0]}[d],q:amount(l),l}});
 const exact=L.every(p=>p.q),model={nodes:N,bars:b,sup:list(sup).map(t=>{const [i,k]=t.split(':');return [+i,k]}),loads:L.map(p=>[p.i,...p.d.map(v=>v*(exact?p.q.x:(/^\d/.test(p.l)?parseFloat(p.l):1)))])};
 return {model,at,exact,unit:exact?L[0]?.q.unit??'':L[0]?.l.replace(/^\d+/,'')??''};
}
function truss(args){
 const still=plainDraw('truss',{...args,mark:''}),{model,at,unit}=readTruss(args);let r;try{r=solveTruss(model)}catch{return null}
 const show=v=>say(v)+(unit?' '+unit:''),big=Math.max(...r.force.map(Math.abs)),name=i=>String.fromCharCode(65+i),bar=k=>model.bars[k].map(name).join(''),zero=r.force.map((f,k)=>Math.abs(f)<1e-9*big?k:-1).filter(k=>k>=0);
 const push=u=>r.reactions.filter(q=>Math.abs(q.force)>1e-9*big&&!model.sup.some(([i,k])=>i===q.at&&k==='top')).map(q=>{const [x,y]=at(q.at),s=Math.sign(q.force),dx=q.d[0]*s,dy=-q.d[1]*s,l=40*u;if(l<9)return '';const a=q.d[1]?[x,y+(dy<0?28+l:28)]:[x-dx*(30+l),y],b=q.d[1]?[x,y+(dy<0?28:28+l)]:[x-dx*30,y];return arrow(...a,...b)+text(q.d[1]?x+9:(a[0]+b[0])/2,q.d[1]?y+52:y+20,show(Math.abs(q.force)),q.d[1]?'start':'middle',BLUE)}).join('');
 const colour=(u,label)=>model.bars.map(([i,j],k)=>{const f=r.force[k],p=at(i),q=at(j),t=Math.max(0,Math.min(1,u*model.bars.length-k)),l=Math.hypot(q[0]-p[0],q[1]-p[1]),off=q[0]-p[0]>=0?1:-1,steep=Math.abs(q[0]-p[0])<l*.2,rise=(q[1]-p[1])*off/l,mx=(p[0]+q[0])/2+(steep?8:13*rise),my=(p[1]+q[1])/2+(steep?4:-9*Math.abs(q[0]-p[0])/l+3);if(!t)return '';
  return line(p[0],p[1],lerp(p[0],q[0],t),lerp(p[1],q[1],t),'var(--paper)',6)+line(p[0],p[1],lerp(p[0],q[0],t),lerp(p[1],q[1],t),Math.abs(f)<1e-9*big?MUTED:f>0?BLUE:WARM,Math.abs(f)<1e-9*big?1.5:2+4*Math.abs(f)/big,Math.abs(f)<1e-9*big?dash:'')+(label&&t===1?text(mx,my,say(Math.abs(f)),steep?'start':rise>.2?'start':rise<-.2?'end':'middle',Math.abs(f)<1e-9*big?MUTED:f>0?BLUE:WARM):'')}).join('')+model.nodes.map((_,i)=>`<circle cx="${n(at(i)[0])}" cy="${n(at(i)[1])}" r="5" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`).join('');
 const max=r.force.reduce((a,f,k)=>Math.abs(f)>Math.abs(r.force[a])+1e-9?k:a,0),hung=model.sup.some(([,k])=>k==='top'),steps=hung?[]:[{say:'Free the whole truss first. Balance gives the support forces: '+r.reactions.filter(q=>Math.abs(q.force)>1e-9*big).map(q=>show(Math.abs(q.force))+' at '+name(q.at)).join(', ')+'.',draw:u=>still.svg+push(u)}];
 if(zero.length)steps.push({say:`The balance of a single joint shows which bars carry nothing here: ${zero.map(bar).join(', ')}.`,draw:u=>still.svg+push(1)+zero.map(k=>line(...at(model.bars[k][0]),...at(model.bars[k][1]),WARM,3+4*Math.sin(Math.PI*u))).join('')});
 steps.push({say:(hung?'Free the lowest joint and balance it. Blue':'Then go from joint to joint. Blue')+' bars are pulled, brown bars are pressed. A thick bar carries more.',draw:u=>still.svg+push(1)+colour(u,false)});
 steps.push({say:`The bar forces${unit?' in '+unit:''}. ${bar(max)} carries the most: ${show(Math.abs(r.force[max]))}, as a ${r.force[max]>0?'pull':'push'}.`,draw:u=>still.svg+push(1)+colour(1,true).replace(/^/,`<g opacity="${n(.3+.7*u)}">`)+'</g>'});
 return {size:still.size,label:still.label,steps};
}
const outline=(p,w=2.5)=>pathOf(p,WARM,w,dash),frameOf=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
function lap(args){
 const still=plainDraw('lap',args),two=args.double!==undefined;
 return {size:still.size,label:still.label,load:u=>{const g=8*u,pin=two?[[146,42],[146,79],[146+g,79],[146+g,101],[146,101],[146,138],[170,138],[170,101],[170+g,101],[170+g,79],[170,79],[170,42],[146,42]]:[[146,52],[146,88],[146+g,89],[146+g,126],[170+g,126],[170+g,89],[170,88],[170,52],[146,52]];return still.svg+outline(frameOf(120+g,two?79:89,190,22))+pathOf(pin,WARM,2.5)}};
}
function punch(args){
 const still=plainDraw('punch',args);
 return {size:still.size,label:still.label,load:u=>still.svg+outline(frameOf(150,40+20*u,60,78))+pathOf(frameOf(150,120+20*u,60,26),WARM,2.5)};
}
function scarf(args){
 const still=plainDraw('scarf',args);
 return {size:still.size,label:still.label,load:u=>{const [dx,dy]=[14*u,-8*u];return still.svg+outline([[140+dx,110+dy],[226+dx,60+dy],[290+dx,60+dy],[290+dx,110+dy],[140+dx,110+dy]])}};
}
function taper(args){
 const still=plainDraw('taper',args);
 return {size:still.size,label:still.label,load:u=>still.svg+outline([[70,50],[290+16*u,78+3*u],[290+16*u,122-3*u],[70,150],[70,50]])};
}
function fan(args){
 const still=plainDraw('fan',args);if(args.P==='P = 0')return null;const t=Math.tan(parseFloat(args.angle)*rad),d=Math.min(134,100*t),y=130-d/t;
 return {size:still.size,label:still.label,load:u=>still.svg+[180-d,180,180+d].map(x=>line(x,y,180,130+18*u,WARM,2.5,dash)).join('')+dot(180,130+18*u,WARM,5)};
}
// The point of the test runs along the curve. With "back", the load is taken off again after yield.
function curve(args){
 const still=plainDraw('curve',args),bez=(p,a)=>((1-a)**2*p[0]+2*a*(1-a)*p[1]+a*a*p[2]),at=v=>v<=1?[50+40*v,200-110*v]:v<=2?[bez([90,150,220],v-1),bez([90,50,48],v-1)]:[bez([220,280,310],v-2),bez([48,50,78],v-2)],end=args.back===undefined?3:args.area!==undefined?1:1.72;
 return {size:still.size,label:still.label,follow:'Follow the test',load:u=>{const last=args.back===undefined?1:.7,p=[];for(let i=0;i<=40;i++)p.push(at(Math.min(u/last,1)*end*i/40));if(u>last){const w=(u-last)/(1-last),[x,y]=at(end);p.push([lerp(x,x-(200-y)*54/149,w),lerp(y,200,w)])}return still.svg+pathOf(p,WARM,3)+dot(...p.at(-1),WARM,7)}};
}
// Shear stress over the height of a section: V in kN, parts as rectangles.
function shearing({V,parts}){
 const v=amount(V)?.x,P=parts.split(' / ').map(p=>p.split(' ').map(Number)),still=plainDraw('section',{parts}),W=Math.max(...P.map(p=>p[0]+p[2])),H=Math.max(...P.map(p=>p[1]+p[3])),k=Math.min(150/W,130/H),Y=y=>16+y*k;
 const A=P.reduce((s,p)=>s+p[2]*p[3],0),c=P.reduce((s,p)=>s+p[2]*p[3]*(p[1]+p[3]/2),0)/A,I=P.reduce((s,[,y,w,h])=>s+w*h**3/12+w*h*(y+h/2-c)**2,0);
 const tau=y=>{const Q=P.reduce((s,[,t,w,h])=>{const b=Math.min(y,t+h);return b<=t?s:s+w*(b-t)*(c-(b+t)/2)},0),b=P.reduce((s,[,t,w,h])=>s+(y>=t&&y<t+h?w:0),0);return b?v*1000*Q/(I*b):0};
 const ys=[0,...P.flatMap(p=>[p[1]-1e-6*H,p[1],p[1]+p[3]-1e-6*H]),c,...Array.from({length:41},(_,i)=>H*i/40.0001)].filter(y=>y>=0&&y<=H).sort((a,b)=>a-b),top=Math.max(...ys.map(tau)),shape=u=>pathOf([[300,Y(0)],...ys.map(y=>[300+48*u*tau(y)/top,Y(y)]),[300,Y(H)]],WARM,2.5)+line(300,Y(0),300,Y(H),INK,1.5),axis=line(60,Y(c),350,Y(c),MUTED,1.5,dash);
 return {size:[380,Math.ceil(Y(H)+14)],label:'A cross-section and its shear stress',steps:[
  {say:'At the top and bottom edge, the shear stress is zero, because nothing holds the free surface.',draw:u=>still.svg+axis+line(300,Y(0),300,Y(H),INK,1.5)+dot(300,Y(0),WARM,2+4*u)+dot(300,Y(H),WARM,2+4*u)},
  {say:`Between them it grows with the area that lies outside the cut. It is largest at the neutral axis: ${say(tau(c))} MPa.`,draw:u=>still.svg+axis+shape(u)},
  {say:`The mean V/A is only ${say(v*1000/A)} MPa. The peak is ${say(tau(c)*A/(v*1000))} times as large.`,draw:u=>still.svg+axis+shape(1)+line(300+48*v*1000/A/top,Y(0),300+48*v*1000/A/top,lerp(Y(0),Y(H),u),BLUE,2,dash)}]};
}
// Torsion of a round section: T in N·m, D and d in mm.
function twist({T,D,d='0'}){
 const t=amount(T).x,o=Number(D),i=Number(d),J=Math.PI*(o**4-i**4)/32,top=t*1000*o/2/J,R=72,r=R*i/o,cx=110,cy=96,ring=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+(i?`<circle cx="${cx}" cy="${cy}" r="${n(r)}" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`:dot(cx,cy,INK,3));
 const arrows=u=>[0,90,180,270].map(a=>[1,.6,.3].filter(f=>f*R>=r).map(f=>{const x=cx+f*R*Math.cos(a*rad),y=cy-f*R*Math.sin(a*rad),l=30*f*u;return l>8?arrow(x,y,x-l*Math.sin(a*rad),y-l*Math.cos(a*rad),WARM,2):''}).join('')).join('');
 const X=v=>225+v/o*2*115,graph=u=>line(225,150,345,150,MUTED,1.5)+line(225,150,225,40,MUTED,1.5)+text(345,170,'radius','end',MUTED)+text(231,36,'τ','start',MUTED)+pathOf([[X(i/2),150],[X(i/2),150-100*u*i/o],[X(o/2),150-100*u],[X(o/2),150]],WARM,2.5);
 return {size:[380,190],label:'A round section under torsion',steps:[
  {say:`The section turns as one piece, so the shear grows with the radius. ${i?'The hole carries nothing.':'The axis carries nothing.'}`,draw:u=>ring+arrows(u)},
  {say:`J = π(D⁴${i?' − d⁴':''})/32 = ${say(J/1e6)} × 10⁶ mm⁴.`,draw:u=>ring+arrows(1)+`<circle cx="${cx}" cy="${cy}" r="${n((R+r)/2)}" fill="none" stroke="${BLUE}" stroke-opacity="${n(.35*u)}" stroke-width="${n(R-r)}"/>`},
  {say:`At the surface: τ = T·r/J = ${say(top)} MPa.`+(i?` At the hole: ${say(top*i/o)} MPa.`:''),draw:u=>ring+arrows(1)+graph(u)}]};
}
// A rectangular section from first yield to full yield.
function plastic({M}){
 const m=amount(M),x0=250,block=(e,w=1)=>{const p=[];for(let i=0;i<=40;i++){const z=i/20-1;p.push([x0+70*w*Math.max(-1,Math.min(1,z/e)),96+z*72])}return pathOf([[x0,24],...p,[x0,168]],WARM,2.5)},base=`<rect x="60" y="24" width="72" height="144" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+line(40,96,340,96,MUTED,1.5,dash)+line(x0,24,x0,168,INK,1.5),zone=e=>[24,96+72*e].map(y=>`<rect x="60" y="${n(y)}" width="72" height="${n(72*(1-e))}" fill="${WARM}" fill-opacity=".35"/>`).join('');
 return {size:[380,190],label:'A rectangular section and its bending stress up to full yield',steps:[
  {say:`At ${say(m.x)} ${m.unit}, only the edges have reached the yield stress.`,draw:u=>base+block(1,u)},
  {say:'With more moment, the outer layers yield. They cannot take more stress, so the inner layers must help.',draw:u=>base+zone(1-.5*u)+block(1-.5*u)},
  {say:`In the end, the whole section yields: 1.5 times the first moment, ${say(1.5*m.x)} ${m.unit}.`,draw:u=>base+zone(.5-.49*u)+block(.5-.49*u)}]};
}
// Forces on a block that rests on a slope: what friction must supply, and what it can supply.
function slope(args){
 const still=plainDraw('slope',{...args,mu:undefined}),th=parseFloat(args.angle)*rad,W=amount(args.W),mu=Number(args.mu),P=amount(args.P)?.x??0,H=amount(args.H)?.x??0;if(!W||!(mu>=0)||!th||(args.P!==undefined&&!amount(args.P))||(args.H!==undefined&&!amount(args.H)))return null;
 const c=Math.cos(th),d=Math.sin(th),N=W.x*c+H*d,need=W.x*d-P-H*c,can=mu*N,u0=128,h=+(args.high??40),at=(u,v)=>[70+u*c-v*d,212-u*d-v*c],q=at(u0,h/2),k=62/W.x,show=v=>say(v)+' '+W.unit,foot=at(u0,0),big=Math.max(Math.abs(need),can,1e-9);
 const split=u=>still.svg+arrow(...q,q[0]-62*d*c*u-.01,q[1]+62*d*d*u,BLUE)+(u>.2?arrow(...q,q[0]+62*c*d*u,q[1]+62*c*c*u,MUTED):'');
 const bars=u=>text(16,24,'needs','start')+text(16,46,'can give','start')+`<rect x="84" y="13" width="${n(150*Math.abs(need)/big*u)}" height="13" fill="${WARM}"/><rect x="84" y="35" width="${n(150*can/big*u)}" height="13" fill="${BLUE}"/>`;
 return {size:still.size,label:still.label,steps:[
  {say:`Split the weight. Along the slope: ${show(W.x*d)}. Across it: ${show(W.x*c)}.`,draw:split},
  {say:`The slope presses back with N = ${show(N)}, so friction can give up to μN = ${show(can)}.`,draw:u=>split(1)+(u>.2?arrow(foot[0]+44*u*d,foot[1]+44*u*c,...foot):'')+(u>.3?text(foot[0]+44*d+8,foot[1]+44*c+4,'N','start',BLUE):'')},
  {say:Math.abs(Math.abs(need)-can)<2e-3*big?`For rest, friction must give ${show(Math.abs(need))}. This is just the limit.`:`For rest, friction would have to give ${show(Math.abs(need))}. ${Math.abs(need)<can?'This is less than the limit, so the block stays.':'This is more than the limit, so the block slides.'}`,draw:u=>split(1)+bars(u)}]};
}
// The push grows, and the force from the floor moves to the edge.
function push(args){
 const still=plainDraw('push',args);if(args.angle!==undefined)return null;
 return {size:still.size,label:still.label,follow:'Push harder',load:u=>still.svg+arrow(174+40*u,238,174+40*u,200)+(u>.12?arrow(218,190,218-46*u,190):'')};
}
// The pull changes along the rope. Every piece adds a share of the pull that is already there.
function belt(args){
 const still=plainDraw('belt',args),mu=Number(args.mu),wrap=Number(args.wrap??180);if(!(mu>0))return null;
 const a=wrap*rad,all=Math.exp(mu*a),at=(t,r)=>[180+r*Math.cos(t),110-r*Math.sin(t)],shape=(u,f)=>{const o=[];for(let i=0;i<=60;i++){const t=a*(1-u*i/60);o.push(at(t,62+42*f(t)))}return pathOf([...o,at(a*(1-u),60)],WARM,2.5)},f=t=>Math.exp(-mu*t);
 return {size:still.size,label:still.label,steps:[
  {say:'Take a small piece of the rope. It presses on the drum, and friction adds a small share to the pull.',draw:u=>still.svg+pathOf(Array.from({length:9},(_,i)=>at(a*.5+(i-4)*.06,58)),WARM,8)+(u>.3?arrow(...at(a*.5,58+34*u),...at(a*.5,62)):'')},
  {say:'Each further piece adds a share of a larger pull. So the pull grows faster and faster along the rope.',draw:u=>still.svg+shape(Math.max(.02,u),f)},
  {say:`Over ${wrap}° with μ = ${args.mu}, the ratio of the pulls is e^(μθ) = ${say(all)}.`.replace('e^(μθ)','exp(μθ)'),draw:()=>still.svg+shape(1,f)}]};
}
function drive(args){
 const still=plainDraw('drive',args);
 return {size:still.size,label:still.label,follow:'Drive the wedge',load:u=>{const g=34*u,y=g*.2105;return still.svg+outline([[110-g,190],[300-g,190],[300-g,150],[110-g,190]])+outline([[150,181.6-y],[230,164.7-y],[230,70-y],[150,70-y],[150,181.6-y]])}};
}
function ladder(args){
 const still=plainDraw('ladder',args);
 return {size:still.size,label:still.label,follow:'Let it slip',load:u=>{const x=110-34*u,y=200-Math.sqrt(40000-(230-x)**2);return still.svg+line(x,200,230,y,WARM,3,dash)}};
}
// Centroid and second moment of a section made of rectangles, part by part. Heights count from the base.
function centre({parts,unit='mm',only=''}){
 const P=parts.split(' / ').map(p=>p.split(' ').map(Number)).map(([x,y,w,h,hole])=>({x,y,w,h,s:hole===undefined?1:-1})),W=Math.max(...P.map(p=>p.x+p.w)),H=Math.max(...P.map(p=>p.y+p.h)),k=Math.min(150/W,130/H),X=v=>150+(v-W/2)*k,Y=v=>16+v*k,still=plainDraw('section',{parts});
 const A=P.reduce((t,p)=>t+p.s*p.w*p.h,0),c=P.reduce((t,p)=>t+p.s*p.w*p.h*(p.y+p.h/2),0)/A,up=p=>H-p.y-p.h/2,own=P.reduce((t,p)=>t+p.s*p.w*p.h**3/12,0),far=P.reduce((t,p)=>t+p.s*p.w*p.h*(p.y+p.h/2-c)**2,0),sum=f=>P.map((p,i)=>(p.s<0?'− ':i?'+ ':'')+f(p)).join(' '),name=i=>String(i+1),low=(p,i)=>Y(p.y+p.h/2)+5+(P.slice(0,i).some(o=>Math.abs(Y(o.y+o.h/2)-Y(p.y+p.h/2))<16)?20:0);
 const marks=u=>P.map((p,i)=>dot(X(p.x+p.w/2),Y(p.y+p.h/2),p.s<0?WARM:INK,2+4*u)+(u>.5?text(X(W)+22,low(p,i),`${name(i)}: ${p.s<0?'−':''}${say(p.w*p.h)} ${unit}²`,'start',p.s<0?WARM:INK):'')).join(''),axis=u=>line(X(0)-14,Y(c),lerp(X(0)-14,X(W)+14,u)+.01,Y(c),WARM,2.5);
 const steps=[{say:`Split the section into simple parts. Each one has an area and a centroid${P.some(p=>p.s<0)?'. A hole counts as a negative area':''}.`,draw:u=>still.svg+marks(u)},
  {say:`Balance the parts: ȳ = (${sum(p=>`${say(p.w*p.h)} × ${say(up(p))}`)})/${say(A)} = ${say(H-c)} ${unit} above the base.`,draw:u=>still.svg+marks(1)+axis(u)}];
 if(only==='')steps.push({say:`Each part has its own I about its own centroid. Together: ${say(own/1e6)} × 10⁶ ${unit}⁴.`,draw:u=>still.svg+axis(1)+P.map(p=>line(X(p.x)-5,Y(p.y+p.h/2),lerp(X(p.x)-5,X(p.x+p.w)+5,u),Y(p.y+p.h/2),BLUE,2,dash)).join('')},
  {say:`${far<1e-6*own?'All parts have their centroid on the common axis, so no A·d² is needed.':`Then add A·d² for the distance of each part from the common axis: ${say(far/1e6)} × 10⁶ ${unit}⁴.`} Together, I = ${say((own+far)/1e6)} × 10⁶ ${unit}⁴.`,draw:u=>still.svg+axis(1)+P.map(p=>{const x=X(p.x+p.w/2),a=Y(c),b=Y(p.y+p.h/2);return Math.abs(b-a)>9?both(x,a,x,lerp(a,b,Math.max(.3,u)),BLUE):''}).join('')});
 return {size:[390,Math.ceil(Y(H)+14)],label:'A cross-section made of simple parts',steps};
}
// A free-body diagram, step by step. R: "x y angle label: words / …" are the forces from outside, with > before the label for a push that ends at the place; rays: "x1 y1 x2 y2 / …" are lines of action.
function rig(args){
 const {R,rays='',first='Choose the body. Cut it free from everything that touches it.',...rest}=args;if(!R)return null;
 const still=plainDraw('rig',rest),{at,rows}=rigPlan(rest),body=/<g data-body="">.*?<\/g>/.exec(still.svg)[0],F=rows(R,3).map(([x,y,a,t])=>{const i=t.indexOf(': ');return {x,y,a,l:t.slice(0,i),say:t.slice(i+2)}}),L=rows(rays,4);
 const force=(f,u)=>{const [p,q]=at(f.x,f.y),c=Math.cos(f.a*rad),d=Math.sin(f.a*rad),l=14+42*u,push=f.l[0]==='>',g=push?-1:1,flat=Math.abs(c)>.5,X=p+g*c*l,Y=q-g*d*l;return (push?arrow(X,Y,p,q,BLUE):arrow(p,q,X,Y,BLUE))+(u>.6?text(X+(flat?0:9),Y+(flat?-9:g*d<0?2:4),f.l.replace('>',''),flat?'middle':'start',BLUE):'')};
 const ray=u=>L.map(([a,b,c,d])=>line(...at(a,b),...at(lerp(a,c,u)+1e-9,lerp(b,d,u)),MUTED,1.5,dash)).join(''),done=i=>F.slice(0,i).map(f=>force(f,1)).join('');
 return {size:still.size,label:still.label,steps:[{say:first,draw:u=>fade(1-.88*u,still.svg)+body},...F.map((f,i)=>({say:f.say,draw:u=>(i===F.length-1?ray(1):'')+body+done(i)+force(f,u)}))]};
}
// A rolling wheel: its velocity is a shift and a turn. Without steps=1 the figure only rolls.
function roll({steps,...args}){
 const still=plainDraw('roll',args),x=180,y=112,R=62,k=46,start=Number(args.at??90)*rad,wheel=(X,a)=>`<circle cx="${n(X)}" cy="${y}" r="${R}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2.5"/>`+line(X,y,X+R*Math.cos(a),y-R*Math.sin(a),INK,1.5)+dot(X+R*Math.cos(a),y-R*Math.sin(a),INK,6),road=line(20,y+R,350,y+R,INK,4);
 const load=u=>{const X=t=>90+190*t,a=t=>start-190*t/R,p=t=>[X(t)+R*Math.cos(a(t)),y-R*Math.sin(a(t))];return road+pathOf(Array.from({length:41},(_,i)=>p(u*i/40)),WARM,2,dash)+wheel(X(u),a(u))};
 if(!steps)return {size:still.size,label:still.label,follow:'Let it roll',load};
 const A=[0,45,90,135,180,225,270,315].map(d=>d*rad).concat(start),pt=a=>[x+R*Math.cos(a),y-R*Math.sin(a)],arrows=(f,c,w=2.2)=>A.map(a=>{const [p,q]=pt(a),[e,g]=f(a);return Math.hypot(e,g)<3?'':arrow(p,q,p+e,q-g,c,a===start?3.5:w)}).join('');
 const shift=u=>()=>[k*u,0],turn=u=>a=>[k*u*Math.sin(a),-k*u*Math.cos(a)],all=u=>a=>[k*(1+u*Math.sin(a)),-k*u*Math.cos(a)],base=road+wheel(x,start);
 return {size:still.size,label:still.label,steps:[{say:'First the shift: every point moves forwards with the speed v of the centre.',draw:u=>base+arrows(shift(Math.max(.1,u)),BLUE)},{say:'Then the turn: every point of the rim moves along the rim with ωr. Without slipping, ωr = v.',draw:u=>base+arrows(turn(Math.max(.1,u)),WARM)},{say:'Add both. The lowest point is at rest, and the top moves with 2v. Each velocity stands at a right angle to the line from the lowest point.',draw:u=>base+arrows(all(u),BLUE)+line(...pt(-Math.PI/2),...pt(start),MUTED,1.5,dash)+dot(...pt(-Math.PI/2),WARM,6)}]};
}
function crank(args){
 const rest=args,still=plainDraw('crank',rest),{O,A,B,k,b}=crankPlan(rest),at=Number(rest.angle),r=Number(rest.r),l=Number(rest.l),C=[B[0],O[1]-k*b*Math.tan(at*rad)],load=u=>move(at+360*u);
 const move=d=>{const a=d*rad,p=[O[0]+k*r*Math.cos(a),O[1]-k*r*Math.sin(a)],q=[O[0]+k*(r*Math.cos(a)+Math.sqrt(l*l-(r*Math.sin(a))**2)),O[1]];return line(O[0]-20,O[1]+15,350,O[1]+15,MUTED,1.5)+line(...O,...p,WARM,6)+line(...p,...q,BLUE,6)+box(q[0]-15,q[1]-14,30,28)+dot(...O)+dot(...p)+dot(...q)};
 const steps=Math.abs(Math.sin(at*rad))<.05?[{say:'The crank pin moves straight up, at a right angle to the crank.',draw:u=>still.svg+arrow(...A,A[0],A[1]-16-34*u)},{say:'The piston is at its end point. It is at rest for a moment, so the rod turns about the piston: rω = l·ω of the rod.',draw:u=>still.svg+arrow(...A,A[0],A[1]-50)+dot(...B,WARM,5+4*u)}]:
  [{say:'The crank pin moves at a right angle to the crank. The piston moves along its guide.',draw:u=>{const c=Math.cos(at*rad),d=Math.sin(at*rad),L=16+30*u;return still.svg+arrow(...A,A[0]-L*d,A[1]-L*c)+arrow(B[0]-15,B[1],B[0]-15-L,B[1])}},{say:'Draw a right angle to each velocity. Both lines meet at the instantaneous centre C of the rod.',draw:u=>still.svg+line(...A,lerp(A[0],C[0],u)+.01,lerp(A[1],C[1],u),MUTED,1.8,dash)+line(...B,B[0],lerp(B[1],C[1],u)+.01,MUTED,1.8,dash)+(u>.95?dot(...C,WARM,6)+text(C[0]+10,C[1]+5,'C','start',WARM):'')},{say:'Both speeds belong to one turn about C. So they have the same ratio as their distances from C.',draw:()=>still.svg+line(...A,...C,WARM,2.5)+line(...B,...C,WARM,2.5)+dot(...C,WARM,6)+text(C[0]+10,C[1]+5,'C','start',WARM)}];
 return {size:still.size,label:still.label,follow:'Turn the crank',load,steps};
}
function slide(args){
 const still=plainDraw('slide',args),{A,B,k}=slidePlan(args),C=[A[0],B[1]],M=[(A[0]+B[0])/2,(A[1]+B[1])/2],x=Number(args.foot),y=Number(args.tall),l=Math.hypot(x,y);
 const cross=line(...A,...C,MUTED,1.8,dash)+line(...B,...C,MUTED,1.8,dash)+dot(...C,WARM,6)+text(C[0]+10,C[1]+5,'C','start',WARM),d=[y/l,x/l];
 return {size:still.size,label:still.label,follow:'Let it slide',load:u=>{const a=lerp(x,Math.min(l*.94,x+(l-x)*.8),u),p=slidePlan({foot:a,tall:Math.sqrt(l*l-a*a)});return line(60,212,330,212,INK,4)+line(90,20,90,212,INK,4)+line(...A,...B,MUTED,2,dash)+line(...p.A,...p.B,BLUE,6)},steps:[
  {say:'The foot moves level, the top moves straight down.',draw:u=>still.svg+arrow(...B,B[0],B[1]+16+34*u,WARM)},
  {say:'Draw a right angle to each velocity. The lines meet at C. The whole ladder turns about C at this moment.',draw:u=>u<.95?still.svg+line(...A,A[0],lerp(A[1],C[1],u)+.01,MUTED,1.8,dash)+line(...B,lerp(B[0],C[0],u)+.01,B[1],MUTED,1.8,dash):still.svg+cross},
  {say:'Every other point moves at a right angle to its line from C, also the middle.',draw:u=>still.svg+cross+line(...C,...M,WARM,1.8)+arrow(...M,M[0]+(16+40*u)*d[0],M[1]+(16+40*u)*d[1])}]};
}
// The rod swings down. The angle follows from energy, so it starts slowly.
function swing({steps,...args}){
 const still=plainDraw('swing',args),from=Number(args.angle??0),up=from>45,x=180,y=up?175:60,end=up?0:-90,hinge=line(x-26,y-12,x-26,y+12,INK,4)+line(x-26,y,x,y,INK,3),rod=a=>line(x,y,x+118*Math.cos(a*rad),y-118*Math.sin(a*rad),BLUE,8)+dot(x,y,INK,6),at=u=>lerp(from,end,u*u);
 const out={size:still.size,label:still.label,follow:'Let it fall',load:u=>hinge+rod(at(u))+pathOf(Array.from({length:21},(_,i)=>{const a=lerp(from,at(u),i/20);return [x+118*Math.cos(a*rad),y-118*Math.sin(a*rad)]}),MUTED,1.5,dash)};
 if(steps){const m=a=>[x+59*Math.cos(a*rad),y-59*Math.sin(a*rad)],p=m(from),q=m(end);out.steps=[{say:'Watch the centre of mass, in the middle of the rod. Only its height counts for the weight.',draw:u=>hinge+rod(at(u))+dot(...m(at(u)),WARM,7)},{say:'It drops by half the length: mg·L/2. This energy goes into turning about the hinge, ½·(mL²/3)·ω².',draw:u=>hinge+rod(end)+fade(.3,rod(from))+dot(...p,WARM,5)+dot(...q,WARM,7)+both(x+80,p[1],x+80,lerp(p[1],q[1],Math.max(.2,u)),WARM)+text(x+88,(p[1]+q[1])/2+5,'L/2','start',WARM)},{say:'The tip has the full length as its arm, so it moves twice as fast as the middle.',draw:u=>{const e=[x+118*Math.cos(end*rad),y-118*Math.sin(end*rad)],g=20+40*u;return hinge+rod(end)+(up?arrow(...e,e[0],e[1]+g*.4,BLUE):arrow(...e,e[0]-g,e[1],BLUE)+arrow(...q,q[0]-g/2,q[1],BLUE))}}]}
 return out;
}
// Bodies on equal ramps. The way grows with t² and with 1/(1 + k), where I = k·m·r².
const inertia={ring:1,disc:.5,ball:.4,block:0};
function race(args){
 const {steps,...rest}=args,still=plainDraw('race',rest),K=rest.kinds.split(','),best=Math.min(...K.map(k=>inertia[k])),way=(k,u)=>Math.min(1,u*u*(1+best)/(1+inertia[k]));
 const at=u=>K.map((k,i)=>{const y=20+i*78;return line(40,y+22,330,y+68,INK,3)+roller(k,way(k,u),y)+text(44,y+50,k,'start')}).join(''),share=(k,u)=>{const t=1/(1+inertia[k]);return [t*u,(1-t)*u]};
 if(!steps)return {size:still.size,label:still.label,follow:'Let it roll',load:u=>K.map((k,i)=>line(40,42+i*78,330,88+i*78,INK,3)+roller(k,u*u,20+i*78)).join('')};
 return {size:still.size,label:still.label,steps:[{say:K.length>1?'All start together. They need the same energy per kilogram, but they share it in different ways.':'The body rolls. The height gives it energy, and friction takes nothing away.',draw:at},{say:'Blue goes into moving forwards, orange into turning. '+K.map(k=>`${k[0].toUpperCase()+k.slice(1)}: ${Math.round(100/(1+inertia[k]))}% forwards`).join(', ')+'.',draw:u=>K.map((k,i)=>{const [f,t]=share(k,Math.max(.05,u)),y=34+i*78;return text(40,y+4,k,'start')+`<rect x="100" y="${y-12}" width="${n(230*f)}" height="24" fill="${BLUE}"/><rect x="${n(100+230*f)}" y="${y-12}" width="${n(230*t)}" height="24" fill="${WARM}"/>`}).join('')}]};
}
// Slow cooling of a steel: the first phase grows on the grain boundaries, the rest turns into pearlite.
function iron({c}){
 if(c===undefined)return null;const C=Number(c),still=plainDraw('iron',{c}),{X,Y,hot}=ironPlan,low=C<=.77,name=low?'ferrite':'cementite',last=low?(.77-C)/.75:(C-.77)/5.9;
 const first=T=>{if(T>=hot(C))return 0;if(T<=727)return last;if(!low)return last*(hot(C)-T)/(hot(C)-727);const g=.77*(912-T)/185;return (g-C)/(g-.02)};
 const at=T=>still.svg+dot(X(C),Y(T),WARM,6)+grains(C,first(T),T<=727?1:0);
 return {size:still.size,label:still.label,follow:'Cool it slowly',load:u=>at(lerp(945,615,u)),steps:[
  {say:`At a high temperature, all is austenite. It holds all ${c}% of carbon.`,draw:()=>at(945)},
  {say:Math.abs(C-.77)<.01?'No other phase forms first.':`Below the upper line, ${name} forms at the grain boundaries. The carbon of the austenite moves to 0.77%.`,draw:u=>at(lerp(Math.min(945,hot(C)+5),728,u))},
  {say:`At 727 °C, the rest turns into pearlite. The share of pearlite is ${say(100*(1-last))}%, by the lever rule: `+(low?`(${c} − 0.02)/(0.77 − 0.02).`:`(6.67 − ${c})/(6.67 − 0.77).`),draw:u=>u<.4?at(728):at(700)}]};
}
function cell(args){const still=plainDraw('cell',args);return {size:still.size,label:still.label,follow:'Turn the cell',load:u=>plainDraw('cell',{...args,turn:String(25+180*u)}).svg}}
// A gas cycle: one point runs round both diagrams, and the piston follows the volume.
function gas(args){
 const still=plainDraw('gas',args),{pv,ts,steps,P,piston}=gasPlan(args),N=steps.length,spot=(i,u)=>{const p=steps[i].pts,j=Math.min(23,Math.floor(u*24)),w=u*24-j;return [0,1].map(c=>lerp(p[j][c],p[j+1][c],w))};
 const hot=Math.max(...steps.flatMap(x=>x.pts).map(q=>q[0]*q[1])),here=q=>dot(...pv(q),WARM,6)+dot(...ts(q),WARM,6)+(piston?`<rect x="24" y="192" width="${n(pv(q)[0]-24)}" height="24" fill="${WARM}" fill-opacity="${n(10*(.1+.6*q[0]*q[1]/hot))/10}"/>`+line(24,190,24,218,INK,3)+line(24,190,170,190,INK,2)+line(24,218,170,218,INK,2)+line(pv(q)[0]+3,191,pv(q)[0]+3,217,INK,6)+line(pv(q)[0]+3,204,pv(q)[0]+28,204,INK,3):'');
 const part=(i,u)=>{const p=steps[i].pts.slice(0,Math.max(2,Math.round(u*24)+1));return pathOf(p.map(pv),WARM,4)+pathOf(p.map(ts),WARM,4)},words=i=>{const {how,pts}=steps[i],a=pts[0],b=pts.at(-1),T=q=>q[0]*q[1];
  return {s:b[0]>a[0]?'Compress without heat. Pressure and temperature rise, the entropy stays.':'Expand without heat. The gas gives work, and its temperature falls.',v:T(b)>T(a)?'Add heat at constant volume. The pressure jumps, and no work is done.':'Reject heat at constant volume, back to the start.',p:T(b)>T(a)?'Add heat at constant pressure. The gas expands and gets hotter.':'Reject heat at constant pressure, back to the start.',T:b[1]>a[1]?'Expand at constant temperature. Heat flows in and leaves as work.':'Compress at constant temperature. Heat flows out.'}[how]};
 const heat=(f,g,c)=>{const loop=steps.flatMap(x=>x.pts).map(f);return `<path d="M${loop.map(q=>q.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${n(g*3)/10}"/>`};
 return {size:still.size,label:still.label,follow:'Run the cycle',load:u=>{const x=Math.min(N-1e-6,u*N),i=Math.floor(x);return still.svg+here(spot(i,x-i))},steps:[...steps.map((_,i)=>({say:`${i+1} to ${(i+1)%N+1}: ${words(i)}`,draw:u=>still.svg+part(i,u)+here(spot(i,u))})),{say:'The area inside the loop is the work of one cycle on the left, and the same net heat on the right.',draw:u=>heat(pv,u,WARM)+heat(ts,u,WARM)+still.svg}]};
}
// A steam plant or a refrigerator: the point in the diagram and the machine it belongs to move together.
const STEAM={pump:'The pump raises the pressure of the water. This needs very little work.',boiler:'Heat turns the water into steam at constant pressure.',turbine:'The steam expands and gives work.',reheat:'The steam goes back to the boiler and gets hot again.',condenser:'The rest of the heat goes out, and the steam becomes water.',compress:'A mixture of water and steam is compressed. Real pumps cannot do this well.',compressor:'The compressor raises the pressure and the temperature of the vapour. This needs work.',valve:'The liquid passes the valve. The pressure falls, a part evaporates, and it gets cold. The enthalpy stays.',evaporator:'The cold mixture evaporates. It takes heat from the cold room.'};
function steam(args){
 const still=plainDraw('steam',args),{steps,S,cold,ends,x,plant:side}=steamPlan(args);
 if(ends){const [a,b]=ends.map(S),X=x??1,mid=a[0]+(b[0]-a[0])*X,go=u=>dot(lerp(a[0],mid,u),a[1],WARM,6);
  return {size:still.size,label:still.label,follow:cold?'Heat the liquid':'Heat the water',load:u=>{const z=lerp(a[0],b[0],u);return still.svg+line(a[0],a[1],z,a[1],WARM,4)+dot(z,a[1],WARM,6)},steps:[{say:`Start with ${cold?'liquid':'water'} that is just about to boil.`,draw:()=>still.svg+dot(...a,WARM,6)},{say:'The share of vapour is the way from the liquid line, divided by the full width.',draw:u=>still.svg+line(a[0],a[1],lerp(a[0],mid,u),a[1],WARM,4)+go(u)}]}}
 const N=steps.length,lens=steps.map(q=>q.pts.slice(1).map((p,i)=>Math.hypot(...S(p).map((v,c)=>v-S(q.pts[i])[c])))),spot=(i,u)=>{const p=steps[i].pts,all=lens[i].reduce((a,b)=>a+b,0);let l=u*all,j=0;while(j<lens[i].length-1&&l>lens[i][j])l-=lens[i][j++];const w=Math.min(1,l/(lens[i][j]||1)),A=S(p[j]),B=S(p[j+1]);return {at:[lerp(A[0],B[0],w),lerp(A[1],B[1],w)],done:[...p.slice(0,j+1).map(S),[lerp(A[0],B[0],w),lerp(A[1],B[1],w)]]}};
 const ring=(i,u)=>side?plant(cold,args.re,steps[i].how):'';
 return {size:still.size,label:still.label,follow:'Run the plant',load:u=>{const y=Math.min(N-1e-6,u*N),i=Math.floor(y);return still.svg+ring(i)+dot(...spot(i,y-i).at,WARM,6)},steps:steps.map((q,i)=>({say:`${i+1} to ${(i+1)%N+1}: ${q.how==='condenser'&&cold?'The hot vapour gives its heat to the outside air and becomes liquid.':STEAM[q.how]}`,draw:u=>{const z=spot(i,u);return still.svg+ring(i)+pathOf(z.done,WARM,4)+dot(...z.at,WARM,6)}}))};
}
// Moist air on its way through the chart.
const WEATHER={T:['Only the temperature rises. The water in the air stays the same, so the air gets relatively dry.','Only the temperature falls. The water in the air stays the same, and the air gets closer to its limit.'],wet:['Cool to the border: this is the dew point. From there on, water drips off, and the air follows the border.','Cool to the border: this is the dew point. From there on, water drips off, and the air follows the border.'],spray:['Water evaporates into the air and takes the heat from it. The enthalpy hardly changes.','Water evaporates into the air and takes the heat from it. The enthalpy hardly changes.'],steam:['Steam brings water into the air. The temperature hardly changes.','Steam brings water into the air. The temperature hardly changes.'],mix:['The mixture of two airs lies on the straight line between them, closer to the larger flow.','The mixture of two airs lies on the straight line between them, closer to the larger flow.']};
function air(args){
 const still=plainDraw('air',args),{steps,S}=airPlan(args),N=steps.length;if(!N)return {size:still.size,label:still.label};
 const spot=(i,u)=>{const Q=steps[i].pts.map(S),L=Q.slice(1).map((q,k)=>Math.hypot(q[0]-Q[k][0],q[1]-Q[k][1])),all=L.reduce((a,b)=>a+b,0);let l=u*all,j=0;while(j<L.length-1&&l>L[j])l-=L[j++];const w=Math.min(1,l/(L[j]||1)),p=[0,1].map(c=>lerp(Q[j][c],Q[j+1][c],w));return {p,done:[...Q.slice(0,j+1),p]}};
 return {size:still.size,label:still.label,follow:'Follow the air',load:u=>{const k=Math.min(N-1,Math.floor(u*N));return still.svg+dot(...spot(k,u*N-k).p,WARM,7)},steps:steps.map((q,i)=>({say:`${i+1} to ${i+2}: ${WEATHER[q.how][q.pts.at(-1)[0]<q.pts[0][0]?1:0]}`,draw:u=>{const z=spot(i,u);return still.svg+pathOf(z.done,WARM,4)+dot(...z.p,WARM,7)}}))};
}
// A bent tube: the pressure pushes one level down and the other one up.
function tube(args){
 const h=Number(args.h??0),full=Number(args.full??100),still=plainDraw('tube',args),at=(u,ask)=>plainDraw('tube',{...args,h:u,...(ask?{ask}:{ask:undefined})}).svg;
 const base={size:still.size,label:still.label,follow:'Raise the pressure',load:u=>at(u*full*.8,args.ask??' ')};
 return h?{...base,steps:[{say:'Without a difference in pressure, both levels are equal. The higher pressure pushes its side down.',draw:u=>at(h*u,' ')},{say:'At the lower level, both sides have the same pressure. So the column above it carries the difference: ρ·g·h.',draw:()=>at(h)}]}:base;
}
// Through the T-s diagram: the heat grows as the area under the line, down to 0 K.
const TURN={T:'The temperature stays constant. The heat is T times the change of entropy.',s:'No heat, no losses: the entropy stays constant.',c:'The temperature changes, so ds = c·dT/T. This gives a logarithm.',line:'The temperature changes evenly with the entropy. The heat is the area of a trapezium.',real:'No heat passes. Friction makes new entropy, so the line leans to the right.'};
function ts(args){
 const still=plainDraw('ts',args),{steps,S,closed}=heatPlan(args),N=steps.length,spot=(i,u)=>{const p=steps[i].pts,j=Math.min(23,Math.floor(u*24)),w=u*24-j;return [0,1].map(c=>lerp(p[j][c],p[j+1][c],w))};if(!N)return {size:still.size,label:still.label};
 const area=(i,u)=>{if(steps[i].how==='real')return '';const a=steps[i].pts.slice(0,Math.floor(u*24)+1).concat([spot(i,u)]).map(S);return `<path d="M${n(a[0][0])} 168L${a.map(q=>q.map(n).join(' ')).join('L')}L${n(a.at(-1)[0])} 168Z" fill="${WARM}" fill-opacity=".22"/>`};
 const list=steps.map((q,i)=>{const d=q.pts.at(-1)[1]-q.pts[0][1];return {say:`${i+1} to ${closed&&i===N-1?1:i+2}: ${TURN[q.how]}${q.how==='s'||q.how==='real'?'':d>0?' Heat goes in.':' Heat goes out.'}`,draw:u=>area(i,u)+still.svg+dot(...S(spot(i,u)),WARM,7)}});
 if(closed)list.push({say:'After one round, the area inside is the net heat. It equals the net work.',draw:u=>`<path d="M${steps.flatMap(q=>q.pts).map(q=>S(q).map(n).join(' ')).join('L')}Z" fill="${WARM}" fill-opacity="${n(u*3)/10}"/>`+still.svg});
 return {size:still.size,label:still.label,follow:'Follow the way',load:u=>{const k=Math.min(N-1,Math.floor(u*N));return still.svg+dot(...S(spot(k,u*N-k)),WARM,7)},steps:list};
}
// Heat between two bodies, and the entropy that each loses or gains.
function pair(args){
 const still=plainDraw('pair',args),A=Number(args.hot),B=Number(args.cold),ca=Number(args.Ca??Infinity),cb=Number(args.Cb??Infinity),flow=(u,on=true)=>Array.from({length:4},(_,i)=>{const w=(i/4+u*1.5)%1;return on?dot(134+80*w,90,WARM,4):''}).join('');
 const base={size:still.size,label:still.label,follow:'Let the heat flow',load:u=>still.svg+flow(u)};if(!Number.isFinite(A+B))return base;
 const both=Number.isFinite(ca)&&Number.isFinite(cb),end=both?(ca*A+cb*B)/(ca+cb):Number.isFinite(ca)?B:Number.isFinite(cb)?A:0,Q=both||Number.isFinite(ca)?ca*(A-(end||B)):Number.isFinite(cb)?cb*(A-B):parseFloat(args.Q);if(!Number.isFinite(Q))return base;
 const da=Number.isFinite(ca)?ca*Math.log(end/A):-Q/A,db=Number.isFinite(cb)?cb*Math.log(end/B):Q/B,g=da+db,k=50/Math.max(Math.abs(da),db),size=[360,300],y=226;
 const bar=(x,v,u,c,l,on)=>`<rect x="${x-20}" y="${n(v>0?y-v*k*u:y)}" width="40" height="${n(Math.abs(v)*k*u)}" fill="${c}" fill-opacity=".45" stroke="${c}" stroke-width="1.5"/>`+(on?text(x,v>0?y-v*k*u-7:y+Math.abs(v)*k*u+18,(v>0?'+':'')+say(v)):''),axis=still.svg+line(30,y,330,y,INK,1.5)+text(30,168,'ΔS in kJ/K','start',MUTED);
 return {...base,stepSize:size,steps:[
  {say:`${say(Q)} kJ leave the hot body. Its entropy falls.`,draw:u=>axis+flow(u)+bar(76,da,u,WARM,'',u>.6)},
  {say:'The same heat enters the cold body. T is lower there, so its entropy grows by more.',draw:u=>axis+flow(u)+bar(76,da,1,WARM,'',true)+bar(284,db,u,BLUE,'',u>.6)},
  {say:'The difference is new entropy. No heat flow over a gap of temperature can avoid it.',draw:u=>axis+bar(76,da,1,WARM,'',true)+bar(284,db,1,BLUE,'',true)+bar(180,g,u,INK,'',u>.6)}]};
}
// A gas on its way: the piston follows, and the work grows as the area under the line.
const WAY={p:'The pressure stays constant. The work is p times the change of volume.',v:'The volume stays constant. The piston does not move, so there is no work.',T:'The temperature stays constant. p·V keeps its value.',s:'No heat passes. The gas pays its work with its own energy.',n:'A real gas in a cylinder, between constant temperature and no heat: p·Vⁿ keeps its value.',line:'The pressure changes evenly with the volume. The area is a trapezium.'};
function path(args){
 const drawn=plainDraw('path',args),{steps,S,closed,P}=pathPlan(args),still={...drawn,svg:drawn.svg.replace(cylinder(S(P[0])[0]),'')},spot=(i,u)=>{const p=steps[i].pts,j=Math.min(23,Math.floor(u*24)),w=u*24-j;return [0,1].map(c=>lerp(p[j][c],p[j+1][c],w))},N=steps.length;
 const hot=Math.max(...steps.flatMap(x=>x.pts).map(q=>q[0]*q[1])),at=q=>dot(...S(q),WARM,7)+cylinder(S(q)[0],.1+.6*q[0]*q[1]/hot);
 const area=(i,u)=>{const a=steps[i].pts.slice(0,Math.floor(u*24)+1).concat([spot(i,u)]).map(S);return `<path d="M${n(a[0][0])} 168L${a.map(q=>q.map(n).join(' ')).join('L')}L${n(a.at(-1)[0])} 168Z" fill="${WARM}" fill-opacity=".22"/>`};
 const list=steps.map((q,i)=>({say:`${i+1} to ${closed&&i===N-1?1:i+2}: ${WAY[q.how]}${q.how==='v'?'':q.pts.at(-1)[1]>q.pts[0][1]?' The gas does work.':' Work goes into the gas.'}`,draw:u=>area(i,u)+still.svg+at(spot(i,u))}));
 if(closed)list.push({say:'After one round, the net work is the area inside the loop.',draw:u=>`<path d="M${steps.flatMap(q=>q.pts).map(q=>S(q).map(n).join(' ')).join('L')}Z" fill="${WARM}" fill-opacity="${n(u*3)/10}"/>`+drawn.svg});
 return {size:still.size,label:still.label,follow:'Move the piston',load:u=>{const x=Math.min(N-1e-6,u*N),i=Math.floor(x);return still.svg+at(spot(i,x-i))},steps:list};
}
// Flow through a machine: small parts of the fluid pass, faster where they should be.
function flow(args){
 const still=plainDraw('flow',args),two=t=>String(t??'').includes(' | '),fast=args.kind==='nozzle'?[1,2.2]:args.kind==='diffuser'?[2.2,1]:[1,1];
 const bits=(u,from,to)=>{let o='';const lane=(x0,x1,ys,speed)=>{for(const y of ys)for(let k=0;k<5;k++){const z=(k/5+u*2*speed)%1;o+=dot(lerp(x0,x1,z),y,WARM,4)}};if(from&&args.in)lane(8,88,two(args.in)?[82,118]:[100],fast[0]);if(to&&args.out)lane(208,284,two(args.out)?[82,118]:[100],fast[1]);return o};
 const steps=[{say:'Mass balance: in steady flow, as much goes out as comes in.',draw:u=>still.svg+bits(u,true,true)}];
 if(args.W||args.Q)steps.push({say:'Energy balance: what comes in with the flow, as heat and as work, also goes out.',draw:u=>still.svg+bits(u,true,true)+(args.W?`<circle cx="150" cy="165" r="${n(16+8*Math.sin(u*Math.PI*4))}" fill="none" stroke="${WARM}" stroke-width="2"/>`:'')+(args.Q?`<circle cx="150" cy="38" r="${n(16+8*Math.sin(u*Math.PI*4))}" fill="none" stroke="${WARM}" stroke-width="2"/>`:'')});
 else steps.push({say:{nozzle:'No work and no heat: the enthalpy that is lost appears as speed.',diffuser:'No work and no heat: the speed that is lost appears as enthalpy.',valve:'No work, no heat and little speed: the enthalpy stays the same.',mixer:'The flows share their energy. Weigh each enthalpy with its mass.'}[args.kind]??'Energy balance: the energy that comes in with the flow also goes out.',draw:u=>still.svg+bits(u,true,true)});
 return {size:still.size,label:still.label,follow:'Let it flow',load:u=>still.svg+bits(u,true,true),steps};
}
// Energy on its way between two reservoirs.
function engine(args){
 const still=plainDraw('engine',args),{pump,H,L,W}=enginePlan(args),bits=(u,which)=>{let o='';const go=(x1,y1,x2,y2,q)=>{const m=Math.max(0,Math.round(q/Math.max(H,1e-9)*8));for(let k=0;k<m;k++){const z=(k/m+u*2)%1;o+=dot(lerp(x1,x2,z)+(k%2?4:-4)*(x1===x2?1:0),lerp(y1,y2,z)+(k%2?4:-4)*(y1===y2?1:0),INK,2.6)}};
  if(which!=='W')(pump?go(110,94,110,46,H):go(110,46,110,94,H));if(which!=='W')(pump?go(110,196,110,146,L):go(110,146,110,196,L));if(pump)go(232,120,138,120,W);else go(136,120,228,120,W);return o};
 return {size:still.size,label:still.label,follow:'Run the machine',load:u=>still.svg+bits(u),steps:[{say:pump?'First law: the heat given to the hot side is the heat from the cold side plus the work.':'First law: the heat from the hot side leaves as work and as heat to the cold side.',draw:u=>still.svg+bits(u)},{say:pump?'Second law: heat goes from cold to hot only if you pay with work.':'Second law: some heat must always go to the cold side.',draw:u=>still.svg+bits(u)}]};
}
const scenes={...flowScenes,...heatScenes,...mechScenes,...partsScenes,...makeScenes,...shopScenes,...opsScenes,...ctrlScenes,...respScenes,...freqScenes,...stateScenes,...deepScenes,...researchScenes,...solveScenes,...modelScenes,...matrixScenes,...chanceScenes,...moveScenes,...mathsScenes,centre,rig,gas,steam,path,ts,pair,air,tube,flow,engine,iron,cell,roll,crank,slide,swing,race,slope,push,belt,drive,ladder,truss,lap,punch,scarf,taper,fan,curve,shearing,twist,plastic,bar,mohr,element,beam,shaft,steps,vessel,fatigue,cycle,yielding,stress,hang,parallel};
export const sceneNames=Object.keys(scenes);
export function scene(figure){return figure&&Object.hasOwn(scenes,figure.draw)?scenes[figure.draw](figure.args??{}):null}
// ---- Answers that are given on the figure
// value: the number or the list so far, or null. at(x, y) turns a place on the figure into a value.
export function acting(figure,act,value){
 const own=flowAct(figure,act,value)??heatAct(figure,act,value)??mechAct(figure,act,value)??partsAct(figure,act,value)??makeAct(figure,act,value)??shopAct(figure,act,value)??opsAct(figure,act,value)??ctrlAct(figure,act,value)??respAct(figure,act,value)??freqAct(figure,act,value)??stateAct(figure,act,value)??deepAct(figure,act,value)??researchAct(figure,act,value)??solveAct(figure,act,value)??modelAct(figure,act,value)??matrixAct(figure,act,value)??chanceAct(figure,act,value)??moveAct(figure,act,value)??mathsAct(figure,act,value);if(own)return own;
 if(act.kind==='turn'){
  const still=plainDraw('element',figure.args),v=value??0,p=(a,r)=>[180+r*Math.cos(a*rad),125-r*Math.sin(a*rad)],c=[45,135,225,315,45].map(a=>p(a+v,46*Math.SQRT2)),[nx,ny]=p(v,84);
  return {size:still.size,label:still.label,svg:`<g opacity=".45">${still.svg}</g>`+pathOf(c,INK,3)+line(180,125,nx,ny,INK,2)+dot(nx,ny,INK,9)+(v?text(...p(v/2,108),say(v)+'°'):''),at:(x,y)=>Math.atan2(125-y,x-180)/rad};
 }
 if(act.kind==='axis'){const still=plainDraw('section',figure.args),P=figure.args.parts.split(' / ').map(p=>p.split(' ').map(Number)),W=Math.max(...P.map(p=>p[0]+p[2])),H=Math.max(...P.map(p=>p[1]+p[3])),k=Math.min(150/W,130/H),v=value??0,x=150+W*k/2,y=16+(H-v)*k;return {size:still.size,label:still.label,svg:still.svg+line(150-W*k/2-14,y,x+14,y,INK,3)+dot(x+14,y,INK,9)+(v?text(150-W*k/2-20,y+5,say(v),'end'):''),at:(_,y)=>H-(y-16)/k}}
 if(act.kind==='aim'){const still=plainDraw('rig',figure.args),{at,joint}=rigPlan(figure.args),[p,q]=at(...joint),v=value??0,c=Math.cos(v*rad),d=Math.sin(v*rad);return {size:still.size,label:still.label,svg:still.svg+arrow(p,q,p+c*62,q-d*62,INK,4)+dot(p+c*62,q-d*62,INK,9)+text(p+c*62+(c<-.3?-14:14),q-d*62-10,say(v)+'°',c<-.3?'end':'start'),at:(x,y)=>(Math.atan2(q-y,x-p)/rad+360)%360}}
 if(act.kind==='squeeze'){const v=value??0,args={...figure.args,r:String(Math.max(act.min,v))},still=plainDraw('gas',args),{P,pv}=gasPlan(args),[x,y]=pv([P[1][0],P[1][1]]);return {size:still.size,label:still.label,svg:still.svg+line(x,164,x,y,INK,1.5,dash)+dot(x,164,INK,9),at:x=>130/Math.max(6.5,x-30)}}
 if(act.kind==='mix'){const v=value??0,still=plainDraw('steam',figure.args),{ends,S}=steamPlan(figure.args),[a,b]=ends.map(S),x=lerp(a[0],b[0],v/act.max);return {size:still.size,label:still.label,svg:still.svg+dot(x,a[1],INK,9),at:x=>(x-a[0])/(b[0]-a[0])*act.max}}
 if(act.kind==='dew'){const {S,P,back}=airPlan(figure.args),v=value??P[0][0],p=S([v,P[0][1]]),still=plainDraw('air',figure.args);return {size:still.size,label:still.label,svg:still.svg+line(...S(P[0]),...p,WARM,3)+dot(...p,INK,9),at:x=>back(x)}}
 if(act.kind==='level'){const v=value??0,still=plainDraw('tube',{...figure.args,h:v,ask:undefined}),full=Number(figure.args.full);return {size:still.size,label:still.label,svg:still.svg+dot(212,130-v/full*50,INK,9),at:(x,y)=>(130-y)/50*full}}
 if(act.kind==='waste'){const H=Number(figure.args.H),v=value??0,num=v===null?'':say(v),unit=String(figure.args.QH??'').replace(/^[\d. ]+/,''),still=plainDraw('engine',{...figure.args,L:v,QL:num+' '+unit,W:say(H-v)+' '+unit});return {size:[300,262],label:still.label,svg:still.svg+line(50,250,250,250,INK,2)+dot(50+200*v/act.max,250,INK,9),at:x=>(x-50)/200*act.max}}
 if(act.kind==='climb'){const {lines,S,back}=heatPlan(figure.args),l=lines.at(-1),v=value??act.min,still=plainDraw('ts',figure.args),p=S([v,l.at(v)]);return {size:still.size,label:still.label,svg:still.svg+dot(...p,INK,9),at:x=>l.T*Math.exp((back(x)-l.s)/l.c)}}
 if(act.kind==='stop'){const v=value??Number(String(figure.args.from).split(' ')[1]),still=plainDraw('path',{...figure.args,go:figure.args.go}),{S,P}=pathPlan(figure.args),x=S([0,v])[0],w=S([0,1])[0]-52;return {size:still.size,label:still.label,svg:still.svg.replace(cylinder(S(P[0])[0]),'')+cylinder(x)+dot(x+3,209,INK,9),at:x=>(x-55)/w}}
 if(act.kind==='alloy'){const {X,Y}=ironPlan,v=value??0,still=plainDraw('iron',figure.args),x=X(v);return {size:still.size,label:still.label,svg:still.svg+line(x,Y(950),x,Y(600),INK,3)+dot(x,Y(640),INK,9)+(v?text(x+12,Y(640)+5,say(v)+'%','start'):''),at:x=>(x-56)/160}}
 if(act.kind==='tilt'){const v=value??0,still=plainDraw('slope',{...figure.args,angle:say(v)+'°'}),a=v*rad;return {size:still.size,label:still.label,svg:still.svg+dot(70+250*Math.cos(a),212-250*Math.sin(a),INK,9),at:(x,y)=>Math.atan2(212-y,x-70)/rad}}
 const still=plainDraw('beam',figure.args),L=Number(figure.args.L),X=v=>50+v*280/L;
 if(act.kind==='place'){const v=value??L/2;return {size:still.size,label:still.label,svg:still.svg+line(X(v),40,X(v),150,INK,3)+dot(X(v),40,INK,9)+text(X(v)+(v>L*.8?-12:12),36,say(v)+' m',v>L*.8?'end':'start'),at:x=>(x-50)*L/280}}
 const y0=195+110*act.max/(act.max-act.min),k=110/(act.max-act.min),Y=v=>y0-v*k,pts=act.points.map((q,i)=>[q.x,value?.[i]??0]);
 return {size:[380,325],label:still.label,svg:still.svg+line(50,y0,330,y0,INK,1.5)+text(36,y0+5,act.shows,'end')+pathOf(pts.map(([x,v])=>[X(x),Y(v)]),WARM,2.5,dash)+pts.map(([x,v])=>line(X(x),195,X(x),305,MUTED,1)+dot(X(x),Y(v),INK,9)+text(X(x)+(x>L*.9?-13:13),Y(v)-10,say(v),x>L*.9?'end':'start')).join(''),
  at:(x,y)=>(y0-y)/k,which:x=>pts.reduce((b,q,i)=>Math.abs(X(q[0])-x)<Math.abs(X(pts[b][0])-x)?i:b,0)};
}
export const frame=(svg,size,label)=>`<svg viewBox="0 0 ${size[0]} ${size[1]}" role="img" aria-label="${label}" class="drawing" style="max-width:${Math.round(size[0]*1.15)}px">${svg}</svg>`;
