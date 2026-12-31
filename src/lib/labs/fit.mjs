// Figures to play with for choosing a process, tolerances and fits.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const um=unit(' µm'),mm=unit(' mm'),eur=unit(' €'),pc=unit('%');
const many=v=>v>=1e6?num(v/1e6,1)+' million':v>=1e4?num(v/1e3,0)+' 000':num(v,0);
const lots=v=>many(Math.round(10**(v/10)));

const cosLab=kit([['q',0,50,256,'Number of parts',lots,1],['F',1,50,306,'Start of B: the die',v=>v+' 000 €',1],['V',1,9,356,'One more part by B',eur,1]],{
 title:'The die or the milling machine?',hint:'Order more parts. A costs 200 € at the start and 10 € per part.',H:382,start:{q:10,F:10,V:2},demo:u=>({q:Math.round(48*u),F:10,V:2}),
 facts:({q,F,V})=>{const N=Math.round(10**(q/10)),a=200/N+10,b=F*1000/N+V;return {N,a,b,x:(F*1000-200)/(10-V)}},
 pic(s,W,f){const x0=44,w=W-62,y0=172,H=136,X=q=>x0+q/50*w,Y=v=>y0-clamp((Math.log10(v))/4.6,0,1)*H,c=(F,V)=>pathOf(range(0,50,60).map(q=>[X(q),Y(F/10**(q/10)+V)]),F===200?BLUE:WARM,2.8);let o=box(x0,y0,w,H+4)+c(200,10)+c(s.F*1000,s.V)+line(X(s.q),y0,X(s.q),y0-H,MUTED,1.3,dash)+dot(X(s.q),Y(f.a),BLUE)+dot(X(s.q),Y(f.b),WARM);
  return o+[1,100,1e4].map(v=>text(x0-6,Y(v)+5,v===1e4?'10⁴':String(v),'end',MUTED)).join('')+text(x0+w,24,'€ per part: A cut, ','end',BLUE)+text(x0+w,42,'B pressed in a die','end',WARM)+bar(W,212,'Cheaper',f.a<f.b?1:f.b/f.a,f.a<f.b?BLUE:WARM,`${f.a<f.b?'A':'B'}: ${num(Math.min(f.a,f.b),2)} €`)},
 talk:(s,f)=>`Both cost the same at ${many(f.x)} parts. Far beyond, only the cost of one more part counts.`,
 goals:[['Order just enough parts to make the die worth it, within 30% of the break-even.',(s,f)=>f.N>=f.x&&f.N<=1.3*f.x],['Bring the cost below 2 € per part.',(s,f)=>Math.min(f.a,f.b)<2]]});

export const GRADE=[[10,'fine grinding'],[16,'grinding'],[25,'turning, reaming'],[40,'turning, milling'],[64,'turning, milling'],[100,'drilling'],[160,'drilling'],[250,'die casting'],[400,'sand casting'],[640,'sand casting'],[1000,'sand casting']];
const tolU=D=>.45*Math.cbrt(D)+.001*D;
const graLab=kit([['t',10,32,266,'Tolerance that you ask for',v=>num(10**(v/10)/1000,3)+' mm',1],['D',5,250,316,'Size',mm,5]],{
 title:'What must make this size?',hint:'Ask for less exactness. Watch the process.',H:342,start:{t:12,D:30},demo:u=>({t:Math.round(mix(11,31,wave(u))),D:30}),
 facts:({t,D})=>{const T=10**(t/10),i=tolU(D);let k=-1;GRADE.forEach(([m],j)=>{if(m*i<=T*1.0001)k=j});return {T,k,it:k+6,name:k<0?'very fine work':GRADE[k][1],cost:Math.max(1,Math.sqrt(1000*i/T))}},
 pic(s,W,f){const x0=24,b=(W-48)/11,k=f.k;let o=text(24,30,'grade IT','start',MUTED);GRADE.forEach(([m,a],j)=>{const h=8+j*8.2,x=x0+j*b;o+=rect(x+2,136-h,b-4,h,j===k?WARM:j<k?MUTED:BLUE,j===k?.8:.25)+text(x+b/2,152,String(j+6),'middle',j===k?WARM:MUTED)});
  return o+text(24,182,k<0?'finer than IT6':`IT${f.it}: ${f.name}`,'start',WARM)+bar(W,216,'Cost of this face, about',f.cost/10,f.cost>6?WARM:BLUE,`× ${num(f.cost,1)}`)},
 talk:(s,f)=>f.k<0?'This needs lapping, a gauge room and patience. Does the job need it?':'Fine work is slow. The same tolerance is easier on a small part, since the grades grow with the size. The cost is a rough guide.',
 goals:[['Find a tolerance of 0.1 mm or less that a drill can reach.',(s,f)=>f.T<=100&&f.k>=5],['Ask for something that even sand casting can do.',(s,f)=>f.k>=8]]});

const zones=(W,h,sh,k,y0,o2={})=>{const x=[70,154];const Y=v=>y0-v*k;return line(24,y0,W-24,y0,INK,1.6)+rect(x[0],Y(h[1]),58,Math.max(2,(h[1]-h[0])*k),BLUE,.5)+rect(x[1],Y(sh[1]),58,Math.max(2,(sh[1]-sh[0])*k),WARM,.6)};
const kind=(a,b)=>a>=0?'clearance':b<=0?'interference':'transition';
const paiLab=kit([['H',5,60,256,'Tolerance of the hole',um,1],['e',-70,70,306,'Top of the shaft',v=>(v>0?'+':'')+v+' µm',5],['T',5,40,356,'Tolerance of the shaft',um,1]],{
 title:'Loose or tight?',hint:'Push the shaft zone up.',H:382,start:{H:21,e:-20,T:13},demo:u=>({H:25,e:snap(mix(-60,60,wave(u)),5),T:16}),
 facts:({H,e,T})=>({lo:-e,hi:H-e+T,kind:kind(-e,H-e+T)}),
 pic(s,W,f){const y0=104,k=.9;let o=zones(W,[0,s.H],[s.e-s.T,s.e],k,y0)+text(99,196,'hole','middle',BLUE)+text(183,196,'shaft','middle',WARM)+text(24,y0-5,'0','start',MUTED);
  return o+text(W-10,30,f.kind,'end',f.kind==='clearance'?BLUE:f.kind==='transition'?INK:WARM)+text(24,220,`tightest ${num(f.lo,0)} µm`,'start',INK)+text(W-24,220,`loosest ${num(f.hi,0)} µm`,'end',INK)},
 talk:(s,f)=>f.kind==='clearance'?'Every shaft turns in every hole.':f.kind==='transition'?'Some pairs are loose, some are tight. A minus means that the shaft is larger.':'Every shaft is larger than every hole. You need a press or heat.',
 goals:[['Make an interference fit.',(s,f)=>f.kind==='interference'],['Make a transition fit.',(s,f)=>f.kind==='transition'],['Make a clearance fit that varies by at most 20 µm.',(s,f)=>f.kind==='clearance'&&f.hi-f.lo<=20]]});

const rowLab=kit([['z',1,10,266,'Parts in the row',unit(''),1],['t',1,20,316,'Tolerance of each part',v=>'± '+num(v/100,2)+' mm',1]],{
 title:'Small errors add up',hint:'Add more blocks.',H:342,start:{z:3,t:10},demo:u=>({z:1+Math.floor(u*9.99),t:10}),
 facts:({z,t})=>({T:z*t/100}),
 pic(s,W,f){const w=Math.min(24,(W-90)/s.z),x0=26;let o='';for(let r=0;r<3;r++){const y=30+r*46,d=[-1,0,1][r],ww=w*(1+d*s.t/100*.7);for(let i=0;i<s.z;i++)o+=rect(x0+i*ww,y,ww,26,r===1?MUTED:r?WARM:BLUE,.45);o+=text(x0+s.z*ww+8,y+18,['all short','as drawn','all long'][r],'start',[BLUE,MUTED,WARM][r])}
  return o+bar(W,212,`Length ${20*s.z} mm`,f.T/2,f.T>.5?WARM:BLUE,'± '+num(f.T,2)+' mm')},
 talk:()=>'In the worst case, all errors point the same way, so the tolerances add. The picture shows the errors much too large.',
 goals:[['Let the whole row vary by ± 1 mm or more.',(s,f)=>f.T>=1],['Build a row of 8 or more parts within ± 0.2 mm.',(s,f)=>s.z>=8&&f.T<=.2]]});

// ISO 286 values for 30 to 50 mm, in µm: [letter, side, deviation of the edge next to zero]
export const LETTER=[['d',-1,-80],['e',-1,-50],['f',-1,-25],['g',-1,-9],['h',-1,0],['k',1,2],['n',1,17],['p',1,26],['r',1,34],['s',1,43]];
const IT=[[5,11],[6,16],[7,25],[8,39],[9,62]];
const letLab=kit([['l',0,9,256,'Letter of the shaft',v=>LETTER[v][0],1],['g',0,4,306,'Grade of the shaft',v=>'IT'+IT[v][0],1],['h',1,4,356,'Grade of the hole H',v=>'IT'+IT[v][0],1]],{
 title:'Read a fit: letter and number',hint:'Go through the letters. All sizes are 40 mm.',H:382,start:{l:3,g:1,h:2},demo:u=>({l:Math.floor(9.99*u),g:1,h:2}),
 facts:({l,g,h})=>{const [,d,e]=LETTER[l],t=IT[g][1],s=d<0?[e-t,e]:[e,e+t],H=IT[h][1];return {s,H,lo:-s[1],hi:H-s[0],kind:kind(-s[1],H-s[0])}},
 pic(s,W,f){const y0=106,k=.55;return zones(W,[0,f.H],f.s,k,y0)+text(24,y0-5,'0','start',MUTED)+text(24,28,`40 H${IT[s.h][0]}/${LETTER[s.l][0]}${IT[s.g][0]}`,'start',INK)+text(W-10,28,f.kind,'end',f.kind==='clearance'?BLUE:f.kind==='transition'?INK:WARM)+text(24,220,`tightest ${num(f.lo,0)} µm`,'start',INK)+text(W-24,220,`loosest ${num(f.hi,0)} µm`,'end',INK)+text(99,200,'hole','middle',BLUE)+text(183,200,'shaft','middle',WARM)},
 talk:s=>['Very loose: long shafts, dirt, heat.','Loose: shafts that turn fast in oil.','Turning with oil: plain bearings.','Just enough room to slide exactly.','No gap at the tightest pair. Slides by hand with some oil.','Light taps with a hammer. For wheels with a key, and for bearings.','Firm, but it can be taken off again.','A light press fit.','A press fit for lasting joints.','Shrunk on with heat. It carries torque without a key.'][s.l],
 goals:[['Find a fit with a gap of at least 20 and at most 70 µm.',(s,f)=>f.lo>=20&&f.hi<=70],['Find a fit in which every pair is tight, with the hole H7.',(s,f)=>s.h===2&&f.kind==='interference']]});

const sorLab=kit([['g',1,6,256,'Groups',unit(''),1],['H',12,48,306,'Tolerance of the hole',um,6],['S',12,48,356,'Tolerance of the shaft',um,6]],{
 title:'Sort the parts, and the fit gets finer',hint:'Sort into more groups.',H:382,start:{g:1,H:24,S:24},demo:u=>({g:1+Math.floor(5.99*u),H:24,S:24}),
 // the smallest clearance is 10 µm
 facts:({g,H,S})=>{const v=(H+S)/g,sh=(H-S)/g;return {v,lo:10,first:[10,10+v],last:[10+(g-1)*sh,10+(g-1)*sh+v],same:H===S}},
 pic(s,W,f){const y0=158,k=1.1,b=y0-10*k;let o=line(24,y0,W-24,y0,INK,1.4);const col=i=>`hsl(${(210+i*47)%360} 55% 55%)`;for(let i=0;i<s.g;i++){o+=rect(56,b-10*k-(i+1)*s.H/s.g*k+0,56,s.H/s.g*k,col(i),.7)+rect(134,b-(i+1)*s.S/s.g*k+0,56,s.S/s.g*k,col(i),.7)}
  return o+text(84,y0+18,'holes','middle',BLUE)+text(162,y0+18,'shafts','middle',WARM)+text(W-10,46,'same colour','end',MUTED)+text(W-10,64,'goes together','end',MUTED)+bar(W,212,'The gap varies by',f.v/96,f.v>30?WARM:BLUE,num(f.v,0)+' µm')},
 talk:(s,f)=>f.same?'All groups have the same gap. The price: you must measure all parts, and spare parts no longer fit at random.':'The tolerances differ, so the gap moves from group to group. Use the same tolerance for both parts.',
 goals:[['Let the gap vary by at most 10 µm, with equal tolerances of 24 µm or more.',(s,f)=>f.same&&s.H>=24&&f.v<=10]]});

const chaLab=kit([['a',-10,10,256,'Slot 30: error',v=>(v>0?'+':'')+num(v/100,2)+' mm',1],['b',-5,5,306,'Ring 10: error',v=>(v>0?'+':'')+num(v/100,2)+' mm',1],['c',-5,5,356,'Washer 19.7: error',v=>(v>0?'+':'')+num(v/100,2)+' mm',1]],{
 title:'Find the largest and the smallest gap',hint:'Which way must each error point?',H:382,start:{a:0,b:0,c:0},demo:u=>{const k=wave(u)*2-1;return {a:Math.round(10*k),b:Math.round(-5*k),c:Math.round(-5*k)}},
 facts:({a,b,c})=>({g:.3+(a-b-c)/100}),
 pic(s,W,f){const x0=30,k=5.4,q=30,w=(30+s.a/100*q)*k,r=(10+s.b/100*q)*k,v=(19.7+s.c/100*q)*k;const sc=(W-70)/(33*k),z=x=>x*sc,y=60;let o=rect(x0-12,y+56,z(w)+24,18,BLUE,.35)+rect(x0-12,y,12,56,BLUE,.35)+rect(x0+z(w),y,12,56,BLUE,.35)+rect(x0,y+6,Math.min(z(r),z(w)),50,WARM,.5)+rect(x0+z(r),y+16,Math.min(z(v),z(w)-z(r)),40,MUTED,.6)+arrow(x0,y-12,x0+z(w),y-12,BLUE,2)+text(x0+z(w)/2,y-18,'slot','middle',BLUE)+text(x0+z(r)/2,y+36,'ring','middle',INK)+text(x0+z(r)+z(v)/2,y+42,'washer','middle',INK);
  return o+text(24,172,'gap = slot − ring − washer','start',MUTED)+bar(W,212,'Gap',f.g/.6,f.g<.12||f.g>.48?WARM:BLUE,num(f.g,2)+' mm')},
 talk:()=>'The slot counts with a plus, both parts with a minus. The change of the gap is the sum of all three changes. Errors are drawn 30 times too large.',
 goals:[['Make the largest gap.',(s,f)=>f.g>=.4999],['Make the smallest gap.',(s,f)=>f.g<=.1001]]});

const setLab=kit([['q',0,30,256,'Parts in the batch',lots,1],['a',1,20,306,'Setup of the automatic lathe',unit(' h'),1],['t',5,60,356,'Automatic: time per part',unit(' s'),5]],{
 title:'Setup time eats small batches',hint:'The hand lathe needs 0.5 h, then 5 min per part.',H:382,start:{q:5,a:6,t:30},demo:u=>({q:Math.round(29*u),a:6,t:30}),
 facts:({q,a,t})=>{const N=Math.round(10**(q/10)),A=a*60/N+t/60,B=30/N+5;return {N,A,B,sh:a*60/N/A,x:(a*60-30)/(5-t/60)}},
 pic(s,W,f){const x0=100,w=W-126,m=Math.max(f.A,f.B),y=56,k=w/m;let o=text(24,30,'minutes per part','start',MUTED)+text(x0-8,y+20,'hand','end',BLUE)+rect(x0,y,Math.max(1,30/f.N*k),30,MUTED,.8)+rect(x0+30/f.N*k,y,5*k,30,BLUE,.55)+text(x0-8,y+68,'automatic','end',WARM)+rect(x0,y+48,Math.max(1,s.a*60/f.N*k),30,MUTED,.8)+rect(x0+s.a*60/f.N*k,y+48,Math.max(1,s.t/60*k),30,WARM,.6)+text(x0,y+100,'grey: share of the setup','start',MUTED);
  return o+bar(W,212,'Faster',Math.min(f.A,f.B)/30,f.A<f.B?WARM:BLUE,`${f.A<f.B?'automatic':'hand'}, ${num(Math.min(f.A,f.B),1)} min`)},
 talk:(s,f)=>`Both need the same time at ${num(f.x,0)} parts. Halving the setup time halves the batch that is worth it.`,
 goals:[['Make the automatic lathe win.',(s,f)=>f.A<f.B],['Make it win with 20 parts or fewer.',(s,f)=>f.A<f.B&&f.N<=20]]});

const heaLab=kit([['d',20,160,256,'The shaft is thicker by',um,10],['D',40,200,306,'Diameter',mm,10],['T',0,350,356,'Ring hotter than the shaft by',unit(' K'),10]],{
 title:'Heat opens the ring',hint:'Warm the ring until it drops on.',H:382,start:{d:80,D:100,T:0},demo:u=>({d:80,D:100,T:snap(260*wave(u),10)}),
 facts:({d,D,T})=>{const g=D*.012*T;return {g,room:g-d,on:g-d>=30,need:(d+30)/(.012*D)}},
 pic(s,W,f){const cx=W*.36,q=s.T/350,R=36,r=R+clamp(f.room*.09,-9,14),ry=f.on?118:62;let o=rect(cx-R,72,2*R,112,MUTED,.6)+rect(cx-R-26,ry-20,26+R-r,40,`rgb(${Math.round(120+135*q)},${Math.round(140-60*q)},${Math.round(190-150*q)})`,.85)+rect(cx+r,ry-20,26+R-r,40,`rgb(${Math.round(120+135*q)},${Math.round(140-60*q)},${Math.round(190-150*q)})`,.85);
  return o+text(W-12,44,'hole grows by','end',MUTED)+text(W-12,64,`${num(f.g,0)} µm`,'end',WARM)+text(W-12,98,f.on?'drops on':f.room>0?'too little room':'does not fit','end',f.on?BLUE:WARM)+bar(W,212,'Room',f.room/200,f.on?BLUE:WARM,num(f.room,0)+' µm')},
 talk:(s,f)=>`You want about 30 µm of room to slide the ring on quickly. That needs ${num(f.need,0)} K. ${s.T>250?'Hardened steel would get soft here.':'The hole grows like a disc of the same metal.'}`,
 goals:[['Slide the ring on.',(s,f)=>f.on],['Slide on a ring with 120 µm of overlap below 200 K.',(s,f)=>f.on&&s.d>=120&&s.T<200]]});

const errOf=(i,z)=>{let v=0,a=(i*7919+13)%2147483647;for(let j=0;j<z;j++){a=a*48271%2147483647;v+=a/2147483647*2-1}return v};
const ranLab=kit([['z',1,25,266,'Parts in the chain',unit(''),1],['t',2,20,316,'Each part',v=>'± '+num(v/100,2)+' mm',1]],{
 title:'All errors in one direction? Hardly ever',hint:'Add parts. The bars show 400 built chains.',H:342,start:{z:1,t:10},demo:u=>({z:1+Math.floor(24*wave(u)),t:10}),
 facts:({z,t})=>{const v=range(1,400,399).map(i=>errOf(i,z)*t/100),sq=Math.sqrt(z)*t/100;return {v,w:z*t/100,sq,in:v.filter(x=>Math.abs(x)<=sq).length/400}},
 pic(s,W,f){const cx=W/2,h=(W-48)/2,m=f.w,b=30,c=Array(b).fill(0);f.v.forEach(x=>c[clamp(Math.floor((x/m+1)/2*b),0,b-1)]++);const t=Math.max(...c),y0=150;let o=line(24,y0,W-24,y0,INK,1.5);c.forEach((k,i)=>{if(k)o+=rect(cx-h+i*2*h/b,y0-k/t*96,2*h/b,k/t*96,BLUE,.55)});const q=f.sq/m*h;return o+line(cx-q,y0+6,cx-q,34,WARM,2.4,dash)+line(cx+q,y0+6,cx+q,34,WARM,2.4,dash)+text(cx,26,`squares: ± ${num(f.sq,2)} mm`,'middle',WARM)+text(24,y0+20,`worst case: ± ${num(f.w,2)} mm`,'start',INK)+bar(W,212,'Chains inside the dashed lines',f.in,BLUE,num(f.in*100,0)+'%')},
 talk:s=>s.z===1?'One part: nothing to add.':`Worst case: ${s.z} times the error of one part. By squares: only ${num(Math.sqrt(s.z),1)} times. This needs independent errors around the right middle.`,
 goals:[['Find a chain where the worst case is 4 times as wide as the squares.',(s,f)=>f.w/f.sq>=4],['Build 9 or more parts within ± 0.15 mm by squares.',(s,f)=>s.z>=9&&f.sq<=.15]]});

const scrLab=kit([['p',0,40,256,'Bad parts from the first step',pc,2],['b',5,100,306,'Cost of the second step',eur,5],['c',1,20,356,'Cost of one check',eur,1]],{
 title:'Check before the expensive step?',hint:'The first step costs 20 €. Raise the share of bad parts.',H:382,start:{p:4,b:40,c:5},demo:u=>({p:snap(38*wave(u),2),b:60,c:5}),
 facts:({p,b,c})=>{const g=1-p/100;return {a:(20+c)/g+b,e:(20+b+c)/g,d:p/100*b/g}},
 pic(s,W,f){const x0=24,w=W-48,m=Math.max(f.a,f.e)*1.02,R=(y,a,v,c)=>text(x0,y,a,'start',INK)+rect(x0,y+8,v/m*w,20,c,.6)+text(x0+w,y,num(v,1)+' €','end',c);return R(36,'check after step 1',f.a,BLUE)+R(96,'check only at the end',f.e,WARM)+text(24,158,'cost of one good part','start',MUTED)+bar(W,212,'Money saved by the early check',f.d/40,BLUE,num(f.d,1)+' €')},
 talk:s=>s.p===0?'No bad parts: the place of the check does not matter.':'With the check at the end, you also pay the second step for each bad part.',
 goals:[['Save 10 € or more per good part by the early check.',(s,f)=>f.d>=10]]});

const triLab=kit([['q',10,50,266,'Number of parts',lots,1],['F',2,60,316,'Start of C',v=>v+' 000 €',2]],{
 title:'Three processes, one lowest line',hint:'A: 500 € + 20 €. B: 4000 € + 10 €. C: start + 6 €.',H:342,start:{q:20,F:30},demo:u=>({q:Math.round(10+39*u),F:30}),
 facts:({q,F})=>{const N=Math.round(10**(q/10)),c=[500+20*N,4000+10*N,F*1000+6*N],m=Math.min(...c),ab=350,bc=(F*1000-4000)/4,ac=(F*1000-500)/14;return {N,c,k:c.indexOf(m),ab,bc,ac,useB:bc>ab}},
 pic(s,W,f){const x0=42,w=W-60,y0=170,H=132,P=[[500,20],[4000,10],[s.F*1000,6]],C=[BLUE,INK,WARM],X=q=>x0+(q-10)/40*w,Y=(v,N)=>y0-clamp((Math.log10(v/N)-.7)/2.2,0,1)*H;let o=box(x0,y0,w,H+6);P.forEach(([F,V],i)=>{o+=pathOf(range(10,50,70).map(q=>[X(q),Y(F+V*10**(q/10),10**(q/10))]),C[i],i===f.k?4:2)});o+=line(X(s.q),y0,X(s.q),y0-H,MUTED,1.3,dash)+text(x0+w,26,'€ per part','end',MUTED)+text(x0+w-72,26,'A','end',BLUE)+text(x0+w-92,26,'B','end',INK)+text(x0+w-112,26,'C','end',WARM);
  return o+bar(W,212,'Cheapest',f.c[f.k]/f.N/80,C[f.k],`${'ABC'[f.k]}: ${num(f.c[f.k]/f.N,2)} €`)},
 talk:(s,f)=>f.useB?`A up to 350 parts, B up to ${many(f.bc)}, then C.`:'C is so cheap at the start that B is never the lowest line. Drop it.',
 goals:[['Find an order for which C is the cheapest.',(s,f)=>f.k===2],['Change C so that B is never worth it.',(s,f)=>!f.useB]]});

const zonLab=kit([['x',-15,15,266,'Error to the right',v=>num(v/100,2)+' mm',1],['y',-15,15,316,'Error upwards',v=>num(v/100,2)+' mm',1]],{
 title:'A square zone or a round one?',hint:'Move the hole into a corner of the square.',H:342,start:{x:4,y:2},demo:u=>{const a=2*Math.PI*u;return {x:Math.round(13*Math.cos(a)),y:Math.round(13*Math.sin(a))}},
 facts:({x,y})=>({r:Math.hypot(x,y)/100,sq:Math.abs(x)<=10&&Math.abs(y)<=10,ro:Math.hypot(x,y)<=14.142}),
 pic(s,W,f){const cx=W*.36,cy=98,k=5;return rect(cx-10*k,cy-10*k,20*k,20*k,WARM,.25)+circ(cx,cy,14.142*k,BLUE,.18)+line(cx-80,cy,cx+80,cy,MUTED,1,dash)+line(cx,cy-80,cx,cy+80,MUTED,1,dash)+line(cx,cy,cx+s.x*k,cy-s.y*k,INK,1.8)+dot(cx+s.x*k,cy-s.y*k,f.ro?BLUE:WARM,6)+text(W-10,40,'square ± 0.1','end',WARM)+text(W-10,58,f.sq?'good':'rejected','end',WARM)+text(W-10,100,'circle Ø 0.28','end',BLUE)+text(W-10,118,f.ro?'good':'rejected','end',BLUE)+bar(W,212,'Distance from the right place',f.r/.22,f.ro?BLUE:WARM,num(f.r,3)+' mm')},
 talk:(s,f)=>f.ro&&!f.sq?'The square rejects this part, though a corner of the square would be farther away. The bolt does not care about the direction.':f.ro?'Good in both zones.':'Too far away for the bolt.',
 goals:[['Find a good part that the square rejects.',(s,f)=>f.ro&&!f.sq],['Find a hole that lies too far away.',(s,f)=>!f.ro]]});

const bonLab=kit([['h',100,110,266,'Hole',v=>num(v/10,1)+' mm',1],['e',0,60,316,'Hole is off its place by',v=>num(v/100,2)+' mm',2]],{
 title:'A larger hole may be less exact',hint:'Move the hole away until the bolt gets stuck.',H:342,start:{h:102,e:4},demo:u=>({h:107,e:snap(50*wave(u),2)}),
 // bolt 9.8 to 10 mm at its exact place
 facts:({h,e})=>{const c=(h-100)/10;return {c,max:c/2,ok:e/100<=c/2+1e-9,left:c/2-e/100}},
 pic(s,W,f){const cx=W*.36,cy=98,k=6.2,x=cx+s.e/100*k*6,R=5*k+f.c*k*3;return rect(cx-74,cy-72,148,144,MUTED,.3)+circ(x,cy,R,'var(--paper,#fff)',1)+circ(cx,cy,5*k,f.ok?BLUE:WARM,.5)+line(cx,cy-14,cx,cy+14,INK,1.2)+line(x,cy-14,x,cy+14,WARM,1.2)+text(W-10,40,'may be off by','end',MUTED)+text(W-10,60,`${num(f.max,2)} mm`,'end',BLUE)+text(W-10,100,f.ok?'bolt goes in':'bolt is stuck','end',f.ok?BLUE:WARM)+bar(W,212,'Room that is left',Math.max(0,f.left)/.5,f.ok?BLUE:WARM,num(f.left,2)+' mm')},
 talk:()=>'Take the thickest bolt. The hole may be off by half of the clearance. A hole made 0.1 mm larger may sit 0.05 mm farther away. This is the bonus. Gaps are drawn too large.',
 goals:[['Let the bolt get stuck.',(s,f)=>!f.ok],['Let a hole that is off by 0.30 mm or more still take the bolt.',(s,f)=>s.e>=30&&f.ok]]});

const preLab=kit([['d',5,100,256,'Interference',um,5],['D',60,200,306,'Outer diameter of the hub',mm,5],['L',20,100,356,'Length of the hub',mm,5]],{
 title:'A press fit carries torque without a key',hint:'Make the hub thicker. Shaft 50 mm, all steel.',H:382,start:{d:20,D:70,L:50},demo:u=>({d:40,D:snap(mix(60,190,wave(u)),5),L:50}),
 facts:({d,D,L})=>{const p=210e3*d/1000/100*(1-2500/D/D);return {p,s:p*(D*D+2500)/(D*D-2500),T:.12*p*Math.PI*50*L*25/1e6}},
 pic(s,W,f){const cx=82,cy=100,k=.38,R=s.D*k,r=50*k;let o=circ(cx,cy,R,BLUE,.3)+circ(cx,cy,r,MUTED,.8);for(let i=0;i<8;i++){const a=i*Math.PI/4,l=5+f.p*.12;o+=arrow(cx+(r+l+2)*Math.cos(a),cy+(r+l+2)*Math.sin(a),cx+(r)*Math.cos(a),cy+r*Math.sin(a),WARM,2)}
  return o+text(W-12,36,`pressure ${num(f.p,0)} MPa`,'end',WARM)+text(W-12,62,'pull in the hub','end',MUTED)+text(W-12,80,`${num(f.s,0)} MPa`,'end',f.s>250?WARM:INK)+bar(W,212,'Torque without sliding',f.T/6,f.s>250?WARM:BLUE,num(f.T,2)+' kN·m')},
 talk:(s,f)=>f.s>250?'The inside of the hub starts to yield in a plain steel. More interference would not help much.':'The pressure grows evenly with the interference. A hub of twice the shaft diameter already gives 75% of what a huge hub can give.',
 goals:[['Pass on 2 kN·m or more with a pull below 200 MPa.',(s,f)=>f.T>=2&&f.s<200],['Let the hub yield, above 250 MPa.',(s,f)=>f.s>250]]});

export const fitLabs={'fit-cost':cosLab,'fit-grade':graLab,'fit-pairs':paiLab,'fit-row':rowLab,'fit-letter':letLab,'fit-sort':sorLab,'fit-chain':chaLab,'fit-setup':setLab,'fit-heat':heaLab,'fit-random':ranLab,'fit-check':scrLab,'fit-three':triLab,'fit-zone':zonLab,'fit-bonus':bonLab,'fit-press':preLab};
