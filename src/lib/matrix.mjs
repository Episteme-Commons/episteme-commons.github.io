// Figures for matrices: row operations on a table of numbers, row times column, and a direction that turns with its image.
// Each one has a still drawing and a moving scene. The turning direction can also be moved to give an answer.
import {pen} from './pen.mjs';
const {line,arrow,text,n,INK,BLUE,WARM,MUTED,dash}=pen;
const rad=Math.PI/180,num=x=>Number(String(x).replace('−','-')),parts=t=>String(t??'').split(' / ').filter(Boolean);
const say=x=>typeof x==='string'?x:String(Number((Math.abs(x)<1e-9?0:x).toPrecision(4))).replace('-','−');
const read=t=>parts(t).map(r=>r.trim().split(/\s+/).map(v=>Number.isFinite(num(v))?num(v):v));
// Numbers between two brackets. mark(i, j) gives a colour, show(i, j) hides a cell.
function table(M,x,y,{w=46,h=30,bar,mark=()=>null,show=()=>true}={}){
 const R=M.length,K=M[0].length,W=K*w,H=R*h,side=(X,s)=>`<path d="M${n(X+s*7)} ${n(y)}H${n(X)}V${n(y+H)}H${n(X+s*7)}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;let o='';
 M.forEach((r,i)=>r.forEach((v,j)=>{const c=mark(i,j);if(c)o+=`<rect x="${n(x+j*w+2)}" y="${n(y+i*h+2)}" width="${w-4}" height="${h-4}" rx="4" fill="${c}" fill-opacity=".22"/>`;o+=text(x+j*w+w/2,y+i*h+h/2+5,show(i,j)?say(v):'?')}));
 if(bar)o+=line(x+W-w,y+3,x+W-w,y+H-3,MUTED,1.5,dash);
 return {svg:o+side(x-4,1)+side(x+W+4,-1),W,H};
}
// ---- Row operations. m: '2 1 5 / 1 3 10'; bar=1: last column is the right side; go: '2 -0.5 1' adds −0.5 × row 1 to row 2, 's 1 2' swaps, 'x 2 0.4' multiplies row 2.
export const rowsPlan=({m,go})=>{let M=read(m);const all=[{M}];for(const t of parts(go)){const [a,b,c]=t.trim().split(/\s+/);M=M.map(r=>[...r]);let at,say_;
 if(a==='s'){const p=num(b)-1,q=num(c)-1;[M[p],M[q]]=[M[q],M[p]];at=[p,q];say_=`Swap row ${b} and row ${c}. The order of the equations does not matter.`}
 else if(a==='x'){const p=num(b)-1;M[p]=M[p].map(v=>v*num(c));at=[p];say_=`Multiply row ${b} by ${say(num(c))}.`}
 else{const p=num(a)-1,q=num(c)-1,f=num(b);M[p]=M[p].map((v,j)=>v+f*M[q][j]);at=[p];say_=`${f<0?'Subtract':'Add'} ${Math.abs(Math.abs(f)-1)<1e-9?'':say(Math.abs(f))+' times '}row ${c} ${f<0?'from':'to'} row ${a}.`}
 all.push({M,at,say:say_})}return all};
const rowsSize=M=>[Math.max(200,M[0].length*56+60),M.length*32+30];
const rowsDraw=(M,a,at)=>table(M,30,14,{w:56,h:32,bar:a.bar,mark:i=>at?.includes(i)?WARM:null}).svg;
const rowsScene=a=>{const P=rowsPlan(a),size=rowsSize(P[0].M),label='A table of numbers in brackets';return {size,label,steps:P.length>1?P.slice(1).map((s,k)=>({say:s.say+(k===P.length-2&&a.end?' '+a.end:''),draw:u=>u<.45?rowsDraw(P[k].M,a,s.at):rowsDraw(s.M,a,s.at)})):[{say:a.end??'Read the rows.',draw:()=>rowsDraw(P[0].M,a)}]}};
// ---- Row times column. A: '1 2 / 3 4', B: '5 / 6'; cell: '2 1' shows this element only.
export const timesPlan=({A,B})=>{const P=read(A),Q=read(B);return {P,Q,C:P.map(r=>Q[0].map((_,j)=>r.reduce((s,v,k)=>s+v*Q[k][j],0)))}};
function times(a,upto=-1,u=1){
 const {P,Q,C}=timesPlan(a),h=30,top=Math.max(P.length,Q.length)*h/2+14,w=42,cells=a.cell?[a.cell.split(' ').map(v=>num(v)-1)]:C.flatMap((r,i)=>r.map((_,j)=>[i,j])),now=cells[upto],k=now?Math.min(Q.length-1,Math.floor(u*Q.length)):-1;let x=14,o='';
 const put=(M,opt)=>{const t=table(M,x,top-M.length*h/2,{w,h,...opt});o+=t.svg;x+=t.W};
 put(P,{mark:(i,j)=>now&&i===now[0]&&j<=k?BLUE:null});o+=text(x+17,top+6,'·');x+=34;put(Q,{mark:(i,j)=>now&&j===now[1]&&i<=k?WARM:null});o+=text(x+20,top+6,'=');x+=40;
 put(C,{mark:(i,j)=>now&&i===now[0]&&j===now[1]?MUTED:null,show:(i,j)=>cells.findIndex(c=>c[0]===i&&c[1]===j)>=0&&cells.findIndex(c=>c[0]===i&&c[1]===j)<=(u>=1?upto:upto-1)});
 return {svg:o,size:[Math.max(200,x+14),top*2],label:'Two tables of numbers that are multiplied',cells,C,P,Q};
}
const timesScene=a=>{const s=times(a);return {size:s.size,label:s.label,steps:s.cells.map(([i,j],k)=>({say:`Row ${i+1} times column ${j+1}: ${s.P[i].map((v,t)=>`${say(v)}·${s.Q[t][j]<0?`(${say(s.Q[t][j])})`:say(s.Q[t][j])}`).join(' + ').replaceAll('+ −','− ')} = ${say(s.C[i][j])}.`,draw:u=>times(a,k,u).svg}))}};
// ---- A direction x and its image Ax. m: 'a b c d' with the rows (a b) and (c d). act eigen: turn x until both lie on one line.
export const spinPlan=({m})=>{const [a,b,c,d]=String(m).split(' ').map(num),t=a+d,D=a*d-b*c,q=t*t/4-D,big=Math.sqrt((a*a+b*b+c*c+d*d+Math.sqrt((a*a+b*b+c*c+d*d)**2-4*D*D))/2);
 const eig=q<-1e-9?[]:[t/2+Math.sqrt(Math.max(0,q)),t/2-Math.sqrt(Math.max(0,q))].slice(0,q<1e-9?1:2).map(l=>{const v=Math.hypot(b,l-a)>1e-7?[b,l-a]:Math.hypot(l-d,c)>1e-7?[l-d,c]:Math.abs(l-a)<1e-7?[1,0]:[0,1];return {l,angle:((Math.atan2(v[1],v[0])/rad)%180+180)%180%179.9999999}});
 return {a,b,c,d,t,D,big,eig,to:g=>{const x=Math.cos(g*rad),y=Math.sin(g*rad);return [a*x+b*y,c*x+d*y]}}};
function spin(a,g,keep=[]){
 const p=spinPlan(a),k=Math.min(88/p.big,60),O=[180,106],S=(x,y)=>[O[0]+x*k,O[1]-y*k],[X,Y]=p.to(g),end=S(Math.cos(g*rad),Math.sin(g*rad)),im=S(X,Y);let o=line(60,106,300,106,MUTED,1)+line(180,8,180,204,MUTED,1)+`<circle cx="180" cy="106" r="${n(k)}" fill="none" stroke="${MUTED}" stroke-width="1.5" ${dash}/>`;
 for(const e of keep)o+=line(180-98*Math.cos(e.angle*rad),106+98*Math.sin(e.angle*rad),180+98*Math.cos(e.angle*rad),106-98*Math.sin(e.angle*rad),BLUE,2,dash);
 if(Math.hypot(X,Y)*k>8)o+=arrow(...O,...im,WARM,4)+text(im[0]+(X<0?-14:14),im[1]+(Y<0?16:-6),'Ax','middle',WARM);
 return {svg:o+arrow(...O,...end,BLUE,3.5)+text(end[0]+(Math.cos(g*rad)<0?-12:12),end[1]+16,'x','middle',BLUE),size:[360,212],label:'An arrow x of length one and its image Ax',end};
}
const spinScene=a=>{const p=spinPlan(a),s=spin(a,20),names=p.eig.map(e=>Math.round(e.angle*10)/10);return {size:s.size,label:s.label,follow:'Turn x once around',load:u=>spin(a,360*u).svg,steps:p.eig.length?p.eig.map((e,i)=>({say:`At ${say(names[i])}°, Ax lies on the same line as x. ${Math.abs(e.l)<1e-9?'It has the length zero':`It is ${say(Math.abs(e.l))} times as long${e.l<0?' and points back':''}`}. So λ = ${say(e.l)}.`,draw:u=>spin(a,(i?p.eig[0].angle:0)+(e.angle-(i?p.eig[0].angle:0))*u,p.eig.slice(0,i)).svg})):[{say:'Ax never lies on the line of x. This matrix has no real eigenvalue.',draw:u=>spin(a,360*u).svg}]}};

export const matrixDraws={rows:a=>{void [a.go,a.end];return {svg:rowsDraw(read(a.m),a),size:rowsSize(read(a.m)),label:'A table of numbers in brackets'}},times:a=>times(a,a.full?timesPlan(a).C.flat().length:-1),spin:a=>spin(a,num(a.at??20),a.show?spinPlan(a).eig:[])};
export const matrixScenes={rows:rowsScene,times:timesScene,spin:spinScene};
export const matrixNames={eigen:'Direction of x in degrees'};
export function matrixAct({draw,args},act,value){
 if(act.kind==='eigen'){const v=value??act.min,s=spin(args,v);return {size:s.size,label:s.label,svg:s.svg+`<circle cx="${n(s.end[0])}" cy="${n(s.end[1])}" r="9" fill="${INK}"/>`,at:(x,y)=>{const t=Math.atan2(106-y,x-180)/rad;return act.min<0?t:(t+360)%180}}}
 return null;
}
