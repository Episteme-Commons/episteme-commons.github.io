// Figures to play with for flat belts and V-belts.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const deg=v=>v+'°',rad=v=>v*Math.PI/180,mm=unit(' mm');
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;

const gripLab=kit([['t',120,240,256,'Angle of contact',deg,10],['u',10,50,306,'Friction coefficient',v=>num(v/100,2),5],['g',0,1,356,'Belt',v=>v?'V-belt, 38° groove':'flat',1]],{
 title:'What the wedge does',hint:'Change the angle, the friction and the belt.',H:382,start:{t:160,u:30,g:0},demo:u=>({t:160,u:30,g:u>.5?1:0}),
 facts:({t,u,g})=>{const mu=u/100/(g?Math.sin(rad(19)):1),r=Math.exp(mu*rad(t));return {mu,r,use:1-1/r}},
 pic(s,W,f){const c=[84,92],r=44,a=rad(s.t),p=q=>[c[0]+r*Math.cos(q),c[1]+r*Math.sin(q)],arc=range(Math.PI/2-(a-Math.PI)/2-Math.PI+0,Math.PI/2+(a-Math.PI)/2,40).map(q=>q),A=range(-Math.PI/2,-Math.PI/2-a,60).map(q=>p(q+(a-Math.PI)/2)),e0=A[0],e1=A[A.length-1],q0=-Math.PI/2+(a-Math.PI)/2,q1=q0-a,T=(e,q,sg,l)=>[e[0]-sg*Math.sin(q)*l,e[1]+sg*Math.cos(q)*l];
  let o=circ(...c,r,BLUE,.18)+dot(...c,INK,3)+pathOf(A,WARM,4.5)+arrow(...e0,...T(e0,q0,1,66),WARM,4.5)+arrow(...e1,...T(e1,q1,-1,30+30/f.r),MUTED,2.6);
  const x=212,y=66;o+=s.g?pathOf([[x-34,y],[x-22,y],[x-10,y+36],[x+10,y+36],[x+22,y],[x+34,y]],INK,2)+fill([[x-20,y+3],[x+20,y+3],[x+11,y+30],[x-11,y+30]],WARM,.5):line(x-34,y+22,x+34,y+22,INK,2)+rect(x-24,y+13,48,9,WARM,.5);
  return o+text(x,y+62,s.g?'pressed into the wedge':'flat belt','middle',MUTED)+text(x,y+84,`working μ = ${num(f.mu,2)}`,'middle',INK)+text(W-8,34,`T₁/T₂ = ${num(f.r,1)}`,'end',WARM)+bar(W,212,'Useful part of the tight side',f.use,BLUE,`${num(100*f.use,0)}%`)},
 talk:(s,f)=>s.g?'The sides of the groove press with 1/sin 19° = 3.1 times the force. So a V-belt acts as if the friction were three times larger.':'Beyond this ratio, the belt slips. Friction and angle stand in the exponent, so both count a lot.',
 goals:[['Use 90% or more of the tight side.',(s,f)=>f.use>=.9],['Reach a ratio of 3 or more with a flat belt.',(s,f)=>!s.g&&f.r>=3]]});

const speedLab=kit([['v',5,60,266,'Speed of the belt',v=>v+' m/s',1],['m',4,12,316,'Mass of 1 m of belt',v=>num(v/10,1)+' kg',1]],{
 title:'Too fast is no good',hint:'Run the belt faster. It bears 1500 N.',H:342,start:{v:15,m:6},demo:u=>({v:Math.round(mix(5,55,wave(u))),m:6}),
 facts:({v,m})=>{const P=v=>Math.max(0,1500-m/10*v*v)*(1-1/3)*v/1000,Tc=m/10*v*v,vb=Math.sqrt(1500/3/(m/10));return {P:P(v),Tc,vb,best:P(vb),at:P}},
 pic(s,W,f){const x0=34,y0=166,w=W-50,X=v=>x0+v/62*w,Y=P=>y0-P/30*140;return box(x0,y0,w,146)+pathOf(range(0,62,80).map(v=>[X(v),Y(f.at(v))]),BLUE,3)+line(X(f.vb),y0,X(f.vb),Y(f.best),MUTED,1.4,dash)+dot(X(s.v),Y(f.P),WARM,6)+text(x0+6,28,'power, T₁/T₂ = 3','start',BLUE)+text(x0+w,y0+15,'speed','end',MUTED)+text(X(f.vb),y0+15,num(f.vb,0),'middle',MUTED)+bar(W,216,'Pull lost to the turning, of 1500 N',f.Tc/1500,WARM,num(f.Tc,0)+' N')},
 talk:(s,f)=>f.Tc>=1500?'The belt needs all its strength to stay on its curve. No power is left.':`The power is ${num(f.P,1)} kW. It is largest when a third of the strength holds the belt on its curve: at ${num(f.vb,0)} m/s, ${num(f.best,1)} kW.`,
 goals:[['Find the largest power (within 1%).',(s,f)=>f.P>=.99*f.best],['Run so fast that no power is left.',(s,f)=>f.P<=0]]});

const wrapLab=kit([['D',100,500,256,'Large pulley',mm,20],['d',80,240,306,'Small pulley',mm,20],['c',400,1200,356,'Distance of the shafts',mm,50]],{
 title:'The small pulley slips first',hint:'Move the shafts apart.',H:382,start:{D:400,d:120,c:500},demo:u=>({D:400,d:120,c:snap(mix(450,1200,wave(u)),50)}),
 facts:({D,d,c})=>{const a=Math.asin(clamp((D-d)/2/c,-1,1)),th=Math.PI-2*Math.abs(a);return {a,th:th*180/Math.PI,L:2*c*Math.cos(a)+Math.PI*(D+d)/2+a*(D-d),i:D/d}},
 pic(s,W,f){const k=Math.min(.17,(W-24)/(s.c+(s.D+s.d)/2)),R=s.D/2*k,r=s.d/2*k,x1=12+R,y=92,x2=x1+s.c*k,t=(x,r,sg)=>[x+r*Math.sin(f.a),y+sg*r*Math.cos(f.a)];return circ(x1,y,R,BLUE,.2)+circ(x2,y,r,WARM,.35)+dot(x1,y,INK,3)+dot(x2,y,INK,3)+line(...t(x1,R,-1),...t(x2,r,-1),INK,3)+line(...t(x1,R,1),...t(x2,r,1),INK,3)+text(12,182,`length ${num(f.L/1000,2)} m`,'start',MUTED)+text(W-12,182,`ratio ${num(f.i,1)}`,'end',MUTED)+bar(W,212,'Contact on the smaller pulley',f.th/180,f.th<150?WARM:BLUE,num(f.th,0)+'°')},
 talk:(s,f)=>f.th<150?'Little contact, little grip. Move the shafts apart, or press a tensioner on the slack side.':'With this contact, the belt has a good grip. The smaller pulley always decides.',
 goals:[['Give a ratio of 4 or more a contact of at least 160°.',(s,f)=>f.i>=4&&f.th>=160],['Get the same contact on both pulleys.',(s,f)=>s.D===s.d]]});

export const beltLabs={'belt-grip':gripLab,'belt-fast':speedLab,'belt-wrap':wrapLab};
