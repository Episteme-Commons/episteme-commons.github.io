// Figures to play with for the strength of gear teeth and for helical gears.
import {pen} from '../pen.mjs';
import {clamp,snap,mix,num} from './beam.mjs';
import {wave,area,rect,bar} from './bend.mjs';
import {kit,unit} from './kit.mjs';
const {line,arrow,text,pathOf,n,INK,BLUE,WARM,MUTED,dash}=pen;
const range=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
const box=(x0,y0,w,h)=>line(x0,y0,x0+w,y0,INK,1.6)+line(x0,y0,x0,y0-h,INK,1.6);
const dot=(x,y,c,r=5)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${INK}"/>`;
const fill=(P,c,o=.4)=>P.length>2?`<path d="M${P.map(p=>n(p[0])+' '+n(p[1])).join('L')}Z" fill="${c}" fill-opacity="${o}" stroke="none"/>`:'';

const nm=unit(''),mm=unit(' mm'),deg=v=>v+'°',rad=v=>v*Math.PI/180;
export const lewis=z=>.154-.912/z;
const tooth=(x,y,h,w,c,o)=>{const P=[[x-w*.62,y],[x-w*.5,y-h*.25],[x-w*.42,y-h*.6],[x-w*.22,y-h],[x+w*.22,y-h],[x+w*.42,y-h*.6],[x+w*.5,y-h*.25],[x+w*.62,y]];return fill(P,c,o)+pathOf(P,INK,1.8)};

const footLab=kit([['m',2,8,256,'Module',mm,1],['z',14,80,306,'Number of teeth',nm,2],['b',20,80,356,'Width',mm,5]],{
 title:'A tooth is a short beam',hint:'Make the teeth larger. The tooth carries 3000 N.',H:382,start:{m:3,z:20,b:20},demo:u=>({m:2+Math.round(6*wave(u)),z:20,b:30}),
 facts:({m,z,b})=>{const y=lewis(z),s=3000/(b*Math.PI*m*y);return {y,Y:Math.PI*y,s,d:m*z}},
 pic(s,W,f){const h=2.25*s.m*7.2,w=Math.PI*s.m/2*7.2*(.8+.4*f.y/.14),x=112,y=166;return fill([[20,y],[210,y],[210,y+14],[20,y+14]],BLUE,.3)+line(20,y,x-w*.62,y,INK,1.8)+line(x+w*.62,y,210,y,INK,1.8)+tooth(x,y,h,w,BLUE,.3)+dot(x-w*.6,y-2,WARM,3+Math.min(7,f.s/40))+dot(x+w*.6,y-2,WARM,3+Math.min(7,f.s/40))+arrow(x-w*.22-54,y-h+4,x-w*.22-3,y-h+4,WARM,3)+text(W-8,40,`Y = ${num(f.Y,2)}`,'end',INK)+text(W-8,62,`d = ${f.d} mm`,'end',MUTED)+bar(W,212,'Stress at the foot, limit 150 MPa',f.s/150,f.s>150?WARM:BLUE,num(f.s,0)+' MPa')},
 talk:(s,f)=>`Y holds the shape of the tooth. With more teeth, the foot is wider, so Y grows a little. Speed adds shocks that this picture leaves out.`,
 goals:[['Bring the stress below 100 MPa, with a gear of at most 80 mm.',(s,f)=>f.s<100&&f.d<=80],['Stay below 150 MPa with a module of 2 mm.',(s,f)=>s.m===2&&f.s<150]]});

const weakLab=kit([['p',100,300,256,'Limit of the pinion steel',v=>v+' MPa',10],['g',50,250,306,'Limit of the wheel',v=>v+' MPa',10],['z',14,40,356,'Teeth of the pinion',nm,2]],{
 title:'Which gear breaks first?',hint:'Change the materials. The wheel has three times as many teeth.',H:382,start:{p:120,g:120,z:18},demo:u=>({p:snap(mix(100,220,wave(u)),10),g:120,z:18}),
 facts:({p,g,z})=>({a:p*lewis(z),b:g*lewis(3*z),yp:lewis(z),yg:lewis(3*z)}),
 pic(s,W,f){const B=(y,name,v,yy,c)=>text(24,y,name,'start',INK)+text(W-24,y,`${v} × ${num(yy,3)} = ${num(v*yy,1)}`,'end',c)+rect(24,y+8,(W-48)*Math.min(1,v*yy/45),16,c,.6);const w=f.a<f.b;
  return B(40,'pinion',s.p,f.yp,w?WARM:BLUE)+B(92,'wheel',s.g,f.yg,w?BLUE:WARM)+text(24,156,'limit × y: the smaller one breaks first','start',MUTED)+bar(W,212,w?'The pinion decides':'The wheel decides',Math.min(f.a,f.b)/Math.max(f.a,f.b),WARM,num(100*Math.min(f.a,f.b)/Math.max(f.a,f.b),0)+'% of the other')},
 talk:(s,f)=>Math.abs(f.a/f.b-1)<.03?'Both are equally strong. No metal is wasted.':'Module, width and force are the same for both. So only limit × y differs. With the same steel, the pinion is always weaker.',
 goals:[['Let the wheel be the weaker one.',(s,f)=>f.b<f.a*.97],['Make both equally strong (within 3%).',(s,f)=>Math.abs(f.a/f.b-1)<.03]]});

const helLab=kit([['b',0,45,266,'Helix angle',deg,1],['z',10,40,316,'Number of teeth',nm,1]],{
 title:'Slanted teeth',hint:'Slant the teeth. The cutter has a module of 4 mm.',H:342,start:{b:5,z:14},demo:u=>({b:Math.round(40*wave(u)),z:16}),
 facts:({b,z})=>{const c=Math.cos(rad(b));return {mt:4/c,d:4*z/c,zv:z/c**3,Fa:Math.tan(rad(b))}},
 pic(s,W,f){const x=24,y=26,w=150,h=84,t=Math.tan(rad(s.b))*h,p=22;let o=rect(x,y,w,h,BLUE,.15);for(let i=-6;i<12;i++){let a=[x+i*p,y+h],b=[x+i*p+t,y];const at=X=>{const k=(X-a[0])/(b[0]-a[0]);return [X,a[1]+k*(b[1]-a[1])]};if(a[0]>x+w||b[0]<x)continue;if(a[0]<x){if(Math.abs(t)<1e-6)continue;a=at(x)}if(b[0]>x+w)b=at(x+w);o+=line(...a,...b,INK,1.8)}
  return o+arrow(x+w/2,y+h+46,x+w/2,y+h+8,WARM,2.4)+(s.b?arrow(x+w/2,y+h+46,x+w/2+f.Fa*50+6,y+h+46,BLUE,2.4):'')+text(x+w+12,46,`d = ${num(f.d,1)} mm`,'start',INK)+text(x+w+12,70,`mt = ${num(f.mt,2)} mm`,'start',INK)+text(x+w+12,98,'thrust',  'start',BLUE)+text(x+w+12,116,`${num(100*f.Fa,0)}% of Ft`,'start',BLUE)+bar(W,216,'Teeth that the cutter feels',Math.min(1,f.zv/60),f.zv<17.1?WARM:BLUE,num(f.zv,1))},
 talk:(s,f)=>f.zv<17.1?'Below 17.1 teeth, a cutter of 20° digs into the foot.':'The slanted tooth has the shape of a tooth on a larger gear, with z/cos³β teeth. So it is stronger and needs no shift of the cutter. The price is the thrust.',
 goals:[['Cut 14 teeth without undercut.',(s,f)=>s.z===14&&f.zv>=17.1],['Get 30 virtual teeth or more, with a thrust below 40%.',(s,f)=>f.zv>=30&&f.Fa<.4]]});

export const toothLabs={'tooth-foot':footLab,'tooth-weak':weakLab,'tooth-helix':helLab};
