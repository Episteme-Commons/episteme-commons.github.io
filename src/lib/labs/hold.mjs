// Figures to play with for Macaulay’s method, clamped beams, beams of uniform strength and Maxwell’s theorem.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const m2=v=>num(v,2)+' m',tenth=v=>num(v/10,1);

const EIb=4000,Lb=6,Pb=12;
const sagAt=(x,a)=>{const b=Lb-a;return (Pb*b*x*(Lb*Lb-b*b-x*x)/(6*Lb)+(x>a?Pb*(x-a)**3/6:0))/EIb*1000};
const macLab=kit([['a',2,10,266,'Place of the load',v=>num(v/2,1)+' m',1],['x',0,24,316,'Place where you look',v=>m2(v/4),1]],{
 title:'The bracket that switches on',hint:'Look along the beam. Pass the load.',H:342,start:{a:6,x:4},demo:u=>({a:8,x:Math.round(24*u)}),
 facts:({a,x})=>{const A=a/2,X=x/4,b=Lb-A,xm=A>=3?Math.sqrt((36-b*b)/3):6-Math.sqrt((36-A*A)/3);return {A,X,on:X>A,sag:sagAt(X,A),xm,top:sagAt(xm,A),RA:Pb*b/Lb}},
 pic(s,W,f){const x0=26,w=W-52,y=70,q=3.6,X=v=>x0+v/6*w,Y=v=>y+v*q;let o=line(x0,y,x0+w,y,MUTED,1.2,dash)+pathOf(range(0,6,60).map(v=>[X(v),Y(sagAt(v,f.A))]),BLUE,4)+arrow(X(f.A),18,X(f.A),y+sagAt(f.A,f.A)*q-4,WARM,3)+dot(X(0),y,INK,5)+dot(X(6),y,INK,5)+line(X(f.X),y,X(f.X),Y(f.sag),INK,1.6)+dot(X(f.X),Y(f.sag),WARM,5);
  return o+text(W-8,18,'12 kN','end',WARM)+text(12,150,`M = ${num(f.RA,1)} · x`,'start',INK)+text(120,150,f.on?`− 12 · (x − ${num(f.A,1)})`:'bracket is off: 0','start',f.on?WARM:MUTED)+text(12,176,`= ${num(f.RA*f.X-(f.on?Pb*(f.X-f.A):0),1)} kN·m`,'start',INK)+bar(W,216,'Sag here',f.sag/14,BLUE,num(f.sag,2)+' mm')},
 talk:(s,f)=>`The largest sag is ${num(f.top,2)} mm at ${num(f.xm,2)} m. It stays close to the middle, even if the load does not.`,
 goals:[['Pass the load, so that the bracket switches on.',(s,f)=>f.on],['Load at 5 m: look at the place of the largest sag (within 0.15 m).',(s,f)=>f.A===5&&Math.abs(f.X-f.xm)<=.15]]});

const fixLab=kit([['c',0,20,266,'How firmly the ends are held',v=>v*5+'%',1],['k',1,2,316,'Load of 24 kN',v=>v===1?'in the middle':'spread evenly',1]],{
 title:'From hinged to clamped',hint:'Tighten the clamps. The beam is 4 m long.',H:342,start:{c:0,k:2},demo:u=>({c:Math.round(20*wave(u)),k:2}),
 facts:({c,k})=>{const g=c/20,s=k===1?24:12,e=g*(k===1?12:8);return {e,mid:s-e,sag:1-g*(k===1?.75:.8),zero:k===1?e/12:(e?2-Math.sqrt(4-4*e/12):0)}},
 pic(s,W,f){const x0=30,w=W-60,y=96,X=v=>x0+v/4*w,q=2.9,M=v=>(s.k===1?12*Math.min(v,4-v):3*v*(4-v))-f.e,P=range(0,4,80).map(v=>[X(v),y-M(v)*q]);
  let o=line(x0,y,x0+w,y,INK,1.8)+fill([[X(0),y],...P,[X(4),y]],BLUE,.3)+pathOf(P,BLUE,2.6);if(s.c)o+=[f.zero,4-f.zero].map(v=>dot(X(v),y,WARM,5)).join('');
  return o+text(W/2,y-f.mid*q-8,`${num(f.mid,1)} kN·m`,'middle',BLUE)+text(x0,y+f.e*q+18,`−${num(f.e,1)}`,'middle',BLUE)+text(W/2,170,s.c?`bend changes side at ${num(f.zero,2)} m`:'hinged: no moment at the ends','middle',s.c?WARM:MUTED)+bar(W,216,'Sag, compared with hinged ends',f.sag,WARM,`${num(100*f.sag,0)}%`)},
 talk:(s,f)=>s.c===20?`Fully clamped. The dots are the points of contraflexure, where the moment is zero.`:'The clamps only lift the whole moment line. Its shape stays, because the load stays.',
 goals:[['Spread load: make the moments at the ends and in the middle equal.',(s,f)=>s.k===2&&Math.abs(f.e-f.mid)<.01],['Reduce the sag to a quarter with a load in the middle.',(s,f)=>s.k===1&&f.sag<=.25]]});

const SH=[['even bar',1,1],['width follows M',.5,1.5],['depth follows √M',2/3,2]];
const taperLab=kit([['k',1,3,266,'Shape',v=>SH[v-1][0],1],['x',0,20,316,'Place, from support to load',v=>v*5+'%',1]],{
 title:'Metal only where it works',hint:'Change the shape. The load stands in the middle.',H:342,start:{k:1,x:4},demo:u=>({k:2+(u>.5),x:Math.round(20*((2*u)%1))}),
 facts:({k,x})=>({s:k===1?x*5:x?100:0,mass:SH[k-1][1],sag:SH[k-1][2]}),
 pic(s,W,f){const x0=30,w=W-60,c=x0+w/2,g=t=>s.k===1?1:s.k===2?t:Math.sqrt(t),h=30,T=range(0,1,40),up=T.map(t=>[x0+t*w/2,s.k===3?92-2*h*g(t):62-h*g(t)]),mir=P=>P.map(([x,y])=>[2*c-x,y]).reverse(),lo=s.k===3?[[x0+w,92],[x0,92]]:[...up,...mir(up)].map(([x,y])=>[x,124-y]).reverse();
  const P=[...up,...mir(up),...lo],X=x0+s.x/20*w/2;return fill(P,BLUE,.35)+pathOf([...P,P[0]],INK,1.8)+line(X,24,X,100,WARM,2,dash)+text(12,16,s.k===3?'from the side':'from above','start',MUTED)+text(12,130,`metal ${num(100*f.mass,0)}%`,'start',INK)+text(W-12,130,`sag × ${num(f.sag,1)}`,'end',INK)+text(12,158,'stress at the surface, at the dashed line','start',WARM)+bar(W,192,'Compared with the limit',f.s/100,WARM,`${num(f.s,0)}%`)},
 talk:(s,f)=>s.k===1?'The even bar is fully used at one place only.':'Now every section reaches the limit at the same time. It saves metal but sags more. Near the support, real beams keep some metal for the shear force.',
 goals:[['Save half of the metal.',(s,f)=>f.mass<=.5],['Find where the even bar works at 60%.',(s,f)=>s.k===1&&f.s===60]]});

const infl=(a,x)=>{if(x>a)return infl(x,a);const b=1-a;return b*x*(1-b*b-x*x)/6*48};
const swapLab=kit([['a',1,9,266,'Load at',v=>tenth(v)+' L',1],['b',1,9,316,'Gauge at',v=>tenth(v)+' L',1]],{
 title:'Swap the load and the gauge',hint:'Move both. Compare the two beams.',H:342,start:{a:2,b:6},demo:u=>({a:2+Math.round(6*wave(u)),b:7}),
 facts:({a,b})=>({one:infl(a/10,b/10),two:infl(b/10,a/10)}),
 pic(s,W,f){const x0=26,w=W-52,X=t=>x0+t*w;let o='';[[s.a,s.b,44,BLUE],[s.b,s.a,124,WARM]].forEach(([p,g,y,c])=>{p/=10;g/=10;const Y=t=>y+infl(p,t)*30;o+=line(x0,y,x0+w,y,MUTED,1,dash)+pathOf(range(0,1,50).map(t=>[X(t),Y(t)]),c,3.4)+arrow(X(p),y-30,X(p),Y(p)-3,INK,2.4)+dot(X(0),y,INK,4)+dot(X(1),y,INK,4)+line(X(g),y,X(g),Y(g),c,2)+dot(X(g),Y(g),c,5)});
  return o+text(12,100,`gauge: ${num(f.one,3)}`,'start',BLUE)+text(12,180,`gauge: ${num(f.two,3)}`,'start',WARM)+bar(W,216,'Reading (both in the middle: 1)',f.one,BLUE,num(f.one,3))},
 talk:()=>'Two different bent shapes, but always the same reading. This is Maxwell’s theorem.',
 goals:[['Put load and gauge at different places, and read more than 0.85.',(s,f)=>s.a!==s.b&&f.one>.85],['Read less than 0.1.',(s,f)=>f.one<.1]]});

export const holdLabs={'hold-bracket':macLab,'hold-ends':fixLab,'hold-taper':taperLab,'hold-swap':swapLab};
