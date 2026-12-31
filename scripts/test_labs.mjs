// The figures to play with inside the lessons: they stay readable at every place, and their numbers agree with formulas by hand.
import {muAir,muWater} from '../src/lib/labs/film.mjs';
import {pg,om,dew,full,heat,wetBulb} from '../src/lib/labs/moist.mjs';
import {FLUIDS,sat} from '../src/lib/labs/fridge.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {labs} from '../src/lib/labs/index.mjs';
const near=(a,b,t=.02)=>assert.ok(Math.abs(a-b)<=t,`${a} is not ${b}`),root=new URL('..',import.meta.url);
const number=t=>Number(t.replace('−','-'));

test('every lab is used once in a lesson, and every lesson names a lab that exists',()=>{
 const used=fs.readdirSync(new URL('src/lessons/',root)).flatMap(f=>[...fs.readFileSync(new URL('src/lessons/'+f,root),'utf8').matchAll(/<Lab id="([^"]+)"/g)].map(m=>m[1]));
 assert.deepEqual([...used].sort(),Object.keys(labs).sort());
});
for(const [id,lab] of Object.entries(labs)){
 test(id+' draws clean figures on a phone and on a desk, also when handles are pulled too far',()=>{
  for(const W of [300,680])for(let i=0;i<=10;i++){
   const s=lab.demo(i/10);
   const clean=q=>assert.doesNotMatch(lab.draw(q,W)+lab.says(q),/NaN|undefined|Infinity/);clean(s);
   for(const g of lab.grips(s,W)){
    assert.ok(g.x>=-1&&g.x<=W+1&&g.y>0&&g.y<lab.height(W),`${g.id} is outside at ${W} px, ${i}`);assert.ok(g.label&&g.value);
    for(const [dx,dy] of [[0,0],[900,-600],[-900,600]])clean(lab.move(s,g.id,g.x+dx,g.y+dy,W));
   }
  }
  for(const [,p] of lab.presets??[])assert.doesNotMatch(lab.draw({...lab.start,...p},300),/NaN|undefined/);
 });
 test(id+' has tasks that are open at the start and can all be reached with the handles',()=>{
  for(const g of lab.goals)assert.equal(!!g.done(lab.start),false,g.text);
  // Walk over all places the handles can reach, two handles deep, from the start and from each preset.
  const open=new Set(lab.goals.keys()),W=680,H=lab.height(W),see=s=>{for(const i of open)if(lab.goals[i].done(s))open.delete(i)};
  const spots=(s,g,n)=>Array.from({length:n+1},(_,i)=>[[W*i/n,g.y],[g.x,H*i/n]]).flat().map(([x,y])=>lab.move(s,g.id,x,y,W));
  let level=[lab.start,...(lab.presets??[]).map(([,p])=>({...lab.start,...p}))];level.forEach(see);
  for(let depth=0;depth<3&&open.size;depth++){const next=new Map();for(const s of level)for(const g of lab.grips(s,W))for(const q of spots(s,g,depth?(level.length<700?160:80):480)){see(q);if(next.size<900)next.set(JSON.stringify(q),q)}level=[...next.values()]}
  assert.deepEqual([...open].map(i=>lab.goals[i].text),[]);
 });
}
test('the numbers of the labs agree with formulas by hand',()=>{
 const cut=labs['beam-cut'].facts({...labs['beam-cut'].start,P:[[2,.8]],cut:2});near(cut.M,.8);near(cut.V,.4);
 const hill=labs['beam-hill'].facts({...labs['beam-hill'].start,q:[[0,6,0,6]]});near(hill.F,18);near(hill.at,4);near(hill.top[0],6/Math.sqrt(3),.05);near(hill.top[1],6*36/(9*Math.sqrt(3)),.03);
 const feet=labs['beam-feet'].facts(10*(Math.SQRT2-1)/2);near(feet.over,feet.mid,.01);
 const [x,m]=labs['beam-crane'].best(3);near(x,5.5,.06);near(m,60*5.5*5.5/12,.1);
 const back=labs['beam-back'].facts({L:8,m:[16,24,12]});assert.deepEqual(back.V,[8,4,-6,-6]);assert.deepEqual(back.P,[4,10,0]);
 const rope=labs['beam-cable'].facts(labs['beam-cable'].start);near(rope.top[1],(10*7+5*3)/10*3,.02);near(rope.H,12.75,.02);
 const tee=labs['bend-tee'].facts({B:100,H:100});near(tee.yb,80);near(tee.I/1e6,5.333,.001);near(tee.low,90);
 near(labs['bend-slide'].facts({shape:0,y:0}).t,1.5*60000/7200);near(labs['bend-slide'].facts({shape:1,y:0}).t,60000*88875/(8932500*10));
 const sag=l=>-Math.min(...l.Y.map(p=>p[1]));near(sag(labs['bend-chain'].lines({kind:0,p:2})),10*64/(48*2),.01);near(sag(labs['bend-chain'].lines({kind:1,p:4})),10*64/(3*2),.01);
 near(labs['bend-pair'].facts({t:5,n:20}).plate,100);near(labs['bend-prop'].facts({R:9}).sag,0);near(labs['bend-prop'].facts({R:9}).wall,-12);near(labs['bend-prop'].facts({R:9}).span,6.75);
 near(labs['bend-log'].facts({b:1/Math.sqrt(3)}).S,1,1e-6);near(labs['bend-log'].facts({b:.5}).I,1,1e-6);near(labs['bend-yield'].facts({k:2}).m,1.375);near(labs['bend-yield'].facts({k:1e4,off:true}).stress(1),-.5,.001);
 const st=labs['twist-steps'].facts({a:1200,b:400});near(st.end,1.29,.005);near(st.s1,37.7,.05);near(labs['twist-power'].facts({P:30,n:900}).T,318.3,.1);near(labs['twist-share'].facts({x:.4,d:50}).A,785.5,.1);
 near(labs['twist-tube'].facts({w:100}).t,40);near(labs['twist-belt'].facts({a:5,b:1}).d,44.2,.05);near(labs['twist-crack'].facts({M:600,T:800}).tau,40.74,.01);near(labs['twist-coil'].facts({F:100,d:4}).sag,25);near(labs['twist-ring'].facts({k:1e4,off:true}).stress(1),-1/3,.001);
 // Example values of the lesson on principal stresses, and Mohr's circle against the matrix of stresses.
 const el=labs['mohr-matrix'];for(const q of [0,17,63,140]){const c=Math.cos(q*Math.PI/180),d=Math.sin(q*Math.PI/180),f=el.force({sx:70,sy:-20,t:40,q});near(f.s,70*c*c-20*d*d+80*c*d);near(f.t,-90*c*d+40*(c*c-d*d))}
 near(labs['mohr-three'].facts({a:90,b:30}).top,45);near(labs['mohr-yield'].facts({a:105,b:-45}).vm,133.3,.1);near(labs['mohr-yield'].facts({a:105,b:-45}).tr,150);
 ['2.00','1.33','1.74','1.61','1.51'].forEach((v,i)=>near(labs['mohr-five'].facts({a:140,b:-70})[i],Number(v),.006));near(labs['mohr-mean'].facts({m:250,a:150}).ger,1.0,.001);
 const tank=labs['mohr-weld'];near(tank.at({q:35,t:0}).s,83.55,.01);near(Math.abs(tank.at({q:35,t:0}).t),23.49,.01);near(tank.at({q:90,t:0}).s,50);
 const [ga,gb,gc]=labs['mohr-gauges'].read(12);near((ga+gc)/2,200);near(Math.hypot((ga-gc)/2,gb-200),400);near(labs['mohr-crack'].facts({a:10,s:150,K:100}).limit,141.5,.1);near(labs['mohr-crack'].facts({a:10,s:150,K:30}).limit,12.73,.01);
 const slow=labs['mohr-grow'].facts({r:80,a:1}),fast=labs['mohr-grow'].facts({r:160,a:1});near(slow.end,4*fast.end,.01);assert.ok(slow.N/fast.N>8&&slow.N/fast.N<9.5);near(labs['mohr-life'].life({k:0,s:540}),3);near(labs['mohr-life'].life({k:0,s:200.0001}),6,.001);
 // Example values of the lesson on stretched bars
 near(labs['rod-drop'].facts({h:50,L:1.5}).f,116.5,.1);const hot=labs['rod-bolt'].facts({T:80,A:600});near(hot.s,56);near(hot.b,-28);near(labs['rod-fan'].facts({q:60}).V,48);const end=labs['rod-limit'];near(end.facts({x:5,off:false}).P,60);near(end.facts({x:5,off:true}).V,-18);near(end.facts({x:5,off:true}).O,18);
 near(labs['rod-heat'].facts({T:60,g:.8}).s,64);near(labs['rod-steps'].facts({a:-50,b:20}).end,-.25+20/60,.001);near(labs['rod-pillar'].at({b:Math.exp(.5)},40),2);near(labs['rod-pillar'].at({b:1},40),3);near(labs['rod-clamp'].facts({P:20,F:40}).b,45);near(labs['rod-walls'].facts({x:.3,g:0}).B,18);
 // Metals: packing of the cubes, lever rule, two-phase field at 800 °C, growth of a skin with √t, flaws and the passing stress Gb/L
 near(labs['metal-cell'].facts({c:'fcc',r:Math.SQRT2/4}).fill,Math.PI*Math.SQRT2/6);near(labs['metal-cell'].facts({c:'bcc',r:Math.sqrt(3)/4}).fill,Math.PI*Math.sqrt(3)/8);
 near(labs['metal-iron'].facts({c:.4,T:600}).parts[1][1],.38/.75);{const {parts:[f,g]}=labs['metal-iron'].facts({c:.3,T:800});near(f[1]*f[2]+g[1]*g[2],.3);near(f[1]+g[1],1)}
 near(labs['metal-skin'].facts({t:16,T:930}).depth/labs['metal-skin'].facts({t:4,T:930}).depth,2,.001);near(labs['metal-flaws'].facts({s:400,V:1,m:10}).P,Math.exp(-1));near(labs['metal-bow'].facts({L:80,t:0}).max,7830/80);
 // Stress and strain: joint, punch, blocked pad, shear in a slanted joint, neck at ε = n, largest force of a bond
 {const [q,b,e]=labs['stuff-joint'].facts({d:20,t:16}).s;near(q,40000/(2*Math.PI*100));near(b,125);near(e,62.5)}near(labs['stuff-punch'].facts({d:20,t:6}).F,113.097,.001);
 {const f=labs['stuff-block'].facts({x:0,y:0,z:-60});near(f.z,-300);near(f.x,90);near(f.V,-120)}near(labs['stuff-pocket'].facts({w:2,v:.49}).k,1.49*.02/.51);
 near(labs['stuff-scarf'].facts({a:45,P:24}).t,5);near(labs['stuff-scarf'].facts({a:30,P:24}).s,2.5);{const f=labs['stuff-neck'].facts({n:.25,e:.25});near(f.k,f.s);near(f.S,f.max)}
 {const v=labs['stuff-valley'],a=4,top=1+Math.log(2)/a;for(const d of [-.01,.01])assert.ok(v.facts({a,r:top}).F>v.facts({a,r:top+d}).F)}
 // Free bodies and balance: example values of the lessons
 near(labs['free-push'].facts({F:40,a:3,b:5}).C,25);near(labs['free-two'].facts({a:5,b:3}).T,37.5);near(labs['free-spread'].facts({a:0,b:4}).B,8);near(labs['free-step'].facts({h:20,fx:0,fy:0}).need,160);near(labs['free-balls'].facts({w:20+Math.sqrt(300)}).C,200);near(labs['free-flat'].facts({s:.2}).T,5000,2);
 {const f=labs['free-third'].facts({d:0});near(f.B,1.25*40);near(f.A,.375*40);near(f.MB,-10*16/8)}{const f=labs['free-meet'].facts({x:1.7,h:2.6});near(f.Ay/f.Ax,2.6*(4-1.7)/4/1.7)}
 near(labs['rest-lamp'].facts({a:30,b:45}).A,146.4,.1);near(labs['rest-lamp'].facts({a:30,b:45}).B,179.3,.1);near(labs['rest-arch'].facts({h:3}).H,30);near(labs['rest-lift'].facts({q:10}).F,5671,1);
 ['15','15','7.5','-25','30','-7.5','-12.5','10','-12.5'].forEach((v,i)=>near(labs['rest-section'].F[i],Number(v),1e-6));assert.ok(labs['rest-rock'].U({h:1.9},.02)>0&&labs['rest-rock'].U({h:2.1},.02)<0);assert.ok(labs['rest-pole'].U({P:19.9},.02)>0&&labs['rest-pole'].U({P:20.1},.02)<0);
 // Friction: example values of the lessons, the best angle, and the peaks carry the same area on every face
 near(labs['rub-climb'].facts({s:0,d:1.5}).h,4.77,.01);near(labs['rub-band'].facts({a:20,P:200}).f,-29,.1);near(labs['rub-band'].facts({a:20,P:0}).hi,288.5,.1);near(labs['rub-belt'].facts({t:3,m:.3}).k,285.7,.1);near(labs['rub-screw'].facts({p:6,m:.12}).eta,.3046,.0005);near(labs['rub-jump'].facts({u:60,k:1}).x,40);
 near(labs['rub-slant'].P(Math.atan(.5)*180/Math.PI,.5),500*Math.sin(Math.atan(.5)),1e-6);{const k=labs['rub-clutch'];for(const d of [-.02,.02])assert.ok(k.facts({r:1/Math.sqrt(3)}).most>k.facts({r:1/Math.sqrt(3)+d}).most);near(k.facts({r:0}).even,2/3)}
 // Areas: the sections of the lessons, and the L-profile added up from its two legs
 near(labs['shape-glue'].facts({a:10,b:20}).y,11.18,.01);near(labs['shape-tube'].facts({D:60}).r,3.5);near(labs['shape-toy'].facts({h:50/Math.SQRT2}).z,0,1e-9);near(labs['shape-strip'].facts({x:1,m:2}).Y,.3);near(labs['shape-axis'].facts({d:30}).far+.72,4*.72);
 {let A=0,x=0;const L=[[5,50,10,100],[55,5,90,10]];for(const [a,,b,h] of L){A+=b*h;x+=a*b*h}const c=x/A;let I=0,P=0;for(const [a,y,b,h] of L){I+=b*h**3/12+b*h*(y-c)**2;P+=b*h*(a-c)*(y-c)}for(const q of [0,45,135])near(labs['shape-turn'].I(q),(I-P*Math.sin(2*q*Math.PI/180))/1e6,.006)}
 // Motion: ladder of the lesson, crank against a small difference, loop of the slipping ball, energy and angular momentum of the thrown book
 near(labs['go-slide'].facts({d:3,p:.5}).v,1.25);near(labs['go-slide'].facts({d:3,p:.5}).top,1.5);near(labs['go-skid'].facts({t:2,k:.5}).v,14/3);near(labs['go-fall'].facts({q:0}).F,.25);near(labs['go-race'].facts({k:1,t:1}).roll,labs['go-race'].facts({k:1,t:1}).block/2);
 {const c=labs['go-crank'],h=.01;near(c.facts({q:50}).v,-(c.facts({q:50+h}).x-c.facts({q:50-h}).x)/(2*h*Math.PI/180)*10,1e-5);const I=[4.25,9.25,13],p=labs['go-book'].facts({a:1,t:0}).p,sum=(v,k)=>v.w.reduce((t,w,i)=>t+I[i]**k*w*w,0);for(const k of [1,2])near(sum(p.at(-1),k)/sum(p[0],k),1,1e-3)}
 {const c=labs['go-chimney'];let M=0;const x=.4;for(let i=0;i<2000;i++){const v=x+(1-x)*(i+.5)/2000;M+=(v-x)*(1.5*v-1)*(1-x)/2000}near(M*27,c.facts({x}).M,1e-4)}
 // States: loaded piston, two liquids, water gauge, bell, spring, path, two pistons, mountain and time scales.
 near(labs['sys-load'].facts({m:50,T:300}).p,149.05);near(labs['sys-depth'].facts({d:2,o:1}).p,100+7.848+9.81);near(labs['sys-tube'].facts({g:.981,l:0}).h,100);
 {const f=labs['sys-bell'].facts({d:20});near(f.p*(2-f.z),202.6);near(f.p,101.3+101.3/10.33*(20-f.z))}
 near(labs['sys-spring'].facts({V:14,k:50}).p,275);near(labs['sys-spring'].facts({V:14,k:50}).W,.85);near(labs['sys-route'].facts({V:.5,p:400}).W,160);near(labs['sys-route'].facts({V:.1,p:100}).W,40);
 near(labs['sys-rod'].facts({p:400,A:3}).q,200);near(labs['sys-air'].facts({z:8.484,T:290}).p,101.3/Math.E,1e-3);near(labs['sys-fast'].facts({t:0,d:8}).q,320);
 // Gases: box, line to absolute zero, blocks, balloon, van der Waals, joined tanks, mercury thread, pump, speeds and glow.
 near(labs['gas-box'].facts({V:.5,T:600}).p,400);near(labs['gas-zero'].facts({t:-273.15,m:1}).V,0);near(labs['gas-meet'].facts({t:40,c:2}).A,110/3,1e-4);near(labs['gas-state'].facts({V:.6,p:250}).T,500);
 {const f=labs['gas-lift'].facts({T:340,V:1000});near(f.L,1000*101.3/.287*(1/280-1/340));near(labs['gas-join'].facts({T:450,V:1}).p,120);near(labs['gas-thread'].facts({a:90,h:200}).L,200*760/960);near(labs['gas-pump'].facts({n:4,v:5}).p,6.25)}
 near(labs['gas-vdw'].facts({T:1,v:1}).p,1);near(labs['gas-z'].facts({p:1.001,T:1.05}).Z,labs['gas-z'].facts({p:1.0011,T:1.05}).Z,1e-3);{const Z=labs['gas-z'].facts({p:2,T:1.5}).Z,v=8*1.5*Z/3/2;near(12/(3*v-1)-3/v/v,2)}
 near(labs['gas-speed'].facts({T:300,g:2}).c,Math.sqrt(3*8314*300/28));near(labs['gas-glow'].facts({T:1449}).l,2);
 // Water and steam: kettle, map, shares, dome, cooker, table step, rigid tank, valve, slope, mixing, bubble and channel.
 {const f=labs['steam-kettle'].facts({q:2300,p:100});near(f.x,(84+2300-417.5)/2257.4,2e-3);near(f.T,99.6,.05);near(10**labs['steam-map'].facts({T:100,p:0}).line,101.42,.01);near(labs['steam-share'].facts({x:.1,p:100}).v,.1*1.694+.9*.001043,3e-3);near(labs['steam-dome'].facts({v:Math.log10(.25),p:Math.log10(200)}).x,.282,5e-3)}
 near(labs['steam-cooker'].facts({z:0,m:0}).T,100,.05);near(labs['steam-step'].facts({a:100,b:180,T:140}).l,(101.42+1002.6)/2);near(labs['steam-rigid'].facts({f:.5,T:100}).v,2/(1/.0010435+1/1.6719));near(labs['steam-valve'].facts({x:.98,p:1000}).h,.98*2777.1+.02*762.5,.5);
 near(labs['steam-slope'].facts({a:90,b:110}).L,2257,40);near(labs['steam-mix'].facts({m:2,w:20}).T,76,.3);near(labs['steam-seed'].facts({r:1,d:10}).hold,11.78,.01);near(labs['steam-void'].facts({x:.1,S:1}).a,1/(1+9*.0494),5e-3);
 // Work and heat: slices, Joule, loop, exponent, ice, outside air, straight line, share of heat, steps, tea, delay and engine.
 near(labs['work-slice'].facts({V:.4,k:1}).S,150);near(labs['work-slice'].facts({V:.4,k:1}).W,50*Math.log(4));near(labs['work-joule'].facts({h:2,r:10}).T,3.924/4.18);near(labs['work-poly'].facts({V:.4,p:500*.25**1.4}).W,(50-.4*500*.25**1.4)/.4);near(labs['work-ice'].facts({i:1,T:60}).T,(2*4.18*60-333)/(3*4.18));near(labs['work-air'].facts({V:2,m:40}).l,78.48);
 {const l=labs['work-line'],e=1e-4,Q=v=>l.facts({V:v,e:100}).Q;near((Q(.2+e)-Q(.2-e))/2/e,l.facts({V:.2,e:100}).dq,.1);near(l.facts({V:l.facts({V:.2,e:100}).q,e:100}).dq,0);near(labs['work-pay'].facts({n:1.25,k:1.4}).q,.375);near(labs['work-burst'].facts({k:1,p:100}).S,30);near(labs['work-burst'].facts({k:4000,p:100}).S,40*Math.log(4),.05)}
 {const f=labs['work-tea'].facts({t:0,m:.2,h:20});near(labs['work-tea'].facts({t:f.tau,m:.2,h:20}).T,20+70/Math.E);let A=0;const g=a=>labs['work-lag'].facts({a,d:20});for(let a=0;a<360;a++)A+=g(a+.5).F*(g(a+1).x-g(a).x);near(A,g(0).W);const E=labs['work-engine'].facts({p:4000,r:3000});let w=0;for(let j=0;j<4000;j++){const v=1/9+(j+.5)/4000*8/9;w+=(4000*(9*v)**-1.35-100*v**-1.35)*8/9/4000}near(w/(8/9),E.m,.5)}
 // First law: fridge, fast push, ways, mixing, growing c, stops, jump, cycle, halves, k, hydrogen, room.
 near(labs['law-fridge'].facts({P:150,c:2}).hot,450);near(labs['law-push'].facts({r:20,q:1}).T,293*20**.4);near(labs['law-ways'].facts({V:.1,p:300}).Q,260);near(labs['law-mix'].facts({m:3,T:500}).T,450);near(labs['law-stop'].facts({Q:95,P:200}).V,.2);near(labs['law-stop'].facts({Q:95,P:200}).W,20);near(labs['law-jump'].facts({r:5}).jump,1080/3.5);near(labs['law-jump'].facts({r:5}).slow,252.6,.1);near(labs['law-k'].facts({x:.5}).k,1.5);near(labs['law-room'].facts({T:20,g:1}).U,12.5);
 {let q=0;for(let T=300.5;T<800;T++)q+=.94+2e-4*T;near(labs['law-cp'].facts({T:800,b:2}).q,q);const c=labs['law-cycle'].facts({p:300,V:.3});near(c.q.reduce((a,b)=>a+b),c.W);near(c.W,40);const h=labs['law-half'].facts({Q:50,a:.5});near(h.Vl*h.p+h.Vr*h.p,200*.2);near(2.5*(h.p*h.Vl-10)+h.W,50);near(h.p*h.Vr**1.4,100*.1**1.4);near(labs['law-quanta'].facts({t:1.4}).c,1.5,.01);near(labs['law-quanta'].facts({t:Math.log10(400)}).c,2.5,.05)}
 // Flows: pipe, flow work, turbine, pump, nozzle, exchanger, filling, emptying, bleeding, level.
 near(labs['flow-pipe'].facts({d:50,c:2}).c2,8);near(labs['flow-push'].facts({x:1,T:300}).u+labs['flow-push'].facts({x:1,T:300}).w,labs['flow-push'].facts({x:1,T:300}).h);near(labs['flow-turbine'].facts({h:2400,c:180,q:100}).P,4925.25);near(labs['flow-pump'].facts({p:16,g:0}).w,1.5);near(labs['flow-nozzle'].facts({h:80,c:0}).c2,400);near(labs['flow-fill'].facts({p:600,a:100}).T,394,1);near(labs['flow-bleed'].facts({h:2900,y:.25}).P,15500);near(labs['flow-level'].facts({m:80,a:.2}).L,100);near(labs['flow-valve'].facts({p:11,g:1}).T,16);
 {let w=0;for(let j=0;j<4000;j++){const p=1+(j+.5)/4000*9;w+=86.1*p**(-1/1.4)*9/4000}near(labs['flow-pump'].facts({p:10,g:1}).w,w,.1);let m=1000/.287/300,T=300;for(let j=0;j<20000;j++){const d=m/40000;T-=.4*T*d/m;m-=d}const p=m*.287*T;near(labs['flow-empty'].facts({p,q:1}).T,T,.05);for(const r of [0,1]){let h=80,c=r?labs['flow-swap'].facts({h:3,c:2,r}).tc:15;for(let j=0;j<20000;j++){const q=12*(h-c)/20000;h-=q/12.54;c+=(r?-q:q)/8.36}near(h,labs['flow-swap'].facts({h:3,c:2,r}).th);near(c,r?15:labs['flow-swap'].facts({h:3,c:2,r}).tc)}}
 // Second law: rest state, claims, Carnot cycle, plant, engines in a row, three temperatures, chain, collector, pace, cold.
 near(labs['second-way'].facts({T:80}).S,0);near(labs['second-claim'].facts({w:50,H:600,L:300}).S,0);near(labs['second-pump'].facts({T:0,e:40}).c,3.52);near(labs['second-plant'].facts({e:36,m:40}).coal,111.1,.1);near(labs['second-plant'].facts({e:36,m:40}).L,1422,1);near(labs['second-row'].facts({T:600,H:1200}).a,labs['second-row'].facts({T:600,H:1200}).b);near(labs['second-row'].facts({T:750,H:1200}).A,375);near(labs['second-three'].facts({w:620,q:200}).S,.1);near(labs['second-three'].facts({w:600,q:400}).S,0);near(labs['second-chain'].facts({F:1000,e:100,T:-3}).H,7.3);near(labs['second-cold'].facts({t:Math.log10(4),e:100}).w,74);
 {const f=labs['second-carnot'].facts({t:3.99999,H:400});near(f.W,f.q-f.c);near(f.W/f.q,.25,.001);const top=(l,k,s,a,b)=>{let m=0,x=0;for(let v=a;v<=b;v+=.5){const p=labs[l].facts({...s,[k]:v});if(p[l==='second-way'?'S':'P']>m){m=p[l==='second-way'?'S':'P'];x=v}}return x};near(top('second-sun','T',{a:500},300,700),Math.sqrt(300*700),.5);near(top('second-pace','x',{H:1000},700,1000),(1000+Math.sqrt(3e5))/2,.5);near(top('second-way','T',{},20,40),25.5,.01);const p=labs['second-pace'].facts({x:(1000+Math.sqrt(3e5))/2,H:1000});near(p.e,1-Math.sqrt(.3));near(p.q/((1000+Math.sqrt(3e5))/2),(p.c-300)/p.c)}
 // Entropy: gap, arrangements, water, rectangle, air, blocks, area, baths, loop, tube, mixture, price list.
 near(labs['ent-gap'].facts({a:600,b:300}).S,1);near(labs['ent-ways'].facts({v:2,N:10}).ways,1024);near(labs['ent-carnot'].facts({T:600,L:300,s:1.5}).W,300);near(labs['ent-air'].facts({T:300*5**(.287/1.005),p:500}).s,0);near(labs['ent-blocks'].facts({q:200,a:500,m:1}).S,.129,.001);near(labs['ent-area'].facts({s:1.2,T:500}).q,400);near(labs['ent-bath'].facts({k:1,B:400}).S,.158,.001);near(labs['ent-bath'].facts({k:2,B:400}).S,.083,.001);near(labs['ent-loop'].facts({T:900,L:300}).e,.45,.002);near(labs['ent-tube'].facts({d:100,p:200}).S,.14,.001);near(labs['ent-mix'].facts({x:.5,k:1}).S,8.314*Math.LN2);
 {let S=0;for(let T=300.5;T<400;T++)S+=4.18/T;near(labs['ent-heat'].facts({T:400,a:300}).s,S,.001);const f=labs['ent-lost'].facts({F:1500,S:500,r:1});near(f.gap,400);near(300*f.sg,f.gap);near(f.W+f.eng+f.gap+1000-f.max,1000)}
{const L=labs;near(L['isen-three'].facts({p:128**.5*128**.5,k:1.4}).T,1200,1);let f=L['isen-real'].facts({e:80,r:6,m:0});near(f.T,300+201/.8,2);near(f.ds,1.005*Math.log(f.T/f.S));f=L['isen-steam'].facts({p:1,e:85});near(f.hs,2180,3);near(f.w,.85*1243,3);f=L['isen-curve'].facts({v:.5,k:1.4});near(f.a,2.639,.01);let S=0;for(let i=0;i<1e4;i++)S+=((.5+.00005*(i+.5))**-1.4)*.00005;near(f.wa,S,.001);near(L['isen-nozzle'].facts({e:25,T:500,r:3}).c*2,L['isen-nozzle'].facts({e:100,T:500,r:3}).c);
f=L['isen-stage'].facts({N:2,m:0,e:85});near(f.all,(20**(2/7)-1)/((1+(20**(1/7)-1)/.85)**2-1),.001);f=L['isen-cool'].facts({m:12**.5,e:100,r:12});near(f.w1,f.w2);near(f.w,2*301.5*(12**(1/7)-1));f=L['isen-turbo'].facts({r:10,T:1300,e:90});near(f.w,1.005*300*(10**(2/7)-1)/.85);near(f.left,10*(f.S/1300)**4,.001);near(L['isen-bottle'].facts({p:100,q:1}).x,.2**(1/1.4),.001);near(L['isen-piston'].facts({c:5,r:6}).e,1.05-.05*6**(1/1.3),.001)}
{const L=labs;near(L['exg-fall'].facts({a:1000,b:500}).s,1);near(L['exg-house'].facts({w:0,o:273}).e,20/293,.001);let q=0;for(let T=290.05;T<360;T+=.1)q+=.418*(1-290/T);near(L['exg-slice'].facts({T:360,k:3}).a,q,.05);let f=L['exg-tank'].facts({r:3});let w=0;for(let i=0;i<2e4;i++){const v=1+2*(i+.5)/2e4;w+=(300/v-100)*2/2e4}near(f.w,w,.05);near(L['exg-tank'].facts({r:0}).w,100);near(L['exg-cold'].facts({T:100}).x,2);f=L['exg-turb'].facts({a:1100,d:90});near(f.S,659,1);near(f.x,300*1.005*Math.log(f.T/f.S),.1);
f=L['exg-exch'].facts({N:1,c:1});near(f.q,100);near(f.h,400);near(f.loss,290*Math.log(400*400/150000),.001);f=L['exg-mix'].facts({h:80});near(f.m*70,3000,.01);f=L['exg-chain'].facts({m:520,e:85,c:308});near(30+4+f.g+f.t+f.k+f.w,100);near(f.q+f.w,90);near(L['exg-gap'].facts({T:100,d:20}).x,300*(1/80-1/100),.001);near(L['exg-sep'].facts({x:-1,e:20}).w,5.743,.01);near(L['exg-cost'].facts({A:20*Math.sqrt(10),p:10}).m,L['exg-cost'].facts({A:20*Math.sqrt(10),p:10}).l)}
{const L=labs;let f=L['ran-build'].facts({b:275.6,T:500,k:45.81});near(f.eta,.384,.002);near(f.x,.831,.002);f=L['ran-reheat'].facts({q:3,T:500});near(f.eta,.408,.001);near(f.o.x,.95,.004);f=L['ran-feed'].facts({q:Math.log10(500)});near(f.y,.178,.001);near(f.eta,.421,.001);f=L['ran-mean'].facts({p:Math.log10(8000),T:500});near(f.eta,(3399-2130)/(3399-192),.002);f=L['ran-chain'].facts({b:90,c:42,g:97});near(f.F,1636,1);near(f.st+f.co+f.sh+600,f.F);near(L['ran-combi'].facts({g:40,s:35}).t,61);
f=L['ran-nuc'].facts({q:1,T:0});near(f.x1,.70,.005);f=L['ran-pinch'].facts({q:Math.log10(2500),d:20});near(550*(600-f.out)/f.m,3552-167.5,6);near(550*(600-f.T-20),f.m*(f.q2*1000/f.m));near(L['ran-decay'].facts({t:Math.log10(3600),P:3000}).q,39,1);near(L['ran-creep'].facts({T:612,w:30}).h,5e4);f=L['ran-load'].facts({p:8,w:0});near(f.eta,.394,.002);f=L['ran-river'].facts({r:15,m:50});near(4.18*50*(f.out-15),f.h4-f.h1,3)}
{const L=labs;let f=L['eng-otto'].facts({r:9,q:900});near(f.w,526,1);near(f.pm,687,2);near(L['eng-diesel'].facts({r:16,c:2}).eta,.614,.002);f=L['eng-loss'].facts({r:9,c:84,t:88});near(f.T2,612,1);f=L['eng-best'].facts({a:600,T:1200});near(f.w,f.max);near(f.r,2**3.5);f=L['eng-peak'].facts({p:6,q:1000});near(f.o.p3,6000,1);near(f.d.p3,6000,1);f=L['eng-regen'].facts({r:12,x:.8});const t=1300-1300*(1-12**(-2/7))*.88,c=300+300*(12**(2/7)-1)/.85;near(f.q,1.005*(1300-c-.8*(t-c)),.1);
f=L['eng-step'].facts({n:1,x:1});near(f.eta,1-300/1200*10**(2/7),.001);near(L['eng-stir'].facts({T:900,x:1,v:3}).eta,2/3);f=L['eng-bench'].facts({M:120,N:2000});near(f.BP,25.13);near(f.sfc,3600/(43*f.eta),.1);f=L['eng-knock'].facts({r:12,o:91,N:2000});near(f.f,5)}
 // Refrigeration: table points and energy balance, ice, house, flash, size, two stages, air, three temperatures, winter, gaps, cold, fluids.
 {const f=labs['ref-loop'].facts({a:-20,b:40});near(f.q,386.6-256.4,.2);near(f.h2,429.1,.3);near(f.h2-f.h3,f.q+f.w);near(f.carnot,253.15/60)}
 near(labs['ref-ice'].facts({d:3}).gap,14);near(labs['ref-home'].facts({o:0,r:35}).c,.45*313.15/45);near(labs['ref-flash'].facts({b:40,u:10}).x,(241.7-173.6)/213,.003)
 {const f=labs['ref-size'].facts({a:-10,e:100});near(f.V,3600*10/(392.7-256.4)*.0999,.3);const t=labs['ref-two'].facts({m:2.4});near(t.q+t.w1+t.w2,t.m2*(t.q+t.w1-t.m2*0)/t.m2+t.w2,1e-6);assert.ok(t.T2<t.T1)}
 {const f=labs['ref-air'].facts({r:4,e:100}),g=4**(2/7);near(f.T4,310/g);near(f.cop,1/(g-1),.001);near(labs['ref-heat'].facts({g:90,o:35,c:7}).max,(1-308.15/363.15)*280.15/28)}
 {const f=labs['ref-year'].facts({o:-15,P:8});near(f.max,8*.67);near(f.b,8.75-5.36);near(labs['ref-gap'].facts({A:2}).c,.6*251/48);near(labs['ref-deep'].facts({t:Math.log10(75),k:1}).w,3)}
 for(const [,p1,p2] of FLUIDS)assert.ok(p2>p1);near(sat(0).hf,200,.01);near(sat(40).p,1016.6,1)
 // Mixtures and moist air: Dalton, table values, lesson example, window, press, hall, tubes, wet bulb, cloud, work of sorting.
 near(labs['wet-share'].facts({a:40,b:60,V:1}).p,100*8.314*.3,.01);near(pg(20),2.339,.01);near(pg(30),4.247,.02);near(dew(pg(12)),12,1e-6);near(om(.6*4.25),16.06,.02)
 {const f=labs['wet-cool'].facts({a:12,b:20});near(f.q,71.2-34.1,.3);near(f.water,16.1-8.7,.15);near(f.phi,1.40/2.34,.005)}
 near(labs['wet-pane'].facts({f:50,o:-5,U:5.8}).Ts,20-5.8/7.7*25);{const f=labs['wet-press'].facts({p:600,T:25});near(f.w2,622*3.17/596.8,.03);near(f.w1-f.w2,f.drip)}
 {const f=labs['wet-hall'].facts({n:100,T:16});near(f.m,12.5/8.16);near(f.d*f.m*2.5,5.5)}near(labs['wet-pass'].facts({t:10,n:3}).T,10+.216*20);{const t=wetBulb(30,10);near(heat(t,full(t)),heat(30,10),.001);near(wetBulb(20,full(20)),20,.001)}
 near(labs['wet-cloud'].facts({T:28,d:16}).z,1.5);near(labs['wet-room'].facts({o:0,a:0}).phi,.611/2.487,.01);near(labs['wet-sort'].facts({y:Math.log10(.12),e:100}).w,56.69*Math.log(1/.12),.05);near(labs['wet-lake'].facts({t:14}).dw,0,.1);near(labs['wet-fog'].facts({o:2,m:50}).M.T,18)
 // Fluids: honey, cube of air, film, table viscosities, slope and disc of the lesson, tube, pump, falling film, plate, bearing, thin air.
 near(labs['vis-push'].facts({F:20,t:3}).fluid,.6);near(labs['vis-point'].facts({e:-6}).N/1e6,24.5,.1);near(labs['vis-film'].facts({h:.5,V:.5,m:0}).t,1);near(muAir(20)*1e6,18.13,.1);near(muWater(20)*1e3,1.002,.003);near(muWater(60)*1e3,.466,.004)
 near(labs['vis-slope'].facts({a:15,h:.1}).V,1.02,.01);near(labs['vis-disc'].facts({r:.5,R:50}).T,.49,.002);near(labs['vis-tube'].facts({d:1,q:0}).h,29.8,.1);near(labs['vis-boil'].facts({p:100,T:80}).need,97.4,.6)
 {const w=labs['vis-wall'],f=w.facts({y:.5,h:3}),e=1e-5;near((w.facts({y:.5+e,h:3}).u-w.facts({y:.5-e,h:3}).u)/(2*e*.003),f.g,.01);near(f.mean/f.max,2/3)}
 {const m=labs['vis-mid'];near(m.facts({x:1/3,q:4}).F,.05/.002+.2/.004);assert.ok(m.facts({x:.3,q:4}).F>m.facts({x:1/3,q:4}).F)}{const t=labs['vis-bear'].facts({T:10,v:1}).t;near(50*Math.exp(-.03*t),.6*t,.001)}near(labs['vis-thin'].facts({p:2,d:-2}).l*1e6,68.9,.2)
 // Fluids at rest: tube, wall, barge and arc of the lesson, tilted tube, leaning gate, hinge, log, moving tanks, loose water, dam, silo.
 near(labs['hyd-tube'].facts({p:9.81,k:1}).h,1);near(labs['hyd-wall'].facts({H:2}).F,19.62);near(labs['hyd-ship'].facts({q:0,b:8,g:2.5}).GM,1.17,.005);near(labs['hyd-tilt'].facts({a:30,p:78.48}).L,20)
 {const f=labs['hyd-gate'].facts({t:0,a:90});near(f.e,1/3);near(f.F,19.62)}{const f=labs['hyd-curve'].facts({R:1,k:0});near(f.F,9.13,.01)}near(labs['hyd-open'].facts({H:3,c:.8}).lim,2.667,.001);near(labs['hyd-log'].facts({s:.5,h:Math.SQRT1_2}).GM,0,1e-9)
 {const f=labs['hyd-pull'].facts({a:7,f:.3}),t=7/9.81;near(f.back*f.x/2,.6,1e-6);near(f.back/f.x,t)}near(labs['hyd-spin'].facts({w:8,f:.2}).z,.13,.001)
 {const f=labs['hyd-spin'].facts({w:16,f:.2});let v=0;for(let i=0;i<4000;i++){const r=(i+.5)/4000*.2;v+=2*Math.PI*r*Math.max(0,256*(r*r-f.r0**2)/19.62)*.2/4000}near(v/(Math.PI*.04),.2,.0005)}
 near(labs['hyd-slop'].facts({w:10,k:2}).loss,20*1000/12/1200/4);near(labs['hyd-dam'].facts({B:30/(1.4*.7),u:100}).S,1,1e-9);near(labs['hyd-silo'].facts({z:30,D:2}).p,20,.02)
 // Motion of fluids: acceleration in the nozzle, material rate, square in simple shear, swirl, drain, stretching, PIV
 near(labs['kin-watch'].facts({d:0,p:0}).a,16);near(labs['kin-watch'].facts({d:1,p:0}).a,80);near(labs['kin-boat'].facts({v:2,g:.5}).all,4.5);
 const sq_=labs['kin-patch'].facts({a:0,b:.6,c:0});near(sq_.w,-.3);near(sq_.M[1],.6);near(sq_.M[0],1);const str_=labs['kin-patch'].facts({a:1,b:0,c:0});near(str_.M[0]*str_.M[3],1);near(str_.M[0],Math.E);
 near(labs['kin-jet'].facts({x:1.5,y:2}).a,10);near(labs['kin-tube'].facts({x:2,p:4}).b,1);near(labs['kin-swirl'].facts({r:.7,t:1,c:.35}).V,.5);near(labs['kin-drain'].facts({m:1,k:1}).a,45);near(labs['kin-turn'].facts({q:45}).e,.5);near(labs['kin-piv'].facts({t:100,v:10}).px,20);near(labs['kin-mix'].facts({t:7,k:1}).L,1096.6,.1);
 // Balance of mass: pipe, hot gas, tank, profiles (1/2 and 2n²/((n+1)(2n+1))), joint pipe, mixing, cone, plate, discs, room, sound
 near(labs['con-pipe'].facts({d:50}).v,4);near(labs['con-hot'].facts({T:600,p:100}).v,20);near(labs['con-tank'].facts({a:6,b:2,t:60}).h,.84);near(labs['con-prof'].facts({x:.7071,k:0}).mean,.5,.002);near(labs['con-prof'].facts({x:.7071,k:0}).share,.75,.005);near(labs['con-prof'].facts({x:1,k:.625}).mean,98/120,.003);
 near(labs['con-join'].facts({d:50,v:4}).V,3);near(labs['con-salt'].facts({t:100,q:10}).c,.3679);near(labs['con-slope'].facts({h:1,k:1}).V,Math.PI*(1.2**3-.2**3)/3);near(labs['con-plate'].facts({d:40,k:0}).disp,20);near(labs['con-plate'].facts({d:40,k:1}).disp,5);near(labs['con-gap'].facts({h:1,r:100}).u,.5);near(labs['con-room'].facts({t:2,q:30,V:60}).c,420+600*(1-1/Math.E),.1);near(labs['con-sound'].facts({v:2,q:45}).dt,2*(.1*Math.SQRT2)*2*Math.SQRT1_2/1480**2*1e9,.1);
 // Forces of a flow: turned jet, plate, nozzle, blades, bend, cup, step, gate, propeller, Betz, rocket, wave in the pipe
 near(labs['mom-turn'].facts({q:60}).F,100);near(labs['mom-plate'].facts({v:10,d:20}).F,31.42);near(labs['mom-nose'].facts({d:50}).R,500*(16-1)*(.02/(Math.PI*.0025))**2*Math.PI*.0025-20*3*.02/(Math.PI*.0025),.5);near(labs['mom-chase'].facts({u:10,k:0}).P,4);near(labs['mom-chase'].facts({u:15,k:1}).P,6.75);near(labs['mom-bend'].facts({q:90,p:100,v:6}).F,Math.SQRT2*1360,.1);
 near(labs['mom-cup'].facts({x:.5,q:180}).e,1);near(labs['mom-step'].facts({d:113.137}).dp,9,.001);{const g=labs['mom-gate'].facts({h:2,a:.4});near(g.V*g.V/2+9.81*2,g.v*g.v/2+9.81*.4,1e-6);near(g.F,9.81*1.6**3/(2*2.4),.01)}{const p=labs['mom-prop'].facts({A:.5,v:20});near(1.2*.5*(20+p.w/2)*p.w,1000,1e-6)}
 near(labs['mom-wind'].facts({r:1/3}).c,16/27,1e-9);near(labs['mom-rocket'].facts({b:1-Math.exp(-2),c:3}).v,6);{const h=labs['mom-hammer'],s={c:.1,v:2};near(h.p(1,.5,s),2.4);near(h.p(1,1.5,s),-2.4);near(h.p(0,.7,s),0,1e-9);near(h.p(1,1,{c:2,v:2}),1.2)}
 // Bernoulli: shares, Pitot, energy line, heads, lift, reach, siphon, Venturi, pump and pipe, bend, notch, gauge, suction, best flow
 near(labs['ber-pay'].facts({z:1,d:50}).p,58-128-9.81);near(labs['ber-pitot'].facts({v:2}).h,.2039);near(labs['ber-line'].facts({Q:20,H:16}).end,12+16-40*(.02/(Math.PI*.0025))**2/19.62);near(labs['ber-way'].facts({a:1,b:4,p:60,q:20}).A,7.116);near(labs['ber-reach'].facts({z:.5,H:1}).x,1);near(labs['ber-siphon'].facts({t:1,e:4}).p,101.3-49.05);
 {const f=labs['ber-throat'].facts({d:50,Q:10});near(f.h,15*f.V**2/19.62)}{const f=labs['ber-match'].facts({k:2,w:1});near(40-.006*f.Q**2,10+.007*f.Q**2,1e-9)}near(labs['ber-curve'].facts({r:2,k:0}).B,8);near(labs['ber-curve'].facts({r:2,k:1}).p,6);near(labs['ber-weir'].facts({h:.2,k:0}).Q,79.2,.2);near(labs['ber-weir'].facts({h:.2,k:1}).Q,8/15*.6*4.4294*.2**2.5*1000,.05);near(labs['ber-ice'].facts({z:0,b:0}).v,100,.05);near(labs['ber-suck'].facts({z:3,T:20}).pv,2.34,.01);near(labs['ber-suck'].facts({z:3,T:100}).pv,101.3,.6);near(labs['ber-best'].facts({q:1,d:400}).P,0);
 // Groups and models: units of the Reynolds number, ratios, tunnel, ship, pendulum, scaling, friction line, vortices, blast, walking, size
 {const u=labs['dim-unit'].facts({a:1,b:1,c:1});near(Math.abs(u.kg)+Math.abs(u.m)+Math.abs(u.s),0)}near(labs['dim-force'].facts({l:0,v:0}).re,1e6,1);near(labs['dim-tunnel'].facts({x:5,p:5}).v,30);near(labs['dim-ship'].facts({v:2.5,x:16}).fr,10/Math.sqrt(981));near(labs['dim-swing'].facts({l:1,g:2}).T,2.006);near(labs['dim-law'].facts({x:25,k:1}).P,3.5);
 {const t=labs['dim-tow'].facts({V:8,x:25});near(t.sf/(512e2*1500)*1e3,1.55,.03);near(t.sw/t.mw,25**3,1)}near(labs['dim-sing'].facts({V:11,d:5}).f,440);near(labs['dim-blast'].facts({e:14}).R(25),139,.6);near(labs['dim-walk'].facts({l:.9,v:3,g:2}).max,2.971);near(labs['dim-beast'].facts({x:10,b:1}).s,1);near(labs['dim-beast'].facts({x:10,b:0}).s,10);
  { const p=id=>labs['lam-'+id], F=(id,st)=>p(id).facts(st);
  near(F('dye',{v:.23,d:10,k:2}).re,2300,1); near(F('plug',{r:.5}).tau,20); near(F('plug',{r:Math.SQRT1_2}).u,1);
  near(F('plug',{r:.5}).push,F('plug',{r:.5}).tau*F('plug',{r:.5}).A); // pressure and friction balance
  near(F('four',{r:.9,k:1}).q,.6561,1e-6); near(F('four',{r:1,k:4}).q,.25,1e-6);
  near(F('flat',{re:3}).mid,2,1e-9); near(F('layer',{y:0}).u,1,.01); near(F('layer',{y:2}).u,Math.log(100)/.41+5,.4);
  near(F('duct',{a:20}).d,4*100/50,1e-9);
  near(F('gap',{p:-1}).q,0,1e-9); near(F('gap',{p:-1}).up,4,1e-9); near(F('gap',{p:-1/3}).low,0,1e-9);
  near(F('loss',{q:3,k:0}).two,2,1e-6); near(F('loss',{q:4,k:0}).two,2**1.75,1e-6);
  near(F('inlet',{x:0,re:1000}).L,60,1e-9); near(F('film',{h:.2,a:90}).u,1200*9.81*4e-8/4*1000,1e-9);
  // Bingham core: 10 Pa of 25 Pa at the wall
  near(F('mud',{p:1,y:10}).c,.4,1e-9); near(F('warm',{v:5,h:.06}).P,p('warm').heat({v:5,h:.06},F('warm',{v:5,h:.06}).T),.01);
  near(F('whirl',{e:0,v:0}).k,.0316,1e-3); }
  { const F=(id,st)=>labs['pip-'+id].facts(st);
  near(F('moody',{re:3,k:4}).f,.064,1e-9); near(F('moody',{re:5,k:0}).f,.018,.0002); // Moody chart, smooth, Re = 100 000
  near(F('moody',{re:7.9,k:3}).f,(2*Math.log10(370))**-2,.0002); near(F('drop',{v:2,d:50}).h,8.155,.01);
  near(F('parts',{k:4,L:20}).m,2.5,1e-9); near(F('wide',{D:2,a:90}).K,.5625,1e-9);
  near(F('side',{d:200,L:1}).r,2**2.5,1e-6); near(F('chain',{x:.5,d:50}).h,16.5,1e-6);
  near(F('meet',{k:0,z:10}).q,30,1e-6); near(F('meet',{k:0,z:10}).h,19,1e-6);
  const c=labs['pip-cost'].facts({d:150,e:1}); near(c.s,c.best,.3); near(F('cost',{d:150,e:4}).b/c.b,4**(1/6),1e-9);
  const V=F('guess',{v:1,H:10}).V; near(labs['pip-guess'].need(V),10,.01);
  const d=(1/40)**.25; near(F('jet',{d}).eff,2/3,1e-9); near(F('hill',{z:6,v:2}).p,16-25*.20387-6,.01);
  near(F('pair',{m:1,r:.03}).q,28.284,.01); near(F('pair',{m:2,r:.03}).h,.03*60/.09,1e-6);
  near(F('slow',{q:.5,z:0}).nn,.5,1e-9); near(F('slow',{q:.5,z:0}).hp,.25,1e-9);
  near(F('loop',{q:40,r:4}).a,F('loop',{q:40,r:4}).b,1e-9); }
  { const F=(id,st)=>labs['bod-'+id].facts(st);
  near(F('plate',{x:.15,u:10}).d,5*150/Math.sqrt(1e5),1e-9); near(F('plate',{x:.4,u:10}).d/F('plate',{x:.1,u:10}).d,2,1e-9);
  near(F('miss',{k:0,d:6}).F,.12,1e-9); near(F('miss',{k:1,d:30}).H,2.5,1e-9); near(F('leave',{p:12}).slope,0,1e-9);
  near(F('fall',{t:20,A:30*1.4}).vt,5.58,.01); near(F('sink',{d:-1,k:0}).v,(7800-900)*9.81*1e-8/1.8,1e-6); // Stokes
  near(F('bike',{v:10,k:0}).F,33,1e-9); near(F('slow',{v:70,k:0,h:0}).vs,57.1,.1);
  near(F('polar',{v:Math.sqrt(4000),m:1}).a,F('polar',{v:Math.sqrt(4000),m:1}).b,1e-9);
  near(F('spin',{w:5,v:25}).S,.1382,1e-3); near(F('tower',{v:30,d:3}).M,1.4,.03); }
  { const F=(id,st)=>labs['mach-'+id].facts(st); // tables for air
  near(F('cone',{v:680.6,T:15}).mu,30,.1); near(F('stop',{M:2,T:250}).T0,450,1e-9); near(F('stop',{M:1,T:250}).r,1.893,.001);
  near(F('laval',{x:.35}).p,.528,.001); near(F('choke',{b:.1,T:300}).m,.0404*50/Math.sqrt(300),.001); near(F('choke',{b:.1,T:300}).r,1,.001);
  const b=F('back',{b:.7}); near(b.p1,.937,.001); near(b.p2,.513,.001); near(b.p3,.094,.001);
  near(F('shock',{M:2}).p,4.5,1e-9); near(F('shock',{M:2}).M2,.5774,1e-4); near(F('shock',{M:2}).k,.7209,1e-4); near(F('shock',{M:3}).k,.3283,1e-4);
  near(F('tank',{t:0,d:3}).l,.0404*Math.PI/4*9e-6*1e6/Math.sqrt(300)*1000,.05); near(F('pipe',{L:6,M:.3}).max,5.2993*2.5,.01);
  near(F('bub',{a:0,p:1}).c,1480,1e-6); near(F('bub',{a:.5,p:1}).c,Math.sqrt(1.4e5/(1000*.25)),.2);
  near(F('ramp',{k:1,d:10}).steps[0].b,31.85,.05); near(F('ramp',{k:0,d:10}).p,.499,.001); // oblique shock chart, M = 2.5, 10 degrees
  }
  { const p=id=>labs['rot-'+id],F=(id,st)=>p(id).facts(st);
  near(F('tri',{cu:12,cm:5,u:19}).H,23.24,.01); near(F('lean',{b:90,q:1}).H,25*25/9.81,1e-6); near(F('lean',{b:30,q:.8}).H,25*(25-4/Math.tan(Math.PI/6))/9.81,1e-6);
  const b=F('best',{k:0,m:1}); near(b.H,50-.03*b.q**2,1e-6); near(F('similar',{m:.5,d:2}).Q,4,1e-9); near(F('similar',{m:.5,d:2}).P,4,1e-9);
  near(F('pick',{h:2,q:-1}).N,1450*Math.sqrt(.1)/10**1.5,1e-6); near(F('suck',{h:0,T:20}).v,2.339/9.81,.001); near(F('suck',{h:0,T:80}).v,47.4/9.81,.02);
  near(F('cup',{x:.5,b:180}).e,1,1e-9); near(F('cup',{x:.46,b:165}).e,2*.46*.54*1.9659,1e-3);
  near(F('stage',{x:Math.cos(Math.PI/9)/2,r:0}).e,Math.cos(Math.PI/9)**2,1e-9); near(F('stage',{x:Math.cos(Math.PI/9),r:1}).w,Math.cos(Math.PI/9)**2,1e-9);
  near(F('tube',{D:2,h:2}).lost,1.75**2/19.62,1e-9); near(F('stroke',{t:1,L:800}).h,1200*2/9.81,1e-6); near(F('stroke',{t:10,L:800}).h,800*2/9.81/10*2,1e-6);
  near(F('store',{H:300,V:1}).E,.736,.001); near(p('surge').h(.6),Math.max(p('surge').h(.55),p('surge').h(.6),p('surge').h(.65)),1e-9); near(F('coast',{t:3,J:3}).q,.5,1e-9); }
  { const F=(id,st)=>labs['way-'+id].facts(st),SB=5.67e-8;
  near(F('three',{T:120,v:5}).a,2500,1e-6); near(F('three',{T:226.85,v:0}).r,.9*SB*(500**4-293.15**4),.01); near(F('wall',{m:2,L:100}).q,160,1e-9); near(F('chain',{a:1,b:2,c:3}).d[2],15,1e-9);
  near(F('touch',{m:2,T:0}).t,1.3*34/2.9,1e-9); near(F('pane',{g:0,z:0}).U,1/(.125+.008+.04),1e-3); near(F('pane',{g:10,z:0}).nu,1,1e-9); near(F('house',{w:100,To:-10}).ts,20-30/(.125+.25+2.5+.04)/8,1e-9);
  near(F('side',{a:20,u:.5}).q,1.3*4*25+.5*16*25,1e-9); near(F('dew',{p:0,f:50}).Td,9.27,.03); near(F('dew',{p:1,f:50}).q,F('dew',{p:0,f:50}).q,1e-9); near(F('hr',{T:26.85,e:.9}).hr,4*.9*SB*296.6**3,.02);
  { const T=F('sense',{h:40,s:0}).T+273.15; near(40*(673.15-T),.8*SB*(T**4-473.15**4),.01); } { const s=F('sun',{a:.7,v:2}); near(s.up+s.down,560,1e-9); }
  near(F('foil',{p:-3,m:0}).rad/F('foil',{p:-3,m:9}).rad,10,1e-9); near(F('foil',{p:5,m:0}).gas,.017*216/.02,.5); near(F('cost',{L:12,c:8}).best,Math.sqrt(.04*128/300)*100,1e-9); { const a=F('cost',{L:13.064,c:8}); near(a.heat,a.ins,.02); }
  { const s=F('fuel',{q:20,h:10}); near(s.Tc-s.Ts,20000/(12*Math.PI),1e-6); near(s.gap,20000/(Math.PI*82),1e-6); } }
  { const F=(id,st)=>labs['cd-'+id].facts(st),P=Math.PI;
  near(F('slice',{b:0,x:30}).qin,800,1e-9); { const s=F('slice',{b:20,x:40}); near(s.net,s.src*.01,1e-6); }
  near(F('pipe',{g:1,r:40}).T,50,1e-9); near(F('pipe',{g:2,r:40}).T,100/3,1e-9); near(F('crit',{r1:2,r:10,h:10}).q,2*P*60/(10*Math.log(5)+10),1e-9);
  { const s=F('heat',{L:20,c:1}); near(s.Tm,70,1e-3); near(s.xm,10,1e-3); near(s.q1+s.q2,200,1e-6); } { const s=F('heat',{L:20,c:0}); near(s.Tm-s.T1,100,.01); } { const s=F('heat',{L:30,c:.4}); near(s.q2*1e3,8000*(s.T2-40),1); }
  near(F('rod',{R:5,m:1}).d,20000/(12*P),1e-6); near(F('rod',{R:9,m:1}).d,20000/(12*P),1e-6); near(F('order',{o:0,t:30}).q,2*P*180/(Math.log(2)/.03+Math.log(1.5)/.09+100/90),1e-6);
  near(F('cone',{a:4,x:50}).Q,5*3/Math.log(4),1e-9); near(F('cone',{a:3,x:50}).T,100*(1-Math.log(2)/Math.log(3)),1e-9); near(F('decay',{t:Math.log10(86400),p:1}).f,.0050,.0003); near(F('ground',{z:1,k:1}).R,Math.log(20)/(2*P),1e-3);
  near(F('grain',{a:45,m:3}).g,Math.atan(.5)*180/P,1e-9); near(F('dam',{L:2,g:100}).d,20,1e-9); }
  { const F=(id,st)=>labs['fin-'+id].facts(st);
  near(F('rod',{k:2,L:30}).Q,.8697*50*.06*60,.6); near(F('rod',{k:0,L:30}).e,.402,.002); near(F('long',{x:1}).e,.7616,1e-4); near(F('side',{a:1,w:1}).q,60/(1/3000+1/40),1e-6);
  { const g=F('grid',{r:20,t:100}); near(g.end,40,1e-6); near(g.A[1][2]*4,100+g.A[1][1]+g.A[1][3]+g.A[2][2],.01); } { const c=F('corner',{x:12,k:50}); near(c.flat,c.ideal,.08); if(!(c.corner<c.flat-2))throw Error('corner'); }
  near(F('ends',{c:3,L:60}).s,2*Math.tanh(Math.sqrt(800)*.03),1e-9); near(F('ends',{c:2,L:60}).s,F('ends',{c:2,L:60}).corr,.002); near(F('wax',{k:97.5,h:10}).c/F('wax',{k:97.5,h:10}).u,2,1e-9); near(F('pocket',{L:50,k:0}).err,100/Math.cosh(Math.sqrt(80/.015)*.05),1e-9);
  near(F('use',{h:4,t:5,k:1}).e,Math.sqrt(2),1e-9); near(F('step',{f:50,k:1}).T[1],50,1e-9); near(F('shape',{f:2,x:Math.sqrt(2)}).e,.5,1e-9); near(F('shape',{f:1,x:1}).e,1.5906/2.2796,1e-3);
  { const f=F('fine',{p:7}); near(f.v,Math.tanh(2),.01); near(f.two,Math.tanh(2),1e-3); } { const b=F('balcony',{b:0,T:-10}); near(b.q,.4*b.mi*(20-b.edge),1e-9); } }
  { const F=(id,st)=>labs['tr-'+id].facts(st);
  near(F('lump',{t:0,d:12,h:100}).tau,74.88,1e-6); { const s=F('bi',{b:0,m:50}); near(s.Fo,Math.log(1.119/.5)/.740,.003); near(s.skin/s.mid,Math.cos(.8603),1e-3); }
  near(F('deep',{m:1,t:2}).half,.954*Math.sqrt(1200),1e-9); near(F('roast',{m:8,t:60}).done/F('roast',{m:1,t:60}).done,4,1e-9); { const f=F('roast',{m:2,t:60}); near(F('roast',{m:2,t:f.done}).mid,60,.5); }
  near(F('map',{b:1,f:0}).one,1.262*Math.exp(-2.042),.002); near(F('map',{b:-2,f:1.8}).exact,Math.exp(-.01*10**1.8),.01); near(F('ramp',{t:30,r:1,m:0}).err,30,1e-9); near(F('ramp',{t:15.9155,r:1,m:1}).left,Math.SQRT1_2,1e-4);
  near(F('belt',{v:20,T:400}).e,25+375*(1-Math.exp(-1)),1e-9); near(F('ground',{t:0,z:0}).d,Math.sqrt(.6*31.5576/Math.PI),1e-9); { const b=F('bar',{t:20,r:1}); near(b.mid,b.one**2,1e-12); }
  { const e=F('fire',{c:30,t:0}).end; near(e,900/(4*.2385*.6)/60,.05); } near(F('cast',{t:35,d:120}).A,.5,1e-9); near(F('cast',{t:35,d:120}).b,140,1e-9); near(F('flash',{t:104,L:3,m:1}).B,.5,.01); near(F('core',{w:60,q:60}).t,50,1e-9);
  if(!(F('shock',{d:-60,L:10}).s>F('shock',{d:-60,L:2}).s))throw Error('shock'); }
  // Forced convection, by hand
  { const F=(id,st)=>labs['cv-'+id].facts(st);
    near(F('layer',{u:1,x:60}).h,.332*.026/.6*Math.sqrt(.6/15.7e-6)*.892,.01); near(F('pr',{p:3}).r,10,1e-9); near(F('tube',{u:1.5,d:20}).h,6940,60);
    near(F('along',{a:1,m:.2}).out,70.7,.2); near(F('flux',{q:40,m:.2}).out,29.02,.02); near(F('flux',{q:40,m:.2}).gap,8.89,.01);
    near(F('change',{u:2,d:1}).h,1.741,.001); near(F('change',{u:2,d:1}).P,6.964,.001); near(F('twin',{c:4,p:0}).h,60.6,.2);
    const p=F('plate',{x:50,u:10}); near(p.mean/p.h,2,.06); near(p.xc,.785,1e-9); near(F('cut',{k:4,u:5}).h/F('cut',{k:1,u:5}).h,2,.08);
    near(F('fast',{M:2,z:11}).Tr,97.7,.2); near(F('blade',{a:0,c:0}).Tm,1500,2); near(F('chill',{u:0,j:0}).skin,18.3,.1); near(F('chill',{u:0,j:0}).feel,-5,1e-9);
    assert.ok(F('fit',{a:1.22,b:2.42}).rms<.06); }
  // Free convection, by hand
  { const F=(id,st)=>labs['nat-'+id].facts(st);
    near(F('lift',{T:100}).r,.946,.001); near(F('wall',{L:5,d:20}).Ra,9.81*20/300*.125/3.6e-10,1e4); near(F('wall',{L:5,d:20}).h,3.77,.03); near(F('wall',{L:20,d:20}).h,F('wall',{L:30,d:20}).h,1e-9);
    near(F('window',{x:4,d:20}).U,1/(.125+1/23+1/10.75),1e-9); near(F('cell',{L:10,d:10}).Ra,9.81*10/300*1e-6/3.6e-10,1e-6); assert.equal(F('cell',{L:16,d:-10}).on,false);
    near(F('chimney',{H:30,T:200}).p,(1.247-1.247*283.15/473.15)*9.81*30,1e-9); near(F('loop',{P:80,H:4}).m/F('loop',{P:10,H:4}).m,2,1e-9);
    near(F('fan',{u:0,d:20}).Nu,F('fan',{u:0,d:20}).N,1e-9); near(F('heater',{T:60,e:90}).r,.9*5.67e-8*(333.15**4-293.15**4),1e-6); near(F('heater',{T:60,e:90}).c,184,4); near(F('lake',{T:4}).s,999.975,.001);
    const b=labs['nat-fins'].best(40),Ra=9.81*40/320*.001/3.6e-10; near(b,2.7*100/Ra**.25,1.5); }
  // Radiation, by hand
  { const F=(id,st)=>labs['ray-'+id].facts(st),S=5.67e-8;
    near(F('colour',{t:3}).E,56700,1); near(F('colour',{t:Math.log10(5800)}).vis,.37,.02); near(F('fire',{d:35,T:1000}).F,1/101,1e-9); near(F('pipes',{r:40,e:0}).here,.4,1e-3); { let m=0; const R=.4,d=.3; for(let i=0;i<720;i++){ const D=Math.hypot(1-d*Math.cos(i*Math.PI/360),d*Math.sin(i*Math.PI/360)); m+=R/D/720 } near(m,.4,.05); }
    near(F('strings',{s:0,h:10}).F,Math.SQRT2-1,1e-9); near(F('shield',{k:0,e:80}).q,14515,2); near(F('shield',{k:1,e:5}).R,40.5,1e-9); near(F('shield',{k:1,e:5}).q,537.6,.5); near(F('shield',{k:3,e:80}).part,.25,1e-9);
    { const T=F('sun',{a:60,e:90}).T+273.15; near(8*(T-293)+.9*S*(T**4-293**4),540,.01); } near(F('hole',{b:60,e:50}).eff,.8,1e-9); { const T=F('probe',{h:60,k:0}).T; near(60*(1000-T),.8*S*(T**4-700**4),.1); }
    near(F('earth',{e:0,r:30}).T,-18.3,.3); near(F('earth',{e:78,r:30}).T,15,1); near(F('net',{e:50,k:15}).R,1+1+(1/.3-1)/1.5,1e-9); near(F('flask',{e:2,p:10}).rad,.09/99*S*(368**4-293**4),1e-9); near(F('sky',{a:0,c:100}).d,0,1e-6); }
  // Heat exchangers, by hand
  { const F=(id,st)=>labs['hx-'+id].facts(st);
    near(F('flow',{N:15,p:1}).e,(1-Math.exp(-2.7))/1.8,1e-9); { const f=F('flow',{N:20,p:0}); near(f.T(1)[0],f.ho,1e-6); near(f.T(1)[1],20,1e-6); near(100-f.ho,(f.co-20)/.8,1e-9); const d1=100-f.co,d2=f.ho-20; near((100-f.ho)/((d1-d2)/Math.log(d1/d2)),2,1e-6); }
    near(F('mean',{a:80,b:20}).lm,43.28,.01); near(F('mean',{a:40,b:40}).lm,40,1e-9); near(F('size',{N:40,c:10}).k,.8,1e-9); near(F('size',{N:20,c:5}).k,(1-Math.exp(-1))/(1-.5*Math.exp(-1)),1e-9);
    { const f=F('balance',{h:20,c:40}); near(2*(100-f.ho),4*(f.co-20),1e-9); } near(F('dirt',{d:100,v:10}).U(1e6),625,1e-6); near(F('chain',{i:30,o:30,f:1}).U,1/(.002+.001/15),1e-9); near(F('fresh',{T:-9,e:50}).in,6,1e-9);
    near(F('cost',{N:20,s:90}).best,2,1e-9); { const f=F('cond',{T:15,m:50}); near(f.r,9.57,.01); near(f.p,37,2); near(F('cond',{T:15,m:50}).Ts-f.out,f.t,1e-9); } near(F('pass',{h:60,c:60}).F,Math.SQRT2/Math.log((2-.5*(2-Math.SQRT2))/(2-.5*(2+Math.SQRT2))),1e-6); near(F('fault',{d:0,b:0}).Q,1,1e-9);
    { const f=F('pinch',{m:60,p:60}); near(600*(600-f.out)/1000,f.Q[0]+f.Q[1]+f.Q[2],1e-9); } }
  // Boiling and condensing, by hand
  { const F=(id,st)=>labs['boil-'+id].facts(st);
    near(F('curve',{l:Math.log10(30)}).q,1200,2); near(F('burn',{g:2,f:0}).T,12,3); assert.ok(F('burn',{g:3.1,f:1}).T>900); assert.ok(F('drop',{T:220}).t>65&&F('drop',{T:160}).t<1.5);
    near(F('film',{d:10,L:5}).h,7690,10); near(F('film',{d:10,L:5}).m,61,1); near(F('lay',{l:1,k:1}).h/F('lay',{l:0,k:1}).h,.729/.943*80**.25,1e-6); near(F('lay',{l:1,k:16}).h/F('lay',{l:1,k:1}).h,.5,1e-9);
    near(F('air',{a:0,p:0}).T,39,.6); near(F('air',{a:10,p:0}).h,5000,1e-6); near(F('seed',{l:0,d:5}).p,118,1e-9); near(F('limit',{p:1,g:100}).q,1260,40); near(F('limit',{p:1,g:16}).q/F('limit',{p:1,g:100}).q,.632,.001);
    { const f=F('tube',{q:80,G:10}); near(f.X(f.dry),.75,1e-9); } near(F('flood',{t:148,v:25}).front,1,1e-9); { const f=F('rod',{P:100,m:100}); near(f.c(f.at)/f.q(f.at),f.min,1e-9); assert.ok(f.at>.55); } }
  // Matter that spreads, by hand
  { const F=(id,st)=>labs['mass-'+id].facts(st);
    near(F('walk',{l:2,m:0}).s,70.7,.1); near(F('layer',{L:10,c:13}).J,90,1e-6); near(F('wet',{T:20,r:40}).w,20.1,.1); { const f=F('wet',{T:F('wet',{T:20,r:40}).w,r:40}); near(f.i,f.o,.01); }
    near(F('twin',{c:3,e:4}).k,.1,1e-9); near(F('twin',{c:0,e:4}).Sh,66.4,1e-6); near(F('pool',{T:28,r:100}).m,0,1e-9); near(F('pool',{T:25,r:50}).cs,23,.1); near(F('cup',{L:10,r:50}).v,1.86,.02);
    near(F('push',{T:80}).k,1.354,.003); near(F('sieve',{p:100,t:10,m:0}).F,1,1e-9); { const a=F('drop',{d:50,r:40}),b=F('drop',{d:100,r:40}); near(b.t/a.t,4,1e-9); near(b.z/a.z,16,1e-9); }
    near(F('neck',{u:0,T:400}).k,5,1e-9); near(F('tower',{w:20,N:Math.log(2)}).o,30,1e-9); assert.equal(F('vap',{z:0,r:50}).wet,0); near(F('blow',{b:1,G:2030}).w,30+2000/Math.E,1e-6); near(F('boom',{m:1000,x:21}).c,14.63,.01); }
  // Mechanisms, by hand
  { const F=(id,st)=>labs['link-'+id].facts(st);
    assert.equal(F('count',{k:2,p:0,r:0}).M,2); near(F('wiper',{a:20,t:0}).w,33.3,.1); near(F('wiper',{a:40,t:0}).w,70,.6); near(F('slide',{r:40,t:180}).x,90,1e-9); near(F('slide',{r:40,t:90}).e,1,1e-9);
    assert.equal(F('four',{a:40,b:90,c:80}).k,'crank-rocker'); assert.equal(F('four',{a:120,b:130,c:120}).k,'double crank'); near(F('quick',{b:Math.sqrt(5400),t:0}).q,1,1e-9); near(F('mu',{d:80,t:0}).m,47,.1); near(F('mu',{d:80,t:180}).m,73,.5);
    near(F('offset',{e:0,t:0}).h,80,1e-9); near(F('offset',{e:60,t:0}).h,95.4,.1); near(F('shaper',{r:50,t:0}).q,2,1e-9); near(F('toggle',{b:45,F:100}).P,50,1e-9); near(F('design',{w:60,d:100}).r,30,1e-9); near(F('hold',{k:4,T:100}).s,240,1e-9); near(F('arm',{p:0,q:90}).r,122.07,.01);
    for(const st of [{a:20,t:77},{a:44,t:200}]){const f=F('wiper',st).f;near(Math.hypot(f.B[0]-f.A[0],f.B[1]-f.A[1]),80,1e-9);near(Math.hypot(f.B[0]-100,f.B[1]),70,1e-9);} }
  // Velocities and accelerations, by hand
  { const F=(id,st)=>labs['vel-'+id].facts(st);
    near(F('spin',{w:4,a:30}).r,17,1e-9); near(F('ladder',{t:45}).v,1,1e-9); near(F('wheel',{r:100,p:270}).v,0,1e-6); near(F('wheel',{r:100,p:0}).v,14.142,.001); near(F('piston',{t:0,N:3000}).a,6580,2); near(F('piston',{t:90,N:3000}).v,15.708,.001);
    near(F('disc',{w:2,v:1.5}).c,6,1e-9); { const e=1e-4,f=F('centre',{t:75}),g=F('centre',{t:75+e}); near(f.w4,(g.ps-f.ps)/(e*Math.PI/180),1e-3); near(f.w3,(g.ph-f.ph)/(e*Math.PI/180),1e-3); const k=F('ken',{t:75}); near(k.w4,k.x/(k.x-100),1e-9); const p=F('poly',{t:75}); near(p.ab,80*Math.abs(p.w3),1e-9); }
    near(F('lever',{t:0,d:2.5}).w,1/3.5,1e-9); near(F('lever',{t:180,d:2.5}).w,-1/1.5,1e-9); near(F('parts',{r:.4,w:5,v:1.5}).t,18.03,.01); near(F('steer',{i:30,o:30}).best,23.41,.02); near(F('arm',{q:180}).w,.4,1e-9); near(F('shake',{m:4,t:180}).s,-.75,1e-9); near(F('press',{t:90,T:200}).F,4,1e-9); }
  // Gears, by hand
  { const F=(id,st)=>labs['gear-'+id].facts(st);
    near(F('pair',{a:20,b:50}).i,2.5,1e-9); near(F('string',{u:180/Math.PI}).R,Math.SQRT2,1e-9); near(F('planet',{h:0}).i,4,1e-9); near(F('planet',{h:1}).i,4/3,1e-9); near(F('planet',{h:2}).i,-3,1e-9); near(F('train',{b:50,d:72}).i,10,1e-9);
    near(F('force',{T:40,a:20,b:0}).r,364,.1); near(F('apart',{e:0}).al,20,1e-9); near(F('apart',{e:0}).eps,1.61,.01); near(F('apart',{e:4}).al,Math.acos(100/104*Math.cos(Math.PI/9))*180/Math.PI,1e-9); near(F('contact',{z:20,a:20}).eps,1.557,.002);
    near(F('cut',{z:12,x:0}).u,.298,.001); assert.equal(F('cut',{z:18,x:0}).u,0); near(F('lever',{s:500,r:-100}).c,80,1e-9); near(F('line',{a:20,c:16}).i,12,1e-9); near(F('best',{i:6,J:36}).a,1,1e-9); near(F('best',{i:12,J:36}).a,.8,1e-9); near(F('hybrid',{e:0,v:60}).g,-4680,1e-9); assert.equal(F('hunt',{a:13,b:36,t:35}).hit,36); assert.equal(F('hunt',{a:12,b:36,t:35}).hit,3); }
  // Cams, by hand
  { const F=(id,st)=>labs['cam-'+id].facts(st);
    near(F('turn',{h:18,t:55}).s,9,1e-9); near(F('prog',{u:90,o:60,b:90,N:300}).ms,50,1e-9); near(F('force',{k:3,N:600,b:90}).F,.3*6.283*32,.01); near(F('size',{r:36,b:90}).up,29.2,.5); near(F('side',{t:55,r:28}).a,Math.atan(18*2/(110*Math.PI/180)/37)*180/Math.PI,1e-9);
    near(F('jump',{N:1800,F:100,m:.2}).lo,-81.3,1); near(F('flat',{e:10,t:90}).x,10,1e-9); near(F('under',{o:6,r:24}).m,14.3,.1); near(F('jam',{f:45,b:50,u:.1}).q,.3,1e-9); near(F('nose',{N:300,r:10}).s,Math.sqrt((500-.15*.0246*(10*Math.PI)**2)*113000/(Math.PI*12)*.2),1e-9);
    near(F('offset',{e:0,r:28}).up,32.4,.1); assert.ok(F('spring',{k:3,p:8}).amp<F('spring',{k:1,p:7}).amp); }
  // Balancing and flywheels, by hand
  { const F=(id,st)=>labs['spin-'+id].facts(st);
    near(F('wheel',{m:20,v:108}).F,.02*.2*1e4,1e-9); near(F('disc',{m:50,r:100,a:Math.atan2(-4,-3)*180/Math.PI}).R,0,1e-6); near(F('couple',{d:200,N:3000,c:0}).B,.005*314.159**2/2,.01); near(F('piston',{l:4,t:0}).F,1.25,1e-9); near(F('fly',{J:1,p:1}).dE,600*.551,.1);
    near(F('part',{c:50,t:70}).max,.5,1e-9); for(const [e,p,q] of [[0,1,1],[1,0,2],[2,0,0],[3,0,4],[4,0,0]]){const f=F('engine',{e,t:0});near(f.p,p,1e-9);near(f.s,q,1e-9)}
    near(F('size',{N:150/Math.PI*10,C:4,D:1}).J,800/(2500*.04),1e-6); near(F('planes',{z:200,L:600}).b,5,1e-9); assert.equal(F('areas',{a:40,b:80,c:20}).D,100); near(F('rim',{k:0,D:1,N:3000/Math.PI}).s,7200*2500/1e6,1e-6); near(F('gov',{N:60,M:0}).h,9.81/(4*Math.PI**2)*1000,1e-6); near(Math.abs(F('gyro',{N:3000,w:18/Math.PI}).M),3.1416,.001); near(F('trial',{m:12,a:250}).v,0,1e-9); near(F('store',{k:0,s:0,q:100}).e,.5*600e6/7850/3600,1e-9); }
  // Vibrations, by hand
  { const F=(id,st)=>labs['vib-'+id].facts(st);
    near(F('free',{m:4,k:400,z:0}).T,.2*Math.PI,1e-9); near(F('peaks',{z:46,c:1}).x,.7487,.002); near(F('force',{r:1,z:5}).M,10,1e-9); near(F('floor',{r:Math.SQRT2,z:37}).T,1,1e-9); near(F('floor',{r:4,z:0}).T,1/15,1e-9); near(F('shaft',{v:50,d:1}).c,99.05,.01);
    near(F('springs',{a:3,b:6,w:1}).k,2,1e-9); near(F('door',{z:100,t:.5}).y,3*Math.exp(-2),1e-9); near(F('door',{z:99.99,t:.5}).y,3*Math.exp(-2),1e-3); near(F('door',{z:100.01,t:.5}).y,3*Math.exp(-2),1e-3);
    { const p=F('phase',{r:1.7,z:20}); near(Math.hypot(p.k-p.m,p.c),1,1e-9); } near(F('mount',{N:1200,d:6.83}).T,.1,.001); near(F('beam',{w:1,L:1000,m:32}).f,Math.sqrt(1000)/2/Math.PI,1e-6); near(F('unbalance',{r:2,z:0}).q,4/3,1e-9);
    { const d=F('discs',{a:.3,b:.7}); assert.ok(d.dun<d.ex); const e=F('discs',{a:.5,b:.5}); near(e.dun,e.ex,1e-6); near(e.f1,Math.sqrt(48*200e9*Math.PI*.02**4/64/10)/2/Math.PI,1e-6); }
    near(F('two',{a:2,b:6,p:0}).m,1.5,1e-9); near(F('absorber',{r:1,u:10,z:0}).q,0,1e-3); near(F('absorber',{r:.8,u:10,z:0}).q,.36/(.1296-.064),1e-6); assert.ok(F('self',{v:18,g:100}).A<.12); assert.ok(F('self',{v:40,g:100}).A>.3); }
  // Fatigue, by hand
  { const F=(id,st)=>labs['tire-'+id].facts(st);
    near(F('hole',{p:80,k:1}).s(1),240,1e-9); near(F('life',{a:250,c:3}).N/1000,127,1.5); near(F('life',{a:540,c:3}).N,1000,5); near(F('miner',{a:40,b:5,y:1}).D,.09,1e-9); near(F('factors',{k:2,d:30,r:2}).S,173,2.5);
    near(F('notch',{r:40,S:600}).kt,1.604,.002); near(F('notch',{r:40,S:600}).q,.84,.01); near(F('goodman',{m:100,a:80}).n,1/(.4+1/6),1e-9); near(F('mises',{s:80,t:50}).v,117.9,.1); near(F('wave',{h:180,l:20}).n,1.765,.001);
    near(F('line',{q:Math.round(100/3*3)/3,g:100}).G,300,1e-6); near(F('brittle',{a:100,b:300}).n,1,1e-9); near(F('rules',{m:300,k:2}).a,150,1e-9); near(F('shaft',{M:300,T:400,d:32}).a,1.6*32*300e3/(Math.PI*32**3),1e-9); near(1/F('scatter',{m:310,a:18,b:24}).p,741,3); near(F('power',{q:107,k:10}).L,.508,.001); assert.equal(F('crack',{y:12,t:4}).c,12); }
  // Shafts, by hand
  { const F=(id,st)=>labs['axle-'+id].facts(st);
    near(F('power',{P:10,N:955,i:5}).U,500,1e-9); near(F('both',{M:375,T:500,d:43}).t,40,.1); near(F('turn',{q:180,M:300}).s,47.75,.01); near(F('key',{T:500,l:60}).t,26.5,.1); near(F('key',{T:500,l:60}).c,82.3,.1); near(F('joint',{b:30,t:0}).r,1/Math.cos(Math.PI/6),1e-9); near(F('joint',{b:30,t:90}).r,Math.cos(Math.PI/6),1e-9);
    near(F('belt',{a:4000,b:1500,x:200}).M,550,1e-9); near(F('hollow',{c:60,k:0}).t,.8704,1e-9); near(F('flange',{z:4,b:10,R:60}).T,4*78.54*60*60/1e6,.001); near(F('double',{a:30,b:30,p:0}).d,0,1e-9); near(F('double',{a:30,b:30,p:1}).hi,1/Math.cos(Math.PI/6)**2,1e-6); near(F('planes',{a:300,b:400,d:40}).M,500,1e-9);
    near(F('soft',{d:40,T:300}).q,.855,.001); near(F('fuse',{l:63,t:100}).K/F('fuse',{l:63,t:100}).S,63/(20*Math.PI),1e-9); near(F('swing',{k:50,J:4,N:1000}).f,39.79,.01); near(F('heat',{h:500,t:50,o:0}).e,.3,1e-9); { const w=1000*Math.PI/30,b=5*Math.PI/180; near(F('fast',{b:5,N:1000}).T,.02*w*w*Math.sin(b)**2,.01); } }
  // Bearings and springs, by hand
  { const F=(id,st)=>labs['ball-'+id].facts(st);
    near(F('life',{P:3,C:30,N:1000}).h,1e9/6e4,1e-6); near(F('type',{k:0,a:4,b:2}).P,5.24,1e-9); near(F('start',{N:1800,P:1.2,u:20}).f,.00987,1e-5); near(F('spring',{d:40,D:32,F:150}).k,7.715,.001); near(F('spring',{d:40,D:32,F:150}).t,226.1,.2); near(F('catalogue',{h:15,N:1200,P:5}).C,51.3,.05);
    { const f=F('film',{N:1500,W:6,u:20}); near((f.S*.25),(1-f.e**2)**2/(Math.PI*f.e*Math.sqrt(Math.PI**2*(1-f.e**2)+16*f.e**2)),1e-6); } near(F('index',{c:80,F:150}).m,226.1,.2); near(F('mix',{a:10,q:40,b:4}).P,7.597,.002); near(F('chance',{t:10,z:1}).r,.9,1e-4); near(F('drop',{m:4,h:0,k:2}).q,2,1e-9);
    { const f=F('oil',{N:1500,k:20}); near(f.g(f.t),20*(f.t-20),25); } near(F('pad',{p:4,W:20}).h,50,1e-9); near(F('whirl',{N:5000,c:3000}).w,2400,1e-9); near(F('waves',{k:40,m:100,N:1000}).f,Math.sqrt(4e5)/2,1e-9); }
  // Bolts, joints and brakes, by hand
  { const F=(id,st)=>labs['bolt-'+id].facts(st);
    near(F('preload',{F:40,P:30,C:20}).b,46,1e-9); near(F('preload',{F:40,P:30,C:20}).m,16,1e-9); near(F('preload',{F:40,P:60,C:20}).b,60,1e-9);
    near(F('rivet',{p:60,d:20}).s,28.27,.01); near(F('clutch',{o:120,i:80,F:2}).w,120,1e-9); near(F('clutch',{o:120,i:80,F:2}).e,121.6,1e-9); near(F('rope',{a:270,m:25,H:123}).T,399.6,.2);
    { const f=F('group',{e:300,b:80,W:10}); near(f.turn,13.258,.001); near(f.max,Math.hypot(9.375,9.375+2.5),1e-3); } near(F('stop',{v:72,m:1000,d:20}).T,20,1e-9); near(F('pulse',{F:36,P:16,C:25}).a,23.72,.01);
    { const f=F('screw',{l:6,m:15,W:10}); near(f.T,36.9,.1); near(f.q,.259,.001); } near(F('shoe',{c:60,m:30,w:0}).N,775.9,.1); near(F('slip',{a:20,b:20,T:100}).Q,20,1e-9); near(F('cone',{a:30,m:25}).T,50,1e-9);
    near(F('settle',{L:100,z:0}).F,30,1e-9); { const m=F('glue',{l:25,G:500}); near(m.r,2.363/Math.tanh(2.363),.002); } near(F('descent',{s:6,v:20,e:0}).P,470.9,.1); }
  // Processes, tolerances and fits, by hand
  { const F=(id,st)=>labs['fit-'+id].facts(st);
    near(F('cost',{q:30,F:10,V:2}).a,10.2,1e-9); near(F('cost',{q:30,F:10,V:2}).b,12,1e-9); near(F('cost',{q:30,F:10,V:2}).x,1225,1e-9); near(F('grade',{t:15,D:40}).it,7,0); near(F('pairs',{H:21,e:-7,T:13}).hi,41,1e-9); near(F('row',{z:3,t:10}).T,.3,1e-9);
    near(F('letter',{l:3,g:1,h:2}).hi,50,1e-9); near(F('letter',{l:9,g:1,h:2}).hi,-18,1e-9); near(F('sort',{g:4,H:24,S:24}).v,12,1e-9); near(F('chain',{a:10,b:-5,c:-5}).g,.5,1e-9); near(F('setup',{q:20,a:5,t:30}).A,3.5,1e-9);
    near(F('heat',{d:80,D:100,T:100}).g,120,1e-9); near(F('random',{z:9,t:10}).sq,.3,1e-9); near(F('check',{p:20,b:40,c:5}).d,10,1e-9); near(F('three',{q:30,F:30}).c[1],14000,1e-9); near(F('zone',{x:10,y:10}).r,.1414,1e-4); near(F('bonus',{h:104,e:10}).left,.1,1e-9);
    { const f=F('press',{d:40,D:100,L:60}); near(f.p,63,1e-9); near(f.s,105,1e-9); near(f.T,1.781,.001); } }
  // Casting, by hand
  { const F=(id,st)=>labs['cast-'+id].facts(st);
    near(F('freeze',{t:40,w:200,m:0}).M,1600/1120,1e-9); near(F('riser',{d:120,t:40,u:0}).er,9.4,1e-9); near(F('sprue',{h:200,A:500,V:2}).t,2.019,.001); near(F('pattern',{L:300,a:3,k:0}).p,309.978,1e-6);
    near(F('rules',{t:30,w:200,b:4}).d2,75.9,.1); near(F('taper',{h:150,c:50,r:50}).p,0,1e-9); near(F('gate',{g:20,h:200}).vg,.9905,1e-4); near(F('shape',{q:10,k:0}).M,F('shape',{q:10,k:0}).d/5,1e-9); near(F('skin',{b:100,t:4,k:0}).s,50,1e-9);
    near(F('below',{h:300,t:0}).q,2,1e-9); near(F('core',{k:2,V:2,h:100}).c,109.9,.1); near(F('mush',{r:60,g:20}).w,30,1e-9); near(F('arms',{q:0}).l,50,1e-9); near(F('feed',{t:20,L:200,c:0}).bad,110,1e-9); }
  // Forming, by hand
  { const F=(id,st)=>labs['form-'+id].facts(st);
    near(F('steps',{a:20,b:10}).t,Math.log(4),1e-9); near(F('roll',{d:50,R:500,m:10}).v,1.25,1e-9); near(F('roll',{d:50,R:500,m:10}).L,50,1e-9); near(F('cut',{d:30,t:20,s:250}).F,47.12,.01); near(F('spring',{b:90,Y:400,R:20}).K,4e-6*8*.25-.03*2+1,.001);
    near(F('cup',{D:100,p:0}).h,37.5,1e-9); near(F('press',{h:30,m:15}).F,1040,1); near(F('wire',{r:50,k:0}).u,Math.LN2,1e-9); near(F('flat',{a:90,R:10,t:20}).b,17.28,.01); near(F('neck',{q:25,k:25}).max,385.5,.2);
    near(F('slant',{S:2,K:50}).F,50,1e-9); near(F('push',{w:1,d:50,x:50}).p,108.13,.01); near(F('powder',{g:64,e:72}).s,.0385,1e-4); near(F('rate',{m:80,e:0}).r,.98,1e-9); near(F('limit',{a:20,b:0}).th,-16.67,.01);
    { const f=F('hill',{d:20,m:20,h:10}); near(f.at(0),1,1e-9); near(f.at(f.L),1,1e-9); } }
  // Cutting metal, by hand
  { const F=(id,st)=>labs['chip-'+id].facts(st);
    near(F('cards',{f:30,a:0}).r,Math.tan(Math.PI/6),1e-9); near(F('lathe',{N:750,f:20,d:3}).P,4.24,.01); near(F('taylor',{V:150,k:25}).T,16,1e-9); near(F('marks',{f:20,R:8}).h,6.25,1e-9); near(F('rub',{c:1000,t:500,a:0}).m,.5,1e-9);
    near(F('tests',{a:60,b:10}).k,.2263,1e-4); near(F('mill',{N:200,z:4,f:10}).F,80,1e-9); { const f=F('circle',{c:1200,t:600,f:22}); near(Math.hypot(f.s,f.n),f.R,1e-6); near(Math.hypot(f.F,f.N),f.R,1e-6); } near(F('least',{b:36,a:10,f:20}).best,32,1e-9);
    near(F('best',{V:100,t:3,e:5}).T,24,1e-9); near(F('more',{v:200,f:100,d:100}).T,30/32,1e-9); near(F('code',{m:1,x:30,y:40}).L,50,1e-9); near(F('edge',{t:80,r:20}).min,6,1e-9); near(F('sag',{L:100,d:20,s:0}).w,42.44,.01);
    near(Math.min(...Array.from({length:60},(_,i)=>F('lobes',{N:1500+20*i,b:1}).l)),20000/2000*2*.03*1.03,.01); }
 { // Loads beside the middle, columns, clamped beams, stress in three directions
  const F=(id,st)=>labs[id].facts(st);
  near(F('post-off',{e:40,b:300/2,P:120}).hi,8*(1+1.6),1e-9);near(F('post-kern',{x:20,y:0}).lo,0,1e-12);near(F('post-kern',{x:60,y:0}).part,1/3,1e-6);
  near(F('post-strut',{L:25,d:40}).Pe,39.69,.01);near(F('post-ends',{k:4,L:4}).Pe/F('post-ends',{k:1,L:4}).Pe,16,1e-9);near(F('post-slender',{l:160,S:250}).lim,88.86,.01);
  near(F('post-crook',{P:20,a:4}).max,232,.6);near(F('post-hollow',{k:60,L:4}).x,1.36/.64,1e-9);
  near(F('hold-bracket',{a:8,x:13}).top,11.61,.01);near(F('hold-bracket',{a:6,x:12}).top,12*216/48/4,1e-9);near(F('hold-ends',{c:20,k:2}).zero,4*.21132,1e-4);near(F('hold-ends',{c:20,k:1}).zero,1,1e-9);
  near(F('hold-swap',{a:5,b:5}).one,1,1e-9);near(F('hold-swap',{a:2,b:7}).one,F('hold-swap',{a:2,b:7}).two,1e-12);
  const c=F('cube-cut',{t:45,p:0});near(c.s,40,1e-9);near(c.tau,60,1e-9);
  const r=F('cube-roots',{z:-20,t:30,v:0}).r;near(r[0],50+Math.sqrt(1800),1e-6);near(r[2],-20,1e-6);near(F('cube-hooke',{x:10,y:0,z:3}).e[2],0,1e-9);
 }
 { // Piston pumps, gear teeth, belts, ageing, double integrals, Fourier series
  const F=(id,st)=>labs[id].facts(st);
  near(F('ram-suck',{z:30,n:40,a:0}).ha,5.37,.01);near(F('ram-suck',{z:30,n:40,a:0}).low,1.93,.01);near(F('ram-vessel',{k:1,p:20}).save,1-3/(2*Math.PI**2),1e-9);near(F('ram-vessel',{k:2,p:20}).save,1-6/Math.PI**2,1e-9);
  near(F('tooth-foot',{m:4,z:20,b:40}).s,3000/(160*.3406),.05);near(F('tooth-helix',{b:25,z:14}).zv,18.8,.02);near(F('tooth-helix',{b:25,z:14}).d,61.8,.02);
  near(F('belt-wrap',{D:400,d:160,c:800}).th,162.75,.01);near(F('belt-fast',{v:20,m:6}).best,19.25,.01);near(F('belt-grip',{t:180,u:30,g:0}).r,Math.exp(.3*Math.PI),1e-9);
  near(F('age-fibre',{V:50,k:1}).a,37.75,1e-9);near(F('age-fibre',{V:50,k:1}).c,6.675,.001);
  near(F('twice-slice',{x:40,p:100}).V,40/3,1e-9);near(F('twice-slice',{x:20,p:100}).A,3.5,1e-9);near(F('twice-patch',{r:10,h:10,a:90}).A,.75*Math.PI,1e-9);
  near(F('sine-sift',{k:1,m:3}).b,4/3/Math.PI,1e-9);near(F('sine-add',{k:1,N:1}).miss,1-8/Math.PI**2,1e-9);near(F('sine-half',{k:1,N:5}).end,0,1e-9);
 }
  { const F=(id,st)=>labs[id].facts(st);
  near(F('weld-arc',{I:250,v:5,e:80}).H,1000,1e-6);near(F('weld-duty',{I:300,D:6}).q,1,1e-9);near(F('weld-mix',{c:20,m:60,r:50}).ce,.4,1e-9);near(F('weld-point',{u:80,m:20,L:5}).I,200,1e-6);
  near(F('weld-cool',{T:200,H:1000}).R,30.79,.01);near(F('weld-echo',{t:10,a:0}).z,29.6,1e-6);near(F('weld-key',{P:6,d:4}).q,23.87,.01);near(F('weld-life',{S:71,c:2,f:235}).N,2,1e-9);
  near(F('lathe-cone',{D:50,d:40,l:100}).off,15,1e-9);near(F('lathe-bore',{d:10,h:30,q:118}).A,3.004,.001);near(F('lathe-stroke',{L:300,V:20,m:5}).T,1.35,1e-9);const d=F('lathe-dial',{N:28,k:0});near(d.w+d.p/d.h,40/28,1e-9); }
  { const F=(id,st)=>labs['spark-'+id].facts(st);
  near(F('crater',{C:10,U:100}).E,50,1e-9);near(F('ion',{I:1000,m:2}).V,36.8,.05);near(F('slice',{t:20,q:60,p:30}).h,2.5,1e-9);near(F('price',{c:25,m:8000,n:1}).n0,347.83,.01);near(F('jet',{p:300,d:30}).v,774.6,.1);
  near(F('thread',{v:60,w:40,h:20}).f,1.996,.001);near(F('even',{v:30,g:50,t:30}).e,.2,1e-9);near(F('burst',{q:73,R:50}).P,162.8,.2);near(F('melt',{P:200,v:800,h:10}).E,62.5,1e-9);near(F('soak',{p:24,m:1}).d,20,.05);near(F('powder',{q:60,s:40,N:12}).p,66.67,.01); }
  { const F=(id,st)=>labs['gauge-'+id].facts(st);
  near(F('warm',{T:30,L:80,m:0}).p,9.2,1e-9);near(F('bar',{q:15,L:1,e:2}).h,51.764,.001);near(F('bar',{q:15,L:1,e:2}).s,2.135,.001);near(F('rough',{h:12,f:1}).Ra,3,1e-9);near(F('rough',{h:10,f:0}).Ra,3.1831,.0001);
  near(F('wire',{p:25,w:15}).dM,2.335,.001);near(F('share',{t:40,g:10,w:5}).left,30,1e-9);near(F('abbe',{a:40,q:10}).e,58.18,.01);near(F('cone',{R:30,r:20,h:40}).a,7.181,.001);near(F('guard',{x:25,U:8}).bad,.5,1e-6);near(F('notch',{d:5,r:20}).K,2,1e-9);near(F('lobe',{t:90,e:10,v:1}).d,20,1e-6); }
  { const F=(id,st)=>labs['chart-'+id].facts(st);
  near(F('bell',{m:10,s:8}).ck,.8333,.0001);near(F('bell',{m:0,s:10}).bad,.0027,1e-6);near(F('limit',{k:4,d:0,t:0}).L,1.5,1e-9);near(F('span',{k:5,R:50}).a,28.85,1e-9);near(F('pore',{c:9,x:0}).hi,18,1e-9);near(F('plan',{k:50,c:1,p:2}).P,.7358,.0001);
  near(F('late',{d:0,k:4}).A,370.4,.5);near(F('pair',{h:12,w:9,g:50}).s,15,1e-9);near(F('meddle',{g:100,z:0}).t,Math.SQRT2,1e-9);near(F('mask',{p:3,g:4}).m,5,1e-9);near(F('loss',{m:3,s:4}).L,.5,1e-9);near(F('cost',{a:40,b:20,p:0}).p0,.02,1e-9); }
 // Saint-Venant: J = 0.1406 c⁴ and T/(0.208 c³) for a square
 const film=labs['twist-film'],sq=film.facts({r:1,m:0});near(sq.J/60**4,.1406,.0002);near(film.slope(60,60,0)/sq.J*60**3,1/.208,.02);near(film.facts({r:3,m:1}).share,0);
 near(labs['bend-fibres'].stress({M:6,y:50}),60);const line=labs['beam-influence'];near(line.M(2.4,3),10*2.4*5/8);near(line.M(3,2.4),line.M(2.4,3));
 near(number(/= ([\d.]+) kN·m/.exec(labs['beam-spread'].says({L:4,c:2}))[1]),15);
});
