// Figures to play with for fins and grids: rod, length, right side, mass, grid, corner, ends, wax, pocket, use, steps, shape, calm air, balcony, finer grids.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
const once=F=>{const M=new Map();return (...a)=>{const k=a.join();if(!M.has(k)){if(M.size>400)M.clear();M.set(k,F(...a))}return M.get(k)}};
const METAL=[['steel, stainless',15],['steel',50],['aluminium',200],['copper',390]];
const share=(m,L,x)=>Math.cosh(m*(L-x))/Math.cosh(m*L);
// A flat fin from x0 with length w, half thickness r, coloured by q(share of the length).
const slab=(x0,w,y,r,q,k=20)=>{let o='';for(let i=0;i<k;i++)o+=tint(x0+w*i/k,y-r,w/k+.5,2*r,q((i+.5)/k));return o+line(x0,y-r,x0+w,y-r,INK,1.6)+line(x0,y+r,x0+w,y+r,INK,1.6)+line(x0+w,y-r,x0+w,y+r,INK,1.6)};

const rodLab={
 title:'Heat runs out on the way',hint:'Choose the metal. Then make the fin longer.',height:()=>408,start:{k:2,L:60},demo:u=>({k:Math.round(mix(3,0,wave(u))),L:80}),
 // flat fin, 1 mm, h = 50, 80 °C on 20 °C, 1 m wide
 facts:({k,L})=>{const m=Math.sqrt(100/(METAL[k][1]*.001)),l=L/1000,e=Math.tanh(m*l)/(m*l);return {m,mL:m*l,e,Q:e*50*2*l*60,tip:20+60/Math.cosh(m*l)}},
 draw(s,W){const f=this.facts(s),x0=52,w=(W-78)*s.L/100,q=v=>share(f.m,s.L/1000,v*s.L/1000);let o=tint(20,26,32,96,1)+rect(20,26,32,96,INK,0)+slab(x0,w,74,8,q);for(let i=0;i<6;i++){const v=(i+.5)/6,l=30*q(v);if(l>9)o+=arrow(x0+w*v,62,x0+w*v,62-l,WARM,2)+arrow(x0+w*v,86,x0+w*v,86+l,WARM,2)}
  const y0=222,h=80;o+=line(x0,y0,W-20,y0,INK,1.6)+line(x0,y0,x0,y0-h-6,INK,1.6)+pathOf(range(0,1,40).map(v=>[x0+w*v,y0-h*q(v)]),WARM,3)+text(x0-6,y0-h+5,'80°','end',WARM)+text(x0-6,y0+4,'20°','end',BLUE)+text(Math.min(x0+w,W-40),y0-h*q(1)-12,`${num(f.tip,0)} °C`,'middle',INK);
  return o+bar(W,260,'Heat of the fin',f.Q/600,WARM,num(f.Q,0)+' W')+bar(W,304,'Efficiency',f.e,BLUE,num(100*f.e,0)+'%')+rail(0,3,W).draw(348,'Metal',METAL[s.k][0],'','')+rail(10,100,W).draw(392,'Length',num(s.L,0)+' mm','','')},
 grips(s,W){return [grip('k',rail(0,3,W).at(s.k),348,'Metal',METAL[s.k][0]),grip('L',rail(10,100,W).at(s.L),392,'Length',num(s.L,0)+' mm')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}:{...s,L:clamp(snap(rail(10,100,W).of(x),2),10,100)}},
 says(s){const f=this.facts(s);return f.e<.45?'The outer part has almost the temperature of the air. It gives off nearly nothing and is only weight.':f.e>.85?'The whole fin stays warm. It uses its area well.':'Heat leaves through the sides on the way. So less and less heat flows on, and the curve gets flat towards the tip.'},
 goals:[{text:'Make a fin of 100 mm with an efficiency of at least 50%.',done(s){return s.L===100&&rodLab.facts(s).e>=.5}},{text:'Bring the tip below 25 °C.',done(s){return rodLab.facts(s).tip<25}}],
};

const longLab={
 title:'How long is long enough?',hint:'Drag the point to a longer fin.',height:()=>330,start:{x:.5},demo:u=>({x:snap(mix(.2,3.8,wave(u)),.05)}),
 facts:({x})=>({q:Math.tanh(x),e:Math.tanh(x)/x,next:1/Math.cosh(x)**2}),
 draw(s,W){const f=this.facts(s),g=axes(W,196,156,0,4,0,1,[1,2,3,4],[],'length as m·L','');let o=g.svg+[.5,1].map(v=>text(g.X(0)-6,g.Y(v)+5,num(v),'end',MUTED)).join('')+free(rect(g.X(1),40,g.X(1.5)-g.X(1),156,BLUE,.13))+text(g.X(1.25),g.Y(0)-10,'good','middle',BLUE)+pathOf(range(0,4,60).map(x=>[g.X(x),g.Y(Math.tanh(x))]),WARM,3)+pathOf(range(.01,4,60).map(x=>[g.X(x),g.Y(Math.tanh(x)/x)]),BLUE,3)+text(g.X(3.9),g.Y(1)+18,'heat','end',WARM)+text(g.X(2.3),g.Y(.53),'efficiency','start',BLUE)+line(g.X(s.x),196,g.X(s.x),40,MUTED,1,dash)+dot(g.X(s.x),g.Y(f.e),BLUE,4);
  return o+bar(W,272,'Heat, against an endless fin',f.q,WARM,num(100*f.q,0)+'%')+bar(W,316,'Efficiency',f.e,BLUE,num(100*f.e,0)+'%')},
 grips(s,W){const g=axes(W,196,156,0,4,0,1,[],[],'','');return [grip('x',g.X(s.x),g.Y(Math.tanh(s.x)),'m·L',num(s.x,2))]},
 move(s,id,x,y,W){return {...s,x:clamp(snap(axes(W,196,156,0,4,0,1,[],[],'','').ix(x),.05),.1,3.95)}},
 says(s){const f=this.facts(s);return s.x>2.2?`The last millimetre gives only ${num(100*f.next,0)}% of what the first one gave. Stop earlier and use more fins.`:s.x<.8?'Short fins use their metal well, but they give little heat in all.':'A good choice: most of the possible heat, and still a fair use of the metal.'},
 goals:[{text:'Get 90% of the heat of an endless fin with the shortest length.',done:s=>Math.abs(s.x-1.5)<=.051},{text:'Find the length with an efficiency of 50%.',done(s){return Math.abs(longLab.facts(s).e-.5)<=.015}}],
};

const sideLab={
 title:'Fins on the water or on the air?',hint:'Put area on each side. Watch the heat.',height:()=>400,start:{a:1,w:1},demo:u=>({a:snap(mix(1,15,wave(u)),1),w:1}),
 // per m² of wall: water h 3000, air h 40, 60 K; fin efficiency 0.85
 facts:({a,w})=>{const A=x=>1+(x-1)*.85,Rw=1/(3000*A(w)),Ra=1/(40*A(a));return {Rw,Ra,q:60/(Rw+Ra),part:Ra/(Ra+Rw)}},
 draw(s,W){const f=this.facts(s),cx=W/2,y0=30,h=120;let o=free(rect(20,y0,cx-26,h,BLUE,.3))+free(rect(cx+6,y0,W-26-cx,h,WARM,.08))+rect(cx-6,y0,12,h,INK,.45);const F=(k,d)=>{for(let i=0;i<k-1;i++){const y=y0+(i+.5)/(k-1)*h;o+=line(cx+d*6,y,cx+d*66,y,INK,3)}};F(s.a,1);F(s.w,-1);
  o+=text(20,22,'water, h = 3000','start',BLUE)+text(W-20,22,'air, h = 40','end',WARM);
  return o+bar(W,196,'Heat',f.q/32000,WARM,num(f.q/1000,1)+' kW')+bar(W,242,'Share of the air side in R',f.part,INK,num(100*f.part,0)+'%')+rail(1,20,W).draw(304,'Area on the water side',`${s.w} ×`,'','')+rail(1,20,W).draw(356,'Area on the air side',`${s.a} ×`,'','')},
 grips(s,W){return [grip('w',rail(1,20,W).at(s.w),304,'Water side',s.w+' ×'),grip('a',rail(1,20,W).at(s.a),356,'Air side',s.a+' ×')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(Math.round(rail(1,20,W).of(x)),1,20)}},
 says(s){const f=this.facts(s);return s.w>3&&s.a<4?'Fins in the water bring almost nothing. The air side still holds back nearly all the heat.':s.a>=10?'The air now has so much area that the water side starts to count, too.':'The air holds back the heat. So put the area there, as in a car radiator.'},
 goals:[{text:'Get at least 10 times the heat of the plain wall.',done(s){return sideLab.facts(s).q>=10*sideLab.facts({a:1,w:1}).q}},{text:'Get 25 kW with plain water pipes.',done(s){return s.w===1&&sideLab.facts(s).q>=25000}}],
};

const massLab={
 title:'Many thin fins or a few thick ones?',hint:'Split the same metal into more fins.',height:()=>400,start:{N:5,k:2},demo:u=>({N:Math.round(mix(3,50,wave(u))),k:2}),
 // 100 mm wide base, fins 40 mm long, metal thickness sum 20 mm, 100 mm deep, 50 K; h 50 falls when the gap gets small
 facts({N,k}){const t=20/N,g=(100-20)/N,h=50*(1-Math.exp(-((g/2.6)**2))),K=METAL[k][1],m=Math.sqrt(2*h/(K*t/1000)),e=Math.tanh(m*.04)/(m*.04);return {t,g,h,e,Q:h*50*(N*2*.04*.1*e+.008)}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,y=150,p=w/s.N;let o=rect(x0,y,w,14,INK,.35);for(let i=0;i<s.N;i++)for(let j=0;j<8;j++)o+=free(rect(x0+p*(i+.4),y-108*(j+1)/8,p*.2,13.8,WARM,.95-.75*(1-Math.cosh(Math.sqrt(2*f.h/(METAL[s.k][1]*f.t/1000))*.04*(1-(j+.5)/8))/Math.cosh(Math.sqrt(2*f.h/(METAL[s.k][1]*f.t/1000))*.04))));
  return o+bar(W,206,'Heat',f.Q/370,WARM,num(f.Q,0)+' W')+bar(W,250,'Efficiency',f.e,BLUE,num(100*f.e,0)+'%')+text(20,288,`fin ${num(f.t,1)} mm`,'start',MUTED)+text(W-20,288,`gap ${num(f.g,1)} mm`,'end',f.g<3?WARM:MUTED)+rail(2,60,W).draw(338,'Number of fins',num(s.N,0),'','')+rail(0,3,W).draw(390,'Metal',METAL[s.k][0],'','')},
 grips(s,W){return [grip('N',rail(2,60,W).at(s.N),338,'Number of fins',num(s.N,0)),grip('k',rail(0,3,W).at(s.k),390,'Metal',METAL[s.k][0])]},
 move(s,id,x,y,W){return id==='N'?{...s,N:clamp(Math.round(rail(2,60,W).of(x)),2,60)}:{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return f.g<1.95?'The gaps are too narrow now. The air creeps through, gets warm and brings no more cooling. Dust would close them soon.':f.g<4?'Near the best: much area, and the air still passes.':'The metal weighs the same all the time. More and thinner fins have more area, and the heat grows.'},
 goals:[{text:'Find the number of fins with the most heat for aluminium.',done(s){if(s.k!==2)return false;let b=0;for(let N=2;N<=60;N++)b=Math.max(b,massLab.facts({N,k:2}).Q);return massLab.facts(s).Q>.998*b}},{text:'Get more than 200 W with plain steel.',done(s){return s.k===1&&massLab.facts(s).Q>200}}],
};

const solveGrid=once((t,r)=>{const A=Array.from({length:5},()=>Array(5).fill(20));for(let j=0;j<5;j++)A[0][j]=t;A[0][0]=A[0][4]=(t+20)/2;let d=0;for(let k=0;k<r;k++){d=0;for(let i=1;i<4;i++)for(let j=1;j<4;j++){const v=(A[i-1][j]+A[i+1][j]+A[i][j-1]+A[i][j+1])/4;d=Math.max(d,Math.abs(v-A[i][j]));A[i][j]=v}}return {A,d}});
const gridLab={
 title:'Each point is the mean of its neighbours',hint:'Run more rounds. Then heat the upper edge.',height:()=>400,start:{r:0,t:100},demo:u=>({r:Math.round(mix(0,12,wave(u))),t:100}),
 facts:({r,t})=>({...solveGrid(t,r),end:solveGrid(t,200).A[2][2]}),
 draw(s,W){const f=this.facts(s),S=Math.min(44,(W-60)/5),x0=W/2-2.5*S,y0=30;let o='';f.A.forEach((R,i)=>R.forEach((v,j)=>{const e=i===0||j===0||i===4||j===4;o+=tint(x0+j*S,y0+i*S,S,S,(v-20)/80)+rect(x0+j*S,y0+i*S,S,S,INK,0)+text(x0+(j+.5)*S,y0+(i+.5)*S+5,num(v,e?0:v>=99.5?0:1),'middle',e?MUTED:INK)}));
  return o+bar(W,y0+5*S+40,'Largest change in this round',f.d/25,f.d<.1?BLUE:WARM,s.r?num(f.d,2)+' K':'not started')+rail(0,20,W).draw(344,'Rounds',num(s.r,0),'','')+rail(20,100,W).draw(390,'Upper edge',num(s.t,0)+' °C','','')},
 grips(s,W){return [grip('r',rail(0,20,W).at(s.r),344,'Rounds',num(s.r,0)),grip('t',rail(20,100,W).at(s.t),390,'Upper edge',num(s.t,0)+' °C')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(Math.round(rail(0,20,W).of(x)),0,20)}:{...s,t:clamp(snap(rail(20,100,W).of(x),5),25,100)}},
 says(s){const f=this.facts(s);return s.r===0?'The inner points start with a guess of 20 °C. The edges are fixed.':f.d>.1?'Each round replaces every inner point by the mean of its four neighbours. Heat seems to creep in from the edge.':`Nothing changes any more. The middle has ${num(f.A[2][2],1)} °C, the mean of the four sides. Now the equation of Laplace holds.`},
 goals:[{text:'Go on until no point changes by more than 0.1 K.',done(s){return s.r>0&&gridLab.facts(s).d<.1&&s.t===100}},{text:'Finish it so that the middle ends at 30 °C.',done(s){const f=gridLab.facts(s);return s.r>0&&f.d<.1&&Math.abs(f.A[2][2]-30)<.4}}],
};

// Outer corner of a wall: inner air 20 °C, outer air -10 °C, wall 6 cells thick (0.3 m), legs 12 cells more. T is symmetric.
const N=18,TH=6,cornerT=once(k10=>{const k=k10/100,D=.05,ho=25,hi=8,T=Array.from({length:N+1},()=>Array(N+1).fill(5));const wall=(i,j)=>i>=0&&j>=0&&i<=N&&j<=N&&(i<=TH||j<=TH);
 for(let r=0;r<260;r++)for(let i=0;i<=N;i++)for(let j=0;j<=i;j++){if(!wall(i,j))continue;let a=0,b=0;
   // faces between points: count the cells that touch each link
   const cell=(p,q)=>p>=0&&q>=0&&p<N&&q<N&&(p<TH||q<TH)?1:0,L=(c,v)=>{a+=c*k/2;b+=c*k/2*v};
   const g=(p,q)=>p>=q?T[p][q]:T[q][p];
   if(i<N)L(cell(i,j)+cell(i,j-1),g(i+1,j));if(i>0)L(cell(i-1,j)+cell(i-1,j-1),g(i-1,j));if(j<N)L(cell(i,j)+cell(i-1,j),g(i,j+1));if(j>0)L(cell(i,j-1)+cell(i-1,j-1),g(i,j-1));
   const A=(h,t,c)=>{a+=c*h*D/2;b+=c*h*D/2*t};if(j===0)A(ho,-10,cell(i,0)+cell(i-1,0));if(i===0)A(ho,-10,cell(0,j)+cell(0,j-1));
   if(j===TH&&i>=TH)A(hi,20,(i<N&&i>=TH?1:0)+(i>TH?1:0));if(i===TH&&j>=TH)A(hi,20,(j<N?1:0)+(j>TH?1:0));
   T[i][j]=b/a+1.6*(b/a-T[i][j])*.5}
 return (p,q)=>p>=q?T[p][q]:T[q][p]});
const cornerLab={
 title:'Why mould starts in the corner',hint:'Move along the inner wall into the corner. Then insulate.',height:()=>410,start:{x:8,k:50},demo:u=>({x:Math.round(mix(12,0,wave(u))),k:50}),
 facts({x,k}){const T=cornerT(k),f=T(TH+x,TH);return {T:f,corner:T(TH,TH),flat:T(N,TH),ideal:20-30/(1/8+.3/(k/100)+1/25)/8}},
 draw(s,W){const f=this.facts(s),T=cornerT(s.k),S=170/N,x0=W/2-85,y0=26;let o='';for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(i<TH||j<TH)o+=tint(x0+i*S,y0+j*S,S+.4,S+.4,((T(i,j)+T(i+1,j)+T(i,j+1)+T(i+1,j+1))/4+10)/30);const e=x0+TH*S,b=y0+TH*S,E=x0+N*S,B=y0+N*S;o+=pathOf([[x0,B],[x0,y0],[E,y0]],INK,2.4)+pathOf([[e,B],[e,b],[E,b]],INK,2.4)+text((e+E)/2,(b+B)/2+26,'room 20 °C','middle',WARM)+text(20,20,'outside −10 °C','start',BLUE);
  // two ways along the diagonal
  return o+bar(W,236,'Surface at the mark',f.T/20,f.T<12.6?BLUE:WARM,num(f.T,1)+' °C')+line(20+(W-40)*.63,230,20+(W-40)*.63,250,INK,2)+text(20,276,f.T<12.6?'mould can grow here':'no mould here','start',f.T<12.6?BLUE:MUTED)+rail(0,12,W).draw(330,'Distance from the corner',num(s.x*5,0)+' cm','','')+rail(5,150,W).draw(384,'k of the wall',num(s.k/100,2),'','')},
 grips(s,W){return [grip('x',rail(0,12,W).at(s.x),330,'Place',num(s.x*5,0)+' cm from the corner'),grip('k',rail(5,150,W).at(s.k),384,'k of the wall',num(s.k/100,2))]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(Math.round(rail(0,12,W).of(x)),0,12)}:{...s,k:clamp(snap(rail(5,150,W).of(x),5),5,150)}},
 says(s){const f=this.facts(s);return s.x<=1?`In the corner, a small inner area feeds a large outer one. So it is ${num(f.flat-f.corner,1)} K colder than the flat wall. Behind a cupboard it is worse, as less warm air gets there.`:'Far from the corner, the wall is flat, and its temperature hardly changes. (At 50% humidity, mould can grow below about 12.6 °C.)'},
 goals:[{text:'Find a wall that is safe when flat but not in its corner.',done(s){const f=cornerLab.facts(s);return s.x===0&&f.flat>12.6&&f.corner<12.6}},{text:'Keep the corner above 16 °C.',done(s){const f=cornerLab.facts(s);return s.x===0&&f.corner>16}}],
};

const ENDS=['endless','insulated tip','air at the tip','both ends hot'];
const endLab={
 title:'How does the fin end?',hint:'Choose the end. Then change the length.',height:()=>380,start:{c:1,L:60},demo:u=>({c:Math.round(mix(0,3,wave(u))),L:60}),
 // round pin 8 mm, k = 50, h = 80: m = sqrt(4h/kd)
 facts({c,L}){const m=Math.sqrt(320/(50*.008)),l=L/1000,a=80/(50*m),M=Math.sqrt(80*Math.PI*.008*50*Math.PI/4*.008**2);const T=x=>c===0?Math.exp(-m*x):c===1?share(m,l,x):c===2?(Math.cosh(m*(l-x))+a*Math.sinh(m*(l-x)))/(Math.cosh(m*l)+a*Math.sinh(m*l)):share(m,l/2,Math.min(x,l-x)),s=c===0?1:c===1?Math.tanh(m*l):c===2?(Math.sinh(m*l)+a*Math.cosh(m*l))/(Math.cosh(m*l)+a*Math.sinh(m*l)):2*Math.tanh(m*l/2);return {T,m,s,Q:s*M*60,corr:Math.tanh(m*(l+.002))}},
 draw(s,W){const f=this.facts(s),x0=46,w=(W-92)*s.L/120,W1=W-46,k=s.c===0?W1+26-x0:w,q=v=>f.T(s.c===0?v*.12*(W1+26-x0)/(W-92):v*s.L/1000);let o=tint(20,34,26,60,1)+rect(20,34,26,60,INK,0);const Y=64;for(let i=0;i<24;i++)o+=tint(x0+k*i/24,Y-9,k/24+.5,18,q((i+.5)/24));o+=line(x0,Y-9,x0+k,Y-9,INK,1.6)+line(x0,Y+9,x0+k,Y+9,INK,1.6);if(s.c===1)o+=line(x0+k+2,Y-13,x0+k+2,Y+13,INK,6);if(s.c===2)o+=line(x0+k,Y-9,x0+k,Y+9,INK,1.6)+arrow(x0+k+4,Y,x0+k+24,Y,WARM,2.4);if(s.c===3)o+=tint(x0+k,34,22,60,1)+rect(x0+k,34,22,60,INK,0);
  const y0=208,h=84;o+=line(x0,y0,W1+20,y0,INK,1.6)+line(x0,y0,x0,y0-h-4,INK,1.6)+pathOf(range(0,1,50).map(v=>[x0+k*v,y0-h*q(v)]),WARM,3)+text(x0+10,y0-h-2,'T above the air','start',MUTED);
  return o+bar(W,252,'Heat into the air',f.s/2,WARM,num(f.Q,1)+' W')+rail(0,3,W).draw(314,'End',ENDS[s.c],'','')+rail(10,120,W).draw(366,'Length',s.c?num(s.L,0)+' mm':'endless','','')},
 grips(s,W){return [grip('c',rail(0,3,W).at(s.c),314,'End',ENDS[s.c]),grip('L',rail(10,120,W).at(s.L),366,'Length',num(s.L,0)+' mm')]},
 move(s,id,x,y,W){return id==='c'?{...s,c:clamp(Math.round(rail(0,3,W).of(x)),0,3)}:{...s,L:clamp(snap(rail(10,120,W).of(x),2),10,120)}},
 says(s){const f=this.facts(s);return ['An endless fin gives the most that one foot can give. Its excess dies out as e^(−mx).','No heat leaves the tip, so the curve ends flat. This is close to the truth for thin fins.',`The tip also gives off heat. Shortcut: treat it as insulated, but add d/4 = 2 mm to the length. This gives ${num(100*f.corr,1)}% of the endless fin, the exact value is ${num(100*f.s,1)}%.`,'By symmetry, no heat crosses the middle. So this is two insulated fins of half the length.'][s.c]},
 goals:[{text:'Between two hot walls, let the middle keep less than 40% of the excess.',done(s){return s.c===3&&endLab.facts(s).T(s.L/2000)<.4}},{text:'With air at the tip, get more than 95% of the endless fin.',done(s){return s.c===2&&endLab.facts(s).s>.95}}],
};

const waxLab={
 title:'Where does the wax melt?',hint:'Choose the metal of the lower rod.',height:()=>330,start:{k:15,h:10},demo:u=>({k:snap(mix(15,400,wave(u)),5),h:10}),
 // rods 8 mm, base 120 °C, air 20 °C, wax melts at 55 °C; long rods
 facts:({k,h})=>{const x=K=>Math.log(100/35)/Math.sqrt(4*h/(K*.008))*100;return {c:x(390),u:x(k),kk:390*(x(k)/x(390))**2}},
 draw(s,W){const f=this.facts(s),x0=52,w=W-78,M=45;let o=tint(20,26,32,140,1)+rect(20,26,32,140,INK,0);const R=(K,y,l,nm)=>{const m=Math.sqrt(4*s.h/(K*.008));for(let i=0;i<24;i++)o+=tint(x0+w*i/24,y-8,w/24+.5,16,Math.exp(-m*M/100*(i+.5)/24));o+=line(x0,y-8,x0+w,y-8,INK,1.5)+line(x0,y+8,x0+w,y+8,INK,1.5);for(let c=1.5;c<M;c+=3){const x=x0+w*c/M;o+=c<l?`<ellipse cx="${n(x)}" cy="${y+30}" rx="3" ry="4.5" fill="${WARM}" fill-opacity=".5"/>`:dot(x,y-13,'var(--paper,#fff)',4)}o+=text(x0+8,y-22,nm,'start',MUTED)};R(390,66,f.c,'copper, k = 390');R(s.k,136,f.u,'the unknown rod');
  return o+bar(W,206,'Wax melted on copper',f.c/M,WARM,num(f.c,1)+' cm')+bar(W,250,'Melted on the other rod',f.u/M,INK,num(f.u,1)+' cm')+rail(10,400,W).draw(310,'k of the other rod',num(s.k,0),'','')},
 grips(s,W){return [grip('k',rail(10,400,W).at(s.k),310,'k of the rod',num(s.k,0)+' W/(m·K)')]},
 move(s,id,x,y,W){return {...s,k:clamp(snap(rail(10,400,W).of(x),5),10,400)}},
 says(s){const f=this.facts(s);return `The lengths go with √k: (${num(f.u,1)}/${num(f.c,1)})² × 390 = ${num(f.kk,0)}. So two rulers and some wax measure a conductivity, and you need not even know h.`},
 goals:[{text:'Melt half the length of copper.',done(s){const f=waxLab.facts(s);return Math.abs(f.u/f.c-.5)<.015}},{text:'Melt 80% of the length of copper.',done(s){const f=waxLab.facts(s);return Math.abs(f.u/f.c-.8)<.012}}],
};

const pocketLab={
 title:'A thermometer in a pocket',hint:'Make the pocket longer. Then choose its metal.',height:()=>390,start:{L:30,k:1},demo:u=>({L:snap(mix(15,120,wave(u)),5),k:1}),
 // gas 300 °C, pipe wall 200 °C, tube wall 1 mm, h = 80
 facts:({L,k})=>{const m=Math.sqrt(80/(METAL[k][1]*.001));return {m,mL:m*L/1000,err:100/Math.cosh(m*L/1000)}},
 draw(s,W){const f=this.facts(s),cx=W/2,y0=40,l=s.L*.92,q=v=>1-share(f.m,s.L/1000,v*s.L/1000);let o=free(rect(20,y0,W-40,130,WARM,.18))+line(20,y0,W-20,y0,INK,7)+line(20,y0+130,W-20,y0+130,INK,7);for(let i=0;i<16;i++)o+=tint(cx-9,y0+3+l*i/16,18,l/16+.5,.35+.65*q((i+.5)/16));o+=pathOf([[cx-9,y0],[cx-9,y0+3+l],[cx+9,y0+3+l],[cx+9,y0]],INK,2)+line(cx,y0-14,cx,y0+l-6,INK,2)+dot(cx,y0+l-6,WARM,4);for(const y of [70,105,140])o+=arrow(28,y,72,y,INK,1.8);
  o+=text(24,24,'wall 200 °C','start',BLUE)+text(W-24,24,'gas 300 °C','end',WARM);
  return o+bar(W,220,'The thermometer shows',(300-f.err-150)/150,WARM,num(300-f.err,0)+' °C')+bar(W,264,'Error',f.err/100,f.err>3?INK:BLUE,'−'+num(f.err,1)+' K')+rail(10,130,W).draw(326,'Length of the pocket',num(s.L,0)+' mm','','')+rail(0,3,W).draw(378,'Metal',METAL[s.k][0],'','')},
 grips(s,W){return [grip('L',rail(10,130,W).at(s.L),326,'Length',num(s.L,0)+' mm'),grip('k',rail(0,3,W).at(s.k),378,'Metal',METAL[s.k][0])]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(snap(rail(10,130,W).of(x),5),10,130)}:{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return s.k>1?'A good conductor is wrong here. It takes the heat from the tip to the cold wall.':f.err<3?`m·L = ${num(f.mL,1)}. The tip no longer feels the wall.`:'The pocket is a fin the wrong way round: it cools the tip. A long, thin pocket of stainless steel helps.'},
 goals:[{text:'Get the error below 1 K.',done(s){return pocketLab.facts(s).err<1}},{text:'Get it below 5 K with a pocket of at most 60 mm.',done(s){return s.L<=60&&pocketLab.facts(s).err<5}}],
};

const useLab={
 title:'When does a fin make sense?',hint:'Change h from calm air to boiling water.',height:()=>380,start:{h:1.7,t:1,k:1},demo:u=>({h:snap(mix(1,4.5,wave(u)),.1),t:2,k:1}),
 // effectiveness of a long flat fin: sqrt(2k/(h t))
 facts:({h,t,k})=>({H:10**h,e:Math.sqrt(2*METAL[k][1]/(10**h*t/1000))}),
 draw(s,W){const f=this.facts(s),cy=86,r=2+s.t*1.6,l=130,q=v=>Math.exp(-v*3.2*Math.max(.25,2.2/Math.sqrt(f.e)));let o=tint(20,34,40,104,1)+rect(20,34,40,104,INK,0)+slab(60,Math.min(l,W-100),cy,r,q);const nm=s.h<1.4?'calm air':s.h<2.3?'wind':s.h<3?'oil':s.h<4?'flowing water':'boiling water';o+=text(W-20,44,nm,'end',BLUE)+text(W-20,62,`h = ${num(f.H,0)}`,'end',MUTED);
  for(let i=0;i<Math.round(3+s.h*7);i++){const x=70+((i*.7549+.3)%1)*(W-100),y=36+((i*.5698+.1)%1)*98;if(Math.abs(y-cy)>r+7&&y>70)o+=`<circle cx="${n(x)}" cy="${n(y)}" r="2" fill="${BLUE}" fill-opacity=".5"/>`}
  const S=clamp(Math.log10(f.e)/2,0,1);return o+bar(W,188,'Heat with fin against without',S,f.e<3?WARM:BLUE,num(f.e,1)+' ×')+text(20,226,f.e<1.5?'useless':f.e<5?'hardly worth the work':'worth it','start',f.e<5?WARM:BLUE)+rail(.7,4.5,W).draw(270,'h of the fluid',num(f.H,0),'','')+rail(.2,6,W).draw(320,'Thickness',num(s.t,1)+' mm','','')+rail(0,3,W).draw(368,'Metal',METAL[s.k][0],'','')},
 grips(s,W){return [grip('h',rail(.7,4.5,W).at(s.h),270,'h',num(10**s.h,0)),grip('t',rail(.2,6,W).at(s.t),320,'Thickness',num(s.t,1)+' mm'),grip('k',rail(0,3,W).at(s.k),368,'Metal',METAL[s.k][0])]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(.7,4.5,W).of(x),.1),.7,4.5)}:id==='t'?{...s,t:clamp(snap(rail(.2,6,W).of(x),.2),.2,6)}:{...s,k:clamp(Math.round(rail(0,3,W).of(x)),0,3)}},
 says(s){const f=this.facts(s);return f.e<1.5?'The water takes the heat as fast as the metal can bring it. The fin only stands in the way.':f.e>15?'Air takes heat badly, so the metal path is wide open in comparison. This is the place for fins.':'ε = √(2k/(h·t)). A large h speaks against fins, a thin fin of a good conductor speaks for them.'},
 goals:[{text:'Find a case in which a fin gains nothing (ε below 1.1).',done(s){return useLab.facts(s).e<1.1}},{text:'Get ε above 5 in flowing water with h of 3000 or more.',done(s){const f=useLab.facts(s);return f.H>=3000&&f.e>5}}],
};

const march=once((Fo,k)=>{let T=Array(11).fill(0);T[0]=100;for(let i=0;i<k;i++)T=T.map((v,j)=>j===0?100:j===10?0:v+Fo*(T[j-1]-2*v+T[j+1]));return T});
const stepLab={
 title:'A time step that is too large',hint:'Take more steps. Then make the time step larger.',height:()=>370,start:{f:40,k:5},demo:u=>({f:56,k:Math.round(mix(0,22,wave(u)))}),
 facts({f,k}){const T=march(f/100,k);let j=0;for(let i=1;i<10;i++)if(T[i]>T[i-1]+.01)j++;return {T,bad:Math.max(...T)>100.5||Math.min(...T)<-.5||j>1,time:f*k/100,self:1-2*f/100}},
 draw(s,W){const f=this.facts(s),x0=40,w=W-64,y0=170,h=100,Y=v=>clamp(y0-v/100*h,24,218),X=j=>x0+w*j/10;let o=line(x0,y0,x0+w,y0,INK,1.4)+line(x0,Y(100),x0+w,Y(100),MUTED,1,dash)+text(x0-6,Y(100)+5,'100°','end',WARM)+text(x0-6,y0+5,'0°','end',BLUE);o+=pathOf([[X(0),Y(100)],[X(10),Y(0)]],MUTED,1.4,dash)+pathOf(f.T.map((v,j)=>[X(j),Y(v)]),f.bad?WARM:INK,2.6)+f.T.map((v,j)=>dot(X(j),Y(v),f.bad?WARM:BLUE,4)).join('');
  return o+text(20,244,`own share 1 − 2·Fo = ${num(f.self,2)}`,'start',f.self<0?WARM:BLUE)+text(W-20,244,f.bad?'nonsense!':'fine','end',f.bad?WARM:BLUE)+rail(5,70,W).draw(302,'Time step, as Fo',num(s.f/100,2),'','')+rail(0,40,W).draw(354,'Steps',num(s.k,0),'','')},
 grips(s,W){return [grip('f',rail(5,70,W).at(s.f),302,'Fo',num(s.f/100,2)),grip('k',rail(0,40,W).at(s.k),354,'Steps',num(s.k,0))]},
 move(s,id,x,y,W){return id==='f'?{...s,f:clamp(Math.round(rail(5,70,W).of(x)),5,70)}:{...s,k:clamp(Math.round(rail(0,40,W).of(x)),0,40)}},
 says(s){const f=this.facts(s);return s.f>50?'Fo is above ½. The point counts itself with a negative weight: the hotter it is, the colder it gets. Each step makes the error larger.':s.k>30&&s.f>40?'The values come close to the straight line, the steady state.':'Each new value is a fair mean of the old ones around it. This is stable, but small steps need many rounds.'},
 goals:[{text:'Make the calculation go wrong.',done(s){return stepLab.facts(s).bad}},{text:'Reach a time of Fo·steps = 15 with sound values.',done(s){const f=stepLab.facts(s);return !f.bad&&f.time>=15}}],
};

const bes=(k,x)=>{let t=k?x/2:1,s=t;for(let i=1;i<40;i++){t*=x*x/4/(i*(i+k));s+=t}return s};
const FORM=[['flat sheet',1,x=>Math.tanh(x)/x],['triangle',.5,x=>bes(1,2*x)/(x*bes(0,2*x))],['parabola',1/3,x=>2/(1+Math.sqrt(4*x*x+1))]];
const shapeLab={
 title:'The best shape for little metal',hint:'Change the shape. The foot and the length stay the same.',height:()=>380,start:{f:0,x:1},demo:u=>({f:Math.round(mix(0,2,wave(u))),x:1}),
 facts:({f,x})=>{const e=FORM[f][2](x);return {e,M:FORM[f][1],q:e*x,per:e/FORM[f][1]/FORM[0][2](x)}},
 draw(s,W){const f=this.facts(s),x0=52,w=W-90,cy=88,H=v=>s.f===0?20:s.f===1?20*(1-v):20*(1-v)**2;let o=tint(20,34,32,108,1)+rect(20,34,32,108,INK,0);const q=v=>s.f===0?share(s.x,1,v):s.f===1?bes(0,2*s.x*Math.sqrt(1-v))/bes(0,2*s.x):(1-v)**((Math.sqrt(4*s.x*s.x+1)-1)/2);for(let i=0;i<30;i++){const a=i/30,b=(i+1)/30,P=[[x0+w*a,cy-H(a)],[x0+w*b+.4,cy-H(b)],[x0+w*b+.4,cy+H(b)],[x0+w*a,cy+H(a)]],t=q((a+b)/2);o+=free(area(P,BLUE,.12+.4*(1-t)))+free(area(P,WARM,.65*t))}
  o+=pathOf(range(0,1,30).map(v=>[x0+w*v,cy-H(v)]),INK,1.8)+pathOf(range(0,1,30).map(v=>[x0+w*v,cy+H(v)]),INK,1.8);if(!s.f)o+=line(x0+w,cy-20,x0+w,cy+20,INK,1.8);
  return o+bar(W,186,'Heat',f.q,WARM,num(100*f.q,0)+'%')+bar(W,230,'Metal',f.M,INK,num(100*f.M,0)+'% of the sheet')+bar(W,274,'Heat for each kg',f.per/3,BLUE,num(f.per,2)+' × sheet')+rail(0,2,W).draw(320,'Shape',FORM[s.f][0],'','')+rail(.3,2.5,W).draw(364,'m·L',num(s.x,1),'','')},
 grips(s,W){return [grip('f',rail(0,2,W).at(s.f),320,'Shape',FORM[s.f][0]),grip('x',rail(.3,2.5,W).at(s.x),364,'m·L',num(s.x,1))]},
 move(s,id,x,y,W){return id==='f'?{...s,f:clamp(Math.round(rail(0,2,W).of(x)),0,2)}:{...s,x:clamp(snap(rail(.3,2.5,W).of(x),.1),.3,2.5)}},
 says(s){return s.f===0?'Little heat passes the outer part of a sheet, but the metal there is as thick as at the foot. That is waste.':s.f===1?'The triangle gets thinner as less heat is left. It gives nearly the same heat with half the metal.':'In the parabola with the best length, each cross-section carries the same flux. But its tip is as sharp as a knife, so it is rarely made.'},
 goals:[{text:'Get more than twice the heat for each kg of a sheet.',done(s){return shapeLab.facts(s).per>2}},{text:'With half the metal, get at least 94% of the heat of the sheet.',done(s){return s.f===1&&shapeLab.facts(s).e/FORM[0][2](s.x)>=.94}}],
};

const calmLab={
 title:'A cooler without a fan',hint:'Change the gap between the upright fins.',height:()=>378,start:{g:20,d:40},demo:u=>({g:snap(mix(2,30,wave(u)),.5),d:40}),
 // base 200 mm wide, fins 1.5 mm, 40 mm out, 100 mm high; Elenbaas
 facts({g,d}){const s=g/1000,Ra=9.81/308*d*s**3/(1.7e-5*2.4e-5)*s/.1,Nu=Ra/24*(1-Math.exp(-35/Ra))**.75,h=Nu*.0265/s,N=Math.floor(200/(g+1.5));return {h,N,A:N*2*.04*.1,Q:h*N*2*.04*.1*d}},
 draw(s,W){const f=this.facts(s),x0=26,w=W-52,y=30,H=116,p=w*(s.g+1.5)/200;let o=rect(x0,y,w,H,MUTED,.08);for(let i=0;i<f.N;i++){const x=x0+p*i;o+=free(rect(x,y,Math.max(1.6,w*1.5/200),H,WARM,.85))}
  const v=clamp(f.h/6,0.05,1),e=Math.max(1,Math.ceil(26/p));for(let i=0;i<f.N-1;i+=e)o+=arrow(x0+p*(i+.5)+1,y+H-8,x0+p*(i+.5)+1,y+H-14-v*70,BLUE,2);
  return o+bar(W,194,'Heat',f.Q/75,WARM,num(f.Q,0)+' W')+bar(W,238,'h in the gaps',f.h/7,BLUE,num(f.h,1)+' W/(m²·K)')+text(20,276,`${f.N} fins with ${num(f.A,2)} m²`,'start',MUTED)+rail(2,30,W).draw(314,'Gap',num(s.g,1)+' mm','','')+rail(10,80,W).draw(362,'Fins above the air',num(s.d,0)+' K','','')},
 grips(s,W){return [grip('g',rail(2,30,W).at(s.g),314,'Gap',num(s.g,1)+' mm'),grip('d',rail(10,80,W).at(s.d),362,'Fins above the air',num(s.d,0)+' K')]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(snap(rail(2,30,W).of(x),.5),2,30)}:{...s,d:clamp(snap(rail(10,80,W).of(x),5),10,80)}},
 says(s){const f=this.facts(s);return s.g<5?'In narrow gaps, the warm layers of both fins touch. The air sticks and can hardly rise.':s.g>11?'The air rises freely, but there are too few fins.':'The best gap: the warm layers just meet at the top. For a height of 10 cm, it is about 6 to 8 mm. With a fan, 2 to 3 mm are better.'},
 goals:[{text:'Find the gap with the most heat at 40 K.',done(s){if(s.d!==40)return false;let b=0;for(let g=2;g<=30;g+=.5)b=Math.max(b,calmLab.facts({g,d:40}).Q);return calmLab.facts(s).Q>.98*b}},{text:'Give off 40 W with the fins at most 50 K above the air.',done(s){return s.d<=50&&calmLab.facts(s).Q>=40}}],
};

const balconyLab={
 title:'The balcony is a fin',hint:'Put insulation into the joint. Then change the weather.',height:()=>380,start:{b:0,T:-10},demo:u=>({b:snap(mix(0,120,wave(u)),5),T:-10}),
 // slab 0.2 m, k = 2; outside h = 15 both sides (long fin), inside h = 6 one... both sides; joint k = 0.1 with thickness b mm
 facts:({b,T})=>{const mo=Math.sqrt(2*15/(2*.2)),mi=Math.sqrt(2*6/(2*.2)),Ro=1/(2*.2*mo*Math.tanh(mo*1.5)),Ri=1/(2*.2*mi),Rb=b/1000/(.1*.2),q=(20-T)/(Ro+Ri+Rb);return {q,edge:20-q*Ri,out:T+q*Ro,mi,mo}},
 draw(s,W){const f=this.facts(s),cx=W*.46,y=92,r=11,wi=cx-20-6,wo=W-20-cx-10,j=s.b*.12;let o=free(rect(20,26,wi,132,WARM,.12))+free(rect(cx+8,26,W-28-cx,132,BLUE,.12))+free(rect(cx-6,26,14,132,INK,.45));const th=v=>clamp((v+10)/30,0,1);for(let i=0;i<16;i++)o+=tint(20+wi*i/16,y-r,wi/16+.5,2*r,th(20-(20-f.edge)*Math.exp(-f.mi*1.2*(1-(i+.5)/16))));for(let i=0;i<16;i++)o+=tint(cx+j/2+wo*i/16,y-r,wo/16+.5,2*r,th(s.T+(f.out-s.T)*share(f.mo,1.5,1.5*(i+.5)/16)));
  o+=line(20,y-r,cx+wo+j/2,y-r,INK,1.6)+line(20,y+r,cx+wo+j/2,y+r,INK,1.6);if(j)o+=`<rect x="${n(cx-j/2)}" y="${y-r}" width="${n(j)}" height="${2*r}" fill="var(--paper,#fff)" stroke="${INK}"/>`;for(let i=0;i<3;i++){const x=cx+30+i*(wo-30)/3,l=26*clamp((f.out-s.T)/14,0,1)*Math.exp(-i*.6);if(l>9)o+=arrow(x,y-r-4,x,y-r-4-l,WARM,2.2)+arrow(x,y+r+4,x,y+r+4+l,WARM,2.2)}
  o+=line(W-22,y-r,W-22,y-r-34,INK,2)+text(26,44,'room 20 °C','start',WARM)+text(W-24,44,`${num(s.T,0)} °C`,'end',BLUE);
  return o+bar(W,208,'Loss of each metre',f.q/50,WARM,num(f.q,0)+' W')+bar(W,252,'Floor at the wall',f.edge/20,f.edge<12.6?BLUE:INK,num(f.edge,1)+' °C')+text(20,284,f.edge<12.6?'cold feet, and mould can grow':'no mould','start',f.edge<12.6?BLUE:MUTED)+rail(0,120,W).draw(324,'Insulation in the joint',num(s.b,0)+' mm','','')+rail(-20,10,W).draw(370,'Outside',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('b',rail(0,120,W).at(s.b),324,'Joint',num(s.b,0)+' mm'),grip('T',rail(-20,10,W).at(s.T),370,'Outside',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='b'?{...s,b:clamp(snap(rail(0,120,W).of(x),5),0,120)}:{...s,T:clamp(snap(rail(-20,10,W).of(x),1),-20,10)}},
 says(s){const f=this.facts(s);return s.b?`The joint now holds back most of the heat. Steel bars must still pass it to carry the load, so real joints (here k = 0.1 as a mean) are a compromise.`:'The slab brings heat out of the room, and the balcony spreads it into the wind. It works like a cooling fin on a motorcycle.'},
 goals:[{text:'Cut the loss to a third at −10 °C.',done(s){return s.T===-10&&balconyLab.facts(s).q<balconyLab.facts({b:0,T:-10}).q/3}},{text:'Keep the floor above 17 °C at −15 °C or colder.',done(s){return s.T<=-15&&balconyLab.facts(s).edge>17}}],
};

const fineLab={
 title:'How fine must the grid be?',hint:'Use more cells. Watch the result settle.',height:()=>370,start:{p:1},demo:u=>({p:Math.round(mix(1,6,wave(u)))}),
 // fin with mL = 2, base 1: heat into the base from n cells (first-order slope), exact 2 tanh 2
 one(k){const d=2/k,a=Array(k+1);let r=Array(k+1).fill(0),c=Array(k+1).fill(0);c[1]=1/(2+d*d);r[1]=1/(2+d*d);for(let i=2;i<k;i++){const m=2+d*d-c[i-1];c[i]=1/m;r[i]=r[i-1]/m}if(k===1)return (1-1/(1+d*d/2))/d;const m=1+d*d/2-c[k-1];a[k]=r[k-1]/m;for(let i=k-1;i>0;i--)a[i]=r[i]+c[i]*a[i+1];return (1-a[1])/d},
 facts({p}){const k=2**p,v=fineLab.one(k),w=p>1?fineLab.one(k/2):null,ex=Math.tanh(2);return {k,v,ex,err:100*Math.abs(v/ex-1),two:w===null?null:2*v-w,errTwo:w===null?null:100*Math.abs((2*v-w)/ex-1),work:8**p}},
 draw(s,W){const f=this.facts(s),g=axes(W,186,146,0,7,.4,1.05,[],[],'cells','heat');let o=g.svg+line(g.X(0),g.Y(f.ex),g.X(7),g.Y(f.ex),BLUE,1.6,dash)+text(g.X(0)+8,g.Y(f.ex)-8,'exact','start',BLUE);for(let p=1;p<=7;p++)o+=text(g.X(p),206,num(2**p,0),'middle',MUTED);o+=pathOf(range(1,7,6).map(p=>[g.X(p),g.Y(this.one(2**p))]),MUTED,1.2,dash);for(let p=1;p<=7;p++)if(p<=s.p)o+=dot(g.X(p),g.Y(this.one(2**p)),WARM,4);if(f.two!==null)o+=dot(g.X(s.p),g.Y(clamp(f.two,.4,1.05)),BLUE,4);
  return o+bar(W,266,'Error',f.err/50,WARM,num(f.err,1)+'%')+bar(W,308,'From this and the last grid',(f.errTwo??50)/50,BLUE,f.errTwo===null?'needs two grids':num(f.errTwo,2)+'%')+text(20,344,`work in 2D with time steps: ${f.k**4>=1e6?num(f.k**4/1e6,0)+' million':num(f.k**4,0)}`,'start',MUTED)},
 grips(s,W){const g=axes(W,186,146,0,7,.4,1.05,[],[],'','');return [grip('p',g.X(s.p),g.Y(this.one(2**s.p)),'Cells',num(2**s.p,0))]},
 move(s,id,x,y,W){return {...s,p:clamp(Math.round(axes(W,186,146,0,7,.4,1.05,[],[],'','').ix(x)),1,7)}},
 says(s){const f=this.facts(s);return s.p<2?'With two cells, the computer gives a neat number that is far off. No program warns you.':`Half the cell size gives half the error here (the slope at the base is a simple difference). So you can guess the end: 2 × new − old = ${num(f.two,3)} (blue). The exact value is ${num(f.ex,3)}.`},
 goals:[{text:'Get the plain error below 2%.',done(s){return fineLab.facts(s).err<2}},{text:'Find the coarsest grid that gives 1% with the help of the last grid.',done(s){const f=fineLab.facts(s);return s.p>1&&f.errTwo<1&&!(s.p>2&&fineLab.facts({p:s.p-1}).errTwo<1)}}],
};

export const finLabs={'fin-rod':rodLab,'fin-long':longLab,'fin-side':sideLab,'fin-mass':massLab,'fin-grid':gridLab,'fin-corner':cornerLab,'fin-ends':endLab,'fin-wax':waxLab,'fin-pocket':pocketLab,'fin-use':useLab,'fin-step':stepLab,'fin-shape':shapeLab,'fin-calm':calmLab,'fin-balcony':balconyLab,'fin-fine':fineLab};
