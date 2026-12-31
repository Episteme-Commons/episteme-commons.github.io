// Figures to play with for water, steam and boiling. Steam values: ./water.mjs. Hot steam is taken with c = 2.1 kJ/(kg K), close enough for a figure.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {satP,satT,ROWS} from './water.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,log=Math.log10;
const rnd=(i,j)=>{const v=Math.sin((i+1)*12.9898+(j+1)*78.233)*43758.5453;return v-Math.floor(v)};
const lead=v=>v>=100?num(v,0):v>=1?num(v,1):v>=.1?num(v,2):num(v,3);
// A tank or cylinder with water up to share w of its height h; bubbles or drops as wished.
const vessel=(x,y,w,h,share,bub=0,drops=0)=>{let o='';for(let i=0;i<bub;i++)o+=`<circle cx="${n(x+6+rnd(i,1)*(w-12))}" cy="${n(y-4-rnd(i,2)*Math.max(0,h*share-10))}" r="${n(2+3*rnd(i,3))}" fill="var(--paper)" stroke="${BLUE}" stroke-width="1"/>`;for(let i=0;i<drops;i++)o+=ball(x+6+rnd(i,4)*(w-12),y-h*share-5-rnd(i,5)*Math.max(0,h*(1-share)-12),2,WARM,.7);return rect(x,y-h*share,w,h*share,BLUE,.35)+rect(x,y-h,w,h*(1-share),WARM,.06)+o+line(x,y-h,x,y,INK,3)+line(x+w,y-h,x+w,y,INK,3)+line(x,y,x+w,y,INK,3)};

const kettleLab={
 title:'Heat one kilogram of water',hint:'Drag the point: add heat. Then change the pressure.',height:()=>450,start:{q:200,p:100},demo:u=>({q:snap(mix(0,3000,wave(u)),20),p:100}),
 facts({q,p}){const s=satP(p),h=84+q,x=(h-s.hf)/(s.hg-s.hf);return {h,s,x,T:h<s.hf?h/s.hf*s.T:x<=1?s.T:s.T+(h-s.hg)/2.1}},
 draw(s,W){
  const f=this.facts(s),X=q=>PAD+q/3200*(W-2*PAD),Y=T=>322-T*.42,c=Array.from({length:161},(_,i)=>i*20).map(q=>[X(q),Y(this.facts({q,p:s.p}).T)]),x=clamp(f.x,0,1),h=mix(28,96,x),liq=f.x>=1?0:mix(28,6,x)/h,cx=W/2;
  return vessel(cx-40,128,80,h,liq,f.x>0&&f.x<1?10:0,f.x>0?Math.round(3+22*x):0)+rect(cx-38,128-h-10,76,10,MUTED,.8)+[-20,0,20].map(d=>arrow(cx+d,154,cx+d,134,WARM,2)).join('')+text(14,30,f.x<=0?'liquid':f.x<1?`x = ${num(f.x,2)}`:'only steam','start',f.x<=0?BLUE:WARM)+text(W-14,30,num(f.T,0)+' °C','end',WARM)
   +line(X(0),Y(0),W-PAD+6,Y(0),INK,1.6)+line(X(0),Y(0),X(0),Y(370),INK,1.6)+[0,100,200,300].map(T=>text(X(0)-6,Y(T)+5,T,'end',MUTED)).join('')+text(X(3200),Y(0)+20,'heat in kJ, up to 3200','end',MUTED)+pathOf(c,INK,2.4)+line(X(s.q),Y(0),X(s.q),Y(f.T),WARM,1.2,dash)+rail(1,3.7,W).draw(398,'Pressure',lead(s.p)+' kPa','10 kPa','5000 kPa');
 },
 grips(s,W){return [grip('q',PAD+s.q/3200*(W-2*PAD),322-this.facts(s).T*.42,'Heat',num(s.q,0)+' kJ'),grip('p',rail(1,3.7,W).at(log(s.p)),398,'Pressure',lead(s.p)+' kPa')]},
 move(s,id,x,y,W){return id==='q'?{...s,q:clamp(snap((x-PAD)/(W-2*PAD)*3200,20),0,3200)}:{...s,p:Number((10**clamp(snap(rail(1,3.7,W).of(x),.02),1,3.7)).toPrecision(3))}},
 says(s){const f=this.facts(s);return f.x<=0?`The water only gets warmer. It will boil at ${num(f.s.T,0)} °C, after ${num(f.s.hf-84,0)} kJ.`:f.x<1?`Boiling: more heat makes more steam, but the temperature stays at ${num(f.s.T,0)} °C. The full step takes ${num(f.s.hg-f.s.hf,0)} kJ.`:'The last drop has gone. From here on, heat makes the steam hotter.'},
 goals:[{text:'Turn half of the water into steam.',done(s){return Math.abs(kettleLab.facts(s).x-.5)<.025}},{text:'Let water boil at about 50 °C.',done(s){const f=kettleLab.facts(s);return Math.abs(f.s.T-50)<4&&f.x>0&&f.x<1}}],
};

const mapLab={
 title:'The map of water',hint:'Drag the point over the map.',height:()=>370,start:{T:20,p:2},demo:u=>({T:snap(mix(-60,160,wave(u)),2),p:2}),
 // p as power of ten in kPa
 facts({T,p}){const line=T<.01?log(.6117*Math.exp(6150*(1/273.16-1/(T+273.15)))):T>=373.9?9:log(satT(T).p),P=10**p,melt=-(P-.6)/13500;return {line,k:T>373.9&&P>22064?3:p<line||T>373.9?2:T<melt?0:1}},
 draw(s,W){
  const X=T=>PAD+(T+100)/550*(W-2*PAD+20),Y=p=>286-(p+3)*29,f=this.facts(s),v=[],b=[];for(let T=-100;T<=0;T+=4)v.push([X(T),Y(Math.max(-3,this.facts({T,p:0}).line))]);for(let T=.01;T<374;T+=6)b.push([X(T),Y(log(satT(T).p))]);b.push([X(373.9),Y(log(22064))]);
  const top=Y(5.4),t=[X(0),Y(log(.61))],c=[X(373.9),Y(log(22064))];
  return area([[X(-100),top],[X(-8),top],t,...[...v].reverse(),[X(-100),Y(-3)]],MUTED,.16)+area([[X(-8),top],[c[0],top],c,...[...b].reverse(),t],BLUE,.16)+area([...v,...b,[c[0],c[1]],[X(450),c[1]],[X(450),Y(-3)],[X(-100),Y(-3)]],WARM,.12)+pathOf(v,INK,2)+pathOf(b,INK,2.6)+line(...t,X(-8),top,INK,2)+glow(...t,INK)+glow(...c,INK)+line(X(-100),Y(-3),X(450),Y(-3),INK,1.6)+[[-2,'0.01'],[0,'1'],[2,'100'],[4,'10⁴'],[5.2,'kPa']].map(([p,l])=>text(X(-100)-5,Y(p)+5,l,'end',MUTED)).join('')+[-100,0,100,200,300,400].map(T=>text(X(T),Y(-3)+20,num(T),'middle',MUTED)).join('')+text(X(450),Y(-3)+42,'°C','end',MUTED)+text(X(-50),Y(3.2),'ice','middle')+text(X(150),Y(4),'liquid','middle',BLUE)+text(X(250),Y(0),'vapour','middle',WARM)+text(14,28,`${num(s.T,0)} °C, ${lead(10**s.p)} kPa`,'start');
 },
 grips(s,W){return [grip('s',PAD+(s.T+100)/550*(W-2*PAD+20),286-(s.p+3)*29,'State',`${num(s.T,0)} °C, ${lead(10**s.p)} kPa`)]},
 move(s,id,x,y,W){return {T:clamp(snap((x-PAD)/(W-2*PAD+20)*550-100,2),-98,440),p:clamp(snap((286-y)/29-3,.05),-2.9,5.2)}},
 says(s){const f=this.facts(s);return ['Ice. The line to the liquid leans a little to the left: pressure melts ice, but only very slowly.','Liquid. To reach vapour, warm it or lower the pressure. Both ways cross the same line.',s.T<0?'Vapour below 0 °C. Here ice turns into vapour without ever being liquid. Freeze-drying uses this.':'Vapour. Below 374 °C, you can make it liquid by pressure alone.','Above the critical point. You can walk around this point from liquid to vapour and never see it boil.'][f.k]},
 goals:[{text:'Boil the water of 20 °C without heating it.',done(s){return Math.abs(s.T-20)<=2&&mapLab.facts(s).k===2}},{text:'Find a state in which liquid and vapour are the same.',done(s){return mapLab.facts(s).k===3}}],
};

const shareLab={
 title:'Share of the mass, share of the room',hint:'Drag x. Then change the pressure.',height:()=>400,start:{x:.1,p:100},demo:u=>({x:snap(wave(u)**2,.005),p:100}),
 facts({x,p}){const s=satP(p),v=(1-x)*s.vf+x*s.vg;return {s,v,a:x*s.vg/v}},
 draw(s,W){
  const f=this.facts(s),w=Math.min(130,W*.4);return vessel(24,170,w,130,1-f.a,f.a<.98?6:0,Math.round(20*s.x)+3)+text(W-14,60,'1 kg of wet steam','end',MUTED)+text(W-14,88,`x = ${num(s.x,3)}`,'end',WARM)+text(W-14,116,`v = ${lead(f.v)} m³/kg`,'end')+text(W-14,144,`${num(f.s.T,0)} °C`,'end')+bar(W,206,'Steam, share of the mass',s.x,WARM,num(100*s.x,1)+'%')+bar(W,258,'Steam, share of the room',f.a,BLUE,num(100*f.a,1)+'%')+rail(0,1,W).draw(314,'Quality x',num(s.x,3),'0','1')+rail(1,4.3,W).draw(374,'Pressure',lead(s.p)+' kPa','10 kPa','20 000');
 },
 grips(s,W){return [grip('x',rail(0,1,W).at(Math.sqrt(s.x)),314,'Quality',num(s.x,3)),grip('p',rail(1,4.3,W).at(log(s.p)),374,'Pressure',lead(s.p)+' kPa')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(clamp(rail(0,1,W).of(x),0,1)**2,.001),0,1)}:{...s,p:Number((10**clamp(snap(rail(1,4.3,W).of(x),.02),1,4.3)).toPrecision(3))}},
 says(s){const f=this.facts(s);return `At ${lead(s.p)} kPa, steam takes ${num(f.s.vg/f.s.vf,0)} times as much room as water. So ${num(100*s.x,1)}% of the mass fill ${num(100*f.a,1)}% of the tank. At high pressure, the two come closer. The handle for x moves in finer steps near 0.`},
 goals:[{text:'At 100 kPa, fill about half of the tank with steam.',done(s){return s.p>=95&&s.p<=105&&Math.abs(shareLab.facts(s).a-.5)<.2}},{text:'Find a pressure where x = 0.1 fills less than 60% of the room.',done(s){return Math.abs(s.x-.1)<.012&&shareLab.facts(s).a<.6}}],
};

const domeLab={
 title:'Under the dome',hint:'Drag the state through the diagram.',height:()=>400,start:{v:-1,p:2.3},demo:u=>({v:snap(mix(-2.9,.9,wave(u)),.02),p:2.3}),
 // powers of ten: v in m³/kg, p in kPa
 facts({v,p}){const P=10**p,V=10**v;if(P>=22064)return {k:3};const s=satP(P),x=(V-s.vf)/(s.vg-s.vf);return {s,x,k:x<0?0:x<=1?1:2}},
 draw(s,W){
  const X=v=>PAD+(v+3.2)/5*(W-2*PAD),Y=p=>290-(p-.8)*66,f=this.facts(s),R=ROWS.filter(r=>r[1]>6),l=R.map(r=>[X(log(r[2])),Y(log(r[1]))]),g=R.map(r=>[X(log(r[3])),Y(log(r[1]))]).reverse(),y=Y(s.p);let o='';
  if(f.k<3)o=line(X(log(f.s.vf)),y,X(log(f.s.vg)),y,f.k===1?WARM:MUTED,f.k===1?3:1.3,f.k===1?undefined:dash)+glow(X(log(f.s.vf)),y,BLUE)+glow(X(log(f.s.vg)),y,WARM);
  return area([...l,...g],BLUE,.1)+pathOf(l,BLUE,2.4)+pathOf(g,WARM,2.4)+line(X(-3.2),Y(.8),X(1.8),Y(.8),INK,1.6)+line(X(-3.2),Y(.8),X(-3.2),Y(4.7),INK,1.6)+[[1,'10'],[2,'100'],[3,'1000'],[4,'10⁴']].map(([p,t])=>text(X(-3.2)-5,Y(p)+5,t,'end',MUTED)).join('')+[-3,-2,-1,0,1].map(v=>text(X(v),Y(.8)+20,num(10**v,3),'middle',MUTED)).join('')+text(X(1.8),Y(.8)+42,'v in m³/kg','end',MUTED)+text(X(-3.2)+8,Y(4.7)+4,'p in kPa','start',MUTED)+o+text(14,362,['Liquid','Boiling water and steam','Hot, dry steam','Above the critical pressure'][f.k],'start',f.k===2?WARM:BLUE)+text(14,386,f.k===1?`x = ${num(f.x,3)}, ${num(f.s.T,0)} °C`:f.s?`boils at ${num(f.s.T,0)} °C at this pressure`:'no boiling here','start');
 },
 grips(s,W){return [grip('s',PAD+(s.v+3.2)/5*(W-2*PAD),290-(s.p-.8)*66,'State',`${lead(10**s.p)} kPa, ${num(10**s.v,4)} m³/kg`)]},
 move(s,id,x,y,W){return {v:clamp(snap((x-PAD)/(W-2*PAD)*5-3.2,.02),-3.14,1.7),p:clamp(snap((290-y)/66+.8,.02),.9,4.6)}},
 says(s){const f=this.facts(s);return f.k===1?`Both ends of the level line belong to this pressure. x = (v − v_f)/(v_g − v_f) = ${num(f.x,3)}. The axis is stretched by powers of ten, so you cannot read x as a length here.`.replace(/_([fg])/g,(_,c)=>c==='f'?'(water)':'(steam)'):f.k===0?'Left of the dome: only liquid. A small step to the left would need a huge pressure, so the liquid range is very thin.':f.k===2?'Right of the dome: only steam. p and T are now free of each other.':'Over the top of the dome, water passes to steam without a step.'},
 goals:[{text:'Find dry steam that is just about to condense, near 1000 kPa.',done(s){const f=domeLab.facts(s);return Math.abs(s.p-3)<.05&&f.k>0&&Math.abs(f.x-1)<.07}},{text:'Pass from liquid to steam above the dome: stand over its top.',done(s){return domeLab.facts(s).k===3&&Math.abs(s.v+2.5)<.35}}],
};

const cookerLab={
 title:'Where does your water boil?',hint:'Drag the height above the sea. Drag the weight on the valve.',height:()=>410,start:{z:0,m:0},demo:u=>({z:snap(8*wave(u),.1),m:0}),
 facts({z,m}){const o=101.3*Math.exp(-z/8.2),p=o+m*9.81/6;return {o,p,T:satP(p).T,k:2**((satP(p).T-100)/10)}},
 draw(s,W){
  const f=this.facts(s),x=W/2-30,y=176,w=18+s.m*.2;
  return vessel(x-50,y,100,86,.6,12,8)+rect(x-56,y-96,112,10,MUTED,.8)+(s.m?rect(x-w/2,y-118,w,20,WARM,.6):'')+line(x-4,y-96,x-4,y-100,INK,2)+text(W-14,40,`outside ${num(f.o,0)}`,'end',MUTED)+text(W-14,64,`inside ${num(f.p,0)} kPa`,'end',BLUE)+text(W-14,96,num(f.T,0)+' °C','end',WARM)+text(14,36,s.m?num(s.m,0)+' g':'open','start',WARM)+bar(W,216,'Time to cook, against 100 °C',clamp(1/f.k/8,0,1),WARM,`${num(1/f.k,f.k>1?2:1)} times`)+rail(0,8.8,W).draw(278,'Height above the sea',num(s.z)+' km','0','8.8 km')+rail(0,120,W).draw(346,'Weight on a hole of 6 mm²',num(s.m,0)+' g','0','120 g');
 },
 grips(s,W){return [grip('z',rail(0,8.8,W).at(s.z),278,'Height',num(s.z)+' km'),grip('m',rail(0,120,W).at(s.m),346,'Weight',num(s.m,0)+' g')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap(rail(0,8.8,W).of(x),.1),0,8.8)}:{...s,m:clamp(snap(rail(0,120,W).of(x),2),0,120)}},
 says(s){const f=this.facts(s);return `The weight adds ${num(f.p-f.o,0)} kPa to the ${num(f.o,0)} kPa outside. At ${num(f.p,0)} kPa, water boils at ${num(f.T,0)} °C. A rough rule: 10 K less double the time for cooking. A stronger flame does not help. It only makes more steam.`.replace('10 K less double','10 K less doubles')},
 goals:[{text:'At sea level, boil water at 120 °C.',done(s){return s.z===0&&Math.abs(cookerLab.facts(s).T-120)<.8}},{text:'On a mountain of 5 km or more, boil water at 100 °C or a little above.',done(s){const T=cookerLab.facts(s).T;return s.z>=5&&T>=99.5&&T<104}}],
};

const stepLab={
 title:'How good is a straight step?',hint:'Move the two rows of the table. Then move the point between them.',height:()=>380,start:{a:120,b:160,T:140},demo:u=>({a:100,b:180,T:snap(mix(100,180,wave(u)),2)}),
 facts({a,b,T}){const u=(T-a)/(b-a),p=satT(T).p,l=satT(a).p+(satT(b).p-satT(a).p)*u,g=Math.exp(Math.log(satT(a).p)+(Math.log(satT(b).p)-Math.log(satT(a).p))*u);return {p,l,g,e:100*(l/p-1),eg:100*(g/p-1)}},
 draw(s,W){
  const X=T=>PAD+8+(T-80)/130*(W-2*PAD),Y=p=>262-p/1950*226,f=this.facts(s),A=[X(s.a),Y(satT(s.a).p)],B=[X(s.b),Y(satT(s.b).p)];
  return line(X(80),Y(0),X(210)+4,Y(0),INK,1.6)+line(X(80),Y(0),X(80),Y(1950),INK,1.6)+[0,500,1000,1500].map(p=>text(X(80)-5,Y(p)+5,p,'end',MUTED)).join('')+[100,140,180].map(T=>text(X(T),Y(0)+34,T,'middle',MUTED)).join('')+text(X(210),Y(0)+34,'°C','end',MUTED)+text(X(80)+8,Y(1950)+4,'kPa','start',MUTED)+pathOf(Array.from({length:66},(_,i)=>[X(80+2*i),Y(satT(80+2*i).p)]),BLUE,2.6)+line(...A,...B,WARM,2)+glow(...A,WARM)+glow(...B,WARM)+line(X(s.T),Y(f.p),X(s.T),Y(f.l),INK,3)+text(14,328,`True ${num(f.p,0)} kPa`,'start',BLUE)+text(W-14,328,`straight ${num(f.l,0)} kPa`,'end',WARM)+text(14,356,`Error ${num(f.e,1)}%`,'start')+text(W-14,356,`with ln p: ${num(f.eg,1)}%`,'end',MUTED);
 },
 grips(s,W){const X=T=>PAD+8+(T-80)/130*(W-2*PAD),Y=p=>262-p/1950*226;return [grip('a',X(s.a),262,'Lower row',num(s.a,0)+' °C'),grip('b',X(s.b),262,'Upper row',num(s.b,0)+' °C'),grip('T',X(s.T),Y(this.facts(s).l),'Wanted',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){const T=80+(x-PAD-8)/(W-2*PAD)*130;if(id==='a'){const a=clamp(snap(T,10),80,s.b-10);return {...s,a,T:clamp(s.T,a,s.b)}}if(id==='b'){const b=clamp(snap(T,10),s.a+10,210);return {...s,b,T:clamp(s.T,s.a,b)}}return {...s,T:clamp(snap(T,2),s.a,s.b)}},
 says(s){const f=this.facts(s);return `The boiling pressure bends upwards. A straight step always reads too much in the middle, here ${num(f.e,1)}%. ${s.b-s.a>20?'Bring the rows closer: half the step gives a quarter of the error.':'With close rows, the straight step is good enough.'} If only far rows are given, go straight in ln p.`},
 goals:[{text:'Find an error of 25% or more.',done(s){return stepLab.facts(s).e>=25}},{text:'Read the pressure at 140 °C with an error below 5%.',done(s){return s.T===140&&s.b>140&&s.a<140&&stepLab.facts(s).e<5}}],
};

const rigidLab={
 title:'Does the water level rise or fall?',hint:'Heat the closed tank. Change how much water is in it.',height:()=>400,start:{f:.5,T:100},demo:u=>({f:.5,T:snap(mix(100,374,wave(u)),2)}),
 // f: share of the room that is liquid at 100 °C
 facts({f,T}){const a=satT(100),v=1/(f/a.vf+(1-f)/a.vg),s=satT(T),x=(v-s.vf)/(s.vg-s.vf);return {v,s,x,L:x<=0||(x>=1&&v<.003106)?1:x>=1?0:(1-x)*s.vf/v}},
 draw(s,W){
  const f=this.facts(s),X=T=>PAD+(T-100)/274*(W-2*PAD),Y=l=>258-l*92,c=Array.from({length:138},(_,i)=>[X(100+2*i),Y(this.facts({f:s.f,T:100+2*i}).L)]),w=Math.min(110,W*.34);
  return vessel(24,132,w,108,f.L,f.L>0&&f.L<1?8:0,8)+text(W-14,40,`${num(s.T,0)} °C, ${lead(f.s.p/1000)} MPa`,'end',WARM)+text(W-14,66,`v = ${num(1000*f.v,2)} L/kg`,'end')+text(W-14,92,'critical: 3.11 L/kg','end',MUTED)+text(W-14,118,f.L===1?'full of liquid':f.L===0?'dry':`level ${num(100*f.L,0)}%`,'end',BLUE)+line(X(100),Y(0),X(374)+6,Y(0),INK,1.6)+line(X(100),Y(0),X(100),Y(1)-6,INK,1.6)+text(X(100)-5,Y(1)+5,'full','end',MUTED)+text(X(100)-5,Y(0)+3,'dry','end',MUTED)+[100,200,300].map(T=>text(X(T),Y(0)+20,T,'middle',MUTED)).join('')+text(X(374),Y(0)+20,'°C','end',MUTED)+line(X(100),Y(s.f),X(374),Y(s.f),MUTED,1.1,dash)+pathOf(c,BLUE,3)+rail(.05,.8,W).draw(350,'Water in the tank at 100 °C',num(100*s.f,0)+'%','5%','80%');
 },
 grips(s,W){return [grip('T',PAD+(s.T-100)/274*(W-2*PAD),258-this.facts(s).L*92,'Temperature',num(s.T,0)+' °C'),grip('f',rail(.05,.8,W).at(s.f),350,'Water at the start',num(100*s.f,0)+'%')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(100+(x-PAD)/(W-2*PAD)*274,2),100,374)}:{...s,f:clamp(snap(rail(.05,.8,W).of(x),.01),.05,.8)}},
 says(s){const f=this.facts(s);return `Volume and mass are fixed, so v = ${num(1000*f.v,2)} L/kg all the time. ${f.L===1?'The water has grown until it fills the tank. Heat it further, and the pressure jumps. Such a tank bursts.':f.L===0?'The last drop has gone.':f.v<.00311?'This is less than the critical value. The growing water wins, and the level rises until the tank is full.':'This is more than the critical value. The evaporation wins, and the level falls in the end.'}`},
 goals:[{text:'Heat a tank until it is full of liquid.',done(s){return rigidLab.facts(s).L===1}},{text:'Choose the water so that the tank gets dry before 340 °C.',done(s){return s.T<340&&rigidLab.facts(s).L===0}}],
};

const valveLab={
 title:'Measure how wet the steam is',hint:'Drag x before the valve. Then change the pressure there.',height:()=>400,start:{x:.98,p:1000},demo:u=>({x:snap(mix(1,.9,wave(u)),.002),p:1000}),
 facts({x,p}){const s=satP(p),h=s.hf+x*(s.hg-s.hf);return {s,h,T:h>2675?99.6+(h-2675)/2.06:99.6,ok:h>2685}},
 draw(s,W){
  const f=this.facts(s),y=84,c=W/2;return rect(14,y-22,c-24,44,BLUE,.18)+rect(c+10,y-22,W-24-c,44,WARM,.18)+area([[c-10,y-22],[c,y-5],[c,y+5],[c-10,y+22]],INK,.8)+area([[c+10,y-22],[c,y-5],[c,y+5],[c+10,y+22]],INK,.8)+Array.from({length:Math.round((1-s.x)*260)},(_,i)=>ball(20+rnd(i,1)*(c-46),y-16+rnd(i,2)*32,2,BLUE,.9)).join('')+(f.ok?'':Array.from({length:6},(_,i)=>ball(c+20+rnd(i,3)*(W-50-c),y-16+rnd(i,4)*32,2,BLUE,.9)).join(''))+arrow(20,y+40,70,y+40,INK,2)+text(14,34,`${lead(s.p)} kPa, ${num(f.s.T,0)} °C`,'start',BLUE)+text(W-14,34,`100 kPa, ${num(f.T,0)} °C`,'end',WARM)+text(c,y+45,`h = ${num(f.h,0)} on both sides`,'middle')+bar(W,176,'h of the steam',clamp((f.h-2400)/420,0,1),f.ok?BLUE:WARM,f.ok?`${num(f.h-2675,0)} kJ/kg above dry`:'too low')+rail(.88,1,W).draw(258,'x before the valve',num(s.x,3),'0.88','1')+rail(2.4,4,W).draw(330,'Pressure before the valve',lead(s.p)+' kPa','250','10 000 kPa');
 },
 grips(s,W){return [grip('x',rail(.88,1,W).at(s.x),258,'x',num(s.x,3)),grip('p',rail(2.4,4,W).at(log(s.p)),330,'Pressure',lead(s.p)+' kPa')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap(rail(.88,1,W).of(x),.002),.88,1)}:{...s,p:Number((10**clamp(snap(rail(2.4,4,W).of(x),.02),2.4,4)).toPrecision(3))}},
 says(s){const f=this.facts(s);return f.ok?`A valve keeps h. Behind it, the steam is dry and hotter than 99.6 °C. So its T tells h = ${num(f.h,0)} kJ/kg. Go back: x = (${num(f.h,0)} − ${num(f.s.hf,0)})/(${num(f.s.hg,0)} − ${num(f.s.hf,0)}) = ${num(s.x,3)}.`:'The steam behind the valve is still wet or just dry. The thermometer shows 99.6 °C, and this says nothing about h. Take some water out with a separator first.'},
 goals:[{text:'Find the wettest steam of 1000 kPa that you can still measure.',done(s){const f=valveLab.facts(s);return Math.abs(s.p-1000)<30&&f.ok&&s.x<=.958}},{text:'Find steam with x = 1 that makes 140 °C or more behind the valve.',done(s){return s.x===1&&valveLab.facts(s).T>=140}}],
};

const slopeLab={
 title:'The boiling line becomes straight',hint:'Drag the two states along the line.',height:()=>380,start:{a:60,b:120},demo:u=>({a:60,b:snap(mix(70,200,wave(u)),2)}),
 facts({a,b}){const p=satT(a).p,q=satT(b).p,k=Math.log(q/p)/(1/(a+273.15)-1/(b+273.15));return {p,q,k,L:k*.4615}},
 draw(s,W){
  const X=T=>PAD+(1/293-1/(T+273.15))/(1/293-1/500)*(W-2*PAD),Y=p=>264-(log(p)-.2)/3.4*220,f=this.facts(s),A=[X(s.a),Y(f.p)],B=[X(s.b),Y(f.q)];
  return line(X(20),Y(1.585),X(226),Y(1.585),INK,1.6)+line(X(20),Y(1.585),X(20),Y(4000),INK,1.6)+[10,100,1000].map(p=>text(X(20)-5,Y(p)+5,p,'end',MUTED)).join('')+[20,60,100,160,220].map(T=>text(X(T),Y(1.585)+20,T,'middle',MUTED)).join('')+text(X(226),Y(1.585)+42,'°C, drawn in steps of 1/T','end',MUTED)+text(X(20)+8,Y(4000)+4,'p in kPa','start',MUTED)+pathOf(Array.from({length:52},(_,i)=>[X(20+4*i),Y(satT(20+4*i).p)]),BLUE,3)+line(...A,B[0],A[1],MUTED,1.3,dash)+line(B[0],A[1],...B,MUTED,1.3,dash)+line(...A,...B,WARM,2)+text(14,336,`Slope L/R = ${num(f.k,0)} K`,'start')+text(14,362,`so L = ${num(f.L,0)} kJ/kg`,'start',WARM)+text(W-14,336,`${lead(f.p)} → ${lead(f.q)} kPa`,'end',MUTED);
 },
 grips(s,W){const X=T=>PAD+(1/293-1/(T+273.15))/(1/293-1/500)*(W-2*PAD),Y=p=>264-(log(p)-.2)/3.4*220,f=this.facts(s);return [grip('a',X(s.a),Y(f.p),'First state',num(s.a,0)+' °C'),grip('b',X(s.b),Y(f.q),'Second state',num(s.b,0)+' °C')]},
 move(s,id,x,y,W){const T=snap(1/(1/293-(x-PAD)/(W-2*PAD)*(1/293-1/500))-273.15,2);return id==='a'?{...s,a:clamp(T,20,s.b-10)}:{...s,b:clamp(Number.isFinite(T)&&T>-200?T:220,s.a+10,220)}},
 says(s){const f=this.facts(s);return `With ln p upwards and 1/T to the side, the boiling line is almost straight. Its slope is −L/R. So two measurements of p and T give the heat of evaporation: ${num(f.k,0)} × 0.4615 = ${num(f.L,0)} kJ/kg, without measuring any heat. The table has ${num(satT((s.a+s.b)/2).hg-satT((s.a+s.b)/2).hf,0)} in the middle of your step.`},
 goals:[{text:'Measure between 90 °C and 110 °C or closer.',done:s=>s.a>=88&&s.b<=112},{text:'Find a step whose L is 5% or more above the table value in its middle. Go to high pressure.',done(s){const f=slopeLab.facts(s),m=satT((s.a+s.b)/2);return f.L>1.05*(m.hg-m.hf)}}],
};

const mixLab={
 title:'Let steam into cold water',hint:'Drag the mass of steam. Then change the water.',height:()=>380,start:{m:.5,w:10},demo:u=>({m:snap(3*wave(u),.05),w:10}),
 facts({m,w}){const h=(w*83.9+m*2675)/(w+m);return {h,T:Math.min(99.6,h/4.19),only:20+m*2258/(w*4.19),full:h>=417.5}},
 draw(s,W){
  const f=this.facts(s),c=W/2,H=(s.w+Math.min(s.m,3))*5.6;return vessel(c-60,170,120,120,H/120,f.full?14:0,0)+line(c,18,c,170-H+18,INK,7)+line(c,18,c,170-H+18,WARM,3)+Array.from({length:Math.round(s.m*6)},(_,i)=>`<circle cx="${n(c-16+32*rnd(i,6))}" cy="${n(170-H+14+rnd(i,7)*Math.max(4,H-24))}" r="3" fill="var(--paper)" stroke="${WARM}" stroke-width="1.2"/>`).join('')+text(14,40,num(f.T,1)+' °C','start',WARM)+text(W-14,40,`${num(s.w+s.m,2)} kg`,'end',BLUE)+bar(W,212,'Water temperature',f.T/100,WARM,f.full?'boils: steam gets through':num(f.T,1)+' °C')+rail(0,3,W).draw(274,'Steam of 100 kPa',num(s.m,2)+' kg','0','3 kg')+rail(5,20,W).draw(340,'Water of 20 °C',num(s.w,0)+' kg','5 kg','20 kg');
 },
 grips(s,W){return [grip('m',rail(0,3,W).at(s.m),274,'Steam',num(s.m,2)+' kg'),grip('w',rail(5,20,W).at(s.w),340,'Water',num(s.w,0)+' kg')]},
 move(s,id,x,y,W){return id==='m'?{...s,m:clamp(snap(rail(0,3,W).of(x),.05),0,3)}:{...s,w:clamp(snap(rail(5,20,W).of(x),1),5,20)}},
 says(s){const f=this.facts(s);return f.full?'The water has reached its boiling point. More steam passes through without condensing.':`Energy: (${num(s.w,0)} × 83.9 + ${num(s.m,2)} × 2675)/${num(s.w+s.m,2)} = ${num(f.h,0)} kJ/kg, so T = ${num(f.T,1)} °C. The heat of condensing alone would give ${num(Math.min(f.only,100),0)} °C. The hot water from the steam adds the rest.`},
 goals:[{text:'Heat 10 kg of water to 60 °C.',done(s){return s.w===10&&Math.abs(mixLab.facts(s).T-60)<1.5}},{text:'Bring 5 kg of water to its boiling point.',done(s){return s.w===5&&mixLab.facts(s).full}}],
};

const seedLab={
 title:'How does a bubble begin?',hint:'Drag the size of the hole in the wall. Drag how hot the wall is.',height:()=>420,start:{r:1,d:5},demo:u=>({r:1,d:snap(mix(2,30,wave(u)),.5)}),
 // r: µm as power of ten; d: K above 100 °C; 2σ/r against the pressure of steam at the wall
 facts({r,d}){const R=10**r,push=satT(100+d).p-101.42,hold=2*.0589/R*1000;return {R,push,hold,go:push>hold}},
 draw(s,W){
  const f=this.facts(s),c=W/2,y=164,w=6+f.R*.32,R=f.go?34:w;return rect(0,y,W,34,MUTED,.5)+rect(0,20,W,y-20,BLUE,.14)+area([[c-w,y],[c+w,y],[c,y+22]],WARM,.6)+(f.go?`<circle cx="${n(c)}" cy="${n(y-R*.8)}" r="${n(R)}" fill="var(--paper)" stroke="${WARM}" stroke-width="2.4"/>`+arrow(c-16,y-R*.8-22,c-16,y-R*.8-50,INK,2)+arrow(c+16,y-R*.8-22,c+16,y-R*.8-50,INK,2):`<path d="M${n(c-w)} ${y}A${n(w*1.1)} ${n(w*1.1)} 0 0 1 ${n(c+w)} ${y}" fill="var(--paper)" stroke="${WARM}" stroke-width="2.4"/>`)+text(14,44,f.go?'The bubble grows':'Nothing happens','start',f.go?WARM:BLUE)+bar(W,228,'Steam pushes outwards',clamp(f.push/200,0,1),WARM,num(f.push,1)+' kPa')+bar(W,276,'Surface pulls inwards',clamp(f.hold/200,0,1),BLUE,num(f.hold,1)+' kPa')+rail(0,2,W).draw(326,'Radius of the hole',lead(f.R)+' µm','1 µm','100 µm')+rail(0,30,W).draw(392,'Wall above 100 °C',num(s.d,1)+' K','0','30 K');
 },
 grips(s,W){return [grip('r',rail(0,2,W).at(s.r),326,'Hole',lead(10**s.r)+' µm'),grip('d',rail(0,30,W).at(s.d),392,'Wall above 100 °C',num(s.d,1)+' K')]},
 move(s,id,x,y,W){return id==='r'?{...s,r:clamp(snap(rail(0,2,W).of(x),.05),0,2)}:{...s,d:clamp(snap(rail(0,30,W).of(x),.5),0,30)}},
 says(s){const f=this.facts(s);return `The skin of a small bubble pulls it together with 2σ/r = ${num(f.hold,1)} kPa. ${f.go?'The steam pushes harder, so the bubble grows and rises.':'The steam is still too weak. A hotter wall or a larger hole would start the bubble.'} In a very smooth and clean cup, the holes are missing. Then water can get far hotter than 100 °C and boil over at once.`},
 goals:[{text:'Start a bubble in a hole of 3 µm or less.',done(s){const f=seedLab.facts(s);return f.go&&f.R<=3.01}},{text:'Start a bubble with a wall only 1 K too hot.',done(s){return seedLab.facts(s).go&&s.d<=1}}],
};

const voidLab={
 title:'Steam between fuel rods',hint:'Drag x. Drag how much faster the steam flows.',height:()=>410,start:{x:.1,S:2},demo:u=>({x:snap(.3*wave(u),.005),S:2}),
 facts({x,S}){const s=satP(7000);return {r:s.vg/s.vf,a:x===0?0:1/(1+S*(1-x)/x*s.vf/s.vg)}},
 draw(s,W){
  const f=this.facts(s),x0=60,w=W-120,X=x=>PAD+x/.3*(W-2*PAD),Y=a=>294-a*96,c=S=>Array.from({length:61},(_,i)=>[X(i/200),Y(this.facts({x:i/200,S}).a)]),N=Math.round(f.a*52);let o='';for(let i=0;i<N;i++)o+=`<circle cx="${n(x0+10+rnd(i,1)*(w-20))}" cy="${n(34+rnd(i,2)*116)}" r="${n(5+5*rnd(i,3))}" fill="var(--paper)" stroke="${WARM}" stroke-width="1.2" fill-opacity=".9"/>`;
  return rect(x0,24,w,134,BLUE,.35)+o+rect(x0-16,24,16,134,INK,.55)+rect(x0+w,24,16,134,INK,.55)+text(PAD,182,`Steam fills ${num(100*f.a,0)}% of the room`,'start',WARM)+line(X(0),Y(0),X(.3)+6,Y(0),INK,1.6)+line(X(0),Y(0),X(0),Y(1),INK,1.6)+text(X(0)-5,Y(1)+5,'1','end',MUTED)+text(X(.3),Y(0)+20,'x up to 0.3','end',MUTED)+pathOf(c(1),MUTED,1.4)+pathOf(c(s.S),WARM,3)+rail(1,4,W).draw(360,'Steam is faster by',num(s.S)+' times','1','4');
 },
 grips(s,W){return [grip('x',PAD+s.x/.3*(W-2*PAD),294-this.facts(s).a*96,'x',num(s.x,3)),grip('S',rail(1,4,W).at(s.S),360,'Ratio of speeds',num(s.S)+' times')]},
 move(s,id,x,y,W){return id==='x'?{...s,x:clamp(snap((x-PAD)/(W-2*PAD)*.3,.005),0,.3)}:{...s,S:clamp(snap(rail(1,4,W).of(x),.1),1,4)}},
 says(s){const f=this.facts(s);return `At 7 MPa, steam takes ${num(f.r,0)} times the room of water. So a mass share of ${num(s.x,3)} fills ${num(100*f.a,0)}% of the channel. Faster steam spends less time in it, so it fills less room. More power makes more steam, less water slows the neutrons down, and the power falls again. This keeps a boiling water reactor calm.`},
 goals:[{text:'Fill half of the channel with steam at equal speeds.',done(s){return s.S===1&&Math.abs(voidLab.facts(s).a-.5)<.04}},{text:'Get below 60% steam at x = 0.15.',done(s){return Math.abs(s.x-.15)<.006&&voidLab.facts(s).a<.6}}],
};
export const steamLabs={'steam-kettle':kettleLab,'steam-map':mapLab,'steam-share':shareLab,'steam-dome':domeLab,'steam-cooker':cookerLab,'steam-step':stepLab,'steam-rigid':rigidLab,'steam-valve':valveLab,'steam-slope':slopeLab,'steam-mix':mixLab,'steam-seed':seedLab,'steam-void':voidLab};
