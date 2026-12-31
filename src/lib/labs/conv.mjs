// Figures to play with for forced convection: layer, Prandtl, pipe, way along a pipe, flux, chill, plate, change, cylinder, friction, blade, cuts, fast air, fit.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {rail} from './metal.mjs';
import {axes} from './flow.mjs';
import {tint} from './warm.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const free=s=>s.replace(/stroke="[^"]*"/g,'stroke="none"');
// Laminar air layer: nu 15.7e-6, k 0.026, Pr 0.71
const lay=(u,x)=>5*Math.sqrt(15.7e-6*x/u)*1000;

const layerLab={
 title:'Blow the warm layer away',hint:'Make the wind stronger. Then move the probe along the plate.',height:()=>390,start:{u:1,x:60},demo:u=>({u:snap(mix(.5,10,wave(u)),.5),x:60}),
 facts:({u,x})=>{const X=x/100,d=lay(u,X)/.892,h=.332*.026/X*Math.sqrt(u*X/15.7e-6)*.892;return {d,h,q:h*40,k:26/d}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,y0=150,K=2.6,D=v=>Math.min(lay(s.u,Math.max(v,1e-4))/.892*K,112);let o='';for(let i=0;i<7;i++){const q=1-i/7;o+=free(area([[x0,y0],...range(0,1,30).map(v=>[x0+w*v,y0-D(v)*q]),[x0+w,y0]],WARM,.1))}
  o+=rect(x0,y0,w,12,WARM,.75)+pathOf(range(0,1,40).map(v=>[x0+w*v,y0-D(v)]),WARM,1.8,dash);for(const y of [42,72,102,132])o+=arrow(4,y,8+Math.min(18,6+s.u*1.3),y,BLUE,2);
  const X=x0+w*s.x/100,q=v=>1-1.5*v+.5*v**3;o+=line(X,y0,X,30,MUTED,1,dash)+pathOf([...range(0,1,20).map(v=>[X+34*q(v),y0-D(s.x/100)*v]),[X,34]],INK,2.6);
  return o+text(20,24,'air 20 °C','start',BLUE)+text(W-20,24,'plate 60 °C','end',WARM)+bar(W,204,'Thickness of the warm layer',f.d/30,INK,num(f.d,1)+' mm')+bar(W,248,'h at the probe',f.h/40,WARM,num(f.h,1)+' W/(m²·K)')+text(20,282,`k/δ = ${num(f.k,1)}`,'start',MUTED)+rail(.5,10,W).draw(326,'Wind',num(s.u,1)+' m/s','','')+rail(2,100,W).draw(376,'Probe, from the front edge',num(s.x,0)+' cm','','')},
 grips(s,W){return [grip('u',rail(.5,10,W).at(s.u),326,'Wind',num(s.u,1)+' m/s'),grip('x',rail(2,100,W).at(s.x),376,'Probe',num(s.x,0)+' cm')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap(rail(.5,10,W).of(x),.5),.5,10)}:{...s,x:clamp(snap(rail(2,100,W).of(x),2),2,100)}},
 says(s){const f=this.facts(s);return `Right at the plate, the air rests and only conducts. A thin layer means a steep fall of T, and so a large h: about k/δ. ${s.x<20?'Near the front edge, the layer is thinnest.':s.u>6?'The wind keeps the layer thin.':'Four times the wind makes it half as thick.'}`},
 goals:[{text:'Get h above 20 W/(m²·K).',done(s){return layerLab.facts(s).h>20}},{text:'Halve the layer at 60 cm.',done(s){return s.x===60&&layerLab.facts(s).d<=layerLab.facts({u:1,x:60}).d/2+.01}}],
};

const FLUID=[[-2,'liquid metal'],[-.15,'air'],[.85,'water'],[2,'oil'],[3,'thick oil']];
const prLab={
 title:'Two layers in one flow',hint:'Change the Prandtl number of the fluid.',height:()=>320,start:{p:-.1},demo:u=>({p:snap(mix(-2,3,wave(u)),.1)}),
 facts:({p})=>({Pr:10**p,r:10**(p/3)}),
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,y0=170,U=f.r>=1?92:92*f.r,T=U/f.r,D=(k,v)=>k*Math.sqrt(v);let o=rect(x0,y0,w,12,WARM,.7)+free(area([[x0,y0],...range(0,1,30).map(v=>[x0+w*v,y0-Math.min(D(T,v),134)]),[x0+w,y0]],WARM,.25))+free(area([[x0,y0],...range(0,1,30).map(v=>[x0+w*v,y0-D(U,v)]),[x0+w,y0]],BLUE,.2))+pathOf(range(0,1,40).map(v=>[x0+w*v,y0-Math.min(D(T,v),134)]),WARM,3)+pathOf(range(0,1,40).map(v=>[x0+w*v,y0-D(U,v)]),BLUE,3);
  const near=FLUID.reduce((a,b)=>Math.abs(b[0]-s.p)<Math.abs(a[0]-s.p)?b:a);
  return o+text(20,28,'slow fluid','start',BLUE)+text(W-20,28,'warm fluid','end',WARM)+bar(W,228,'Flow layer against warm layer',Math.log10(f.r)/2.4+.5,INK,num(f.r,f.r<1?2:1)+' ×')+rail(-2,3,W).draw(292,`Pr = ${num(f.Pr,f.Pr<.1?3:f.Pr<10?2:0)}`,near[1],'','')},
 grips(s,W){return [grip('p',rail(-2,3,W).at(s.p),292,'Pr',num(10**s.p,3))]},
 move(s,id,x,y,W){return {...s,p:clamp(snap(rail(-2,3,W).of(x),.1),-2,3)}},
 says(s){return s.p<-1?'In a liquid metal, heat spreads far beyond the slow layer. Even the middle of the flow conducts.':s.p<.3?'In gases, both layers are about equally thick. So friction and heat follow almost the same law.':'Heat spreads badly in this fluid. The warm layer is a thin skin deep inside the slow layer.'},
 goals:[{text:'Make both layers equally thick.',done:s=>Math.abs(s.p)<.05},{text:'Make the warm layer 5 times thinner than the slow one.',done(s){return Math.abs(prLab.facts(s).r-5)<.45}}],
};

const pipeNu=(Re,Pr)=>Re<2300?3.66:Re>1e4?.023*Re**.8*Pr**.4:mix(3.66,.023*1e4**.8*Pr**.4,(Re-2300)/7700);
const tubeLab={
 title:'From the speed to h',hint:'Change the speed and the diameter. Follow the recipe.',height:()=>390,start:{u:.5,d:20},demo:u=>({u:snap(mix(.05,3,wave(u)),.05),d:20}),
 // water at 40 °C: nu .66e-6, k .63, Pr 4.3
 facts:({u,d})=>{const Re=u*d/1000/.66e-6,Nu=pipeNu(Re,4.3);return {Re,Nu,h:Nu*.63/(d/1000)}},
 draw(s,W){const f=this.facts(s),y=82,r=8+s.d*.7,x0=20,w=W-40,t=f.Re>1e4?2:f.Re>2300?1:0;let o=free(rect(x0,y-r,w,2*r,BLUE,.18))+free(rect(x0,y-r-7,w,7,WARM,.75))+free(rect(x0,y+r,w,7,WARM,.75))+line(x0,y-r,x0+w,y-r,INK,2)+line(x0,y+r,x0+w,y+r,INK,2);
  if(t===0)for(const q of [-.6,-.2,.2,.6])o+=line(x0+6,y+q*r,x0+w-6,y+q*r,BLUE,1.6);else for(let i=0;i<(t===1?9:22);i++){const a=(i*.7549+.3)%1,b=(i*.5698+.1)%1,R=Math.min(6,r*.35),cx=x0+14+a*(w-28),cy=y-r+R+2+b*(2*r-2*R-4);o+=pathOf(range(0,1,14).map(q=>[cx+R*(1-.7*q)*Math.cos(q*7+i),cy+R*(1-.7*q)*Math.sin(q*7+i)]),BLUE,1.6)}
  const p=v=>Math.sign(v)*0+1-(t===0?v*v:Math.abs(v)**8);o+=pathOf(range(-1,1,30).map(v=>[W*.62+34*p(v),y+v*r]),INK,2.4);
  return o+text(20,186,`Re = ${num(f.Re,0)}`,'start',INK)+text(W-20,186,['laminar','in between','turbulent'][t],'end',t===2?BLUE:WARM)+text(20,208,`Nu = ${num(f.Nu,f.Nu<10?2:0)}`,'start',INK)+bar(W,254,'h',f.h/20000,WARM,num(f.h,0)+' W/(m²·K)')+rail(0,3,W).draw(318,'Speed of the water',num(s.u,2)+' m/s','','')+rail(4,40,W).draw(370,'Diameter',num(s.d,0)+' mm','','')},
 grips(s,W){return [grip('u',rail(0,3,W).at(s.u),318,'Speed',num(s.u,2)+' m/s'),grip('d',rail(4,40,W).at(s.d),370,'Diameter',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap(rail(0,3,W).of(x),.05),.05,3)}:{...s,d:clamp(snap(rail(4,40,W).of(x),1),4,40)}},
 says(s){const f=this.facts(s);return f.Re<2300?'Laminar: Nu = 3.66 whatever the speed is. Only a thinner pipe raises h.':f.Re<1e4?'Between both kinds of flow, no simple formula is safe. The value here is only a guess.':'Turbulent: whirls bring fresh water to the wall. Nu = 0.023·Re^0.8·Pr^0.4 for water that gets heated.'},
 goals:[{text:'Get h above 10 000 in turbulent flow.',done(s){const f=tubeLab.facts(s);return f.Re>1e4&&f.h>1e4}},{text:'Make the flow laminar.',done(s){return tubeLab.facts(s).Re<2300}}],
};

const alongLab={
 title:'Along a hot pipe',hint:'Change the area of the pipe. Then change the flow.',height:()=>380,start:{a:1,m:.2},demo:u=>({a:snap(mix(.2,4,wave(u)),.1),m:.2}),
 // wall 100 °C, inlet 20 °C, h ~ m^0.8 (3500 at .2 kg/s)
 facts:({a,m})=>{const h=3500*(m/.2)**.8,N=h*a*.24/(m*4180),out=100-80*Math.exp(-N);return {h,N,out,Q:m*4.18*(out-20),mean:(80-(100-out))/N}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-66,y0=186,h=128,Y=T=>y0-T/110*h,T=v=>100-80*Math.exp(-f.N*v);let o=rect(x0,28,w,18,INK,0);for(let i=0;i<24;i++)o+=tint(x0+w*i/24,28,w/24+.5,18,(T((i+.5)/24)-20)/80);o+=arrow(x0-24,37,x0-4,37,BLUE,3)+line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6)+line(x0,Y(100),x0+w,Y(100),WARM,2.4)+free(area([...range(0,1,30).map(v=>[x0+w*v,Y(T(v))]),[x0+w,Y(100)],[x0,Y(100)]],WARM,.14))+pathOf(range(0,1,40).map(v=>[x0+w*v,Y(T(v))]),BLUE,3)+text(x0+w,Y(100)-7,'wall 100 °C','end',WARM)+text(x0-6,Y(20)+5,'20°','end',BLUE)+text(x0+w,y0+18,'along the pipe','end',MUTED);
  return o+bar(W,240,'Water leaves with',f.out/100,BLUE,num(f.out,0)+' °C')+bar(W,284,'Heat',f.Q/250,WARM,num(f.Q,0)+' kW')+rail(.1,5,W).draw(330,'Area of the pipe',num(s.a,1)+' ×','','')+rail(.05,1,W).draw(374,'Flow',num(s.m,2)+' kg/s','','')},
 grips(s,W){return [grip('a',rail(.1,5,W).at(s.a),330,'Area',num(s.a,1)+' ×'),grip('m',rail(.05,1,W).at(s.m),374,'Flow',num(s.m,2)+' kg/s')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(.1,5,W).of(x),.1),.1,5)}:{...s,m:clamp(snap(rail(.05,1,W).of(x),.05),.05,1)}},
 says(s){const f=this.facts(s);return `hA/(ṁc) = ${num(f.N,2)}. ${f.N>2.5?'The water is nearly as hot as the wall long before the end. The last metres do nothing.':f.N<.5?'The water rushes through and hardly gets warm. But it carries much heat, as the difference stays large.':'The gap to the wall falls like e^(−x), as with a cooling body. The way takes the place of time.'} Mean gap: ${num(f.mean,0)} K.`},
 goals:[{text:'Heat the water to at least 90 °C.',done(s){return alongLab.facts(s).out>=90}},{text:'Carry more than 150 kW.',done(s){return alongLab.facts(s).Q>150}}],
};
alongLab.height=()=>390;

const fluxLab={
 title:'Even heat along the pipe',hint:'Raise the flux. Then change the flow.',height:()=>390,start:{q:40,m:.2},demo:u=>({q:snap(mix(10,120,wave(u)),5),m:.2}),
 // tube 20 mm x 3 m: 0.1885 m²; h 4500 (m/.2)^.8; inlet 20; boils at 120
 facts:({q,m})=>{const h=4500*(m/.2)**.8,Q=q*.1885,out=20+Q/(m*4.18);return {h,out,gap:q*1000/h,wall:out+q*1000/h}},
 draw(s,W){const f=this.facts(s),x0=46,w=W-66,y0=190,h=136,Y=T=>y0-clamp(T,0,170)/160*h;let o=line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);for(let i=0;i<8;i++){const x=x0+w*(i+.5)/8,l=6+s.q*.09;o+=arrow(x,18,x,20+l,WARM,2)}o+=line(x0,Y(120),x0+w,Y(120),INK,1.2,dash)+text(x0+6,Y(120)-6,'boils at the wall','start',MUTED)+line(x0,Y(20),x0+w,Y(f.out),BLUE,3)+line(x0,Y(20+f.gap),x0+w,Y(f.wall),f.wall>120?WARM:INK,3)+text(x0+w,Math.min(Y(f.out)+18,y0-6),'water','end',BLUE)+text(x0-6,Y(20)+5,'20°','end',BLUE);
  return o+bar(W,236,'Hottest wall, at the end',f.wall/160,f.wall>120?WARM:INK,num(f.wall,0)+' °C')+bar(W,280,'Wall above water, everywhere',f.gap/60,MUTED,num(f.gap,1)+' K')+rail(5,150,W).draw(332,'Flux',num(s.q,0)+' kW/m²','','')+rail(.05,.6,W).draw(380,'Flow',num(s.m,2)+' kg/s','','')},
 grips(s,W){return [grip('q',rail(5,150,W).at(s.q),332,'Flux',num(s.q,0)+' kW/m²'),grip('m',rail(.05,.6,W).at(s.m),380,'Flow',num(s.m,2)+' kg/s')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap(rail(5,150,W).of(x),5),5,150)}:{...s,m:clamp(snap(rail(.05,.6,W).of(x),.05),.05,.6)}},
 says(s){const f=this.facts(s);return f.wall>120?'At the end, the wall is hotter than the boiling point at this pressure (2 bar). Bubbles form there first.':'The water takes the same heat on each metre, so it warms up in a straight line. The wall runs along with a fixed gap q/h.'},
 goals:[{text:'Make the wall boil at the end.',done(s){return fluxLab.facts(s).wall>120}},{text:'Carry 100 kW/m² or more without boiling.',done(s){return s.q>=100&&fluxLab.facts(s).wall<=120}}],
};

const chillLab={
 title:'How cold does the wind feel?',hint:'Let the wind blow. Then put on a jacket.',height:()=>380,start:{u:0,j:0},demo:u=>({u:snap(mix(0,20,wave(u)),1),j:0}),
 // skin film: h = 8 + 4u^.8..., tissue R = .1 from 37 °C, air -5 °C, jacket mm of k .04
 facts({u,j}){const h=8+6*u**.6,Rj=j/40,q=42/(.1+Rj+1/h);return {h,q,skin:37-q*.1,feel:37-q*(.1+1/8)}},
 draw(s,W){const f=this.facts(s),y=32,H=124,x1=W*.36,wj=s.j*4,x2=x1+wj,d=Math.min(70,8*70/f.h);let o=free(rect(20,y,x1-20,H,WARM,.5))+text(28,y+18,'body','start',INK)+text(28,y+H-8,'37 °C','start',INK);if(wj)o+=rect(x1,y,wj,H,BLUE,.3);o+=free(area([[x2,y],[x2+d,y],[x2+d,y+H],[x2,y+H]],WARM,.18))+line(x1,y,x1,y+H,INK,2)+line(x2+d,y,x2+d,y+H,WARM,1.2,dash);
  const Y=T=>y+H-8-(T+8)/48*(H-16),out=-5+f.q/f.h;o+=pathOf([[20,Y(37)],[x1,Y(f.skin)],[x2,Y(out)],...range(0,1,14).map(v=>[x2+d*v,Y(-5+(out+5)*(1-v)**2)]),[W-14,Y(-5)]],INK,2.8);for(let i=0;i<4;i++)if(s.u)o+=arrow(W-24,y+10+i*30+16,W-24,y+10+i*30+16-6-s.u*.8,BLUE,2.4);
  return o+text(W-20,y+H+18,'air −5 °C','end',BLUE)+bar(W,216,'Skin',f.skin/37,f.skin<10?BLUE:WARM,num(f.skin,0)+' °C')+text(20,256,`feels like ${num(f.feel,0)} °C in calm air`,'start',BLUE)+rail(0,20,W).draw(308,'Wind',num(s.u,0)+' m/s','','')+rail(0,20,W).draw(360,'Jacket',num(s.j,0)+' mm','','')},
 grips(s,W){return [grip('u',rail(0,20,W).at(s.u),308,'Wind',num(s.u,0)+' m/s'),grip('j',rail(0,20,W).at(s.j),360,'Jacket',num(s.j,0)+' mm')]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap(rail(0,20,W).of(x),1),0,20)}},
 says(s){const f=this.facts(s);return s.j>=8?'With a thick jacket, the wind hardly matters: the air film is only a small part of the chain now.':s.u?'The air is not colder. The wind makes the warm film thin, so your skin loses heat as in much colder calm air. A dry stone at −5 °C feels no chill at all.':'In calm air, a film of warm air protects the skin.'},
 goals:[{text:'Let the skin fall below 10 °C.',done(s){return chillLab.facts(s).skin<10}},{text:'Keep the skin above 28 °C in a storm of 15 m/s or more.',done(s){return s.u>=15&&chillLab.facts(s).skin>28}}],
};

const plateLab={
 title:'h jumps where the flow turns wild',hint:'Move the probe. Then change the wind.',height:()=>370,start:{x:50,u:10},demo:u=>({x:snap(mix(5,190,wave(u)),2),u:10}),
 at:(u,x)=>{const Re=u*x/15.7e-6;return Re<5e5?.332*.026/x*Math.sqrt(Re)*.892:.0296*.026/x*Re**.8*.892},
 facts({x,u}){const X=x/100,xc=7.85/u;let S=0;for(let i=0;i<200;i++){const a=X*((i+.5)/200)**2,dx=X*(((i+1)/200)**2-(i/200)**2);S+=plateLab.at(u,a)*dx}return {h:plateLab.at(u,X),xc,mean:S/X,Re:u*X/15.7e-6}},
 draw(s,W){const f=this.facts(s),top=s.u*2.2+22,g=axes(W,186,146,0,2,0,top,[],[],'m','h');let o=g.svg+[.5,1,1.5,2].map(v=>text(g.X(v),206,num(v),'middle',MUTED)).join('')+[20,40,60].filter(v=>v<top).map(v=>text(g.X(0)-6,g.Y(v)+5,v,'end',MUTED)).join('');const c=Math.min(f.xc,2);o+=pathOf(range(.012,c-1e-4,50).map(x=>[g.X(x),g.Y(Math.min(this.at(s.u,x),top))]),BLUE,3);if(f.xc<2)o+=pathOf(range(f.xc+1e-4,2,50).map(x=>[g.X(x),g.Y(Math.min(this.at(s.u,x),top))]),WARM,3)+line(g.X(f.xc),g.Y(Math.min(this.at(s.u,f.xc-1e-4),top)),g.X(f.xc),g.Y(Math.min(this.at(s.u,f.xc+1e-4),top)),WARM,1.4,dash);
  o+=line(g.X(0),g.Y(Math.min(f.mean,top)),g.X(s.x/100),g.Y(Math.min(f.mean,top)),INK,1.6,dash);
  return o+bar(W,256,'h at the probe',f.h/70,WARM,num(f.h,1))+bar(W,300,'Mean from the edge to here',f.mean/70,INK,num(f.mean,1))+rail(2,30,W).draw(354,'Wind',num(s.u,0)+' m/s','','')},
 grips(s,W){const f=this.facts(s),top=s.u*2.2+22,g=axes(W,186,146,0,2,0,top,[],[],'','');return [grip('x',g.X(s.x/100),g.Y(Math.min(f.h,top)),'Probe',num(s.x,0)+' cm'),grip('u',rail(2,30,W).at(s.u),354,'Wind',num(s.u,0)+' m/s')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(axes(W,186,146,0,2,0,1,[],[],'','').ix(x)*100,2),2,200)}:{...s,u:clamp(snap(rail(2,30,W).of(x),1),2,30)}},
 says(s){const f=this.facts(s);return f.Re<5e5?'Laminar: the layer grows and h falls with 1/√x. The mean up to here is exactly twice the value here.':`Turbulent from ${num(f.xc*100,0)} cm on (Re = 500 000). Whirls bring cool air to the wall, so h jumps up. Behind the jump, the simple factors for the mean no longer hold.`},
 goals:[{text:'Put the probe right behind the jump (within 6 cm).',done(s){const d=s.x/100-plateLab.facts(s).xc;return d>=0&&d<=.06}},{text:'Keep the whole plate of 2 m laminar.',done(s){return s.x>=198&&plateLab.facts(s).Re<5e5}}],
};

const changeLab={
 title:'What does a larger h cost?',hint:'Change the speed and the diameter against the old pipe.',height:()=>400,start:{u:1,d:1},demo:u=>({u:snap(mix(.5,3,wave(u)),.1),d:1}),
 facts:({u,d})=>({h:u**.8*d**-.2,m:u*d*d,dp:u**1.8*d**-1.2,P:u**2.8*d**.8}),
 draw(s,W){const f=this.facts(s),y=74,a=22,b=22*s.d;let o='';const P=(cx,r,u,c,nm)=>{const w=W/2-36;return free(rect(cx-w/2,y-r,w,2*r,BLUE,.2))+line(cx-w/2,y-r,cx+w/2,y-r,INK,2.4)+line(cx-w/2,y+r,cx+w/2,y+r,INK,2.4)+arrow(cx-Math.min(48,16*u+8),y,cx+Math.min(48,16*u+8),y,c,3)+text(cx,138,nm,'middle',MUTED)};o+=P(W/4+4,a,1,MUTED,'old')+P(W*.75-4,Math.min(b,46),s.u,BLUE,'new');const L=v=>clamp(Math.log2(v)/8+.5,.01,1),x=v=>num(v,v<.1?3:v<10?2:0)+' ×';
  return o+bar(W,176,'h',L(f.h),WARM,x(f.h))+bar(W,220,'Flow',L(f.m),BLUE,x(f.m))+bar(W,264,'Power of the pump',L(f.P),INK,x(f.P))+line(W/2,168,W/2,272,MUTED,1,dash)+rail(.5,4,W).draw(326,'Speed',num(s.u,1)+' ×','','')+rail(.3,2,W).draw(378,'Diameter',num(s.d,2)+' ×','','')},
 grips(s,W){return [grip('u',rail(.5,4,W).at(s.u),326,'Speed',num(s.u,1)+' ×'),grip('d',rail(.3,2,W).at(s.d),378,'Diameter',num(s.d,2)+' ×')]},
 move(s,id,x,y,W){return id==='u'?{...s,u:clamp(snap(rail(.5,4,W).of(x),.1),.5,4)}:{...s,d:clamp(snap(rail(.3,2,W).of(x),.05),.3,2)}},
 says(s){const f=this.facts(s);return f.P>10?`You pay ${num(f.P,0)} times the power for ${num(f.h,1)} times the heat. More area is often cheaper.`:'h ~ u^0.8/d^0.2 in turbulent flow. The power goes with u^2.8. The dashed line is the old pipe, each step to the right doubles.'},
 goals:[{text:'Double h with the same pipe.',done(s){return s.d===1&&Math.abs(changeLab.facts(s).h-2)<=.08}},{text:'Keep the flow (within 5%) and raise h to at least 3 times.',done(s){const f=changeLab.facts(s);return Math.abs(f.m-1)<=.05&&f.h>=3}}],
};
changeLab.goals[1].done=s=>{const f=changeLab.facts(s);return Math.abs(f.m-1)<=.08&&f.h>=2.8};
changeLab.goals[1].text='Keep the flow (within 8%) and raise h to at least 2.8 times.';

const roundLab={
 title:'Where is a pipe in the wind cooled best?',hint:'Turn the probe around the pipe. Then choose the flow.',height:()=>370,start:{a:0,t:0},demo:u=>({a:snap(180*wave(u),5),t:0}),
 // shape after measurements: share of the front value
 nu:(a,t)=>t?a<85?1-.35*(a/85)**2:a<110?mix(.65,1.45,(a-85)/25):a<140?mix(1.45,.75,(a-110)/30):mix(.75,.95,(a-140)/40):a<82?1-.68*(a/82)**2:mix(.32,.62,((a-82)/98)**.8),
 facts({a,t}){return {q:roundLab.nu(a,t),mean:range(0,180,60).reduce((s,x)=>s+roundLab.nu(x,t),0)/61}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=126,R=44,P=(d,r)=>{const t=Math.PI-d*Math.PI/180;return [cx+r*Math.cos(t),cy-r*Math.sin(t)]};let o=free(area(range(-180,180,120).map(d=>P(d,R+46*this.nu(Math.abs(d),s.t))),WARM,.3))+pathOf(range(-180,180,120).map(d=>P(d,R+46*this.nu(Math.abs(d),s.t))),WARM,2.2)+`<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--paper,#fff)" stroke="${INK}" stroke-width="3"/>`;for(const y of [70,100,126,152,182])o+=arrow(14,y,40,y,BLUE,2);const p=P(s.a,R),q=P(s.a,R+46*f.q);o+=arrow(...p,...q,INK,3)+text(cx,cy+5,num(s.a,0)+'°','middle',INK)+text(20,32,'wind','start',BLUE);
  return o+bar(W,256,'h here, against the front',f.q/1.5,WARM,num(100*f.q,0)+'%')+rail(0,180,W).draw(306,'Angle from the front',num(s.a,0)+'°','','')+rail(0,1,W).draw(356,'Flow',s.t?'Re = 200 000':'Re = 50 000','','')},
 grips(s,W){return [grip('a',rail(0,180,W).at(s.a),306,'Angle',num(s.a,0)+'°'),grip('t',rail(0,1,W).at(s.t),356,'Flow',s.t?'Re = 200 000':'Re = 50 000')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,180,W).of(x),5),0,180)}:{...s,t:rail(0,1,W).of(x)>.5?1:0}},
 says(s){return s.t?(s.a>90&&s.a<130?'Here the layer turns turbulent, and h is even larger than at the front.':'At this Re, the layer turns turbulent on its way round. So h has a second peak behind the side.'):s.a<20?'At the front, the wind presses the layer thin.':s.a>70&&s.a<95?'The layer has grown and lets go of the wall. Here h is smallest.':s.a>95?'Behind the pipe, whirls bring some cool air back.':'The layer grows on its way round, so h falls.'} ,
 goals:[{text:'Find the worst place at Re = 50 000.',done:s=>s.t===0&&s.a>=80&&s.a<=85},{text:'Find a place that is cooled better than the front.',done(s){return roundLab.facts(s).q>1.2}}],
};

const twinLab={
 title:'Friction and heat are twins',hint:'Change the friction of the wall. Watch h.',height:()=>360,start:{c:4,p:0},demo:u=>({c:snap(mix(2,12,wave(u)),.5),p:0}),
 // u: air 20 m/s (rho c 1206, Pr .71) or water 2 m/s (4.17e6, Pr 6)
 facts:({c,p})=>{const [u,rc,Pr,rho]=p?[2,4.17e6,6,998]:[20,1206,.71,1.2];return {h:c/2000*Pr**(-2/3)*rc*u,tau:c/2000*rho*u*u,share:Pr**(-2/3)}},
 draw(s,W){const f=this.facts(s),y0=142,w=(W-70)/2,h=96,k=.25+.75*(s.c-2)/10,D=1/k*22;let o='';const pr=(x0,c,sc,nm)=>{o+=rect(x0,y0,w,9,INK,.4)+text(x0+w/2,30,nm,'middle',c)+pathOf(range(0,1,30).map(v=>[x0+10+(w-26)*(1-Math.exp(-v*h/(D*sc))),y0-v*h]),c,3)+line(x0+10,y0,x0+10,y0-h,MUTED,1);for(const v of [.15,.35,.55,.75,.95])o+=arrow(x0+10,y0-v*h,x0+10+(w-26)*(1-Math.exp(-v*h/(D*sc))),y0-v*h,c,1.5)};pr(26,BLUE,1,'speed');pr(W/2+9,WARM,s.p?.55:1.1,'T − T wall');
  return o+bar(W,196,'Drag on the wall',f.tau/(s.p?26:3.2),BLUE,num(f.tau,1)+' Pa')+bar(W,240,'h',f.h/(s.p?18000:200),WARM,num(f.h,0)+' W/(m²·K)')+rail(2,12,W).draw(292,'Friction factor of the wall c_f',num(s.c/1000,4),'','')+rail(0,1,W).draw(342,'Fluid',s.p?'water, 2 m/s':'air, 20 m/s','','')},
 grips(s,W){return [grip('c',rail(2,12,W).at(s.c),292,'Friction',num(s.c/1000,4)),grip('p',rail(0,1,W).at(s.p),342,'Fluid',s.p?'water':'air')]},
 move(s,id,x,y,W){return id==='c'?{...s,c:clamp(snap(rail(2,12,W).of(x),.5),2,12)}:{...s,p:rail(0,1,W).of(x)>.5?1:0}},
 says(s){return `Whirls carry speed and heat to the wall in the same way. So a drag test also tells h: St·Pr^(2/3) = c_f/2. ${s.p?'In water, the warm layer is thinner than the slow one, so Pr corrects it.':'In air, Pr is near 1, and the two curves are almost equal.'} A drag from pressure, as behind a ball, brings no heat.`},
 goals:[{text:'Get h of 100 in air.',done(s){return s.p===0&&Math.abs(twinLab.facts(s).h-100)<=5}},{text:'Get h above 12 000 in water.',done(s){return s.p===1&&twinLab.facts(s).h>12000}}],
};

const bladeLab={
 title:'A blade in gas hotter than its melting point',hint:'Send air through the blade. Then add a ceramic layer.',height:()=>400,start:{a:0,c:0},demo:u=>({a:snap(mix(0,5,wave(u)),.5),c:0}),
 // gas 1500 °C, h 2500; air 650 °C, h 700*a^.8 with area factor 1.6; film lowers the gas temperature; metal 1.5 mm k 25; ceramic c in 0.1 mm, k 1.2
 facts:({a,c})=>{const hc=1.6*900*a**.8,eff=.35*(1-Math.exp(-a/2)),Tg=1500-eff*850,R=[1/2500,c*1e-4/1.2,.0015/25,hc?1/hc:1e6],q=(Tg-650)/R.reduce((x,y)=>x+y);return {Tg,q,Tm:650+q*(R[3]+R[2]),Ts:Tg-q*R[0],loss:a*.8}},
 draw(s,W){const f=this.facts(s),cx=W/2,cy=92;const shape=k=>{const up=range(0,1,30).map(v=>[cx-100+200*v,cy+10-(62*Math.sin(Math.PI*v**.62)*(1-v*.35))*k-8*(1-v)]),lo=range(1,0,30).map(v=>[cx-100+200*v,cy+10-(26*Math.sin(Math.PI*v**.8))*(2-k)+6*(1-v)+(1-k)*22]);return [...up,...lo]};
  const t=clamp((f.Tm-650)/700,0,1),A=shape(1);let o=free(rect(12,20,W-24,144,WARM,.13));o+=free(area(A,'var(--paper,#fff)',1))+free(area(A,BLUE,.35*(1-t)))+free(area(A,WARM,.2+.7*t))+pathOf([...A,A[0]],INK,1+s.c*.9);
  for(const x of [-52,-14,24])o+=`<ellipse cx="${n(cx+x)}" cy="${cy-14+(x>0?8:0)}" rx="13" ry="9" fill="${s.a?BLUE:'var(--paper,#fff)'}" fill-opacity="${.35+s.a*.1}" stroke="${INK}"/>`;if(s.a)for(const v of [.12,.3,.5]){const p=A[Math.round(v*30)];o+=pathOf(range(0,1,10).map(q=>{const r=A[Math.min(30,Math.round((v+q*.17)*30))];return [r[0],r[1]-5-1*q]}),BLUE,1.5+s.a*.5)+dot(p[0],p[1],BLUE,2.5)}
  for(const y of [40,66,150])o+=arrow(16,y,40,y,WARM,2.4);
  return o+text(W-18,36,'gas 1500 °C','end',WARM)+bar(W,206,'Metal',f.Tm/1500,f.Tm>1000?WARM:BLUE,num(f.Tm,0)+' °C')+line(20+(W-40)*2/3,200,20+(W-40)*2/3,220,INK,2)+text(20,244,f.Tm>1000?'too hot':'the metal holds','start',f.Tm>1000?WARM:BLUE)+text(W-20,244,`gas at the skin ${num(f.Tg,0)} °C`,'end',MUTED)+bar(W,282,'Loss of efficiency',f.loss/6,INK,num(f.loss,1)+'%')+rail(0,6,W).draw(334,'Cooling air',num(s.a,1)+'% of all air','','')+rail(0,3,W).draw(384,'Ceramic layer',num(s.c*.1,1)+' mm','','')},
 grips(s,W){return [grip('a',rail(0,6,W).at(s.a),334,'Air',num(s.a,1)+'%'),grip('c',rail(0,3,W).at(s.c),384,'Ceramic',num(s.c*.1,1)+' mm')]},
 move(s,id,x,y,W){return id==='a'?{...s,a:clamp(snap(rail(0,6,W).of(x),.5),0,6)}:{...s,c:clamp(snap(rail(0,3,W).of(x),.5),0,3)}},
 says(s){const f=this.facts(s);return s.a===0?'Without cooling, the metal takes the temperature of the gas and melts. A ceramic layer alone does not help: with no heat flowing, it makes no drop!':f.Tm>1000?'The air takes heat out inside and lies on the skin like a film. But the metal is still too hot.':'Three shields work together: air inside, a film outside, and ceramic. Each percent of air costs power, so one uses as little as possible.'},
 goals:[{text:'Keep the metal below 1000 °C.',done(s){return bladeLab.facts(s).Tm<1000}},{text:'Do this with at most 2% of the air.',done(s){return s.a<=2&&bladeLab.facts(s).Tm<1000}}],
};

const cutLab={
 title:'Cut the fins',hint:'Cut one long fin into short strips.',height:()=>340,start:{k:1,u:5},demo:u=>({k:Math.round(mix(1,12,wave(u))),u:5}),
 // total length 240 mm
 facts:({k,u})=>{const L=.24/k,m=.664*.026/L*Math.sqrt(u*L/15.7e-6)*.892,h=m*(1-.04*(1-1/k)*Math.min(1,k/12)*3);return {L,h:m,dp:Math.sqrt(k)*(1+.05*(k-1))}},
 draw(s,W){const f=this.facts(s),x0=30,w=W-60,l=w/s.k*(s.k>1?.86:1);let o='';for(const y of [56,96,136])for(let i=0;i<s.k;i++){const yy=y+(i%2&&s.k>1?20:0),x=x0+w*i/s.k,D=v=>Math.min(17,lay(s.u,Math.max(v*.24/s.k,1e-5))*1.9);if(yy>150)continue;for(const d of [-1,1])o+=free(area([[x,yy],...range(0,1,12).map(v=>[x+l*v,yy+d*D(v)]),[x+l,yy]],WARM,.32));o+=line(x,yy,x+l,yy,INK,3)}for(const y of [56,96,136])o+=arrow(4,y,24,y,BLUE,2.4);
  return o+bar(W,198,'Mean h',f.h/45,WARM,num(f.h,1)+' W/(m²·K)')+bar(W,242,'Pressure loss',f.dp/6,INK,num(f.dp,1)+' ×')+rail(1,12,W).draw(294,'Strips',num(s.k,0),'','')+rail(1,10,W).draw(338,'Air',num(s.u,0)+' m/s','','')},
 grips(s,W){return [grip('k',rail(1,12,W).at(s.k),294,'Strips',num(s.k,0)),grip('u',rail(1,10,W).at(s.u),338,'Air',num(s.u,0)+' m/s')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(Math.round(rail(1,12,W).of(x)),1,12)}:{...s,u:clamp(Math.round(rail(1,10,W).of(x)),1,10)}},
 says(s){return s.k===1?'On a long fin, the warm layer grows and grows. The rear part sits in warm air.':`Each strip starts with a new thin layer, so the mean h grows with √${s.k} = ${num(Math.sqrt(s.k),1)}. The same happens to the friction, so the fan must push harder. (Small gaps between the strips are left out.)`},
 goals:[{text:'Triple h by cutting alone.',done(s){return s.u===5&&s.k>=9}},{text:'Get 30 W/(m²·K) with at most 4 m/s.',done(s){return s.u<=4&&cutLab.facts(s).h>=30}}],
};
cutLab.height=()=>356;

const fastLab={
 title:'Air that heats by its own speed',hint:'Fly faster. Then climb.',height:()=>370,start:{M:.8,z:10},demo:u=>({M:snap(mix(.5,4,wave(u)),.1),z:11}),
 facts:({M,z})=>{const T=z<11?288.15-6.5*z:216.65,u=M*Math.sqrt(401.8*T),r=.89;return {T:T-273.15,u,Tr:T*(1+.2*r*M*M)-273.15,T0:T*(1+.2*M*M)-273.15}},
 draw(s,W){const f=this.facts(s),x0=60,x1=W-20,y0=164,h=128,Y=T=>y0-clamp((T+80)/700,0,1)*h;let o=rect(x0-40,y0,W-40,12,INK,.35);const g=v=>s.M*s.M;const T=v=>f.Tr-(f.Tr-f.T)*v*v;for(const v of [.15,.35,.55,.75,.95])o+=arrow(x0,y0-v*h,x0+(W*.24)*Math.min(1,v**.35),y0-v*h,BLUE,2);const X=t=>W*.5+(t+80)/700*(W*.42);o+=pathOf(range(0,1,30).map(v=>[Math.min(X(T(v)),W-16),y0-v*h]),WARM,3.4)+line(X(f.T),y0,X(f.T),y0-h,MUTED,1,dash)+text(x0+10,26,'speed','start',BLUE)+text(W*.5,26,'temperature','start',WARM);
  const m=f.Tr<150?['aluminium holds',BLUE]:f.Tr<350?['titanium is needed',WARM]:['only heat shields',WARM];
  return o+bar(W,212,'Skin without cooling',(f.Tr+60)/660,WARM,num(f.Tr,0)+' °C')+text(20,250,m[0],'start',m[1])+text(W-20,250,`air ${num(f.T,0)} °C, ${num(f.u,0)} m/s`,'end',MUTED)+rail(0,4,W).draw(304,'Mach number',num(s.M,1),'','')+rail(0,20,W).draw(354,'Height',num(s.z,0)+' km','','')},
 grips(s,W){return [grip('M',rail(0,4,W).at(s.M),304,'Mach',num(s.M,1)),grip('z',rail(0,20,W).at(s.z),354,'Height',num(s.z,0)+' km')]},
 move(s,id,x,y,W){return id==='M'?{...s,M:clamp(snap(rail(0,4,W).of(x),.1),.1,4)}:{...s,z:clamp(Math.round(rail(0,20,W).of(x)),0,20)}},
 says(s){const f=this.facts(s);return s.M<.4?'At low speed, the skin has the temperature of the air.':`The wall stops the air, and friction turns its motion into heat. The skin gets ${num(100*(f.Tr-f.T)/(f.T0-f.T),0)}% of the full rise u²/(2c), as some heat leaks out of the layer. So h must be used with this temperature, not with that of the air.`},
 goals:[{text:'Reach the limit of aluminium at 15 km or higher (skin at 120 to 150 °C).',done(s){const T=fastLab.facts(s).Tr;return s.z>=15&&T>=120&&T<=150}},{text:'Heat the skin above 500 °C.',done(s){return fastLab.facts(s).Tr>500}}],
};

// Tests with a scatter of some percent: Nu = 0.26 Re^0.6
const TEST=[[3.1,1.06],[3.35,.95],[3.6,1.05],[3.9,.96],[4.15,1.03],[4.4,.94],[4.7,1.05],[4.9,.98]].map(([r,e])=>[r,Math.log10(.26*e)+.6*r]);
const fitLab={
 title:'Make your own formula',hint:'Lay the line through the tests with its two ends.',height:()=>330,start:{a:1,b:1.8},demo:u=>({a:snap(1+.44*wave(u)*.9,.02),b:snap(1.8+.65*wave(u),.02)}),
 // values of log Nu at log Re = 3 and 5
 facts:({a,b})=>{const k=(b-a)/2,e=TEST.map(([r,v])=>10**(a+k*(r-3)-v)-1);return {n:k,C:10**(a-3*k),rms:Math.sqrt(e.reduce((s,x)=>s+x*x,0)/e.length)}},
 draw(s,W){const f=this.facts(s),x0=56,w=W-86,y0=204,h=168,X=r=>x0+(r-3)/2*w,Y=v=>y0-(v-.6)/2.2*h;let o=rect(x0,y0-h,w,h,INK,0);for(const r of [3,4,5])o+=line(X(r),y0,X(r),y0-h,MUTED,.6)+text(X(r),y0+19,['1000','10 000','100 000'][r-3],r===5?'end':'middle',MUTED);for(const v of [1,2])o+=line(x0,Y(v),x0+w,Y(v),MUTED,.6)+text(x0-10,Y(v)+5,10**v,'end',MUTED);o+=TEST.map(([r,v])=>line(X(r),Y(v),X(r),Y(s.a+f.n*(r-3)),WARM,1.6)).join('')+line(X(3),Y(s.a),X(5),Y(s.b),BLUE,3)+TEST.map(([r,v])=>dot(X(r),Y(v),INK,4)).join('')+text(x0+8,y0-h+18,'Nu','start',MUTED)+text(W-24,y0+38,'Re','end',MUTED);
  return o+text(20,262,`Nu = ${num(f.C,2)} · Re^${num(f.n,2)}`,'start',BLUE)+bar(W,304,'Mean error',f.rms/.5,f.rms<.06?BLUE:WARM,num(100*f.rms,0)+'%')},
 grips(s,W){const Y=v=>204-(v-.6)/2.2*168;return [grip('a',56,Y(s.a),'Left end','Nu '+num(10**s.a,0)),grip('b',W-30,Y(s.b),'Right end','Nu '+num(10**s.b,0))]},
 move(s,id,x,y,W){return {...s,[id]:clamp(snap((204-y)/168*2.2+.6,.02),.65,2.75)}},
 says(s){const f=this.facts(s);return f.rms<.06?'Good. The rest is the scatter of the tests. Never use this formula below Re = 1000 or above 100 000: nobody tested there.':'On these scales, a power law is a straight line. Its slope is the exponent, its height gives the factor.'},
 goals:[{text:'Bring the mean error down to 6%.',done(s){return fitLab.facts(s).rms<.06}}],
};
fitLab.goals.push({text:'Find a line with the exponent 0.8. How bad is it at best?',done(s){const f=fitLab.facts(s);return Math.abs(f.n-.8)<.011&&f.rms<.35}});

export const convLabs={'cv-layer':layerLab,'cv-pr':prLab,'cv-tube':tubeLab,'cv-along':alongLab,'cv-flux':fluxLab,'cv-chill':chillLab,'cv-plate':plateLab,'cv-change':changeLab,'cv-round':roundLab,'cv-twin':twinLab,'cv-blade':bladeLab,'cv-cut':cutLab,'cv-fast':fastLab,'cv-fit':fitLab};
