// Figures to play with for shear force and bending moment. Everything is a pure function of a state and of the width in pixels,
// so the numbers can be tested without a browser. Lengths in m, forces in kN, unless a lab says otherwise.
import {solveBeam} from '../beam.mjs';
import {pen} from '../pen.mjs';
const {line,arrow,curl,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
export const PAD=46;const YV=256,YM=400;export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),snap=(x,s)=>Number((Math.round(x/s)*s).toFixed(6)),mix=(a,b,u)=>a+(b-a)*u;
export const num=(x,d=1)=>{const v=Number(x.toFixed(d));return String(v===0?0:v).replace('-','−')};
export const scaleX=(L,W)=>[v=>PAD+v*(W-2*PAD)/L,x=>(x-PAD)*L/(W-2*PAD)];
// The value of a line [[x,y],…] at x. side −1 takes the value just left of a jump.
export function valueAt(pts,x,side=-1){
 let r=pts[0][1];
 for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]];if(b[0]<=a[0]+1e-9){if(x>b[0]+1e-7||(side>0&&Math.abs(x-b[0])<1e-7))r=b[1];continue}
  if(x>=a[0]-1e-9&&x<=b[0]+1e-9){r=mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0]),0,1));if(side<0||x<b[0]-1e-7)return r}}
 return r;
}
export const peaks=M=>({hi:M.reduce((a,b)=>b[1]>a[1]+1e-9?b:a),lo:M.reduce((a,b)=>b[1]<a[1]-1e-9?b:a)});
const until=(pts,x)=>[...pts.filter(p=>p[0]<x-1e-9),[x,valueAt(pts,x)]];
export const solve=s=>solveBeam({L:s.L,supports:s.sup,P:(s.P??[]).filter(p=>Math.abs(p[1])>1e-9),M:s.C??[],q:(s.q??[]).filter(q=>q[1]-q[0]>1e-6)});
export const glow=(x,y,c)=>`<circle cx="${n(x)}" cy="${n(y)}" r="5.5" fill="${c}"/>`;
const fillTo=(pts,X,Y,c,o=.2)=>pts.length<2?'':`<path d="M${n(X(pts[0][0]))} ${n(Y(0))}${pts.map(p=>`L${n(X(p[0]))} ${n(Y(p[1]))}`).join('')}L${n(X(pts.at(-1)[0]))} ${n(Y(0))}Z" fill="${c}" fill-opacity="${o}"/>`;
// The beam as a bent strip. The stretched side is copper and the pressed side blue, stronger where the moment is larger.
export function strip(r,X,y,flex,big,from=0,to=Infinity,shift=0){
 const s=r.sag.filter(p=>p[0]>=from-1e-9&&p[0]<=to+1e-9),Y=v=>y-28*Math.tanh(v*flex/28),mid=s.map(p=>[X(p[0])+shift,Y(p[1])]);
 let o=`<path d="M${mid.map(p=>n(p[0])+' '+n(p[1]-7)).join('L')}L${[...mid].reverse().map(p=>n(p[0])+' '+n(p[1]+7)).join('L')}Z" fill="var(--panel)" stroke="${INK}" stroke-width="1.6"/>`;
 for(let i=1;i<s.length;i++){const m=valueAt(r.M,(s[i][0]+s[i-1][0])/2)/big,a=Math.min(.95,Math.abs(m));if(a<.03)continue;const [p,q]=[mid[i-1],mid[i]];
  for(const [d,c] of [[-5,m>0?BLUE:WARM],[5,m>0?WARM:BLUE]])o+=`<path d="M${n(p[0])} ${n(p[1]+d)}L${n(q[0]+.4)} ${n(q[1]+d)}" stroke="${c}" stroke-width="3.4" stroke-opacity="${a.toFixed(2)}"/>`}
 return {svg:o,at:v=>{let i=s.findIndex(p=>p[0]>=v-1e-9);if(i<0)i=s.length-1;return Y(i?mix(s[i-1][1],s[i][1],clamp((v-s[i-1][0])/(s[i][0]-s[i-1][0]||1),0,1)):s[0][1])}};
}
export const foot=(kind,x,y)=>kind==='wall'?`<path d="M${n(x)} ${y-34}V${y+34}" stroke="${INK}" stroke-width="4"/>`+[-30,-18,-6,6,18,30].map(d=>line(x-(x<100?9:-9),y+d+7,x,y+d-3,MUTED,1.3)).join('')
 :kind==='inner'?`<circle cx="${n(x)}" cy="${n(y)}" r="7" fill="var(--paper)" stroke="${INK}" stroke-width="2.4"/>`
 :`<path d="M${n(x)} ${y+8}l-12 20h24Z" fill="${MUTED}" fill-opacity=".35" stroke="${INK}" stroke-width="1.6"/>`+(kind==='roller'?`<circle cx="${n(x-6)}" cy="${y+33}" r="4" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="${n(x+6)}" cy="${y+33}" r="4" fill="none" stroke="${INK}" stroke-width="1.5"/>`:line(x-17,y+29,x+17,y+29,INK,1.6));
const tall=(p,k)=>18+Math.min(62,Math.abs(p)*k);
// Beam, loads and push from the supports. k: pixels for each kN, kq: for each kN/m.
function scene(s,r,W,o){
 const {y=112,k=5,kq=9,big=20,unit='kN',names=true}=o,[X]=scaleX(s.L,W),b=strip(r,X,y,220/(big*s.L*s.L),big);let out='';
 for(const [a,e,qa,qe] of s.q??[]){const m=Math.max(2,Math.round((X(e)-X(a))/24)),top=[];
  for(let i=0;i<=m;i++){const v=mix(a,e,i/m),w=mix(qa,qe,i/m),yy=b.at(v)-9,h=w*kq;top.push([X(v),yy-h-(w>.05?6:0)]);if(h>9)out+=arrow(X(v),yy-h-4,X(v),yy,MUTED,1.6)}
  out+=pathOf(top,MUTED,2)}
 out+=b.svg;
 for(const [kind,v] of s.sup)out+=foot(kind,X(v),kind==='inner'?b.at(v):y);
 for(const {x,force:f,moment:m} of r.reactions){if(Math.abs(f)>.005){const h=tall(f,k)*.72,down=f<0,y0=down?y+44:y+44+h;out+=arrow(X(x),down?y+44:y0,X(x),down?y+44+h:y+42,BLUE,3)+(names?text(X(x)+(X(x)>W-90?-10:10),y+62,num(Math.abs(f))+' '+unit,X(x)>W-90?'end':'start',BLUE):'')}
  if(Math.abs(m)>.01)out+=curl(X(x),y,25,m>0?30:150,m>0?-210:390,BLUE)}
 (s.P??[]).forEach(([v,p])=>{const yy=b.at(v)-9,h=tall(p,k);out+=(p>=0?arrow(X(v),yy-h,X(v),yy,WARM,4):arrow(X(v),yy,X(v),yy-h,WARM,4))+(names&&o.loads!==false?text(X(v),yy-h-(o.knob===false?6:18),num(Math.abs(p))+' '+unit,'middle',WARM):'')});
 for(const [v,m] of s.C??[])out+=curl(X(v),b.at(v),24,m>0?30:150,m>0?-210:390,WARM)+text(X(v),y-38,num(Math.abs(m))+' '+unit+'·m','middle',WARM);
 return {svg:out,at:b.at,X};
}
// One of the two lines below the beam. top is a fixed value, so the reader sees the line grow.
export function chart(pts,X,W,y0,h,top,c,name,unit,o={}){
 const Y=v=>y0-clamp(v/top,-1.25,1.25)*h,to=o.to??Infinity,shown=to===Infinity?pts:until(pts,to);
 let s=line(PAD,y0,W-PAD,y0,MUTED,1.2)+text(PAD-8,y0+5,name,'end',c)+text(PAD+16,y0-h-(o.gap??16),unit,'start',MUTED);
 if(to!==Infinity)s+=pathOf(pts.map(p=>[X(p[0]),Y(p[1])]),c,1.4,'stroke-opacity=".35" '+dash);
 return {svg:s+fillTo(shown,X,Y,c,o.fill??.2)+pathOf(shown.map(p=>[X(p[0]),Y(p[1])]),c,2.6),Y};
}
export const tag=(x,y,t,c,W)=>{const w=t.length*8+12,l=clamp(x-w/2,2,W-w-2);return `<rect x="${n(l)}" y="${n(y-15)}" width="${w}" height="21" rx="5" fill="var(--paper)" stroke="${c}" stroke-width="1.2"/>`+text(l+w/2,y,t,'middle',c)};
const both=(s,r,W,o)=>{ // the lines of V and M with their peaks
 const [X]=scaleX(s.L,W),yv=YV,ym=YM,V=chart(r.V,X,W,yv,o.hv??38,o.v,BLUE,'V','Shear force in '+(o.unit??'kN'),{to:o.to}),M=chart(r.M,X,W,ym,o.hm??48,o.m,WARM,'M','Bending moment in '+(o.unit??'kN')+'·m',{to:o.to,fill:.16,gap:28});
 let t=V.svg+M.svg;if(o.peaks!==false){const {hi,lo}=peaks(r.M);for(const p of [hi,lo])if(Math.abs(p[1])>.02*o.m)t+=glow(X(p[0]),M.Y(p[1]),WARM)+tag(X(p[0]),M.Y(p[1])+(p[1]>0?-12:24),num(p[1]),WARM,W)}
 return {svg:t,V,M,X};
};
export const grip=(id,x,y,label,value)=>({id,x,y,label,value});
const tailOf=(s,b,i,k)=>{const [v,p]=s.P[i];return [b.X(v),b.at(v)-9-tall(p,k)-2]};
const pull=(y,at,k)=>Math.max(0,(at-9-y-18)/k); // from the height of the arrow's end back to its force
const put=(l,i,v)=>l.map((a,j)=>j===i?v:a);

const cutLab={
 title:'Cut the beam open',hint:'Drag the cut along the plank. Drag the person as well.',height:()=>330,
 start:{L:4,sup:[['hinge',0],['roller',4]],P:[[2.6,.8]],cut:1.4},
 demo:u=>({...cutLab.start,cut:mix(.3,3.7,.5-.5*Math.cos(2*Math.PI*u))}),
 facts(s){const r=solve(s),V=valueAt(r.V,s.cut),M=valueAt(r.M,s.cut),A=r.reactions[0].force;return {r,V,M,A,right:s.cut>s.P[0][0]}},
 draw(s,W){
  const {r,V,M,A,right}=this.facts(s),[X]=scaleX(4,W),y=120,g=26,flat={...r,sag:r.sag.map(p=>[p[0],0])},c=X(s.cut);
  const L=strip(flat,X,y,1,1e9,0,s.cut,-g),R=strip(flat,X,y,1,1e9,s.cut,4,g),px=X(s.P[0][0])+(right?-g:g),k=70;
  let o=L.svg+R.svg+foot('hinge',X(0)-g,y)+foot('roller',X(4)+g,y);
  o+=`<g fill="${WARM}"><circle cx="${n(px)}" cy="${y-62}" r="9"/><rect x="${n(px-8)}" y="${y-51}" width="16" height="26" rx="6"/><rect x="${n(px-7)}" y="${y-27}" width="5.500" height="19" rx="2"/><rect x="${n(px+1.5)}" y="${y-27}" width="5.500" height="19" rx="2"/></g>`+text(px,y-80,num(s.P[0][1]*1000,0)+' N','middle',WARM);
  o+=arrow(X(0)-g,y+44+k*A,X(0)-g,y+42,BLUE,3)+text(X(0)-g+10,y+66,num(A*1000,0)+' N','start',BLUE);
  const f=r.reactions[1].force;o+=arrow(X(4)+g,y+44+k*f,X(4)+g,y+42,BLUE,3)+text(X(4)+g-10,y+66,num(f*1000,0)+' N','end',BLUE);
  // Forces on the two faces: positive V pushes down on the left part and up on the right part.
  const h=k*Math.abs(V),d=V>=0?1:-1;if(h>2)o+=arrow(c-g+9,y-d*h/2,c-g+9,y+d*h/2,BLUE,3.5)+arrow(c+g-9,y+d*h/2,c+g-9,y-d*h/2,BLUE,3.5);
  const w=16+18*Math.min(1,Math.abs(M)/.8);if(Math.abs(M)>.01)o+=curl(c-g-6,y,w,-70,70,WARM).replace('fill="none"','fill="none" stroke-opacity=".9"')+`<g transform="translate(${n(2*c)} 0) scale(-1 1)">${curl(c-g-6,y,w,-70,70,WARM)}</g>`;
  o+=line(c,y-54,c,y+58,MUTED,1.4,dash);
  // The free side of the balance
  const bar=(yy,name,v,top,col,u)=>{const x0=W/2,x1=x0+clamp(v/top,-1,1)*(W/2-PAD);return text(PAD-30,yy-14,name+' = '+u,'start',col)+line(PAD-30,yy,W-PAD+30,yy,'var(--line)',9)+line(x0,yy,x1,yy,col,9)+line(x0,yy-8,x0,yy+8,INK,1.5)};
  return o+bar(262,'Shear force V',V,.8,BLUE,num(V*1000,0)+' N')+bar(312,'Bending moment M',M,.8,WARM,num(M*1000,0)+' N·m');
 },
 grips(s,W){const [X]=scaleX(4,W),{right}=this.facts(s);return [grip('cut',X(s.cut),186,'Place of the cut',num(s.cut)+' m'),grip('P',X(s.P[0][0])+(right?-26:26),76,'Place of the person',num(s.P[0][0])+' m')]},
 move(s,id,x,y,W){const v=scaleX(4,W)[1](id==='P'?x-(s.cut>s.P[0][0]?-26:26):x);return id==='cut'?{...s,cut:clamp(snap(v,.05),.2,3.8)}:{...s,P:[[clamp(snap(v,.1),.2,3.8),s.P[0][1]]]}},
 says(s){const {V,M,A,right}=this.facts(s);return right
  ?`Left part: the support pushes up with ${num(A*1000,0)} N and the person down with 800 N. The cut must supply the rest: ${num(Math.abs(V)*1000,0)} N upwards, so V = ${num(V*1000,0)} N. The arms from the cut give M = ${num(M*1000,0)} N·m.`
  :`Left part: only the support acts, with ${num(A*1000,0)} N upwards. So the cut must push down with ${num(V*1000,0)} N, and it must stop the turn: M = ${num(A*1000,0)} × ${num(s.cut,2)} = ${num(M*1000,0)} N·m.`},
 goals:[{text:'Find a cut where V is negative.',done(s){return cutLab.facts(s).V<-.001}},{text:'Find the place and the cut with the largest M of all: 800 N·m.',done(s){return cutLab.facts(s).M>.79}}],
};
const buildLab={
 title:'The area under V builds M',hint:'Drag the walker along the beam, or press Play. Drag the loads, too.',height:()=>470,
 start:{L:6,sup:[['hinge',0],['roller',6]],P:[[2,3]],q:[[0,6,1,1]],cut:3.4},o:{v:6,m:10,k:9,kq:20,big:10},
 demo:u=>({...buildLab.start,cut:mix(.05,6,u)}),
 draw(s,W){const r=solve(s),b=scene(s,r,W,this.o),d=both(s,r,W,{...this.o,to:s.cut,peaks:false}),x=b.X(s.cut),V=valueAt(r.V,s.cut),M=valueAt(r.M,s.cut),y=d.M.Y(M),g=V/10*48/((W-2*PAD)/6),l=Math.min(46,46/Math.hypot(1,g));
  return b.svg+d.svg+line(x,60,x,456,MUTED,1.2,dash)+line(x-l,y+l*g,x+l,y-l*g,INK,2)+glow(x,d.V.Y(V),BLUE)+glow(x,y,WARM)+tag(x,d.V.Y(V)+(V<0?30:-14),'V = '+num(V),BLUE,W)+tag(x,y-16,'M = '+num(M),WARM,W)},
 grips(s,W){const r=solve(s),b=scene(s,r,W,this.o);return [grip('cut',b.X(s.cut),456,'Place of the walker',num(s.cut)+' m'),grip('P',...tailOf(s,b,0,9),'Point load',num(s.P[0][1])+' kN at '+num(s.P[0][0])+' m'),grip('q',b.X(5.6),b.at(5.6)-15-s.q[0][2]*20,'Even load',num(s.q[0][2])+' kN/m')]},
 move(s,id,x,y,W){const [,I]=scaleX(6,W);return id==='cut'?{...s,cut:clamp(snap(I(x),.05),0,6)}:id==='q'?{...s,q:[[0,6,...Array(2).fill(clamp(snap((97-y)/20,.1),0,1.5))]]}:{...s,P:[[clamp(snap(I(x),.1),.3,5.7),clamp(snap(pull(y,112,9),.5),0,6)]]}},
 says(s){const r=solve(s),V=valueAt(r.V,s.cut),M=valueAt(r.M,s.cut);return `The blue area up to ${num(s.cut,2)} m is ${num(M)} kN·m. This is M. The short dark line is the slope of M, and it is V = ${num(V)} kN. ${Math.abs(V)<.12?'V is zero, so M is flat here: this is the top.':V>0?'V is positive, so M still grows.':'V is negative, so M falls.'}`},
 goals:[{text:'Stop the walker where M is largest. What is V there?',done(s){const r=solve(s);return valueAt(r.M,s.cut)>peaks(r.M).hi[1]-.02}},{text:'Take the even load away. What shape has M now?',done:s=>s.q[0][2]===0&&s.P[0][1]>0}],
};
const boxLab={
 title:'A beam to play with',hint:'Drag the loads: sideways to move them, up and down to change them. Drag the supports, too.',height:()=>470,
 start:{L:8,sup:[['hinge',0],['roller',6]],P:[[3,6]],q:[[0,8,2,2]],C:[],name:'Overhang'},o:{v:16,m:20,k:5,kq:12,big:20},
 presets:[['Point load',{sup:[['hinge',0],['roller',8]],P:[[3,10]],q:[[0,8,0,0]],C:[]}],['Even load',{sup:[['hinge',0],['roller',8]],P:[[4,0]],q:[[0,8,3,3]],C:[]}],['Overhang',{sup:[['hinge',0],['roller',6]],P:[[3,6]],q:[[0,8,2,2]],C:[]}],['Couple',{sup:[['hinge',0],['roller',8]],P:[],q:[],C:[[3,20]]}]],
 demo:u=>({...boxLab.start,P:[[mix(.4,7.8,.5-.5*Math.cos(2*Math.PI*u)),6]]}),
 draw(s,W){const r=solve(s),b=scene(s,r,W,this.o);return b.svg+both(s,r,W,this.o).svg},
 grips(s,W){const r=solve(s),b=scene(s,r,W,this.o),g=s.sup.map((p,i)=>grip('s'+i,b.X(p[1]),153,i?'Right support':'Left support',num(p[1])+' m'));
  s.P.forEach((p,i)=>g.push(grip('P'+i,...tailOf(s,b,i,5),'Point load',num(p[1])+' kN at '+num(p[0])+' m')));
  if(s.q.length)g.push(grip('q',b.X(7.6),b.at(7.6)-15-s.q[0][2]*12,'Even load',num(s.q[0][2])+' kN/m'));
  s.C.forEach(c=>g.push(grip('C',b.X(c[0]),b.at(c[0]),'Couple','at '+num(c[0])+' m')));return g},
 move(s,id,x,y,W){const [,I]=scaleX(8,W),v=snap(I(x),.1);
  if(id==='s0')return {...s,sup:put(s.sup,0,['hinge',clamp(v,0,s.sup[1][1]-1)])};if(id==='s1')return {...s,sup:put(s.sup,1,['roller',clamp(v,s.sup[0][1]+1,8)])};
  if(id==='q')return {...s,q:[[0,8,...Array(2).fill(clamp(snap((97-y)/12,.25),0,4))]]};if(id==='C')return {...s,C:[[clamp(v,.2,7.8),20]]};
  return {...s,P:put(s.P,Number(id[1]),[clamp(v,0,8),clamp(snap(pull(y,112,5),.5),0,12)])}},
 says(s){const r=solve(s),{hi,lo}=peaks(r.M),[A,B]=r.reactions.map(q=>q.force);
  if(s.C.length)return `The supports form a pair: ${num(Math.abs(A))} kN down on one side and up on the other. Move the couple: these forces and V do not change. Only the jump of M moves.`;
  return `The supports push with ${num(A)} and ${num(B)} kN. `+(A<-.01||B<-.01?'One support must pull the beam down. ':'')+(lo[1]<-.05&&hi[1]>.05?`Two peaks: +${num(hi[1])} in the span and ${num(lo[1])} over a support. The beam bends both ways.`:hi[1]>.05?`One peak: ${num(hi[1])} kN·m at ${num(hi[0])} m. There, V goes through zero.`:lo[1]<-.05?`The whole beam is bent upwards. The peak is ${num(lo[1])} kN·m.`:'Nothing bends the beam now.')},
 goals:[{text:'Move the right support inwards until M has two peaks of nearly the same size.',done(s){const {hi,lo}=peaks(solve(s).M);return hi[1]>1&&Math.abs(hi[1]+lo[1])<.8}},{text:'Make one support pull down.',done(s){return solve(s).reactions.some(r=>r.force<-.05)}},{text:'Choose “Couple” and move it. Watch the supports.',done:s=>s.C.length>0&&Math.abs(s.C[0][0]-3)>.5}],
};
const hillLab={
 title:'A load that grows along the beam',hint:'Drag the two ends of the load up and down.',height:()=>470,
 start:{L:6,sup:[['hinge',0],['roller',6]],q:[[0,6,0,6]]},o:{v:16,m:18,k:3,kq:9,big:24},
 demo:u=>({...hillLab.start,q:[[0,6,3-3*Math.cos(2*Math.PI*u)*1,3+3*Math.cos(2*Math.PI*u)]]}),
 facts(s){const [,,a,b]=s.q[0],F=3*(a+b),r=solve(s);return {a,b,F,at:F?2*(a+2*b)/(a+b):3,r,top:peaks(r.M).hi}},
 draw(s,W){const f=this.facts(s),b=scene(s,f.r,W,this.o),d=both(s,f.r,W,this.o),x=b.X(f.at);
  return b.svg+(f.F>.1?arrow(x,30,x,b.at(f.at)-10,WARM,4)+text(clamp(x,70,W-70),22,num(f.F)+' kN in total','middle',WARM):'')+d.svg+(f.F>.1?line(b.X(f.top[0]),d.V.Y(0),b.X(f.top[0]),d.M.Y(f.top[1]),MUTED,1.4,dash):'')},
 grips(s,W){const f=this.facts(s),b=scene(s,f.r,W,this.o);return [grip('a',b.X(0),b.at(0)-13-f.a*9,'Load at the left end',num(f.a)+' kN/m'),grip('b',b.X(6),b.at(6)-13-f.b*9,'Load at the right end',num(f.b)+' kN/m')]},
 move(s,id,x,y){const v=clamp(snap((99-y)/9,.25),0,6),[,,a,b]=s.q[0];return {...s,q:[[0,6,id==='a'?v:a,id==='b'?v:b]]}},
 says(s){const f=this.facts(s);if(f.F<.1)return 'No load, no moment.';return `The whole load is the area above the beam: ${num(f.F)} kN. It acts at ${num(f.at,2)} m. The peak ${num(f.top[1])} kN·m lies at ${num(f.top[0],2)} m, where V is zero. These two places are ${Math.abs(f.at-f.top[0])<.05?'the same here.':'not the same.'}`},
 goals:[{text:'Make a triangle with its high side on the left. At which part of the length does its force act?',done:s=>s.q[0][2]>=3&&s.q[0][3]===0},{text:'Find a load for which the force and the peak lie at the same place.',done(s){const f=hillLab.facts(s);return f.F>1&&Math.abs(f.at-f.top[0])<.05}}],
};
const hingeLab={
 title:'A hinge inside the beam',hint:'Drag the hinge and the load.',height:()=>470,
 start:{L:8,sup:[['wall',0],['inner',3],['roller',8]],P:[[5.5,12]]},o:{v:14,m:36,k:4,big:36},
 demo:u=>({...hingeLab.start,P:[[mix(.4,7.6,.5-.5*Math.cos(2*Math.PI*u)),12]]}),
 draw(s,W){const r=solve(s),b=scene(s,r,W,this.o),d=both(s,r,W,this.o),x=b.X(s.sup[1][1]);return b.svg+d.svg+line(x,150,x,d.M.Y(0),MUTED,1.4,dash)+`<circle cx="${n(x)}" cy="${n(d.M.Y(0))}" r="6" fill="var(--paper)" stroke="${INK}" stroke-width="2.4"/>`},
 grips(s,W){const r=solve(s),b=scene(s,r,W,this.o);return [grip('h',b.X(s.sup[1][1]),b.at(s.sup[1][1]),'Place of the hinge',num(s.sup[1][1])+' m'),grip('P',...tailOf(s,b,0,4),'Load',num(s.P[0][1])+' kN at '+num(s.P[0][0])+' m')]},
 move(s,id,x,y,W){const v=snap(scaleX(8,W)[1](x),.1);return id==='h'?{...s,sup:put(s.sup,1,['inner',clamp(v,.6,7)])}:{...s,P:[[clamp(v,.2,8),clamp(snap(pull(y,112,4),1),0,15)]]}},
 says(s){const h=s.sup[1][1],[x,p]=s.P[0],r=solve(s),w=valueAt(r.M,0,1),f=x>h?p*(8-x)/(8-h):0;return x>h
  ?`The right part is a simple beam. Its load leaves ${num(f)} kN on the hinge. This force hangs on the left part: M at the wall = −${num(f)} × ${num(h)} = ${num(w)} kN·m. M is zero at the hinge, always.`
  :`The load stands on the left part. The hinge passes nothing on, so the right part is empty, and the roller pushes with 0 kN. The wall holds all: ${num(w)} kN·m.`},
 goals:[{text:'Which place of the load is worst for the wall?',done(s){return s.P[0][1]>0&&Math.abs(s.P[0][0]-s.sup[1][1])<.06}},{text:'Load the right part without any moment at the wall.',done(s){return s.P[0][1]>0&&s.P[0][0]>7.95}}],
};
const feetLab={
 title:'Where should the supports go?',hint:'Drag a support. The other one follows.',height:()=>590,x:v=>({L:10,sup:[['hinge',v],['roller',10-v]],q:[[0,10,4,4]],v}),
 get start(){return this.x(1)},o:{v:24,m:34,k:1.4,kq:7,big:26},
 demo(u){return this.x(mix(.05,4,.5-.5*Math.cos(2*Math.PI*u)))},
 facts:v=>({over:2*v*v,mid:2*(5-v)**2-2*v*v}),
 draw(s,W){const r=solve(s),b=scene(s,r,W,this.o),d=both(s,r,W,{...this.o,m:52,hm:52}),f=this.facts(s.v),X=v=>PAD+v*(W-2*PAD)/4.5,Y=m=>570-m*1.75,curve=g=>{const p=[];for(let v=0;v<=4.5;v+=.05)p.push([X(v),Y(Math.abs(g(v)))]);return p};
  return b.svg+d.svg+line(PAD,570,W-PAD,570,MUTED,1.2)+text(PAD,468,'Both peaks, for each place','start',MUTED)+pathOf(curve(v=>this.facts(v).over),WARM,2)+pathOf(curve(v=>this.facts(v).mid),BLUE,2)+line(X(s.v),476,X(s.v),570,MUTED,1.2,dash)+glow(X(s.v),Y(f.over),WARM)+glow(X(s.v),Y(Math.abs(f.mid)),BLUE)+text(X(1.1),Y(38),'middle','start',BLUE)+text(X(4.4),Y(38)-10,'support','end',WARM)},
 grips(s,W){const [X]=scaleX(10,W);return [grip('l',X(s.v),153,'Left support',num(s.v,2)+' m from the end'),grip('r',X(10-s.v),153,'Right support',num(s.v,2)+' m from the end')]},
 move(s,id,x,y,W){const v=scaleX(10,W)[1](x);return this.x(clamp(snap(id==='l'?v:10-v,.05),0,4.5))},
 says(s){const f=this.facts(s.v),m=Math.max(f.over,Math.abs(f.mid));return `Over the supports: −${num(f.over)}. In the middle: ${num(f.mid)}. The beam must carry the larger one: ${num(m)} kN·m, which is ${num(m/50*100,0)}% of 50 kN·m for supports at the ends. ${Math.abs(f.over-f.mid)<1.3?'Both are nearly equal: this is the best place, 0.207 of the length.':f.over>f.mid?'Move them outwards.':'Move them inwards.'}`},
 goals:[{text:'Find the place where the larger peak is as small as possible.',done(s){return Math.abs(s.v-2.07)<.06}}],
};
const craneLab={
 title:'A crane runs over the beam',hint:'Drag the crane. Drag its light wheel to make it longer.',height:()=>590,
 start:{L:12,sup:[['hinge',0],['roller',12]],x:3,d:3},o:{v:60,m:170,k:1.1,big:150,loads:false},
 demo:u=>({...craneLab.start,x:mix(0,9,.5-.5*Math.cos(2*Math.PI*u))}),
 at:s=>({...s,P:[[s.x,40],[s.x+s.d,20]]}),
 top(x,d){const a=x,b=x+d,A=(40*(12-a)+20*(12-b))/12;return [A*a,(60-A)*(12-b)]},
 best(d){let m=[0,0];for(let x=0;x<=12-d+1e-9;x+=.05){const t=Math.max(...this.top(x,d));if(t>m[1])m=[x,t]}return m},
 draw(s0,W){const s=this.at(s0),r=solve(s),b=scene(s,r,W,this.o),d=both(s,r,W,this.o),R=s.x+s.d/3,mid=b.X(6),X=v=>PAD+v*(W-2*PAD)/12,Y=m=>570-m*.52,p=[[],[]];
  for(let x=0;x<=12-s.d+1e-9;x+=.1){const t=this.top(x,s.d);p[0].push([X(x),Y(t[0])]);p[1].push([X(x+s.d),Y(t[1])])}
  const t=this.top(s.x,s.d);
  return b.svg+line(b.X(s.x),52,b.X(s.x+s.d),52,INK,9)+line(mid,40,mid,150,MUTED,1.3,dash)+text(mid,34,'middle','middle',MUTED)+`<path d="M${n(b.X(R))} 58l-7 12h14Z" fill="${BLUE}"/>`+text(b.X(s.x)-9,88,'40 kN','end',WARM)+text(b.X(s.x+s.d)+9,88,'20 kN','start',WARM)+d.svg
   +line(PAD,570,W-PAD,570,MUTED,1.2)+text(PAD,468,'M under each wheel','start',MUTED)+pathOf(p[0],WARM,2.4)+pathOf(p[1],BLUE,2.4)+glow(X(s.x),Y(t[0]),WARM)+glow(X(s.x+s.d),Y(t[1]),BLUE)},
 grips(s,W){const [X]=scaleX(12,W);return [grip('x',X(s.x),52,'Heavy wheel',num(s.x,2)+' m'),grip('d',X(s.x+s.d),52,'Light wheel',num(s.d)+' m behind')]},
 move(s,id,x,y,W){const v=scaleX(12,W)[1](x);return id==='x'?{...s,x:clamp(snap(v,.1),0,12-s.d)}:{...s,d:clamp(snap(v-s.x,.25),.5,Math.min(6,12-s.x))}},
 says(s){const t=this.top(s.x,s.d),R=s.x+s.d/3,m=(s.x+R)/2;return `M under the heavy wheel is ${num(t[0],0)} kN·m. The blue mark is the place of both weights together: ${num(R,2)} m. Halfway between it and the heavy wheel lies ${num(m,2)} m. ${Math.abs(m-6)<.07?'This is the middle of the beam: the worst place.':'The worst place needs 6 m here: the middle of the beam.'}`},
 goals:[{text:'Find the worst place of the crane.',done(s){return Math.max(...craneLab.top(s.x,s.d))>=craneLab.best(s.d)[1]-.12}},{text:'Make the crane longer. Does the largest moment grow or fall?',done:s=>s.d>=4.5}],
};
const backLab={
 title:'From the moment line back to the loads',hint:'Drag the three points of the moment line. The loads follow.',height:()=>470,
 start:{L:8,m:[16,24,12]},xs:[2,4,6],
 demo:u=>({L:8,m:[16+8*Math.sin(2*Math.PI*u),24-14*Math.sin(2*Math.PI*u),12+10*Math.sin(4*Math.PI*u)]}),
 facts(s){const p=[0,...s.m,0],V=[0,1,2,3].map(i=>(p[i+1]-p[i])/2);return {p,V,P:[0,1,2].map(i=>V[i]-V[i+1])}},
 model(s){const f=this.facts(s);return {L:8,sup:[['hinge',0],['roller',8]],P:this.xs.map((x,i)=>[x,f.P[i]]).filter(p=>Math.abs(p[1])>.05)}},
 o:{v:16,m:28,k:3,big:24,knob:false,peaks:false},
 draw(s,W){const f=this.facts(s),m=this.model(s),r=solve(m),b=scene(m,r,W,this.o);return b.svg+both(m,r,W,this.o).svg+f.V.map((v,i)=>text(b.X(2*i+1),YV+(v<0?16:-8)-clamp(v/16,-1.25,1.25)*38,num(v),'middle',BLUE)).join('')},
 grips(s,W){const [X]=scaleX(8,W);return s.m.map((m,i)=>grip('m'+i,X(this.xs[i]),YM-m/28*48,'Moment at '+this.xs[i]+' m',num(m)+' kN·m'))},
 move(s,id,x,y){return {...s,m:put(s.m,Number(id[1]),clamp(snap((YM-y)/48*28,1),-30,38))}},
 says(s){const f=this.facts(s);return `The slope of each part of M is V. The change of the slope at a kink is the load: ${f.P.map(p=>Math.abs(p)<.05?'none':num(Math.abs(p))+' kN '+(p>0?'down':'up')).join(', ')}. No kink, no load.`},
 goals:[{text:'Make the load in the middle vanish.',done(s){return Math.abs(backLab.facts(s).P[1])<.05&&Math.max(...s.m)>1}},{text:'Make a load that pulls upwards.',done(s){return backLab.facts(s).P.some(p=>p<-.1)}},{text:'Find four parts where only the outer two have shear.',done(s){const V=backLab.facts(s).V;return Math.abs(V[1])<.01&&Math.abs(V[2])<.01&&Math.abs(V[0])>.1}}],
};
const cableLab={
 title:'A rope takes the shape of the moment line',hint:'Drag the loads along the rope. Pull the lowest point down to change the sag.',height:()=>470,
 start:{L:10,P:[[3,10],[7,5]],sag:2,up:false},o:{},
 presets:[['Rope',{up:false}],['Turn it into an arch',{up:true}]],
 demo:u=>({...cableLab.start,P:[[mix(1,4.6,.5-.5*Math.cos(2*Math.PI*u)),10],[mix(9,5.4,.5-.5*Math.cos(2*Math.PI*u)),5]]}),
 facts(s){const r=solve({L:10,sup:[['hinge',0],['roller',10]],P:s.P}),top=peaks(r.M).hi;return {r,top,H:top[1]/s.sag}},
 draw(s,W){const f=this.facts(s),[X]=scaleX(10,W),y0=s.up?190:70,k=48*(s.up?-1:1),Y=v=>y0+valueAt(f.r.M,v)/f.H*k,pts=f.r.M.map(p=>[X(p[0]),y0+p[1]/f.H*k]),h=Math.min(60,14+f.H*1.1),d=s.up?-1:1;
  const M=chart(f.r.M,X,W,430,95,40,WARM,'M','M of a simple beam, in kN·m',{fill:.16});
  return line(X(0),y0,X(10),y0,MUTED,1.2,dash)+pathOf(pts,s.up?INK:BLUE,s.up?9:4)+glow(X(0),y0,INK)+glow(X(10),y0,INK)+s.P.map(([v,p])=>arrow(X(v),Y(v)+4,X(v),Y(v)+18+p*4,WARM,4)+text(X(v)+20,Y(v)+27+p*4,num(p)+' kN','start',WARM)).join('')
   +(d>0?arrow(X(0),y0,X(0)-h*.62,y0,BLUE,3)+arrow(X(10),y0,X(10)+h*.62,y0,BLUE,3):arrow(X(0)-h*.62,y0,X(0)-6,y0,BLUE,3)+arrow(X(10)+h*.62,y0,X(10)+6,y0,BLUE,3))+text(X(5),y0+(s.up?26:-14),'H = '+num(f.H)+' kN','middle',BLUE)
   +s.P.map(([v])=>line(X(v),Y(v),X(v),M.Y(valueAt(f.r.M,v)),MUTED,1.1,dash)).join('')+M.svg+tag(X(f.top[0]),M.Y(f.top[1])-12,num(f.top[1]),WARM,W)},
 grips(s,W){const f=this.facts(s),[X]=scaleX(10,W),d=s.up?-1:1,y0=s.up?190:70,Y=v=>y0+d*48*valueAt(f.r.M,v)/f.H;return [...s.P.map(([v,p],i)=>grip('P'+i,X(v),Y(v)+22+p*4,'Load '+(i+1),num(v)+' m')),grip('sag',X(f.top[0]),Y(f.top[0]),s.up?'Rise':'Sag',num(s.sag,2)+' m')]},
 move(s,id,x,y,W){if(id==='sag'){const d=s.up?190-y:y-70;return {...s,sag:clamp(snap(d/48,.05),.6,2.6)}}const i=Number(id[1]),v=clamp(snap(scaleX(10,W)[1](x),.1),i?s.P[0][0]+.4:.4,i?9.6:s.P[1][0]-.4);return {...s,P:put(s.P,i,[v,s.P[i][1]])}},
 says(s){const f=this.facts(s);return `Largest M = ${num(f.top[1])} kN·m. ${s.up?'Rise':'Sag'} = ${num(s.sag,2)} m. So H = M/${s.up?'rise':'sag'} = ${num(f.H)} kN. ${s.up?'Turned over, every pull is a push of the same size. The arch has the right shape for these loads only.':'The rope and the moment line have the same shape: y = M/H.'}`},
 goals:[{text:'Halve the sag. What happens to the pull H?',done:s=>s.sag<=1.05},{text:'Turn the rope into an arch.',done:s=>s.up}],
};
const influenceLab={
 title:'Moment line or influence line?',hint:'Drag the load along the beam. Drag the blue mark to look at another place.',height:()=>470,
 start:{L:8,x:2.4,at:3},demo:u=>({...influenceLab.start,x:mix(.1,7.9,u)}),
 M:(x,a)=>10*(a<=x?a*(8-x)/8:x*(8-a)/8),
 draw(s,W){const m={L:8,sup:[['hinge',0],['roller',8]],P:[[s.x,10]]},r=solve(m),b=scene(m,r,W,{k:4,big:20}),X=b.X,v=this.M(s.x,s.at),A=chart(r.M,X,W,284,50,22,WARM,'M','Moment line, load at '+num(s.x)+' m',{fill:.16,gap:28}),pts=[];for(let x=0;x<=8.0001;x+=.1)pts.push([x,this.M(x,s.at)]);
  pts.push([s.at,this.M(s.at,s.at)]);pts.sort((a,c)=>a[0]-c[0]);
  const B=chart(pts,X,W,436,50,22,BLUE,'','Influence line for M at '+num(s.at)+' m',{to:s.x,fill:.2,gap:28});
  return b.svg+A.svg+B.svg+line(X(s.at),120,X(s.at),A.Y(0),BLUE,1.4,dash)+glow(X(s.at),A.Y(v),BLUE)+line(X(s.x),B.Y(0),X(s.x),B.Y(v),WARM,1.6)+glow(X(s.x),B.Y(v),WARM)+tag(X(s.at),A.Y(v)-13,num(v),BLUE,W)+tag(X(s.x),B.Y(v)-13,num(v),WARM,W)},
 grips(s,W){const [X]=scaleX(8,W),m={L:8,sup:[['hinge',0],['roller',8]],P:[[s.x,10]]},r=solve(m),b=scene(m,r,W,{k:4,big:20});return [grip('x',X(s.x),b.at(s.x)-9-tall(10,4)-2,'Load',num(s.x)+' m'),grip('at',X(s.at),284,'Place to look at',num(s.at)+' m')]},
 move(s,id,x,y,W){const v=clamp(snap(scaleX(8,W)[1](x),.1),.1,7.9);return {...s,[id]:v}},
 says(s){const v=this.M(s.x,s.at);return `Both lines show the same number, ${num(v)} kN·m: the moment at ${num(s.at)} m while the load stands at ${num(s.x)} m. The upper line changes its shape when the load moves. The lower line stays, and only the dot moves on it.`},
 goals:[{text:'Put the load where M at the mark is largest.',done:s=>Math.abs(s.x-s.at)<.06},{text:'Swap the places of the load and the mark. What happens to M?',done:s=>Math.abs(s.x-3)<.06&&Math.abs(s.at-2.4)<.06}],
};
const spreadLab={
 title:'No load acts on a point',hint:'Drag the edge of the load to make it wider.',height:()=>470,
 start:{L:4,c:.8},demo:u=>({L:4,c:mix(.1,4,.5-.5*Math.cos(2*Math.PI*u))}),o:{v:14,m:24,k:4,kq:1.4,big:20},
 model:s=>({L:4,sup:[['hinge',0],['roller',4]],q:[[2-s.c/2,2+s.c/2,20/s.c,20/s.c]]}),
 draw(s,W){const m=this.model(s),r=solve(m),k=Math.min(.55,60/(20/s.c)),b=scene(m,r,W,{...this.o,kq:Math.min(k*2,6)}),d=both(m,r,W,this.o),X=b.X;return b.svg+text(W/2,22,'20 kN over '+num(s.c,1)+' m','middle',WARM)+d.svg+pathOf([[X(0),d.M.Y(0)],[X(2),d.M.Y(20)],[X(4),d.M.Y(0)]],MUTED,1.4,dash)},
 grips(s,W){const [X]=scaleX(4,W);return [grip('c',X(2+s.c/2),76,'Width of the load',num(s.c)+' m')]},
 move(s,id,x,y,W){return {...s,c:clamp(snap(2*(scaleX(4,W)[1](x)-2),.1),.1,4)}},
 says(s){const m=20-20*s.c/8;return `V now slopes instead of jumping. The peak is PL/4 − Pc/8 = 20 − ${num(20*s.c/8,2)} = ${num(m,2)} kN·m. The dashed line is the answer for a load on a point: ${num((20-m)/m*100,0)}% too high.`},
 goals:[{text:'For which width is the peak half of PL/4?',done:s=>s.c>=3.95},{text:'How wide may the load be for an error of only 5%?',done:s=>s.c<=.45&&s.c>=.35}],
};
export const beamLabs={'beam-cut':cutLab,'beam-build':buildLab,'beam-box':boxLab,'beam-hill':hillLab,'beam-hinge':hingeLab,'beam-feet':feetLab,'beam-crane':craneLab,'beam-back':backLab,'beam-cable':cableLab,'beam-influence':influenceLab,'beam-spread':spreadLab};
