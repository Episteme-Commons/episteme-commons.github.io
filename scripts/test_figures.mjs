import {stripsSum,slopeAt,gradAt} from '../src/lib/maths.mjs';
import {throwPlan,crashPlan,pullPlan,spinPlan,loopPlan,waveAt} from '../src/lib/move.mjs';
import {barPlan,pistonPlan,planetPlan,camAt,rotorPlan,shakeAt} from '../src/lib/mech.mjs';
import {fitPlan,mouldPlan,rollPlan,diePlan,pressPlan,cupPlan,chipPlan,forcePlan,lathePlan} from '../src/lib/make.mjs';
import {rowsPlan,timesPlan,spinPlan as eigenPlan} from '../src/lib/matrix.mjs';
import {below,twoPlan,barsPlan,bellPlan,areaPlan,testPlan,manyPlan,cloudPlan} from '../src/lib/chance.mjs';
import {chartPlan,regionPlan,netPlan,tablePlan,blocksPlan,updownPlan} from '../src/lib/ops.mjs';
import {seamPlan,spotPlan,erodePlan,printPlan,sinePlan,roughPlan,wiresPlan,stockPlan,jobsPlan,linePlan,cashPlan} from '../src/lib/shop.mjs';
import {boltPlan,jointPlan,shoePlan,clutchPlan,coilPlan,journalAt} from '../src/lib/parts.mjs';
import {loopPlan as circuitPlan,tankPlan,onoffPlan,springPlan} from '../src/lib/ctrl.mjs';
import {statePlan,reachPlan,stepPlan,planCart} from '../src/lib/state.mjs';
import {taylorPlan,gasPlan,groupPlan,causeLinks} from '../src/lib/deep.mjs';
import {sievePlan,factorPlan,budgetPlan,bitsPlan,gridsPlan} from '../src/lib/research.mjs';
import {rootsPlan,zigzagPlan,marchPlan,rodPlan,stencilPlan} from '../src/lib/solve.mjs';
import {boxesPlan,frontPlan,tunePlan,wigglePlan,cutPlan,rangesPlan} from '../src/lib/model.mjs';
import {locusPlan,rootsOf,freqPlan,pidPlan} from '../src/lib/freq.mjs';
import {planePlan,secondPlan,reducePlan} from '../src/lib/resp.mjs';
import {wallPlan,slabAt,swapPlan} from '../src/lib/heat.mjs';
import {nozzlePlan} from '../src/lib/flow.mjs';
// The four interactive lesson figures: known values and every slider position.
import test from 'node:test';
import assert from 'node:assert/strict';
import {figures as F,shown} from '../src/lib/figures.mjs';
const rows=(id,v)=>Object.fromEntries(F[id].draw(v).rows);
test('every slider position draws finite numbers and a caption',()=>{
 for(const [id,f] of Object.entries(F))for(let i=0;i<=Math.round((f.max-f.min)/f.step);i++){
  const v=Number((f.min+i*f.step).toFixed(3)),d=f.draw(v);
  assert.doesNotMatch(JSON.stringify(d),/NaN|undefined|Infinity|null/,id+' '+v);assert.ok(d.text.length>10);assert.ok(shown(f,v));
 }
});
test('scaling follows length, area, volume and inverse',()=>{
 assert.deepEqual(Object.values(rows('M01-03',2)),['2 ×','4 ×','8 ×','0.5 ×']);
 assert.deepEqual(Object.values(rows('M01-03',.5)),['0.5 ×','0.25 ×','0.13 ×','2 ×']);
});
test('both sides stay equal in every rearranging step',()=>{
 // v = 20, u = 5, a = 3, so t = 5.
 assert.deepEqual([0,1,2].map(i=>rows('M01-04',i)['Value of each side']),[20,20-5,(20-5)/3].map(String));
});
test('carts meet where both equations hold, and never at equal or lower speed',()=>{
 for(const a of [2.5,3,4,7]){const t=20/(a-2);assert.ok(Math.abs(a*t-(20+2*t))<1e-9);assert.equal(rows('M01-05',a)['They meet'],`${+t.toFixed(2)} s, ${+(a*t).toFixed(2)} m`)}
 for(const a of [1,1.5,2])assert.equal(rows('M01-05',a)['They meet'],'Never');
});
test('powers of ten are written out correctly',()=>{
 for(let n=-10;n<=7;n++)assert.equal(Number(rows('M01-06',n)['Written out'].replace(/ m$/,'').replaceAll(' ','')),Number('1e'+n));
});
test('decay, series, limit, secant and box match independent values',()=>{
 for(const n of [0,1,3,5])assert.equal(rows('M01-07',n).Left,+(100/2**n).toFixed(1)+'%');
 let sum=0;for(let n=1;n<=8;n++){sum+=1/2**(n-1);assert.equal(rows('M01-08',n).Total,String(+sum.toFixed(4)))}
 assert.deepEqual(Object.values(rows('M03-01',2)),['f(1.9) = 3.9','f(2.1) = 4.1','No value']);
 [2,1.5,1,.5,.1,.01].forEach((h,i)=>assert.equal(Number(rows('M03-02',i).Slope),+(((1+h)**2-1)/h).toFixed(2)));
 // The largest volume over a fine grid is at a 2 cm cut.
 const V=x=>x*(12-2*x)**2;let best=0;for(let x=0;x<=6;x+=.01)if(V(x)>V(best))best=x;
 assert.ok(Math.abs(best-2)<.011);assert.equal(rows('M03-03',2).Volume,'128 cm³');
 for(const x of [1,2,3.5])assert.ok(Math.abs(Number(rows('M03-03',x).Slope.replace(' cm²','').replace('−','-'))-(V(x+1e-5)-V(x-1e-5))/2e-5)<.06);
});
test('cubes, ratios, ropes, strips and collected area match independent values',()=>{
 for(const n of [1,2,5])assert.deepEqual(Object.values(rows('M02-01',n)),[String(n**3),'216 cm³',`${n**3*6*(6/n)**2} cm²`,`${n} per cm`]);
 assert.deepEqual(Object.values(rows('M02-02',30)),['0.524 rad','0.5','0.866','0.577']);assert.equal(rows('M02-02',90)['tan θ'],'No value');
 for(const a of [0,60,90,120,180]){const r=a*Math.PI/180;assert.equal(rows('M02-04',a)['Vector sum'],+Math.hypot(10+10*Math.cos(r),10*Math.sin(r)).toFixed(1)+' N')}
 [1,2,4,8,16,32,64].forEach((n,i)=>assert.equal(Number(rows('M03-04',i)['Sum of areas']),+(27*(n-1)*n*(2*n-1)/6/n**3).toFixed(3)));
 for(const t of [0,1.5,3,4,6]){let s=0;for(let k=0;k<1000;k++)s+=(6-2*(k+.5)*t/1000)*t/1000;assert.equal(rows('M03-05',t)['Area so far'],String(+Math.abs(s).toFixed(2))+' m')}
});
test('shadow, spanner, throw, lift and crate match independent values',()=>{
 for(const a of [0,60,90,120,180]){const w=5*10*Math.sin((90-a)*Math.PI/180);assert.equal(Number(rows('M02-05',a)['Work over 5 m'].replace(' J','').replace('−','-')),+w.toFixed(1)+0)}
 // Moment from components: x·Fy with the arm along x.
 for(const a of [0,30,50,90,140])assert.equal(rows('M02-06',a).Moment,+(.3*100*Math.cos((a-90)*Math.PI/180)).toFixed(1)+' N·m');
 for(const t of [0,.5,2,3.25,4]){let h=0,v=20;const n=4000;for(let k=0;k<n;k++){const d=t/n;h+=(v-5*d)*d;v-=10*d}const r=rows('P02-01',t),n2=x=>Number(x.split(' ')[0].replace('−','-'));assert.ok(Math.abs(n2(r.Height)-h)<.01);assert.ok(Math.abs(n2(r.Velocity)-v)<.01)}
 for(const [a,N] of [[-10,0],[-2,560],[0,700],[2,840],[10,1400]])assert.equal(rows('P02-02',a)['Push of the scale'],N+' N');
 // The three crate forces add up to zero: 86.6 N at 120°, 50 N at 30°, 100 N down.
 const r=d=>d*Math.PI/180;assert.ok(Math.abs(86.6*Math.cos(r(120))+50*Math.cos(r(30)))<.05&&Math.abs(86.6*Math.sin(r(120))+50*Math.sin(r(30))-100)<.05);
});
test('depth, beam, section and tension match independent values',()=>{
 const n=x=>Number(x.replace('ρgh = ','').split(' ')[0].replace('−','-'));
 // Pressure as the weight of a column over 0.01 m².
 for(const h of [0,2.5,10])assert.equal(n(rows('P02-08',h)['Absolute pressure']),100+1000*(.01*h)*10/.01/1000);
 // Moments about B and about the far end must also vanish.
 for(const x of [0,1,1.5,2.75,4]){const r=rows('E03-02',x),A=n(r['Left support, A']),B=n(r['Right support, B']);assert.ok(Math.abs(A*3-600*(3-x))<.02);assert.ok(Math.abs(A*4+B*1-600*(4-x))<.02)}
 // Second moment by adding thin strips.
 for(const h of [20,40,70,120]){let I=0;const m=20000,b=2400/h;for(let k=0;k<m;k++){const y=-h/2+(k+.5)*h/m;I+=b*y*y*h/m}assert.ok(Math.abs(n(rows('E03-04',h)['Second moment I'])-I/1e4)<.02,String(h))}
 for(const e of [0,.5,1.25,5,10]){const r=rows('E03-06',e),s=n(r.Stress);assert.ok(Math.abs(n(r['Springs back'])*200-s)<1.01);assert.ok(Math.abs(n(r['Springs back'])+n(r.Stays)-e)<.011);assert.equal(n(r.Stays)>0,e>1.25)}
 assert.equal(rows('E03-06',10).Stress,'285 MPa');
});
test('friction, heat, beam diagrams and tube match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-'));
 for(const [p,f] of [[0,0],[120,120],[200,200],[220,150],[300,150]])assert.equal(n(rows('E03-03',p).Friction),f);
 // Stress from the prevented strain of a 1 m rod with E = 200 GPa.
 for(const t of [0,50,55,100]){const r=rows('E03-07',t);assert.ok(Math.abs(n(r.Stress)-n(r.Prevented)/1000*200000)<.01);assert.ok(Math.abs(n(r['Free growth'])-n(r.Prevented)-Math.min(.6,.012*t))<.011)}
 // The moment under the load, seen from the right side, and V from moments about the load.
 for(const x of [.5,1.25,2,3.5]){const r=rows('E03-08',x),a=n(r['V left of the load']),b=-n(r['V right of the load']);assert.ok(Math.abs(b*(4-x)-n(r['Largest M']))<.06);assert.ok(Math.abs(a+b-400)<.01);assert.ok(Math.abs(a*x-b*(4-x))<.06)}
 // Torque by adding thin rings with a stress that grows with the radius.
 for(const d of [0,20,60]){const R=Math.sqrt(1600+d*d)/2,m=20000;let T=0;for(let k=0;k<m;k++){const q=d/2+(k+.5)*(R-d/2)/m;T+=60*q/R*q*2*Math.PI*q*(R-d/2)/m}assert.ok(Math.abs(n(rows('E03-10',d)['Torque at 60 MPa'])-T/1000)<.6,String(d))}
});
test('cooling, sag, turned cut and grains match independent values',()=>{
 const n=x=>Number(x.replace('about ','').split(' ')[0].replace('−','-'));
 // Cooling by many small steps instead of the formula.
 for(const t of [0,10,24,40]){let T=80;const m=200000;for(let k=0;k<m;k++)T-=.1*(T-20)*t/m;const r=rows('M03-08',t);assert.ok(Math.abs(n(r.Temperature)-T)<.06);assert.ok(Math.abs(n(r.Rate)+.1*n(r['Above the room']))<.011)}
 // Box 60 × 100 × 5 mm by strips; sag as the integral of the moment times x/2 (unit load method).
 let I=0;for(let k=0;k<100000;k++){const y=-50+(k+.5)/1000;I+=(Math.abs(y)>45?60:10)*y*y/1000}
 for(const L of [1,3,4,6]){const r=rows('E03-09',L),l=L*1000;let v=0;for(let k=0;k<20000;k++){const x=(k+.5)*l/40000;v+=2*2000*x*x/2*l/40000/(2e5*I)}
  assert.ok(Math.abs(n(r.Sag)-v)<.06);assert.ok(Math.abs(n(r['Largest stress'])-2000*l/2*50/I)<.06);assert.ok(Math.abs(n(r['Allowed sag'])-l/300)<.06)}
 // Balance of forces on a wedge: traction on the cut, split along its normal and along the cut.
 for(const a of [0,22.5,45,67.5,100,180]){const q=a*Math.PI/180,c=Math.cos(q),s=Math.sin(q),tx=90*c+30*s,ty=30*c+30*s,r=rows('E03-11',a);assert.ok(Math.abs(n(r['Normal stress σ'])-(tx*c+ty*s))<.06);assert.ok(Math.abs(n(r['Shear stress τ'])-(ty*c-tx*s))<.06)}
 // A quarter of the grain size doubles the part that comes from the boundaries.
 for(const [a,b] of [[100,25],[80,20],[20,5]])assert.ok(Math.abs(2*(n(rows('E03-12',a)['Yield stress'])-70)-(n(rows('E03-12',b)['Yield stress'])-70))<2);
 assert.equal(rows('E03-12',100)['Yield stress'],'144 MPa');
});
test('track, carts, turntable and wheel match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-'));
 // Heights known from the shape: 5 m, half way, the valley and the hill of 3 m.
 for(const [x,h] of [[0,5],[2.5,2.5],[5,0],[7.5,1.5],[10,3]]){const r=rows('P02-03',x);assert.ok(Math.abs(n(r['Potential energy'])-10*h)<.06);assert.ok(Math.abs(n(r.Speed)-Math.sqrt(20*(5-h)))<.06)}
 // Momentum before is 6, and the carts part with e times the speed of approach.
 for(const e of [0,.3,.5,1]){const r=rows('P02-04',e),u=n(r['Velocity of 2 kg']),w=n(r['Velocity of 1 kg']);assert.ok(Math.abs(2*u+w-6)<.01);assert.ok(Math.abs(w-u-3*e)<.01);assert.ok(Math.abs(n(r['Kinetic energy'])-u*u-w*w/2)<.011)}
 // The work of the pull on both weights, 2 kg each, equals the gain of energy.
 for(const r of [.2,.5,.8]){let W=0;const m=20000;for(let k=0;k<m;k++){const s=r+(k+.5)*(1-r)/m,w=10/(1+4*s*s);W+=2*2*w*w*s*(1-r)/m}assert.ok(Math.abs(n(rows('P02-05',r)['Kinetic energy'])-10-W)<.06,String(r))}
 // Speed of the rim point from two close positions. The wheel needs t = angle/4 seconds.
 const p=t=>[2*t-.5*Math.sin(4*t),.5-.5*Math.cos(4*t)];
 for(const a of [0,45,105,180,300,360]){const t=a*Math.PI/720,h=1e-6,[x1,y1]=p(t-h),[x2,y2]=p(t+h),r=rows('E03-05',a);assert.ok(Math.abs(n(r['Speed of the point'])-Math.hypot(x2-x1,y2-y1)/2/h)<.006);assert.ok(Math.abs(n(r['Distance rolled'])-2*t)<.006)}
});
test('tank, helium, boiling water, expansion and lids match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-'));
 for(let s=10;s<=90;s+=10){const r=rows('E04-01',s);assert.ok(Math.abs(n(r['Volume on the left'])/n(r['Mass on the left'])-.5)<1e-9);assert.equal(r['Specific volume'],'0.5 m³/kg')}
 // 172 kPa from pV = mRT with R = 0.287.
 assert.equal(Math.round(4*.287*300/2),172);
 for(let t=-250;t<=300;t+=25){const r=rows('E04-02',t);assert.ok(Math.abs(n(r.Temperature)-t-273.15)<.51);assert.ok(Math.abs(n(r.Volume)*273.15-2*(t+273.15))<1.4)}
 // Enthalpies from IAPWS-IF97 at 100 kPa: 84.0 at 20 °C, 417.4 and 2674.9 at saturation, 3074.5 at 300 °C.
 for(let k=0;k<=34;k++){const q=k/10,h=84+q*1000,r=rows('E04-03',q);if(h<417.4)assert.equal(r.State,'compressed liquid');else if(h>2674.9)assert.equal(r.State,'superheated vapour');else{assert.equal(r.State,'wet steam');const x=n(r.Quality);assert.ok(Math.abs((1-x)*417.4+x*2674.9-h)<12)}}
 assert.ok(Math.abs(n(rows('E04-03',3).Temperature)-304.6)<1);
 for(let e=0;e<=2;e+=.25){let W=0;const m=3000;for(let k=0;k<m;k++){const v=.1+.3*(k+.5)/m;W+=400*Math.pow(.1/v,e)*.3/m}assert.ok(Math.abs(n(rows('E04-04',e).Work)-W)<.06,String(e))}
 for(let Q=0;Q<=100;Q+=10){const r=rows('E04-05',Q),a=n(r['Rise with locked lid']),b=n(r['Rise with free piston']);assert.ok(Math.abs(a*.718-Q)<.4);assert.ok(Math.abs(b*1.005-Q)<.6);assert.ok(Math.abs(n(r['Work of the piston'])-.287*Q/1.005)<.06)}
});
test('hair dryer, engine, heat flow and turbine match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-').replace('%',''));
 // The heating power must come out of the flow again: 1500 W = flow × c × rise. Speeds grow with the kelvin temperature.
 for(let g=10;g<=40;g+=5){const r=rows('E04-06',g),d=n(r['Rise of temperature']);assert.ok(Math.abs(g*1.005*d-1500)<g*.6);assert.ok(Math.abs(n(r['Speed out'])-n(r['Speed in'])*(293.15+d)/293.15)<.13)}
 for(let T=300;T<=1500;T+=100){const r=rows('E04-07',T),W=n(r.Work),L=n(r['Heat to the cold side']);assert.equal(W+L,1000);assert.ok(Math.abs(L/300-1000/T)<.002)}
 for(let T=200;T<=600;T+=50){const r=rows('E04-08',T);assert.ok(Math.abs(n(r['Cold body'].replace('+',''))*T-600)<T*.006);assert.ok(Math.abs(n(r.Generated)-(600-T)/T)<.006)}
 // End states from IAPWS-IF97: ideal 2179.9 kJ/kg with x 0.831; at 85 % 2366.4 kJ/kg, s 7.4669, x 0.909.
 let r=rows('E04-09',100);assert.equal(r.Work,'1243 kJ/kg');assert.equal(r['Quality at the end'],'0.83');assert.equal(n(r['Entropy generated']),0);
 r=rows('E04-09',85);assert.ok(Math.abs(n(r.Work)-1056.6)<1);assert.equal(r['Entropy generated'],'0.58 kJ/(kg·K)');assert.equal(r['Quality at the end'],'0.91');
 for(let p=70;p<=100;p+=5)assert.ok(n(rows('E04-09',p)['Quality at the end'])<=1);
});
test('useful water, steam, gas turbine, fridge and moist air match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-').replace('%',''));
 // Exergy as the sum of the work of many small ideal engines between water and room.
 for(let t=0;t<=100;t+=10){let W=0;const m=20000;for(let k=0;k<m;k++){const T=293.15+(t-20)*(k+.5)/m;W+=4.18*(t-20)/m*(1-293.15/T)}const r=rows('E04-10',t);assert.ok(Math.abs(n(r.Exergy)-W)<.06,String(t));assert.equal(n(r['Heat it can give']),Math.round(4.18*(t-20)))}
 // Ideal cycles from IAPWS-IF97 enthalpies: h3, h4s, pump work.
 for(const [p,h3,h4,w] of [[2,3468.1,2355.7,2],[4,3445.8,2246.8,4],[6,3422.9,2179.9,6.1],[8,3399.4,2130.2,8.1],[10,3375.1,2089.6,10.1]]){const r=rows('E04-11',p);assert.ok(Math.abs(n(r.Efficiency)-100*(h3-h4-w)/(h3-191.8-w))<.1);assert.ok(Math.abs(n(r['Quality behind the turbine'])-(h4-191.8)/2392.1)<.007)}
 let last=0;for(let p=2;p<=16;p+=2){const e=n(rows('E04-11',p).Efficiency);assert.ok(e>last);last=e}
 // Net work = efficiency × heat, with T2 taken from the table row.
 let best=0,at=0;for(let q=2;q<=40;q+=2){const r=rows('E04-12',q),w=n(r['Net work']),T2=n(r['Behind the compressor']);assert.ok(Math.abs(w-n(r.Efficiency)/100*1.005*(1500-T2))<7);assert.ok(Math.abs((T2/290)**3.5/q-1)<.01);if(w>=best){best=w;at=q}}
 assert.equal(at,18);
 // The COP must stay below the Carnot limit and grow with the evaporator temperature.
 last=0;for(let t=-30;t<=10;t+=5){const c=n(rows('E04-13',t).COP);assert.ok(c>last&&c<(t+273.15)/(40-t));last=c}
 assert.equal(rows('E04-13',-20).COP,'3.1');
 // Full air from IAPWS-IF97 saturation pressures (with the correction for air, CoolProp): g/kg.
 for(const [t,w] of [[8,6.68],[10,7.66],[12,8.77],[14,10.01],[16,11.42],[18,12.99],[20,14.76]]){const r=rows('E04-14',t);assert.equal(n(r['Relative humidity']),100);assert.ok(Math.abs(n(r['Humidity ratio'])-w)<.12);assert.ok(Math.abs(n(r['Humidity ratio'])+n(r['Water dripped off'])-16)<.12)}
 assert.equal(n(rows('E04-14',30)['Relative humidity']),60);assert.equal(n(rows('E04-14',40)['Water dripped off']),0);
});
test('hill, arrows, oil film, gate and nozzle match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-'));
 // Slopes from neighbouring heights of the same surface.
 for(let x=-5;x<=5;x+=.5){const f=(a,b)=>80-2*a*a-4*b*b,r=rows('M03-06',x);assert.ok(Math.abs(n(r['Slope along x, ∂f/∂x'])-(f(x+1e-4,2)-f(x-1e-4,2))/2e-4)<1e-6);assert.ok(Math.abs(n(r['Slope along y, ∂f/∂y'])-(f(x,2.0001)-f(x,1.9999))/2e-4)<1e-6);assert.equal(n(r['Height f']),f(x,2))}
 // Outflow through the sides of a unit square, and the sum of the velocity along its edge.
 for(let a=0;a<=180;a+=15){const t=a*Math.PI/180,u=(x,y)=>Math.cos(t)*x-Math.sin(t)*y,v=(x,y)=>Math.sin(t)*x+Math.cos(t)*y,r=rows('M03-07',a);
  assert.ok(Math.abs(n(r.Divergence)-(u(.5,0)-u(-.5,0)+v(0,.5)-v(0,-.5)))<.006);assert.ok(Math.abs(n(r.Curl)-(v(.5,0)-v(-.5,0)-u(0,.5)+u(0,-.5)))<.006)}
 for(let d=1;d<=10;d++){const r=rows('E05-01',d/10);assert.ok(Math.abs(n(r['Shear stress'])*d/10-200)<=.5*d/10+1e-9);assert.ok(Math.abs(n(r['Force on 0.1 m²'])*10-n(r['Shear stress']))<=1)}
 // The gate as 2000 thin strips.
 for(let d=0;d<=6;d+=.5){let F=0,M=0;for(let i=0;i<2000;i++){const y=(i+.5)/1000,p=9.81*(d+y);F+=p/1000;M+=p*(y-1)/1000}const r=rows('E05-02',d);assert.ok(Math.abs(n(r['Force on the gate'])-F)<.06);assert.ok(Math.abs(n(r['Below the middle by'])-100*M/F)<.51)}
 // Acceleration from the way of a drop, stepped through time.
 for(let i=0;i<=10;i++){const x=i/10,u=z=>2+8*z,h=1e-6,r=rows('E05-03',x);assert.ok(Math.abs(n(r['Convective part, u ∂u/∂x'])-(u(x+u(x)*h)-u(x))/h)<.51)}
});
test('narrow pipe, blade, Venturi tube and wind tunnel match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-').replace('%',''));
 for(let d=30;d<=60;d+=5){
  // Volume that passes in one second, from the speed and the radius in millimetres.
  const r=rows('E05-04',d),v=n(r['Speed in the narrow part']);assert.ok(Math.abs(Math.PI*(d/2)**2*v/1000-n(r['Volume flow']))<.012);assert.ok(Math.abs(n(r['Area of the narrow part'])-100*(d/60)**2)<=.5+1e-9);
  // Energy of one litre in the wide part and in the throat, in joules.
  const q=rows('E05-06',d),w=n(q['Speed in the throat']);assert.ok(Math.abs(30+.5*4-(n(q['Pressure in the throat'])+.5*w*w))<.1);assert.ok(Math.abs(w-2*v)<.011);assert.ok(n(q['Pressure in the throat'])>=0)}
 // The force from the momentum of the water before and after the blade; its size is 2 m V sin(a/2).
 for(let a=0;a<=180;a+=15){const r=rows('E05-05',a),x=n(r['Force along the jet']),y=n(r['Force across the jet, downwards']);assert.ok(Math.abs(Math.hypot(x,y)-200*Math.sin(a*Math.PI/360))<1);if(a)assert.ok(Math.abs(Math.atan2(x,y)*360/Math.PI-a)<2)}
 // Same Reynolds number with a kinematic viscosity of 15 mm²/s.
 for(let s=1;s<=10;s++){const r=rows('E05-07',s),V=n(r['Wind for the same Reynolds number']);assert.ok(Math.abs(V*(4/s)/15e-6-20*4/15e-6)<1);assert.ok(Math.abs(n(r['Mach number of this wind'])*340-V)<=1.7+1e-9)}
});
test('dye line, pipe loss, wing, choked nozzle and pump match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-').replace('%',''));
 for(let re=1000;re<=10000;re+=1000){const r=rows('E05-08',re);assert.equal(r['Kind of flow'],re<=2000?'laminar':re<4000?'changes back and forth':'turbulent');if(re<=2000)assert.ok(Math.abs(n(r['Friction factor f'])*re-64)<=re*.0005+1e-9);if(re===10000)assert.ok(Math.abs(n(r['Friction factor f'])-.0316)<.001)}
 // The explicit formula of Swamee and Jain agrees with the Colebrook equation within a few percent.
 for(let d=60;d<=160;d+=10){const r=rows('E05-09',d),D=d/1000,V=.06/(Math.PI*D*D),f=.25/Math.log10(4.5e-5/D/3.7+5.74/(V*D*1e6)**.9)**2,h=f*(200/D)*V*V/2/9.81;assert.ok(Math.abs(n(r['Speed of the water'])-V)<.006);assert.ok(Math.abs(n(r['Lost head in 200 m'])-h)<.03*h+.051);assert.ok(Math.abs(n(r['Power lost to friction'])-1000*9.81*.015*h/1000)<.03*1.5*h/10+.01)}
 for(let a=0;a<=14;a+=2)assert.ok(Math.abs(n(rows('E05-10',a)['Lift on 1 m² at 50 m/s'].replace(/[ ,\u202f](?=\d)/g,''))-.5*1.2*2500*a*.1)<1);
 for(const a of [16,18,20])assert.ok(n(rows('E05-10',a)['Lift coefficient'])<n(rows('E05-10',a-2)['Lift coefficient']));
 // Mass flow from the speed that the enthalpy drop gives and the density, for air at 300 K and 1 bar.
 const flow=q=>{const T=300*q**(2/7);return q*1e5/(287*T)*Math.sqrt(Math.max(0,2*1004.5*(300-T)))},best=Math.max(...Array.from({length:999},(_,i)=>flow((i+1)/1000)));
 for(let p=10;p<=100;p+=5){const r=rows('E05-11',p);assert.ok(Math.abs(n(r['Mass flow'])-100*(p<=50?1:flow(p/100)/best))<=.51,p);if(p<=50)assert.equal(n(r['Mach number in the throat']),1)}
 for(let s=65;s<=100;s+=5){const r=rows('E05-12',s),Q=n(r['Volume flow']),H=n(r['Head']);assert.ok(Math.abs(40*(s/100)**2-.1*Q*Q-H)<.2);assert.ok(Math.abs(15+.15*Q*Q-H)<.25);assert.ok(Math.abs(n(r['Power into the water'])-9.81*Q*H/1000)<.04)}
});
test('wall, coated wire, fin and cooling ball match independent values',()=>{
 const n=x=>Number(x.split(' ')[0].replace('−','-').replace('%',''));
 for(let d=0;d<=200;d+=20){
  // Find the inner surface temperature at which the room gives as much heat as the wall lets pass.
  let lo=0,hi=20;for(let i=0;i<60;i++){const t=(lo+hi)/2;(8*(20-t)>t/(.2/.8+d/40+1/25))?lo=t:hi=t}const r=rows('E06-01',d);
  assert.ok(Math.abs(n(r['Inner surface of the wall'])-lo)<=.051);assert.ok(Math.abs(n(r['Heat loss through 1 m²'])-8*(20-lo))<=.051);assert.ok(Math.abs(n(r['Resistance of 1 m²'])*8*(20-lo)-20)<.3)}
 const loss=[];for(let t=0;t<=20;t++){
  // Add the resistances of 2000 thin shells instead of using the logarithm.
  let R=0;for(let i=0;i<2000;i++)R+=t/2000/(2*Math.PI*.1*(2+t*(i+.5)/2000));const r2=(2+t)/1000,q=50/(R+1/(10*2*Math.PI*r2)),r=rows('E06-02',t);assert.ok(Math.abs(n(r['Heat loss per metre'])-q)<=.051);loss.push(q)}
 assert.equal(loss.indexOf(Math.max(...loss)),8);
 for(let L=10;L<=100;L+=10){
  // Solve the fin balance on 2000 slices from the tip to the base and scale it to 60 K at the base.
  const N=20000,dx=L/1000/N,m2=2*50/(50*.001);let a=1,g=0,sum=0;for(let i=0;i<N;i++){g+=m2*a*dx;a+=g*dx;sum+=a*dx}
  const r=rows('E06-03',L),q=2*50*60*sum/a;assert.ok(Math.abs(n(r['Heat of a fin 1 m wide'])-q)<.6,L);assert.ok(Math.abs(n(r['Efficiency of the fin'])-100*sum/a/(L/1000))<.6)}
 for(let t=0;t<=300;t+=25){
  let T=800;const M=20000;for(let i=0;i<M;i++)T-=(T-25)*100/(7800*480*.002)*t/M;const r=rows('E06-04',t);
  assert.ok(Math.abs(n(r['Temperature of the ball'])-T)<.7,t);assert.ok(Math.abs(n(r['It cools now by'])-(T-25)*100/(7800*480*.002))<.06)}
});
test('tube, radiator, shields, cooler, boiling curve and wet cloth match independent values',()=>{
 const n=x=>Number(x.replace(/(\d)[ ,\u202f](?=\d{3}(\D|$))/g,'$1').split(' ')[0].replace('−','-').replace('%','').replace(',',''));
 for(let x=4;x<=30;x+=2){
  // Logarithms instead of powers; wall stress on the whole wall gives the pressure loss.
  const r=rows('E06-05',x),V=x/10,re=V*.02/.66e-6,Nu=Math.exp(Math.log(.023)+.8*Math.log(re)+.4*Math.log(4.3)),tau=.316/Math.sqrt(Math.sqrt(re))/8*992*V*V;
  assert.ok(Math.abs(n(r['h'])-Nu*.63/20)<=.051);assert.ok(Math.abs(n(r['Pressure loss in 10 m'])-tau*4*10/.02/1000)<=.051)}
 for(let T=30;T<=90;T+=10){const r=rows('E06-06',T),a=T+273,b=293,qr=.9*5.67e-8*(a-b)*(a+b)*(a*a+b*b);assert.ok(Math.abs(n(r['Radiation from 1 m²'])-qr)<=.51);const Gr=9.81*(T-20)*.5**3/((a+b)/2)/17e-6/17e-6,h=.59*Math.sqrt(Math.sqrt(Gr*.71))*.054;assert.ok(Math.abs(n(r['h by natural convection'])-h)<=.051);assert.ok(Math.abs(n(r['Convection from 1 m²'])-h*(T-20))<=.51)}
 for(let k=0;k<=4;k++){
  // Walk from the hot plate to the cold one, gap by gap, and find the flux that ends at 400 K.
  const e=[.8,...Array(k).fill(.05),.8];let lo=0,hi=3e4;for(let i=0;i<80;i++){const q=(lo+hi)/2;let E=5.67e-8*800**4;for(let j=0;j<=k;j++)E-=q*(1/e[j]+1/e[j+1]-1);E>5.67e-8*400**4?lo=q:hi=q}
  const r=rows('E06-07',k);assert.ok(Math.abs(n(r['Heat through 1 m²'])-lo)<=.51,k);if(k)assert.ok(Math.abs(n(r['Hottest sheet'])-((800**4)-lo*20.25/5.67e-8)**.25)<=.51)}
 for(let A=2;A<=40;A+=2){
  // March through 4000 slices and adjust the outlet of the water until it enters with 20 degrees.
  const N=4000,k=400*A/N;let lo=20,hi=100;for(let i=0;i<50;i++){const c=(lo+hi)/2;let h=100,w=c;for(let j=0;j<N;j++){const q=k*(h-w);h-=q/4000;w-=q/4180}w<20?lo=c:hi=c}
  let h=100,w=lo;for(let j=0;j<N;j++){const q=k*(h-w);h-=q/4000;w-=q/4180}const r=rows('E06-08',A);assert.ok(Math.abs(n(r['Water leaves with'])-lo)<.6,A);assert.ok(Math.abs(n(r['Oil leaves with'])-h)<.6);
  let hp=100,wp=20;for(let j=0;j<N;j++){const q=k*(hp-wp);hp-=q/4000;wp+=q/4180}assert.ok(Math.abs(Number(r['Effectiveness'].match(/flow (\d+)/)[1])-(100-hp)/.8)<.6)}
 let last=0;for(let d=5;d<=300;d+=5){const q=n(rows('E06-09',d)['Heat flux']);if(d<=30||d>125)assert.ok(q>=last,d);else if(d<=120)assert.ok(q<last,d);last=q}assert.equal(n(rows('E06-09',30)['Heat flux']),1000);assert.equal(n(rows('E06-09',120)['Heat flux']),25);
 // The common formula for a wet-bulb thermometer at 101.3 kPa.
 for(let u=0;u<=100;u+=10){const T=n(rows('E06-10',u)['Temperature of the cloth']),es=t=>6.112*Math.exp(17.62*t/(243.12+t));assert.ok(Math.abs(es(T)-.000662*1013*(30-T)-u/100*es(30))<.9,u+' '+T)}
});
test('unit circle, damper, string, four-bar and engine match independent values',()=>{
 const n=x=>Number(x.replace(/(\d)[ ,\u202f](?=\d{3}(\D|$))/g,'$1').split(' ')[0].replace('−','-').replace('%','').replace('°','').replace(',',''));
 // Many tiny turns instead of the sine function.
 for(let d=0;d<=360;d+=15){let x=1,y=0;const h=d*Math.PI/180/20000;for(let i=0;i<20000;i++){const a=x-h*y/2,b=y+h*x/2;x-=h*b;y+=h*a}const r=rows('M02-03',d);assert.ok(Math.abs(n(r['cos θ (blue)'])-x)<.001);assert.ok(Math.abs(n(r['sin θ (red)'])-y)<.001);
  const o=r['Same sine at'];if(!o.startsWith('no'))assert.ok(Math.abs(Math.sin(n(o)*Math.PI/180)-Math.sin(d*Math.PI/180))<1e-9);else assert.equal(d%180,90)}
 // The equation of motion stepped through time.
 for(let b=0;b<=8;b+=.5){let y=1,v=0,low=0;const h=1e-4;for(let i=0;i<60000;i++){const ym=y+h/2*v,vm=v+h/2*(-b*v-4*y);y+=h*vm;v+=h*(-b*vm-4*ym);low=Math.min(low,y)}const r=rows('M03-09',b);assert.ok(Math.abs(n(r['Swings past the middle by'])+100*low)<.6,b);assert.equal(n(r['b² − 4mk']),b*b-16)}
 // Two waves that run in opposite directions are zero at each node at all times.
 for(let k=1;k<=6;k++){const r=rows('P02-06',k),lam=n(r.Wavelength)/100,f=n(r.Frequency);assert.ok(Math.abs(lam*f-286)<1);assert.equal(Number(r['Nodes, with both ends']),k+1);for(let i=0;i<=k;i++)for(const t of [0,.13,.4,.77]){const x=.65*i/k,q=2*Math.PI*x/(1.3/k),p=2*Math.PI*t;assert.ok(Math.abs(Math.sin(q-p)+Math.sin(q+p))<1e-9)}}
 // Turn the crank in small steps and look whether the coupler and the rocker still reach each other.
 for(let c=20;c<=65;c+=5){let can=0,lo=9,hi=-9;for(let i=0;i<36000;i++){const t=(i+.5)*Math.PI/18000,x=c*Math.cos(t),y=c*Math.sin(t),d=Math.hypot(100-x,y);if(d>150||d<10)continue;can++;
   const u=Math.atan2(y,x-100),e=Math.acos((d*d+4900-6400)/(140*d)),a=Math.PI-(u-e),z=Math.atan2(Math.sin(a),Math.cos(a));lo=Math.min(lo,z);hi=Math.max(hi,z)}
  const r=rows('E07-01',c);if(c<=50){assert.equal(can,36000);assert.equal(r['The crank can turn'],'all the way');assert.ok(Math.abs(n(r['The rocker swings by'])-(hi-lo)*180/Math.PI)<.6,c+' '+(hi-lo)*180/Math.PI)}else assert.ok(Math.abs(Number(r['The crank can turn'].match(/\d+/)[0])-can/100)<.6)}
 // Positions of the piston, then differences in time.
 const pos=t=>{const a=314.159265*t;return .2-.05*Math.cos(a)-Math.sqrt(.0225-(.05*Math.sin(a))**2)};
 for(let d=0;d<=360;d+=15){const t=d/18000,h=1e-6,r=rows('E07-02',d);assert.ok(Math.abs(n(r['Way from the top'])-1000*pos(t))<.051);assert.ok(Math.abs(n(r.Speed)-(pos(t+h)-pos(t-h))/2/h)<.052);assert.ok(Math.abs(n(r.Acceleration)-(pos(t+1e-5)-2*pos(t)+pos(t-1e-5))/1e-10)<3)}
});
test('planetary gear, cam, balanced disc and isolator match independent values',()=>{
 const n=x=>Number(x.replace(/(\d)[ ,\u202f](?=\d{3}(\D|$))/g,'$1').split(' ')[0].replace('−','-').replace('°','').replace(',',''));
 // Rim speeds: the ring stands still, so the middle of a planet has half the speed of the rim of the sun.
 for(let z=12;z<=36;z+=6){const r=rows('E07-03',z),zp=Number(r['Teeth of a planet']);assert.equal(z+2*zp,72);assert.equal((z+72)%3,0);const wc=3000*z/2/(z+zp);assert.ok(Math.abs(n(r['Carrier at 3000 rev/min of the sun'])-wc)<=.5);assert.ok(Math.abs(n(r['Ratio, sun to carrier'])-3000/wc)<=.0051)}
 // The pressure angle from neighbouring points of the pitch curve: angle between its normal and the radius.
 for(let r0=20;r0<=60;r0+=5){const p=d=>{const x=d/90,s=20*(x-Math.sin(2*Math.PI*x)/2/Math.PI),a=d*Math.PI/180;return [(r0+s)*Math.cos(a),(r0+s)*Math.sin(a)]};let top=0;for(let d=.5;d<90;d+=.05){const a=p(d-1e-4),b=p(d+1e-4),m=p(d),tx=b[0]-a[0],ty=b[1]-a[1],c=Math.abs(tx*m[1]-ty*m[0])/Math.hypot(tx,ty)/Math.hypot(...m);top=Math.max(top,Math.acos(Math.min(1,c))*180/Math.PI)}assert.ok(Math.abs(n(rows('E07-04',r0)['Largest pressure angle'])-top)<.06,r0+' '+top)}
 // Law of cosines for the two arrows that are left.
 for(let d=0;d<360;d+=15){const s=Math.sqrt(Math.max(0,1600*(1+Math.cos((d-45)*Math.PI/180)))),r=rows('E07-05',d);assert.ok(Math.abs(n(r['Remaining m·r'])-100*s)<.51);assert.ok(Math.abs(n(r['Force at 1000 rev/min'])-s*1e-4*10966.227)<.051)}
 // Put A cos + B sin into the equation of motion and solve for A and B; the force on the floor is that of spring and damper.
 for(let v=0;v<=40;v++){const w=v/10,a=1-w*w,b=.2*w,D=a*a+b*b,A=-b/D,B=a/D,r=rows('E07-06',v),fs=B-b*A,fc=A+b*B;assert.ok(Math.abs(n(r.Magnification)-Math.hypot(A,B))<.0051);assert.ok(Math.abs(n(r['Force on the floor'])-Math.hypot(fs,fc))<.0051,v+'')}
});
const near=(a,b,t=.002)=>assert.ok(Math.abs(a-b)<t,`${a} is not ${b}`);
// Values from the printed tables for air (gamma 1.4) at A/A* = 2.
test('a nozzle matches the tables for air',()=>{
 near(nozzlePlan({exit:1,pb:.3}).P(1),.5283);near(nozzlePlan({exit:1,pb:.8}).P(1),.8);
 const q=pb=>nozzlePlan({exit:2,pb});
 near(q(.5).choke,.9372);near(q(.05).P(1),.0939);near(q(.95).P(1),.95);assert.ok(q(.95).P(.4)>.5283);
 near(q(.7).P(.4),.5283);near(q(.7).P(1),.7);assert.ok(q(.7).shockAt>.4&&q(.7).shockAt<1);assert.ok(q(.6).shockAt>q(.8).shockAt);
 assert.ok(q(.52).shockAt);assert.equal(q(.505).shockAt,null);
});

test('wall, cooling plate and heat exchanger match independent values',()=>{
 // The heat that enters a wall leaves each layer again.
 const p=wallPlan({in:'20',out:'-10',hi:'8',ho:'25',layers:'200 0.8 brick / 100 0.04 wool / 20 0.5 plaster'});
 for(const [x,k] of [[50,.8],[150,.8],[210,.04],[290,.04],[310,.5]])assert.ok(Math.abs((p.at(x-1)-p.at(x+1))/.002*k-p.q)<1e-6);
 assert.ok(Math.abs(8*(20-p.at(0))-p.q)<1e-6&&Math.abs(25*(p.at(320)+10)-p.q)<1e-6);
 // The plate in small steps of time, from the balance of 50 cells in one half.
 for(const Bi of [.5,1,10]){const N=50,dt=.4/N/N;let T=Array(N).fill(1),t=0;for(const Fo of [.1,.3,1]){while(t<Fo-dt/2){const q=i=>i<0?0:i===N-1?T[i]/(1/Bi+.5/N):(T[i]-T[i+1])*N;T=T.map((v,i)=>v+(q(i-1)-q(i))*dt*N);t+=dt}
  for(const i of [0,25,49])assert.ok(Math.abs(T[i]-slabAt(Bi,Fo,(i+.5)/N))<.004,`${Bi} ${Fo} ${i}`)}}
 // Both streams of a heat exchanger: equal steps of heat need a wall area of 1/ΔT.
 for(const [h,c,flow] of [['90 50','20 45','counter'],['90 60','20 45','parallel'],['90 50','30 70','counter']]){const s=swapPlan({h,c,flow}),[a,b]=h.split(' ').map(Number),[u,v]=c.split(' ').map(Number),n=4000,A=[0];
  for(let i=0;i<n;i++){const x=(i+.5)/n,H=a+(b-a)*x,C=flow==='counter'?v+(u-v)*x:u+(v-u)*x;A.push(A.at(-1)+1/(H-C))}
  for(const i of [1000,2000,3000])assert.ok(Math.abs(s.hot(A[i]/A[n])-(a+(b-a)*i/n))<.01)}
});

test('linkage, piston, planetary gear, cam, rotor and vibration match independent values',()=>{
 const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,`${a} is not ${b}`),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 // Four-bar: all lengths hold; transmission angle from the law of cosines; speed ratio from a small turn.
 for(let t=0;t<360;t+=30){const A={a:30,b:70,c:60,d:90},b=barPlan({...A,t}),e=.001,turn=(barPlan({...A,t:t+e}).rocker-barPlan({...A,t:t-e}).rocker)/(2*e);
  near(d(b.P,[0,0]),30);near(d(b.P,b.Q),70);near(d(b.Q,[90,0]),60);near(Math.cos(b.angle*Math.PI/180),(70*70+60*60-d(b.P,[90,0])**2)/(2*70*60));near(b.ratio,turn,1e-4);
  const S={r:50,l:200},p=pistonPlan({...S,t});near(d(p.P,[p.x,0]),200);near(p.v,(pistonPlan({...S,t:t+e}).x-pistonPlan({...S,t:t-e}).x)/(2*e*Math.PI/180),1e-3)}
 // Planetary set: no slip at both contacts, seen from the carrier.
 for(const fix of ['ring','sun','carrier']){const w=planetPlan({sun:24,ring:72,fix});near((w.sun-w.arm)*24+(w.ring-w.arm)*72,0);assert.equal(w[fix==='carrier'?'arm':fix],0)}
 // Each law starts at zero, ends at the full lift and rests at the top.
 for(const law of ['steady','parabola','harmonic','cycloid']){const c={h:20,r0:30,rise:90,top:40,back:100,law};near(camAt(c,0).s,0);near(camAt(c,45).s,10);near(camAt(c,110).s,20);near(camAt(c,300).s,0)}
 near(camAt({h:20,r0:30,rise:90,top:40,back:100,law:'harmonic'},30).s,5);
 const r=rotorPlan({parts:'3 0 / 4 90'});near(r.size,5);near(r.angle,180+Math.atan2(4,3)*180/Math.PI);
 near(shakeAt(1,.1),5);near(shakeAt(2,0),1/3);near(shakeAt(Math.SQRT2,.3,'floor'),1);
});
test('motion figures: throws, hits, ropes, spin, loops and standing waves',()=>{
  const t=throwPlan({v:20,angle:30,h:15,g:10});near(t.T,3);near(t.R,60*Math.cos(Math.PI/6));near(t.H,20);
  const c=crashPlan({m1:2,v1:6,m2:1,v2:-3,e:0.5});near(2*c.w1+c.w2,9);near(c.w2-c.w1,4.5);
  near(c.lost,(2*36+9)/2-(2*c.w1**2+c.w2**2)/2);
  const p=pullPlan({m1:3,m2:2,angle:0,mu:0.25});near(p.S,3*(9.81-p.a));near(p.S-0.25*2*9.81,2*p.a);
  const s=spinPlan({J:1,m:2,r:1,to:0.5,w:2});near(s.I1*2,s.I2*s.w2);
  const l=loopPlan({h:5,R:2});assert.ok(l.through);near(l.need,5);assert.ok(!loopPlan({h:4.9,R:2}).through);
  for(const x of [0,1/3,2/3,1])near(waveAt(x,{loops:3}),0);
  near(waveAt(0,{loops:2,ends:'pipe'}),0);near(Math.abs(waveAt(1,{loops:2,ends:'pipe'})),1);
});
test('maths figures: strips, slopes and gradients match exact values',()=>{
 const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,`${a} is not ${b}`);
 const S={f:'x*x',a:0,b:2,n:4};
 near(stripsSum({...S,how:'left'}),1.75);near(stripsSum({...S,how:'right'}),3.75);
 near(stripsSum({...S,how:'mid'}),2.625);near(stripsSum({...S,how:'trap'}),2.75);
 near(slopeAt('x*x*x-4*x',2),8,1e-5);near(slopeAt('sqrt(x)',4),.25,1e-5);
 const g=gradAt('x*x*y+3*y',1,2);near(g[0],4,1e-5);near(g[1],4,1e-5);
});
test('Goodman diagram, shaft, bearing and bolted joint match independent values',()=>{
 const n=x=>Number(x.replace(/(\d)[ ,\u202f](?=\d{3}(\D|$))/g,'$1').split(' ')[0].replace('−','-').replace('°','').replace(',',''));
 // Enlarge both stresses together until the point leaves the safe region.
 const grow=out=>{let a=0,b=20;for(let i=0;i<60;i++){const c=(a+b)/2;if(out(c))b=c;else a=c}return a};
 for(let m=0;m<=400;m+=20){const r=rows('E07-07',m);assert.ok(Math.abs(n(r['Safety against fatigue'])-grow(k=>k*80>200*(1-k*m/600)))<.0051);assert.ok(Math.abs(n(r['Safety against yielding'])-grow(k=>k*80+k*m>400))<.0051)}
 // Add up the shear stress of thin rings, and take the largest shear from the bending and the torque stress at the surface.
 for(let d=20;d<=60;d+=5){const R=d/2000,k=4000;let J=0,A=0,I=0;for(let i=0;i<k;i++){const q=(i+.5)*R/k,w=2*Math.PI*q*R/k;A+=w;J+=w*q*q}I=J/2;const s=300*R/I/1e6,t=400*R/J/1e6,r=rows('E07-08',d);assert.ok(Math.abs(n(r['Shear stress'])-Math.hypot(s/2,t))<.06);assert.ok(Math.abs(n(r['Twist per metre'])-400/(80e9*J)*180/Math.PI)<.0052);assert.ok(Math.abs(n(r['Mass per metre'])-A*7850)<.051)}
 // The share of the life that is used up in one hour.
 for(let p=2;p<=15;p++){const r=rows('E07-09',p),used=1500*60/1e6*(p/30)*(p/30)*(p/30);assert.ok(Math.abs(n(r['At 1500 rev/min'])*used-1)<.01);assert.ok(Math.abs(n(r['Life L₁₀'])*1e6/90000-1/used)<6)}
 // Bolt and plates as springs: search the stretch at which all forces are in balance. The plates cannot pull.
 for(let P=0;P<=60;P+=5){const kb=1,km=4,b=x=>30+kb*x,m=x=>Math.max(0,30-km*x);let lo=0,hi=100;for(let i=0;i<60;i++){const c=(lo+hi)/2;if(b(c)-m(c)<P)lo=c;else hi=c}const r=rows('E07-10',P);assert.ok(Math.abs(n(r['Force in the bolt'])-b(lo))<.051,P+'');assert.ok(Math.abs(n(r['Force between the parts'])-m(lo))<.051)}
});
test('machine parts: bolt group, joint, shoe brake, clutch and spring match independent values',()=>{
 const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,`${a} is not ${b}`);
 // The bolts must hold the plate still: all forces and all moments together are in balance with the load.
 for(const at of [100,250]){const p=boltPlan({pts:'0 0 / 100 0 / 0 60 / 100 60 / 30 20',P:12,at});let fx=0,fy=0,m=0;p.forces.forEach((f,i)=>{const [x,y]=p.q[i];fx+=f.sum[0];fy+=f.sum[1];m+=x*f.sum[1]-y*f.sum[0]});near(fx,0);near(fy,-12);near(m,-12*at)}
 // Bolt and parts as springs: before they separate, the forces differ by the outer force. Afterwards the parts carry nothing.
 for(const P of [0,20,49,60]){const j=jointPlan({F:40,C:.2,P});near(j.bolt-j.clamp,P);assert.equal(j.open,P>50)}
 // Moments about the pivot of the lever.
 for(const way of [1,-1]){const s=shoePlan({F:300,a:600,b:250,c:60,mu:.3,way});near(300*600+way*s.friction*60,s.N*250)}
 assert.ok(shoePlan({F:300,a:600,b:50,c:200,mu:.3,way:1}).locks);
 const c=clutchPlan({I1:2,I2:3,w1:100,w2:0});near(5*c.w,200);near(c.lost,.5*2*1e4-.5*5*c.w**2);
 near(coilPlan({d:5,D:40,coils:8}).k,12.20703,1e-4);near(journalAt(.999).angle,2,1.1);assert.ok(journalAt(.1).angle>80);
});
test('Cost per part, riser, rolling gap and cutting speed match independent values',()=>{
 const n=x=>Number(x.replace(/(\d)[ ,\u202f](?=\d{3}(\D|$))/g,'$1').split(' ')[0]);
 // Pay the start first, then part by part.
 for(const N of [10,20,30,200,940,950,960,2000]){const r=rows('E08-01',N),pay=(F,V)=>{let s=F;for(let i=0;i<N;i++)s+=V;return s/N};assert.ok(Math.abs(n(r['3D printing'])-pay(0,40))<.006);assert.ok(Math.abs(n(r['Machining'])-pay(600,15))<.006);assert.ok(Math.abs(n(r['Die'])-pay(12000,3))<.006)}
 // The surface is the volume of a thin skin divided by its thickness.
 for(let d=40;d<=160;d+=5){const e=1e-6,q=d/10,v=x=>Math.PI*x**3/4,A=(v(q+2*e)-v(q))/e,box=t=>(20+2*t)**2*(4+2*t),B=(box(e)-box(0))/e,r=rows('E08-02',d);assert.ok(Math.abs(n(r['V/A of the riser'])-v(q)/A)<.0052);assert.ok(Math.abs(n(r['Riser is solid after'])-2.35*(v(q)/A)**2)<.052);assert.ok(Math.abs(n(r['Plate is solid after'])-2.35*(1600/B)**2)<.052)}
 // Follow the roll as a circle to the place where it touches the plate. The plate enters if friction beats the slope there.
 for(let h=1;h<=10;h++){let x=0;while(500-Math.sqrt(250000-x*x)<h/2)x+=.001;const r=rows('E08-03',h);assert.ok(Math.abs(n(r['Length of contact'])-x)<.25);const enters=.1+1e-3>x/500;assert.equal(r['Force of the rolls']!=='none',enters,h+'');if(enters)assert.ok(Math.abs(n(r['Exit speed at 1 m/s entry'])*(20-h)-20)<.1)}
 // Tool life by logarithms, and the time by adding turns.
 for(let v=60;v<=300;v+=10){const T=Math.exp(4*(Math.log(300)-Math.log(v))),t=1200*Math.PI*.06/v,r=rows('E08-04',v);assert.ok(Math.abs(n(r['Life of the tool'])-T)<.051);assert.ok(Math.abs(n(r['Cutting time per part'])-t)<.0051);assert.ok(Math.abs(n(r['Cost per part'])-(t+1+8*t/T))<.0051)}
});

test('fits, casting, forming and cutting figures match independent values',()=>{
 const near=(a,b,e=1e-3)=>assert.ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),`${a} and ${b}`);
 // H7/g6 for 40 mm by hand: loosest 0.050, tightest 0.009.
 const f=fitPlan({hole:'0 25',shaft:'-25 -9'});near(f.loose,50);near(f.tight,9);
 // A riser with 1.2 times the modulus freezes 1.44 times later; the thin part is done at 1/1.44 of the time.
 const m=mouldPlan({Mc:'10',Mr:'12'});near(m.ratio,1.44);assert.equal(m.feeds,true);near(m.solid(1/1.44)[0],1);near(m.solid(1)[1],1);
 // The arc under the roll: add up small pieces, and find the bite from the drop of the circle.
 const r=rollPlan({h0:'25',h1:'20',R:'400'});near(r.L,Math.sqrt(2000));near(2*(400-400*Math.cos(r.angle*Math.PI/180)),5);near(r.speed,1.25);
 // Strain as a sum of many small steps.
 let e=0;for(let i=0;i<20000;i++){const a=8100-(8100-900)*(i+.5)/20000;e+=7200/20000/a}
 const d=diePlan({D0:'90',D1:'30'});near(d.strain,e);near(d.R,9);near(d.cut,8/9);
 // The volume stays the same.
 const p=pressPlan({d:'40',h0:'60',h1:'30'});near(p.d1**2*30,40**2*60);near(p.strain,Math.LN2);
 const c=cupPlan({D:'100',d:'50'});near(50**2+4*50*c.height,100**2);
 // A point of the metal moved by the shear: the chip speed is the sum of the cutting speed and the shear speed.
 const k=chipPlan({rake:'10',phi:'28'}),q=Math.PI/180,x=1-k.shearSpeed*Math.cos(28*q),y=k.shearSpeed*Math.sin(28*q);near(Math.hypot(x,y),k.r);near(k.strain,k.shearSpeed/Math.sin(28*q));
 // Each pair of forces has the same sum.
 const g=forcePlan({Fc:'900',Ft:'400',rake:'10',phi:'28'});near(Math.hypot(g.F,g.N),g.R);near(Math.hypot(g.Fs,g.Fn),g.R);
 // The power is the same, seen from the tool or from the metal.
 near(g.Fs*k.shearSpeed+g.F*k.r,900);
 const l=lathePlan({D:'60',N:'750',f:'0.2',L:'240'});near(l.time,1.6);near(l.v,2*Math.PI*30*750/1000);
});
test('Weld speed, printed layers, sine bar, order size and interest match independent values',()=>{
 const n=x=>Number(x.replace('−','-').replace(/(\d)[ ,\u202f](?=\d{3}(\D|$))/g,'$1').split(' ')[0]);
 // Energy balance for one second, and the depth from the area of a half circle.
 for(let v=1;v<=20;v++){const r=rows('E08-05',v),J=25*200*.8;assert.ok(Math.abs(n(r['Heat per mm'])*v-J)<=v*.51);assert.ok(Math.abs(n(r['Melted area'])*v*10*2-J)<=v*1.01);const d=Math.min(10,Math.sqrt(J/v/20*2/Math.PI));assert.ok(Math.abs(n(r['Depth of the seam'])-d)<.051)}
 // Stack the layers one by one.
 for(let k=1;k<=10;k++){const t=k*.05,r=rows('E08-06',t);let m=0,h=0;while(h<60-1e-6){h+=t;m++}assert.ok(Math.abs(n(r['Number of layers'])-60/t)<.51&&Math.abs(m-60/t)<1);assert.ok(Math.abs(n(r['Time with 40 s per layer'])-60/t/90)<.051)}
 // Find the angle by trying, and its error by a second stack.
 const find=h=>{let a=0,b=90;for(let i=0;i<60;i++){const m=(a+b)/2;200*Math.sin(m*Math.PI/180)<h?a=m:b=m}return a};
 for(let h=0;h<=160;h+=5){const r=rows('E08-07',h);assert.ok(Math.abs(n(r['Angle θ'].replace('°',''))-find(h))<.0051);assert.ok(Math.abs(n(r['Error of θ if the stack is 5 µm wrong'])-(find(h+.005)-find(h))*3600)<.06)}
 // Simulate the year day by day.
 for(const Q of [50,100,200,300,600]){const r=rows('E08-09',Q);let stock=0,sum=0,orders=0;for(let d=0;d<36000;d++){if(stock<=1e-9){stock+=Q;orders++}const use=1200/3600;sum+=stock-use/2;stock-=use}assert.ok(Math.abs(n(r['Orders per year'])-orders/10)<.11);assert.ok(Math.abs(n(r['Storing'])-sum/36000*3)<1.1);assert.ok(Math.abs(n(r['Ordering'])-orders/10*50)<5.1)}
 // Put the savings into the bank until year 4, then compare with the price there.
 for(let i=0;i<=30;i++){let bank=0,price=10000;for(let y=1;y<=4;y++){bank=bank*(1+i/100)+3500;price*=1+i/100}const r=rows('E08-11',i);assert.ok(Math.abs(n(r['Minus the price'])-(bank-price)/(1+i/100)**4)<.51)}
});
test('welding, measuring and planning figures agree with independent ways to the same number',()=>{
 const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 // Heat of one second, spread over the way of one second.
 const w=seamPlan({V:25,I:240,v:6,eff:.75,melt:.6,um:10});near(w.H*6,.75*25*240);near(w.area*6*10,.6*.75*6000);
 // Spot weld: power from the voltage over the joint.
 const V=8000*100e-6;near(spotPlan({I:8,R:100,t:200}).J,V*8000*.2);
 // ECM: count the electrons, two per iron atom.
 const atoms=1000/1.602177e-19/2,gram=atoms/6.02214e23*55.85;near(erodePlan({I:1000,M:55.85,z:2,rho:7.86}).g,gram,1e-3);
 let layers=0,z=0;while(z<60-1e-9){z+=.2;layers++}const p=printPlan({h:60,t:.2,sec:30});near(p.N,layers);near(p.hours,2.5);
 near(200*Math.sin(sinePlan({L:200,h:100}).angle*Math.PI/180),100);
 const r=roughPlan({p:'4 8 3 6 1 5 2 3'});near(r.Ra,1.75);near(r.Rt,7);near(r.d.reduce((a,b)=>a+b,0),0);
 // Best wire: its centre lies so that the wire touches both flanks where groove and thread are equally wide.
 const best=wiresPlan({p:2,w:1.155}).best;near(best/2*Math.cos(Math.PI/6),2/4);
 // Order size: the day by day stock has the stated mean, and nothing is left for safety when the delivery comes.
 const k=stockPlan({Q:240,d:12,L:7,s:30});let sum=0;for(let i=0;i<2e4;i++)sum+=30+240*(1-(i+.5)/2e4);near(k.mean,sum/2e4);near(k.R-7*12,30);near(k.T*12,240);
 // Johnson: the stated order is as good as the best of all 24 orders.
 const jobs='A 3 6 / B 7 2 / C 4 7 / D 5 4',perm=s=>s.length<2?[s]:s.flatMap(x=>perm(s.filter(y=>y!==x)).map(t=>[x,...t])),ends=perm(['A','B','C','D']).map(o=>jobsPlan({jobs,order:o.join(' ')}).end);
 assert.equal(jobsPlan({jobs,order:'A C D B'}).end,22);assert.equal(Math.min(...ends),22);
 const l=linePlan({st:'5+3 / 9 / 4+3'});assert.equal(l.C,9);near(l.eff,24/27);assert.equal(l.idle,3);
 // Present worth: put it in the bank and pay the savings out of it each year. In the end, nothing is left.
 const c=cashPlan({flows:'-5000 2000 2000 2000',i:8});let bank=c.npv+5000;for(let y=0;y<3;y++)bank=bank*1.08-2000;near(bank,0,1e-6);
});
test('Crossing lines, a pushed grid and a turned arrow match independent values',()=>{
 const n=x=>Number(x.replace('−','-').split('°')[0]);
 // Put the point into both equations. Without a determinant there is no point.
 for(let m=-3;m<=3;m+=.25){const r=rows('M04-01',m);if(m===-1){assert.equal(r.x,'none');continue}const x=n(r.x),y=n(r.y);assert.ok(Math.abs(x+y-4)<.011);assert.ok(Math.abs(y-m*x-1)<.02)}
 // Add the columns: two times the first, one time the second. The area from the corners of the square.
 for(let k=-1.5;k<=1.5;k+=.25){const r=rows('M04-02',k),c=r['Column 2'].replaceAll('−','-').match(/-?[\d.]+/g).map(Number),p=r['Point (2, 1) goes to'].replaceAll('−','-').match(/-?[\d.]+/g).map(Number);assert.deepEqual(p,[2+c[0],c[1]]);assert.equal(n(r['Area of the square']),1*c[1]-0*c[0])}
 // |Ax|² = xᵀ(AᵀA)x with AᵀA = (10, 6; 6, 10). The angle from the dot product.
 for(let d=0;d<=180;d+=5){const r=rows('M04-03',d),t=d*Math.PI/180,L=Math.sqrt(10+6*Math.sin(2*t)),dot=3+Math.sin(2*t);assert.ok(Math.abs(n(r['Length of A·x'])-L)<.0051);assert.ok(Math.abs(n(r['Angle between both'])-Math.acos(Math.min(1,dot/L))*180/Math.PI)<.0511)}
});
test('matrix figures: row operations, products and eigen-directions agree with direct checks',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 // The solution (1, 3) of the first table fits each later table.
 for(const s of rowsPlan({m:'2 1 5 / 1 3 10',go:'s 1 2 / 2 -2 1 / x 2 -0.2'}))for(const [a,b,c] of s.M)near(a*1+b*3,c);
 // (AB)x = A(Bx) for some x.
 const A=[[1,2],[3,-4]],B=[[5,6],[7,8]],{C}=timesPlan({A:'1 2 / 3 -4',B:'5 6 / 7 8'}),act=(M,x)=>M.map(r=>r[0]*x[0]+r[1]*x[1]);for(const x of [[1,0],[2,-3],[.5,4]])act(C,x).forEach((v,i)=>near(v,act(A,act(B,x))[i]));
 // The largest stretch, found by turning in small steps, and A·x = λ·x for each stated direction.
 for(const m of ['2 1 1 2','3 1 0 -2','80 40 40 20','1 2 3 4']){const p=eigenPlan({m});let top=0;for(let g=0;g<180;g+=.05)top=Math.max(top,Math.hypot(...p.to(g)));near(p.big,top,1e-5);assert.equal(p.eig.length,2);for(const e of p.eig){const [x,y]=p.to(e.angle);near(x,e.l*Math.cos(e.angle*Math.PI/180),1e-6);near(y,e.l*Math.sin(e.angle*Math.PI/180),1e-6)}}
 assert.equal(eigenPlan({m:'0 -1 1 0'}).eig.length,0);assert.equal(eigenPlan({m:'1 1 0 1'}).eig.length,1);
});
test('Alarms, bad parts and the mean of many values match independent counts',()=>{
 const n=x=>Number(x.replace('−','-').replace('± ','').split(' ')[0]);
 // Count in a crowd of 100 000 parts.
 for(let b=1;b<=60;b++){const r=rows('M04-04',b),bad=b*1000,good=100000-bad,T=bad*95/100,F=good/20;assert.ok(Math.abs(n(r['Share of true alarms'])-100*T/(T+F))<.051);assert.ok(Math.abs(n(r['False alarms'])-F/100)<.051)}
 // Go through all 1024 orders of good and bad.
 for(let p=2;p<=50;p+=2){const c=Array(11).fill(0);for(let m=0;m<1024;m++){let k=0,q=1;for(let i=0;i<10;i++){const bad=m>>i&1;k+=bad;q*=bad?p/100:1-p/100}c[k]+=q}const r=rows('M04-05',p);assert.ok(Math.abs(n(r['No bad part'])-100*c[0])<.051);assert.ok(Math.abs(n(r['Exactly one'])-100*c[1])<.051);assert.ok(Math.abs(n(r['Two or more'])-100*(1-c[0]-c[1]))<.051)}
 // Add the variances of n values, then divide the sum by n.
 for(let k=1;k<=50;k++){let v=0;for(let i=0;i<k;i++)v+=100;assert.ok(Math.abs(n(rows('M04-06',k)['Scatter of the mean'])-Math.sqrt(v)/k)<.0051)}
});
test('chance figures: areas, bars, tests and lines agree with direct counts',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`),area=(f,a,b,N=4000)=>{let s=0;for(let i=0;i<N;i++)s+=f(a+(i+.5)*(b-a)/N);return s*(b-a)/N},phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
 for(const z of [-3,-1.2,0,.5,1.96,4])near(below(z),area(phi,-9,z),1e-6);
 const t=twoPlan({a:.02,b:.9,c:.05});near(t.back,18/67);near(t.hit,.067);
 // Binomial by all orders; Poisson as the limit of very many tries.
 {const p=barsPlan({of:'binom 5 0.3'}),c=Array(6).fill(0);for(let m=0;m<32;m++){let k=0,q=1;for(let i=0;i<5;i++){k+=m>>i&1;q*=m>>i&1?.3:.7}c[k]+=q}p.V.forEach(([x,q])=>near(q,c[x]));near(p.m,1.5);near(p.v,1.05);const P=barsPlan({of:'pois 2'}),B=barsPlan({of:'binom 200000 0.00001'});for(let k=0;k<6;k++)near(P.V[k][1],B.V[k][1],1e-4);near(P.v,2,1e-6)}
 {const p=bellPlan({m:50,s:6,n:9,lo:47,hi:53});near(p.se,2);near(p.share,area(phi,-1.5,1.5),1e-6);near(areaPlan({f:'0.5*exp(0-0.5*x)',lo:1,hi:3}).area,Math.exp(-.5)-Math.exp(-1.5),1e-6)}
 {const p=testPlan({m0:50,m1:56,s:2,c:53.3});near(p.alarm,area(phi,1.65,9),1e-6);near(p.miss,area(phi,-9,-1.35),1e-6);assert.equal(manyPlan({z:1.96}).miss,1)}
 // No other line has smaller squares.
 {const p=cloudPlan({pts:'1 2 / 2 3 / 3 5 / 4 6 / 5 6'}),sse=(a,b)=>p.P.reduce((s,[x,y])=>s+(y-a-b*x)**2,0);near(sse(p.a,p.b),p.sse);for(const d of [-.1,.1]){assert.ok(sse(p.a+d,p.b)>p.sse);assert.ok(sse(p.a,p.b+d)>p.sse)}near(p.r**2,1-p.sse/p.syy)}
});
test('The range of a mean and the best line match independent counts',()=>{
 const n=x=>Number(x.replace('−','-').replace('± ','').split(' ')[0]);
 for(let k=4;k<=100;k++){const r=rows('M04-07',k);let v=0;for(let i=0;i<k;i++)v+=100/k/k;assert.ok(Math.abs(n(r['Half-width'])-1.96*Math.sqrt(v))<.0051);assert.ok(Math.abs(n(r.From)+n(r.To)-408)<.011)}
 // The five points again, with the line written as height at 0 plus slope.
 const P=[[1,2],[2,3],[3,5],[4,6],[5,6]],S=b=>P.reduce((t,[x,y])=>t+(y-(4.4-3*b)-b*x)**2,0);for(let b=0;b<=20;b++){assert.ok(Math.abs(n(rows('M04-08',b/10)['Sum of all squares'])-S(b/10))<.0051);assert.ok(S(b/10)>=S(1.1)-1e-12)}
});
test('Moved process, best plan and spare pumps match independent counts',()=>{
 const n=x=>Number(x.replace('−','-').split(' ')[0]);
 for(let i=0;i<=8;i++){const m=i*.05,r=rows('E08-08',m);let good=0;const N=40000,phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);for(let k=0;k<N;k++)good+=phi((-.4+(k+.5)*.8/N-m)/.1)*.8/N/.1;assert.ok(Math.abs(n(r['Bad parts per million'])-1e6*(1-good))<1.5);assert.ok(Math.abs(n(r.Cpk)-(.4-m)/.3)<.0051)}
 // Try every plan with whole numbers.
 let best=0;for(let x=0;x<=80;x++)for(let y=0;y<=100;y++)if(2*x+y<=100&&x+y<=80)best=Math.max(best,3*x+2*y);assert.equal(best,180);assert.equal(rows('E08-10',190)['Plans with this profit'],'none');assert.match(rows('E08-10',180)['Plans with this profit'],/20 chairs, 60 tables/);
 // Go through all states of the pumps.
 for(let k=1;k<=6;k++){let all=0,one=0;for(let s=0;s<2**k;s++){let p=1,w=0;for(let i=0;i<k;i++){const on=s>>i&1;p*=on?.8:.2;w+=on}if(w===k)all+=p;if(w)one+=p}const r=rows('E08-12',k);assert.ok(Math.abs(n(r['All must work'])-100*all)<.051);assert.ok(Math.abs(n(r['One is enough'])-100*one)<.00051)}
});
test('operations figures: limits, best plans, networks, tables and blocks agree with direct search',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 assert.equal(chartPlan({v:'10 10.4 9.8 11.2 10',cl:10,ucl:11,lcl:9}).first,3);assert.equal(chartPlan({v:'9.9 10.1 10.2 10.1 10.3 10.4 10.1 10.2 10.3 9.9',cl:10,ucl:11,lcl:9}).first,8);assert.equal(chartPlan({v:'10.1 9.9 10.2',cl:10,ucl:11,lcl:9}).first,-1);
 // Search a fine grid of plans.
 for(const [rows,obj,least] of [['2 1 100 / 1 1 80 / 1 0 40','3 2',0],['1 2 14 / 3 1 15','4 3',0],['1 1 10 > / 1 3 18 >','2 3',1]]){const p=regionPlan({rows,obj,xmax:80,ymax:100,least}),[f,g]=obj.split(' ').map(Number);let b=least?1e9:0;for(let x=0;x<=80;x+=.1)for(let y=0;y<=100;y+=.1)if(p.R.every(([q,r,c])=>q*x+r*y<=c+1e-6))b=least?Math.min(b,f*x+g*y):Math.max(b,f*x+g*y);near(p.z,b,.02)}
 // The longest of all paths, by trying each one.
 {const acts='A 3 - / B 4 A / C 2 A / D 5 B / E 6 B,C / F 2 D,E',p=netPlan({acts}),long=k=>p.M[k].d+Math.max(0,...p.M[k].pre.map(long));near(p.end,Math.max(...p.A.map(x=>long(x.k))));assert.deepEqual(p.crit,['A','B','E','F']);near(p.M.D.float,1);near(p.M.C.float,2);near(p.M.C.free,2)}
 near(tablePlan({m:'4 2 8 / 5 3 6 / 7 4 1',ship:'1 1 25 / 1 2 5 / 2 2 40 / 3 3 20'}).cost,250);
 // All states of four blocks.
 {const r=[.9,.8,.7,.95];let s=0;for(let m=0;m<16;m++){const w=r.map((_,i)=>m>>i&1);if(w[0]&&(w[1]||w[2])&&w[3])s+=r.reduce((p,x,i)=>p*(w[i]?x:1-x),1)}near(blocksPlan({b:'A 0.9 / B 0.8 + C 0.7 / D 0.95'}).all,s)}
 {const p=updownPlan({t:'400 20 300 40 500 30'});near(p.mtbf,400);near(p.mttr,30);near(p.avail,1200/1290)}
});
test('Light ball, late shower and wide tank match small steps in time',()=>{
 const n=x=>Number(x.replace('−','-').split(' ')[0]);
 for(let h=1;h<=10;h++){let v=0,y=0,t=0;const dt=1e-5;while(y<h){v+=9.81*(1-v*v/8.6/8.6)*dt;y+=v*dt;t+=dt}const r=rows('F00-04',h);assert.ok(Math.abs(n(r['With air'])-t)<.006);let y2=0,v2=0,t2=0;while(y2<h){v2+=9.81*dt;y2+=v2*dt;t2+=dt}assert.ok(Math.abs(n(r['Model without air'])-t2)<.006)}
 // Closed form for real roots of z² − z + k.
 {const k=.2,s=Math.sqrt(1-4*k),a=(1+s)/2,b=(1-s)/2,e=m=>-23*((1-b)*a**m-(1-a)*b**m)/(a-b),i=[...Array(24).keys()].find(m=>Math.abs(e(m))<=1);assert.ok(Math.abs(n(rows('C09-01',k)['Near the goal after'])-i-1)<=1,`${i}`)}
 assert.match(rows('C09-01',1.05)['Hottest water'],/grows/);assert.match(rows('C09-01',.95)['Hottest water'],/°C/);
 for(const A of [1,2.5,5]){let h=0;const dt=.001;for(let i=0;i<100/dt;i++)h+=(.03-h/50)/A*dt;const r=rows('C09-02',A);assert.ok(Math.abs(n(r['Level after 100 s'])-h)<.006);assert.equal(n(r['Time constant τ']),50*A);assert.equal(r['Final level'],'1.5 m')}
});
test('control figures: loop, tank, thermostat and spring agree with direct steps',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 // Walk round the loop with a small step until nothing changes.
 for(const [r,c,p,d,h] of [[10,4,2,0,1],[60,5,.4,-3,.5],[1,20,1,2,1]]){let y=0;for(let i=0;i<20000;i++)y+=.005*(p*(c*(r-h*y)+d)-y);const q=circuitPlan({r,c,p,d,h});near(q.y,y,1e-7);near(q.e,r-h*y,1e-6)}
 near(circuitPlan({r:10,c:.5,p:1.5,d:0,open:'1'}).y,7.5);
 {let h=.4;const dt=1e-3;for(let i=0;i<120/dt;i++)h+=(.03-h/50)/2*dt;near(tankPlan({A:2,q:.03,R:50,h0:.4}).at(120),h,1e-4)}
 {const p=onoffPlan({lo:19,hi:21,To:5,max:35,tau:60});let T=19,t=0;const dt=1e-3;while(T<21){T+=(35-T)/60*dt;t+=dt}near(p.up,t,1e-3);t=0;while(T>19){T+=(5-T)/60*dt;t+=dt}near(p.down,t,1e-3);near(p.duty,p.up/p.period)}
 {const p=springPlan({m:2,k:200,c:8,F:20}),P=p.path(3),s=p.z*p.w,w=Math.sqrt(p.w**2-s*s);for(const i of [40,133,400]){const t=3*i/400;near(P[i],.1*(1-Math.exp(-s*t)*(Math.cos(w*t)+s/w*Math.sin(w*t))),1e-6)}}
});
test('Moving pole, weak process and damper match small steps in time',()=>{
 const n=x=>Number(x.replace('−','-').split(' ')[0]);
 {let y=1;for(let i=0;i<1e5;i++)y+=1*y*1e-5;assert.ok(Math.abs(n(rows('C09-03',1)['After 1 s'])-y)<.006)}assert.equal(rows('C09-03',-4)['Time constant'],'0.25 s');
 for(const L of [1,7,30]){const run=G=>{let y=0;for(let i=0;i<20000;i++)y+=.001*(G*(100-y)-y);return y},r=rows('C09-04',L);assert.ok(Math.abs(n(r['Output, new process'])-run(L))<.06);assert.ok(Math.abs(n(r['Output, half as strong'])-run(L/2))<.06)}
 for(const d of [.1,.5,1,1.6]){let x=0,v=0,top=0,last=0;const h=1e-4;for(let i=0;i<4e5;i++){v+=h*(4*(1-x)-4*d*v);x+=h*v;top=Math.max(top,x);if(Math.abs(x-1)>.02)last=i*h}const r=rows('C09-05',d);assert.ok(Math.abs(n(r['Overshoot'])-100*(top-1)*(top>1))<.6);assert.ok(Math.abs(n(r['Stays within 2% after'])-last)<.07,`${d} ${last}`)}
});
test('response figures: poles, second-order steps and block diagrams agree with direct steps',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 // (s + 1)² + 4 times s + 3, final value 1: three first-order equations with small steps.
 {const q=planePlan({p:'-1 2 / -3'}),k=15;let a=0,b=0,c=0;const h=1e-5;for(let i=0;i<1.5/h;i++){const d=k-(5*c+11*b+15*a);a+=h*b;b+=h*c;c+=h*d}near(q.y(1.5),a,1e-4);near(q.y(40),1,1e-6);assert.ok(q.calm)}
 {const q=planePlan({p:'-1 / -1'});near(q.y(2),1-3*Math.exp(-2),1e-3)}
 {const q=planePlan({p:'-2',z:'1'});near(q.y(0),-2,1e-9);near(q.y(30),1,1e-9);assert.ok(!planePlan({p:'0.3 3'}).calm)}
 for(const [wn,d] of [[10,.2],[2,.7],[4,1.5],[3,1]]){const p=secondPlan({wn,d,K:3});let x=0,v=0,top=0;const h=1e-5;for(let i=0;i<p.T/h;i++){v+=h*(wn*wn*(3-x)-2*d*wn*v);x+=h*v;top=Math.max(top,x)}near(p.y(p.T),x,1e-3);if(d<1){near(3*(1+p.over),top,1e-3);near(p.y(p.peak),top,1e-3)}}
 {const p=reducePlan({kind:'inner',a:2,b:10,c:3,h:.4,k:1});let y=0,z=0;for(let i=0;i<40000;i++){z+=.001*(10*(2*(1-y)-.4*z)-z);y+=.0005*(3*z-y)}near(p.all,y,1e-4);near(p.inner,2)}
 {let y=0;for(let i=0;i<40000;i++)y+=.001*(2*(4*(1-y)+.5)-y);near(reducePlan({kind:'feed',c:4,b:2,f:.5}).all,y,1e-6)}near(reducePlan({kind:'par',a:3,b:5}).all,8);
});
test('Growing gain, shaken lag and I part match other ways to calculate them',()=>{
 const n=x=>Number(x.replace('−','-').replace('°','').split(' ')[0]);
 assert.equal(rows('C09-06',12)['Reserve'],'4 times');assert.equal(rows('C09-06',52)['Reserve'],'none');
 for(const w of [.3,1,4]){let y=0,top=0,late=0;const h=1e-4;for(let i=0;i<60/w/h;i++){const t=i*h;y+=h*(Math.sin(w*t)-y);if(t>50/w&&y>top){top=y;late=t}}const r=rows('C09-07',w);assert.ok(Math.abs(n(r['Size'])-top)<.006);const f=((late*w*180/Math.PI-90)%360+360)%360;assert.ok(Math.abs(n(r['Phase'])+f)<1.5,`${w} ${f}`)}
 for(const g of [0,.5,1.5]){let a=0,y=0,s=0,top=0;const h=1e-3;for(let i=0;i<200000;i++){const e=1-y;s+=h*e;a+=h*(2*e+g*s-a)/5;y+=h*(a-y);top=Math.max(top,y)}const r=rows('C09-08',g);assert.ok(Math.abs(n(r['Error at rest'])-(1-y))<.006);if(g)assert.ok(Math.abs(n(r['Overshoot'])-100*Math.max(0,top-1))<.7)}
});
test('stability figures: gain limits, margins and PID loops agree with other ways to calculate them',()=>{
 const near=(a,b,t=1e-3)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 // Routh: s³ + (a + b)s² + ab·s + K reaches the edge at K = ab(a + b).
 for(const [a,b] of [[2,4],[1,7],[3,3]]){const q=locusPlan({p:`0 / -${a} / -${b}`,kmax:4*a*b*(a+b)/3});near(q.edge,a*b*(a+b));assert.ok(q.calm(.9*q.edge)&&!q.calm(1.1*q.edge))}
 {const q=locusPlan({p:'1 / -4',kmax:20});near(q.edge,4);assert.ok(q.start&&q.calm(6))}
 for(const r of rootsOf([1,6,11,6]))near((r[0]+1)*(r[0]+2)*(r[0]+3),0,1e-6);near(rootsOf([1,2,5])[0][0],-1,1e-9);
 {const p=freqPlan({k:4,t:'1 / 1 / 1'});near(p.wp,Math.sqrt(3));near(p.gm,2);near(p.mag(p.wc),1);near(p.pm,180-3*Math.atan(Math.sqrt(4**(2/3)-1))*180/Math.PI)}
 {const p=freqPlan({k:5,int:1,D:.1});near(p.wc,5);near(p.pm,90-.5*180/Math.PI);near(p.wp,5*Math.PI);near(p.gm,Math.PI)}
 {const p=freqPlan({k:1,wn:5,d:.1});near(p.mag(5),5);near(p.phase(5),-90);assert.ok(p.phase(500)<-179)}
 near(pidPlan({K:2,T1:5,T2:1,kp:2,tmax:60}).end,.8);near(pidPlan({K:1,T1:5,T2:1,kp:2,ti:5,tmax:120}).end,1);
 // Pole and zero cancel for ti = T1: y = 1 − e^(−kp·K·t/T1).
 {const p=pidPlan({K:1,T1:5,kp:4,ti:5,tmax:10});near(p.Y[150],1-Math.exp(-4),.004)}
 {const o={K:1,T1:10,kp:10,ti:3,umax:1.5,umin:0,tmax:40},a=pidPlan(o),b=pidPlan({...o,aw:1});assert.ok(a.over>.2&&b.over<.05&&Math.max(...a.U)<=1.5)}
 near(pidPlan({K:1,T1:0,kp:2,D:.1,tmax:20}).end,1);
});
test('spiral of the state and slow computer match other ways to calculate them',()=>{
 const n=x=>Number(x.replace('−','-').split(' ')[0]);
 for(const d of [0,.6,3]){let x=1,v=0;const h=1e-4;for(let i=0;i<150000;i++){v+=h*(-x-d*v);x+=h*v}assert.ok(Math.abs(n(rows('C09-09',d)['Distance from rest after 15 s'])-Math.hypot(x,v))<.006)}
 for(const h of [.2,.5,.8,1.2]){const e=1-n(rows('C09-10',h)['Error after each step, times']);assert.ok(Math.abs(e-2*h)<.051)}
});
test('state figures: poles, reach, steps and plans agree with other ways to calculate them',()=>{
 const near=(a,b,t=1e-3)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 {const p=statePlan({A:'0 1 / -4 -2',tmax:3});near(p.poles[0][0],-1);near(p.poles[0][1],Math.sqrt(3));const w=Math.sqrt(3);near(p.end[0],Math.exp(-3)*(Math.cos(3*w)+Math.sin(3*w)/w),1e-3)}
 {const p=statePlan({A:'-1 0 / 0 -3',x0:'2 2',B:'1 0',u:1,tmax:2});near(p.end[0],1+Math.exp(-2));near(p.end[1],2*Math.exp(-6))}
 near(reachPlan({A:'0 1 / -2 -3',B:'0 1'}).det,-1);near(reachPlan({A:'0 1 / 0 2',B:'1 2'}).det,0);
 {const p=stepPlan({a:1,b:.5,K:3,r:10,steps:3});assert.deepEqual(p.X,[0,15,7.5,11.25]);near(p.f,-.5)}near(stepPlan({a:.5,b:1,u:3,x0:20,steps:30}).X[30],6);
 // A plan of the cart against plain search over all pushes from a grid, and the limits over the whole way.
 {const p=planCart({N:3,r:2,umax:1,rho:.5,steps:12});let best=[1e9];const G=Array.from({length:41},(_,i)=>-1+i/20);for(const a of G)for(const b of G){const x2=a,x3=2*a+b,c=4+(x2-2)**2+(x3-2)**2+.5*(a*a+b*b);if(c<best[0])best=[c,a,b]}near(p.plans[0].u[0],best[1],.03);near(p.plans[0].u[1],best[2],.03);assert.ok(p.U.every(u=>Math.abs(u)<=1+1e-9))}
 assert.ok(planCart({N:2,r:40,rho:5}).over>.4&&planCart({N:12,r:40,rho:5}).over<.06);
});
test('more terms, rare cracks and hot crowd match other ways to calculate them',()=>{
 const n=x=>Number(x.replace('−','-').split(/[ %]/)[0]);
 for(const m of [1,5,9,13]){let t=3,s=3;for(let k=3;k<=m;k+=2){t*=-9/(k*(k-1));s+=t}assert.ok(Math.abs(n(rows('M03-10',m)['Polynomial at x = 3'])-s)<.0006)}
 for(const f of [0,5,20]){const share=.009/(.009+.99*f/100);assert.ok(Math.abs(n(rows('F00-05',f)['Share of real alarms'])-100*share)<.06)}
 for(const T of [100,300,1200])assert.ok(Math.abs(n(rows('P02-07',T)['Typical speed'])-Math.sqrt(3*1.380649e-23*T/(28/6.02214e26)))<1);
});
test('Taylor, particle and group figures agree with other ways to calculate them',()=>{
 const near=(a,b,t=1e-3)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 for(const [of,x] of [['sin',1.2],['cos',1.2],['exp',1.2],['ln',.4],['root',.4],['inv',.4],['atan',.4]]){const p=taylorPlan({of,n:16,at:x});near(p.near,p.true,2e-5);const q=taylorPlan({of,n:2,at:1e-3});near(q.miss,0,1e-8)}
 {const p=gasPlan({T:500,M:40});let s=0,v1=0,v2=0;const h=1;for(let v=.5;v<5000;v+=h){const w=p.share(v)*h;s+=w;v1+=w*v;v2+=w*v*v}near(s,1);near(v1,p.mean);near(Math.sqrt(v2),p.rms)}
 {const p=groupPlan({g1:'81 87 / 234 270',g2:'192 263 / 55 80'});near(p.all[0],273/350);near(p.all[1],289/350);assert.ok(p.all[0]<p.all[1]&&p.parts.every(v=>v[0]>v[1]))}
 assert.deepEqual(causeLinks('both',true),['zy','xy']);
});
test('drawer, last corner and straight circle match other ways to calculate them',()=>{
 const n=x=>Number(x.replace('−','-').split(/[ %]/)[0]);
 for(const s of [0,50,100])assert.ok(Math.abs(n(rows('R10-01',s)['Share with an effect that a reader sees'])-3000/(30+.7*s))<.6);
 for(const y of [8,26,50]){const r=rows('R10-02',y);assert.equal(n(r['Effect of speed, hot'])-n(r['Effect of speed, cold']),y-26);assert.equal(n(r['Interaction (half the difference)']),(y-26)/2)}
 let s=Math.SQRT2;for(let k=2;k<=7;k++){const sides=2**k;assert.ok(Math.abs(n(rows('R10-03',k)['Length / diameter'])-sides*s/2)<1e-5);s=Math.sqrt(2-Math.sqrt(4-s*s))}
});
test('research figures: sieve, factors, budget, digits and grids agree with other ways to calculate them',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 assert.deepEqual(sievePlan({v:'100 / 40 / 10'}).drop,[60,30]);
 {const p=factorPlan({y:'20 / 30 / 24 / 50'}),at=(a,b)=>p.mean+a*p.A/2+b*p.B/2+a*b*p.AB/2;near(at(-1,-1),20);near(at(1,-1),30);near(at(-1,1),24);near(at(1,1),50)}
 {const p=budgetPlan({v:'3 / 4 / 12'});near(p.total,13);near(p.share.reduce((a,b)=>a+b),1)}
 for(const x of [.1,.3,.625]){const p=bitsPlan({x,n:20});assert.equal(p.D.join(''),x.toString(2).slice(2,22).padEnd(20,'0'))}
 {const h=x=>7+.3*x**1.6,p=gridsPlan({f:[1,2,4].map(h).join(' / ')});near(p.p,1.6,1e-6);near(p.f0,7,1e-6)}
 {const p=gridsPlan({f:'0.97050 / 0.96854 / 0.96178'});near(p.p,1.78618,1e-4);near(p.f0,.9713003,1e-5)}
});
test('root hunt, cooling steps and warm nodes match other ways to calculate them',()=>{
 const n=x=>Number(x.replace('−','-').split(/[ %]/)[0]);
 for(const s of [120,250,400]){let x=s/100;for(let i=0;i<2;i++)x=(2*x**3+2)/(3*x*x-2);assert.ok(Math.abs(n(rows('R10-04',s)['After 2 steps'])-x)<6e-5)}
 for(const s of [5,20,50]){const r=rows('R10-05',s);assert.ok(Math.abs(20+70*n(r['Factor per step'])-n(r['After the first step']))<.4)}
 for(const s of [10,50]){const r=rows('R10-06',s);assert.ok(n(r['Hottest inner node'])<100&&n(r['Coldest node'])>=0)}
 assert.ok(n(rows('R10-06',70)['Coldest node'])<-1);
});
test('solver figures: roots, rounds, steps, rod and grid point agree with other ways to calculate them',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 near(rootsPlan({f:'x*x-2',x0:2,n:5}).last,Math.SQRT2);near(rootsPlan({f:'x*x-2',way:'secant',lo:1,hi:2,n:8}).last,Math.SQRT2);
 {const p=rootsPlan({f:'x*x-2',way:'halve',lo:1,hi:2,n:12});near(p.last,Math.SQRT2,1e-3);for(const s of p.S)assert.ok(s.p2<=Math.SQRT2&&s.q2>=Math.SQRT2)}
 for(const way of ['seidel','jacobi']){const p=zigzagPlan({m:'4 1 9 / 1 3 5',way,n:40});near(p.P.at(-1)[0],2);near(p.P.at(-1)[1],1);near(4*p.sol[0]+p.sol[1],9)}
 const end=(way,n)=>marchPlan({g:'0-y',y0:1,h:1/n,n,way}).P.at(-1)[1],err=(way,n)=>end(way,n)-Math.exp(-1);
 for(const [way,p] of [['euler',1],['back',1],['heun',2],['rk4',4]])near(Math.log2(err(way,20)/err(way,40)),p,.08);
 near(end('euler',10),.9**10);near(end('back',10),1.1**-10,1e-6);
 {const p=rodPlan({v:'0 / 1 / 0',r:.2,n:5});near(p.V.at(-1)[1],.6**5)}{const p=rodPlan({v:'0 / 1 / 0',r:.2,n:5,way:'back'});near(p.V.at(-1)[1],1.4**-5)}
 {const p=rodPlan({v:'100 / 0 / 0 / 0 / 0',r:5,n:200,way:'back'});near(p.V.at(-1)[2],50,1e-6)}
 near(stencilPlan({v:'100 / 20 / 40 / 60',add:5}).mid,60);
});
test('front, knob, flexible curve and cut axis match other ways to calculate them',()=>{
 const n=x=>Number(x.replace('−','-').split(/[ %]/)[0]);
 assert.equal(rows('R10-07',100)['Highest value'],'1');assert.equal(rows('R10-07',100)['Cells in the blur'],'0');assert.ok(n(rows('R10-07',50)['Way of the front'])===10);
 {const P=[[1,8.3],[2,6.6],[4,4.6],[6,2.9],[8,2.1]];for(const s of [10,20,40])assert.ok(Math.abs(P.reduce((a,[x,y])=>a+(y-10*Math.E**(-s*x/100))**2,0)-n(rows('R10-08',s)['Sum of squares']))<.006)}
 assert.ok(n(rows('R10-09',6)['Error on used points'])<.005&&n(rows('R10-09',6)['Error on hidden points'])>1);
 assert.equal(n(rows('R10-10',950)['The new bar looks']),3);assert.equal(rows('R10-10',0)['Real ratio'],'1.02');
});
test('model figures: cells keep the total, the front keeps its amount, fits agree with formulas',()=>{
 const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
 {const p=boxesPlan({q:'100 / 80 / 70 / 50',s:'5'});near(p.total,100-50+15);near(p.net[1],15)}
 for(const way of ['up','high']){const p=frontPlan({C:.4,n:10,way});near(p.U.at(-1).reduce((a,b)=>a+b,0),6+.4*10,1e-6)}
 {const p=frontPlan({C:.5,n:3});near(p.U[3][6],1-.5**3);near(p.U[3][8],.5**3)}
 {const p=frontPlan({C:.5,n:20,way:'high'});assert.ok(p.most<=1+1e-9&&p.least>=-1e-9&&p.width<frontPlan({C:.5,n:20}).width)}
 near(tunePlan({d:'1 3 / 2 11',f:'p*x',pmin:0,pmax:10}).best,5,1e-6);
 {const p=wigglePlan({d:'0 1 / 1 3 / 2 4',m:1});near(p.F(0),2.6667-1.5,1e-4);near(p.F(2)-p.F(0),3,1e-9)}
 {const d='0 0 / 1 0 / 2 6';near(wigglePlan({d,m:1,l:2}).w[1],6/(2+2));near(wigglePlan({d,m:2}).train,0,1e-9)}
 near(cutPlan({v:'96 / 98',from:95}).seen,3);near(rangesPlan({m:'10 / 12',u:'0.6 / 0.8'}).z,2);
});
