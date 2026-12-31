// Figures to play with for measuring: gauges, angles, threads, light, roughness.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const mm=unit(' mm'),um=unit(' µm'),rad=Math.PI/180;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const Phi=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p};
const NOISE=[.3,-1.1,.8,-.2,1.6,-.7,.1,-1.8,1.2,-.4,.6,-.9,2.1,-.1,-1.4,.9,.2,-.6,1.1,-.8,.5,-.3,-1.2,.7,1.4,-.5,0,-1.6,.4,-1.0,.8,1.0,-.2,.3,-.9,1.7,-1.3,.1,.6,-1.1];

const scatterLab=kit([['b',-10,10,256,'The instrument is off by',um,1],['s',1,6,306,'Scatter',um,1],['k',1,40,356,'Number of readings',v=>v+'',1]],{
 title:'What does the mean remove?',hint:'Take more readings. The true size is 0.',H:382,start:{b:6,s:4,k:3},demo:u=>({b:6,s:4,k:1+Math.round(39*u)}),
 facts:({b,s,k})=>{const R=NOISE.slice(0,k).map(z=>b+s*z);return {R,m:R.reduce((a,c)=>a+c,0)/k,u:s/Math.sqrt(k)}},
 pic(s,W,f){const X=v=>W/2+v*6.6,y=160,C={};let o=line(12,y,W-12,y,INK,1.6)+line(X(0),36,X(0),y+6,BLUE,2.4)+text(X(0),28,'true size','middle',BLUE);for(const r of f.R){const q=Math.round(r);C[q]=(C[q]||0)+1;o+=dot(clamp(X(q),14,W-14),y-C[q]*11+3,MUTED,4.6)}return o+line(X(f.m),60,X(f.m),y+6,WARM,2.6)+text(clamp(X(f.m),40,W-40),180,'mean','middle',WARM)+rect(X(f.m-f.u),y+1,2*f.u*6.6,5,WARM,.7)+bar(W,212,'Error of the mean',Math.abs(f.m)/12,WARM,num(f.m,1)+' µm')},
 talk:(s,f)=>`The scatter of the mean is s/√n = ${num(f.u,1)} µm. More readings make it small. But the ${Math.abs(s.b)} µm of the instrument stay in every reading.`,
 goals:[['Take 20 readings or more. The error stays above 4 µm.',(s,f)=>s.k>=20&&Math.abs(f.m)>4],['Compare with a gauge block: remove the error of the instrument.',(s,f)=>s.b===0]]});

const warmLab=kit([['T',10,40,256,'Temperature',v=>v+' °C',1],['L',20,500,306,'Length',mm,20],['m',0,2,356,'Part, with a steel scale',v=>['steel','aluminium','glass ceramic'][v],1]],{
 title:'A warm part lies',hint:'Warm the room. The scale of steel gets warm, too.',H:382,start:{T:20,L:100,m:0},demo:u=>({T:Math.round(mix(20,38,wave(u))),L:200,m:1}),
 facts:({T,L,m})=>{const a=[11.5,23,0][m];return {p:L*a*(T-20)/1000,e:L*(a-11.5)*(T-20)/1000}},
 pic(s,W,f){const x0=26,k=(W-80)/500,l=s.L*k,g=clamp(f.p*.35,-30,40),q=clamp(s.L*11.5*(s.T-20)/1000*.35,-30,40);return rect(x0,60,l,30,BLUE,.3)+rect(x0+l+Math.min(0,g),60,Math.abs(g),30,WARM,.7)+text(x0,50,'part','start',BLUE)+rect(x0,110,l,16,MUTED,.3)+rect(x0+l+Math.min(0,q),110,Math.abs(q),16,WARM,.5)+range(0,1,10).map(t=>line(x0+t*l,110,x0+t*l,118,INK,1)).join('')+text(x0,144,'scale of steel','start',MUTED)+text(W-14,34,`the part grows by ${num(f.p,1)} µm`,'end',INK)+text(x0,176,'copper: growth, drawn larger','start',WARM)+bar(W,212,'Error of the reading',Math.abs(f.e)/60,WARM,num(f.e,1)+' µm')},
 talk:(s,f)=>s.m===0?'Part and scale grow together, so the reading is right. This only works if both have the same temperature.':s.T===20?'At 20 °C all sizes hold. Change the temperature.':'Part and scale grow differently. The error is L·Δα·ΔT.',
 goals:[['Make an error of 20 µm or more.',(s,f)=>Math.abs(f.e)>=20],['Warm the room to 30 °C or more, without any error.',(s,f)=>s.T>=30&&Math.abs(f.e)<1e-9]]});

const goLab=kit([['d',-15,50,256,'Size of the hole: 25 mm +',um,1],['b',0,40,306,'The hole is bent by',um,2],['g',0,1,356,'GO gauge',v=>v?'as long as the hole':'short',1]],{
 title:'Two gauges, one answer',hint:'Allowed: 0 to +33 µm. Make the hole larger.',H:382,start:{d:-8,b:0,g:1},demo:u=>({d:Math.round(mix(-12,46,wave(u))),b:0,g:1}),
 facts:({d,b,g})=>{const go=g?d-b>=0:d>=0,no=d<33;return {go,no,ok:go&&no,really:d-b>=0&&d<=33}},
 pic(s,W,f){const H=(x,go)=>{const r=26,k=.28,e=s.d*k,c=y=>s.b*k*4*((y-60)/100)*(1-(y-60)/100)*1.6,L=[],R=[];for(let y=60;y<=160;y+=5){L.push([x-r-e/2+c(y),y]);R.push([x+r+e/2+c(y),y])}
   const fits=go?f.go:!f.no,len=go&&s.g?100:26,y1=fits?62:58-len;let o=fill([[x-52,60],...L,[x-52,160]],BLUE,.35)+fill([[x+56,60],...R,[x+56,160]],BLUE,.35)+pathOf(L,INK,1.8)+pathOf(R,INK,1.8);o+=rect(x-r+1.5,Math.max(16,y1),2*r-3,len-Math.max(0,16-y1),go?WARM:MUTED,.65);return o+text(x,182,go?(fits?'GO enters':'GO stops'):(fits?'NO-GO enters':'NO-GO stops'),'middle',(go?fits:!fits)?BLUE:WARM)};
  return H(78,true)+H(W-78,false)+bar(W,212,f.ok?'The gauges say: good':'The gauges say: bad',1,f.ok?BLUE:WARM,f.really===f.ok?'and it is true':'but it is wrong')},
 talk:(s,f)=>f.ok&&!f.really?'A short GO gauge goes around the bend. The shaft will not. So GO must be as long as the hole.':!f.go?'GO does not enter. The hole is too small, or bent. Cut a little more.':!f.no?'NO-GO enters. The hole is too large. This part is lost.':'GO enters and NO-GO stops. The hole is good.',
 goals:[['Make a good hole.',(s,f)=>f.ok&&f.really],['Deceive the gauges with a bent hole.',(s,f)=>f.ok&&!f.really]]});

const barLab=kit([['q',2,80,256,'Angle',v=>v+'°',1],['L',0,1,306,'Sine bar',v=>v?'200 mm':'100 mm',1],['e',0,20,356,'Error of the blocks',um,1]],{
 title:'An angle made of blocks',hint:'Make the angle steeper.',H:382,start:{q:20,L:0,e:4},demo:u=>({q:Math.round(mix(5,78,wave(u))),L:0,e:5}),
 facts:({q,L,e})=>{const l=L?200:100;return {h:l*Math.sin(q*rad),s:e/1000/(l*Math.cos(q*rad))*206265}},
 pic(s,W,f){const l=128,x0=40,y0=160,x=x0+l*Math.cos(s.q*rad),y=y0-l*Math.sin(s.q*rad)*.98;let o=line(14,y0+7,W-14,y0+7,INK,2);const h=y0-y;for(let i=0;i<4;i++)o+=rect(x-13,y0+7-(i+1)*h/4,26,h/4,BLUE,.3);const u=[Math.sin(s.q*rad),Math.cos(s.q*rad)];return o+fill([[x0-u[0]*7-8*u[1],y0-u[1]*7+8*u[0]],[x-u[0]*7+8*u[1],y-u[1]*7-8*u[0]],[x-u[0]*20+8*u[1],y-u[1]*20-8*u[0]],[x0-u[0]*20-8*u[1],y0-u[1]*20+8*u[0]]],WARM,.6)+circ(x0,y0,7,MUTED,.8)+circ(x,y,7,MUTED,.8)+text(W-12,60,`blocks ${num(f.h,3)}`,'end',BLUE)+text(W-12,80,'mm high','end',BLUE)+bar(W,212,'Error of the angle',f.s/100,f.s>20?WARM:BLUE,num(f.s,1)+'″')},
 talk:(s,f)=>s.q>45?'Above 45° the height hardly changes with the angle, so a small error of the blocks becomes a large one. Measure the other angle, 90° − θ.':'h = L·sin θ. The error of the angle is dh/(L·cos θ), so a longer bar is better.',
 goals:[['See how bad it gets: more than 40″ of error.',(s,f)=>f.s>40],['Set 40° or more with an error below 5″, blocks off by 3 µm or more.',(s,f)=>s.q>=40&&s.e>=3&&f.s<5]]});

const SH=[['sine wave',2/Math.PI,x=>Math.sin(2*Math.PI*x)],['triangles',.5,x=>1-4*Math.abs((x+.25)%1-.5)],['steps',1,x=>x%1<.5?1:-1],['one deep scratch',null,x=>{const c=Math.abs(x%4-2);return c<.25?-(1-c/.25)*1.88+.12:.12}]];
const roughLab=kit([['h',2,40,266,'Total height',um,1],['f',0,3,316,'Form of the surface',v=>SH[v][0],1]],{
 title:'One number, many surfaces',hint:'Change the form, and look at Ra.',H:342,start:{h:10,f:0},demo:u=>({h:16,f:Math.floor(u*3.99)}),
 facts:({h,f})=>{let r=SH[f][1];if(r===null){let a=0;for(let i=0;i<4000;i++)a+=Math.abs(SH[3][2](i/1000));r=a/4000}return {Ra:r*h/2}},
 pic(s,W,f){const x0=20,w=W-40,y=100,k=1.55*s.h,P=range(0,4,400).map(x=>[x0+x/4*w,y-SH[s.f][2](x+1e-9)*k]);return fill([...P,[x0+w,172],[x0,172]],BLUE,.25)+pathOf(P,INK,2)+line(x0,y,x0+w,y,WARM,1.6,dash)+rect(x0,y-f.Ra*3.1,w,f.Ra*6.2,WARM,.12)+text(x0+w,28,'mean line and ± Ra','end',WARM)+bar(W,216,'Ra',f.Ra/20,WARM,num(f.Ra,2)+' µm')},
 talk:(s,f)=>s.f===3?'Ra is small, but there is a deep scratch. A crack can start there. Ra does not tell you.':'Ra is the mean distance from the mean line. Triangles give a quarter of the total height, steps give half of it.',
 goals:[['Get Ra of 1.6 µm or less with a total height of 6 µm or more.',(s,f)=>f.Ra<=1.6&&s.h>=6],['Get the largest Ra from a height of 20 µm or less.',(s,f)=>s.f===2&&s.h===20]]});

const wireLab=kit([['p',10,60,266,'Pitch of the thread',v=>num(v/10,1)+' mm',5],['w',5,45,316,'Wire',v=>num(v/10,1)+' mm',1]],{
 title:'Where does the wire touch?',hint:'Look for the wire that touches at the pitch line.',H:342,start:{p:30,w:22},demo:u=>({p:30,w:Math.round(mix(15,30,wave(u)))}),
 facts:({p,w})=>{const P=p/10,D=w/10;return {best:P/2/Math.cos(Math.PI/6),dM:3*D-.866025*P,off:(D-P/2/Math.cos(Math.PI/6))/2*1,D,P}},
 pic(s,W,f){const p=88,k=p/f.P,y=104,H=.6495*p*.98/2*1.05,x=W/2,P=range(12,W-12,274).map(X=>{const t=(((X-x)/p+.5)%1+1)%1;return [X,y+H*(1-4*Math.abs(t-.5))]});const r=f.D/2*k,c=y+.433*p-2*r,tx=r*Math.cos(Math.PI/6),ty=c+r/2;return fill([...P,[W-12,176],[12,176]],BLUE,.28)+pathOf(P,INK,2)+line(12,y,W-12,y,MUTED,1.6,dash)+text(W-12,32,'dashed: pitch line','end',MUTED)+circ(x,c,r,WARM,.5)+dot(x-tx,ty,INK,4)+dot(x+tx,ty,INK,4)+bar(W,216,'Size over wires − pitch diameter',Math.abs(f.dM)/12,WARM,num(f.dM,2)+' mm')},
 talk:(s,f)=>Math.abs(f.D/f.best-1)<.04?'The best wire: w = p/(2·cos 30°) = 0.577·p. An error of the thread angle hardly matters now.':f.D<f.best?'The wire touches below the pitch line, so an error of the angle changes the reading. Take a thicker one.':'The wire touches above the pitch line. Take a thinner one.',
 goals:[['Find the best wire (within 4%).',(s,f)=>Math.abs(f.D/f.best-1)<.04],['Find it for a pitch of 5 mm or more.',(s,f)=>s.p>=50&&Math.abs(f.D/f.best-1)<.04]]});

const stripeLab=kit([['a',2,40,266,'Slope of the glass',v=>num(v/2,1)+'″',1],['b',-10,10,316,'Error of the part',v=>num(v/20,2)+' µm',1]],{
 title:'Light draws a map',hint:'Make the part hollow or raised. Light of 0.6 µm.',H:342,start:{a:16,b:0},demo:u=>({a:16,b:Math.round(9*Math.sin(2*Math.PI*u))}),
 facts:({a,b})=>({d:.3/(a/2/206265)/1000,k:b/20/.3}),
 pic(s,W,f){const x0=24,w=W-48,y0=28,h=120,per=f.d/40*w,g=[];for(let i=-6;i<60;i++){const L=range(-1,1,20).map(q=>[x0+(i+.5)*per+f.k*per*(1-q*q),y0+h/2+q*h/2]);if(L.some(p=>p[0]<x0||p[0]>x0+w))continue;g.push(pathOf(L,INK,Math.min(9,per*.4)))}return rect(x0,y0,w,h,BLUE,.18)+g.join('')+text(x0,168,`stripes every ${num(f.d,1)} mm`,'start',INK)+text(x0+w,168,'face 40 mm wide','end',MUTED)+bar(W,216,'Bend, in distances of stripes',Math.abs(f.k)/2,WARM,num(Math.abs(f.k),2))},
 talk:(s,f)=>s.b===0?'Straight, even stripes: the part is flat. From one stripe to the next, the gap grows by half a wavelength, 0.3 µm.':`The stripes bend by ${num(Math.abs(f.k),2)} of their distance, so the middle is off by ${num(Math.abs(f.k),2)} × 0.3 = ${num(Math.abs(s.b)/20,2)} µm. The slope of the glass does not matter.`,
 goals:[['Bend the stripes by exactly one distance.',(s,f)=>Math.abs(Math.abs(f.k)-1)<1e-6],['Get stripes 10 mm apart or more.',(s,f)=>f.d>=10]]});

const shareLab=kit([['t',10,100,256,'Tolerance of the hole',um,5],['g',0,20,306,'Tolerance of each gauge',v=>v+'%',1],['w',0,20,356,'Room for wear of GO',v=>v+'%',1]],{
 title:'The gauge takes its share',hint:'Give the gauges a tolerance.',H:382,start:{t:40,g:0,w:0},demo:u=>({t:40,g:Math.round(15*wave(u)),w:Math.round(10*wave(u))}),
 facts:({t,g,w})=>({G:t*g/100,Wr:t*w/100,left:t*(1-(2*g+w)/100),share:1-(2*g+w)/100}),
 pic(s,W,f){const y0=166,H=136,p=q=>y0-q*H,x=30,b=70;return rect(x,p(1),b,H,BLUE,.3)+text(x+b/2,182,'hole','middle',BLUE)+rect(130,p((s.w+s.g)/100),50,s.g/100*H,WARM,.8)+rect(130,p(s.w/100),50,s.w/100*H,MUTED,.35)+text(155,182,'GO','middle',WARM)+rect(190,p(1),50,s.g/100*H,WARM,.8)+text(212,182,'NO-GO','middle',WARM)+line(x+b,p(0),W-14,p(0),MUTED,1.2,dash)+line(x+b,p(1),W-14,p(1),MUTED,1.2,dash)+rect(266,p(1-s.g/100),12,f.share*H,BLUE,.7)+text(W-8,182,'shop','end',BLUE)+bar(W,212,'Left for the shop',f.share,BLUE,num(f.left,1)+' µm')},
 talk:(s,f)=>s.g===0?'A gauge without a tolerance cannot be made.':'The zones of the gauges lie inside the tolerance of the part. So no bad part passes, but some good parts are sent back. Usual: 10% for each gauge. Only GO wears, since it enters each good hole.',
 goals:[['Use the common rule: 10% for each gauge, 5% or more for wear.',(s,f)=>s.g===10&&s.w>=5],['Leave the shop less than half of the tolerance.',(s,f)=>f.share<.5]]});

const abbeLab=kit([['a',0,60,266,'Distance of scale and part',mm,5],['q',0,20,316,'Tilt of the jaw',v=>num(v/2,1)+'′',1]],{
 title:'The scale should lie in line',hint:'Tilt the jaw.',H:342,start:{a:40,q:0},demo:u=>({a:40,q:Math.round(20*wave(u))}),
 facts:({a,q})=>({e:a*Math.tan(q/2/60*rad)*1000,c:100*(1-Math.cos(q/2/60*rad))*1000}),
 pic(s,W,f){const y0=62,t=s.q*.012,x=W*.68,Y=y0+18+s.a*1.35;let o=rect(20,y0-12,W-40,14,MUTED,.35);for(let i=0;i<22;i++)o+=line(24+i*11.5,y0+2,24+i*11.5,y0-(i%5?4:9),INK,1);const J=(y,d)=>[x-(y-y0)*Math.tan(t)+d,y];o+=rect(28,y0+2,16,102,INK,.45)+fill([J(y0-14,-8),J(y0-14,14),J(166,14),J(166,-8)],INK,.5)+rect(44,Y-9,J(Y,-8)[0]-44,18,BLUE,.5)+text((44+x)/2,Y+4,'part','middle',INK);return o+text(20,34,'scale','start',MUTED)+arrow(W-26,y0+4,W-26,Y,WARM,2.4)+arrow(W-26,Y,W-26,y0+4,WARM,2.4)+text(W-32,Math.max(Y+22,y0+20)>184?184:Math.max(Y+22,y0+20),`${s.a} mm`,'end',WARM)+bar(W,216,'Error of the reading',f.e/180,WARM,num(f.e,1)+' µm')},
 talk:(s,f)=>s.a===0?'Part and scale lie in one line, as in a micrometer. The tilt now changes the reading only by the cosine: far below 1 µm.':'The error is distance × tilt. This is Abbe’s rule: a caliper breaks it, a micrometer keeps it.',
 goals:[['Tilt by 5′ or more, with an error below 1 µm.',(s,f)=>s.q>=10&&f.e<1],['Make an error of 100 µm or more.',(s,f)=>f.e>=100]]});

const coneLab=kit([['R',20,40,256,'Diameter of the large ball',mm,2],['r',10,30,306,'Diameter of the small ball',mm,2],['h',20,80,356,'Distance of the centres',mm,2]],{
 title:'Two balls find the angle',hint:'Move the balls apart.',H:382,start:{R:30,r:20,h:30},demo:u=>({R:30,r:16,h:snap(mix(26,76,wave(u)),2)}),
 facts:({R,r,h})=>{const s=(R-r)/2/h;return {s,a:Math.asin(clamp(s,-1,1))/rad,ok:R>r&&h>=(R+r)/2}},
 pic(s,W,f){const k=1.05,x=96,yb=150-s.r/2*k*.4,yt=yb-s.h*k,a=Math.max(0,f.a)*rad,e=y=>s.r/2*k/Math.cos(a)+(yb-y)*Math.tan(a);let o='';const y1=176,y2=Math.max(16,yt-6);o+=fill([[16,y2],[x-e(y2),y2],[x-Math.max(2,e(y1)),y1],[16,y1]],BLUE,.3)+fill([[178,y2],[x+e(y2),y2],[x+Math.max(2,e(y1)),y1],[178,y1]],BLUE,.3);return o+circ(x,yt,s.R/2*k,WARM,.4)+circ(x,yb,s.r/2*k,WARM,.6)+line(x,yt,x,yb,INK,2)+dot(x,yt,INK,3)+dot(x,yb,INK,3)+text(W-12,60,'sin α =','end',INK)+text(W-12,80,`${num((s.R-s.r)/2,0)}/${s.h}`,'end',INK)+text(W-12,100,`= ${num(f.s,3)}`,'end',INK)+(f.ok?'':text(W-12,130,'not possible','end',WARM))+bar(W,212,'Half angle of the hole',f.a/30,f.ok?BLUE:WARM,num(f.a,2)+'°')},
 talk:(s,f)=>s.R<=s.r?'The upper ball must be larger.':!f.ok?'The balls would cut into each other. Move them apart.':'The radii differ by R − r while the centres are apart by the distance. This gives sin α. You need no size of the cone itself.',
 goals:[['Find a cone with a half angle of 5° to 6°.',(s,f)=>f.ok&&f.a>=5&&f.a<=6],['Measure a steep cone: 15° or more.',(s,f)=>f.ok&&f.a>=15]]});

const airLab=kit([['x',0,200,266,'Gap between nozzle and part',um,5],['c',4,12,316,'Inner jet',v=>num(v/10,1)+' mm',1]],{
 title:'Air feels a micrometre',hint:'Open the gap slowly. The nozzle has 2 mm.',H:342,start:{x:20,c:8},demo:u=>({x:snap(mix(0,190,wave(u)),5),c:8}),
 facts:({x,c})=>{const g=x=>1/(1+(Math.PI*2*x/1000/(Math.PI*(c/10)**2/4))**2);return {p:g(x),g,k:(g(Math.max(0,x-2.5))-g(x+2.5))/(x<2.5?x+2.5:5)*1000*2}},
 pic(s,W,f){const x0=150,y0=160,w=W-166,X=x=>x0+x/200*w,Y=p=>y0-p*122,g=4+s.x*.16;return rect(18,44,28,22,MUTED,.4)+rect(46,48,20,14,BLUE,.3)+rect(62,48,3,(14-s.c*.8)/2,INK,.9)+rect(62,62-(14-s.c*.8)/2,3,(14-s.c*.8)/2,INK,.9)+rect(66,44,44,22,BLUE,.18+.5*f.p)+rect(82,66,12,40,BLUE,.2+.5*f.p)+rect(40,106+g,96,30,INK,.35)+text(88,106+g+20,'part','middle',INK)+text(16,34,'2 bar','start',MUTED)+arrow(98,102+g/2,124,102+g/2,BLUE,2)+arrow(78,102+g/2,52,102+g/2,BLUE,2)+box(x0,y0,w,130)+pathOf(range(0,200,60).map(x=>[X(x),Y(f.g(x))]),BLUE,3)+dot(X(s.x),Y(f.p),WARM,6)+text(x0+w,36,'pressure','end',BLUE)+text(x0+w,y0+15,'gap','end',MUTED)+bar(W,216,'Pressure between the jets',f.p,BLUE,num(2*f.p,2)+' bar')},
 talk:(s,f)=>f.p>.9?'The gap is very small, and the pressure hardly changes yet.':f.p<.35?'The gap is large. The air flows out freely, and the curve gets flat.':`In the middle, the line is nearly straight: ${num(f.k,1)} mbar for each µm. The instrument works here, and it does not touch the part.`,
 goals:[['Stand in the straight middle: half the pressure (0.95 to 1.05 bar).',(s,f)=>f.p>=.475&&f.p<=.525],['Get more than 20 mbar per µm.',(s,f)=>f.k>20]]});

const tipLab=kit([['r',1,20,256,'Radius of the needle tip',um,1],['w',5,60,306,'Width of the valleys',um,5],['h',1,15,356,'Depth of the valleys',um,1]],{
 title:'The needle does not reach the ground',hint:'Take a finer tip.',H:382,start:{r:12,w:20,h:10},demo:u=>({r:Math.round(mix(2,19,wave(u))),w:20,h:10}),
 facts:({r,w,h})=>{const m=h/(w/2),a=Math.atan(m),lost=r*(1/Math.cos(a)-1),edge=r*Math.sin(a)>w/2?r-Math.sqrt(Math.max(0,r*r-w*w/4)):null;const d=edge===null?h-lost:(r>w/2?edge:Math.max(0,h-lost));return {d:clamp(d,0,h),share:clamp(d,0,h)/h}},
 pic(s,W,f){const k=Math.min(4.4,250/(3*s.w)),x=W/2,y=120,p=s.w*k,h=s.h*k,P=[[14,y]];for(let i=-3;i<=3;i++){const q=x+(i-.5)*p;if(q>14&&q<W-14)P.push([q,y]);if(x+i*p>14&&x+i*p<W-14)P.push([x+i*p,y+h])}P.push([W-14,y]);const c=y+f.d*k-s.r*k,R=s.r*k;return fill([...P,[W-14,186],[14,186]],BLUE,.3)+pathOf(P,INK,2)+circ(x,c,R,WARM,.5)+fill([[x-R*.86,c-R*.5],[x-R*.86-26,14],[x+R*.86+26,14],[x+R*.86,c-R*.5]],WARM,.3)+line(20,y,20,y+f.d*k,WARM,3)+bar(W,212,'Depth that it reads',f.share,f.share>.85?BLUE:WARM,`${num(f.d,1)} of ${s.h} µm`)},
 talk:(s,f)=>f.share>.85?'The tip follows the surface well.':'The ball touches both sides before it reaches the ground. The reading of the roughness is too small.',
 goals:[['Read at least 90% of the depth, in valleys of 20 µm or less.',(s,f)=>f.share>=.9&&s.w<=20],['Read less than a third of the depth.',(s,f)=>f.share<1/3]]});

const lobeLab=kit([['t',0,120,256,'Turn the part',v=>v+'°',5],['e',0,20,306,'Error of the form',um,1],['v',0,1,356,'Measure',v=>v?'in a V-block':'between two flat jaws',1]],{
 title:'Round in every direction?',hint:'Turn the part between the jaws.',H:382,start:{t:0,e:10,v:0},demo:u=>({t:Math.round(120*(u*2%1)/5)*5,e:15,v:u<.5?0:1}),
 facts:({t,e,v})=>({d:v?-2*e*Math.sin(3*t*rad):0,go:2*e}),
 pic(s,W,f){const x=W*.38,R=50,E=s.e*.32,ph=s.t*rad,h=q=>R+E*Math.cos(3*(q-ph)),dh=q=>-3*E*Math.sin(3*(q-ph)),P=range(0,2*Math.PI,90).map(q=>[h(q)*Math.cos(q)-dh(q)*Math.sin(q),h(q)*Math.sin(q)+dh(q)*Math.cos(q)]);
  const low=v=>h(v);let c;if(s.v){const a=h(-Math.PI/4),b=h(-3*Math.PI/4);const cy=(a+b)/(2*Math.SQRT1_2),cx=(a-b)/(2*Math.SQRT1_2);c=[x-cx,168-cy]}else c=[x,160-low(-Math.PI/2)];
  const Q=P.map(p=>[c[0]+p[0],c[1]-p[1]]),top=Math.min(...Q.map(p=>p[1]));let o=fill(Q,BLUE,.35)+pathOf([...Q,Q[0]],INK,2)+dot(...Q[0],WARM,4);o+=s.v?pathOf([[x-66,102],[x,168],[x+66,102]],INK,3):line(x-66,160,x+66,160,INK,3);o+=line(x-40,top,x+40,top,INK,3)+line(x,top,x,Math.max(12,top-26),MUTED,3);return o+text(W-12,70,s.v?'reading':'width','end',MUTED)+text(W-12,92,(f.d>=.05?'+':'')+num(Math.abs(f.d)<.05?0:f.d,1)+' µm','end',WARM)+text(W-12,176,'form drawn larger','end',MUTED)+bar(W,212,'Needs a hole larger by',f.go/40,WARM,num(f.go,0)+' µm')},
 talk:(s,f)=>s.e===0?'A true circle. Now every method gives the same value.':s.v?'In the V-block, the reading goes up and down three times per turn. Now you see the form.':'The width is the same in every direction, but this is no circle. Two jaws cannot see three rounded corners.',
 goals:[['Find a reading of +15 µm or more.',(s,f)=>f.d>=15],['Make a true circle.',s=>s.e===0]]});

const guardLab=kit([['x',0,40,266,'Reading: size + ',um,1],['U',2,20,316,'Uncertainty (95%)',v=>'± '+v+' µm',1]],{
 title:'Good or bad?',hint:'The limit is +25 µm. Go close to it.',H:342,start:{x:12,U:8},demo:u=>({x:Math.round(mix(8,32,wave(u))),U:8}),
 facts:({x,U})=>({bad:1-Phi((25-x)/(U/1.96))}),
 pic(s,W,f){const X=v=>24+v/50*(W-40),y0=160,sd=s.U/1.96,g=v=>Math.exp(-((v-s.x)**2)/2/sd/sd),H=Math.min(118,190/Math.sqrt(sd)),P=range(0,50,150).map(v=>[X(v),y0-g(v)*H]);return rect(X(0),y0-126,X(25)-X(0),126,BLUE,.12)+fill([[X(25),y0],...P.filter(p=>p[0]>=X(25)),[X(50),y0]],WARM,.7)+pathOf(P,INK,2.4)+line(X(25),30,X(25),y0+5,WARM,2.4)+line(X(0),y0,X(50),y0,INK,1.6)+text(X(25)-6,46,'allowed','end',BLUE)+text(X(25)+6,46,'too large','start',WARM)+text(X(25),y0+18,'25','middle',MUTED)+text(X(50),y0+18,'true size','end',MUTED)+bar(W,216,'Chance that the part is bad',f.bad,WARM,num(100*f.bad,f.bad<.1?1:0)+'%')},
 talk:(s,f)=>s.x<=25&&f.bad>.05?'The reading is inside, but the part may be bad. If you must be sure, accept only up to the limit minus the uncertainty.':s.x>25&&f.bad<.95?'The reading is outside, but the part may be good. The supplier will ask you to measure better.':'Far enough from the limit: the answer is clear.',
 goals:[['Find a reading inside the limit with a risk of 30% or more.',(s,f)=>s.x<=25&&f.bad>=.3],['Accept a reading of +22 with a risk below 1%.',(s,f)=>s.x>=22&&f.bad<.01]]});

const notchLab=kit([['d',1,20,266,'Depth of the scratch',um,1],['r',2,60,316,'Radius of its ground',um,2]],{
 title:'A scratch is a notch',hint:'Make the ground of the scratch sharper.',H:342,start:{d:4,r:40},demo:u=>({d:8,r:snap(mix(4,56,wave(u)),2)}),
 facts:({d,r})=>({K:1+2*Math.sqrt(d/r)}),
 pic(s,W,f){const x=W/2,y=70,k=3.6,d=s.d*k,r=s.r*k,P=range(-1,1,40).map(q=>{const X=q*110,z=Math.max(0,d-X*X/(2*r));return [x+X,y+z]});let o=fill([[20,y],...P,[W-20,y],[W-20,176],[20,176]],BLUE,.25)+pathOf([[20,y],...P,[W-20,y]],INK,2);for(let i=0;i<5;i++){const e=i*18;o+=pathOf(range(-1,1,40).map(q=>{const X=q*(W/2-20),z=Math.max(0,d+4-X*X/(2*r+40));return [x+X,Math.min(172,y+8+e+z*Math.exp(-i*.55))]}),WARM,i?1.3:Math.min(5,f.K))}return o+text(x,34,'lines of force crowd below the scratch','middle',MUTED)+bar(W,216,'Stress, smooth face = 1',f.K/7,f.K>2.5?WARM:BLUE,num(f.K,2)+' ×')},
 talk:(s,f)=>'K = 1 + 2·√(depth/radius). A deep, sharp scratch multiplies the stress. So under changing load, ask for the valleys, not only for Ra.',
 goals:[['Triple the stress or more.',(s,f)=>f.K>=3],['Keep it below 1.7 with a depth of 6 µm or more.',(s,f)=>f.K<1.7&&s.d>=6]]});

export const gaugeLabs={'gauge-scatter':scatterLab,'gauge-warm':warmLab,'gauge-go':goLab,'gauge-bar':barLab,'gauge-rough':roughLab,'gauge-wire':wireLab,'gauge-stripe':stripeLab,'gauge-share':shareLab,'gauge-abbe':abbeLab,'gauge-cone':coneLab,'gauge-air':airLab,'gauge-tip':tipLab,'gauge-lobe':lobeLab,'gauge-guard':guardLab,'gauge-notch':notchLab};
