// Figures to play with for loads beside the middle and for columns that buckle.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const mm=unit(' mm'),kN=unit(' kN'),m1=v=>num(v,1)+' m',mpa=v=>num(v,0)+' MPa';
const PI2=Math.PI**2,Est=200000;

const offLab=kit([['e',0,50,256,'Load beside the middle',mm,5],['b',90,240,306,'Width of the block',mm,30],['P',50,300,356,'Load',kN,50]],{
 title:'Push beside the middle',hint:'Move the load towards the edge.',H:382,start:{e:30,b:120,P:150},demo:u=>({e:snap(50*wave(u),5),b:150,P:200}),
 facts:({e,b,P})=>{const s=P*1000/(b*100);return {s,hi:s*(1+6*e/b),lo:s*(1-6*e/b),k:b/6}},
 pic(s,W,f){const c=150,q=.75,h=s.b*q/2,k=1.1,y=118,Y=v=>y+clamp(v*k,-26,72);let o=rect(c-h,54,2*h,52,MUTED,.35)+rect(c-h/3,54,2*h/3,52,BLUE,.18)+arrow(c+s.e*q,18,c+s.e*q,53,WARM,3)+line(c,48,c,110,MUTED,1,dash)+line(c-h,y,c+h,y,INK,1.6);
  const z=f.lo<0?c-h+2*h*(-f.lo)/(f.hi-f.lo):c-h;o+=fill([[z,y],[c+h,y],[c+h,Y(f.hi)],...(f.lo<0?[]:[[c-h,Y(f.lo)]])],BLUE,.45)+(f.lo<0?fill([[c-h,y],[z,y],[c-h,Y(f.lo)]],WARM,.6):'');
  return o+text(W-6,186,`${num(f.hi,1)} MPa`,'end',BLUE)+text(6,186,(f.lo<0?'pull ':'')+num(Math.abs(f.lo),1)+' MPa','start',f.lo<0?WARM:BLUE)+text(6,30,'middle third: blue','start',BLUE)+bar(W,216,'Largest pressure',f.hi/60,BLUE,`${num(1+6*s.e/s.b,2)} × P/A`)},
 talk:(s,f)=>f.lo<-1e-9?'The far edge is pulled. Mortar or loose soil would open there.':Math.abs(f.lo)<1e-9?'The load stands exactly at the end of the middle third. The far edge carries nothing.':'The load is inside the middle third, so every point is pressed.',
 goals:[['Free the block of pull, with the load 30 mm or more from the middle.',(s,f)=>f.lo>=-1e-9&&s.e>=30],['Make the largest pressure three times P/A or more.',(s,f)=>f.hi>=3*f.s-1e-9]]});

const clipBy=(P,g)=>{const o=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=g(p),b=g(q);if(a<0)o.push(p);if(a<0!==b<0){const t=a/(a-b);o.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}});return o};
const size=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-p[1]*q[0]},0))/2;
const kernLab=kit([['x',-60,60,266,'Load to the right',mm,5],['y',-90,90,316,'Load upwards',mm,5]],{
 title:'The safe diamond',hint:'Move the load over the section of 120 × 180 mm.',H:342,start:{x:40,y:20},demo:u=>({x:snap(35*Math.cos(2*Math.PI*u),5),y:snap(45*Math.sin(2*Math.PI*u),5)}),
 facts:({x,y})=>{const g=([a,b])=>1+12*x*a/14400+12*y*b/32400,P=clipBy([[-60,-90],[60,-90],[60,90],[-60,90]],g);return {P,part:size(P)/21600,lo:1-Math.abs(x)/20-Math.abs(y)/30,hi:1+Math.abs(x)/20+Math.abs(y)/30}},
 pic(s,W,f){const c=100,y0=98,q=.92,M=p=>[c+p[0]*q,y0-p[1]*q];return rect(c-60*q,y0-90*q,120*q,180*q,BLUE,.22)+fill(f.P.map(M),WARM,.45)+pathOf([[-20,0],[0,30],[20,0],[0,-30],[-20,0]].map(M),INK,2)+line(c-60*q,y0,c+60*q,y0,MUTED,1,dash)+line(c,y0-90*q,c,y0+90*q,MUTED,1,dash)+dot(...M([s.x,s.y]),WARM,6)+text(W-8,40,'blue: pressed','end',BLUE)+text(W-8,60,'warm: pulled','end',WARM)+text(W-8,110,'diamond:','end',INK)+text(W-8,130,'b/3 by d/3','end',INK)+bar(W,216,'Pulled part of the section',f.part,WARM,`${num(100*f.part,0)}%`)},
 talk:(s,f)=>f.lo>=-1e-9?'The load is inside the diamond, so nothing is pulled.':`One corner is pulled with ${num(-f.lo,1)} × P/A. The opposite corner is pressed with ${num(f.hi,1)} × P/A.`,
 goals:[['Press every point, with the load off both lines.',(s,f)=>f.lo>=-1e-9&&s.x&&s.y],['Let more than 30% of the section be pulled.',(s,f)=>f.part>.3]]});

const Ibow=Math.PI*20**4/64,Pbow=PI2*Est*Ibow/4e6;
const bent=(x,y0,y1,a,k=40)=>range(0,1,k).map(t=>[x+a*Math.sin(Math.PI*t),mix(y0,y1,t)]);
const bowLab=kit([['P',0,45,266,'Load from above',v=>num(v*100,0)+' N',1],['F',5,40,316,'Finger from the side',v=>v+' N',5]],{
 title:'When does it stop coming back?',hint:'A steel rod, 2 m long and 20 mm thick. Raise the load.',H:342,start:{P:5,F:10},demo:u=>({P:Math.round(38*wave(u)),F:20}),
 facts:({P,F})=>{const r=P*100/Pbow,s0=F*8e9/(48*Est*Ibow);return {r,s0,amp:r<1?1/(1-r):Infinity,sag:r<1?s0/(1-r):Infinity}},
 pic(s,W,f){const x=92,a=Math.min(f.sag*1.6,96);let o=line(x,34,x,180,MUTED,1.2,dash)+pathOf(bent(x,34,180,a),f.r>=1?WARM:BLUE,5)+dot(x,34,INK,4)+dot(x,180,INK,4)+arrow(x,4,x,28,WARM,2+f.r*2)+arrow(30,107,x-8,107,INK,1.6);
  return o+text(W-8,40,f.r<1?`sag ${num(f.sag,1)} mm`:'it buckles','end',f.r<1?BLUE:WARM)+text(W-8,62,`finger alone ${num(f.s0,1)} mm`,'end',MUTED)+text(W-8,84,f.r<1?`× ${num(f.amp,1)}`:'no limit','end',INK)+bar(W,216,'Part of the Euler load',f.r,f.r>=1?WARM:BLUE,`${num(100*f.r,0)}%`)},
 talk:(s,f)=>f.r>=1?'Now the straight form is not stable. Any small touch lets the rod bow out.':'The load makes every sag larger. At the Euler load, 3.88 kN, the rod has no stiffness left against a push from the side.',
 goals:[['Let the load make the sag five times larger, without buckling.',(s,f)=>f.r<1&&f.amp>=5],['Reach the Euler load.',(s,f)=>f.r>=1]]});

const strutLab=kit([['L',5,60,266,'Length',v=>m1(v/10),1],['d',20,100,316,'Diameter',mm,5]],{
 title:'Crushed or buckled?',hint:'Make the steel bar longer.',H:342,start:{L:30,d:40},demo:u=>({L:Math.round(mix(8,50,wave(u))),d:50}),
 facts:({L,d})=>{const Pe=PI2*Est*Math.PI*d**4/64/(L*100)**2/1000,Pc=250*Math.PI*d*d/4000;return {Pe,Pc,P:Math.min(Pe,Pc),lam:L*400/d,bow:Pe<Pc}},
 pic(s,W,f){const h=20+s.L*2.3,x=74,w=3+s.d*.13,k=Math.log10;let o=pathOf(bent(x,176-h,176,f.bow?18:0),f.bow?WARM:BLUE,w)+line(30,177,120,177,INK,2)+arrow(x,176-h-20,x,176-h-3,WARM,3);
  return o+text(W-8,40,`buckles at ${num(f.Pe,0)} kN`,'end',f.bow?WARM:MUTED)+text(W-8,62,`yields at ${num(f.Pc,0)} kN`,'end',f.bow?MUTED:BLUE)+text(W-8,96,f.bow?'buckling comes first':'crushing comes first','end',INK)+text(W-8,130,`L/k = ${num(f.lam,0)}`,'end',INK)+bar(W,216,'Used strength of the steel',f.P/f.Pc,f.bow?WARM:BLUE,mpa(f.P/f.Pc*250))},
 talk:(s,f)=>f.bow?'A stronger steel would not help here, since only E and the shape count.':'The bar is stocky. Euler’s formula promises more than the steel can carry, so it no longer counts.',
 goals:[['Carry 100 kN over 3 m or more.',(s,f)=>f.P>=100&&s.L>=30],['Find a bar that yields and buckles at nearly the same load (within 10%).',(s,f)=>Math.abs(f.Pe/f.Pc-1)<=.1]]});

const ENDS=[['one end free',2],['hinged at both ends',1],['one clamped, one hinged',1/Math.SQRT2],['clamped at both ends',.5]];
const form=[t=>1-Math.cos(Math.PI*t/2),t=>Math.sin(Math.PI*t),t=>{const a=4.4934;return (Math.sin(a*(1-t))-(1-t)*Math.sin(a))/-1.4+0},t=>(1-Math.cos(2*Math.PI*t))/2];
const endsLab=kit([['k',1,4,266,'Ends',v=>ENDS[v-1][0],1],['L',1,8,316,'Length',v=>v+' m',1]],{
 title:'What the ends do',hint:'Change the ends. The bar is steel, 60 mm thick.',H:342,start:{k:2,L:4},demo:u=>({k:1+Math.floor(u*3.99),L:4}),
 facts:({k,L})=>{const Le=ENDS[k-1][1]*L;return {Le,Pe:PI2*Est*Math.PI*60**4/64/(Le*1000)**2/1000}},
 pic(s,W,f){const x=84,h=40+s.L*13,y0=178,g=form[s.k-1],top=y0-h,P=range(0,1,50).map(t=>[x+30*Math.abs(g(t))*(s.k===3?.75:1),y0-h*t]);
  const cl=y=>rect(x-22,y,44,7,MUTED,.7),hi=y=>dot(x,y,INK,5);let o=line(x,y0,x,top,MUTED,1.2,dash)+pathOf(P,WARM,5);o+=s.k===2?hi(y0):cl(y0);if(s.k===2||s.k===3)o+=hi(top);if(s.k===4)o+=cl(top-7);
  return o+text(W-8,80,`Le = ${num(ENDS[s.k-1][1],2)} · L`,'end',INK)+text(W-8,102,`= ${num(f.Le,2)} m`,'end',INK)+bar(W,216,'Euler load',Math.min(1,f.Pe/320),BLUE,num(f.Pe,0)+' kN')},
 talk:(s,f)=>s.k===2?'Hinged ends give one half wave over the full length. This is the case to compare with.':`This bar buckles like a hinged one of ${num(f.Le,2)} m. The load is ${num(1/ENDS[s.k-1][1]**2,2)} times that of hinged ends.`,
 goals:[['Let a bar of 6 m or more carry as much as a hinged one of 3 m.',(s,f)=>s.L>=6&&f.Pe>=139],['Find how a bar of 2 m buckles like a hinged one of 4 m.',(s,f)=>s.L===2&&f.Le===4]]});

const slendLab=kit([['l',20,240,266,'Slenderness Le/k',unit(''),5],['S',200,400,316,'Yield stress',unit(' MPa'),25]],{
 title:'Two failures, one curve',hint:'Move along the slenderness.',H:342,start:{l:160,S:250},demo:u=>({l:snap(mix(30,220,wave(u)),5),S:250}),
 facts:({l,S})=>{const e=PI2*Est/l**2,a=S/(PI2*Est);return {e,a,r:S/(1+a*l*l),lim:Math.PI*Math.sqrt(Est/S)}},
 pic(s,W,f){const x0=40,y0=168,w=W-56,H=140,X=l=>x0+l/250*w,Y=v=>y0-Math.min(v,420)/420*H,R=range(5,250,60),e=R.filter(l=>PI2*Est/l**2<=420);
  return box(x0,y0,w,H+4)+pathOf([[X(0),Y(s.S)],[X(f.lim),Y(s.S)]],INK,2)+pathOf([Math.PI*Math.sqrt(Est/420),...e].map(l=>[X(l),Y(PI2*Est/l**2)]),WARM,2.4)+pathOf(R.map(l=>[X(l),Y(s.S/(1+f.a*l*l))]),BLUE,3)+line(X(f.lim),y0,X(f.lim),Y(s.S),MUTED,1.2,dash)+dot(X(s.l),Y(f.r),BLUE)+dot(X(s.l),Y(Math.min(f.e,s.S)),WARM)+text(x0-4,Y(s.S)+5,String(s.S),'end',MUTED)+text(X(f.lim),y0+15,num(f.lim,0),'middle',MUTED)+text(W-8,24,'Euler','end',WARM)+text(W-8,42,'Rankine','end',BLUE)+text(W-8,60,'yield','end',INK)+text(x0+w,y0+15,'Le/k','end',MUTED)+bar(W,216,'Critical stress by Rankine',f.r/s.S,BLUE,mpa(f.r))},
 talk:(s,f)=>s.l>f.lim*1.3?'A slender bar. Rankine comes close to Euler, and the yield stress hardly matters.':s.l<f.lim*.7?'A stocky bar. Euler’s stress is above the yield stress, so his formula does not count.':'Near the limit both failures act together. Real bars carry clearly less than either of the two lines.',
 goals:[['Go where Euler’s stress equals the yield stress (within 5%).',(s,f)=>Math.abs(f.e/s.S-1)<=.05],['Find a bar where a yield stress of 400 MPa brings a critical stress below 60 MPa.',(s,f)=>s.S===400&&f.r<60]]});

const hollLab=kit([['k',0,90,266,'Inner by outer diameter',v=>num(v/100,2),2],['L',2,6,316,'Length',v=>v+' m',1]],{
 title:'The same metal, further out',hint:'Hollow the bar. Its area stays 2000 mm².',H:342,start:{k:0,L:4},demo:u=>({k:snap(84*wave(u),2),L:4}),
 facts:({k,L})=>{const c=k/100,D=Math.sqrt(8000/Math.PI/(1-c*c)),I=2000*D*D*(1+c*c)/16,Pe=PI2*Est*I/(L*1000)**2/1000;return {D,t:D*(1-c)/2,Pe,P:Math.min(Pe,500),x:(1+c*c)/(1-c*c)}},
 pic(s,W,f){const q=1.05,r=f.D/2*q,ri=r*s.k/100,c=92,y=98,ring=`<path d="M${n(c-r)} ${y}a${n(r)} ${n(r)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2*r)} 0Z${ri>1?`M${n(c-ri)} ${y}a${n(ri)} ${n(ri)} 0 1 0 ${n(2*ri)} 0a${n(ri)} ${n(ri)} 0 1 0 ${n(-2*ri)} 0Z`:''}" fill-rule="evenodd" fill="${BLUE}" fill-opacity=".5" stroke="${INK}" stroke-width="1.6"/>`;
  return ring+text(W-8,36,`D = ${num(f.D,0)} mm`,'end',INK)+text(W-8,58,s.k?`wall ${num(f.t,1)} mm`:'solid','end',INK)+text(W-8,92,`Euler: × ${num(f.x,1)}`,'end',BLUE)+text(W-8,114,f.Pe>500?'yields at 500 kN':'buckles first','end',f.Pe>500?WARM:MUTED)+bar(W,216,'Load it can carry',f.P/500,BLUE,num(f.P,0)+' kN')},
 talk:(s,f)=>f.t<4?'The wall is so thin now that it can fold by itself, which this simple formula does not see.':'Metal far from the middle gives more I for the same mass. This is why bicycle frames and masts are tubes.',
 goals:[['Carry three times the load of the solid bar, with a wall of at least 8 mm.',(s,f)=>f.x>=3&&f.t>=8],['Make the tube yield before it buckles.',(s,f)=>f.Pe>500]]});

const Icr=Math.PI*60**4/64,Pcr=PI2*Est*Icr/4e6/1000,Acr=Math.PI*900,Zcr=Math.PI*60**3/32;
const loadAt=a=>{let lo=0,hi=Math.min(Pcr,250*Acr/1000);for(let i=0;i<50;i++){const P=(lo+hi)/2;P*1000/Acr+P*1000*a/(1-P/Pcr)/Zcr<250?lo=P:hi=P}return lo};
const crookLab=kit([['P',1,31,266,'Load',v=>v*10+' kN',1],['a',1,20,316,'First bow of the bar',mm,1]],{
 title:'No bar is quite straight',hint:'A steel bar of 2 m and 60 mm. Raise the load.',H:342,start:{P:8,a:4},demo:u=>({P:Math.round(mix(1,24,wave(u))),a:4}),
 facts:({P,a})=>{const p=P*10,amp=1/(1-p/Pcr),s=p*1000/Acr+p*1000*a*amp/Zcr;return {amp,s,bow:a*amp,max:loadAt(a)}},
 pic(s,W,f){const x0=40,y0=168,w=W-56,H=132,X=v=>x0+Math.min(v,60)/60*w,Y=p=>y0-p/340*H,R=range(0,1,60).map(t=>{const b=s.a+t*(60-s.a);return [X(b),Y(Pcr*(1-s.a/b))]});
  return box(x0,y0,w,H+6)+line(x0,Y(Pcr),x0+w,Y(Pcr),WARM,1.8,dash)+pathOf(R,BLUE,3)+dot(X(f.bow),Y(s.P*10),f.s>=250?WARM:BLUE,6)+text(x0+w,Y(Pcr)-6,'Euler 314 kN','end',WARM)+text(x0+w,y0+15,'bow in the middle, 60 mm','end',MUTED)+text(x0+w,y0-10,`yields at ${num(f.max,0)} kN`,'end',INK)+bar(W,216,'Largest stress, limit 250 MPa',f.s/250,f.s>=250?WARM:BLUE,mpa(f.s))},
 talk:(s,f)=>f.s>=250?'The inner side yields, although the load is still below Euler’s value.':`The load has made the bow ${num(f.amp,1)} times larger. The stress grows faster than the load.`,
 goals:[['Let the bar yield with less than 200 kN.',(s,f)=>f.s>=250&&s.P<20],['Carry 250 kN without yielding.',(s,f)=>s.P>=25&&f.s<250]]});

export const postLabs={'post-off':offLab,'post-kern':kernLab,'post-bow':bowLab,'post-strut':strutLab,'post-ends':endsLab,'post-slender':slendLab,'post-hollow':hollLab,'post-crook':crookLab};
