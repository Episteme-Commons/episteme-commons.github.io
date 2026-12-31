// Figures to play with for stress and strain in three directions.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const mpa=v=>num(v,0)+' MPa',deg=v=>v+'°',rad=v=>v*Math.PI/180;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;

const cutLab=kit([['t',0,90,266,'Tilt away from z',deg,5],['p',0,90,316,'Turn from x to y',deg,5]],{
 title:'A cut in any direction',hint:'Turn the cut. The principal stresses are 100, 40 and −20 MPa.',H:342,start:{t:30,p:20},demo:u=>({t:snap(mix(20,80,wave(u)),5),p:snap(90*u,5)}),
 facts:({t,p})=>{const N=[Math.sin(rad(t))*Math.cos(rad(p)),Math.sin(rad(t))*Math.sin(rad(p)),Math.cos(rad(t))],S=[100,40,-20],s=N.reduce((a,v,i)=>a+S[i]*v*v,0),q=N.reduce((a,v,i)=>a+(S[i]*v)**2,0);return {N,s,q:Math.sqrt(q),tau:Math.sqrt(Math.max(0,q-s*s))}},
 pic(s,W,f){const c=[78,118],e=[[-40,26],[58,14],[0,-78]],A=v=>[c[0]+v[0]*e[0][0]+v[1]*e[1][0]+v[2]*e[2][0],c[1]+v[0]*e[0][1]+v[1]*e[1][1]+v[2]*e[2][1]];
  let o=[[1.1,0,0],[0,1.1,0],[0,0,1.1]].map((v,i)=>arrow(...c,...A(v),MUTED,1.6)+text(A(v)[0]+(i===1?9:i?10:-9),A(v)[1]+(i===2?4:6),'xyz'[i],'middle',MUTED)).join('');
  const a=rad(s.t),b=rad(s.p),U=[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),-Math.sin(a)],V=[-Math.sin(b),Math.cos(b),0],P=range(0,2*Math.PI,40).map(q=>A(f.N.map((v,i)=>.4*v+.5*(U[i]*Math.cos(q)+V[i]*Math.sin(q)))));o+=fill(P,BLUE,.3)+pathOf(P,BLUE,1.6)+arrow(...A(f.N.map(v=>v*.4)),...A(f.N.map(v=>v*1.15)),WARM,3);
  const X=v=>222+v*.6-24,y=98;o+=line(X(-34),y,X(120),y,INK,1.3)+circ(X(40),y,36,BLUE,.18)+circ(X(70),y,18,'#fff',.8)+circ(X(10),y,18,'#fff',.8)+dot(X(f.s),y-f.tau*.6,WARM,5)+text(X(40),y+52,'−20, 40, 100 MPa','middle',MUTED);
  return o+text(12,186,`σ = ${num(f.s,0)} MPa`,'start',INK)+text(W-12,186,`n = (${f.N.map(v=>num(v,2)).join(', ')})`,'end',WARM)+bar(W,216,'Shear stress on the cut',f.tau/60,WARM,num(f.tau,1)+' MPa')},
 talk:(s,f)=>f.tau<.5?'No shear stress: this is a principal plane.':'The force on the cut splits into σ along the normal and τ in the cut. The point always stays in the shaded area between the three circles.',
 goals:[['Find the cut with the largest shear stress, 60 MPa.',(s,f)=>f.tau>59.9],['Find a cut that shows only the 40 MPa.',(s,f)=>f.tau<.5&&Math.abs(f.s-40)<.5]]});

export const roots3=(a,b,c)=>{const q=a/3,p=Math.sqrt(Math.max(0,a*a/9-b/3)),r=(2*a**3/27-a*b/3+c)/2;if(p<1e-9)return [q,q,q];const h=Math.acos(clamp(r/p**3,-1,1))/3;return [0,1,2].map(k=>q+2*p*Math.cos(h-2*Math.PI*k/3)).sort((x,y)=>y-x)};
const cubLab=kit([['z',-60,60,256,'σz',mpa,10],['t',0,80,306,'τxy',mpa,10],['v',0,80,356,'τyz',mpa,10]],{
 title:'Three numbers, three roots',hint:'Change the state. σx = 80 and σy = 20 MPa stay.',H:382,start:{z:-20,t:30,v:0},demo:u=>({z:-20,t:snap(70*wave(u),10),v:20}),
 facts:({z,t,v})=>{const a=100+z,b=1600+20*z+80*z-t*t-v*v,c=80*(20*z-v*v)-t*t*z;return {a,b,c,r:roots3(a,b,c)}},
 pic(s,W,f){const x0=20,w=W-40,y=78,X=v=>x0+(v+120)/280*w,g=v=>v**3-f.a*v*v+f.b*v-f.c,Y=v=>y-clamp(g(v)/7000,-54,54);let o=line(x0,y,x0+w,y,INK,1.4)+pathOf(range(-120,160,110).map(v=>[X(v),Y(v)]),BLUE,2.6)+line(X(0),y-5,X(0),y+5,INK,1.4)+text(X(0),y+20,'0','middle',MUTED)+f.r.map(v=>dot(X(v),y,WARM,5.5)).join('');
  return o+text(12,154,`σ₁, σ₂, σ₃ = ${f.r.map(v=>num(v,0)).join(', ')} MPa`,'start',WARM)+text(12,178,`I₁ = ${num(f.a,0)},  I₂ = ${num(f.b,0)},  I₃ = ${num(f.c/1000,0)} · 10³`,'start',INK)+bar(W,212,'Largest shear stress',(f.r[0]-f.r[2])/200,WARM,num((f.r[0]-f.r[2])/2,0)+' MPa')},
 talk:(s,f)=>Math.abs(f.c)<1?'I₃ is zero, so one principal stress is zero. This is a plane state in some direction.':'The curve crosses zero at the three principal stresses. Their sum is I₁, and their product is I₃.',
 goals:[['Make one principal stress zero.',(s,f)=>Math.min(...f.r.map(Math.abs))<.5],['Bring the largest principal stress to 120 MPa or more.',(s,f)=>f.r[0]>=120]]});

const hookLab=kit([['x',-10,10,256,'σx',v=>mpa(v*20),1],['y',-10,10,306,'σy',v=>mpa(v*20),1],['z',-10,10,356,'σz',v=>mpa(v*20),1]],{
 title:'Pull one way, shrink two ways',hint:'Set three stresses on a steel cube. The change is shown much too large.',H:382,start:{x:5,y:0,z:0},demo:u=>({x:Math.round(8*wave(u)),y:0,z:Math.round(3*u)}),
 facts:({x,y,z})=>{const S=[x,y,z].map(v=>v*20),t=S[0]+S[1]+S[2],e=S.map(v=>(v-.3*(t-v))/.2);return {e,vol:e[0]+e[1]+e[2]}},
 pic(s,W,f){const m=e=>62*(1+e/3200),[a,d,h]=f.e.map(m),x=22,y=140,k=.5,q=[d*k,-d*k*.6],P=[[x,y],[x+a,y],[x+a,y-h],[x,y-h]],sh=p=>[p[0]+q[0],p[1]+q[1]];let o=fill(P,BLUE,.4)+pathOf([...P,P[0]],INK,1.6);const T=[P[3],sh(P[3]),sh(P[2]),P[2]],R=[P[1],sh(P[1]),sh(P[2]),P[2]];o+=fill(T,BLUE,.2)+pathOf(T,INK,1.6)+fill(R,BLUE,.3)+pathOf(R,INK,1.6)+text(x+a/2,y+16,'x','middle',MUTED)+text(x-8,y-h/2,'z','middle',MUTED)+text(x+a+q[0]/2+12,y+q[1]/2+8,'y','middle',MUTED);
  return o+f.e.map((v,i)=>{const yy=52+i*34,c=218;return text(158,yy+5,'ε'+'xyz'[i],'start',INK)+line(c,yy-11,c,yy+11,MUTED,1.2)+`<rect x="${n(Math.min(c,c+v*.022))}" y="${n(yy-7)}" width="${n(Math.abs(v)*.022)}" height="14" fill="${v<0?WARM:BLUE}"/>`}).join('')+text(12,178,`ε in 10⁻⁶: ${f.e.map(v=>num(v,0)).join(', ')}`,'start',INK)+bar(W,212,'Change of volume',Math.abs(f.vol)/1200,f.vol<0?WARM:BLUE,num(f.vol,0)+' · 10⁻⁶')},
 talk:(s,f)=>Math.abs(f.e[2])<.5&&(s.x||s.y)?'Plane strain: no stretch along z, so the material must push or pull there with σz = ν(σx + σy).':s.z===0&&(s.x||s.y)?'Plane stress: σz is zero, but the cube still changes its size along z.':'Each stress stretches its own direction and shrinks the two others by ν = 0.3 of it.',
 goals:[['Pull with σx = 200 MPa and allow no strain along z.',(s,f)=>s.x===10&&Math.abs(f.e[2])<.5],['Pull with σx ≥ 100 MPa, but keep the volume.',(s,f)=>s.x>=5&&Math.abs(f.vol)<.5]]});

export const cubeLabs={'cube-cut':cutLab,'cube-roots':cubLab,'cube-hooke':hookLab};
