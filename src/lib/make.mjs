// Figures for manufacturing: tolerance zones, a sand mould, rolls, a die, a press, a cup, a bend, a chip, the forces on a chip and a lathe.
// Each one has a still drawing and a moving scene. Four of them can also be moved to give an answer.
import {pen} from './pen.mjs';
const {line,arrow,both,box,text,pathOf,curl,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),lerp=(a,b,u)=>a+(b-a)*u,keep=(a,b,x)=>Math.max(a,Math.min(b,x));
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(4))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const poly=(pts,c=BLUE,o=.16,edge=INK,w=2)=>`<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="${edge}" stroke-width="${w}"/>`;
const flat=(x,y,w,h,c,o=1)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" fill="${c}" fill-opacity="${o}"/>`;
const ring=(x,y,r,fill='var(--panel)')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;

// ---- Tolerance zones of a hole and a shaft. hole and shaft: 'lower upper' in µm from the basic size. on: 1 loosest pair, 2 tightest pair.
export const fitPlan=({hole,shaft})=>{const [EI,ES]=String(hole).split(' ').map(num),[ei,es]=String(shaft).split(' ').map(num);return {EI,ES,ei,es,loose:ES-ei,tight:EI-es}};
function zones(a,p=fitPlan(a),on=0){
 const {EI,ES,ei,es}=p,q=fitPlan(a),lo=num(a.lo??Math.min(0,q.ei,q.EI)),hi=num(a.hi??Math.max(0,q.es,q.ES)),k=160/(hi-lo),Y=v=>28+(hi-v)*k,gap=(u,v)=>{const w=Math.abs(Y(u)-Y(v));return w<15?(15-w)/2:0};
 let o=line(40,Y(0),320,Y(0),INK,2)+text(36,Y(0)+5,'0','end')+box(100,Y(ES),62,(ES-EI)*k)+`<rect x="196" y="${n(Y(es))}" width="62" height="${n((es-ei)*k)}" fill="${WARM}" fill-opacity=".3" stroke="${INK}" stroke-width="2"/>`;
 const g=gap(EI,ES),s=gap(ei,es);
 o+=text(94,Y(ES)+(ES===0?-6:5)-g,ES?say(ES):undefined,'end')+text(94,Y(EI)+5+g,EI?say(EI):undefined,'end')+(a.ask?'':text(264,Y(es)+5-s,say(es),'start')+text(264,Y(ei)+5+s,say(ei),'start'));
 if(on)for(const [i,u,v,t] of [[1,ES,ei,'loosest'],[2,EI,es,'tightest']])if(i<=on){const x=i===1?179:186,c=i===1?BLUE:WARM;o+=line(162,Y(u),196,Y(u),c,1.5,dash)+line(162,Y(v),196,Y(v),c,1.5,dash)+line(x,Y(u),x,Y(v),c,4)+text(180,i===1?212:230,`${t} pair: ${say(u-v)} µm`)}
 return {svg:o+text(131,on?16:206,a.hname??'hole')+text(227,on?16:206,a.sname??'shaft'),size:[360,on?238:216],label:'Two boxes show the allowed sizes of a hole and a shaft, in micrometres from the basic size',at:(x,y)=>hi-(y-28)/k,Y};
}
const zonesScene=a=>{const p=fitPlan(a);return {size:[360,238],label:zones(a).label,steps:[
 {say:`Loosest pair: the largest hole and the smallest shaft. ${say(p.ES)} − (${say(p.ei)}) = ${say(p.loose)} µm.`,draw:()=>zones(a,p,1).svg},
 {say:`Tightest pair: the smallest hole and the largest shaft. ${say(p.EI)} − (${say(p.es)}) = ${say(p.tight)} µm. ${p.tight>=0?'There is always room: a clearance fit.':p.loose<=0?'The shaft is always larger: an interference fit.':'It can be loose or tight: a transition fit.'}`,draw:()=>zones(a,p,2).svg}]}};

// ---- A sand mould with sprue, casting and riser. Mc, Mr: V/A of casting and riser. fill: 0 to 1. t: time over the longer of both times.
export const mouldPlan=({Mc,Mr})=>{[Mc,Mr]=[Mc,Mr].map(num);const c=Mc*Mc,r=Mr*Mr,most=Math.max(c,r);return {ratio:r/c,feeds:r>c,solid:t=>[Math.min(1,Math.sqrt(t*most/c)),Math.min(1,Math.sqrt(t*most/r))]}};
function mould(a,fill=1,t=0,hole=0){
 const p=mouldPlan(a),base=196,m=24+30*Math.sqrt(p.ratio),H=52,W=112,cx=126,rx=cx+W+18,r=keep(30,74,m),h=keep(60,130,r*1.7),level=base-fill*150,cut=y=>Math.max(y,level);
 let o=`<rect x="14" y="30" width="342" height="184" fill="${MUTED}" fill-opacity=".16" stroke="${INK}" stroke-width="1.5"/>`;
 const sprue=[[36,30],[72,30],[61,base],[47,base]],hot=(x,y,w,hh)=>{const top=cut(y);return top<y+hh?flat(x,top,w,y+hh-top,WARM,.55):''};
 o+=`<path d="M${sprue.map(q=>q.join(' ')).join('L')}Z" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`+box(cx,base-H,W,H,'')+box(rx,base-h,r,h)+box(54,base-10,cx-54,10)+box(cx+W,base-H+8,18,30);
 if(fill>0)o+=`<path d="M38 ${n(34)}L70 34L61 ${base}L47 ${base}Z" fill="${WARM}" fill-opacity=".55"/>`+flat(54,base-10,cx-54,10,WARM,.55)+hot(cx,base-H,W,H)+hot(rx,base-h,r,h)+(level<base-38?flat(cx+W,Math.max(level,base-H+8),18,30-Math.max(0,level-(base-H+8)),WARM,.55):'');
 if(t>0){const [c,q]=p.solid(t),skin=(x,y,w,hh,u)=>flat(x,y,w,hh,'var(--paper)')+flat(x,y,w,hh,BLUE,.45)+(u<1?`<rect x="${n(x+w/2*u)}" y="${n(y+hh/2*u)}" width="${n(w*(1-u))}" height="${n(hh*(1-u))}" fill="${WARM}"/>`:'');o+=skin(cx,base-H,W,H,c)+skin(rx,base-h,r,h,q)+`<rect x="${cx}" y="${base-H}" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="2"/><rect x="${rx}" y="${n(base-h)}" width="${n(r)}" height="${n(h)}" fill="none" stroke="${INK}" stroke-width="2"/>`}
 if(hole){const x=p.feeds?rx+r/2:cx+W/2,y=p.feeds?base-h+13:base-H/2;o+=`<path d="M${n(x-18)} ${n(y)}q5 -9 12 -5q6 -8 13 -1q8 -3 11 5q-7 8 -13 4q-8 7 -14 1q-7 2 -9 -4Z" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`}
 if(a.h)o+=both(24,34,24,base)+text(30,24,a.h,'start');
 return {svg:o+text(cx+W/2,base-H-9,a.c??'casting')+text(rx+r/2,base-h-9,a.r??'riser'),size:[370,222],label:'A sand mould with a tapered sprue at the left, the casting in the middle and a riser at the right'};
}
const mouldScene=a=>{const p=mouldPlan(a);return {size:[370,222],label:mould(a,1).label,follow:'Pour the metal',load:u=>mould(a,u).svg,steps:[
 {say:'The metal falls through the sprue and rises in the mould.',draw:u=>mould(a,u).svg},
 {say:`Both parts freeze from the outside. The time goes with (V/A)². The riser needs ${say(p.ratio)} times as long as the casting.`,draw:u=>mould(a,1,Math.max(.002,u)).svg},
 {say:p.feeds?'The riser is liquid to the end, so it feeds the casting. The hole is in the riser.':'The riser is solid too early. The hole is in the casting.',draw:()=>mould(a,1,1,1).svg}]}};

// ---- Two rolls and a plate. h0, h1: thickness before and after, in mm. R: radius in mm. The change is drawn much too large.
export const rollPlan=({h0,h1,R=300})=>{[h0,h1,R]=[h0,h1,R].map(num);const d=h0-h1;return {d,L:Math.sqrt(R*d),angle:Math.acos(1-d/2/R)/rad,speed:h0/h1}};
function rolls(a,h1=num(a.h1),turn=0,show=0){
 const h0=num(a.h0),cx=190,cy=124,r=78,A=34,B=A*h1/h0,l=Math.sqrt(Math.max(0,r*r-(r-(A-B))**2)),x0=cx-l,arc=s=>Array.from({length:13},(_,i)=>{const x=lerp(x0,cx,i/12);return [x,cy+s*(B+r-Math.sqrt(r*r-(x-cx)**2))]});
 let o='';for(const s of [-1,1]){const y=cy+s*(B+r);o+=ring(cx,y,r)+[0,1,2,3].map(i=>{const t=(-s*turn+i*90+45)*rad;return line(cx+56*Math.cos(t),y+56*Math.sin(t),cx+72*Math.cos(t),y+72*Math.sin(t),MUTED,2.5)}).join('')+dot(cx,y,INK,4)}
 const up=arc(-1),low=arc(1);o+=poly([[18,cy-A],...up,[352,cy-B],[352,cy+B],...low.reverse(),[18,cy+A]],BLUE,.4);
 const way=turn*rad*r,V=[];for(let j=-14;j<16;j++){let v=j*24+(way*B/A)%24,x;if(v<x0-18)x=18+v;else{let s=x0-18,y=x0;while(y<cx&&s<v){const h=B+r-Math.sqrt(r*r-(y-cx)**2);s+=h/A;y++}x=s<v?y+(v-s)*A/B:y}if(x>20&&x<350){const h=x<x0?A:x>cx?B:B+r-Math.sqrt(r*r-(x-cx)**2);V.push(line(x,cy-h+2,x,cy+h-2,INK,1.1,'stroke-opacity=".45"'))}}o+=V.join('');
 if(show===1){const y=cy-A;o+=line(x0,y-34,x0,y,WARM,1.5,dash)+line(cx,cy-B-44,cx,cy-B,WARM,1.5,dash)+pathOf(up,WARM,5)+pathOf(low,WARM,5)}
 if(show===2)o+=arrow(296,cy,342,cy,WARM,5)+arrow(40,cy,40+46*B/A,cy,WARM,5);
 return {svg:o+text(20,cy-A-9,a.t0??`${say(h0)} mm`,'start')+(a.ask?'':text(350,cy-B-9,a.t1??`${say(h1)} mm`,'end'))+text(18,18,a.R&&`R = ${a.R} mm`,'start')+text(18,238,a.mu&&`μ = ${a.mu}`,'start'),size:[370,248],label:'A plate runs between two rolls and gets thinner. The change is drawn too large',at:(x,y)=>Math.abs(cy-y)/A*h0,edge:[352,cy-B]};
}
const rollsScene=a=>{const p=rollPlan(a),h=num(a.h1);return {size:[370,248],label:rolls(a).label,follow:'Turn the rolls',load:u=>rolls(a,h,160*u).svg,steps:[
 {say:`The rolls take away ${say(p.d)} mm: the draft Δh. Only friction pulls the plate in.`,draw:u=>rolls({...a,ask:undefined},h,100*u).svg},
 {say:a.R?`The rolls touch the plate over the length √(R·Δh) = ${say(p.L)} mm. Force = mean pressure × this length × width.`:'The rolls touch the plate only over a short length.',draw:()=>rolls({...a,ask:undefined},h,100,1).svg},
 {say:`The volume per second stays the same. So the plate leaves ${say(p.speed)} times as fast as it enters.`,draw:u=>rolls({...a,ask:undefined},h,100+120*u,2).svg}]}};

// ---- A bar in a die. D0, D1: diameters. way: 'pull' (wire drawing) or 'push' (extrusion).
export const diePlan=({D0,D1})=>{[D0,D1]=[D0,D1].map(num);const R=(D0/D1)**2;return {R,strain:Math.log(R),cut:1-1/R}};
function die(a,u=0,show=0){
 const p=diePlan(a),push=a.way==='push',cy=112,A=50,B=keep(10,46,A*num(a.D1)/num(a.D0)),x1=150,x2=206,half=x=>x<=x1?A:x>=x2?B:lerp(A,B,(x-x1)/(x2-x1));
 let o=poly([[x1-22,cy-A],[x1,cy-A],[x2,cy-B],[x2+26,cy-B],[x2+26,cy-92],[x1-22,cy-92]],MUTED,.35)+poly([[x1-22,cy+A],[x1,cy+A],[x2,cy+B],[x2+26,cy+B],[x2+26,cy+92],[x1-22,cy+92]],MUTED,.35);
 if(push)o+=line(24,cy-A-1,x1-22,cy-A-1,INK,4)+line(24,cy+A+1,x1-22,cy+A+1,INK,4);
 const from=push?30+u*26:20;o+=poly([[from,cy-A],[x1,cy-A],[x2,cy-B],[push?270+u*Math.min(76,26*A*A/B/B):336,cy-B],[push?270+u*Math.min(76,26*A*A/B/B):336,cy+B],[x2,cy+B],[x1,cy+A],[from,cy+A]],BLUE,.38);
 for(let j=0;j<16;j++){let v=(j-2)*20+u*26,x=20,s=0;if(v<0)continue;while(s<v&&x<336){s+=(half(x)/A)**2;x++}if(x>from+3&&x<(push?268+u*Math.min(76,26*A*A/B/B):334)){const h=half(x);o+=line(x,cy-h+2,x,cy+h-2,INK,1.1,'stroke-opacity=".5"')}}
 o+=push?box(8,cy-A+2,Math.max(4,from-8),2*A-4)+arrow(8,cy,from+10,cy,WARM,6):arrow(306,cy,356,cy,WARM,6);
 if(show)o+=both(118,cy-A,118,cy+A)+both(262,cy-B,262,cy+B);
 return {svg:o+text(20,cy-A-10,a.t0??`D₀ = ${a.D0} mm`,'start')+(a.ask?'':text(352,cy-B-10,a.t1??`${a.D1} mm`,'end'))+text(352,cy+B+22,a.F,'end'),size:[372,210],label:push?'A ram pushes a thick bar through a die':'A wire is pulled through a die'};
}
const dieScene=a=>{const p=diePlan(a);return {size:[372,210],label:die(a).label,follow:a.way==='push'?'Push the ram':'Pull the wire',load:u=>die(a,u).svg,steps:[
 {say:`The volume stays the same: the area gets ${say(p.R)} times smaller, and the bar gets ${say(p.R)} times as long.`,draw:u=>die({...a,ask:undefined},u,1).svg},
 {say:`True strain: ln(A₀/A₁) = ln ${say(p.R)} = ${say(p.strain)}. Without friction, the stress is the flow stress times this number.`,draw:u=>die({...a,ask:undefined},1-u*.5).svg}]}};

// ---- A cylinder in a press. d, h0 and h1 in mm. bulge=1 shows the friction at the ends.
export const pressPlan=({d,h0,h1})=>{[d,h0,h1]=[d,h0,h1].map(num);return {d1:d*Math.sqrt(h0/h1),strain:Math.log(h0/h1)}};
function upset(a,h=num(a.h0),u=0){
 const h0=num(a.h0),d=num(a.d),k=Math.min(120/h0,190/(d*Math.sqrt(h0/num(a.least??a.h1)))),base=184,cx=180,w=d*Math.sqrt(h0/h)*k/2,H=h*k,b=num(a.bulge??0)*Math.min(16,(1-h/h0)*26);
 let o=`<rect x="60" y="${base}" width="240" height="14" fill="${MUTED}" fill-opacity=".5" stroke="${INK}" stroke-width="2"/><rect x="60" y="${n(base-H-14)}" width="240" height="14" fill="${MUTED}" fill-opacity=".5" stroke="${INK}" stroke-width="2"/>`;
 o+=`<path d="M${n(cx-w+b/2)} ${n(base-H)}H${n(cx+w-b/2)}Q${n(cx+w+b*1.5)} ${n(base-H/2)} ${n(cx+w-b/2)} ${base}H${n(cx-w+b/2)}Q${n(cx-w-b*1.5)} ${n(base-H/2)} ${n(cx-w+b/2)} ${n(base-H)}Z" fill="${BLUE}" fill-opacity=".4" stroke="${INK}" stroke-width="2.5"/>`;
 if(u)o+=arrow(cx,Math.max(2,base-H-50),cx,base-H-16,WARM,6);if(u===2&&num(a.bulge??0))for(const y of [base-H+7,base-7])o+=arrow(cx-w*.8,y,cx-w*.35,y,WARM,3)+arrow(cx+w*.8,y,cx+w*.35,y,WARM,3);
 return {svg:o+line(cx-d*k/2,214,cx+d*k/2,214,INK,2)+text(cx+d*k/2+8,219,`first: ${a.d} × ${a.h0} mm`,'start'),size:[372,226],label:'A cylinder between the plates of a press',at:(x,y)=>(base-y)/k,top:base-H,w,cx,base};
}
const upsetScene=a=>{const p=pressPlan(a),h0=num(a.h0),h1=num(a.h1);return {size:[372,226],label:upset(a).label,follow:'Press the block',load:u=>upset(a,lerp(h0,h1,u),1).svg,steps:[
 {say:`The volume stays the same. At a height of ${say(h1)} mm, the diameter is ${a.d} × √(${say(h0)}/${say(h1)}) = ${say(p.d1)} mm.`,draw:u=>upset(a,lerp(h0,h1,u),1).svg},
 {say:`True strain: ln(${say(h0)}/${say(h1)}) = ${say(p.strain)}.${num(a.bulge??0)?' Friction holds the ends back. So the block bulges, and the force grows.':''}`,draw:()=>upset(a,h1,2).svg}]}};

// ---- Deep drawing. D: blank, d: punch, in mm. The area stays the same, so the rim gets smaller.
export const cupPlan=({D,d})=>{[D,d]=[D,d].map(num);if(!Number.isFinite(D))D=1.8*d;return {ratio:D/d,height:(D*D-d*d)/4/d}};
function cup(a,u=0){
 const {ratio}=cupPlan(a),r=44,R=r*Math.min(2.5,ratio),cx=186,top=86,hmax=(R*R-r*r)/2/r,k=Math.min(1,104/hmax),h=hmax*u,rim=Math.sqrt(Math.max(r*r,R*R-2*r*h)),y=h*k,t=5;
 let o=poly([[cx+r+8,top+t],[cx+R+18,top+t],[cx+R+18,top+58],[cx+r+8,top+58]],MUTED,.35)+poly([[cx-r-8,top+t],[cx-R-18,top+t],[cx-R-18,top+58],[cx-r-8,top+58]],MUTED,.35);
 if(!a.free)o+=poly([[cx+r+8,top-20],[cx+R+18,top-20],[cx+R+18,top-2],[cx+r+8,top-2]],WARM,.25)+poly([[cx-r-8,top-20],[cx-R-18,top-20],[cx-R-18,top-2],[cx-r-8,top-2]],WARM,.25);
 o+=box(cx-r+3,Math.max(4,top+y-78),2*r-6,Math.min(76,top+y-4),'')+pathOf([[cx-rim,top+1],[cx-r,top+1],[cx-r,top+y+1],[cx+r,top+y+1],[cx+r,top+1],[cx+rim,top+1]],BLUE,6,'stroke-linejoin="round"')+arrow(cx,Math.max(8,top+y-60),cx,top+y-8,INK,4);
 return {svg:o+text(18,24,`D = ${a.D} mm`,'start')+text(18,44,`d = ${a.d} mm`,'start'),size:[372,n(top+Math.max(58,hmax*k)+16)],label:'A punch pushes a round blank through a ring. A cup forms and the rim gets smaller'};
}
const cupScene=a=>{const p=cupPlan(a);return {size:cup(a).size,label:cup(a).label,follow:'Push the punch',load:u=>cup(a,u).svg,steps:[
 {say:`Drawing ratio D/d = ${say(p.ratio)}. ${p.ratio>2?'This is above 2, so the bottom would tear. Draw in two steps.':'This is not above 2, so one step is enough.'}`,draw:()=>cup(a,0).svg},
 {say:`The rim must get smaller on its way in. It is pressed together there, so it wants to fold. The area stays the same: the cup gets about ${say(p.height)} mm high.`,draw:u=>cup(a,u).svg}]}};

// ---- A sheet that is bent by the angle a (in degrees) and springs back by s degrees.
function bend(a,q=num(a.a),show=0){
 const R=54,t=20,cx=170,cy=74,P=(r,f)=>[cx+r*Math.sin(f*rad),cy+r*Math.cos(f*rad)],arc=(r,f)=>Array.from({length:17},(_,i)=>P(r,f*i/16)),end=(r,f,L)=>{const [x,y]=P(r,f);return [x+L*Math.cos(f*rad),y-L*Math.sin(f*rad)]},whole=r=>[[50,cy+r],...arc(r,q),end(r,q,82)];
 let o=poly([...whole(R+t),...whole(R).reverse()],BLUE,.3);
 if(show===1)o+=pathOf(arc(R+t-2,q),WARM,5)+pathOf(arc(R+2,q),BLUE,5);
 o+=pathOf(whole(R+t/2),INK,1.5,dash);
 if(show===2){const f=num(a.a);o+=pathOf([[50,cy+R+t],...arc(R+t,f),end(R+t,f,82)],MUTED,1.5,dash)}
 return {svg:o+line(cx,cy,...P(R,0),MUTED,1.3)+line(cx,cy,...P(R,q),MUTED,1.3)+dot(cx,cy,MUTED,3)+text(cx-8,cy+34,a.R??'R','end')+text(44,cy+R+t/2+5,a.t??'t','end')+text(cx+4,cy-10,a.name??(a.ask?'':say(q)+'°')),size:[360,176],label:'A bent sheet with the line in its middle that keeps its length'};
}
const bendScene=a=>{const f=num(a.a),s=num(a.s??0);return {size:[360,176],label:bend(a).label,follow:'Bend the sheet',load:u=>bend({...a,name:' '},Math.max(1,f*u)).svg,steps:[
 {say:'The outer side gets longer, the inner side gets shorter. The dashed line keeps its length.',draw:u=>bend({...a,name:' '},Math.max(1,f*u),1).svg},
 ...(s?[{say:`Let go. The elastic part comes back: ${say(s)}°. The sheet keeps ${say(f-s)}°.`,draw:u=>bend({...a,name:' '},f-s*u,2).svg}]:[{say:`The bend uses the length of the dashed line: angle × radius of this line.`,draw:()=>bend(a,f,0).svg}])]}};

// ---- An orthogonal cut. rake and phi in degrees. The work moves to the right against the tool.
export const chipPlan=({rake,phi})=>{const a=num(rake)*rad,p=num(phi)*rad,r=Math.sin(p)/Math.cos(p-a);return {r,strain:1/Math.tan(p)+Math.tan(p-a),shearSpeed:Math.cos(a)/Math.cos(p-a)}};
function chip(a,phi=num(a.phi),s=0,show=0){
 const rk=num(a.rake),al=rk*rad,E=[214,164],t=34,f=phi*rad,dir=[Math.sin(al),-Math.cos(al)],p=chipPlan({rake:rk,phi}),S=[E[0]-t/Math.tan(f),E[1]-t],L=Math.min(96,96-Math.max(0,14-34*Math.sin(f))),on=(q,l)=>[q[0]+dir[0]*l,q[1]+dir[1]*l];
 const far=Math.max(20,L+(E[1]-S[1])*0),A=on(E,far+34),B=on(S,far);
 let o=poly([[14,S[1]],S,E,[356,E[1]],[356,206],[14,206]],BLUE,.22)+poly([E,A,B,S],BLUE,.45);
 for(let j=-16;j<16;j++){const x=E[0]+j*13+s%13;if(j<0||x<E[0]){const y=x-t/Math.tan(f);if(y>16&&x<=E[0])o+=line(x,E[1],y,S[1],INK,1,'stroke-opacity=".4"')}else{const l=(x-E[0])*p.r;if(l<far-2)o+=line(...on(E,l),...on(S,l),INK,1,'stroke-opacity=".5"')}}
 const c=[E[0]+Math.sin(al)*118,E[1]-Math.cos(al)*118];o+=`<path d="M${n(E[0])} ${n(E[1])}L${n(c[0])} ${n(c[1])}H350V${n(E[1]-22)}Z" fill="${MUTED}" fill-opacity=".55" stroke="${INK}" stroke-width="2.5"/>`+text(302,88,'tool');
 if(show>=1)o+=line(...E,...S,WARM,5);if(show===2){const M=on(S,34),N=[M[0]+Math.cos(al)*t*Math.cos(f-al)/Math.sin(f),M[1]+Math.sin(al)*t*Math.cos(f-al)/Math.sin(f)];o+=both(...M,...N,WARM)}
 o+=both(28,S[1],28,E[1])+text(36,E[1]-12,a.t0??'t₀','start')+arrow(24,190,84,190,INK,4)+text(92,195,a.V??'V','start');
 return {svg:o+(a.ask?'':text(...[S[0]-16,S[1]-34],a.tc??'chip','end'))+text(352,24,`rake angle ${String(a.rake).replace('-','−')}°`,'end'),size:[370,212],label:'A tool cuts a layer from a block. The metal shears along a slanted line and leaves as a chip',E,S,at:(x,y)=>Math.atan2(E[1]-y,E[0]-x)/rad};
}
const chipScene=a=>{const p=chipPlan(a),f=num(a.phi),say3=x=>String(Number(x.toPrecision(3)));return {size:[370,212],label:chip(a).label,follow:'Cut the metal',load:u=>a.ask?chipBare(a,130*u).svg:chip(a,f,130*u).svg,steps:[
 {say:'The metal comes to the tool, shears along one slanted line and slides up like cards.',draw:u=>chip({...a,ask:undefined},f,130*u,1).svg},
 {say:`The shear angle is ${say3(f)}°. The chip is ${say3(1/p.r)} times as thick as the cut, so r = ${say3(p.r)}.`,draw:()=>chip({...a,ask:undefined},f,0,2).svg}]}};
// The same cut before the shear angle is known: work and tool only.
function chipBare(a,s=0){
 const al=num(a.rake)*rad,E=[214,164],t=34,c=[E[0]+Math.sin(al)*118,E[1]-Math.cos(al)*118];let o=poly([[14,E[1]-t],[E[0]-6,E[1]-t],E,[356,E[1]],[356,206],[14,206]],BLUE,.22);
 for(let x=20+s%26;x<E[0]-8;x+=26)o+=line(x,E[1]-t,x,E[1],INK,1,'stroke-opacity=".4"');
 o+=`<path d="M${n(E[0])} ${n(E[1])}L${n(c[0])} ${n(c[1])}H350V${n(E[1]-22)}Z" fill="${MUTED}" fill-opacity=".55" stroke="${INK}" stroke-width="2.5"/>`+text(302,88,'tool')+both(28,E[1]-t,28,E[1])+text(36,E[1]-12,a.t0??'t₀','start')+arrow(24,190,84,190,INK,4)+text(92,195,a.V??'V','start');void [a.phi,a.tc,a.ask];
 return {svg:o+text(352,24,`rake angle ${String(a.rake).replace('-','−')}°`,'end'),size:[370,212],label:'A tool stands at the edge of a layer that it will cut from a block'};
}

// ---- The forces on a chip in one circle (Merchant). Fc: cutting force, Ft: thrust, both in N. rake and phi in degrees. on: 1 tool face, 2 shear plane.
export const forcePlan=({Fc,Ft,rake,phi})=>{const [c,t,a,p]=[num(Fc),num(Ft),num(rake)*rad,num(phi??0)*rad];return {R:Math.hypot(c,t),F:c*Math.sin(a)+t*Math.cos(a),N:c*Math.cos(a)-t*Math.sin(a),Fs:c*Math.cos(p)-t*Math.sin(p),Fn:c*Math.sin(p)+t*Math.cos(p)}};
function merchant(a,on=0,u=1){
 const p=forcePlan(a),k=196/p.R,c=num(a.Fc)*k,t=num(a.Ft)*k,O=[180+c/2,122-t/2],Q=[O[0]-c,O[1]+t],al=num(a.rake)*rad,f=num(a.phi??0)*rad;
 let o=`<circle cx="180" cy="122" r="98" fill="none" stroke="${MUTED}" stroke-width="1.5" ${dash}/>`+arrow(...O,O[0]-c,O[1],INK,4)+arrow(O[0]-c,O[1],...Q,INK,4)+text(O[0]-c/2,O[1]-9,a.cname??`Fc = ${a.Fc} N`)+text(Q[0]-13,(O[1]+Q[1])/2+5,a.tname??`Ft = ${a.Ft} N`,'end');
 if(on===0||on===3)o+=arrow(...O,...Q,BLUE,5)+text(196,140,'R','start',BLUE);
 if(on===1){const w=[O[0]-Math.sin(al)*p.F*k*u,O[1]+Math.cos(al)*p.F*k*u];o+=arrow(...O,...Q,BLUE,3)+arrow(...O,...w,WARM,5)+(u===1?arrow(...w,...Q,WARM,5)+text(w[0]+10,w[1]+4,'F and N','start',WARM):'')}
 if(on===2){const w=[O[0]-Math.cos(f)*p.Fs*k*u,O[1]-Math.sin(f)*p.Fs*k*u];o+=arrow(...O,...Q,BLUE,3)+arrow(...O,...w,WARM,5)+(u===1?arrow(...w,...Q,WARM,5)+text(w[0]-4,w[1]-12,'Fs and Fn','middle',WARM):'')}
 return {svg:o+dot(...O,INK,4)+text(352,232,`rake angle ${String(a.rake).replace('-','−')}°`,'end')+(a.phi===undefined?'':text(14,232,`φ = ${say(num(a.phi))}°`,'start')),size:[366,242],label:'The cutting force and the thrust form one force R. It is the diameter of a circle'};
}
const merchantScene=a=>{const p=forcePlan(a),r=x=>say(Math.round(x));return {size:[366,242],label:merchant(a).label,steps:[
 {say:`Cutting force and thrust form one force: R = ${r(p.R)} N. All other pairs form the same R, with a right angle on the circle.`,draw:()=>merchant(a).svg},
 {say:`On the tool face: friction F = ${r(p.F)} N along the face, N = ${r(p.N)} N at right angles. μ = F/N = ${say(Number((p.F/p.N).toFixed(2)))}.`,draw:u=>merchant(a,1,u).svg},
 ...(a.phi===undefined?[]:[{say:`On the shear plane: Fs = ${r(p.Fs)} N along the plane, Fn = ${r(p.Fn)} N at right angles.`,draw:u=>merchant(a,2,u).svg}])]}};

// ---- Turning on a lathe. D, L in mm, f: feed per turn, d: depth, N: turns per minute. All sizes are only shown as text.
export const lathePlan=({D,N,f,L})=>{[D,N,f,L]=[D,N,f,L].map(num);return {v:Math.PI*D*N/1000,time:L/f/N}};
function lathe(a,u=0){
 const cy=96,R=46,q=9,x0=56,x1=318,x=lerp(x1-4,x0+30,u);let o=poly([[24,40],[x0,40],[x0,152],[24,152]],MUTED,.4)+poly([[x0,cy-R],[x,cy-R],[x+4,cy-R+q],[x1,cy-R+q],[x1,cy+R-q],[x+4,cy+R-q],[x,cy+R],[x0,cy+R]],BLUE,.3);
 for(let i=0;i<34;i++){const y=x+6+i*8;if(y<x1-2)o+=line(y,cy-R+q,y-3,cy+R-q,INK,1,'stroke-opacity=".4"')}
 const s=(u*1440)%360;for(let i=0;i<4;i++){const g=(s+i*90)%360;if(g<180)o+=line(x0+2,cy-R*Math.cos(g*rad),x-2,cy-R*Math.cos(g*rad),INK,1.2,'stroke-opacity=".35"')}
 o+=line(x0-32,cy,x1+22,cy,MUTED,1.2,'stroke-dasharray="12 4 3 4"')+poly([[x+2,cy+R-q],[x+30,cy+R+4],[x+30,cy+R+46],[x+4,cy+R+46]],WARM,.6)+arrow(x-4,cy+R+36,x-44,cy+R+36,WARM,4)+curl(338,cy,20,-70,70);
 return {svg:o+text(186,24,[a.D&&`D = ${a.D} mm`,a.L&&`L = ${a.L} mm`].filter(Boolean).join(', '))+text(186,212,[a.N&&`N = ${a.N} rev/min`,a.f&&`f = ${a.f} mm`,a.d&&`d = ${a.d} mm`].filter(Boolean).join(', ')),size:[372,222],label:'A round bar turns, and a tool moves along it and takes off a thin layer'};
}
const latheScene=a=>{const p=lathePlan(a);return {size:[372,222],label:lathe(a).label,follow:'Move the tool',load:u=>lathe(a,u).svg,steps:[
 {say:`The surface runs past the tool with v = π·D·N = ${say(Number(p.v.toPrecision(3)))} m/min.`,draw:u=>lathe(a,u*.3).svg},
 {say:`The tool moves ${a.f} mm per turn, so ${say(num(a.f)*num(a.N))} mm per minute. Time for the length: ${say(Number(p.time.toPrecision(3)))} min.`,draw:u=>lathe(a,.3+.7*u).svg}]}};

export const makeDraws={zones:a=>zones(a,undefined,num(a.on??0)),mould:a=>{const p=num(a.on??0);return p?mould(a,1,1,1):mould(a,num(a.fill??0))},rolls:a=>rolls(a),die:a=>die(a),upset:a=>{void [a.h1,a.least];return upset(a)},cup:a=>cup(a,num(a.on??0)),bend:a=>{void a.s;return bend(a)},chip:a=>a.ask?chipBare(a):chip(a),merchant:a=>merchant(a),lathe:a=>lathe(a,.45)};
export const makeScenes={zones:zonesScene,mould:mouldScene,rolls:rollsScene,die:dieScene,upset:upsetScene,cup:cupScene,bend:bendScene,chip:chipScene,merchant:merchantScene,lathe:latheScene};
export const makeNames={shift:'Top of the shaft in µm',gap:'Thickness after the rolls in mm',shear:'Shear angle in degrees',forge:'Height in mm'};
const grab=(x,y)=>dot(x,y,INK,9);
export function makeAct({draw,args},act,value){
 if(act.kind==='shift'){const p=fitPlan(args),v=value??act.max,q={...p,es:v,ei:v-(p.es-p.ei)},s=zones({lo:act.min-(p.es-p.ei),hi:Math.max(p.ES,act.max),...args,ask:1},q);return {size:s.size,label:s.label,svg:s.svg+grab(227,s.Y(v))+(value===null?'':text(270,s.Y(v)+5,say(v),'start')),at:s.at}}
 if(act.kind==='gap'){const v=value??num(args.h0),s=rolls({...args,ask:1},v);return {size:s.size,label:s.label,svg:s.svg+grab(...s.edge)+(value===null?'':text(340,s.edge[1]-12,say(v)+' mm','end')),at:s.at}}
 if(act.kind==='shear'){if(value===null||value===undefined){const s=chipBare(args);return {size:s.size,label:s.label,svg:s.svg+line(214,164,158,108,WARM,3,dash)+grab(158,108),at:chip({...args,ask:1},45).at}}const s=chip({...args,ask:1},keep(5,85,value),0,1);return {size:s.size,label:s.label,svg:s.svg+grab(...s.S)+text(s.S[0]-14,s.S[1]-12,say(value)+'°','end'),at:s.at}}
 if(act.kind==='forge'){const v=value??num(args.h0),s=upset(args,Math.max(act.min,v),1);return {size:s.size,label:s.label,svg:s.svg+grab(s.cx+s.w,s.top)+(value===null?'':text(308,(s.top+s.base)/2+5,say(v)+' mm','start')),at:s.at}}
 return null;
}
