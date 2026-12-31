// Figures to play with for losses in pipes: Moody chart, standpipes, fittings, widening, parallel and series pipes, pump and pipe, cost, two tanks, nozzle, hill, two pumps, control and a loop.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),G=9.81,lg=Math.log10;
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
// Darcy friction factor: 64/Re, or Colebrook
export const darcy=(Re,e)=>{if(Re<2300)return 64/Re;let f=.02;for(let i=0;i<40;i++)f=(-2*lg(e/3.7+2.51/(Re*Math.sqrt(f))))**-2;return f};
const root=(F,a,b)=>{for(let i=0;i<60;i++){const m=(a+b)/2;F(m)>0?b=m:a=m}return a};

const ROUGH=[0,.0001,.001,.01,.04];
const moodyLab={
 title:'The Moody chart',hint:'Drag the point along the curve. Then choose the wall.',height:()=>390,start:{re:3,k:1},demo:u=>({re:snap(mix(2.9,7.5,wave(u)),.05),k:2}),
 facts({re,k}){const R=10**re,f=darcy(R,ROUGH[k]);return {R,f,two:4*darcy(2*R,ROUGH[k])/f,full:k&&R>=2300?f/darcy(1e12,ROUGH[k]):9}},
 draw(s,W){const f=this.facts(s),g=axes(W,236,196,2.8,8,.004,.09,[],[],'Re','f');let o=g.svg;for(const q of [.02,.04,.06,.08])o+=text(g.X(2.8)-6,g.Y(q)+4,num(q,2),'end',MUTED);for(const q of [3,4,5,6,7])o+=line(g.X(q),g.Y(.004),g.X(q),g.Y(.09),MUTED,.5)+text(g.X(q),254,'10'+'³⁴⁵⁶⁷'[q-3],'middle',MUTED);o+=free(rect(g.X(lg(2300)),g.Y(.09),g.X(lg(4000))-g.X(lg(2300)),g.Y(.004)-g.Y(.09),MUTED,.25))+pathOf(range(2.86,lg(2300),20).map(q=>[g.X(q),g.Y(64/10**q)]),s.re<lg(2300)?BLUE:INK,3);ROUGH.forEach((e,i)=>o+=pathOf(range(lg(4000),8,50).map(q=>[g.X(q),g.Y(darcy(10**q,e))]),i===s.k?WARM:MUTED,i===s.k?3:1.3));return o+dot(g.X(s.re),g.Y(f.f),WARM)+text(20,300,`f = ${num(f.f,4)}`,'start',WARM)+text(W-14,300,`twice the speed: ${num(f.two,1)} × the loss`,'end')+rail(0,4,W).draw(362,'Bumps, against the diameter',s.k?`${num(100*ROUGH[s.k],2)}%`:'smooth','','')},
 grips(s,W){const g=axes(W,236,196,2.8,8,.004,.09,[],[],'','');return [grip('re',g.X(s.re),g.Y(this.facts(s).f),'Reynolds number',num(10**s.re,0)),grip('k',rail(0,4,W).at(s.k),362,'Wall',s.k?`${num(100*ROUGH[s.k],2)}%`:'smooth')]},
 move(s,id,x,y,W){const g=axes(W,236,196,2.8,8,.004,.09,[],[],'','');return id==='re'?{...s,re:clamp(snap(2.8+(x-g.X(2.8))/(g.X(8)-g.X(2.8))*5.2,.05),2.9,7.9)}:{...s,k:clamp(Math.round(rail(0,4,W).of(x)),0,4)}},
 says(s){const f=this.facts(s);return f.R<2300?'Laminar: f = 64/Re. The bumps do not matter, as the layers glide over them.':f.R<4000?'In this grey zone, no one can promise a value. Avoid it in a design.':f.full<1.03?'The curve is flat now. Only the bumps count, and the loss grows with the square of the speed.':'The bumps are still partly hidden in the thin viscous layer. So f depends on both, Re and the wall.'},
 goals:[{text:'Find a turbulent flow in which only the bumps count.',done(s){return moodyLab.facts(s).full<1.03}},{text:'Find f = 0.03 in a pipe with bumps.',done(s){const f=moodyLab.facts(s);return s.k>0&&f.R>4000&&Math.abs(f.f-.03)<.001}}],
};

const dropLab={
 title:'The pressure falls along the pipe',hint:'Change the speed and the diameter.',height:()=>370,start:{v:1.5,d:100},demo:u=>({v:snap(mix(.5,3,wave(u)),.1),d:100}),
 // 100 m, f = 0.02
 facts:({v,d})=>({hv:v*v/2/G,h:.02*100/(d/1000)*v*v/2/G,q:v*Math.PI/4*d*d/1000}),
 draw(s,W){const f=this.facts(s),x0=20,L=W-40,y=172,R=6+s.d*.06,k=130/16,top=26,H=q=>top+(q*f.h)*k;let o=free(rect(x0,y-R,L,2*R,BLUE,.35))+line(x0,y-R,x0+L,y-R,INK,3)+line(x0,y+R,x0+L,y+R,INK,3);for(const q of [.06,.28,.5,.72,.94]){const h=clamp(H(q),top,y-R);o+=line(x0+q*L-5,top-8,x0+q*L-5,y-R,INK,1.5)+line(x0+q*L+5,top-8,x0+q*L+5,y-R,INK,1.5)+(h<y-R?free(rect(x0+q*L-4,h,8,y-R-h,BLUE,.55)):'')}const e=Math.min(1,(y-R-top)/k/f.h);o+=line(x0,top,x0+L*e,H(e),WARM,2,dash)+arrow(x0+4,y,x0+4+18+s.v*14,y,INK,3);return o+bar(W,222,'Head lost on 100 m',Math.min(1,f.h/16),WARM,num(f.h,2)+' m')+text(20,266,`flow ${num(f.q,1)} l/s`,'start',BLUE)+rail(0,3,W).draw(306,'Speed',num(s.v,1)+' m/s','','')+rail(50,200,W).draw(352,'Diameter',num(s.d,0)+' mm','','')},
 grips(s,W){return [grip('v',rail(0,3,W).at(s.v),306,'Speed',num(s.v,1)+' m/s'),grip('d',rail(50,200,W).at(s.d),352,'Diameter',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(0,3,W).of(x),.1),.1,3)}:{...s,d:clamp(snap(rail(50,200,W).of(x),5),50,200)}},
 says(s){const f=this.facts(s);return `The water stands lower in each next tube. The pressure falls evenly, ${num(f.h/100*1000,0)} mm of head on each metre. ${f.h>14?'At the end of this pipe, almost nothing is left.':'Twice the speed makes the line 4 times as steep.'} The water does not get slower: the pipe pays with pressure, not with speed.`},
 goals:[{text:'Lose exactly 8 m, or as near as you can.',done(s){return Math.abs(dropLab.facts(s).h-8)<.35}},{text:'Carry 20 l/s and lose less than 1 m.',done(s){const f=dropLab.facts(s);return f.q>=20&&f.h<1}}],
};

const PARTS=[['round inlet',.03],['gate valve, open',.2],['90° bend',.3],['sharp inlet',.5],['outlet into a tank',1],['globe valve, open',10]];
const partsLab={
 title:'Small parts, large losses?',hint:'Choose a part. Then change the length of the pipe.',height:()=>370,start:{k:2,L:20},demo:u=>({k:Math.round(mix(0,5,wave(u))),L:20}),
 // d = 50 mm, f = 0.02, V = 2 m/s
 facts:({k,L})=>{const v=4/2/G,p=.02*L/.05*v,h=PARTS[k][1]*v;return {v,p,h,m:PARTS[k][1]*.05/.02,s:h/(h+p)}},
 draw(s,W){const f=this.facts(s),cx=W/2,y=84;let o='';const P=(x0,x1,a,b)=>free(area([[x0,y-a],[x1,y-b],[x1,y+b],[x0,y+a]],BLUE,.22))+line(x0,y-a,x1,y-b,INK,4)+line(x0,y+a,x1,y+b,INK,4),curl=(x,Y,r,z=1)=>pathOf(range(0,1,26).map(q=>{const t=z*q*10,R=r*(1-q*.85);return [x+R*Math.cos(t),Y+R*Math.sin(t)]}),WARM,1.7),T=(x0,x1)=>free(rect(x0,24,x1-x0,120,BLUE,.22));
  if(s.k===0||s.k===3){o+=T(20,cx-30)+line(cx-30,24,cx-30,y-(s.k?20:34),INK,4)+line(cx-30,y+(s.k?20:34),cx-30,144,INK,4)+P(cx-30+(s.k?0:14),W-20,20,20);if(!s.k)o+=pathOf(range(0,1,12).map(q=>[cx-30+14*Math.sin(q*1.571),y-20-14*Math.cos(q*1.571)]),INK,4)+pathOf(range(0,1,12).map(q=>[cx-30+14*Math.sin(q*1.571),y+20+14*Math.cos(q*1.571)]),INK,4);else o+=curl(cx-12,y-13,6)+curl(cx-12,y+13,6,-1)}
  else if(s.k===4)o+=P(20,cx,20,20)+T(cx,W-20)+line(cx,24,cx,y-20,INK,4)+line(cx,y+20,cx,144,INK,4)+curl(cx+34,y-32,18)+curl(cx+34,y+32,18,-1)+curl(cx+88,y,14);
  else if(s.k===2){o+=free(rect(20,y-34,cx-20,40,BLUE,.22))+free(rect(cx-20,y-34,40,94,BLUE,.22))+line(20,y-34,cx+20,y-34,INK,4)+line(cx+20,y-34,cx+20,y+60,INK,4)+line(20,y+6,cx-20,y+6,INK,4)+line(cx-20,y+6,cx-20,y+60,INK,4)+curl(cx-11,y+20,7)}
  else o+=P(20,W-20,20,20)+(s.k===1?line(cx,y-52,cx,y-18,INK,7)+curl(cx+16,y-13,5):line(cx-30,y+20,cx-8,y+2,INK,5)+line(cx+30,y-20,cx+8,y-2,INK,5)+line(cx,y-52,cx,y-10,INK,4)+rect(cx-14,y-10,28,8,INK)+curl(cx+30,y+7,9)+curl(cx+56,y-4,11,-1));
  return o+bar(W,186,'Loss in the pipe',f.p/5,BLUE,num(f.p,2)+' m')+bar(W,232,'Loss in the part',f.h/5,WARM,num(f.h,2)+' m')+rail(0,5,W).draw(300,`K = ${num(PARTS[s.k][1],2)}`,PARTS[s.k][0],'','')+rail(1,60,W).draw(352,'Length of the pipe',num(s.L,0)+' m','','')},
 grips(s,W){return [grip('k',rail(0,5,W).at(s.k),300,'Part',PARTS[s.k][0]),grip('L',rail(1,60,W).at(s.L),352,'Length',num(s.L,0)+' m')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(0,5,W).of(x)),0,5)}:{...s,L:clamp(snap(rail(1,60,W).of(x),1),1,60)}},
 says(s){const f=this.facts(s);return `This part costs as much as ${num(f.m,f.m<1?2:1)} m of the pipe, ${num(100*f.s,0)}% of all loss here. ${s.k===4?'The jet stirs the tank, and all of its energy of motion is lost. So K is exactly 1.':s.k===5?'The water must turn twice and squeeze through. Choose this valve only to control the flow.':'The loss comes from the whirls behind the part, not from its wall.'}`},
 goals:[{text:'Let the part cost more than the whole pipe.',done(s){return partsLab.facts(s).s>.5}},{text:'Find the part that costs as much as 2.5 m of pipe.',done:s=>s.k===4}],
};

const wideLab={
 title:'A step or a slow opening?',hint:'Drag the width behind the step. Then stretch the step into a cone.',height:()=>370,start:{D:2,a:90},demo:u=>({D:2,a:snap(mix(90,4,wave(u)),2)}),
 // half angle a; Vin = 6 m/s; loss (1-1/D²)² times c(a) with Gibson's rule: 2.6 sin(a) up to 22.5°
 facts:({D,a})=>{const w=(1-1/D**2)**2,c=a>=22.5?1:2.6*Math.sin(a/57.2958)+.02*(1-D**-4)/(8*Math.sin(a/57.2958))/Math.max(w,1e-3),hv=36/2/G;return {K:w*Math.min(1,c),h:w*Math.min(1,c)*hv,gain:(1-D**-4)*hv-w*Math.min(1,c)*hv,best:(1-D**-4)*hv,part:Math.min(1,c)}},
 draw(s,W){const f=this.facts(s),y=88,r=22,R=r*s.D,x0=20,xs=W*.3,dx=s.a>=90?0:Math.min((R-r)/Math.tan(s.a/57.2958),W*.5),r2=s.a>=90?R:Math.min(R,r+dx*Math.tan(s.a/57.2958)),X=xs+dx;let o=free(area([[x0,y-r],[xs,y-r],[X,y-r2],[W-20,y-r2],[W-20,y+r2],[X,y+r2],[xs,y+r],[x0,y+r]],BLUE,.2));for(const g of [-1,1])o+=pathOf([[x0,y+g*r],[xs,y+g*r],[X,y+g*r2],[W-20,y+g*r2]],INK,4);if(s.a>12&&R>r+6)for(const g of [-1,1])for(let i=0;i<3;i++){const q=(R-r)*.4*(1-i*.18),cx=xs+dx*.5+14+i*(q*2+4),t=range(0,1,26).map(p=>{const w=g*p*10,z=q*(1-p*.85);return [cx+z*Math.cos(w),y+g*(r+(R-r)*.55)+z*Math.sin(w)]});if(cx+q<W-20)o+=pathOf(t,WARM,1.6)}o+=arrow(x0+4,y,x0+58,y,INK,3)+arrow(W-74,y,W-74+54/s.D**2+8,y,INK,3);return o+bar(W,190,'Pressure won back',f.gain/f.best,BLUE,`${num(f.gain,2)} m of ${num(f.best,2)}`)+bar(W,236,'Head lost',f.h/1.835,WARM,num(f.h,2)+' m')+rail(1,3,W).draw(300,'Width behind the step',`${num(s.D,1)} ×`,'','')+rail(2,90,W).draw(352,'Slope of the wall',s.a>=90?'a step':num(s.a,0)+'°','','')},
 grips(s,W){return [grip('D',rail(1,3,W).at(s.D),300,'Width',`${num(s.D,1)} ×`),grip('a',rail(2,90,W).at(s.a),352,'Slope',num(s.a,0)+'°')]},
 move(s,id,x,y,W){return id==='D'?{...s,D:clamp(snap(rail(1,3,W).of(x),.1),1.1,3)}:{...s,a:clamp(snap(rail(2,90,W).of(x),1),2,90)}},
 says(s){const f=this.facts(s);return s.a>=23?`The fast water can not follow the wall. It shoots into the slow water, and the whirls take ${num(f.h,2)} m. The formula (V₁ − V₂)²/2g gives just this.`:s.a>8?'The cone helps, but the flow still leaves the wall in places.':'With a slope of a few degrees, the flow stays at the wall, and most of the motion turns into pressure. But the cone gets long, and its wall rubs.'},
 goals:[{text:'Win back at least 85% of the possible pressure behind a width of 2.',done(s){const f=wideLab.facts(s);return Math.abs(s.D-2)<.01&&f.gain/f.best>=.85}},{text:'Lose half of the energy of motion, 0.92 m, at a step.',done(s){return s.a>=23&&Math.abs(wideLab.facts(s).h-.92)<.1}}],
};

const sideLab={
 title:'Two pipes side by side',hint:'Make the lower pipe wider. Then make it longer.',height:()=>380,start:{d:100,L:1},demo:u=>({d:snap(mix(60,200,wave(u)),5),L:1}),
 facts:({d,L})=>{const r=Math.sqrt((d/100)**5/L),v=Math.sqrt(d/100/L);return {r,v,b:r/(1+r),h:1/(1+r)**2}},
 draw(s,W){const f=this.facts(s),x0=20,x1=W-20,a=58,b=W-58,y1=52,y2=136,w1=11,w2=11*s.d/100,k=(b-a);const wob=q=>s.L>1?Math.sin(q*Math.PI*2*2)*Math.min(15,(s.L-1)*7):0;const tube=(p,w)=>pathOf(p,INK,w+5)+pathOf(p,'#dfe4ee',w);const P1=[[x0,94],[a-14,94],[a,y1],[b,y1],[b+14,94],[x1,94]],P2=[[a-14,94],[a,y2],...range(0,1,60).map(q=>[a+k*q,y2+wob(q)]),[b,y2],[b+14,94]];let o=tube(P1,w1)+tube(P2,w2)+pathOf([[x0,94],[a-14,94]],'#dfe4ee',w1);o+=arrow(W/2-24,y1,W/2-24+14+34*(1-f.b),y1,BLUE,3)+arrow(W/2-24,y2+wob(.5),W/2-24+14+34*f.b,y2+wob(.5),WARM,3);return o+bar(W,206,'Flow in the upper pipe',1-f.b,BLUE,num(100*(1-f.b),0)+'%')+bar(W,252,'Flow in the lower pipe',f.b,WARM,num(100*f.b,0)+'%')+rail(50,200,W).draw(316,'Lower diameter (upper: 100 mm)',num(s.d,0)+' mm','','')+rail(1,4,W).draw(364,'Length of the lower pipe',`${num(s.L,1)} ×`,'','')},
 grips(s,W){return [grip('d',rail(50,200,W).at(s.d),316,'Diameter',num(s.d,0)+' mm'),grip('L',rail(1,4,W).at(s.L),364,'Length',`${num(s.L,1)} ×`)]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(50,200,W).of(x),5),50,200)}:{...s,L:clamp(snap(rail(1,4,W).of(x),.1),1,4)}},
 says(s){const f=this.facts(s);return `Both pipes join the same two points, so both lose the same head. The flow adjusts until this is true. The lower pipe carries ${num(f.r,2)} times as much, as Q goes with √(d⁵/L). Together, they need only ${num(100*f.h,0)}% of the head that the upper pipe alone would need for this flow.`},
 goals:[{text:'Let a longer lower pipe carry just half of the water.',done(s){return s.L>1.05&&Math.abs(sideLab.facts(s).b-.5)<.02}},{text:'Send 80% through the lower pipe.',done(s){return Math.abs(sideLab.facts(s).b-.8)<.02}}],
};

const chainLab={
 title:'The narrowest part decides',hint:'Change the length and the width of the narrow part.',height:()=>370,start:{x:.3,d:60},demo:u=>({x:.3,d:snap(mix(100,45,wave(u)),1)}),
 facts:({x,d})=>{const a=x/(d/100)**5,b=1-x;return {h:a+b,s:a/(a+b)}},
 draw(s,W){const f=this.facts(s),x0=20,L=W-40,y=172,a=.35,R=18,r=R*s.d/100,X=q=>x0+L*q,b=Math.min(1,a+s.x);const P=[[X(0),R],[X(a),R],[X(a),r],[X(b),r],[X(b),R],[X(1),R]];let o=free(area([...P.map(p=>[p[0],y-p[1]]),...P.slice().reverse().map(p=>[p[0],y+p[1]])],BLUE,.25))+pathOf(P.map(p=>[p[0],y-p[1]]),INK,4)+pathOf(P.map(p=>[p[0],y+p[1]]),INK,4);const m=Math.max(4,f.h),H=q=>24+112*(q<a?q:q<b?a+(q-a)/(s.d/100)**5:a+(b-a)/(s.d/100)**5+q-b)/m;o+=pathOf([0,a,b,1].map(q=>[X(q),H(q)]),WARM,3)+line(X(0),24,X(1),24,MUTED,1,dash)+text(X(1),18,'head','end',WARM);return o+bar(W,224,'Loss, against the wide pipe alone',Math.min(1,f.h/m),WARM,`${num(f.h,1)} ×`)+text(20,268,`the narrow part takes ${num(100*f.s,0)}%`,'start')+rail(0,.6,W).draw(306,'Share of the length',num(100*s.x,0)+'%','','')+rail(40,100,W).draw(352,'Width of the narrow part',num(s.d,0)+'%','','')},
 grips(s,W){return [grip('x',rail(0,.6,W).at(s.x),306,'Length',num(100*s.x,0)+'%'),grip('d',rail(40,100,W).at(s.d),352,'Width',num(s.d,0)+'%')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(0,.6,W).of(x),.01),.01,.6)}:{...s,d:clamp(snap(rail(40,100,W).of(x),1),40,100)}},
 says(s){const f=this.facts(s);return `The same water flows through all parts, and the losses add up. The narrow part is ${num(100*s.x,0)}% of the length but takes ${num(100*f.s,0)}% of the loss. ${f.s>.8?'It makes no sense to widen the rest of the pipe now.':'The fifth power of the width makes each short, narrow piece important.'}`},
 goals:[{text:'Let 10% of the length take half of the loss.',done(s){return Math.abs(s.x-.1)<.006&&Math.abs(chainLab.facts(s).s-.5)<.03}},{text:'Double the total loss.',done(s){return Math.abs(chainLab.facts(s).h-2)<.1}}],
};

const meetLab={
 title:'Where pump and pipe agree',hint:'Close the valve. Then lift the upper tank.',height:()=>380,start:{k:0,z:10},demo:u=>({k:snap(mix(0,1,wave(u)),.05),z:10}),
 // pump 37 - 0.02 Q²; pipe z + r Q²; r = 0.01 + k²·0.2
 facts({k,z}){const r=.01+k*k*.2,q=Math.sqrt((37-z)/(.02+r)),h=z+r*q*q;return {r,q,h,p:9.81*q*h/1000,valve:(r-.01)*q*q,stat:z/h}},
 draw(s,W){const f=this.facts(s),g=axes(W,222,184,0,50,0,40,[10,20,30,40],[10,20,30],'flow in l/s','head in m');return g.svg+line(g.X(0),g.Y(s.z),g.X(48),g.Y(s.z),MUTED,1.2,dash)+pathOf(range(0,43,50).map(q=>[g.X(q),g.Y(37-.02*q*q)]),BLUE,3)+pathOf(range(0,50,100).map(q=>[g.X(q),g.Y(s.z+f.r*q*q)]).filter(p=>p[1]>=g.Y(40)),WARM,3)+line(g.X(f.q),g.Y(0),g.X(f.q),g.Y(f.h),INK,1.3,dash)+(f.valve>.3?line(g.X(f.q),g.Y(f.h),g.X(f.q),g.Y(f.h-f.valve),WARM,6):'')+dot(g.X(f.q),g.Y(f.h),INK,6)+text(20,286,`${num(f.q,1)} l/s at ${num(f.h,1)} m`,'start')+text(W-14,286,`water gets ${num(f.p,1)} kW`,'end',BLUE)+rail(0,1,W).draw(326,'Valve',s.k<.01?'open':`closed by ${num(100*s.k,0)}%`,'','')+rail(0,30,W).draw(366,'Height of the upper tank',num(s.z,0)+' m','','')},
 grips(s,W){return [grip('k',rail(0,1,W).at(s.k),326,'Valve',num(100*s.k,0)+'%'),grip('z',rail(0,30,W).at(s.z),366,'Height',num(s.z,0)+' m')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(snap(rail(0,1,W).of(x),.05),0,1)}:{...s,z:clamp(snap(rail(0,30,W).of(x),1),0,30)}},
 says(s){const f=this.facts(s);return `The pump gives less head when more flows. The pipe asks for more. Only at the crossing, both agree: ${num(f.q,1)} l/s. ${f.valve>3?`The valve now destroys ${num(f.valve,1)} m of head (thick line).`:f.stat>.75?'Most of the head only lifts the water. A wider pipe would hardly help here.':'If the pump gave more head than needed, the water would speed up until it fits.'}`},
 goals:[{text:'Halve the flow of the open pipe with the valve, at 10 m.',done(s){return s.z===10&&Math.abs(meetLab.facts(s).q-15)<.8}},{text:'Find the point 24 l/s with an open valve.',done(s){return s.k===0&&Math.abs(meetLab.facts(s).q-24)<.4}}],
};

const costLab={
 title:'What does a pipe really cost?',hint:'Drag the diameter. Then change the price of energy.',height:()=>370,start:{d:120,e:1},demo:u=>({d:snap(mix(100,280,wave(u)),2),e:1}),
 facts({d,e}){const p=20*d/100,c=60*e*(100/d)**5,b=100*(5*60*e/20)**(1/6);return {p,c,s:p+c,b,best:20*b/100+60*e*(100/b)**5}},
 draw(s,W){const f=this.facts(s),g=axes(W,226,184,90,290,0,120,[100,150,200,250],[40,80],'diameter in mm','cost per year'),R=range(90,290,80),C=d=>this.facts({d,e:s.e}),cv=(F,c,w)=>pathOf(R.map(d=>[g.X(d),g.Y(F(C(d)))]).filter(p=>p[1]>=g.Y(120)),c,w);return g.svg+cv(c=>c.p,MUTED,2)+cv(c=>c.c,BLUE,2)+cv(c=>c.s,WARM,3.4)+dot(g.X(s.d),g.Y(Math.min(120,f.s)),WARM,6)+line(g.X(s.d),g.Y(0),g.X(s.d),g.Y(Math.min(120,f.s)),MUTED,1,dash)+text(20,290,`pipe ${num(f.p,0)} + energy ${num(f.c,0)}`,'start')+text(W-14,290,`= ${num(f.s,0)}`,'end',WARM)+rail(.25,4,W).draw(346,'Price of the energy',`${num(s.e,2)} ×`,'','')},
 grips(s,W){const g=axes(W,226,184,90,290,0,120,[],[],'','');return [grip('d',g.X(s.d),g.Y(Math.min(120,this.facts(s).s)),'Diameter',num(s.d,0)+' mm'),grip('e',rail(.25,4,W).at(s.e),346,'Energy',`${num(s.e,2)} ×`)]},
 move(s,id,x,y,W){const g=axes(W,226,184,90,290,0,120,[],[],'','');return id==='d'?{...s,d:clamp(snap(90+(x-g.X(90))/(g.X(290)-g.X(90))*200,2),90,290)}:{...s,e:clamp(snap(rail(.25,4,W).of(x),.25),.25,4)}},
 says(s){const f=this.facts(s);return `${f.s<f.best*1.01?'Here is the lowest sum. Around it, the curve is flat, so take the next pipe that you can buy.':s.d<f.b?'Too narrow: the pump pays each hour, and this grows steeply.':'Too wide: you save little energy, but you pay for much steel.'} If energy gets 4 times as dear, the best diameter grows only by 26%, because of the fifth power.`},
 goals:[{text:'Find the lowest cost at the normal price.',done(s){const f=costLab.facts(s);return s.e===1&&f.s<f.best*1.003}},{text:'Find the best pipe for energy that costs 3 times as much.',done(s){const f=costLab.facts(s);return s.e===3&&f.s<f.best*1.004}}],
};

const guessLab={
 title:'Guess, correct, repeat',hint:'Drag your guess of the speed until both sides agree.',height:()=>380,start:{v:1,H:10},demo:u=>({v:snap(mix(.6,2.6,wave(u)),.02),H:10}),
 // 500 m, d = 100 mm, bumps 0.1 mm, K = 1.5
 need(v){return (darcy(v*.1/1e-6,.001)*5000+1.5)*v*v/2/G},
 facts({v,H}){const f=darcy(v*.1/1e-6,.001),h=this.need(v),V=root(x=>this.need(x)-H,.05,8);return {f,h,V,next:Math.sqrt(2*G*H/(f*5000+1.5)),q:v*Math.PI/4*10}},
 draw(s,W){const f=this.facts(s),k=96/20,y0=140,a=W*.27,b=W*.73,top=y0-s.H*k;let o=free(rect(20,top,a-20,150-top,BLUE,.3))+free(rect(b,y0,W-20-b,10,BLUE,.3))+line(20,top-8,20,150,INK,4)+line(a,top-8,a,150,INK,4)+line(18,150,a+2,150,INK,4)+line(b,y0-20,b,150,INK,4)+line(W-20,y0-20,W-20,150,INK,4)+line(b-2,150,W-18,150,INK,4)+line(a,145,b,145,INK,9)+line(a,145,b,145,'#a9bde6',4)+line(a,top,W-20,top,MUTED,1.2,dash);const m=(a+b)/2;o+=line(m,y0,m,Math.max(14,y0-f.h*k),Math.abs(f.h-s.H)<.25?BLUE:WARM,7)+text(m+10,Math.max(26,y0-f.h*k+12),`${num(f.h,1)} m`,'start',Math.abs(f.h-s.H)<.25?BLUE:WARM)+text(20,184,'guess','start',MUTED)+text(92,184,'f','start',MUTED)+text(W-14,184,'better guess','end',MUTED)+text(20,206,num(s.v,2)+' m/s','start')+text(92,206,num(f.f,4),'start')+text(W-14,206,num(f.next,2)+' m/s','end',WARM)+text(20,246,`flow ${num(f.q,1)} l/s`,'start',BLUE);return o+rail(.4,3,W).draw(300,'Your guess',num(s.v,2)+' m/s','','')+rail(2,20,W).draw(352,'Height between the tanks',num(s.H,0)+' m','','')},
 grips(s,W){return [grip('v',rail(.4,3,W).at(s.v),300,'Guess',num(s.v,2)+' m/s'),grip('H',rail(2,20,W).at(s.H),352,'Height',num(s.H,0)+' m')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(.4,3,W).of(x),.02),.4,3)}:{...s,H:clamp(snap(rail(2,20,W).of(x),1),2,20)}},
 says(s){const f=this.facts(s);return Math.abs(f.h-s.H)<.25?`It fits: the loss uses up the whole height. You needed f to find the speed, and the speed to find f. But f changes so little that one or two rounds are enough.`:`With this guess, the pipe would ${f.h<s.H?'lose too little. The water would speed up.':'need more height than there is.'} Take f = ${num(f.f,4)} and calculate a better speed: ${num(f.next,2)} m/s. Set it, and look again.`},
 goals:[{text:'Find the true speed for 10 m.',done(s){return s.H===10&&Math.abs(guessLab.facts(s).h-10)<.25}},{text:'Find the height that drives 15 l/s.',done(s){const f=guessLab.facts(s);return Math.abs(f.q-15)<.25&&Math.abs(f.h-s.H)<.4}}],
};

const jetLab={
 title:'How wide should the nozzle be?',hint:'Drag the size of the nozzle.',height:()=>370,start:{d:.8},demo:u=>({d:snap(mix(.15,1,wave(u)),.01)}),
 // 40 m of head, pipe 80 mm, fL/d = 20
 facts:({d})=>{const v=Math.sqrt(2*G*40/(20+d**-4)),j=v/d/d,q=v*Math.PI/4*6.4;return {v,j,q,p:q*j*j/2/1000,eff:j*j/2/G/40}},
 draw(s,W){const f=this.facts(s),y=112,R=22,r=R*s.d,xe=W*.56;let o=free(rect(20,24,50,y+R-24,BLUE,.3))+line(20,18,20,y+R,INK,4)+line(70,18,70,y-R,INK,4)+free(area([[70,y-R],[xe,y-R],[xe+24,y-r],[xe+24,y+r],[xe,y+R],[70,y+R]],BLUE,.3))+pathOf([[70,y-R],[xe,y-R],[xe+24,y-r]],INK,4)+pathOf([[20,y+R],[xe,y+R],[xe+24,y+r]],INK,4)+free(rect(xe+24,y-r,Math.min(W-34-xe,18+f.j*4.5),2*r,BLUE,.55))+arrow(xe-70,y,xe-60+f.v*7,y,INK,3);return o+text(W-14,y-R-16,`${num(f.j,1)} m/s`,'end',WARM)+bar(W,176,'Flow',f.q/31,BLUE,num(f.q,1)+' l/s')+bar(W,222,'Head that reaches the jet',f.eff,WARM,num(40*f.eff,0)+' m of 40')+bar(W,268,'Power of the jet',f.p/4.3,INK,num(f.p,2)+' kW')+rail(.1,1,W).draw(340,'Nozzle, against the pipe',num(100*s.d,0)+'%','','')},
 grips(s,W){return [grip('d',rail(.1,1,W).at(s.d),340,'Nozzle',num(100*s.d,0)+'%')]},
 move(s,id,x,y,W){return {d:clamp(snap(rail(.1,1,W).of(x),.01),.1,1)}},
 says(s){const f=this.facts(s);return s.d<.35?'The water creeps through the pipe, so the pipe loses almost nothing. The jet is fast, but thin.':f.eff<.5?'Much water flows, but the pipe eats most of the head. The jet is slow.':`The jet gets ${num(100*f.eff,0)}% of the head. The power is largest when the pipe takes exactly one third. This is a rule for each long pipe with a nozzle.`},
 goals:[{text:'Give the jet the greatest power.',done(s){return jetLab.facts(s).p>4.09}},{text:'Give the jet 95% of the head.',done(s){return Math.abs(jetLab.facts(s).eff-.95)<.012}}],
};

const hillLab={
 title:'A pipe across a hill',hint:'Drag the top of the hill. Then change the speed.',height:()=>360,start:{z:6,v:2},demo:u=>({z:snap(mix(2,20,wave(u)),.5),v:2}),
 // tank 16 m, end at 0; 1000 m; hill at 60%; the loss uses f L/d = 40 for the whole length
 facts:({z,v})=>{const hv=v*v/2/G,egl=16-40*.6*hv,p=egl-hv-z;return {hv,egl,p,end:16-40*hv-hv}},
 draw(s,W){const f=this.facts(s),x0=20,L=W-40,Y=h=>176-h*7,X=q=>x0+L*q,xs=.12;let o=free(area([[X(0),190],[X(xs),Y(2)+12],...range(0,1,30).map(q=>[X(xs+(1-xs)*q),Y(s.z*Math.sin(Math.PI*Math.min(1,q<.545?q/.545/2:.5+(q-.545)/.455/2))**2)+7]),[X(1),190]],MUTED,.2));const P=range(0,1,40).map(q=>[X(xs+(1-xs)*q),Y(s.z*Math.sin(Math.PI*(q<.545?q/.545/2:.5+(q-.545)/.455/2))**2)]);o+=free(rect(X(0),Y(16),L*xs,16*7+4,BLUE,.3))+line(X(0),Y(18),X(0),Y(0)+4,INK,3)+line(X(xs),Y(18),X(xs),Y(0)-4,INK,3)+pathOf(P,INK,9)+pathOf(P,f.p<0?WARM:'#a9bde6',4)+line(X(xs),Y(16),X(1),Y(Math.max(-1,16-40*f.hv)),WARM,2)+line(X(xs),Y(16-f.hv),X(1),Y(Math.max(-1.5,16-41*f.hv)),BLUE,2,dash)+text(X(1),Y(18.4),'energy','end',WARM)+text(X(xs)+6,Y(18.4),'pressure line dashed','start',BLUE);const xt=X(xs+(1-xs)*.545);o+=line(xt,Y(s.z),xt,Y(s.z+f.p),f.p<0?WARM:BLUE,4);return o+text(20,222,'pressure at the top','start')+text(W-14,222,f.p<-10.1?'the water boils':`${num(f.p,1)} m`,'end',f.p<0?WARM:BLUE)+rail(0,20,W).draw(280,'Height of the hill',num(s.z,1)+' m','','')+rail(.5,2.7,W).draw(334,'Speed',num(s.v,1)+' m/s','','')},
 grips(s,W){return [grip('z',rail(0,20,W).at(s.z),280,'Hill',num(s.z,1)+' m'),grip('v',rail(.5,2.7,W).at(s.v),334,'Speed',num(s.v,1)+' m/s')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap(rail(0,20,W).of(x),.5),0,20)}:{...s,v:clamp(snap(rail(.5,2.7,W).of(x),.1),.5,2.7)}},
 says(s){const f=this.facts(s);return f.p<-7?'More than 7 m below the air. Air comes out of the water, and at about 10 m it boils. The column breaks, and the flow stops.':f.p<0?'The pipe lies above the pressure line. Inside, there is less pressure than in the air. It still runs, but each leak sucks in air.':'The pressure line lies above the pipe everywhere. The distance between both is the pressure, as a height of water.'},
 goals:[{text:'Bring the top to just the pressure of the air.',done(s){return Math.abs(hillLab.facts(s).p)<.3}},{text:'Cross a hill of 16 m or more, with at most 7 m below the air.',done(s){const f=hillLab.facts(s);return s.z>=16&&f.p>=-7}}],
};

const pairLab={
 title:'Two pumps: side by side or in a row?',hint:'Choose how to join them. Then make the pipe longer.',height:()=>380,start:{m:0,r:.03},demo:u=>({m:Math.round(mix(0,2,wave(u))),r:.02}),
 // one pump 30 - 0.03 Q²
 head(m,q){return m===1?30-.03*q*q/4:m===2?60-.06*q*q:30-.03*q*q},
 facts({m,r}){const q=k=>k===1?Math.sqrt(30/(r+.0075)):k===2?Math.sqrt(60/(r+.06)):Math.sqrt(30/(r+.03));return {q:q(m),one:q(0),side:q(1),row:q(2),h:r*q(m)**2}},
 draw(s,W){const f=this.facts(s),g=axes(W,222,184,0,65,0,62,[20,40,60],[20,40],'flow in l/s','head in m'),C=(m,c,w,o)=>pathOf(range(0,65,130).filter(q=>this.head(m,q)>=0).map(q=>[g.X(q),g.Y(this.head(m,q))]),c,w,o);return g.svg+C(0,MUTED,2)+(s.m?C(s.m,BLUE,3.2):C(0,BLUE,3.2))+pathOf(range(0,65,130).map(q=>[g.X(q),g.Y(s.r*q*q)]).filter(p=>p[1]>=g.Y(62)),WARM,3)+dot(g.X(f.one),g.Y(s.r*f.one**2),MUTED)+dot(g.X(f.q),g.Y(f.h),INK,6)+text(20,286,['one pump','side by side','in a row'][s.m],'start',BLUE)+text(W-14,286,`${num(f.q,1)} l/s, ${num(100*(f.q/f.one-1),0)}% more`,'end')+rail(0,2,W).draw(326,'Pumps',['one','two side by side','two in a row'][s.m],'','')+rail(0,.12,W).draw(366,'Resistance of the pipe',num(s.r*100,1),'','')},
 grips(s,W){return [grip('m',rail(0,2,W).at(s.m),326,'Pumps',['one','side by side','in a row'][s.m]),grip('r',rail(0,.12,W).at(s.r),366,'Pipe',num(s.r*100,1))]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(Math.round(rail(0,2,W).of(x)),0,2)}:{...s,r:clamp(snap(rail(0,.12,W).of(x),.002),.004,.12)}},
 says(s){const f=this.facts(s);return s.m===0?'One pump. The point where both curves cross gives its flow.':`${s.m===1?'Side by side, the flows add up at each head.':'In a row, the heads add up at each flow.'} But the new point must lie on the curve of the pipe. So you get ${num(100*(f.q/f.one-1),0)}% more, not 100%. ${Math.abs(f.side-f.row)<.6?'Here, both ways are equally good.':f.side>f.row?'For this easy pipe, side by side is better.':'For this hard pipe, a row is better.'}`},
 goals:[{text:'Get at least 70% more with a second pump.',done(s){const f=pairLab.facts(s);return s.m>0&&f.q/f.one>=1.7}},{text:'Find the pipe for which both ways give the same.',done(s){const f=pairLab.facts(s);return s.m>0&&Math.abs(f.side-f.row)<.3}}],
};

const slowLab={
 title:'Close the valve or slow the pump?',hint:'Choose the flow you need. Then add a height.',height:()=>380,start:{q:1,z:0},demo:u=>({q:snap(mix(1,.4,wave(u)),.01),z:0}),
 // pump 1.25 - 0.25 q² at full speed; pipe z + (1-z) q²
 facts({q,z}){const hv=1.25-.25*q*q,hp=z+(1-z)*q*q,nn=Math.sqrt((hp+.25*q*q)/1.25);return {hv,hp,nn,pv:q*hv,ps:q*hp,save:1-hp/hv}},
 draw(s,W){const f=this.facts(s),g=axes(W,222,184,0,1.15,0,1.4,[.5,1],[.5,1],'flow','head'),P=F=>range(0,1.15,60).map(q=>[g.X(q),g.Y(F(q))]).filter(p=>p[1]>=g.Y(1.4)&&p[1]<=g.Y(0));return g.svg+free(rect(g.X(0),g.Y(f.hv),g.X(s.q)-g.X(0),g.Y(f.hp)-g.Y(f.hv),WARM,.3))+free(rect(g.X(0),g.Y(f.hp),g.X(s.q)-g.X(0),g.Y(0)-g.Y(f.hp),BLUE,.25))+pathOf(P(q=>1.25-.25*q*q),INK,2.4)+pathOf(P(q=>1.25*f.nn**2-.25*q*q),BLUE,2.4,dash)+pathOf(P(q=>s.z+(1-s.z)*q*q),INK,2.4)+dot(g.X(s.q),g.Y(f.hv),WARM)+dot(g.X(s.q),g.Y(f.hp),BLUE)+text(20,286,`speed ${num(100*f.nn,0)}%`,'start',BLUE)+text(W-14,286,`the valve wastes ${num(100*f.save,0)}%`,'end',WARM)+rail(.3,1,W).draw(326,'Flow you need',num(100*s.q,0)+'%','','')+rail(0,.8,W).draw(366,'Share of the head for height',num(100*s.z,0)+'%','','')},
 grips(s,W){return [grip('q',rail(.3,1,W).at(s.q),326,'Flow',num(100*s.q,0)+'%'),grip('z',rail(0,.8,W).at(s.z),366,'Height',num(100*s.z,0)+'%')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(.3,1,W).of(x),.01),.3,1)}:{...s,z:clamp(snap(rail(0,.8,W).of(x),.05),0,.8)}},
 says(s){const f=this.facts(s);return s.q>.98?'At full flow, both ways are the same. Take less.':`The valve makes the pump work at ${num(f.hv,2)}, but the pipe needs only ${num(f.hp,2)}. The warm area is lost as heat. A slower pump gives just what is needed. ${s.z>.4?'But height does not shrink with the flow, so slowing down saves less here.':'Without height, the power falls with the third power of the flow.'}`},
 goals:[{text:'Find where the valve wastes half of the power, without any height.',done(s){return s.z===0&&Math.abs(slowLab.facts(s).save-.5)<.02}},{text:'At half flow, find a system in which slowing down saves only about 30%.',done(s){return Math.abs(s.q-.5)<.005&&Math.abs(slowLab.facts(s).save-.3)<.04}}],
};

const loopLab={
 title:'Close the loop',hint:'Share the 60 l/s between both sides until the losses agree.',height:()=>370,start:{q:30,r:4},demo:u=>({q:snap(mix(20,50,wave(u)),.5),r:4}),
 facts({q,r}){const a=q*q/100,b=r*(60-q)**2/100,d=-(a-b)/(2*(q/100+r*(60-q)/100));return {a,b,d,next:q+d,true:60*Math.sqrt(r)/(1+Math.sqrt(r))}},
 draw(s,W){const f=this.facts(s),x0=62,x1=W-62,y0=36,y1=136,m=(y0+y1)/2;const T=(p,w,c)=>pathOf(p,INK,w+5)+pathOf(p,c,w);let o=T([[14,m],[x0,m]],10,'#dfe4ee')+T([[x1,m],[W-14,m]],10,'#dfe4ee')+T([[x0,m],[x0,y0],[x1,y0],[x1,m]],12,'#dfe4ee')+T([[x0,m],[x0,y1],[x1,y1],[x1,m]],12-s.r,'#dfe4ee');o+=arrow(18,m,52,m,INK,3)+arrow(x1+14,m,W-18,m,INK,3)+arrow(W/2-20-s.q*.5,y0,W/2+s.q*.7,y0,BLUE,3)+arrow(W/2-20-(60-s.q)*.5,y1,W/2+(60-s.q)*.7,y1,WARM,3)+text(W/2,y0+26,`${num(s.q,1)} l/s`,'middle',BLUE)+text(W/2,y1-14,`${num(60-s.q,1)} l/s`,'middle',WARM);const M=Math.max(20,f.a,f.b);return o+bar(W,186,'Loss on the upper way',f.a/M,BLUE,num(f.a,1)+' m')+bar(W,232,'Loss on the lower way',f.b/M,WARM,num(f.b,1)+' m')+text(20,276,'Hardy Cross says','start',MUTED)+text(W-14,276,`${f.d>=0?'+':'−'}${num(Math.abs(f.d),1)} l/s`,'end')+rail(5,55,W).draw(314,'Flow on the upper way',num(s.q,1)+' l/s','','')+rail(1,8,W).draw(358,'Resistance of the lower pipe',`${num(s.r,1)} ×`,'','')},
 grips(s,W){return [grip('q',rail(5,55,W).at(s.q),314,'Upper flow',num(s.q,1)+' l/s'),grip('r',rail(1,8,W).at(s.r),358,'Lower pipe',`${num(s.r,1)} ×`)]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(5,55,W).of(x),.5),5,55)}:{...s,r:clamp(snap(rail(1,8,W).of(x),.5),1,8)}},
 says(s){const f=this.facts(s);return Math.abs(f.a-f.b)<.6?'Both ways lose the same. The loop is closed, and this is the real flow. For a city, a computer does this for thousands of loops at once.':`Water that goes around the loop must come back to the same pressure. Now it does not: ${num(f.a,1)} against ${num(f.b,1)} m. Move ${num(Math.abs(f.d),1)} l/s to the ${f.d>0?'upper':'lower'} way, and look again.`},
 goals:[{text:'Close the loop for the lower pipe with 4 times the resistance.',done(s){const f=loopLab.facts(s);return s.r===4&&Math.abs(f.a-f.b)<.6}},{text:'Find the resistance for which 35 l/s take the upper way.',done(s){const f=loopLab.facts(s);return Math.abs(s.q-35)<.1&&Math.abs(f.a-f.b)<.7}}],
};
export const lineLabs={'pip-moody':moodyLab,'pip-drop':dropLab,'pip-parts':partsLab,'pip-wide':wideLab,'pip-side':sideLab,'pip-chain':chainLab,'pip-meet':meetLab,'pip-cost':costLab,'pip-guess':guessLab,'pip-jet':jetLab,'pip-hill':hillLab,'pip-pair':pairLab,'pip-slow':slowLab,'pip-loop':loopLab};
