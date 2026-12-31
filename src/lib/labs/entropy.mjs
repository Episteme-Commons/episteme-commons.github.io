// Figures to play with for entropy. Air: cp = 1.005, cv = 0.718, R = 0.287 kJ/(kg·K). Water: 4.18.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const tint=t=>`color-mix(in srgb, ${WARM} ${n(100*clamp(t,0,1))}%, ${BLUE})`;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const sgn=(v,d)=>(v>0?'+':'')+num(v,d);
const CP=1.005,CV=.718,R=.287;
// A row with a bar to both sides of the middle.
const both=(W,y,name,v,max,col,label)=>{const c=W/2,X=c+clamp(v/max,-1,1)*(W/2-20);return text(14,y-8,name,'start',MUTED)+text(W-14,y-8,label,'end',col)+rect(Math.min(c,X),y,Math.max(.5,Math.abs(X-c)),15,col,.6)+line(c,y-3,c,y+18,INK,1.4)};

const gapLab={
 title:'Entropy from a gap',hint:'600 kJ flow from left to right. Drag both temperatures.',height:()=>410,start:{a:600,b:300},demo:u=>({a:600,b:snap(mix(600,250,wave(u)),10)}),
 facts({a,b}){return {l:-600/a,g:600/b,S:600/b-600/a}},
 draw(s,W){
  const f=this.facts(s);return rect(14,34,W*.32,84,tint((s.a-250)/1000),.6)+rect(W-14-W*.32,34,W*.32,84,tint((s.b-250)/1000),.6)+text(14+W*.16,82,`${num(s.a,0)} K`,'middle')+text(W-14-W*.16,82,`${num(s.b,0)} K`,'middle')+arrow(W*.32+20,76,W*.68-20,76,WARM,7)+text(W/2,60,'600 kJ','middle')+both(W,160,'Left body',f.l,2.6,BLUE,`${num(f.l,2)} kJ/K`)+both(W,206,'Right body',f.g,2.6,WARM,`+${num(f.g,2)} kJ/K`)+both(W,252,'New entropy',f.S,2.6,INK,`${sgn(f.S,2)} kJ/K`)+rail(250,1500,W).draw(314,'Left body',num(s.a,0)+' K','250','1500 K')+rail(250,1500,W).draw(380,'Right body',num(s.b,0)+' K','250','1500 K');
 },
 grips(s,W){return [grip('a',rail(250,1500,W).at(s.a),314,'Left body',num(s.a,0)+' K'),grip('b',rail(250,1500,W).at(s.b),380,'Right body',num(s.b,0)+' K')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(250,1500,W).of(x),10),250,1500)}},
 says(s){const f=this.facts(s);return `600/${num(s.b,0)} − 600/${num(s.a,0)} = ${num(f.S,2)} kJ/K. ${Math.abs(f.S)<.004?'Without a gap, nothing new is made. But then the heat has no reason to flow.':f.S<0?'Negative: heat never flows this way by itself.':'The colder body gains more than the hotter one loses. The difference is new and can never be removed.'}`},
 goals:[{text:'Make the heat flow without any new entropy.',done(s){return Math.abs(gapLab.facts(s).S)<.004}},{text:'Ask for the impossible.',done(s){return gapLab.facts(s).S<-.05}}],
};

const waysLab={
 title:'Count the arrangements',hint:'Make the box larger. Add molecules.',height:()=>390,start:{v:1,N:4},demo:u=>({v:snap(mix(1,4,wave(u)),.5),N:4}),
 facts({v,N}){return {ways:v**N,b:N*Math.log2(v)}},
 draw(s,W){
  const f=this.facts(s),w=(W-28)/4,h=112;let o='';for(let i=0;i<4;i++)o+=rect(14+i*w,34,w,h,i<s.v?BLUE:MUTED,i<s.v?.22:.07);
  let b='';for(let i=0;i<s.N;i++)b+=ball(14+7+rnd(i,Math.round(s.v*2))*(s.v*w-14),41+rnd(i,Math.round(s.v*2)+20)*(h-14),5,WARM,.95);
  const big=f.ways>=1e6?`about 10 to the power ${num(Math.log10(f.ways),0)}`:num(f.ways,f.ways<100?1:0);
  return o+b+line(14+s.v*w,30,14+s.v*w,34+h+4,INK,4)+text(14,176,'times as many arrangements','start',MUTED)+text(W-14,176,big,'end',WARM)+bar(W,216,'Entropy grows by N·ln(V₂/V₁)',f.b/80,BLUE,num(f.b*Math.LN2,1)+' k')+rail(1,4,W).draw(286,'Volume',num(s.v,1)+' boxes','1','4')+rail(1,40,W).draw(354,'Molecules',num(s.N,0),'1','40');
 },
 grips(s,W){return [grip('v',rail(1,4,W).at(s.v),286,'Volume',num(s.v,1)+' boxes'),grip('N',rail(1,40,W).at(s.N),354,'Molecules',num(s.N,0)+' pieces')]},
 move(s,id,x,y,W){return id==='v'?{...s,v:clamp(snap(rail(1,4,W).of(x),.5),1,4)}:{...s,N:clamp(snap(rail(1,40,W).of(x),1),1,40)}},
 says(s){const f=this.facts(s);return `Each molecule has ${num(s.v,1)} times as much room. Together this gives ${num(s.v,1)}×${num(s.v,1)}×… = ${f.ways>=1e6?'an enormous number of':num(f.ways,1)} times as many arrangements. ${s.N>=20&&s.v>=2?'That all of them come back to the first box by chance: you would wait very long.':'With a few molecules, they still come back by chance from time to time.'}`},
 goals:[{text:'Give 3 molecules 27 times as many arrangements.',done:s=>s.N===3&&s.v===3},{text:'Make a return by chance rarer than one in a million.',done(s){return waysLab.facts(s).ways>=1e6}}],
};

const heatLab={
 title:'A small area for each step of heat',hint:'Warm 1 kg of water. Watch the area under the curve 1/T.',height:()=>380,start:{T:350,a:300},demo:u=>({T:snap(mix(310,600,wave(u)),5),a:300}),
 facts({T,a}){return {s:4.18*Math.log(T/a),q:4.18*(T-a),m:4.18*(T-a)/((T+a)/2)}},
 draw(s,W){
  const g=axes(W,230,180,200,600,0,22,[200,400,600],[10,20],'T in K','c/T in J/(kg·K²)'),f=this.facts(s),X=range(200,600,60),P=range(Math.min(s.a,s.T),Math.max(s.a,s.T),40);
  let o='';const lo=Math.min(s.a,s.T),hi=Math.max(s.a,s.T);for(let T=lo+10;T<hi;T+=10)o+=line(g.X(T),g.Y(0),g.X(T),g.Y(4180/T),WARM,.7);
  return g.svg+area([[g.X(lo),g.Y(0)],...P.map(T=>[g.X(T),g.Y(4180/T)]),[g.X(hi),g.Y(0)]],WARM,.25)+o+pathOf(X.map(T=>[g.X(T),g.Y(4180/T)]),INK,2.6)+text(14,304,`Δs = ${sgn(f.s,3)} kJ/(kg·K)`,'start',WARM)+text(W-14,304,`heat ${num(f.q,0)} kJ`,'end')+text(14,334,`heat divided by the mean T: ${sgn(f.m,3)}`,'start',MUTED);
 },
 grips(s,W){const g=axes(W,230,180,200,600,0,22,[],[],'','');return [grip('a',g.X(s.a),230,'Start',num(s.a,0)+' K'),grip('T',g.X(s.T),g.Y(4180/s.T),'End',num(s.T,0)+' K')]},
 move(s,id,x,y,W){const v=clamp(snap(axes(W,230,180,200,600,0,22,[],[],'','').ix(x),5),275,600);return {...s,[id]:v}},
 says(s){const f=this.facts(s);return `The first kelvins count more than the last ones, because T is small there. The sum of all thin strips is 4.18 × ln(${num(s.T,0)}/${num(s.a,0)}) = ${num(f.s,3)}. For small steps, heat divided by the mean temperature is almost as good.${s.T<s.a?' The water cools down, so its entropy falls.':''}`},
 goals:[{text:'Find the end temperature for +1 kJ/(kg·K) from 300 K.',done(s){return s.a===300&&Math.abs(heatLab.facts(s).s-1)<.03}},{text:'Let the entropy of the water fall.',done(s){return heatLab.facts(s).s<-.02}}],
};

const carnotLab={
 title:'A cycle as a rectangle',hint:'Drag the corners of the cycle.',height:()=>390,start:{T:600,L:300,s:1.5},demo:u=>({T:snap(mix(400,900,wave(u)),10),L:300,s:1.5}),
 facts({T,L,s}){const d=s-.5;return {Q:T*d,l:L*d,W:(T-L)*d,e:1-L/T}},
 draw(s,W){
  const g=axes(W,240,190,0,2.2,0,1000,[0,1,2],[300,600,900],'s in kJ/(kg·K)','T in K'),f=this.facts(s),A=g.X(.5),B=g.X(s.s);
  return g.svg+rect(A,g.Y(s.T),B-A,g.Y(s.L)-g.Y(s.T),WARM,.4)+rect(A,g.Y(s.L),B-A,g.Y(0)-g.Y(s.L),BLUE,.25)+line(A,g.Y(s.T),B,g.Y(s.T),WARM,3.2)+line(A,g.Y(s.L),B,g.Y(s.L),BLUE,3.2)+(B-A>50?text((A+B)/2,(g.Y(s.T)+g.Y(s.L))/2+5,'work','middle')+text((A+B)/2,(g.Y(s.L)+g.Y(0))/2+5,'heat out','middle'):'')+bar(W,320,'Work',f.W/f.Q,WARM,`${num(f.W,0)} of ${num(f.Q,0)} kJ/kg`)+text(14,372,`efficiency ${num(100*f.e,1)}%`,'start');
 },
 grips(s,W){const g=axes(W,240,190,0,2.2,0,1000,[],[],'','');return [grip('h',g.X(s.s),g.Y(s.T),'Hot corner',`${num(s.T,0)} K, ${num(s.s,2)}`),grip('l',g.X(.5),g.Y(s.L),'Cold side',num(s.L,0)+' K')]},
 move(s,id,x,y,W){const g=axes(W,240,190,0,2.2,0,1000,[],[],'','');return id==='h'?{...s,T:clamp(snap(g.iy(y),10),s.L+20,1000),s:clamp(snap(g.ix(x),.05),.7,2.2)}:{...s,L:clamp(snap(g.iy(y),10),100,s.T-20)}},
 says(s){const f=this.facts(s);return `Heat in is the whole area down to 0 K: ${num(s.T,0)} × ${num(s.s-.5,2)} = ${num(f.Q,0)} kJ/kg. Heat out is the lower part. A wider rectangle gives more work, but only the heights change the efficiency.`},
 goals:[{text:'Double the work of the start without touching the efficiency.',done(s){const f=carnotLab.facts(s);return Math.abs(f.e-.5)<.012&&Math.abs(f.W-600)<=16}},{text:'Reach an efficiency of 70%.',done(s){return Math.abs(carnotLab.facts(s).e-.7)<.008}}],
};

const airLab={
 title:'The map of air',hint:'Drag the state. Find the ways that keep the entropy.',height:()=>400,start:{T:450,p:200},demo:u=>({T:snap(mix(300,600,wave(u)),5),p:200}),
 facts({T,p}){return {t:CP*Math.log(T/300),q:-R*Math.log(p/100),s:CP*Math.log(T/300)-R*Math.log(p/100),v:R*T/p}},
 draw(s,W){
  const g=axes(W,236,186,-.8,.9,200,800,[-.5,0,.5],[300,500,700],'s in kJ/(kg·K)','T in K'),f=this.facts(s),L=p=>pathOf(range(205,790,60).map(T=>[CP*Math.log(T/300)-R*Math.log(p/100),T]).filter(q=>q[0]>=-.8&&q[0]<=.9).map(([a,b])=>[g.X(a),g.Y(b)]),p===s.p?BLUE:MUTED,p===s.p?2.6:1.1);
  return g.svg+[100,300,1000].map(L).join('')+(s.p!==100?L(s.p):'')+line(g.X(0),g.Y(200),g.X(0),g.Y(800),INK,1,dash)+glow(g.X(0),g.Y(300),INK)+line(g.X(0),g.Y(s.T),g.X(f.s),g.Y(s.T),WARM,1.6,dash)+both(W,310,'from the temperature',f.t,1,WARM,sgn(f.t,3))+rail(100,1000,W).draw(376,'Pressure',num(s.p,0)+' kPa','100','1000 kPa');
 },
 grips(s,W){const g=axes(W,236,186,-.8,.9,200,800,[],[],'','');return [grip('T',g.X(clamp(this.facts(s).s,-.8,.9)),g.Y(s.T),'Temperature',num(s.T,0)+' K'),grip('p',rail(100,1000,W).at(s.p),376,'Pressure',num(s.p,0)+' kPa')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(axes(W,236,186,-.8,.9,200,800,[],[],'','').iy(y),5),210,780)}:{...s,p:clamp(snap(rail(100,1000,W).of(x),10),100,1000)}},
 says(s){const f=this.facts(s);return `From 300 K and 100 kPa: Δs = 1.005·ln(${num(s.T,0)}/300) − 0.287·ln(${num(s.p,0)}/100) = ${num(f.t,3)} ${f.q<=0?'−':'+'} ${num(Math.abs(f.q),3)} = ${num(f.s,3)} kJ/(kg·K). ${Math.abs(f.s)<.012&&s.p>100?'Almost zero: this is an ideal compression without heat.':f.s<-.012?'Less entropy: the air must have given off heat on the way.':f.s>.012?'More entropy: heat came in, or there were losses.':''}`},
 goals:[{text:'Compress to 500 kPa without changing the entropy.',done(s){return Math.abs(s.p-500)<=20&&Math.abs(airLab.facts(s).s)<.012}},{text:'Press the air and cool it back to 300 K.',done(s){return Math.abs(s.T-300)<=5&&s.p>=200}}],
};

const blocksLab={
 title:'Two blocks meet',hint:'Let the heat flow. Then change the start temperatures.',height:()=>416,start:{q:40,a:500,m:1},demo:u=>({q:snap(320*wave(u),5),a:500,m:1}),
 // 2 kJ/K and 2m kJ/K, cold block starts at 300 K
 facts({q,a,m}){const A=a-q/2,B=300+q/2/m;return {A,B,l:2*Math.log(A/a),g:2*m*Math.log(B/300),S:2*Math.log(A/a)+2*m*Math.log(B/300),e:2*m*(a-300)/(1+m),T:(a+m*300)/(1+m)}},
 draw(s,W){
  const g=axes(W,236,104,0,600,0,.4,[0,300,600],[.2,.4],'heat in kJ','new entropy in kJ/K'),f=this.facts(s),w=60,w2=60*Math.sqrt(s.m),X=range(0,Math.min(600,1.8*(s.a-150)),80).filter(q=>this.facts({...s,q}).A>40);
  return rect(W/2-w-14,86-w,w,w,tint((f.A-300)/600),.7)+rect(W/2+14,86-w2,w2,w2,tint((f.B-300)/600),.7)+(s.q?arrow(W/2-20,60,W/2+22,60,WARM,4):'')+text(W/2-w-20,60,`${num(f.A,0)} K`,'end')+text(W-14,60,`${num(f.B,0)} K`,'end')+g.svg+pathOf(X.map(q=>[g.X(q),g.Y(clamp(this.facts({...s,q}).S,0,.42))]),BLUE,3)+line(g.X(clamp(f.e,0,600)),g.Y(0),g.X(clamp(f.e,0,600)),g.Y(.4),MUTED,1,dash)+rail(400,900,W).draw(322,'Hot block at the start',num(s.a,0)+' K','400','900 K')+rail(.5,3,W).draw(386,'Size of the cold block',num(s.m,1)+' times','0.5','3');
 },
 grips(s,W){const g=axes(W,236,104,0,600,0,.4,[],[],'',''),f=this.facts(s);return [grip('q',g.X(s.q),g.Y(clamp(f.S,0,.42)),'Heat',num(s.q,0)+' kJ'),grip('a',rail(400,900,W).at(s.a),322,'Hot block',num(s.a,0)+' K'),grip('m',rail(.5,3,W).at(s.m),386,'Cold block',num(s.m,1)+' times')]},
 move(s,id,x,y,W){const c=t=>({...t,q:clamp(t.q,0,Math.min(600,1.6*(t.a-150)))});return id==='q'?c({...s,q:snap(axes(W,236,104,0,600,0,.4,[],[],'','').ix(x),5)}):id==='a'?c({...s,a:clamp(snap(rail(400,900,W).of(x),10),400,900)}):{...s,m:clamp(snap(rail(.5,3,W).of(x),.1),.5,3)}},
 says(s){const f=this.facts(s);return `The hot block has lost ${num(-f.l,3)} and the cold one has gained ${num(f.g,3)} kJ/K. New: ${num(f.S,3)} kJ/K. ${Math.abs(f.A-f.B)<=6?`Both have ${num(f.T,0)} K. This is the top of the curve, so nothing moves on.`:f.A>f.B?'The curve still rises, so heat keeps flowing.':'Now the cold block would be hotter. The curve falls, so this never happens by itself.'}`},
 goals:[{text:'Let the start blocks come to rest.',done(s){const f=blocksLab.facts(s);return s.a===500&&s.m===1&&Math.abs(f.A-f.B)<=6}},{text:'Find a resting state at about 600 K.',done(s){const f=blocksLab.facts(s);return Math.abs(f.A-f.B)<=8&&Math.abs(f.T-600)<=10}}],
};

const areaLab={
 title:'Heat is the area down to zero',hint:'Drag the end of the way. Then cut the axis at 250 K.',height:()=>400,start:{s:1,T:600,z:0},demo:u=>({s:1,T:snap(mix(300,800,wave(u)),10),z:0}),
 facts({s,T}){return {q:(300+T)/2*(s-.2)}},
 draw(s,W){
  const lo=s.z?250:0,g=axes(W,236,186,0,1.8,lo,900,[0,.5,1,1.5],s.z?[300,600,900]:[0,300,600,900],'s in kJ/(kg·K)','T in K'),f=this.facts(s),a=[g.X(.2),g.Y(300)],b=[g.X(s.s),g.Y(s.T)];
  return g.svg+area([[a[0],g.Y(lo)],a,b,[b[0],g.Y(lo)]],f.q>=0?WARM:BLUE,.28)+line(...a,...b,f.q>=0?WARM:BLUE,3.4)+glow(...a,INK)+text(W-14,60,`${f.q<0?'heat out':'heat in'} ${num(Math.abs(f.q),0)} kJ/kg`,'end',f.q>=0?WARM:BLUE)+rail(0,1,W).draw(342,'Lower end of the axis',s.z?'250 K':'0 K','0 K','250 K');
 },
 grips(s,W){const g=axes(W,236,186,0,1.8,s.z?250:0,900,[],[],'','');return [grip('e',g.X(s.s),g.Y(s.T),'End',`${num(s.T,0)} K, ${num(s.s,2)}`),grip('z',rail(0,1,W).at(s.z),342,'Axis',s.z?'from 250 K':'from 0 K')]},
 move(s,id,x,y,W){if(id==='z')return {...s,z:rail(0,1,W).of(x)>=.5?1:0};const g=axes(W,236,186,0,1.8,s.z?250:0,900,[],[],'','');return {...s,s:clamp(snap(g.ix(x),.05),0,1.8),T:clamp(snap(g.iy(y),10),260,900)}},
 says(s){const f=this.facts(s);return `Mean temperature × change of entropy: (300 + ${num(s.T,0)})/2 × ${s.s<.2?`(${num(s.s-.2,2)})`:num(s.s-.2,2)} = ${num(f.q,0)} kJ/kg. ${s.z?'The axis is cut now. The area on the paper is much too small, but the heat is the same.':'The area counts from 0 K on.'} ${s.s===.2?'Straight up: no heat at all.':''}`},
 goals:[{text:'Change the temperature without any heat.',done:s=>Math.abs(s.s-.2)<.01&&Math.abs(s.T-300)>=50},{text:'Take in 480 kJ/kg and end at 300 K again.',done(s){return Math.abs(s.T-300)<=10&&areaLab.facts(s).q>=0&&Math.abs(areaLab.facts(s).q-480)<9}}],
};

const bathLab={
 title:'Many small steps lose less',hint:'Warm 1 kg of water from 300 to 400 K. Change the number of baths.',height:()=>380,start:{k:1,B:400},demo:u=>({k:Math.round(mix(1,10,wave(u))),B:400}),
 facts({k,B}){let b=0;for(let i=1;i<=k;i++)b+=4.18*(B-300)/k/(300+(B-300)*i/k);const w=4.18*Math.log(B/300);return {w,b,S:w-b,lost:300*(w-b)}},
 draw(s,W){
  const g=axes(W,226,176,0,1,280,460,[],[300,350,400,450],'heat','T in K'),f=this.facts(s),st=[];for(let i=0;i<s.k;i++){const T=300+(s.B-300)*(i+1)/s.k;st.push([g.X(i/s.k),g.Y(T)],[g.X((i+1)/s.k),g.Y(T)])}
  return g.svg+area([...st,[g.X(1),g.Y(s.B)],[g.X(0),g.Y(300)]],WARM,.28)+pathOf(st,WARM,3)+line(g.X(0),g.Y(300),g.X(1),g.Y(s.B),BLUE,3)+text(g.X(.02),g.Y(444),'baths','start',WARM)+text(g.X(.98),g.Y(292),'water','end',BLUE)+text(14,284,`new entropy ${num(f.S,4)} kJ/K`,'start')+text(W-14,284,`lost work ${num(f.lost,1)} kJ`,'end',WARM)+rail(1,20,W).draw(338,'Number of baths',num(s.k,0),'1','20');
 },
 grips(s,W){const g=axes(W,226,176,0,1,280,460,[],[],'','');return [grip('k',rail(1,20,W).at(s.k),338,'Baths',num(s.k,0)+' baths'),grip('B',g.X(1),g.Y(s.B),'Last bath',num(s.B,0)+' K')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(1,20,W).of(x)),1,20)}:{...s,B:clamp(snap(axes(W,226,176,0,1,280,460,[],[],'','').iy(y),5),320,450)}},
 says(s){const f=this.facts(s),f1=this.facts({...s,k:1});return `The water always gains ${num(f.w,3)} kJ/K. The baths lose ${num(f.b,3)}. ${s.k===1?'One bath: a large gap at the beginning.':`With ${num(s.k,0)} baths, only ${num(100*f.S/f1.S,0)}% of the loss of one bath is left.`} The loss falls about like 1/number. An ideal process would need endlessly many steps, and endless time.`},
 goals:[{text:'Lose less than 5 kJ of work up to 400 K.',done(s){return s.B===400&&bathLab.facts(s).lost<5}},{text:'With one bath, lose more than 60 kJ.',done(s){return s.k===1&&bathLab.facts(s).lost>60}}],
};

const loopLab={
 title:'Build a cycle in the T–s diagram',hint:'Drag the top corner. Heat goes in along a line of constant pressure.',height:()=>400,start:{T:900,L:300},demo:u=>({T:snap(mix(400,1400,wave(u)),10),L:300}),
 facts({T,L}){const s=CP*Math.log(T/L),Q=CP*(T-L),l=L*s;return {s,Q,l,W:Q-l,e:1-l/Q,c:1-L/T,m:Q/s}},
 draw(s,W){
  const g=axes(W,232,180,0,1.8,0,1500,[0,.5,1,1.5],[500,1000,1500],'s in kJ/(kg·K)','T in K'),f=this.facts(s),P=range(s.L,s.T,50).map(T=>[g.X(CP*Math.log(T/s.L)),g.Y(T)]);
  return g.svg+area([...P,[g.X(f.s),g.Y(s.L)]],WARM,.35)+area([[g.X(0),g.Y(s.L)],[g.X(f.s),g.Y(s.L)],[g.X(f.s),g.Y(0)],[g.X(0),g.Y(0)]],BLUE,.18)+pathOf(P,WARM,3.4)+line(g.X(f.s),g.Y(s.T),g.X(f.s),g.Y(s.L),INK,2.4)+line(g.X(0),g.Y(s.L),g.X(f.s),g.Y(s.L),BLUE,3.2)+line(g.X(0),g.Y(f.m),g.X(f.s),g.Y(f.m),INK,1.4,dash)+bar(W,316,'Efficiency',f.e,WARM,num(100*f.e,1)+'%')+bar(W,362,'Carnot with the same highest T',f.c,MUTED,num(100*f.c,1)+'%');
 },
 grips(s,W){const g=axes(W,232,180,0,1.8,0,1500,[],[],'',''),f=this.facts(s);return [grip('T',g.X(f.s),g.Y(s.T),'Highest temperature',num(s.T,0)+' K'),grip('L',g.X(0),g.Y(s.L),'Cold side',num(s.L,0)+' K')]},
 move(s,id,x,y,W){const T=axes(W,232,180,0,1.8,0,1500,[],[],'','').iy(y);return id==='T'?{...s,T:clamp(snap(T,10),s.L+50,1500)}:{...s,L:clamp(snap(T,10),250,Math.min(500,s.T-50))}},
 says(s){const f=this.facts(s);return `Heat in: 1.005 × ${num(s.T-s.L,0)} = ${num(f.Q,0)}. Heat out: ${num(s.L,0)} × ${num(f.s,3)} = ${num(f.l,0)} kJ/kg. The dashed line is the mean temperature of the heat, ${num(f.m,0)} K. The efficiency is 1 − ${num(s.L,0)}/${num(f.m,0)}. Much heat enters at low temperature, so Carnot is far away.`},
 goals:[{text:'Reach an efficiency of 50%.',done(s){return Math.abs(loopLab.facts(s).e-.5)<.008}},{text:'Bring the mean temperature of the heat to 600 K with a cold side of 300 K.',done(s){return s.L===300&&Math.abs(loopLab.facts(s).m-600)<8}}],
};

const tubeLab={
 title:'Can this tube exist?',hint:'Air comes in at 300 K. Drag how cold one half leaves, and the pressure.',height:()=>410,start:{d:50,p:200},demo:u=>({d:snap(mix(0,150,wave(u)),5),p:200}),
 // Equal halves leave at 300 − d and 300 + d and 100 kPa
 facts({d,p}){const a=.5*CP*Math.log((9e4-d*d)/9e4),b=R*Math.log(p/100);return {a,b,S:a+b}},
 draw(s,W){
  const f=this.facts(s),x=W/2,y=78;
  return rect(x-60,y-22,120,44,MUTED,.3)+arrow(x,20,x,y-24,INK,5)+text(x+14,36,`300 K, ${num(s.p,0)} kPa`,'start')+arrow(x-62,y,x-116,y,BLUE,4)+arrow(x+62,y,x+116,y,WARM,4)+text(14,y+42,`${num(300-s.d,0)} K`,'start',BLUE)+text(W-14,y+42,`${num(300+s.d,0)} K`,'end',WARM)+both(W,162,'Sorting into hot and cold',f.a,.7,BLUE,sgn(f.a,3))+both(W,210,'Falling pressure',f.b,.7,WARM,sgn(f.b,3))+both(W,258,'New entropy in kJ/K for 1 kg',f.S,.7,f.S<-.001?WARM:INK,sgn(f.S,3))+rail(0,200,W).draw(318,'How far from 300 K',num(s.d,0)+' K','0','200 K')+rail(100,800,W).draw(380,'Pressure at the inlet',num(s.p,0)+' kPa','100','800 kPa');
 },
 grips(s,W){return [grip('d',rail(0,200,W).at(s.d),318,'Difference',num(s.d,0)+' K'),grip('p',rail(100,800,W).at(s.p),380,'Pressure',num(s.p,0)+' kPa')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap(rail(0,200,W).of(x),5),0,200)}:{...s,p:clamp(snap(rail(100,800,W).of(x),10),100,800)}},
 says(s){const f=this.facts(s);return `The energy is balanced: the mean of both halves is 300 K. ${f.S>=0?`The entropy also agrees, so the tube is possible. The pressure pays for the sorting.`:'But the total entropy falls. No tube of any shape can do this at this pressure.'} Real tubes of this kind (vortex tubes) are used to cool tools.`},
 goals:[{text:'Ask for hot and cold air without any pressure.',done:s=>s.p===100&&s.d>=20},{text:'Find the lowest pressure that allows 200 K and 400 K.',done(s){const f=tubeLab.facts(s);return Math.abs(s.d-100)<=2&&f.S>=0&&f.S<.02}}],
};

const mixLab={
 title:'The entropy of a mixture',hint:'Drag the share of the first gas. Then make both gases the same.',height:()=>380,start:{x:.2,k:1},demo:u=>({x:snap(mix(.02,.98,wave(u)),.02),k:1}),
 facts({x,k}){const h=x<=0||x>=1?0:-(x*Math.log(x)+(1-x)*Math.log(1-x));return {S:k?8.314*h:0,b:h/Math.LN2,W:k?300*8.314*h/1000:0}},
 draw(s,W){
  const g=axes(W,240,96,0,1,0,6.5,[0,.5,1],[3,6],'share of the first gas','J/K for one mole'),f=this.facts(s);let o='';for(let i=0;i<40;i++)o+=ball(22+rnd(i,1)*(W-44),36+rnd(i,2)*60,4.2,(i+.5)/40<s.x?WARM:s.k?BLUE:WARM,.95);
  return rect(14,28,W-28,76,MUTED,.12)+o+g.svg+pathOf(range(0,1,60).map(x=>[g.X(x),g.Y(this.facts({...s,x}).S)]),BLUE,3)+text(14,302,`least work to separate them: ${num(f.W,2)} kJ/mol`,'start')+rail(0,1,W).draw(346,'Gases',s.k?'different':'the same','same','different');
 },
 grips(s,W){const g=axes(W,240,96,0,1,0,6.5,[],[],'','');return [grip('x',g.X(s.x),g.Y(this.facts(s).S),'Share',num(100*s.x,0)+'%'),grip('k',rail(0,1,W).at(s.k),346,'Gases',s.k?'different':'the same')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(axes(W,240,96,0,1,0,6.5,[],[],'','').ix(x),.01),.01,.99)}:{...s,k:rail(0,1,W).of(x)>=.5?1:0}},
 says(s){const f=this.facts(s);return s.k?`ΔS = −R·(${num(s.x,2)}·ln ${num(s.x,2)} + ${num(1-s.x,2)}·ln ${num(1-s.x,2)}) = ${num(f.S,2)} J/K. Each gas now fills the whole room. ${s.x<=.05?'A few foreign molecules already bring much entropy. So the last traces are the hardest to remove.':'Half and half is the most mixed state.'}`:'The same gas on both sides: you could put the wall back, and everything would look as before. So nothing has changed, and ΔS = 0.'},
 goals:[{text:'Find the most mixed state.',done:s=>s.k===1&&Math.abs(s.x-.5)<.015},{text:'Remove the wall without any new entropy.',done:s=>s.k===0}],
};

const lostLab={
 title:'The price list of losses',hint:'1000 kJ pass from the flame to the steam and on to the river. Drag the steam.',height:()=>400,start:{F:1800,S:500,r:.8},demo:u=>({F:1800,S:snap(mix(400,900,wave(u)),10),r:.8}),
 // T0 = 300 K; the engine between steam and river reaches the share r of the limit
 facts({F,S,r}){const max=1000*(1-300/F),st=1000*(1-300/S),W=r*st;return {max,gap:max-st,eng:st-W,W,sg:1000/S-1000/F}},
 draw(s,W){
  const f=this.facts(s),w=W-28,X=v=>14+v/1000*w,a=[f.W,f.eng,f.gap,1000-f.max],c=[BLUE,MUTED,WARM,INK],t=['work','losses in the engine','gap between flame and steam','heat for the river, even if ideal'];let x=0,o='';a.forEach((v,i)=>{o+=rect(X(x),34,Math.max(0,X(x+v)-X(x)),46,c[i],[.7,.6,.55,.18][i]);x+=v});
  return o+t.map((q,i)=>rect(14,104+i*26,14,14,c[i],[.7,.6,.55,.18][i])+text(36,116+i*26,q,'start')+text(W-14,116+i*26,num(a[i],0)+' kJ','end')).join('')+rail(400,900,W).draw(250,'Mean temperature of the steam',num(s.S,0)+' K','400','900 K')+rail(900,2200,W).draw(314,'Flame',num(s.F,0)+' K','900','2200 K')+rail(.5,1,W).draw(378,'Quality of the engine',num(100*s.r,0)+'%','50%','100%');
 },
 grips(s,W){return [grip('S',rail(400,900,W).at(s.S),250,'Steam',num(s.S,0)+' K'),grip('F',rail(900,2200,W).at(s.F),314,'Flame',num(s.F,0)+' K'),grip('r',rail(.5,1,W).at(s.r),378,'Engine',num(100*s.r,0)+'%')]},
 move(s,id,x,y,W){return id==='S'?{...s,S:clamp(snap(rail(400,900,W).of(x),10),400,900)}:id==='F'?{...s,F:clamp(snap(rail(900,2200,W).of(x),20),900,2200)}:{...s,r:clamp(snap(rail(.5,1,W).of(x),.01),.5,1)}},
 says(s){const f=this.facts(s);return `The gap makes 1000/${num(s.S,0)} − 1000/${num(s.F,0)} = ${num(f.sg,2)} kJ/K of new entropy. Times 300 K, this is ${num(f.gap,0)} kJ of lost work, ${f.gap>f.eng?'more than':'less than'} all the friction in the engine. No meter in the plant shows this loss.`},
 goals:[{text:'Bring the work above 450 kJ with an engine quality of 80%.',done(s){return Math.abs(s.r-.8)<.006&&lostLab.facts(s).W>450}},{text:'Close the gap between flame and steam.',done(s){return lostLab.facts(s).gap<=1}}],
};
export const entropyLabs={'ent-gap':gapLab,'ent-ways':waysLab,'ent-heat':heatLab,'ent-carnot':carnotLab,'ent-air':airLab,'ent-blocks':blocksLab,'ent-area':areaLab,'ent-bath':bathLab,'ent-loop':loopLab,'ent-tube':tubeLab,'ent-mix':mixLab,'ent-lost':lostLab};
