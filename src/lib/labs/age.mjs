// Figures to play with for age hardening, cast irons and fibres in resin.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const circ=(x,y,r,c='none',o=1,s=INK,w=1.2)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const span=h=>h<1?num(h*60,0)+' min':h<48?num(h,h<10?1:0)+' h':num(h/24,0)+' days';
const topAt=T=>1.25-(T-160)*.0278,topS=T=>310-(T-160)*.7,strength=(T,l)=>140+(topS(T)-140)*Math.exp(-(((l-topAt(T))/(l<topAt(T)?1.1:1.5))**2));
const PTS=Array.from({length:60},(_,i)=>[(i*.7548777+.2)%1,(i*.5698403+.3)%1]);
const ageLab=kit([['T',120,240,266,'Temperature of the oven',v=>v+' °C',5],['l',-10,30,316,'Time in the oven',v=>span(10**(v/10)),1]],{
 title:'Bake the alloy, but not too long',hint:'Let the time run. The alloy was heated to 530 °C and quenched before.',H:342,start:{T:175,l:-6},demo:u=>({T:180,l:Math.round(mix(-10,28,u))}),
 facts:({T,l})=>{const L=l/10,p=topAt(T);return {L,p,S:strength(T,L),top:topS(T),x:L-p,hours:10**L}},
 pic(s,W,f){const x0=40,y0=168,w=150,X=l=>x0+(l+1)/4*w,Y=S=>y0-(S-120)/240*140;let o=box(x0,y0,w,146)+pathOf(range(-1,3,80).map(l=>[X(l),Y(strength(s.T,l))]),BLUE,3)+dot(X(f.L),Y(f.S),WARM,6)+text(x0+6,26,'strength','start',BLUE)+text(x0+w,y0+15,'time','end',MUTED)+text(x0-5,Y(300)+5,'300','end',MUTED)+text(x0-5,Y(200)+5,'200','end',MUTED);
  const q=clamp((f.x+2)/2,0,1),k=f.x<0?Math.round(8+52*q):Math.round(60/(1+f.x*2.2)),r=f.x<0?1.2+1.6*q:2.8*Math.cbrt(1+f.x*4);o+=rect(208,40,80,100,MUTED,.15)+PTS.slice(0,k).map(([a,b])=>circ(214+a*68,46+b*88,r,WARM,.8)).join('')+text(248,158,f.x<-.35?'still tiny':f.x<=.35?'fine and dense':'few and coarse','middle',INK);
  return o+bar(W,216,'Yield stress',f.S/340,f.x>.35?WARM:BLUE,num(f.S,0)+' MPa')},
 talk:(s,f)=>f.x<-.35?'Atoms are still gathering. The particles are too small and too few to stop the dislocations.':f.x<=.35?'The peak: many fine particles stand close together. Dislocations cannot cut them or squeeze between them.':'Overaged: large particles grew at the cost of small ones. The gaps are wide again, so the metal gets softer.',
 goals:[['Reach more than 300 MPa.',(s,f)=>f.S>300],['Overage the alloy until it falls below 200 MPa.',(s,f)=>f.x>0&&f.S<200]]});

const IRON=[['white',0,'no graphite: all carbon sits in hard carbide',500,.2],['grey',200,'graphite as flakes: sharp notches everywhere',180,.6],['malleable',350,'graphite as rough clusters, made by long heating',150,10],['nodular',450,'graphite as balls, made by a little magnesium',170,15]];
const ironLab=kit([['k',1,4,240,'Cast iron',v=>IRON[v-1][0],1]],{
 title:'The shape of the graphite',hint:'Change the iron. Black is graphite.',H:266,start:{k:1},demo:u=>({k:1+Math.floor(u*3.99)}),
 facts:({k})=>({e:IRON[k-1][4],hb:IRON[k-1][3]}),
 pic(s,W,f){let o=rect(24,14,130,130,MUTED,.12);const at=i=>[36+PTS[i][0]*106,26+PTS[i][1]*106];if(s.k===1)for(let i=0;i<34;i++){const [x,y]=at(i),a=i*2.4;o+=line(x-9*Math.cos(a),y-9*Math.sin(a),x+9*Math.cos(a),y+9*Math.sin(a),MUTED,4)}
  if(s.k===2)for(let i=0;i<22;i++){const [x,y]=at(i),a=i*2.1;o+=`<path d="M${n(x-10*Math.cos(a))} ${n(y-10*Math.sin(a))}Q${n(x+5*Math.sin(a))} ${n(y-5*Math.cos(a))} ${n(x+10*Math.cos(a))} ${n(y+10*Math.sin(a))}" fill="none" stroke="${INK}" stroke-width="2.4"/>`}
  if(s.k===3)for(let i=0;i<9;i++){const [x,y]=at(i*3);for(let j=0;j<6;j++)o+=circ(x+4.5*Math.cos(j*1.05),y+4.5*Math.sin(j*1.05),3.4,INK)}if(s.k===4)for(let i=0;i<14;i++)o+=circ(...at(i*2),5.4,INK);
  return o+text(170,40,IRON[s.k-1][0]+' iron','start',INK)+text(170,66,`about ${f.hb} HB`,'start',MUTED)+text(170,92,s.k===2?'damps vibration':s.k===1?'resists wear':s.k===3?'thin, tough parts':'like steel','start',BLUE)+text(170,112,s.k===2?'easy to cut':s.k===1?'cannot be cut':s.k===3?'pipe fittings':'crankshafts','start',BLUE)+bar(W,186,'Stretch before it breaks, about',f.e/20,f.e<2?WARM:BLUE,num(f.e,1)+'%')},
 talk:(s,f)=>IRON[s.k-1][2][0].toUpperCase()+IRON[s.k-1][2].slice(1)+'. The values are typical ones.',
 goals:[['Choose an iron for the bed of a lathe.',(s)=>s.k===2],['Choose the iron with the largest stretch.',(s)=>s.k===4]]});

const fibLab=kit([['V',0,70,266,'Share of fibres',v=>v+'%',5],['k',1,2,316,'Fibre in resin',v=>v===1?'glass, 72 GPa':'carbon, 230 GPa',1]],{
 title:'Along or across the fibres',hint:'Add fibres. The resin has 3.5 GPa.',H:342,start:{V:20,k:1},demo:u=>({V:snap(65*wave(u),5),k:2}),
 facts:({V,k})=>{const v=V/100,F=k===1?72:230,m=3.5,r=v*(k===1?2.55:1.8)+(1-v)*1.2,a=v*F+(1-v)*m;return {a,c:1/(v/F+(1-v)/m),r,s:a/r,load:v*F/a}},
 pic(s,W,f){let o=rect(24,24,110,96,MUTED,.12);const k=Math.round(s.V/5),h=96/Math.max(k,1);for(let i=0;i<k;i++)o+=fill([[24,24+h*i+h*.5-2.6],[134,24+h*i+h*.5-2.6],[134,24+h*i+h*.5+2.6],[24,24+h*i+h*.5+2.6]],s.k===1?BLUE:INK,.75);
  return o+arrow(136,72,166,72,WARM,3)+arrow(79,122,79,150,BLUE,3)+text(174,64,'along','start',WARM)+text(174,84,num(f.a,1)+' GPa','start',WARM)+text(92,148,`across: ${num(f.c,1)} GPa`,'start',BLUE)+text(12,184,`fibres carry ${num(100*f.load,0)}%`,'start',INK)+text(W-12,184,`density ${num(f.r,2)} g/cm³`,'end',MUTED)+bar(W,216,'Stiffness for its mass (steel: 25)',f.s/110,WARM,num(f.s,0))},
 talk:()=>'Along the fibres, both stretch equally, so the stiffnesses add by their share. Across, both carry the same stress, so the soft resin decides.',
 goals:[['Beat the stiffness of steel per mass, by three times or more.',(s,f)=>f.s>=75],['Let the glass fibres carry more than 90% of the load.',(s,f)=>s.k===1&&f.load>.9]]});

export const ageLabs={'age-oven':ageLab,'age-iron':ironLab,'age-fibre':fibLab};
