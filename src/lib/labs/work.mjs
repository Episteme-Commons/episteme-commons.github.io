// Figures to play with for work and heat. Pressures absolute in kPa, volumes in m³, k = 1.4 unless a slider changes it.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {plane} from './sys.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const curve=(g,f,a,b,k=60)=>Array.from({length:k+1},(_,i)=>{const V=mix(a,b,i/k);return [g.X(V),g.Y(f(V))]});
const under=(g,pts)=>area([[pts[0][0],g.Y(0)],...pts,[pts.at(-1)[0],g.Y(0)]],BLUE,.18);

const sliceLab={
 title:'Work, slice by slice',hint:'Drag the piston. Then change the number of slices.',height:()=>450,start:{V:.3,k:4},demo:u=>({V:snap(mix(.1,.5,wave(u)),.01),k:4}),
 facts({V,k}){let S=0;const d=(V-.1)/k;for(let i=0;i<k;i++)S+=50/(.1+i*d)*d;return {W:50*Math.log(V/.1),S,p:50/V}},
 draw(s,W){
  const f=this.facts(s),g=plane(W,322,190,.55,560),d=(s.V-.1)/s.k,L=W-70,x=26+L*s.V/.55;let o='';for(let i=0;i<s.k;i++){const v=.1+i*d;o+=rect(g.X(v),g.Y(50/v),Math.max(.2,g.X(v+d)-g.X(v)),g.Y(0)-g.Y(50/v),BLUE,.22)}
  return rect(24,26,x-24,62,BLUE,.12+f.p/2500)+line(24,24,W-30,24,INK,3)+line(24,90,W-30,90,INK,3)+line(24,24,24,90,INK,3)+rect(x,27,10,60,MUTED,.8)+line(x+10,57,Math.min(W-6,x+60),57,INK,3)+text(Math.max(60,(x+24)/2),62,num(f.p,0)+' kPa','middle')+g.svg+o+pathOf(curve(g,V=>50/V,.095,.55),INK,2.2)+glow(g.X(s.V),g.Y(f.p),WARM)+text(W-14,136,`slices: ${num(f.S,1)} kJ`,'end',BLUE)+text(W-14,160,`true: ${num(f.W,1)} kJ`,'end')+rail(0,1,W).draw(410,'Number of slices',num(s.k,0),'1','40');
 },
 grips(s,W){return [grip('V',31+(W-70)*s.V/.55,92,'Piston',num(s.V,2)+' m³'),grip('k',rail(0,1,W).at(Math.log(s.k)/Math.log(40)),410,'Slices',num(s.k,0))]},
 move(s,id,x,y,W){return id==='V'?{...s,V:clamp(snap((x-31)/(W-70)*.55,.01),.1,.5)}:{...s,k:clamp(Math.round(40**clamp(rail(0,1,W).of(x),0,1)),1,40)}},
 says(s){const f=this.facts(s);return s.V<=.1?'The piston has not moved. However hard the gas presses, it does no work.':`In each slice, the pressure is taken as constant: work = p·ΔV. The pressure really falls inside each slice, so the slices are too high by ${num(100*(f.S/f.W-1),1)}%. More slices come closer to the area under the curve.`},
 goals:[{text:'Bring the slices within 3% of the true work, with 0.3 m³ or more.',done(s){const f=sliceLab.facts(s);return s.V>=.3&&f.S/f.W<1.03}},{text:'Let the gas do 75 kJ or more of true work.',done(s){return sliceLab.facts(s).W>=75}}],
};

const jouleLab={
 title:'Warm water by falling weights',hint:'Drag the weight down. Then drag how often you repeat it.',height:()=>400,start:{h:0,r:1},demo:u=>({h:snap(2*wave(u),.05),r:20}),
 facts({h,r}){const W=20*9.81*h*r/1000;return {W,T:W/4.18}},
 draw(s,W){
  const f=this.facts(s),x=W-70,y=50+s.h*62,c=[96,150],a=s.h*9;let o='';for(const d of [0,1,2])o+=line(c[0]-Math.cos(a+d*PI/3)*30,c[1]+(d-1)*22,c[0]+Math.cos(a+d*PI/3)*30,c[1]+(d-1)*22,WARM,5);
  return rect(46,100,100,104,BLUE,.25)+line(46,84,46,204,INK,3)+line(146,84,146,204,INK,3)+line(46,204,146,204,INK,3)+line(c[0],34,c[0],196,INK,3)+o+line(c[0],34,x,34,INK,1.6)+`<circle cx="${n(x)}" cy="34" r="7" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`+line(x,41,x,y,INK,1.6)+rect(x-20,y,40,28,WARM,.5)+text(x-28,y+19,'20 kg','end',WARM)+line(x+34,50,x+34,174,MUTED,1.2)+text(x+30,196,'2 m','end',MUTED)+text(46,224,'1 kg of water','start',BLUE)+bar(W,262,'Water is warmer by',Math.min(1,f.T/5),WARM,num(f.T,2)+' K')+text(W-14,318,`work: ${num(f.W,2)} kJ`,'end')+rail(0,1,W).draw(360,'Number of falls',num(s.r,0),'1','100');
 },
 grips(s,W){return [grip('h',W-70,78+s.h*62,'Fall',num(s.h,2)+' m'),grip('r',rail(0,1,W).at(Math.log(s.r)/Math.log(100)),360,'Repeats',num(s.r,0)+' times')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap((y-78)/62,.05),0,2)}:{...s,r:clamp(Math.round(100**clamp(rail(0,1,W).of(x),0,1)),1,100)}},
 says(s){const f=this.facts(s);return `Work: 20 × 9.81 × ${num(s.h,2)} m × ${num(s.r,0)} = ${num(1000*f.W,0)} J. No heat has crossed the boundary, but the water is ${num(f.T,2)} K warmer. A flame could do the same with ${num(f.W,2)} kJ of heat. Afterwards, nobody can tell which way the energy came. James Joule measured this about 1845.`},
 goals:[{text:'Warm the water by 1 K.',done(s){return Math.abs(jouleLab.facts(s).T-1)<.06}},{text:'Warm it by 5 K or more. How many falls does this take?',done(s){return jouleLab.facts(s).T>=5}}],
};

const loopLab={
 title:'Out on one way, back on another',hint:'Drag the way out. Drag the way back.',height:()=>380,start:{o:300,b:120},demo:u=>({o:snap(mix(300,150,wave(u)),10),b:120}),
 facts({o,b}){return {out:.4*o,back:-.4*b,W:.4*(o-b)}},
 draw(s,W){
  const g=plane(W,232,196,.7,450),f=this.facts(s),x1=g.X(.1),x2=g.X(.5),yo=g.Y(s.o),yb=g.Y(s.b),c=f.W>=0?BLUE:WARM;
  return g.svg+rect(x1,Math.min(yo,yb),x2-x1,Math.max(.1,Math.abs(yo-yb)),c,.25)+line(x1,yo,x2,yo,INK,3)+line(x1,yb,x2,yb,INK,3)+line(x1,yo,x1,yb,INK,3)+line(x2,yo,x2,yb,INK,3)+arrow(x1+(x2-x1)*.62,yo,x1+(x2-x1)*.8,yo,INK,3)+arrow(x1+(x2-x1)*.38,yb,x1+(x2-x1)*.2,yb,INK,3)+text(14,288,`Out: ${num(f.out,0)} kJ`,'start',BLUE)+text(W-14,288,`Back: ${num(f.back,0)} kJ`,'end',WARM)+bar(W,326,f.W>=0?'Net work of the gas':'You must put in',Math.abs(f.W)/160,c,num(Math.abs(f.W),0)+' kJ per turn');
 },
 grips(s,W){const g=plane(W,232,196,.7,450);return [grip('o',g.X(.3),g.Y(s.o),'Way out',num(s.o,0)+' kPa'),grip('b',g.X(.4),g.Y(s.b),'Way back',num(s.b,0)+' kPa')]},
 move(s,id,x,y,W){const g=plane(W,232,196,.7,450);return {...s,[id]:clamp(snap(g.P(y),10),20,440)}},
 says(s){const f=this.facts(s);return f.W>0?'The gas expands at high pressure and is pushed back at low pressure. The loop runs clockwise, and its area is the work that you win in each turn: an engine.':f.W<0?'Now the way back is the higher one. The loop runs against the clock, and you must drive the machine: a compressor or a refrigerator.':'Out and back on the same line: the loop has no area. Everything the gas gives, it takes back.'},
 goals:[{text:'Turn the engine into a machine that needs 40 kJ or more per turn.',done(s){return loopLab.facts(s).W<=-39.9}},{text:'Win 140 kJ or more per turn.',done(s){return loopLab.facts(s).W>=139.9}}],
};

const polyLab={
 title:'Which n belongs to this path?',hint:'Drag the end of the path.',height:()=>390,start:{V:.4,p:125},demo:u=>({V:.4,p:snap(mix(125,60,wave(u)),1)}),
 facts({V,p}){const m=V===.1?Infinity:Math.log(500/p)/Math.log(V/.1),W=Math.abs(m-1)<1e-4?50*Math.log(V/.1):(50-p*V)/(m-1);return {m,W,t:p*V/50}},
 draw(s,W){
  const g=plane(W,270,230,.6,560),f=this.facts(s),c=(m,a,b)=>curve(g,V=>Math.min(560,500*(.1/V)**m),a,b),P=c(f.m,.1,s.V);
  return g.svg+under(g,P)+[[0,'0'],[1,'1'],[1.4,'1.4']].map(([m,t])=>pathOf(c(m,.1,.58),MUTED,1.2,{dash})+text(g.X(.58)+6,g.Y(500*(.1/.58)**m)+(m===1?0:m?8:5),t,'start',MUTED)).join('')+pathOf(P,WARM,3.4)+glow(g.X(.1),g.Y(500),INK)+text(14,334,`n = ${num(f.m,2)}`,'start',WARM)+text(W-14,334,`W = ${num(f.W,1)} kJ`,'end',BLUE)+text(g.X(.6)+8,g.Y(560)+4,'n','end',MUTED)+text(14,360,`Temperature: ${num(f.t,2)} times the start`,'start');
 },
 grips(s,W){const g=plane(W,270,230,.6,560);return [grip('s',g.X(s.V),g.Y(s.p),'End',`${num(s.V,2)} m³, ${num(s.p,0)} kPa`)]},
 move(s,id,x,y,W){const g=plane(W,270,230,.6,560);return {V:clamp(snap(g.V(x),.01),.15,.56),p:clamp(snap(g.P(y),1),30,500)}},
 says(s){const f=this.facts(s);return `n = ln(500/${num(s.p,0)})/ln(${num(s.V,2)}/0.1) = ${num(f.m,2)}. ${f.m<.03?'The pressure stays constant.':f.m<.97?'The gas gets hotter although it does work, so much heat goes in.':f.m<1.03?'p·V stays constant: for an ideal gas, constant temperature.':f.m<1.38?'The gas gets colder, but some heat still comes in from outside.':f.m<1.42?'For air, this is the path without any heat.':'Steeper than the path without heat: here the gas gives off heat while it expands.'}`},
 goals:[{text:'Expand to 0.5 m³ or more at constant temperature.',done(s){return s.V>=.495&&Math.abs(polyLab.facts(s).m-1)<.03}},{text:'Find the path of air without any heat.',done(s){return Math.abs(polyLab.facts(s).m-1.4)<.03}}],
};

const iceLab={
 title:'Does all the ice melt?',hint:'Drag the mass of ice. Drag the first temperature of the water.',height:()=>400,start:{i:.5,T:40},demo:u=>({i:snap(3*wave(u),.05),T:40}),
 facts({i,T}){const have=2*4.18*T,melt=Math.min(i,have/333);return {have,need:i*333,left:i-melt,T:i*333<have?(have-i*333)/(4.18*(2+i)):0}},
 draw(s,W){
  const f=this.facts(s),c=W/2,w=130,H=(2+s.i)*22,k=Math.round(f.left*8);let o='';for(let j=0;j<k;j++)o+=`<rect x="${n(c-58+rnd(j,1)*100)}" y="${n(164-H+rnd(j,2)*Math.min(H-16,34))}" width="14" height="14" rx="2" fill="var(--paper)" stroke="${BLUE}" stroke-width="1.6"/>`;
  return rect(c-w/2,170-H,w,H,BLUE,.3)+o+line(c-w/2,36,c-w/2,170,INK,3)+line(c+w/2,36,c+w/2,170,INK,3)+line(c-w/2,170,c+w/2,170,INK,3)+text(14,34,num(f.T,1)+' °C','start',WARM)+text(W-14,34,f.left>.001?num(f.left,2)+' kg ice':'no ice','end',BLUE)+bar(W,206,'The water can give, down to 0 °C',f.have/1000,WARM,num(f.have,0)+' kJ')+bar(W,256,'Melting all the ice takes',f.need/1000,BLUE,num(f.need,0)+' kJ')+rail(0,3,W).draw(316,'Ice of 0 °C into 2 kg of water',num(s.i,2)+' kg','0','3 kg')+rail(0,90,W).draw(376,'Water at the start',num(s.T,0)+' °C','0 °C','90 °C');
 },
 grips(s,W){return [grip('i',rail(0,3,W).at(s.i),316,'Ice',num(s.i,2)+' kg'),grip('T',rail(0,90,W).at(s.T),376,'Water',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='i'?{...s,i:clamp(snap(rail(0,3,W).of(x),.05),0,3)}:{...s,T:clamp(snap(rail(0,90,W).of(x),1),0,90)}},
 says(s){const f=this.facts(s);return f.left>.001?`The water has only ${num(f.have,0)} kJ to give. This melts ${num(s.i-f.left,2)} kg. Then all has 0 °C, and ${num(f.left,2)} kg of ice stay.`:`Enough heat for all the ice. What is left, ${num(f.have,0)} − ${num(f.need,0)} = ${num(f.have-f.need,0)} kJ, warms ${num(2+s.i,2)} kg of water to ${num(f.T,1)} °C.`},
 goals:[{text:'Bring the drink to about 5 °C without ice left.',done(s){const f=iceLab.facts(s);return f.left<.001&&Math.abs(f.T-5)<1}},{text:'Melt 2 kg of ice completely.',done(s){return Math.abs(s.i-2)<.03&&iceLab.facts(s).left<.001}}],
};

const airLab={
 title:'Who gets the work?',hint:'Drag the piston up. Then change the load.',height:()=>410,start:{V:2,m:40},demo:u=>({V:snap(4*wave(u),.1),m:40}),
 facts({V,m}){const a=.1*V,l=m*9.81/.01/1e6*V;return {a:a*1000,l:l*1000,p:100+m*.981}},
 draw(s,W){
  const f=this.facts(s),c=W/2,y=196-s.V*16,w=22+s.m*.35;let o='';for(let i=-2;i<3;i++)if(Math.abs(i*22)>w/2+4)o+=arrow(c+i*22,y-44,c+i*22,y-16,MUTED,2);
  return rect(c-54,y-2,108,214-y,BLUE,.18)+line(c-56,60,c-56,212,INK,4)+line(c+56,60,c+56,212,INK,4)+line(c-56,212,c+56,212,INK,4)+rect(c-54,y-12,108,10,MUTED,.8)+rect(c-w/2,y-46,w,34,WARM,.5)+o+text(14,32,`p = ${num(f.p,0)} kPa`,'start',BLUE)+text(W-14,32,`${num(s.m,0)} kg`,'end',WARM)+bar(W,252,'To push the air away',f.a/900,MUTED,num(f.a,0)+' J')+bar(W,302,'To lift the load',f.l/900,WARM,num(f.l,0)+' J')+rail(0,200,W).draw(366,'Load on 0.01 m²',num(s.m,0)+' kg','0','200 kg');
 },
 grips(s,W){return [grip('V',W/2+56,190-s.V*16,'Growth of the volume',num(s.V,1)+' L'),grip('m',rail(0,200,W).at(s.m),366,'Load',num(s.m,0)+' kg')]},
 move(s,id,x,y,W){return id==='V'?{...s,V:clamp(snap((190-y)/16,.1),0,4)}:{...s,m:clamp(snap(rail(0,200,W).of(x),5),0,200)}},
 says(s){const f=this.facts(s);return `The gas does p·ΔV = ${num(f.p,0)} × ${num(s.V,1)} = ${num(f.a+f.l,0)} J in total. Of this, 100 × ${num(s.V,1)} = ${num(f.a,0)} J only push the air outside away. The load gets ${num(f.l,0)} J, that is ${s.V?num(100*f.l/(f.a+f.l),0):0}%. In an engine, the air gives its part back when the piston returns.`},
 goals:[{text:'Give the load more work than the air.',done(s){const f=airLab.facts(s);return f.l>f.a&&s.V>0}},{text:'Give the load 100 J or more with the start load.',done(s){return s.m===40&&airLab.facts(s).l>=100}}],
};

const lineLab={
 title:'A straight line with a surprise',hint:'Move the gas along the line. Then drag its end.',height:()=>420,start:{V:.12,e:100},demo:u=>({V:snap(mix(.1,.4,wave(u)),.005),e:100}),
 // line from 400 kPa, 0.1 m³ to e kPa, 0.4 m³. dQ = k/(k-1) p dV + 1/(k-1) V dp
 facts({V,e}){const m=(e-400)/.3,p=400+m*(V-.1),top=(400-.1*m)/(-2*m),q=(400-.1*m)*3.5/(-m*6),dq=3.5*p+2.5*V*m;return {m,p,T:p*V/40,top,q,dq,Q:2.5*(p*V-40)+(400+p)/2*(V-.1)}},
 draw(s,W){
  const f=this.facts(s),g=plane(W,236,196,.46,460),Y=T=>366-(T-.6)*60,q=Math.min(f.q,.4),P=v=>[g.X(v),g.Y(400+f.m*(v-.1))];
  return g.svg+[1,1.3,1.6].map(t=>pathOf(curve(g,V=>40*t/V,40*t/450,.46),MUTED,1)).join('')+line(...P(.1),...P(q),WARM,3.4)+line(...P(q),...P(.4),BLUE,3.4)+glow(...P(q),INK)+text(P(q)[0]+8,P(q)[1]-10,'heat turns here','start',MUTED)+line(g.X(0),Y(.6),W-PAD+8,Y(.6),INK,1.4)+pathOf(Array.from({length:61},(_,i)=>{const v=.1+i*.005;return [g.X(v),Y(this.facts({V:v,e:s.e}).T)]}),INK,2.4)+glow(g.X(s.V),Y(f.T),WARM)+text(14,292,'Temperature','start',MUTED)+text(W-14,292,`${num(300*f.T,0)} K`,'end',WARM)+text(14,404,f.dq>0?'takes in heat':'gives off heat','start',f.dq>0?WARM:BLUE)+text(W-14,404,`Q so far ${num(f.Q,0)} kJ`,'end');
 },
 grips(s,W){const g=plane(W,236,196,.46,460),f=this.facts(s);return [grip('V',g.X(s.V),g.Y(f.p),'Gas',num(s.V,3)+' m³'),grip('e',g.X(.4),g.Y(s.e),'End of the line',num(s.e,0)+' kPa')]},
 move(s,id,x,y,W){const g=plane(W,236,196,.46,460);return id==='V'?{...s,V:clamp(snap(g.V(x),.005),.1,.395)}:{...s,e:clamp(snap(g.P(y),10),20,300)}},
 says(s){const f=this.facts(s);return `The gas is hottest at ${f.top<.4?num(f.top,3)+' m³':'the end'}. ${f.q<.4?`But it takes in heat until ${num(f.q,3)} m³. After this, it still expands and gives off heat.`:'It takes in heat on the whole line.'} ${s.V>f.top&&s.V<f.q?'You are between the two points now: heat goes in, and still the gas gets colder, because it does more work than it gets heat.':''}`},
 goals:[{text:'Find a place where the gas takes in heat and still gets colder.',done(s){const f=lineLab.facts(s);return s.V>f.top+.002&&s.V<f.q-.002}},{text:'Move the end so that the gas takes in heat all the way.',done(s){return lineLab.facts(s).q>=.4}}],
};

const payLab={
 title:'Who pays for the work?',hint:'Drag n. Then change the gas.',height:()=>380,start:{n:1.1,k:1.4},demo:u=>({n:snap(1.8*wave(u),.02),k:1.4}),
 facts({n:m,k}){return {q:(k-m)/(k-1),u:(1-m)/(k-1)}},
 draw(s,W){
  const f=this.facts(s),c=W/2,X=v=>c+v/4*(W/2-24),row=(y,name,v,col)=>text(14,y-10,name,'start',MUTED)+text(W-14,y-10,num(100*v,0)+' kJ','end',col)+rect(Math.min(X(0),X(v)),y,Math.max(.5,Math.abs(X(v)-X(0))),20,col,.6);
  return row(60,'Work of the gas',1,INK)+row(126,'Heat into the gas',f.q,WARM)+row(192,'Own energy',f.u,BLUE)+line(c,40,c,224,INK,1.6)+text(c-6,240,'−','end',MUTED)+text(c+6,240,'+','start',MUTED)+rail(0,1.8,W).draw(278,'n of the path',num(s.n,2),'0','1.8')+rail(1.1,1.67,W).draw(344,'k of the gas',num(s.k,2),'1.1','1.67');
 },
 grips(s,W){return [grip('n',rail(0,1.8,W).at(s.n),278,'n',num(s.n,2)),grip('k',rail(1.1,1.67,W).at(s.k),344,'k',num(s.k,2))]},
 move(s,id,x,y,W){return id==='n'?{...s,n:clamp(snap(rail(0,1.8,W).of(x),.02),0,1.8)}:{...s,k:clamp(snap(rail(1.1,1.67,W).of(x),.01),1.1,1.67)}},
 says(s){const f=this.facts(s);return `Q/W = (k − n)/(k − 1) = ${num(f.q,2)}. ${Math.abs(f.q)<.02?'The work comes only from the gas itself. No heat flows.':f.q<0?'The gas pays for the work and also gives off heat.':Math.abs(f.u)<.02?'The heat pays for all the work. The temperature stays constant.':f.u<0?'Heat pays for one part, the gas itself for the rest. So the gas gets colder.':'The heat pays for the work and also makes the gas hotter.'}`},
 goals:[{text:'Let the heat pay for exactly half of the work.',done(s){return Math.abs(payLab.facts(s).q-.5)<.04}},{text:'Find a path on which the gas gives work and heat at once.',done(s){return payLab.facts(s).q<-.05}}],
};

const burstLab={
 title:'Take the load off, step by step',hint:'Drag the number of steps. Drag the pressure at the end.',height:()=>390,start:{k:1,p:100},demo:u=>({k:Math.round(20**wave(u)),p:100}),
 facts({k,p}){let S=0;for(let i=1;i<=k;i++){const a=400*(p/400)**((i-1)/k),b=400*(p/400)**(i/k);S+=b*(40/b-40/a)}return {S,W:40*Math.log(400/p)}},
 draw(s,W){
  const g=plane(W,266,226,.44,450),f=this.facts(s);let o='',last=[g.X(.1),g.Y(400)];for(let i=1;i<=s.k;i++){const a=400*(s.p/400)**((i-1)/s.k),b=400*(s.p/400)**(i/s.k);o+=rect(g.X(40/a),g.Y(b),Math.max(.2,g.X(40/b)-g.X(40/a)),g.Y(0)-g.Y(b),BLUE,.25)}
  return g.svg+o+pathOf(curve(g,V=>40/V,.092,.42),INK,2.2)+glow(...last,INK)+glow(g.X(40/s.p),g.Y(s.p),WARM)+text(W-14,34,`steps: ${num(f.S,1)} kJ`,'end',BLUE)+text(W-14,58,`best: ${num(f.W,1)} kJ`,'end')+text(W-14,82,num(100*f.S/f.W,0)+'%','end',WARM)+rail(0,1,W).draw(346,'Number of steps',num(s.k,0),'1','20');
 },
 grips(s,W){const g=plane(W,266,226,.44,450);return [grip('k',rail(0,1,W).at(Math.log(s.k)/Math.log(20)),346,'Steps',num(s.k,0)),grip('p',g.X(40/s.p),g.Y(s.p),'End',num(s.p,0)+' kPa')]},
 move(s,id,x,y,W){const g=plane(W,266,226,.44,450);return id==='k'?{...s,k:clamp(Math.round(20**clamp(rail(0,1,W).of(x),0,1)),1,20)}:{...s,p:clamp(snap(40/clamp(g.V(x),.1,.42),5),100,350)}},
 says(s){const f=this.facts(s);return `${s.k===1?'You take the load off at once. The piston jumps, and the gas only pushes against the small pressure that is left outside.':`In each of the ${num(s.k,0)} steps, the gas pushes against the load that is still there.`} The work is p(outside)·ΔV: ${num(100*f.S/f.W,0)}% of what the gas could give. Grain by grain, you would get all of it. A bath keeps the temperature constant.`},
 goals:[{text:'Win 90% of the best work, with 100 kPa at the end.',done(s){const f=burstLab.facts(s);return s.p===100&&f.S/f.W>=.9}},{text:'Win 85% or more in a single step.',done(s){const f=burstLab.facts(s);return s.k===1&&f.S/f.W>=.85}}],
};

const teaLab={
 title:'How long does tea stay hot?',hint:'Drag the time. Change the size of the cup. Change the lid and the wall.',height:()=>430,start:{t:10,m:.2,h:20},demo:u=>({t:snap(60*wave(u),1),m:.2,h:20}),
 // surface of a cup as high as wide: A = 6 V / d
 facts({t,m,h}){const d=(4*m/1000/PI)**(1/3),A=1.5*PI*d*d,tau=m*4180/(h*A)/60;return {tau,T:20+70*Math.exp(-t/tau)}},
 draw(s,W){
  const f=this.facts(s),X=t=>PAD+t/90*(W-2*PAD),Y=T=>236-(T-20)*2.6,c=k=>Array.from({length:46},(_,i)=>[X(2*i),Y(this.facts({...s,...k,t:2*i}).T)]);
  return line(X(0),Y(20),X(90)+6,Y(20),INK,1.6)+line(X(0),Y(20),X(0),Y(95),INK,1.6)+[20,60,90].map(T=>text(X(0)-6,Y(T)+5,T,'end',MUTED)).join('')+[0,30,60,90].map(t=>text(X(t),Y(20)+20,t,'middle',MUTED)).join('')+text(X(90),Y(20)+42,'minutes','end',MUTED)+pathOf(c({m:.2,h:20}),MUTED,1.4,{dash})+pathOf(c({}),WARM,3)+line(X(Math.min(f.tau,90)),Y(20),X(Math.min(f.tau,90)),Y(20+70/Math.E),BLUE,1.6,dash)+text(W-14,34,num(f.T,0)+' °C','end',WARM)+text(W-14,58,`τ = ${num(f.tau,0)} min`,'end',BLUE)+rail(.1,1,W).draw(320,'Tea',num(1000*s.m,0)+' g','100 g','1 kg')+rail(2,25,W).draw(390,'Heat through the wall, h',num(s.h,0)+' W/(m²·K)','flask','open cup');
 },
 grips(s,W){const f=this.facts(s);return [grip('t',PAD+s.t/90*(W-2*PAD),236-(f.T-20)*2.6,'Time',num(s.t,0)+' min'),grip('m',rail(.1,1,W).at(s.m),320,'Tea',num(1000*s.m,0)+' g'),grip('h',rail(2,25,W).at(s.h),390,'h',num(s.h,0)+' W/(m²·K)')]},
 move(s,id,x,y,W){return id==='t'?{...s,t:clamp(snap((x-PAD)/(W-2*PAD)*90,1),0,90)}:id==='m'?{...s,m:clamp(snap(rail(.1,1,W).of(x),.05),.1,1)}:{...s,h:clamp(snap(rail(2,25,W).of(x),1),2,25)}},
 says(s){const f=this.facts(s);return `The difference to the room falls to 37% every ${num(f.tau,0)} min: τ = m·c/(h·A). Eight times the tea has only four times the surface, so it stays hot twice as long. A good flask cuts h and helps much more.`},
 goals:[{text:'Keep the tea above 75 °C for 60 minutes.',done(s){return s.t>=60&&teaLab.facts(s).T>75}},{text:'Find the moment when the tea of the start cup has 50 °C.',done(s){return s.m===.2&&s.h===20&&Math.abs(teaLab.facts(s).T-50)<1}}],
};

const lagLab={
 title:'When force and way are out of step',hint:'Move along the loop. Then drag the delay.',height:()=>410,start:{a:40,d:20},demo:u=>({a:snap(360*u,5),d:20}),
 facts({a,d}){const r=v=>v*PI/180;return {x:Math.sin(r(a)),F:Math.sin(r(a+d)),W:PI*Math.sin(r(d)),P:PI*Math.sin(r(d))*10}},
 draw(s,W){
  const f=this.facts(s),R=88,c=[W/2,128],Q=a=>{const g=this.facts({a,d:s.d});return [c[0]+g.x*R*1.2,c[1]-g.F*R]},p=Array.from({length:73},(_,i)=>Q(5*i));
  return line(c[0]-R*1.4,c[1],c[0]+R*1.4,c[1],MUTED,1.2)+line(c[0],c[1]-R-14,c[0],c[1]+R+14,MUTED,1.2)+text(c[0]+R*1.4,c[1]+18,'way','end',MUTED)+text(c[0]+8,c[1]-R-8,'force','start',MUTED)+area(p,WARM,.25)+pathOf(p,WARM,3)+glow(...Q(s.a),INK)+bar(W,260,'Heat per turn, against the largest',Math.sin(s.d*PI/180),WARM,num(f.W,2)+' J')+rail(0,90,W).draw(340,'Delay of the way',num(s.d,0)+'°','0°, like a spring','90°, like oil')+text(14,392,`At 10 turns per second: ${num(f.P,1)} W`,'start');
 },
 grips(s,W){const f=this.facts(s);return [grip('a',W/2+f.x*105.6,128-f.F*88,'Place on the loop',num(s.a,0)+'°'),grip('d',rail(0,90,W).at(s.d),340,'Delay',num(s.d,0)+'°')]},
 move(s,id,x,y,W){if(id==='d')return {...s,d:clamp(snap(rail(0,90,W).of(x),2),0,90)};let b=0,e=1e9;for(let a=0;a<360;a+=5){const f=this.facts({a,d:s.d}),q=(W/2+f.x*105.6-x)**2+(128-f.F*88-y)**2;if(q<e-1e-6){e=q;b=a}}return {...s,a:b}},
 says(s){const f=this.facts(s);return `${s.d===0?'Force and way are in step. The material gives back everything, like a perfect spring. The loop is only a line.':`The way comes ${num(s.d,0)}° later than the force. On the way back, the material pushes less, so a loop opens. Its area, π·F·x·sin ${num(s.d,0)}° = ${num(f.W,2)} J for 1 N and 1 m, becomes heat in every turn.`} Rubber tyres have a delay of about 5° to 10°.`},
 goals:[{text:'Make a perfect spring.',done:s=>s.d===0},{text:'Turn half of the largest possible work into heat.',done(s){return Math.abs(Math.sin(s.d*PI/180)-.5)<.03}}],
};

const engineLab={
 title:'From the loop to the power',hint:'Drag the peak pressure. Then drag the speed.',height:()=>430,start:{p:4000,r:3000},demo:u=>({p:snap(mix(2000,8000,wave(u)),100),r:3000}),
 // Otto loop: 100 kPa at V = 1, ratio 9; pressure after burning p; k = 1.35. Volumes in units of the swept volume 0.5 L
 facts({p,r}){const q=9**1.35*100,W=(1-9**-.35)*(p-q)/9/.35,m=W/(8/9);return {q,m,E:m*.5/1000*1000,P:m*.002*r/120}},
 draw(s,W){
  const f=this.facts(s),X=v=>PAD+v*(W-2*PAD),Y=p=>250-p/8200*204,c=(a,k)=>Array.from({length:41},(_,i)=>{const v=mix(1/9,1,(i/40)**1.6);return [X(v),Y(a*(v*k)**-1.35)]}),lo=c(100,1),hi=c(s.p,9);
  return line(X(0),Y(0),X(1)+8,Y(0),INK,1.6)+line(X(0),Y(0),X(0),Y(8200),INK,1.6)+text(X(0)+8,Y(8200)+4,'p','start',MUTED)+text(X(1),Y(0)+20,'V','end',MUTED)+area([...lo,...[...hi].reverse()],WARM,.25)+pathOf(lo,BLUE,2.6)+pathOf(hi,WARM,2.6)+line(...lo[0],...hi[0],WARM,2.6)+line(...lo.at(-1),...hi.at(-1),BLUE,2.6)+rect(X(1/9),Y(f.m),X(1)-X(1/9),Y(0)-Y(f.m),INK,.12)+line(X(1/9),Y(f.m),X(1),Y(f.m),INK,1.6,dash)+text(X(1),Y(f.m)-8,'mean pressure','end')+text(W-14,34,`${num(f.m,0)} kPa`,'end')+text(W-14,58,`${num(f.P,0)} kW`,'end',WARM)+text(14,302,'4 cylinders of 0.5 L, 4 strokes','start',MUTED)+rail(1000,6000,W).draw(366,'Speed',num(s.r,0)+' turns per min','1000','6000');
 },
 grips(s,W){return [grip('p',PAD+(W-2*PAD)/9,250-s.p/8200*204,'Peak pressure',num(s.p/1000,1)+' MPa'),grip('r',rail(1000,6000,W).at(s.r),366,'Speed',num(s.r,0)+' per min')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap((250-y)/204*8200,100),2000,8000)}:{...s,r:clamp(snap(rail(1000,6000,W).of(x),100),1000,6000)}},
 says(s){const f=this.facts(s);return `The loop has the same area as the grey box, so the mean pressure is ${num(f.m,0)} kPa. Each cylinder gives ${num(f.E,0)} J in two turns. P = p·V·n/2 = ${num(f.m,0)} × 0.002 × ${num(s.r/60,0)}/2 = ${num(f.P,0)} kW. This is the best case, without friction and loss of heat.`},
 goals:[{text:'Get 50 kW at 3000 turns or fewer.',done(s){return s.r<=3000&&engineLab.facts(s).P>=50}},{text:'Bring the mean pressure to about 800 kPa.',done(s){return Math.abs(engineLab.facts(s).m-800)<25}}],
};
export const workLabs={'work-slice':sliceLab,'work-joule':jouleLab,'work-loop':loopLab,'work-poly':polyLab,'work-ice':iceLab,'work-air':airLab,'work-line':lineLab,'work-pay':payLab,'work-burst':burstLab,'work-tea':teaLab,'work-lag':lagLab,'work-engine':engineLab};
