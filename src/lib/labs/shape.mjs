// Figures to play with for centroids and second moments of area.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;
const cross=(x,y,c=WARM)=>ball(x,y,7,'var(--paper)',1,c,2)+line(x-7,y,x+7,y,c,2)+line(x,y-7,x,y+7,c,2);
const oval=(x,y,a,b,c,w,o='')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;

const pinLab={
 title:'Balance a plate on a pin',hint:'Drag the pin. Drag the upper edges of the two halves.',height:()=>320,start:{a:16,b:4,x:20},demo:u=>({a:16,b:4,x:snap(mix(8,20,wave(u)),.5)}),
 facts({a,b}){return {c:(10*a+30*b)/(a+b)}},geo:W=>{const k=Math.min((W-60)/40,8);return {k,x:W/2-20*k,y:170}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),p=[g.x+s.x*g.k,g.y],q=clamp((f.c-s.x)*2.2,-11,11)*rad,R=([x,y])=>[p[0]+(x-p[0])*Math.cos(q)-(y-p[1])*Math.sin(q),p[1]+(x-p[0])*Math.sin(q)+(y-p[1])*Math.cos(q)],at=(x,h)=>R([g.x+x*g.k,g.y-h*g.k*.75]);
  return area([at(0,0),at(0,s.a),at(20,s.a),at(20,0)],BLUE,.25,INK)+area([at(20,0),at(20,s.b),at(40,s.b),at(40,0)],WARM,.25,INK)+cross(...at(f.c,(s.a**2+s.b**2)/2/(s.a+s.b)))+area([p,[p[0]-13,p[1]+34],[p[0]+13,p[1]+34]],MUTED,.4,INK)+line(16,p[1]+35,W-16,p[1]+35,INK,2.4)+text(16,246,`Left: ${num(20*s.a,0)} cm² at 10 cm`,'start',BLUE)+text(16,270,`Right: ${num(20*s.b,0)} cm² at 30 cm`,'start',WARM)+text(16,296,`Mean: ${num(f.c)} cm`,'start',INK)+text(W-16,296,`Pin: ${num(s.x)} cm`,'end',MUTED);
 },
 grips(s,W){const g=this.geo(W),f=this.facts(s),p=[g.x+s.x*g.k,g.y],q=clamp((f.c-s.x)*2.2,-11,11)*rad,at=(x,h)=>{const X=g.x+x*g.k-p[0],Y=-h*g.k*.75;return [p[0]+X*Math.cos(q)-Y*Math.sin(q),p[1]+X*Math.sin(q)+Y*Math.cos(q)]};return [grip('x',p[0],p[1]+22,'Pin',num(s.x)+' cm'),grip('a',...at(10,s.a),'Height of the left half',num(s.a,0)+' cm'),grip('b',...at(30,s.b),'Height of the right half',num(s.b,0)+' cm')]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='x'?{...s,x:clamp(snap((x-g.x)/g.k,.5),2,38)}:{...s,[id]:clamp(snap((g.y-y)/g.k/.75,1),2,20)}},
 says(s){const f=this.facts(s),d=f.c-s.x;return Math.abs(d)<.3?'The plate rests. The pin stands under the centroid, the mean position of the area.':`The plate tips to the ${d>0?'right':'left'}: its centroid lies ${num(Math.abs(d))} cm beside the pin. Each half counts with its area: (${num(20*s.a,0)} × 10 + ${num(20*s.b,0)} × 30)/${num(20*(s.a+s.b),0)} = ${num(f.c)} cm.`},
 goals:[{text:'Let the plate rest.',done(s){return Math.abs(pinLab.facts(s).c-s.x)<.3}},{text:'Change the plate so that its centroid lies at 25 cm.',done(s){return Math.abs(pinLab.facts(s).c-25)<.3}}],
};

const cornerLab={
 title:'Height counts three times',hint:'Drag the corner of the section.',height:()=>370,start:{b:60,h:60},demo:u=>({b:60,h:snap(mix(30,100,wave(u)),1)}),
 facts({b,h}){return {A:b*h/3600,I:b*h**3/60**4}},K:1.9,
 draw(s,W){
  const k=this.K,c=[W/2,112],f=this.facts(s);let o='';for(let i=0;i<20;i++){const y=(i+.5)/20*s.h-s.h/2;o+=`<rect x="${n(c[0]-s.b*k/2)}" y="${n(c[1]+(y-s.h/40)*k)}" width="${n(s.b*k)}" height="${n(s.h*k/20+.4)}" fill="${WARM}" fill-opacity="${n(.04+.85*(y/50)**2)}"/>`}
  return o+area([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[c[0]+x*s.b*k/2,c[1]+y*s.h*k/2]),'none',0,INK)+area([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[c[0]+x*30*k,c[1]+y*30*k]),'none',0,MUTED).replace('/>',` ${dash}/>`)+line(c[0]-108,c[1],c[0]+108,c[1],BLUE,1.6,dash)+text(16,236,`${num(s.b,0)} × ${num(s.h,0)} mm`,'start',INK)+text(W-16,236,'Dashed: 60 × 60 mm','end',MUTED)+bar(W,284,'Area, so weight',f.A/3,BLUE,num(f.A,2)+' ×')+bar(W,336,'Second moment I = bh³/12',Math.min(1,f.I/8),WARM,num(f.I,2)+' ×');
 },
 grips(s,W){return [grip('c',W/2+s.b*this.K/2,112-s.h*this.K/2,'Corner',`${num(s.b,0)} × ${num(s.h,0)} mm`)]},
 move(s,id,x,y,W){return {b:clamp(snap(2*(x-W/2)/this.K,1),10,100),h:clamp(snap(2*(112-y)/this.K,1),10,100)}},
 says(s){const f=this.facts(s);return `Dark strips give much, because their distance from the axis counts with its square. Against the 60 mm square, this section has ${num(f.A,2)} times the area and ${num(f.I,2)} times the I.`},
 goals:[{text:'Keep the area, but double I.',done(s){const f=cornerLab.facts(s);return Math.abs(f.A-1)<.03&&f.I>=1.95}},{text:'Use half the area or less, and still reach the I of the square.',done(s){const f=cornerLab.facts(s);return f.A<=.51&&f.I>=1}}],
};

const axisLab={
 title:'Move the axis away',hint:'Drag the blue axis up or down.',height:()=>370,start:{d:50},demo:u=>({d:snap(70*Math.cos(2*PI*u),1)}),
 facts({d}){return {own:.72,far:2400*d*d/1e6}},
 draw(s,W){
  const c=[W/2,118],k=1.4,f=this.facts(s),y=c[1]-s.d*k,X=v=>PAD-30+(W-2*PAD+60)*Math.min(1,v/16);
  return rect(c[0]-28,c[1]-42,56,84,BLUE,.2)+cross(...c)+line(16,y,W-16,y,BLUE,3)+(Math.abs(s.d)>8?arrow(c[0]+56,c[1],c[0]+56,y+(s.d>0?4:-4),WARM,3)+line(c[0]+8,c[1],c[0]+64,c[1],MUTED,1.2,dash)+text(c[0]+64,(c[1]+y)/2+5,`d = ${num(Math.abs(s.d),0)}`,'start',WARM):'')+text(16,24,'40 × 60 mm','start',MUTED)+text(PAD-30,276,'I about the blue axis','start',MUTED)+text(W-PAD+30,276,num(f.own+f.far,2)+' × 10⁶ mm⁴','end',INK)+line(X(0),294,X(16),294,'var(--line)',12)+line(X(0),294,X(.72),294,BLUE,12)+line(X(.72),294,X(.72+f.far),294,WARM,12)+text(PAD-30,324,'own 0.72','start',BLUE)+text(W-PAD+30,324,`A·d² = ${num(f.far,2)}`,'end',WARM)+text(PAD-30,350,'Dimensions in mm','start',MUTED);
 },
 grips(s,W){return [grip('d',W-40,118-s.d*1.4,'Axis',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return {d:clamp(snap((118-y)/1.4,1),-72,72)}},
 says(s){const f=this.facts(s);return s.d===0?'The axis passes through the centroid. This is the smallest I of all parallel axes.':`I = 0.72 + 2400 × ${num(Math.abs(s.d),0)}²/10⁶ = ${num(f.own+f.far,2)} × 10⁶ mm⁴. ${Math.abs(s.d)===30?'The axis lies on the edge: bh³/3, four times bh³/12.':'The part from the distance is never negative.'}`},
 goals:[{text:'Find the axis with the smallest I.',done:s=>s.d===0},{text:'Find an axis with exactly four times this value.',done:s=>Math.abs(s.d)===30}],
};

const middle=v=>Math.abs(v)<5?0:snap(v,1); // the hole clicks into the middle
const holeLab={
 title:'A hole pushes the centroid away',hint:'Drag the hole over the plate. Drag its size below.',height:W=>100*Math.min((W-40)/200,2)+190,start:{x:40,y:0,s:40},demo:u=>({x:snap(60*Math.cos(2*PI*u),1),y:0,s:50}),
 facts({x,y,s}){const A=20000-s*s;return {x:-s*s*x/A,y:-s*s*y/A}},geo:W=>{const k=Math.min((W-40)/200,2);return {k,x:W/2,y:20+50*k}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),k=g.k,b=g.y+50*k;return rect(g.x-100*k,20,200*k,100*k,BLUE,.2)+`<rect x="${n(g.x+(s.x-s.s/2)*k)}" y="${n(g.y-(s.y+s.s/2)*k)}" width="${n(s.s*k)}" height="${n(s.s*k)}" fill="var(--paper)" stroke="${INK}" stroke-width="1.4"/>`+line(g.x,20,g.x,b,MUTED,1.2,dash)+line(g.x-100*k,g.y,g.x+100*k,g.y,MUTED,1.2,dash)+cross(g.x+f.x*k,g.y-f.y*k)+text(16,b+32,`Centroid ${Math.abs(f.x)<.05?'in the middle':num(Math.abs(f.x))+' mm '+(f.x<0?'left':'right')}`,'start',WARM)+text(16,b+56,`and ${Math.abs(f.y)<.05?'at half height':num(Math.abs(f.y))+' mm '+(f.y<0?'below':'above')}`,'start',WARM)+rail(20,70,W).draw(b+122,'Side of the hole',num(s.s,0)+' mm','20','70');
 },
 grips(s,W){const g=this.geo(W);return [grip('h',g.x+s.x*g.k,g.y-s.y*g.k,'Hole',`${num(s.x,0)}, ${num(s.y,0)} mm`),grip('s',rail(20,70,W).at(s.s),g.y+50*g.k+122,'Side',num(s.s,0)+' mm')]},
 move(s,id,x,y,W){const g=this.geo(W),fit=(o)=>({...o,x:clamp(o.x,-99+o.s/2,99-o.s/2),y:clamp(o.y,-49+o.s/2,49-o.s/2)});return fit(id==='h'?{...s,x:middle((x-g.x)/g.k),y:middle((g.y-y)/g.k)}:{...s,s:clamp(snap(rail(20,70,W).of(x),2),20,70)})},
 says(s){const f=this.facts(s);return `Count the hole as an area of −${num(s.s*s.s,0)} mm². Sideways: −${num(s.s*s.s,0)} × ${num(s.x,0)}/${num(20000-s.s*s.s,0)} = ${num(f.x)} mm. The centroid always moves away from the hole.`},
 goals:[{text:'Push the centroid 8 mm to the left.',done(s){return Math.abs(holeLab.facts(s).x+8)<.6}},{text:'Cut a hole of 60 mm or more, but move the centroid by less than 1 mm.',done(s){return s.s>=60&&Math.hypot(holeLab.facts(s).x,holeLab.facts(s).y)<1}}],
};

const flangeLab={
 title:'Spread the same steel',hint:'Drag the upper flange. Then share the steel between flanges and web.',height:()=>450,start:{H:100,f:.4},demo:u=>({H:snap(mix(80,360,wave(u)),5),f:.5}),
 facts({H,f}){const A=5000,t=A*(1-f)/H,I=A*H*H*(f/4+(1-f)/12);return {t,I,r:I/7.5e6,slim:H/t,share:3*f/(3*f+1-f)}},
 draw(s,W){
  const f=this.facts(s),k=.52,c=[W/2,116],h=s.H*k/2,tf=Math.max(2,5000*s.f/200*k),w=Math.max(1.4,f.t*k);
  return rect(c[0]-w/2,c[1]-h,w,2*h,BLUE,.35)+rect(c[0]-52,c[1]-h-tf,104,tf,WARM,.4)+rect(c[0]-52,c[1]+h,104,tf,WARM,.4)+line(c[0]-86,c[1],c[0]+86,c[1],MUTED,1.4,dash)+text(16,24,'5000 mm²','start',MUTED)+text(16,46,'always','start',MUTED)+text(W-16,24,`h = ${num(s.H,0)} mm`,'end',WARM)+text(W-16,46,`web ${num(f.t)} mm`,'end',BLUE)+bar(W,270,'Second moment I',Math.min(1,f.r/20),WARM,num(f.r)+' × the start')+bar(W,318,'Part of it from the flanges',f.share,WARM,num(100*f.share,0)+'%')+text(PAD-30,350,`Web: height/thickness = ${num(f.slim,0)}`,'start',f.slim>100?WARM:BLUE)+rail(.2,.8,W).draw(406,'Steel in the flanges',num(100*s.f,0)+'%','20%','80%');
 },
 grips(s,W){return [grip('H',W/2+52,116-s.H*.26,'Height',num(s.H,0)+' mm'),grip('f',rail(.2,.8,W).at(s.f),406,'Steel in the flanges',num(100*s.f,0)+'%')]},
 move(s,id,x,y,W){return id==='H'?{...s,H:clamp(snap((116-y)/.26,5),80,380)}:{...s,f:clamp(snap(rail(.2,.8,W).of(x),.05),.2,.8)}},
 says(s){const f=this.facts(s);return `Twice the height gives four times the I with the same steel. ${f.slim>100?'But the web is now very thin. It may fold before the steel yields.':`The web is ${num(f.slim,0)} times as high as it is thick.`} Steel in the flanges counts three times as much as steel in the web.`},
 goals:[{text:'Reach 10 times the I with a web below 60 in height/thickness.',done(s){const f=flangeLab.facts(s);return f.r>=10&&f.slim<60}},{text:'Let the flanges give more than 90% of I.',done(s){return flangeLab.facts(s).share>.9}}],
};

const tubeLab={
 title:'Blow a bar up to a tube',hint:'Drag the outer edge. The amount of steel never changes.',height:()=>370,start:{D:44},demo:u=>({D:snap(mix(40,120,wave(u)),1)}),
 facts({D}){const d=Math.sqrt(D*D-1600);return {d,t:(D-d)/2,r:(D*D+d*d)/1600,c:D/40}},
 draw(s,W){
  const c=[W/2,108],k=1.55,f=this.facts(s);return ball(...c,s.D*k/2,BLUE,.35)+ball(...c,f.d*k/2,'var(--paper)',1)+oval(...c,20*k,20*k,MUTED,1.4,dash)+line(16,c[1],W-16,c[1],MUTED,1.2,dash)+text(16,26,`Wall ${num(f.t)} mm`,'start',BLUE)+text(W-16,26,`D = ${num(s.D,0)} mm`,'end')+bar(W,250,'Stiffness: I',Math.min(1,f.r/17),WARM,num(f.r)+' × the solid bar')+bar(W,298,'Strength in bending: I/c',Math.min(1,f.r/f.c/17),BLUE,num(f.r/f.c)+' ×')+text(PAD-30,344,'Dashed: solid bar of 40 mm, same steel','start',MUTED);
 },
 grips(s,W){return [grip('D',W/2+s.D*.775,108,'Outer diameter',num(s.D,0)+' mm')]},
 move(s,id,x,y,W){return {D:clamp(snap((x-W/2)/.775,1),40,120)}},
 says(s){const f=this.facts(s);return `All the steel now lies far from the axis. I grows to ${num(f.r)} times, but the wall shrinks to ${num(f.t)} mm. ${f.t<4?'Such a thin wall dents and folds easily.':'The strength grows more slowly, because the edge also moves out.'}`},
 goals:[{text:'Make the tube 3.5 times as stiff as the bar.',done(s){return Math.abs(tubeLab.facts(s).r-3.5)<.2}},{text:'Make it 10 times as stiff.',done(s){return tubeLab.facts(s).r>=10}}],
};

const stripLab={
 title:'Add up strips under a curve',hint:'Drag the strip to the right. Change the power of the curve.',height:()=>400,start:{x:.6,m:2},demo:u=>({x:snap(mix(.1,1,wave(u)),.02),m:2}),
 facts({x,m}){return {A:x**(m+1)/(m+1),X:(m+1)/(m+2)*x,Y:(m+1)/(2*(2*m+1))*x**m}},geo:W=>{const L=Math.min(W-90,250);return {L,x:(W-L)/2+6,y:252}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),X=v=>g.x+v*g.L,Y=v=>g.y-v*200,c=v=>v**s.m,P=(a,b)=>Array.from({length:41},(_,i)=>{const v=mix(a,b,i/40);return [X(v),Y(c(v))]});
  return area([[X(0),Y(0)],...P(0,s.x),[X(s.x),Y(0)]],BLUE,.2)+rect(X(s.x)-9,Y(c(s.x)),9,c(s.x)*200,WARM,.5)+glow(X(s.x)-4.5,Y(c(s.x)/2),WARM)+line(X(0),Y(0),X(1)+14,Y(0),INK,2)+line(X(0),Y(0),X(0),Y(1)-10,INK,2)+pathOf(P(0,1),INK,2.6)+cross(X(f.X),Y(f.Y),BLUE)+text(X(0)+10,30,`y = x${['','','²','³','⁴'][s.m]}`,'start')+text(X(1),Y(0)+20,'1','middle',MUTED)+text(X(0)-10,Y(1)+5,'1','end',MUTED)+text(X(0)+10,54,`Centroid (${num(f.X,2)}; ${num(f.Y,2)})`,'start',BLUE)+text(X(0)+10,78,`Area ${num(f.A,3)}`,'start',MUTED)+rail(1,4,W).draw(346,'Power of x',num(s.m,0),'1','4');
 },
 grips(s,W){const g=this.geo(W);return [grip('x',g.x+s.x*g.L,g.y,'Strip',num(s.x,2)),grip('m',rail(1,4,W).at(s.m),346,'Power',num(s.m,0))]},
 move(s,id,x,y,W){const g=this.geo(W);return id==='x'?{...s,x:clamp(snap((x-g.x)/g.L,.02),.1,1)}:{...s,m:clamp(snap(rail(1,4,W).of(x),1),1,4)}},
 says(s){const f=this.facts(s);return `Each strip has the area y·dx. Its own centroid lies at half its height, the copper point. Sideways, the mean is ∫x·y dx/A = ${num(f.X,2)}. Upwards, it is ∫½y² dx/A = ${num(f.Y,2)}.`},
 goals:[{text:'Take the whole area under y = x². Is the centroid at 0.75?',done:s=>s.m===2&&s.x===1},{text:'Find the curve whose whole area has its centroid at x = 0.8.',done:s=>s.m===3&&s.x===1}],
};

const spinLab={
 title:'Turn an area into a ring',hint:'Drag the circle away from the axis. Drag its edge to change its size.',height:()=>330,start:{R:25,r:20},demo:u=>({R:snap(mix(20,95,wave(u)),1),r:18}),
 facts({R,r}){return {V:2*PI*R*PI*r*r/1000,way:2*PI*R}},
 draw(s,W){
  const c=[W/2,112],q=.42,f=this.facts(s),{R,r}=s;let o='';for(let i=0;i<36;i++){const a=i/36*2*PI+PI/72,x=c[0]+R*Math.cos(a),y=c[1]-R*q*Math.sin(a);o+=oval(x,y,Math.max(1,r*Math.abs(Math.cos(a))),r*.95,BLUE,1,`stroke-opacity="${a>PI?.55:.25}"`)}
  return line(c[0],14,c[0],214,INK,2,dash)+o+oval(c[0],c[1],R,R*q,WARM,2.4,dash)+ball(c[0]+R,c[1],r,WARM,.45)+cross(c[0]+R,c[1])+text(16,24,`R = ${num(R,0)} mm`,'start',WARM)+text(W-16,24,`r = ${num(r,0)} mm`,'end')+bar(W,258,'Way of the centroid 2πR',f.way/(200*PI),WARM,num(f.way,0)+' mm')+bar(W,306,'Volume = area × way',Math.min(1,f.V/600),BLUE,num(f.V,0)+' cm³');
 },
 grips(s,W){return [grip('R',W/2+s.R,112,'Distance from the axis',num(s.R,0)+' mm'),grip('r',W/2+s.R,112-s.r,'Radius',num(s.r,0)+' mm')]},
 move(s,id,x,y,W){return id==='R'?{...s,R:clamp(snap(x-W/2,1),s.r,100)}:{...s,r:clamp(snap(112-y,1),6,Math.min(30,s.R))}},
 says(s){const f=this.facts(s);return `The area is π × ${num(s.r,0)}² = ${num(PI*s.r*s.r,0)} mm². Its centroid travels ${num(f.way,0)} mm. The product is ${num(f.V,0)} cm³. The outer parts travel farther and the inner parts less, and both cancel around the centroid.`},
 goals:[{text:'Take r = 10 mm and keep the volume of the start, 99 cm³.',done(s){return s.r===10&&Math.abs(spinLab.facts(s).V-98.7)<5}},{text:'Let the ring just touch the axis.',done:s=>s.R===s.r}],
};

const turnLab={
 title:'Search the weak axis',hint:'Turn the blue axis around the centroid of the L-profile.',height:()=>400,start:{q:0},demo:u=>({q:snap(180*u,1)%180}),
 I:q=>1.8+1.07*Math.sin(2*q*rad),
 draw(s,W){
  const k=1.35,c=[W/2-10,124],P=(x,y)=>[c[0]+(x-28.7)*k,c[1]-(y-28.7)*k],d=[Math.cos(s.q*rad)*88,-Math.sin(s.q*rad)*88],X=v=>PAD+v/180*(W-2*PAD),Y=v=>354-v*30,I=this.I(s.q);
  return area([P(0,0),P(100,0),P(100,10),P(10,10),P(10,100),P(0,100)],BLUE,.25,INK)+line(c[0]-d[0],c[1]-d[1],c[0]+d[0],c[1]+d[1],BLUE,3)+cross(...c)+text(16,24,`Axis ${num(s.q,0)}°`,'start',BLUE)+text(W-16,24,`I = ${num(I,2)}`,'end',WARM)+text(W-16,44,'× 10⁶ mm⁴','end',MUTED)+line(PAD,354,W-PAD,354,MUTED,1.2)+[0,45,90,135,180].map(v=>text(X(v),372,v+'°','middle',MUTED)).join('')+line(PAD,Y(1.8),W-PAD,Y(1.8),MUTED,1,dash)+text(PAD-6,Y(1.8)+5,'1.8','end',MUTED)+pathOf(Array.from({length:61},(_,i)=>[X(3*i),Y(this.I(3*i))]),WARM,2.6)+glow(X(s.q),Y(I),WARM)+text(PAD,Y(2.87)-10,'I about the axis','start',MUTED);
 },
 grips(s,W){return [grip('q',W/2-10+Math.cos(s.q*rad)*88,124-Math.sin(s.q*rad)*88,'Direction of the axis',num(s.q,0)+'°')]},
 move(s,id,x,y,W){let q=Math.atan2(124-y,x-W/2+10)/rad;q=snap(((q%180)+180)%180,1);return {q:q===180?0:q}},
 says(s){const I=this.I(s.q),h=Math.abs(s.q-45)<3,l=Math.abs(s.q-135)<3;return `${h?'This is the strong principal axis.':l?'This is the weak principal axis. A column of this profile buckles about it.':'I changes with sin 2φ, like the stress on a turned cut.'} About the level axis, I = 1.8. The two principal values are 2.87 and 0.73, and any two axes at a right angle add up to 3.6. Here: ${num(I,2)} + ${num(3.6-I,2)}.`},
 goals:[{text:'Find the axis with the largest I.',done:s=>Math.abs(s.q-45)<3},{text:'Find the axis with the smallest I.',done:s=>Math.abs(s.q-135)<3}],
};

const toyLab={
 title:'A toy that stands up again',hint:'Drag the top of the cylinder.',height:()=>336,start:{h:20},demo:u=>({h:snap(mix(4,70,wave(u)),1)}),
 facts({h}){return {z:(h*h/2-625)/(h+100/3)}},
 draw(s,W){
  const f=this.facts(s),q=20*rad,k=1.35,c=[W/2,162],at=(x,y)=>[c[0]+(x*Math.cos(q)+y*Math.sin(q))*k,c[1]+(x*Math.sin(q)-y*Math.cos(q))*k],arc=Array.from({length:25},(_,i)=>{const a=PI+PI*i/24;return at(50*Math.cos(a),50*Math.sin(a))}),g=at(0,f.z),falls=f.z>.5,even=Math.abs(f.z)<=.5;
  return line(16,c[1]+50*k,W-16,c[1]+50*k,INK,2.6)+area([...arc,at(50,0),at(50,s.h),at(-50,s.h),at(-50,0)],BLUE,.2,INK)+line(...at(-50,0),...at(50,0),MUTED,1.2,dash)+arrow(c[0],c[1]+50*k+40,c[0],c[1]+50*k+4,BLUE,4)+line(c[0],c[1]-50,c[0],c[1]+50*k,BLUE,1.2,dash)+arrow(...g,g[0],g[1]+46,WARM,4)+cross(...g)+text(16,26,even?'It stays anywhere':falls?'It falls over':'It stands up again','start',falls?WARM:INK)+text(16,296,`Centre of mass ${num(Math.abs(f.z))} mm ${f.z>0?'above':'below'} the joint`,'start',WARM)+text(16,320,`Height of the cylinder ${num(s.h,0)} mm`,'start',MUTED)+text(c[0]+12,c[1]+50*k+38,'Floor','start',BLUE);
 },
 grips(s,W){const q=20*rad;return [grip('h',W/2+s.h*Math.sin(q)*1.35,162-s.h*Math.cos(q)*1.35,'Height of the cylinder',num(s.h,0)+' mm')]},
 move(s,id,x,y,W){const q=20*rad;return {h:clamp(snap(((x-W/2)*Math.sin(q)+(162-y)*Math.cos(q))/1.35,1),0,80)}},
 says(s){const f=this.facts(s);return `The floor force always passes through the centre of the ball, on the dashed line. ${f.z<-.5?'The weight acts to its left, so both forces turn the toy upright.':f.z>.5?'The weight acts to its right, so the toy tips further.':'The weight acts on the same line. Nothing turns the toy.'} The limit is h = r/√2 = 35 mm for r = 50 mm.`},
 goals:[{text:'Build the tallest toy that still stands up.',done(s){return s.h>=33&&toyLab.facts(s).z<-.05}},{text:'Make it fall over.',done(s){return toyLab.facts(s).z>.5}}],
};

const glueLab={
 title:'Two metals, one beam',hint:'Drag the joint and the top face.',height:()=>340,start:{a:10,b:20},demo:u=>({a:10,b:snap(mix(5,30,wave(u)),.5)}),
 facts({a,b}){return {y:(200*a*a/2+70*b*(a+b/2))/(200*a+70*b),mid:(a+b)/2}},
 draw(s,W){
  const k=4.4,y0=248,f=this.facts(s),l=W*.27,r=W*.73,Y=v=>y0-v*k,B=Math.min(100,W*.36),b2=B*.35;
  return rect(l-B/2,Y(s.a),B,s.a*k,BLUE,.35)+rect(l-B/2,Y(s.a+s.b),B,s.b*k,MUTED,.2)+rect(r-B/2,Y(s.a),B,s.a*k,BLUE,.35)+rect(r-b2/2,Y(s.a+s.b),b2,s.b*k,BLUE,.35)+line(14,Y(f.y),W-14,Y(f.y),WARM,2.6)+line(l-B/2,Y(f.mid),l+B/2,Y(f.mid),MUTED,1.4,dash)+text(l,y0+20,'As built','middle',MUTED)+text(r,y0+20,'All in steel','middle',MUTED)+text(l,Y(s.a/2)+5,'Steel','middle')+text(l,Y(s.a+s.b/2)+(Math.abs(f.mid-s.a-s.b/2)*k<14?20:5),'Aluminium','middle')+text(16,298,`Neutral layer ${num(f.y)} mm from below`,'start',WARM)+text(16,322,`Dashed: middle of the area, ${num(f.mid)} mm`,'start',MUTED);
 },
 grips(s,W){return [grip('a',W*.27,248-s.a*4.4,'Steel',num(s.a)+' mm'),grip('b',W*.27,248-(s.a+s.b)*4.4,'Aluminium',num(s.b)+' mm')]},
 move(s,id,x,y,W){const v=(248-y)/4.4;return id==='a'?{...s,a:clamp(snap(v,.5),4,20)}:{...s,b:clamp(snap(v-s.a,.5),4,30)}},
 says(s){const f=this.facts(s);return `Weigh each area with its E: 200 for steel, 70 for aluminium. Or draw the aluminium 70/200 = 0.35 times as wide, as on the right. The neutral layer lies ${Math.abs(f.y-s.a)<.3?'at the joint':f.y<s.a?'in the steel':'in the aluminium'}, ${num(Math.abs(f.y-f.mid))} mm from the middle of the area.`},
 goals:[{text:'Put the neutral layer on the joint.',done(s){return Math.abs(glueLab.facts(s).y-s.a)<.3}},{text:'Put it at least 2 mm deep into the steel.',done(s){return s.a-glueLab.facts(s).y>=2}}],
};

const starLab={
 title:'When direction stops to matter',hint:'Turn the axis. Then change the number of arms.',height:()=>410,start:{m:2,q:20},demo:u=>({m:2+Math.floor(u*2.999),q:snap(540*u,1)%180}),
 I:(m,q)=>{let t=0;for(let i=0;i<m;i++)t+=Math.sin((i*360/m-q)*rad)**2;return t/m},
 draw(s,W){
  const c=[W/2,112],d=[Math.cos(s.q*rad)*92,-Math.sin(s.q*rad)*92],X=v=>PAD+v/180*(W-2*PAD),Y=v=>312-v*72,I=this.I(s.m,s.q);let o='';for(let i=0;i<s.m;i++){const a=i*2*PI/s.m;o+=line(...c,c[0]+78*Math.cos(a),c[1]-78*Math.sin(a),MUTED,9,'stroke-linecap="round"')}
  return o+line(c[0]-d[0],c[1]-d[1],c[0]+d[0],c[1]+d[1],BLUE,3)+cross(...c)+line(PAD,312,W-PAD,312,MUTED,1.2)+pathOf(Array.from({length:61},(_,i)=>[X(3*i),Y(this.I(s.m,3*i))]),WARM,2.6)+glow(X(s.q),Y(I),WARM)+text(PAD,226,'I against the direction','start',MUTED)+text(X(0),330,'0°','middle',MUTED)+text(X(180),330,'180°','middle',MUTED)+rail(2,6,W).draw(372,'Arms',num(s.m,0),'2','6');
 },
 grips(s,W){return [grip('q',W/2+Math.cos(s.q*rad)*92,112-Math.sin(s.q*rad)*92,'Direction of the axis',num(s.q,0)+'°'),grip('m',rail(2,6,W).at(s.m),372,'Arms',num(s.m,0))]},
 move(s,id,x,y,W){if(id==='m')return {...s,m:clamp(snap(rail(2,6,W).of(x),1),2,6)};let q=Math.atan2(112-y,x-W/2)/rad;q=snap(((q%180)+180)%180,1);return {...s,q:q===180?0:q}},
 says(s){return s.m===2?'Two arms form one straight bar. About its own line, I is almost zero, and across it I is largest.':`With ${s.m} equal arms, I is the same for every direction. Principal axes stand at a right angle, and this shape looks the same after a turn of ${num(360/s.m,0)}°. Both facts fit only if no direction is special.`},
 goals:[{text:'Take two arms and find the direction with I = 0.',done:s=>s.m===2&&(s.q<=2||s.q>=178)},{text:'Find the smallest number of arms with a flat line.',done:s=>s.m===3}],
};

const sandLab={
 title:'Split a plate and fill it with foam',hint:'Drag the upper skin away from the lower one.',height:()=>370,start:{c:.5},demo:u=>({c:snap(mix(0,8,wave(u)),.1)}),
 facts({c}){return {r:(c+1)**3-c**3,m:1+.03*c}},
 draw(s,W){
  const f=this.facts(s),k=13,H=(1+s.c)*k,sag=44/f.r,y=x=>150-H/2+sag*Math.sin(PI*(x-40)/(W-80)),L=Array.from({length:31},(_,i)=>40+(W-80)*i/30),band=(a,b,c,o)=>area([...L.map(x=>[x,y(x)+a]),...[...L].reverse().map(x=>[x,y(x)+b])],c,o,INK);
  return band(k/2,H-k/2,WARM,.13)+band(0,k/2,BLUE,.5)+band(H-k/2,H,BLUE,.5)+area([[40,150+H/2],[28,172+H/2],[52,172+H/2]],MUTED,.4,INK)+area([[W-40,150+H/2],[W-52,172+H/2],[W-28,172+H/2]],MUTED,.4,INK)+arrow(W/2-60,y(W/2-60)-46,W/2-60,y(W/2-60)-4,WARM,4)+text(16,24,`Core ${num(s.c)} × the plate`,'start',WARM)+bar(W,276,'Stiffness in bending',Math.min(1,f.r/220),BLUE,num(f.r,f.r<20?1:0)+' ×')+bar(W,324,'Weight',f.m/2,WARM,num(f.m,2)+' ×')+text(PAD-30,358,'Sag for the same load','start',MUTED)+text(W-PAD+30,358,num(100/f.r,f.r>10?1:0)+'%','end');
 },
 grips(s,W){const f=this.facts(s),H=(1+s.c)*13;return [grip('c',W/2,150-H/2+44/f.r,'Thickness of the core',num(s.c)+' ×')]},
 move(s,id,x,y,W){let b=0,e=1e9;for(let i=0;i<=80;i++){const c=i/10,Y=150-(1+c)*6.5+44/((c+1)**3-c**3),d=Math.abs(Y-y);if(d<e){e=d;b=c}}return {c:b}},
 says(s){const f=this.facts(s);return s.c===0?'One solid plate. Pull its two halves apart.':`The two halves now work at a distance: (${num(s.c)} + 1)³ − ${num(s.c)}³ = ${num(f.r)}. The foam weighs only ${num(3*s.c)}% of the plate. Its task is to carry the shear and to keep the skins apart.`},
 goals:[{text:'Make it 10 to 13 times as stiff.',done(s){const r=sandLab.facts(s).r;return r>=9.9&&r<=13}},{text:'Reach 100 times the stiffness.',done(s){return sandLab.facts(s).r>=100}}],
};
export const shapeLabs={'shape-pin':pinLab,'shape-corner':cornerLab,'shape-axis':axisLab,'shape-hole':holeLab,'shape-flange':flangeLab,'shape-tube':tubeLab,'shape-strip':stripLab,'shape-spin':spinLab,'shape-turn':turnLab,'shape-toy':toyLab,'shape-glue':glueLab,'shape-star':starLab,'shape-sand':sandLab};
