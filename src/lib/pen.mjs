// Lines, arrows and texts for all drawings.
export const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const INK='var(--ink)',BLUE='var(--accent)',WARM='var(--warm)',MUTED='var(--muted)';
const n=x=>Number(x.toFixed(1));
const line=(x1,y1,x2,y2,c=INK,w=2,extra='')=>`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
export const dash='stroke-dasharray="5 5"';
const text=(x,y,t,anchor='middle',c=INK)=>t===undefined?'':`<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" style="fill:${c}">${esc(t)}</text>`;
const head=(x,y,a,c)=>`<path d="M${n(x)} ${n(y)}l${n(-10*Math.cos(a)+4.5*Math.sin(a))} ${n(-10*Math.sin(a)-4.5*Math.cos(a))}l${n(-9*Math.sin(a))} ${n(9*Math.cos(a))}Z" fill="${c}"/>`;
const arrow=(x1,y1,x2,y2,c=BLUE,w=3)=>{const a=Math.atan2(y2-y1,x2-x1);return line(x1,y1,x2-7*Math.cos(a),y2-7*Math.sin(a),c,w)+head(x2,y2,a,c)};
const both=(x1,y1,x2,y2,c=MUTED)=>{const a=Math.atan2(y2-y1,x2-x1);return line(x1,y1,x2,y2,c,1.3)+head(x1,y1,a+Math.PI,c)+head(x2,y2,a,c)};
const curl=(x,y,r,from,to,c=WARM)=>{const P=d=>[x+r*Math.cos(d*Math.PI/180),y+r*Math.sin(d*Math.PI/180)],[a,b]=P(from),[p,q]=P(to),s=to>from?1:-1;
 return `<path d="M${n(a)} ${n(b)}A${r} ${r} 0 ${Math.abs(to-from)>180?1:0} ${s>0?1:0} ${n(p)} ${n(q)}" stroke="${c}" stroke-width="3" fill="none"/>`+head(p+4*Math.cos((to+90*s)*Math.PI/180),q+4*Math.sin((to+90*s)*Math.PI/180),(to+90*s)*Math.PI/180,c)};
const twist=(x,flip)=>flip?`<g transform="translate(0 210) scale(1 -1)">${twist(x)}</g>`:`<path d="M${x-3} 139A10 36 0 1 0 ${x-3} 71" transform="rotate(180 ${x} 105)" stroke="${WARM}" stroke-width="3" fill="none"/>`+head(x-7,75,2.5,WARM);
const box=(x,y,w,h,extra='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2" ${extra}/>`;
const minus=t=>/^[-−]/.test(String(t));
const bare=t=>String(t).replace(/^[-−]/,'');
const pathOf=(pts,c,w=2.5,extra='')=>`<path d="M${pts.map(([x,y])=>n(x)+' '+n(y)).join('L')}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;

export const pen={line,arrow,both,curl,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash,head,minus,bare,twist};
