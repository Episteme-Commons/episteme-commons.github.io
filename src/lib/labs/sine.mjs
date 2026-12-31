// Figures to play with for Fourier series.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const PI=Math.PI,cnt=unit(''),NM=['square','saw','triangle'];
const F=[x=>Math.sin(x)>=0?1:-1,x=>{const y=((x+PI)%(2*PI)+2*PI)%(2*PI)-PI;return y/PI},x=>Math.asin(Math.sin(x))*2/PI];
const co=(k,m)=>k===1?(m%2?4/PI/m:0):k===2?2/PI/m*(m%2?1:-1):(m%2?8/PI/PI/m/m*(m%4===1?1:-1):0);
const sumTo=(k,N,x)=>{let s=0;for(let m=1;m<=N;m++)s+=co(k,m)*Math.sin(m*x);return s};
const sq=[0,1,1/3,1/3];
const addLab=kit([['k',1,3,266,'Shape',v=>NM[v-1],1],['N',1,31,316,'Highest wave',v=>'sin '+(v>1?v:'')+'x',2]],{
 title:'Build a corner from smooth waves',hint:'Add more waves.',H:342,start:{k:1,N:1},demo:u=>({k:1,N:1+2*Math.floor(u*12)}),
 facts:({k,N})=>{let e=0;for(let m=1;m<=N;m++)e+=co(k,m)**2/2;let top=0;for(let i=1;i<400;i++)top=Math.max(top,sumTo(k,N,i/400*PI));return {miss:1-e/sq[k],top}},
 pic(s,W,f){const x0=16,w=W-32,y=96,h=58,X=t=>x0+t/(4*PI)*w,Y=v=>y-v*h;let P=[];for(let i=0;i<=400;i++){const t=i/400*4*PI;P.push([X(t),Y(F[s.k-1](t+1e-6))])}return line(x0,y,x0+w,y,INK,1.2)+pathOf(P,MUTED,1.8)+pathOf(range(0,4*PI,420).map(t=>[X(t),Y(sumTo(s.k,s.N,t))]),BLUE,2.6)+text(16,184,`largest value ${num(f.top,2)}`,'start',INK)+bar(W,216,'Part of the energy still missing',f.miss,WARM,num(100*f.miss,1)+'%')},
 talk:(s,f)=>s.k===3?'The triangle has no jump, so its waves shrink with 1/n². A few are enough.':'At a jump, the waves shrink only with 1/n. The overshoot near the jump gets narrower, but it stays at about 9% of the jump.',
 goals:[['Build the triangle with less than 1% missing.',(s,f)=>s.k===3&&f.miss<.01],['Build the square with less than 5% missing.',(s,f)=>s.k===1&&f.miss<.05]]});

const siftLab=kit([['k',1,3,266,'Shape',v=>NM[v-1],1],['m',1,8,316,'Test wave',v=>'sin '+(v>1?v:'')+'x',1]],{
 title:'How much of this wave is inside?',hint:'Change the test wave. Look at the product.',H:342,start:{k:1,m:1},demo:u=>({k:1,m:1+Math.floor(u*5.99)}),
 facts:({k,m})=>({b:co(k,m)}),
 pic(s,W,f){const x0=16,w=W-32,X=t=>x0+t/(2*PI)*w,y1=44,y2=134,h=28,T=range(0,2*PI,240),g=t=>F[s.k-1](t+1e-6)*Math.sin(s.m*t);return line(x0,y1,x0+w,y1,MUTED,1)+pathOf(T.map(t=>[X(t),y1-h*F[s.k-1](t+1e-6)]),INK,2)+pathOf(T.map(t=>[X(t),y1-h*Math.sin(s.m*t)]),BLUE,2)+fill([[X(0),y2],...T.map(t=>[X(t),y2-h*Math.max(0,g(t))]),[X(2*PI),y2]],BLUE,.45)+fill([[X(0),y2],...T.map(t=>[X(t),y2-h*Math.min(0,g(t))]),[X(2*PI),y2]],WARM,.55)+line(x0,y2,x0+w,y2,INK,1.2)+text(16,98,'product: plus (blue), minus (warm)','start',MUTED)+text(16,186,Math.abs(f.b)<1e-9?'plus and minus cancel':f.b>0?'plus wins':'minus wins','start',INK)+bar(W,216,'Coefficient b = area/π',Math.abs(f.b)/1.3,f.b<0?WARM:BLUE,num(f.b,3))},
 talk:(s,f)=>Math.abs(f.b)<1e-9?'This wave is not in the shape at all. The symmetry of the shape cancels it.':'Other waves in the shape cancel against the test wave over a full period. Only its own part is left.',
 goals:[['Find a wave that is not in the square.',(s,f)=>s.k===1&&Math.abs(f.b)<1e-9],['Find a negative coefficient.',(s,f)=>f.b<-.01]]});

const halfSum=(k,N,x)=>{let s=k===1?0:PI/2;for(let m=1;m<=N;m++)s+=k===1?2/m*(m%2?1:-1)*Math.sin(m*x):(m%2?-4/PI/m/m*Math.cos(m*x):0);return s};
const halfLab=kit([['k',1,2,266,'Continue the line',v=>v===1?'odd: only sines':'even: only cosines',1],['N',1,21,316,'Highest wave',cnt,2]],{
 title:'You choose the other half',hint:'Only the middle part, 0 to π, is given: y = x.',H:342,start:{k:1,N:3},demo:u=>({k:u<.5?1:2,N:1+2*Math.floor(((2*u)%1)*8)}),
 facts:({k,N})=>({err:Math.max(...range(0,PI,120).map(x=>Math.abs(x-halfSum(k,N,x))))/PI,end:halfSum(k,N,PI)}),
 pic(s,W,f){const c=W/2-40,k=32,y=100,X=t=>c+t*k,Y=v=>y-v*22,g=t=>{const q=((t+PI)%(2*PI)+2*PI)%(2*PI)-PI;return s.k===1?q:Math.abs(q)},P=range(-3.3,5.6,300);return fill([[X(0),24],[X(PI),24],[X(PI),178],[X(0),178]],BLUE,.12)+line(8,y,W-8,y,INK,1.2)+pathOf(P.map(t=>[X(t),Y(g(t+1e-6))]),MUTED,1.8)+pathOf(P.map(t=>[X(t),Y(halfSum(s.k,s.N,t))]),BLUE,2.6)+line(X(0),Y(0),X(PI),Y(PI),INK,2.4,dash)+text(X(PI/2),172,'given','middle',INK)+bar(W,216,'Largest error between 0 and π',f.err,f.err>.2?WARM:BLUE,num(100*f.err,0)+'%')},
 talk:(s,f)=>s.k===1?'The odd way jumps at π. There, every sum of sines gives zero, the middle of the jump, and never π.':'The even way has only corners and no jump. So the sum comes close everywhere, and fast.',
 goals:[['Bring the error below 4% everywhere.',(s,f)=>f.err<.04],['Try 15 waves or more with sines only.',(s,f)=>s.k===1&&s.N>=15]]});

export const sineLabs={'sine-add':addLab,'sine-sift':siftLab,'sine-half':halfLab};
