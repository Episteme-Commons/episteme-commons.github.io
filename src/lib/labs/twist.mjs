// Figures to play with for torsion and combined loads. Lengths of sections in mm, torques in N·m, stresses in MPa, G = 80 GPa.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,scaleX,glow,chart,tag,grip} from './beam.mjs';
import {wave,area,rect,bar,profile} from './bend.mjs';
const {line,arrow,curl,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const disc=(x,y,r,c=BLUE,o=.14,s=INK)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="1.6"/>`;
const J=d=>PI*d**4/32,turnOf=(T,L,d)=>T*1e3*L*1e3/(80000*J(d))/rad; // degrees, for T in N·m, L in m, d in mm
// A shaft from the side with lines along its surface. angles gives the turn in degrees at each x (0 to 1).
function side(x0,x1,y,R,turn,color=WARM){let o=rect(x0,y-R,x1-x0,2*R,BLUE,.1);for(let a=-150;a<=180;a+=30){const p=[];for(let i=0;i<=30;i++){const b=(a+turn(i/30))*rad;if(Math.cos(b)>0)p.push([mix(x0,x1,i/30),y-R*Math.sin(b)]);else if(p.length){o+=p.length>1?pathOf(p,color,1.5):'';p.length=0}}if(p.length>1)o+=pathOf(p,color,1.5)}return o}
export const hatch=(x,y,h,left=true)=>line(x,y-h,x,y+h,INK,4)+Array.from({length:7},(_,i)=>line(x+(left?-9:9),y-h+(i+.8)*h/3.4,x,y-h+(i+.2)*h/3.4,MUTED,1.3)).join('');

const gridLab={
 title:'Twist a shaft',hint:'Turn the end of the shaft. Drag the mark inwards to look inside.',height:()=>270,start:{T:300,r:20},demo:u=>({T:600*Math.sin(2*PI*u),r:20}),
 geo(W){const R=Math.min(74,W*.19);return {R,cx:W-R-34,cy:130,x0:24,x1:W-2*R-66}},
 draw(s,W){
  const g=this.geo(W),phi=s.T/600*50,top=s.T*1e3*20/J(40);let o=hatch(g.x0,g.cy,48)+side(g.x0,g.x1,g.cy,40,u=>phi*u);
  o+=disc(g.cx,g.cy,g.R)+line(g.cx,g.cy,g.cx,g.cy-g.R,MUTED,1.2,dash);const e=a=>[g.cx+g.R*Math.sin(a*rad),g.cy-g.R*Math.cos(a*rad)];o+=line(g.cx,g.cy,...e(phi),WARM,2.4);
  // Arrows across the radius that points down to the left.
  const a=225,ux=Math.sin(a*rad),uy=-Math.cos(a*rad);for(let i=1;i<=5;i++){const q=i/5,k=q*s.T/600*46;if(Math.abs(k)>7){const x=g.cx+ux*g.R*q,y=g.cy+uy*g.R*q;o+=arrow(x,y,x-uy*k,y+ux*k,BLUE,2)}}
  o+=line(g.cx,g.cy,g.cx+ux*g.R,g.cy+uy*g.R,INK,1.4);
  return o+text((g.x0+g.x1)/2,40,`T = ${num(s.T,0)} N·m`,'middle',WARM)+text(g.cx,g.cy-g.R-16,'Section','middle',MUTED)+tag(g.cx,g.cy+g.R+30,num(Math.abs(top*s.r/20),0)+' MPa',BLUE,W)+text(g.x0,236,'40 mm thick, 1 m long','start',MUTED);
 },
 grips(s,W){const g=this.geo(W),a=s.T/600*50*rad,k=g.R*s.r/20;return [grip('T',g.cx+g.R*Math.sin(a),g.cy-g.R*Math.cos(a),'End of the shaft',num(s.T,0)+' N·m'),grip('r',g.cx-k*Math.SQRT1_2,g.cy+k*Math.SQRT1_2,'Distance from the centre',num(s.r,0)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W),dx=x-g.cx,dy=y-g.cy;if(id==='r')return {...s,r:clamp(snap((dy-dx)*Math.SQRT1_2/g.R*20,1),0,20)};return {...s,T:clamp(snap(Math.atan2(dx,Math.max(1,-dy))/rad/50*600,20),-600,600)}},
 says(s){const t=Math.abs(s.T)*1e3*s.r/J(40);return Math.abs(s.T)<5?'No torque: the lines on the surface are straight.':`The end turns by ${num(Math.abs(turnOf(s.T,1,40)),2)}°, drawn about 30 times larger. ${s.r===0?'In the centre nothing slides, so there is no stress.':`At ${num(s.r,0)} mm from the centre, the shear stress is ${num(t,0)} MPa.${s.r<20?` At the surface, it is ${num(t*20/s.r,0)} MPa.`:' This is the largest one.'}`}`},
 goals:[{text:'Find the place with half of the largest stress.',done:s=>Math.abs(s.T)>50&&s.r===10},{text:'Twist the other way. What happens to the lines and arrows?',done:s=>s.T<=-200}],
};

const powerLab={
 title:'The same power, slow or fast',hint:'Drag the point along the curve.',height:()=>390,start:{P:30,n:300},presets:[['10 kW',{P:10}],['30 kW',{P:30}],['90 kW',{P:90}]],
 demo:u=>({P:30,n:snap(mix(150,2800,wave(u)),10)}),
 facts({P,n}){const T=P*1e3/(2*PI*n/60);return {T,d:Math.cbrt(16*T*1e3/(PI*45))}},
 draw(s,W){
  const X=v=>PAD+v/3000*(W-2*PAD),Y=T=>340-Math.min(T,2000)/2000*170,f=this.facts(s),p=[];for(let v=60;v<=3000;v+=20){const T=this.facts({P:s.P,n:v}).T;if(T<=2000)p.push([X(v),Y(T)])}
  return side(PAD,W-PAD,72,f.d*.52,()=>0,MUTED)+text(W/2,24,`Shaft: ${num(f.d,0)} mm`,'middle',INK)+line(PAD,340,W-PAD,340,MUTED,1.2)+line(PAD,340,PAD,160,MUTED,1.2)+area([[X(0),340],[X(0),Y(f.T)],[X(s.n),Y(f.T)],[X(s.n),340]],WARM,.18,WARM)+pathOf(p,BLUE,2.4)
   +text(PAD+6,152,'Torque','start',MUTED)+text(W-PAD,364,'Revolutions per minute','end',MUTED)+text(clamp(X(s.n)/2+PAD/2,PAD+30,W),332,s.n>700?num(s.P,0)+' kW':'','middle',WARM)+tag(X(s.n)+(s.n>1500?-54:58),Y(f.T)-14,num(f.T,0)+' N·m',BLUE,W);
 },
 grips(s,W){return [grip('n',PAD+s.n/3000*(W-2*PAD),340-Math.min(this.facts(s).T,2000)/2000*170,'Speed',num(s.n,0)+' revolutions per minute')]},
 move(s,id,x,y,W){return {...s,n:clamp(snap((x-PAD)/(W-2*PAD)*3000,10),s.P===90?440:s.P===30?150:60,3000)}},
 says(s){const f=this.facts(s);return `ω = 2π × ${num(s.n,0)}/60 = ${num(2*PI*s.n/60,0)} rad/s. T = P/ω = ${num(f.T,0)} N·m. At 45 MPa, the shaft needs ${num(f.d,1)} mm. The copper box is T times speed: the power. Its area is the same all along the curve.`},
 goals:[{text:'With 30 kW, make the shaft half as thick as at 300 revolutions per minute.',done:s=>s.P===30&&s.n>=2370&&s.n<=2450},{text:'Choose 90 kW. At which speed does the shaft need the same thickness as 30 kW at 300?',done:s=>s.P===90&&Math.abs(s.n-900)<=30}],
};

const stepsLab={
 title:'Two torques on a stepped shaft',hint:'Drag the two arrows up or down. Below zero, the torque turns the other way.',height:()=>500,start:{a:1200,b:400},
 demo:u=>({a:1200*Math.cos(2*PI*u),b:400}),
 facts({a,b}){const t1=turnOf(a+b,.8,60),t2=turnOf(b,.5,40);return {T1:a+b,T2:b,t1,end:t1+t2,s1:16e3*(a+b)/(PI*60**3),s2:16e3*b/(PI*40**3)}},
 draw(s,W){
  const f=this.facts(s),[X]=scaleX(1.3,W),y=110,k=26,mid=X(.8),A=chart([[0,f.T1],[.8,f.T1],[.8,f.T2],[1.3,f.T2]],X,W,280,42,2200,WARM,'T','Torque in N·m',{gap:18}),B=chart([[0,0],[.8,f.t1],[1.3,f.end]],X,W,430,46,2,BLUE,'θ','Turn in degrees',{gap:18});
  let o=hatch(X(0),y,44)+side(X(0),mid,y,34,u=>f.t1*k*u)+side(mid,X(1.3),y,23,u=>k*(f.t1+(f.end-f.t1)*u));
  for(const [x,v,h] of [[mid,s.a,38],[X(1.3),s.b,27]]){const top=y-v/50;o+=line(x,y,x,top,WARM,2)+(Math.abs(v)>20?curl(x,y,h,v>0?120:-120,v>0?-120:120,WARM):'')+text(x,42,num(v,0),'middle',WARM)}
  return o+A.svg+B.svg+tag(X(.4),A.Y(f.T1)+(f.T1<0?22:-8),num(f.T1,0),WARM,W)+tag(X(1.05),A.Y(f.T2)+(f.T2<0?22:-8),num(f.T2,0),WARM,W)+glow(X(1.3),B.Y(f.end),BLUE)+tag(X(1.3),B.Y(f.end)+(f.end<0?24:-13),num(f.end,2)+'°',BLUE,W);
 },
 grips(s,W){const [X]=scaleX(1.3,W);return [grip('a',X(.8),110-s.a/50,'Torque at the step',num(s.a,0)+' N·m'),grip('b',X(1.3),110-s.b/50,'Torque at the end',num(s.b,0)+' N·m')]},
 move(s,id,x,y){const v=(110-y)*50;return id==='a'?{...s,a:clamp(snap(v,50),-2000,1600)}:{...s,b:clamp(snap(v,50),-600,600)}},
 says(s){const f=this.facts(s);return `Cut each part and add the torques on its right: ${num(f.T2,0)} N·m in the thin part, ${num(f.T1,0)} N·m in the thick part. Stresses: ${num(Math.abs(f.s2),1)} and ${num(Math.abs(f.s1),1)} MPa. The turns add up to ${num(f.end,2)}° at the end.`},
 goals:[{text:'Take all torque out of the thick part, without stopping the load at the end.',done:s=>s.b!==0&&s.a===-s.b},{text:'Bring the end back to 0° while the thin part is still twisted.',done(s){return Math.abs(s.b)>=100&&Math.abs(stepsLab.facts(s).end)<.045}}],
};

const crackLab={
 title:'Bend and twist a piece of chalk',hint:'Drag the point: to the right for more bending, up for more twisting.',height:()=>400,start:{M:600,T:800},
 demo:u=>({M:snap(1000*Math.cos(PI/2*wave(u)),20),T:snap(1000*Math.sin(PI/2*wave(u)),20)}),
 facts({M,T}){const e=Math.hypot(M,T),a=e?Math.atan2(T,M)/2/rad:0;return {e,a,tau:16e3*e/(PI*50**3),pull:16e3*(M+e)/(PI*50**3)}},
 geo:W=>({x:W/2-Math.min(120,W*.36)+6,y:366,k:Math.min(180,W*.54)/1000}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),y=74,R=36,x0=W/2-Math.min(170,W*.4),x1=W-x0,a=f.a*rad,c=W/2,run=R*Math.tan(a);let o=rect(x0,y-R,x1-x0,2*R,MUTED,.1);
  if(f.e>40){const m=Math.min(run,(x1-x0)/2-10);o+=pathOf(Array.from({length:21},(_,i)=>{const v=-1+i/10;return [c+m*v+(i%2?2:-2)*(i>0&&i<20?1:0),y+R*v]}),INK,2.6);
   const d=[Math.cos(a),-Math.sin(a)];o+=arrow(c+d[0]*12,y+d[1]*12,c+d[0]*58,y+d[1]*58,WARM,3)+arrow(c-d[0]*12,y-d[1]*12,c-d[0]*58,y-d[1]*58,WARM,3)}
  const px=g.x+s.M*g.k,py=g.y-s.T*g.k;o+=line(g.x,g.y,g.x+1050*g.k,g.y,MUTED,1.2)+line(g.x,g.y,g.x,g.y-1050*g.k,MUTED,1.2)+line(g.x,g.y,px,g.y,WARM,3)+line(px,g.y,px,py,BLUE,3)+line(g.x,g.y,px,py,INK,2.4);
  return o+text(g.x+1050*g.k,g.y+20,'Bending M','end',WARM)+text(g.x+8,g.y-1050*g.k+2,'Torque T','start',BLUE)+tag((g.x+px)/2-12,(g.y+py)/2-10,num(f.e,0),INK,W)+text(W/2,150,`Crack: ${num(90-f.a,0)}° to the axis`,'middle',INK);
 },
 grips(s,W){const g=this.geo(W);return [grip('p',g.x+s.M*g.k,g.y-s.T*g.k,'Loads',`M = ${num(s.M,0)} N·m, T = ${num(s.T,0)} N·m`)]},
 move(s,id,x,y,W){const g=this.geo(W);return {M:clamp(snap((x-g.x)/g.k,20),0,1000),T:clamp(snap((g.y-y)/g.k,20),0,1000)}},
 says(s){const f=this.facts(s);if(f.e<40)return 'No load, no crack.';return `The pull is largest at ${num(f.a,0)}° to the axis, and brittle chalk breaks square to it. √(M² + T²) = ${num(f.e,0)} N·m: this torque alone would give the same largest shear stress. For a shaft of 50 mm, this is ${num(f.tau,1)} MPa.`},
 goals:[{text:'Make the crack run at 45°, as in chalk that is only twisted.',done:s=>s.M===0&&s.T>100},{text:'Make bending and torque equal. What is the angle of the crack?',done:s=>s.M===s.T&&s.M>100}],
};

const shareLab={
 title:'Two clamps share a torque',hint:'Drag the torque along the shaft. Drag the upper edge of the left part to change its thickness.',height:()=>508,start:{x:.4,d:50},
 demo:u=>({x:snap(mix(.12,.88,wave(u)),.01),d:50}),
 facts({x,d}){const a=d**4/x,b=40**4/(1-x),A=1000*a/(a+b);return {A,B:1000-A,turn:turnOf(A,x,d),sa:16e3*A/(PI*d**3),sb:16e3*(1000-A)/(PI*40**3)}},
 draw(s,W){
  const f=this.facts(s),[X]=scaleX(1,W),y=104,k=60,m=X(s.x),R=s.d*.8,C=chart([[0,f.A],[s.x,f.A],[s.x,-f.B],[1,-f.B]],X,W,296,52,1000,WARM,'T','Torque in N·m',{gap:32}),D=chart([[0,0],[s.x,f.turn],[1,0]],X,W,448,52,.7,BLUE,'θ','Turn in degrees',{gap:16});
  return hatch(X(0),y,56)+hatch(X(1),y,56,false)+side(X(0),m,y,R,u=>f.turn*k*u)+side(m,X(1),y,32,u=>f.turn*k*(1-u))+curl(m,y,Math.max(R,32)+8,120,-120,WARM)+text(m,y+76,'1000 N·m','middle',WARM)
   +C.svg+D.svg+tag(X(s.x/2),C.Y(f.A)-9,num(f.A,0),WARM,W)+tag(X((1+s.x)/2),C.Y(-f.B)+23,num(f.B,0),WARM,W)+glow(m,D.Y(f.turn),BLUE);
 },
 grips(s,W){const [X]=scaleX(1,W);return [grip('x',X(s.x),104,'Place of the torque',num(s.x,2)+' m'),grip('d',X(s.x/2),104-s.d*.8,'Thickness of the left part',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(scaleX(1,W)[1](x),.01),.1,.9)}:{...s,d:clamp(snap((104-y)/.8,1),25,70)}},
 says(s){const f=this.facts(s);return `Both parts turn by the same angle, ${num(f.turn,2)}°, where they meet. The left part has d⁴/length = ${num(s.d**4/s.x/1e6,1)}, the right one ${num(40**4/(1-s.x)/1e6,1)}. So the left clamp takes ${num(f.A,0)} N·m and the right one ${num(f.B,0)}. Stresses: ${num(f.sa,0)} and ${num(f.sb,0)} MPa.`},
 goals:[{text:'Let both clamps take one half, with the torque not in the middle.',done(s){return Math.abs(shareLab.facts(s).A-500)<25&&Math.abs(s.x-.5)>.07}},{text:'Give the left clamp at least 90%.',done(s){return shareLab.facts(s).A>=900}}],
};

const tubeLab={
 title:'Which tube holds a torque best?',hint:'Drag the corner. The length of the wall stays the same.',height:()=>350,start:{w:110,round:false},presets:[['Box',{round:false}],['Round tube',{round:true}]],
 demo:u=>({w:snap(mix(20,130,wave(u)),1),round:false}),
 facts(s){const A=s.round?300*300/(4*PI):s.w*(150-s.w);return {A,t:1.2e6/(2*A*3)}},
 geo:W=>({cx:W/2,cy:122,k:Math.min(1.35,W/190)}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),k=g.k,h=150-s.w,R=300/(2*PI)*k;let o='';const flow=(x,y,a)=>arrow(x-12*Math.cos(a),y-12*Math.sin(a),x+12*Math.cos(a),y+12*Math.sin(a),BLUE,2.4);
  if(s.round){o+=disc(g.cx,g.cy,R,WARM,.14)+`<circle cx="${n(g.cx)}" cy="${g.cy}" r="${n(R)}" fill="none" stroke="${INK}" stroke-width="5"/>`;for(let i=0;i<8;i++){const a=i*PI/4;o+=flow(g.cx+(R-14)*Math.cos(a),g.cy+(R-14)*Math.sin(a),a+PI/2)}}
  else{const w=s.w*k/2,v=h*k/2;o+=`<rect x="${n(g.cx-w)}" y="${n(g.cy-v)}" width="${n(2*w)}" height="${n(2*v)}" fill="${WARM}" fill-opacity=".14" stroke="${INK}" stroke-width="5"/>`+flow(g.cx,g.cy-v-13,0)+flow(g.cx,g.cy+v+13,PI)+flow(g.cx+w+13,g.cy,PI/2)+flow(g.cx-w-13,g.cy,-PI/2)}
  return o+text(g.cx,g.cy+5,s.round?'':s.w>34&&h>12?`${num(s.w,0)} × ${num(h,0)} mm`:'','middle',MUTED)+bar(W,280,'Area inside the wall',f.A/7500,WARM,num(f.A,0)+' mm²')+bar(W,328,'Shear stress',f.t/160,BLUE,num(f.t,0)+' MPa');
 },
 grips(s,W){const g=this.geo(W);return s.round?[]:[grip('c',g.cx+s.w*g.k/2,g.cy-(150-s.w)*g.k/2,'Corner of the box',num(s.w,0)+' mm wide')]},
 move(s,id,x,y,W){const g=this.geo(W),a=2*(x-g.cx)/g.k,b=150-2*(g.cy-y)/g.k;return {...s,w:clamp(snap((a+b)/2,1),10,140)}},
 says(s){const f=this.facts(s);return `T = 1200 N·m, wall 3 mm, always 300 mm of wall. τ = T/(2At) = 1.2 × 10⁶/(2 × ${num(f.A,0)} × 3) = ${num(f.t,0)} MPa. ${s.round?'A circle holds the most area, so it has the lowest stress of all.':'The weight is the same for each shape. Only the area inside changes.'}`},
 goals:[{text:'Find the box with the lowest stress.',done:s=>!s.round&&Math.abs(s.w-75)<=2},{text:'Flatten the box until its stress is twice as high.',done(s){return !s.round&&tubeLab.facts(s).t>=104}},{text:'Is a round tube better than the best box?',done:s=>s.round}],
};

const beltLab={
 title:'A belt twists and bends',hint:'Drag the two ends of the belt to change their pull.',height:()=>430,start:{a:5,b:1},demo:u=>({a:5,b:snap(5*wave(u),.1)}),
 facts({a,b}){const T=(a-b)*150,M=(a+b)*100,e=Math.hypot(T,M);return {T,M,e,d:Math.cbrt(16e3*e/(PI*50)),d0:Math.cbrt(16e3*Math.abs(T)/(PI*50))}},
 draw(s,W){
  const f=this.facts(s),cx=W/2,cy=86,R=62,k=11;let o=disc(cx,cy,R,MUTED,.1)+disc(cx,cy,f.d*.42,BLUE,.35);o+=pathOf(Array.from({length:31},(_,i)=>[cx+R*Math.cos(PI+i*PI/30),cy+R*Math.sin(PI+i*PI/30)]),INK,5);
  for(const [x,v,t] of [[cx-R,s.a,'end'],[cx+R,s.b,'start']])o+=line(x,cy,x,cy+30,INK,5)+arrow(x,cy+30,x,cy+44+v*k,WARM,4)+text(x+(t==='end'?-12:12),cy+48+v*k/2,num(v)+' kN',t,WARM);
  if(Math.abs(f.T)>10)o+=curl(cx,cy,42,f.T>0?-40:-140,f.T>0?-140:-40,WARM);
  return o+bar(W,284,'Torque T = (F₁ − F₂) · 150 mm',Math.abs(f.T)/1300,WARM,num(Math.abs(f.T),0)+' N·m')+bar(W,332,'Bending M = (F₁ + F₂) · 100 mm',f.M/1300,BLUE,num(f.M,0)+' N·m')+bar(W,380,'Shaft for 50 MPa',f.d/60,INK,num(f.d,1)+' mm')+text(PAD-30,412,`With the torque alone: ${num(f.d0,1)} mm`,'start',MUTED);
 },
 grips(s,W){return [grip('a',W/2-62,130+s.a*11,'Left pull F₁',num(s.a)+' kN'),grip('b',W/2+62,130+s.b*11,'Right pull F₂',num(s.b)+' kN')]},
 move(s,id,x,y){return {...s,[id]:clamp(snap((y-130)/11,.1),0,8)}},
 says(s){const f=this.facts(s);return `The difference of the pulls turns the shaft, and their sum bends it. Equal torque: √(${num(f.T,0)}² + ${num(f.M,0)}²) = ${num(f.e,0)} N·m. The shaft needs ${num(f.d,1)} mm.${Math.abs(f.T)<8&&f.M>0?' No power gets through, but the shaft is still bent.':''}`},
 goals:[{text:'Tighten a belt that stands still. What load is left?',done:s=>s.a>1&&Math.abs(s.a-s.b)<.05},{text:'Pass on 600 N·m with the thinnest shaft. What does a real belt need?',done:s=>Math.abs(Math.abs(s.a-s.b)-4)<.15&&Math.min(s.a,s.b)<.15}],
};

const ODD=[1,3,5,7,9,11,13,15,17,19,21,23,25];
// cosh(p)/cosh(q) for p ≤ q without large numbers
const fall=(p,q)=>(Math.exp(p-q)+Math.exp(-p-q))/(1+Math.exp(-2*q));
const filmLab={
 title:'A soap film shows the stress',hint:'Drag the right side to change the shape. Drag the mark along the edge.',height:()=>400,start:{r:1.6,m:0},demo:u=>({r:mix(1,9,wave(u)),m:0}),
 // A rectangle b × t of 3600 mm² with the film height f. Close lines mean a steep film and a large shear stress.
 size:({r})=>({b:60*Math.sqrt(r),t:60/Math.sqrt(r)}),
 high(b,t,x,y){let q=0;ODD.forEach((k,i)=>{q+=(i%2?-1:1)/k**3*fall(k*PI*Math.abs(x)/t,k*PI*b/2/t)*Math.cos(k*PI*y/t)});return t*t/4-y*y-8*t*t/PI**3*q},
 slope(b,t,x){if(x>=b/2-1e-9)return 0;let q=0;for(let k=1;k<400;k+=2)q+=fall(k*PI*x/t,k*PI*b/2/t)/k**2;return Math.max(0,t-8*t/PI**2*q)},
 facts(s){const {b,t}=this.size(s),J=b*t**3/3*(1-192*t/(PI**5*b)*ODD.reduce((q,k)=>q+Math.tanh(k*PI*b/2/t)/k**5,0)),J0=3600**2/(2*PI),R=Math.sqrt(3600/PI),top=this.slope(b,t,0),here=this.slope(b,t,s.m*b/2);return {b,t,J,stiff:J/J0,rel:top/J/(R/J0),share:here/top}},
 geo:W=>({cx:W/2,cy:140,k:Math.min(2.6,(W-60)/200)}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),{b,t}=f,k=g.k,max=this.high(b,t,0,0);let o=rect(g.cx-b*k/2,g.cy-t*k/2,b*k,t*k,BLUE,.1);
  for(let i=1;i<=6;i++){const c=max*i/7,top=[];for(let j=0;j<=36;j++){const x=b/2*Math.sin(j/36*PI/2);if(this.high(b,t,x,0)<c)break;let lo=0,hi=t/2;for(let q=0;q<14;q++){const y=(lo+hi)/2;this.high(b,t,x,y)>c?lo=y:hi=y}top.push([x,lo])}
   let xo=top.at(-1)?.[0]??0,hi=b/2;for(let q=0;q<14;q++){const x=(xo+hi)/2;this.high(b,t,x,0)>c?xo=x:hi=x}top.push([xo,0]);
   const quarter=[...top].reverse(),P=([x,y],a,d)=>[g.cx+a*x*k,g.cy+d*y*k];o+=pathOf([...quarter.map(p=>P(p,1,-1)),...top.map(p=>P(p,-1,-1)),...quarter.map(p=>P(p,-1,1)),...top.map(p=>P(p,1,1))],BLUE,1.7)}
  const mx=g.cx+s.m*b*k/2,my=g.cy+t*k/2,a=f.share*52;if(a>6)o+=arrow(mx-a/2,my+16,mx+a/2,my+16,WARM,3.4);
  return o+text(g.cx,36,`${num(b,0)} × ${num(t,0)} mm, always 3600 mm²`,'middle',MUTED)+bar(W,326,'Stiffness, compared with a round bar',f.stiff,BLUE,num(f.stiff*100,0)+'%')+bar(W,374,'Stress, compared with a round bar',f.rel/6,WARM,num(f.rel*100,0)+'%');
 },
 grips(s,W){const g=this.geo(W),{b,t}=this.size(s);return [grip('r',g.cx+b*g.k/2,g.cy,'Right side',num(s.r)+' times as long as high'),grip('m',g.cx+s.m*b*g.k/2,g.cy+t*g.k/2,'Place on the edge',num(s.m*100,0)+'% of the way to the corner')]},
 move(s,id,x,y,W){const g=this.geo(W);if(id==='r')return {...s,r:clamp(snap((2*Math.max(1,x-g.cx)/g.k/60)**2,.1),1,9)};return {...s,m:clamp(snap(2*(x-g.cx)/g.k/this.size(s).b,.02),0,1)}},
 says(s){const f=this.facts(s);return `Close lines mean a steep film and a large stress. At the mark, the stress is ${num(f.share*100,0)}% of the largest one. ${s.m>.98?'In the corner, the film is flat: no stress at all.':'The largest one is in the middle of the long side, closest to the axis.'} The flatter the bar, the less water fits under the film: the stiffness falls.`},
 goals:[{text:'How large is the stress in the corner?',done:s=>s.m>=.98},{text:'Flatten the bar until less than a third of the stiffness is left.',done(s){return filmLab.facts(s).stiff<1/3}}],
};

const ringLab={
 title:'Twist it beyond yield',hint:'Drag the point along the curve.',height:()=>460,start:{k:.6,off:false},presets:[['Under load',{off:false}],['Load taken away',{off:true}]],demo:u=>({k:snap(mix(.1,3.9,wave(u)),.05),off:false}),
 facts(s){const T=s.k<=1?s.k:4/3-1/(3*s.k**3);return {T,core:Math.min(1,1/s.k),stress:r=>clamp(r*s.k,-1,1)-(s.off?T*r:0),left:s.k-T}},
 draw(s,W){
  const f=this.facts(s),cy=112,R=70,x=W*.27,c=W*.74,X=k=>PAD+k/4*(W-2*PAD),Y=T=>420-T*120,p=Array.from({length:81},(_,i)=>[X(i/20),Y(this.facts({k:i/20||1e-3}).T)]);
  let o=disc(c,cy,R,f.core<1?WARM:MUTED,f.core<1?.4:.08)+(f.core<1?`<circle cx="${n(c)}" cy="${cy}" r="${n(R*f.core)}" fill="var(--panel)" stroke="${INK}" stroke-width="1.4"/>`:'')+text(c,cy+5,f.core<1?(R*f.core>16?num(f.core*100,0)+'%':''):'elastic','middle',MUTED);
  o+=profile(x,cy,R,f.stress,Math.min(70,W*.2))+text(x,26,s.off?'Stress that stays':'Shear stress','middle',MUTED)+text(c,26,'Section','middle',MUTED)+line(PAD,420,W-PAD,420,MUTED,1.2)+line(PAD,420,PAD,250,MUTED,1.2)+line(PAD,Y(4/3),W-PAD,Y(4/3),WARM,1.3,dash)+text(W-PAD,Y(4/3)-9,'4/3 of first yield','end',WARM)+pathOf(p,INK,2.4)+text(W-PAD,444,'Turn','end',MUTED)+text(PAD+8,240,'Torque','start',MUTED);
  if(s.off)o+=pathOf([[X(s.k),Y(f.T)],[X(f.left),Y(0)]],BLUE,2.4)+glow(X(f.left),Y(0),BLUE);return o+glow(X(s.k),Y(f.T),WARM);
 },
 grips(s,W){return [grip('k',PAD+s.k/4*(W-2*PAD),420-this.facts(s).T*120,'Turn of the shaft',num(s.k,2)+' times first yield')]},
 move(s,id,x,y,W){return {...s,k:clamp(snap((x-PAD)/(W-2*PAD)*4,.05),.1,4)}},
 says(s){const f=this.facts(s);if(s.off)return s.k<=1?'It never yielded, so no stress stays.':`The surface keeps ${num(-f.stress(1)*100,0)}% of the yield stress in the other direction, and the inside keeps some in the first one. The next load the same way stays elastic up to ${num(f.T,2)} times the old limit.`;
  return s.k<=1?`The surface has ${num(s.k*100,0)}% of the yield stress.`:`The yielded ring grows from the surface inwards. The core has ${num(f.core*100,0)}% of the radius. T is ${num(f.T,2)} times first yield. Even a small core changes little: it sits close to the axis.`},
 goals:[{text:'Let the core shrink to half of the radius. How close is T to its limit?',done:s=>!s.off&&Math.abs(s.k-2)<.06},{text:'Twist it far and take the load away. Which way does the stress at the surface point now?',done:s=>s.off&&s.k>=2.5}],
};

const coilLab={
 title:'A spring is a twisted wire',hint:'Pull the end of the spring down.',height:()=>390,start:{F:60,d:4},presets:[['3 mm wire',{d:3,F:60}],['4 mm wire',{d:4,F:60}],['5 mm wire',{d:5,F:60}]],demo:u=>({d:4,F:snap(250*wave(u),2)}),
 facts:({F,d})=>({sag:8*F*40**3*10/(80000*d**4),t:8*F*40/(PI*d**3)}),
 draw(s,W){
  const f=this.facts(s),cx=W*.36,y0=36,L=130+f.sag,A=52,N=10,back=[],front=[];let o=line(cx-70,y0-10,cx+70,y0-10,INK,4);
  for(let i=0;i<N;i++){const y=y0+L*i/N,h=L/N;back.push(pathOf([[cx-A,y],[cx+A,y+h/2]],MUTED,s.d*1.5));front.push(pathOf([[cx+A,y+h/2],[cx-A,y+h]],BLUE,s.d*1.9,'stroke-linecap="round"'))}
  o+=back.join('')+front.join('')+line(cx-A,y0+L,cx,y0+L+8,INK,3)+arrow(cx,y0+L+6,cx,y0+L+18+s.F*.16,WARM,4)+text(cx+14,y0+L+28,num(s.F,0)+' N','start',WARM);
  const x=W*.6+16;return o+line(x,y0+130,x,y0+L,BLUE,2)+line(x-8,y0+130,x+8,y0+130,MUTED,1.4)+line(x-8,y0+L,x+8,y0+L,BLUE,2)+text(x+14,y0+134+f.sag/2,num(f.sag,0)+' mm','start',BLUE)+text(x+14,60,'Wire: '+s.d+' mm','start',MUTED)+text(x+14,82,num(f.t,0)+' MPa','start',WARM);
 },
 grips(s,W){return [grip('F',W*.36,36+130+this.facts(s).sag+18+s.F*.16,'End of the spring',num(s.F,0)+' N')]},
 move(s,id,x,y){const k=8*40**3*10/(80000*s.d**4)+.16;return {...s,F:clamp(snap((y-184)/k,2),0,[150,260,300][s.d-3])}},
 says(s){const f=this.facts(s);return `The force twists the wire with F·D/2 = ${num(s.F*20/1000,2)} N·m. All the small twists of 10 coils add up to ${num(f.sag,1)} mm. The shear stress is 8FD/(πd³) = ${num(f.t,0)} MPa. The sag goes with 1/d⁴, the stress with 1/d³.`},
 goals:[{text:'Pull the 3 mm spring down by the same distance that the 4 mm spring had at the start (15 mm). Which force do you need?',done(s){return s.d===3&&Math.abs(coilLab.facts(s).sag-15)<1.7}},{text:'Bring the 5 mm wire to 200 MPa.',done(s){return s.d===5&&coilLab.facts(s).t>=198}}],
};
export const twistLabs={'twist-grid':gridLab,'twist-power':powerLab,'twist-steps':stepsLab,'twist-crack':crackLab,'twist-share':shareLab,'twist-tube':tubeLab,'twist-belt':beltLab,'twist-film':filmLab,'twist-ring':ringLab,'twist-coil':coilLab};
