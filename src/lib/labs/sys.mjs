// Figures to play with for systems, states and ideal gases. Pressures in kPa and absolute unless noted.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI;
const dots=(k,seed=0)=>Array.from({length:k},(_,i)=>{const r=j=>{const v=Math.sin((i+1)*12.9898+(j+seed)*78.233)*43758.5453;return v-Math.floor(v)};return [r(1),r(2),r(3),r(4)]});
const GAS=dots(60);
// The plane of volume and pressure: X(V), Y(p) with axes.
export const plane=(W,y0,h,vmax,pmax,vu='m³')=>{const X=v=>PAD+v/vmax*(W-2*PAD),Y=p=>y0-p/pmax*h;return {X,Y,V:x=>(x-PAD)/(W-2*PAD)*vmax,P:y=>(y0-y)/h*pmax,svg:line(PAD,y0,W-PAD+8,y0,INK,1.8)+line(PAD,y0,PAD,y0-h-8,INK,1.8)+text(W-PAD,y0+20,'V in '+vu,'end',MUTED)+text(PAD+8,y0-h-2,'p in kPa','start',MUTED)}};

const wallLab={
 title:'Cut a tank in two',hint:'Drag the thin wall through the tank.',height:()=>360,start:{s:.5},demo:u=>({s:snap(mix(.1,.9,wave(u)),.01)}),
 draw(s,W){
  const L=W-60,x=30+L*s.s;let o=rect(30,24,x-30,130,BLUE,.14)+rect(x,24,30+L-x,130,WARM,.14);for(const [a,b] of GAS)o+=ball(34+a*(L-8),30+b*118,3,34+a*(L-8)<x?BLUE:WARM,.7);
  const T=(y,a,b,c,e)=>text(16,y,a,'start',MUTED)+text(W*.62,y,b,'middle',BLUE)+text(W-16,y,c,'end',WARM);
  return o+line(x,20,x,158,INK,4)+T(196,'','Left','Right')+T(222,'Mass',num(10*s.s)+' kg',num(10-10*s.s)+' kg')+T(246,'Volume',num(2*s.s,2)+' m³',num(2-2*s.s,2)+' m³')+line(16,258,W-16,258,'var(--line)',1.4)+T(282,'Pressure','430 kPa','430 kPa')+T(306,'Temperature','300 K','300 K')+T(330,'Density','5 kg/m³','5 kg/m³');
 },
 grips(s,W){return [grip('s',30+(W-60)*s.s,166,'Wall',num(100*s.s,0)+'% on the left')]},
 move(s,id,x,y,W){return {s:clamp(snap((x-30)/(W-60),.01),.05,.95)}},
 says(s){return `The two masses always add up to 10 kg, and the two volumes to 2 m³. These are extensive. Pressure, temperature and density do not notice the wall. These are intensive. Divide the two extensive ones: ${num(10*s.s)}/${num(2*s.s,2)} = 5 kg/m³, on every side.`},
 goals:[{text:'Put 2 kg on the left.',done:s=>Math.abs(s.s-.2)<.006},{text:'Give the right side three times as much mass as the left.',done:s=>Math.abs(s.s-.25)<.006}],
};

const loadLab={
 title:'A piston sets the pressure',hint:'Drag the weight wider. Then heat the gas.',height:()=>400,start:{m:20,T:300},demo:u=>({m:20,T:snap(mix(300,600,wave(u)),5)}),
 facts({m,T}){const p=100+m*9.81/10;return {p,h:T/300*120/p}},
 draw(s,W){
  const f=this.facts(s),x=W/2,y0=248,y=y0-f.h*74,w=20+s.m*.9;let o='';for(const [a,b] of GAS.slice(0,34))o+=ball(x-54+a*108,y+8+b*(y0-y-14),2.8,BLUE,.6);
  return rect(x-60,y+4,120,y0-y-4,BLUE,.12)+o+line(x-62,40,x-62,y0,INK,4)+line(x+62,40,x+62,y0,INK,4)+line(x-62,y0,x+62,y0,INK,4)+rect(x-60,y-8,120,12,MUTED,.6)+(s.m?rect(x-w/2,y-40,w,32,WARM,.45):'')+text(16,30,`p = ${num(f.p,0)} kPa`,'start',BLUE)+text(16,54,`V = ${num(f.h*10)} L`,'start')+text(W-16,30,`${num(s.m,0)} kg`,'end',WARM)+text(W-16,54,'0.01 m²','end',MUTED)+bar(W,292,'Air outside + weight',Math.min(1,f.p/200),BLUE,`100 + ${num(s.m*.981,0)} kPa`)+rail(300,600,W).draw(356,'Temperature of the gas',num(s.T,0)+' K','300 K','600 K');
 },
 grips(s,W){const f=this.facts(s),y=248-f.h*74;return [grip('m',W/2+10+s.m*.45,y-24,'Weight',num(s.m,0)+' kg'),grip('T',rail(300,600,W).at(s.T),356,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap((x-W/2-10)/.45,5),0,100)}:{...s,T:clamp(snap(rail(300,600,W).of(x),5),300,600)}},
 says(s){const f=this.facts(s);return `The gas must carry the air outside and the weight: p = 100 + ${num(s.m,0)} × 9.81/0.01/1000 = ${num(f.p,0)} kPa. ${s.T>300?'You heat the gas, and the piston rises. The weight stays the same, so the pressure stays the same.':'Heat the gas and watch the pressure.'}`},
 goals:[{text:'Raise the pressure to about 150 kPa.',done(s){return Math.abs(loadLab.facts(s).p-150)<2.6}},{text:'Give the gas twice the volume of the start at the same pressure.',done(s){return s.m===20&&s.T>=595}}],
};

const depthLab={
 title:'Pressure under two liquids',hint:'Drag the probe down. Drag the line between oil and water.',height:()=>350,start:{d:.6,o:1},demo:u=>({d:snap(3*wave(u),.05),o:1}),
 facts({d,o}){return {p:100+9.81*(.8*Math.min(d,o)+Math.max(0,d-o))}},
 draw(s,W){
  const f=this.facts(s),k=72,y0=40,w=Math.min(150,W*.4),X=p=>w+58+(p-100)/32*(W-w-84),Y=d=>y0+d*k;
  return rect(20,Y(0),w,s.o*k,WARM,.22)+rect(20,Y(s.o),w,(3-s.o)*k,BLUE,.22)+line(20,Y(0)-14,20,Y(3),INK,3)+line(20+w,Y(0)-14,20+w,Y(3),INK,3)+line(20,Y(3),20+w,Y(3),INK,3)+text(28,Y(0)+20,s.o>.4?'Oil 800':'','start',WARM)+text(28,Y(3)-10,s.o<2.6?'Water 1000':'','start',BLUE)+ball(20+w/2,Y(s.d),7,INK,.8)+line(20+w/2,Y(s.d),X(f.p),Y(s.d),MUTED,1.2,dash)+line(X(100),Y(0),X(100),Y(3)+4,MUTED,1.4)+pathOf([[X(100),Y(0)],[X(100+7.848*s.o),Y(s.o)],[X(100+7.848*s.o+9.81*(3-s.o)),Y(3)]],INK,2.6)+glow(X(f.p),Y(s.d),WARM)+text(X(100),Y(0)-14,'100 kPa','middle',MUTED)+text(16,300,`Depth ${num(s.d,2)} m`,'start')+text(W-16,300,`p = ${num(f.p,1)} kPa`,'end',WARM)+text(16,326,'Densities in kg/m³','start',MUTED);
 },
 grips(s,W){const w=Math.min(150,W*.4);return [grip('d',20+w/2,40+s.d*72,'Depth',num(s.d,2)+' m'),grip('o',20+w,40+s.o*72,'Oil',num(s.o,2)+' m')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap((y-40)/72,.05),0,3)}},
 says(s){const f=this.facts(s);return s.d<=s.o?`In the oil: p = 100 + 0.8 × 9.81 × ${num(s.d,2)} = ${num(f.p)} kPa.`:`The whole oil layer presses from above: 0.8 × 9.81 × ${num(s.o,2)} = ${num(7.848*s.o)} kPa. Then the water adds 9.81 × ${num(s.d-s.o,2)} = ${num(9.81*(s.d-s.o))} kPa. The line gets a bend, but no jump.`},
 goals:[{text:'Find 120 kPa with the start layer of oil.',done(s){return s.o===1&&Math.abs(depthLab.facts(s).p-120)<.4}},{text:'Lower the pressure at the bottom to 126 kPa or less.',done(s){return s.d===3&&depthLab.facts(s).p<=126}}],
};

const LIQ=[['Water',1000],['Oil',800],['Mercury',13600]];
const tubeLab={
 title:'A bent tube as a gauge',hint:'Drag the pressure of the gas. Choose another liquid.',height:()=>424,start:{g:.8,l:0},demo:u=>({g:snap(2*wave(u),.05),l:0}),
 facts({g,l}){return {h:g*1e6/9.81/LIQ[l][1]}},
 draw(s,W){
  const f=this.facts(s),x1=W/2-46,x2=W/2+46,mid=140,k=.44,d=f.h*k/2,c=[BLUE,WARM,INK][s.l],w=12,R=46,bot=222;
  const tube=(r,col,sw,ya,yb)=>`<path d="M${x1} ${n(ya)}V${bot}A${R} ${R} 0 0 0 ${x2} ${bot}V${n(yb)}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;
  return tube(0,INK,2*w+4,20,14)+tube(0,'var(--paper)',2*w,18,12)+tube(0,c,2*w-1,mid+d,mid-d).replace('/>',' stroke-opacity=".45"/>')+rect(16,16,x1-28,52,BLUE,.14)+text(16+(x1-28)/2,48,'Gas','middle')+rect(x1-14,20,3,44,'var(--paper)',1).replace(INK,'none')+text(x2+22,26,'Open','start',MUTED)+line(x1+16,mid+d,x2+42,mid+d,MUTED,1.2,dash)+(d>7?arrow(x2+34,mid+d,x2+34,mid-d,WARM,3):'')+text(x2+42,mid+5,num(f.h,0)+' mm','start',WARM)+rail(0,2,W).draw(322,'Gas above the air outside',num(s.g,2)+' kPa','0','2 kPa')+rail(0,2,W).draw(390,'Liquid',LIQ[s.l][0],'water','mercury');
 },
 grips(s,W){return [grip('g',rail(0,2,W).at(s.g),322,'Gauge pressure',num(s.g,2)+' kPa'),grip('l',rail(0,2,W).at(s.l),390,'Liquid',LIQ[s.l][0])]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(snap(rail(0,2,W).of(x),.05),0,2)}:{...s,l:clamp(snap(rail(0,2,W).of(x),1),0,2)}},
 says(s){const f=this.facts(s);return `At the dashed level, both arms have the same pressure. On the right, a column of ${num(f.h,0)} mm presses in addition: Δp = ρ·g·h = ${num(LIQ[s.l][1],0)} × 9.81 × ${num(f.h/1000,4)} = ${num(1000*s.g,0)} Pa. ${s.l===2?'Mercury is so heavy that small pressures are hard to read.':s.l===1?'A light liquid shows more millimetres.':''}`},
 goals:[{text:'Show 100 mm of water.',done(s){return s.l===0&&Math.abs(tubeLab.facts(s).h-100)<4}},{text:'Read 200 mm or more with oil.',done(s){return s.l===1&&tubeLab.facts(s).h>=200}}],
};

const bellLab={
 title:'A bell full of air goes down',hint:'Drag the bell under water.',height:()=>424,start:{d:3},demo:u=>({d:snap(30*wave(u),.5)}),
 // Air in a bell of 2 m height at constant temperature. d: depth of its lower edge. The water inside rises by z.
 facts({d}){const H=10.33,B=H+d+2,z=(B-Math.sqrt(B*B-8*d))/2;return {z,p:101.3*(1+(d-z)/H)}},
 draw(s,W){
  const f=this.facts(s),k=8,y0=104,x=W/2-20,yb=y0+s.d*k,H=58,h=H*f.z/2;let o='';for(const [a,b] of GAS.slice(0,30))o+=ball(x-32+a*64,yb-H+6+b*(H-h-12),2.4,WARM,.8);
  return rect(16,y0,W-32,268,BLUE,.13)+rect(x-38,yb-H,76,H,'var(--paper)',1)+rect(x-38,yb-h,76,h,BLUE,.3)+o+area([[x-41,yb],[x-41,yb-H-3],[x+41,yb-H-3],[x+41,yb],[x+37,yb],[x+37,yb-H],[x-37,yb-H],[x-37,yb]],INK,.9)+line(x,14,x,yb-H-3,INK,2)+[10,20,30].map(v=>line(W-40,y0+v*k,W-16,y0+v*k,MUTED,1.4)+text(W-44,y0+v*k+5,v+' m','end',MUTED)).join('')+text(16,26,`Air ${num(f.p,0)} kPa`,'start',WARM)+text(W-16,26,`Water ${num(50*f.z,0)}% up`,'end',BLUE)+text(16,400,'The bell is 2 m high and drawn larger','start',MUTED);
 },
 grips(s,W){return [grip('d',W/2-20,104+s.d*8,'Lower edge',num(s.d,1)+' m deep')]},
 move(s,id,x,y,W){return {d:clamp(snap((y-104)/8,.5),0,30)}},
 says(s){const f=this.facts(s);return `The air has the pressure of the water at its own surface: ${num(f.p,0)} kPa. At constant temperature, p·V stays constant. So its height is 2 × 101.3/${num(f.p,0)} = ${num(2-f.z,2)} m. Each 10 m of water add about one more atmosphere, but the first metres press the air most.`},
 goals:[{text:'Let the water fill half of the bell.',done(s){return Math.abs(bellLab.facts(s).z-1)<.03}},{text:'Bring the air to three times its first pressure.',done(s){return Math.abs(bellLab.facts(s).p/101.3-3)<.06}}],
};

const springLab={
 title:'A spring draws a straight line',hint:'Drag the piston up. Drag the stiffness of the spring.',height:()=>470,start:{V:14,k:50},demo:u=>({V:snap(mix(10,22,wave(u)),.5),k:50}),
 facts({V,k}){const p=150+k*(V-10)/1000/.0016;return {p,W:(150+p)/2*(V-10)/1000}},
 draw(s,W){
  const f=this.facts(s),x=W/2,y0=196,y=y0-s.V*5.4,g=plane(W,372,120,.03,1000),p=[[x,18]];for(let i=0;i<=10;i++)p.push([x+(i%2?10:-10)*(i&&i<10?1:0),mix(24,y-14,i/10)]);
  return line(x-60,16,x+60,16,INK,4)+pathOf(p,WARM,1.4+s.k/40)+line(x-52,16,x-52,y0,INK,3.4)+line(x+52,16,x+52,y0,INK,3.4)+line(x-52,y0,x+52,y0,INK,3.4)+rect(x-50,y,100,y0-y,BLUE,.18)+rect(x-50,y-12,100,12,MUTED,.6)+text(16,40,`${num(s.V)} L`,'start',BLUE)+text(W-16,40,`${num(f.p,0)} kPa`,'end',WARM)+g.svg+area([[g.X(.01),g.Y(0)],[g.X(.01),g.Y(150)],[g.X(s.V/1000),g.Y(f.p)],[g.X(s.V/1000),g.Y(0)]],BLUE,.2)+line(g.X(.01),g.Y(150),g.X(s.V/1000),g.Y(f.p),WARM,3)+glow(g.X(.01),g.Y(150),INK)+glow(g.X(s.V/1000),g.Y(f.p),WARM)+rail(0,100,W).draw(440,'Spring',num(s.k,0)+' kN/m','0','100');
 },
 grips(s,W){return [grip('V',W/2+52,196-s.V*5.4,'Volume',num(s.V)+' L'),grip('k',rail(0,100,W).at(s.k),440,'Spring',num(s.k,0)+' kN/m')]},
 move(s,id,x,y,W){return id==='V'?{...s,V:clamp(snap((196-y)/5.4,.5),10,25)}:{...s,k:clamp(snap(rail(0,100,W).of(x),5),0,100)}},
 says(s){const f=this.facts(s);return `The piston has A = 0.04 m². It rises by ΔV/A, and the spring adds k·ΔV/A² = ${num(s.k,0)} × ${num((s.V-10)/1000,4)}/0.0016 = ${num(f.p-150,0)} kPa. So p grows in a straight line with V. ${s.k===0?'Without a spring, the line is level.':''} The blue area is the work of the gas: ${num(f.W,2)} kJ.`},
 goals:[{text:'Double the pressure of 150 kPa.',done(s){return Math.abs(springLab.facts(s).p-300)<8}},{text:'Let the gas expand to 20 L at constant pressure.',done:s=>s.k===0&&s.V===20}],
};

const routeLab={
 title:'Same end, different ways',hint:'Drag the corner of the path from A to B.',height:()=>400,start:{V:.4,p:400},demo:u=>({V:snap(mix(.1,.5,wave(u)),.01),p:400}),
 facts({V,p}){return {W:(400+p)/2*(V-.1)+(p+100)/2*(.5-V)}},
 draw(s,W){
  const g=plane(W,230,196,.6,500),f=this.facts(s),A=[g.X(.1),g.Y(400)],B=[g.X(.5),g.Y(100)],C=[g.X(s.V),g.Y(s.p)];
  return g.svg+area([[A[0],g.Y(0)],A,C,B,[B[0],g.Y(0)]],BLUE,.2)+pathOf([A,C,B],WARM,3.4)+glow(...A,INK)+glow(...B,INK)+text(A[0]-6,A[1]-12,'A','end')+text(B[0]+10,B[1]-6,'B','start')+text(16,286,'Change of p: −300 kPa','start',MUTED)+text(W-16,286,'always','end',MUTED)+text(16,310,'Change of V: +0.4 m³','start',MUTED)+text(W-16,310,'always','end',MUTED)+bar(W,356,'Area under the path = work',f.W/200,BLUE,num(f.W,0)+' kJ');
 },
 grips(s,W){const g=plane(W,230,196,.6,500);return [grip('C',g.X(s.V),g.Y(s.p),'Corner',`${num(s.V,2)} m³, ${num(s.p,0)} kPa`)]},
 move(s,id,x,y,W){const g=plane(W,230,196,.6,500);return {V:clamp(snap(g.V(x),.01),.1,.5),p:clamp(snap(g.P(y),10),50,480)}},
 says(s){const f=this.facts(s);return `The changes of p and V know only A and B. So p and V are properties. The area under the path is different for every way, here ${num(f.W,0)} kJ. So work is not a property. A system does not contain work.`},
 goals:[{text:'Find a path with the most work: first at constant 400 kPa, then at constant volume.',done:s=>s.V>=.48&&s.p>=390&&s.p<=410},{text:'Get from A to B with 50 kJ or less.',done(s){return routeLab.facts(s).W<=50}}],
};

const SEA=dots(900,5);
const grainLab={
 title:'How small may a volume be?',hint:'Drag the corner of the box.',height:()=>420,start:{a:60},demo:u=>({a:snap(mix(8,200,wave(u)),2)}),
 facts({a}){const k=SEA.filter(p=>Math.abs(p[0]-.5)*240<=a/2&&Math.abs(p[1]-.5)*240<=a/2).length,e=900*(a/240)**2;return {k,e,d:k/e,sd:1/Math.sqrt(e)}},
 draw(s,W){
  const c=[W/2,134],f=this.facts(s),X=a=>PAD+(a-8)/212*(W-2*PAD),Y=v=>350-clamp(v,0,2.4)*42;let o='';for(const [a,b] of SEA){const x=(a-.5)*240,y=(b-.5)*240,q=Math.abs(x)<=s.a/2&&Math.abs(y)<=s.a/2;o+=`<circle cx="${n(c[0]+x)}" cy="${n(c[1]+y)}" r="${q?2.3:1.6}" fill="${q?WARM:MUTED}" fill-opacity="${q?.95:.45}"/>`}
  const L=Array.from({length:107},(_,i)=>8+2*i),up=L.map(a=>[X(a),Y(1+240/30/a)]),lo=L.map(a=>[X(a),Y(1-240/30/a)]);
  return o+rect(c[0]-s.a/2,c[1]-s.a/2,s.a,s.a,WARM,.08)+area([...up,...lo.reverse()],BLUE,.14)+line(PAD,Y(1),W-PAD,Y(1),MUTED,1,dash)+line(PAD,Y(0),W-PAD,Y(0),INK,1.4)+pathOf(L.map(a=>[X(a),Y(this.facts({a}).d)]),WARM,2)+glow(X(s.a),Y(f.d),WARM)+text(PAD,370,'small box','start',MUTED)+text(W-PAD,370,'large box','end',MUTED)+text(16,400,`${f.k} molecules, ${num(f.e)} expected`,'start',WARM);
 },
 grips(s,W){return [grip('a',W/2+s.a/2,134+s.a/2,'Size of the box',num(s.a/240,2)+' of the field')]},
 move(s,id,x,y,W){return {a:clamp(snap(x-W/2+(y-134),2),8,220)}},
 says(s){const f=this.facts(s);return `The density in the box is ${num(f.d,2)} times the mean. With N molecules, the usual error is 1/√N, here ${num(100*f.sd,0)}%: the blue band. ${f.e<5?'In such a small box, “density” has no fixed meaning.':'A box of 1 µm³ of room air holds 25 million molecules, so its density is exact to 0.02%.'}`},
 goals:[{text:'Find a box so small that it is empty or twice as dense as the mean.',done(s){const f=grainLab.facts(s);return f.k===0||f.d>=2}},{text:'Make the usual error 5% or less.',done(s){return grainLab.facts(s).sd<=.05}}],
};
const borderLab={
 title:'Where do you draw the boundary?',hint:'Drag the edge of the dashed line over the room.',height:()=>340,start:{b:.42},demo:u=>({b:snap(mix(.41,.95,wave(u)),.01)}),
 facts({b}){return b<.52?{k:0,q:2,w:0}:b<.82?{k:1,q:0,w:2}:{k:2,q:0,w:0}},
 draw(s,W){
  const f=this.facts(s),X=v=>16+v*(W-32),x=X(s.b),y=110;let o='';for(const [a,b] of GAS.slice(0,26))o+=ball(X(.03)+a*(X(.3)-X(.03)),52+b*116,3,BLUE,.6);
  let z='';for(let i=0;i<=8;i++)z+=`${i?'L':'M'}${n(X(.55)+i*(X(.72)-X(.55))/8)} ${y+(i%2?-13:13)}`;
  return rect(X(0),34,X(.4)-X(0),150,BLUE,.1)+o+text(X(.17),28,'Air','middle',BLUE)+`<path d="${z}" fill="none" stroke="${WARM}" stroke-width="3"/>`+text(X(.635),28,'Heater','middle',WARM)+rect(X(.86),y-24,X(.97)-X(.86),48,MUTED,.5)+text(X(.915),28,'Battery','middle')+line(X(.72),y,X(.86),y,INK,2)+arrow(X(.535),y,X(.42),y,WARM,3)+rect(8,40,x-8,138,'none',0)+`<path d="M8 42H${n(x)}V178H8Z" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-dasharray="7 5"/>`+bar(W,234,'Heat through the boundary',f.q/2,WARM,f.q+' kW')+bar(W,292,'Electric work through the boundary',f.w/2,BLUE,f.w+' kW');
 },
 grips(s,W){return [grip('b',16+s.b*(W-32),178,'Boundary',['air only','air and heater','air, heater and battery'][this.facts(s).k])]},
 move(s,id,x,y,W){return {b:clamp(snap((x-16)/(W-32),.01),.41,1)}},
 says(s){return ['Your system is only the air. The heater stands outside, so 2 kW of heat enter.','Now the heater belongs to the system. Only the wire crosses the boundary, so 2 kW of electric work enter. No heat crosses.','Everything is inside. Nothing crosses the boundary: the total energy stays the same, while the battery loses what the air gains.'][this.facts(s).k]},
 goals:[{text:'Choose a system that gets electric work but no heat.',done(s){return borderLab.facts(s).k===1}},{text:'Choose a system whose energy cannot change.',done(s){return borderLab.facts(s).k===2}}],
};

const rodLab={
 title:'Two pistons on one rod',hint:'Drag the pressure on the left. Drag the size of the right piston.',height:()=>390,start:{p:400,A:3},demo:u=>({p:snap(mix(200,600,wave(u)),10),A:3}),
 // Left area 1 (in 0.01 m²), right area A; air of 100 kPa between them.
 facts({p,A}){return {q:100+(p-100)/A}},
 draw(s,W){
  const f=this.facts(s),c=W/2,y=110,h1=26,h2=26*Math.sqrt(s.A);
  return rect(20,y-h1,c-60,2*h1,BLUE,.1+s.p/2000)+rect(c+40,y-h2,W-60-c,2*h2,WARM,.08+f.q/2000)+line(20,y-h1-2,c-6,y-h1-2,INK,3)+line(20,y+h1+2,c-6,y+h1+2,INK,3)+line(20,y-h1-2,20,y+h1+2,INK,3)+line(c+6,y-h2-2,W-20,y-h2-2,INK,3)+line(c+6,y+h2+2,W-20,y+h2+2,INK,3)+line(W-20,y-h2-2,W-20,y+h2+2,INK,3)+rect(c-40,y-h1,12,2*h1,MUTED,.8)+rect(c+28,y-h2,12,2*h2,MUTED,.8)+rect(c-28,y-5,56,10,MUTED,.8)+text((c-20)/2,y+5,num(s.p,0),'middle',BLUE)+text((c+W+20)/2,y+5,num(f.q,0),'middle',WARM)+text(c,y+92,'air, 100 kPa','middle',MUTED)+text(16,28,'1 : '+num(s.A),'start')+text(W-16,28,'all in kPa','end',MUTED)+bar(W,250,'Push from the left: (p − 100)·A',(s.p-100)/700,BLUE,num((s.p-100)*.01,2)+' kN')+bar(W,302,'Push from the right',(s.p-100)/700,WARM,`${num(f.q-100,0)} × ${num(s.A*.01,3)}`)+rail(100,800,W).draw(360,'Left gas',num(s.p,0)+' kPa','100','800 kPa');
 },
 grips(s,W){return [grip('p',rail(100,800,W).at(s.p),360,'Left gas',num(s.p,0)+' kPa'),grip('A',W/2+34,110-26*Math.sqrt(s.A),'Right piston',num(s.A)+' times the area')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(100,800,W).of(x),10),100,800)}:{...s,A:clamp(snap((Math.max(0,110-y)/26)**2,.1),1,6)}},
 says(s){const f=this.facts(s);return `The forces are equal, not the pressures. With the air between the pistons: (${num(s.p,0)} − 100) × 1 = (p − 100) × ${num(s.A)}. So the right gas has ${num(f.q)} kPa. If you forget the air, you would get ${num(s.p/s.A)} kPa.`},
 goals:[{text:'Bring the right gas to 150 kPa.',done(s){return Math.abs(rodLab.facts(s).q-150)<3}},{text:'Make both pressures equal although the pistons differ.',done:s=>s.p===100&&s.A>1.2}],
};

const airLab={
 title:'Climb through the air',hint:'Drag yourself up the mountain. Make the air colder or warmer.',height:()=>400,start:{z:1,T:290},demo:u=>({z:snap(9*wave(u),.1),T:290}),
 facts({z,T}){const H=.287*T/9.81;return {H,p:101.3*Math.exp(-z/H)}},
 draw(s,W){
  const f=this.facts(s),X=p=>PAD+p/110*(W-2*PAD),Y=z=>300-z*27,H=f.H,c=Array.from({length:51},(_,i)=>[X(101.3*Math.exp(-i/5/H)),Y(i/5)]);
  return area([[X(0),Y(0)],...c,[X(0),Y(10)]],BLUE,.14)+line(X(0),Y(0),W-PAD+8,Y(0),INK,1.8)+line(X(0),Y(0),X(0),Y(10)-6,INK,1.8)+[0,5,10].map(z=>text(X(0)-8,Y(z)+5,z,'end',MUTED)).join('')+text(16,Y(10)-12,'km','start',MUTED)+line(X(101.3),Y(0),X(0),Y(H),MUTED,1.4,dash)+pathOf(c,BLUE,3)+line(X(0),Y(s.z),X(f.p),Y(s.z),WARM,1.6,dash)+glow(X(f.p),Y(s.z),WARM)+text(W-16,40,`${num(f.p)} kPa`,'end',WARM)+text(W-16,64,`at ${num(s.z)} km`,'end')+rail(220,320,W).draw(366,'Mean temperature of the air',num(s.T,0)+' K','220 K','320 K');
 },
 grips(s,W){return [grip('z',PAD+this.facts(s).p/110*(W-2*PAD),300-s.z*27,'Height',num(s.z)+' km'),grip('T',rail(220,320,W).at(s.T),366,'Temperature',num(s.T,0)+' K')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap((300-y)/27,.1),0,10)}:{...s,T:clamp(snap(rail(220,320,W).of(x),5),220,320)}},
 says(s){const f=this.facts(s);return `Air gets thinner with height, so its pressure falls along a curve: p = 101.3·e^(−z/H). H = R·T/g = 0.287 × ${num(s.T,0)}/9.81 = ${num(f.H,1)} km. With the density of the ground all the way up, the dashed line would end the air at ${num(f.H,1)} km. In cold air, the pressure falls faster.`},
 goals:[{text:'Climb until half of the pressure is left.',done(s){return Math.abs(airLab.facts(s).p/101.3-.5)<.015}},{text:'Make 8 km colder until the pressure is below 32 kPa.',done(s){return s.z>=7.8&&s.z<=8.2&&airLab.facts(s).p<32}}],
};

const fastLab={
 title:'Fast for the pressure, slow for the heat',hint:'Drag the time of one stroke. Drag the size of the cylinder.',height:()=>340,start:{t:-1.6,d:8},demo:u=>({t:mix(-4,3.4,wave(u)),d:8}),
 facts({t,d}){const L=d/100,T=10**t;return {T,p:L/340,q:L*L/2e-5}},
 draw(s,W){
  const f=this.facts(s),R=rail(-5,4,W),a=R.at(Math.log10(f.p)),b=R.at(clamp(Math.log10(f.q),-5,4)),y=130,t=v=>v>=1?num(v,0)+' s':v>=.01?num(v*1000,0)+' ms':num(v*1000,2)+' ms';
  return rect(PAD,y-24,a-PAD,48,WARM,.3)+rect(a,y-24,b-a,48,BLUE,.16)+rect(b,y-24,Math.max(0,W-PAD-b),48,WARM,.16)+line(a,y-34,a,y+30,WARM,2.4)+line(b,y-34,b,y+30,BLUE,2.4)+text(16,30,'Sound crosses in '+t(f.p),'start',WARM)+text(W-16,56,'Heat crosses in '+t(f.q),'end',BLUE)+[-4,-2,0,2,4].map(k=>line(R.at(k),y+24,R.at(k),y+30,INK,1.4)+text(R.at(k),y+48,{'-4':'0.1 ms','-2':'10 ms',0:'1 s',2:'100 s',4:'3 h'}[k],'middle',MUTED)).join('')+text(16,218,'Stroke: '+t(f.T),'start')+text(W-16,218,f.T<3*f.p?'a sudden burst':f.T<f.q/10?'even pressure, no heat':f.T<3*f.q?'between the two':'even temperature','end',f.T<3*f.p?WARM:BLUE)+rail(2,30,W).draw(300,'Size of the cylinder',num(s.d,0)+' cm','2 cm','30 cm');
 },
 grips(s,W){return [grip('t',rail(-5,4,W).at(s.t),130,'Time of the stroke',num(10**s.t,4)+' s'),grip('d',rail(2,30,W).at(s.d),300,'Size',num(s.d,0)+' cm')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap(rail(-5,4,W).of(x),.05),-5,4)}:{...s,d:clamp(snap(rail(2,30,W).of(x),1),2,30)}},
 says(s){const f=this.facts(s);return f.T<3*f.p?'The piston moves about as fast as sound. The gas has no single pressure, so there is no line in the diagram.':f.T<f.q/10?'Sound has crossed the gas many times, so the pressure is even everywhere. But heat had no time to flow. Engines work here: quasi-equilibrium and nearly adiabatic.':f.T<3*f.q?'Some heat flows, but not enough for one even temperature. This range is the hardest to calculate.':'So slow that heat keeps the gas at the temperature of the walls: nearly isothermal. The heat time grows with the square of the size.'},
 goals:[{text:'Find a stroke so fast that the gas has no single pressure.',done(s){const f=fastLab.facts(s);return f.T<3*f.p}},{text:'Find a stroke slow enough for an even temperature.',done(s){const f=fastLab.facts(s);return f.T>=3*f.q}}],
};
export const sysLabs={'sys-border':borderLab,'sys-rod':rodLab,'sys-air':airLab,'sys-fast':fastLab,'sys-wall':wallLab,'sys-load':loadLab,'sys-depth':depthLab,'sys-tube':tubeLab,'sys-bell':bellLab,'sys-spring':springLab,'sys-route':routeLab,'sys-grain':grainLab};
