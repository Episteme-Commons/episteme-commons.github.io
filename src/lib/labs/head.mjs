// Figures to play with for Bernoulli's equation: shares of energy, Pitot tube, energy line, direction of flow, pumps, jets, siphon, Venturi, weirs, bends, gauges, suction and best power.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num,glow,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {ball,rail} from './metal.mjs';
import {axes} from './flow.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k),D=180/Math.PI,G=9.81;
const S=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" stroke="${INK}"/>`;

const payLab={
 title:'Three shares, one sum',hint:'Drag the middle of the pipe: up, down or narrower.',height:()=>340,start:{z:0,d:100},demo:u=>({z:snap(mix(0,2,wave(u)),.1),d:snap(mix(100,60,wave(u)),1)}),
 // Start: 100 mm, 4 m/s, 50 kPa, height 0
 facts({z,d}){const v=4*(100/d)**2,k=v*v/2,h=G*z;return {v,k,h,p:58-k-h}},
 draw(s,W){const f=this.facts(s),m=q=>S((q-.12)/.3)*(1-S((q-.72)/.22)),X=q=>12+q*(W-24),Y=q=>104-24*s.z*m(q),R=q=>24*(1-(1-s.d/100)*m(q)),P=range(0,1,60),up=P.map(q=>[X(q),Y(q)-R(q)]),lo=P.map(q=>[X(q),Y(q)+R(q)]);let o=area([...up,...[...lo].reverse()],BLUE,.2,'none')+pathOf(up,INK,4)+pathOf(lo,INK,4)+line(12,104,W-12,104,MUTED,1,dash)+arrow(20,104,44,104,BLUE,3)+arrow(X(.57)-3*f.v,Y(.57),X(.57)+3*f.v,Y(.57),BLUE,3);const x=20,w=W-40,k=w/60,a=Math.max(0,f.p)*k;o+=text(20,172,'in the middle, in kPa','start',MUTED)+rect(x,182,a,24,BLUE,.6)+rect(x+a,182,f.k*k,24,WARM,.7)+rect(x+a+f.k*k,182,f.h*k,24,INK,.6);return o+text(20,234,`pressure ${num(f.p,1)}`,'start',BLUE)+text(20,256,`motion ${num(f.k,1)}`,'start',WARM)+text(20,278,`height ${num(f.h,1)}`,'start')+text(W-14,234,'sum 58, always','end')+text(W-14,256,`${num(f.v,1)} m/s`,'end',WARM)+text(20,320,`diameter ${num(s.d,0)} mm, ${num(s.z,1)} m up`,'start')},
 grips(s,W){return [grip('z',12+.57*(W-24)-26,104-24*s.z,'Height',num(s.z,1)+' m'),grip('d',12+.57*(W-24)+26,104-24*s.z-24*s.d/100,'Width',num(s.d,0)+' mm')]},
 move(s,id,x,y){if(id==='z')return {...s,z:clamp(snap((104-y)/24,.1),0,2.8)};return {...s,d:clamp(snap((104-24*s.z-y)/24*100,1),64,100)}},
 says(s){const f=this.facts(s);return `The pressure pays for speed and height. ${f.p<0?'Now it is below the pressure of the air.':s.z===0&&s.d===100?'Here, nothing has changed yet.':`Of the first 50 kPa, ${num(f.p,1)} are left.`} The speed is not free to choose: the width decides it.`},
 goals:[{text:'Bring the pressure below that of the air.',done(s){return payLab.facts(s).p<0}},{text:'Halve the pressure with the height alone.',done(s){return s.d===100&&Math.abs(payLab.facts(s).p-25)<1.1}}],
};

const pitotLab={
 title:'Read the speed from a height',hint:'Drag the speed of the stream.',height:()=>320,start:{v:1.5},demo:u=>({v:snap(mix(0,3.4,wave(u)),.05)}),
 facts:({v})=>({h:v*v/2/G}),
 draw(s,W){const f=this.facts(s),y=150,k=180,h=f.h*k,a=W*.35,b=W*.62;let o=rect(10,y,W-20,60,BLUE,.22).replace(/stroke="[^"]*"/,'stroke="none"')+line(10,y,W-10,y,BLUE,2)+line(10,y+60,W-10,y+60,INK,5);for(const q of [14,30,46])o+=arrow(18,y+q,20+s.v*20,y+q,BLUE,2.4);
  o+=pathOf([[a-6,24],[a-6,y+34]],INK,3)+pathOf([[a+6,24],[a+6,y+34]],INK,3)+rect(a-5,y,10,34,BLUE,.6).replace(/stroke="[^"]*"/,'stroke="none"');o+=pathOf([[b+6,24],[b+6,y+36],[b-24,y+36]],INK,3)+pathOf([[b-6,24],[b-6,y+24],[b-24,y+24]],INK,3)+rect(b-5,y-h,10,h+30,BLUE,.6).replace(/stroke="[^"]*"/,'stroke="none"');if(h>4)o+=line(b+10,y-h,b+30,y-h,WARM,2)+arrow(b+24,y,b+24,y-h,WARM,3);return o+text(b+36,Math.min(y-8,y-h/2+4),`${num(f.h*1000,0)} mm`,'start',WARM)+rail(0,3.5,W).draw(268,'Speed of the stream',num(s.v,2)+' m/s','0','3.5 m/s')},
 grips(s,W){return [grip('v',rail(0,3.5,W).at(s.v),268,'Speed',num(s.v,2)+' m/s')]},
 move(s,id,x,y,W){return {v:clamp(snap(rail(0,3.5,W).of(x),.05),0,3.5)}},
 says(s){const f=this.facts(s);return `The left tube feels only the pressure of the water. In the right one, the water stops at the mouth and gives its motion as pressure. It rises by V²/(2g) = ${num(f.h*1000,0)} mm. Double the speed gives four times the height, so slow flows are hard to read.`},
 goals:[{text:'Find the speed that lifts the water by 200 mm.',done(s){return Math.abs(pitotLab.facts(s).h-.2)<.007}},{text:'Find where the reading falls below 5 mm although the water moves.',done(s){return s.v>0&&pitotLab.facts(s).h<.005}}],
};

const lineLab={
 title:'The energy line of a pumped pipe',hint:'Drag the flow. Then set the pump.',height:()=>400,start:{Q:20,H:16},demo:u=>({Q:snap(mix(4,34,wave(u)),1),H:16}),
 // Tank level 12 m, pipe 100 mm, 200 m long, f = 0.02, pump at the middle
 facts({Q,H}){const V=Q/1000/(Math.PI*.0025),v=V*V/2/G,l=40*v/2;return {V,v,l,before:12-l,after:12-l+H,end:12-2*l+H}},
 draw(s,W){const f=this.facts(s),x0=52,x1=W-14,m=(x0+x1)/2,Y=h=>224-h*6;const E=[[x0,Y(12)],[m,Y(f.before)],[m,Y(f.after)],[x1,Y(f.end)]];return rect(10,Y(12),x0-10,Y(0)-Y(12)+6,BLUE,.3)+line(10,Y(12)-10,10,Y(0)+6,INK,3)+line(x0,Y(0)-6,x1,Y(0)-6,INK,3)+line(10,Y(0)+6,x1,Y(0)+6,INK,3)+`<circle cx="${n(m)}" cy="${Y(0)}" r="13" fill="${WARM}" stroke="${INK}" stroke-width="2"/>`+pathOf(E,WARM,3.4)+pathOf(E.map(p=>[p[0],p[1]+f.v*6]),BLUE,2.4)+text(x1,34,'energy line','end',WARM)+text(x1,54,'pressure and height','end',BLUE)+text(20,262,`speed ${num(f.V,1)} m/s`,'start')+text(W-14,262,`at the end ${num(f.end,1)} m`,'end',WARM)+rail(2,40,W).draw(314,'Flow',num(s.Q,0)+' l/s','','')+rail(0,24,W).draw(376,'Head of the pump',num(s.H,0)+' m','','')},
 grips(s,W){return [grip('Q',rail(2,40,W).at(s.Q),314,'Flow',num(s.Q,0)+' l/s'),grip('H',rail(0,24,W).at(s.H),376,'Pump',num(s.H,0)+' m')]},
 move(s,id,x,y,W){return id==='Q'?{...s,Q:clamp(snap(rail(2,40,W).of(x),1),2,40)}:{...s,H:clamp(snap(rail(0,24,W).of(x),1),0,24)}},
 says(s){const f=this.facts(s);return `The line falls by ${num(2*f.l,1)} m through friction and jumps by ${num(s.H,0)} m at the pump. The blue line lies V²/(2g) = ${num(f.v,2)} m lower. ${f.end<f.v?'At the end, not enough is left for this flow. In reality, less would flow.':f.before-f.v<0?'Before the pump, the pressure is below that of the air.':'The energy line never rises by itself.'}`},
 goals:[{text:'Bring as much head to the end as the tank had at the start.',done(s){return Math.abs(lineLab.facts(s).end-12)<.6&&s.Q>=10&&s.H>0}},{text:'Bring the pressure in front of the pump below that of the air.',done(s){const f=lineLab.facts(s);return f.before-f.v<0}}],
};

const wayLab={
 title:'Which way does the water run?',hint:'Drag both ends up and down. Set both pressures.',height:()=>390,start:{a:1,b:4,p:60,q:20},demo:u=>({a:1,b:snap(mix(1,8,wave(u)),.5),p:60,q:20}),
 facts:({a,b,p,q})=>({A:a+p/G,B:b+q/G}),
 draw(s,W){const f=this.facts(s),x0=60,x1=W-60,Y=h=>214-h*11,g=f.A-f.B;let o=line(x0,Y(s.a),x1,Y(s.b),INK,22)+line(x0,Y(s.a),x1,Y(s.b),'var(--paper)',15)+line(x0,Y(s.a),x1,Y(s.b),BLUE,8)+line(10,Y(0)+12,W-10,Y(0)+12,MUTED,2);for(const [x,z,H] of [[x0,s.a,f.A],[x1,s.b,f.B]])o+=line(x,Y(z)-10,x,Y(H),BLUE,7)+line(x-13,Y(H),x+13,Y(H),WARM,4);o+=line(x0+13,Y(f.A),x1-13,Y(f.B),WARM,2,dash);if(Math.abs(g)>.05){const t=g>0?1:-1,mx=(x0+x1)/2,my=(Y(s.a)+Y(s.b))/2,l=Math.hypot(x1-x0,Y(s.b)-Y(s.a)),ux=(x1-x0)/l*t,uy=(Y(s.b)-Y(s.a))/l*t;o+=arrow(mx-26*ux,my+26-26*uy,mx+26*ux,my+26+26*uy,WARM,5)}return o+text(20,256,`left ${num(f.A,1)} m`,'start',WARM)+text(W-14,256,`right ${num(f.B,1)} m`,'end',WARM)+rail(0,100,W).draw(310,'Pressure on the left',num(s.p,0)+' kPa','','')+rail(0,100,W).draw(368,'Pressure on the right',num(s.q,0)+' kPa','','')},
 grips(s,W){return [grip('a',60,214-s.a*11,'Left end',num(s.a,1)+' m'),grip('b',W-60,214-s.b*11,'Right end',num(s.b,1)+' m'),grip('p',rail(0,100,W).at(s.p),310,'Pressure left',num(s.p,0)+' kPa'),grip('q',rail(0,100,W).at(s.q),368,'Pressure right',num(s.q,0)+' kPa')]},
 move(s,id,x,y,W){return id==='a'||id==='b'?{...s,[id]:clamp(snap((214-y)/11,.5),0,8)}:{...s,[id]:clamp(snap(rail(0,100,W).of(x),5),0,100)}},
 says(s){const f=this.facts(s),g=f.A-f.B;return Math.abs(g)<=.05?'Both heads are equal. The water stands still.':`Height plus pressure head: ${num(f.A,1)} m on the left, ${num(f.B,1)} m on the right. So the water runs to the ${g>0?'right':'left'}. ${g*(s.a-s.b)<0?'It runs uphill!':''} ${g*(s.p-s.q)<0?'It runs towards the higher pressure!':''}`},
 goals:[{text:'Let the water run downhill towards the higher pressure.',done(s){const f=wayLab.facts(s),g=f.A-f.B;return Math.abs(g)>.1&&g*(s.p-s.q)<0}},{text:'Let the water run to the left.',done(s){const f=wayLab.facts(s);return f.A<f.B-.1}}],
};

const liftLab={
 title:'What does a pump really work for?',hint:'Drag the upper tank. Then change the pipe.',height:()=>400,start:{z:15,d:80},demo:u=>({z:15,d:snap(mix(60,150,wave(u)),5)}),
 // 15 l/s, 100 m pipe, f = 0.02, efficiency 70 %
 facts({z,d}){const V=.015/(Math.PI*(d/1000)**2/4),v=V*V/2/G,l=.02*100/(d/1000)*v,H=z+v+l,P=G*.015*H;return {V,v,l,H,P,M:P/.7}},
 draw(s,W){const f=this.facts(s),Y=h=>200-h*5.4,x=W-74,w=3+s.d/14;return rect(10,Y(0),76,24,BLUE,.35)+line(10,Y(0),86,Y(0),BLUE,2)+pathOf([[70,Y(0)+10],[70+30,Y(0)+10],[W/2,Y(0)+10],[W/2,Y(s.z)-8],[x+14,Y(s.z)-8]],INK,w)+`<circle cx="${n(W/2-34)}" cy="${n(Y(0)+10)}" r="14" fill="${WARM}" stroke="${INK}" stroke-width="2"/>`+rect(x,Y(s.z),64,24,BLUE,.35)+line(x,Y(s.z),x,Y(s.z)+24,INK,3)+line(x+64,Y(s.z),x+64,Y(s.z)+24,INK,3)+text(20,40,`${num(f.V,1)} m/s`,'start',BLUE)+text(20,60,'15 l/s','start',MUTED)+(()=>{const k=(W-40)/60,a=s.z*k,b=f.l*k,c=f.v*k;return text(20,254,'head in m','start',MUTED)+text(W-14,254,`${num(f.H,1)} m, motor ${num(f.M,1)} kW`,'end')+rect(20,264,Math.min(a,W-40),18,INK,.6)+rect(20+a,264,Math.max(0,Math.min(b,W-40-a)),18,WARM,.75)+rect(Math.min(W-22,20+a+b),264,Math.max(1,Math.min(c,W-20-Math.min(W-22,20+a+b))),18,BLUE,.8)+text(20,304,`height ${num(s.z,0)}`,'start')+text(W/2,304,`friction ${num(f.l,1)}`,'middle',WARM)+text(W-14,304,`motion ${num(f.v,2)}`,'end',BLUE)})()+rail(60,200,W).draw(362,'Diameter of the pipe',num(s.d,0)+' mm','60','200 mm')},
 grips(s,W){return [grip('z',W-42,200-s.z*5.4,'Upper tank',num(s.z,0)+' m'),grip('d',rail(60,200,W).at(s.d),362,'Pipe',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap((200-y)/5.4,1),2,28)}:{...s,d:clamp(snap(rail(60,200,W).of(x),5),60,200)}},
 says(s){const f=this.facts(s);return `Only ${num(100*s.z/f.H,0)}% of the head lifts the water. ${f.l>s.z?'Most of it fights the friction. A wider pipe would pay off soon.':f.l>.2*s.z?'The friction still costs much.':'The friction costs little now.'} Friction falls with the fifth power of the diameter.`},
 goals:[{text:'Lift by 15 m with a motor below 3.4 kW.',done(s){return s.z===15&&liftLab.facts(s).M<3.4}},{text:'Make friction as large as the height.',done(s){const f=liftLab.facts(s);return Math.abs(f.l/s.z-1)<.12}}],
};

const reachLab={
 title:'Which hole throws the water farthest?',hint:'Drag the hole up and down. Then change the level.',height:()=>330,start:{z:.2,H:1},demo:u=>({z:snap(mix(.05,.95,wave(u)),.02),H:1}),
 facts:({z,H})=>({V:Math.sqrt(2*G*Math.max(0,H-z)),x:2*Math.sqrt(Math.max(0,z*(H-z))),t:Math.sqrt(2*z/G)}),
 draw(s,W){const f=this.facts(s),k=Math.min(190,(W-90)/1.12),x0=70,y0=236,J=z=>range(0,1,24).map(t=>{const T=Math.sqrt(2*z/G)*t;return [x0+k*Math.sqrt(2*G*Math.max(0,s.H-z))*T,y0-k*(z-G*T*T/2)]});let o=rect(12,y0-k*s.H,x0-12,k*s.H,BLUE,.3).replace(/stroke="[^"]*"/,'stroke="none"')+line(12,y0-k*s.H,x0,y0-k*s.H,BLUE,3)+line(12,y0-k*1.08,12,y0,INK,4)+line(x0,y0-k*1.08,x0,y0-k*s.z-4,INK,4)+line(x0,y0-k*s.z+4,x0,y0,INK,4)+line(10,y0,W-8,y0,INK,5);for(const q of [.1,.3,.5,.7,.9])o+=pathOf(J(q*s.H),MUTED,1);return o+pathOf(J(s.z),BLUE,4)+dot(x0+k*f.x,y0,WARM)+text(20,276,`leaves with ${num(f.V,1)} m/s`,'start',BLUE)+text(W-14,276,`lands at ${num(f.x,2)} m`,'end',WARM)+text(20,302,`flies for ${num(f.t,2)} s`,'start')},
 grips(s,W){const k=Math.min(190,(W-90)/1.12);return [grip('z',70,236-k*s.z,'Hole',num(s.z,2)+' m'),grip('H',30,236-k*s.H,'Level',num(s.H,2)+' m')]},
 move(s,id,x,y,W){const k=Math.min(190,(W-90)/1.12),v=snap((236-y)/k,.02);if(id==='H'){const H=clamp(v,.3,1);return {H,z:Math.min(s.z,H)}}return {...s,z:clamp(v,0,s.H)}},
 says(s){const f=this.facts(s);return `A low hole gives a fast jet, but it lands at once. A high hole gives a long fall, but a slow jet. Here ${num(f.V,1)} m/s × ${num(f.t,2)} s = ${num(f.x,2)} m. ${Math.abs(s.z-s.H/2)<.021?'Half way up is best, and the jet lands as far away as the tank is full.':'A hole as far above the middle as this one is below it lands at the same place.'}`},
 goals:[{text:'Throw the water as far as possible.',done(s){return s.H===1&&Math.abs(s.z-.5)<.021}},{text:'Find the other hole that lands where the one at 0.2 m does.',done:s=>s.H===1&&Math.abs(s.z-.8)<.011}],
};

const siphonLab={
 title:'How high may a siphon climb?',hint:'Drag the top of the hose. Then drag its end.',height:()=>370,start:{t:1.5,e:3},demo:u=>({t:snap(mix(.5,5,wave(u)),.1),e:3}),
 // Heights from the level of the tank; hose without friction; air 101.3 kPa; vapour 2.3 kPa
 facts:({t,e})=>({V:Math.sqrt(2*G*Math.max(0,e)),p:101.3-G*(t+Math.max(0,e))}),
 draw(s,W){const f=this.facts(s),k=17,y0=132,Y=h=>y0-h*k,a=70,b=W*.62,ok=f.p>2.3&&s.e>0;let o=rect(14,y0,92,60,BLUE,.3)+line(14,y0,106,y0,BLUE,3)+line(14,y0-12,14,y0+60,INK,4)+line(106,y0-12,106,y0+60,INK,4);const P=[[a,y0+44],...range(0,1,30).map(q=>{const A=Math.PI*(1-q);return [(a+b)/2+(b-a)/2*Math.cos(A),mix(y0-6,Y(s.t),Math.sin(A))]}),[b,Y(-s.e)]];if(s.e<=0)P[P.length-1]=[b,Y(-s.e)];o+=pathOf(P,INK,11)+pathOf(P,ok?BLUE:'var(--paper)',6);if(ok)o+=line(b,Y(-s.e),b,Math.min(296,Y(-s.e)+16),BLUE,5);o+=line(a,y0,b+20,y0,MUTED,1,dash);if(f.p<=2.3)for(const q of [-14,0,14])o+=dot((a+b)/2+q,Y(s.t)+2,'var(--paper)',4);return o+text(W-14,40,ok?`${num(f.V,1)} m/s`:'it stops','end',ok?BLUE:WARM)+bar(W,330,'Pressure at the top',Math.max(0,f.p)/101.3,f.p>2.3?BLUE:WARM,f.p>2.3?num(f.p,0)+' kPa':'the water boils')},
 grips(s,W){return [grip('t',(70+W*.62)/2,132-17*s.t,'Top',num(s.t,1)+' m'),grip('e',W*.62,132+17*s.e,'End',num(s.e,1)+' m')]},
 move(s,id,x,y){return id==='t'?{...s,t:clamp(snap((132-y)/17,.1),.3,6.6)}:{...s,e:clamp(snap((y-132)/17,.1),0,8)}},
 says(s){const f=this.facts(s);return s.e<=0?'The end is as high as the level. Nothing drives the water.':f.p<=2.3?'The pressure at the top has reached the vapour pressure. The water boils, the column breaks, and the siphon stops.':`Only the depth of the end counts for the speed: √(2g·${num(s.e,1)}) = ${num(f.V,1)} m/s. The top does not change it, but there the pressure falls to 101 − 9.81·(${num(s.t,1)} + ${num(s.e,1)}) = ${num(f.p,0)} kPa.`},
 goals:[{text:'Let the water leave with 10 m/s.',done(s){const f=siphonLab.facts(s);return Math.abs(f.V-10)<.12&&f.p>2.3}},{text:'Let the siphon break by raising its top.',done(s){return s.e>0&&siphonLab.facts(s).p<=2.3&&s.t>=5}}],
};

const throatLab={
 title:'Measure the flow with a narrow place',hint:'Drag the throat. Then change the flow.',height:()=>370,start:{d:60,Q:15},demo:u=>({d:snap(mix(90,45,wave(u)),1),Q:15}),
 // Pipe 100 mm, water, height difference between two open tubes
 facts({d,Q}){const V=Q/1000/(Math.PI*.0025),v=V*(100/d)**2;return {V,v,h:(v*v-V*V)/2/G}},
 draw(s,W){const f=this.facts(s),y=184,X=q=>12+q*(W-24),R=q=>30*(1-(1-s.d/100)*S((q-.25)/.2)*(1-S((q-.55)/.35))),P=range(0,1,60),up=P.map(q=>[X(q),y-R(q)]),lo=P.map(q=>[X(q),y+R(q)]),a=X(.13),b=X(.5),k=26,top=40,lb=top+Math.min(f.h,4.4)*k;return area([...up,...[...lo].reverse()],BLUE,.22,'none')+pathOf(up,INK,4)+pathOf(lo,INK,4)+rect(a-5,top,10,y-30-top,BLUE,.6).replace(/stroke="[^"]*"/,'stroke="none"')+rect(b-5,Math.min(lb,y-R(.5)-1),10,Math.max(1,y-R(.5)-lb),BLUE,.6).replace(/stroke="[^"]*"/,'stroke="none"')+[a-6,a+6].map(x=>line(x,20,x,y-30,INK,2)).join('')+[b-6,b+6].map(x=>line(x,20,x,y-R(.5),INK,2)).join('')+line(a+8,top,b+40,top,MUTED,1.2,dash)+(f.h>.15?arrow(b+24,top,b+24,lb,WARM,3):'')+text(b+34,Math.max(top+20,(top+lb)/2+4),f.h>4.4?'too much':`${num(f.h,2)} m`,'start',WARM)+arrow(X(.02),y,X(.02)+6*f.V,y,BLUE,3)+text(20,240,`${num(f.V,1)} m/s`,'start',BLUE)+text(W-14,240,`throat ${num(f.v,1)} m/s`,'end',BLUE)+rail(3,30,W).draw(300,'Flow',num(s.Q,0)+' l/s','3','30 l/s')+text(20,356,`throat ${num(s.d,0)} mm`,'start')},
 grips(s,W){return [grip('d',12+.5*(W-24),184+30*s.d/100,'Throat',num(s.d,0)+' mm'),grip('Q',rail(3,30,W).at(s.Q),300,'Flow',num(s.Q,0)+' l/s')]},
 move(s,id,x,y,W){return id==='d'?{...s,d:clamp(snap((y-184)/30*100,1),40,100)}:{...s,Q:clamp(snap(rail(3,30,W).of(x),1),3,30)}},
 says(s){const f=this.facts(s);return s.d===100?'Without a throat, both tubes show the same level. There is nothing to read.':`In the throat, the water has ${num(f.v,1)} m/s instead of ${num(f.V,1)}. Bernoulli gives a difference of ${num(f.h,2)} m. ${f.h>4.4?'The reading leaves the scale. Take a wider throat.':f.h<.1?'This is hard to read. Take a narrower throat.':'From this height you find the flow. Double the flow gives four times the height.'}`},
 goals:[{text:'With the throat of 60 mm, find the flow that shows 1 m.',done(s){return s.d===60&&Math.abs(throatLab.facts(s).h-1)<.13}},{text:'Choose a throat that shows 0.7 m or more already at 5 l/s.',done(s){const h=throatLab.facts(s).h;return s.Q===5&&h>=.7&&h<=4.4}}],
};

const matchLab={
 title:'Where do pump and pipe agree?',hint:'Close the valve. Then slow the pump down.',height:()=>400,start:{k:1,w:1},demo:u=>({k:snap(mix(1,8,wave(u)),.1),w:1}),
 // Pump H = 40 w² − 0.006 Q²; system H = 10 + 0.0035 k Q², Q in l/s
 facts({k,w}){const Q2=(40*w*w-10)/(.006+.0035*k),Q=Q2>0?Math.sqrt(Q2):0,H=Q?10+.0035*k*Q*Q:0;return {Q,H,P:G*Q*H/1000,low:Q?(10+.0035*Q*Q)/H:0}},
 draw(s,W){const f=this.facts(s),g=axes(W,216,170,0,90,0,50,[30,60,90],[20,40],'flow in l/s','head in m'),q0=Math.sqrt(40*s.w*s.w/.006),q1=Math.min(90,Math.sqrt(38/(.0035*s.k)));return g.svg+pathOf(range(0,Math.min(90,q0),60).map(q=>[g.X(q),g.Y(40*s.w*s.w-.006*q*q)]),BLUE,3)+pathOf(range(0,q1,60).map(q=>[g.X(q),g.Y(10+.0035*s.k*q*q)]),WARM,3)+pathOf(range(0,90,60).map(q=>[g.X(q),g.Y(10+.0035*q*q)]),MUTED,1.4,dash)+(f.Q?dot(g.X(f.Q),g.Y(f.H),INK,6):'')+text(g.X(3),g.Y(40*s.w*s.w)-8,'pump','start',BLUE)+text(g.X(0)+8,g.Y(10)+18,'pipe','start',WARM)+text(20,286,`${num(f.Q,0)} l/s at ${num(f.H,0)} m`,'start')+text(W-14,286,`${num(f.P,1)} kW in the water`,'end',BLUE)+rail(1,10,W).draw(338,'Valve',s.k===1?'open':`${num(s.k,1)} × the friction`,'','')+rail(.4,1.1,W).draw(384,'Speed of the pump',num(100*s.w,0)+'%','','')},
 grips(s,W){return [grip('k',rail(1,10,W).at(s.k),338,'Valve',num(s.k,1)),grip('w',rail(.4,1.1,W).at(s.w),384,'Pump',num(100*s.w,0)+'%')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:clamp(snap(rail(1,10,W).of(x),.1),1,10)}:{...s,w:clamp(snap(rail(.4,1.1,W).of(x),.01),.4,1.1)}},
 says(s){const f=this.facts(s);return !f.Q?'The pump cannot even reach the height of 10 m. Nothing flows.':`The pump gives a head, the pipe needs one. Only at ${num(f.Q,0)} l/s do both agree. ${s.k>1.5?`The valve wastes ${num(100*(1-f.low),0)}% of the head.`:s.w<.95?'The slower pump gives less flow without waste.':'Nothing else has to choose this point: the water finds it by itself.'}`},
 goals:[{text:'Bring the flow to 40 l/s with the valve.',done(s){return s.w===1&&Math.abs(matchLab.facts(s).Q-40)<1.2}},{text:'Bring it to 40 l/s with the speed. Compare the power.',done(s){return s.k===1&&Math.abs(matchLab.facts(s).Q-40)<1.2}}],
};

const curveLab={
 title:'Pressure across a bend',hint:'Drag the point across the channel. Then change the kind of swirl.',height:()=>380,start:{r:1.2,k:0},demo:u=>({r:snap(mix(1,2,wave(u)),.02),k:0}),
 // Inner radius 1 m, outer 2 m, 4 m/s at r = 1 (free) or at r = 2 (forced); pressure in kPa relative to r = 1
 facts({r,k}){const V=q=>k?2*q:4/q,p=k?2*(r*r-1):8*(1-1/(r*r));return {V:V(r),p,B:p+V(r)**2/2,B0:V(1)**2/2}},
 draw(s,W){const f=this.facts(s),cx=20,cy=196,R=84,A=q=>range(0,Math.PI/2,30).map(a=>[cx+R*q*Math.cos(a),cy-R*q*Math.sin(a)]);let o=area([...A(1),...[...A(2)].reverse()],BLUE,.18,'none')+pathOf(A(1),INK,4)+pathOf(A(2),INK,4);for(const q of [1.12,1.37,1.62,1.88]){const v=s.k?2*q:4/q,a=Math.PI/4;o+=arrow(cx+R*q*Math.cos(a)-0,cy-R*q*Math.sin(a),cx+R*q*Math.cos(a)-8*v*Math.sin(a),cy-R*q*Math.sin(a)-8*v*Math.cos(a),BLUE,2.4)}const x0=W-84,w=66,Y=p=>170-p*15,X=r=>x0+(r-1)*w;o+=line(x0,Y(0),x0+w,Y(0),INK,1.4)+line(x0,Y(0),x0,Y(6.4),INK,1.4)+pathOf(range(1,2,30).map(r=>[X(r),Y(this.facts({r,k:s.k}).p)]),WARM,3)+dot(X(s.r),Y(f.p),WARM)+text(W-14,58,'pressure','end',WARM);return o+text(20,230,`speed ${num(f.V,1)} m/s`,'start',BLUE)+text(W-14,230,`+${num(f.p,1)} kPa`,'end',WARM)+bar(W,270,"Bernoulli's sum here",f.B/16,INK,`${num(f.B/f.B0,2)} × inside`)+rail(0,1,W).draw(336,'Kind of flow',s.k?'turns like a wheel':'free, V·r constant','','')},
 grips(s,W){return [grip('r',20+84*s.r,196,'Point',num(s.r,2)+' m'),grip('k',rail(0,1,W).at(s.k),336,'Flow',s.k?'wheel':'free')]},
 move(s,id,x,y,W){return id==='k'?{...s,k:rail(0,1,W).of(x)>.5?1:0}:{...s,r:clamp(snap((x-20)/84,.02),1,2)}},
 says(s){const f=this.facts(s);return `The water needs a push to the inside to follow the bend: dp/dr = ρV²/r. So the pressure grows outwards, here by ${num(f.p,1)} kPa. ${s.k?`Speed and pressure both grow. So Bernoulli's sum is not the same on each line: here it is ${num(f.B/f.B0,1)} times that inside.`:"Where the pressure is high, the speed is low. Bernoulli's sum is the same everywhere, because this flow has no vorticity."}`},
 goals:[{text:'Find a flow in which both pressure and speed grow outwards.',done:s=>s.k===1},{text:'In the free flow, find the place with half the speed of the inner wall.',done(s){return s.k===0&&s.r>=1.98}}],
};

const weirLab={
 title:'Measure a stream with a notch',hint:'Drag the water level. Then change the notch.',height:()=>390,start:{h:.15,k:1},demo:u=>({h:snap(mix(.03,.3,wave(u)),.005),k:1}),
 // k = 1: V of 90°, k = 0: 0.5 m wide rectangle; Cd 0.6; h in m, flow in l/s
 facts({h,k}){const c=.6*Math.sqrt(2*G)*1000,Q=k?8/15*c*h**2.5:2/3*c*.5*h**1.5;return {Q,e:k?2.5:1.5,Q2:k?8/15*c*(h*1.1)**2.5:2/3*c*.5*(h*1.1)**1.5}},
 draw(s,W){const f=this.facts(s),cx=W/2,y0=150,k=300,H=.36;const N=s.k?[[cx-k*H,y0-k*H],[cx,y0],[cx+k*H,y0-k*H]]:[[cx-k*.25,y0-k*H],[cx-k*.25,y0],[cx+k*.25,y0],[cx+k*.25,y0-k*H]],w=h=>s.k?k*h:k*.25;let o=area([[14,y0-k*H],...N,[W-14,y0-k*H],[W-14,y0+34],[14,y0+34]],MUTED,.35,'none')+pathOf([[14,y0-k*H],...N,[W-14,y0-k*H]],INK,4)+area(s.k?[[cx-k*s.h,y0-k*s.h],[cx,y0],[cx+k*s.h,y0-k*s.h]]:[[cx-w(0),y0-k*s.h],[cx-w(0),y0],[cx+w(0),y0],[cx+w(0),y0-k*s.h]],BLUE,.45,'none');const g=axes(W,276,70,0,.32,0,250,[.1,.2,.3],[100,200],'level in m','l/s');o+=g.svg+pathOf(range(0,.32,50).map(h=>[g.X(h),g.Y(Math.min(250,this.facts({h,k:s.k}).Q))]),BLUE,3)+dot(g.X(s.h),g.Y(Math.min(250,f.Q)),WARM);return o+text(W-16,218,`${num(f.Q,f.Q<10?1:0)} l/s`,'end',WARM)+rail(0,1,W).draw(366,'Notch',s.k?'V with 90°':'rectangle, 0.5 m wide','','')},
 grips(s,W){return [grip('h',W/2,150-300*s.h,'Level',num(s.h*1000,0)+' mm'),grip('k',rail(0,1,W).at(s.k),366,'Notch',s.k?'V':'rectangle')]},
 move(s,id,x,y,W){return id==='h'?{...s,h:clamp(snap((150-y)/300,.005),.02,.32)}:{...s,k:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return `${num(f.Q,f.Q<10?1:0)} l/s flow at a level of ${num(s.h*1000,0)} mm. If you read 10% too much, you get ${num(100*(f.Q2/f.Q-1),0)}% too much flow. ${s.k?'The V narrows downwards, so a small stream still gives a level that you can read.':'The rectangle carries much water, but a small stream makes only a thin layer.'}`},
 goals:[{text:'Find the level at which the V passes 40 l/s.',done(s){return s.k===1&&Math.abs(weirLab.facts(s).Q-40)<2.5}},{text:'Find the level at which the rectangle passes the same 40 l/s.',done(s){return s.k===0&&Math.abs(weirLab.facts(s).Q-40)<2.5}}],
};

const iceLab={
 title:'When the speed gauge lies',hint:'Climb with the aircraft. Then block the front tube with ice.',height:()=>380,start:{z:0,b:0},demo:u=>({z:snap(mix(0,9,wave(u)),.5),b:0}),
 // True speed 100 m/s. Ice closes the tube at 2 km height; ISA density and pressure
 facts({z,b}){const at=z=>{const T=288.15-6.5*z,p=101325*(T/288.15)**5.256;return {p,r:p/287.05/T}},A=at(z),I=at(2),tot=b?I.p+.5*I.r*1e4:A.p+.5*A.r*1e4,dp=tot-A.p;return {r:A.r,p:A.p,dp,v:dp>0?Math.sqrt(2*dp/1.225):0}},
 draw(s,W){const f=this.facts(s),cx=86,cy=100,R=62,a=v=>(-210+Math.min(240,v)*1)/D;let o=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--paper)" stroke="${INK}" stroke-width="4"/>`;for(const v of [0,60,120,180,240]){const q=a(v);o+=line(cx+R*.82*Math.cos(q),cy+R*.82*Math.sin(q),cx+R*.96*Math.cos(q),cy+R*.96*Math.sin(q),INK,2)+text(cx+R*.62*Math.cos(q),cy+R*.62*Math.sin(q)+5,v)}const q=a(f.v);o+=line(cx,cy,cx+R*.74*Math.cos(q),cy+R*.74*Math.sin(q),WARM,4)+dot(cx,cy,INK,4);const x=190,T=W-206;o+=rect(x+20,84,T-20,18,BLUE,.35)+(s.b?rect(x+8,80,14,26,MUTED,.8):arrow(x-14,93,x+18,93,BLUE,3))+line(x+T*.65,66,x+T*.65,84,INK,3)+text(x+T/2+4,56,'static','middle',MUTED)+text(x+T/2+4,126,s.b?'ice':'total','middle',s.b?WARM:BLUE);return o+bar(W,192,'Shown speed, m/s',f.v/240,WARM,num(f.v,0))+bar(W,238,'True speed, m/s',100/240,BLUE,'100')+rail(0,10,W).draw(306,'Height',num(s.z,1)+' km','','')+rail(0,1,W).draw(360,'Front tube',s.b?'closed by ice at 2 km':'open','','')},
 grips(s,W){return [grip('z',rail(0,10,W).at(s.z),306,'Height',num(s.z,1)+' km'),grip('b',rail(0,1,W).at(s.b),360,'Tube',s.b?'ice':'open')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap(rail(0,10,W).of(x),.1),0,10)}:{...s,b:rail(0,1,W).of(x)>.5?1:0}},
 says(s){const f=this.facts(s);return s.b?`The tube has kept the total pressure of 2 km. ${f.v>110?'The aircraft climbs, the static pressure falls, and the gauge shows more and more. A pilot who believes it slows down too much.':f.v<90?'Lower down, the static pressure is larger, and the gauge shows too little.':'Here, the gauge is right by chance.'}`:`The gauge is made for the density at sea level. At ${num(s.z,1)} km, the air has only ${num(f.r,2)} kg/m³, and the same speed gives less pressure. True speed = shown speed · √(1.225/${num(f.r,2)}).`},
 goals:[{text:'With an open tube, find where the gauge shows 80 m/s.',done(s){return !s.b&&Math.abs(iceLab.facts(s).v-80)<1}},{text:'With ice, let it show double the true speed or more.',done(s){return !!s.b&&iceLab.facts(s).v>=200}}],
};

const suckLab={
 title:'A pump does not pull',hint:'Raise the pump. Then heat the water.',height:()=>390,start:{z:3,T:20},demo:u=>({z:snap(mix(-2,8.5,wave(u)),.1),T:20}),
 // Vapour pressure by Magnus-type fit (Buck), loss 0.5 m
 facts({z,T}){const pv=.61121*Math.exp((18.678-T/234.5)*T/(257.14+T)),h=(101.3-pv)/G;return {pv,h,N:h-z-.5}},
 draw(s,W){const f=this.facts(s),Y=h=>170-h*14,x=W*.62,c=f.N>=3?BLUE:WARM;return rect(12,Y(0),W*.36,70,BLUE,.3).replace(/stroke="[^"]*"/,'stroke="none"')+line(12,Y(0),12+W*.36,Y(0),BLUE,3)+line(12,Y(0)-14,12,Y(0)+70,INK,4)+line(12+W*.36,Y(0)-14,12+W*.36,Y(0)+70,INK,4)+pathOf([[W*.24,Y(0)+48],[W*.24,Math.min(Y(s.z),Y(1.6))],[x,Math.min(Y(s.z),Y(1.6))],[x,Y(s.z)]],INK,8)+[-20,8].map(q=>arrow(W*.12+q,Y(0)-34,W*.12+q,Y(0)-6,INK,3)).join('')+text(20,Y(0)-42,'air','start')+`<circle cx="${n(x)}" cy="${n(Y(s.z))}" r="17" fill="${c}" stroke="${INK}" stroke-width="2"/>`+(f.N<0?[[-6,-4],[5,3],[-2,8]].map(p=>dot(x+p[0],Y(s.z)+p[1],'var(--paper)',4)).join(''):'')+bar(W,268,'Left above boiling (NPSH)',clamp(f.N/12,0,1),c,num(f.N,1)+' m')+rail(5,100,W).draw(338,'Water',num(s.T,0)+' °C','5','100 °C')},
 grips(s,W){return [grip('z',W*.62,170-14*s.z,'Pump',num(s.z,1)+' m'),grip('T',rail(5,100,W).at(s.T),338,'Water',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){return id==='z'?{...s,z:clamp(snap((170-y)/14,.1),-4,10)}:{...s,T:clamp(snap(rail(5,100,W).of(x),1),5,100)}},
 says(s){const f=this.facts(s);return f.N<0?'The pressure would fall below the vapour pressure. The water boils in front of the pump, and nothing flows.':`The air pushes the water up. Above the vapour pressure (${num(f.pv,1)} kPa), it has ${num(f.h,1)} m to give. Height and friction take ${num(s.z+.5,1)} m, and ${num(f.N,1)} m are left. ${f.N<3?'Most pumps need about 3 m, or bubbles eat their blades.':'This is enough for most pumps, which need about 3 m.'}`},
 goals:[{text:'Raise the pump until just 3 m are left, with water of 20 °C.',done(s){return s.T===20&&Math.abs(suckLab.facts(s).N-3)<.15}},{text:'Place the pump so that it can take water of 100 °C with 3 m left.',done(s){return s.T===100&&suckLab.facts(s).N>=2.95}}],
};

const bestLab={
 title:'How much loss is good?',hint:'Drag the flow. Then make the pipe wider.',height:()=>400,start:{q:.3,d:400},demo:u=>({q:snap(mix(.05,.95,wave(u)),.01),d:400}),
 // 100 m head, 1000 m pipe, f = 0.02; q = flow / largest flow
 facts({q,d}){const D=d/1000,V=Math.sqrt(2*G*100/(20/D)),Q=V*Math.PI*D*D/4*q;return {Q,loss:q*q,P:G*Q*100*(1-q*q)}},
 draw(s,W){const f=this.facts(s),max=this.facts({q:1/Math.sqrt(3),d:600}).P,g=axes(W,186,150,0,1,0,1,[.5,1],[],'flow / largest flow','power'),P=q=>this.facts({q,d:s.d}).P/max;return g.svg+pathOf(range(0,1,60).map(q=>[g.X(q),g.Y(P(q))]),BLUE,3)+line(g.X(.577),g.Y(0),g.X(.577),g.Y(P(.577)),MUTED,1.4,dash)+dot(g.X(s.q),g.Y(P(s.q)),WARM)+text(20,256,`${num(f.Q,2)} m³/s`,'start',BLUE)+text(W-14,256,`${num(f.P,0)} kW`,'end',BLUE)+bar(W,292,'Lost in the pipe',f.loss,WARM,num(100*f.loss,0)+'%')+rail(300,600,W).draw(354,'Diameter of the pipe',num(s.d,0)+' mm','300','600 mm')},
 grips(s,W){const g=axes(W,186,150,0,1,0,1,[],[],'',''),max=this.facts({q:1/Math.sqrt(3),d:600}).P;return [grip('q',g.X(s.q),g.Y(this.facts(s).P/max),'Flow',num(100*s.q,0)+'%'),grip('d',rail(300,600,W).at(s.d),354,'Pipe',num(s.d,0)+' mm')]},
 move(s,id,x,y,W){const g=axes(W,186,150,0,1,0,1,[],[],'','');return id==='q'?{...s,q:clamp(snap((x-g.X(0))/(g.X(1)-g.X(0)),.01),0,1)}:{...s,d:clamp(snap(rail(300,600,W).of(x),10),300,600)}},
 says(s){const f=this.facts(s);return `The turbine gets ${num(f.P,0)} kW, and ${num(100*f.loss,0)}% of the head is lost. ${Math.abs(s.q-.577)<.02?'This is the most that this pipe can give: a third of the head is lost.':s.q>.6?'More flow gives less power now, because the friction grows faster.':'More flow would still give more power.'} A wider pipe gives the same power with far less loss.`},
 goals:[{text:'Get the most power from the pipe of 400 mm.',done:s=>s.d===400&&Math.abs(s.q-.577)<.02},{text:'Get at least 300 kW and lose less than 5%.',done(s){const f=bestLab.facts(s);return f.P>=300&&f.loss<.05}}],
};
export const headLabs={'ber-pay':payLab,'ber-pitot':pitotLab,'ber-line':lineLab,'ber-way':wayLab,'ber-lift':liftLab,'ber-reach':reachLab,'ber-siphon':siphonLab,'ber-throat':throatLab,'ber-match':matchLab,'ber-curve':curveLab,'ber-weir':weirLab,'ber-ice':iceLab,'ber-suck':suckLab,'ber-best':bestLab};
