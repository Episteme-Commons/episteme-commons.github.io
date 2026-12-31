// Figures to play with for stress, strain and the behaviour of materials. Forces in kN, stresses in MPa, sizes in mm.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,tag,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI,rad=PI/180;

const spreadLab={
 title:'Spread a force over a cut',hint:'Drag the corner to change the size of the cut. Drag the point to change the force.',height:()=>350,start:{F:30,a:12},demo:u=>({F:30,a:snap(mix(8,22,wave(u)),1)}),
 facts:({F,a})=>({A:a*a,s:F*1e3/(a*a)}),R:W=>rail(0,60,W),
 draw(s,W){
  const f=this.facts(s),k=7,w=s.a*k,x=W/2-84,y=194;let o=rect(x,y-w,w,w,WARM,.06+.8*clamp(f.s/500,0,1));for(let i=1;i<s.a;i++)o+=line(x+i*k,y,x+i*k,y-w,'var(--paper)',.8)+line(x,y-i*k,x+w,y-i*k,'var(--paper)',.8);
  return o+text(x,18,`The cut, ${num(s.a)} mm × ${num(s.a)} mm`,'start',MUTED)+this.R(W).draw(246,'Force on the cut',num(s.F)+' kN','0','60 kN')+bar(W,322,'Force on each square millimetre',f.s/500,WARM,num(f.s,0)+' N');
 },
 grips(s,W){return [grip('a',W/2-84+s.a*7,194-s.a*7,'Side of the cut',num(s.a)+' mm'),grip('F',this.R(W).at(s.F),246,'Force',num(s.F)+' kN')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap((x-W/2+84+194-y)/14,1),6,24)}:{...s,F:clamp(snap(this.R(W).of(x),1),0,60)}},
 says(s){const f=this.facts(s);return `The cut has ${f.A} mm². So each square millimetre passes on ${num(f.s,0)} N. This is the stress: ${num(f.s,0)} N/mm² = ${num(f.s,0)} MPa.${f.s>250?' A soft steel would already yield.':''}`},
 goals:[{text:'Keep 30 kN. Let each square millimetre carry only 75 N.',done:s=>s.F===30&&s.a===20},{text:'Reach 250 MPa with a force below 10 kN.',done(s){return s.F<10&&Math.abs(spreadLab.facts(s).s-250)<1}}],
};

const ownLab={
 title:'Design your own material',hint:'Drag the yield point and the end of the curve.',height:()=>420,start:{e:2,s:250,b:16},presets:[['Soft steel',{e:2,s:250,b:16}],['Like glass',{e:1.5,s:300,b:1.5}],['Like rubber',{e:20,s:50,b:21}]],
 demo:u=>({e:2,s:snap(mix(120,460,wave(u)),10),b:snap(mix(24,8,wave(u)),.5)}),
 facts:({e,s,b})=>({stiff:s/e,strong:s,free:b-e,tough:s*e/2+s*(b-e)}),
 geo:W=>({X:e=>PAD+e/25*(W-2*PAD),Y:s=>216-s*.36}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),p=[[0,0],[s.e,s.s],[s.b,s.s]].map(([a,b])=>[g.X(a),g.Y(b)]);
  return line(PAD,216,W-PAD,216,INK,1.4)+line(PAD,216,PAD,28,INK,1.4)+text(PAD+6,24,'Stress','start',MUTED)+text(W-PAD,236,'Strain','end',MUTED)+area([...p,[g.X(s.b),216]],WARM,.16)+pathOf(p,BLUE,3)+line(p[2][0]-7,p[2][1]-7,p[2][0]+7,p[2][1]+7,WARM,2.4)+line(p[2][0]-7,p[2][1]+7,p[2][0]+7,p[2][1]-7,WARM,2.4)
   +bar(W,276,'Stiff: the slope',f.stiff/250,BLUE,num(f.stiff/125,1)+' × soft steel')+bar(W,324,'Strong: the height',f.strong/500,BLUE,num(f.strong,0)+' MPa')+bar(W,372,'Ductile: the width beyond yield',f.free/23,WARM,f.free<1?'brittle':f.free<8?'a little':'very');
 },
 grips(s,W){const g=this.geo(W);return [grip('y',g.X(s.e),g.Y(s.s),'Yield point',num(s.s,0)+' MPa'),grip('b',g.X(s.b),216,'End of the curve',num(s.b))]},
 move(s,id,x,y,W){const e=(x-PAD)/(W-2*PAD)*25;if(id==='b')return {...s,b:clamp(snap(e,.5),s.e,25)};const E=clamp(snap(e,.5),1,20);return {e:E,s:clamp(snap((216-y)/.36,10),20,500),b:Math.max(s.b,E)}},
 says(s){const f=this.facts(s),v=f.stiff>60?'stiff':'soft and springy',w=f.strong>300?'strong':f.strong>=150?'of medium strength':'weak';return `Your material is ${v}, ${w} and ${f.free<1?'brittle: it breaks without a warning':f.free<8?'a little ductile':'ductile: it changes its shape long before it breaks'}. The coloured area is the energy that it takes up before it breaks, ${Math.abs(f.tough-3750)<40?'as much as in the soft steel':`${num(f.tough/3750,1)} times that of the soft steel`}.`},
 goals:[{text:'Make a stiff, strong and brittle material.',done(s){const f=ownLab.facts(s);return f.stiff>150&&f.strong>=300&&f.free<1}},{text:'Double the energy of the soft steel.',done(s){return ownLab.facts(s).tough>=7500}}],
};

const jointLab={
 title:'Where does the joint break?',hint:'Drag the edge of the pin and the edge of the eye.',height:()=>410,start:{d:18,t:12},demo:u=>({d:snap(mix(12,34,wave(u)),.5),t:12}),LIM:[80,150,110],
 facts({d,t}){const s=[40000/(PI*d*d/2),40000/(d*t),40000/((60-d)*t)],r=s.map((v,i)=>v/this.LIM[i]);return {s,ok:r.every(v=>v<=1),worst:r.indexOf(Math.max(...r))}},
 draw(s,W){
  const f=this.facts(s),x=W/2-14,y=122,h=s.t*1.5,w=s.d*1.5,p=30;let o='';
  o+=rect(36,y-h-p,x+70-36,p,BLUE,.14)+rect(36,y+h,x+70-36,p,BLUE,.14)+rect(x-70,y-h,W-42-x+70,2*h,WARM,.14)+rect(x-w,y-h-p-10,2*w,2*h+2*p+20,MUTED,.35);
  for(const q of [-1,1])o+=line(x-w,y+q*h,x+w,y+q*h,WARM,4)+arrow(34,y+q*(h+15),6,y+q*(h+15),BLUE,3);
  return o+arrow(W-40,y,W-6,y,WARM,4)+text(W-6,y-h-10,'40 kN','end',WARM)+['Pin: shear at two planes','Hole: bearing on d·t','Eye: pull beside the hole'].map((l,i)=>bar(W,270+i*50,l,f.s[i]/this.LIM[i]/1.6,f.s[i]>this.LIM[i]?WARM:BLUE,`${num(f.s[i],0)} of ${this.LIM[i]} MPa`)).join('')+[0,1,2].map(i=>line(PAD-30+(W-2*PAD+60)/1.6,262+i*50,PAD-30+(W-2*PAD+60)/1.6,278+i*50,INK,2.4)).join('');
 },
 grips(s,W){const x=W/2-14;return [grip('d',x+s.d*1.5,122-s.t*1.5-42,'Diameter of the pin',num(s.d)+' mm'),grip('t',W-62,122+s.t*1.5,'Thickness of the eye',num(s.t)+' mm')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap((x-W/2+14)/1.5,.5),10,40)}:{...s,t:clamp(snap((y-122)/1.5,.5),6,26)}},
 says(s){const f=this.facts(s),l=['the shear in the pin','the pressure on the hole','the pull beside the hole'][f.worst];return `Pin ${num(s.d)} mm, eye ${num(s.t)} mm and 60 mm wide. ${f.ok?`All three are below their limits. The closest one is ${l}.`:`Too much: ${l} decides.`}`},
 goals:[{text:'Keep the eye of 12 mm and find the thinnest pin that works.',done(s){return s.t===12&&s.d===22.5}},{text:'Make a pin of 18 mm work.',done(s){return s.d===18&&jointLab.facts(s).ok}}],
};

const punchLab={
 title:'Punch a hole',hint:'Drag the edge of the punch and the lower side of the plate.',height:()=>410,start:{d:20,t:6},demo:u=>({d:snap(mix(8,36,wave(u)),1),t:6}),
 facts:({d,t})=>({F:PI*d*t*.3,p:1200*t/d}),
 draw(s,W){
  const f=this.facts(s),k=5,x=W/2,w=s.d*k/2,h=s.t*k,y=112,q=y+h+22;
  return rect(x-w,24,2*w,y-24,MUTED,.3)+rect(34,y,x-w-34,h,BLUE,.16)+rect(x+w,y,W-34-x-w,h,BLUE,.16)+rect(x-w,q,2*w,h,BLUE,.16)+[x-w,x+w].map(v=>line(v,y,v,y+h,WARM,4)+line(v,q,v,q+h,WARM,4)).join('')+arrow(x,y-74,x,y-22,WARM,5)+text(38,100,'Plate','start',MUTED)
   +bar(W,322,'Force F = 300 MPa × π·d·t',f.F/400,WARM,num(f.F,0)+' kN')+bar(W,374,'Pressure on the punch',f.p/2000,f.p>1500?WARM:BLUE,num(f.p,0)+' MPa');
 },
 grips(s,W){return [grip('d',W/2+s.d*2.5,60,'Diameter of the hole',num(s.d)+' mm'),grip('t',56,112+s.t*5,'Thickness of the plate',num(s.t)+' mm')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap((x-W/2)/2.5,1),4,36)}:{...s,t:clamp(snap((y-112)/5,.5),2,16)}},
 says(s){const f=this.facts(s);return `The steel breaks along the copper edge: a ring of π × ${num(s.d)} × ${num(s.t)} = ${num(PI*s.d*s.t,0)} mm². This needs ${num(f.F,0)} kN. ${f.p>1500?'The punch would break, because it takes only 1500 MPa.':'A punch that takes 1500 MPa can do this.'}`},
 goals:[{text:'Halve the force for a hole of 20 mm.',done:s=>s.d===20&&s.t===3},{text:'Find the smallest hole in a plate of 10 mm that does not break the punch.',done:s=>s.t===10&&s.d===8}],
};

const blockLab={
 title:'Press and pull a block from three sides',hint:'Drag the three points: right means pull, left means push.',height:()=>450,start:{x:120,y:0,z:0},demo:u=>({x:snap(200*Math.sin(2*PI*u),10),y:0,z:0}),
 facts({x,y,z}){const e=(a,b,c)=>(a-.3*(b+c))/.2;return {x:e(x,y,z),y:e(y,x,z),z:e(z,x,y),V:.4*(x+y+z)/.2}},R:W=>rail(-200,200,W),
 draw(s,W){
  const f=this.facts(s),c=W/2,q=128,k=54,P=([a,b,h])=>[c+(a-b)*.87*k,q+(a+b)*.42*k-h*.95*k],box=(X,Y,Z,col,o,d='')=>{const v=(a,b,h)=>P([a*X,b*Y,h*Z]),E=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[1,-1,1],[1,1,1],[1,1,-1],[1,-1,-1]]];return E.map((r,i)=>d?pathOf([...r,r[0]].map(p=>v(...p)),MUTED,1.2,dash):area(r.map(p=>v(...p)),col,o*(1-.25*i),INK)).join('')};
  const g=v=>1+v*2.6e-4;let o=box(g(f.x),g(f.y),g(f.z),BLUE,.28)+box(1,1,1,'',0,'d')+text(c,20,'Changes drawn 260 times larger','middle',MUTED);
  for(const [m,a] of [['x',[1,0,0]],['y',[0,1,0]],['z',[0,0,1]]]){const v=s[m],L=1.12*g(f[m]),A=P(a.map(t=>t*L)),B=P(a.map(t=>t*(L+.2+Math.abs(v)/400)));if(Math.abs(v)>9)o+=v>0?arrow(...A,...B,WARM,4):arrow(...B,...A,BLUE,4);const T=P(a.map(t=>t*L*.98));o+=text(T[0]-(m==='y'?-14:14),T[1]+(m==='z'?4:-6),m,'middle',INK)}
  return o+['x','y','z'].map((m,i)=>this.R(W).draw(262+i*62,`σ${m} = ${num(s[m],0)} MPa`,`ε${m} = ${num(f[m],0)} µ`,'','')).join('')+text(W/2,438,`Volume: ${num(f.V,0)} µ`,'middle',Math.abs(f.V)<1?MUTED:WARM);
 },
 grips(s,W){return ['x','y','z'].map((m,i)=>grip(m,this.R(W).at(s[m]),262+i*62,'Stress in '+m,num(s[m],0)+' MPa'))},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(this.R(W).of(x),10),-200,200)}},
 says(s){const f=this.facts(s);return `Steel with E = 200 GPa and ν = 0.3. Along x: (${num(s.x,0)} − 0.3 × ${s.y+s.z<0?`(${num(s.y+s.z,0)})`:num(s.y+s.z,0)})/E = ${num(f.x,0)} µ. The volume strain is the sum of the three strains: ${num(f.V,0)} µ.`},
 goals:[{text:'Pull along x with at least 60 MPa, but keep the length in x.',done(s){return s.x>=60&&Math.abs(blockLab.facts(s).x)<.5}},{text:'Load at least two directions without a change of volume.',done(s){return [s.x,s.y,s.z].filter(v=>v).length>1&&Math.abs(blockLab.facts(s).V)<.5}}],
};

const slantLab={
 title:'Shear is a pull and a push at 45°',hint:'Drag the corner to shear the square. Drag the point for Poisson’s ratio.',height:()=>420,start:{g:.16,v:.3},demo:u=>({g:snap(.3*wave(u),.01),v:.3}),
 facts:({g,v})=>({d:g/2,G:1/(2*(1+v))}),R:W=>rail(0,.5,W),
 draw(s,W){
  const c=W/2,y=118,k=68,P=(a,b)=>[c+(a+s.g/2*b)*k,y-(b+s.g/2*a)*k],q=[[-1,-1],[1,-1],[1,1],[-1,1]],Q=q.map(p=>P(...p)),f=this.facts(s);
  let o=pathOf([...q,q[0]].map(([a,b])=>[c+a*k,y-b*k]),MUTED,1.3,dash)+area(Q,BLUE,.14,INK)+line(...Q[0],...Q[2],WARM,3)+line(...Q[1],...Q[3],BLUE,3);
  return o+bar(W,250,'Change of the right angle, γ',s.g/.32,INK,num(s.g*1e2,0)+' %')+bar(W,300,'Stretch of the copper diagonal',f.d/.32,WARM,num(f.d*1e2,1)+' %')+this.R(W).draw(366,`Poisson’s ratio ν = ${num(s.v,2)}`,`G = ${num(f.G,3)} E`,'0','0.5');
 },
 grips(s,W){return [grip('g',W/2+(1+s.g/2)*68,118-(1+s.g/2)*68,'Shear strain',num(s.g*100,0)+' %'),grip('v',this.R(W).at(s.v),366,'Poisson’s ratio',num(s.v,2))]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(snap(((x-W/2+118-y)/136-1)*2,.01),0,.3)}:{...s,v:clamp(snap(this.R(W).of(x),.01),0,.5)}},
 says(s){const f=this.facts(s);return `The right angle changes by ${num(s.g*100,0)}%, and the diagonal grows by half of this. A pull and a push at 45° give the diagonal the strain τ(1 + ν)/E. Both must agree, so G = E/(2(1 + ν)) = ${num(f.G,3)} E.`},
 goals:[{text:'Shorten the blue diagonal by 10%.',done:s=>s.g===.2},{text:'Find the material with G = 0.4 E.',done:s=>s.v===.25}],
};

const scarfLab={
 title:'Cut the joint at a slant',hint:'Drag the end of the joint to turn it. Drag the point to pull harder.',height:()=>400,start:{a:60,P:20},demo:u=>({a:snap(mix(20,90,wave(u)),1),P:20}),
 facts({a,P}){const S=Math.sin(a*rad),C=Math.cos(a*rad),p=P*1e3/2400,s=p*S*S,t=p*S*C;return {s,t,max:Math.min(7.2/(S*S),C>1e-6?12/(S*C):1e9),ok:s<=3&&t<=5}},R:W=>rail(0,60,W),
 draw(s,W){
  const c=W/2,y=80,h=30,dx=h/Math.tan(s.a*rad),f=this.facts(s),x0=38,x1=W-38;
  let o=area([[x0,y-h],[c+dx,y-h],[c-dx,y+h],[x0,y+h]],BLUE,.16,INK)+area([[c+dx,y-h],[x1,y-h],[x1,y+h],[c-dx,y+h]],WARM,.14,INK)+line(c+dx,y-h,c-dx,y+h,f.ok?INK:WARM,4);
  if(s.P>1)o+=arrow(x1+2,y,W-4,y,WARM,4)+arrow(x0-2,y,4,y,WARM,4);
  return o+line(x0,y,x1,y,MUTED,1.1,dash)+text(c,140,`Joint at ${num(s.a,0)}° to the axis, 2400 mm² across`,'middle',MUTED)+this.R(W).draw(198,'Pull',num(s.P,0)+' kN','0','60 kN')+bar(W,284,'Pull: P/A·sin²φ',f.s/12,f.s>3?WARM:BLUE,num(f.s,2)+' of 3 MPa')+bar(W,336,'Shear: P/A·sinφ·cosφ',f.t/12,f.t>5?WARM:BLUE,num(f.t,2)+' of 5 MPa')+text(W/2,378,f.ok?'The glue holds':'The glue breaks','middle',f.ok?MUTED:WARM);
 },
 grips(s,W){return [grip('a',W/2+30/Math.tan(s.a*rad),50,'Angle to the axis',num(s.a,0)+'°'),grip('P',this.R(W).at(s.P),198,'Pull',num(s.P,0)+' kN')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(Math.atan2(30,x-W/2)/rad,1),16,90)}:{...s,P:clamp(snap(this.R(W).of(x),1),0,60)}},
 says(s){const f=this.facts(s);return `At this angle, the glue can take ${num(f.max,1)} kN. ${s.a===90?'A joint straight across has no shear, so the pull alone decides.':7.2/Math.sin(s.a*rad)**2<12/(Math.sin(s.a*rad)*Math.cos(s.a*rad))?'The pull on the glue decides.':'The shear decides.'} A flatter joint has a larger area.`},
 goals:[{text:'Set 25° and find the largest pull that the glue holds.',done:s=>s.a===25&&s.P===31},{text:'Let the glue hold 40 kN.',done(s){return s.P>=40&&scarfLab.facts(s).ok}}],
};

const pocketLab={
 title:'Block the sides of a pad',hint:'Choose the walls, then drag the point for Poisson’s ratio.',height:()=>400,start:{w:0,v:.45},presets:[['Free sides',{w:0,v:.45}],['Two walls',{w:1,v:.45}],['Closed pocket',{w:2,v:.45}]],demo:u=>({w:2,v:snap(.49*wave(u),.01)}),
 facts({w,v}){return {side:w===0?0:w===1?v:v/(1-v),k:w===0?1:w===1?1-v*v:(1+v)*(1-2*v)/(1-v)}},R:W=>rail(0,.49,W),
 draw(s,W){
  const f=this.facts(s),e=.4*f.k,c=W/2,y=182,H=112,h=H*(1-e),b=56*(1+(s.w<1?s.v*.4:0)),d=56;let o=rect(c-b,y-h,2*b,h,BLUE,.22)+pathOf([[c-d,y],[c-d,y-H],[c+d,y-H],[c+d,y]],MUTED,1.2,dash)+line(c-110,y,c+110,y,INK,3)+rect(c-54,y-h-14,108,14,MUTED,.4);
  for(const i of [-1,0,1])o+=arrow(c+i*34,y-h-50,c+i*34,y-h-18,WARM,3);
  if(s.w)for(const q of [-1,1]){o+=rect(q<0?c-d-16:c+d,y-126,16,126,MUTED,.35);if(f.side>.04)for(const r of [.3,.75])o+=arrow(c+q*(d+22+f.side*40),y-h*r,c+q*(d+18),y-h*r,WARM,3)}
  return o+text(c,204,s.w===0?'Free sides':s.w===1?'Walls left and right, free in front':'Walls on all four sides','middle',MUTED)+this.R(W).draw(252,'Poisson’s ratio',num(s.v,2),'0 (cork)','0.49 (rubber)')+bar(W,326,'It gets lower by',e/.4,BLUE,num(e*100,1)+' %')+bar(W,376,'Pressure on the walls',f.side,WARM,num(f.side*2,2)+' MPa');
 },
 grips(s,W){return [grip('v',this.R(W).at(s.v),252,'Poisson’s ratio',num(s.v,2))]},
 move(s,id,x,y,W){return {...s,v:clamp(snap(this.R(W).of(x),.01),0,.49)}},
 says(s){const f=this.facts(s);return `Soft pad with E = 5 MPa under 2 MPa. ${s.w===0?'It may grow to the sides, so ν does not change its height.':s.w===1?`Two walls press back with ν·p = ${num(f.side*2,2)} MPa.`:`The walls press back with ν/(1 − ν) = ${num(f.side,2)} of the pressure.`}${s.w?` It is ${num(1/f.k,1)} times as stiff as a free pad.`:''}`},
 goals:[{text:'Make this soft pad more than 15 times as stiff.',done(s){return 1/pocketLab.facts(s).k>15}},{text:'In the closed pocket, let the walls carry half of the pressure.',done:s=>s.w===2&&Math.abs(s.v-1/3)<.008}],
};

const neckLab={
 title:'Find the moment when a neck starts',hint:'Drag the point along the curve. Drag the lower point to change the metal.',height:()=>440,start:{n:.25,e:.1},demo:u=>({n:.25,e:snap(mix(.02,.5,wave(u)),.01)}),
 facts({n:m,e}){const s=800*e**m;return {s,k:m*s/e,S:s*Math.exp(-e),max:800*m**m*Math.exp(-m)}},R:W=>rail(.1,.5,W),
 geo:W=>({X:e=>PAD+e/.6*(W-2*PAD),Y:v=>226-v*.19}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),E=Array.from({length:61},(_,i)=>Math.max(.0004,i/100)),at=(e,k)=>[g.X(e),g.Y(this.facts({...s,e})[k])],slope=E.filter(e=>this.facts({...s,e}).k<1000);
  let o=line(PAD,226,W-PAD,226,INK,1.3)+line(PAD,226,PAD,30,INK,1.3)+pathOf(E.map(e=>at(e,'s')),BLUE,3)+pathOf(slope.map(e=>at(e,'k')),WARM,2.4)+pathOf(E.map(e=>at(e,'S')),MUTED,2,dash)+line(g.X(s.e),226,g.X(s.e),g.Y(f.s),MUTED,1.1,dash)+text(W-PAD,g.Y(800*.6**s.n)-10,'true stress σ','end',BLUE)+text(g.X(.6),g.Y(this.facts({...s,e:.6}).k)+18,'slope dσ/dε','end',WARM)+text(W-PAD,246,'True strain','end',MUTED)+text(PAD+6,24,'MPa','start',MUTED);
  if(f.k<1000)o+=glow(g.X(s.e),g.Y(f.k),WARM);
  const c=W/2,y=292,L=70*Math.exp(Math.min(s.e,s.n)),b=20*Math.exp(-Math.min(s.e,s.n)/2),q=Math.max(0,s.e-s.n),A=[];for(let i=0;i<=40;i++){const t=-1+i/20;A.push([c+t*(L+q*30),b*(1-Math.min(.75,2*q)*Math.exp(-t*t*30))])}
  return o+area([...A.map(([x,h])=>[x,y-h]),...A.reverse().map(([x,h])=>[x,y+h])],BLUE,.18,INK)+text(c,y+44,q>0?'The neck has started':'The bar gets thinner everywhere','middle',q>0?WARM:MUTED)+this.R(W).draw(392,'Hardening n',num(s.n,2),'0.1','0.5');
 },
 grips(s,W){const g=this.geo(W);return [grip('e',g.X(s.e),g.Y(this.facts(s).s),'True strain',num(s.e,2)),grip('n',this.R(W).at(s.n),392,'Hardening n',num(s.n,2))]},
 move(s,id,x,y,W){return id==='e'?{...s,e:clamp(snap((x-PAD)/(W-2*PAD)*.6,.01),.01,.6)}:{...s,n:clamp(snap(this.R(W).of(x),.01),.1,.5)}},
 says(s){const f=this.facts(s);return `σ = 800·ε^${num(s.n,2)}. The metal hardens by ${num(f.k,0)} MPa per unit of strain, and its true stress is ${num(f.s,0)} MPa. ${Math.abs(s.e-s.n)<.005?'Both are equal: the force has its peak, and the neck starts.':f.k>f.s?'Hardening still wins over the loss of area, so the force grows.':'The loss of area wins, so the force falls.'} The dashed line is the nominal stress. Its peak is ${num(f.max,0)} MPa.`},
 goals:[{text:'Put the point where the two curves cross.',done:s=>Math.abs(s.e-s.n)<.005},{text:'Choose a metal that gets 40% longer before it necks.',done:s=>Math.abs(s.n-Math.log(1.4))<.006}],
};

const valleyLab={
 title:'Pull two atoms apart',hint:'Drag the right atom. Drag the point below to change the bond.',height:()=>420,start:{r:1.08,a:4},demo:u=>({r:snap(1+.32*Math.sin(2*PI*u)*(u<.5?1:.35),.005),a:4}),
 facts({r,a}){const q=Math.exp(-a*(r-1));return {U:(1-q)**2,F:2*a*(1-q)*q,k:2*a*a,line:2*a*a*(r-1),top:1+Math.log(2)/a}},R:W=>rail(2.5,7,W),
 geo(W){return {X:r=>PAD+(r-.8)/1*(W-2*PAD),Y:u=>216-u*132}},
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),p=[],q=[];for(let i=0;i<=100;i++){const r=.8+i/100,u=this.facts({...s,r}).U,v=s.a**2*(r-1)**2;if(u<1.3)p.push([g.X(r),g.Y(u)]);if(v<1.15)q.push([g.X(r),g.Y(v)])}
  let o=line(PAD,216,W-PAD,216,MUTED,1.2)+pathOf(q,MUTED,2,dash)+pathOf(p,BLUE,3)+glow(g.X(s.r),g.Y(f.U),WARM)+text(W-PAD,g.Y(1)-34,'Energy of the bond','end',BLUE)+text(PAD,20,'Dashed: the parabola of Hooke’s law','start',MUTED);
  const y=262,x=g.X(s.r),z=30;o+=ball(z,y,17)+line(z+17,y,x-17,y,MUTED,1.5,dash)+ball(x,y,17,WARM);if(Math.abs(f.F)>.15)o+=arrow(x-(f.F>0?18:-18),y-26,x-(f.F>0?18:-18)-f.F*14,y-26,BLUE,3);
  return o+this.R(W).draw(330,'Narrow valley = stiff bond',num(f.k/32,2)+' × stiffness','wide','narrow')+bar(W,402,'Holding force',Math.abs(f.F)/(s.a/2),f.F>0?WARM:BLUE,num(Math.abs(f.F)/(s.a/2)*100,0)+' % of the peak');
 },
 grips(s,W){return [grip('r',this.geo(W).X(s.r),262,'Distance',num(s.r,3)),grip('a',this.R(W).at(s.a),330,'Width of the valley',num(s.a))]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap((x-PAD)/(W-2*PAD)+.8,.005),.9,1.75)}:{...s,a:clamp(snap(this.R(W).of(x),.1),2.5,7)}},
 says(s){const f=this.facts(s),d=s.r-1,off=Math.abs(d)<1e-6?0:Math.abs(f.line/f.F-1);return Math.abs(d)<1e-6?'The atoms rest at the bottom of the valley. No force acts.':`The distance differs by ${num(d*100,1)}% from rest. ${s.r>f.top+.003?'Beyond the steepest place, the force falls. The bond breaks.':off<.1?'Hooke’s straight line is still good here.':`Hooke’s straight line is wrong by ${num(off*100,0)}% here.`} A metal yields long before this: its strain at yield is about 0.1%.`},
 goals:[{text:'Find the distance with the largest force.',done(s){return Math.abs(s.r-valleyLab.facts(s).top)<.004}},{text:'Make the bond twice as stiff.',done:s=>Math.abs(2*s.a*s.a/32-2)<.04}],
};

const lineLab={
 title:'Slip a crystal by one step',hint:'Drag the handle to the right. Then choose the other way.',height:()=>330,start:{w:0,q:0},presets:[['Line by line',{w:0,q:.4}],['All at once',{w:1,q:.4}]],demo:u=>({w:0,q:snap(u,.01)}),
 facts({w,q}){return {t:w?Math.max(0,Math.sin(2*PI*q)):q>0&&q<1?.01:0}},
 geo(W){const d=Math.min(35,(W-70)/9);return {d,x0:(W-8*d)/2-d/2,y:112}},
 draw(s,W){
  const g=this.geo(W),d=g.d,c=-1.5+s.q*11.5,shift=i=>s.w?s.q:s.q<=0?0:s.q>=1?1:clamp(.5-Math.atan((i-c)/.7)/PI,0,1);let o='';
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){const x=g.x0+(i+shift(i))*d;o+=ball(x,g.y-(j+.5)*d*.86,d*.33,WARM,.35);o+=ball(g.x0+i*d,g.y+(j+.5)*d*.86,d*.33,BLUE,.25)}
  o+=line(g.x0-d*.6,g.y,g.x0+9.4*d,g.y,MUTED,1.3,dash);if(!s.w&&s.q>.1&&s.q<.92){const x=g.x0+(c+.5)*d;o+=line(x,g.y-2.9*d*.86,x,g.y-4,INK,3)+line(x-10,g.y-4,x+10,g.y-4,INK,3)}
  return o+rail(0,1,W).draw(242,'Slip of the upper half',s.w?num(s.q*100,0)+'% of one step':s.q>=1?'done':'the line moves','start','one step')+bar(W,312,'Shear stress it needs',this.facts(s).t,WARM,s.w?num(this.facts(s).t*100,0)+'% of G/(2π)':this.facts(s).t?'very small':'0');
 },
 grips(s,W){return [grip('q',rail(0,1,W).at(s.q),242,'Slip',num(s.q*100,0)+'%')]},
 move(s,id,x,y,W){return {...s,q:clamp(snap(rail(0,1,W).of(x),.01),0,1)}},
 says(s){return s.w?'All atoms of the plane climb over their neighbours at the same time. This would need about G/(2π), for iron more than 10 GPa.':s.q>=1?'The line has left the crystal. The upper half has moved by one step, although only one row at a time had to move.':'Only the atoms next to the line change their neighbours. So a tiny stress is enough, like moving a carpet with a fold.'},
 goals:[{text:'Move the upper half by one step with a line.',done:s=>!s.w&&s.q>=1},{text:'Slip all at once, and stop where it is hardest.',done:s=>s.w===1&&Math.abs(s.q-.25)<.011}],
};
export const stuffLabs={'stuff-spread':spreadLab,'stuff-own':ownLab,'stuff-joint':jointLab,'stuff-punch':punchLab,'stuff-block':blockLab,'stuff-slant':slantLab,'stuff-scarf':scarfLab,'stuff-pocket':pocketLab,'stuff-neck':neckLab,'stuff-valley':valleyLab,'stuff-line':lineLab};
