// Figures to play with for metals: crystals, steel, heat treatment, choice of a material, creep and flaws.
// Curves for heat treatment are simplified. They show the trend of typical values, not data for a design.
import {pen} from '../pen.mjs';
import {PAD,clamp,snap,mix,num,glow,tag,grip} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen,PI=Math.PI;
export const ball=(x,y,r,c=BLUE,o=.3,s=INK,w=1.3)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" fill-opacity="${o}" stroke="${s}" stroke-width="${w}"/>`;
// A slider from a to b: a line with a name, the position of a value and the value of a position.
export const rail=(a,b,W)=>({at:v=>PAD+(v-a)/(b-a)*(W-2*PAD),of:x=>a+(x-PAD)/(W-2*PAD)*(b-a),draw:(y,name,value,left,right)=>line(PAD,y,W-PAD,y,'var(--line)',7)+text(PAD-30,y-16,name,'start',MUTED)+text(W-PAD+30,y-16,value,'end',INK)+text(PAD-8,y+22,left,'start',MUTED)+text(W-PAD+8,y+22,right,'end',MUTED)});
const chance=(s=>()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648});

const slideLab={
 title:'Slide a crystal, one row at a time',hint:'Drag the defect through the crystal.',height:()=>330,start:{p:1.5},demo:u=>({p:snap(mix(-1.5,9.5,wave(u)),.1)}),
 geo:W=>({k:Math.min(34,(W-60)/9.4),x0:W/2-Math.min(34,(W-60)/9.4)*4.5,y:118}),
 draw({p},W){
  const g=this.geo(W),k=g.k,s=i=>.5-Math.atan((i-p)/.45)/PI,X=v=>g.x0+v*k,up=Array.from({length:9},(_,i)=>i+s(i));let o='',open=0;
  for(let r=0;r<3;r++)for(let i=0;i<9;i++){const u=i+mix(s(i),s(i),1),y=g.y-14-r*k,ylow=g.y+k-14+r*k;if(i<8)o+=line(X(u),y,X(up[i+1]),y,MUTED,1)+line(X(i),ylow,X(i+1),ylow,MUTED,1);if(r<2)o+=line(X(u),y,X(u),y-k,MUTED,1)+line(X(i),ylow,X(i),ylow+k,MUTED,1)}
  for(let i=0;i<9;i++){const near=Math.round(up[i]),off=Math.abs(up[i]-near);if(near<=8&&off<.4)o+=line(X(up[i]),g.y-14,X(near),g.y+k-14,off>.12?WARM:MUTED,off>.12?2.4:1);if(off>.12)open++}
  for(let r=0;r<3;r++)for(let i=0;i<9;i++){const off=Math.abs(up[i]-Math.round(up[i]));o+=ball(X(up[i]),g.y-14-r*k,k*.3,r===0&&off>.12?WARM:BLUE,.75)+ball(X(i),g.y+k-14+r*k,k*.3,MUTED,.5)}
  return o+arrow(X(0)-8,26,X(0)+58,26,WARM,3)+arrow(X(8)+8,g.y+3*k+16,X(8)-58,g.y+3*k+16,WARM,3)+bar(W,304,'Bonds that are changing now',open/9,WARM,`${open} of 9`);
 },
 grips({p},W){const g=this.geo(W);return [grip('p',clamp(g.x0+p*g.k+g.k*.5,12,W-12),g.y+g.k*.5-14,'Place of the defect',num(p)+' rows')]},
 move(s,id,x,y,W){const g=this.geo(W);return {p:clamp(snap((x-g.x0)/g.k-.5,.1),-2,10)}},
 says({p}){return p<=-1?'The crystal is perfect. To slide the upper half as a whole, all bonds must break at once.':p>=9?'The defect has left the crystal. The upper half now stands one step further to the right. This is plastic strain.':'The defect is a dislocation. Only the few bonds around it change at the same time, so a small stress is enough. Behind it, the crystal is perfect again.'},
 goals:[{text:'Move the defect all the way through. What has changed in the end?',done:s=>s.p>=9},{text:'Stop it in the middle of the crystal and count the bonds that change.',done:s=>Math.abs(s.p-4.5)<=.6}],
};

const coolLab={
 title:'One steel, many characters',hint:'Drag the two sliders: how fast you cool, and how much you heat it again.',height:()=>450,start:{v:-1,T:20},demo:u=>({v:snap(mix(-2,2.5,wave(u)),.05),T:20}),
 facts({v,T}){const m=1/(1+Math.exp(-(v-1.35)*5)),soft=clamp((T-120)/530,0,1),fine=clamp((v+2)/3,0,1),hard=m*(600-330*soft)+(1-m)*(170+90*fine),tough=m*(4+92*soft**1.3)+(1-m)*(62-14*fine);return {m,soft,fine,hard,tough}},
 rails:W=>[rail(-2,2.5,W),rail(20,650,W)],
 draw(s,W){
  const f=this.facts(s),[A,B]=this.rails(W),c=W/2,y=78,R=62,r=chance(7);let o=`<clipPath id="cool-${W}"><circle cx="${n(c)}" cy="${y}" r="${R}"/></clipPath>`+ball(c,y,R,'var(--panel)',1,INK,2)+`<g clip-path="url(#cool-${W})">`;
  if(f.m>.5)for(let i=0;i<70;i++){const x=c+(r()*2-1)*R,q=y+(r()*2-1)*R,a=[.35,1.4,2.45][Math.floor(r()*3)],l=9+r()*16;o+=line(x-l*Math.cos(a),q-l*Math.sin(a),x+l*Math.cos(a),q+l*Math.sin(a),f.soft>.45?BLUE:INK,1.2+2.2*r()*(1-.5*f.soft))}
  else{const gap=mix(8,3,f.fine),g=[[-36,-28,0],[4,-38,1],[40,-20,2],[-44,14,3],[-6,4,4],[34,24,1],[-20,44,2],[16,50,0]];for(const [dx,dy,k] of g){if(k===4||k===3)continue;const a=k*1.1+.3;for(let j=-3*8;j<=3*8;j+=gap){const px=c+dx-j*Math.sin(a),py=y+dy+j*Math.cos(a),h=Math.sqrt(Math.max(0,22*22-j*j));if(h>3)o+=line(px-h*Math.cos(a),py-h*Math.sin(a),px+h*Math.cos(a),py+h*Math.sin(a),INK,gap*.34)}}}
  o+='</g>'+text(c+R+12,y-20,f.m>.5?(f.soft>.25?'tempered':''):f.fine>.5?'fine':'coarse','start',INK)+text(c+R+12,y,f.m>.5?'martensite':'pearlite','start',INK)+text(c+R+12,y+20,f.m>.5?'':'and ferrite','start',INK);
  return o+bar(W,186,'Hardness (Brinell)',f.hard/620,WARM,num(f.hard,0))+bar(W,236,'Toughness, simplified',f.tough/100,BLUE,num(f.tough,0)+' of 100')+A.draw(306,'1. Cool from red heat',this.word(s.v),'furnace','ice water')+B.draw(394,'2. Heat it again',num(s.T,0)+' °C','not at all','650 °C');
 },
 word:v=>v<-1.2?'in the furnace':v<.3?'in air':v<1.35?'in oil':'in water',
 grips(s,W){const [A,B]=this.rails(W);return [grip('v',A.at(s.v),306,'Speed of cooling',this.word(s.v)),grip('T',B.at(s.T),394,'Tempering temperature',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){const [A,B]=this.rails(W);return id==='v'?{...s,v:clamp(snap(A.of(x),.05),-2,2.5)}:{...s,T:clamp(snap(B.of(x),10),20,650)}},
 says(s){const f=this.facts(s);return f.m>.5?(f.soft<.05?'Quenched: the carbon is trapped, and the crystal is strongly distorted. It is very hard, but it breaks like glass.':`Tempered at ${num(s.T,0)} °C: some carbon can leave the crystal. It loses hardness and gains much toughness.`):`The carbon has time to move. ${f.fine>.5?'Faster cooling gives finer layers, so the steel is stronger.':'Slow cooling gives thick, soft layers of iron and hard iron carbide.'}${s.T>200?' Heating it again hardly changes this structure.':''}`},
 goals:[{text:'Make this steel as hard as you can.',done(s){return coolLab.facts(s).hard>=590}},{text:'Now make it tough, but keep more than 350 of hardness.',done(s){const f=coolLab.facts(s);return f.hard>350&&f.tough>=55&&f.m>.5}}],
};

const CELL={fcc:{n:4,k:2*Math.SQRT2,w:1,name:'One face of the cube'},bcc:{n:2,k:4/Math.sqrt(3),w:Math.SQRT2,name:'A cut through the diagonal of the cube'}};
const cellLab={
 title:'How full is a crystal?',hint:'Drag the edge of the atom to make the atoms larger.',height:()=>384,start:{c:'fcc',r:.2},presets:[['Atoms in the faces (fcc)',{c:'fcc',r:.2}],['Atom in the middle (bcc)',{c:'bcc',r:.2}]],demo:u=>({c:'fcc',r:snap(mix(.1,.353,wave(u)),.001)}),
 facts({c,r}){const m=1/CELL[c].k;return {max:m,touch:r>=m-.0015,fill:CELL[c].n*4/3*PI*r**3}},
 draw(s,W){
  const c=CELL[s.c],f=this.facts(s),k=150,w=k*c.w,x=W/2-w/2,y=78,r=s.r*k;let o=rect(x,y,w,k,MUTED,.08);for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])o+=ball(x+a*w,y+b*k,r,BLUE,.28);o+=ball(W/2,y+k/2,r,WARM,.3)+line(x,y,x+w,y+k,INK,1.4,dash);
  return o+text(W/2,18,c.name,'middle',MUTED)+bar(W,318,'Filled part of the cube',f.fill,f.touch?WARM:BLUE,num(f.fill*100,0)+'%')+text(W/2,356,f.touch?'The atoms touch':'The atoms do not touch yet','middle',f.touch?WARM:MUTED);
 },
 grips(s,W){return [grip('r',W/2+s.r*150,153,'Radius of the atoms',num(s.r,3)+' of the edge')]},
 move(s,id,x,y,W){return {...s,r:clamp(snap((x-W/2)/150,.001),.1,Math.floor(this.facts(s).max*1000)/1000)}},
 says(s){const f=this.facts(s);return `Count the atoms that belong to one cube: ${s.c==='fcc'?'8 corners/8 + 6 faces/2 = 4':'8 corners/8 + 1 in the middle = 2'}. ${f.touch?`They touch along the dashed line, which is 4 radii long. So a = ${s.c==='fcc'?'4r/√2':'4r/√3'}, and ${num(f.fill*100,0)}% of the space is filled.`:'Real atoms touch along the dashed line.'}`},
 goals:[{text:'Let the atoms touch in the crystal with atoms in the faces.',done(s){return s.c==='fcc'&&cellLab.facts(s).touch}},{text:'Do the same for the other crystal. Which one is fuller?',done(s){return s.c==='bcc'&&cellLab.facts(s).touch}}],
};

const ironLab={
 title:'Walk through the steel diagram',hint:'Drag the point: carbon to the right, temperature upwards.',height:()=>470,start:{c:.2,T:800},demo:u=>({c:.4,T:snap(mix(640,940,wave(u)),2)}),
 facts({c,T}){
  const top=c<=.77?912-c*185/.77:727+(c-.77)*312;if(T>=top&&T>727)return {parts:[['Austenite',1,c]]};
  if(T>727&&c<=.77){const lo=.02*(912-T)/185,hi=.77*(912-T)/185,s=clamp((c-lo)/(hi-lo),0,1);return {parts:[['Ferrite',1-s,lo],['Austenite',s,hi]],tie:[lo,hi]}}
  if(T>727){const lo=.77+(T-727)/312,s=(c-lo)/(6.67-lo);return {parts:[['Austenite',1-s,lo],['Cementite',s,6.67]],tie:[lo,1.25]}}
  if(c<=.77){const s=clamp((c-.02)/.75,0,1);return {parts:[['Ferrite around the pearlite',1-s,.02],['Pearlite',s,.77]],tie:[.02,.77]}}
  const s=(c-.77)/5.9;return {parts:[['Pearlite',1-s,.77],['Cementite around the pearlite',s,6.67]],tie:[.77,1.25]};
 },
 geo:W=>({X:c=>PAD+c/1.25*(W-2*PAD+20),Y:T=>30+(950-T)*.74}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),P=(...p)=>p.map(([c,T])=>[g.X(c),g.Y(T)]);let o=area(P([0,912],[.77,727],[1.25,877],[1.25,950],[0,950]),WARM,.12)+pathOf(P([0,912],[.77,727],[1.25,877]),INK,2.2)+pathOf(P([0,727],[1.25,727]),INK,2.2)+line(PAD,30,PAD,g.Y(600),INK,1.6)+line(PAD,g.Y(600),W-PAD+20,g.Y(600),INK,1.6);
  for(const T of [600,727,800,912])o+=text(PAD-7,g.Y(T)+4,T,'end',MUTED);for(const c of [.4,.77,1.2])o+=text(g.X(c),g.Y(600)+18,c,'middle',MUTED);o+=text(g.X(.72),52,'austenite','middle',WARM)+text(g.X(.62),g.Y(640),'ferrite and cementite','middle',MUTED)+text(W-PAD+20,g.Y(600)+38,'Carbon in %','end',MUTED);
  if(f.tie)o+=line(g.X(f.tie[0]),g.Y(s.T),g.X(f.tie[1]),g.Y(s.T),BLUE,2.4)+glow(g.X(f.tie[0]),g.Y(s.T),BLUE)+(f.tie[1]<1.2?glow(g.X(f.tie[1]),g.Y(s.T),BLUE):'');
  f.parts.forEach(([a,v,c],i)=>{o+=bar(W,374+i*52,`${a}, ${num(c,2)}% carbon`,v,i?BLUE:WARM,num(v*100,v>.02&&v<.98||v===1?0:1)+'%')});return o;
 },
 grips(s,W){const g=this.geo(W);return [grip('p',g.X(s.c),g.Y(s.T),'Steel',`${num(s.c,2)}% carbon, ${num(s.T,0)} °C`)]},
 move(s,id,x,y,W){return {c:clamp(snap((x-PAD)/(W-2*PAD+20)*1.25,.01),.03,1.2),T:clamp(snap(950-(y-30)/.74,2),610,944)}},
 says(s){const f=this.facts(s);if(f.parts.length===1)return `One phase only: all of the carbon is dissolved in the austenite.`;const [a,b]=f.parts;return `Read the two ends of the blue line. Each phase has the composition of its end. Its share is the arm on the other side: ${b[0].split(' ')[0]} = (${num(s.c,2)} − ${num(a[2],2)})/(${num(b[2],2)} − ${num(a[2],2)}) = ${num(b[1]*100,b[1]<.1?1:0)}%.`},
 goals:[{text:'Make a cold steel with one half of pearlite and one half of ferrite around it.',done(s){return s.T<727&&s.c<.77&&Math.abs(ironLab.facts(s).parts[1][1]-.5)<.02}},{text:'Find pure austenite below 780 °C. Which steel gives it?',done(s){return s.T<780&&ironLab.facts(s).parts.length===1}},{text:'Make a cold steel with 5% of cementite around the pearlite.',done(s){return s.T<727&&s.c>.77&&Math.abs(ironLab.facts(s).parts[1][1]-.05)<.004}}],
};

const softLab={
 title:'Roll it cold, then heat it',hint:'Drag the two sliders: the cold work, and the temperature of the furnace.',height:()=>470,start:{w:10,T:20},demo:u=>({w:50,T:snap(mix(20,700,wave(u)),10)}),
 facts({w,T}){const Tr=460-2*w,x=w<5?0:1/(1+Math.exp(-(T-Tr)/14)),grow=clamp((T-Tr-70)/200,0,1)*x,rest=clamp((T-Tr+160)/160,0,1)*.12;return {Tr,x,grow,s:(1-x)*(90+260*(1-Math.exp(-w/28))*(1-rest))+x*(150-65*grow),d:(1-x)*46*Math.exp(-w/22)*(1+rest)+x*(48+3*grow),size:x<.5?40:mix(12,60,grow)}},
 rails:W=>[rail(0,80,W),rail(20,700,W)],
 draw(s,W){
  const f=this.facts(s),[A,B]=this.rails(W),x0=PAD-30,w=W-2*PAD+60,y0=22,h=104,q=1-s.w/100;let o=`<clipPath id="soft-${W}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#soft-${W})">`;
  const a=f.x<.5?26/Math.sqrt(q):mix(9,34,f.grow),b=f.x<.5?26*Math.sqrt(q)*.9:a*.88;for(let r=0;r*b*1.55<h+2*b;r++)for(let c=-1;c*a*1.75<w+2*a;c++){const cx=x0+(c+(r%2)/2)*a*1.75,cy=y0+r*b*1.55;o+=area([[-1,.45],[0,1],[1,.45],[1,-.45],[0,-1],[-1,-.45]].map(([i,j])=>[cx+i*a*.87,cy+j*b]),(r*7+c*3+90)%5<2?BLUE:MUTED,((r*7+c*3+90)%5+1)*.05,INK)}
  o+=`</g><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  return o+bar(W,180,'Yield stress',f.s/360,WARM,num(f.s,0)+' MPa')+bar(W,230,'Strain at break',f.d/52,BLUE,num(f.d,0)+'%')+A.draw(304,'1. Cold work: area taken away',num(s.w,0)+'%','0%','80%')+B.draw(404,'2. One hour in the furnace',num(s.T,0)+' °C','cold','700 °C');
 },
 grips(s,W){const [A,B]=this.rails(W);return [grip('w',A.at(s.w),304,'Cold work',num(s.w,0)+'%'),grip('T',B.at(s.T),404,'Temperature of the furnace',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){const [A,B]=this.rails(W);return id==='w'?{...s,w:clamp(snap(A.of(x),1),0,80)}:{...s,T:clamp(snap(B.of(x),10),20,700)}},
 says(s){const f=this.facts(s);return `Typical trend for a soft copper alloy. ${f.x<.1?`${s.w<5?'Hardly any cold work, so it is soft.':'The grains are stretched and full of dislocations.'}${s.T>150&&s.w>=5?' The heat has only started to let them recover.':''}`:f.x<.9?'New small grains are growing in the old ones. The strength falls quickly.':f.grow<.15?'New, small grains without the old dislocations: soft again, and ready for more rolling.':'Too hot: the grains grow, and even the last strength goes.'}`},
 goals:[{text:'Reach a yield stress above 300 MPa. What does it cost?',done(s){return softLab.facts(s).s>300}},{text:'After at least 40% of cold work, get the ductility back with small grains.',done(s){const f=softLab.facts(s);return s.w>=40&&f.x>.95&&f.grow<.1}},{text:'Overdo the heat until the grains are large.',done(s){return softLab.facts(s).grow>.8}}],
};

export const STOCK=[['Steel',7.8,205],['Aluminium',2.7,70],['Titanium',4.5,115],['Carbon fibre',1.6,130],['Wood',.6,11],['Concrete',2.4,30],['Nylon',1.1,2.5],['Tungsten',19.3,400],['Alumina',3.9,380],['Magnesium',1.75,45]];
const JOB=['Rod: E/ρ','Beam: √E/ρ','Plate: ∛E/ρ'];
const chartLab={
 title:'Let a line choose the material',hint:'Drag the line upwards. Materials above it do the job with less mass.',height:()=>400,start:{n:1,b:1},presets:JOB.map((l,i)=>[l,{n:i+1,b:i===0?1:i===1?.4:0}]),
 demo:u=>({n:1,b:mix(.6,1.95,wave(u))}),
 left(s){return STOCK.filter(([,r,E])=>Math.log10(E)-s.n*Math.log10(r)>s.b)},
 geo:W=>({X:v=>PAD+(v+.5)/1.95*(W-2*PAD+20),Y:v=>330-v/2.9*280}),
 draw(s,W){
  const g=this.geo(W),L=this.left(s),y=v=>s.b+s.n*v;let o=line(PAD,330,W-PAD+20,330,INK,1.4)+line(PAD,330,PAD,42,INK,1.4)+text(PAD,28,'Stiffness E in GPa','start',MUTED)+text(W-PAD+20,374,'Density in g/cm³','end',MUTED);
  for(const v of [0,1,2])o+=text(PAD-7,g.Y(v)+4,10**v,'end',MUTED)+line(PAD,g.Y(v),W-PAD+20,g.Y(v),'var(--line)',1);for(const [v,l] of [[0,'1'],[Math.log10(3),'3'],[1,'10']])o+=text(g.X(v),350,l,'middle',MUTED);
  const p=[];for(let i=0;i<=60;i++){const v=-.5+i/60*1.95,q=y(v);if(q>=0&&q<=2.9)p.push([g.X(v),g.Y(q)])}if(p.length>1)o+=area([...p,[p.at(-1)[0],42],[p[0][0]>PAD+3?PAD:p[0][0],42],[PAD,Math.min(p[0][1],330)]],BLUE,.08)+pathOf(p,BLUE,2.6);
  for(const m of STOCK){const x=g.X(Math.log10(m[1])),yy=g.Y(Math.log10(m[2])),on=L.includes(m),end=x>W*.8||['Carbon fibre','Magnesium','Alumina'].includes(m[0]);o+=ball(x,yy,6,on?WARM:MUTED,on?.9:.35,on?WARM:MUTED)+text(x+(end?-10:10),yy+(m[0]==='Titanium'?14:m[0]==='Tungsten'?-9:5),m[0],end?'end':'start',on?INK:MUTED)}
  return o;
 },
 spot(s){return clamp((1.4-s.b)/s.n,-.42,.45)},
 grips(s,W){const g=this.geo(W),v=this.spot(s);return [grip('b',g.X(v),g.Y(clamp(s.b+s.n*v,.05,2.85)),'Line of equal mass',this.left(s).length+' materials above it')]},
 move(s,id,x,y,W){const v=(330-y)/280*2.9,r=(x-PAD)/(W-2*PAD+20)*1.95-.5;return {...s,b:clamp(snap(v-s.n*r,.01),-.6,2.3)}},
 says(s){const L=this.left(s),f=(s.n===1?'E/ρ':s.n===2?'√E/ρ':'∛E/ρ');return `All materials on the line need the same mass for a ${['rod','beam','plate'][s.n-1]} of the same stiffness (${f}). ${L.length?`Above it: ${L.map(m=>m[0].toLowerCase()).join(', ')}.`:'No material is above it.'}`},
 goals:[{text:'Rod: move the line until only two materials are left.',done(s){return s.n===1&&chartLab.left(s).length===2}},{text:'Beam: find the last three. Which cheap one is among them?',done(s){return s.n===2&&chartLab.left(s).length===3}},{text:'Plate: find the single best one.',done(s){return s.n===3&&chartLab.left(s).length===1}}],
};

// The complementary error function, to about seven digits
export const erfc=x=>{const t=1/(1+.5*x);return t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))};
const skinLab={
 title:'Let carbon into the skin of a gear',hint:'Drag the two sliders: the time and the temperature.',height:()=>450,start:{t:4,T:930},demo:u=>({t:snap(mix(1,24,wave(u)),.5),T:930}),
 facts({t,T}){const D=2.3e-5*Math.exp(-148000/(8.314*(T+273)))*1e6,l=Math.sqrt(D*t*3600),c=x=>.15+.95*erfc(x/(2*l));let a=0,b=10;for(let i=0;i<40;i++){const m=(a+b)/2;c(m)>.4?a=m:b=m}return {D,l,c,depth:a}},
 rails:W=>[rail(1,24,W),rail(850,1000,W)],
 draw(s,W){
  const f=this.facts(s),[A,B]=this.rails(W),X=x=>PAD+x/2.6*(W-2*PAD+20),Y=c=>214-c*150,p=Array.from({length:53},(_,i)=>[X(i/20),Y(f.c(i/20))]);let o='';for(let i=0;i<40;i++)o+=`<rect x="${n(X(i*.065))}" y="224" width="${n((W-2*PAD+20)/40+.6)}" height="20" fill="${WARM}" fill-opacity="${n(clamp((f.c(i*.065)-.1)/1,0,1))}"/>`;
  o+=line(PAD,214,W-PAD+20,214,INK,1.4)+line(PAD,214,PAD,40,INK,1.4)+area([[PAD,214],...p,[W-PAD+20,214]],WARM,.12)+pathOf(p,WARM,2.6)+line(PAD,Y(.4),X(Math.min(2.6,f.depth)),Y(.4),MUTED,1.3,dash)+line(X(Math.min(2.6,f.depth)),Y(.4),X(Math.min(2.6,f.depth)),214,BLUE,2,dash);
  for(const x of [0,1,2])o+=text(X(x),262,x,'middle',MUTED);for(const c of [.4,.8])o+=text(PAD-7,Y(c)+4,c,'end',MUTED);
  return o+text(PAD,26,'Carbon in %','start',MUTED)+text(W-PAD+20,280,'Depth in mm','end',MUTED)+tag(X(Math.min(2.4,f.depth))+36,Y(.4)-14,num(f.depth,2)+' mm hard',BLUE,W)+A.draw(326,'Time in the carbon gas',num(s.t)+' h','1 h','24 h')+B.draw(404,'Temperature',num(s.T,0)+' °C','850 °C','1000 °C');
 },
 grips(s,W){const [A,B]=this.rails(W);return [grip('t',A.at(s.t),326,'Time',num(s.t)+' h'),grip('T',B.at(s.T),404,'Temperature',num(s.T,0)+' °C')]},
 move(s,id,x,y,W){const [A,B]=this.rails(W);return id==='t'?{...s,t:clamp(snap(A.of(x),.5),1,24)}:{...s,T:clamp(snap(B.of(x),5),850,1000)}},
 says(s){const f=this.facts(s);return `Above 0.4% of carbon, the skin becomes hard when you quench it. This holds down to ${num(f.depth,2)} mm. The depth grows with √(Dt) = ${num(f.l,2)} mm. D depends strongly on the temperature: here it is ${num(f.D*1e6,1)} × 10⁻¹² m²/s.`},
 goals:[{text:'Stay at 930 °C and make the hard skin twice as deep as after 4 hours.',done(s){return s.T===930&&Math.abs(s.t-16)<=.5}},{text:'Reach 1 mm in at most 8 hours.',done(s){return s.t<=8&&skinLab.facts(s).depth>=1}}],
};

const HOT=800,MS=230,startOf=T=>10**(Math.log10(.8)+(T>540?8.2e-5:2.8e-5)*(T-540)**2)/(T>=715?1e-9+clamp((727-T)/12,0,1):1);
const noseLab={
 title:'Race against the pearlite',hint:'Drag the point on the curve to change the speed of cooling. Drag its end to choose the temperature of the bath.',height:()=>400,start:{q:.5,B:600},
 demo:u=>({q:snap(mix(-1,1.5,wave(u)),.05),B:100}),
 path({q,B},t){return B+(HOT-B)*Math.exp(-t/10**q)},
 facts(s){let sum=0,at=null,end=null,tm=null,last=0;for(let i=0;i<=180;i++){const t=10**(-1.5+i/180*6.5),T=this.path(s,t);if(T<=MS+.5){tm=t;break}if(T<727)sum+=(t-last)/startOf(T);last=t;if(at===null&&sum>=1)at={t,T};if(sum>=10){end={t,T};break}}
  const done=at?clamp((Math.min(sum,10)-1)/9,0,1):0;return {at,end,tm,done:end?1:done,kind:at?(at.T>=550?'pearlite':'bainite'):null}},
 geo:W=>({X:t=>PAD+(Math.log10(Math.max(t,.1))+1)/6*(W-2*PAD+20),Y:T=>40+(800-T)*.34}),
 draw(s,W){
  const g=this.geo(W),f=this.facts(s),A=[],B=[],p=[];for(let T=715;T>=MS;T-=5){const t=startOf(T);if(t<1e5)A.push([g.X(t),g.Y(T)]);if(t*10<1e5)B.push([g.X(t*10),g.Y(T)])}for(let i=0;i<=120;i++){const t=10**(-1+i/120*6);p.push([g.X(t),g.Y(this.path(s,t))])}
  let o=area([...A,...[...B].reverse()],BLUE,.13)+pathOf(A,BLUE,2.4)+pathOf(B,BLUE,1.6)+line(PAD,g.Y(727),W-PAD+20,g.Y(727),MUTED,1.3,dash)+line(PAD,g.Y(MS),W-PAD+20,g.Y(MS),INK,1.4,dash)+line(PAD,40,PAD,g.Y(100),INK,1.4)+line(PAD,g.Y(100),W-PAD+20,g.Y(100),INK,1.4);
  o+=text(W-PAD+18,g.Y(727)-7,'austenite is stable above','end',MUTED)+text(PAD+8,g.Y(MS)+18,'martensite forms below','start',INK)+text(g.X(3000),g.Y(655),'pearlite','middle',BLUE)+text(g.X(3000),g.Y(400),'bainite','middle',BLUE);for(const T of [200,400,600,800])o+=text(PAD-7,g.Y(T)+4,T,'end',MUTED);for(const [t,l] of [[1,'1 s'],[60,'1 min'],[3600,'1 h']])o+=text(g.X(t),g.Y(100)+18,l,'middle',MUTED);
  o+=pathOf(p,WARM,3);if(f.at)o+=glow(g.X(f.at.t),g.Y(f.at.T),BLUE);const m=1-f.done,M=s.B<=MS-60;return o+bar(W,340,f.kind==='bainite'?'Bainite':'Pearlite',f.done,BLUE,num(f.done*100,0)+'%')+bar(W,386,M?'Martensite':'Not changed yet',m,WARM,num(m*100,0)+'%');
 },
 grips(s,W){const g=this.geo(W),t=10**s.q*Math.LN2;return [grip('q',g.X(t),g.Y((HOT+s.B)/2),'Speed of cooling',`half of the way in ${num(t,t<1?2:0)} s`),grip('B',W-PAD+20,g.Y(s.B),'Temperature of the bath',num(s.B,0)+' °C')]},
 move(s,id,x,y,W){return id==='B'?{...s,B:clamp(snap(800-(y-40)/.34,10),100,700)}:{...s,q:clamp(snap((x-PAD)/(W-2*PAD+20)*6-1-Math.log10(Math.LN2),.05),-.8,3)}},
 says(s){const f=this.facts(s);return `Simplified curves for a steel with 0.8% of carbon. ${!f.at?(f.tm?'The curve passes in front of the nose. The carbon has no time to move, so all of it becomes martensite.':'It has not started to change yet.'):f.end?`At about ${num(f.at.T,0)} °C, the change starts, and it ends before the steel gets colder. The result is ${f.at.T>650?'coarse, soft pearlite':f.kind==='pearlite'?'fine pearlite':'bainite, strong and tough'}.`:`It cuts the first curve, but not the second one. So you get a mixture.`}`},
 goals:[{text:'Get past the nose: make martensite only.',done(s){const f=noseLab.facts(s);return !f.at&&f.tm!==null&&s.B<=170}},{text:'Make bainite only: fast to the bath, then wait.',done(s){const f=noseLab.facts(s);return f.kind==='bainite'&&f.done===1}},{text:'Make soft, coarse pearlite.',done(s){const f=noseLab.facts(s);return f.kind==='pearlite'&&f.done===1&&f.at.T>650}}],
};

const creepLab={
 title:'Heat eats the life of a pipe',hint:'Drag the point to change the temperature. Drag the slider to change the stress.',height:()=>410,start:{T:850,s:100},demo:u=>({T:snap(mix(800,940,wave(u)),1),s:100}),
 life:({T,s})=>(30000-4500*Math.log10(s))/T-20,
 word(L){const h=10**L;return h<48?num(h,h<10?1:0)+' h':h<17532?num(h/24,0)+' days':h<8.8e6?num(h/8766,0)+' years':'over 1000 years'},
 geo:W=>({X:T=>PAD+(T-780)/180*(W-2*PAD),Y:L=>268-clamp(L,0,8)*28}),
 draw(s,W){
  const g=this.geo(W),R=rail(40,200,W),L=this.life(s),p=[];for(let T=780;T<=960;T+=3){const v=this.life({...s,T});if(v>=0&&v<=8)p.push([g.X(T),g.Y(v)])}let o=line(PAD,268,W-PAD,268,INK,1.4)+line(PAD,268,PAD,40,INK,1.4)+text(PAD,26,'Life in hours','start',MUTED)+text(W-PAD,308,'Temperature in kelvin','end',MUTED);
  for(const [v,l] of [[0,'1'],[2,'100'],[4,'10⁴'],[6,'10⁶']])o+=text(PAD-7,g.Y(v)+4,l,'end',MUTED)+line(PAD,g.Y(v),W-PAD,g.Y(v),'var(--line)',1);for(const T of [800,850,900,950])o+=text(g.X(T),286,T,'middle',MUTED);
  return o+pathOf(p,WARM,2.8)+line(g.X(s.T),g.Y(L),g.X(s.T),268,BLUE,1.4,dash)+tag(g.X(s.T)+(s.T>880?-56:58),g.Y(L)-14,this.word(L),BLUE,W)+R.draw(364,'Stress in the wall',num(s.s,0)+' MPa','40 MPa','200 MPa');
 },
 grips(s,W){const g=this.geo(W);return [grip('T',g.X(s.T),g.Y(this.life(s)),'Temperature',num(s.T,0)+' K'),grip('s',rail(40,200,W).at(s.s),364,'Stress',num(s.s,0)+' MPa')]},
 move(s,id,x,y,W){return id==='T'?{...s,T:clamp(snap(780+(x-PAD)/(W-2*PAD)*180,1),780,960)}:{...s,s:clamp(snap(rail(40,200,W).of(x),2),40,200)}},
 says(s){const L=this.life(s),d=10**(L-this.life({...s,T:s.T+10}));return `T(20 + log t) = ${num(30000-4500*Math.log10(s.s),0)} for ${num(s.s,0)} MPa in this example. At ${num(s.T,0)} K (${num(s.T-273,0)} °C), the pipe lasts about ${this.word(L)}. Ten degrees more would divide its life by ${num(d,1)}.`},
 goals:[{text:'Keep 100 MPa. How much hotter than 850 K costs nine tenths of the life?',done:s=>s.s===100&&Math.abs(s.T-886)<=2},{text:'At 900 K, find a stress that gives at least 20 years.',done(s){return s.T>=900&&10**creepLab.life(s)>=175320}}],
};

const DICE=(r=>Array.from({length:60},()=>clamp(r(),.004,.985)))(chance(20));
const flawLab={
 title:'Sixty ceramic bars, one weakest link',hint:'Drag the two sliders: the stress, and the size of each bar.',height:()=>470,start:{s:250,V:1,m:8},presets:[['Common ceramic, m = 8',{m:8}],['Very even ceramic, m = 20',{m:20}]],demo:u=>({s:snap(mix(150,480,wave(u)),2),V:1,m:8}),
 facts({s,V,m}){return {P:Math.exp(-V*(s/400)**m),broken:DICE.map(u=>s>400*(-Math.log(u)/V)**(1/m))}},
 rails:W=>[rail(100,500,W),rail(1,20,W)],
 draw(s,W){
  const f=this.facts(s),[A,B]=this.rails(W),cols=12,dx=(W-40)/cols,X=v=>PAD+(v-100)/400*(W-2*PAD),Y=P=>310-P*92;let o='';f.broken.forEach((b,i)=>{const x=20+(i%cols+.5)*dx,y=30+Math.floor(i/cols)*31,w=dx*.33,h=4+Math.cbrt(s.V)*2.2;o+=b?rect(x-w-2,y-h/2-2,w-1,h,WARM,.6)+rect(x+3,y-h/2+2,w-1,h,WARM,.6):rect(x-w,y-h/2,2*w,h,BLUE,.3)});
  const p=Array.from({length:81},(_,i)=>[X(100+i*5),Y(this.facts({...s,s:100+i*5}).P)]);o+=line(PAD,310,W-PAD,310,MUTED,1.2)+pathOf(p,BLUE,2.6)+line(X(s.s),Y(f.P),X(s.s),310,WARM,1.4,dash)+glow(X(s.s),Y(f.P),WARM)+text(PAD,202,'Share that should survive','start',MUTED)+text(PAD-7,Y(1)+4,'1','end',MUTED)+text(PAD-7,314,'0','end',MUTED);
  return o+A.draw(364,'Stress',num(s.s,0)+' MPa','100 MPa','500 MPa')+B.draw(432,'Volume of each bar',num(s.V,0)+' ×','1','20');
 },
 grips(s,W){const [A,B]=this.rails(W);return [grip('s',A.at(s.s),364,'Stress',num(s.s,0)+' MPa'),grip('V',B.at(s.V),432,'Volume',num(s.V,0)+' times')]},
 move(s,id,x,y,W){const [A,B]=this.rails(W);return id==='s'?{...s,s:clamp(snap(A.of(x),2),100,500)}:{...s,V:clamp(snap(B.of(x),1),1,20)}},
 says(s){const f=this.facts(s),k=f.broken.filter(Boolean).length;return `The rule expects that ${num(f.P*100,0)}% survive. In this sample of 60, ${k} broke. The bars look the same, but each has its own worst flaw. ${s.V>1?'A larger bar has a larger chance of a bad one.':''}`},
 goals:[{text:'Find the stress at which about half of the small bars break.',done(s){const k=flawLab.facts(s).broken.filter(Boolean).length;return s.V===1&&k>=28&&k<=32}},{text:'Keep 250 MPa and break a quarter of the bars only by their size.',done(s){return s.s===250&&s.V>1&&flawLab.facts(s).broken.filter(Boolean).length>=15}},{text:'Choose the even ceramic and find the highest stress at which no small bar breaks.',done(s){const c=q=>flawLab.facts({...s,s:q}).broken.some(Boolean);return s.m===20&&s.V===1&&!c(s.s)&&c(s.s+8)}}],
};

const bowLab={
 title:'Particles hold a dislocation',hint:'Drag a particle to change the distance. Drag the slider to change the shear stress.',height:()=>400,start:{L:80,t:40},demo:u=>({L:80,t:snap(130*wave(u),2)}),
 facts({L,t}){const max=7830/L,x=t/max;return {max,free:x>=1,h:x>=1?L/2:L/2*(x<1e-6?0:(1-Math.sqrt(1-x*x))/x)}},
 draw(s,W){
  const f=this.facts(s),R=rail(0,250,W),k=.95,d=s.L*k,y=150,x=W*.36,P=[-2,-1,0,1,2].map(i=>y+(i+.5)*d).filter(v=>v>14&&v<290),r=(d*d/4+(f.h*k)**2)/(2*Math.max(.01,f.h*k));let o='';
  const arc=(a,b)=>{const h=f.h*k,p=[];for(let i=0;i<=20;i++){const v=mix(a,b,i/20),q=v-(a+b)/2;p.push([x+(h<.05?0:Math.sqrt(Math.max(0,r*r-q*q))-(r-h)),v])}return p};
  if(!f.free){const e=[...P];if(e.length)e.unshift(e[0]-d),e.push(e.at(-1)+d);for(let i=1;i<e.length;i++)o+=pathOf(arc(e[i-1],e[i]).filter(q=>q[1]>6&&q[1]<296),BLUE,3)}
  else{o+=line(x+W*.3,8,x+W*.3,294,BLUE,3);for(const v of P)o+=ball(x,v,14,'none',0,BLUE,2.6);for(const v of [60,150,240])o+=arrow(x+W*.3+6,v,x+W*.3+34,v,BLUE,2)}
  for(const v of P)o+=ball(x,v,7,WARM,.95,WARM);if(P.length>1)o+=line(x-26,P[0],x-26,P[1],MUTED,1.4)+text(x-33,(P[0]+P[1])/2+5,num(s.L,0)+' nm','end',MUTED);
  return o+text(W-14,24,f.free?'It passes and leaves loops':'It bows between them','end',f.free?WARM:INK)+R.draw(352,'Shear stress',num(s.t,0)+' MPa','0','250 MPa')+line(R.at(Math.min(250,f.max)),338,R.at(Math.min(250,f.max)),366,WARM,3);
 },
 grips(s,W){const d=s.L*.95;return [grip('L',W*.36,150+d/2,'Distance of the particles',num(s.L,0)+' nm'),grip('t',rail(0,250,W).at(s.t),352,'Shear stress',num(s.t,0)+' MPa')]},
 move(s,id,x,y,W){return id==='L'?{...s,L:clamp(snap((y-150)*2/.95,2),30,200)}:{...s,t:clamp(snap(rail(0,250,W).of(x),2),0,250)}},
 says(s){const f=this.facts(s);return `Gb = 27 GPa × 0.29 nm = 7.8 N/m. With ${num(s.L,0)} nm between the particles, the line gets through at Gb/L = ${num(f.max,0)} MPa. ${f.free?'It has passed. Each particle keeps a loop, which makes it harder for the next line.':'Below this stress, the line only bows, and it goes back when the load is gone.'}`},
 goals:[{text:'Let the dislocation pass the particles at 80 nm.',done(s){return s.L===80&&bowLab.facts(s).free}},{text:'Make a metal that holds the line at 200 MPa.',done(s){return s.t>=200&&!bowLab.facts(s).free}}],
};
export const metalLabs={'metal-slide':slideLab,'metal-cool':coolLab,'metal-cell':cellLab,'metal-iron':ironLab,'metal-soft':softLab,'metal-chart':chartLab,'metal-skin':skinLab,'metal-nose':noseLab,'metal-creep':creepLab,'metal-flaws':flawLab,'metal-bow':bowLab};
