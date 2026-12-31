// Figures to play with for double integrals.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const one=v=>num(v/10,1),pc=unit('%'),deg=v=>v+'°';
const inner=(x,y)=>4*y-y*y/2,vol=x=>x*x-x**3/24,VOL=vol(4);
const slabLab=kit([['x',2,40,266,'Place x of the slice',one,1],['p',0,100,316,'Inner integral, from y = 0 to x/2',pc,10]],{
 title:'First a slice, then all slices',hint:'Run the inner integral. Then move the slice. The height is 4 − y.',H:342,start:{x:10,p:50},demo:u=>u<.4?{x:20,p:snap(250*u,10)}:{x:Math.round(mix(2,40,(u-.4)/.6)),p:100},
 facts:({x,p})=>{const X=x/10,y=X/2*p/100;return {X,y,A:inner(X,y),full:inner(X,X/2),V:vol(X)}},
 pic(s,W,f){const x0=26,y0=150,k=26,X=v=>x0+v*k,Y=v=>y0-v*k*1.6;let o=fill([[X(0),Y(0)],[X(4),Y(0)],[X(4),Y(2)]],BLUE,.12)+fill([[X(0),Y(0)],[X(f.X),Y(0)],[X(f.X),Y(f.X/2)]],BLUE,.3)+box(x0,y0,112,104)+line(X(0),Y(0),X(4),Y(2),INK,1.8)+line(X(4),Y(0),X(4),Y(2),INK,1.4)+line(X(f.X),Y(0),X(f.X),Y(f.y),WARM,5)+text(X(4),y0+16,'x','end',MUTED)+text(x0-6,48,'y','end',MUTED)+text(x0+4,28,'seen from above','start',MUTED);
  const a=180,q=46,Z=v=>y0-v*24,R=v=>a+v*q;return o+box(a,y0,108,104)+fill([[R(0),Z(0)],[R(0),Z(4)],[R(f.y),Z(4-f.y)],[R(f.y),Z(0)]],WARM,.45)+line(R(0),Z(4),R(f.X/2),Z(4-f.X/2),INK,2)+line(R(f.X/2),Z(4-f.X/2),R(f.X/2),Z(0),INK,1.4,dash)+text(a+4,28,'the slice','start',MUTED)+text(a+108,y0+16,'y','end',MUTED)+text(12,186,`slice so far: ${num(f.A,2)} of ${num(f.full,2)}`,'start',WARM)+bar(W,216,'Sum of all slices up to here',f.V/VOL,BLUE,`${num(f.V,2)} of ${num(VOL,2)}`)},
 talk:(s,f)=>s.p<100?'Inside, x stands still. Only y runs.':'The inner result depends on x: it is the area of this slice, 2x − x²/8. The outer integral adds the slices.',
 goals:[['Finish the inner integral at x = 2.',(s,f)=>s.p===100&&s.x===20],['Collect half of the volume (within 5%).',(s,f)=>Math.abs(f.V/VOL-.5)<=.025]]});

const swapLab=kit([['d',1,2,266,'Strips',v=>v===1?'upright: dy first':'level: dx first',1],['p',5,95,316,'Place of the strip',pc,5]],{
 title:'The same area, cut two ways',hint:'Change the direction of the strips. Read the limits.',H:342,start:{d:1,p:20},demo:u=>({d:u<.5?1:2,p:snap(mix(5,95,(2*u)%1),5)}),
 facts:({d,p})=>{const t=p/100;if(d===1){const x=2*t;return {t:x,lo:x*x,hi:2*x,len:2*x-x*x}}const y=4*t;return {t:y,lo:y/2,hi:Math.sqrt(y),len:Math.sqrt(y)-y/2}},
 pic(s,W,f){const x0=30,y0=170,kx=62,ky=36,X=v=>x0+v*kx,Y=v=>y0-v*ky,P=range(0,2,40);let o=fill([...P.map(x=>[X(x),Y(x*x)]),[X(0),Y(0)]],BLUE,.25)+box(x0,y0,140,150)+pathOf(P.map(x=>[X(x),Y(x*x)]),BLUE,2.6)+line(X(0),Y(0),X(2),Y(4),INK,2.2)+text(X(1.42),Y(1.3),'y = x²','start',BLUE)+text(X(.72),Y(2.3),'y = 2x','end',INK);
  o+=s.d===1?line(X(f.t),Y(f.lo),X(f.t),Y(f.hi),WARM,5):line(X(f.lo),Y(f.t),X(f.hi),Y(f.t),WARM,5);const a=s.d===1?['y from x²','to 2x','x from 0 to 2']:['x from y/2','to √y','y from 0 to 4'];
  return o+text(W-8,40,'inner:','end',MUTED)+text(W-8,60,a[0],'end',WARM)+text(W-8,80,a[1],'end',WARM)+text(W-8,110,'outer:','end',MUTED)+text(W-8,130,a[2],'end',BLUE)+text(W-8,164,'area 4/3','end',INK)+bar(W,216,'Length of this strip',f.len,WARM,num(f.len,2))},
 talk:(s,f)=>s.d===1?'An upright strip starts on the lower curve and ends on the upper one. Its limits are functions of x.':'A level strip goes from left to right. The same curves must now be solved for x: from x = y/2 to x = √y.',
 goals:[['Find the longest level strip.',(s,f)=>s.d===2&&f.len>.4999],['Find the longest upright strip.',(s,f)=>s.d===1&&f.len>.9999]]});

const polLab=kit([['r',5,35,256,'Inner radius',one,5],['h',2,10,306,'Width dr',one,1],['a',10,90,356,'Angle dθ',deg,5]],{
 title:'Why dx·dy becomes r·dr·dθ',hint:'Move the patch outwards. Its angle stays.',H:382,start:{r:10,h:5,a:30},demo:u=>({r:snap(mix(5,30,wave(u)),5),h:5,a:40}),
 facts:({r,h,a})=>{const R=r/10,H=h/10,t=a*Math.PI/180;return {R,H,t,A:((R+H)**2-R*R)/2*t,no:H*t,mid:R+H/2}},
 pic(s,W,f){const c=[34,168],k=32,p=(r,t)=>[c[0]+r*k*Math.cos(t),c[1]-r*k*Math.sin(t)],P=[...range(0,f.t,24).map(t=>p(f.R,t)),...range(f.t,0,24).map(t=>p(f.R+f.H,t))];let o=box(...c,160,150);for(let r=1;r<=4;r++)o+=pathOf(range(0,Math.PI/2,30).map(t=>p(r,t)),MUTED,.8);
  return o+line(...c,...p(f.R+f.H,f.t),MUTED,1.2,dash)+fill(P,WARM,.5)+pathOf([...P,P[0]],INK,1.6)+text(W-8,40,`dr·dθ = ${num(f.no,3)}`,'end',MUTED)+text(W-8,64,`middle r = ${num(f.mid,2)}`,'end',INK)+text(W-8,88,`r·dr·dθ = ${num(f.mid*f.no,3)}`,'end',WARM)+bar(W,212,'Real area of the patch',f.A/6,WARM,num(f.A,3))},
 talk:(s,f)=>`One side is dr. The other is an arc of the length r·dθ, so it grows with r. Without the factor r, the area is wrong by a factor of ${num(1/f.mid,2)}.`,
 goals:[['Find a patch where the factor r makes no difference (within 5%).',(s,f)=>Math.abs(f.mid-1)<=.05],['Make a patch of 2 or more with an angle of 45° or less.',(s,f)=>f.A>=2&&s.a<=45]]});

export const twiceLabs={'twice-slice':slabLab,'twice-order':swapLab,'twice-patch':polLab};
