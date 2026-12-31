// Figures to play with for forming: strain, rolling, drawing, cutting, bending and powder.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const rad=Math.PI/180;
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const circ=(x,y,r,c='none',o=1,s=INK,w=1.8)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
const mm=unit(' mm'),pc=unit('%'),mpa=unit(' MPa'),deg=unit('°'),h2=v=>num(v/100,2);

const steLab=kit([['a',10,40,266,'Height after step 1',mm,1],['b',5,40,316,'Height after step 2',mm,1]],{
 title:'Do the strains of two steps add up?',hint:'Press 40 mm to 20, then to 10.',H:342,start:{a:30,b:20},demo:u=>({a:20,b:Math.round(mix(20,6,wave(u)))}),
 facts:({a,b})=>{const q=Math.min(a,b);return {q,e1:1-a/40,e2:1-q/a,e:1-q/40,t1:Math.log(40/a),t2:Math.log(a/q),t:Math.log(40/q)}},
 pic(s,W,f){const y=118,k=2,B=(cx,h,c)=>{const w=26*Math.sqrt(40/h);return rect(cx-w/2,y-h*k,w,h*k,c,.6)+text(cx,y+18,`${num(h,0)}`,'middle',MUTED)};return line(12,y,W-12,y,INK,2)+B(46,40,MUTED)+B(W/2-6,s.a,BLUE)+B(W-62,f.q,WARM)+arrow(74,y-40,100,y-40,INK,2)+arrow(W/2+34,y-30,W/2+58,y-30,INK,2)+text(18,160,`change/start: ${num(f.e1,2)} + ${num(f.e2,2)} = ${num(f.e1+f.e2,2)}`,'start',MUTED)+text(W-14,160,`≠ ${num(f.e,2)}`,'end',Math.abs(f.e1+f.e2-f.e)>.005?WARM:MUTED)+text(18,182,`logarithm: ${num(f.t1,2)} + ${num(f.t2,2)} = ${num(f.t1+f.t2,2)}`,'start',BLUE)+text(W-14,182,'fits','end',BLUE)+bar(W,216,'True strain',f.t/2.1,BLUE,num(f.t,2))},
 talk:()=>'The true strain compares each small step with the present height. So the parts add up: ln(40/a) + ln(a/b) = ln(40/b).',
 goals:[['Reach a true strain of 1.5 or more.',(s,f)=>f.t>=1.5],['Make two steps with the same true strain, of 0.5 or more each.',(s,f)=>f.t1>=.5&&Math.abs(f.t1-f.t2)<.06]]});

const rolLab=kit([['d',5,100,256,'Thinner by',v=>num(v/10,1)+' mm',5],['R',100,600,306,'Radius of the rolls',mm,20],['m',5,40,356,'Friction μ',h2,1]],{
 title:'Will the rolls grab the plate?',hint:'Ask for a larger step. The plate comes in with 25 mm and 1 m/s.',H:382,start:{d:30,R:300,m:10},demo:u=>({d:snap(mix(10,90,wave(u)),5),R:400,m:12}),
 facts:({d,R,m})=>{const D=d/10,max=(m/100)**2*R;return {D,max,ok:D<=max,v:25/(25-D),L:Math.sqrt(R*D)}},
 pic(s,W,f){const cx=W/2,cy=104,k=2.1,h0=25*k/2,h1=(25-f.D)*k/2,R=s.R*.17,x1=f.ok?W-20:cx-Math.min(R,f.L*.5);const e=Math.sqrt(Math.max(0,R*R-(R-(h0-h1))**2));let o='';o+=f.ok?area([[16,cy-h0],[cx-e,cy-h0],[cx,cy-h1],[x1,cy-h1],[x1,cy+h1],[cx,cy+h1],[cx-e,cy+h0],[16,cy+h0]],WARM,.5,INK):rect(16,cy-h0,cx-e-16,2*h0,WARM,.5);for(const g of [-1,1]){const y=cy+g*(h1+R);o+=`<clipPath id="fr${g+1}"><rect x="0" y="${g<0?34:0}" width="${n(W)}" height="${g<0?160:178}"/></clipPath><g clip-path="url(#fr${g+1})">`+circ(cx,y,R,MUTED,.55)+'</g>'}
  o+=arrow(24,cy,54,cy,INK,2.6)+(f.ok?arrow(W-62,cy,W-62+30*f.v*.9,cy,INK,2.6):'');return o+text(16,26,'1 m/s','start',INK)+text(W-16,26,f.ok?`${num(f.v,2)} m/s`:'slips','end',f.ok?INK:WARM)+bar(W,212,'Largest step, μ²·R',f.max/20,f.ok?BLUE:WARM,num(f.max,1)+' mm')},
 talk:(s,f)=>f.ok?`The plate gets thinner, so it must get longer and leave faster. Contact length ${num(f.L,0)} mm.`:'The pressure pushes the plate back more strongly than friction pulls it in. Take larger or rougher rolls, or a smaller step.',
 goals:[['Take 8 mm or more off in one pass.',(s,f)=>f.ok&&f.D>=8],['Take off 2 mm or more with rolls of 200 mm or less.',(s,f)=>f.ok&&f.D>=2&&s.R<=200]]});

const cutLab=kit([['d',10,100,256,'Diameter',mm,5],['t',5,60,306,'Thickness',v=>num(v/10,1)+' mm',5],['s',100,600,356,'Shear strength',mpa,50]],{
 title:'How strong must the press be?',hint:'Double the diameter, then the thickness.',H:382,start:{d:30,t:20,s:250},demo:u=>({d:snap(mix(15,95,wave(u)),5),t:30,s:300}),
 facts:({d,t,s})=>({A:Math.PI*d*t/10,F:Math.PI*d*t/10*s/1000,c:.05*t/10}),
 pic(s,W,f){const cx=W*.36,k=.95,w=s.d*k,t=s.t/10*5,y=94;let o=rect(cx-w/2+0,24,w,y-26,BLUE,.5)+rect(16,y,cx-w/2-16,t,WARM,.5)+rect(cx+w/2,y,W*.72-cx-w/2+6,t,WARM,.5)+rect(cx-w/2,y+8,w,t,WARM,.75)+rect(16,y+t,cx-w/2-19,170-y-t,MUTED,.6)+rect(cx+w/2+3,y+t,W*.72-cx-w/2+3,170-y-t,MUTED,.6)+arrow(cx,30,cx,62,INK,3.4);
  return o+text(W-10,48,'cut face','end',MUTED)+text(W-10,66,`${num(f.A,0)} mm²`,'end',INK)+text(W-10,104,'gap','end',MUTED)+text(W-10,122,`${num(f.c,2)} mm`,'end',INK)+bar(W,212,'Force',f.F/1000,f.F>500?WARM:BLUE,`${num(f.F,0)} kN`)},
 talk:(s,f)=>`The weight of about ${num(f.F/9.81,0)} tonnes. Only the edge is cut: π·d·t, not the area of the disc.`,
 goals:[['Stay below 100 kN with a disc of 50 mm or more.',(s,f)=>s.d>=50&&f.F<100],['Use up a press of 600 kN.',(s,f)=>f.F>=600]]});

const sprLab=kit([['b',10,130,256,'Bent to',deg,5],['Y',100,1000,306,'Yield strength',mpa,50],['R',2,60,356,'Inner radius',mm,2]],{
 title:'The sheet jumps back',hint:'Take stronger steel. Sheet of 2 mm.',H:382,start:{b:90,Y:200,R:10},demo:u=>({b:90,Y:snap(mix(150,950,wave(u)),50),R:20}),
 facts:({b,Y,R})=>{const x=R*Y/(2e5*2),K=4*x**3-3*x+1;return {x,K,a:b*K,back:b*(1-K)}},
 pic(s,W,f){const cx=W*.42,cy=150,D=(a,c,w,d)=>{const r=16+s.R*.45,L=70,p=[[cx-88,cy],[cx,cy]];for(const q of range(0,a,14).slice(1))p.push([cx+r*Math.sin(q*rad),cy-r*(1-Math.cos(q*rad))]);const e=p.at(-1);p.push([e[0]+L*Math.cos(a*rad),e[1]-L*Math.sin(a*rad)]);return pathOf(p,c,w,d)};return D(s.b,MUTED,3,dash)+D(f.a,BLUE,6)+text(W-12,40,'in the tool','end',MUTED)+text(W-12,58,`${s.b}°`,'end',MUTED)+text(W-12,90,'after','end',BLUE)+text(W-12,108,`${num(f.a,1)}°`,'end',BLUE)+bar(W,212,'Jumps back by',f.back/30,f.back>8?WARM:BLUE,num(f.back,1)+'°')},
 talk:()=>'The elastic part of the strain comes back. It is large for a high strength, a small E, a thin sheet and a wide radius. So one bends too far on purpose.',
 goals:[['Get exactly 90° (± 1°) from steel with 600 MPa or more.',(s,f)=>s.Y>=600&&Math.abs(f.a-90)<=1],['Let it jump back by more than 10°.',(s,f)=>f.back>10]]});

const cupLab=kit([['D',60,130,266,'Disc',mm,5],['p',0,10,316,'Pressure of the holder',mpa,1]],{
 title:'Folds or a torn bottom?',hint:'Press the edge harder. Cup of 50 mm.',H:342,start:{D:105,p:0},demo:u=>({D:95,p:Math.round(10*wave(u))}),
 facts:({D,p})=>{const r=D/50,lim=2.15-.03*p,need=r<1.3?0:(r-1.3)*3.2;return {r,h:(D*D-2500)/200,tear:r>lim,fold:p<need,ok:r<=lim&&p>=need}},
 pic(s,W,f){const cx=W*.38,y=62,w=50*1.15,h=Math.min(112,f.h*1.15),hh=f.tear?34:h;let o=rect(cx-w/2+4,16,w-8,y+hh-20,BLUE,.35);o+=line(cx-w/2,y,cx-w/2,y+hh,WARM,5)+line(cx+w/2,y,cx+w/2,y+hh,WARM,5);o+=f.tear?line(cx-w/2,y+hh+16,cx+w/2,y+hh+16,WARM,5)+text(cx,y+hh+40,'torn','middle',WARM):line(cx-w/2-2,y+hh,cx+w/2+2,y+hh,WARM,5);const L=f.tear?44:18;for(const g of [-1,1]){const x=cx+g*w/2;o+=f.fold?pathOf(range(0,1,24).map(u=>[x+g*L*2*u,y+5*Math.sin(u*Math.PI*6)]),WARM,4):line(x,y,x+g*L,y,WARM,5);o+=arrow(x+g*30,y-14-s.p*3,x+g*30,y-9,INK,s.p?2.6:.01)}
  return o+text(W-12,44,`ratio ${num(f.r,2)}`,'end',INK)+text(W-12,66,f.ok?'good cup':f.tear?'tears':'gets folds','end',f.ok?BLUE:WARM)+bar(W,212,'Height of the cup',f.ok?f.h/70:0,BLUE,f.ok?num(f.h,0)+' mm':'no cup')},
 talk:(s,f)=>f.tear?'The wall of the cup must pull the whole edge in. It is not strong enough for this disc. Draw it in two steps.':f.fold?'The edge gets shorter around its circle and folds up. Press it with a holder.':'The disc keeps its area, so the height follows from D² = d² + 4·d·h. The limits here are a rough picture for a soft sheet.',
 goals:[['Draw a cup of 28 mm or higher.',(s,f)=>f.ok&&f.h>=28],['Let the bottom tear.',(s,f)=>f.tear]]});

// cylinder d0 = 40, h0 = 60 mm; σ = 400 ε^0.2
const upsLab=kit([['h',10,60,266,'Height now',mm,1],['m',0,50,316,'Friction μ',h2,5]],{
 title:'The force climbs at the end',hint:'Press the block flat.',H:342,start:{h:50,m:15},demo:u=>({h:Math.round(mix(58,12,wave(u))),m:15}),
 facts:({h,m})=>{const F=h=>{const e=Math.log(60/h),d=40*Math.sqrt(60/h),s=e>0?400*e**.2:0;return {d,s,k:1+.4*m/100*d/h,F:s*Math.PI/4*d*d*(1+.4*m/100*d/h)/1000}};return {...F(h),of:F}},
 pic(s,W,f){const cx=66,y=164,k=1.6,h=s.h*k,w=f.d*k*.62,b=s.m/100*(60-s.h)*.35;let o=rect(10,y,112,8,MUTED,.8)+rect(10,y-h-8,112,8,MUTED,.8)+`<path d="M${n(cx-w/2+b/2)} ${n(y-h)}L${n(cx+w/2-b/2)} ${n(y-h)}Q${n(cx+w/2+b)} ${n(y-h/2)} ${n(cx+w/2-b/2)} ${y}L${n(cx-w/2+b/2)} ${y}Q${n(cx-w/2-b)} ${n(y-h/2)} ${n(cx-w/2+b/2)} ${n(y-h)}Z" fill="${WARM}" fill-opacity=".55" stroke="${INK}" stroke-width="1.8"/>`;const x0=146,gw=W-162,X=h=>x0+(60-h)/50*gw,Y=F=>y-Math.min(F,5000)/5000*128;o+=box(x0,y,gw,132)+pathOf(range(59.9,10,70).map(h=>[X(h),Y(f.of(h).F)]),BLUE,2.8)+dot(X(s.h),Y(f.F),WARM)+text(x0+6,34,'force','start',BLUE)+text(x0+gw,y+17,'stroke','end',MUTED);
  return o+bar(W,216,'Force',f.F/5000,f.F>2000?WARM:BLUE,`${num(f.F/1000,2)} MN`)},
 talk:(s,f)=>`Flow stress ${num(f.s,0)} MPa, diameter ${num(f.d,0)} mm, friction factor ${num(f.k,2)}. Near the end, the area grows quickly, and a flat block has much friction.`,
 goals:[['Press the block to 20 mm with less than 2 MN.',(s,f)=>s.h<=20&&f.F<2000],['Reach 4 MN.',(s,f)=>f.F>=4000]]});

const wirLab=kit([['r',5,90,266,'Area taken away',pc,5],['k',0,30,316,'Hardening n',h2,5],],{
 title:'Pull a wire through a hole',hint:'Take away more, until the wire breaks.',H:342,start:{r:20,k:0},demo:u=>({r:snap(mix(10,75,wave(u)),5),k:0}),
 // no friction; K = 500 MPa
 facts:({r,k})=>{const e=-Math.log(1-r/100),nn=k/100,mean=500*e**nn/(1+nn),end=500*e**nn;return {e,s:mean*e,end,u:mean*e/end,max:1-Math.exp(-1-nn),broke:mean*e>end}},
 pic(s,W,f){const cy=98,a=34,b=a*Math.sqrt(1-s.r/100),x=W*.42;let o=area([[14,cy-a],[x-30,cy-a],[x+14,cy-b],[W-18,cy-b],[W-18,cy+b],[x+14,cy+b],[x-30,cy+a],[14,cy+a]],WARM,.5,INK);for(const g of [-1,1])o+=area([[x-30,cy+g*(a+1)],[x+14,cy+g*(b+1)],[x+26,cy+g*(b+1)],[x+26,cy+g*66],[x-30,cy+g*66]],MUTED,.75,INK);if(f.broke){const xx=x+62;o+=area([[xx,cy-b-3],[xx+9,cy-b*.4],[xx+2,cy+b*.3],[xx+10,cy+b+3],[xx+22,cy+b+3],[xx+14,cy+b*.2],[xx+21,cy-b*.5],[xx+12,cy-b-3]],'var(--paper,#fff)',1)}
  o+=arrow(W-60,cy,W-22,cy,INK,3.2);return o+text(18,186,`pull ${num(f.s,0)} MPa`,'start',f.broke?WARM:INK)+text(W-18,186,`wire holds ${num(f.end,0)} MPa`,'end',BLUE)+bar(W,216,'Load on the thin wire',f.u,f.broke?WARM:BLUE,f.broke?'breaks':num(100*f.u,0)+'%')},
 talk:(s,f)=>`Without friction, one step can take away at most ${num(100*f.max,0)}%. ${s.k?'The thin wire has hardened more than the metal in the die, so it stands more.':'This is 1 − 1/e.'} Real dies with friction: 20 to 45%.`,
 goals:[['Break the wire.',(s,f)=>f.broke],['Take away 70% in one step.',(s,f)=>s.r>=70&&!f.broke]]});

const flaLab=kit([['a',10,180,256,'Angle of the bend',deg,10],['R',1,30,306,'Inner radius',mm,1],['t',5,60,356,'Thickness',v=>num(v/10,1)+' mm',5]],{
 title:'How long must the flat sheet be?',hint:'Two straight ends of 50 mm. Change the bend.',H:382,start:{a:90,R:10,t:20},demo:u=>({a:snap(mix(10,180,wave(u)),10),R:14,t:40}),
 facts:({a,R,t})=>{const T=t/10,K=R/T<2?.33:.5,b=a*rad*(R+K*T);return {K,b,L:100+b,out:T/2/(R+T/2)}},
 pic(s,W,f){const cx=W*.4,cy=134,k=1.5,T=s.t/10,P=off=>{const r=(s.R+T-off)*k,y0=cy-(0),c=[cx,y0-(s.R+T)*k];const p=[[cx-50*k,c[1]+r]];for(const q of range(0,s.a,20))p.push([c[0]+r*Math.sin(q*rad),c[1]+r*Math.cos(q*rad)]);const e=p.at(-1);p.push([e[0]+50*k*Math.cos(s.a*rad),e[1]-50*k*Math.sin(s.a*rad)]);return p};const u=P(0),v=P(T);const all=[...u,...v],mx=Math.max(...all.map(p=>p[0])),my=Math.min(...all.map(p=>p[1])),sh=Math.max(0,26-my);const S=p=>p.map(([x,y])=>[x,y+sh*(0)]);let sc=Math.min(1,112/(cy-my));const Z=p=>p.map(([x,y])=>[cx+(x-cx)*sc,cy-(cy-y)*sc]);let o=area([...Z(u),...Z(v).reverse()],WARM,.5,INK)+pathOf(Z(P(T*(1-f.K))),BLUE,1.8,dash);
  return o+rect(24,160,(W-48)*f.L/230,9,WARM,.6)+text(24,186,`50 + ${num(f.b,1)} + 50 mm`,'start',INK)+bar(W,216,'Flat length',f.L/230,BLUE,num(f.L,1)+' mm')},
 talk:(s,f)=>`The dashed line keeps its length. It lies ${f.K===.5?'in the middle':'nearer to the inside, since the bend is sharp'}. The outer side is stretched by ${num(100*f.out,0)}%.`,
 goals:[['Find a bend with a flat length of 130 mm (± 1).',(s,f)=>Math.abs(f.L-130)<=1],['Stretch the outer side by more than 40%.',(s,f)=>f.out>.4]]});

const necLab=kit([['q',0,60,266,'True strain',h2,1],['k',5,50,316,'Hardening n',h2,5]],{
 title:'When does the bar get a neck?',hint:'Stretch the bar.',H:342,start:{q:5,k:20},demo:u=>({q:Math.round(48*u),k:20}),
 facts:({q,k})=>{const e=q/100,nn=k/100,s=700*(e>0?e**nn:0),E=x=>700*x**nn*Math.exp(-x);return {s,E,eng:E(e),max:E(nn),neck:e>nn}},
 pic(s,W,f){const cy=50,e=Math.min(s.q/100,s.k/100),L=84*Math.exp(e),h=15*Math.exp(-e/2),x0=(W-L)/2,q=f.neck?clamp((s.q-s.k)/100*2.2,0,.75):0,p=range(0,1,40).map(u=>[x0+L*u,h*(1-q*Math.exp(-(((u-.5)/.09)**2)))]);let o=area([...p.map(([x,r])=>[x,cy-r]),...p.reverse().map(([x,r])=>[x,cy+r])],f.neck?WARM:BLUE,.5,INK)+rect(x0-14,cy-22,14,44,MUTED,.7)+rect(x0+L,cy-22,14,44,MUTED,.7);const gx=34,gw=W-52,y0=186,H=92,X=e=>gx+e/.6*gw,Y=v=>y0-v/700*H;o+=box(gx,y0,gw,H)+pathOf(range(.002,.6,80).map(e=>[X(e),Y(700*e**(s.k/100))]),MUTED,1.8,dash)+pathOf(range(.002,.6,80).map(e=>[X(e),Y(f.E(e))]),BLUE,2.8)+line(X(s.k/100),y0,X(s.k/100),y0-H,WARM,1.4,dash)+dot(X(s.q/100),Y(f.eng),WARM);
  return o+text(gx+gw,102,'true stress','end',MUTED)+text(gx+gw,y0-6,'force','end',BLUE)+bar(W,216,'Force on the bar',f.eng/f.max,f.neck?WARM:BLUE,`${num(100*f.eng/f.max,0)}% of the peak`)},
 talk:(s,f)=>f.neck?'Now the area shrinks faster than the metal hardens. All further strain goes into the neck.':`Hardening still wins. The peak comes at ε = n = ${num(s.k/100,2)}, with S_ut = ${num(f.max,0)} MPa.`,
 goals:[['Let a neck form.',(s,f)=>f.neck],['Stretch to 0.35 or more without a neck.',(s,f)=>s.q>=35&&!f.neck]]});

const hilLab=kit([['d',5,50,256,'Thinner by',v=>num(v/10,1)+' mm',5],['m',5,30,306,'Friction μ',h2,1],['h',4,20,356,'Thickness before',mm,1]],{
 title:'The pressure hill between the rolls',hint:'Take less friction, then a thinner strip.',H:382,start:{d:20,m:20,h:10},demo:u=>({d:20,m:Math.round(mix(10,28,wave(u))),h:8}),
 // R = 300 mm; flat-strip picture: the pressure rises from both ends, p/Y' = (h/h_end)·exp(μ·s/h)
 facts:({d,m,h})=>{const D=Math.min(d/10,h*.6),L=Math.sqrt(300*D),R=300,H1=h-D,hx=x=>H1+x*x/R,at=x=>Math.min(hx(x)/H1*Math.exp(m/100*2/1*Math.sqrt(R/H1)*Math.atan(x/Math.sqrt(R*H1))),hx(x)/h*Math.exp(m/100*2*Math.sqrt(R/H1)*(Math.atan(L/Math.sqrt(R*H1))-Math.atan(x/Math.sqrt(R*H1)))));let xn=0,b=0,sum=0;const k=200;for(let i=0;i<=k;i++){const x=L*i/k,p=at(x);sum+=p*(i===0||i===k?.5:1)/k;if(p>b){b=p;xn=x}}return {D,L,at,xn,peak:b,mean:sum,slip:xn<L*.01}},
 pic(s,W,f){const x0=34,w=W-54,y0=176,X=x=>x0+(1-x/f.L)*w,Y=p=>y0-Math.min(p,3.4)/3.4*126;let o=area([[X(f.L),y0],...range(f.L,0,80).map(x=>[X(x),Y(f.at(x))]),[X(0),y0]],WARM,.4,INK)+line(x0,Y(1),x0+w,Y(1),MUTED,1.3,dash)+line(X(f.xn),y0,X(f.xn),Y(f.peak)-4,BLUE,2,dash)+text(x0,y0+18,'in','start',MUTED)+text(x0+w,y0+18,'out','end',MUTED)+text(clamp(X(f.xn),92,W-92),Y(f.peak)-10,'as fast as the rolls','middle',BLUE);
  return o+text(x0+4,22,'pressure','start',WARM)+bar(W,216,'Mean pressure/strength',f.mean/3,f.mean>2?WARM:BLUE,`× ${num(f.mean,2)}`)},
 talk:(s,f)=>f.slip?'The friction is too small for this step. The neutral point has reached the exit, and the rolls slip.':'Before the peak, the plate is slower than the rolls; behind it, it is faster. Friction points to the peak from both sides. Thin strip makes the hill steep.',
 goals:[['Bring the mean pressure to twice the strength.',(s,f)=>f.mean>=2],['Let the rolls slip.',(s,f)=>f.slip]]});

const slaLab=kit([['S',0,8,266,'Slant of the edge',mm,1],['K',20,60,316,'Cut before it breaks',pc,5]],{
 title:'Cut it bit by bit',hint:'Slant the edge. Sheet of 4 mm, 100 kN when flat.',H:342,start:{S:0,K:40},demo:u=>({S:Math.round(8*wave(u)),K:40}),
 facts:({S,K})=>{const c=K/100*4;return {c,F:100*c/(c+S),E:100*c}},
 pic(s,W,f){const x0=18,w=92,y=84,q=s.S*4.4;let o=area([[x0,26],[x0+w,26],[x0+w,y-q],[x0,y]],BLUE,.45,INK)+rect(x0-8,y+3,w+16,18,WARM,.55)+rect(x0-8,y+21,10,50,MUTED,.7)+rect(x0+w-2,y+21,10,50,MUTED,.7);const gx=146,gw=W-164,y0=166,X=v=>gx+v/11*gw,Y=F=>y0-F/100*122,L=f.c+s.S,r=Math.min(f.c,s.S);const F=f.F,p=s.S===0?[[0,0],[0,100],[f.c,100],[f.c,0]]:[[0,0],[r,F],[L-r,F],[L,0]];const top=s.S===0?100:F*L/(L-r)*1,pp=s.S===0?p:[[0,0],[r,top*1],[L-r,top*1],[L,0]];const m=Math.min(100,top);o+=box(gx,y0,gw,126)+area(pp.map(([a,b])=>[X(a),Y(Math.min(b,m))]),WARM,.4,INK)+line(gx,Y(F),X(L),Y(F),BLUE,2,dash)+text(gx+gw,y0+17,'stroke','end',MUTED)+text(gx+gw,34,`work ${num(f.E,0)} J`,'end',INK);
  return o+bar(W,216,'Mean force',f.F/100,f.F>60?WARM:BLUE,num(f.F,0)+' kN')},
 talk:s=>s.S===0?'The whole edge cuts at once: a short, hard blow.':'Less force on a longer way. The area under the curve, the work, stays the same. One part gets bent by the slant.',
 goals:[['Cut with 30 kN or less.',(s,f)=>f.F<=30],['Halve the force with the smallest slant that does it, for this sheet (40%).',(s,f)=>s.K===40&&f.F<=50&&s.S===2]]});

const extLab=kit([['w',0,1,256,'Way of pressing',v=>v?'backward':'forward',1],['d',20,80,306,'Diameter of the bar',mm,5],['x',5,90,356,'Stroke',pc,5]],{
 title:'Push metal through a hole',hint:'Compare forward and backward. Billet of 100 mm, 200 mm long.',H:382,start:{w:0,d:40,x:20},demo:u=>({w:Math.floor(u*1.99),d:40,x:snap(mix(8,88,(u*2)%1),5)}),
 // mean strength 60 MPa hot; ideal work with a factor 1.3; friction at the wall m·k with m = 0.3
 facts:({w,d,x})=>{const p=x=>60*(1.3*Math.log((100/d)**2)+(w?0:4*.3/Math.sqrt(3)*200*(1-x/100)/100));return {R:(100/d)**2,p:p(x),at:p,F:p(x)*Math.PI*2500/1e6}},
 pic(s,W,f){const y=62,h=30,q=s.d/100*h,L=96,l=L*(1-s.x/100),X0=44;let o='';if(!s.w){o=rect(X0-16,y-h-10,L+26,10,MUTED,.7)+rect(X0-16,y+h,L+26,10,MUTED,.7)+rect(X0+L,y-h,12,h-q,MUTED,.9)+rect(X0+L,y+q,12,h-q,MUTED,.9)+rect(X0+L-l,y-h,l,2*h,WARM,.6)+rect(X0+L,y-q,Math.min(W-X0-L-14,12+s.x*1.2),2*q,WARM,.6)+rect(X0+L-l-14,y-h,14,2*h,BLUE,.6)+arrow(X0+L-l-42<8?8:X0+L-l-42,y,X0+L-l-16,y,INK,3.4)}else{o=rect(X0+L,y-h-10,12,2*h+20,MUTED,.9)+rect(X0-16,y-h-10,L+16,10,MUTED,.7)+rect(X0-16,y+h,L+16,10,MUTED,.7)+rect(X0+L-l,y-h,l,2*h,WARM,.6)+rect(X0+L-l-8,y-h,8,h-q,BLUE,.8)+rect(X0+L-l-8,y+q,8,h-q,BLUE,.8)+rect(Math.max(6,X0+L-l-14-s.x*1.1),y-q,Math.min(X0+L-l-6,14+s.x*1.1),2*q,WARM,.6)}
  const gx=34,gw=W-52,y0=184,H=64,Q=x=>gx+x/100*gw,Y=p=>y0-Math.min(p,420)/420*H;o+=box(gx,y0,gw,H)+pathOf(range(5,95,30).map(x=>[Q(x),Y(f.at(x))]),BLUE,2.6)+dot(Q(s.x),Y(f.p),WARM);return o+text(gx+gw,116,'pressure over the stroke','end',BLUE)+bar(W,212+4,'Force',f.F/3.3,f.F>2?WARM:BLUE,`${num(f.F,2)} MN, ${num(f.R,1)} times longer`)},
 talk:s=>s.w?'The die moves into the billet. Nothing slides at the wall, so the force stays small and constant.':'The billet rubs along the wall. The shorter it gets, the smaller the force.',
 goals:[['Press a bar of 30 mm or thinner with less than 1.6 MN.',(s,f)=>s.d<=30&&f.F<1.6],['Need more than 2.5 MN.',(s,f)=>f.F>2.5]]});

const sinLab=kit([['g',50,90,266,'Density after pressing',pc,1],['e',50,100,316,'Density after sintering',pc,1]],{
 title:'The grains grow together',hint:'Raise the density after sintering.',H:342,start:{g:65,e:65},demo:u=>({g:62,e:Math.round(mix(62,98,wave(u)))}),
 facts:({g,e})=>{const E=Math.max(g,e);return {E,s:1-Math.cbrt(g/E)}},
 pic(s,W,f){const cx=W*.42,cy=102,a=132*(1-f.s),k=6,d=a/k,q=(f.E-50)/50;let o=rect(cx-66,cy-66,132,132,'none',0)+`<rect x="${n(cx-a/2)}" y="${n(cy-a/2)}" width="${n(a)}" height="${n(a)}" fill="${INK}" fill-opacity=".85"/>`;const r=d*(.44+.27*q);o+=`<clipPath id="sn"><rect x="${n(cx-a/2)}" y="${n(cy-a/2)}" width="${n(a)}" height="${n(a)}"/></clipPath><g clip-path="url(#sn)">`;for(let i=0;i<k;i++)for(let j=0;j<k;j++)o+=`<circle cx="${n(cx-a/2+d*(i+.5))}" cy="${n(cy-a/2+d*(j+.5))}" r="${n(r)}" fill="#9fb0c4"/>`;o+='</g>';
  return o+text(W-10,48,'before','end',MUTED)+text(W-10,66,'100.0 mm','end',MUTED)+text(W-10,98,'after','end',BLUE)+text(W-10,116,`${num(100*(1-f.s),1)} mm`,'end',BLUE)+text(W-10,150,`pores ${num(100-f.E,0)}%`,'end',INK)+bar(W,216,'Shrinks in length by',f.s/.2,f.s>.05?WARM:BLUE,num(100*f.s,1)+'%')},
 talk:(s,f)=>f.s===0?'Press it, but do not heat it yet: the grains only touch.':'The mass stays, the pores get smaller. (1 − s)³ is the ratio of both densities. So the die must be made larger.',
 goals:[['Reach 95% density or more.',(s,f)=>f.E>=95],['Reach 90% or more and shrink by less than 3%.',(s,f)=>f.E>=90&&f.s>0&&f.s<.03]]});

const rateLab=kit([['m',0,80,266,'Rate exponent m',h2,5],['e',0,150,316,'Mean true strain',h2,10]],{
 title:'A neck that heals itself',hint:'Stretch the bar. Then raise m.',H:342,start:{m:5,e:0},demo:u=>({m:u<.5?10:70,e:snap(130*((u*2)%1),10)}),
 // bar with one place 2% thinner; without hardening: dA/dt = −(F/C)^(1/m)·A^((m−1)/m)
 facts:({m,e})=>{const k=Math.max(m,3)/100,A=Math.exp(-e/100);const v=.98**(1/k)-(1-A**(1/k));const a=v>0?v**k:0;return {A,a,r:a/A,broke:a/A<.3,L:Math.exp(e/100)}},
 pic(s,W,f){const cy=98,L=Math.min(W-52,58*f.L),h=26*Math.sqrt(f.A),x0=(W-L)/2,q=1-Math.sqrt(Math.max(0,f.r));const p=range(0,1,60).map(u=>[x0+L*u,h*(1-(f.broke?1:q)*Math.exp(-(((u-.5)/.07)**2)))]);return area([...p.map(([x,r])=>[x,cy-r]),...p.reverse().map(([x,r])=>[x,cy+r])],f.broke?WARM:BLUE,.5,INK)+rect(x0-14,cy-34,14,68,MUTED,.7)+rect(x0+L,cy-34,14,68,MUTED,.7)+text(24,32,`stretched ${num(f.L,1)} times`,'start',INK)+text(W-24,32,f.broke?'torn':'','end',WARM)+bar(W,216,'Area of the neck/rest of the bar',f.broke?0:f.r,f.r<.8?WARM:BLUE,f.broke?'torn':num(100*f.r,0)+'%')},
 talk:s=>s.m<20?'Small m: the thin place is hardly stronger when it stretches faster. It runs away.':s.m<50?'Hot metal: the neck grows slowly.':'Superplastic: the thin place stretches faster, so it gets stronger, and the rest catches up.',
 goals:[['Stretch a bar to 4 times its length without tearing it.',(s,f)=>f.L>=4&&!f.broke],['Tear a bar.',(s,f)=>f.broke]]});

const limLab=kit([['a',0,60,266,'Larger strain',pc,2],['b',-30,40,316,'Strain across',pc,2]],{
 title:'Will the sheet tear?',hint:'The circle on the sheet becomes an ellipse. Move it over the curve.',H:342,start:{a:20,b:0},demo:u=>({a:snap(mix(10,50,wave(u)),2),b:snap(mix(-24,24,u),2)}),
 // forming limit of a soft steel sheet, lowest point 32%
 facts:({a,b})=>{const B=Math.min(a,b),lim=b=>b<0?32-b:32+.45*b;return {B,lim,t:lim(B),bad:a>lim(B),th:100*(1/((1+a/100)*(1+B/100))-1)}},
 pic(s,W,f){const x0=30,w=W-116,y0=184,X=b=>x0+(b+30)/70*w,Y=a=>y0-a/65*150;let o=line(x0,y0,x0+w,y0,INK,1.6)+line(X(0),y0,X(0),y0-150,MUTED,1.2)+area([[X(-30),Y(65)],...range(-30,40,40).map(b=>[X(b),Y(f.lim(b))]),[X(40),Y(65)]],WARM,.18)+pathOf(range(-30,40,40).map(b=>[X(b),Y(f.lim(b))]),WARM,2.8)+pathOf([[X(0),Y(0)],[X(40),Y(40)]],MUTED,1.2,dash)+dot(X(f.B),Y(s.a),f.bad?WARM:BLUE,6)+text(X(-28),50,'tears','start',WARM);const cx=W-44,cy=92;o+=circ(cx,cy,21,'none',1,MUTED,1.4)+`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(21*(1+f.B/100))}" ry="${n(21*(1+s.a/100))}" fill="${f.bad?WARM:BLUE}" fill-opacity=".35" stroke="${INK}" stroke-width="1.8"/>`;
  return o+text(cx,152,'on the','middle',MUTED)+text(cx,168,'sheet','middle',MUTED)+bar(W,216,'Thickness changes by',-f.th/60,f.bad?WARM:BLUE,num(f.th,0)+'%')},
 talk:(s,f)=>f.bad?'Too much. The sheet tears here.':Math.abs(f.B)<4?'Stretched one way, held the other way: this is the weakest case, since all of it goes into the thickness.':f.B<0?'The sheet narrows across, so its thickness suffers less. It can stretch far, as in the wall of a cup.':'Stretched both ways, as in the middle of a dome.',
 goals:[['Stretch by 44% or more without a tear.',(s,f)=>s.a>=44&&!f.bad],['Tear the sheet with the smallest strain that does it.',(s,f)=>f.bad&&s.a<=34]]});

export const formLabs={'form-steps':steLab,'form-roll':rolLab,'form-cut':cutLab,'form-spring':sprLab,'form-cup':cupLab,'form-press':upsLab,'form-wire':wirLab,'form-flat':flaLab,'form-neck':necLab,'form-hill':hilLab,'form-slant':slaLab,'form-push':extLab,'form-powder':sinLab,'form-rate':rateLab,'form-limit':limLab};
