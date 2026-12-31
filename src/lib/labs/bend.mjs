// Figures to play with for bending stress and deflection. Lengths of sections in mm, of beams in m, forces in kN, stresses in MPa.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,scaleX,glow,strip,chart,tag,grip,foot,solve,valueAt,peaks} from './beam.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
export const wave=u=>.5-.5*Math.cos(2*Math.PI*u);
export const area=(pts,c,o=.2,s='none')=>`<path d="M${pts.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="1.6"/>`;
export const rect=(x,y,w,h,c=BLUE,o=.16)=>area([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,o,INK);
// One value as a bar with its name above it. full is the value at the right end.
export const bar=(W,y,name,share,c,value)=>text(PAD-30,y-13,name,'start',MUTED)+text(W-PAD+30,y-13,value,'end',c)+line(PAD-30,y,W-PAD+30,y,'var(--line)',9)+line(PAD-30,y,PAD-30+(W-2*PAD+60)*clamp(share,0,1),y,c,9);
// Stress over the height: arrows from a vertical line. f gives the stress at the height t (−1 top to 1 bottom).
export function profile(x,y,h,f,k,steps=8){
 const p=Array.from({length:41},(_,i)=>{const t=-1+i/20;return [x+k*f(t),y+t*h]});let o=line(x,y-h,x,y+h,INK,1.6);
 o+=area([[x,y-h],...p,[x,y+h]],MUTED,.14);
 for(let i=0;i<=steps;i++){const t=-1+2*i/steps,s=k*f(t);if(Math.abs(s)>9)o+=arrow(x,y+t*h,x+s,y+t*h,s>0?WARM:BLUE,2)}
 return o+pathOf(p,INK,1.6);
}

const fibresLab={
 title:'Bend a piece of beam',hint:'Drag the end up or down to bend it. Drag the mark to choose a layer.',height:()=>272,
 start:{M:3,y:30},demo:u=>({M:6*Math.sin(2*Math.PI*u),y:30}),
 geo(W){return {cx:W*.33,cy:132,l:Math.min(150,W*.27),h:42,x:W*.82,k:Math.min(56,W*.15)/60}},
 at(s,W,a,d){const g=this.geo(W),th=Math.abs(s.M)<.01?1e-4:s.M/6*.9,R=2*g.l/th,t=a/R;return [g.cx+(R+d)*Math.sin(t),g.cy-R+(R+d)*Math.cos(t)]},
 stress:s=>s.M*1e6*s.y/5e6,
 draw(s,W){
  const g=this.geo(W),row=d=>Array.from({length:25},(_,i)=>this.at(s,W,-g.l+g.l*i/12,d)),d=s.y/50*g.h;let o=area([...row(-g.h),...row(g.h).reverse()],INK,.03,INK);
  for(let i=-6;i<=6;i++){const e=i/6*g.h,p=s.M*i/36;if(Math.abs(p)>.02)o+=pathOf(row(e),p>0?WARM:BLUE,5,`stroke-opacity="${Math.min(.9,Math.abs(p)*1.1).toFixed(2)}"`)}
  for(let i=0;i<=8;i++)o+=line(...this.at(s,W,-g.l+g.l*i/4,-g.h),...this.at(s,W,-g.l+g.l*i/4,g.h),INK,1.1);
  o+=pathOf(row(0),INK,1.6,dash)+pathOf(row(d),INK,3);
  o+=profile(g.x,g.cy,g.h*1.3,t=>s.M*10*t,g.k)+text(g.x,g.cy-g.h*1.3-14,'Stress','middle',MUTED)+line(g.x-g.k*64,g.cy,g.x+g.k*64,g.cy,MUTED,1.2,dash);
  return o+text(g.cx,34,`M = ${num(s.M)} kN·m`,'middle',WARM)+text(16,256,'Section: 60 mm wide, 100 mm high','start',MUTED)+tag(g.x,g.cy+s.y/50*g.h*1.3+(s.y<0?-16:28),num(this.stress(s),0)+' MPa',this.stress(s)<0?BLUE:WARM,W);
 },
 grips(s,W){const g=this.geo(W),[x,y]=this.at(s,W,g.l,0);return [grip('M',x,y,'End of the beam',num(s.M)+' kN·m'),grip('y',g.x,g.cy+s.y/50*g.h*1.3,'Layer',num(s.y,0)+' mm from the axis')]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='y')return {...s,y:clamp(snap((y-g.cy)/(g.h*1.3)*50,5),-50,50)};let best=s.M,e=1e9;for(let M=-6;M<=6;M+=.25){const q=Math.abs(this.at({M,y:0},W,g.l,0)[1]-y);if(q<e){e=q;best=M}}return {...s,M:best}},
 says(s){const v=this.stress(s),a=Math.abs(v);if(Math.abs(s.M)<.1)return 'Without a moment, the beam is straight, and no layer has stress.';
  return s.y===0?'This layer keeps its length, so its stress is zero. It is the neutral axis.':`The layer ${num(Math.abs(s.y),0)} mm ${s.y>0?'below':'above'} the axis gets ${v>0?'longer':'shorter'}, by ${num(a/200000*1000,2)} mm in each metre of steel. Its stress is ${num(a,0)} MPa of ${v>0?'pulling':'pressing'}. Twice the distance gives twice the stress.`},
 goals:[{text:'Find the layer that keeps its length in a bent beam.',done:s=>s.y===0&&Math.abs(s.M)>1},{text:'Bend it like a balcony. Which side is pulled now?',done:s=>s.M<=-2}],
};

const sizeLab={
 title:'Wide or high?',hint:'Drag the corner of the section. The load stays the same.',height:()=>400,start:{b:60,h:100},
 demo:u=>({b:60,h:snap(100+45*Math.sin(2*Math.PI*u),1)}),
 facts:s=>({stress:60*1e4/(s.b*s.h*s.h),sag:60*1e6/(s.b*s.h**3),mass:s.b*s.h/6000}),
 geo:W=>({cx:W*.25,cy:125,k:Math.min(.95,W/330)}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),k=g.k,x0=W*.52,x1=W-30,sag=Math.min(88,20*f.sag),t=Math.max(5,s.h*.13),p=e=>Array.from({length:21},(_,i)=>{const u=i/20;return [mix(x0,x1,u),90+sag*(3*u*u-u**3)/2+e]});
  return rect(g.cx-30*k,g.cy-50*k,60*k,100*k,MUTED,.1)+rect(g.cx-s.b*k/2,g.cy-s.h*k/2,s.b*k,s.h*k)+line(g.cx-75*k,g.cy,g.cx+75*k,g.cy,WARM,1.4,dash)+text(g.cx,222,`${num(s.b,0)} × ${num(s.h,0)} mm`)
   +foot('wall',x0,90)+area([...p(-t),...p(t).reverse()],BLUE,.16,INK)+arrow(x1,90+sag-t-44,x1,90+sag-t-2,WARM,4)+text((x0+x1)/2,222,'Same load, same length','middle',MUTED)
   +bar(W,268,'Largest stress',f.stress/3,WARM,num(f.stress*100,0)+'%')+bar(W,316,'Sag',f.sag/3,BLUE,num(f.sag*100,0)+'%')+bar(W,364,'Weight',f.mass/3,MUTED,num(f.mass*100,0)+'%');
 },
 grips(s,W){const g=this.geo(W);return [grip('c',g.cx+s.b*g.k/2,g.cy-s.h*g.k/2,'Corner of the section',`${num(s.h,0)} mm high, ${num(s.b,0)} mm wide`)]},
 move(s,id,x,y,W){const g=this.geo(W);return {b:clamp(snap(2*(x-g.cx)/g.k,2),20,130),h:clamp(snap(2*(g.cy-y)/g.k,2),40,160)}},
 says(s){const f=this.facts(s);return `The grey section of 60 × 100 mm counts as 100%. Now: ${num(f.mass*100,0)}% of the weight, ${num(f.stress*100,0)}% of the stress and ${num(f.sag*100,0)}% of the sag. The height counts twice for the stress and three times for the sag. The width counts once.`},
 goals:[{text:'Halve the sag with at most 30% more weight.',done(s){const f=sizeLab.facts(s);return f.sag<=.505&&f.mass<=1.3}},{text:'Lay the section on its side: 100 mm wide and 60 mm high.',done:s=>Math.abs(s.b-100)<=2&&Math.abs(s.h-60)<=2}],
};

const teeLab={
 title:'Where does the axis of a T lie?',hint:'Drag the end of the flange, or the foot of the web.',height:()=>320,start:{B:100,H:100},
 demo:u=>({B:snap(mix(30,140,wave(u)),1),H:100}),
 facts({B,H}){const A1=20*B,A2=20*H,yb=(A1*(H+10)+A2*H/2)/(A1+A2),yt=H+20-yb,own=B*8000/12+20*H**3/12,far=A1*(H+10-yb)**2+A2*(H/2-yb)**2,I=own+far;return {yb,yt,I,far:far/I,low:6e6*yb/I,top:6e6*yt/I}},
 geo:W=>({cx:W*.3,y0:60,k:Math.min(1.25,W/300)}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),k=g.k,y=v=>g.y0+(s.H+20-v)*k,x=W*.76,q=W*.17/Math.max(f.low,f.top,60),z=v=>x+v*q;
  return rect(g.cx-s.B*k/2,g.y0,s.B*k,20*k)+rect(g.cx-10*k,g.y0+20*k,20*k,s.H*k)+line(g.cx-76*k,y(f.yb),W-14,y(f.yb),WARM,1.6,dash)+text(g.cx-(s.B*k)/2-0,g.y0-12,`Flange ${num(s.B,0)} mm`,'start',MUTED)
   +line(x,y(s.H+20),x,y(0),INK,1.6)+area([[x,y(s.H+20)],[z(-f.top),y(s.H+20)],[x,y(f.yb)]],BLUE,.22,BLUE)+area([[x,y(0)],[z(f.low),y(0)],[x,y(f.yb)]],WARM,.22,WARM)
   +tag(z(-f.top/2),y(s.H+20)-10,num(f.top,0)+' MPa',BLUE,W)+tag(z(f.low/2),y(0)+26,num(f.low,0)+' MPa',WARM,W)+text(g.cx-18*k,y(f.yb/2),num(f.yb,0)+' mm','end',WARM);
 },
 grips(s,W){const g=this.geo(W);return [grip('B',g.cx+s.B*g.k/2,g.y0+10*g.k,'Width of the flange',num(s.B,0)+' mm'),grip('H',g.cx,g.y0+(s.H+20)*g.k,'Height of the web',num(s.H,0)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='B'?{...s,B:clamp(snap(2*(x-g.cx)/g.k,2),20,140)}:{...s,H:clamp(snap((y-g.y0)/g.k-20,2),40,150)}},
 says(s){const f=this.facts(s);return `M = 6 kN·m pulls the foot. The axis lies ${num(f.yb,0)} mm above the foot and ${num(f.yt,0)} mm below the top. I = ${num(f.I/1e6,2)} × 10⁶ mm⁴, and ${num(f.far*100,0)}% of it comes from A·d². The edge that is farther away has the larger stress.`},
 goals:[{text:'When do both edges have the same stress?',done(s){const f=teeLab.facts(s);return Math.abs(f.low-f.top)<2}},{text:'Bring the stress at the foot below 60 MPa.',done(s){return teeLab.facts(s).low<60}}],
};

const SHAPES=[[[60,120]],[[100,15],[10,90],[100,15]]];
const slideLab={
 title:'Cut a beam along its length',hint:'Drag the cut up or down.',height:()=>330,start:{shape:0,y:40},
 presets:[['Rectangle',{shape:0}],['I-beam',{shape:1}]],demo:u=>({shape:0,y:60*Math.cos(2*Math.PI*u)}),
 facts(s,y=s.y){const P=SHAPES[s.shape];let top=60,Q=0,I=0,b=P[0][0],A=0;for(const [w,h] of P){const lo=top-h,m=(top+lo)/2;I+=w*h**3/12+w*h*m*m;const c=Math.max(lo,Math.min(top,y));Q+=w*(top-c)*(top+c)/2;A+=w*(top-c);if(y<top-1e-9&&y>=lo-1e-9)b=w;top=lo}return {Q,I,b,A,t:60000*Q/(I*b)}},
 geo:W=>({cx:W*.25,cy:150,k:Math.min(1.7,W/250),x:W*.55}),
 draw(s,W){
  const g=this.geo(W),k=g.k,f=this.facts(s),yy=v=>g.cy-v*k*.95,max=[14,68][s.shape],X=t=>g.x+t/max*(W-30-g.x),pts=[];let o='',top=60;
  for(const [w,h] of SHAPES[s.shape]){o+=rect(g.cx-w*k*.45,yy(top),w*k*.9,h*k*.95,MUTED,.12);if(s.y<top){const c=Math.max(s.y,top-h);o+=rect(g.cx-w*k*.45,yy(top),w*k*.9,(top-c)*k*.95,WARM,.3)}
   for(let i=0;i<=20;i++)pts.push([X(this.facts({...s},top-1e-6-(h-2e-6)*i/20).t),yy(top-h*i/20)]);top-=h}
  o+=line(g.cx-54*k,yy(s.y),X(f.t),yy(s.y),WARM,2.2)+line(g.cx-54*k,g.cy,W-20,g.cy,MUTED,1.2,dash);
  return o+line(g.x,yy(60),g.x,yy(-60),INK,1.6)+area([[g.x,yy(60)],...pts,[g.x,yy(-60)]],BLUE,.18)+pathOf(pts,BLUE,2.4)+glow(X(f.t),yy(s.y),BLUE)+text(g.x,yy(60)-16,'Shear stress','start',BLUE)+tag((g.x+W)/2,yy(-60)+30,num(f.t)+' MPa',BLUE,W);
 },
 grips(s,W){const g=this.geo(W);return [grip('y',g.cx-54*g.k+4,g.cy-s.y*g.k*.95,'Height of the cut',num(s.y,0)+' mm above the axis')]},
 move(s,id,x,y,W){const g=this.geo(W);return {...s,y:clamp(snap((g.cy-y)/(g.k*.95),1),-60,60)}},
 says(s){const f=this.facts(s);return `V = 60 kN. The copper area lies outside the cut. Its Q is ${num(f.Q/1000,1)} × 10³ mm³, and the cut is ${f.b} mm wide. So τ = VQ/(Ib) = ${num(f.t)} MPa. ${Math.abs(s.y)>=59.5?'Nothing lies outside the cut, so nothing has to pass through it.':Math.abs(s.y)<2?'At the axis, τ is largest.':'Q still grows towards the axis.'}`},
 goals:[{text:'Find the cut with the largest shear stress.',done:s=>Math.abs(s.y)<=2},{text:'Choose the I-beam. Move the cut from the flange into the web. How much does τ jump?',done:s=>s.shape===1&&s.y<45&&s.y>38}],
};

const chainLab={
 title:'From the moment to the sag',hint:'Drag the walker or the load.',height:()=>600,start:{kind:0,p:2.5,cut:1.2},
 presets:[['Two supports',{kind:0}],['From a wall',{kind:1}]],demo:u=>({...chainLab.start,cut:4*u}),
 // 10 kN on 4 m with EI = 2000 kN·m². The slope in mm per m and the sag in mm come from adding up M, step by step.
 lines(s){
  const N=200,h=4/N,m=x=>s.kind?-10*Math.max(s.p-x,0):x<=s.p?10*(4-s.p)/4*x:10*s.p/4*(4-x),M=[],T=[[0,0]],Y=[[0,0]];
  for(let i=0;i<=N;i++)M.push([i*h,m(i*h)]);for(let i=1;i<=N;i++){const a=(M[i-1][1]+4*m((i-.5)*h)+M[i][1])/6*h/2;T.push([i*h,T[i-1][1]+a])}
  for(let i=1;i<=N;i++)Y.push([i*h,Y[i-1][1]+(T[i-1][1]+T[i][1])/2*h]);const c=s.kind?0:Y[N][1]/4;return {M,T:T.map(([x,t])=>[x,t-c]),Y:Y.map(([x,y])=>[x,y-c*x])}},
 draw(s,W){
  const L=this.lines(s),[X]=scaleX(4,W),y=78,big=s.kind?100:7,sag=x=>-valueAt(L.Y,x)/big*44,body=e=>L.Y.filter((_,i)=>i%5===0).map(p=>[X(p[0]),y-p[1]/big*44+e]);
  const A=chart(L.M,X,W,232,46,s.kind?40:12,WARM,'M','Moment in kN·m',{to:s.cut,gap:24}),B=chart(L.T,X,W,376,46,s.kind?42:6,BLUE,'θ','Slope in mm per m',{to:s.cut,gap:24}),C=chart(L.Y,X,W,520,46,s.kind?110:7.5,INK,'v','Sag in mm',{to:s.cut,gap:24,fill:.1}),v=[L.M,L.T,L.Y].map(l=>valueAt(l,s.cut)),x=X(s.cut);
  const o=(s.kind?foot('wall',X(0),y):foot('hinge',X(0),y)+foot('roller',X(4),y))+area([...body(-6),...body(6).reverse()],BLUE,.14,INK)+arrow(X(s.p),y+sag(s.p)-54,X(s.p),y+sag(s.p)-8,WARM,4);
  return o+A.svg+B.svg+C.svg+line(x,150,x,578,MUTED,1.2,dash)+[[A,v[0],WARM],[B,v[1],BLUE],[C,v[2],INK]].map(([c,q,k])=>glow(x,c.Y(q),k)+tag(x+(x>W/2?-44:44),c.Y(q)+(q<0?22:-8),num(q),k,W)).join('');
 },
 grips(s,W){const [X]=scaleX(4,W),L=this.lines(s);return [grip('p',X(s.p),78-valueAt(L.Y,s.p)*-44/(s.kind?100:7)*-1-54,'Load',num(s.p)+' m'),grip('cut',X(s.cut),580,'Walker',num(s.cut,2)+' m')]},
 move(s,id,x,y,W){const v=scaleX(4,W)[1](x);return id==='p'?{...s,p:clamp(snap(v,.1),.4,s.kind?4:3.6)}:{...s,cut:clamp(snap(v,.05),0,4)}},
 says(s){const L=this.lines(s),[m,t,y]=[L.M,L.T,L.Y].map(l=>valueAt(l,s.cut));return `At ${num(s.cut,2)} m: the slope is ${num(t,1)} mm per m, and the beam sags by ${num(-y,1)} mm. ${Math.abs(m)<.02?'M is zero here, so the slope does not change: the beam is straight, but it may be tilted.':`M = ${num(m)} kN·m makes the slope ${m>0?'grow':'fall'}.`} ${Math.abs(t)<.12&&s.cut>.1?'The slope is zero, so this is the lowest point.':''}`},
 goals:[{text:'Stop the walker at the largest sag between two supports. What is the slope there?',done(s){return !s.kind&&Math.abs(valueAt(chainLab.lines(s).T,s.cut))<.12}},{text:'Choose the wall and move the load inwards. Which part of the beam stays straight?',done:s=>s.kind===1&&s.p<=2.5&&s.cut>s.p}],
};

const pairLab={
 title:'Turn the plates into wood',hint:'Drag the edge of the right section to make the plates thicker.',height:()=>330,start:{t:5,n:20},
 presets:[['Steel plates, n = 20',{n:20}],['Aluminium plates, n = 7',{n:7}]],demo:u=>({n:20,t:snap(6*wave(u),.1)}),
 facts({t,n}){const w=100+2*t*n,I=w*200**3/12,wood=1e9/I;return {w,wood,plate:n*wood,share:2*t*n/w}},
 geo:W=>({k:Math.min(.8,(W-70)/420),y:56}),
 draw(s,W){
  const g=this.geo(W),k=g.k,f=this.facts(s),h=200*k,x0=26,x1=x0+126*k+34,cx=x0+62*k,bx=x1+(W-20-x1)/2,wide=(W-20-x1)/420;
  return rect(cx-50*k,g.y,100*k,h,WARM,.14)+rect(cx-(50+s.t)*k,g.y,s.t*k,h,BLUE,.6)+rect(cx+50*k,g.y,s.t*k,h,BLUE,.6)+text(cx,g.y-14,'Real','middle',MUTED)
   +rect(bx-f.w*wide/2,g.y,f.w*wide,h,WARM,.14)+line(bx-50*wide,g.y,bx-50*wide,g.y+h,MUTED,1.2,dash)+line(bx+50*wide,g.y,bx+50*wide,g.y+h,MUTED,1.2,dash)+text(bx,g.y-14,`All wood: ${num(f.w,0)} mm`,'middle',MUTED)
   +bar(W,262,'Moment in the plates',f.share,BLUE,num(f.share*100,0)+'%')+bar(W,308,'Moment in the wood',1-f.share,WARM,num(100-f.share*100,0)+'%');
 },
 grips(s,W){const g=this.geo(W),x1=60+126*g.k,wide=(W-20-x1)/420;return [grip('t',x1+(W-20-x1)/2+this.facts(s).w*wide/2,g.y+100*g.k,'Thickness of each plate',num(s.t)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W),x1=60+126*g.k,wide=(W-20-x1)/420;return {...s,t:clamp(snap(((x-x1-(W-20-x1)/2)*2/wide-100)/2/s.n,.1),0,s.n===20?7.5:12)}},
 says(s){const f=this.facts(s);return `Two plates of ${num(s.t)} mm act like ${num(2*s.t*s.n,0)} mm of extra wood. With M = 10 kN·m, the wood has ${num(f.wood)} MPa at its edge.${s.t>0?` The plates have the same strain there, so their stress is ${s.n} times larger: ${num(f.plate,0)} MPa.`:' Without plates, the wood carries all.'}`},
 goals:[{text:'Let plates and wood share the moment equally.',done(s){return Math.abs(pairLab.facts(s).share-.5)<.012}},{text:'Do the same with aluminium. How thick must it be?',done(s){return s.n===7&&Math.abs(pairLab.facts(s).share-.5)<.012}}],
};

const propLab={
 title:'Push the end back up',hint:'Drag the arrow under the right end. It is the force of the support.',height:()=>440,start:{R:3},demo:u=>({R:snap(15*wave(u),.1)}),
 // 6 kN/m on 4 m, clamped on the left, EI = 4000 kN·m².
 facts:({R})=>({sag:48-64/3/4*R,wall:4*R-48,x:Math.min(4,R/6),span:R*Math.min(4,R/6)-3*Math.min(4,R/6)**2}),
 draw(s,W){
  const f=this.facts(s),[X]=scaleX(4,W),y=96,v=x=>(1/4)*(6*(6*16*x*x-4*4*x**3+x**4)/24-s.R*(3*4*x*x-x**3)/6),p=e=>Array.from({length:41},(_,i)=>[X(i/10),y+v(i/10)*.9+e]),M=[];for(let i=0;i<=80;i++){const x=4-i/20;M.unshift([x,s.R*(4-x)-3*(4-x)**2])}
  let o=foot('wall',X(0),y)+area([...p(-6),...p(6).reverse()],BLUE,.14,INK)+line(X(0),y,X(4),y,MUTED,1.2,dash);for(let i=0;i<=8;i++){const x=i/2,t=y+v(x)*.9-9;o+=arrow(X(x),t-24,X(x),t,MUTED,1.5)}
  const e=y+f.sag*.9+9;if(s.R>.2)o+=arrow(X(4),e+22+s.R*9,X(4),e,BLUE,4);o+=text(X(4)-14,e+22+s.R*9,num(s.R)+' kN','end',BLUE);
  const C=chart(M,X,W,344,50,40,WARM,'M','Moment in kN·m',{gap:24});
  return o+C.svg+glow(X(0),C.Y(f.wall),WARM)+tag(X(0)+30,C.Y(f.wall)+(f.wall<0?24:-10),num(f.wall),WARM,W)+(f.span>.8&&f.x<4?glow(X(4-f.x),C.Y(f.span),WARM)+tag(X(4-f.x),C.Y(f.span)-12,num(f.span),WARM,W):'');
 },
 grips(s,W){const f=this.facts(s),[X]=scaleX(4,W);return [grip('R',X(4),96+f.sag*.9+31+s.R*9,'Force of the support',num(s.R)+' kN')]},
 // The arrow's end sits at 170.2 + 4.2R: a longer arrow is a larger force.
 move(s,id,x,y){return {R:clamp(snap((y-170.2)/4.2,.1),0,15)}},
 says(s){const f=this.facts(s);return `The load alone pushes the end down by 48 mm. The support lifts it by ${num(48-f.sag)} mm. ${Math.abs(f.sag)<1.4?'The gap is closed: this is the force of a real roller, 3qL/8 = 9 kN.':f.sag>0?`The end still hangs ${num(f.sag)} mm too low.`:`The end is ${num(-f.sag)} mm too high, as if you had put a plate under the roller.`} Wall: ${num(f.wall)} kN·m. Span: ${num(f.span)} kN·m.`},
 goals:[{text:'Bring the end back to its height. How large is the force?',done(s){return Math.abs(propLab.facts(s).sag)<1.4}},{text:'Lift the end a little more, until the wall and the span have the same moment.',done(s){const f=propLab.facts(s);return Math.abs(f.wall+f.span)<1.4}}],
};

const logLab={
 title:'The best beam from a round log',hint:'Drag the corner around the log.',height:()=>470,start:{b:.8},demo:u=>({b:mix(.15,.95,wave(u))}),
 facts({b}){const h=Math.sqrt(1-b*b);return {h,S:b*h*h/(2/(3*Math.sqrt(3))),I:b*h**3/(3*Math.sqrt(3)/16)}},
 draw(s,W){
  const f=this.facts(s),R=96,cx=W/2,cy=122,X=b=>PAD+b*(W-2*PAD),Y=v=>440-v*130,c=k=>Array.from({length:101},(_,i)=>[X(i/100),Y(this.facts({b:i/100})[k])]);
  return `<circle cx="${n(cx)}" cy="${cy}" r="${R}" fill="${WARM}" fill-opacity=".12" stroke="${INK}" stroke-width="1.6"/>`+[.3,.55,.8].map(r=>`<circle cx="${n(cx)}" cy="${cy}" r="${n(R*r)}" fill="none" stroke="${WARM}" stroke-opacity=".35"/>`).join('')+rect(cx-R*s.b,cy-R*f.h,2*R*s.b,2*R*f.h)
   +text(cx,254,`Width ${num(s.b*300,0)} mm, height ${num(f.h*300,0)} mm`)+line(PAD,440,W-PAD,440,MUTED,1.2)+pathOf(c('S'),WARM,2.4)+pathOf(c('I'),BLUE,2.4)+line(X(s.b),288,X(s.b),440,MUTED,1.2,dash)+glow(X(s.b),Y(f.S),WARM)+glow(X(s.b),Y(f.I),BLUE)
   +text(PAD,290,'Stiffness','start',BLUE)+text(W-PAD,290,'Strength','end',WARM)+text(W/2,462,'Width of the beam','middle',MUTED);
 },
 grips(s,W){const f=this.facts(s);return [grip('c',W/2+96*s.b,122-96*f.h,'Corner on the log',num(s.b*300,0)+' mm wide')]},
 move(s,id,x,y,W){const a=Math.atan2(Math.max(1,122-y),Math.max(1,x-W/2));return {b:clamp(snap(Math.cos(a),.01),.1,.98)}},
 says(s){const f=this.facts(s);return `The log is 300 mm thick. This beam has ${num(f.S*100,0)}% of the best strength (bh²) and ${num(f.I*100,0)}% of the best stiffness (bh³). ${f.S>.998?'It is the strongest one: b = d/√3 = 173 mm.':f.I>.998?'It is the stiffest one: b = d/2 = 150 mm.':'A higher beam is better, until it gets too thin.'}`},
 goals:[{text:'Find the strongest beam.',done(s){return logLab.facts(s).S>.998}},{text:'Find the stiffest beam. Is it the same one?',done(s){return logLab.facts(s).I>.998}}],
};

const yieldLab={
 title:'Bend it beyond yield',hint:'Drag the point along the curve.',height:()=>470,start:{k:.6,off:false},presets:[['Under load',{off:false}],['Load taken away',{off:true}]],
 demo:u=>({k:snap(mix(.1,5.5,wave(u)),.05),off:false}),
 // k: curvature and m: moment, both compared with first yield.
 facts(s){const m=s.k<=1?s.k:1.5-.5/s.k**2,full=t=>clamp(t*s.k,-1,1);return {m,core:s.k<=1?1:1/s.k,stress:t=>full(t)-(s.off?m*t:0),left:s.k-m}},
 draw(s,W){
  const f=this.facts(s),cy=118,h=78,x=W*.3,X=k=>PAD+k/6*(W-2*PAD),Y=m=>430-m*108,p=Array.from({length:121},(_,i)=>{const k=i/20;return [X(k),Y(this.facts({k}).m)]}),c=h*f.core;let o=rect(W*.62,cy-h,W*.2,2*h,MUTED,.08);
  if(f.core<1)o+=rect(W*.62,cy-h,W*.2,h-c,s.off?MUTED:BLUE,.45)+rect(W*.62,cy+c,W*.2,h-c,s.off?MUTED:WARM,.45);o+=text(W*.72,cy+4,f.core<1?num(f.core*100,0)+'%':'elastic','middle',MUTED);
  o+=profile(x,cy,h,f.stress,Math.min(76,W*.22))+text(x,24,s.off?'Stress that stays':'Stress','middle',MUTED)+text(W*.72,24,'Section','middle',MUTED);
  o+=line(PAD,430,W-PAD,430,MUTED,1.2)+line(PAD,430,PAD,262,MUTED,1.2)+line(PAD,Y(1.5),W-PAD,Y(1.5),WARM,1.3,dash)+text(W-PAD,Y(1.5)-9,'1.5 times first yield','end',WARM)+pathOf(p,INK,2.4)+text(W-PAD,454,'Curvature','end',MUTED)+text(PAD+8,250,'Moment','start',MUTED);
  if(s.off)o+=pathOf([[X(s.k),Y(f.m)],[X(f.left),Y(0)]],BLUE,2.4)+glow(X(f.left),Y(0),BLUE);
  return o+glow(X(s.k),Y(f.m),WARM);
 },
 grips(s,W){const f=this.facts(s);return [grip('k',PAD+s.k/6*(W-2*PAD),430-f.m*108,'Bending of the beam',num(s.k,2)+' times first yield')]},
 move(s,id,x,y,W){return {...s,k:clamp(snap((x-PAD)/(W-2*PAD)*6,.05),.1,6)}},
 says(s){const f=this.facts(s);if(s.off)return s.k<=1?'It never yielded, so it springs back fully. No stress stays.':`It springs back along a straight line but keeps ${num(f.left/s.k*100,0)}% of its bend. The edge was stretched too far, so now it is pressed with ${num(-f.stress(1)*100,0)}% of the yield stress. No force from outside is left.`;
  return s.k<=1?`The edge has ${num(s.k*100,0)}% of the yield stress. Everything is elastic.`:`The outer layers yield and stay at the yield stress. The elastic core is ${num(f.core*100,0)}% of the height. M is ${num(f.m,2)} times the moment at first yield. It can never pass 1.5.`},
 goals:[{text:'Let the yielding reach halfway to the axis. How much more moment is this?',done:s=>!s.off&&Math.abs(s.k-2)<.06},{text:'Bend it far, then take the load away. Which sign has the stress at the edge?',done:s=>s.off&&s.k>=3}],
};

const shortLab={
 title:'When is a beam too short?',hint:'Drag the lower edge to change the height.',height:()=>400,start:{r:5},demo:u=>({r:mix(1.2,8,wave(u))}),
 facts:({r})=>({q:.78/r**2}),geo:W=>({L:Math.min(200,W-120),x:Math.max(40,(W-Math.min(200,W-120))/2),y:40}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),h=g.L/s.r,amp=34,v=x=>amp*((3*x*x-x**3)/2+f.q*x)/(1+f.q),t=x=>amp*(3*x-1.5*x*x)/(1+f.q)/g.L,at=(x,d)=>[g.x+x*g.L-d*t(x),g.y+h/2+v(x)+d];let o='';
  const e=d=>Array.from({length:21},(_,i)=>at(i/20,d));o+=line(g.x,g.y-14,g.x,g.y+h+14,INK,4)+area([...e(-h/2),...e(h/2).reverse()],BLUE,.12,INK);
  for(let i=1;i<=8;i++)o+=line(...at(i/8,-h/2),...at(i/8,h/2),INK,1.1);o+=line(...at(.5,0),...at(1,0),MUTED,1,dash)+arrow(at(1,0)[0]+16,g.y+h/2+amp-24,at(1,0)[0]+16,g.y+h/2+amp+20,WARM,4);
  return o+bar(W,330,'Share of the sag from bending',1/(1+f.q),BLUE,num(100/(1+f.q),0)+'%')+bar(W,378,'Share from shear',f.q/(1+f.q),WARM,num(100*f.q/(1+f.q),1)+'%');
 },
 grips(s,W){const g=this.geo(W);return [grip('r',g.x+g.L*.25,g.y+g.L/s.r+9,'Lower edge of the beam','length '+num(s.r)+' times the height')].map(q=>({...q,value:num(s.r)+' times as long as high'}))},
 move(s,id,x,y,W){const g=this.geo(W);return {r:clamp(snap(g.L/Math.max(12,y-g.y-9),.05),1,10)}},
 says(s){const f=this.facts(s);return `This beam is ${num(s.r,2)} times as long as high. Shear adds ${num(f.q*100,1)}% to the bending sag. ${s.r>=5?'The simple formula is good enough.':s.r>2?'Check the shear as well.':'It is a block, not a beam. Look at the sections: they do not stay square to the axis.'}`},
 goals:[{text:'From which length does shear add less than 3%?',done:s=>s.r>5.05&&s.r<5.8},{text:'Let shear add half as much as bending.',done(s){return Math.abs(shortLab.facts(s).q-.5)<.05}}],
};
export const bendLabs={'bend-fibres':fibresLab,'bend-size':sizeLab,'bend-tee':teeLab,'bend-slide':slideLab,'bend-chain':chainLab,'bend-pair':pairLab,'bend-prop':propLab,'bend-log':logLab,'bend-yield':yieldLab,'bend-short':shortLab};
