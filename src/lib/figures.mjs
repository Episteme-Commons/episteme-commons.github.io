// Interactive lesson figures. Each draw() returns the picture and its caption,
// so the server can render the starting state and the browser can redraw it.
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

export const figures={
 'M01-03':{title:'Scale one length and compare',control:'Scale factor',min:.5,max:3,step:.1,start:2,unit:'×',draw:scaling},
 'M01-04':{title:'Solve v = u + at for t',control:'Step',min:0,max:2,step:1,start:0,unit:'',draw:balance,shift:1},
 'M01-05':{title:'Does cart A catch cart B?',control:'Speed of cart A',min:1,max:7,step:.5,start:4,unit:'m/s',draw:carts},
 'M01-06':{title:'Lengths in powers of ten',control:'Exponent',min:-10,max:7,step:1,start:-3,unit:'',draw:powers}
};
export const shown=(f,v)=>num(v+(f.shift??0),1)+(f.unit?' '+f.unit:'');
