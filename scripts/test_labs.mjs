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
 // Saint-Venant: J = 0.1406 c⁴ and T/(0.208 c³) for a square
 const film=labs['twist-film'],sq=film.facts({r:1,m:0});near(sq.J/60**4,.1406,.0002);near(film.slope(60,60,0)/sq.J*60**3,1/.208,.02);near(film.facts({r:3,m:1}).share,0);
 near(labs['bend-fibres'].stress({M:6,y:50}),60);const line=labs['beam-influence'];near(line.M(2.4,3),10*2.4*5/8);near(line.M(3,2.4),line.M(2.4,3));
 near(number(/= ([\d.]+) kN·m/.exec(labs['beam-spread'].says({L:4,c:2}))[1]),15);
});
