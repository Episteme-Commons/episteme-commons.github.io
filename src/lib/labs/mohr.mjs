// Figures to play with for stress on turned cuts, failure rules, fatigue and cracks. Stresses in MPa, strains in µ, cracks in mm.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,tag,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const ring=(x,y,r,c=BLUE,w=2.2,fill='none',o=.12)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0,r))}" fill="${fill}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}"/>`;
// The angle of a line through a centre, from −90° to 90°.
const half=a=>{let d=a/rad;while(d>90)d-=180;while(d<-90)d+=180;return d};
export const onCut=({sx,sy,t},deg)=>{const c=(sx+sy)/2,d=(sx-sy)/2,a=2*deg*rad;return {sx:c+d*Math.cos(a)+t*Math.sin(a),sy:c-d*Math.cos(a)-t*Math.sin(a),t:-d*Math.sin(a)+t*Math.cos(a)}};
// A turned element with arrows in scale.
function element(cx,cy,h,deg,v,big){
 const a=deg*rad,C=Math.cos(a),S=Math.sin(a),P=(x,y)=>[cx+x*C-y*S,cy-x*S-y*C],go=(p,q,c,w)=>arrow(...P(...p),...P(...q),c,w);
 let o=area([P(-h,-h),P(h,-h),P(h,h),P(-h,h)],MUTED,.12,INK);
 for(const [s,q,k] of [[v.sx,v.t,0],[v.sy,v.t,1]])for(const e of [1,-1]){
  const l=12+30*Math.abs(s)/big,m=Math.sign(q)*Math.min(h-3,7+(h-10)*Math.abs(q)/big),at=(u,w)=>k?[w*e,u*e]:[u*e,w*e];
  if(Math.abs(s)>big*.02)o+=s>0?go(at(h+5,0),at(h+5+l,0),WARM,3):go(at(h+5+l,0),at(h+5,0),WARM,3);
  if(Math.abs(q)>big*.02)o+=go(at(h-8,-m),at(h-8,m),BLUE,2.4)}
 return o;
}

const cutLab={
 title:'Turn the cut',hint:'Drag the end of the cut around.',height:()=>380,start:{q:20},demo:u=>({q:snap(90*Math.sin(2*PI*u),1)}),
 at:q=>({s:100*Math.cos(q*rad)**2,t:50*Math.sin(2*q*rad)}),
 draw({q},W){
  const c=W/2,y=92,R=44,a=q*rad,f=this.at(q),N=[Math.cos(a),-Math.sin(a)],T=[-Math.sin(a),-Math.cos(a)],X=v=>PAD+(v+90)/180*(W-2*PAD),Y=v=>300-v*.95,p=[],r=[];
  for(let i=-90;i<=90;i+=3){const g=this.at(i);p.push([X(i),Y(g.s)]);r.push([X(i),Y(g.t)])}
  let o=rect(56,y-R,W-112,2*R,MUTED,.12);for(const d of [-28,0,28])o+=arrow(48,y+d,10,y+d,INK,2.4)+arrow(W-48,y+d,W-10,y+d,INK,2.4);
  const E=[c+T[0]*R,y+T[1]*R],G=[c-T[0]*R,y-T[1]*R];o+=line(...E,...G,INK,3);
  if(f.s>3)o+=arrow(c,y,c+N[0]*f.s*.6,y+N[1]*f.s*.6,WARM,3.4);if(Math.abs(f.t)>3)o+=arrow(c,y,c-T[0]*f.t*.6,y-T[1]*f.t*.6,BLUE,3.4);
  return o+line(PAD,Y(0),W-PAD,Y(0),MUTED,1.2)+pathOf(p,WARM,2.4)+pathOf(r,BLUE,2.4)+line(X(q),Y(100),X(q),Y(-50),MUTED,1.2,dash)+glow(X(q),Y(f.s),WARM)+glow(X(q),Y(f.t),BLUE)
   +text(X(-90),Y(100)-8,'Normal stress','start',WARM)+text(X(-90)+4,Y(-50)+20,'Shear stress','start',BLUE)+text(W-PAD,Y(-50)+20,'Angle of the cut','end',MUTED);
 },
 grips({q},W){return [grip('q',W/2-44*Math.sin(q*rad),92-44*Math.cos(q*rad),'End of the cut',num(q,0)+'°')]},
 move(s,id,x,y,W){return {q:clamp(snap(half(Math.atan2(92-y,x-W/2)-PI/2),1),-90,90)}},
 says({q}){const f=this.at(q);return `The bar is pulled with 100 MPa. On a cut turned by ${num(q,0)}°, the normal stress is ${num(f.s,0)} MPa and the shear stress is ${num(Math.abs(f.t),0)} MPa. The bar and the force are always the same.`},
 goals:[{text:'Find the cut with the largest shear stress.',done:s=>Math.abs(Math.abs(s.q)-45)<=1},{text:'Find a cut that carries no stress at all.',done:s=>Math.abs(s.q)>=89}],
};

const METAL=[{name:'Steel',a:540,b:200,end:6,low:150},{name:'Aluminium',a:400,b:100,end:8,low:100}];
const lifeLab={
 title:'How long will it last?',hint:'Drag the point up or down to change the stress.',height:()=>330,start:{k:0,s:300},presets:METAL.map((m,i)=>[m.name,{k:i,s:300}]),
 demo:u=>({k:0,s:snap(mix(500,170,wave(u)),2)}),
 life({k,s}){const m=METAL[k];return k===0&&s<=200?Infinity:3+(m.end-3)*Math.log(m.a/s)/Math.log(m.a/m.b)},
 time(L){const h=10**L/90000;return h<1?num(h*60,0)+' minutes':h<48?num(h,h<10?1:0)+' hours':h<24*700?num(h/24,0)+' days':num(h/8766,1)+' years'},
 draw(s,W){
  const X=v=>PAD+10+(v-3)/5*(W-2*PAD-10),Y=v=>270-(v-60)/500*230,m=METAL[s.k],L=this.life(s),p=[];for(let v=m.a;v>=m.b;v-=5)p.push([X(this.life({k:s.k,s:v+1e-6})),Y(v)]);if(s.k===0)p.push([X(6),Y(200)],[X(8),Y(200)]);
  let o=line(X(3),270,X(8),270,MUTED,1.2)+line(X(3),270,X(3),34,MUTED,1.2);for(let e=3;e<=8;e++)o+=line(X(e),270,X(e),275,MUTED,1.2)+text(X(e),291,['1000','10⁴','10⁵','10⁶','10⁷','10⁸'][e-3],'middle',MUTED);
  for(const v of [100,200,300,400,500])o+=text(X(3)-7,Y(v)+4,num(v,0),'end',MUTED)+line(X(3),Y(v),X(8),Y(v),'var(--line)',1);
  o+=pathOf(p,BLUE,3)+text(X(8),314,'Cycles to failure','end',MUTED)+text(X(3)+8,30,'Stress amplitude in MPa','start',MUTED);const x=X(Number.isFinite(L)?L:7);
  return o+line(X(3),Y(s.s),x,Y(s.s),WARM,1.6,dash)+(Number.isFinite(L)?line(x,Y(s.s),x,270,WARM,1.6,dash):'')+tag(Number.isFinite(L)&&L>6.6?x-70:x+(L<5.6?70:0),Y(s.s)-16,Number.isFinite(L)?this.time(L):'no end in sight',WARM,W);
 },
 grips(s,W){const L=this.life(s);return [grip('s',PAD+10+((Number.isFinite(L)?L:7)-3)/5*(W-2*PAD-10),270-(s.s-60)/500*230,'Stress amplitude',num(s.s,0)+' MPa')]},
 move(s,id,x,y){return {...s,s:clamp(snap(60+(270-y)/230*500,2),METAL[s.k].low,METAL[s.k].a)}},
 says(s){const L=this.life(s);return Number.isFinite(L)?`With an amplitude of ${num(s.s,0)} MPa, expect a break after about ${10**L<1e6?num(10**L/1e3,0)+' thousand':num(10**L/1e6,1)+' million'} cycles. A shaft at 1500 revolutions per minute reaches this in ${this.time(L)}.`:`At ${num(s.s,0)} MPa, this steel is below its endurance limit of 200 MPa. In the test, it does not break.`},
 goals:[{text:'Find the largest stress that the steel bears without an end.',done:s=>s.k===0&&s.s<=200&&s.s>=196},{text:'At 300 MPa, the steel lasts about 59 000 cycles. Make it last ten times as long.',done:s=>s.k===0&&s.s>=212&&s.s<=218},{text:'Look for a stress that aluminium bears for ever.',done:s=>s.k===1&&s.s<=110}],
};

const circleLab={
 title:'Build a Mohr circle',hint:'Drag the two points on the circle to change the stresses. Drag the ring at the element to turn it.',height:()=>470,start:{sx:80,sy:-20,t:40,q:0},
 demo:u=>({sx:80,sy:-20,t:40,q:snap(90*Math.sin(2*PI*u),1)}),
 geo:W=>({cx:W/2,ey:112,cy:348,k:Math.min(W-34,330)/2/165}),
 draw(s,W){
  const g=this.geo(W),k=g.k,v=onCut(s,s.q),C=(s.sx+s.sy)/2,R=Math.hypot((s.sx-s.sy)/2,s.t),X=x=>g.cx+x*k,Y=t=>g.cy+t*k;
  let o=element(g.cx,g.ey,30,s.q,v,118)+ring(g.cx,g.ey,86,'var(--line)',1.4);
  o+=arrow(8,g.cy,W-6,g.cy,MUTED,1.4)+arrow(X(0),g.cy-108,X(0),g.cy+112,MUTED,1.4)+text(W-8,g.cy-9,'σ','end',MUTED)+text(X(0)+8,g.cy+114,'τ','start',MUTED);
  if(R>.5)o+=ring(X(C),g.cy,R*k,INK,2.2)+line(X(s.sx),Y(s.t),X(s.sy),Y(-s.t),MUTED,1.4,dash)+line(X(v.sx),Y(v.t),X(v.sy),Y(-v.t),WARM,2)+glow(X(v.sx),Y(v.t),WARM);
  o+=glow(X(C),g.cy,MUTED);const l=X(C-R),h=X(C+R);
  return o+(R*k>26?tag(l-4,g.cy+24,num(C-R,0),INK,W)+tag(h+4,g.cy+24,num(C+R,0),INK,W):tag(X(C),g.cy+30,num(C,0),INK,W));
 },
 grips(s,W){const g=this.geo(W);return [grip('x',g.cx+s.sx*g.k,g.cy+s.t*g.k,'Point of the x-face',`σx = ${num(s.sx,0)}, τ = ${num(s.t,0)} MPa`),grip('y',g.cx+s.sy*g.k,g.cy-s.t*g.k,'Point of the y-face',`σy = ${num(s.sy,0)} MPa`),grip('q',g.cx+86*Math.cos(s.q*rad),g.ey-86*Math.sin(s.q*rad),'Turn of the element',num(s.q,0)+'°')]},
 move(s,id,x,y,W){const g=this.geo(W),v=clamp(snap((x-g.cx)/g.k,5),-100,100),t=clamp(snap((y-g.cy)/g.k,5),-60,60);if(id==='q')return {...s,q:clamp(snap(half(Math.atan2(g.ey-y,x-g.cx)),1),-90,90)};return id==='x'?{...s,sx:v,t}:{...s,sy:v,t:t===0?0:-t}},
 says(s){const v=onCut(s,s.q),C=(s.sx+s.sy)/2,R=Math.hypot((s.sx-s.sy)/2,s.t);if(R<.5)return 'The circle is a point. Every cut carries the same normal stress and no shear stress.';return `C = ${num(C,1)}, R = ${num(R,1)}, so the principal stresses are ${num(C+R,1)} and ${num(C-R,1)} MPa. The element is turned by ${num(s.q,0)}°, the copper line by ${num(2*s.q,0)}°. Now σ = ${num(v.sx,1)} and ${num(v.sy,1)}, τ = ${num(v.t,1)} MPa.`},
 goals:[{text:'Turn the element until its shear stress is gone.',done:s=>Math.abs(onCut(s,s.q).t)<=1.8&&Math.hypot((s.sx-s.sy)/2,s.t)>10},{text:'Make the state of a twisted shaft: only shear stress on the x-face and the y-face.',done:s=>s.sx===0&&s.sy===0&&s.t!==0},{text:'Shrink the circle to a point, but not at zero.',done:s=>s.sx===s.sy&&s.t===0&&s.sx!==0}],
};

const threeLab={
 title:'Do not forget the third circle',hint:'Drag the two principal stresses of the plate along the axis.',height:()=>410,start:{a:90,b:30},demo:u=>({a:90,b:snap(mix(80,-80,wave(u)),2)}),
 facts({a,b}){const p=[a,b,0].sort((x,y)=>y-x);return {p,plane:Math.abs(a-b)/2,top:(p[0]-p[2])/2}},
 draw(s,W){
  const f=this.facts(s),k=Math.min(W-40,360)/220,X=v=>W/2+v*k,y=156,big=[f.p[0],f.p[2]],mid=v=>X((v[0]+v[1])/2);let o=line(12,y,W-12,y,MUTED,1.4);
  o+=ring(mid(big),y,f.top*k,WARM,2.6,WARM,.16);for(const pr of [[f.p[0],f.p[1]],[f.p[1],f.p[2]]])o+=ring(mid(pr),y,(pr[0]-pr[1])/2*k,MUTED,1.5,'var(--panel)',.55);
  o+=ring(mid([s.a,s.b]),y,f.plane*k,BLUE,2.8)+glow(X(0),y,MUTED)+text(X(0),y+22,'0','middle',MUTED)+line(mid(big),y,mid(big),y-f.top*k,WARM,1.6,dash);
  return o+text(W/2,24,'Blue: cuts at a right angle to the plate','middle',BLUE)+bar(W,316,'Largest shear stress in the plane',f.plane/100,BLUE,num(f.plane,0)+' MPa')+bar(W,366,'Largest shear stress of all cuts',f.top/100,WARM,num(f.top,0)+' MPa');
 },
 grips(s,W){const k=Math.min(W-40,360)/220;return [grip('a',W/2+s.a*k,156,'First stress in the plate',num(s.a,0)+' MPa'),grip('b',W/2+s.b*k,156,'Second stress in the plate',num(s.b,0)+' MPa')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap((x-W/2)/(Math.min(W-40,360)/220),2),-100,100)}},
 says(s){const f=this.facts(s);return `Principal stresses: ${f.p.map(v=>num(v,0)).join(', ')} MPa. The third one, 0, belongs to the free surface. The largest shear stress is (${num(f.p[0],0)} − ${f.p[2]<0?`(${num(f.p[2],0)})`:num(f.p[2],0)})/2 = ${num(f.top,0)} MPa. ${f.top-f.plane>.5?'It acts on a cut that leans out of the plane.':'It lies in the plane of the plate.'}`},
 goals:[{text:'Make the blue circle the largest one.',done:s=>s.a*s.b<0},{text:'Make both stresses equal. The blue circle is gone. Is the shear stress gone too?',done:s=>s.a===s.b&&Math.abs(s.a)>=20}],
};

const NU=.3,RULES=[
 ['Largest normal stress',(a,b)=>Math.max(Math.abs(a),Math.abs(b))],
 ['Largest shear stress (Tresca)',(a,b)=>Math.max(Math.abs(a),Math.abs(b),Math.abs(a-b))],
 ['Largest strain',(a,b)=>Math.max(Math.abs(a-NU*b),Math.abs(b-NU*a),NU*Math.abs(a+b))],
 ['Total energy',(a,b)=>Math.sqrt(a*a+b*b-2*NU*a*b)],
 ['Shape energy (von Mises)',(a,b)=>Math.sqrt(a*a+b*b-a*b)]];
const edge=(f,X,Y,S)=>Array.from({length:181},(_,i)=>{const a=i*2*rad,c=Math.cos(a),d=Math.sin(a),r=S/f(c,d);return [X(r*c),Y(r*d)]});
const plane=(W,S,y0,h,most)=>{const k=Math.min(W-30,h)/2/most;return {k,X:v=>W/2+v*k,Y:v=>y0-v*k,axes:arrow(W/2-most*k,y0,W/2+most*k,y0,MUTED,1.4)+arrow(W/2,y0+most*k,W/2,y0-most*k,MUTED,1.4)+text(W/2+most*k,y0+19,'σ₁','end',MUTED)+text(W/2+9,y0-most*k+11,'σ₂','start',MUTED)}};
const yieldLab={
 title:'The map of yielding',hint:'Drag the point. Each place is a pair of principal stresses.',height:()=>420,start:{a:100,b:40},
 demo:u=>({a:snap(210*Math.cos(2*PI*u),5),b:snap(210*Math.sin(2*PI*u),5)}),
 facts({a,b}){return {tr:RULES[1][1](a,b),vm:RULES[4][1](a,b)}},
 draw(s,W){
  const g=plane(W,250,152,284,320),f=this.facts(s),px=g.X(s.a),py=g.Y(s.b),r=Math.max(f.vm,1);
  return g.axes+area(edge(RULES[4][1],g.X,g.Y,250),BLUE,.12,BLUE)+area(edge(RULES[1][1],g.X,g.Y,250),WARM,.14,WARM)+line(g.X(0),g.Y(0),g.X(s.a*250/r),g.Y(s.b*250/r),MUTED,1.4,dash)+line(g.X(0),g.Y(0),px,py,INK,2.2)
   +text(14,24,'von Mises','start',BLUE)+text(14,44,'Tresca','start',WARM)+bar(W,342,'Tresca, share of yield',f.tr/250,WARM,num(f.tr/2.5,0)+'%')+bar(W,392,'von Mises, share of yield',f.vm/250,BLUE,num(f.vm/2.5,0)+'%');
 },
 grips(s,W){const g=plane(W,250,152,284,320);return [grip('p',g.X(s.a),g.Y(s.b),'State of stress',`σ₁ = ${num(s.a,0)}, σ₂ = ${num(s.b,0)} MPa`)]},
 move(s,id,x,y,W){const {k}=plane(W,250,152,284,320);return {a:clamp(snap((x-W/2)/k,5),-300,300),b:clamp(snap((152-y)/k,5),-300,300)}},
 says(s){const f=this.facts(s),v=t=>t>250?'yields':'stays elastic';return `The steel yields at 250 MPa in a simple pull. Tresca: ${num(f.tr,0)} MPa, it ${v(f.tr)}. Von Mises: ${num(f.vm,0)} MPa, it ${v(f.vm)}.${s.a*s.b>0&&Math.max(Math.abs(s.a),Math.abs(s.b))>250&&f.vm<=250?' One stress is above 250 MPa, and it still holds: the second stress helps.':''}`},
 goals:[{text:'Find a state that is safe by von Mises, but not by Tresca.',done(s){const f=yieldLab.facts(s);return f.vm<=250&&f.tr>250}},{text:'Find pure shear: σ₂ = −σ₁. Go to the edge. Here the two rules differ most.',done(s){return s.a===-s.b&&yieldLab.facts(s).vm>=235&&yieldLab.facts(s).vm<=265}},{text:'Pull with more than 260 MPa in one direction without yielding by von Mises.',done(s){return Math.max(s.a,s.b)>=265&&yieldLab.facts(s).vm<=250}}],
};

const meanLab={
 title:'A steady pull uses up the reserve',hint:'Drag the point: to the right for more mean stress, up for more amplitude.',height:()=>440,start:{m:100,a:80},
 demo:u=>({m:snap(420*wave(u),5),a:80}),
 facts({m,a}){const good=a/200+m/500,sod=a/200+m/350,x=a/200,y=m/500;return {good,sod,ger:y<1e-9?x:(x+Math.sqrt(x*x+4*y*y))/2,first:(a+m)/350}},
 draw(s,W){
  const f=this.facts(s),X=v=>PAD+v/520*(W-2*PAD+14),Y=v=>404-v*.86,T=v=>116-v*.17,p=[],q=[];for(let i=0;i<=120;i++)p.push([PAD+i/120*(W-2*PAD),T(s.m+s.a*Math.sin(i/120*8*PI))]);for(let i=0;i<=40;i++)q.push([X(i*12.5),Y(200*(1-(i/40)**2))]);
  let o=line(PAD,T(0),W-PAD,T(0),MUTED,1.2)+line(PAD,T(350),W-PAD,T(350),INK,1.2,dash)+text(W-PAD,T(350)-7,'Yield','end',MUTED)+line(PAD,T(s.m),W-PAD,T(s.m),BLUE,1.6,dash)+pathOf(p,WARM,2.2)+text(PAD,30,'Stress in time','start',MUTED);
  o+=line(X(0),404,W-PAD+10,404,MUTED,1.2)+line(X(0),404,X(0),200,MUTED,1.2)+pathOf(q,BLUE,2.4)+line(X(0),Y(200),X(500),404,WARM,2.4)+line(X(0),Y(200),X(350),404,MUTED,2)+line(X(350-233),Y(233),X(350),404,INK,1.4,dash);
  return o+text(X(0)+6,194,'Amplitude','start',MUTED)+text(W-PAD+10,425,'Mean stress','end',MUTED)+text(W-8,226,'Gerber','end',BLUE)+text(W-8,246,'Goodman','end',WARM)+text(W-8,266,'Soderberg','end',MUTED)+text(W-8,286,'first yield','end',INK)+line(X(0),404,X(s.m),Y(s.a),INK,1.4);
 },
 grips(s,W){return [grip('p',PAD+s.m/520*(W-2*PAD+14),404-s.a*.86,'Load',`mean ${num(s.m,0)}, amplitude ${num(s.a,0)} MPa`)]},
 move(s,id,x,y,W){return {m:clamp(snap((x-PAD)/(W-2*PAD+14)*520,5),0,500),a:clamp(snap((404-y)/.86,5),0,220)}},
 says(s){const f=this.facts(s),w=v=>v>1?'fails':'safe';return `The stress goes from ${num(s.m-s.a,0)} to ${num(s.m+s.a,0)} MPa. Used share: Soderberg ${num(f.sod*100,0)}% (${w(f.sod)}), Goodman ${num(f.good*100,0)}% (${w(f.good)}), Gerber ${num(f.ger*100,0)}% (${w(f.ger)}).${f.first>1?' The peak is above the yield stress of 350 MPa, so it yields in the first cycle.':''}`},
 goals:[{text:'Load the part from zero to a peak and back to zero.',done:s=>s.m===s.a&&s.a>=20},{text:'Find a load that is safe by Gerber, but not by Goodman.',done(s){const f=meanLab.facts(s);return f.ger<1&&f.good>1}},{text:'Find a load that Goodman allows, but that yields in the first cycle.',done(s){const f=meanLab.facts(s);return f.good<1&&f.first>1}}],
};

const weldLab={
 title:'Which way should the weld run?',hint:'Drag the handle to turn the weld on the tank.',height:()=>380,start:{q:35,t:0},presets:[['Pressure only',{t:0}],['Pressure and torque',{t:30}]],
 demo:u=>({q:snap(90*Math.sin(2*PI*u),1),t:0}),
 at:s=>{const v=onCut({sx:100,sy:50,t:s.t},s.q);return {s:v.sx,t:v.t}}, // x is the hoop direction, y runs along the axis
 draw(s,W){
  const c=W/2,y=118,R=62,x0=40,x1=W-40,f=this.at(s),a=s.q*rad,E=16;let o=area([...Array.from({length:21},(_,i)=>{const b=PI/2+i*PI/20;return [x0+E*Math.cos(b),y-R*Math.sin(b)]}),...Array.from({length:21},(_,i)=>{const b=-PI/2+i*PI/20;return [x1+E*Math.cos(b),y-R*Math.sin(b)]})],MUTED,.14,INK);
  // The weld is a helix. It passes the middle of the picture at the angle q to the axis.
  if(Math.abs(s.q)<.5)o+=line(x0-12,y,x1+12,y,WARM,3.4);else{let p=[];const cot=1/Math.tan(a),end=Math.min(40*PI,(x1-c)/(R*Math.abs(cot)+1e-9)+PI/2);for(let b=-end;b<=end+.01;b+=.05){const x=c+R*b*cot;if(Math.cos(b)>0&&x>=x0-6&&x<=x1+6)p.push([x,y-R*Math.sin(b)]);else{if(p.length>1)o+=pathOf(p,WARM,3.4);p=[]}}if(p.length>1)o+=pathOf(p,WARM,3.4)}
  const T=[Math.cos(a),-Math.sin(a)],N=[Math.sin(a),Math.cos(a)],l=f.s*.42;for(const e of [1,-1]){o+=arrow(c+N[0]*8*e,y+N[1]*8*e,c+N[0]*(8+l)*e,y+N[1]*(8+l)*e,INK,3);if(Math.abs(f.t)>2)o+=arrow(c+(N[0]*9-T[0]*f.t*.5)*e,y+(N[1]*9-T[1]*f.t*.5)*e,c+(N[0]*9+T[0]*f.t*.5)*e,y+(N[1]*9+T[1]*f.t*.5)*e,BLUE,3)}
  return o+text(c,30,'Hoop stress 100 MPa, axial stress 50 MPa','middle',MUTED)+text(c,212,`${num(Math.abs(s.q),0)}° between weld and axis`,'middle',INK)+bar(W,284,'Pull across the weld',f.s/115,INK,num(f.s,0)+' MPa')+bar(W,336,'Shear stress along the weld',Math.abs(f.t)/115,BLUE,num(Math.abs(f.t),0)+' MPa');
 },
 grips(s,W){return [grip('q',W/2+52*Math.cos(s.q*rad),118-52*Math.sin(s.q*rad),'Direction of the weld',num(s.q,0)+'°')]},
 move(s,id,x,y,W){return {...s,q:clamp(snap(half(Math.atan2(118-y,x-W/2)),1),-90,90)}},
 says(s){const f=this.at(s),C=75,R=Math.hypot(25,s.t);return `The normal of the weld is turned by ${num(Math.abs(s.q),0)}° from the hoop direction. Across the weld: ${num(f.s,1)} MPa. Along it: ${num(Math.abs(f.t),1)} MPa. The principal stresses do not depend on the weld: ${num(C+R,1)} and ${num(C-R,1)} MPa.`},
 goals:[{text:'Pressure only: find the weld with the smallest pull across it.',done:s=>s.t===0&&Math.abs(s.q)>=89},{text:'Pressure only: find the weld with the largest shear stress.',done:s=>s.t===0&&Math.abs(Math.abs(s.q)-45)<=1},{text:'With a torque: find a weld that carries no shear stress.',done(s){return s.t>0&&Math.abs(weldLab.at(s).t)<1}}],
};

const gaugeLab={
 title:'Glue three strain gauges anywhere',hint:'Drag the first gauge to turn the rosette.',height:()=>440,start:{q:12},demo:u=>({q:snap(90*Math.sin(2*PI*u),1)}),
 MAIN:32,C:200,R:400,
 read(q){return [0,45,90].map(d=>this.C+this.R*Math.cos(2*(q+d-this.MAIN)*rad))},
 draw({q},W){
  const cx=W/2,cy=100,k=Math.min(W-70,225)/2/420,X=e=>cx+(e-200)*k,y=306,e=this.read(q);let o=area([[34,cy-76],[W-34,cy-76],[W-34,cy+76],[34,cy+76]],MUTED,.1,INK);
  ['a','b','c'].forEach((l,i)=>{const a=(q+45*i)*rad,C=Math.cos(a),S=-Math.sin(a),P=(u,v)=>[cx+C*u-S*v,cy+S*u+C*v];o+=area([P(16,-7),P(52,-7),P(52,7),P(16,7)],i===1?BLUE:WARM,.28,INK);for(const v of [-3.5,0,3.5])o+=line(...P(20,v),...P(48,v),INK,1);if(i)o+=text(P(66,0)[0],P(66,0)[1]+4,l,'middle',INK)});
  o+=line(12,y,W-12,y,MUTED,1.3)+line(X(0),y-96,X(0),y+96,MUTED,1.3)+ring(X(200),y,400*k,MUTED,2)+glow(X(200),y,MUTED)+text(W-10,y-8,'Strain','end',MUTED);
  ['a','b','c'].forEach((l,i)=>{const a=2*(this.MAIN-q-45*i)*rad,px=X(200)+400*k*Math.cos(a),py=y+400*k*Math.sin(a),c=i===1?BLUE:WARM;o+=line(X(200),y,px,py,c,2)+glow(px,py,c)+text(X(200)+(400*k-17)*Math.cos(a+.16),y+(400*k-17)*Math.sin(a+.16)+5,l,'middle',c)});
  return o+['a','b','c'].map((l,i)=>text(W*(i+.5)/3,432,`${l} = ${num(e[i],0)} µ`,'middle',i===1?BLUE:WARM)).join('');
 },
 grips({q},W){return [grip('q',W/2+66*Math.cos(q*rad),100-66*Math.sin(q*rad),'Direction of gauge a',num(q,0)+'°')]},
 move(s,id,x,y,W){return {q:clamp(snap(half(Math.atan2(100-y,x-W/2)),1),-90,90)}},
 says({q}){const [a,b,c]=this.read(q),g=2*b-a-c;return `From the readings: C = (${num(a,0)} ${c<0?'−':'+'} ${num(Math.abs(c),0)})/2 = ${num((a+c)/2,0)} µ and γ/2 = ${num(g/2,0)} µ. This gives R = ${num(Math.hypot((a-c)/2,g/2),0)} µ. The readings change with each turn, but the principal strains stay at 600 and −200 µ.`},
 goals:[{text:'Turn the rosette until gauge a reads a principal strain. What does gauge b read then?',done(s){const e=gaugeLab.read(s.q);return Math.abs(Math.abs(e[0]-200)-400)<2}},{text:'Turn it until a and c read the same. Where is the largest strain now?',done(s){const e=gaugeLab.read(s.q);return Math.abs(e[0]-e[2])<30}}],
};

const TONE=[INK,WARM,'var(--teal)',MUTED,BLUE],fiveLab={
 title:'Five rules, one state of stress',hint:'Drag the point and compare the safety factors.',height:()=>520,start:{a:120,b:-60},demo:u=>({a:snap(150*Math.cos(2*PI*u),5),b:snap(150*Math.sin(2*PI*u),5)}),
 facts:({a,b})=>RULES.map(r=>280/Math.max(r[1](a,b),1e-6)),
 draw(s,W){
  const g=plane(W,280,140,262,350);let o=g.axes;RULES.forEach((r,i)=>{o+=pathOf(edge(r[1],g.X,g.Y,280),TONE[i],i===1||i===4?2.6:1.7,i===3?dash:'')});
  const f=this.facts(s);o+=line(g.X(0),g.Y(0),g.X(s.a),g.Y(s.b),INK,1.6);RULES.forEach((r,i)=>{o+=bar(W,318+i*43,r[0],Math.min(f[i],5)/5,TONE[i],f[i]>9?'above 9':'n = '+num(f[i],2))});return o;
 },
 grips(s,W){const g=plane(W,280,140,262,350);return [grip('p',g.X(s.a),g.Y(s.b),'State of stress',`σ₁ = ${num(s.a,0)}, σ₂ = ${num(s.b,0)} MPa`)]},
 move(s,id,x,y,W){const {k}=plane(W,280,140,262,350);return {a:clamp(snap((x-W/2)/k,5),-300,300),b:clamp(snap((140-y)/k,5),-300,300)}},
 says(s){const f=this.facts(s),hi=f.indexOf(Math.max(...f)),lo=f.indexOf(Math.min(...f));if(Math.max(...f)>99)return 'No load.';return `S = 280 MPa and ν = 0.3. ${f[hi]-f[lo]<.005?`All five rules give n = ${num(f[0],2)}.`:`${RULES[hi][0]} gives the largest factor, ${num(f[hi],2)}. ${RULES[lo][0]} gives the smallest, ${num(f[lo],2)}.`} ${s.a*s.b<0?'The signs differ, so the rules spread out.':s.a*s.b>0?'Both stresses have the same sign, so the first two rules agree.':'With one stress only, you have the tension test.'}`},
 goals:[{text:'Find a load for which all five rules agree.',done:s=>(s.a===0)!==(s.b===0)},{text:'Find a state in which the first rule gives twice the factor of Tresca.',done:s=>s.a===-s.b&&s.a!==0},{text:'Find a state in which von Mises gives the largest factor of all five.',done(s){const f=fiveLab.facts(s);return Math.max(Math.abs(s.a),Math.abs(s.b))>=100&&f.every((v,i)=>i===4||f[4]>v+.01)}}],
};

const matrixLab={
 title:'Stress is a machine for directions',hint:'Drag the ink arrow, the normal of the cut. The copper arrow is the force on this cut.',height:()=>370,start:{q:75,sx:70,sy:-20,t:40},
 presets:[['A mixed state',{sx:70,sy:-20,t:40}],['Equal from all sides',{sx:60,sy:60,t:0}]],demo:u=>({q:snap(360*u,1),sx:70,sy:-20,t:40}),
 force(s){const c=Math.cos(s.q*rad),d=Math.sin(s.q*rad),f=[s.sx*c+s.t*d,s.t*c+s.sy*d];return {f,s:f[0]*c+f[1]*d,t:-f[0]*d+f[1]*c}},
 draw(s,W){
  const cx=W/2,cy=166,k=Math.min(W-60,280)/2/92,f=this.force(s),c=Math.cos(s.q*rad),d=Math.sin(s.q*rad),L=112,p=[];for(let i=0;i<=72;i++){const g=this.force({...s,q:i*5}).f;p.push([cx+g[0]*k,cy-g[1]*k])}
  let o=area(p,WARM,.1,WARM)+ring(cx,cy,L,'var(--line)',1.4)+line(cx+d*70,cy+c*70,cx-d*70,cy-c*70,MUTED,4);o+=arrow(cx,cy,cx+c*(L-14),cy-d*(L-14),INK,2.4)+arrow(cx,cy,cx+f.f[0]*k,cy-f.f[1]*k,WARM,4);
  return o+text(cx,30,`Matrix: ${num(s.sx,0)}  ${num(s.t,0)}  /  ${num(s.t,0)}  ${num(s.sy,0)}`,'middle',MUTED)+text(W*.27,330,`Across: ${num(f.s,0)} MPa`,'middle',INK)+text(W*.73,330,`Along: ${num(Math.abs(f.t),0)} MPa`,'middle',BLUE)+text(cx,356,'Copper line: the forces of all cuts','middle',WARM);
 },
 grips(s,W){return [grip('q',W/2+112*Math.cos(s.q*rad),166-112*Math.sin(s.q*rad),'Normal of the cut',num(s.q,0)+'°')]},
 move(s,id,x,y,W){let q=Math.atan2(166-y,x-W/2)/rad;if(q<0)q+=360;return {...s,q:snap(q,1)}},
 says(s){const f=this.force(s),flat=Math.abs(f.t)<1.5;return `t = σn = (${num(f.f[0],0)}, ${num(f.f[1],0)}) MPa. ${flat?`The force is straight along n, so this is a principal direction. The stretch factor is the principal stress, about ${num(f.s,0)} MPa.${f.s<0?' It is negative: the cut is pressed.':''}`:'The force and n point in different directions, so there is shear stress on the cut.'}`},
 goals:[{text:'Find a direction in which the force pulls straight along n.',done(s){const f=matrixLab.force(s);return s.sx!==s.sy&&Math.abs(f.t)<1.5&&f.s>0}},{text:'Find the other principal direction. What does the force do there?',done(s){const f=matrixLab.force(s);return s.sx!==s.sy&&Math.abs(f.t)<1.5&&f.s<0}},{text:'Take the same stress from all sides. How many principal directions are there now?',done:s=>s.sx===s.sy}],
};

const crackLab={
 title:'Yield or sudden break?',hint:'Drag the tip of the crack. Drag the arrow at the top to change the stress.',height:()=>430,start:{a:10,s:150,K:100},presets:[['New steel',{K:100}],['Cold and irradiated steel',{K:30}]],
 demo:u=>({a:snap(mix(4,80,wave(u)),1),s:150,K:100}),
 facts(s){const K=s.s*Math.sqrt(PI*s.a/1000),Sy=s.K===30?450:350;return {K,Sy,crack:K/s.K,yields:s.s/Sy,limit:(s.K/s.s)**2/PI*1000}},
 draw(s,W){
  const f=this.facts(s),c=W/2,y=186,h=Math.min(130,W/2-24),k=(h-14)/80,x=s.a*k,op=1.5+s.s/60,L=16+s.s/400*42;let o=rect(c-h,y-72,2*h,144,MUTED,.12);
  o+=`<path d="M${n(c-x)} ${y}Q${n(c)} ${n(y-2*op)} ${n(c+x)} ${y}Q${n(c)} ${n(y+2*op)} ${n(c-x)} ${y}Z" fill="${INK}"/>`;for(const e of [-1,1])for(const r of [5,10,15,20])o+=ring(c+e*x,y,r*clamp(f.crack,.1,1.3),f.crack>=1?WARM:BLUE,1.3);
  for(const d of [-.75,-.375,0,.375,.75])o+=arrow(c+d*h,y-78,c+d*h,y-78-L,WARM,2.6)+arrow(c+d*h,y+78,c+d*h,y+78+L,WARM,2.6);
  if(f.crack>=1)o+=pathOf([[c-h,y+3],[c-h*.8,y-4],[c-x,y],[c+x,y],[c+h*.8,y+4],[c+h,y-3]],WARM,3);
  return o+text(c+h,26,`K = ${num(f.K,1)} MPa·√m`,'end',INK)+bar(W,358,'Crack: K and the toughness',f.crack,f.crack>=1?WARM:BLUE,num(f.crack*100,0)+'%')+bar(W,408,'Yield: stress and yield stress',f.yields,f.yields>=1?WARM:INK,num(f.yields*100,0)+'%');
 },
 grips(s,W){const h=Math.min(130,W/2-24);return [grip('a',W/2+s.a*(h-14)/80,186,'Tip of the crack',num(s.a,0)+' mm from the middle'),grip('s',W/2,108-(16+s.s/400*42),'Stress',num(s.s,0)+' MPa')]},
 move(s,id,x,y,W){const h=Math.min(130,W/2-24);return id==='a'?{...s,a:clamp(snap((x-W/2)/(h-14)*80,1),1,80)}:{...s,s:clamp(snap((108-y-16)/42*400,10),40,400)}},
 says(s){const f=this.facts(s);return `K = σ√(πa) = ${num(f.K,1)}, and the steel bears ${s.K} MPa·√m. At ${num(s.s,0)} MPa, the critical half length is ${num(f.limit,0)} mm. ${f.crack>=1?(f.yields<1?'The crack runs, although the stress is below the yield stress.':'Both limits are passed.'):f.yields>=1?'It yields first, so you see it bend before it breaks.':'It holds.'}`},
 goals:[{text:'New steel: break it although the stress is below yield.',done(s){const f=crackLab.facts(s);return s.K===100&&f.crack>=1&&f.yields<1}},{text:'New steel: make it yield before the crack runs.',done(s){const f=crackLab.facts(s);return s.K===100&&f.crack<1&&f.yields>=1}},{text:'Old steel: break it at 150 MPa or less with a crack that ends within 13 mm.',done(s){const f=crackLab.facts(s);return s.K===30&&f.crack>=1&&s.a<=13&&s.s<=150}}],
};

const growLab={
 title:'A crack grows, slowly and then fast',hint:'Drag the end of the curve to change the stress range. Drag the crack to choose its first length.',height:()=>400,start:{r:160,a:1},demo:u=>({r:snap(mix(200,85,wave(u)),1),a:1}),
 // Paris: da/dN = 6.9e-12·ΔK³ in m, with ΔK in MPa·√m. The crack runs at 60 MPa·√m.
 facts({r,a}){const end=(60/r)**2/PI,c=6.9e-12*r**3*PI**1.5,life=x=>2/c*((a/1000)**-.5-x**-.5);return {end:end*1000,N:life(end),life:x=>life(x/1000)}},
 geo:W=>({X:N=>PAD+Math.min(N,3.2e6)/3.2e6*(W-2*PAD),Y:a=>356-Math.min(a,190)*.95}),
 draw(s,W){
  const f=this.facts(s),g=this.geo(W),p=[],c=W/2;for(let i=0;i<=70;i++){const a=s.a*(f.end/s.a)**(i/70);p.push([g.X(Math.max(0,f.life(a))),g.Y(a)])}
  let o=rect(40,34,W-80,66,MUTED,.12)+`<path d="M${n(c-s.a*10)} 67Q${n(c)} 59 ${n(c+s.a*10)} 67Q${n(c)} 75 ${n(c-s.a*10)} 67Z" fill="${INK}"/>`+text(48,52,'First crack, enlarged','start',MUTED);
  o+=line(PAD,356,W-PAD,356,MUTED,1.2)+line(PAD,356,PAD,160,MUTED,1.2)+text(PAD+6,152,'Half length of the crack','start',MUTED)+text(W-PAD,392,'Million cycles','end',MUTED);for(const m of [1,2,3])o+=text(g.X(m*1e6),373,m,'middle',MUTED);
  const x=g.X(f.N),y=g.Y(f.end);return o+pathOf(p,WARM,3)+line(x,y,x,356,MUTED,1.3,dash)+tag(clamp(x,PAD+40,W-60),y-16,num(f.end,0)+' mm: it runs',WARM,W)+'';
 },
 grips(s,W){const f=this.facts(s),g=this.geo(W);return [grip('r',g.X(f.N),g.Y(f.end),'Stress range',num(s.r,0)+' MPa'),grip('a',W/2+s.a*10,67,'First crack',num(s.a)+' mm')]},
 move(s,id,x,y,W){if(id==='a')return {...s,a:clamp(snap((x-W/2)/10,.5),.5,8)};const N=clamp((x-PAD)/(W-2*PAD),0,1)*3.2e6;let r=200;while(r>80&&this.facts({...s,r}).N<N)r--;return {...s,r}},
 says(s){const f=this.facts(s),h=f.life(f.end/2)/f.N;return `With a stress range of ${num(s.r,0)} MPa and a first half length of ${num(s.a)} mm, the crack runs after ${f.N<1e6?num(f.N/1e3,0)+' thousand':num(f.N/1e6,2)+' million'} cycles. It needs ${num(h*100,0)}% of this time to reach half of its final length.`},
 goals:[{text:'Halve the stress range from 160 to 80 MPa. How many times longer does the part last?',done:s=>s.r<=80&&s.a===1},{text:'An inspection misses cracks below 5 mm. How much life is left from there at 160 MPa?',done:s=>s.a===5&&s.r===160}],
};
export const mohrLabs={'mohr-cut':cutLab,'mohr-life':lifeLab,'mohr-circle':circleLab,'mohr-three':threeLab,'mohr-yield':yieldLab,'mohr-mean':meanLab,'mohr-weld':weldLab,'mohr-gauges':gaugeLab,'mohr-five':fiveLab,'mohr-matrix':matrixLab,'mohr-crack':crackLab,'mohr-grow':growLab};
