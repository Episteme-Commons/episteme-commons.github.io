// Figures to play with for sparks, dissolving, jets and printing.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const mm=unit(' mm'),us=unit(' µs');
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;

const craterLab=kit([['C',1,20,266,'Capacitor',v=>v+' µF',1],['U',40,200,316,'Voltage',v=>v+' V',10]],{
 title:'One spark, one tiny crater',hint:'Raise the voltage.',H:342,start:{C:5,U:80},demo:u=>({C:8,U:snap(mix(50,190,wave(u)),10)}),
 facts:({C,U})=>{const E=C*U*U/2000,V=1.5e4*E;return {E,d:Math.cbrt(V*12/Math.PI)}},
 pic(s,W,f){const y=118,k=.32,r=f.d/2*k;let P=[[16,y]];const m=Math.max(1,Math.floor((W-32)/(2*r+3)));const st=(W-32)/m;for(let i=0;i<m;i++)P.push(...range(-1,1,12).map(t=>[16+st*(i+.5)+t*Math.min(r,st/2),y+r*.5*(1-t*t)]));P.push([W-16,y]);
  return rect(W/2-60,20,120,60,MUTED,.35)+text(W/2,54,'tool','middle',INK)+fill([...P,[W-16,172],[16,172]],BLUE,.3)+pathOf(P,INK,2)+pathOf([[W/2-6,82],[W/2+5,94],[W/2-3,102],[W/2+3,y]],WARM,3)+text(20,190-6,`craters ${num(f.d,0)} µm wide`,'start',INK)+bar(W,216,'Energy of one spark',f.E/400,WARM,num(f.E,1)+' mJ')},
 talk:(s,f)=>f.d<=80?'Small sparks: a fine surface, but slow work. Use them at the end.':f.d>200?'Large sparks remove much metal, but the surface is rough.':'Energy = ½·C·U². The voltage counts twice. The width of a crater grows only with the third root of the energy.',
 goals:[['Give one spark at least 100 mJ.',(s,f)=>f.E>=100],['Make fine craters, 60 µm or less.',(s,f)=>f.d<=60]]});

const M=[['Al',26.98,3,2.7],['Ti',47.87,4,4.51],['Fe',55.85,2,7.86],['Ni',58.69,2,8.9],['Cu',63.55,1,8.96]];
const ionLab=kit([['I',100,2000,266,'Current',v=>v+' A',100],['m',0,4,316,'Metal and charges per atom',v=>`${M[v][0]}, ${M[v][2]}`,1]],{
 title:'Atoms swim away',hint:'Double the current. Then change the metal.',H:342,start:{I:500,m:2},demo:u=>u<.5?{I:snap(mix(300,1900,wave(u*2)),100),m:2}:{I:1000,m:Math.floor((u-.5)*9.9)},
 facts:({I,m})=>{const [,A,z,r]=M[m];return {g:I*A/z/96500,V:I*A/z/96500/r*1000}},
 pic(s,W,f){const x0=60,w=W-120,y=126;let o=rect(x0,24,w,46,MUTED,.4)+text(W/2,52,'tool: −','middle',INK)+rect(x0-30,y,w+60,44,BLUE,.35)+text(W/2,y+27,`${M[s.m][0]} part: +`,'middle',INK);const k=Math.round(3+f.V/5);for(let i=0;i<k;i++){const x=x0+10+(i*37.7)%(w-20),yy=80+(i*17.3)%38;o+=dot(x,yy,WARM,3.4)}
  return o+text(16,100,'salt','start',MUTED)+text(W-16,100,'water','end',MUTED)+text(W/2,188,`${num(f.g,3)} g per second`,'middle',MUTED)+bar(W,216,'Metal removed per second',f.V/100,WARM,num(f.V,1)+' mm³')},
 talk:(s,f)=>`Each atom of ${M[s.m][0]} takes ${M[s.m][2]} charge${M[s.m][2]>1?'s':''} with it. Mass per second = I·M/(z·F). The hardness of the metal does not appear in it.`,
 goals:[['Remove 60 mm³ of iron or more per second.',(s,f)=>s.m===2&&f.V>=60],['Find the metal that goes fastest, at 500 A or less.',(s,f)=>s.I<=500&&s.I>=300&&s.m===4]]});

const sliceLab=kit([['t',5,40,256,'Thickness of a layer',v=>num(v/100,2)+' mm',5],['q',10,90,306,'Slope of the side',v=>v+'°',5],['p',10,60,356,'Time for one layer',v=>v+' s',5]],{
 title:'A slope made of steps',hint:'Make the layers thinner. The part is 60 mm high.',H:382,start:{t:30,q:45,p:30},demo:u=>({t:snap(mix(40,10,wave(u)),5),q:40,p:30}),
 facts:({t,q,p})=>({N:6000/t,h:6000/t*p/3600,c:t/100*Math.cos(q*Math.PI/180)}),
 pic(s,W,f){const y0=164,H=130,k=Math.round(3+38*(5/s.t)),h=H/k,tan=Math.tan(s.q*Math.PI/180),x1=W-40;let o='';const top=Math.min(H,(x1-60)*tan);for(let i=0;i*h<top-.5;i++){const X=60+i*h/Math.max(tan,1e-6);o+=`<rect x="${n(X)}" y="${n(y0-(i+1)*h)}" width="${n(x1-X)}" height="${n(h)}" fill="${BLUE}" fill-opacity=".35" stroke="${INK}" stroke-width="${h>6?1:.4}"/>`}
  return o+line(60,y0,60+Math.min(H/Math.max(tan,1e-6),x1-60),y0-Math.min(H,(x1-60)*tan),WARM,2.4)+line(20,y0,W-20,y0,INK,2)+text(16,34,`${num(f.N,0)} layers`,'start',INK)+text(16,182,`steps ${num(f.c*1000,0)} µm deep`,'start',WARM)+text(W-16,182,'(layers drawn larger)','end',MUTED)+bar(W,212,'Time',f.h/20,WARM,num(f.h,1)+' h')},
 talk:(s,f)=>s.q>=85?'A steep wall shows no steps. Turn the part so that the important face stands up.':'Half the thickness gives half the step, but twice the time. Flat slopes show the steps most.',
 goals:[['Steps of at most 0.1 mm at a slope of 45° or less.',(s,f)=>f.c<=.1&&s.q<=45],['No visible steps (below 0.02 mm) in less than 3 h.',(s,f)=>f.c<=.02&&f.h<3]]});

const priceLab=kit([['c',5,60,256,'Cost of a printed part',v=>v+' €',1],['m',1000,20000,306,'Cost of the mould',v=>v+' €',1000],['n',50,2000,356,'Number of parts',v=>v+'',50]],{
 title:'Print it or mould it?',hint:'Order more parts. A moulded part costs 2 €.',H:382,start:{c:25,m:8000,n:200},demo:u=>({c:25,m:8000,n:snap(mix(50,900,wave(u)),50)}),
 facts:({c,m,n:k})=>({a:c*k,b:m+2*k,n0:m/(c-2)}),
 pic(s,W,f){const x0=34,y0=166,w=W-50,T=Math.max(f.a,f.b,s.m*1.6),X=k=>x0+k/2000*w,Y=v=>y0-Math.min(1,v/T)*138;const e=Math.min(2000,T/s.c);return box(x0,y0,w,146)+line(x0,y0,X(e),Y(s.c*e),WARM,3)+line(x0,Y(s.m),X(2000),Y(s.m+4000),BLUE,3)+line(X(s.n),y0,X(s.n),24,MUTED,1.4,dash)+dot(X(s.n),Y(f.a),WARM,5)+dot(X(s.n),Y(f.b),BLUE,5)+text(x0+8,Y(s.m)-8,'mould','start',BLUE)+text(x0+w,y0+15,'number of parts','end',MUTED)+text(x0+w,34,f.a<f.b?'printing is cheaper':'the mould is cheaper','end',f.a<f.b?WARM:BLUE)+bar(W,212,'Same cost at',f.n0/2000,INK,num(f.n0,0)+' parts')},
 talk:(s,f)=>`Printing: ${num(f.a,0)} €. Mould: ${num(f.b,0)} €. The two are equal at mould ÷ (printed part − moulded part).`,
 goals:[['Order so many parts that the mould is cheaper.',(s,f)=>f.b<f.a],['Make printing worth it for 1000 parts or more.',(s,f)=>f.a<f.b&&s.n>=1000]]});

const jetLab=kit([['p',50,600,266,'Pressure of the water',v=>v+' MPa',10],['d',10,50,316,'Nozzle',v=>num(v/100,2)+' mm',5]],{
 title:'Water as fast as a bullet',hint:'Raise the pressure.',H:342,start:{p:100,d:30},demo:u=>({p:snap(mix(60,580,wave(u)),10),d:30}),
 facts:({p,d})=>{const v=Math.sqrt(2*p*1e6/1000),Q=.62*Math.PI/4*(d/1e5)**2*v;return {v,Q:Q*60000,P:p*1e6*Q/1000}},
 pic(s,W,f){const x=W/2,k=f.v/1100;return rect(x-40,16,28,44,MUTED,.5)+rect(x+12,16,28,44,MUTED,.5)+rect(x-3-s.d/10,60,6+s.d/5,8,INK,.8)+rect(x-1-s.d/20,68,2+s.d/10,108,BLUE,.6)+rect(30,120,x-34-s.d/14,26,WARM,.35)+rect(x+4+s.d/14,120,W-34-x-s.d/14,26,WARM,.35)+arrow(x+24,74,x+24,74+20+k*22,BLUE,3)+text(x+36,94,`${num(f.v,0)} m/s`,'start',BLUE)+text(24,40,`${num(f.Q,1)} l/min`,'start',MUTED)+text(24,182,'steel plate','start',MUTED)+bar(W,216,'Power of the jet',f.P/70,WARM,num(f.P,1)+' kW')},
 talk:(s,f)=>f.v>=1000?'Three times the speed of sound in air. For metal, grains of sand ride in the jet and do the cutting.':'v = √(2p/ρ): four times the pressure gives twice the speed. The power grows with p·√p and with the area of the nozzle.',
 goals:[['Reach 1000 m/s.',(s,f)=>f.v>=1000],['Do it with 10 kW or less.',(s,f)=>f.v>=1000&&f.P<=10]]});

const threadLab=kit([['v',10,150,256,'Speed of the nozzle',v=>v+' mm/s',5],['w',30,80,306,'Width of the thread',v=>num(v/100,2)+' mm',5],['h',5,40,356,'Height of the layer',v=>num(v/100,2)+' mm',5]],{
 title:'What goes in must come out',hint:'Print faster. The hot end melts 12 mm³/s at most.',H:382,start:{v:60,w:40,h:20},demo:u=>({v:snap(mix(20,140,wave(u)),5),w:45,h:20}),
 facts:({v,w,h})=>{const Q=v*w*h/1e4;return {Q,f:Q/(Math.PI*.875**2),t:20000/Q/3600}},
 pic(s,W,f){const x=W*.42,y=128,h=8+s.h*.9,bad=f.Q>12;return rect(x-7,14,14,44,WARM,.5)+fill([[x-24,58],[x+24,58],[x+24,84],[x+7,y-h],[x-7,y-h],[x-24,84]],MUTED,.6)+(bad?range(0,1,7).map(q=>rect(18+q*(x-40),y-h*.7,12,h*.7,WARM,.8)).join(''):rect(16,y-h,x-9,h,WARM,.8))+rect(16,y,W-32,34,BLUE,.25)+arrow(x+34,72,x+34+20+s.v*.4,72,INK,3)+text(W-14,34,`filament ${num(f.f,1)} mm/s`,'end',INK)+text(W-14,182,`20 cm³ take ${num(f.t,1)} h`,'end',MUTED)+text(16,182,bad?'the thread breaks':'','start',WARM)+bar(W,212,'Plastic per second',f.Q/20,bad?WARM:BLUE,num(f.Q,1)+' mm³')},
 talk:(s,f)=>f.Q>12?'The heater cannot melt so much. Holes appear in the thread. Print slower, thinner or narrower.':'Width × height × speed = filament area × its speed. The filament of 1.75 mm moves much slower than the nozzle.',
 goals:[['Print the 20 cm³ in less than 0.6 h without holes.',(s,f)=>f.t<.6&&f.Q<=12],['Run at 100 mm/s or more with 5 mm³/s or less.',(s,f)=>s.v>=100&&f.Q<=5]]});

const evenLab=kit([['v',10,60,256,'Feed of the tool',v=>num(v/100,2)+' mm/min',5],['g',5,60,306,'Gap at the start',v=>num(v/100,2)+' mm',5],['t',0,30,356,'Time',v=>num(v/10,1)+' min',1]],{
 title:'The gap that sets itself',hint:'Start with a wrong gap and let the time run.',H:382,start:{v:30,g:50,t:0},demo:u=>({v:30,g:50,t:Math.round(30*u)}),
 facts:({v,g,t})=>{const V=v/100,G=[g/100];for(let i=0;i<300;i++){let y=G[i];y+=.01*(.06/y-V);G.push(Math.max(.01,y))}return {G,y:G[t*10],e:.06/V}},
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=i=>x0+i/300*w,Y=y=>y0-Math.min(y,.65)/.65*142;return box(x0,y0,w,146)+line(x0,Y(f.e),x0+w,Y(f.e),MUTED,1.6,dash)+pathOf(f.G.map((y,i)=>[X(i),Y(y)]).filter((_,i)=>i%5===0),MUTED,1.6)+pathOf(f.G.slice(0,s.t*10+1).map((y,i)=>[X(i),Y(y)]),WARM,3.4)+dot(X(s.t*10),Y(f.y),WARM,6)+text(x0+w,34,`end value ${num(f.e,2)} mm`,'end',INK)+text(x0+w,y0+15,'3 min','end',MUTED)+bar(W,212,'Gap now',f.y/.6,WARM,num(f.y,3)+' mm')},
 talk:(s,f)=>Math.abs(f.y-f.e)<.02*f.e?'The metal goes as fast as the tool comes. The gap stays.':f.y>f.e?'The gap is too large: little current, little metal goes. The tool comes closer.':'The gap is too small: much current flows, and the metal goes faster than the tool comes.',
 goals:[['Wait until the gap stays (within 2%).',(s,f)=>s.t>0&&Math.abs(f.y-f.e)<.02*f.e],['Set a gap of 0.12 mm in the end.',(s,f)=>Math.abs(f.e-.12)<1e-6&&Math.abs(f.y-.12)<.003]]});

const burstLab=kit([['q',10,95,266,'Spark at this share of 200 V',v=>v+'%',1],['R',20,200,316,'Resistor (10 µF)',v=>v+' Ω',10]],{
 title:'Many small sparks or few large ones?',hint:'Look for the largest power.',H:342,start:{q:40,R:50},demo:u=>({q:Math.round(mix(20,94,wave(u))),R:50}),
 facts:({q,R})=>{const x=q/100,T=-Math.log(1-x)*R*1e-2,E=.5*10e-6*(200*x)**2*1000;return {T,E,P:E/T,x,best:.5*10e-6*4e4*1000/(R*1e-2)*.40726}},
 pic(s,W,f){const x0=34,y0=166,w=W-50,t1=4,X=t=>x0+t/t1*w,Y=U=>y0-U*130,P=[];for(let i=0;i<=400;i++){const t=i/400*t1,m=t%f.T;P.push([X(t),Y(1-Math.exp(-m/(s.R*1e-2)))])}return box(x0,y0,w,146)+line(x0,Y(1),x0+w,Y(1),MUTED,1.4,dash)+pathOf(P,BLUE,2.4)+line(x0,Y(f.x),x0+w,Y(f.x),WARM,1.6,dash)+text(x0+w,y0+15,'4 ms','end',MUTED)+text(x0+4,30,'200 V','start',MUTED)+text(x0+w,30,`${num(f.E,0)} mJ each ${num(f.T,2)} ms`,'end',INK)+bar(W,216,'Mean power',f.P/420,WARM,num(f.P,0)+' W')},
 talk:(s,f)=>f.P>=.998*f.best?'This is the top: the spark jumps at about 72% of the source voltage.':f.x<.72?'The sparks come often, but each one is weak.':'The last volts take very long. The machine waits for a full capacitor.',
 goals:[['Find the largest power for this resistor.',(s,f)=>f.P>=.998*f.best],['Get 350 W or more.',(s,f)=>f.P>=350]]});

const meltLab=kit([['P',50,400,256,'Power of the laser',v=>v+' W',10],['v',200,2000,306,'Speed',v=>v+' mm/s',50],['h',6,16,356,'Distance of the lines',v=>num(v/100,2)+' mm',1]],{
 title:'Too little, too much, just right',hint:'Layers of 0.04 mm. Look for dense metal.',H:382,start:{P:150,v:1200,h:10},demo:u=>({P:200,v:snap(mix(300,1900,wave(u)),50),h:10}),
 facts:({P,v,h})=>{const E=P/(v*h/100*.04);return {E,ok:E>=45&&E<=85,r:v*h/100*.04*3.6}},
 pic(s,W,f){const x0=20,w=W-40,m=Math.floor(w/(s.h*2.3)),st=w/m,r=Math.min(26,6+f.E*.16);let o=rect(x0,40,w,118,BLUE,.12);for(let j=0;j<4;j++)for(let i=0;i<m;i++){const x=x0+st*(i+.3*(j%2)+.35),y=54+j*29;o+=`<path d="M${n(x-r*.8)} ${y}A${n(r*.8)} ${n(r)} 0 0 0 ${n(x+r*.8)} ${y}Z" fill="${BLUE}" fill-opacity=".45" stroke="${INK}" stroke-width=".6"/>`;if(f.E<45&&(i+j)%2===0)o+=`<path d="M${n(x+st/2-5)} ${y+12}l9 -6 3 9 -9 5z" fill="${INK}"/>`;if(f.E>85&&(i+j)%2===0)o+=circ(x,y+13,Math.min(6,2+(f.E-85)*.05),'#fff',1,INK,1)}
  return o+text(x0,30,f.E<45?'gaps between the lines':f.E>85?'round pores from vapour':'dense metal','start',f.ok?BLUE:WARM)+text(W-20,30,`${num(f.r,1)} cm³ per hour`,'end',MUTED)+bar(W,212,'Energy per mm³',f.E/150,f.ok?BLUE:WARM,num(f.E,0)+' J')},
 talk:(s,f)=>f.ok?'P/(v·h·t) lies in the good window. Now try to get faster: raise power and speed together.':f.E<45?'The lines do not melt together. Use more power, less speed or closer lines.':'The metal boils and gas stays inside. Use less power or more speed.',
 goals:[['Get dense metal.',(s,f)=>f.ok],['Get dense metal at 20 cm³ per hour or more.',(s,f)=>f.ok&&f.r>=20]]});

const plateLab=kit([['n',1,20,266,'Parts on the plate',v=>v+'',1],['p',4,30,316,'Laser time per part and layer',v=>v+' s',1]],{
 title:'Fill the plate',hint:'Put more parts on it. Powder takes 10 s per layer.',H:342,start:{n:1,p:6},demo:u=>({n:1+Math.round(18*wave(u)),p:6}),
 facts:({n:k,p})=>({T:10+k*p,one:10/k+p}),
 pic(s,W,f){const c=5,g=30;let o=rect(18,22,c*g+8,4*g+8,MUTED,.18);for(let i=0;i<s.n;i++)o+=rect(24+(i%c)*g,28+Math.floor(i/c)*g,22,22,BLUE,.55);const x=200,H=132,k=H/40;o+=rect(x,160-s.p*k,40,s.p*k,BLUE,.6)+rect(x,160-f.one*k,40,(f.one-s.p)*k,WARM,.6);return o+line(x-8,160,x+48,160,INK,1.6)+text(x+48,156,'laser','start',BLUE)+text(x+48,Math.min(138,160-f.one*k+10),'powder','start',WARM)+text(W-14,180,'per part','end',MUTED)+text(20,180,`one layer: ${num(f.T,0)} s`,'start',INK)+bar(W,216,'Time per part and layer',f.one/40,INK,num(f.one,1)+' s')},
 talk:(s,f)=>'The powder time belongs to the layer, so all parts share it. With a full plate, only the laser time counts.',
 goals:[['Get below 7 s per part, with 6 s of laser or more.',(s,f)=>f.one<7&&s.p>=6],['Make powder and laser equal shares of the time.',(s,f)=>s.n*s.p===10]]});

const soakLab=kit([['p',0,60,266,'Pulse',v=>{const t=10**(v/10-1);return t<1?num(t*1000,0)+' ns':num(t,t<10?1:0)+' µs'},1],['m',0,3,316,'Material',v=>['glass','steel','aluminium','copper'][v],1]],{
 title:'How far does the heat get?',hint:'Make the pulse shorter.',H:342,start:{p:35,m:1},demo:u=>({p:Math.round(mix(58,4,wave(u))),m:1}),
 facts:({p,m})=>{const t=10**(p/10-1),a=[.6,4,90,115][m];return {t,d:Math.sqrt(4*a*t)}},
 pic(s,W,f){const y=46,l=clamp((Math.log10(f.d)+1)/4.4,0,1),h=l*118;let o=rect(20,y,W-40,124,BLUE,.18);for(let i=6;i>0;i--)o+=`<ellipse cx="${W/2}" cy="${y}" rx="${n(26+h*.8*i/6)}" ry="${n(h*i/6)}" fill="${WARM}" fill-opacity=".13" clip-path="inset(50% 0 0 0)"/>`;for(let e=0;e<=3;e++){const Y=y+(e+1)/4.4*118;o+=line(20,Y,28,Y,INK,1.4)+text(32,Y+4,['1 µm','10 µm','0.1 mm','1 mm'][e],'start',MUTED)}
  return o+rect(W/2-10,12,20,y-12,WARM,.6)+text(W-20,34,'logarithmic scale','end',MUTED)+bar(W,216,'Depth √(4·a·t)',l,WARM,f.d>=1000?num(f.d/1000,1)+' mm':num(f.d,f.d<10?1:0)+' µm')},
 talk:(s,f)=>f.d<1.5?'The heat stays in a thin skin. It turns into vapour, and the edge stays clean.':'The heat runs into the part while the light is still on. A hundred times shorter pulse gives a ten times thinner hot layer.',
 goals:[['Keep the heat in steel within 2 µm.',(s,f)=>s.m===1&&f.d<=2],['Find a material and a pulse with a hot layer of 1 mm or more in at most 3 ms.',(s,f)=>f.d>=1000&&f.t<=3000]]});

const curlLab=kit([['N',1,40,266,'Layers',v=>v+'',1],['T',20,600,316,'Temperature of the plate',v=>v+' °C',20]],{
 title:'Why does the part lift off?',hint:'Add layers. Then cut the part from the plate.',H:342,start:{N:10,T:20},demo:u=>({N:1+Math.round(38*u),T:20}),
 facts:({N,T})=>{const s=Math.min(1,(1000-T)/900)*(T>400?1-(T-400)/400:1);return {s,h:s*Math.min(1,N/20)}},
 pic(s,W,f){const x=W/2,L=(W-70)/2,k=f.h*34,t=1.6+s.N*.75,P=(q,e)=>[x+q*L,140-k*q*q-e];let o=rect(20,142,W-40,26,MUTED,.4);const m=Math.min(s.N,40);o+=fill([...range(-1,1,30).map(q=>P(q,0)),...range(1,-1,30).map(q=>P(q,t*1.6))],BLUE,.45)+pathOf(range(-1,1,30).map(q=>P(q,t*1.6)),WARM,3)+pathOf(range(-1,1,30).map(q=>P(q,0)),INK,1.6);return o+text(x,30,'after the cut from the plate','middle',MUTED)+text(x,186-2,`plate ${s.T} °C`,'middle',MUTED)+bar(W,216,'Lift of the ends',f.h,f.h>.4?WARM:BLUE,num(100*f.h,0)+'%')},
 talk:(s,f)=>f.h<.25?'A hot plate lets the layers shrink together, and hot metal gives way. Little stress stays.':'Each new layer shrinks on a cold one. The top is pulled, and after the cut the ends go up. (Simple model, 100% is a cold plate.)',
 goals:[['Print 30 layers or more, with a lift below 25%.',(s,f)=>s.N>=30&&f.h<.25],['See the largest lift.',(s,f)=>f.h>=1]]});

const powderLab=kit([['q',40,80,256,'Powder fills this share',v=>v+'%',5],['s',20,80,306,'Plate goes down by',v=>v+' µm',5],['N',1,12,356,'Layer number',v=>v+'',1]],{
 title:'The second layer is thicker',hint:'Go up layer by layer.',H:382,start:{q:60,s:40,N:1},demo:u=>({q:60,s:40,N:1+Math.floor(11.9*u)}),
 facts:({q,s,N})=>{const f=q/100,L=[];let gap=0;for(let i=0;i<12;i++){const p=s+gap;L.push(p);gap=p*(1-f)}return {L,p:L[N-1],e:s/f,m:L[N-1]*f}},
 pic(s,W,f){const x0=30,w=W-46,y0=164,k=120/Math.max(140,f.e*1.05),b=w/12;let o='';f.L.forEach((p,i)=>{const on=i<s.N;o+=rect(x0+i*b+2,y0-p*k,b-4,p*k,WARM,on?.35:.07)+rect(x0+i*b+2,y0-p*s.q/100*k,b-4,p*s.q/100*k,BLUE,on?.7:.08)});return o+line(x0,y0-f.e*k,x0+w,y0-f.e*k,MUTED,1.6,dash)+line(x0,y0,x0+w,y0,INK,1.6)+text(x0+w,y0-f.e*k-7,`limit ${num(f.e,0)} µm`,'end',INK)+text(x0,182,'copper: powder','start',WARM)+text(x0+w,182,'blue: solid metal','end',BLUE)+bar(W,212,'Powder in this layer',f.p/200,WARM,num(f.p,0)+' µm')},
 talk:(s,f)=>f.p>=.98*f.e?'In the end, each layer gives exactly as much solid metal as the plate goes down.':'Melting closes the holes, so the layer sinks. The next one fills this room, too, and is thicker.',
 goals:[['Reach 98% of the limit.',(s,f)=>f.p>=.98*f.e],['Keep the limit at 50 µm or less, with a step of 40 µm.',(s,f)=>f.e<=50.1&&s.s===40]]});

export const sparkLabs={'spark-crater':craterLab,'spark-ion':ionLab,'spark-slice':sliceLab,'spark-price':priceLab,'spark-jet':jetLab,'spark-thread':threadLab,'spark-even':evenLab,'spark-burst':burstLab,'spark-melt':meltLab,'spark-plate':plateLab,'spark-soak':soakLab,'spark-curl':curlLab,'spark-powder':powderLab};
