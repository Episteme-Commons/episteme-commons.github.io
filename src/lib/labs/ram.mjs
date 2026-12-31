// Figures to play with for piston pumps.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const rad=v=>v*Math.PI/180,deg=v=>v+'°',m1=v=>num(v/10,1)+' m';
const NAME=['','single acting','double acting','three cylinders'],PEAK=[0,Math.PI,Math.PI/2,Math.PI/3];
const now=(k,a)=>{const p=q=>Math.max(0,Math.sin(q));return k===1?p(a):k===2?Math.abs(Math.sin(a)):p(a)+p(a+2*Math.PI/3)+p(a+4*Math.PI/3)};
const flowLab=kit([['k',1,3,266,'Pump',v=>NAME[v],1],['a',0,720,316,'Crank angle',deg,15]],{
 title:'A flow that beats',hint:'Turn the crank. The mean flow is always 1.',H:342,start:{k:1,a:30},demo:u=>({k:1+Math.floor(u*2.99),a:snap(720*((3*u)%1),15)}),
 facts:({k,a})=>({q:now(k,rad(a))*PEAK[k],peak:PEAK[k]}),
 pic(s,W,f){const x0=34,y0=168,w=W-50,X=a=>x0+a/720*w,Y=q=>y0-q*22,c=[232,46],r=18,p=[c[0]+r*Math.cos(rad(s.a)),c[1]-r*Math.sin(rad(s.a))],px=c[0]-70+r*Math.cos(rad(s.a));let o=rect(118,30,72,32,MUTED,.2)+rect(px-32,31,8,30,INK,.7)+line(px-24,46,...p,INK,3)+`<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="${MUTED}" stroke-width="1.4"/>`+line(...c,...p,WARM,3)+dot(...p,WARM,4);
  const P=range(0,720,144).map(a=>[X(a),Y(now(s.k,rad(a))*PEAK[s.k])]);return o+box(x0,y0,w,78)+fill([[x0,y0],...P,[x0+w,y0]],BLUE,.25)+pathOf(P,BLUE,2.6)+line(x0,Y(1),x0+w,Y(1),WARM,1.6,dash)+text(x0-5,Y(1)+5,'1','end',WARM)+dot(X(s.a),Y(f.q),WARM)+text(x0+w,y0+15,'crank angle','end',MUTED)+text(12,20,'flow, mean = 1','start',MUTED)+bar(W,216,'Peak flow, mean = 1',f.peak/3.2,BLUE,num(f.peak,2))},
 talk:(s,f)=>s.k===1?'The piston delivers only on every other stroke, so the peak is π times the mean.':s.k===2?'Both sides of the piston pump. The peak falls to π/2 times the mean.':'Three cranks at 120° fill the gaps. The peak is only 5% above the mean.',
 goals:[['Find a pump whose peak is less than 1.2 times the mean.',(s,f)=>f.peak<1.2],['Single acting: find a moment without any flow.',(s,f)=>s.k===1&&f.q<1e-9]]});

const headLab=kit([['z',5,60,256,'Height above the lower tank',m1,5],['n',20,80,306,'Speed',v=>v+' rpm',2],['a',0,180,356,'Crank angle, suction stroke',deg,10]],{
 title:'Why the start of the stroke is critical',hint:'Raise the speed. The suction pipe is 5 m long.',H:382,start:{z:30,n:30,a:60},demo:u=>({z:30,n:48,a:snap(180*u,10)}),
 facts:({z,n,a})=>{const w=2*Math.PI*n/60,ha=4*5/9.81*w*w*.15,h=t=>10.3-z/10-ha*Math.cos(rad(t));return {ha,h:h(a),low:h(0),at:h}},
 pic(s,W,f){const x0=40,y0=168,w=W-58,X=t=>x0+t/180*w,Y=h=>clamp(y0-h*9,16,y0),P=range(0,180,60).map(t=>[X(t),Y(f.at(t))]);
  return box(x0,y0,w,148)+rect(x0,Y(2.5),w,y0-Y(2.5),WARM,.18)+line(x0,Y(10.3),x0+w,Y(10.3),MUTED,1.4,dash)+line(x0,Y(10.3-s.z/10),x0+w,Y(10.3-s.z/10),BLUE,1.4,dash)+pathOf(P,BLUE,3)+dot(X(s.a),Y(f.h),f.h<2.5?WARM:BLUE,6)+text(x0+w,Y(10.3)-6,'air pressure 10.3 m','end',MUTED)+text(x0+w-6,y0-8,'vapour forms','end',WARM)+text(x0,y0+15,'stroke starts','start',MUTED)+text(x0+w,y0+15,'ends','end',MUTED)+bar(W,212,'Head left at the start of the stroke',f.low/10.3,f.low<2.5?WARM:BLUE,num(f.low,1)+' m')},
 talk:(s,f)=>f.low<2.5?'The water column cannot follow the piston. It tears, vapour fills the gap, and the column strikes back. This is separation.':`At the start, the piston must pull the whole column along. This costs ${num(f.ha,1)} m of head. At the end, the column pushes by itself.`,
 goals:[['Let the column tear at the start of the stroke.',(s,f)=>f.low<2.5],['Run at 40 rpm or more, with at least 3 m of head left.',(s,f)=>s.n>=40&&f.low>=3]]});

const vesLab=kit([['k',1,2,266,'Pump',v=>NAME[v],1],['p',0,20,316,'Part of the pipe behind the vessel',v=>v*5+'%',1]],{
 title:'An air cushion calms the pipe',hint:'Put the air vessel close to the pump.',H:342,start:{k:1,p:4},demo:u=>({k:1,p:Math.round(20*wave(u))}),
 facts:({k,p})=>{const m=k===1?1/Math.PI:2/Math.PI,beat=k===1?2/(3*Math.PI):4/(3*Math.PI),full=1-m**3/beat;return {m,full,save:full*p/20}},
 pic(s,W,f){const x0=26,w=W-52,L=w-54,y=62,xv=x0+44+(1-s.p/20)*L;let o=rect(x0,y-20,34,40,INK,.25)+text(x0+17,y+36,'pump','middle',MUTED)+line(x0+34,y,x0+44+L,y,s.p<20?WARM:BLUE,7)+(s.p?line(xv,y,x0+44+L,y,BLUE,7):'')+(s.p?rect(xv-11,y-44,22,40,'#fff',1)+rect(xv-11,y-22,22,18,BLUE,.5)+text(xv,y-50,'air','middle',MUTED):'');
  const v=(k,t)=>k===1?Math.max(0,Math.sin(t)):Math.abs(Math.sin(t)),Y=q=>166-q*48,X=t=>x0+t/(4*Math.PI)*w;o+=pathOf(range(0,4*Math.PI,120).map(t=>[X(t),Y(v(s.k,t))]),WARM,2.2)+line(X(0),Y(f.m),X(4*Math.PI),Y(f.m),BLUE,2.4)+text(x0,186,'speed: before (warm) and behind it (blue)','start',MUTED);
  return o+bar(W,216,'Friction work saved',f.save,BLUE,num(100*f.save,1)+'%')},
 talk:(s,f)=>'Friction power grows with v³. A steady flow with the same mean needs far less of it than a beating one. '+(s.k===1?'Single acting: up to 84.8%.':'Double acting: up to 39.2%.'),
 goals:[['Save more than 80% of the friction work.',(s,f)=>f.save>.8],['Double acting: save as much as possible.',(s,f)=>s.k===2&&s.p===20]]});

export const ramLabs={'ram-flow':flowLab,'ram-suck':headLab,'ram-vessel':vesLab};
