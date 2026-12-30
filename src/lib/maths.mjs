// Figures for mathematics: a number line, a product as areas, bars, the unit circle, arrows that add, strips below a curve, a tangent, hills with contour lines, a field and a stretched grid.
// Each one has a still drawing, a moving scene and, where it helps, a way to answer on the figure.
import {pen} from './pen.mjs';
import {evaluate} from './questions.mjs';
const {line,arrow,both,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),lerp=(a,b,u)=>a+(b-a)*u,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),list=t=>String(t??'').split(' / ').filter(Boolean);
const say=x=>String(Number(Math.abs(x)<1e-9?0:x.toPrecision(3))).replace('-','−');
const dot=(x,y,c=INK,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"/>`,ring=(x,y,r,c=INK,w=2,extra='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const shape=(pts,c=BLUE,o=.16,edge=INK)=>`<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="${edge}" stroke-width="1.5"/>`;
const formula=(source,...names)=>{const t=String(source).replaceAll('−','-');return (...v)=>evaluate(t,Object.fromEntries(names.map((k,i)=>[k,v[i]])))};
const nice=w=>{const p=10**Math.floor(Math.log10(w/5)),k=w/5/p;return p*(k<1.5?1:k<3.5?2:k<7.5?5:10)};
// ---- Number line. dots: 'x label / …', spans: 'from to label / …', hole: dots with this place in the list are open.
const lineAt=({min,max})=>x=>30+(num(x)-num(min))/(num(max)-num(min))*300;
function axis(a,u=1,only){
 const X=lineAt(a),lo=num(a.min),hi=num(a.max),d=nice(hi-lo),holes=list(a.holes);let o=arrow(18,90,350,90,INK,2);
 for(let x=Math.ceil(lo/d-1e-9)*d;x<=hi+1e-9;x+=d)o+=line(X(x),84,X(x),96,INK,1.5)+text(X(x),116,say(x));
 list(a.spans).forEach((s,i)=>{const [p,q,...t]=s.split(' '),v=only===undefined?1:i<only?1:i===only?u:0;if(v>0)o+=line(X(p),90,X(lerp(num(p),num(q),v)),90,i%2?WARM:BLUE,8,'stroke-opacity=".6"')+text((X(p)+X(q))/2,58-22*(i%2),t.join(' '),'middle',i%2?WARM:BLUE)});
 list(a.dots).forEach((s,i)=>{const [p,...t]=s.split(' '),k=holes.includes(p);o+=(k?`<circle cx="${n(X(p))}" cy="90" r="6" fill="var(--paper,white)" stroke="${INK}" stroke-width="2.5"/>`:dot(X(p),90,INK,6))+text(X(p),140+18*(i%2),t.join(' '))});
 return {svg:o,size:[360,170],label:'A number line',X};
}
const axisScene=a=>{const s=axis(a),S=list(a.spans);return {size:s.size,label:s.label,steps:S.length?S.map((_,i)=>({say:list(a.go)[i]??'Mark this part of the line.',draw:u=>axis(a,u,i).svg})):[{say:a.go??'Find the place on the line.',draw:u=>s.svg+ring(s.X(list(a.dots)[0].split(' ')[0]),90,12+6*Math.sin(u*Math.PI*4),WARM,2.5)}]}};
// ---- (a + b)·(c + d) as an area. a, b along the top, c, d down the side. A, B, C, D: other names for them; cells: names of the four areas.
function tiles(a,u=1){
 const W=[num(a.a),num(a.b??0)],H=[num(a.c),num(a.d??0)],k=Math.min(210/(W[0]+W[1]),130/(H[0]+H[1])),names=[[a.A??say(W[0]),a.B??say(W[1])],[a.C??say(H[0]),a.D??say(H[1])]],cells=list(a.cells),g=16*(1-u),x0=70,y0=34;let o='';
 W.forEach((w,i)=>{if(!w)return;const x=x0+(i?W[0]*k+g:0);o+=text(x+w*k/2,22,names[0][i]);H.forEach((h,j)=>{if(!h)return;const y=y0+(j?H[0]*k+g:0);o+=shape([[x,y],[x+w*k,y],[x+w*k,y+h*k],[x,y+h*k]],(i+j)%2?WARM:BLUE,.2)+(a.ask?'':text(x+w*k/2,y+h*k/2+5,cells[2*j+i]??say(w*h)))})});
 H.forEach((h,j)=>{if(h)o+=text(x0-12,y0+(j?H[0]*k+g:0)+h*k/2+5,names[1][j],'end')});
 return {svg:o,size:[360,196],label:'A rectangle that is cut into parts. Its sides are the two factors'};
}
const tilesScene=a=>{const s=tiles(a);return {size:s.size,label:s.label,follow:'Push the parts together',load:u=>tiles(a,u).svg,steps:[{say:'Each part of one side meets each part of the other side. So there is one area for each pair.',draw:u=>tiles(a,1-u).svg},{say:'All areas together are the whole product.',draw:u=>tiles(a,u).svg}]}};
// ---- Bars. v: values, names; max: top of the scale; unit; ask: the last bar is hidden.
const barTop=a=>num(a.max??Math.max(...list(a.v).map(num))*1.1);
function bars(a,u=1){
 const V=list(a.v).map(num),N=list(a.names),top=barTop(a),w=Math.min(56,250/V.length-12),d=nice(top);let o=line(44,170,350,170)+line(44,170,44,22);
 for(let y=0;y<=top*1.0001;y+=d)o+=line(40,170-y/top*140,44,170-y/top*140,INK,1.5)+text(37,175-y/top*140,say(y),'end');
 V.forEach((v,i)=>{const x=62+i*(290/V.length),last=i===V.length-1,hide=a.ask&&last,h=v/top*140*clamp(u*V.length-i,0,1);if(!hide)o+=shape([[x,170],[x+w,170],[x+w,170-h],[x,170-h]],last?WARM:BLUE,.3)+(h>1?text(x+w/2,164-h,say(v)):'');o+=text(x+w/2,190,N[i])});
 return {svg:o+text(44,14,a.unit,'middle'),size:[360,202],label:'Bars that compare values',x:62+(V.length-1)*(290/V.length)+w/2,w,Y:v=>170-v/top*140,top};
}
const barsScene=a=>{const s=bars(a);return {size:s.size,label:s.label,follow:'Let them grow',load:u=>bars(a,u).svg,steps:[{say:a.go??'Compare the heights: the ratio of two bars counts, not only their difference.',draw:u=>bars(a,u).svg}]}};
// ---- Unit circle. show: 'sin cos tan', name: another text for the angle.
function circle(a,at,ask=a.ask){
 const v=at??num(a.angle),c=Math.cos(v*rad),s=Math.sin(v*rad),R=78,x=120,y=106,p=[x+R*c,y-R*s],on=String(a.show??'sin cos').split(' '),big=on.includes('tan')&&Math.abs(c)>.4;let o=line(20,y,226,y,MUTED,1.3)+line(x,8,x,204,MUTED,1.3)+ring(x,y,R);
 const w=((v%360)+360)%360,pts=Array.from({length:31},(_,i)=>[x+24*Math.cos(w*i/30*rad),y-24*Math.sin(w*i/30*rad)]);o+=pathOf(pts,MUTED,2);
 if(on.includes('cos'))o+=line(x,y,p[0],y,WARM,5);if(on.includes('sin'))o+=line(p[0],y,...p,BLUE,5);
 if(big)o+=line(x+R,12,x+R,200,MUTED,1.3,dash)+line(x+R,y,x+R,clamp(y-R*s/c,4,204),INK,4)+line(...p,x+R,y-R*s/c,MUTED,1.5,dash);
 o+=line(x,y,...p,INK,3)+dot(...p,INK,6)+text(238,46,a.name??`angle ${say(Number(v.toFixed(1)))}°`,'start');
 if(!ask)on.forEach((t,i)=>{o+=text(238,76+26*i,`${t} = ${t==='tan'&&Math.abs(c)<1e-9?'no value':say(Number((t==='sin'?s:t==='cos'?c:s/c).toFixed(3)))}`,'start',t==='sin'?BLUE:t==='cos'?WARM:INK)});
 return {svg:o,size:[360,212],label:'The unit circle with an angle, its sine and its cosine',C:[x,y],R};
}
const circleScene=a=>{const s=circle(a),v=num(a.angle);return {size:s.size,label:s.label,follow:'Turn the point',load:u=>circle({...a,name:' '},360*u,1).svg,steps:[{say:a.go??'The point runs round the circle. Its height is the sine, its place to the side is the cosine.',draw:u=>circle({...a,name:undefined},v*u).svg}]}};
// ---- Arrows in a grid. v: 'x y name / …'; chain: one after the other, with their sum; ask: the sum is hidden.
export function vecsPlan(a){
 const V=list(a.v).map(t=>{const [x,y,...m]=t.split(' ');return {x:num(x),y:num(y),name:m.join(' ')}}),sum=V.reduce((s,q)=>[s[0]+q.x,s[1]+q.y],[0,0]);
 const pts=[[0,0],sum,...V.map(q=>[q.x,q.y])];if(a.chain){let p=[0,0];for(const q of V){p=[p[0]+q.x,p[1]+q.y];pts.push(p)}}
 const m=num(a.max??0),xs=pts.map(p=>p[0]).concat(m?[-m*.15,m]:[]),ys=pts.map(p=>p[1]).concat(m?[-m*.15,m*.7]:[]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),k=Math.min(280/(x1-x0||1),150/(y1-y0||1)),ox=180-(x0+x1)/2*k,oy=106+(y0+y1)/2*k;
 return {V,sum,k,S:(x,y)=>[ox+x*k,oy-y*k]};
}
function vecs(a,u){
 const {V,sum,k,S}=vecsPlan(a),O=S(0,0);let o='';const d=nice(Math.max(300/k,1e-6));
 if(!a.nogrid)for(let i=-40;i<=40;i++){const [x]=S(i*d,0),[,y]=S(0,i*d);if(x>14&&x<346)o+=line(x,12,x,200,MUTED,i?.5:1.3,'stroke-opacity=".5"');if(y>12&&y<200)o+=line(14,y,346,y,MUTED,i?.5:1.3,'stroke-opacity=".5"')}
 let p=[0,0];V.forEach((q,i)=>{const s=a.chain?p:[0,0],v=u===undefined?1:clamp(u*(V.length+(a.chain?1:0))-i,0,1),e=[s[0]+q.x*v,s[1]+q.y*v],A=S(...s),B=S(...e);if(v>.05&&Math.hypot(q.x,q.y)*k*v>8)o+=arrow(...A,...B,[BLUE,WARM,INK][i%3],3.5);if(v===1){const L=Math.hypot(q.x,q.y)||1;o+=text(a.chain?(A[0]+B[0])/2-14*q.y/L*-1:B[0]+12*q.x/L,(a.chain?(A[1]+B[1])/2+14*q.x/L+4:B[1]-12*q.y/L+4),q.name,'middle',[BLUE,WARM,INK][i%3])}p=[p[0]+q.x,p[1]+q.y]});
 const w=u===undefined?1:clamp(u*(V.length+1)-V.length,0,1);if(a.chain&&!a.ask&&w>.05&&Math.hypot(...sum)*k*w>8)o+=arrow(...O,...S(sum[0]*w,sum[1]*w),INK,4)+(w===1&&a.sum?text(S(...sum)[0]+10,S(...sum)[1]-8,a.sum,'start'):'');
 return {svg:o+dot(...O),size:[360,212],label:a.chain?'Arrows one after the other, and the arrow from start to end':'Arrows from one point in a grid'};
}
const vecsScene=a=>{const s=vecs(a);return {size:s.size,label:s.label,follow:'Draw the arrows',load:u=>vecs(a,u).svg,steps:list(a.go).length>1?list(a.go).map((t,i,L)=>({say:t,draw:u=>vecs(a,(i+u)/L.length).svg})):[{say:a.go??(a.chain?'Put the arrows one after the other. The arrow from the start to the end is the sum.':'Compare lengths and directions.'),draw:u=>vecs(a,u).svg}]}};
// ---- Strips below a curve from a to b. how: left, right, mid or trap.
export const stripsSum=({f,a,b,n:m,how='mid'})=>{const F=formula(f,'x'),A=num(a),h=(num(b)-A)/num(m);let s=0;for(let i=0;i<num(m);i++){const x=A+i*h;s+=h*(how==='left'?F(x):how==='right'?F(x+h):how==='mid'?F(x+h/2):(F(x)+F(x+h))/2)}return s};
export const slopeAt=(f,x)=>{const F=formula(f,'x'),h=1e-5*Math.max(1,Math.abs(x));return (F(x+h)-F(x-h))/(2*h)};
const chart=(a)=>{const x0=num(a.xmin??0),x1=num(a.xmax),y0=num(a.ymin??0),y1=num(a.ymax),X=x=>50+(x-x0)/(x1-x0)*250,Y=y=>184-(y-y0)/(y1-y0)*156,F=formula(a.f,'x');let o='';const dx=nice(x1-x0),dy=nice(y1-y0),base=Y(clamp(0,y0,y1)),side=X(clamp(0,x0,x1));
 for(let x=Math.ceil(x0/dx-1e-9)*dx;x<=x1+1e-9;x+=dx)o+=line(X(x),184,X(x),188,INK,1.5)+text(X(x),202,say(x));for(let y=Math.ceil(y0/dy-1e-9)*dy;y<=y1+1e-9;y+=dy)o+=line(46,Y(y),50,Y(y),INK,1.5)+text(43,Y(y)+5,say(y),'end');
 o+=line(50,184,304,184)+line(50,184,50,22)+(y0<0?line(50,base,304,base,MUTED,1.2,dash):'')+(x0<0?line(side,184,side,22,MUTED,1.2,dash):'')+text(304,220,a.xl??'x','end')+text(50,14,a.yl??'y');
 const pts=[];for(let i=0;i<=100;i++){let y;try{y=F(lerp(x0,x1,i/100))}catch{continue}if(y>=y0-1e-9&&y<=y1+1e-9)pts.push([X(lerp(x0,x1,i/100)),Y(y)])}
 return {svg:o,curve:pathOf(pts,BLUE,3),X,Y,F,x0,x1,y0,y1,base}};
function strips(a,m=num(a.n??4),b=num(a.b)){
 const c=chart(a),A=num(a.a),h=(b-A)/m,how=a.how??'mid';let o='';
 for(let i=0;i<m;i++){const x=A+i*h,L=how==='left'?c.F(x):how==='right'?c.F(x+h):how==='mid'?c.F(x+h/2):c.F(x),R=how==='trap'?c.F(x+h):L;if(Math.abs(h)>1e-9)o+=shape([[c.X(x),c.base],[c.X(x),c.Y(clamp(L,c.y0,c.y1))],[c.X(x+h),c.Y(clamp(R,c.y0,c.y1))],[c.X(x+h),c.base]],(L+R)/2<0?WARM:BLUE,.2,m>40?'none':INK)}
 return {svg:c.svg+o+c.curve,size:[360,228],label:'A curve with thin strips between it and the axis',c};
}
const stripsScene=a=>{const s=strips(a),m=num(a.n??4);return {size:s.size,label:s.label,follow:'Make the strips thinner',load:u=>strips(a,Math.max(1,Math.round(m*2**(u*3)))).svg,steps:[{say:list(a.go)[0]??'Cut the area into strips and add them.',draw:u=>strips(a,m,lerp(num(a.a),num(a.b),u)).svg},{say:list(a.go)[1]??'With thinner strips, the sum comes closer to the area below the curve.',draw:u=>strips(a,Math.round(m*2**(u*4))).svg}]}};
// ---- Tangent at x. second: a second point for the line through two points. ask: no slope is shown.
function tangent(a,slope,step){
 const c=chart(a),x=num(a.x),y=c.F(x),g=slope??(step?(c.F(x+step)-y)/step:slopeAt(a.f,x)),k=(c.X(1)-c.X(0)),q=(c.Y(0)-c.Y(1)),L=90/Math.hypot(k,g*q),show=!a.ask&&slope===undefined;
 return {svg:c.svg+c.curve+line(c.X(x-L),c.Y(y-g*L),c.X(x+L),c.Y(y+g*L),WARM,3)+(step?dot(c.X(x+step),c.Y(y+g*step),WARM,6):'')+dot(c.X(x),c.Y(y),INK,6)+(show?text(304,14,'slope '+say(g),'end',WARM):''),size:[360,228],label:'A curve with a straight line that touches it',c,L,k,q,P:[c.X(x),c.Y(y)]};
}
const tangentScene=a=>{const c=chart(a),s=c.svg+c.curve,x=num(a.x),far=(c.x1-x)*.7;return {size:[360,228],label:'A curve with a straight line that touches it',follow:'Move along the curve',load:u=>{const p=lerp(c.x0,c.x1,u);let y;try{y=c.F(p)}catch{return s}return s+(y>=c.y0&&y<=c.y1?dot(c.X(p),c.Y(y),WARM,7):'')},steps:[{say:'Take a second point on the curve and draw the line through both. Then move the second point closer.',draw:u=>tangent(a,undefined,Math.max(far*(1-u),far*.02)).svg},{say:a.go??'In the end, the line touches the curve. Its slope is the derivative.',draw:()=>tangent({...a,ask:undefined}).svg}]}};
// ---- Contour lines of f(x, y) and the direction of steepest climb at a point. at: 'x y'.
export const gradAt=(f,x,y)=>{const F=formula(f,'x','y'),h=1e-5;return [(F(x+h,y)-F(x-h,y))/(2*h),(F(x,y+h)-F(x,y-h))/(2*h)]};
const plane=a=>{const w=num(a.w??4),k=90/w;return {w,k,S:(x,y)=>[180+x*k,106-y*k],frame:line(180,12,180,200,MUTED,1.2)+line(86,106,274,106,MUTED,1.2)+text(280,111,'x','start')+text(188,20,'y','start')+text(180+90,124,say(w),'middle',MUTED)}};
function hills(a,angle){
 const {w,S,frame}=plane(a),F=formula(a.f,'x','y'),N=36,g=Array.from({length:N+1},(_,i)=>Array.from({length:N+1},(_,j)=>F(lerp(-w,w,i/N),lerp(-w,w,j/N)))),all=g.flat(),lo=Math.min(...all),hi=Math.max(...all);let o='';
 for(let l=1;l<=7;l++){const v=lerp(lo,hi,l/8+1.7e-4);let d='';for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],hit=[];for(let e=0;e<4;e++){const [p,r]=[q[e],q[(e+1)%4]],s=g[p[0]][p[1]]-v,t=g[r[0]][r[1]]-v;if(s*t<0){const z=s/(s-t);hit.push(S(lerp(-w,w,lerp(p[0],r[0],z)/N),lerp(-w,w,lerp(p[1],r[1],z)/N)))}}for(let e=0;e+1<hit.length;e+=2)d+=`M${n(hit[e][0])} ${n(hit[e][1])}L${n(hit[e+1][0])} ${n(hit[e+1][1])}`}o+=`<path d="${d||'M0 0'}" stroke="${BLUE}" stroke-width="${n(1+l*.3)}" stroke-opacity=".7" fill="none"/>`}
 const [x,y]=String(a.at??'0 0').split(' ').map(num),p=S(x,y),v=angle??(a.ask?null:Math.atan2(...gradAt(a.f,x,y).reverse())/rad);
 return {svg:frame+o+(v===null?'':arrow(...p,p[0]+52*Math.cos(v*rad),p[1]-52*Math.sin(v*rad),WARM,4))+dot(...p,INK,6),size:[360,212],label:'Lines of equal value around a point. Thicker lines have larger values',p};
}
const hillsScene=a=>{const still=hills({...a,ask:1}),end=hills({...a,ask:undefined}),[x,y]=String(a.at??'0 0').split(' ').map(num),to=Math.atan2(...gradAt(a.f,x,y).reverse())/rad;return {size:still.size,label:still.label,steps:[{say:'Turn the direction. Along a line of equal value, nothing changes.',draw:u=>hills(a,to-90+90*u).svg},{say:a.go??'The gradient stands at a right angle to the line and points to larger values.',draw:()=>end.svg}]}};
// ---- A field with arrows. u, v: expressions in x and y. A small wheel or a drop moves with it.
function field(a,t){
 const {w,S,frame}=plane(a),U=formula(a.u,'x','y'),V=formula(a.v,'x','y'),P=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*w/3.4,y=j*w/3.4;let p;try{p=[U(x,y),V(x,y)]}catch{continue}P.push([x,y,...p])}
 const top=Math.max(...P.map(p=>Math.hypot(p[2],p[3])))||1;let o=frame;for(const [x,y,p,q] of P){const [X,Y]=S(x,y),k=24/top;if(Math.hypot(p,q)*k>5)o+=arrow(X,Y,X+p*k,Y-q*k,BLUE,1.8);else o+=dot(X,Y,BLUE,1.8)}
 if(t!==undefined)for(let i=0;i<8;i++){let [x,y]=[w*.45*Math.cos(i*45*rad),w*.45*Math.sin(i*45*rad)];for(let k=0;k<Math.round(t*30);k++){let p,q;try{p=U(x,y);q=V(x,y)}catch{break}x+=p*w/top/30*.8;y+=q*w/top/30*.8;x=clamp(x,-w,w);y=clamp(y,-w,w)}o+=dot(...S(x,y),WARM,5)}
 return {svg:o,size:[360,212],label:'Small arrows that show a field in a plane'};
}
const fieldScene=a=>{const s=field(a);return {size:s.size,label:s.label,follow:'Let drops move with it',load:u=>u>0?field(a,u).svg:s.svg,steps:[{say:a.go??'Watch the ring of drops: does it grow, and does it turn?',draw:u=>field(a,u).svg}]}};
// ---- A 2 × 2 matrix as a stretched grid. m: 'a b c d', with the rows (a b) and (c d).
function grid(a,u=1){
 const [p,q,r,s]=String(a.m).split(' ').map(num),M=[lerp(1,p,u),lerp(0,q,u),lerp(0,r,u),lerp(1,s,u)],{w,S,frame}=plane({w:a.w??3}),T=(x,y)=>S(M[0]*x+M[1]*y,M[2]*x+M[3]*y);let o=frame;
 for(let i=-2;i<=2;i++)o+=line(...T(i,-2),...T(i,2),MUTED,1)+line(...T(-2,i),...T(2,i),MUTED,1);
 o+=shape([T(0,0),T(1,0),T(1,1),T(0,1)],BLUE,.25)+arrow(...T(0,0),...T(1,0),WARM,3.5)+arrow(...T(0,0),...T(0,1),BLUE,3.5);
 return {svg:`<svg x="0" y="0" width="360" height="212" viewBox="0 0 360 212">${o}</svg>`,size:[360,212],label:'A square grid that a matrix stretches and turns'};
}
const gridScene=a=>{const s=grid(a);return {size:s.size,label:s.label,follow:'Let the matrix act',load:u=>grid(a,u).svg,steps:[{say:a.go??'The first column is the new place of (1, 0), the second column that of (0, 1). The area of the square grows by the determinant.',draw:u=>grid(a,u).svg}]}};

export const mathsDraws={axis:a=>axis(a),tiles:a=>tiles(a),bars:a=>bars(a),circle:a=>circle(a),vecs:a=>vecs(a),strips:a=>strips(a),tangent:a=>tangent(a),hills:a=>hills(a),field:a=>field(a),grid:a=>grid(a)};
export const mathsScenes={axis:axisScene,tiles:tilesScene,bars:barsScene,circle:circleScene,vecs:vecsScene,strips:stripsScene,tangent:tangentScene,hills:hillsScene,field:fieldScene,grid:gridScene};
// Answers on these figures: a place on the line, the height of a bar, an angle on the circle, the direction of an arrow, the end of an area, a slope, the way uphill.
export function mathsAct({draw,args},act,value){
 const v=value??act.min;
 if(act.kind==='mark'){const s=axis(args);return {...s,svg:s.svg+line(s.X(v),64,s.X(v),90,INK,2)+dot(s.X(v),90,INK,9),at:x=>num(args.min)+(x-30)/300*(num(args.max)-num(args.min))}}
 if(act.kind==='fill'){const s=bars({...args,ask:1}),y=s.Y(v);return {...s,svg:s.svg+shape([[s.x-s.w/2,170],[s.x+s.w/2,170],[s.x+s.w/2,y],[s.x-s.w/2,y]],WARM,.3)+dot(s.x,y,INK,9),at:(x,y)=>(170-y)/140*s.top}}
 if(act.kind==='swing'){const s=circle(args,v,1);return {...s,svg:s.svg+dot(s.C[0]+s.R*Math.cos(v*rad),s.C[1]-s.R*Math.sin(v*rad),INK,9),at:(x,y)=>{const t=Math.atan2(s.C[1]-y,x-s.C[0])/rad;return act.min<0?t:(t+360)%360}}}
 if(act.kind==='point'){const s=vecs({...args,ask:1}),{S}=vecsPlan(args),o=S(0,0),e=[o[0]+70*Math.cos(v*rad),o[1]-70*Math.sin(v*rad)];return {...s,svg:s.svg+arrow(...o,...e,INK,4)+dot(...e,INK,9),at:(x,y)=>{const t=Math.atan2(o[1]-y,x-o[0])/rad;return act.min<0?t:(t+360)%360}}}
 if(act.kind==='edge'){const s=strips({...args,b:String(v)},24),{X,x0,x1}=s.c;return {...s,svg:s.svg+line(X(v),184,X(v),30,INK,1.5,dash)+dot(X(v),184,INK,9),at:x=>x0+(x-50)/250*(x1-x0)}}
 if(act.kind==='slope'){const s=tangent({...args,ask:1},v),d=62/Math.hypot(s.k,v*s.q);return {...s,svg:s.svg+dot(s.P[0]+d*s.k,s.P[1]-d*v*s.q,INK,9),at:(x,y)=>(s.P[1]-y)/s.q/(Math.max(6,x-s.P[0])/s.k)}}
 if(act.kind==='uphill'){const s=hills({...args,ask:1},v);return {...s,svg:s.svg+dot(s.p[0]+52*Math.cos(v*rad),s.p[1]-52*Math.sin(v*rad),INK,9),at:(x,y)=>{const t=Math.atan2(s.p[1]-y,x-s.p[0])/rad;return act.min<0?t:(t+360)%360}}}
 return null;
}
export const mathsNames={mark:'Place on the line',fill:'Height of the bar',swing:'Angle',point:'Direction',edge:'Right end',slope:'Slope',uphill:'Direction'};
