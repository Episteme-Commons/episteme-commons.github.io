// Figures to play with for the three ways of heat: atoms, walls, chains, windows, dew, radiation, sensors, sun, foils, cost and a fuel rod.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),SB=5.67e-8;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
// Colour of a warm body: from BLUE (0) to WARM (1), as two layers.
export const tint=(x,y,w,h,q)=>free(rect(x,y,w,h,BLUE,.12+.4*(1-clamp(q,0,1))))+free(rect(x,y,w,h,WARM,.65*clamp(q,0,1)));
// Chain of temperatures for a flux through resistances: [T0, T1, …].
export const steps=(Ti,To,R)=>{const q=(Ti-To)/R.reduce((a,b)=>a+b,0);let T=Ti;return {q,T:[Ti,...R.map(r=>T-=q*r)]}};
// Wall in a box: layers {L,c,o,name}, temperatures at the faces, air on both sides.
export function wallPic(W,y0,h,layers,Ti,Tf,To,lo,hi,x0=58,x1=W-44){
 const S=layers.reduce((a,l)=>a+l.L,0),X=[x0];for(const l of layers)X.push(X.at(-1)+l.L/S*(x1-x0));const Y=T=>y0+h-(T-lo)/(hi-lo)*h;let o='';
 layers.forEach((l,i)=>{o+=rect(X[i],y0,X[i+1]-X[i],h,l.c,l.o);if(l.name)o+=text((X[i]+X[i+1])/2,y0+h+16,l.name,'middle',MUTED)});
 o+=pathOf(range(0,1,10).map(q=>[x0-34*(1-q),Y(Tf[0]+(Ti-Tf[0])*(1-q)**2.5)]),WARM,3)+pathOf(Tf.map((T,i)=>[X[i],Y(T)]),WARM,3)+pathOf(range(0,1,10).map(q=>[x1+32*q,Y(Tf.at(-1)+(To-Tf.at(-1))*(1-(1-q)**2.5))]),WARM,3);
 for(let i=0;i<Tf.length;i++)o+=dot(X[i],Y(Tf[i]),WARM,3);return {o,X,Y};
}

const MATS=[['copper',400,117],['steel',45,38],['glass',.8,3.9],['water',.6,4.1],['wood',.15,1],['glass wool',.04,.1],['resting air',.025,.08]];
const threeLab={
 title:'Three ways out of a hot plate',hint:'Heat the plate. Then switch on the wind.',height:()=>390,start:{T:60,v:0},demo:u=>({T:snap(mix(30,400,wave(u)),5),v:0}),
 // 1 m² plate in a room of 20 °C, 50 mm of insulation (k = 0.05) below, emissivity 0.9
 facts:({T,v})=>{const c=.05/.05*(T-20),h=v?5+4*v:1.6*(T-20)**.33,a=h*(T-20),r=.9*SB*((T+273.15)**4-293.15**4);return {c,h,a,r,all:c+a+r}},
 draw(s,W){const f=this.facts(s),x0=W*.2,x1=W*.8,y=118,m=Math.max(f.a,f.r,f.c,300);let o=tint(x0,y-10,x1-x0,20,(s.T-20)/380)+line(x0,y-10,x1,y-10,INK,2)+line(x0,y+10,x1,y+10,INK,2)+free(rect(x0,y+10,x1-x0,26,MUTED,.25))+text((x0+x1)/2,y+28,'insulation','middle',MUTED);
  for(let i=0;i<4;i++){const x=x0+14+i*(x1-x0-28)/7,l=14+46*f.a/m,b=s.v*2.4;o+=pathOf(range(0,1,14).map(q=>[x+b*q*q*1.4+(s.v?0:4*Math.sin(q*9)),y-14-l*q*(s.v?.8:1)]),BLUE,2.4)}
  for(let i=0;i<4;i++){const x=(x0+x1)/2+16+i*(x1-x0-40)/7,l=14+46*f.r/m;o+=pathOf(range(0,1,24).map(q=>[x+3*Math.sin(q*l*.9),y-14-l*q]),WARM,1.8)}
  for(let i=0;i<3;i++){const x=x0+(i+.5)*(x1-x0)/3;o+=arrow(x,y+38,x,y+44+14*f.c/m,INK,2)}
  o+=text(20,30,`plate ${num(s.T,0)} °C`,'start',WARM)+text(W-20,30,'air and room 20 °C','end',MUTED);if(s.v)o+=arrow(14,y-34,14+s.v*2.4,y-34,BLUE,3);
  return o+bar(W,204,'Air carries off',f.a/f.all,BLUE,num(f.a,0)+' W')+bar(W,248,'Radiation',f.r/f.all,WARM,num(f.r,0)+' W')+bar(W,292,'Through the insulation',f.c/f.all,INK,num(f.c,0)+' W')+rail(20,500,W).draw(336,'Plate',num(s.T,0)+' °C','','')+rail(0,10,W).draw(378,'Wind',num(s.v,0)+' m/s','','')},
 grips(s,W){return [grip('T',rail(20,500,W).at(s.T),336,'Plate',num(s.T,0)+' °C'),grip('v',rail(0,10,W).at(s.v),378,'Wind',num(s.v,0)+' m/s')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(rail(20,500,W).of(x),5),25,500)}:{...s,v:clamp(snap(rail(0,10,W).of(x),1),0,10)}},
 says(s){const f=this.facts(s);return f.r>f.a?`Radiation takes the most: it grows with T⁴. ${s.T>300?'In a hot furnace, it is nearly alone.':'In calm air, it wins even at low temperatures.'}`:`The air takes the most. ${s.v?'Wind brings new cold air to the plate all the time.':'Warm air rises and makes its own small wind.'} The loss grows about in step with the difference in temperature.`},
 goals:[{text:'Let the air carry off more than twice what radiation does.',done(s){const f=threeLab.facts(s);return f.a>2*f.r}},{text:'Let radiation beat a wind of at least 5 m/s.',done(s){const f=threeLab.facts(s);return s.v>=5&&f.r>f.a}}],
};

const wallLab={
 title:'Heat through one wall',hint:'Choose the material. Then drag the thickness.',height:()=>380,start:{m:2,L:100},demo:u=>({m:2,L:snap(mix(20,300,wave(u)),5)}),
 // faces at 40 °C and 20 °C, 1 m²
 facts:({m,L})=>({k:MATS[m][1],q:MATS[m][1]*20/(L/1000),R:L/1000/MATS[m][1]}),
 draw(s,W){const f=this.facts(s),x0=W*.16,w=(W*.68)*s.L/300,y=44,h=110;let o='';for(let i=0;i<10;i++)o+=tint(x0+w*i/10,y,w/10+.5,h,1-(i+.5)/10);o+=rect(x0,y,w,h,INK,0)+pathOf([[x0,y+16],[x0+w,y+h-16]],INK,3)+text(x0-8,y+20,'40 °C','end',WARM)+text(x0+w+8,y+h-10,'20 °C','start',BLUE);
  const k=clamp((Math.log10(f.q)+1)/6.3,0,1);o+=arrow(x0+w/2-20-20*k,y+h/2,x0+w/2+20+20*k,y+h/2,INK,2+7*k);
  return o+bar(W,204,'Heat through each m²',k,WARM,(f.q>=10000?num(f.q/1000,0)+' kW':f.q>=1000?num(f.q/1000,1)+' kW':num(f.q,f.q<100?1:0)+' W'))+text(20,240,`k = ${num(f.k,f.k<1?3:0)} W/(m·K)`,'start',MUTED)+text(W-20,240,'bar: 10 × per step','end',MUTED)+rail(0,6,W).draw(300,'Material',MATS[s.m][0],'','')+rail(10,300,W).draw(352,'Thickness',num(s.L,0)+' mm','','')},
 grips(s,W){return [grip('m',rail(0,6,W).at(s.m),300,'Material',MATS[s.m][0]),grip('L',rail(10,300,W).at(s.L),352,'Thickness',num(s.L,0)+' mm')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(Math.round(rail(0,6,W).of(x)),0,6)}:{...s,L:clamp(snap(rail(10,300,W).of(x),5),10,300)}},
 says(s){const f=this.facts(s);return `Q̇/A = k·ΔT/L = ${num(f.k,f.k<1?3:0)} × 20/${num(s.L/1000,3)}. ${s.m<2?'In a metal, free electrons carry the heat. So it passes very easily.':s.m>4?'Calm gas carries heat badly. Wool only holds the air still.':'Here only the shaking of the atoms carries the heat.'} Twice the thickness gives half the heat.`},
 goals:[{text:'Let less than 5 W pass through each m².',done(s){return wallLab.facts(s).q<5}},{text:'Let wood hold back the heat as well as 300 mm of glass, or better.',done(s){return s.m===4&&wallLab.facts(s).R>=.375}}],
};

const chainLab={
 title:'Which resistance rules?',hint:'Change the three resistances. Watch the heat.',height:()=>400,start:{a:.5,b:.1,c:2},demo:u=>({a:.5,b:.1,c:snap(mix(2,.1,wave(u)),.1)}),
 // 30 K over three resistances in K/W
 facts:({a,b,c})=>({R:a+b+c,q:30/(a+b+c),max:Math.max(a,b,c)/(a+b+c),d:[a,b,c].map(r=>30*r/(a+b+c))}),
 draw(s,W){const f=this.facts(s),x0=26,x1=W-26,y=132,top=30,w=x1-x0,R=[s.a,s.b,s.c];let o=line(x0,y,x1,y,INK,2),x=x0,T=30;const Y=t=>top+(30-t)*2.3,p=[[x0,Y(30)]];
  R.forEach((r,i)=>{const L=w*r/f.R,k=Math.max(2,Math.round(L/9)),c=[BLUE,INK,WARM][i],z=range(0,1,k*2).map((q,j)=>[x+L*q,y+(j===0||j===2*k?0:(j%2?-8:8))]);o+=line(x,y,x+L,y,'var(--paper,#fff)',4)+pathOf(z,c,2.4)+text(x+L/2,y+28,'abc'[i],'middle',c);x+=L;T-=f.d[i];p.push([x,Y(T)]);o+=line(x,Y(T),x,y,MUTED,1,dash)});
  o+=pathOf(p,INK,3)+dot(x0,Y(30),WARM)+dot(x1,Y(0),BLUE)+text(x0+10,Y(30)-2,'30 °C','start',WARM)+text(x1-10,Y(0)+16,'0 °C','end',BLUE);
  return o+bar(W,198,'Heat',f.q/60,WARM,num(f.q,1)+' W')+R.map((r,i)=>rail(.1,3,W).draw(258+i*50,`Resistance ${'abc'[i]}`,num(r,1)+' K/W','','')).join('')},
 grips(s,W){return ['a','b','c'].map((k,i)=>grip(k,rail(.1,3,W).at(s[k]),258+i*50,'Resistance '+k,num(s[k],1)+' K/W'))},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(.1,3,W).of(x),.1),.1,3)}},
 says(s){const f=this.facts(s),i=f.d.indexOf(Math.max(...f.d));return f.max>.6?`Resistance ${'abc'[i]} takes ${num(f.d[i],0)} of the 30 K. It rules: to improve the others changes little.`:'No resistance rules alone. Each takes a drop that fits its size, as the same heat passes them all.'},
 goals:[{text:'Let more than 15 W pass.',done(s){return chainLab.facts(s).q>15}},{text:'Let each resistance take exactly 10 K.',done(s){return chainLab.facts(s).d.every(d=>Math.abs(d-10)<.01)&&s.a>=.3}}],
};

const TOUCH=[['steel',14.1],['stone',2.2],['water',1.6],['wood',.4],['cork',.12]];
const touchLab={
 title:'Why does metal feel cold?',hint:'Choose the thing you touch. Then change its temperature.',height:()=>370,start:{m:3,T:20},demo:u=>({m:Math.round(mix(4,0,wave(u))),T:5}),
 // contact of two thick bodies: weight √(kρc), skin 1.3 (in kJ/(m²·K·√s)), skin at 34 °C
 facts:({m,T})=>{const e=TOUCH[m][1],s=1.3;return {t:(e*T+s*34)/(e+s)}},
 draw(s,W){const f=this.facts(s),x=W/2,y0=30,h=130,Y=T=>y0+h-T/80*h,b=clamp(Math.sqrt(TOUCH[s.m][1]/14.1)*W*.36,24,W*.36);let o=free(rect(20,y0,x-20,h,WARM,.14))+free(rect(x,y0,x-20,h,MUTED,.2))+line(x,y0,x,y0+h,INK,2)+text(28,y0+h-10,'skin','start',MUTED)+text(W-28,y0+h-10,TOUCH[s.m][0],'end',MUTED);
  o+=pathOf(range(0,1,20).map(q=>[x-q*(x-20),Y(34+(f.t-34)*Math.exp(-q*5))]),WARM,3)+pathOf(range(0,1,20).map(q=>[x+q*(x-20),Y(s.T+(f.t-s.T)*Math.exp(-q*(x-20)/b*3))]),BLUE,3)+dot(x,Y(f.t),INK,5)+text(x+10,Y(f.t)+(f.t>s.T?-10:20),num(f.t,0)+' °C','start',INK);
  const c=(f.t-34)/20;return o+bar(W,204,c<-.05?'It feels cold':c>.05?'It feels warm':'You feel nothing',Math.abs(c),c<0?BLUE:WARM,(f.t>34?'+':'')+num(f.t-34,1)+' K')+text(20,240,f.t>45?'burns the skin':f.t<0?'freezes the skin':'','start',WARM)+rail(0,4,W).draw(292,'You touch',TOUCH[s.m][0],'','')+rail(0,80,W).draw(344,'Its temperature',num(s.T,0)+' °C','','')},
 grips(s,W){return [grip('m',rail(0,4,W).at(s.m),292,'Thing',TOUCH[s.m][0]),grip('T',rail(0,80,W).at(s.T),344,'Its temperature',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(Math.round(rail(0,4,W).of(x)),0,4)}:{...s,T:clamp(snap(rail(0,80,W).of(x),1),0,80)}},
 says(s){const f=this.facts(s);return Math.abs(s.T-34)<2?'Now all things feel alike. No heat flows, so your hand can not tell steel from cork.':s.m===0?'Steel brings heat fast from its inside to the skin, or away from it. So your skin takes almost the temperature of the steel.':s.m>2?'Only a thin layer of this thing changes its temperature. The skin soon keeps its own.':'Your hand does not feel the temperature of a thing. It feels how fast heat leaves or enters the skin.'},
 goals:[{text:'Find the temperature at which all things feel alike.',done:s=>Math.abs(s.T-34)<=1},{text:'Touch something of at least 75 °C without a burn (below 45 °C at the skin).',done(s){return s.T>=75&&touchLab.facts(s).t<45}}],
};

const paneLab={
 title:'Two panes and a gap',hint:'Pull the panes apart. Then choose the gas and the coat.',height:()=>420,start:{g:0,z:0},demo:u=>({g:snap(mix(0,40,wave(u)),1),z:0}),
 // 20 °C inside, 0 °C outside, h 8 and 25, two panes of 4 mm, 1 m high; gap: rest or slow circles, plus radiation
 facts({g,z}){const k=[.025,.017,.017][z],e=z===2?.04:.84,hr=e/(z===2?1:2-e)*4*SB*283**3,nu=Math.max(1,.38*(g/10)**.75*[1,1.15,1.15][z]),hg=g?nu*k/(g/1000)+hr:1e9,s=steps(20,0,[1/8,.004,g?1/hg:0,.004,1/25]);return {...s,U:s.q/20,nu,ts:s.T[1]}},
 draw(s,W){const f=this.facts(s),w=16,g=s.g*(W-140)/40*.8,x0=W/2-w-g/2,y=34,h=130,Y=T=>y+h-T/20*h*.9-6,X=[x0,x0+w,x0+w+g,x0+2*w+g];let o=rect(X[0],y,w,h,BLUE,.25)+rect(X[2],y,w,h,BLUE,.25);if(g>2)o+=free(rect(X[1],y,g,h,WARM,.08));
  if(f.nu>1.02&&g>14)for(const i of [0,1,2])o+=pathOf(range(0,1,30).map(q=>[(X[1]+X[2])/2+g*.28*Math.cos(q*6.28),y+24+i*42+15*Math.sin(q*6.28)]),MUTED,1.5,dash);
  if(s.z===2&&g>2)o+=line(X[1]+1.5,y,X[1]+1.5,y+h,WARM,3);
  o+=pathOf([[20,Y(20)],[x0-26,Y(20)],[X[0],Y(f.T[1])],[X[1],Y(f.T[2])],[X[2],Y(f.T[3])],[X[3],Y(f.T[4])],[X[3]+20,Y(0)],[W-20,Y(0)]],WARM,3)+text(20,24,'20 °C','start',WARM)+text(W-20,Y(0)-10,'0 °C','end',BLUE);
  return o+bar(W,206,'Heat loss U',f.U/6,WARM,num(f.U,2)+' W/(m²·K)')+bar(W,252,'Glass inside',f.ts/20,f.ts<9.3?BLUE:INK,num(f.ts,1)+' °C')+text(20,290,f.ts<9.3?'wet at 50% humidity':'stays dry at 50% humidity','start',f.ts<9.3?BLUE:MUTED)+rail(0,40,W).draw(340,'Gap',num(s.g,0)+' mm','','')+rail(0,2,W).draw(392,'In the gap',['air','argon','argon, coated glass'][s.z],'','')},
 grips(s,W){return [grip('g',rail(0,40,W).at(s.g),340,'Gap',num(s.g,0)+' mm'),grip('z',rail(0,2,W).at(s.z),392,'Gas',['air','argon','argon and coat'][s.z])]},
 move(s,id,x,y,W){return id==='g'?{...s,g:clamp(snap(rail(0,40,W).of(x),1),0,40)}:{...s,z:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){const f=this.facts(s);return s.g===0?'Glass on glass: only the thin air films inside and outside hold back the heat.':f.nu>1.02?'The gas moves in circles now and carries heat across. More width brings nothing.':s.z===2?'The thin metal coat hardly sends out radiation. This was more than half of the heat in the gap.':'The gas rests, and each millimetre helps. But radiation crosses the gap freely.'},
 goals:[{text:'Keep the glass dry at 50% humidity.',done(s){return paneLab.facts(s).ts>=9.3}},{text:'Get U below 1.2 W/(m²·K).',done(s){return paneLab.facts(s).U<1.2}}],
};

const wool=(s,W)=>[{L:200,c:WARM,o:.3,name:'brick'},{L:Math.max(s.w,.01),c:BLUE,o:.14,name:s.w>=60?'wool':''}];
const houseLab={
 title:'How warm is the inner wall?',hint:'Add wool. Then change the weather.',height:()=>400,start:{w:0,To:-10},demo:u=>({w:snap(mix(0,200,wave(u)),5),To:-10}),
 facts:({w,To})=>{const s=steps(20,To,[1/8,.2/.8,w/40,1/25]);return {...s,U:s.q/(20-To||1),ts:s.T[1],oil:s.q*24*180/1000/10*.6}},
 draw(s,W){const f=this.facts(s),p=wallPic(W,40,130,wool(s,W),20,[f.T[1],f.T[2],f.T[3]],s.To,-20,24);let o=p.o+text(16,28,'20 °C inside','start',WARM)+text(W-12,28,num(s.To,0)+' °C','end',BLUE);
  return o+bar(W,220,'Loss of each m²',f.q/75,WARM,num(f.q,0)+' W')+bar(W,266,'Inner surface',f.ts/20,f.ts<17?BLUE:INK,num(f.ts,1)+' °C')+rail(0,300,W).draw(322,'Wool',num(s.w,0)+' mm','','')+rail(-20,15,W).draw(374,'Air outside',num(s.To,0)+' °C','','')},
 grips(s,W){return [grip('w',rail(0,300,W).at(s.w),322,'Wool',num(s.w,0)+' mm'),grip('To',rail(-20,15,W).at(s.To),374,'Outside',num(s.To,0)+' °C')]},
 move(s,id,x,y,W){return id==='w'?{...s,w:clamp(snap(rail(0,300,W).of(x),5),0,300)}:{...s,To:clamp(snap(rail(-20,15,W).of(x),1),-20,15)}},
 says(s){const f=this.facts(s);return s.w===0?'The line falls gently in the brick: it holds back little. The room feels cold, as your body radiates to a cold wall.':`Almost all of the drop is now in the wool: ${num(f.q*s.w/40,0)} K. U = ${num(f.U,2)} W/(m²·K). ${s.w>150?'More wool still helps, but each new centimetre saves less.':'The first centimetres save the most.'}`},
 goals:[{text:'Get the inner surface to at least 19 °C at −10 °C or colder.',done(s){return s.To<=-10&&houseLab.facts(s).ts>=19}},{text:'Get U below 0.15 W/(m²·K).',done(s){return houseLab.facts(s).U<.15}}],
};

const sideLab={
 title:'A window in a good wall',hint:'Change the size of the window. Then make the wall better.',height:()=>400,start:{a:20,u:.5},demo:u=>({a:snap(mix(5,70,wave(u)),5),u:.5}),
 // 20 m² front, 25 K, window U = 1.3
 facts:({a,u})=>{const F=20*a/100,q1=1.3*F*25,q2=u*(20-F)*25;return {q1,q2,q:q1+q2,U:(q1+q2)/500,part:q1/(q1+q2)}},
 draw(s,W){const f=this.facts(s),x0=30,y0=26,w=W-60,h=120,k=Math.sqrt(s.a/100),ww=w*k,hh=h*k,x=x0+(w-ww)/2,y=y0+(h-hh)/2;let o=rect(x0,y0,w,h,WARM,.08+.35*s.u/1.5)+`<rect x="${n(x)}" y="${n(y)}" width="${n(ww)}" height="${n(hh)}" fill="var(--paper,#fff)"/>`+rect(x,y,ww,hh,BLUE,.35)+line(x+ww/2,y,x+ww/2,y+hh,INK,2);
  return o+bar(W,194,'Through the window',f.q1/600,BLUE,num(f.q1,0)+' W')+bar(W,238,'Through the wall',f.q2/600,WARM,num(f.q2,0)+' W')+bar(W,282,'Mean U of the front',f.U/1.5,INK,num(f.U,2)+' W/(m²·K)')+rail(0,100,W).draw(334,'Window',num(s.a,0)+'% of the front','','')+rail(.1,1.5,W).draw(382,'U of the wall',num(s.u,1),'','')},
 grips(s,W){return [grip('a',rail(0,100,W).at(s.a),334,'Window',num(s.a,0)+'%'),grip('u',rail(.1,1.5,W).at(s.u),382,'U of the wall',num(s.u,1))]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,100,W).of(x),5),5,80)}:{...s,u:clamp(snap(rail(.1,1.5,W).of(x),.1),.1,1.5)}},
 says(s){const f=this.facts(s);return `Side by side, the heat flows add: U·A of the window and U·A of the wall. ${f.part>.6?`The window takes ${num(100*f.part,0)}% of the loss. Now a better wall helps little.`:'Here the wall is still worth the money.'} (The sun that comes in is left out.)`},
 goals:[{text:'Keep the whole loss below 150 W.',done(s){return sideLab.facts(s).q<150}},{text:'Let a window of at most 20% take more than half of the loss.',done(s){return s.a<=20&&sideLab.facts(s).part>.5}}],
};

const dewLab={
 title:'Insulate inside or outside?',hint:'Slide the wool through the wall. Then change the humidity.',height:()=>400,start:{p:0,f:50},demo:u=>({p:snap(mix(0,1,wave(u)),.1),f:50}),
 // brick 240 mm (0.8), wool 80 mm (0.04); 20 °C in, -8 °C out; p = share of brick that is inside of the wool
 facts({p,f}){const L=[240*p,80,240*(1-p)],s=steps(20,-8,[1/8,L[0]/800,2,L[2]/800,1/25]),a=Math.log(f/100)+17.62*20/263.12,Td=243.12*a/(17.62-a),T=s.T.slice(1,5);let x=null,X=0;for(let i=0;i<3&&x===null;i++){if(T[i]<=Td)x=X;else if(T[i+1]<Td&&L[i])x=X+L[i]*(T[i]-Td)/(T[i]-T[i+1]);X+=L[i]}
  // coldest brick on the warm side of the wall
  return {...s,L,Td,x,cold:p<1?T[2]:T[1],wet:x!==null&&x<=L[0]+.1?2:x!==null&&x<L[0]+80?1:0}},
 draw(s,W){const f=this.facts(s),la=[{L:f.L[0],c:WARM,o:.3},{L:80,c:BLUE,o:.14},{L:f.L[2],c:WARM,o:.3}],q=wallPic(W,44,130,la,20,f.T.slice(1,5),-8,-12,24),sc=(q.X[3]-q.X[0])/320;let o=q.o+line(24,q.Y(f.Td),W-12,q.Y(f.Td),BLUE,1.4,dash)+text(W/2+22,30,`dew point ${num(f.Td,1)} °C`,'middle',BLUE);
  if(f.x!==null){const x=q.X[0]+f.x*sc;for(const y of [70,96,122,148])o+=dot(x,y,BLUE,3.6)}
  return o+text(16,30,'room, 20 °C','start',WARM)+text(W-12,30,'−8 °C','end',BLUE)+bar(W,222,'Coldest brick face at the wool',(f.cold+8)/28,f.cold<0?BLUE:INK,num(f.cold,1)+' °C')+text(20,264,`drops can form ${f.x===null?'nowhere':f.wet===2?'at the inner brick':'in the wool'}`,'start',BLUE)+rail(0,1,W).draw(318,'Brick inside of the wool',num(100*s.p,0)+'%','','')+rail(20,90,W).draw(372,'Humidity of the room',num(s.f,0)+'%','','')},
 grips(s,W){return [grip('p',rail(0,1,W).at(s.p),318,'Place of the wool',num(100*s.p,0)+'% of the brick inside'),grip('f',rail(20,90,W).at(s.f),372,'Humidity',num(s.f,0)+'%')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(0,1,W).of(x),.1),0,1)}:{...s,f:clamp(snap(rail(20,90,W).of(x),5),20,90)}},
 says(s){const f=this.facts(s);return s.p<.3?'With the wool inside, the brick is cold and freezes in winter. Vapour that gets through the wool turns to water at the brick. A tight foil on the warm side must stop it.':s.p>.8?'With the wool outside, all the brick stays warm and dry. It also stores heat for the evening. U is the same as before!':'U does not depend on the order of the layers. But the temperature inside the wall does.'},
 goals:[{text:'Keep all of the brick above 15 °C.',done(s){return s.p===1&&dewLab.facts(s).T[2]>15}},{text:'Let the drops form already in the inner brick or on it.',done(s){return dewLab.facts(s).wet===2}}],
};

const hrLab={
 title:'Radiation against air',hint:'Drag the point. Then change the surface.',height:()=>390,start:{T:50,e:.9},demo:u=>({T:snap(mix(30,600,wave(u)),10),e:.9}),
 // calm air h = 1.4 ΔT^(1/3) + 1; room 20 °C
 facts:({T,e})=>{const K=T+273.15,hr=e*SB*(K*K+293.15**2)*(K+293.15),hc=1.4*Math.max(T-20,0)**(1/3)+1;return {hr,hc,part:hr/(hr+hc),q:(hr+hc)*(T-20)}},
 draw(s,W){const f=this.facts(s),g=axes(W,206,166,0,800,0,80,[200,400,600,800],[20,40,60,80],'°C','h in W/(m²·K)'),P=k=>range(25,800,40).map(T=>[g.X(T),g.Y(hrLab.facts({T,e:s.e})[k])]).filter(p=>p[1]>40);
  return g.svg+pathOf(P('hr'),WARM,3)+pathOf(P('hc'),BLUE,3)+text(g.X(700),g.Y(17),'air','middle',BLUE)+text(g.X(120),g.Y(52),'radiation','start',WARM)+line(g.X(s.T),g.Y(0),g.X(s.T),40,MUTED,1,dash)+dot(g.X(s.T),g.Y(f.hc),BLUE,4)+bar(W,284,'Part of the radiation',f.part,WARM,num(100*f.part,0)+'%')+text(20,316,`h together ${num(f.hr+f.hc,1)}`,'start',MUTED)+text(W-20,316,`${num(f.q/1000,2)} kW/m²`,'end',MUTED)+rail(0,1,W).draw(366,'Emissivity of the surface',num(s.e,2),'','')},
 grips(s,W){const g=axes(W,206,166,0,800,0,80,[],[],'','');return [grip('T',g.X(s.T),g.Y(clamp(this.facts(s).hr,0,78)),'Surface',num(s.T,0)+' °C'),grip('e',rail(0,1,W).at(s.e),366,'Emissivity',num(s.e,2))]},
 move(s,id,x,y,W){const g=axes(W,206,166,0,800,0,80,[],[],'','');return id==='T'?{...s,T:clamp(snap((x-g.X(0))/(g.X(800)-g.X(0))*800,10),30,790)}:{...s,e:clamp(snap(rail(0,1,W).of(x),.05),.05,1)}},
 says(s){const f=this.facts(s);return s.e<.2?'A shiny surface sends out little. So shiny steel pipes lose less, and shiny foil is a good last layer.':s.T<150?'Near room temperature, both ways are about equally strong. Whoever forgets radiation makes an error of a factor of two.':'h of the radiation grows with about 4·T³. In a hot furnace, the air hardly counts.'},
 goals:[{text:'Let radiation take more than 80% of the heat.',done(s){return hrLab.facts(s).part>.8}},{text:'Push it below 20% at 200 °C or more.',done(s){return s.T>=200&&hrLab.facts(s).part<.2}}],
};

const senseLab={
 title:'The thermometer that lies',hint:'Make the gas faster. Then put a shield around the sensor.',height:()=>390,start:{h:40,s:0},demo:u=>({h:snap(mix(20,300,wave(u)),10),s:0}),
 // gas 400 °C, wall 200 °C, sensor e = 0.8; each thin shield also sits in the gas
 facts({h,s}){const G=673.15,E=[.8,.35,.35];let Tw=473.15;const bal=(Tw,e,H)=>{let a=Tw,b=G;for(let i=0;i<50;i++){const m=(a+b)/2;H*(G-m)>e*SB*(m**4-Tw**4)?a=m:b=m}return a};for(let i=0;i<s;i++)Tw=bal(Tw,E[1],2*h);const T=bal(Tw,s?.5:.8,h);return {T:T-273.15,err:G-T,sh:Tw-273.15}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=94;let o=tint(20,34,W-40,120,.55)+line(20,34,W-20,34,INK,6)+line(20,154,W-20,154,INK,6)+text(26,26,'wall 200 °C','start',BLUE)+text(W-24,26,'gas 400 °C','end',WARM);
  for(const y of [58,76,112,130])o+=arrow(30,y,40+s.h*.13,y,INK,1.8);for(let i=1;i<=s.s;i++)o+=line(cx-34-4*i,cy-12-10*i,cx+34+4*i,cy-12-10*i,INK,3)+line(cx-34-4*i,cy+12+10*i,cx+34+4*i,cy+12+10*i,INK,3);
  o+=line(cx,34,cx,cy,INK,4)+dot(cx,cy,WARM,8);if(!s.s)for(const [a,b] of [[-34,-46],[34,-46],[-34,46],[34,46]])o+=pathOf(range(0,1,24).map(q=>[cx+a*(.3+.7*q)+2.5*Math.sin(q*22),cy+b*(.3+.7*q)]),WARM,1.6);
  return o+bar(W,206,'The sensor shows',f.T/400,WARM,num(f.T,0)+' °C')+bar(W,252,'Error',f.err/120,f.err>10?WARM:BLUE,'−'+num(f.err,0)+' K')+rail(10,400,W).draw(312,'h of the gas, more with speed',num(s.h,0),'','')+rail(0,2,W).draw(366,'Shields',num(s.s,0),'','')},
 grips(s,W){return [grip('h',rail(10,400,W).at(s.h),312,'h of the gas',num(s.h,0)+' W/(m²·K)'),grip('s',rail(0,2,W).at(s.s),366,'Shields',num(s.s,0))]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap(rail(10,400,W).of(x),10),10,400)}:{...s,s:clamp(Math.round(rail(0,2,W).of(x)),0,2)}},
 says(s){const f=this.facts(s);return s.s?`The sensor now sees a shield of ${num(f.sh,0)} °C and not the cold wall. So it loses less by radiation.`:'The gas heats the sensor, and the sensor radiates to the cold wall. It shows a value between both. It is not broken: it shows its own temperature.'},
 goals:[{text:'Get the error below 10 K.',done(s){return senseLab.facts(s).err<10}},{text:'Do it with h of 80 or less.',done(s){return s.h<=80&&senseLab.facts(s).err<10}}],
};

const sunLab={
 title:'A roof in the sun',hint:'Choose the colour. Then let the wind blow.',height:()=>390,start:{a:.9,v:1},demo:u=>({a:snap(mix(.1,.95,wave(u)),.05),v:1}),
 // sun 800 W/m², air 25 °C; h with radiation = 9 + 4 v; roof below R = 0.5 m²K/W to 25 °C
 facts:({a,v})=>{const h=9+4*v,T=25+800*a/(h+2);return {h,T,up:h*(T-25),down:2*(T-25),abs:800*a}},
 draw(s,W){const f=this.facts(s),y=128,x0=20,x1=W-20;let o=dot(W-44,42,WARM,14);for(let i=0;i<4;i++){const x=W*.3+i*W*.13;o+=arrow(x+26,56,x,y-8,WARM,2.4)}
  for(let i=0;i<4;i++){const x=W*.3+i*W*.13,l=(1-s.a)*46;if(l>5)o+=arrow(x,y-6,x-l*.5,y-6-l,INK,1.5)}
  o+=tint(x0,y,x1-x0,22,(f.T-25)/60)+free(rect(x0,y,x1-x0,22,INK,.5*s.a))+line(x0,y,x1,y,INK,2)+line(x0,y+22,x1,y+22,INK,2);if(s.v)o+=arrow(x0,y-22,x0+10+s.v*5,y-22,BLUE,3);
  o+=text(x0,30,`roof ${num(f.T,0)} °C`,'start',WARM)+text(x0,50,'air 25 °C','start',MUTED);
  return o+bar(W,198,'Sun taken up',f.abs/800,WARM,num(f.abs,0)+' W/m²')+bar(W,242,'Back to air and sky',f.up/800,BLUE,num(f.up,0)+' W/m²')+bar(W,286,'Into the house',f.down/120,INK,num(f.down,0)+' W/m²')+rail(0,1,W).draw(334,'Share of sun taken up',num(s.a,2),'','')+rail(0,10,W).draw(380,'Wind',num(s.v,0)+' m/s','','')},
 grips(s,W){return [grip('a',rail(0,1,W).at(s.a),334,'Colour',num(s.a,2)),grip('v',rail(0,10,W).at(s.v),380,'Wind',num(s.v,0)+' m/s')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,1,W).of(x),.05),.1,.95)}:{...s,v:clamp(snap(rail(0,10,W).of(x),1),0,10)}},
 says(s){const f=this.facts(s);return `Heat from the sun starts at the surface and splits: ${num(f.up,0)} W go up, ${num(f.down,0)} W go into the house. More takes the way with less resistance. ${s.a<.35?'White paint is the cheapest cooling there is.':f.T>70?'You can not walk on this roof with bare feet.':''}`},
 goals:[{text:'Keep the roof below 35 °C in calm air.',done(s){return s.v===0&&sunLab.facts(s).T<35}},{text:'Keep a dark roof (0.8 or more) below 45 °C.',done(s){return s.a>=.8&&sunLab.facts(s).T<45}}],
};

const foilLab={
 title:'Better than any wool',hint:'Pump the air out. Then add shiny foils.',height:()=>400,start:{p:5,m:0},demo:u=>({p:snap(mix(5,-3,wave(u)),.5),m:0}),
 // gap 20 mm between 20 °C and -196 °C; gas falls when the free path (7 mm·Pa) exceeds the space between foils
 facts:({p,m})=>{const P=10**p,L=.02,d=L/(m+1),gas=.017/(1+2*2.7*(.007/P)/d)*216/L,rad=.05/(2-.05)*SB*(293.15**4-77.15**4)/(m+1);return {gas,rad,q:gas+rad,k:(gas+rad)*L/216,path:7/P}},
 draw(s,W){const f=this.facts(s),x0=40,w=W-80,y=34,h=110;let o=tint(20,y,20,h,1)+tint(W-40,y,20,h,0)+line(x0,y,x0,y+h,INK,3)+line(W-40,y,W-40,y+h,INK,3);const N=Math.round(clamp((s.p+3)/8*46+2,2,48));for(let i=0;i<N;i++)o+=dot(x0+8+((i*.7549+.3)%1)*(w-16),y+6+((i*.5698+.1)%1)*(h-12),BLUE,2);
  const k=Math.min(s.m,30);for(let i=1;i<=k;i++)o+=line(x0+w*i/(k+1),y,x0+w*i/(k+1),y+h,WARM,1.4);o+=text(20,26,'20 °C','start',WARM)+text(W-20,26,'−196 °C','end',BLUE);
  const S=q=>clamp((Math.log10(q)+1.5)/4.5,0,1);const u=q=>num(q,q<1?2:q<100?1:0)+' W/m²';
  return o+bar(W,196,'By gas',S(f.gas),BLUE,u(f.gas))+bar(W,240,'By radiation',S(f.rad),WARM,u(f.rad))+text(20,276,`as good as k = ${f.k<.001?num(f.k*1000,3)+' mW/(m·K)':num(f.k*1000,1)+' mW/(m·K)'}`,'start',INK)+rail(-3,5,W).draw(328,'Pressure',s.p>=5?'1 bar':s.p>=2?num(10**s.p/100,s.p>3?0:1)+' mbar':num(10**s.p,s.p<-1?3:s.p<0?2:1)+' Pa','','')+rail(0,30,W).draw(382,'Shiny foils',num(s.m,0),'','')},
 grips(s,W){return [grip('p',rail(-3,5,W).at(s.p),328,'Pressure',`10^${num(s.p,1)} Pa`),grip('m',rail(0,30,W).at(s.m),382,'Foils',num(s.m,0)+' foils')]},
 move(s,id,x,y,W){return id==='p'?{...s,p:clamp(snap(rail(-3,5,W).of(x),.5),-3,5)}:{...s,m:clamp(Math.round(rail(0,30,W).of(x)),0,30)}},
 says(s){const f=this.facts(s);return s.p>2.5?'Thinner gas carries as much heat as dense gas: fewer particles, but each flies further. So the first pumping brings nothing!':f.gas>f.rad?`A particle now flies ${f.path<10?num(f.path,1)+' mm':'many cm'} without a hit. Only from here on, less gas means less heat.`:'The gas is beaten, and radiation is left. Each foil takes a middle temperature and halves, thirds, quarters the heat again.'},
 goals:[{text:'Make the gas weaker than the radiation.',done(s){const f=foilLab.facts(s);return f.gas<f.rad}},{text:'Let less than 1 W pass through each m².',done(s){return foilLab.facts(s).q<1}}],
};

const costLab={
 title:'The best thickness',hint:'Drag the point to the lowest total cost. Then change the price of heat.',height:()=>380,start:{L:5,c:8},demo:u=>({L:snap(mix(3,40,wave(u)),1),c:8}),
 // per m²: k = 0.04, 80 000 h·K a year for 20 years, insulation 3 € per cm, heat c ct/kWh
 facts:({L,c})=>{const heat=.04/(L/100)*80*20*c/100,ins=3*L;return {heat,ins,sum:heat+ins,best:Math.sqrt(.04*1600*c/100/300)*100}},
 draw(s,W){const f=this.facts(s),g=axes(W,216,176,0,50,0,300,[10,20,30,40,50],[100,200,300],'cm','€ per m²'),P=k=>range(1,50,98).map(L=>[g.X(L),g.Y(costLab.facts({L,c:s.c})[k])]).filter(p=>p[1]>=36);
  return g.svg+pathOf(P('heat'),WARM,2)+pathOf(P('ins'),BLUE,2)+pathOf(P('sum'),INK,3)+text(g.X(47),g.Y(Math.min(costLab.facts({L:47,c:s.c}).heat,60))-8,'heat','end',WARM)+text(g.X(30),g.Y(62),'insulation','start',BLUE)+bar(W,296,'Total in 20 years',f.sum/300,INK,num(f.sum,0)+' €')+rail(2,30,W).draw(358,'Price of heat',num(s.c,0)+' ct/kWh','','')},
 grips(s,W){const g=axes(W,216,176,0,50,0,300,[],[],'','');return [grip('L',g.X(s.L),g.Y(clamp(this.facts(s).sum,0,298)),'Thickness',num(s.L,0)+' cm'),grip('c',rail(2,30,W).at(s.c),358,'Price of heat',num(s.c,0)+' ct')]},
 move(s,id,x,y,W){const g=axes(W,216,176,0,50,0,300,[],[],'','');return id==='L'?{...s,L:clamp(snap((x-g.X(0))/(g.X(50)-g.X(0))*50,1),2,49)}:{...s,c:clamp(snap(rail(2,30,W).of(x),1),2,30)}},
 says(s){const f=this.facts(s),d=s.L-f.best;return Math.abs(d)<1?'At the lowest point, heat and insulation cost the same.':d<0?`Too thin: the lost heat costs ${num(f.heat,0)} €, the insulation only ${num(f.ins,0)} €.`:`Thicker than needed. But the curve is flat here, so it costs little more${s.c<15?', and it is safe if prices rise':''}.`},
 goals:[{text:'Find the best thickness for this price.',done(s){return Math.abs(s.L-costLab.facts(s).best)<=.75}},{text:'Find a price for which 25 cm is best.',done(s){return s.L===25&&Math.abs(costLab.facts(s).best-25)<=.75}}],
};

const fuelLab={
 title:'From the fuel to the water',hint:'Raise the power. Then let the gas gap get worse.',height:()=>410,start:{q:20,h:10},demo:u=>({q:snap(mix(10,45,wave(u)),1),h:10}),
 // linear power q kW/m; pellet 8.2 mm, tube 9.5 mm with 0.57 mm wall; water 310 °C
 facts:({q,h})=>{const l=q*1000,Tw=310+l/(Math.PI*.0095*40000),Ti=Tw+l*Math.log(9.5/8.36)/(2*Math.PI*17),Ts=Ti+l/(Math.PI*.0082*h*1000),Tc=Ts+l/(4*Math.PI*3);return {Tw,Ti,Ts,Tc,gap:Ts-Ti,flux:l/(Math.PI*.0095)/1e6}},
 draw(s,W){const f=this.facts(s),y0=36,h=150,Y=T=>y0+h-(T-200)/2800*h,cx=20,R=(W-70)/6,X=r=>cx+r*R;let o='';for(let i=0;i<8;i++){const T=f.Tc-(f.Tc-f.Ts)*((i+.5)/8)**2;o+=tint(X(4.1*i/8),y0,4.1*R/8+.6,h,(T-300)/1800)}
  o+=free(rect(X(4.1),y0,.25*R,h,MUTED,.12))+rect(X(4.35),y0,.55*R,h,INK,.35)+free(rect(X(4.9),y0,W-20-X(4.9),h,BLUE,.25));
  o+=pathOf([...range(0,4.1,20).map(r=>[X(r),Y(f.Tc-(f.Tc-f.Ts)*(r/4.1)**2)]),[X(4.35),Y(f.Ti)],[X(4.9),Y(f.Tw)],[X(5.15),Y(310)],[W-20,Y(310)]],WARM,3)+line(20,Y(2800),X(4.1),Y(2800),MUTED,1.4,dash)+text(X(4.05),Y(2800)+16,'melts','end',MUTED)+text(X(1.2),y0+h+18,'fuel','middle',MUTED)+text(X(4.4),y0+h+18,'tube','middle',MUTED)+text(W-22,y0+h+18,'water','end',BLUE);
  return o+text(20,24,`middle ${num(f.Tc,0)} °C`,'start',WARM)+bar(W,250,'Drop in the gas gap',f.gap/600,INK,num(f.gap,0)+' K')+bar(W,294,'Tube outside',(f.Tw-300)/100,BLUE,num(f.Tw,0)+' °C')+rail(5,60,W).draw(346,'Power of each metre',num(s.q,0)+' kW','','')+rail(2,30,W).draw(396,'h of the gas gap',num(s.h,0)+' kW/(m²·K)','','')},
 grips(s,W){return [grip('q',rail(5,60,W).at(s.q),346,'Power',num(s.q,0)+' kW/m'),grip('h',rail(2,30,W).at(s.h),396,'Gas gap',num(s.h,0)+' kW/(m²·K)')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(5,60,W).of(x),1),5,60)}:{...s,h:clamp(snap(rail(2,30,W).of(x),1),2,30)}},
 says(s){const f=this.facts(s);return f.Tc>2800?'The middle of the fuel melts. This must never happen, so the power of each metre has a limit.':s.h<5?'Xenon from the fission has mixed with the helium. It conducts badly, so the whole fuel gets hotter.':'Most of the drop lies in the fuel itself, as uranium oxide conducts like brick. The film of water needs only some kelvin.'},
 goals:[{text:'Reach 1 MW/m² on the tube without melting the fuel.',done(s){const f=fuelLab.facts(s);return f.flux>=1&&f.Tc<2800}},{text:'Make the gap cost more than 300 K.',done(s){return fuelLab.facts(s).gap>300}}],
};

export const warmLabs={'way-three':threeLab,'way-wall':wallLab,'way-chain':chainLab,'way-touch':touchLab,'way-pane':paneLab,'way-house':houseLab,'way-side':sideLab,'way-dew':dewLab,'way-hr':hrLab,'way-sense':senseLab,'way-sun':sunLab,'way-foil':foilLab,'way-cost':costLab,'way-fuel':fuelLab};
