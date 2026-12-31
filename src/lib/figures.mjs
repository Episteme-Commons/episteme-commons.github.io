// Interactive lesson figures. Each draw() returns the picture and its caption,
// so the server can render the starting state and the browser can redraw it.
import {below} from './questions.mjs';
import {pidPlan} from './freq.mjs';
import {statePlan} from './state.mjs';
import {taylorPlan,gasPlan} from './deep.mjs';
import {factorPlan} from './research.mjs';
import {rootsPlan,marchPlan,rodPlan} from './solve.mjs';
import {frontPlan,tunePlan,wigglePlan} from './model.mjs';
const num=(x,d=2)=>String(Number(x.toFixed(d))).replace('-','−');
const line=(x1,y1,x2,y2,c='var(--line)',w=1,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const text=(x,y,t,anchor='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const path=points=>'M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L');

function scaling(s){
 const X=v=>50+v*118,Y=v=>232-v*22;
 const curve=(f,c,dash='')=>{const p=[];for(let v=.25;v<=3.001;v+=.05){const y=f(v);if(y<=9.2)p.push([X(v),Y(y)])}return `<path d="${path(p)}" fill="none" stroke="${c}" stroke-width="3" ${dash}/>`};
 const rules=[['1/x',v=>1/v,'var(--muted)','stroke-dasharray="3 5"'],['x',v=>v,'var(--ink)',''],['x²',v=>v*v,'var(--accent)',''],['x³',v=>v**3,'var(--warm)','stroke-dasharray="9 5"']];
 let svg='';
 for(const y of [0,2,4,6,8])svg+=line(50,Y(y),404,Y(y))+text(42,Y(y)+4,y,'end');
 for(const x of [0,1,2,3])svg+=line(X(x),Y(9),X(x),Y(0))+text(X(x),252,x);
 svg+=rules.map(r=>curve(r[1],r[2],r[3])).join('');
 svg+=line(X(s),Y(9),X(s),Y(0),'var(--accent-ink)',1.5);
 svg+=rules.map(([,f,c])=>f(s)<=9.2?`<circle cx="${X(s)}" cy="${Y(f(s))}" r="5" fill="${c}" stroke="var(--panel)" stroke-width="1.5"/>`:'').join('');
 svg+=text(412,Y(3)+4,'x','start')+text(412,Y(9)+4,'x²','start')+text(X(2.08)+6,Y(9)-3,'x³')+text(412,Y(1/3)-2,'1/x','start')+text(227,272,'Scale factor of x');
 return {svg,label:'Four curves against the scale factor: inverse, length, area and volume.',rows:[['Length, x',num(s)+' ×'],['Area, x²',num(s*s)+' ×'],['Volume, x³',num(s**3)+' ×'],['Inverse, 1/x',num(1/s)+' ×']],
  text:s===1?'Nothing changes at a factor of 1. Move the slider.':`Every length is ${num(s)} times the original. The area is ${num(s*s)} times, and the volume ${num(s**3)} times.`};
}

const moves=[
 ['v = u + at','20','5 + 3t','Start. The letter t is multiplied by a, and then u is added.',20],
 ['v − u = at','20 − 5','3t','Subtract u from both sides. Both sides go down by 5.',15],
 ['(v − u)/a = t','15/3','t','Divide both sides by a. This needs a to be different from zero.',5]
];
function balance(i){
 const [equation,left,right,why,value]=moves[i],w=value*15;
 let svg=text(225,38,equation,'middle','class="big"');
 for(const [y,name,side] of [[80,'Left',left],[158,'Right',right]]){
  svg+=text(62,y+27,name,'end')+`<rect x="74" y="${y}" width="${w}" height="42" rx="6" fill="${y===80?'var(--accent)':'var(--warm)'}"/>`+text(82+w,y+27,side.includes('t')&&side!==String(value)?side+' = '+value:side===String(value)?side:side+' = '+value,'start');
 }
 svg+=line(74+w,68,74+w,212,'var(--ink)',1.5,'stroke-dasharray="4 4"')+text(74,238,'0')+text(74+w,238,value);
 return {svg,label:'Two bars of equal length show the value of each side of the equation.',rows:[['Equation',equation],['Value of each side',String(value)]],text:why+(i===2?' So t = 5 s. Check: 5 + 3 × 5 = 20.':'')};
}

function carts(a){
 const X=t=>52+t*17.2,Y=d=>232-d*3.6,B=t=>20+2*t,end=20,top=60;
 const t=a>2?20/(a-2):null,meet=t!==null&&t<=end&&a*t<=top;
 const ray=f=>{const p=[];for(let k=0;k<=end*20;k++){const x=k/20;if(f(x)<=top)p.push([X(x),Y(f(x))])}return path([p[0],p[p.length-1]])};
 let svg='';
 for(const d of [0,20,40,60])svg+=line(52,Y(d),396,Y(d))+text(44,Y(d)+4,d,'end');
 for(const x of [0,5,10,15,20])svg+=line(X(x),Y(top),X(x),Y(0))+text(X(x),250,x);
 svg+=`<path d="${ray(B)}" stroke="var(--warm)" stroke-width="3" stroke-dasharray="9 5" fill="none"/><path d="${ray(x=>a*x)}" stroke="var(--accent)" stroke-width="3" fill="none"/>`;
 svg+=text(X(20)+6,Y(60)+4,'B','start');
 const ta=Math.min(end,top/a);svg+=ta<end?text(X(ta),Y(top)-6,'A'):text(X(20)+6,Y(a*20)+4,'A','start');
 if(meet)svg+=line(X(t),Y(a*t),X(t),Y(0),'var(--ink)',1.5,'stroke-dasharray="3 4"')+`<circle cx="${X(t)}" cy="${Y(a*t)}" r="6" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.5"/>`;
 svg+=text(224,272,'Time (s)')+text(60,10,'Distance (m)','start');
 return {svg,label:'Distance against time for two carts. Cart B is the dashed line and starts at 20 metres.',rows:[['Cart A',`d = ${num(a)}t`],['Cart B','d = 20 + 2t'],['They meet',t===null?'Never':`${num(t)} s, ${num(a*t)} m`]],
  text:t===null?(a===2?'Equal speeds give parallel lines. A never catches B, so the system has no solution.':'A is slower than B. The lines cross only before the start, at a negative time, so A never catches B.'):`A gains ${num(a-2)} m on B every second and must make up 20 m. They meet after 20/${num(a-2)} = ${num(t)} s.`+(meet?'':' That is outside this graph.')};
}

const sizes={'-10':['about the width of an atom','0.1 nm'],'-9':['a few atoms side by side','1 nm'],'-8':['about the thickness of a cell membrane','10 nm'],'-7':['about the size of a flu virus','100 nm'],'-6':['about the size of a small bacterium','1 µm'],'-5':['about the size of a red blood cell','10 µm'],'-4':['about the width of a thick human hair','0.1 mm'],'-3':['about the thickness of a thin metal sheet','1 mm'],'-2':['about the width of a finger','1 cm'],'-1':['about the width of a hand','10 cm'],'0':['about the length of a long step','1 m'],'1':['about the length of a bus','10 m'],'2':['about the length of a football pitch','100 m'],'3':['about 12 minutes on foot','1 km'],'4':['a little more than the height of Mount Everest','10 km'],'5':['about the height where space is said to begin','100 km'],'6':['a little more than the length of Great Britain','1000 km'],'7':['a little less than the diameter of the Earth','10 000 km']};
const raise=n=>[...String(n)].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const plain=n=>n<0?'0.'+'0'.repeat(-n-1)+'1':('1'+'0'.repeat(n)).replace(/(?<=\d)(?=(\d{3})+$)/g,n>3?' ':'');
function powers(n){
 const X=k=>30+(k+10)*23.2,[what,unit]=sizes[n];
 let svg=text(225,62,`10${raise(n)} m`,'middle','class="big"')+text(225,96,'= '+plain(n)+' m');
 svg+=line(X(-10),170,X(7),170,'var(--ink)',1.5);
 for(let k=-10;k<=7;k++)svg+=line(X(k),k%5?164:158,X(k),170,'var(--ink)',1.5);
 for(const k of [-10,-5,0,5])svg+=text(X(k),195,'10'+raise(k));
 svg+=`<path d="M${X(n)} 156l-9-16h18Z" fill="var(--accent)"/>`+text(225,226,'Each mark is 10 times the one before');
 return {svg,label:'A scale of powers of ten from the size of an atom to the size of the Earth.',rows:[['Power of ten',`10${raise(n)} m`],['Written out',plain(n)+' m'],['Same length',unit]],text:`10${raise(n)} m is ${what}.`};
}

function decay(n){
 const left=2**-n,X=(x,o)=>o+x*29,Y=v=>214-v*1.6,L=v=>214-(Math.log10(v))*80;
 let svg=text(118,22,'Ordinary scale')+text(334,22,'Logarithmic scale');
 for(const v of [0,25,50,75,100])svg+=line(46,Y(v),191,Y(v))+text(40,Y(v)+4,v,'end');
 for(const v of [1,10,100])svg+=line(262,L(v),407,L(v))+text(256,L(v)+4,v,'end');
 for(const o of [46,262])for(let k=0;k<=5;k++)svg+=line(X(k,o),54,X(k,o),214)+text(X(k,o),232,k);
 const a=[],b=[];for(let x=0;x<=5.001;x+=.1){a.push([X(x,46),Y(100*2**-x)]);b.push([X(x,262),L(100*2**-x)])}
 svg+=`<path d="${path(a)}" fill="none" stroke="var(--accent)" stroke-width="3"/><path d="${path(b)}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
 svg+=`<circle cx="${X(n,46)}" cy="${Y(100*left)}" r="6" fill="var(--warm)" stroke="var(--panel)" stroke-width="2"/><circle cx="${X(n,262)}" cy="${L(100*left)}" r="6" fill="var(--warm)" stroke="var(--panel)" stroke-width="2"/>`+text(226,262,'Number of half-lives');
 return {svg,label:'The same decay on two scales: a curve on the ordinary scale and a straight line on the logarithmic scale.',rows:[['Left',num(100*left,1)+'%'],['Lost',num(100-100*left,1)+'%'],['As a power','(½)'+(Number.isInteger(n)?raise(n):' to the '+num(n,1))]],
  text:n===0?'Nothing has decayed yet. Move the slider.':`After ${num(n,1)} half-${n===1?'life':'lives'}, ${num(100*left,1)}% is left. The logarithmic scale shows the same fall as a straight line.`};
}

const fractions=['1','½','¼','⅛','1/16','1/32','1/64','1/128'];
function halves(n){
 const X=v=>40+v*185,colours=['var(--accent)','var(--warm)'];let svg='',at=0;
 for(let k=0;k<n;k++){const w=2**-k;svg+=`<rect x="${X(at)}" y="92" width="${w*185}" height="62" fill="${colours[k%2]}" stroke="var(--panel)" stroke-width="${k<5?1.5:.4}"/>`;if(k<3)svg+=text(X(at+w/2),84,fractions[k]);at+=w}
 svg+=line(40,154,410,154,'var(--ink)',1.5)+line(X(2),64,X(2),172,'var(--ink)',1.5,'stroke-dasharray="4 4"');
 for(const v of [0,.5,1,1.5,2])svg+=line(X(v),154,X(v),162,'var(--ink)',1.5)+text(X(v),180,v);
 svg+=text(225,216,'Each block is half as long as the one before');
 const gap=2-at;
 return {svg,label:'Blocks of length one, one half, one quarter and so on fill the distance from zero towards two.',rows:[['Last term',fractions[n-1]],['Total',num(at,4)],['Gap to 2',num(gap,4)]],text:n===1?'The first block covers half of the distance. Add more terms.':`${n} terms add up to ${num(at,4)}. The gap to 2 is ${num(gap,4)}, the same size as the last term.`};
}

const steps=[1,.5,.1,.01,.001];
function approach(i){
 const h=steps[i],X=x=>60+(x-.5)*112,Y=y=>226-(y-2)*46,f=x=>x+2;let svg='';
 for(const y of [2,3,4,5,6])svg+=line(60,Y(y),396,Y(y))+text(52,Y(y)+4,y,'end');
 for(const x of [1,2,3])svg+=line(X(x),Y(6),X(x),Y(2))+text(X(x),246,x);
 svg+=`<path d="M${X(.5)} ${Y(2.5)}L${X(3.5)} ${Y(5.5)}" stroke="var(--accent)" stroke-width="3"/>`;
 for(const x of [2-h,2+h])svg+=line(X(x),Y(f(x)),X(x),Y(2),'var(--warm)',1.5,'stroke-dasharray="3 4"')+`<circle cx="${X(x)}" cy="${Y(f(x))}" r="6" fill="var(--warm)"/>`;
 svg+=`<circle cx="${X(2)}" cy="${Y(4)}" r="7" fill="var(--panel)" stroke="var(--accent)" stroke-width="2.5"/>`+text(228,270,'x');
 return {svg,label:'A straight line with a hole at x equals 2. Two points on the line approach the hole from both sides.',rows:[['From the left',`f(${num(2-h,3)}) = ${num(f(2-h),3)}`],['From the right',`f(${num(2+h,3)}) = ${num(f(2+h),3)}`],['At x = 2','No value']],text:`At a distance of ${num(h,3)} from 2, the values are ${num(h,3)} away from 4. The open circle has no value, but both sides head for it.`};
}

const widths=[2,1.5,1,.5,.1,.01];
function secant(i){
 const h=widths[i],X=x=>62+x*104,Y=y=>232-y*21,slope=2+h,end=Math.min(3.1,1+9/slope-1/slope);let svg='';
 for(const y of [0,3,6,9])svg+=line(62,Y(y),390,Y(y))+text(54,Y(y)+4,y,'end');
 for(const x of [0,1,2,3])svg+=line(X(x),Y(9.5),X(x),Y(0))+text(X(x),250,x);
 const p=[];for(let x=0;x<=3.08;x+=.05)p.push([X(x),Y(x*x)]);
 svg+=`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
 const a=1-1/slope;svg+=line(X(a),Y(0),X(end),Y(1+slope*(end-1)),'var(--warm)',2.5);
 if(h>=.5)svg+=line(X(1),Y(1),X(1+h),Y(1),'var(--ink)',1.5,'stroke-dasharray="3 4"')+line(X(1+h),Y(1),X(1+h),Y((1+h)**2),'var(--ink)',1.5,'stroke-dasharray="3 4"')+text(X(1+h/2),Y(1)+16,'h');
 for(const x of [1,1+h])svg+=`<circle cx="${X(x)}" cy="${Y(x*x)}" r="6" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.5"/>`;
 svg+=text(226,272,'x');
 return {svg,label:'The curve x squared with a straight line through two of its points. The points move together as h shrinks.',rows:[['h',num(h)],['Change in f',num((1+h)**2-1,4)],['Slope',num(slope)]],text:`For h = ${num(h)} the slope of the line is ${num((1+h)**2-1,4)}/${num(h)} = ${num(slope)}. As h shrinks, the slope approaches 2.`};
}

function box(x){
 const V=v=>v*(12-2*v)**2,D=v=>(12-2*v)*(12-6*v),X=v=>60+v*56,Y=v=>232-v*1.4;let svg='';
 for(const v of [0,40,80,120])svg+=line(60,Y(v),396,Y(v))+text(52,Y(v)+4,v,'end');
 for(let k=0;k<=6;k++)svg+=line(X(k),Y(145),X(k),Y(0))+text(X(k),250,k);
 const p=[];for(let v=0;v<=6.001;v+=.1)p.push([X(v),Y(V(v))]);
 const s=D(x),d=Math.min(.9,30/Math.max(1,Math.abs(s)));
 svg+=`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="3"/>`+line(X(x-d),Y(V(x)-s*d),X(x+d),Y(V(x)+s*d),'var(--warm)',3)+`<circle cx="${X(x)}" cy="${Y(V(x))}" r="6" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.5"/>`;
 svg+=text(228,272,'Cut x (cm)')+text(66,18,'Volume (cm³)','start');
 return {svg,label:'Volume of the box against the size of the cut, with the tangent at the chosen cut.',rows:[['Base',`${num(12-2*x)} × ${num(12-2*x)} cm`],['Volume',num(V(x),1)+' cm³'],['Slope',num(s,1)+' cm²']],text:Math.abs(s)<1e-9?'The tangent is horizontal. This cut gives the largest box, 128 cm³.':s>0?'The slope is positive, so a larger cut gives more volume.':'The slope is negative, so the cut is already too large.'};
}

function pieces(n){
 // Isometric cube, 6 cm along each edge, cut into n × n × n equal cubes.
 const s=110,cx=225,top=36,dx=s*.866,dy=s/2,P=(a,b,c)=>[cx+(a-b)*dx,top+(a+b)*dy+c*s];
 const face=(pts,c,o)=>`<path d="${path(pts)}Z" fill="${c}" fill-opacity="${o}" stroke="var(--ink)" stroke-width="1.5"/>`;
 let svg=face([P(0,0,0),P(1,0,0),P(1,1,0),P(0,1,0)],'var(--accent)',.35)+face([P(0,1,0),P(1,1,0),P(1,1,1),P(0,1,1)],'var(--accent)',.7)+face([P(1,0,0),P(1,1,0),P(1,1,1),P(1,0,1)],'var(--accent)',.95);
 const seg=(a,b)=>{const p=P(...a),q=P(...b);svg+=line(...p.map(v=>v.toFixed(1)),...q.map(v=>v.toFixed(1)),'var(--panel)',2.5)};
 for(let k=1;k<n;k++){const t=k/n;seg([t,0,0],[t,1,0]);seg([0,t,0],[1,t,0]);seg([t,1,0],[t,1,1]);seg([0,1,t],[1,1,t]);seg([1,t,0],[1,t,1]);seg([1,0,t],[1,1,t])}
 svg+=text(225,275,'Whole cube: 6 cm along each edge');
 return {svg,label:'A cube of six centimetres, cut into equal smaller cubes.',rows:[['Small cubes',num(n**3)],['Total volume','216 cm³'],['Total surface',num(216*n)+' cm²'],['Surface ÷ volume',num(n)+' per cm']],text:n===1?'One cube has 6 faces of 36 cm². Cut it into smaller cubes.':`${n**3} small cubes hold the same 216 cm³, but have ${n} times the surface. All the cut faces are new surface.`};
}

const rad=d=>d*Math.PI/180;
function triangle(a){
 const R=200,x0=110,y0=236,c=Math.cos(rad(a)),s=Math.sin(rad(a)),x=x0+R*c,y=y0-R*s;
 let svg=`<path d="M${x0+R} ${y0}A${R} ${R} 0 0 0 ${x0} ${y0-R}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`+line(x0,y0,x0+R+24,y0)+line(x0,y0,x0,y0-R-14);
 svg+=line(x0,y0,x,y0,'var(--accent)',4)+line(x,y0,x,y,'var(--warm)',4)+line(x0,y0,x,y,'var(--ink)',3);
 if(a>=10)svg+=`<path d="M${x0+36} ${y0}A36 36 0 0 0 ${(x0+36*c).toFixed(1)} ${(y0-36*s).toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
 svg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="var(--ink)"/>`+text(x0+R*c/2,y0+20,'cos θ')+text(x+10,(y0+y)/2+4,'sin θ','start')+text(x0+R*c/2-14,y0-R*s/2-8,'1','end');
 return {svg,label:'A right triangle in a quarter circle of radius one. Its sides are the cosine and the sine of the angle.',rows:[['Angle',num(rad(a),3)+' rad'],['sin θ',num(s,3)],['cos θ',num(c,3)],['tan θ',a===90?'No value':num(s/c,3)]],
  text:a===0?'The triangle is flat: sine 0 and cosine 1.':a===90?'The adjacent side is gone, so the tangent has no value.':a<=10?`The sine, ${num(s,3)}, is almost equal to the angle in radians, ${num(rad(a),3)}.`:a===45?'Both short sides are equal, so the tangent is 1.':a<45?'The side next to the angle is longer than the side facing it.':'The side facing the angle is longer than the side next to it.'};
}

function ropes(a){
 const k=9,x0=70,y0=150,h=rad(a/2),c=Math.cos(h),s=Math.sin(h),sum=20*c;
 const A=[x0+10*k*c,y0-10*k*s],B=[x0+10*k*c,y0+10*k*s],S=[x0+sum*k,y0];
 let svg='';for(let v=0;v<=20;v+=5)svg+=line(x0+v*k*1,262,x0+v*k,256,'var(--ink)',1.5)+text(x0+v*k,278,v);
 svg+=line(x0,256,x0+20*k,256,'var(--ink)',1.5)+text(x0+20*k+20,278,'N','start');
 const dash='stroke-dasharray="5 5"',f=v=>v.toFixed(1);
 svg+=line(f(A[0]),f(A[1]),f(S[0]),y0,'var(--muted)',1.5,dash)+line(f(B[0]),f(B[1]),f(S[0]),y0,'var(--muted)',1.5,dash);
 svg+=arrow(x0,y0,...S,'var(--warm)',5)+arrow(x0,y0,...A,'var(--accent)')+arrow(x0,y0,...B,'var(--accent)')+`<circle cx="${x0}" cy="${y0}" r="7" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.5"/>`;
 return {svg,label:'Two equal forces on a ring, with an arrow for their sum.',rows:[['Each force','10 N'],['Plain addition','20 N'],['Vector sum',num(sum,1)+' N']],text:a===0?'Both pull the same way. Only now do the sizes simply add up.':a===180?'The forces are opposite and cancel.':a===120?'At 120° the sum is as large as one of the forces.':`At ${a}° the sum is ${num(sum,1)} N. The parts across the middle line cancel.`};
}

const stripCounts=[1,2,4,8,16,32,64];
function strips(i){
 const n=stripCounts[i],w=3/n,X=x=>62+x*104,Y=y=>232-y*21;let svg='',sum=0;
 for(const y of [0,3,6,9])svg+=line(62,Y(y),390,Y(y))+text(54,Y(y)+4,y,'end');
 for(let k=0;k<n;k++){const x=k*w,h=x*x;sum+=h*w;if(h>0)svg+=`<rect x="${X(x).toFixed(1)}" y="${Y(h).toFixed(1)}" width="${(w*104).toFixed(1)}" height="${(h*21).toFixed(1)}" fill="var(--accent)" fill-opacity=".35" stroke="var(--accent)" stroke-width="${n>16?.4:1.2}"/>`}
 const p=[];for(let x=0;x<=3.001;x+=.05)p.push([X(x),Y(x*x)]);
 svg+=`<path d="${path(p)}" fill="none" stroke="var(--warm)" stroke-width="3"/>`;
 for(const x of [0,1,2,3])svg+=text(X(x),250,x);svg+=text(226,272,'x');
 return {svg,label:'Rectangles under the curve x squared from 0 to 3. Each has the height of the curve at its left end.',rows:[['Strips',num(n)],['Width of each',num(w,3)],['Sum of areas',num(sum,3)],['Still missing',num(9-sum,3)]],text:n===1?'One strip with the height at x = 0 has no area at all. Add more strips.':`${n} strips add up to ${num(sum,3)}. The exact area is 9. The gap shrinks to about half each time you double the strips.`};
}

function collect(t){
 const X=v=>62+v*54,V=v=>72-v*8,S=v=>250-v*10,s=6*t-t*t,v=6-2*t;let svg=text(62,14,'Velocity (m/s)','start')+text(62,146,'Area so far (m)','start');
 for(const y of [-6,0,6])svg+=line(62,V(y),386,V(y),y?'var(--line)':'var(--muted)')+text(54,V(y)+4,num(y),'end');
 for(const y of [0,5,10])svg+=line(62,S(y),386,S(y))+text(54,S(y)+4,y,'end');
 for(let k=0;k<=6;k++)svg+=line(X(k),24,X(k),120)+line(X(k),150,X(k),250)+text(X(k),268,k);
 const a=Math.min(t,3);if(a>0)svg+=`<path d="M${X(0)} ${V(0)}L${X(0)} ${V(6)}L${X(a)} ${V(6-2*a)}L${X(a)} ${V(0)}Z" fill="var(--accent)" fill-opacity=".35"/>`;
 if(t>3)svg+=`<path d="M${X(3)} ${V(0)}L${X(t)} ${V(v)}L${X(t)} ${V(0)}Z" fill="var(--warm)" fill-opacity=".45"/>`;
 svg+=line(X(0),V(6),X(6),V(-6),'var(--accent)',3);
 const p=[];for(let q=0;q<=t+1e-9;q+=.05)p.push([X(q),S(6*q-q*q)]);p.push([X(t),S(s)]);
 svg+=`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="3"/>`+line(X(t),24,X(t),250,'var(--ink)',1.5,'stroke-dasharray="4 4"');
 svg+=`<circle cx="${X(t)}" cy="${V(v)}" r="5" fill="var(--ink)"/><circle cx="${X(t)}" cy="${S(s)}" r="5" fill="var(--ink)"/>`+text(404,268,'t (s)','start');
 return {svg,label:'A falling velocity line above, and the area collected under it below.',rows:[['Velocity',num(v)+' m/s'],['Area so far',num(s)+' m'],['Slope of the area',num(v)+' m/s']],text:t===0?'No time has passed, so there is no area yet.':t===3?'The velocity is zero. The collected area has reached its highest value, 9 m.':t<3?'The velocity is positive, so the area grows. Its slope equals the velocity.':t===6?'The area below the axis has cancelled the area above it. The object is back at the start.':'The velocity is negative, so the collected area shrinks.'};
}

// An arrow from (x1, y1) to (x2, y2) with a solid tip; too short to see returns nothing.
const arrow=(x1,y1,x2,y2,c,w=3.5)=>{const L=Math.hypot(x2-x1,y2-y1);if(L<3)return '';const ux=(x2-x1)/L,uy=(y2-y1)/L,t=Math.min(13,L*.6),bx=x2-ux*t,by=y2-uy*t,f=v=>v.toFixed(1);return line(f(x1),f(y1),f(bx),f(by),c,w)+`<path d="M${f(x2)} ${f(y2)}L${f(bx-uy*t*.5)} ${f(by+ux*t*.5)}L${f(bx+uy*t*.5)} ${f(by-ux*t*.5)}Z" fill="${c}"/>`};

function shadow(a){
 const x0=225,y0=196,R=150,c=Math.cos(rad(a)),s=Math.sin(rad(a)),part=10*c,x=x0+R*c,y=y0-R*s;
 let svg=line(50,y0,400,y0,'var(--ink)',2)+text(400,y0+22,'rail','end');
 if(s>.02&&Math.abs(c)>.02)svg+=line(x.toFixed(1),y.toFixed(1),x.toFixed(1),y0,'var(--muted)',1.5,'stroke-dasharray="5 5"');
 svg+=arrow(x0,y0,x,y0,'var(--warm)',7)+arrow(x0,y0,x,y,'var(--accent)',4)+`<circle cx="${x0}" cy="${y0}" r="6" fill="var(--ink)"/>`;
 svg+=arrow(70,250,190,250,'var(--muted)',2.5)+text(200,254,'movement: 5 m','start');
 return {svg,label:'A force of ten newtons at an angle to a rail, with its shadow on the rail.',rows:[['Force','10 N'],['Part along the rail',num(part,1)+' N'],['Work over 5 m',num(5*part,1)+' J']],text:a===90?'At a right angle the shadow has no length, so the force does no work.':a===0?'The whole force acts along the movement.':a===180?'The whole force acts against the movement and takes out 50 J.':a<90?'The shadow points along the movement, so the work is positive.':'The shadow points against the movement, so the work is negative.'};
}

function spanner(a){
 const x0=90,y0=152,L=230,s=Math.sin(rad(a)),c=Math.cos(rad(a)),x=x0+L,F=90;
 let svg=`<path d="M${x0} ${y0-9}H${x}a9 9 0 0 1 0 18H${x0}Z" fill="var(--accent)" fill-opacity=".35" stroke="var(--accent)" stroke-width="1.5"/><circle cx="${x0}" cy="${y0}" r="20" fill="var(--panel)" stroke="var(--accent)" stroke-width="6"/>`;
 // Line of action through the end of the spanner, and the shortest distance to it.
 const reach=[-1,1].map(k=>{let t=0;while(t<330){const px=x+k*t*c,py=y0-k*t*s;if(px<8||px>442||py<8||py>272)break;t+=2}return [x+k*t*c,y0-k*t*s]});
 svg+=line(...reach[0].map(v=>v.toFixed(1)),...reach[1].map(v=>v.toFixed(1)),'var(--muted)',1.5,'stroke-dasharray="6 5"');
 const px=x-L*c*c,py=y0+L*c*s;
 if(s>.05)svg+=line(x0,y0,px.toFixed(1),py.toFixed(1),'var(--warm)',4);
 svg+=arrow(x,y0,x+F*c,y0-F*s,'var(--ink)',4)+`<circle cx="${x0}" cy="${y0}" r="5" fill="var(--ink)"/>`;
 return {svg,label:'A spanner with a force at its end, the line of the force, and the shortest distance from the bolt to this line.',rows:[['Force','100 N'],['Lever arm',num(.3*s,3)+' m'],['Moment',num(30*s,1)+' N·m']],text:s<.01?'The force points along the spanner. Its line passes through the bolt, so nothing turns.':a===90?'At a right angle, the lever arm is the full 0.3 m. This is the best way to push.':`The lever arm is only ${num(.3*s,3)} m long. The rest of the 0.3 m does not help.`};
}

function throwUp(t){
 const u=20,g=10,h=u*t-g*t*t/2,v=u-g*t,X=q=>150+q*62,H=y=>128-y*5,V=y=>206-y*2;
 let svg=line(40,H(0),86,H(0),'var(--ink)',2)+`<circle cx="63" cy="${(H(h)-8).toFixed(1)}" r="8" fill="var(--accent)"/>`+arrow(98,H(h)-8,98,H(h)-8-v*1.6,'var(--warm)',3);
 svg+=text(150,16,'Height (m)','start')+text(150,158,'Velocity (m/s)','start');
 for(const y of [0,10,20])svg+=line(150,H(y),398,H(y))+text(142,H(y)+4,y,'end');
 for(const y of [-20,0,20])svg+=line(150,V(y),398,V(y),y?'var(--line)':'var(--muted)')+text(142,V(y)+4,num(y),'end');
 for(let k=0;k<=4;k++)svg+=line(X(k),H(20),X(k),H(0))+line(X(k),V(20),X(k),V(-20))+text(X(k),264,k);
 const p=[];for(let q=0;q<=4.001;q+=.1)p.push([X(q),H(u*q-g*q*q/2)]);
 svg+=`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="3"/>`+line(X(0),V(20),X(4),V(-20),'var(--warm)',3);
 svg+=`<circle cx="${X(t)}" cy="${H(h).toFixed(1)}" r="5" fill="var(--ink)"/><circle cx="${X(t)}" cy="${V(v)}" r="5" fill="var(--ink)"/>`+text(416,264,'t (s)','start');
 return {svg,label:'A ball thrown upwards, with its height and its velocity over time.',rows:[['Height',num(h)+' m'],['Velocity',num(v)+' m/s'],['Acceleration','−10 m/s²']],text:t===0?'The ball leaves the hand at 20 m/s. Gravity already slows it down.':t===2?'At the top the velocity is zero for a moment. The acceleration is still −10 m/s².':t<2?'The ball rises and slows down.':t===4?'Back at the start, it moves as fast as at first, but downwards.':'The ball falls and speeds up. Its velocity is negative.'};
}

function lift(a){
 const m=70,g=10,N=m*(g+a),k=.075;
 let svg=`<rect x="110" y="14" width="190" height="236" rx="6" fill="var(--accent)" fill-opacity=".08" stroke="var(--ink)" stroke-width="2"/>`+`<rect x="150" y="222" width="110" height="16" rx="4" fill="var(--muted)"/>`;
 svg+=`<circle cx="205" cy="92" r="17" fill="var(--accent)"/><path d="M183 118h44v52h-8v50h-28v-50h-8Z" fill="var(--accent)"/>`;
 svg+=arrow(166,130,166,130+m*g*k,'var(--ink)',4)+text(158,150,'weight','end','style="font-size:12px"')+arrow(244,220,244,220-N*k,'var(--warm)',5)+text(252,206,'push','start','style="font-size:12px"');
 svg+=arrow(350,132,350,132-a*9,'var(--accent)',4)+text(350,a>0?156:a<0?116:136,a?'acceleration':'no acceleration','middle','style="font-size:12px"');
 return {svg,label:'A person on a scale in a lift, with the weight pointing down and the push of the scale pointing up.',rows:[['Weight',num(m*g)+' N'],['Push of the scale',num(N)+' N'],['Net force',num(m*a)+' N']],text:a===0?'No acceleration: the push equals the weight. This also holds while the lift moves at a steady speed.':a===-10?'Free fall: the scale shows nothing. The weight is still there.':a>0?`The scale pushes ${num(N)} N: it carries the weight and also speeds the person up.`:`Part of the weight now causes the downward acceleration. The scale pushes only ${num(N)} N.`};
}

const crateSteps=[
 ['None yet','–','The crate rests on a rough ramp of 30°. Choose the crate as your body.'],
 ['None yet','–','Cut the crate free. The ramp is gone, but its effect must come back as forces.'],
 ['Weight, 100 N','The Earth','The weight points straight down, not at a right angle to the ramp.'],
 ['Normal force, 86.6 N','The ramp','The ramp pushes at a right angle to its surface.'],
 ['Friction, 50 N','The ramp','Friction stops the crate from sliding, so it points up the ramp. Now the three forces cancel.']
];
function crate(i){
 const a=rad(30),c=Math.cos(a),s=Math.sin(a),cx=225,cy=132,k=.95,[name,cause,why]=crateSteps[i],rot=(u,v)=>[cx+u*c+v*s,cy-u*s+v*c];
 const corners=[[-42,-30],[42,-30],[42,30],[-42,30]].map(([u,v])=>rot(u,v));let svg='';
 if(i===0){const A=rot(-150,30),B=rot(150,30);svg+=`<path d="M${A.map(v=>v.toFixed(1)).join(' ')}L${B.map(v=>v.toFixed(1)).join(' ')}V${A[1].toFixed(1)}Z" fill="var(--muted)" fill-opacity=".3" stroke="var(--muted)" stroke-width="2"/>`}
 svg+=`<path d="${path(corners)}Z" fill="var(--accent)" fill-opacity=".3" stroke="var(--accent)" stroke-width="2.5" ${i===1?'stroke-dasharray="7 5"':''}/>`;
 const bottom=rot(0,30);
 if(i>1)svg+=arrow(cx,cy,cx,cy+100*k,'var(--ink)',4)+text(cx+10,cy+96,'weight','start')+`<circle cx="${cx}" cy="${cy}" r="4" fill="var(--ink)"/>`;
 if(i>2){const e=[bottom[0]-86.6*k*s*1,bottom[1]-86.6*k*c];svg+=arrow(...bottom,...e,'var(--warm)',4)+text(e[0]-8,e[1]+4,'normal force','end')}
 if(i>3){const e=[bottom[0]+50*k*c,bottom[1]-50*k*s];svg+=arrow(...bottom,...e,'var(--warm)',4)+text(e[0]+8,e[1]+14,'friction','start')}
 return {svg,label:'A crate on a ramp turns step by step into a free-body diagram.',rows:[['New force',name],['Caused by',cause],['Forces drawn',String(Math.max(0,i-1))]],text:why};
}

function depth(h){
 const top=40,Y=y=>top+y*21,x=170,y=Y(h),p=10*h,L=8+p*.42;
 let svg=`<rect x="60" y="${top}" width="250" height="226" fill="var(--accent)" fill-opacity=".14"/>`+line(60,20,60,266,'var(--ink)',2.5)+line(310,20,310,266,'var(--ink)',2.5)+line(60,266,310,266,'var(--ink)',2.5)+line(60,top,310,top,'var(--accent)',2);
 for(const k of [0,5,10])svg+=line(310,Y(k),318,Y(k),'var(--muted)',1.5)+text(324,Y(k)+4,k+' m','start');
 if(h>0)for(let k=0;k<8;k++){const c=Math.cos(k*Math.PI/4),s=Math.sin(k*Math.PI/4),r=12;if(y-(r+L)*Math.max(0,-s)<top&&s<0)continue;svg+=arrow(x+c*(r+L),y+s*(r+L),x+c*r,y+s*r,'var(--warm)',2.5)}
 svg+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="9" fill="var(--ink)"/>`;
 return {svg,label:'A small ball in a water tank, with arrows for the pressure from all sides.',rows:[['Water above','ρgh = '+num(p)+' kPa'],['Air above','100 kPa'],['Absolute pressure',num(100+p)+' kPa']],text:h===0?'At the surface, only the air presses. The gauge pressure is zero.':h===10?'After 10 m, the water adds as much as the whole air above it. The absolute pressure is doubled.':`The water adds ${num(p)} kPa, from all sides alike. A gauge would show this value.`};
}

function beam(x){
 const X=v=>70+v*78,y=140,W=600,B=W*x/3,A=W-B,k=.1;
 let svg=`<rect x="${X(0)}" y="${y-7}" width="${X(4)-X(0)}" height="14" rx="3" fill="var(--accent)" fill-opacity=".45" stroke="var(--accent)" stroke-width="1.5"/>`;
 for(const [v,n] of [[0,'A'],[3,'B']])svg+=`<path d="M${X(v)} ${y+8}l-12 20h24Z" fill="var(--muted)"/>`+text(X(v)+(v?22:-22),y+24,n);
 svg+=arrow(X(x),y-9-W*k-10,X(x),y-9,'var(--ink)',4.5)+text(X(x),y-9-W*k-18,'600 N');
 svg+=A>=0?arrow(X(0),y+34+A*k,X(0),y+34,'var(--warm)',4.5):arrow(X(0),y+34,X(0),y+34-A*k,'var(--warm)',4.5);
 svg+=arrow(X(3),y+34+B*k,X(3),y+34,'var(--warm)',4.5);
 for(let v=0;v<=4;v++)svg+=text(X(v),272,v+(v===4?' m':''));
 return {svg,label:'A beam on two supports with a load at a position you choose. Arrows show the support forces.',rows:[['Left support, A',num(A)+' N'],['Right support, B',num(B)+' N'],['A + B',num(A+B)+' N']],text:x===0?'The load stands right above A, so A carries all of it.':x===1.5?'The load is halfway between the supports, so both carry the same.':x===3?'The load stands right above B, so B carries all of it.':x>3?`Support A must now pull down with ${num(-A)} N. If the beam only lies on it, the beam tips.`:x<1.5?'A is closer to the load, so it carries more.':'B is closer to the load, so it carries more.'};
}

function section(h){
 const b=2400/h,I=b*h**3/12/1e4,s=1.05,cx=80,cy=92,sag=Math.min(96,8/I*96);
 let svg=line(12,cy,148,cy,'var(--warm)',1.5,'stroke-dasharray="6 4"')+`<rect x="${(cx-b*s/2).toFixed(1)}" y="${(cy-h*s/2).toFixed(1)}" width="${(b*s).toFixed(1)}" height="${(h*s).toFixed(1)}" fill="var(--accent)" fill-opacity=".4" stroke="var(--accent)" stroke-width="2"/>`+text(cx,178,'section')+text(152,cy-8,'axis','middle','style="font-size:12px"');
 const T=Math.max(4,h*.22),L=230,x0=195,y0=92,p=[];
 for(let q=0;q<=1.0001;q+=.05)p.push([x0+q*L,y0+sag*(3*q*q-q*q*q)/2]);
 svg+=line(x0,40,x0,150,'var(--ink)',6)+line(x0,y0,x0+L,y0,'var(--muted)',1.5,'stroke-dasharray="4 5"')+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="${T.toFixed(1)}"/>`;
 const e=y0+sag;svg+=arrow(x0+L-4,e-T/2-34,x0+L-4,e-T/2-2,'var(--ink)',3.5)+text(300,232,'same load, same length','middle','style="font-size:12px"');
 return {svg,label:'A rectangular section of fixed area, and a beam with this section that sags under a load.',rows:[['Width × height',num(b,1)+' × '+num(h)+' mm'],['Area','2400 mm²'],['Second moment I',num(I)+' cm⁴']],text:h===20?'The flat board has I = 8 cm⁴ and sags a lot.':`I is ${num(I/8,2)} times as large as for the flat board, so the beam sags ${num(I/8,2)} times less.`};
}

function tension(e){
 const E=200,ey=1.25,sig=e<=ey?E*e:250+4*(e-ey),el=sig/E,pl=e-el,X=v=>56+v*37,Y=v=>236-v*.68;
 let svg='';for(const v of [0,100,200,300])svg+=line(56,Y(v),426,Y(v))+text(48,Y(v)+4,v,'end');
 for(const v of [0,2,4,6,8,10])svg+=text(X(v),254,v);
 svg+=text(56,18,'Stress (MPa)','start')+text(426,274,'Strain (mm/m)','end');
 svg+=`<path d="M${X(0)} ${Y(0)}L${X(ey)} ${Y(250)}L${X(10)} ${Y(285)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5"/>`;
 const pts=[[0,0]];if(e>ey)pts.push([ey,250]);pts.push([e,sig]);
 svg+=`<path d="${path(pts.map(([a,b])=>[X(a),Y(b)]))}" fill="none" stroke="var(--accent)" stroke-width="4"/>`;
 if(pl>.001)svg+=line(X(e).toFixed(1),Y(sig).toFixed(1),X(pl).toFixed(1),Y(0),'var(--warm)',3)+line(X(0),Y(0),X(pl).toFixed(1),Y(0),'var(--warm)',6);
 svg+=`<circle cx="${X(e).toFixed(1)}" cy="${Y(sig).toFixed(1)}" r="6" fill="var(--ink)"/>`;
 return {svg,label:'Stress against strain for a model steel, with the way back when the load is removed.',rows:[['Stress',num(sig,1)+' MPa'],['Springs back',num(el,2)+' mm/m'],['Stays',num(pl,2)+' mm/m']],text:e===0?'No load yet. Stretch the bar.':e<ey?'The bar is elastic. It returns to its first length when you let go.':e===ey?'This is the yield point at 250 MPa. Up to here, everything springs back.':`The bar has yielded. After you let go, each metre stays ${num(pl,2)} mm longer.`};
}

function rub(P){
 const slides=P>200,F=slides?150:P,X=v=>216+v*.68,Y=v=>214-v*.72,k=.26;
 let svg=line(14,196,176,196,'var(--ink)',2.5)+`<rect x="62" y="126" width="70" height="70" rx="4" fill="var(--accent)" fill-opacity=".35" stroke="var(--accent)" stroke-width="2"/>`+text(97,166,'500 N');
 if(P)svg+=arrow(58-P*k*.7,150,58,150,'var(--ink)',4)+arrow(134+F*k*.7+4,190,138,190,'var(--warm)',4);
 svg+=text(40,118,'push','middle','style="font-size:12px"')+text(158,216,'friction','middle','style="font-size:12px"');
 if(slides)svg+=text(97,250,'slides →');
 for(const v of [0,100,200])svg+=line(X(0),Y(v),X(300),Y(v))+text(X(0)-8,Y(v)+4,v,'end');
 for(const v of [0,100,200,300])svg+=text(X(v),Y(0)+18,v);
 svg+=text(X(0),Y(200)-14,'Friction (N)','start')+text(X(300),Y(0)+40,'Push (N)','end');
 svg+=line(X(0),Y(0),X(200),Y(200),'var(--warm)',3)+line(X(200),Y(200),X(200),Y(150),'var(--warm)',1.5,'stroke-dasharray="4 4"')+line(X(200),Y(150),X(300),Y(150),'var(--warm)',3)+`<circle cx="${X(P).toFixed(1)}" cy="${Y(F).toFixed(1)}" r="6" fill="var(--ink)"/>`;
 return {svg,label:'A box that is pushed, with a graph of the friction against the push.',rows:[['Push',num(P)+' N'],['Friction',num(F)+' N'],['Net force',num(P-F)+' N']],text:P===0?'No push, so no friction is needed.':P<200?'The box rests. Friction is exactly as large as your push.':P===200?'This is the limit, 0.4 × 500 = 200 N. A tiny bit more, and the box slides.':`The box slides. Friction drops to 0.3 × 500 = 150 N, and the other ${num(P-150)} N make the box faster.`};
}

function heat(T){
 const free=.012*T,held=Math.max(0,free-.6),sig=2.4*Math.max(0,T-50),x0=50,L=270,sc=70,end=x0+L+Math.min(free,.6)*sc,wall=x0+L+.6*sc;
 let svg=`<rect x="${x0-24}" y="60" width="24" height="120" fill="var(--muted)"/><rect x="${wall}" y="60" width="24" height="120" fill="var(--muted)"/>`;
 svg+=`<rect x="${x0}" y="100" width="${(end-x0).toFixed(1)}" height="40" fill="${T>50?'var(--warm)':'var(--accent)'}" fill-opacity="${(.3+T/200).toFixed(2)}" stroke="${T>50?'var(--warm)':'var(--accent)'}" stroke-width="2"/>`+text(x0+L/2,125,'1 m of steel');
 svg+=line(x0+L,150,x0+L,170,'var(--muted)',1.5)+text(x0+L-4,188,'cold length','end','style="font-size:12px"');
 if(sig>0)svg+=arrow(wall+6-0,80,wall-10-sig*.3,80,'var(--ink)',4)+arrow(x0-6,80,x0+10+sig*.3,80,'var(--ink)',4);
 svg+=text(225,230,T<50?'gap left: '+num(.6-free,2)+' mm':'gap closed')+text(225,40,'+'+num(T)+' °C')+text(225,258,'gap and growth are drawn much too large','middle','style="font-size:12px"');
 return {svg,label:'A steel rod between two walls that grows with heat, closes a gap and then presses on the walls.',rows:[['Free growth',num(free,2)+' mm'],['Prevented',num(held,2)+' mm'],['Stress',num(sig,1)+' MPa']],text:T===0?'The rod is cold. The gap is 0.6 mm wide.':T<50?'The rod grows freely, so it has no stress.':T===50?'The rod just touches the wall. There is still no stress.':`The wall prevents ${num(held,2)} mm of growth. Now each degree adds 2.4 MPa of compression.`};
}

function diagrams(x){
 const F=400,L=4,A=F*(L-x)/L,B=F*x/L,M=A*x,X=v=>60+v*84,yV=130,yM=196,kV=.09,kM=.14;
 let svg=line(X(0),46,X(4),46,'var(--accent)',8)+`<path d="M${X(0)} 51l-9 15h18ZM${X(4)} 51l-9 15h18Z" fill="var(--muted)"/>`+arrow(X(x),6,X(x),41,'var(--ink)',4)+text(X(x)+10,18,'400 N','start');
 svg+=line(X(0),yV,X(4),yV,'var(--muted)',1.5)+text(50,yV+4,'V','end')+`<path d="M${X(0)} ${yV}V${(yV-A*kV).toFixed(1)}H${X(x)}V${(yV+B*kV).toFixed(1)}H${X(4)}V${yV}Z" fill="var(--warm)" fill-opacity=".25" stroke="var(--warm)" stroke-width="2.5"/>`;
 svg+=line(X(0),yM,X(4),yM,'var(--muted)',1.5)+text(50,yM+4,'M','end')+`<path d="M${X(0)} ${yM}L${X(x)} ${(yM+M*kM).toFixed(1)}L${X(4)} ${yM}Z" fill="var(--accent)" fill-opacity=".25" stroke="var(--accent)" stroke-width="2.5"/>`;
 svg+=line(X(x),46,X(x),yM+M*kM,'var(--muted)',1,'stroke-dasharray="4 4"');
 for(let v=0;v<=4;v++)svg+=text(X(v),276,v+(v===4?' m':''));
 return {svg,label:'A beam on two supports with one load. Below it, the diagrams of shear force V and bending moment M. M is drawn downwards, on the stretched side.',rows:[['V left of the load',num(A)+' N'],['V right of the load',num(-B)+' N'],['Largest M',num(M,1)+' N·m']],text:x===2?'In the middle, M reaches its highest value, FL/4 = 400 N·m.':`M grows to ${num(A)} N × ${num(x)} m = ${num(M,1)} N·m under the load. This is the area under V.`};
}

function tube(di){
 const Do=Math.sqrt(1600+di*di),J=Math.PI/32*(Do**4-di**4),T=60*J/(Do/2)/1000,cx=140,cy=140,s=2.4,R=Do/2*s,r=di/2*s;
 let svg=`<path fill-rule="evenodd" d="M${cx-R} ${cy}a${R} ${R} 0 1 0 ${2*R} 0a${R} ${R} 0 1 0 ${-2*R} 0Z${r?`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`:''}" fill="var(--accent)" fill-opacity=".35" stroke="var(--accent)" stroke-width="2"/>`;
 // Stress along one radius, longest at the surface.
 const m=R-r>45?3:R-r>24?2:1;for(let k=0;k<=m;k++){const q=r+(R-r)*k/m,l=60*q/R;if(q>2&&(m>1||k))svg+=arrow(cx+q,cy,cx+q,cy-l,'var(--warm)',2.5)}
 svg+=line(cx,cy,cx+R,cy,'var(--ink)',1.5)+`<circle cx="${cx}" cy="${cy}" r="3" fill="var(--ink)"/>`;
 const H=T*.045;svg+=line(300,250,430,250,'var(--muted)',1.5)+`<rect x="318" y="${(250-754*.045).toFixed(1)}" width="34" height="${(754*.045).toFixed(1)}" fill="var(--muted)"/><rect x="376" y="${(250-H).toFixed(1)}" width="34" height="${H.toFixed(1)}" fill="var(--accent)"/>`+text(335,268,'solid')+text(393,268,'yours')+text(365,(236-Math.max(H,754*.045)).toFixed(1),'Torque');
 return {svg,label:'The section of a shaft with a hole, arrows for the shear stress, and bars that compare the torque with a solid shaft.',rows:[['Outer diameter',num(Do,1)+' mm'],['Wall',di?num((Do-di)/2,1)+' mm':'solid'],['Torque at 60 MPa',num(T,0)+' N·m']],text:di===0?'The solid shaft is 40 mm thick. The steel near its centre carries almost nothing.':`The same steel now carries ${num(T/(60*Math.PI*4000/1000),2)} times the torque of the solid shaft.`+(di>=60?' But the wall gets thin and could buckle.':'')};
}

function cup(t){
 const T=v=>20+60*Math.exp(-.1*v),X=v=>58+v*9.2,Y=v=>236-v*2.2,now=T(t),rate=-.1*(now-20);let d='';
 for(let v=0;v<=40;v++)d+=`${v?'L':'M'}${X(v).toFixed(1)} ${Y(T(v)).toFixed(1)}`;
 let svg='';for(const v of [0,20,40,60,80])svg+=line(X(0),Y(v),X(40),Y(v))+text(X(0)-8,Y(v)+4,v,'end');
 for(const v of [0,10,20,30,40])svg+=text(X(v),254,v);
 svg+=text(X(0),Y(80)-16,'°C','start')+text(X(40),274,'minutes','end')+line(X(0),Y(20),X(40),Y(20),'var(--accent)',2,'stroke-dasharray="6 5"')+text(X(40),Y(20)+18,'room','end');
 // The tangent covers eight minutes and stays inside the graph.
 const a=Math.max(0,t-4),b=Math.min(40,a+8);
 svg+=`<path d="${d}" fill="none" stroke="var(--warm)" stroke-width="3"/>`+line(X(a),Y(now+rate*(a-t)),X(b),Y(now+rate*(b-t)),'var(--ink)',2.5)+`<circle cx="${X(t)}" cy="${Y(now).toFixed(1)}" r="6" fill="var(--ink)"/>`;
 svg+=`<path d="M330 62h56v40q0 14-14 14h-28q-14 0-14-14Z" fill="var(--warm)" fill-opacity="${(.1+(now-20)/75).toFixed(2)}" stroke="var(--ink)" stroke-width="2"/><path d="M386 70q22 0 18 18t-20 14" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
 return {svg,label:'A falling curve of the temperature of a cup of coffee that comes close to the room temperature, with its tangent.',rows:[['Temperature',num(now,1)+' °C'],['Above the room',num(now-20,1)+' °C'],['Rate',num(rate,2)+' °C/min']],text:t===0?'The coffee is 60 °C above the room, so it cools fastest now.':t===10?'After one time constant, 37% of the difference is left. The rate has dropped to 37% too.':t===40?'The curve is almost flat. The coffee is close to the steady state.':'The rate is always one tenth of the difference to the room.'};
}

function boxBeam(L){
 const M=4*L/4,s=M*1e6/39250,sag=4000*(L*1000)**3/(48*2e5*1.9625e6),lim=L*1000/300,ok=sag<=lim,w=L*58,x0=225-w/2,x1=225+w/2,y=110,k=1.5,m=y+sag*k*2;
 let svg=`<path d="M${x0} ${y}Q225 ${m.toFixed(1)} ${x1} ${y}" fill="none" stroke="${ok?'var(--accent)':'var(--warm)'}" stroke-width="12"/>`+line(x0,y,x1,y,'var(--muted)',1.5,'stroke-dasharray="5 5"');
 svg+=`<path d="M${x0} ${y+8}l-12 24h24ZM${x1} ${y+8}l-12 24h24Z" fill="var(--muted)"/>`+arrow(225,46,225,y+sag*k-9,'var(--ink)',4)+text(225,36,'4 kN')+text(225,14,'the sag is drawn much too large','middle','style="font-size:12px"');
 svg+=text(225,206,num(L)+' m')+line(x0,212,x1,212,'var(--muted)',1.5);
 const W=v=>Math.min(v,1.6)*160;
 svg+=text(112,242,'Stress','end')+`<rect x="122" y="231" width="${W(s/250).toFixed(1)}" height="13" fill="var(--accent)"/>`+text(112,266,'Sag','end')+`<rect x="122" y="255" width="${W(sag/lim).toFixed(1)}" height="13" fill="${ok?'var(--accent)':'var(--warm)'}"/>`+line(282,226,282,274,'var(--ink)',2)+text(290,230,'limit','start');
 return {svg,label:'A beam on two supports with a load in the middle. Two bars compare its stress and its sag with their limits.',rows:[['Largest stress',num(s,1)+' MPa of 250'],['Sag',num(sag,1)+' mm'],['Allowed sag',num(lim,1)+' mm']],text:L===1?'A short beam. Stress and sag are far below their limits.':ok?`The sag uses ${num(100*sag/lim,0)}% of its limit, and the stress ${num(100*s/250,0)}%.`:`The sag is too large, although the stress uses only ${num(100*s/250,0)}% of the yield stress.`};
}

function turn(a){
 const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),C=60,R=Math.sqrt(1800),sn=C+30*Math.cos(2*r)+30*Math.sin(2*r),t=30*Math.cos(2*r)-30*Math.sin(2*r),cx=112,cy=140,h=38,
  P=(u,v)=>[cx+u*c-v*s,cy-u*s-v*c],A=(p,q,col)=>arrow(...p,...q,col,3);
 let svg=`<path d="M${[P(h,h),P(-h,h),P(-h,-h),P(h,-h)].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2"/>`;
 for(const g of [1,-1]){
  svg+=A(P(g*(h+4),0),P(g*(h+10+sn*.4),0),'var(--accent)')+A(P(0,g*(h+4)),P(0,g*(h+10+(2*C-sn)*.4)),'var(--accent)');
  if(Math.abs(t)>5)svg+=A(P(g*(h-8),-g*t*.6),P(g*(h-8),g*t*.6),'var(--warm)')+A(P(-g*t*.6,g*(h-8)),P(g*t*.6,g*(h-8)),'var(--warm)');
 }
 const X=v=>236+v*1.8,Y=v=>140+v*1.8;
 svg+=line(X(0),Y(0),X(110),Y(0),'var(--muted)',1.5)+line(X(0),Y(-52),X(0),Y(52),'var(--muted)',1.5)+text(X(110),Y(0)-8,'σ','start')+text(X(0)+6,Y(52)+14,'τ, downwards','start');
 for(const v of [50,100])svg+=line(X(v),Y(-2),X(v),Y(2),'var(--ink)',1.5);svg+=text(X(50),Y(0)+18,'50')+text(X(100),Y(0)+18,'100','end');
 svg+=`<circle cx="${X(C)}" cy="${Y(0)}" r="${(R*1.8).toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`+line(X(C),Y(0),X(sn),Y(t),'var(--ink)',2)+line(X(C),Y(0),X(90),Y(30),'var(--muted)',1.5,'stroke-dasharray="4 4"')+`<circle cx="${X(sn).toFixed(1)}" cy="${Y(t).toFixed(1)}" r="6" fill="var(--ink)"/>`;
 return {svg,label:'A turned square piece with arrows for normal and shear stress, and Mohr’s circle with a point for the direction of the cut.',rows:[['Normal stress σ',num(sn,1)+' MPa'],['Shear stress τ',num(t,1)+' MPa'],['Angle on the circle',num(2*a)+'°']],text:a===22.5?'This is a principal plane. The normal stress is largest, and the shear stress is zero.':a===112.5?'The other principal plane, 90° from the first. The normal stress is smallest.':a===67.5||a===157.5?'Here the shear stress is largest, 45° from a principal plane.':a===0||a===180?'The starting position: 90 MPa and 30 MPa across the faces, 30 MPa shear.':'Same load, same point. Only the direction of the cut has changed.'};
}

function grains(d){
 const y=70+740/Math.sqrt(d),S=176,n=Math.ceil(100/d)+1,w=S*d/100,h=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5;return v-Math.floor(v)},p=(i,j)=>[(i-.35+(h(i,j)-.5)*.6)*w,(j-.35+(h(j+50,i)-.5)*.6)*w].map(v=>v.toFixed(1)).join(' ');
 let cells='';for(let i=-1;i<n;i++)for(let j=-1;j<n;j++)cells+=`<path d="M${p(i,j)}L${p(i+1,j)}L${p(i+1,j+1)}L${p(i,j+1)}Z" fill="var(--accent)" fill-opacity="${(.08+.5*h(i+9,j+3)).toFixed(2)}"/>`;
 let svg=`<clipPath id="grain-field"><rect width="${S}" height="${S}"/></clipPath><g transform="translate(24 50)" clip-path="url(#grain-field)"><g stroke="var(--ink)" stroke-width="${d<20?.8:1.5}" stroke-linejoin="round">${cells}</g></g><rect x="24" y="50" width="${S}" height="${S}" fill="none" stroke="var(--ink)" stroke-width="2"/>`+text(112,248,'0.1 mm wide');
 const X=v=>262+v*1.65,Y=v=>226-v*.42;let c='';for(let v=5;v<=100;v++)c+=`${v>5?'L':'M'}${X(v).toFixed(1)} ${Y(70+740/Math.sqrt(v)).toFixed(1)}`;
 for(const v of [0,200,400])svg+=line(X(0),Y(v),X(100),Y(v))+text(X(0)-8,Y(v)+4,v,'end');for(const v of [0,50,100])svg+=text(X(v),246,v);
 svg+=text(X(0)-24,Y(400)-18,'Yield stress (MPa)','start')+text(X(100),268,'Grain size (µm)','end')+`<path d="${c}" fill="none" stroke="var(--warm)" stroke-width="3"/><circle cx="${X(d)}" cy="${Y(y).toFixed(1)}" r="6" fill="var(--ink)"/>`;
 return {svg,label:'A small field of a metal under the microscope with its grains, and a curve of the yield stress against the grain size.',rows:[['Grain size',num(d)+' µm'],['Grains across the field','about '+num(100/d,0)],['Yield stress',num(y,0)+' MPa']],text:d<=10?'Very many boundaries. A dislocation meets one after a very short way.':d>=80?'Large grains. A dislocation can move far before it meets a boundary.':`Of the ${num(y,0)} MPa, ${num(y-70,0)} MPa come from the grain boundaries.`};
}

function track(x){
 const H=v=>v<=5?2.5*(1+Math.cos(Math.PI*v/5)):1.5*(1+Math.cos(Math.PI*v/5)),h=H(x),pe=10*h,ke=50-pe,X=v=>20+v*27,Y=v=>228-v*30;let d='';
 for(let v=0;v<=10;v+=.25)d+=`${v?'L':'M'}${X(v).toFixed(1)} ${Y(H(v)).toFixed(1)}`;
 let svg=`<path d="${d}V${Y(0)}H${X(0)}Z" fill="var(--muted)" fill-opacity=".18"/><path d="${d}" fill="none" stroke="var(--muted)" stroke-width="4"/>`+line(X(0),Y(5)-1,X(10),Y(5)-1,'var(--muted)',1.5,'stroke-dasharray="5 5"')+text(X(10),Y(5)-10,'starting height','end','style="font-size:12px"');
 // The ball sits on the track, moved along its normal.
 const s=(H(Math.min(10,x+.01))-H(Math.max(0,x-.01)))/(Math.min(10,x+.01)-Math.max(0,x-.01))*30/27,n=Math.hypot(1,s);
 svg+=`<circle cx="${(X(x)-12*s/n).toFixed(1)}" cy="${(Y(h)-12/n).toFixed(1)}" r="10" fill="var(--ink)"/>`;
 const bar=(px,v,c,t)=>`<rect x="${px}" y="${(228-v*3).toFixed(1)}" width="38" height="${(v*3).toFixed(1)}" fill="${c}"/>`+text(px+19,248,t);
 svg+=line(326,228,440,228,'var(--ink)',1.5)+line(326,78,440,78,'var(--muted)',1.5,'stroke-dasharray="5 5"')+text(383,66,'total')+bar(336,pe,'var(--accent)','height')+bar(392,ke,'var(--warm)','motion');
 return {svg,label:'A ball on a track with a valley and a second hill. Two bars show its potential and kinetic energy.',rows:[['Potential energy',num(pe,1)+' J'],['Kinetic energy',num(ke,1)+' J'],['Speed',num(Math.sqrt(Math.max(0,2*ke)),1)+' m/s']],text:x===0?'The ball of 1 kg is at rest at 5 m. All its energy comes from the height.':x===5?'The lowest point. All 50 J are now energy of motion.':x===10?'On the second hill, at 3 m, the ball still moves. It could climb back to 5 m, but not higher.':'The two parts always add up to 50 J. The shape of the track does not matter.'};
}

function crash(e){
 const u=2-e,w=2+2*e,ke=u*u+w*w/2,k=24,cart=(x,y,wd,c,t)=>`<rect x="${x.toFixed(1)}" y="${y}" width="${wd}" height="34" rx="5" fill="${c}" fill-opacity=".4" stroke="${c}" stroke-width="2"/><circle cx="${(x+14).toFixed(1)}" cy="${y+40}" r="7" fill="var(--ink)"/><circle cx="${(x+wd-14).toFixed(1)}" cy="${y+40}" r="7" fill="var(--ink)"/>`+text((x+wd/2).toFixed(1),y+22,t);
 let svg=text(16,30,'before','start')+text(16,166,'after','start')+line(16,117,436,117,'var(--muted)',2)+line(16,257,436,257,'var(--muted)',2);
 svg+=cart(76,70,90,'var(--accent)','2 kg')+cart(256,70,56,'var(--warm)','1 kg')+arrow(121,52,121+3*k,52,'var(--ink)',4)+text(121+3*k+10,57,'3 m/s','start')+text(284,57,'at rest');
 const a=130,b=a+90+e*70;
 svg+=cart(a,210,90,'var(--accent)','2 kg')+cart(b,210,56,'var(--warm)','1 kg')+arrow(a+20,192,a+20+u*k,192,'var(--ink)',4)+arrow(b+18,176,b+18+w*k,176,'var(--ink)',4)+text(a+12,197,num(u,1),'end')+text(b+10,181,num(w,1),'end');
 return {svg,label:'Two carts before and after a collision, with arrows for their velocities.',rows:[['Velocity of 2 kg',num(u,1)+' m/s'],['Velocity of 1 kg',num(w,1)+' m/s'],['Total momentum',num(2*u+w,1)+' kg·m/s'],['Kinetic energy',num(ke,2)+' of 9 J']],text:e===0?'The carts stick together. A third of the kinetic energy is lost, but no momentum.':e===1?'An elastic collision. Momentum and kinetic energy are both the same as before.':`The momentum is still 6 kg·m/s. ${num(9-ke,2)} J have turned into heat and dents.`};
}

function table(r){
 const I=1+4*r*r,w=10/I,E=50/I,cx=225,cy=140,R=104,a=-.5;let svg=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--accent)" fill-opacity=".12" stroke="var(--accent)" stroke-width="2"/>`;
 for(const g of [0,Math.PI]){
  const x=cx+r*92*Math.cos(a+g),y=cy+r*92*Math.sin(a+g),q=a+g-w*.26,ro=R+16,P=v=>[cx+ro*Math.cos(v),cy+ro*Math.sin(v)],[x0,y0]=P(a+g),[x1,y1]=P(q),[tx,ty]=[Math.sin(q),-Math.cos(q)];
  svg+=line(cx,cy,x,y,'var(--ink)',3)+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="var(--warm)"/>`;
  svg+=`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${ro} ${ro} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="M${(x1+tx*13).toFixed(1)} ${(y1+ty*13).toFixed(1)}L${(x1+ty*7).toFixed(1)} ${(y1-tx*7).toFixed(1)}L${(x1-ty*7).toFixed(1)} ${(y1+tx*7).toFixed(1)}Z" fill="var(--ink)"/>`;
 }
 svg+=`<circle cx="${cx}" cy="${cy}" r="6" fill="var(--ink)"/>`;
 return {svg,label:'A turntable from above with two weights. Curved arrows show how far it turns in the same short time.',rows:[['Moment of inertia',num(I)+' kg·m²'],['Angular velocity',num(w)+' rad/s'],['Angular momentum',num(I*w,1)+' kg·m²/s'],['Kinetic energy',num(E,1)+' J']],text:r===1?'The weights of 2 kg are far out. The table turns slowly.':r===.2?`The table now turns ${num(w/2,1)} times as fast as with the weights at 1 m.`:'Iω stays at 10. Pulling the weights in does work, so the energy grows.'};
}

function roll(a){
 const r=.5,q=a*Math.PI/180,k=92,gy=206,X=v=>58+v*k,Y=v=>gy-v*k,p=t=>[X(r*t-r*Math.sin(t)),Y(r-r*Math.cos(t))],[px,py]=p(q),c=X(r*q),vx=2*(1-Math.cos(q)),vy=2*Math.sin(q),sp=4*Math.abs(Math.sin(q/2));let d='';
 for(let t=0;t<=a;t+=5)d+=`${t?'L':'M'}${p(t*Math.PI/180).map(v=>v.toFixed(1)).join(' ')}`;
 let svg=line(6,gy,444,gy,'var(--ink)',3)+`<circle cx="${c.toFixed(1)}" cy="${Y(r)}" r="${r*k}" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-width="4"/>`+line(c,Y(r),px,py,'var(--accent)',2)+`<path d="${d}" fill="none" stroke="var(--warm)" stroke-width="2.5" stroke-dasharray="6 4"/>`;
 svg+=arrow(c,Y(r),c+44,Y(r),'var(--muted)',3)+text(225,gy+50,'The centre moves at 2 m/s.')+arrow(px,py,px+vx*22,py-vy*22,'var(--ink)',4)+`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" fill="var(--warm)"/><circle cx="${c.toFixed(1)}" cy="${gy}" r="4" fill="var(--ink)"/>`+text(c,gy+24,'contact');
 return {svg,label:'A wheel that rolls to the right. A dashed curve shows the path of one point on its rim, and an arrow shows the velocity of this point.',rows:[['Distance rolled',num(r*q)+' m'],['Height of the point',num(r-r*Math.cos(q))+' m'],['Speed of the point',num(sp)+' m/s']],text:a===0||a===360?'The point touches the road. At this moment, it is at rest.':a===180?'At the top, the point is twice as fast as the centre.':'The arrow is at a right angle to the line from the contact point. The wheel turns about it at this moment.'};
}

function divide(s){
 const x0=40,w=370,y0=60,h=130,V=2*s/100,m=4*s/100,xw=x0+w*s/100;let svg='';
 // Fixed, evenly spread dots, so that each part of the tank looks equally full.
 for(let k=0;k<80;k++){const a=(k*.61803)%1,x=x0+8+(w-16)*(k+.5)/80,y=y0+12+(h-24)*a,L=x<xw;if(Math.abs(x-xw)>6)svg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--${L?'warm':'accent'})"/>`}
 svg+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="6" fill="none" stroke="var(--ink)" stroke-width="4"/>`+line(xw,y0-14,xw,y0+h,'var(--ink)',4)+text(((x0+xw)/2).toFixed(1),214,num(m,1)+' kg')+text(((x0+w+xw)/2).toFixed(1),214,num(4-m,1)+' kg');
 svg+=text(((x0+xw)/2).toFixed(1),238,'172 kPa')+text(((x0+w+xw)/2).toFixed(1),238,'172 kPa');
 return {svg,label:'A tank of gas with a wall that divides it into two parts. The mass is written below each part, and the pressure is equal.',rows:[['Volume on the left',num(V,1)+' m³'],['Mass on the left',num(m,1)+' kg'],['Specific volume',num(V/m)+' m³/kg'],['Temperature','300 K']],text:s===50?'Two equal halves. Volume and mass are halved, but v, p and T have not changed.':'Volume and mass are shared out. Specific volume, pressure and temperature are the same on both sides.'};
}

function warmGas(t){
 const T=t+273.15,V=2*T/273.15,X=v=>190+(v+273.15)*.4,Y=v=>232-v*42,h=V*38,b=232;
 let svg=`<path d="M40 40V${b}H130V40" fill="none" stroke="var(--ink)" stroke-width="4"/><rect x="43" y="${(b-h).toFixed(1)}" width="84" height="${(h-2).toFixed(1)}" fill="var(--accent)" fill-opacity=".3"/><rect x="43" y="${(b-h-14).toFixed(1)}" width="84" height="14" fill="var(--muted)"/>`+text(85,262,'helium');
 svg+=line(X(-273.15),b,440,b,'var(--ink)',1.5)+line(X(-273.15),b,X(-273.15),36,'var(--ink)',1.5)+line(X(-273.15),b,X(-250),Y(2*23.15/273.15),'var(--accent)',2.5,'stroke-dasharray="4 4"')+line(X(-250),Y(2*23.15/273.15),X(300),Y(2*573.15/273.15),'var(--accent)',2.5);
 for(const v of [-273,0,300])svg+=text(X(v),250,num(v),v===-273?'middle':v===300?'middle':'middle');
 svg+=text(312,270,'Temperature in °C')+text(X(-273)+8,34,'Volume','start')+line(X(t),b,X(t),Y(V),'var(--muted)',1.5,'stroke-dasharray="4 4"')+`<circle cx="${X(t).toFixed(1)}" cy="${Y(V).toFixed(1)}" r="7" fill="var(--warm)"/>`;
 return {svg,label:'A cylinder with helium under a loose piston. Beside it, the volume is plotted against the temperature as a straight line that starts at minus 273 °C.',rows:[['Temperature',num(T,0)+' K'],['Volume',num(V)+' L'],['V/T',num(V/T*1000)+' mL/K']],text:t===-250?'Cold and small. The line points to zero volume at −273 °C, absolute zero.':t===275?'About twice the kelvin temperature of 0 °C, so about twice the volume.':'The pressure stays the same. V/T is constant, if T is in kelvin.'};
}

function boil(q){
 // 1 kg of water from 20 °C at 100 kPa: hf 417.4, hg 2674.9, h at the start 84 kJ/kg.
 const Q=q*1000,A=333.4,B=2590.9,Ts=99.6,x=Math.min(1,Math.max(0,(Q-A)/(B-A))),T=Q<A?20+(Ts-20)*Q/A:Q>B?Ts+(Q-B)/2:Ts,X=v=>56+v*.112,Y=v=>204-v*.34,p=[[0,20],[A,Ts],[B,Ts],[3400,Ts+(3400-B)/2]].map(([a,b])=>[X(a),Y(b)]);
 let svg=line(56,204,444,204,'var(--ink)',1.5)+line(56,204,56,20,'var(--ink)',1.5)+line(56,Y(Ts),X(A),Y(Ts),'var(--muted)',1,'stroke-dasharray="4 4"')+text(48,Y(Ts)+5,'100','end')+text(48,Y(20)+5,'20','end')+text(66,28,'Temperature in °C','start')+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+text(X(1460),Y(Ts)-12,'boiling');
 for(const v of [0,1,2,3])svg+=text(X(v*1000),222,v);svg+=text(444,222,'MJ','end');
 const w=300;svg+=`<rect x="56" y="244" width="${w}" height="20" fill="var(--accent)" fill-opacity=".45"/>`+(x?`<rect x="${(56+w*(1-x)).toFixed(1)}" y="244" width="${(w*x).toFixed(1)}" height="20" fill="var(--warm)"/>`:'')+text(366,259,x===1?'all vapour':x?num(x*100,0)+'% vapour':'all liquid','start');
 svg+=`<circle cx="${X(Q).toFixed(1)}" cy="${Y(T).toFixed(1)}" r="8" fill="var(--warm)" stroke="var(--ink)" stroke-width="1.5"/>`;
 return {svg,label:'The temperature of 1 kg of water plotted against the heat. It rises, stays level at 100 °C during boiling and rises again. A bar shows the share of vapour.',rows:[['Temperature',num(T,0)+' °C'],['State',Q<A?'compressed liquid':Q>B?'superheated vapour':'wet steam'],['Quality',Q<A||Q>B?'not defined':num(x)]],text:Q<A?'The water gets warmer. The piston has hardly moved.':Q>B?'The last drop is gone. Now the temperature rises again.':`Boiling. More heat gives more vapour, but no higher temperature. The volume is already about ${num(1000*(.00104+x*1.693),0)} L.`};
}

function expand(n){
 const p1=400,V1=.1,V2=.4,P=v=>p1*(V1/v)**n,p2=P(V2),W=n===1?p1*V1*Math.log(V2/V1):(p2*V2-p1*V1)/(1-n),X=v=>70+v*760,Y=v=>226-v*.44,c=[];for(let k=0;k<=30;k++){const v=V1+(V2-V1)*k/30;c.push([X(v),Y(P(v))])}
 let svg=`<path d="${path(c)}V226H${X(V1).toFixed(1)}Z" fill="var(--warm)" fill-opacity=".3"/><path d="${path(c)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+line(70,226,440,226,'var(--ink)',1.5)+line(70,226,70,24,'var(--ink)',1.5);
 for(const v of [.1,.2,.3,.4])svg+=text(X(v).toFixed(1),244,num(v));svg+=text(440,264,'Volume in m³','end')+text(78,30,'Pressure in kPa','start');
 for(const v of [100,200,300,400])svg+=text(62,Y(v)+5,v,'end');
 svg+=`<circle cx="${X(V1)}" cy="${Y(p1)}" r="7" fill="var(--ink)"/><circle cx="${X(V2)}" cy="${Y(p2).toFixed(1)}" r="7" fill="var(--ink)"/>`+text(X(V1)-16,Y(p1)+5,'1')+text(X(V2)+18,(Y(p2)+5).toFixed(1),'2')+text(X(.2),214,'W');
 return {svg,label:'A pressure–volume diagram with an expansion from 0.1 to 0.4 cubic metres. The area under the curve is the work.',rows:[['Pressure at the end',num(p2,0)+' kPa'],['Work',num(W,1)+' kJ']],text:n===0?'Constant pressure. This is the largest area.':n===1?'pV stays constant. An ideal gas keeps its temperature on this curve.':n>1?'The pressure falls fast, so the gas does less work.':'The pressure falls slowly, so the area is large.'};
}

function lids(Q){
 const a=Q/.718,b=Q/1.005,u=.718*b,w=Q-u,B=226;let svg='';
 const can=(x,h,free,t)=>`<path d="M${x} 60V${B}H${x+80}V60" fill="none" stroke="var(--ink)" stroke-width="4"/><rect x="${x+2}" y="${(B-h).toFixed(1)}" width="76" height="${(h-2).toFixed(1)}" fill="var(--accent)" fill-opacity=".25"/><rect x="${x+2}" y="${(B-h-12).toFixed(1)}" width="76" height="12" fill="var(--muted)"/>`+(free?'':`<path d="M${x-8} ${B-h-18}h20M${x+68} ${B-h-18}h20" stroke="var(--ink)" stroke-width="8"/>`)+text(x+40,B-30,t)+text(x+40,250,free?'free piston':'locked lid');
 svg+=can(30,96,false,num(300+a,0)+' K')+can(250,96*(1+b/300),true,num(300+b,0)+' K');
 const bar=(x,p)=>{let y=B,s=line(x-6,B,x+40,B,'var(--ink)',1.5);for(const [v,c] of p){const h=v*1.5;y-=h;if(h>.2)s+=`<rect x="${x}" y="${y.toFixed(1)}" width="34" height="${h.toFixed(1)}" fill="var(--${c})"/>`}return s};
 svg+=bar(140,[[Q,'accent']])+bar(360,[[u,'accent'],[w,'warm']])+(Q?text(157,(B-Q*1.5-8).toFixed(1),'ΔU')+text(401,(B-u*.75+5).toFixed(1),'ΔU','start')+text(401,(B-u*1.5-w*.75+5).toFixed(1),'W','start'):'');
 return {svg,label:'Two cylinders with 1 kg of air each get the same heat. One has a locked lid, the other one a free piston. Bars show where the heat goes.',rows:[['Rise with locked lid',num(a,0)+' K'],['Rise with free piston',num(b,0)+' K'],['Work of the piston',num(w,1)+' kJ']],text:Q===0?'Both start with 1 kg of air at 300 K.':'The free piston takes about 29% of the heat as work. So this air gets less hot.'};
}

function dryer(g){
 const m=g/1000,A=.002,T1=293.15,T2=T1+1.5/(m*1.005),c=T=>m*.287*T/100/A,c1=c(T1),c2=c(T2),k=5;
 let svg=`<path d="M150 88H300V172H150Z" fill="var(--accent)" fill-opacity=".12" stroke="var(--ink)" stroke-width="4"/><path d="M200 172l-10 70h36l6-70" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="M186 130l10-22 14 44 14-44 14 44 14-44 10 22" fill="none" stroke="var(--warm)" stroke-width="4"/><rect x="136" y="76" width="178" height="108" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="6 5"/>`;
 svg+=arrow(128-c1*k,130,128,130,'var(--accent)',5)+arrow(322,130,322+c2*k,130,'var(--warm)',5)+text(70,112,num(c1,1)+' m/s')+text(380,112,num(c2,1)+' m/s')+text(70,160,'20 °C')+text(380,160,num(T2-273.15,0)+' °C')+text(225,62,'control volume')+text(250,232,'1500 W','start');
 return {svg,label:'A hair dryer with a dashed boundary. Cold air enters on the left, warm air leaves on the right, and electric power comes in from below.',rows:[['Rise of temperature',num(T2-T1,0)+' K'],['Speed in',num(c1,1)+' m/s'],['Speed out',num(c2,1)+' m/s']],text:g===10?'Little air takes up all the heat, so it gets very hot. A real dryer would switch off.':g===40?'Much air, but only warm.':'The same mass goes in and out. Warm air needs more room, so it leaves faster.'};
}

function engine(T){
 const e=1-300/T,W=1000*e,L=1000-W,k=.1,x=170,q=1000*k,w=W*k,l=L*k;
 let svg=`<rect x="70" y="14" width="200" height="36" rx="6" fill="var(--warm)"/><rect x="70" y="230" width="200" height="36" rx="6" fill="var(--accent)"/>`;
 svg+=`<path d="M${x-q/2} 50H${x+q/2}V126H${x-q/2}Z" fill="var(--warm)" fill-opacity=".45"/><path d="M${x-q/2} 126H${(x-q/2+l).toFixed(1)}V230H${x-q/2}Z" fill="var(--accent)" fill-opacity=".45"/>`+(w>1?`<path d="M${(x-q/2+l).toFixed(1)} 126H${x+q/2}V${(150-w/2).toFixed(1)}H380V${(150+w/2).toFixed(1)}H${(x-q/2+l).toFixed(1)}Z" fill="var(--ink)" fill-opacity=".25"/>`:'');
 svg+=`<circle cx="${x}" cy="140" r="30" fill="var(--panel,var(--bg))" stroke="var(--ink)" stroke-width="4"/>`+text(x,145,'engine')+text(286,37,num(T,0)+' K','start')+text(286,253,'300 K','start')+text(x+q/2+8,86,'1000 kJ','start')+text(388,155,num(W,0)+' kJ','start')+text(x-q/2-8,206,num(L,0)+' kJ','end');
 return {svg,label:'A perfect heat engine between a hot and a cold reservoir. The widths of the bands show the heat in, the work and the heat out.',rows:[['Highest efficiency',num(e*100,0)+'%'],['Work',num(W,0)+' kJ'],['Heat to the cold side',num(L,0)+' kJ']],text:T===300?'No difference in temperature, no work. All the heat just passes through.':T===600?'Twice the cold temperature. Even a perfect engine gives only half.':'This is a perfect engine. A real one gives less work and more lost heat.'};
}

function heatFlow(T){
 const a=1,b=600/T,gen=b-a,k=55,y=226;
 let svg=`<rect x="24" y="60" width="86" height="70" rx="6" fill="var(--warm)"/><rect x="24" y="180" width="86" height="70" rx="6" fill="var(--accent)" fill-opacity=".6"/>`+text(67,50,'600 K')+text(67,270,T+' K')+arrow(67,130,67,176,'var(--ink)',5)+text(82,160,'600 kJ','start');
 svg+=line(180,y,440,y,'var(--ink)',1.5)+`<rect x="196" y="${y-a*k}" width="60" height="${a*k}" fill="var(--warm)"/><rect x="286" y="${(y-b*k).toFixed(1)}" width="60" height="${(b*k).toFixed(1)}" fill="var(--accent)" fill-opacity=".6"/>`+(gen>.001?`<rect x="376" y="${(y-gen*k).toFixed(1)}" width="60" height="${(gen*k).toFixed(1)}" fill="var(--ink)"/>`:'')+line(196,y-a*k,436,y-a*k,'var(--muted)',1,'stroke-dasharray="4 4"');
 svg+=text(226,246,'lost')+text(316,246,'gained')+text(406,246,'new')+text(316,28,'Entropy in kJ/K')+text(226,y-a*k-8,'1')+text(316,(y-b*k-8).toFixed(1),num(b))+(gen>.001?text(406,(y-gen*k-8).toFixed(1),num(gen)):'');
 return {svg,label:'Heat flows from a hot body to a colder one. Bars show the entropy that the hot body loses, that the cold body gains, and the difference.',rows:[['Hot body','−1 kJ/K'],['Cold body','+'+num(b)+' kJ/K'],['Generated',num(gen)+' kJ/K']],text:T===600?'Equal temperatures. The flow is reversible and generates nothing, but it would take forever.':T===300?'The heat is the same, but at 300 K it counts twice as much entropy.':'The colder the second body, the more entropy is generated.'};
}

function hsTurbine(p){
 const h1=3422.9,s1=6.8824,hs=2179.9,h=h1-(h1-hs)*p/100,S=v=>(v-191.8)/318.96+.6492,s=S(h),x=(h-191.8)/2392.1,X=v=>70+(v-6.4)*200,Y=v=>240-(v-1900)*.13;
 let svg=line(70,240,430,240,'var(--ink)',1.5)+line(70,240,70,24,'var(--ink)',1.5)+text(78,30,'h in kJ/kg','start')+text(430,274,'s in kJ/(kg·K)','end');
 for(const v of [2000,2500,3000,3500])svg+=text(62,Y(v)+5,v,'end');for(const v of [6.5,7,7.5,8])svg+=text(X(v),256,num(v));
 svg+=line(X(6.4),Y(191.8+(6.4-.6492)*318.96),X(8.149),Y(2583.9),'var(--accent)',3)+text(X(8.0),Y(2583.9)+26,'10 kPa')+line(X(s1),Y(h1),X(s1),Y(hs),'var(--muted)',2,'stroke-dasharray="5 5"')+line(X(s1),Y(h1),X(s),Y(h),'var(--warm)',4);
 svg+=`<circle cx="${X(s1).toFixed(1)}" cy="${Y(h1).toFixed(1)}" r="7" fill="var(--ink)"/><circle cx="${X(s1).toFixed(1)}" cy="${Y(hs).toFixed(1)}" r="6" fill="var(--muted)"/><circle cx="${X(s).toFixed(1)}" cy="${Y(h).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(X(s1)+14,Y(h1)+2,'6 MPa, 500 °C','start')+text(X(s1)+10,Y(hs)+18,'perfect','start');
 return {svg,label:'An enthalpy–entropy diagram. Steam expands from 6 MPa to 10 kPa. A dashed vertical line is the perfect expansion, a coloured line leads to the real end state.',rows:[['Work',num(h1-h,0)+' kJ/kg'],['Entropy generated',num(s-s1)+' kJ/(kg·K)'],['Quality at the end',num(x)]],text:p===100?'The perfect turbine. The line is vertical, but 17% of the outlet flow is water.':`The turbine loses ${num(h-hs,0)} kJ/kg of work. The steam takes this energy with it, so it leaves drier.`};
}

function usefulWater(t){
 const T0=293.15,T=t+273.15,e=4.18*(t-20),x=4.18*((T-T0)-T0*Math.log(T/T0)),k=.55,y=214;
 let svg=`<rect x="36" y="70" width="120" height="${y-70}" rx="8" fill="none" stroke="var(--ink)" stroke-width="4"/><rect x="40" y="98" width="112" height="${y-102}" rx="5" fill="var(--${t>20?'warm':'accent'})" fill-opacity="${(.15+Math.abs(t-20)/110).toFixed(2)}"/>`+text(96,160,num(t)+' °C')+text(96,52,'1 kg of water')+text(96,240,'room 20 °C');
 svg+=line(210,y,430,y,'var(--ink)',1.5);
 const bar=(px,v,c,n)=>`<rect x="${px}" y="${(v>0?y-v*k:y).toFixed(1)}" width="60" height="${Math.abs(v*k).toFixed(1)}" fill="var(--${c})"/>`+text(px+30,v<0?(y-8):(y-v*k-8).toFixed(1),num(v,0))+(n==='exergy'||v>=0?text(px+30,y+18,n):text(px+30,(y-v*k+16).toFixed(1),n));
 svg+=bar(236,e,'accent','heat')+bar(344,x,'warm','exergy')+text(320,18,'in kJ, compared with 20 °C');
 return {svg,label:'A bath of water in a room of 20 °C. Two bars compare the heat that the water can give with its exergy.',rows:[['Heat it can give',num(e,0)+' kJ'],['Exergy',num(x,1)+' kJ'],['Share',t===20?'none':t<20?'not defined':num(x/e*100,0)+'%']],text:t===20?'Water at room temperature can drive nothing. This is the dead state.':t<20?'Colder than the room: it can only take up heat. But an engine between room and water could still give work.':t===100?'Even boiling water could turn only about an eighth of its heat into work.':'Most of this heat cannot become work. Near room temperature, almost nothing can.'};
}

// 1 MPa steps: pressure, boiling temperature, entropies (liquid, vapour, two superheated points, 500 °C), efficiency in %, outlet quality. IAPWS-IF97.
const steamCycles=[[2,212,2.45,6.34,6.64,6.98,7.43,33.9,.9],[4,250,2.8,6.07,6.37,6.68,7.09,36.8,.86],[6,276,3.03,5.89,6.19,6.5,6.88,38.4,.83],[8,295,3.21,5.74,6.05,6.36,6.73,39.4,.81],[10,311,3.36,5.62,5.94,6.24,6.6,40.2,.79],[12,325,3.5,5.49,5.84,6.14,6.49,40.8,.78],[14,337,3.62,5.37,5.74,6.05,6.39,41.2,.77],[16,347,3.75,5.25,5.65,5.96,6.3,41.6,.75]];
const dome=[[20,.3,8.67],[60,.83,7.91],[100,1.31,7.35],[150,1.84,6.84],[200,2.33,6.43],[250,2.79,6.07],[300,3.25,5.71],[340,3.66,5.34],[360,3.92,5.05],[370,4.11,4.8]];
function rankine(p){
 const [,Tb,sf,sg,sa,sb,s3,eta,x]=steamCycles.find(c=>c[0]===p),X=s=>60+s*42,Y=T=>240-T*.41;
 const D=[...dome.map(([T,a])=>[X(a),Y(T)]),[X(4.41),Y(374)],...dome.slice().reverse().map(([T,,b])=>[X(b),Y(T)])],liq=dome.filter(([T])=>T>46&&T<Tb).map(([T,a])=>[X(a),Y(T)]);
 const L=[[X(.65),Y(46)],...liq,[X(sf),Y(Tb)],[X(sg),Y(Tb)],[X(sa),Y(Tb+(500-Tb)/5)],[X(sb),Y((Tb+500)/2)],[X(s3),Y(500)],[X(s3),Y(46)]];
 let svg=line(60,240,440,240,'var(--ink)',1.5)+line(60,240,60,20,'var(--ink)',1.5)+text(68,26,'T in °C','start')+text(440,274,'s in kJ/(kg·K)','end');
 for(const v of [100,200,300,400,500])svg+=text(52,Y(v)+5,v,'end');for(const v of [2,4,6,8])svg+=text(X(v),258,v);
 svg+=`<path d="${path(D)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 4"/><path d="${path(L)}Z" fill="var(--accent)" fill-opacity=".16" stroke="var(--accent)" stroke-width="3.5" stroke-linejoin="round"/>`;
 svg+=`<circle cx="${X(s3).toFixed(1)}" cy="${Y(500)}" r="6" fill="var(--warm)"/><circle cx="${X(s3).toFixed(1)}" cy="${Y(46).toFixed(1)}" r="6" fill="var(--${x<.88?'warm':'ink'})"/>`+text(X(s3)+12,Y(280),'turbine','start')+text(X(4.1),Y(46)-8,'condenser')+text(X((sf+sg)/2),Y(Tb)+18,'boiling');
 return {svg,label:'A temperature–entropy diagram of the ideal steam cycle. A dashed dome shows saturated water and steam. The turbine is a vertical line that ends inside the dome.',rows:[['Efficiency',num(eta,1)+'%'],['Quality behind the turbine',num(x)],['Water boils at',Tb+' °C']],text:x>=.88?'The outlet is dry enough, but the efficiency is modest.':p===16?'A good efficiency, but a quarter of the outlet flow is water. Without reheating, this would ruin the blades.':'More pressure, more efficiency. But the end of the turbine line moves deeper into the wet area.'};
}

function brayton(r){
 const T1=290,T3=1500,a=r**(1/3.5),T2=T1*a,T4=T3/a,cp=1.005,w=cp*(T3-T2-T4+T1),e=1-1/a,s3=Math.log(T3/T2),X=s=>90+s*170,Y=T=>240-T*.138,iso=(T,s)=>{const o=[];for(let k=0;k<=20;k++)o.push([X(s*k/20),Y(T*Math.exp(s*k/20))]);return o};
 let svg=line(60,240,440,240,'var(--ink)',1.5)+line(60,240,60,20,'var(--ink)',1.5)+text(68,26,'T in K','start')+text(440,262,'entropy','end');for(const v of [500,1000,1500])svg+=text(52,Y(v)+5,v,'end');
 svg+=`<path d="${path([...iso(T2,s3),...iso(T1,s3).reverse()])}Z" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="3.5" stroke-linejoin="round"/>`;
 const P=[[X(0),Y(T1),-14,6,'1'],[X(0),Y(T2),-14,2,'2'],[X(s3),Y(T3),14,-2,'3'],[X(s3),Y(T4),14,10,'4']];for(const [x,y,dx,dy,t] of P)svg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="var(--ink)"/>`+text((x+dx).toFixed(1),(y+dy).toFixed(1),t);
 return {svg,label:'A temperature–entropy diagram of the ideal gas turbine cycle with four corners. The area inside is the net work.',rows:[['Efficiency',num(e*100,0)+'%'],['Net work',num(w,0)+' kJ/kg'],['Behind the compressor',num(T2,0)+' K']],text:r===18?'The area, and so the net work, is largest near here.':r<18?'The area still grows with the pressure ratio. So do work and efficiency.':'The efficiency still grows, but the area gets thinner. The machine gives less work per kilogram.'};
}

// R134a with condensing at 40 °C: evaporating temperature, pressure in kPa, h1, h2 behind a perfect compressor. CoolProp.
const coolCycles=[[-30,84.4,380.3,432.3],[-25,106.4,383.4,430.6],[-20,132.7,386.6,429],[-15,163.9,389.6,427.7],[-10,200.6,392.7,426.5],[-5,243.3,395.7,425.4],[0,292.8,398.6,424.5],[5,349.7,401.5,423.7],[10,414.6,404.3,422.9]];
const coolDome=[[148,374,51],[161,380,84],[174,387,133],[187,393,201],[200,399,293],[214,404,415],[227,410,572],[242,415,770],[256,419,1017],[272,423,1318],[288,427,1682],[304,429,2117],[322,429,2633],[343,425,3244],[361,417,3739]];
function fridge(t){
 const [,p,h1,h2]=coolCycles.find(c=>c[0]===t),h3=256.4,q=h1-h3,w=h2-h1,X=h=>60+(h-140)*1.22,Y=v=>240-Math.log10(v/50)*112,D=[...coolDome.map(([a,,v])=>[X(a),Y(v)]),[X(390),Y(4059)],...coolDome.slice().reverse().map(([,b,v])=>[X(b),Y(v)])];
 let svg=line(60,240,440,240,'var(--ink)',1.5)+line(60,240,60,20,'var(--ink)',1.5)+text(68,22,'p in kPa','start')+text(440,274,'h in kJ/kg','end');for(const v of [100,300,1000,3000])svg+=text(52,(Y(v)+5).toFixed(1),v,'end');for(const v of [200,300,400])svg+=text(X(v),258,v);
 svg+=`<path d="${path(D)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 4"/>`+line(X(h3),Y(p),X(h1),Y(p),'var(--accent)',5)+line(X(h1),Y(p),X(h2),Y(1017),'var(--ink)',4)+line(X(h2),Y(1017),X(h3),Y(1017),'var(--warm)',5)+line(X(h3),Y(1017),X(h3),Y(p),'var(--muted)',4);
 svg+=text(X(330),Y(1017)-9,'condenser')+text(X(330),(Y(p)+18).toFixed(1),'evaporator')+text(X(h3)+9,((Y(1017)+Y(p))/2+5).toFixed(1),'valve','start');
 return {svg,label:'A pressure–enthalpy diagram of a refrigerator. A dashed dome shows saturated refrigerant. The cycle is a loop of evaporator, compressor, condenser and valve.',rows:[['Heat from the inside',num(q,0)+' kJ/kg'],['Work of a perfect compressor',num(w,0)+' kJ/kg'],['COP',num(q/w,1)]],text:t===-30?'Deep cold is expensive. The compressor must lift the pressure to twelve times its value.':t===10?'A small lift, as in an air conditioner. Little work moves much heat.':'The warmer the evaporator, the flatter the loop and the less work it needs.'};
}

const satP=t=>.6112*Math.exp(17.62*t/(243.12+t)),satW=t=>622*satP(t)/(101.325-satP(t));
function moist(t){
 const pv=.6*satP(30),w0=622*pv/(101.325-pv),wet=satW(t)<w0,w=wet?satW(t):w0,phi=wet?100:pv/satP(t)*100,X=v=>60+v*9.4,Y=v=>236-v*6.6,c=[];for(let v=0;v<=32;v+=1)c.push([X(v),Y(satW(v))]);
 let dew=0;while(satW(dew)<w0)dew+=.1;
 let svg=line(60,236,440,236,'var(--ink)',1.5)+line(440,236,440,20,'var(--ink)',1.5)+text(60,22,'Water in g per kg of dry air','start')+text(430,272,'Temperature in °C','end')+text(X(27)-36,Y(satW(27)),'100%','end');for(const v of [0,10,20,30,40])svg+=text(X(v),254,v);
 for(const v of [5,10,15,20,25])svg+=text(436,Y(v)+5,v,'end');
 svg+=`<path d="${path(c)}" fill="none" stroke="var(--accent)" stroke-width="3.5"/>`;
 const P=[[X(30),Y(w0)]];if(wet){for(let v=dew;v>t;v-=.5)P.push([X(v),Y(satW(v))])}P.push([X(t),Y(w)]);
 svg+=`<path d="${path(P)}" fill="none" stroke="var(--warm)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(30)}" cy="${Y(w0).toFixed(1)}" r="5" fill="var(--ink)"/>`+text(X(30)+8,(Y(w0)+20).toFixed(1),'start')+`<circle cx="${X(t).toFixed(1)}" cy="${Y(w).toFixed(1)}" r="8" fill="var(--warm)" stroke="var(--ink)" stroke-width="1.5"/>`;
 return {svg,label:'A psychrometric chart. Temperature runs to the right, the amount of water runs upwards, and a curve marks full air. A thick line shows the path of the air as it is cooled or heated.',rows:[['Relative humidity',num(phi,0)+'%'],['Humidity ratio',num(w,1)+' g/kg'],['Water dripped off',num(w0-w,1)+' g/kg']],text:t===30?'The start: 30 °C and 60%.':wet?'Below the dew point of 21 °C. The air stays full and loses water.':t>30?'Heating. The water stays in the air, but the relative humidity falls.':'Cooling without dripping. The relative humidity rises.'};
}

function hill(x){
 const y=2,f=(a,b)=>80-2*a*a-4*b*b,h=f(x,y),m=-4*x,cx=108,cy=132,k=17;let svg='';
 for(const v of [72,56,40,24,8]){const a=Math.sqrt((80-v)/2),b=Math.sqrt((80-v)/4);svg+=`<ellipse cx="${cx}" cy="${cy}" rx="${(a*k*.94).toFixed(1)}" ry="${(b*k*.94).toFixed(1)}" fill="${v===72?'var(--accent)':'none'}" fill-opacity=".25" stroke="var(--accent)" stroke-width="2"/>`}
 const X=v=>cx+v*k*.94,Y=v=>cy-v*k*.94;
 svg+=line(X(-6),Y(y),X(6),Y(y),'var(--ink)',2,'stroke-dasharray="6 4"')+`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="7" fill="var(--warm)" stroke="var(--ink)" stroke-width="1.5"/>`+text(cx,22,'map from above')+text(cx,250,'cut at y = 2');
 const U=v=>330+v*17,V=v=>228-v*2.5,pts=[];for(let a=-5.6;a<=5.61;a+=.2)pts.push([U(a),V(f(a,y))]);
 svg+=line(228,228,440,228,'var(--ink)',1.5)+`<path d="${path([...pts,[U(5.6),228],[U(-5.6),228]])}Z" fill="var(--accent)" fill-opacity=".16"/><path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="3.5"/>`;
 const L=Math.min(2.2,46/Math.hypot(17,m*2.5)*1.2);svg+=line(U(x-L).toFixed(1),V(h-m*L).toFixed(1),U(x+L).toFixed(1),V(h+m*L).toFixed(1),'var(--warm)',4)+`<circle cx="${U(x).toFixed(1)}" cy="${V(h).toFixed(1)}" r="6" fill="var(--warm)" stroke="var(--ink)" stroke-width="1.5"/>`+text(330,22,'the cut from the side')+text(330,250,'x');
 return {svg,label:'A map of a hill with contour lines, cut by a straight line along x. Beside it, the cut from the side with a line that shows its slope.',rows:[['Height f',num(h)+' m'],['Slope along x, ∂f/∂x',num(m)],['Slope along y, ∂f/∂y','−16']],text:x===0?'The highest point of this cut: ∂f/∂x is zero. But it is not the summit, because along y the hill still rises.':x<0?'You climb along x. Where contour lines are close, the cut is steep.':'You go down along x, so the slope is negative.'};
}

function arrows(a){
 const c=Math.cos(rad(a)),s=Math.sin(rad(a)),div=2*c,curl=2*s,cx=150,cy=136,k=46;let svg='';
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(!i&&!j)continue;const u=c*i-s*j,v=s*i+c*j,x=cx+i*k,y=cy-j*k;svg+=`<circle cx="${x}" cy="${y}" r="2" fill="var(--muted)"/>`+arrow(x,y,x+u*14,y-v*14,'var(--accent)',3)}
 const S=20*(1+.35*c);
 svg+=`<rect x="${cx-20}" y="${cy-20}" width="40" height="40" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
 svg+=text(360,28,'after a short time');svg+=`<g transform="translate(360 90) rotate(${(-s*30).toFixed(1)})"><rect x="${(-S*1.5).toFixed(1)}" y="${(-S*1.5).toFixed(1)}" width="${(S*3).toFixed(1)}" height="${(S*3).toFixed(1)}" fill="var(--accent)" fill-opacity=".25" stroke="var(--accent)" stroke-width="3"/></g><rect x="330" y="60" width="60" height="60" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
 svg+=`<g transform="translate(360 200) rotate(${(-s*30).toFixed(1)})">`+line(-26,0,26,0,'var(--ink)',4)+line(0,-26,0,26,'var(--ink)',4)+`<circle r="5" fill="var(--warm)"/></g>`+text(360,250,Math.abs(s)<.01?'wheel does not turn':'wheel turns');
 return {svg,label:'A field of arrows around a point. Beside it, a small box of fluid and a paddle wheel after a short time.',rows:[['Divergence',num(div)+' 1/s'],['Curl',num(curl)+' 1/s'],['Turning rate of the wheel',num(curl/2)+' rad/s']],text:a===0?'The arrows point outwards. The box swells, and the wheel stands still.':a===90?'The fluid turns like a solid wheel. The box keeps its size.':a===180?'The arrows point inwards. The box shrinks, and the wheel stands still.':a<90?'The fluid spreads and spins at the same time.':'The fluid comes together and spins at the same time.'};
}

function gap(d){
 const U=2,mu=.1,g=U/(d/1000),tau=mu*g,h=30+d*130,y0=226,y1=y0-h,x0=130;
 let svg=`<rect x="60" y="${y0}" width="340" height="16" fill="var(--muted)"/><rect x="60" y="${(y1-16).toFixed(1)}" width="300" height="16" fill="var(--muted)"/><rect x="60" y="${y1.toFixed(1)}" width="340" height="${h.toFixed(1)}" fill="var(--warm)" fill-opacity=".18"/>`+arrow(362,y1-8,430,y1-8,'var(--warm)',5)+text(400,(y1-20).toFixed(1),'2 m/s');
 const n=h<60?3:5;for(let i=1;i<=n;i++){const y=y0-h*i/n;svg+=arrow(x0,i===n?y+3:y,x0+130*i/n,i===n?y+3:y,'var(--accent)',3)}
 svg+=line(x0,y0,x0,y1.toFixed(1),'var(--ink)',1.5)+line(x0,y0,x0+130,y1.toFixed(1),'var(--ink)',1.5,'stroke-dasharray="5 4"')+text(230,262,'resting plate')+text(200,(y1-24).toFixed(1),'moving plate')+text(330,(y0-h/2+5).toFixed(1),'oil');
 return {svg,label:'Oil between a resting lower plate and a moving upper plate. Arrows show that the oil sticks to both plates and moves faster towards the top.',rows:[['du/dy',num(g,0)+' 1/s'],['Shear stress',num(tau,0)+' Pa'],['Force on 0.1 m²',num(tau*.1,1)+' N']],text:d<=.2?'A very thin film: the speed changes over a tiny distance, so the friction is large.':d===1?'A thick film rubs little. But in a bearing it would carry less load.':'Half the gap means twice the friction.'};
}

function gate(d){
 const g=9.81,hc=d+1,F=g*hc*2,e=1/(3*hc),k=26,y0=250,Y=z=>y0-(z)*k,top=Y(2+d);
 // z counts upwards from the bottom of the gate, 2 m high and 1 m wide.
 let svg=`<rect x="30" y="${top}" width="180" height="${(2+d)*k}" fill="var(--accent)" fill-opacity=".22"/>`+line(30,top,210,top,'var(--accent)',3)+line(30,y0,440,y0,'var(--ink)',3)+line(213,Y(2),213,28,'var(--muted)',8)+line(213,Y(0),213,Y(2),'var(--warm)',8);
 const P=z=>(2+d-z)*g*.95;for(const z of [0,.5,1,1.5,2]){const L=P(z);if(L>5)svg+=arrow(206-L,Y(z)+(z===0?-3:0),206,Y(z)+(z===0?-3:0),'var(--accent)',2.5)}
 const yp=Y(1-e);svg+=arrow(219,yp,300,yp,'var(--warm)',4)+line(220,Y(1),300,Y(1),'var(--ink)',1.5,'stroke-dasharray="5 4"')+text(306,Y(1)-3,'middle of the gate','start')+`<circle cx="213" cy="${yp.toFixed(1)}" r="6" fill="var(--ink)"/>`+text(306,(yp+13).toFixed(1),'force acts here','start');
 return {svg,label:'A gate at the bottom of a wall with water on its left side. Arrows show the pressure, which grows with the depth. A dot marks the place where the force acts.',rows:[['Pressure at the middle',num(g*hc,1)+' kPa'],['Force on the gate',num(F,1)+' kN'],['Below the middle by',num(e*100,0)+' cm']],text:d===0?'Water up to the top edge: the force acts two thirds of the way down.':d>=5?'Deep water: the pressure is almost even, and the force acts close to the middle.':'More water means more force, and the force moves closer to the middle.'};
}

function narrowing(x){
 const u=2+8*x,a=u*8,L=350,X=v=>50+v*L,H=v=>150/(1+4*v),cy=135,up=[],lo=[],mid=[[],[]];
 for(let v=0;v<=1.001;v+=.05){up.push([X(v),cy-H(v)/2]);lo.push([X(v),cy+H(v)/2]);mid[0].push([X(v),cy-H(v)/4]);mid[1].push([X(v),cy+H(v)/4])}
 let svg=`<path d="${path([...up,...lo.slice().reverse()])}Z" fill="var(--accent)" fill-opacity=".2"/><path d="${path(up)}" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="${path(lo)}" fill="none" stroke="var(--ink)" stroke-width="4"/>`;
 for(const m of mid)svg+=`<path d="${path(m)}" fill="none" stroke="var(--accent)" stroke-width="1.5"/>`;
 svg+=line(X(0),cy,X(1),cy,'var(--accent)',1.5);
 // Positions of the same drop at equal time steps: x = (exp(8t) − 1)/4.
 for(let t=0;t<.202;t+=.0201)svg+=`<circle cx="${X((Math.exp(8*t)-1)/4).toFixed(1)}" cy="${cy}" r="3" fill="var(--ink)"/>`;
 svg+=`<circle cx="${X(x).toFixed(1)}" cy="${cy}" r="9" fill="var(--warm)" stroke="var(--ink)" stroke-width="1.5"/>`+text(X(0),238,'inlet 2 m/s','start')+text(X(1),238,'outlet 10 m/s','end')+text(X(.5),262,'dots: the same drop after equal times')+arrow(X(x),36,Math.min(445,X(x)+a*.55),36,'var(--warm)',4)+text(X(x)-8,41,'a','end');
 return {svg,label:'A steady flow through a narrowing channel with streamlines. A marked drop moves along the middle. An arrow shows its acceleration.',rows:[['Speed of the drop',num(u,1)+' m/s'],['Local part of a','0 m/s²'],['Convective part, u ∂u/∂x',num(a,0)+' m/s²']],text:x===0?'Nothing changes with time at this place. Still, the drop is already speeding up.':x===1?'At the outlet the drop accelerates with 8 times g, in a steady flow.':'The dots get further apart: the drop moves faster and faster.'};
}

const pipeShape=(d,cy,k)=>{const R=30*k,r=d/2*k,up=[[30,cy-R],[170,cy-R],[220,cy-r],[330,cy-r],[400,cy-R],[450,cy-R]],lo=up.map(([x,y])=>[x,2*cy-y]).reverse();return `<path d="${path([...up,...lo])}Z" fill="var(--accent)" fill-opacity=".16"/><path d="${path(up)}" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="${path(lo)}" fill="none" stroke="var(--ink)" stroke-width="4"/>`};
function squeeze(d){
 const f=(60/d)**2,cy=130,k=2.2,L=26,R=30*k,r=d/2*k;let svg=pipeShape(d,cy,k);
 svg+=`<rect x="70" y="${cy-R+2}" width="${L}" height="${2*R-4}" fill="var(--warm)" fill-opacity=".65"/><rect x="${(275-L*f/2).toFixed(1)}" y="${(cy-r+2).toFixed(1)}" width="${(L*f).toFixed(1)}" height="${(2*r-4).toFixed(1)}" fill="var(--warm)" fill-opacity=".65"/>`;
 svg+=arrow(104,cy,104+22,cy,'var(--ink)',4)+text(110,218,'60 mm, 1 m/s')+text(275,218,d+' mm, '+num(f)+' m/s')+text(240,30,'both pieces hold the same amount of water');
 return {svg,label:'A pipe with a narrow part. Two marked pieces of water have the same volume. The piece in the narrow part is thinner and longer.',rows:[['Area of the narrow part',num(100/f,0)+'% of the wide one'],['Speed in the narrow part',num(f)+' m/s'],['Volume flow',num(Math.PI*900/1000)+' l/s everywhere']],text:d===60?'No narrow part: the speed is the same everywhere.':d===30?'Half the diameter: a quarter of the area and four times the speed.':'The longer the piece in the narrow part, the faster it must move.'};
}

function blade(a){
 const F=100,c=Math.cos(rad(a)),s=Math.sin(rad(a)),Fx=F*(1-c),Fy=F*s,x0=210,y0=170,R=44,end=[x0+R*s,y0-R*(1-c)],pts=[];
 for(let t=0;t<=a;t+=5)pts.push([x0+R*Math.sin(rad(t)),y0-R*(1-Math.cos(rad(t)))]);
 const P=pts.length>1?path(pts):'M210 170L230 170',out=[(pts.at(-1)[0]),(pts.at(-1)[1])];
 let svg=`<path d="${P}" fill="none" stroke="var(--accent)" stroke-width="16" stroke-opacity=".5"/>`+line(40,y0,x0,y0,'var(--accent)',16,'stroke-opacity=".5"')+line(out[0].toFixed(1),out[1].toFixed(1),(out[0]+100*c).toFixed(1),(out[1]-100*s).toFixed(1),'var(--accent)',16,'stroke-opacity=".5"')+arrow(60,y0,130,y0,'var(--ink)',3)+arrow(out[0]+30*c,out[1]-30*s,out[0]+100*c,out[1]-100*s,'var(--ink)',3);
 const o=[];for(let t=0;t<=Math.max(a,10);t+=5)o.push([x0+(R+12)*Math.sin(rad(t)),y0-R+(R+12)*Math.cos(rad(t))]);svg+=`<path d="${path(o)}" fill="none" stroke="var(--ink)" stroke-width="6"/>`;
 svg+=arrow(330,130,330+Fx*.5,130,'var(--warm)',5)+arrow(330,130,330,130+Fy*.9,'var(--warm)',5)+`<circle cx="330" cy="130" r="5" fill="var(--ink)"/>`+text(330,116,'force on the blade','start')+text(84,205,'10 kg/s, 10 m/s');
 return {svg,label:'A water jet from the left is turned upwards by a curved blade. Two arrows show the force on the blade along the jet and across it.',rows:[['Force along the jet',num(Fx,0)+' N'],['Force across the jet, downwards',num(Fy,0)+' N'],['Speed of the water on leaving','10 m/s']],text:a===0?'The direction does not change, so there is no force.':a===90?'The jet loses all its velocity to the right: 100 N. It also gains velocity upwards: 100 N.':a===180?'The jet comes back. The force along the jet is twice as large as on a flat plate.':a<90?'The jet keeps part of its velocity to the right, so the push is weaker.':'The jet turns back, so the push grows further.'};
}

function venturi(d){
 const v=2*(60/d)**2,p=30-(v*v-4)/2,cy=196,k=1.1,h=x=>x*1000/9810*44;let svg=pipeShape(d,cy,k);
 const tube=(x,top,val)=>`<rect x="${x-8}" y="${(top-h(val)).toFixed(1)}" width="16" height="${h(val).toFixed(1)}" fill="var(--accent)" fill-opacity=".55"/>`+line(x-9,20,x-9,top,'var(--ink)',2.5)+line(x+9,20,x+9,top,'var(--ink)',2.5);
 svg+=tube(100,cy-33,30)+tube(275,cy-d/2*k,p)+line(118,(cy-33-h(30)).toFixed(1),262,(cy-33-h(30)).toFixed(1),'var(--muted)',1.5,'stroke-dasharray="5 4"');
 svg+=arrow(50,cy,50+22,cy,'var(--warm)',4)+arrow(240,cy,240+v*11,cy,'var(--warm)',4)+text(100,254,'2 m/s')+text(275,254,num(v)+' m/s')+text(290,40,'height = pressure','start');
 return {svg,label:'A pipe with a narrow throat and two upright tubes. The water stands lower in the tube above the throat.',rows:[['Pressure in the wide part','30 kPa'],['Pressure in the throat',num(p,1)+' kPa'],['Speed in the throat',num(v)+' m/s']],text:d===60?'Without a throat, both columns have the same height.':d===30?'Four times the speed: the whole gauge pressure is used up.':'The faster water in the throat has a lower pressure.'};
}

function windTunnel(n){
 const V=20*n,M=V/340,s=1/n,car=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})"><path d="M-90 0V-26Q-60 -34 -44 -36Q-20 -62 20 -60Q46 -56 58 -34Q86 -32 92 -20V0Z" fill="var(--accent)" fill-opacity=".45" stroke="var(--ink)" stroke-width="${(3.5/Math.sqrt(k)).toFixed(1)}"/><circle cx="-50" cy="0" r="15" fill="var(--ink)"/><circle cx="54" cy="0" r="15" fill="var(--ink)"/></g>`;
 let svg=car(130,170,1)+car(355,170,s)+line(20,186,240,186,'var(--ink)',2.5)+line(262,186,448,186,'var(--ink)',2.5)+text(130,212,'car, 4 m long')+text(355,212,'model 1:'+n);
 for(const y of [70,90])svg+=arrow(30,y,30+15,y,'var(--accent)',3)+arrow(268,y,268+15*Math.min(n,11),y,'var(--warm)',3);
 svg+=text(30,54,'20 m/s','start')+text(268,54,num(V,0)+' m/s','start');
 return {svg,label:'A car and its small model in a wind tunnel. Arrows show the wind speed. The smaller the model, the longer its arrow.',rows:[['Wind for the same Reynolds number',num(V,0)+' m/s'],['Mach number of this wind',num(M)],['Drag of the model','as large as for the car']],text:n===1?'The full-size car itself: no scaling needed, but a huge wind tunnel.':M>.3?'Too fast: above about 100 m/s, the density of the air begins to change.':'Half the length needs twice the wind. Then the pattern of the flow is the same.'};
}

function dyeLine(re){
 const lam=re<2300,mid=!lam&&re<4000,f=lam?64/re:.316/re**.25,W=70,cy=78,x0=60;
 const prof=k=>{const p=[];for(let i=-20;i<=20;i++){const r=Math.abs(i/20);p.push([x0+30+(k==='l'?2*(1-r*r):1.224*(1-r)**(1/7))*50,206+i*2.6])}return path(p)};
 let svg=`<rect x="20" y="${cy-W/2}" width="430" height="${W}" fill="var(--accent)" fill-opacity=".16"/>`+line(20,cy-W/2,450,cy-W/2,'var(--ink)',4)+line(20,cy+W/2,450,cy+W/2,'var(--ink)',4);
 const dye=[];for(let x=24;x<=446;x+=3){const g=lam?0:Math.min(1,Math.max(0,(x-110)/160))*(mid?(x>210&&x<330?.8:.12):1);dye.push([x,cy+g*(13*Math.sin(x*.11)+9*Math.sin(x*.27+1)+5*Math.sin(x*.61+re/900))])}
 svg+=`<path d="${path(dye)}" fill="none" stroke="var(--warm)" stroke-width="4"/>`+text(24,30,'a line of dye in the water','start');
 svg+=line(x0+30,154,x0+30,258,'var(--ink)',2.5)+line(x0+80,154,x0+80,258,'var(--muted)',1.5,'stroke-dasharray="5 4"')+text(x0+80,274,'average');
 if(lam||mid)svg+=`<path d="${prof('l')}" fill="none" stroke="var(--accent)" stroke-width="4"${mid?' stroke-dasharray="7 5"':''}/>`;if(!lam)svg+=`<path d="${prof('t')}" fill="none" stroke="var(--warm)" stroke-width="4"${mid?' stroke-dasharray="7 5"':''}/>`;
 svg+=text(240,196,'speed across the pipe','start')+text(240,218,lam?'a parabola':mid?'jumps between both shapes':'flat, but steep at the wall','start');
 return {svg,label:'A pipe with a line of dye and, below it, the speed across the pipe. In laminar flow the line is straight and the profile is a parabola.',rows:[['Kind of flow',lam?'laminar':mid?'changes back and forth':'turbulent'],['Peak speed',lam?'2 times the average':mid?'between 1.2 and 2 times the average':'about 1.2 times the average'],['Friction factor f',mid?'not steady':num(f,3)]],text:lam?'The layers do not mix. The dye stays a thin line.':mid?'Calm and wild pieces follow each other.':'Eddies tear the dye apart. The flow mixes well, but it rubs more than calm flow would.'};
}

function pipeLoss(d){
 const loss=mm=>{const D=mm/1000,V=.015/(Math.PI*D*D/4),re=V*D/1e-6;let f=.02;for(let i=0;i<40;i++)f=(-2*Math.log10(.045e-3/D/3.7+2.51/(re*Math.sqrt(f))))**-2;return {V,h:f*200/D*V*V/19.62}},q=loss(d),X=x=>190+(x-60)*2.4,Y=h=>230-h*1.95;
 const p=[];for(let x=60;x<=160;x+=2)p.push([X(x),Y(loss(x).h)]);
 let svg=line(190,230,440,230,'var(--ink)',2.5)+line(190,230,190,36,'var(--ink)',2.5)+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+line(X(d),230,X(d),Y(q.h).toFixed(1),'var(--warm)',5)+`<circle cx="${X(d)}" cy="${Y(q.h).toFixed(1)}" r="7" fill="var(--warm)"/>`;
 svg+=text(200,30,'lost head in 200 m','start')+text(315,268,'diameter of the pipe')+text(190,250,'60')+text(418,250,'160 mm')+`<circle cx="90" cy="130" r="${d*.42}" fill="var(--accent)" fill-opacity=".3" stroke="var(--ink)" stroke-width="5"/>`+text(90,226,d+' mm');
 return {svg,label:'A curve shows the lost head against the diameter of the pipe. It falls very steeply. A circle shows the size of the pipe.',rows:[['Speed of the water',num(q.V)+' m/s'],['Lost head in 200 m',num(q.h,1)+' m'],['Power lost to friction',num(9.81*15*q.h/1000)+' kW']],text:d<=70?'Far too narrow: the pump works mostly against friction.':d<=110?'Each step of 10 mm still saves a lot of energy.':'The loss is small now. A thicker pipe costs more and saves little.'};
}

function wing(a){
 const cl=a<=14?a/10:({16:1.2,18:1,20:.85})[a],st=a>14,t=rad(a),c=Math.cos(t),s=Math.sin(t),o=[170,150],T=(x,y)=>[o[0]+x*c-y*s,o[1]+x*s+y*c],up=[],lo=[];
 for(let i=0;i<=30;i++){const z=(i/30)**2,h=.6*170*(.2969*Math.sqrt(z)-.126*z-.3516*z*z+.2843*z**3-.1036*z**4);up.push(T(-60+170*z,-h));lo.push(T(-60+170*z,h))}
 let svg=`<path d="${path([...up,...lo.reverse()])}Z" fill="var(--accent)" fill-opacity=".4" stroke="var(--ink)" stroke-width="3.5"/>`;
 const te=T(110,0);
 for(let k=0;k<3;k++){const g=16+k*20,pts=[[24,150-g+4]];const m=st?up.slice(0,14):up;m.forEach(([x,y],i)=>{if(i%3===0)pts.push([x-8*(1-i/30),y-g*.75])});const e=pts.at(-1);pts.push([st?430:e[0]+60,st?e[1]+6:e[1]+60*s*.8]);if(!st)pts.push([440,e[1]+(440-e[0])*s*.5]);svg+=`<path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>`}
 if(st)for(const [x,y] of [[210,142],[262,150],[318,152]])svg+=`<path d="M${x} ${y}a11 11 0 1 1 -8 -14" fill="none" stroke="var(--warm)" stroke-width="3"/>`;
 svg+=(cl?arrow(150,140,150,140-cl*78,'var(--warm)',6):'')+text(160,26,cl?'lift':'no lift','start')+text(24,196,'wind','start')+arrow(24,206,80,206,'var(--ink)',3)+text(te[0]+6,te[1]+26,a+'°','start');
 return {svg,label:'A wing in the wind, seen from the side. The lift arrow grows with the angle until the flow leaves the upper side.',rows:[['Lift coefficient',num(cl)],['Lift on 1 m² at 50 m/s',num(1500*cl,0)+' N'],['Flow above the wing',st?'separated':'attached']],text:a===0?'A symmetric wing at zero angle turns no air downwards.':st?'Stall: the flow has left the upper side, and the lift falls.':a===14?'Close to the limit. A little more, and the flow will separate.':'The wing turns the air downwards, and the air pushes it up.'};
}

function choke(r){
 const g=1.4,pc=(2/(g+1))**(g/(g-1)),p=Math.max(r/100,pc),M=Math.sqrt(5*(p**(-1/3.5)-1)),flow=m=>m/(1+.2*m*m)**3*1.728,m=flow(M),ch=r/100<=pc,X=x=>250+x*1.8,Y=q=>220-q*130;
 const pts=[];for(let x=0;x<=100;x+=2){const q=Math.max(x/100,pc);pts.push([X(x),Y(flow(Math.sqrt(Math.max(0,5*(q**(-1/3.5)-1)))))])}
 let svg=`<path d="M20 60H90V60Q140 70 190 112V148Q140 190 90 200H20Z" fill="var(--accent)" fill-opacity="${(.12+.2).toFixed(2)}"/>`+`<path d="M20 60H90Q140 70 190 112M20 200H90Q140 190 190 148" fill="none" stroke="var(--ink)" stroke-width="5"/>`+(M>.01?arrow(110,130,110+Math.max(14,M*70),130,'var(--warm)',5):'')+text(50,122,'tank')+text(50,142,'100%')+text(200,176,'room','middle')+text(200,196,r+'%','middle');
 svg+=line(250,220,440,220,'var(--ink)',2.5)+line(250,220,250,70,'var(--ink)',2.5)+`<path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+`<circle cx="${X(r).toFixed(1)}" cy="${Y(m).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(256,58,'mass flow','start')+text(345,262,'pressure in the room')+text(250,240,'0')+text(430,240,'100%');
 return {svg,label:'A tank blows through a narrowing nozzle into a room. A curve shows the mass flow against the pressure in the room. It becomes level at low pressure.',rows:[['Mach number in the throat',num(M)],['Pressure in the throat',num(100*p,0)+'% of the tank'],['Mass flow',num(100*m,0)+'% of the largest']],text:r===100?'Equal pressures: nothing flows.':ch?'Choked: the throat has the speed of sound, and the room no longer matters.':'A lower pressure in the room still brings more flow.'};
}

function pumpCurve(n){
 const s=n/100,Q=Math.sqrt(Math.max(0,(40*s*s-15)/.25)),H=15+.15*Q*Q,P=9.81*Q*H,X=q=>60+q*26,Y=h=>230-h*4.6,cur=(f,qm)=>{const p=[];for(let q=0;q<=qm+1e-9;q+=.25)p.push([X(q),Y(f(q))]);return path(p)};
 let svg=line(60,230,440,230,'var(--ink)',2.5)+line(60,230,60,30,'var(--ink)',2.5)+(n<100?`<path d="${cur(q=>40-.1*q*q,14)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 5"/>`:'')+`<path d="${cur(q=>40*s*s-.1*q*q,Math.min(14,Math.floor(20*s)))}" fill="none" stroke="var(--accent)" stroke-width="4"/><path d="${cur(q=>15+.15*q*q,12)}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
 svg+=line(X(Q).toFixed(1),230,X(Q).toFixed(1),Y(H).toFixed(1),'var(--warm)',2,'stroke-dasharray="4 4"')+`<circle cx="${X(Q).toFixed(1)}" cy="${Y(H).toFixed(1)}" r="8" fill="var(--warm)"/>`+text(70,30,'head','start')+text(250,264,'volume flow')+text(352,58,'pipe','end')+text(442,(Y(40*s*s-.1*Math.min(14,Math.floor(20*s))**2)+(s<.85?-26:18)).toFixed(1),'pump','end')+text(60,250,'0')+text(X(10),250,'10 l/s');
 return {svg,label:'A falling pump curve and a rising pipe curve cross at the operating point. A slower motor moves the pump curve down.',rows:[['Volume flow',num(Q,1)+' l/s'],['Head',num(H,1)+' m'],['Power into the water',num(P/1000)+' kW']],text:n===100?'Full speed: both curves meet at 10 l/s and 30 m.':n===65?'The pump can hardly lift the water by 15 m. Slightly slower, and nothing would flow.':'A slower motor gives less flow and needs much less power.'};
}

function wallLayers(mm){
 const R=[.125,.25,mm/1000/.04,.04],sum=R.reduce((a,b)=>a+b),q=20/sum,w=mm*.65,Y=t=>210-t*7,x0=130,x1=230,x2=x1+w,T1=20-q*R[0],T2=T1-q*R[1],T3=T2-q*R[2];
 let svg=`<rect x="${x0}" y="50" width="100" height="180" fill="var(--warm)" fill-opacity=".3" stroke="var(--ink)" stroke-width="3"/>`+(mm?`<rect x="${x1}" y="50" width="${w}" height="180" fill="var(--muted)" fill-opacity=".3" stroke="var(--ink)" stroke-width="3"/>`:'');
 svg+=`<path d="${path([[20,Y(20)],[90,Y(20)],[x0,Y(T1)],[x1,Y(T2)],[x2,Y(T3)],[x2+30,Y(0)],[445,Y(0)]])}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linejoin="round"/>`;
 svg+=text(24,Y(20)-12,'20 °C','start')+text(444,Y(0)-12,'0 °C','end')+text(180,250,'brick')+(mm>=60?text(x1+w/2,250,'glass wool'):'')+text(60,250,'inside')+text(x2+(445-x2)/2,250,'outside')+text(180,38,'line: temperature');
 return {svg,label:'A brick wall with a layer of glass wool on its outer side. A line shows the temperature. It falls most in the glass wool.',rows:[['Resistance of 1 m²',num(sum)+' m²·K/W'],['Heat loss through 1 m²',num(q,1)+' W'],['Inner surface of the wall',num(T1,1)+' °C']],text:mm===0?'Without glass wool, the inner surface is cold and the loss is large.':mm<=60?'A thin layer already saves most of the heat.':'Each new layer still helps, but it saves less than the one before.'};
}

function wireCoat(t){
 const r1=2,r2=r1+t,k=.1,h=10,q=x=>50/(Math.log(x/r1)/(2*Math.PI*k)+1/(h*2*Math.PI*x/1000)),X=x=>215+x*10.6,Y=v=>220-v*8.6,p=[];for(let i=0;i<=20;i+=.5)p.push([X(i),Y(q(r1+i))]);
 let svg=`<circle cx="100" cy="125" r="${r2*3.6}" fill="var(--muted)" fill-opacity=".35" stroke="var(--ink)" stroke-width="2.5"/><circle cx="100" cy="125" r="${r1*3.6}" fill="var(--warm)" stroke="var(--ink)" stroke-width="2.5"/>`;
 svg+=line(215,220,440,220,'var(--ink)',2.5)+line(215,220,215,40,'var(--ink)',2.5)+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+line(X(8),220,X(8),Y(q(10)).toFixed(1),'var(--muted)',2,'stroke-dasharray="5 4"')+`<circle cx="${X(t)}" cy="${Y(q(r2)).toFixed(1)}" r="8" fill="var(--warm)"/>`+text(225,36,'heat loss per metre','start')+text(325,258,'thickness of the coat')+text(215,240,'0')+text(X(8),240,'8')+text(427,240,'20 mm')+text(100,240,'wire and coat');
 return {svg,label:'A wire with a plastic coat, seen from its end, and a curve of the heat loss. The curve first rises, then falls slowly.',rows:[['Outer radius',r2+' mm'],['Heat loss per metre',num(q(r2),1)+' W'],['Compared with the bare wire',num(100*q(r2)/q(r1),0)+'%']],text:t===0?'The bare wire has little surface for the air.':t<8?'More coat, more loss: the larger surface wins.':t===8?'The critical radius of 10 mm: here the wire loses most heat.':'Now the coat holds back more than the larger surface gives away.'};
}

function finLength(L){
 const m=Math.sqrt(2*50/(50*.001)),x=m*L/1000,e=Math.tanh(x)/x,q=e*50*2*L/1000*60,S=3.6,n=20;let svg=`<rect x="24" y="40" width="36" height="110" fill="var(--warm)" stroke="var(--ink)" stroke-width="3"/>`;
 for(let i=0;i<n;i++){const s=(i+.5)/n;svg+=`<rect x="${(60+s*L*S-L*S/n/2).toFixed(1)}" y="86" width="${(L*S/n+.6).toFixed(1)}" height="18" fill="var(--warm)" fill-opacity="${(Math.cosh(x*(1-s))/Math.cosh(x)).toFixed(3)}"/>`}
 svg+=`<rect x="60" y="86" width="${L*S}" height="18" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
 const p=[];for(let i=0;i<=40;i++)p.push([60+i/40*L*S,240-70*Math.cosh(x*(1-i/40))/Math.cosh(x)]);
 svg+=line(60,240,430,240,'var(--ink)',2.5)+line(60,240,60,162,'var(--ink)',2.5)+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+text(76,172,'temperature above the air','start')+text(42,30,'80 °C')+text(300,60,'air, 20 °C')+text(430,262,'along the fin','end');
 return {svg,label:'A thin steel fin on a hot wall. Its colour and a curve below show that it gets colder towards its tip.',rows:[['mL',num(x)],['Efficiency of the fin',num(100*e,0)+'%'],['Heat of a fin 1 m wide',num(q,0)+' W']],text:x<1?'Short: the whole fin stays warm.':x<2.5?'The tip is clearly colder, but it still helps.':'Too long: the outer part has almost the temperature of the air.'};
}

function coolBall(t){
 const tau=74.88,f=s=>Math.exp(-s/tau),T=25+775*f(t),X=s=>150+s*.95,Y=v=>220-v*.22,p=[];for(let s=0;s<=300;s+=5)p.push([X(s),Y(25+775*f(s))]);
 let svg=`<circle cx="70" cy="120" r="34" fill="var(--muted)" fill-opacity=".3"/><circle cx="70" cy="120" r="34" fill="var(--warm)" fill-opacity="${(f(t)*.95).toFixed(3)}" stroke="var(--ink)" stroke-width="3.5"/>`+text(70,184,num(T,0)+' °C');
 svg+=line(150,220,440,220,'var(--ink)',2.5)+line(150,220,150,36,'var(--ink)',2.5)+line(150,Y(25),440,Y(25),'var(--muted)',2,'stroke-dasharray="5 4"')+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+line(X(t),220,X(t),Y(T).toFixed(1),'var(--warm)',2)+`<circle cx="${X(t)}" cy="${Y(T).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(160,38,'temperature','start')+text(434,Y(25)-24,'air, 25 °C','end')+text(150,242,'0')+text(430,242,'300 s')+text(295,262,'time');
 return {svg,label:'A glowing steel ball and its falling temperature curve. The curve is steep at first and then gets flat.',rows:[['Temperature of the ball',num(T,0)+' °C'],['Left of the difference',num(100*f(t),0)+'%'],['It cools now by',num(775*f(t)/tau,1)+' K per second']],text:t===0?'At the start the difference is largest, so the ball cools fastest.':t===75?'One time constant: 37% of the difference is left.':t===150?'Two time constants: about one seventh is left.':t===225?'Three time constants: 5% is left.':t>225?'Almost as cold as the air. The last degrees take very long.':'The smaller the difference, the slower the ball cools.'};
}

function tubeFlow(x){
 const V=x/10,f=v=>{const re=v*.02/.66e-6;return {re,h:.023*re**.8*4.3**.4*.63/.02,dp:.316/re**.25*500*.5*992*v*v/1000}},q=f(V),X=v=>210+v*76,Yh=h=>225-h/12100*150,Yp=p=>225-p/f(3).dp*150,a=[],b=[];
 for(let v=.4;v<=3.001;v+=.1){const s=f(v);a.push([X(v),Yh(s.h)]);b.push([X(v),Yp(s.dp)])}
 const d=Math.min(26,.63/q.h*1000*70);let svg=`<rect x="20" y="70" width="150" height="90" fill="var(--accent)" fill-opacity=".18"/><rect x="20" y="${(160-d).toFixed(1)}" width="150" height="${d.toFixed(1)}" fill="var(--warm)" fill-opacity=".6"/><rect x="20" y="70" width="150" height="${d.toFixed(1)}" fill="var(--warm)" fill-opacity=".6"/>`+line(20,70,170,70,'var(--ink)',5)+line(20,160,170,160,'var(--ink)',5)+arrow(40,115,40+22+V*30,115,'var(--accent)',5)+text(95,54,'hot wall')+text(95,184,'warm layer, enlarged');
 svg+=line(210,225,445,225,'var(--ink)',2.5)+line(210,225,210,60,'var(--ink)',2.5)+`<path d="${path(a)}" fill="none" stroke="var(--accent)" stroke-width="4"/><path d="${path(b)}" fill="none" stroke="var(--warm)" stroke-width="4" stroke-dasharray="8 5"/><circle cx="${X(V).toFixed(1)}" cy="${Yh(q.h).toFixed(1)}" r="7" fill="var(--accent)"/><circle cx="${X(V).toFixed(1)}" cy="${Yp(q.dp).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(216,48,'line: h','start')+text(445,48,'dashed: pressure loss','end')+text(330,262,'speed of the water')+text(210,245,'0')+text(430,245,'3 m/s');
 return {svg,label:'Water in a hot tube with a thin warm layer at the wall. Two curves show that h rises more slowly with the speed than the pressure loss.',rows:[['Reynolds number',num(q.re/1000,0)+' thousand'],['h',num(q.h/1000,1)+' kW/(m²·K)'],['Pressure loss in 10 m',num(q.dp,1)+' kPa']],text:V<1?'Slow water: a thick warm layer, but hardly any pressure loss.':V<2?'A common choice: a good h for a fair price.':'h still grows, but the pressure loss grows much faster.'};
}

function radiator(T){
 const F=273+(T+20)/2,Ra=9.81/F*(T-20)*.125/17e-6**2*.71,h=.59*Ra**.25*.027/.5,qc=h*(T-20),qr=.9*5.67e-8*((T+273)**4-293**4),k=(T-20)/70;
 let svg=`<rect x="60" y="70" width="22" height="150" fill="var(--warm)" fill-opacity="${(.25+.7*k).toFixed(2)}" stroke="var(--ink)" stroke-width="3.5"/>`+text(71,242,T+' °C')+text(150,242,'room, 20 °C','start');
 for(let i=0;i<3;i++)svg+=arrow(96+i*12,210-i*4,96+i*14,210-i*4-(40+90*Math.sqrt(k)),'var(--accent)',4);for(let i=0;i<3;i++)svg+=`<path d="M50 ${100+i*40}q-6 -8 -12 0t-12 0" fill="none" stroke="var(--warm)" stroke-width="3.5"/>`;
 const bar=(x,v,c,t)=>`<rect x="${x}" y="${(220-v*.31).toFixed(1)}" width="60" height="${(v*.31).toFixed(1)}" fill="${c}" fill-opacity=".75" stroke="var(--ink)" stroke-width="2"/>`+text(x+30,(210-v*.31).toFixed(1),num(v,0)+' W')+text(x+30,262,t);
 svg+=line(250,220,440,220,'var(--ink)',2.5)+bar(265,qc,'var(--accent)','convection')+bar(365,qr,'var(--warm)','radiation');
 return {svg,label:'A flat radiator in a calm room with warm air that rises. Two bars compare the heat by convection and by radiation.',rows:[['h by natural convection',num(h,1)+' W/(m²·K)'],['Convection from 1 m²',num(qc,0)+' W'],['Radiation from 1 m²',num(qr,0)+' W']],text:T<=40?'A small difference: both heat flows are small, and radiation is larger.':T<70?'The warm air rises faster, but h grows only slowly.':'Radiation grows fastest, because of the fourth power.'};
}

function shields(n){
 const E=t=>5.67e-8*t**4,tot=E(800)-E(400),R=n?40.5+39*(n-1):1.5,q=tot/R,x0=70,x1=390,step=(x1-x0)/(n+1),T=[];for(let i=0;i<n;i++)T.push(((E(800)-q*(20.25+39*i))/5.67e-8)**.25);
 let svg=`<rect x="${x0-24}" y="50" width="24" height="150" fill="var(--warm)" stroke="var(--ink)" stroke-width="3"/><rect x="${x1}" y="50" width="24" height="150" fill="var(--accent)" fill-opacity=".45" stroke="var(--ink)" stroke-width="3"/>`+text(x0-12,224,'800 K')+text(x1+12,224,'400 K');
 for(let i=0;i<n;i++)svg+=line(x0+step*(i+1),50,x0+step*(i+1),200,'var(--muted)',5)+text(x0+step*(i+1),i%2?244:224,num(T[i],0)+' K');
 const w=Math.max(2,18*Math.sqrt(q/14513));svg+=arrow(x0+8,125,x0+step-10,125,'var(--warm)',w>6?6:w)+text(230,34,'heat through 1 m²: '+(q>=1000?num(q/1000,1)+' kW':num(q,0)+' W'));
 return {svg,label:'A hot and a cold plate with thin shiny sheets between them. Each sheet has its own temperature.',rows:[['Heat through 1 m²',num(q,0)+' W'],['Compared with no sheet',num(100*q*1.5/tot,1)+'%'],['Hottest sheet',n?num(T[0],0)+' K':'none']],text:n===0?'Without a sheet, the hot plate sends its full radiation to the cold one.':n===1?'One thin sheet holds back 96% of the heat.':'Each new sheet helps, but the first one did most of the work.'};
}

function cooler(A){
 const Ch=4000,Cc=4180,U=400,r=Ch/Cc,ntu=U*A/Ch,e=Math.exp(-ntu*(1-r)),ec=(1-e)/(1-r*e),ep=(1-Math.exp(-ntu*(1+r)))/(1+r),Q=ec*Ch*80,Qp=ep*Ch*80,ho=100-Q/Ch,co=20+Q/Cc,X=s=>70+s*330,Y=t=>220-(t-10)*1.8,H=[],C=[];
 for(let i=0;i<=20;i++){const s=i/20,g=Math.exp(-U*A*s*(1/Ch-1/Cc)),d0=100-co,dt=d0*g,qh=Math.abs(1/Ch-1/Cc)<1e-9?U*A*s*d0:(d0-dt)/(1/Ch-1/Cc);H.push([X(s),Y(100-qh/Ch)]);C.push([X(s),Y(co-qh/Cc)])}
 let svg=line(70,220,400,220,'var(--ink)',2.5)+line(70,220,70,40,'var(--ink)',2.5)+`<path d="${path(H)}" fill="none" stroke="var(--warm)" stroke-width="5"/><path d="${path(C)}" fill="none" stroke="var(--accent)" stroke-width="5"/>`;
 svg+=arrow(200,Y(100-Q/Ch/2)-16,250,Y(100-Q/Ch/2)-16+8*Q/320000,'var(--warm)',3)+arrow(250,Y(20+Q/Cc/2)+18,200,Y(20+Q/Cc/2)+18-6*Q/320000,'var(--accent)',3)+text(64,Y(100)+4,'100','end')+text(64,Y(co)+(Y(co)-Y(100)<16?16:4),num(co,0),'end')+text(406,Y(ho)+(Y(20)-Y(ho)<16?-4:4),num(ho,0)+' °C','start')+text(406,Y(20)+4,'20 °C','start')+text(80,34,'hot oil','start')+text(235,250,'way through the device');
 return {svg,label:'Two temperature lines in a counterflow device. The oil cools from left to right. The water runs from right to left and gets warm.',rows:[['Oil leaves with',num(ho,0)+' °C'],['Water leaves with',num(co,0)+' °C'],['Effectiveness',num(100*ec,0)+'%, parallel flow '+num(100*ep,0)+'%']],text:co>ho?'The water leaves hotter than the oil. Only counterflow can do this.':A<=6?'A small device: both fluids change only a little.':'More area brings the two lines closer together.'};
}

function boilCurve(d){
 const f=t=>t<=30?1000*(t/30)**3:t<=120?1000*(t/30)**-(Math.log(40)/Math.log(4)):25*t/120,q=f(d),X=t=>190+Math.log10(t/5)*140,Y=v=>220-Math.log10(v/3)*62,p=[];for(let t=5;t<=300;t*=1.03)p.push([X(t),Y(f(t))]);
 let svg=line(190,220,444,220,'var(--ink)',2.5)+line(190,220,190,40,'var(--ink)',2.5)+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+line(X(30),220,X(30),Y(1000),'var(--muted)',1.5,'stroke-dasharray="5 4"')+line(X(120),220,X(120),Y(25),'var(--muted)',1.5,'stroke-dasharray="5 4"')+`<circle cx="${X(d).toFixed(1)}" cy="${Y(q).toFixed(1)}" r="8" fill="var(--warm)"/>`+text(200,38,'heat flux','start')+text(X(30),240,'30')+text(X(120),240,'120')+text(190,240,'5 K')+text(316,264,'wall hotter than 100 °C by');
 svg+=`<rect x="20" y="70" width="140" height="120" fill="var(--accent)" fill-opacity=".2"/><rect x="20" y="190" width="140" height="18" fill="var(--warm)" stroke="var(--ink)" stroke-width="2.5"/>`;
 const bub=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`;
 if(d<=30){const n=Math.max(1,Math.round(d/2.5));for(let i=0;i<n;i++)svg+=bub(32+(i*47)%118,178-(i*29)%92,4+(i%3)*2)}else{const w=Math.min(1,(d-30)/90);svg+=`<rect x="20" y="180" width="${(140*w).toFixed(0)}" height="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`;for(let i=0;i<4;i++)svg+=bub(40+i*32,150-(i*31)%60,9);if(w<1)for(let i=0;i<3;i++)svg+=bub(152-i*14*(1-w),180-i*6,5)}
 return {svg,label:'Water over a hot wall and a curve of the heat flux. The curve rises to a peak at 30 kelvin, falls until 120 kelvin and then rises slowly.',rows:[['Kind of boiling',d<30?'bubbles (nucleate)':d===30?'the peak':d<120?'transition':'film boiling'],['Heat flux',num(q,0)+' kW/m²'],['Wall temperature',100+d+' °C']],text:d<30?'Each step of the wall temperature brings much more heat.':d===30?'The critical heat flux. An electric heater would now jump to a very high temperature.':d<120?'Hotter wall, less heat: steam keeps the water away.':'A closed film of steam. The heat flux is far below the peak.'};
}

function wetCloth(rh){
 const c=t=>611.2*Math.exp(17.62*t/(243.12+t))/(461.5*(t+273.15))*1000,ci=rh/100*c(30),g=t=>1172*(30-t)-2430*(c(t)-ci);let lo=0,hi=30;for(let i=0;i<50;i++){const m=(lo+hi)/2;g(m)>0?lo=m:hi=m}
 const T=(lo+hi)/2,ev=20*(30-T)/2430*3600,k=(30-T)/20;
 let svg=`<path d="M60 70H190V200Q170 212 150 200T110 200T60 200Z" fill="var(--accent)" fill-opacity="${(.2+.45*k).toFixed(2)}" stroke="var(--ink)" stroke-width="3.5"/>`+line(40,70,210,70,'var(--ink)',5)+text(125,140,num(T,1)+' °C')+text(125,240,'wet cloth');
 svg+=text(330,40,'air, 30 °C');for(let i=0;i<3;i++){if(rh<100)svg+=arrow(330,100+i*14,330-20-90*k,100+i*14,'var(--warm)',4)+arrow(214,166+i*14,214+20+90*k,166+i*14,'var(--accent)',4)}
 if(rh<100)svg+=text(340,118,'heat','start')+text(340,184,'vapour','start');else svg+=text(330,140,'balance: nothing passes');
 return {svg,label:'A wet cloth in warm air. Arrows show heat that comes in and vapour that leaves. Both shrink when the air gets more humid.',rows:[['Temperature of the cloth',num(T,1)+' °C'],['Colder than the air by',num(30-T,1)+' K'],['Water lost, 1 m² in one hour',num(ev,0)+' g']],text:rh===100?'The air is full of vapour: no evaporation and no cooling.':rh<=30?'Dry air: strong evaporation makes the cloth very cold.':'More humidity: less evaporation, and the cloth gets warmer.'};
}

function wheelWave(d){
 const t=d*Math.PI/180,c=Math.cos(t),s=Math.sin(t),cx=95,cy=130,R=70,x=cx+R*c,y=cy-R*s,X=a=>205+a*.6,p=[],o=((180-d)%360+360)%360;for(let a=0;a<=360;a+=5)p.push([X(a),cy-R*Math.sin(a*Math.PI/180)]);
 let svg=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--ink)" stroke-width="3"/>`+line(10,cy,180,cy,'var(--muted)',1.5)+line(cx,45,cx,215,'var(--muted)',1.5)+line(cx,cy,x,y,'var(--ink)',4)+line(x,y,x,cy,'var(--warm)',5)+line(cx,cy,x,cy,'var(--accent)',5)+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(--warm)"/>`;
 svg+=line(205,cy,430,cy,'var(--ink)',2)+line(205,50,205,210,'var(--ink)',2)+`<path d="${path(p)}" fill="none" stroke="var(--warm)" stroke-width="4"/>`+line(x,y,X(d),y,'var(--muted)',1.5,'stroke-dasharray="4 4"')+`<circle cx="${X(d).toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(--warm)"/>`+text(214,46,'height = sin θ','start')+text(X(180),232,'180°')+text(X(360)-4,232,'360°')+text(cx,238,'radius 1');
 return {svg,label:'A point on a circle of radius 1. Its height is drawn against the angle and gives a sine wave.',rows:[['cos θ (blue)',num(c,3)],['sin θ (red)',num(s,3)],['Same sine at',Math.abs(o-d)<1e-9?'no other angle':num(o,0)+'°']],text:d%90===0?'The point is on an axis: one of the two values is zero.':d<90?'First quarter: both values are positive.':d<180?'Second quarter: the point is on the left, so the cosine is negative.':d<270?'Third quarter: both values are negative.':'Fourth quarter: the point is low, so the sine is negative.'};
}

function damper(b){
 const k=4,D=b*b-16,y=t=>{if(Math.abs(D)<1e-9)return (1+2*t)*Math.exp(-2*t);if(D<0){const a=-b/2,w=Math.sqrt(-D)/2;return Math.exp(a*t)*(Math.cos(w*t)-a/w*Math.sin(w*t))}const q=Math.sqrt(D),r=(-b+q)/2,s=(-b-q)/2;return (s*Math.exp(r*t)-r*Math.exp(s*t))/(s-r)},X=t=>160+t*45,Y=v=>140-v*80,p=[];let low=0;for(let t=0;t<=6.001;t+=.04){p.push([X(t),Y(y(t))]);low=Math.min(low,y(t))}
 const spring=[[60,40]];for(let i=0;i<9;i++)spring.push([i%2?44:76,48+i*8]);spring.push([60,120]);
 let svg=line(30,40,120,40,'var(--ink)',5)+`<path d="${path(spring)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`+line(98,40,98,78,'var(--ink)',3)+`<rect x="88" y="${b?72:74}" width="20" height="26" fill="var(--muted)" fill-opacity="${(b/6*.9).toFixed(2)}" stroke="var(--ink)" stroke-width="3"/>`+line(98,98,98,120,'var(--ink)',3)+`<rect x="40" y="120" width="76" height="40" fill="var(--warm)" fill-opacity=".6" stroke="var(--ink)" stroke-width="3"/>`+text(78,145,'1 kg')+text(78,186,'spring 4 N/m');
 svg+=line(160,140,435,140,'var(--ink)',2)+line(160,50,160,225,'var(--ink)',2)+`<path d="${path(p)}" fill="none" stroke="var(--warm)" stroke-width="4"/>`+text(170,46,'displacement','start')+text(X(6)-6,160,'6 s');
 const root=D<-1e-9?`${num(-b/2,2)} ± ${num(Math.sqrt(-D)/2,2)} i`:D>1e-9?`${num((-b+Math.sqrt(D))/2,2)} and ${num((-b-Math.sqrt(D))/2,2)}`:'−2, twice';
 return {svg,label:'A weight on a spring with a damper, and a curve of its displacement after it is let go.',rows:[['b² − 4mk',num(D,2)],['Roots',root],['Swings past the middle by',num(-low*100,0)+'%']],text:b===0?'No damping: it swings for ever.':D<-1e-9?'Underdamped: it swings and fades.':D>1e-9?'Overdamped: it creeps back, and more damping makes it slower.':'Critical damping: the fastest return without swinging.'};
}

function stringModes(n){
 const L=.65,v=286,lam=2*L/n,f=n*v/2/L,X=s=>40+s*390,y0=130,A=62,top=[],low=[],mid=[];for(let i=0;i<=120;i++){const s=i/120,h=A*Math.sin(n*Math.PI*s);top.push([X(s),y0-h]);low.push([X(s),y0+h]);mid.push([X(s),y0-h*.4])}
 let svg=line(40,60,40,200,'var(--ink)',6)+line(430,60,430,200,'var(--ink)',6)+`<path d="${path(top)}" fill="none" stroke="var(--accent)" stroke-width="4"/><path d="${path(low)}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-dasharray="7 5"/><path d="${path(mid)}" fill="none" stroke="var(--muted)" stroke-width="2"/>`;
 for(let i=0;i<=n;i++)svg+=`<circle cx="${X(i/n).toFixed(1)}" cy="${y0}" r="6" fill="var(--warm)"/>`;
 svg+=text(235,36,n===1?'one half wave':n+' half waves')+text(235,232,'red points: nodes, they never move');
 return {svg,label:'A string between two walls that swings with a whole number of half waves. Red points mark the nodes.',rows:[['Wavelength',num(lam*100,1)+' cm'],['Frequency',num(f,0)+' Hz'],['Nodes, with both ends',String(n+1)]],text:n===1?'The lowest tone: only half a wave fits on the string.':n===2?'Twice the frequency: the same note, one octave higher.':'More half waves: a shorter wave and a higher tone.'};
}

function fourBar(c){
 const g=100,b=80,r=70,ok=c+g<=b+r,ang=(p,q,o)=>Math.acos((p*p+q*q-o*o)/(2*p*q)),S=1.4,ax=135,ay=160,dx=ax+g*S;
 const place=(t)=>{const B=[c*Math.cos(t),c*Math.sin(t)],d=Math.hypot(g-B[0],B[1]),u=Math.atan2(-B[1],g-B[0]),e=Math.acos(Math.max(-1,Math.min(1,(d*d+b*b-r*r)/(2*d*b))));return [B,[B[0]+b*Math.cos(u+e),B[1]+b*Math.sin(u+e)]]};
 const draw=([B,C],o)=>`<g opacity="${o}">`+line(ax,ay,ax+B[0]*S,ay-B[1]*S,'var(--warm)',8)+line(ax+B[0]*S,ay-B[1]*S,ax+C[0]*S,ay-C[1]*S,'var(--ink)',6)+line(ax+C[0]*S,ay-C[1]*S,dx,ay,'var(--accent)',8)+[B,C].map(p=>`<circle cx="${(ax+p[0]*S).toFixed(1)}" cy="${(ay-p[1]*S).toFixed(1)}" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>`).join('')+'</g>';
 let svg=`<circle cx="${ax}" cy="${ay}" r="${c*S}" fill="none" stroke="var(--warm)" stroke-width="2" stroke-dasharray="5 5"/>`,swing,turn='all the way';
 if(ok){const a1=ang(g,r,b+c),a2=ang(g,r,b-c);swing=(a1-a2)*180/Math.PI;svg+=draw(place(ang(g,b+c,r)),.35)+draw(place(ang(g,b-c,r)+Math.PI),.35);turn='all the way'}
 else{const m=ang(g,c,b+r);turn='only '+num(2*m*180/Math.PI,0)+'°';svg+=draw(place(m),.35)}
 svg+=draw(place(1.1),1)+line(ax,ay,dx,ay,'var(--muted)',3)+`<path d="M${ax} ${ay}l-11 18h22ZM${dx} ${ay}l-11 18h22Z" fill="var(--muted)" stroke="var(--ink)" stroke-width="2"/>`+text(dx+18,ay+14,'rocker','start')+text(ax,270,'motor side');
 return {svg,label:'A linkage of four bars. The short bar at the motor turns, and the bar on the right swings. Pale bars show the end positions.',rows:[['Shortest + longest',c+' + 100 = '+(c+100)+' mm'],['The other two','80 + 70 = 150 mm'],['The crank can turn',turn],['The rocker swings by',ok?num(swing,0)+'°':'—']],text:c<50?'Grashof holds: the crank turns fully and the rocker swings.':c===50?'The limit: all bars can fall into one line, and the motion is not certain there.':'Grashof fails: the motor jams before a full turn.'};
}

function pistonCrank(d){
 const r=.05,l=.15,w=100*Math.PI,t=d*Math.PI/180,q=a=>{const s=Math.sin(a),c=Math.cos(a),z=Math.sqrt(l*l-r*r*s*s);return {x:r+l-r*c-z,v:r*w*s*(1+r*c/z),a:r*w*w*(c+r*(c*c-s*s)/z+r**3*s*s*c*c/z**3)}},m=q(t),ax=100,ay=205,S=560,px=ax+r*S*Math.sin(t),py=ay-r*S*Math.cos(t),top=ay-(r+l)*S+m.x*S,X=a=>215+a*.6,p=[];for(let a=0;a<=360;a+=5)p.push([X(a),130-q(a*Math.PI/180).v*4.4]);
 let svg=`<path d="M70 58V150M130 58V150" stroke="var(--ink)" stroke-width="5"/><path d="M70 58H130" stroke="var(--ink)" stroke-width="5"/><circle cx="${ax}" cy="${ay}" r="${r*S}" fill="none" stroke="var(--muted)" stroke-width="2"/>`+`<rect x="74" y="${(top-16).toFixed(1)}" width="52" height="30" fill="var(--accent)" fill-opacity=".55" stroke="var(--ink)" stroke-width="3"/>`+line(ax,top,px,py,'var(--ink)',6)+line(ax,ay,px,py,'var(--warm)',8)+`<circle cx="${ax}" cy="${ay}" r="6" fill="var(--ink)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>`;
 svg+=line(215,130,440,130,'var(--ink)',2)+line(215,45,215,215,'var(--ink)',2)+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/><circle cx="${X(d).toFixed(1)}" cy="${(130-m.v*4.4).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(224,42,'speed of the piston','start')+text(X(180)-6,236,'crank angle 0 to 360°');
 return {svg,label:'A piston in a cylinder, driven by a crank with a rod. A curve shows the speed of the piston over one turn.',rows:[['Way from the top',num(m.x*1000,1)+' mm'],['Speed',num(Math.abs(m.v)<.005?0:m.v,1)+' m/s'],['Acceleration',num(m.a,0)+' m/s²']],text:d===0||d===360?'Top: the piston stands still, but its acceleration is at its largest.':d===180?'Bottom: it stands still again, with half the acceleration of the top.':Math.abs(m.v)>16?'Close to its greatest speed: hardly any acceleration here.':m.v*m.a>0?'The piston gets faster.':'The piston gets slower.'};
}

function planetGear(zs){
 const zr=72,zp=(zr-zs)/2,i=1+zr/zs,cx=230,cy=138,k=1.55,rr=zr*k,rs=zs*k,rp=zp*k,rc=rs+rp;let svg='';
 const teeth=(x,y,r,z,o)=>{let d='';for(let j=0;j<z;j++){const a=(j+o)*2*Math.PI/z;d+=`M${(x+(r-3)*Math.cos(a)).toFixed(1)} ${(y+(r-3)*Math.sin(a)).toFixed(1)}L${(x+(r+3)*Math.cos(a)).toFixed(1)} ${(y+(r+3)*Math.sin(a)).toFixed(1)}`}return `<path d="${d}" stroke="var(--ink)" stroke-width="2.5"/>`};
 svg+=`<circle cx="${cx}" cy="${cy}" r="${rr+9}" fill="var(--muted)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${rr}" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`+teeth(cx,cy,rr,zr,.5);
 for(let j=0;j<3;j++){const a=-Math.PI/2+j*2*Math.PI/3,x=cx+rc*Math.cos(a),y=cy+rc*Math.sin(a);svg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rp.toFixed(1)}" fill="var(--accent)" fill-opacity=".35" stroke="var(--ink)" stroke-width="2"/>`+teeth(x,y,rp,zp,0)}
 for(let j=0;j<3;j++){const a=-Math.PI/2+j*2*Math.PI/3,b=a+2*Math.PI/3;svg+=line(cx+rc*Math.cos(a),cy+rc*Math.sin(a),cx+rc*Math.cos(b),cy+rc*Math.sin(b),'var(--ink)',5)}
 svg+=`<circle cx="${cx}" cy="${cy}" r="${rs.toFixed(1)}" fill="var(--warm)" stroke="var(--ink)" stroke-width="2"/>`+teeth(cx,cy,rs,zs,0)+text(4,30,'ring: fixed','start')+text(4,130,'red: sun','start')+text(4,150,'blue: planets','start')+text(4,170,'triangle:','start')+text(4,186,'carrier','start');
 return {svg,label:'A small sun gear in the middle, three planets around it on a carrier, and a fixed ring with inner teeth.',rows:[['Teeth of a planet',String(zp)],['Ratio, sun to carrier',num(i,2)+' : 1'],['Carrier at 3000 rev/min of the sun',num(3000/i,0)+' rev/min']],text:zs===12?'A tiny sun gives the largest ratio.':zs<30?'A larger sun: the ratio falls.':'With a large sun, the ratio comes close to 3, and the planets get small.'};
}

function camSize(r0){
 const h=20,B=Math.PI/2,lift=d=>{const f=x=>h*(x-Math.sin(2*Math.PI*x)/2/Math.PI);return d<=90?f(d/90):d<=180?h:d<=270?f((270-d)/90):0},al=d=>Math.atan(h/B*(1-Math.cos(4*d*Math.PI/180))/(r0+lift(d)))*180/Math.PI;let top=0,at=0;for(let d=0;d<=90;d+=.1)if(al(d)>top){top=al(d);at=d}
 const cx=105,cy=170,q=[];for(let d=0;d<360;d+=3){const r=r0+lift(d)-8,a=(at-d-90)*Math.PI/180;q.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}
 const ry=cy-r0-lift(at),X=d=>245+d*2.05,Y=a=>215-a*2.6,p=[];for(let d=0;d<=90;d+=2)p.push([X(d),Y(al(d))]);
 let svg=`<path d="${path(q)}Z" fill="var(--accent)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="var(--ink)"/>`+line(cx,ry,cx,ry-50,'var(--ink)',7)+`<circle cx="${cx}" cy="${ry.toFixed(1)}" r="8" fill="var(--warm)" stroke="var(--ink)" stroke-width="3"/>`+text(cx+16,ry-28,'follower','start');
 svg+=line(245,215,440,215,'var(--ink)',2.5)+line(245,215,245,45,'var(--ink)',2.5)+line(245,Y(30),440,Y(30),'var(--muted)',2,'stroke-dasharray="6 5"')+`<path d="${path(p)}" fill="none" stroke="var(--warm)" stroke-width="4"/><circle cx="${X(at).toFixed(1)}" cy="${Y(top).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(250,36,'pressure angle','start')+text(436,Y(30)-8,'30°','end')+text(342,240,'rise: 0 to 90°');
 return {svg,label:'A cam with a roller follower, and a curve of the pressure angle during the rise with a limit at 30 degrees.',rows:[['Lift','20 mm in 90°'],['Largest pressure angle',num(top,1)+'°'],['It comes at a cam angle of',num(at,0)+'°']],text:top>45?'Far too small: the cam pushes more to the side than up.':top>30?'Too small: the follower can jam in its guide.':'The angle stays below 30°. The price is a larger cam.'};
}

function balanceDisc(d){
 const t=d*Math.PI/180,W=20*Math.SQRT2,x=20+W*Math.cos(t),y=20+W*Math.sin(t),s=Math.hypot(x,y),f=s<1e-6?0:s,F=f/1000*.1*(1000*Math.PI/30)**2,cx=150,cy=138,R=92;
 const at=(m,a,c)=>`<circle cx="${(cx+R*Math.cos(a)).toFixed(1)}" cy="${(cy-R*Math.sin(a)).toFixed(1)}" r="${(5+m*.32).toFixed(1)}" fill="${c}" stroke="var(--ink)" stroke-width="3"/>`;
 let svg=`<circle cx="${cx}" cy="${cy}" r="112" fill="var(--accent)" fill-opacity=".18" stroke="var(--ink)" stroke-width="4"/>`+at(20,0,'var(--muted)')+at(20,Math.PI/2,'var(--muted)')+at(W,t,'var(--accent)');
 if(f>.5)svg+=arrow(cx,cy,cx+x/s*(14+f*1.5),cy-y/s*(14+f*1.5),'var(--warm)',6);svg+=`<circle cx="${cx}" cy="${cy}" r="7" fill="var(--ink)"/>`+text(290,70,'grey: 20 g too much','start')+text(290,96,'blue: your 28 g','start')+text(290,122,'red: what remains','start');
 return {svg,label:'A disc with two heavy spots, one on the right and one at the top. A third weight can be moved around the rim. An arrow shows the remaining unbalance.',rows:[['Remaining m·r',num(f*100,0)+' g·mm'],['Force at 1000 rev/min',num(F,1)+' N'],['At 3000 rev/min',num(F*9,0)+' N']],text:f===0?'Balanced: all three arrows cancel.':f<16?'Close. The rest is small, but it grows with the square of the speed.':f>45?'Worse than before: your weight helps the heavy spots.':'Still out of balance. Move the weight opposite the arrow.'};
}

function isolator(v){
 const r=v/10,z=.1,N=q=>(1-q*q)**2+(2*z*q)**2,Tr=q=>Math.sqrt((1+(2*z*q)**2)/N(q)),Mg=q=>1/Math.sqrt(N(q)),X=q=>190+q*62,Y=t=>215-Math.min(t,5.3)*30,p=[];for(let q=0;q<=4.001;q+=.04)p.push([X(q),Y(Tr(q))]);const T=Tr(r);
 let svg=line(190,215,442,215,'var(--ink)',2.5)+line(190,215,190,45,'var(--ink)',2.5)+line(190,Y(1),442,Y(1),'var(--muted)',2,'stroke-dasharray="6 5"')+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/><circle cx="${X(r).toFixed(1)}" cy="${Y(T).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(198,40,'force on the floor','start')+text(438,Y(1)-8,'as without springs','end')+text(X(1),234,'1')+text(X(2),234,'2')+text(X(3),234,'3')+text(316,260,'speed / natural frequency');
 svg+=`<rect x="40" y="70" width="100" height="60" fill="var(--muted)" fill-opacity=".4" stroke="var(--ink)" stroke-width="4"/><circle cx="90" cy="100" r="18" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="98" cy="92" r="5" fill="var(--warm)"/>`;for(const x of [58,122]){const s=[];for(let j=0;j<=8;j++)s.push([x+(j===0||j===8?0:j%2?8:-8),130+j*6.5]);svg+=`<path d="${path(s)}" fill="none" stroke="var(--accent)" stroke-width="4"/>`}svg+=line(20,184,160,184,'var(--ink)',5)+arrow(90,190,90,196+Math.min(T,5)*11,'var(--warm)',6);
 return {svg,label:'A machine on springs and a curve of the force on the floor. The curve has a high peak at the natural frequency and falls below one at higher speed.',rows:[['Force on the floor',num(T,2)+' × the shaking force'],['Magnification',num(Mg(r),2)],['Damping ratio','0.1']],text:r<.5?'Slow: the springs pass on the whole force.':r<.8?'The springs already make it worse.':r<1.3?'Near resonance the springs make it much worse.':r<1.4?'Still worse than without springs.':r<1.5?'The limit at √2: the springs neither help nor harm.':'Now the springs isolate. Softer springs move you further to the right.'};
}

function goodmanLine(m){
 const a=80,Se=200,Su=600,Sy=400,f=1/(a/Se+m/Su),y=Sy/(a+m),X=s=>50+s*.6,Y=s=>225-s*.45;
 let svg=line(50,225,430,225,'var(--ink)',2.5)+line(50,225,50,30,'var(--ink)',2.5)+line(X(0),Y(Sy),X(Sy),Y(0),'var(--muted)',2.5,'stroke-dasharray="6 5"')+line(X(0),Y(Se),X(Su),Y(0),'var(--accent)',4)+line(50,225,X(m),Y(a),'var(--ink)',1.5)+`<circle cx="${X(m).toFixed(1)}" cy="${Y(a)}" r="8" fill="var(--warm)"/>`;
 svg+=text(110,38,'dashed: yielding on the first cycle','start')+text(110,58,'blue: Goodman line','start')+text(110,78,'red: your part','start')+text(430,248,'mean stress','end')+text(44,24,'amplitude','start');
 return {svg,label:'A diagram with the mean stress to the right and the amplitude upwards. A straight Goodman line, a dashed line for yielding and a point for the part.',rows:[['Amplitude','80 MPa'],['Safety against fatigue',num(f,2)],['Safety against yielding',num(y,2)]],text:f<1?'Outside both lines: this part fails.':m>320?'It yields on the first cycle.':m===320?'Just at the limit of yielding.':m===240?'Here, both factors are equal.':m>240?'Now yielding decides.':m===0?'No mean stress: only the amplitude counts.':'Fatigue decides here. More mean stress leaves less safety.'};
}

function shaftSize(d){
 const Te=500,tau=16*Te/(Math.PI*(d/1000)**3)/1e6,J=Math.PI*(d/1000)**4/32,tw=400/(80e9*J)*180/Math.PI,mass=7850*Math.PI*(d/1000)**2/4,r=d*.75,lim=40;
 const h=Math.min(tau,190),X=290,Y=t=>215-t*.85,cx=120,cy=130;
 let svg=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--accent)" fill-opacity=".35" stroke="var(--ink)" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="4" fill="var(--ink)"/>`+line(cx-r,cy+r+16,cx+r,cy+r+16,'var(--ink)',2)+line(cx-r,cy+r+10,cx-r,cy+r+22,'var(--ink)',2)+line(cx+r,cy+r+10,cx+r,cy+r+22,'var(--ink)',2)+text(cx,cy+r+40,d+' mm');
 svg+=line(X-20,215,X+130,215,'var(--ink)',2.5)+`<rect x="${X+15}" y="${Y(h).toFixed(1)}" width="55" height="${(215-Y(h)).toFixed(1)}" fill="${tau>lim?'var(--warm)':'var(--accent)'}" stroke="var(--ink)" stroke-width="3"/>`+line(X-20,Y(lim),X+130,Y(lim),'var(--ink)',2,'stroke-dasharray="6 5"')+text(X+128,Y(lim)-8,'allowed','end')+text(X+42,238,'shear stress');
 return {svg,label:'The round section of a shaft and a bar for its largest shear stress next to a limit of 40 megapascals.',rows:[['Shear stress',num(tau,1)+' MPa'],['Twist per metre',num(tw,2)+'°'],['Mass per metre',num(mass,1)+' kg']],text:tau>2*lim?'Far too thin.':tau>lim?'Still too thin: more than 40 MPa.':d===40?'Just thick enough.':'Safe. It is also much stiffer, but heavier.'};
}

function bearingLife(P){
 const C=30,L=(C/P)**3,hours=L*1e6/(1500*60),X=p=>215+(p-2)*16,Y=l=>215-Math.log10(l)*48,p=[];for(let q=2;q<=15;q+=.25)p.push([X(q),Y((C/q)**3)]);
 let svg=`<circle cx="100" cy="145" r="72" fill="var(--muted)" fill-opacity=".35" stroke="var(--ink)" stroke-width="4"/><circle cx="100" cy="145" r="56" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><circle cx="100" cy="145" r="34" fill="var(--muted)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/><circle cx="100" cy="145" r="22" fill="var(--accent)" fill-opacity=".45" stroke="var(--ink)" stroke-width="3"/>`;
 for(let j=0;j<9;j++){const a=Math.PI/2+j*2*Math.PI/9;svg+=`<circle cx="${(100+45*Math.cos(a)).toFixed(1)}" cy="${(145+45*Math.sin(a)).toFixed(1)}" r="10" fill="${j===0?'var(--warm)':'var(--paper)'}" stroke="var(--ink)" stroke-width="2.5"/>`}
 svg+=arrow(100,62-P*3,100,120,'var(--warm)',6)+text(116,40,'load','start');
 svg+=line(205,215,440,215,'var(--ink)',2.5)+line(205,215,205,45,'var(--ink)',2.5)+`<path d="${path(p)}" fill="none" stroke="var(--accent)" stroke-width="4"/><circle cx="${X(P).toFixed(1)}" cy="${Y(L).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(214,38,'life (log scale)','start')+text(436,238,'load 2 to 15 kN','end');
 return {svg,label:'A ball bearing with a load on its shaft, and a curve of its life that falls steeply with the load.',rows:[['C/P',num(C/P,2)],['Life L₁₀',num(L,0)+' million turns'],['At 1500 rev/min',num(hours,0)+' h']],text:P===2?'A light load: this lasts for years.':hours>8760?'More than a year, day and night.':hours>1000?'Less than a year, day and night. Double the load and only one eighth is left.':'Only for machines that rarely run. Take a larger bearing.'};
}

function boltJoint(P){
 const Fi=30,C=.2,sep=Fi/(1-C),open=P>sep,b=open?P:Fi+C*P,m=open?0:Fi-(1-C)*P,X=p=>215+p*3.6,Y=f=>215-f*2.8,gap=open?10:0;
 let svg=`<rect x="25" y="${100-gap}" width="150" height="38" fill="var(--accent)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/><rect x="25" y="138" width="150" height="38" fill="var(--accent)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/><rect x="90" y="${84-gap}" width="20" height="${108+gap}" fill="var(--warm)" stroke="var(--ink)" stroke-width="3"/><rect x="74" y="${82-gap}" width="52" height="18" fill="var(--warm)" stroke="var(--ink)" stroke-width="3"/><rect x="74" y="176" width="52" height="18" fill="var(--warm)" stroke="var(--ink)" stroke-width="3"/>`;
 if(P>0)svg+=arrow(45,96-gap,45,84-gap-P*.6,'var(--ink)',5)+arrow(155,180,155,192+P*.6,'var(--ink)',5);
 svg+=line(215,215,440,215,'var(--ink)',2.5)+line(215,215,215,40,'var(--ink)',2.5)+line(X(0),Y(Fi),X(sep),Y(sep),'var(--warm)',4)+line(X(sep),Y(sep),X(60),Y(60),'var(--warm)',4)+line(X(0),Y(Fi),X(sep),Y(0),'var(--accent)',4)+`<circle cx="${X(P).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="7" fill="var(--warm)" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(P).toFixed(1)}" cy="${Y(m).toFixed(1)}" r="7" fill="var(--accent)" stroke="var(--ink)" stroke-width="2"/>`+text(224,46,'red: bolt','start')+text(224,66,'blue: between the parts','start')+text(436,238,'outer force 0 to 60 kN','end');
 return {svg,label:'Two plates held by a bolt while an outer force pulls them apart. A diagram shows the force in the bolt and the force between the plates.',rows:[['Force in the bolt',num(b,1)+' kN'],['Force between the parts',num(m,1)+' kN'],['The joint opens at',num(sep,1)+' kN']],text:P===0?'Only the preload acts.':open?'The joint is open. Now the bolt carries the whole force.':P>=30?'Close to the limit: the parts hardly press on each other.':'The bolt feels only a fifth of the outer force.'};
}

function partCost(N){
 const P=[['3D printing',0,40],['machining',600,15],['die',12000,3]],c=P.map(([,F,V])=>F/N+V),best=Math.min(...c),top=60,Y=v=>205-Math.min(v,top)*2.5;let svg=line(50,205,430,205,'var(--ink)',2.5);
 P.forEach(([name],i)=>{const x=85+i*120,win=Math.abs(c[i]-best)<.01,over=c[i]>top;svg+=`<rect x="${x}" y="${Y(c[i]).toFixed(1)}" width="70" height="${(205-Y(c[i])).toFixed(1)}" fill="${win?'var(--accent)':'var(--muted)'}" fill-opacity="${win?.8:.4}" stroke="var(--ink)" stroke-width="3"/>`+text(x+35,228,name)+text(x+35,Y(c[i])-9,num(c[i],c[i]<100?2:0)+' €')+(over?line(x-6,82,x+76,70,'var(--paper)',7):'')});
 const tie=c.filter(v=>Math.abs(v-best)<.01).length>1;
 return {svg,label:'Three bars show the cost per part for 3D printing, machining and a die.',rows:P.map(([name],i)=>[name[0].toUpperCase()+name.slice(1),num(c[i],2)+' € per part']),text:tie?'Machining and the die cost the same here.':best===c[0]?'Printing is the cheapest: nothing to pay before the first part.':best===c[1]?'Machining is the cheapest: its small start is shared by many.':'The die is the cheapest: so many parts share its price.'};
}

function feedCasting(d){
 const C=2.35,Mc=1600/1120,Mr=d/60,tc=C*Mc*Mc,tr=C*Mr*Mr,k=.9,ok=tr>tc,close=ok&&d<100,base=210,w=200*k,h=40*k,x=40,r=d*k,cx=x+w+40+r/2;
 let svg=`<rect x="14" y="40" width="432" height="${base+16-40}" fill="var(--muted)" fill-opacity=".22" stroke="var(--ink)" stroke-width="2"/><rect x="${x}" y="${base-h}" width="${w}" height="${h}" fill="var(--accent)" fill-opacity=".6" stroke="var(--ink)" stroke-width="3"/><rect x="${x+w}" y="${base-h*.75}" width="40" height="${h*.6}" fill="var(--accent)" fill-opacity=".6" stroke="var(--ink)" stroke-width="3"/><rect x="${cx-r/2}" y="${(base-r).toFixed(1)}" width="${r}" height="${r}" fill="var(--warm)" fill-opacity=".55" stroke="var(--ink)" stroke-width="3"/>`;
 svg+=ok?`<path d="M${cx-r*.3} ${(base-r).toFixed(1)}Q${cx} ${(base-r*.35).toFixed(1)} ${cx+r*.3} ${(base-r).toFixed(1)}Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`:`<path d="M${x+w*.36} ${base-h*.5}q8 -10 18 -4q10 -8 20 0q12 -6 16 5q-10 9 -20 4q-12 8 -20 0q-10 4 -14 -5Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`;
 svg+=text(x+w/2,base-h-12,'casting')+text(Math.min(cx,400),base-r-10,'riser');
 return {svg,label:'A plate in sand beside a cylinder as a riser. A hole appears in the part that freezes last.',rows:[['V/A of the plate',num(Mc,2)+' cm'],['V/A of the riser',num(Mr,2)+' cm'],['Plate is solid after',num(tc,1)+' min'],['Riser is solid after',num(tr,1)+' min']],text:!ok?'The riser freezes first. The hole is in the plate.':close?'The riser freezes just a bit later. This is risky.':d>130?'It works, but you melt much metal only to cut it off.':'The riser freezes last. The hole is in the riser.'};
}

function rollGap(dh){
 const R=500,mu=.1,h0=20,h1=h0-dh,L=Math.sqrt(R*dh),F=200*1000*L/1e6,slip=dh>mu*mu*R,k=3.4,cx=235,cy=130,r=78,a=h0*k/2,b=h1*k/2,l=Math.min(70,L*.95);
 let svg=`<circle cx="${cx}" cy="${(cy-b-r).toFixed(1)}" r="${r}" fill="var(--muted)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/><circle cx="${cx}" cy="${(cy+b+r).toFixed(1)}" r="${r}" fill="var(--muted)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/>`;
 svg+=slip?`<rect x="40" y="${cy-a}" width="${cx-l-46}" height="${2*a}" fill="var(--warm)" fill-opacity=".6" stroke="var(--ink)" stroke-width="3"/>`:`<path d="M40 ${cy-a}H${(cx-l).toFixed(1)}Q${(cx-l*.4).toFixed(1)} ${(cy-b).toFixed(1)} ${cx} ${(cy-b).toFixed(1)}H430V${(cy+b).toFixed(1)}H${cx}Q${(cx-l*.4).toFixed(1)} ${(cy+b).toFixed(1)} ${(cx-l).toFixed(1)} ${cy+a}H40Z" fill="var(--accent)" fill-opacity=".6" stroke="var(--ink)" stroke-width="3"/>`+arrow(360,cy,415,cy,'var(--ink)',4);
 svg+=arrow(56,cy,108,cy,'var(--ink)',4)+text(76,cy-a-12,'20 mm')+(slip?'':text(400,cy-b-12,h1+' mm'));
 return {svg,label:slip?'Two rolls slip in front of a plate that does not enter the gap.':'Two rolls press a plate to a smaller thickness.',rows:[['Length of contact',num(L,1)+' mm'],['Force of the rolls',slip?'none':num(F,1)+' MN'],['Exit speed at 1 m/s entry',slip?'none':num(h0/h1,2)+' m/s']],text:slip?'The rolls slip. Friction cannot pull the plate in.':dh===5?'This is the limit: μ²R = 5 mm.':'The plate is pulled in. It gets thinner, longer and faster.'};
}

function cutSpeed(v){
 const time=v=>240/(.2*v/(Math.PI*.06)),life=v=>(300/v)**4,cost=v=>time(v)+1+8*time(v)/life(v),X=q=>55+(q-60)*1.55,Y=c=>215-Math.min(c,10)*17,all=[],m=[],w=[];
 for(let q=60;q<=300;q+=4){all.push([X(q),Y(cost(q))]);m.push([X(q),Y(time(q)+1)]);w.push([X(q),Y(8*time(q)/life(q))])}
 const svg=line(55,215,440,215,'var(--ink)',2.5)+line(55,215,55,30,'var(--ink)',2.5)+`<path d="${path(m)}" fill="none" stroke="var(--muted)" stroke-width="3" stroke-dasharray="7 5"/><path d="${path(w)}" fill="none" stroke="var(--warm)" stroke-width="3" stroke-dasharray="3 5"/><path d="${path(all)}" fill="none" stroke="var(--accent)" stroke-width="5"/><circle cx="${X(v)}" cy="${Y(cost(v)).toFixed(1)}" r="8" fill="var(--ink)"/>`+text(150,40,'blue: cost per part','start')+text(150,60,'grey: machine time','start')+text(150,80,'red: tools','start')+text(438,238,'speed 60 to 300 m/min','end')+text(48,24,'€','start');
 return {svg,label:'A curve of the cost per part against the cutting speed, with a lowest point between slow and fast.',rows:[['Cutting time per part',num(time(v),2)+' min'],['Life of the tool',num(life(v),1)+' min'],['Cost per part',num(cost(v),2)+' €']],text:v<110?'The tool lives long, but the machine is busy for long, too.':v<=160?'Close to the cheapest speed.':v<=200?'Faster, but the tools begin to cost.':'You change tools all the time. Each part gets dearer.'};
}

function weldSpeed(v){
 const H=4000/v,A=200/v,k=9,r=Math.sqrt(2*A/Math.PI),z=Math.sqrt(2*3.2*A/Math.PI),thin=r>10,cx=230,top=84,T=10*k,clip=q=>{const R=q*k;if(q<=10)return `M${(cx-R).toFixed(1)} ${top}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 0 ${(cx+R).toFixed(1)} ${top}Z`;const w=Math.sqrt(R*R-T*T);return `M${(cx-R).toFixed(1)} ${top}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 0 ${(cx-w).toFixed(1)} ${top+T}H${(cx+w).toFixed(1)}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 0 ${(cx+R).toFixed(1)} ${top}Z`};
 let svg=`<rect x="40" y="${top}" width="380" height="${T}" fill="var(--accent)" fill-opacity=".2" stroke="var(--ink)" stroke-width="3"/><path d="${clip(z)}" fill="var(--warm)" fill-opacity=".25" stroke="var(--warm)" stroke-width="2" stroke-dasharray="6 5"/><path d="${clip(r)}" fill="var(--warm)" fill-opacity=".85" stroke="var(--ink)" stroke-width="2.5"/>`;
 svg+=text(cx,top-14,'melted: dark red, changed by heat: light red')+text(54,top+T+28,'plate, 10 mm thick','start');
 return {svg,label:'The cut through a welded plate with the melted seam and the heat-affected zone around it.',rows:[['Heat per mm',num(H,0)+' J'],['Melted area',num(A,1)+' mm²'],['Depth of the seam',num(Math.min(10,r),1)+' mm']],text:thin?'Too slow. The arc melts through the plate, and the seam falls out.':v<=3?'Deep, but the wide strip beside the seam gets very hot. The plate will bend.':v<=9?'A deep seam and a narrow strip of changed metal.':'Fast and cold. The seam is shallow, and the metal beside it cools so quickly that it can get hard.'};
}

function printLayers(t){
 const h=60,N=h/t,H=150,base=205,cx=170,R=125,m=Math.max(5,Math.round(H/(t*100))),half=y=>R*Math.sqrt(Math.max(0,1-(y/H)**2)),hours=N*40/3600;
 let svg=`<rect x="25" y="${base}" width="290" height="10" fill="var(--muted)" stroke="var(--ink)" stroke-width="2"/>`;
 for(let i=0;i<m;i++){const w=half(i*H/m);svg+=`<rect x="${(cx-w).toFixed(1)}" y="${(base-(i+1)*H/m).toFixed(1)}" width="${(2*w).toFixed(1)}" height="${(H/m).toFixed(1)}" fill="var(--accent)" fill-opacity=".4" stroke="var(--ink)" stroke-width="1.5"/>`}
 svg+=`<path d="M${cx-R} ${base}A${R} ${H} 0 0 1 ${cx+R} ${base}" fill="none" stroke="var(--warm)" stroke-width="3" stroke-dasharray="7 5"/>`+text(330,80,'red: wanted shape','start','style="font-size:13px"')+text(330,102,'steps drawn larger','start','style="font-size:13px"');
 return {svg,label:'A dome is built from flat layers. The steps get smaller with thinner layers.',rows:[['Number of layers',num(N,0)],['Time with 40 s per layer',num(hours,1)+' h'],['Height of the steps',num(t,2)+' mm']],text:t<=.1?'Smooth, but it takes most of a day or more.':t<=.25?'A usual choice: visible lines, but only a few hours.':'Quick and rough. Good for a first look.'};
}

function sineAngle(h){
 const L=200,g=Math.asin(h/L),deg=g*180/Math.PI,err=.005/(L*Math.cos(g))*180/Math.PI*3600,k=1.25,A=[70,205],B=[70+L*k*Math.cos(g),205-L*k*Math.sin(g)],q=(p,d,e)=>[(p[0]-Math.sin(g)*d+Math.cos(g)*e).toFixed(1),(p[1]-Math.cos(g)*d-Math.sin(g)*e).toFixed(1)].join(' ');
 let svg=line(20,217,440,217,'var(--ink)',4)+`<rect x="${(B[0]-18).toFixed(1)}" y="${(B[1]+12).toFixed(1)}" width="36" height="${(205-B[1]).toFixed(1)}" fill="var(--warm)" fill-opacity=".45" stroke="var(--ink)" stroke-width="2.5"/><path d="M${q(A,8,-20)}L${q(B,8,20)}L${q(B,30,20)}L${q(A,30,-20)}Z" fill="var(--accent)" fill-opacity=".35" stroke="var(--ink)" stroke-width="3"/>`;
 for(const p of [A,B])svg+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="12" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>`;
 return {svg:svg+text(24,30,'L = 200 mm','start')+(h>=20?text((B[0]+26).toFixed(1),(217-h*k/2).toFixed(1),h+' mm','start'):''),label:'A bar with two rollers. One end stands on a stack of blocks.',rows:[['sin θ',num(h/L,3)],['Angle θ',num(deg,2)+'°'],['Error of θ if the stack is 5 µm wrong',num(err,1)+' arc seconds']],text:h===0?'The bar lies flat.':deg<=45?'A small error of the stack is a small error of the angle.':'At steep angles, the same error of the stack turns the bar further. So avoid angles above 45°.'};
}

function orderCost(Q){
 const D=1200,S=50,H=3,o=D*S/Q,s=Q*H/2,all=o+s,X=q=>55+(q-40)*.68,Y=c=>215-Math.min(c,1500)*.118,a=[],b=[],c=[];
 for(let q=40;q<=600;q+=8){a.push([X(q),Y(D*S/q)]);b.push([X(q),Y(q*H/2)]);c.push([X(q),Y(D*S/q+q*H/2)])}
 const svg=line(55,215,445,215,'var(--ink)',2.5)+line(55,215,55,28,'var(--ink)',2.5)+`<path d="${path(a)}" fill="none" stroke="var(--warm)" stroke-width="3" stroke-dasharray="3 5"/><path d="${path(b)}" fill="none" stroke="var(--muted)" stroke-width="3" stroke-dasharray="7 5"/><path d="${path(c)}" fill="none" stroke="var(--accent)" stroke-width="5"/><circle cx="${X(Q).toFixed(1)}" cy="${Y(all).toFixed(1)}" r="8" fill="var(--ink)"/>`+text(190,40,'blue: both together','start')+text(190,60,'red: ordering','start')+text(190,80,'grey: storing','start')+text(443,238,'parts per order, up to 600','end')+text(20,30,'€','start');
 return {svg,label:'Curves of the yearly cost against the order size. The sum has a flat lowest point.',rows:[['Orders per year',num(D/Q,1)],['Ordering',num(o,0)+' € per year'],['Storing',num(s,0)+' € per year'],['Together',num(all,0)+' € per year']],text:Q<130?'You order all the time. The paper work costs more than the store.':Q<=300?Q===200?'The best size: both costs are equal.':'Near the best size. The curve is flat here, so an exact number does not matter.':'The store is full. Money and space cost more than the orders.'};
}

function futureMoney(i){
 const F=[-10000,3500,3500,3500,3500],q=1+i/100,pv=F.map((v,n)=>v/q**n),sum=pv.reduce((s,v)=>s+v,0),X=n=>70+n*82,k=.0085,y=118;let svg=line(40,y,440,y,'var(--ink)',3);
 F.forEach((v,n)=>{const a=v*k,b=pv[n]*k,r=(h,o)=>`<rect x="${X(n)-20}" y="${(h>0?y-h:y).toFixed(1)}" width="40" height="${Math.abs(h).toFixed(1)}" ${o}/>`;svg+=(n?r(a,'fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 4"'):'')+r(b,`fill="${v<0?'var(--warm)':'var(--accent)'}" fill-opacity=".6" stroke="var(--ink)" stroke-width="2.5"`)+text(X(n),n?y-a-10:y+85+20,num(pv[n],0))+text(X(n),n?y+22:y-12,n?'year '+n:'today')});
 return {svg,label:'Bars show the price of a machine and its savings in four years, all in the value of today.',rows:[['Savings, value today',num(sum+10000,0)+' €'],['Minus the price',num(sum,0)+' €']],text:i===0?'Without interest, you just add: 14 000 € for 10 000 €.':sum>150?'The machine earns more than the bank would pay.':sum>-150?'Close to zero: the machine earns about as much as the bank. This interest is its internal rate of return.':'With this interest, the bank is better than the machine.'};
}

function crossLines(m){
 // x + y = 4 and y = m·x + 1. As a table: (1, 1 | 4) and (−m, 1 | 1).
 const X=x=>230+x*30,Y=y=>150-y*24,d=1+m,one=Math.abs(d)>1e-9,x=3/d,y=4-x,clip=f=>{const p=[];for(let t=-5.8;t<=5.81;t+=.1){const v=f(t);if(v>-3.2&&v<5.6)p.push([X(t),Y(v)])}return path(p)};
 let svg='';for(let i=-5;i<=5;i++)svg+=line(X(i),18,X(i),226);for(let i=-3;i<=5;i++)svg+=line(50,Y(i),410,Y(i));
 svg+=line(50,Y(0),410,Y(0),'var(--ink)',2)+line(X(0),18,X(0),226,'var(--ink)',2)+`<path d="${clip(t=>4-t)}" fill="none" stroke="var(--accent)" stroke-width="5"/><path d="${clip(t=>m*t+1)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`;
 if(one&&Math.abs(x)<5.8&&y>-3.2&&y<5.6)svg+=`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="9" fill="var(--ink)"/>`;
 return {svg,label:'Two lines in a grid. A dot marks the point where they cross.',rows:[['Determinant',num(d,2)],['x',one?num(x,2):'none'],['y',one?num(y,2):'none']],text:!one?'Both lines have the same slope. They never meet: no solution.':Math.abs(d)<.45?'The lines are nearly parallel. The crossing point lies far away, and a small change moves it a lot.':'The lines cross once. The system has exactly one solution.'};
}

function pushGrid(k){
 const X=(x,y)=>[(200+(x+k*y)*48).toFixed(1),(170-y*48).toFixed(1)],l=(a,b,c,w)=>line(...X(...a),...X(...b),c,w);let svg='';
 for(let i=-1;i<=3;i++)svg+=l([-3,i],[4,i],'var(--muted)',1.5);for(let i=-3;i<=4;i++)svg+=l([i,-1],[i,3],'var(--muted)',1.5);
 svg+=`<path d="M${X(0,0).join(' ')}L${X(1,0).join(' ')}L${X(1,1).join(' ')}L${X(0,1).join(' ')}Z" fill="var(--accent)" fill-opacity=".4" stroke="var(--ink)" stroke-width="2.5"/>`+l([0,0],[1,0],'var(--warm)',6)+l([0,0],[0,1],'var(--accent)',6)+`<circle cx="${X(0,0)[0]}" cy="${X(0,0)[1]}" r="6" fill="var(--ink)"/>`;
 return {svg,label:'A grid that is pushed sideways. One square is coloured.',rows:[['Column 1','(1, 0)'],['Column 2','('+num(k,2)+', 1)'],['Point (2, 1) goes to','('+num(2+k,2)+', 1)'],['Area of the square',num(1,0)]],text:k===0?'Nothing moves. This is the identity matrix.':'The grid leans. Straight lines stay straight, the origin stays, and the area of the square stays 1.'};
}

function turnArrow(deg){
 const r=deg*Math.PI/180,x=Math.cos(r),y=Math.sin(r),u=3*x+y,v=x+3*y,size=Math.hypot(u,v),between=Math.atan2(x*v-y*u,x*u+y*v)*180/Math.PI,k=26,cx=230,cy=122,P=(a,b)=>[cx+a*k,cy-b*k],on=Math.abs(between)<.01,arrow=(a,b,c)=>{const [p,q]=P(a,b),t=Math.atan2(q-cy,p-cx);return line(cx,cy,(p-8*Math.cos(t)).toFixed(1),(q-8*Math.sin(t)).toFixed(1),c,5)+`<path d="M${p.toFixed(1)} ${q.toFixed(1)}L${(p-15*Math.cos(t-.45)).toFixed(1)} ${(q-15*Math.sin(t-.45)).toFixed(1)}L${(p-15*Math.cos(t+.45)).toFixed(1)} ${(q-15*Math.sin(t+.45)).toFixed(1)}Z" fill="${c}"/>`};
 let svg=line(60,cy,400,cy,'var(--muted)',1.5)+line(cx,14,cx,230,'var(--muted)',1.5)+`<circle cx="${cx}" cy="${cy}" r="${k}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4"/>`+arrow(u,v,'var(--warm)')+arrow(x,y,'var(--accent)');
 svg+=text(24,30,'blue: x','start')+text(24,52,'red: A·x','start');
 return {svg,label:'A short arrow x and its longer image A·x.',rows:[['Angle of x',num(deg,0)+'°'],['Length of A·x',num(size,2)],['Angle between both',num(Math.abs(between),1)+'°']],text:on?`Both arrows lie on one line. This is an eigenvector, and its eigenvalue is ${num(size,0)}.`:'A·x points in another direction than x. Turn on.'};
}

function alarms(bad){
 const s=170,x=60,y=40,w=s*bad/100,T=.95*bad*10,F=.05*(100-bad)*10,share=T/(T+F);
 let svg=`<rect x="${x}" y="${(y+s*.05).toFixed(1)}" width="${w.toFixed(1)}" height="${(s*.95).toFixed(1)}" fill="var(--accent)" fill-opacity=".6"/><rect x="${(x+w).toFixed(1)}" y="${(y+s*.95).toFixed(1)}" width="${(s-w).toFixed(1)}" height="${(s*.05).toFixed(1)}" fill="var(--warm)" fill-opacity=".8"/><rect x="${x}" y="${y}" width="${s}" height="${s}" fill="none" stroke="var(--ink)" stroke-width="3"/>`+line((x+w).toFixed(1),y,(x+w).toFixed(1),y+s,'var(--ink)',2);
 svg+=text(x,30,'bad','start')+text(x+s,30,'good','end')+`<rect x="262" y="92" width="16" height="16" fill="var(--accent)" fill-opacity=".6"/>`+text(286,105,'true alarm','start')+`<rect x="262" y="122" width="16" height="16" fill="var(--warm)" fill-opacity=".8"/>`+text(286,135,'false alarm','start');
 return {svg,label:'A square that stands for 1000 parts. Coloured areas are alarms.',rows:[['True alarms of 1000 parts',num(T,1)],['False alarms',num(F,1)],['Share of true alarms',num(share*100,1)+' %']],text:share<.5?'Bad parts are rare. More than half of all alarms are false.':share<.9?'More alarms are true than false, but you still need a second test.':'Bad parts are common here. An alarm is nearly always true.'};
}

function badParts(p){
 const q=p/100,P=[];let c=(1-q)**10;for(let k=0;k<=10;k++){P.push(c);c*=(10-k)/(k+1)*q/(1-q)}const top=Math.max(...P),best=P.indexOf(top);let svg=line(40,200,425,200,'var(--ink)',3);
 P.forEach((v,k)=>{const h=v/top*150;svg+=`<rect x="${48+k*34}" y="${(200-h).toFixed(1)}" width="24" height="${h.toFixed(1)}" fill="var(${k===0?'--accent':'--warm'})" fill-opacity=".65"/>`+text(60+k*34,220,String(k))});svg+=text(425,240,'number of bad parts','end');
 return {svg,label:'Bars for 0 to 10 bad parts in a box.',rows:[['No bad part',num(P[0]*100,1)+' %'],['Exactly one',num(P[1]*100,1)+' %'],['Two or more',num((1-P[0]-P[1])*100,1)+' %'],['Mean number',num(10*q,1)]],text:best===0?'A box without a bad part is the most likely one.':`The highest bar stands at ${best}. It moves to the right with each percent.`};
}

function narrowMean(n){
 const s=10/Math.sqrt(n),X=v=>230+v*6.5,top=Math.min(170,46*Math.sqrt(n)),curve=(sd,h,c,w,d='')=>{const p=[];for(let i=-100;i<=100;i++){const v=i*.32;p.push([X(v),200-h*Math.exp(-v*v/2/sd/sd)])}return `<path d="${path(p)}" fill="none" stroke="${c}" stroke-width="${w}" ${d}/>`};
 let svg=line(20,200,440,200,'var(--ink)',3)+curve(10,46,'var(--muted)',3,'stroke-dasharray="6 5"')+curve(s,top,'var(--accent)',5);for(const v of [-20,-10,0,10,20])svg+=text(X(v),222,String(100+v));
 return {svg,label:'A wide dashed curve for single values and a narrow curve for the mean.',rows:[['Scatter of one value','10'],['Scatter of the mean',num(s,2)],['95% of the means lie within','± '+num(1.96*s,2)]],text:n===1?'One value: both curves are the same.':n<10?'The mean scatters less than one value.':'The curve gets narrower only slowly now. Four times the work halves the scatter.'};
}

function meanRange(n){
 const h=19.6/Math.sqrt(n),X=v=>230+(v-200)*10,a=204-h,b=204+h,hit=a<=200;
 let svg=line(20,190,440,190,'var(--ink)',3);for(const v of [185,190,195,200,205,210,215])svg+=line(X(v),190,X(v),197,'var(--ink)',2)+text(X(v),216,String(v));
 svg+=line(X(200),50,X(200),190,'var(--warm)',3,'stroke-dasharray="6 5"')+text(X(200)-6,42,'promise: 200 N','end')+line(X(a).toFixed(1),120,X(b).toFixed(1),120,'var(--accent)',7)+line(X(a).toFixed(1),104,X(a).toFixed(1),136,'var(--accent)',4)+line(X(b).toFixed(1),104,X(b).toFixed(1),136,'var(--accent)',4)+`<circle cx="${X(204)}" cy="120" r="8" fill="var(--ink)"/>`+text(X(204)+6,86,'measured mean','start')+text(440,240,'force in N','end');
 return {svg,label:'A level bar around a measured mean and an upright line for the promised value.',rows:[['Half-width','± '+num(h,2)+' N'],['From',num(a,2)+' N'],['To',num(b,2)+' N']],text:hit?'The promise lies inside the interval. You cannot say that it is wrong.':'The promise lies outside. Chance alone is a poor explanation now.'};
}

function bestLine(s){
 const P=[[1,2],[2,3],[3,5],[4,6],[5,6]],X=x=>60+x*62,Y=y=>210-y*20,f=x=>4.4+s*(x-3);let sum=0,svg='';
 for(const [x,y] of P){const e=y-f(x),q=Math.abs(e)*20;sum+=e*e;svg+=`<rect x="${X(x).toFixed(1)}" y="${Math.min(Y(y),Y(f(x))).toFixed(1)}" width="${q.toFixed(1)}" height="${q.toFixed(1)}" fill="var(--warm)" fill-opacity=".25" stroke="var(--warm)" stroke-width="2"/>`}
 svg+=line(60,210,430,210,'var(--ink)',3)+line(60,210,60,20,'var(--ink)',3)+line(X(.5),Y(f(.5)).toFixed(1),X(5.5),Y(f(5.5)).toFixed(1),'var(--accent)',5);for(const [x,y] of P)svg+=`<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="var(--ink)"/>`;for(let x=1;x<=5;x++)svg+=text(X(x),232,String(x));
 return {svg,label:'Five points, a line, and a square at each point.',rows:[['Sum of all squares',num(sum,2)],['Line','y = '+num(4.4-3*s,2)+' + '+num(s,1)+'·x']],text:Math.abs(s-1.1)<.01?'This is the best line. No other slope has smaller squares.':s<1.1?'The line is too flat. Make it steeper.':'The line is too steep. Make it flatter.'};
}

function shiftedProcess(m){
 const X=v=>230+v*340,s=.1,cpk=(.4-m)/.3,bad=1-below((.4-m)/s)+below((-.4-m)/s),Y=v=>200-130*Math.exp(-((v-m)**2)/2/s/s),P=[];for(let i=-60;i<=60;i++){const v=m+i*.0066;if(X(v)>20&&X(v)<440)P.push([X(v),Y(v)])}
 const T=[];for(let i=0;i<=30;i++){const v=.4+i*.0075;T.push([X(v),Y(v)])}
 let svg=`<path d="${path([[X(.4),200],...T,[X(.625),200]])}Z" fill="var(--warm)" fill-opacity=".45"/>`+line(20,200,440,200,'var(--ink)',3)+`<path d="${path(P)}" fill="none" stroke="var(--accent)" stroke-width="5"/>`;
 for(const v of [-.4,.4])svg+=line(X(v),44,X(v),200,'var(--warm)',4)+text(X(v),32,(v<0?'−':'+')+'0.4 mm')+text(X(v),222,'limit');svg+=line(X(0),190,X(0),208,'var(--ink)',2)+text(X(0),222,'middle');
 return {svg,label:'A bell curve between two tolerance limits.',rows:[['Cp','1.33'],['Cpk',num(cpk,2)],['Bad parts per million',num(bad*1e6,0)]],text:m===0?'The process stands in the middle. Cp and Cpk are equal.':cpk>=1?'The mean has moved. Cp is still 1.33, but Cpk falls.':cpk>0?'Now one limit is too near. More than 1 of 1000 parts is bad.':'One half of all parts is bad, although the scatter is still small.'};
}

function bestPlan(z){
 const X=v=>70+v*3.6,Y=v=>205-v*1.75,ok=z<=180;let svg=`<path d="${path([[X(0),Y(0)],[X(50),Y(0)],[X(20),Y(60)],[X(0),Y(80)]])}Z" fill="var(--accent)" fill-opacity=".2"/>`+line(X(0),Y(0),X(100),Y(0),'var(--ink)',3)+line(X(0),Y(0),X(0),Y(104),'var(--ink)',3)+line(X(50),Y(0),X(0),Y(100),'var(--accent)',3)+line(X(80),Y(0),X(0),Y(80),'var(--accent)',3);
 if(z>0)svg+=line(X(z/3).toFixed(1),Y(0),X(0),Y(z/2).toFixed(1),'var(--warm)',5,'stroke-dasharray="8 5"');if(z===180)svg+=`<circle cx="${X(20)}" cy="${Y(60)}" r="9" fill="var(--warm)"/>`;
 for(const v of [20,40,60,80])svg+=text(X(v),226,String(v))+text(62,Y(v)+6,String(v),'end');svg+=text(X(100),246,'chairs','end')+text(X(0)+8,22,'tables','start');
 return {svg,label:'Allowed plans for chairs and tables, and a line on which the profit is the same.',rows:[['Profit',num(z,0)+' €'],['Plans with this profit',ok?z===180?'one: 20 chairs, 60 tables':'many':'none']],text:z<180?'The line still crosses the allowed plans. You can earn more.':z===180?'The line touches only one corner. This is the best plan.':'The line has left the region. This profit is not possible.'};
}

function spareParts(n){
 const row=.8**n,side=1-.2**n;let svg='';for(const [i,[t,v,c]] of [['all must work',row,'--warm'],['one is enough',side,'--accent']].entries()){const y=62+i*84;svg+=text(30,y-10,t,'start')+`<rect x="30" y="${y}" width="340" height="34" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="30" y="${y}" width="${(340*v).toFixed(1)}" height="34" fill="var(${c})" fill-opacity=".6"/>`+text(382,y+23,num(v*100,v>.99?2:1)+' %','start')}
 for(let k=0;k<n;k++)svg+=`<rect x="${30+k*40}" y="206" width="30" height="24" rx="4" fill="var(--accent)" fill-opacity=".25" stroke="var(--ink)" stroke-width="2"/>`;
 return {svg,label:'Two bars: a system that needs all pumps, and one that needs only one pump.',rows:[['All must work',num(row*100,1)+' %'],['One is enough',num(side*100,3)+' %']],text:n===1?'One pump: both systems are the same.':n<5?'The same pumps, but the row gets worse and the reserve gets better.':'On paper, more reserves look perfect. A shared cable or a shared mistake still stops them all.'};
}

function lightBall(h){
 // A table tennis ball: its largest speed in air is about 8.6 m/s.
 const g=9.81,w=8.6,free=Math.sqrt(2*h/g),real=w/g*Math.acosh(Math.exp(g*h/w/w)),miss=100*(real-free)/real,X=t=>62+t*195,Y=y=>206-y/h*160,P=[],Q=[];
 for(let i=0;i<=40;i++){const a=free*i/40,b=real*i/40;P.push([X(a),Y(h-g*a*a/2)]);Q.push([X(b),Y(h-w*w/g*Math.log(Math.cosh(g*b/w)))])}
 let svg=line(62,206,440,206,'var(--ink)',3)+line(62,30,62,206,'var(--ink)',3)+`<path d="${path([...P,...Q.reverse()])}Z" fill="var(--warm)" fill-opacity=".25"/>`+`<path d="${path(P)}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-dasharray="9 5"/><path d="${path(Q)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`;
 for(const t of [0,.5,1,1.5])svg+=line(X(t),200,X(t),212,'var(--ink)',2)+text(X(t),230,String(t));svg+=text(440,230,'time in s','end')+text(54,50,num(h,0)+' m','end')+text(440,56,'solid: with air','end')+text(440,80,'dashed: the model','end');
 return {svg,label:'Height of a falling table tennis ball over time, with air and in a model without air.',rows:[['Model without air',num(free,2)+' s'],['With air',num(real,2)+' s'],['The model is wrong by',num(miss,0)+' %']],text:miss<5?'The two curves are nearly one. From this height, you may leave out the air.':miss<15?'The curves come apart. For a rough answer, the model is still good.':'The model is far off now. The assumption "no air" does not hold any more.'};
}

function lateShower(k){
 const y=[15,15];for(let n=1;n<24;n++)y.push(y[n]+k*(38-y[n-1]));
 const X=n=>58+n*15.6,Y=v=>214-Math.max(-4,Math.min(72,v))*2.7,top=Math.max(...y),bad=k>1,at=y.findIndex((_,i)=>y.slice(i).every(v=>Math.abs(v-38)<=1)),P=y.map((v,n)=>[X(n),Y(v)]);
 let svg=line(58,Y(0),440,Y(0),'var(--ink)',3)+line(58,20,58,Y(0),'var(--ink)',3)+line(58,Y(38),440,Y(38),'var(--accent)',3,'stroke-dasharray="8 5"')+`<path d="${path(P)}" fill="none" stroke="var(--warm)" stroke-width="4"/>`+P.map(([x,v])=>`<circle cx="${x.toFixed(1)}" cy="${v.toFixed(1)}" r="4" fill="var(--warm)"/>`).join('');
 for(const v of [0,20,40,60])svg+=text(50,Y(v)+5,v+'°','end');svg+=text(440,236,'turns of the tap','end')+text(436,Y(38)-10,'goal 38 °C','end');
 return {svg,label:'Temperature of a shower after each turn of the tap. The warm water comes one turn late.',rows:[['Hottest water',bad?'grows with each swing':num(top,1)+' °C'],['Near the goal after',at<0||bad?'not in 24 turns':at+' turns']],text:bad?'Each correction is larger than the last mistake. The loop is unstable.':k<=.25?'It never gets too hot, but it takes its time.':k<.55?'A little too hot at first, then calm. This is a good choice.':'It gets too hot, then too cold, again and again. The correction is too strong.'};
}

function wideTank(A){
 const R=50,q=.03,end=q*R,tau=A*R,X=t=>206+t*.29,Y=h=>204-h*96,P=[];for(let i=0;i<=80;i++){const t=i*10;P.push([X(t),Y(end*(1-Math.exp(-t/tau)))])}
 const w=26+A*26,h=.95,L=104-w/2;let svg=`<rect x="${L}" y="${Y(h)}" width="${w}" height="${h*96}" fill="var(--accent)" fill-opacity=".35"/><path d="M${L} 40V204H${L+w}V40" fill="none" stroke="var(--ink)" stroke-width="4"/>`+line(104,20,104,Y(h),'var(--accent)',5)+text(104,230,'after τ');
 svg+=line(206,204,440,204,'var(--ink)',3)+line(206,30,206,204,'var(--ink)',3)+line(206,Y(end),440,Y(end),'var(--muted)',2,'stroke-dasharray="6 5"')+`<path d="${path(P)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+line(X(tau),Y(end*(1-Math.exp(-1))),X(tau),204,'var(--ink)',2,'stroke-dasharray="4 4"')+`<circle cx="${X(tau).toFixed(1)}" cy="${Y(end*(1-Math.exp(-1))).toFixed(1)}" r="7" fill="var(--warm)"/>`+text(X(tau),226,'τ')+text(440,Y(end)-10,'1.5 m','end')+text(440,226,'time','end');
 return {svg,label:'A tank with an open hole, and its level over time.',rows:[['Final level',num(end,2)+' m'],['Time constant τ',num(tau,0)+' s'],['Level after 100 s',num(end*(1-Math.exp(-100/tau)),2)+' m']],text:A<=1.5?'A narrow tank fills quickly. The end stands at 1.5 m.':A<4?'More floor, more water to bring in. The end is still 1.5 m.':'A wide tank is slow. But after a long time, it also reaches 1.5 m.'};
}

function movingPole(p){
 const X=v=>150+v*22,U=t=>250+t*37,W=v=>200-v*56,P=[];for(let i=0;i<=80;i++){const t=i*.0625,v=Math.exp(p*t);if(v<=3)P.push([U(t),W(v)])}
 let svg=`<rect x="20" y="30" width="130" height="170" fill="var(--accent)" fill-opacity=".12"/>`+line(14,115,206,115,'var(--ink)',2)+line(150,24,150,206,'var(--ink)',2);for(const v of [-5,-4,-3,-2,-1,1,2])svg+=line(X(v),110,X(v),120,'var(--ink)',2)+(v%2?'':text(X(v),142,num(v,0)));
 svg+=line(X(p)-9,106,X(p)+9,124,'var(--warm)',5)+line(X(p)-9,124,X(p)+9,106,'var(--warm)',5)+text(85,226,'calm side')+text(182,226,'grows');
 svg+=line(250,200,440,200,'var(--ink)',3)+line(250,30,250,200,'var(--ink)',3)+`<path d="${path(P)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+text(345,226,'time: 0 to 5 s')+text(242,W(1)+5,'1','end');
 return {svg,label:'A pole on a number line, and the part of the answer that belongs to it.',rows:[['Pole',num(p,1)],['Part of the answer','e^('+num(p,1)+'·t)'],[p<0?'Time constant':'After 1 s',p<0?num(-1/p,2)+' s':num(Math.exp(p),2)+' times']],text:p>0?'The pole is on the right side. This part grows without end.':p===0?'A pole at zero: this part stays as it is. It neither fades nor grows.':p>-1?'The pole is close to the edge. The part fades slowly.':'The pole is far on the left. The part is gone quickly.'};
}

function weakProcess(L){
 const y=100*L/(1+L),z=100*L/2/(1+L/2),open=50;let svg=line(120,20,120,206,'var(--ink)',3);for(const [i,[t,v,c]] of [['new',y,'--accent'],['half as strong',z,'--warm'],['no loop, half',open,'--muted']].entries())svg+=text(112,56+i*58,t,'end')+`<rect x="120" y="${32+i*58}" width="${(v*2.9).toFixed(1)}" height="36" fill="var(${c})" fill-opacity=".6" stroke="var(--ink)" stroke-width="2"/>`+text(130+v*2.9>400?112+v*2.9:130+v*2.9,56+i*58,num(v,1),130+v*2.9>400?'end':'start');
 svg+=line(410,20,410,206,'var(--ink)',2,'stroke-dasharray="7 5"')+text(410,228,'goal 100');
 return {svg,label:'Three bars: the output of a loop, of the same loop with a process that has lost half of its strength, and without a loop.',rows:[['Loop gain',num(L,0)],['Output, new process',num(y,1)],['Output, half as strong',num(z,1)],['Lost',num(100*(1-z/y),1)+' %']],text:L<3?'A weak loop. The loss of the process is clearly seen.':L<12?'The loop hides most of the loss.':'The process has lost half of its strength, and you hardly notice it.'};
}

function dampedStep(d){
 const w=2,X=t=>56+t*31,Y=v=>204-v*88,P=[],r=Math.sqrt(Math.abs(1-d*d)),y=t=>1-Math.exp(-d*w*t)*(Math.abs(d-1)<1e-6?1+w*t:d<1?Math.cos(w*r*t)+d/r*Math.sin(w*r*t):Math.cosh(w*r*t)+d/r*Math.sinh(w*r*t));for(let i=0;i<=240;i++)P.push([X(i/20),Y(y(i/20))]);
 const over=d<1?100*Math.exp(-Math.PI*d/r):0;let last=0;for(let i=0;i<=6000;i++)if(Math.abs(y(i/100)-1)>.02)last=i/100;
 let svg=line(56,204,440,204,'var(--ink)',3)+line(56,20,56,204,'var(--ink)',3)+line(56,Y(1),440,Y(1),'var(--accent)',2,'stroke-dasharray="8 5"')+`<path d="${path(P)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+text(48,Y(1)+5,'goal','end')+text(440,228,'time: 12 s','end');
 return {svg,label:'The answer of a system to a jump of the goal.',rows:[['Overshoot',num(over,0)+' %'],['Stays within 2% after',d<.05?'never':num(last,1)+' s']],text:d<.05?'No damping. The system swings for ever.':d<.45?'It is quick, but it goes too far and swings several times.':d<.85?'A good choice: quick, and nearly no overshoot.':d<=1.05?'Just no swing.':'So much damping that it creeps. It is calm, but slow.'};
}

function growingGain(K){
 const X=t=>50+t*32.5,P=[],V=[];let a=0,b=0,c=0;const h=.001;for(let i=0;i<=12000;i++){if(i%40===0){V.push(a)}const d=K*(1-a)-8*b-6*c;a+=h*b;b+=h*c;c+=h*d}
 const Y=v=>114-Math.max(-1.05,Math.min(1.05,(v-1)/1.6))*84;for(let i=0;i<V.length;i++){if(Math.abs(V[i]-1)>1.68)break;P.push([X(i*.04),Y(V[i])])}
 let svg=line(50,206,440,206,'var(--ink)',3)+line(50,20,50,206,'var(--ink)',3)+line(50,Y(1),440,Y(1),'var(--accent)',2,'stroke-dasharray="8 5"')+`<path d="${path(P)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+text(42,Y(1)+5,'goal','end')+text(440,230,'time: 12 s','end');
 return {svg,label:'The answer of a loop to a jump of the goal, for the chosen gain.',rows:[['Gain K',num(K,0)],['Largest gain','48'],['Reserve',K<48?num(48/K,1)+' times':'none']],text:K>48?'Each swing is larger than the one before. The loop is not stable.':K===48?'Just at the border: it swings for ever.':K>24?'It still comes to rest, but it needs many swings.':K>8?'A quick answer with a few swings.':'Calm, but slow.'};
}

function shakenLag(w){
 const m=1/Math.hypot(1,w),f=Math.atan(w),X=i=>30+i*1.02,curve=(s,p)=>path(Array.from({length:401},(_,i)=>[X(i),112-78*s*Math.sin(i/400*4*Math.PI-p)]));
 const svg=line(30,112,440,112,'var(--ink)',2)+`<path d="${curve(1,0)}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-dasharray="9 6"/><path d="${curve(m,f)}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+text(30,226,'dashed: your hand','start')+text(440,226,'two full swings','end');
 return {svg,label:'Two swings of the input, and the output of a lag with the time constant 1 s.',rows:[['Frequency',num(w,1)+' rad/s'],['Size',num(m,2)],['Phase','−'+num(f*180/Math.PI,0)+'°']],text:w<.4?'Slow: the output follows nearly without a loss.':w<=2.5?'Near the corner: the output is smaller and comes later.':'Quick: hardly anything gets through, and it is a quarter of a swing late.'};
}

function addIntegral(g){
 const p=pidPlan({K:1,T1:5,T2:1,kp:2,ti:g?2/g:0,tmax:30}),X=i=>56+i*1.28,Y=v=>204-v*98,over=Math.max(0,100*p.over),left=g?0:1/3;
 const svg=line(56,204,440,204,'var(--ink)',3)+line(56,20,56,204,'var(--ink)',3)+line(56,Y(1),440,Y(1),'var(--accent)',2,'stroke-dasharray="8 5"')+`<path d="${path(p.Y.map((v,i)=>[X(i),Y(v)]))}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+text(48,Y(1)+5,'goal','end')+text(440,228,'time: 30 s','end');
 return {svg,label:'The answer of a loop with a P part and an I part to a jump of the goal.',rows:[['P part','2'],['I part',num(g,1)],['Error at rest',num(left,2)],['Overshoot',num(over,0)+' %']],text:g===0?'P alone: one third of the way is missing for ever.':g<.3?'The I part removes the error, but it takes its time.':g<.9?'A good choice: the error is gone soon.':'Too much: the loop shoots over the goal and swings.'};
}

function stateSpiral(d){
 const p=statePlan({A:`0 1 / -1 ${-d}`,x0:'1 0',tmax:15}),X=v=>230+v*150,Y=v=>112-v*88,late=Math.hypot(...p.end);
 const svg=line(60,112,420,112,'var(--ink)',2)+line(230,206,230,18,'var(--ink)',2)+`<path d="${path(p.P.map(q=>[X(q[0]),Y(q[1])]))}" fill="none" stroke="var(--warm)" stroke-width="4"/><circle cx="${X(1)}" cy="112" r="7" fill="var(--accent)"/>`+text(424,104,'place','end')+text(238,20,'speed','start')+text(X(1)+10,130,'start','start');
 return {svg,label:'The state of a mass on a spring as a curve in the plane of place and speed.',rows:[['Friction',num(d,1)],['Distance from rest after 15 s',num(late,2)]],text:d===0?'No friction: the state goes around for ever.':d<1.9?'With friction, the curve is a spiral into rest.':d<=2.1?'Just no swing: the shortest way to rest.':'Much friction: straight and slow into rest.'};
}

function slowComputer(h){
 const f=1-2*h,X=t=>56+t*48,Y=v=>112+Math.max(-1.05,Math.min(1.05,1-v))*78,P=[];let x=0;for(let t=0;t<8-1e-9;t+=h){const v=2*(1-x);P.push([t,x]);const e=Math.min(8,t+h);P.push([e,x+v*(e-t)]);x+=v*h}
 const seen=P.filter(q=>Math.abs(q[1]-1)<=1.02),svg=line(56,206,440,206,'var(--ink)',3)+line(56,20,56,206,'var(--ink)',3)+line(56,Y(1),440,Y(1),'var(--accent)',2,'stroke-dasharray="8 5"')+`<path d="${path(seen.map(q=>[X(q[0]),Y(q[1])]))}" fill="none" stroke="var(--warm)" stroke-width="5"/>`+P.filter((q,i)=>i%2===0&&Math.abs(q[1]-1)<=1.02).map(q=>`<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="6" fill="var(--accent)"/>`).join('')+text(48,Y(1)+5,'goal','end')+text(440,230,'time: 8 s','end');
 return {svg,label:'A tank level with a controller that looks only at the dots.',rows:[['Step time h',num(h,1)+' s'],['Error after each step, times',num(f,1)]],text:h<.45?'The level creeps to the goal without a swing.':h<=.55?'One step, and it is there.':h<.95?'It shoots over in each step, but it gets calmer.':h<=1.05?'It jumps to and fro for ever.':'Each jump is larger than the one before. The loop is not stable.'};
}

function moreTerms(m){
 const p=taylorPlan({of:'sin',n:m,at:3}),X=x=>250+x*30,Y=y=>112-y*56,run=f=>{const q=[];for(let i=0;i<=240;i++){const x=-7+14*i/240,y=f(x);if(Math.abs(y)<1.7)q.push([X(x),Y(y)])}return q};
 const all=run(x=>p.p(x)),svg=line(40,112,460,112,'var(--ink)',2)+line(250,210,250,14,'var(--ink)',2)+`<path d="${path(run(Math.sin))}" fill="none" stroke="var(--accent)" stroke-width="4"/><path d="${path(all)}" fill="none" stroke="var(--warm)" stroke-width="4"/>`+text(X(3.14),134,'π')+text(X(-3.14),134,'−π')+text(258,24,'1.5','start')+text(40,212,'sin x','start')+text(460,212,`degree ${m}`,'end');
 return {svg,label:'The sine curve and a polynomial that follows it from zero to both sides.',rows:[['Polynomial at x = 3',num(p.near,3)],['Exact: sin 3',num(p.true,3)],['Error',num(Math.abs(p.miss),3)]],text:m<3?'A straight line is good only near zero.':m<7?'It bends with the curve, and then it runs away.':'Now it is good for half a wave on each side.'};
}

function rareCracks(f){
 const good=990*f/100,all=9+good,share=9/all;let svg='';const n=Math.round(good),dots=Array.from({length:9+n});
 dots.forEach((_,i)=>{svg+=`<circle cx="${40+(i%25)*17.5}" cy="${34+Math.floor(i/25)*17.5}" r="6" fill="${i<9?'var(--warm)':'none'}" stroke="${i<9?'var(--warm)':'var(--accent)'}" stroke-width="2"/>`});
 svg+=text(40,228,'filled: real crack','start')+text(440,228,'empty: false alarm','end');
 return {svg,label:'All alarms of a test for 1000 parts. Only nine of them are real cracks.',rows:[['Parts with a crack, of 1000','10'],['Real alarms','9'],['False alarms',num(good,1)],['Share of real alarms',num(100*share,1)+'%']],text:share>.6?'Most alarms are real. The test hardly ever cries wolf.':share>.3?'Every second or third alarm is real.':'Most alarms are false, although the test finds nine of ten cracks.'};
}

function hotCrowd(T){
 const p=gasPlan({T,M:28}),q=gasPlan({T:300,M:28}),X=v=>50+v*.2,Y=s=>200-s*74e3,cur=g=>path(Array.from({length:101},(_,i)=>[X(i*20),Y(g.share(i*20))]));let svg=line(50,200,460,200,'var(--ink)',2)+line(50,200,50,20,'var(--ink)',2);for(const v of [0,500,1000,1500,2000])svg+=text(X(v),220,String(v));
 svg+=`<path d="${cur(q)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="7 6"/><path d="${cur(p)}" fill="none" stroke="var(--accent)" stroke-width="5"/>`+line(X(p.rms),200,X(p.rms),Y(p.share(p.rms)),'var(--warm)',4)+text(460,40,'speed in m/s','end')+text(60,30,'share of particles','start');
 return {svg,label:'The share of nitrogen particles for each speed. The dashed curve belongs to 300 K.',rows:[['Temperature',num(T-273,0)+' °C'],['Typical speed',num(p.rms,0)+' m/s'],['Energy of a particle',num(.0207*T,2)+' × 10⁻²¹ J']],text:T<290?'Cold: most particles are slow, and their speeds are alike.':T<=310?'Room temperature: about as quick as a bullet of a small gun.':'Hot: the curve gets flat and wide. Some particles are very quick.'};
}

function openDrawer(s){
 const none=Math.round(70*s/100),shown=30+none,share=30/shown;let svg='';
 for(let i=0;i<100;i++){const hit=i<30,seen=hit||i<shown,x=70+(i%20)*18,y=36+Math.floor(i/20)*24;svg+=`<circle cx="${x}" cy="${y}" r="8" fill="${hit?'var(--warm)':'none'}" stroke="${hit?'var(--warm)':'var(--accent)'}" stroke-width="2.5" opacity="${seen?1:.18}"/>`}
 svg+=text(62,178,'filled: found an effect','start')+text(62,202,'empty: found nothing','start');
 return {svg,label:'One hundred studies. Pale ones lie in the drawer and are not published.',rows:[['Studies with an effect','30 of 100'],['Published studies',String(shown)],['Share with an effect that a reader sees',num(100*share,0)+'%']],text:s<25?'The reader thinks that the effect is nearly sure.':s<80?'The picture is still too good.':'With all studies on the table, the reader sees the truth.'};
}

function lastCorner(y){
 const p=factorPlan({y:`10 / 20 / 16 / ${y}`}),X=[170,370],Y=v=>196-v*3.2;const row=(a,b,c,t)=>line(X[0],Y(a),X[1],Y(b),c,5)+`<circle cx="${X[0]}" cy="${Y(a)}" r="7" fill="${c}"/><circle cx="${X[1]}" cy="${Y(b)}" r="7" fill="${c}"/>`+text(150,Y(a)+(t==='hot'?-4:14),t,'end');
 const svg=line(130,196,430,196,'var(--ink)',3)+line(130,196,130,22,'var(--ink)',3)+text(X[0],218,'slow')+text(X[1],218,'fast')+text(122,30,'wear','end')+row(10,20,'var(--accent)','cold')+row(16,y,'var(--warm)','hot');
 return {svg,label:'Wear for slow and fast, with one line for cold and one for hot.',rows:[['Effect of speed, cold',num(p.A1,0)],['Effect of speed, hot',num(p.A2,0)],['Interaction (half the difference)',num(p.AB,1)]],text:Math.abs(p.AB)<.01?'Parallel lines: no interaction.':p.AB>0?'Heat makes the speed worse.':p.A2<0?'The lines cross: when it is hot, fast is even better.':'Heat makes the speed less important.'};
}

function straightCircle(k){
 const c=n=>n*Math.sin(Math.PI/n),n=2**k,P=Array.from({length:n+1},(_,i)=>[250+92*Math.cos(2*Math.PI*i/n),112-92*Math.sin(2*Math.PI*i/n)]),e=Math.PI-c(n),last=Math.PI-c(n/2);
 const svg=`<circle cx="250" cy="112" r="92" fill="none" stroke="var(--muted)" stroke-width="3" stroke-dasharray="6 6"/><path d="${path(P)}Z" fill="var(--accent)" fill-opacity=".12" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round"/>`+text(250,118,`${n} lines`);
 return {svg,label:'A circle that is replaced by straight lines.',rows:[['Length / diameter',num(c(n),5)],['Error against π',num(e,5)],['Error before / error now',num(last/e,2)]],text:k<3?'The first steps are rough. The ratio is not yet 4.':k<5?'Twice as many lines, one quarter of the error.':'The eye sees a circle. The numbers still see the error.'};
}

function rootHunt(s){
 const x0=s/100,p=rootsPlan({f:'x*x*x-2*x-2',x0:String(x0),n:4}),F=p.F,X=x=>90+x*85,Y=y=>150-y*5,cl=y=>Math.max(-8,Math.min(26,y)),pts=[];for(let i=0;i<=100;i++){const x=i*.042,y=F(x);if(y<=26)pts.push([X(x),Y(y)])}
 let svg=line(80,150,450,150,'var(--muted)',2)+`<path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="5"/>`;
 p.S.slice(0,3).forEach((q,i)=>{const near=Math.min(4.2,q.next);svg+=line(X(q.x),150,X(q.x),Y(cl(q.y)),'var(--muted)',2)+line(X(q.x),Y(cl(q.y)),X(near),Y(cl(q.y+q.g*(near-q.x))),'var(--warm)',3)+`<circle cx="${X(q.x).toFixed(1)}" cy="150" r="${7-i}" fill="${i?'var(--warm)':'var(--ink)'}"/>`});svg+=text(X(x0),176,'start');
 const e=k=>Math.abs(p.S[k].next-1.7692923542386314);
 return {svg,label:'A curve and tangents that lead step by step to its root.',rows:[['After 1 step',num(p.S[0].next,4)],['After 2 steps',num(p.S[1].next,4)],['After 4 steps',num(p.S[3].next,4)],['Error after 4 steps',num(e(3),4)]],text:x0<1.2?'The tangent is nearly flat at the start. It throws you far away, and you lose some steps.':e(1)<.001?'You start close. Two steps are enough.':'Each step is much better than the last one.'};
}

function coolSteps(s){
 const h=s/10,N=Math.max(1,Math.floor(20/h+1e-9)),p=marchPlan({g:'0-0.5*(y-20)',y0:'90',h:String(h),n:N}),X=t=>90+t*17,Y=T=>190-(Math.max(-60,Math.min(160,T))+60)*.8,f=1-.5*h,pts=Array.from({length:81},(_,i)=>[X(i/4),Y(20+70*Math.exp(-i/8))]);
 const svg=line(90,Y(20),440,Y(20),'var(--muted)',2)+text(84,Y(20)+5,'20 °C','end')+text(84,Y(90)+5,'90 °C','end')+`<path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="5"/><path d="${path(p.P.map(([t,y])=>[X(t),Y(y)]))}" fill="none" stroke="var(--warm)" stroke-width="4"/>`+p.P.map(([t,y])=>`<circle cx="${X(t).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="4" fill="var(--warm)"/>`).join('')+text(440,216,'20 minutes','end');
 return {svg,label:'Exact cooling curve and the result of steps in time.',rows:[['Factor per step',num(f,2)],['After the first step',num(p.P[1][1],1)+' °C'],['Exact at this time',num(20+70*Math.exp(-.5*h),1)+' °C']],text:h<=.5?'Short steps follow the curve.':h<=2?'The result is too cold, but calm.':h<4?'It swings around the room temperature, and gets calm again.':h===4?'It swings for ever.':'The swings grow. The method is unstable.'};
}

function warmNodes(s){
 const r=s/100,p=rodPlan({v:'100'+' / 0'.repeat(8),r:String(r),n:'12'}),T=p.V.at(-1),X=j=>90+j*43,Y=t=>150-Math.max(-60,Math.min(160,t))*.8,hi=Math.max(...T.slice(1)),lo=Math.min(...T);
 const svg=line(80,Y(0),440,Y(0),'var(--muted)',2)+text(74,Y(100)+5,'100 °C','end')+text(74,Y(0)+5,'0 °C','end')+`<path d="${path(T.map((t,j)=>[X(j),Y(t)]))}" fill="none" stroke="var(--accent)" stroke-width="5"/>`+T.map((t,j)=>`<circle cx="${X(j)}" cy="${Y(t).toFixed(1)}" r="6" fill="${j%8?'var(--accent)':'var(--ink)'}"/>`).join('')+text(262,214,'nodes of the rod after 12 steps');
 return {svg,label:'Temperatures in nine nodes of a rod after twelve steps.',rows:[['Hottest inner node',num(hi,1)+' °C'],['Coldest node',num(lo,1)+' °C']],text:r<=.5?(r<.25?'Slow and smooth.':'Each node stays between its neighbours.'):lo<-1||hi>100?'The swings grow: hotter than the hot end, or colder than the cold one.':'Above 1/2, the first small waves appear.'};
}

function carriedFront(s){
 const p=frontPlan({C:String(s/100),n:'20'}),U=p.U.at(-1),X=i=>90+i*11.8,Y=v=>160-Math.max(-.5,Math.min(1.6,v))*80,x=X(Math.min(30,6+p.shift)),bad=p.most>1.001||p.least<-.001;
 const svg=line(80,Y(0),450,Y(0),'var(--muted)',2)+text(74,Y(1)+5,'hot','end')+text(74,Y(0)+5,'cold','end')+U.map((v,i)=>`<rect x="${X(i).toFixed(1)}" y="${Math.min(Y(v),Y(0)).toFixed(1)}" width="10" height="${Math.max(1,Math.abs(Y(v)-Y(0))).toFixed(1)}" fill="${v>1.001||v<-.001?'var(--warm)':'var(--accent)'}" fill-opacity=".7"/>`).join('')+line(x,Y(0),x,Y(1.1),'var(--ink)',3,'6 5')+text(x,Y(1.18),'true front')+text(262,216,'cells of the pipe after 20 steps');
 return {svg,label:'A hot front that was carried through a row of cells.',rows:[['Way of the front',num(p.shift,1)+' cells'],['Cells in the blur',bad?'no clear front':String(p.width)],['Highest value',p.most>99?'above 99':num(p.most,2)]],text:s===100?'Exactly one cell in each step: the front stays sharp.':s>100?'The flow jumps over a cell in each step. The values explode.':'The front has a blur, but it stays calm.'};
}

const KNOB={d:'1 8.3 / 2 6.6 / 4 4.6 / 6 2.9 / 8 2.1',f:'10*exp(0-p*x)',pmin:'0.05',pmax:'0.6'};
function knob(s){
 const t=tunePlan(KNOB),k=s/100,S=t.S(k),X=x=>90+x*35,Y=y=>184-y*15,pts=Array.from({length:81},(_,i)=>[X(i/8),Y(t.F(i/8,k))]);
 const svg=line(90,184,450,184,'var(--ink)',2)+line(90,184,90,24,'var(--ink)',2)+t.D.map(([x,y])=>line(X(x),Y(y),X(x),Y(t.F(x,k)),'var(--warm)',4)).join('')+`<path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="5"/>`+t.D.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y).toFixed(1)}" r="7" fill="var(--ink)"/>`).join('')+text(450,212,'time in minutes','end')+text(98,24,'warmth above the room','start');
 return {svg,label:'Five measured points and a cooling curve with one knob.',rows:[['Knob k',num(k,2)+' per minute'],['Sum of squares',num(S,2)],['Largest miss',num(Math.max(...t.D.map(([x,y])=>Math.abs(y-t.F(x,k)))),2)]],text:Math.abs(k-t.best)<.012?'This is the best place. The small rest is noise.':k<t.best?'The curve cools too slowly. Turn the knob up.':'The curve cools too fast. Turn the knob down.'};
}

const WIGGLY={d:'0 1 / 1 2.6 / 2 2.4 / 3 4.4 / 4 4 / 5 5.8 / 6 5.6',t:'0.5 1.6 / 2.5 3.3 / 5.5 5.8'};
function flexible(s){
 const p=wigglePlan(WIGGLY,s),X=x=>90+x*58,Y=y=>184-y*19,pts=Array.from({length:121},(_,i)=>[X(i/20),Y(p.F(i/20))]);
 const svg=line(90,184,450,184,'var(--ink)',2)+line(90,184,90,24,'var(--ink)',2)+p.T.map(([x,y])=>line(X(x),Y(y),X(x),Y(p.F(x)),'var(--warm)',4)).join('')+`<path d="${path(pts)}" fill="none" stroke="var(--accent)" stroke-width="5"/>`+p.D.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y).toFixed(1)}" r="7" fill="var(--ink)"/>`).join('')+p.T.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y).toFixed(1)}" r="8" fill="var(--panel)" stroke="var(--warm)" stroke-width="4"/>`).join('')+text(270,212,'black: used points, open: hidden points');
 return {svg,label:'A curve through used points, and hidden points beside it.',rows:[['Free numbers',String(s+1)],['Error on used points',num(p.train,2)],['Error on hidden points',num(p.test,2)]],text:s===6?'All used points are hit exactly, but the hidden ones are far away. The curve has learned the noise.':s<=2?'A calm curve. It misses each point a bit, but it is good for new ones.':'More bends. Watch both errors.'};
}

function cutAxis(s){
 const lo=s/10,v=[96,98],hi=100,Y=t=>184-(t-lo)/(hi-lo)*150;
 const svg=line(130,184,410,184,'var(--ink)',2)+line(130,184,130,26,'var(--ink)',2)+text(122,Y(100)+5,'100%','end')+text(122,189,num(lo,1)+'%','end')+v.map((t,i)=>`<rect x="${170+i*120}" y="${Y(t).toFixed(1)}" width="80" height="${(184-Y(t)).toFixed(1)}" fill="${i?'var(--warm)':'var(--accent)'}" fill-opacity=".75"/>`+text(210+i*120,210,i?'new':'old')).join('');
 return {svg,label:'Two bars over an axis that starts at a value you choose.',rows:[['Old and new','96% and 98%'],['The new bar looks',num((98-lo)/(96-lo),2)+' times as high'],['Real ratio',num(98/96,2)]],text:s===0?'The axis starts at zero. The bars tell the truth.':(98-lo)/(96-lo)>1.5?'A small gain looks huge. Always read the axis first.':'The gain looks a bit larger than it is.'};
}

export const figures={
 'M01-03':{title:'Scale one length and compare',control:'Scale factor',min:.5,max:3,step:.1,start:2,unit:'×',draw:scaling},
 'M01-04':{title:'Solve v = u + at for t',control:'Step',min:0,max:2,step:1,start:0,unit:'',draw:balance,shift:1},
 'M01-05':{title:'Does cart A catch cart B?',control:'Speed of cart A',min:1,max:7,step:.5,start:4,unit:'m/s',draw:carts},
 'M01-06':{title:'Lengths in powers of ten',control:'Exponent',min:-10,max:7,step:1,start:-3,unit:'',draw:powers},
 'M01-07':{title:'One decay on two scales',control:'Half-lives',min:0,max:5,step:.5,start:1,unit:'',draw:decay},
 'M01-08':{title:'Add up 1 + ½ + ¼ + …',control:'Number of terms',min:1,max:8,step:1,start:3,unit:'',draw:halves},
 'M03-01':{title:'Move closer to x = 2',control:'Step',min:0,max:4,step:1,start:0,unit:'',draw:approach,shift:1},
 'M03-02':{title:'From a secant to the tangent',control:'Step',min:0,max:5,step:1,start:0,unit:'',draw:secant,shift:1},
 'M03-03':{title:'Find the best cut for an open box',control:'Cut',min:.5,max:5.5,step:.25,start:1,unit:'cm',draw:box},
 'M02-01':{title:'Cut a cube into smaller cubes',control:'Pieces along each edge',min:1,max:6,step:1,start:2,unit:'',draw:pieces},
 'M02-02':{title:'One angle, three ratios',control:'Angle',min:0,max:90,step:5,start:30,unit:'°',draw:triangle},
 'M02-04':{title:'Two ropes, one ring',control:'Angle between the ropes',min:0,max:180,step:10,start:60,unit:'°',draw:ropes},
 'M03-04':{title:'Fill the area under x² with strips',control:'Step',min:0,max:6,step:1,start:2,unit:'',draw:strips,shift:1},
 'M03-05':{title:'Collect the area under a velocity',control:'Time',min:0,max:6,step:.5,start:2,unit:'s',draw:collect},
 'M02-05':{title:'The shadow of a force',control:'Angle to the rail',min:0,max:180,step:10,start:60,unit:'°',draw:shadow},
 'M02-06':{title:'Push a spanner from any side',control:'Angle between push and spanner',min:0,max:180,step:10,start:50,unit:'°',draw:spanner},
 'P02-01':{title:'Follow a ball thrown straight up',control:'Time',min:0,max:4,step:.25,start:1,unit:'s',draw:throwUp},
 'P02-02':{title:'A scale in a lift',control:'Acceleration, upwards positive',min:-10,max:10,step:2,start:2,unit:'m/s²',draw:lift},
 'E03-01':{title:'Free a crate from its ramp',control:'Step',min:0,max:4,step:1,start:0,unit:'',draw:crate,shift:1},
 'P02-08':{title:'Dive into a tank of water',control:'Depth',min:0,max:10,step:.5,start:3,unit:'m',draw:depth},
 'E03-02':{title:'Move a load along a beam',control:'Position of the load',min:0,max:4,step:.25,start:1,unit:'m',draw:beam},
 'E03-04':{title:'Same area, different height',control:'Height of the section',min:20,max:120,step:10,start:40,unit:'mm',draw:section},
 'E03-06':{title:'Stretch a steel bar and let go',control:'Strain',min:0,max:10,step:.25,start:1,unit:'mm/m',draw:tension},
 'E03-03':{title:'Push a box until it gives way',control:'Push',min:0,max:300,step:20,start:120,unit:'N',draw:rub},
 'E03-07':{title:'Heat a rod between two walls',control:'Change of temperature',min:0,max:100,step:5,start:30,unit:'°C',draw:heat},
 'E03-08':{title:'Move the load and watch V and M',control:'Position of the load',min:.5,max:3.5,step:.25,start:1,unit:'m',draw:diagrams},
 'E03-10':{title:'Same steel, larger hole',control:'Diameter of the hole',min:0,max:80,step:5,start:20,unit:'mm',draw:tube},
 'M03-08':{title:'Watch a cup of coffee cool',control:'Time',min:0,max:40,step:2,start:4,unit:'min',draw:cup},
 'E03-09':{title:'Make a beam longer',control:'Length',min:1,max:6,step:.5,start:3,unit:'m',draw:boxBeam},
 'E03-11':{title:'Turn the cut',control:'Angle of the cut',min:0,max:180,step:2.5,start:0,unit:'°',draw:turn},
 'E03-12':{title:'Make the grains smaller',control:'Grain size',min:5,max:100,step:5,start:50,unit:'µm',draw:grains},
 'P02-03':{title:'Follow a ball along its track',control:'Position',min:0,max:10,step:.5,start:2,unit:'m',draw:track},
 'P02-04':{title:'From sticking to bouncing',control:'Coefficient of restitution',min:0,max:1,step:.1,start:.5,unit:'',draw:crash},
 'P02-05':{title:'Pull the weights inwards',control:'Distance from the axis',min:.2,max:1,step:.1,start:1,unit:'m',draw:table},
 'E03-05':{title:'Follow one point of a rolling wheel',control:'Angle turned',min:0,max:360,step:15,start:105,unit:'°',draw:roll},
 'E04-01':{title:'Divide a tank of gas',control:'Share on the left',min:10,max:90,step:10,start:30,unit:'%',draw:divide},
 'E04-02':{title:'Look for absolute zero',control:'Temperature',min:-250,max:300,step:25,start:0,unit:'°C',draw:warmGas},
 'E04-03':{title:'Heat 1 kg of water at 100 kPa',control:'Heat added',min:0,max:3.4,step:.1,start:.2,unit:'MJ',draw:boil},
 'E04-04':{title:'Same volumes, different work',control:'Exponent n',min:0,max:2,step:.25,start:1,unit:'',draw:expand},
 'E04-05':{title:'Locked lid or free piston?',control:'Heat added',min:0,max:100,step:10,start:50,unit:'kJ',draw:lids},
 'E04-06':{title:'Turn up the fan of a hair dryer',control:'Air flow',min:10,max:40,step:5,start:20,unit:'g/s',draw:dryer},
 'E04-07':{title:'A perfect engine and its limit',control:'Hot side',min:300,max:1500,step:100,start:900,unit:'K',draw:engine},
 'E04-08':{title:'Let heat flow and count entropy',control:'Colder body',min:200,max:600,step:50,start:400,unit:'K',draw:heatFlow},
 'E04-09':{title:'A perfect and a real turbine',control:'Isentropic efficiency',min:70,max:100,step:5,start:85,unit:'%',draw:hsTurbine},
 'E04-10':{title:'Heat is not the same as useful energy',control:'Water temperature',min:0,max:100,step:10,start:60,unit:'°C',draw:usefulWater},
 'E04-11':{title:'Raise the boiler pressure',control:'Boiler pressure',min:2,max:16,step:2,start:6,unit:'MPa',draw:rankine},
 'E04-12':{title:'Which pressure ratio is best?',control:'Pressure ratio',min:2,max:40,step:2,start:10,unit:'',draw:brayton},
 'E04-13':{title:'How cold must it be?',control:'Evaporator temperature',min:-30,max:10,step:5,start:-20,unit:'°C',draw:fridge},
 'E04-14':{title:'Cool down moist air',control:'Air temperature',min:8,max:40,step:2,start:26,unit:'°C',draw:moist},
 'M03-06':{title:'Cut through a hill',control:'Position x',min:-5,max:5,step:.5,start:-3,unit:'',draw:hill},
 'M03-07':{title:'Spread, spin and come together',control:'Turn all arrows by',min:0,max:180,step:15,start:30,unit:'°',draw:arrows},
 'E05-01':{title:'Oil between two plates',control:'Thickness of the oil',min:.1,max:1,step:.1,start:.5,unit:'mm',draw:gap},
 'E05-02':{title:'Water in front of a gate',control:'Water above the gate',min:0,max:6,step:.5,start:1,unit:'m',draw:gate},
 'E05-03':{title:'Ride through a nozzle',control:'Position of the drop',min:0,max:1,step:.1,start:.3,unit:'m',draw:narrowing},
 'E05-04':{title:'Squeeze the water',control:'Diameter of the narrow part',min:30,max:60,step:5,start:40,unit:'mm',draw:squeeze},
 'E05-05':{title:'Turn a jet with a blade',control:'Turning angle',min:0,max:180,step:15,start:60,unit:'°',draw:blade},
 'E05-06':{title:'Speed for pressure',control:'Diameter of the throat',min:30,max:60,step:5,start:40,unit:'mm',draw:venturi},
 'E05-07':{title:'Test a small model',control:'Model smaller by the factor',min:1,max:10,step:1,start:3,unit:'',draw:windTunnel},
 'E05-08':{title:'Watch a line of dye',control:'Reynolds number',min:1000,max:10000,step:1000,start:1000,unit:'',draw:dyeLine},
 'E05-09':{title:'Choose a pipe for 15 l/s',control:'Inner diameter',min:60,max:160,step:10,start:80,unit:'mm',draw:pipeLoss},
 'E05-10':{title:'Tilt a wing',control:'Angle of attack',min:0,max:20,step:2,start:6,unit:'°',draw:wing},
 'E05-11':{title:'Lower the pressure in the room',control:'Room pressure, share of the tank pressure',min:10,max:100,step:5,start:80,unit:'%',draw:choke},
 'E05-12':{title:'Slow down a pump',control:'Speed of the motor',min:65,max:100,step:5,start:90,unit:'%',draw:pumpCurve},
 'E06-01':{title:'Insulate a wall',control:'Thickness of the glass wool',min:0,max:200,step:20,start:40,unit:'mm',draw:wallLayers},
 'E06-02':{title:'Coat a hot wire',control:'Thickness of the coat',min:0,max:20,step:1,start:2,unit:'mm',draw:wireCoat},
 'E06-03':{title:'Make a fin longer',control:'Length of the fin',min:10,max:100,step:10,start:30,unit:'mm',draw:finLength},
 'E06-04':{title:'Watch a ball cool',control:'Time',min:0,max:300,step:25,start:50,unit:'s',draw:coolBall},
 'E06-05':{title:'Pump faster',control:'Speed of the water (tenths of m/s)',min:4,max:30,step:2,start:10,unit:'',draw:tubeFlow},
 'E06-06':{title:'Heat a flat radiator',control:'Surface temperature',min:30,max:90,step:10,start:60,unit:'°C',draw:radiator},
 'E06-07':{title:'Put shiny sheets between two plates',control:'Number of sheets',min:0,max:4,step:1,start:0,unit:'',draw:shields},
 'E06-08':{title:'Make a cooler larger',control:'Area',min:2,max:40,step:2,start:6,unit:'m²',draw:cooler},
 'E06-09':{title:'Follow the boiling curve',control:'Wall hotter than the boiling point by',min:5,max:300,step:5,start:10,unit:'K',draw:boilCurve},
 'E06-10':{title:'Dry a wet cloth',control:'Humidity of the air',min:0,max:100,step:10,start:50,unit:'%',draw:wetCloth},
 'M02-03':{title:'Turn the wheel',control:'Angle θ',min:0,max:360,step:15,start:45,unit:'°',draw:wheelWave},
 'M03-09':{title:'Set the damper',control:'Damping b',min:0,max:8,step:.5,start:1,unit:'N·s/m',draw:damper},
 'P02-06':{title:'Fit waves on a guitar string',control:'Number of half waves',min:1,max:6,step:1,start:1,unit:'',draw:stringModes},
 'E07-01':{title:'Make the crank longer',control:'Length of the crank',min:20,max:65,step:5,start:20,unit:'mm',draw:fourBar},
 'E07-02':{title:'Turn an engine at 3000 rev/min',control:'Crank angle from the top',min:0,max:360,step:15,start:45,unit:'°',draw:pistonCrank},
 'E07-03':{title:'Change the sun of a planetary gear',control:'Teeth of the sun',min:12,max:36,step:6,start:24,unit:'',draw:planetGear},
 'E07-04':{title:'Make a cam larger',control:'Smallest radius r₀',min:20,max:60,step:5,start:25,unit:'mm',draw:camSize},
 'E07-05':{title:'Balance a disc',control:'Place of your weight',min:0,max:345,step:15,start:120,unit:'°',draw:balanceDisc},
 'E07-06':{title:'Speed up a machine on springs',control:'Speed / natural frequency (tenths)',min:0,max:40,step:1,start:5,unit:'',draw:isolator},
 'E07-07':{title:'Add a steady pull',control:'Mean stress σₘ',min:0,max:400,step:20,start:120,unit:'MPa',draw:goodmanLine},
 'E07-08':{title:'Make a shaft thicker',control:'Diameter',min:20,max:60,step:5,start:30,unit:'mm',draw:shaftSize},
 'E07-09':{title:'Load a ball bearing',control:'Load P',min:2,max:15,step:1,start:5,unit:'kN',draw:bearingLife},
 'E07-10':{title:'Pull at a bolted joint',control:'Outer force P',min:0,max:60,step:5,start:15,unit:'kN',draw:boltJoint},
 'E08-01':{title:'Order more parts',control:'Number of parts',min:10,max:2000,step:10,start:10,unit:'parts',draw:partCost},
 'E08-02':{title:'Make the riser larger',control:'Diameter and height of the riser',min:40,max:160,step:5,start:60,unit:'mm',draw:feedCasting},
 'E08-03':{title:'Take more off a 20 mm plate',control:'Draft Δh',min:1,max:10,step:1,start:3,unit:'mm',draw:rollGap},
 'E08-04':{title:'Turn faster',control:'Cutting speed',min:60,max:300,step:10,start:100,unit:'m/min',draw:cutSpeed},
 'E08-05':{title:'Weld faster',control:'Speed of the arc',min:1,max:20,step:1,start:5,unit:'mm/s',draw:weldSpeed},
 'E08-06':{title:'Change the thickness of the layers',control:'Thickness of a layer',min:.05,max:.5,step:.05,start:.2,unit:'mm',draw:printLayers},
 'E08-07':{title:'Set an angle with blocks',control:'Height of the stack',min:0,max:160,step:5,start:50,unit:'mm',draw:sineAngle},
 'E08-09':{title:'Find the best order size',control:'Parts per order',min:50,max:600,step:10,start:80,unit:'parts',draw:orderCost},
 'E08-11':{title:'Is the machine worth its price?',control:'Interest per year',min:0,max:30,step:1,start:5,unit:'%',draw:futureMoney},
 'M04-01':{title:'Turn the second line',control:'Slope of the red line',min:-3,max:3,step:.25,start:1,unit:'',draw:crossLines},
 'M04-02':{title:'Push the grid',control:'Second column, first number',min:-1.5,max:1.5,step:.25,start:0,unit:'',draw:pushGrid},
 'M04-03':{title:'Find the special directions of A = (3, 1; 1, 3)',control:'Angle of x',min:0,max:180,step:5,start:10,unit:'°',draw:turnArrow},
 'M04-04':{title:'How many alarms are true?',control:'Bad parts',min:1,max:60,step:1,start:2,unit:' %',draw:alarms},
 'M04-05':{title:'Bad parts in a box of 10',control:'Chance of a bad part',min:2,max:50,step:2,start:10,unit:' %',draw:badParts},
 'M04-06':{title:'The mean of many values',control:'Number of values',min:1,max:50,step:1,start:1,unit:'',draw:narrowMean},
 'M04-07':{title:'What does a mean of 204 N tell you?',control:'Number of tested springs',min:4,max:100,step:1,start:9,unit:'',draw:meanRange},
 'M04-08':{title:'Find the best line',control:'Slope of the line',min:0,max:2,step:.1,start:.3,unit:'',draw:bestLine},
 'E08-08':{title:'The mean moves away',control:'Distance of the mean from the middle',min:0,max:.4,step:.05,start:.05,unit:'mm',draw:shiftedProcess},
 'E08-10':{title:'How much can you earn?',control:'Profit you want',min:0,max:240,step:10,start:90,unit:'€',draw:bestPlan},
 'E08-12':{title:'More pumps: better or worse?',control:'Number of pumps, each one works with 80%',min:1,max:6,step:1,start:1,unit:'',draw:spareParts},
 'F00-04':{title:'Where does the model fail?',control:'Height of the fall',min:1,max:10,step:1,start:1,unit:'m',draw:lightBall},
 'C09-01':{title:'Warm water that comes late',control:'How strongly you correct',min:.1,max:1.1,step:.05,start:.1,unit:'',draw:lateShower},
 'C09-02':{title:'A wider tank',control:'Floor of the tank',min:1,max:5,step:.5,start:1,unit:'m²',draw:wideTank},
 'C09-03':{title:'Move the pole',control:'Place of the pole',min:-5,max:1,step:.5,start:-.5,unit:'',draw:movingPole},
 'C09-04':{title:'The process gets weak',control:'Loop gain',min:1,max:30,step:1,start:1,unit:'',draw:weakProcess},
 'C09-05':{title:'Turn the damper',control:'Damping ratio ζ',min:0,max:2,step:.1,start:.1,unit:'',draw:dampedStep},
 'C09-06':{title:'Turn up the gain',control:'Gain K',min:4,max:60,step:4,start:8,unit:'',draw:growingGain},
 'C09-07':{title:'Shake it slowly, then quickly',control:'Frequency',min:.1,max:10,step:.1,start:.2,unit:'rad/s',draw:shakenLag},
 'C09-08':{title:'Add the I part',control:'I part',min:0,max:2,step:.1,start:0,unit:'',draw:addIntegral},
 'C09-09':{title:'Add friction to a spring',control:'Friction',min:0,max:4,step:.2,start:0,unit:'',draw:stateSpiral},
 'C09-10':{title:'Make the computer slower',control:'Step time h',min:.1,max:1.2,step:.1,start:.1,unit:'s',draw:slowComputer},
 'M03-10':{title:'Add terms to a polynomial',control:'Degree',min:1,max:13,step:2,start:1,unit:'',draw:moreTerms},
 'F00-05':{title:'Look for ten cracked parts',control:'False alarms per 100 good parts',min:0,max:20,step:1,start:5,unit:'',draw:rareCracks},
 'P02-07':{title:'Heat a gas',control:'Temperature',min:100,max:1200,step:50,start:300,unit:'K',draw:hotCrowd},
 'R10-01':{title:'Open the drawer',control:'Studies without an effect that are published',min:0,max:100,step:10,start:10,unit:'%',draw:openDrawer},
 'R10-02':{title:'Move the last corner',control:'Wear when hot and fast',min:8,max:50,step:2,start:26,unit:'',draw:lastCorner},
 'R10-03':{title:'Build a circle from straight lines',control:'Halvings of the step',min:2,max:7,step:1,start:2,unit:'',draw:straightCircle},
 'R10-04':{title:'Hunt the root with tangents',control:'Start value in hundredths',min:100,max:400,step:10,start:400,unit:'',draw:rootHunt},
 'R10-05':{title:'Make the step longer',control:'Step in tenths of a minute',min:5,max:50,step:5,start:5,unit:'',draw:coolSteps},
 'R10-06':{title:'Push r above one half',control:'r in hundredths',min:10,max:70,step:5,start:40,unit:'',draw:warmNodes},
 'R10-07':{title:'Let the flow carry the front',control:'Courant number in hundredths',min:10,max:130,step:10,start:50,unit:'',draw:carriedFront},
 'R10-08':{title:'Turn the knob until it fits',control:'k in hundredths per minute',min:5,max:60,step:1,start:40,unit:'',draw:knob},
 'R10-09':{title:'Make the curve more flexible',control:'Degree of the curve',min:1,max:6,step:1,start:1,unit:'',draw:flexible},
 'R10-10':{title:'Move the start of the axis',control:'Start of the axis in tenths of a percent',min:0,max:950,step:10,start:950,unit:'',draw:cutAxis}
};
export const shown=(f,v)=>num(v+(f.shift??0))+(f.unit?(f.unit==='°'?'':' ')+f.unit:'');
