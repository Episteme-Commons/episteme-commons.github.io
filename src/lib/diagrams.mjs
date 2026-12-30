// Still drawings for lessons and questions. A question names a drawing and its labels:
// {"draw":"element","args":{"sx":"{12*a} MPa"}}. The page itself builds the SVG, so banks hold no markup.
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const INK='var(--ink)',BLUE='var(--accent)',WARM='var(--warm)',MUTED='var(--muted)';
const n=x=>Number(x.toFixed(1));
const line=(x1,y1,x2,y2,c=INK,w=2,extra='')=>`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
const dash='stroke-dasharray="5 5"';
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

export const pen={line,arrow,both,curl,twist,box,text,pathOf,n,INK,BLUE,WARM,MUTED,dash};
// Places of the truss joints on the figure, in one scale for both directions.
export const trussPlan=nodes=>{const N=nodes.split(' / ').map(p=>p.split(' ').map(Number)),X=N.map(p=>p[0]),Y=N.map(p=>p[1]),x0=Math.min(...X),y1=Math.max(...Y),k=Math.min(280/(Math.max(...X)-x0),170/(y1-Math.min(...Y))),pad=60+(280-k*(Math.max(...X)-x0))/2;
 return {N,at:i=>[pad+(N[i][0]-x0)*k,58+(y1-N[i][1])*k],hi:58,list:t=>String(t).split(',').map(x=>x.trim()).filter(Boolean)}};
// Places on a rig, in one scale for both directions. Every list holds numbers first, then a label.
const rows=(t,k)=>String(t??'').split(' / ').filter(Boolean).map(r=>{const p=r.split(' ');return [...p.slice(0,k).map(v=>Number(v.replace('−','-'))),p.slice(k).join(' ')]});
export function rigPlan({bars,ropes,solid,round,wheels,sup,P,joint,marks}){
 const pts=[...[bars,ropes,solid].flatMap(t=>rows(t,4).flatMap(r=>[[r[0],r[1]],[r[2],r[3]]])),...[...rows(round,3),...rows(wheels,3)].flatMap(([x,y,r])=>[[x-r,y-r],[x+r,y+r]]),...[sup,P,marks].flatMap(t=>rows(t,2))],X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=Math.min(230/(x1-x0||1),165/(y1-y0||1)),px=195-(x0+x1)/2*k;
 return {k,rows,low:62+(y1-y0)*k,at:(x,y)=>[px+x*k,62+(y1-y)*k],joint:joint?rows(joint,2)[0].slice(0,2):null};
}
const say=x=>String(x);
export const crankPlan=({r,l,angle})=>{r=Number(r);l=Number(l);const a=Number(angle)*Math.PI/180,b=r*Math.cos(a)+Math.sqrt(l*l-(r*Math.sin(a))**2),up=Math.abs(Math.cos(a))>.05?Math.abs(b*Math.tan(a)):0,k=Math.min(235/(r+l),up?190/up:999),y=Math.max(k*r+24,Math.min(200,k*up+16)),O=[82,y];return {O,k,A:[82+k*r*Math.cos(a),y-k*r*Math.sin(a)],B:[82+k*b,y],b}};
export const slidePlan=({foot,tall})=>{const k=170/Math.hypot(foot,tall);return {k,A:[90+k*foot,209],B:[93,212-k*tall]}};
// Steel part of the iron-carbon diagram: carbon in % to the right, temperature in °C upwards.
export const ironPlan={X:c=>56+c*160,Y:T=>28+(950-T)*.5,hot:c=>c<=.77?912-c*185/.77:Math.min(950,727+(c-.77)*312)};
// Grains of a slowly cooled steel. first: share of the phase that forms first; rest: 0 austenite, 1 pearlite.
export const grains=(c,first,rest,x=316,y=106)=>{const H=9.5,cells=[];for(let r=-3;r<=3;r++)for(let q=-3;q<=3;q++){const s=-q-r;if(Math.max(Math.abs(q),Math.abs(r),Math.abs(s))<=3)cells.push([q,r])}
 const N=cells.length,order=cells.map((_,i)=>i*17%N),many=Math.round(first*N);let o='';
 cells.forEach(([q,r],i)=>{const a=x+H*1.732*(q+r/2),b=y+H*1.5*r,pts=Array.from({length:6},(_,j)=>[a+H*Math.sin(j*Math.PI/3),b-H*Math.cos(j*Math.PI/3)]),one=order[i]<many;
  o+=`<path d="M${pts.map(p=>p.map(n).join(' ')).join('L')}Z" fill="${one?(c<=.77?'var(--paper)':INK):BLUE}" fill-opacity="${one?1:rest?.12:.35}" stroke="${INK}" stroke-width="1"/>`;if(!one&&rest)for(const d of [-4,0,4])o+=line(a-5,b+d+2,a+5,b+d-2,INK,1.3)});return o};
// One body on the ramp of a race; u is its share of the way.
export const roller=(kind,u,y)=>{const a=Math.atan2(46,290),x=52+262*u,q=y+22+(x-40)*46/290,r=13,cx=x+r*Math.sin(a),cy=q-r*Math.cos(a)-1,t=262*u/r;
 return kind==='block'?`<g transform="rotate(${n(a*180/Math.PI)} ${n(x)} ${n(q)})">${box(x-13,q-20,26,19)}</g>`:`<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${BLUE}" fill-opacity="${kind==='ring'?0:.25}" stroke="${kind==='ring'?BLUE:INK}" stroke-width="${kind==='ring'?5:2}"/>`+line(cx,cy,cx+10*Math.cos(t),cy+10*Math.sin(t),INK,kind==='ring'?0:2)};
// Ideal-gas cycles and single processes, with p = v = T = 1 at the start. Kinds of a step: s without heat, v and p at constant volume and pressure, T at constant temperature.
export function gasPlan({kind,r='8',rc='2',ra='1.5',rp='8',t,k='1.4'}){
 const K=Number(k),R=Number(r),RC=Number(rc),RP=Number(rp),A=Number(ra),q=x=>x**K;let P;
 if(kind==='otto'){const a=t?Number(t)/R**(K-1):2.2;P=[[1,1,'s'],[q(R),1/R,'v'],[a*q(R),1/R,'s'],[a,1,'v']]}
 else if(kind==='diesel')P=[[1,1,'s'],[q(R),1/R,'p'],[q(R),RC/R,'s'],[q(RC),1,'v']];
 else if(kind==='dual')P=[[1,1,'s'],[q(R),1/R,'v'],[A*q(R),1/R,'p'],[A*q(R),RC/R,'s'],[A*q(RC),1,'v']];
 else if(kind==='brayton'){const v2=RP**(-1/K),T2=RP*v2,T3=t?Number(t):T2*2,v3=T3/RP;P=[[1,1,'s'],[RP,v2,'p'],[RP,v3,'s'],[1,v3*RP**(1/K),'p']]}
 else if(kind==='carnot'){const T=Number(t??2),c=T**(1/(K-1));P=[[1,1,'T'],[2,.5,'s'],[2*T**(K/(K-1)),.5/c,'T'],[T**(K/(K-1)),1/c,'s']]}
 else if(kind==='stirling'){const T=Number(t??2);P=[[1,1,'T'],[R,1/R,'v'],[T*R,1/R,'T'],[T,1,'v']]}
 else throw new Error('Unknown gas cycle: '+kind);
 const steps=P.map(([p,v,how],i)=>{const [p2,v2]=P[(i+1)%P.length],pts=Array.from({length:25},(_,j)=>{const u=j/24;if(how==='v')return [p+(p2-p)*u,v];if(how==='p')return [p,v+(v2-v)*u];const w=v*(v2/v)**u;return [how==='s'?p*(v/w)**K:p*v/w,w]});return {how,pts}});
 const all=steps.flatMap(x=>x.pts),S=([p,v])=>Math.log(p*v)/(K-1)+Math.log(v),m=(f,g)=>g(...all.map(f)),box=(x,w,f,lo,hi)=>q=>x+(f(q)-lo)/(hi-lo||1)*w,top=m(q=>q[0],Math.max),vt=m(q=>q[1],Math.max),s0=m(S,Math.min),s1=m(S,Math.max),Tt=m(q=>q[0]*q[1],Math.max),Tl=m(q=>q[0]*q[1],Math.min)*.4;
 return {P,steps,K,pv:q=>[30+q[1]/vt*130,164-q[0]/top*122],ts:q=>[232+(S(q)-s0)/(s1-s0||1)*108,164-(q[0]*q[1]-Tl)/(Tt-Tl)*122],piston:kind!=='brayton'};
}
const dot=(x,y,c,r)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
// Saturation lines of water (s and h) and of R134a (s): temperature in °C, liquid, vapour. Good enough to draw with.
const DOMES={s:[[0,0,9.16],[25,.37,8.56],[50,.7,8.08],[75,1.02,7.68],[100,1.31,7.36],[125,1.58,7.08],[150,1.84,6.84],[175,2.09,6.62],[200,2.33,6.43],[225,2.56,6.25],[250,2.79,6.07],[275,3.02,5.89],[300,3.25,5.7],[325,3.5,5.47],[350,3.78,5.21],[365,4.01,4.94],[374,4.41,4.41]],
 h:[[0,0,2501],[50,209,2592],[100,419,2676],[150,632,2746],[200,852,2793],[250,1085,2801],[300,1344,2749],[325,1494,2688],[350,1671,2564],[365,1817,2425],[374,2085,2085]],
 r:[[-40,0,.969],[-20,.106,.946],[0,.204,.931],[20,.301,.922],[40,.395,.915],[60,.489,.906],[80,.589,.888],[90,.645,.868],[98,.7,.835],[101,.764,.764]]};
// kind: rankine (lo, hi = saturation temperatures; t = turbine inlet; re = reheat pressure as saturation temperature; eta), carnot, fridge (lo, hi, eta) or line (hi, x)
export function steamPlan({kind='rankine',lo='45',hi='250',t,re,eta='1',x,on='s'}){
 const cold=kind==='fridge'||on==='r',D=DOMES[cold?'r':on],L=Number(lo),H=Number(hi),E=Number(eta),T3=Number(t??H);
 const at=(T,c)=>{const i=Math.max(1,D.findIndex(q=>q[0]>=T)),a=D[i-1],b=D[i]??a;return a[c]+(b[c]-a[c])*(T-a[0])/(b[0]-a[0]||1)},c=cold?1:2.1,K=T=>T+273,gas=(T0,T)=>at(T0,2)+c*Math.log(K(T)/K(T0)),hot=(T0,s)=>K(T0)*Math.exp((s-at(T0,2))/c)-273;
 const tHi=cold?112:Math.max(400,T3+20),tLo=cold?-45:0,sLo=0,sHi=on==='h'?2900:cold?1.05:9.2,S=([s,T])=>[30+(s-sLo)/(sHi-sLo)*150,168-(T-tLo)/(tHi-tLo)*142];
 const range=(a,b,f,m=16)=>Array.from({length:m+1},(_,i)=>f(a+(b-a)*i/m)),P=[],steps=[],go=(pts,how)=>{P.push(pts[0]);steps.push({pts,how})},down=(T,s,T0,how)=>{const g=at(T0,2),end=s>g?hot(T0,s):T0,sr=E<1?s+(1-E)*(cold?.18:4)*Math.log(K(T)/K(T0))*.55:s;return range(0,1,u=>[s+(sr-s)*u,T+((sr>g?hot(T0,sr):T0)-T)*u])};
 if(kind==='line');
 else if(kind==='rankine'){const a=at(L,1),dt=(H-L)*.05,p2=[a,L+dt],boil=[...range(L+dt*1.4,H,T=>[at(T,1),T]),[at(H,2),H],...(T3>H?range(H,T3,T=>[gas(H,T),T]):[])],s3=boil.at(-1)[0];go([[a,L],p2],'pump');go([p2,...boil],'boiler');
  if(re){const R=Number(re),e=down(T3,s3,R),q=e.at(-1),h=q[0]<at(R,2)?[q,[at(R,2),R],...range(R,T3,T=>[gas(R,T),T])]:range(q[1],T3,T=>[gas(R,T),T]);go(e,'turbine');go(h,'reheat');const f=down(T3,h.at(-1)[0],L);go(f,'turbine');go([f.at(-1),...(f.at(-1)[1]>L?[[at(L,2),L]]:[]),[a,L]],'condenser')}
  else{const f=down(T3,s3,L);go(f,'turbine');go([f.at(-1),...(f.at(-1)[1]>L?[[at(L,2),L]]:[]),[a,L]],'condenser')}}
 else if(kind==='carnot'){const a=at(H,1),b=at(H,2);go([[a,L],[a,H]],'compress');go([[a,H],[b,H]],'boiler');go([[b,H],[b,L]],'turbine');go([[b,L],[a,L]],'condenser')}
 else if(cold){const a=at(L,2),e=hot(H,a),sr=a+(1-E)*.18,b=at(H,1),i=(at(H,2)*0+b)+.012;go(range(0,1,u=>[a+(sr-a)*u,L+(hot(H,sr)-L)*u]),'compressor');go([...range(hot(H,sr),H,T=>[gas(H,T),T]),[b,H]],'condenser');go(range(0,1,u=>[b+(i-b)*u+.02*u,H+(L-H)*u]),'valve');go([[b+.032,L],[a,L]],'evaporator')}
 else throw new Error('Unknown steam figure: '+kind);
 const ends=kind==='line'?[[at(H,1),H],[at(H,2),H]]:null;
 return {P,steps,S,cold,ends,x:x===undefined?null:Number(x),dome:[...D.map(q=>[q[1],q[0]]),...[...D].reverse().map(q=>[q[2],q[0]])],plant:kind==='rankine'||kind==='fridge'};
}
export function plant(cold,re,live=''){
 const list=cold?{compressor:[354,94],condenser:[299,38],valve:[244,94],evaporator:[299,150]}:{pump:[244,94],boiler:[299,38],turbine:[354,94],condenser:[299,150]};
 const order=cold?['compressor','condenser','valve','evaporator']:['pump','boiler','turbine','condenser'];
 let o=`<path d="M244 38H354V150H244Z" fill="none" stroke="${BLUE}" stroke-width="2"/>`;
 for(const k of order){const [x,y]=list[k],on=k===live||k==='boiler'&&live==='reheat',name=k[0].toUpperCase()+k.slice(1);o+=`<rect x="${x-43}" y="${y-13}" width="86" height="26" rx="5" fill="var(--panel)" stroke="${on?WARM:INK}" stroke-width="${on?3:1.5}"/>`+text(x,y+4,name)}
 return o;
}
// A gas in a cylinder. go lists its steps after the start "p v": how and the new value, as in "T 0.4 / v 100". p, T, s and n1.3 aim at a volume, v aims at a pressure, line aims at "p v".
export function pathPlan({from,go,k='1.4',vmax,pmax}){
 let [p,v]=String(from).split(' ').map(Number);const K=Number(k),P=[[p,v]],steps=[];
 for(const part of String(go).split(' / ')){const [how,a,b]=part.trim().split(' '),x=Number(a),n=how==='p'?0:how==='T'?1:how==='s'?K:Number(how.slice(1)),q=how==='v'?[x,v]:how==='line'?[x,Number(b)]:[p*(v/x)**n,x];
  if(![...q].every(Number.isFinite))throw new Error('Unknown step of a gas: '+part);
  const [p0,v0]=[p,v];steps.push({how:/^n/.test(how)?'n':how,pts:Array.from({length:25},(_,i)=>{const u=i/24;return how==='v'||how==='line'?[p0+(q[0]-p0)*u,v0+(q[1]-v0)*u]:[p0*(v0/(v0+(q[1]-v0)*u))**n,v0+(q[1]-v0)*u]})});[p,v]=q;P.push(q)}
 const closed=P.length>2&&P.at(-1).every((x,i)=>Math.abs(x-P[0][i])<.004*Math.abs(P[0][i]));if(closed)P.pop();
 const all=steps.flatMap(q=>q.pts),pm=Number(pmax??Math.max(...all.map(q=>q[0]))*1.12),vm=Number(vmax??Math.max(...all.map(q=>q[1]))*1.12);
 return {P,steps,closed,S:([p,v])=>[52+v/vm*230,168-p/pm*140]};
}
// The chart of moist air at 101.3 kPa: temperature in °C to the right, water in g per kg of dry air upwards. from="T w"; go: "T 20" heats or cools without a change of water, "wet 12" cools down to this temperature and lets water drip off if needed, "spray 24" evaporates water into the air, "steam 12" adds steam up to this content, "mix T w" goes to another air.
const wetLimit=(T,phi=1)=>{const v=phi*.6112*Math.exp(17.62*T/(243.12+T));return 622*v/(101.325-v)};
export function airPlan({from,go='',tmin=0,tmax=45,wmax=28}){
 let [T,w]=String(from).split(' ').map(Number);const P=[[T,w]],steps=[];
 for(const part of go?String(go).split(' / '):[]){const [how,a,b]=part.trim().split(' '),x=Number(a);let pts,q;
  if(how==='T'){q=[x,w];pts=[[T,w],q]}else if(how==='steam'){q=[T,x];pts=[[T,w],q]}else if(how==='mix'){q=[x,Number(b)];pts=[[T,w],q]}
  else if(how==='spray'){const h=1.005*T+w/1000*(2501+1.88*T);q=[x,(h-1.005*x)/(2501+1.88*x)*1000];pts=[[T,w],q]}
  else if(how==='wet'){let d=T;while(d>x&&wetLimit(d)>w)d-=.05;pts=[[T,w],[d,w]];for(let i=1;i<=10;i++){const t=d+(x-d)*i/10;pts.push([t,Math.min(w,wetLimit(t))])}q=pts.at(-1)}
  if(!q||!q.every(Number.isFinite))throw new Error('Unknown step of moist air: '+part);
  steps.push({how,pts});[T,w]=q;P.push(q)}
 return {P,steps,S:([t,x])=>[40+(t-tmin)/(tmax-tmin)*250,170-x/wmax*146],limit:wetLimit,t0:+tmin,t1:+tmax,w1:+wmax,back:x=>+tmin+(x-40)/250*(tmax-tmin)};
}
// A way through the T-s diagram. from="T s"; go: "T s2" at constant temperature, "s T2" straight up or down, "c1.005 T2" along a curve with this specific heat, "line T s", "real T s" with losses. iso: "c T s label / …" for lines of constant pressure through a point.
export function heatPlan({from,go='',iso='',ideal,tmin=0,tmax,smin,smax}){
 let [T,s]=String(from).split(' ').map(Number);const P=[[T,s]],steps=[],list=t=>t?String(t).split(' / '):[];
 for(const part of list(go)){const [how,a,b]=part.trim().split(' '),x=Number(a),c=Number(how.slice(1)),q=how==='T'?[T,x]:how==='s'?[x,s]:how==='line'||how==='real'?[x,Number(b)]:[x,s+c*Math.log(x/T)];
  if(![...q].every(Number.isFinite))throw new Error('Unknown step in the T-s diagram: '+part);
  const [t0,s0]=[T,s];steps.push({how:/^c/.test(how)?'c':how,pts:Array.from({length:25},(_,i)=>{const u=i/24,t=t0+(q[0]-t0)*u;return /^c/.test(how)?[t,s0+c*Math.log(t/t0)]:[t,s0+(q[1]-s0)*u]})});[T,s]=q;P.push(q)}
 const closed=P.length>2&&P.at(-1).every((x,i)=>Math.abs(x-P[0][i])<.004*Math.abs(P[0][i])+.002);if(closed)P.pop();
 const all=steps.flatMap(q=>q.pts).concat(P,ideal===undefined?[]:[[Number(ideal),P[0][1]]]),ss=all.map(q=>q[1]),t0=Number(tmin),t1=Number(tmax??Math.max(...all.map(q=>q[0]))*1.12),w=Math.max(...ss)-Math.min(...ss)||1,s0=Number(smin??Math.min(...ss)-.25*w),s1=Number(smax??Math.max(...ss)+.25*w);
 const lines=list(iso).map(t=>{const [c,T,s,...l]=t.split(' ');return {c:+c,T:+T,s:+s,label:l.join(' '),at:x=>+s+Number(c)*Math.log(x/T)}});
 return {P,steps,closed,lines,S:([t,s])=>[52+(s-s0)/(s1-s0)*245,168-(t-t0)/(t1-t0)*140],back:x=>s0+(x-52)/245*(s1-s0),t0,t1,s0,s1};
}
export const cylinder=(x,c=.3)=>`<rect x="52" y="196" width="${n(x-52)}" height="26" fill="${WARM}" fill-opacity="${n(c*100)/100}"/>`+line(52,194,52,224,INK,3)+line(52,194,300,194,INK,2)+line(52,224,300,224,INK,2)+line(x+3,195,x+3,223,INK,6)+line(x+3,209,x+34,209,INK,3);
export const enginePlan=({kind='engine',H='10',L='6'})=>{const h=Number(H),l=Number(L);return {pump:kind==='pump',H:h,L:l,W:h-l,w:x=>Math.max(0,x)/Math.max(h,1e-9)*30}};
const FLOWS={turbine:'M100 78L200 48V152L100 122Z',compressor:'M100 48L200 78V122L100 152Z',pump:'M150 60A40 40 0 1 0 150.1 60Z',nozzle:'M90 56L210 84V116L90 144Z',diffuser:'M90 84L210 56V144L90 116Z',valve:'M100 76L200 124V76L100 124Z',heater:'M90 70H210V130H90Z',mixer:'M100 60H200V140H100Z',tank:'M100 50H200V150H100Z',device:'M90 62H210V138H90Z'};
const muText=m=>/\d/.test(m)?'μ = '+m:m;
const draws={
 // A round shaft. parts: "label|height|length / …"; torques: "position|label|1 or -1 / …"; wall marks at the ends.
 shaft({parts,torques='',left='',right=''}){
  const P=parts.split(' / ').map(p=>p.split('|')),len=P.reduce((q,p)=>q+Number(p[2]),0),k=230/len;let x=65,s='';const at=[x];
  for(const [l,h,w] of P){s+=box(x,105-h/2,w*k,+h)+text(x+w*k/2,170,l);x+=w*k;at.push(x)}
  s+=`<path d="M55 105H305" stroke="${MUTED}" stroke-width="1" stroke-dasharray="10 4 2 4"/>`;
  const wall=(u,g)=>line(u,60,u,150,INK,4)+[68,86,104,122,140].map(y=>line(u,y,u+g*10,y+8,INK,1.5)).join('');
  if(left)s+=wall(63,-1);if(right)s+=wall(x+2,1);
  for(const t of torques?torques.split(' / '):[]){const [i,l,g]=t.split('|');s+=twist(at[+i],g==='-1')+text(at[+i],58,l,'middle',WARM)}
  return {svg:s,size:[360,180],label:'A round shaft with its torques'}},

 // A cross-section from boxes "x y width height / …" in mm, y down from the top. The word hole after a box takes it away. notes: "x y text / …". dims: "x1 x2 label" below, sides: "y1 y2 label" at the right. axis: y of the neutral axis.
 section({parts,round,notes='',dims='',sides='',axis}){
  const P=parts?parts.split(' / ').map(p=>p.split(' ').map(Number)):[],[D,d]=round?String(round).split(' ').map(Number):[0,0];
  const W=round?D:Math.max(...P.map(p=>p[0]+p[2])),H=round?D:Math.max(...P.map(p=>p[1]+p[3])),k=Math.min(150/W,130/H),X=v=>150+(v-W/2)*k,Y=v=>16+v*k;let s='';
  for(const [x,y,w,h,hole] of P)s+=hole===undefined?box(X(x),Y(y),w*k,h*k):`<rect x="${n(X(x))}" y="${n(Y(y))}" width="${n(w*k)}" height="${n(h*k)}" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`;
  if(round)s+=`<path fill-rule="evenodd" d="M${n(X(0))} ${n(Y(D/2))}a${n(D/2*k)} ${n(D/2*k)} 0 1 0 ${n(D*k)} 0a${n(D/2*k)} ${n(D/2*k)} 0 1 0 ${n(-D*k)} 0Z${d?`M${n(X((D-d)/2))} ${n(Y(D/2))}a${n(d/2*k)} ${n(d/2*k)} 0 1 0 ${n(d*k)} 0a${n(d/2*k)} ${n(d/2*k)} 0 1 0 ${n(-d*k)} 0Z`:''}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`;
  if(axis)s+=line(X(0)-14,Y(+axis),X(W)+14,Y(+axis),WARM,2)+text(X(0)-18,Y(+axis)+5,'axis','end',WARM);
  const yb=Y(H)+16;for(const t of dims?dims.split(' / '):[]){const [a,b,...l]=t.split(' ');s+=both(X(+a),yb,X(+b),yb)+text(X((+a + +b)/2),yb+18,l.join(' '))}
  for(const t of sides?sides.split(' / '):[]){const [a,b,...l]=t.split(' '),x=X(W)+22;s+=both(x,Y(+a),x,Y(+b))+text(x+8,Y((+a + +b)/2)+5,l.join(' '),'start')}
  for(const t of notes?notes.split(' / '):[]){const [x,y,...l]=t.split(' ');s+=text(X(+x),Y(+y)+5,l.join(' '))}
  return {svg:s,size:[330,Math.ceil(yb+(dims?26:0))],label:'The cross-section of a beam'}},

 // Shear and moment lines below each other. V and M: "x:value,x:value"; notes: "V|x|value|label / M|…".
 vm({L,V,M,notes=''}){
  const pts=t=>t.split(',').map(p=>p.split(':').map(Number)),X=v=>50+Number(v)*270/Number(L);let s='',Y={};
  for(const [k,t,y0] of [['V',V,65],['M',M,175]]){if(!t)continue;const P=pts(t),h=38/Math.max(...P.map(p=>Math.abs(p[1]))),y=v=>y0-v*h;Y[k]=y;
   s+=`<path d="M${n(X(P[0][0]))} ${y0}${P.map(p=>`L${n(X(p[0]))} ${n(y(p[1]))}`).join('')}L${n(X(P.at(-1)[0]))} ${y0}Z" fill="${k==='V'?BLUE:WARM}" fill-opacity=".18" stroke="${k==='V'?BLUE:WARM}" stroke-width="2"/>`+line(50,y0,320,y0,INK,1.5)+text(36,y0+5,k,'end')}
  for(const t of notes?notes.split(' / '):[]){const [k,x,v,l]=t.split('|');s+=text(X(x),Y[k](+v)+(+v<0?16:-7),l,X(x)>280?'end':X(x)<80?'start':'middle')}
  return {svg:s,size:[360,235],label:'The shear force line and the moment line of the beam'}},

 // Three rods from a ceiling to one point.
 fan({angle,P}){
  let s=line(40,30,320,30,INK,4);const d=Math.min(134,100*Math.tan(parseFloat(angle)*Math.PI/180)),y0=130-d/Math.tan(parseFloat(angle)*Math.PI/180);s=line(40,y0,320,y0,INK,4);for(const x of [180-d,180,180+d])s+=line(x,y0,180,130,BLUE,5);
  return {svg:s+`<circle cx="180" cy="130" r="6" fill="${INK}"/>`+arrow(180,138,180,186,WARM)+text(192,180,P,'start',WARM)+text(186,102,angle,'start'),size:[360,200],label:'Three rods from a ceiling that meet at one point'}},
 // A beam. Positions are in units of L. sup: hinge, roller, wall or free with a place; P and M: place:label; q: from-to:label (tri for a triangle).
 // Moments with a leading minus turn clockwise.
 beam({L,sup='',P='',M='',q='',dim='',rods='',tri='',section}){
  const k=280/Number(L),X=v=>50+Number(v)*k,y=100,list=t=>String(t).split(',').map(x=>x.trim()).filter(Boolean),cutAt=t=>{const i=t.indexOf(':');return [t.slice(0,i),t.slice(i+1)]};
  let s=`<rect x="50" y="${y-6}" width="280" height="12" fill="${BLUE}" fill-opacity=".25" stroke="${INK}" stroke-width="2"/>`;
  for(const t of list(sup)){const [kind,v]=t.split(':'),x=X(v);
   if(kind==='wall'){const g=Number(v)===0?-1:1;s+=line(x,58,x,142,INK,4)+[66,84,102,120,136].map(u=>line(x,u,x+g*10,u+8,INK,1.5)).join('')}
   else if(kind==='inner')s+=`<circle cx="${n(x)}" cy="${y}" r="7" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`;
   else s+=`<path d="M${n(x)} ${y+6}l-11 18h22Z" fill="${INK}" fill-opacity=".65"/>`+(kind==='roller'?`<circle cx="${n(x-6)}" cy="${y+28}" r="4" fill="${INK}"/><circle cx="${n(x+6)}" cy="${y+28}" r="4" fill="${INK}"/>`:line(x-15,y+25,x+15,y+25,INK,2))}
  for(const v of list(rods))s+=line(X(v),20,X(v),y-6,INK,4)+line(X(v)-14,20,X(v)+14,20,INK,3);
  for(const t of list(q)){const [r,l]=cutAt(t),[a,b]=r.split('-').map(X),m=Math.max(3,Math.round((b-a)/28));s+=line(a,60,b,60,WARM,2);for(let i=0;i<=m;i++)s+=arrow(a+(b-a)*i/m,60,a+(b-a)*i/m,y-7,WARM,1.8);s+=text((a+b)/2,50,l,'middle',WARM)}
  for(const t of list(tri)){const [r,l]=cutAt(t),[a,b]=r.split('-').map(X);const hi=50;s+=line(a,y-8,b,hi,WARM,2);for(let i=1;i<=7;i++){const u=a+(b-a)*i/7,h=(y-8-hi)*i/7;if(h>9)s+=arrow(u,y-8-h,u,y-7,WARM,1.8)}s+=text(b,40,l,b>a?'end':'start',WARM)}
  for(const t of list(P)){const [v,l]=cutAt(t),x=X(v),up=/^↑/.test(l);s+=up?arrow(x,y+56,x,y+8,WARM):arrow(x,34,x,y-7,WARM);s+=text(up&&x>300?x+8:x,up?y+48:26,l.replace('↑',''),up&&x>300?'start':x<80?'start':x>300?'end':'middle',WARM)}
  for(const t of list(M)){const [v,l]=cutAt(t),x=X(v);s+=/^[-−]/.test(l)?curl(x,y,24,150,390):curl(x,y,24,30,-210);s+=text(x,y-34,l.replace(/^[-−]/,''),x>300?'end':'middle',WARM)}
  for(const t of list(dim)){const [r,l]=cutAt(t),[a,b]=r.split('-').map(X);s+=both(a,160,b,160)+line(a,152,a,168,MUTED,1)+line(b,152,b,168,MUTED,1)+text((a+b)/2,180,l)}
  if(section)s+=text(330,206,section,'end',MUTED);
  return {svg:s,size:[380,section?214:190],label:'A beam with its supports and loads'}},

 // Two plates (or a rod between two plates) with a pin.
 lap({P,d,double:two}){
  const s=two!==undefined?box(40,56,150,22)+box(40,102,150,22)+box(120,79,190,22)+`<rect x="146" y="42" width="24" height="96" fill="${INK}" fill-opacity=".65"/>`+line(140,78,176,78,WARM,3)+line(140,102,176,102,WARM,3)+arrow(312,90,356,90)+arrow(38,67,6,67)+arrow(38,113,6,113)+text(334,80,P)
   :box(40,66,150,22)+box(120,89,190,22)+`<rect x="146" y="52" width="24" height="74" fill="${INK}" fill-opacity=".65"/>`+line(140,88.5,176,88.5,WARM,3)+arrow(312,100,356,100)+arrow(38,77,6,77)+text(334,90,P);
  return {svg:s+text(158,162,'pin '+(d??'')),size:[370,175],label:two!==undefined?'A rod between two plates, held by a pin that is cut at two planes':'Two plates held by a pin that is cut at one plane'}},
 punch({d,t}){
  return {svg:box(40,110,110,26)+box(210,110,110,26)+box(150,120,60,26,'fill-opacity=".4"')+`<rect x="150" y="40" width="60" height="78" fill="${INK}" fill-opacity=".55"/>`+arrow(180,4,180,36,WARM)+line(150,108,150,138,WARM,3)+line(210,108,210,138,WARM,3)+both(150,162,210,162)+text(180,180,d)+text(328,128,t,'start'),size:[380,190],label:'A round punch that pushes a disc out of a plate'}},
 // Stress against strain with an elastic line, a yield point and, on request, the shaded energy or an unloading line.
 curve({sy,su,area,back}){
  let s=arrow(50,200,50,14,MUTED,1.5)+arrow(50,200,340,200,MUTED,1.5)+text(58,20,'stress σ','start',MUTED)+text(338,222,'strain ε','end',MUTED);
  if(area!==undefined)s+=`<path d="M50 200L90 90L90 200Z" fill="${WARM}" fill-opacity=".35"/>`+text(100,170,area,'start',WARM);
  s+=`<path d="M50 200L90 90Q150 50 220 48Q280 50 310 78" stroke="${BLUE}" stroke-width="3" fill="none"/>`+line(303,71,317,85,INK,2)+line(317,71,303,85,INK,2);
  if(sy!==undefined)s+=line(50,90,90,90,MUTED,1.2,dash)+text(100,104,'yield: '+sy,'start');
  if(su!==undefined)s+=line(50,48,220,48,MUTED,1.2,dash)+text(228,40,su,'start');
  if(back!==undefined)s+=line(180,51,126,200,WARM,2.5,dash)+text(134,192,back,'start',WARM);
  return {svg:s,size:[360,230],label:'A curve of stress against strain that rises steeply, bends at yield and ends at fracture'}},
 // A truss. nodes: "x y / …" in metres, bars: "0-1,1-2", sup: "0:hinge,3:roller,4:rollerx", P: "2:down:10 kN", dim: "0-1:2 m" along the base, tall: "0-2:3 m", mark: "1-2:F". Nodes are named A, B, C …
 truss({nodes,bars,sup='',P='',dim='',tall='',mark='',names='1'}){
  const {at,N,list,hi}=trussPlan(nodes),low=Math.max(...N.map((_,i)=>at(i)[1])),b=list(bars).map(t=>t.split('-').map(Number)),marked=Object.fromEntries(list(mark).map(t=>{const i=t.indexOf(':');return [t.slice(0,i),t.slice(i+1)]}));let s='';
  for(const [i,j] of b){const m=marked[i+'-'+j];s+=line(...at(i),...at(j),m===undefined?BLUE:WARM,m===undefined?4:5);if(m){const [p,q]=[at(i),at(j)],l=Math.hypot(q[0]-p[0],q[1]-p[1]);s+=text((p[0]+q[0])/2+13*(q[1]-p[1])/l*(q[1]>p[1]?-1:1)*-1,(p[1]+q[1])/2-9*Math.abs(q[0]-p[0])/l+4,m,'middle',WARM)}}
  for(const t of list(sup)){const [i,k]=t.split(':'),[x,y]=at(+i);if(k==='rollerx')s+=`<path d="M${n(x-6)} ${n(y)}l-16 -10v20Z" fill="${INK}" fill-opacity=".65"/>`+line(x-31,y-18,x-31,y+18,INK,3)+`<circle cx="${n(x-26)}" cy="${n(y-6)}" r="3.5" fill="${INK}"/><circle cx="${n(x-26)}" cy="${n(y+6)}" r="3.5" fill="${INK}"/>`;
   else if(k==='top')s+=`<path d="M${n(x)} ${n(y-5)}l-11 -17h22Z" fill="${INK}" fill-opacity=".65"/>`+line(x-17,y-23,x+17,y-23,INK,3);
   else if(k==='wall')s+=`<path d="M${n(x-5)} ${n(y)}l-17 -11v22Z" fill="${INK}" fill-opacity=".65"/>`+line(x-23,y-18,x-23,y+18,INK,3);
   else s+=`<path d="M${n(x)} ${n(y+5)}l-11 17h22Z" fill="${INK}" fill-opacity=".65"/>`+(k==='roller'?`<circle cx="${n(x-6)}" cy="${n(y+26)}" r="4" fill="${INK}"/><circle cx="${n(x+6)}" cy="${n(y+26)}" r="4" fill="${INK}"/>`:line(x-15,y+24,x+15,y+24,INK,2))}
  N.forEach((_,i)=>{const [x,y]=at(i);s+=`<circle cx="${n(x)}" cy="${n(y)}" r="5" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`+(names==='1'?text(x+(y<=hi+1?(/(^|,)\d:top/.test(sup)?16:0):y>=low-1?15:10),y+(y<=hi+1?-12:y>=low-1?20:-8),String.fromCharCode(65+i),y<=hi+1?'middle':'start'):'')});
  for(const t of list(P)){const [i,d,l]=t.split(':'),[x,y]=at(+i),[u,v]={down:[0,1],up:[0,-1],right:[1,0],left:[-1,0]}[d];s+=arrow(x+u*7,y+v*7,x+u*46,y+v*46,WARM)+text(x+u*46+(v?8:0),y+v*46+(v?0:-9),l,v?'start':'middle',WARM)}
  const base=low+80;
  for(const t of list(dim)){const i=t.indexOf(':'),[a,c]=t.slice(0,i).split('-').map(k=>at(+k)[0]);s+=both(a,base,c,base)+text((a+c)/2,base+18,t.slice(i+1))}
  for(const t of list(tall)){const i=t.indexOf(':'),[a,c]=t.slice(0,i).split('-').map(k=>at(+k)[1]);s+=both(362,a,362,c)+text(368,(a+c)/2+5,t.slice(i+1),'start')}
  return {svg:s,size:[420,Math.ceil(base+28)],label:'A truss of straight bars with '+N.length+' joints and the bars '+b.map(([i,j])=>String.fromCharCode(65+i,65+j)).join(', ')}},
 // A block on a slope. P acts along the slope (a minus sign: downwards), H acts level towards the slope. wide and high give the shape of the block.
 slope({angle='0°',W,P,H,wide='56',high='40',mu}){
  const th=parseFloat(angle)*Math.PI/180,c=Math.cos(th),d=Math.sin(th),O=[70,212],at=(u,v)=>[O[0]+u*c-v*d,O[1]-u*d-v*c],u=128,w=+wide/2,h=+high,q=at(u,h/2);
  let s=line(O[0]-20,O[1],330,O[1],INK,2)+line(...O,...at(250,0),INK,4);if(th>.02)s+=`<path d="M${n(O[0]+44)} ${O[1]}A44 44 0 0 0 ${n(O[0]+44*c)} ${n(O[1]-44*d)}" stroke="${INK}" stroke-width="1.5" fill="none"/>`+text(O[0]+52,O[1]-(th>.5?14:7),angle,'start');
  s+=`<path d="M${[at(u-w,1),at(u+w,1),at(u+w,h),at(u-w,h)].map(p=>p.map(n).join(' ')).join('L')}Z" fill="${BLUE}" fill-opacity=".2" stroke="${INK}" stroke-width="2"/>`;
  if(W!==undefined)s+=arrow(...q,q[0],q[1]+62,WARM)+text(q[0]+9,q[1]+58,W,'start',WARM);
  if(P!==undefined){const g=minus(P)?-1:1,a=at(u+g*w,h/2),b=at(u+g*(w+50),h/2);s+=g>0?arrow(...a,...b):arrow(...a,...b);s+=text(b[0]+8*g,b[1]-6,bare(P),g>0?'start':'end')}
  if(H!==undefined){const a=at(u-w,h/2);s+=arrow(a[0]-52,a[1],a[0]-3,a[1])+text(a[0]-40,a[1]-10,H)}
  if(mu!==undefined)s+=text(326,236,muText(mu),'end');
  return {svg:s,size:[380,250],label:'A block on a slope'}},
 // A box on a level floor. P pushes at the height h, or pulls at an angle (a minus sign: a push downwards).
 push({W,P,h,b,angle,mu}){
  const L=130,R=218,T=90,B=196;let s=line(40,B,340,B,INK,4)+box(L,T,R-L,B-T)+(W===undefined?'':arrow(174,143,174,192,WARM)+text(182,176,W,'start',WARM));
  if(angle===undefined&&P!==undefined)s+=arrow(L-56,104,L-3,104)+text(L-36,94,P);
  if(h!==undefined)s+=both(96,104,96,B)+text(90,155,h,'end');
  if(angle!==undefined){const g=minus(angle)?1:-1,a=(parseFloat(bare(angle))||30)*Math.PI/180,x=62*Math.cos(a),y=62*Math.sin(a);s+=g<0?arrow(R,143,R+x,143-y):arrow(R+x,143-y,R+3,143-2);s+=line(R,143,R+70,143,MUTED,1.2,dash)+text(R+x+6,143-y-4,P,'start')+text(R+76,140,bare(angle),'start',MUTED)}
  if(b!==undefined)s+=both(L,212,R,212)+text(174,232,b);if(mu!==undefined)s+=text(336,218,muText(mu),'end');
  return {svg:s,size:[360,242],label:'A box on a level floor'}},
 // A rope or belt round a fixed drum. wrap in degrees, from the right side over the top.
 belt({wrap='180',big,small,mu,r}){
  const x=180,y=110,R=58,a=Number(wrap)*Math.PI/180,p=t=>[x+R*Math.cos(t),y-R*Math.sin(t)],e=p(a),dir=[-Math.sin(a),-Math.cos(a)],f=[e[0]+dir[0]*84,e[1]+dir[1]*84];
  let s=`<circle cx="${x}" cy="${y}" r="${R-3}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+pathOf(Array.from({length:41},(_,i)=>p(a*i/40)),INK,5)+arrow(x+R,y,x+R,y+84,WARM)+text(x+R+9,y+80,big,'start',WARM)+arrow(...e,...f)+text(f[0]-9,f[1]-4,small,'end');
  if(mu!==undefined)s+=text(x,y+20,muText(mu));if(r!==undefined)s+=arrow(x,y,x+(R-4)*.77,y-(R-4)*.64,MUTED,1.3)+text(x+2,y-24,r,'end',MUTED);
  return {svg:s,size:[360,216],label:`A rope that touches a round drum over ${wrap} degrees`}},
 // A wedge that is driven under a guided block.
 drive({W,P,angle}){
  return {svg:line(40,190,340,190,INK,4)+`<path d="M110 190H300V150Z" fill="${WARM}" fill-opacity=".25" stroke="${INK}" stroke-width="2"/>`+`<path d="M150 181.6L230 164.7V70H150Z" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+line(146,40,146,176,INK,4)+line(234,40,234,150,INK,4)+arrow(190,20,190,66,WARM)+text(199,34,W,'start',WARM)+arrow(352,172,304,172)+text(344,162,P)+text(92,184,angle,'end'),size:[380,205],label:'A wedge under a block that can only move up and down'}},
 // A ladder on a rough floor and a smooth wall.
 ladder({foot,tall,W,place='.5',mu}){
  const A=[110,200],B=[230,40],g=[A[0]+120*place,A[1]-160*place];
  return {svg:line(60,200,300,200,INK,4)+line(232,20,232,200,INK,4)+line(...A,...B,BLUE,6)+arrow(g[0],g[1],g[0],g[1]+56,WARM)+text(g[0]-8,g[1]+48,W,'end',WARM)+both(110,216,230,216)+text(170,234,foot)+both(252,40,252,200)+text(260,125,tall,'start')+(mu===undefined?'':text(64,192,muText(mu),'start')),size:[360,244],label:'A ladder that leans against a wall'}},
 // A bar with a slanted joint.
 scarf({a,P}){
  return {svg:box(70,60,220,50)+line(140,110,226,60,WARM,4)+arrow(294,85,340,85)+arrow(66,85,20,85)+text(318,72,P)+text(176,104,a,'start')+text(180,138,'joint','middle',WARM),size:[360,150],label:'A bar with a slanted joint, pulled at both ends'}},
 // A row of round or flat bars. parts: "label|height|length;…", forces: "position|label|direction;…", wall marks.
 steps({parts,forces='',left='',right='',gap}){
  const P=parts.split(' / ').map(p=>p.split('|')),len=P.reduce((q,p)=>q+Number(p[2]),0),k=230/len;let x=65,s='',at=[x];
  for(const [l,h,w] of P){s+=box(x,100-h/2,w*k,+h)+text(x+w*k/2,100+h/2+20,l);x+=w*k;at.push(x)}
  const wall=(u,g)=>line(u,50,u,150,INK,4)+[60,80,100,120,140].map(y=>line(u,y,u+g*10,y+8,INK,1.5)).join('');
  if(left)s+=wall(63,-1);if(right)s+=wall(gap===undefined?x+2:x+14,1);if(gap!==undefined)s+=text(x+8,42,gap);
  for(const f of forces?forces.split(' / '):[]){const [i,l,g]=f.split('|'),u=at[+i],d=+g,e=+i===0||+i===at.length-1,y=e?100:100;s+=arrow(u+(d>0?2:-2),y,u+d*44,y,WARM)+text(u+d*30,e?88:58,l,'middle',WARM)}
  return {svg:s,size:[360,185],label:'A bar with parts of different thickness'+(left?', fixed at the left':'')+(right?', with a wall at the right':'')}},
 // Bars side by side under one stiff plate.
 parallel({bars,P,down='1'}){
  const B=bars.split(' / '),w=200/(B.length);let s=`<rect x="70" y="60" width="220" height="16" fill="${INK}" fill-opacity=".7"/>`+line(60,170,300,170,INK,4);
  B.forEach((b,i)=>{const x=80+w*(i+.5);s+=box(x-14,76,28,94)+text(x,192,b)});
  s+=down==='1'?arrow(180,12,180,56,WARM)+text(190,26,P,'start',WARM):'';
  return {svg:s,size:[360,205],label:'Bars side by side under a stiff plate'}},
 // A bar whose width changes evenly, or one that hangs under its own weight.
 taper({d1,d2,P,L}){
  return {svg:`<path d="M70 50L290 78V122L70 150Z" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+both(84,54,84,146)+both(276,79,276,121)+text(92,105,d1,'start')+text(268,105,d2,'end')+arrow(294,100,338,100)+arrow(66,100,22,100)+text(320,88,P)+both(70,170,290,170)+text(180,188,L),size:[360,200],label:'A bar that gets thinner evenly from one end to the other'}},
 hang({L,w,W}){
  return {svg:line(120,30,240,30,INK,4)+[130,150,170,190,210,230].map(x=>line(x,30,x+8,20,INK,1.5)).join('')+box(168,32,24,140)+both(140,32,140,172)+text(132,106,L,'end')+arrow(180,80,180,130,WARM)+text(202,110,w,'start',WARM)+(W===undefined?'':arrow(180,174,180,212)+text(192,206,W,'start')),size:[360,222],label:'A bar that hangs from a ceiling'}},

 // A small square of material. A minus sign turns an arrow inwards. The arrow shows the direction, so its label has no sign.
 element({sx,sy,t,cut}){
  const x=180,y=125,h=46;let s=box(x-h,y-h,2*h,2*h);
  if(sx!==undefined)for(const g of [1,-1])s+=minus(sx)?arrow(x+g*(h+48),y,x+g*(h+6),y):arrow(x+g*(h+6),y,x+g*(h+48),y);
  if(sy!==undefined)for(const g of [1,-1])s+=minus(sy)?arrow(x,y+g*(h+42),x,y+g*(h+6)):arrow(x,y+g*(h+6),x,y+g*(h+42));
  if(sx!==undefined)s+=text(x+h+54,y+5,bare(sx),'start');
  if(sy!==undefined)s+=text(x+8,y-h-32,bare(sy),'start');
  if(t!==undefined){const g=minus(t)?-1:1;
   s+=arrow(x+h-9,y+g*26,x+h-9,y-g*26,WARM)+arrow(x-h+9,y-g*26,x-h+9,y+g*26,WARM)+arrow(x-g*26,y-h+9,x+g*26,y-h+9,WARM)+arrow(x+g*26,y+h-9,x-g*26,y+h-9,WARM)+text(x+h+8,y+h+16,bare(t),'start',WARM)}
  if(cut!==undefined)s+=line(x-24,y+h+14,x+24,y-h-14,INK,2,dash)+text(x-34,y+h+30,cut,'end');
  return {svg:s,size:[360,250],label:'A square element with its stresses'}},
 // The slanted face A of a wedge; its normal is turned by θ from the x-axis.
 wedge(){
  const [ax,ay,bx,by,cx,cy]=[130,60,130,200,222,200];
  return {svg:`<path d="M${ax} ${ay}L${bx} ${by}L${cx} ${cy}Z" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`
   +arrow(124,130,76,130)+text(72,122,'σx','middle')+arrow(138,84,138,132,WARM)+arrow(176,206,176,248)+text(188,244,'σy','start')+arrow(200,193,156,193,WARM)+text(145,120,'τxy','start',WARM)+text(178,186,'τxy','middle',WARM)
   +arrow(181,127,234,92)+text(240,92,'σ','start')+arrow(199,146,169,100,WARM)+text(174,92,'τ','start',WARM)+line(181,127,250,127,MUTED,1.5,dash)+text(238,118,'θ','start',MUTED)
   +text(120,176,'A cos θ','end',MUTED)+text(166,222,'A sin θ','end',MUTED)+text(258,60,'slanted face: A','middle',MUTED),size:[360,260],label:'A wedge with its three faces and the stresses on them'}},
 // Pulley at the free end: side view and end view.
 pulley({arm,size='',tight,slack,shaft=''}){
  return {svg:line(24,110,212,110,INK,9)+box(38,82,34,56)+line(30,140,80,140,INK,3)+text(55,158,'bearing')+box(196,48,22,124)+both(55,190,207,190)+line(55,164,55,198,MUTED,1)+line(207,176,207,198,MUTED,1)+text(131,208,arm)+text(130,98,shaft)
   +`<circle cx="300" cy="100" r="46" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/><circle cx="300" cy="100" r="8" fill="${INK}"/>`+both(256,40,344,40)+line(254,34,254,100,MUTED,1)+line(346,34,346,100,MUTED,1)+text(300,30,size)
   +arrow(254,100,254,176,WARM)+arrow(346,100,346,176,WARM)+text(254,196,tight)+text(346,196,slack),size:[400,220],label:'A shaft with a bearing and a pulley at its free end, seen from the side and from the end'}},
 vessel({d,t,p,angle}){
  let s=`<path d="M70 60H290C330 60 330 170 290 170H70C30 170 30 60 70 60Z" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="3"/>`+line(40,115,322,115,MUTED,1.5,'stroke-dasharray="10 4 2 4"')+both(92,64,92,166)+text(100,96,d,'start')+text(150,150,p,'middle')+text(180,48,t);
  if(angle!==undefined)s+=line(165,170,262,60,WARM,4)+`<path d="M242 115A29 29 0 0 0 232 94" stroke="${INK}" stroke-width="2" fill="none"/>`+text(247,104,angle,'start')+text(256,194,'weld','middle',WARM);
  return {svg:s,size:[360,205],label:'A closed cylinder under inner pressure'+(angle===undefined?'':' with a weld at an angle to its axis')}},
 rosette({a,b,c}){
  const g=(d)=>{const r=d*Math.PI/180,x=110+72*Math.cos(r),y=180-72*Math.sin(r);return `<g transform="translate(${n(x)} ${n(y)}) rotate(${-d})"><rect x="-32" y="-10" width="64" height="20" fill="${BLUE}" fill-opacity=".2" stroke="${INK}" stroke-width="2"/><path d="M-26 -5H24M-26 0H24M-26 5H24" stroke="${INK}" stroke-width="1"/></g>`};
  return {svg:g(0)+g(45)+g(90)+text(222,186,'0°: '+a,'start')+text(192,112,'45°: '+b,'start')+text(128,74,'90°: '+c,'start'),size:[360,205],label:'Three strain gauges at 0°, 45° and 90°'}},
 // Stress against time. hi and lo place the wave; top and low are its labels.
 cycle({top,low,mean,hi=1,lo=0}){
  const [H,L]=[Number(hi),Number(lo)],up=Math.max(H,0),dn=Math.min(L,0),Y=v=>30+150*(up-v)/(up-dn),p=[];
  for(let i=0;i<=120;i++)p.push([50+i*1.9,Y((H+L)/2+(H-L)/2*Math.sin(i*Math.PI/20))]);
  return {svg:arrow(50,205,50,12,MUTED,1.5)+arrow(50,Y(0),300,Y(0),MUTED,1.5)+text(306,Y(0)+(L>0?18:5),'time','start',MUTED)+text(56,16,'stress','start',MUTED)+line(50,Y(H),284,Y(H),MUTED,1.2,dash)+(L===0?'':line(50,Y(L),284,Y(L),MUTED,1.2,dash))+pathOf(p,BLUE)
   +text(290,Y(H)+5,top,'start')+(L===0?text(44,Y(0)+5,'0','end'):text(290,Y(L)+5,low,'start')+text(44,Y(0)+5,'0','end'))+(mean===undefined?'':line(50,Y((H+L)/2),284,Y((H+L)/2),WARM,1.5,dash)+text(290,Y((H+L)/2)+(Math.abs(H+L)<.01?-6:5),mean,'start',WARM)),size:[390,215],label:'Stress that goes up and down with time'}},
 // A wheel on the ground. at: angle of the marked point P, from the right, against the clock. F pulls at the centre, or at the top with top=1.
 roll({v,w,at,F,top,r}){
  const x=180,y=112,R=62;let s=line(40,y+R,330,y+R,INK,4)+`<circle cx="${x}" cy="${y}" r="${R}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2.5"/>`;
  if(at!==undefined){const a=Number(at)*Math.PI/180,p=[x+R*Math.cos(a),y-R*Math.sin(a)];s+=line(x,y,...p,MUTED,1.5)+`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="6" fill="${INK}"/>`+text(p[0]+14*Math.cos(a),p[1]-14*Math.sin(a)+5,'P',Math.cos(a)>.3?'start':Math.cos(a)<-.3?'end':'middle')}
  s+=`<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`;if(v!==undefined)s+=arrow(x,y,x+58,y)+text(x+66,y-7,v,'start');if(w!==undefined)s+=curl(x,y,24,150,390)+text(x-30,y+20,w,'end',WARM);
  if(F!==undefined){const h=top?y-R:y;s+=arrow(x+(top?0:4),h,x+104,h,WARM)+text(x+110,h+5,F,'start',WARM)}
  if(r!==undefined)s+=both(x,y,x-R*.8,y+R*.6)+text(x-14,y+34,r,'start',MUTED);
  return {svg:s,size:[360,195],label:'A wheel on a level road'}},
 // A crank r that drives a rod l and a piston; angle in degrees, w at the crank.
 crank({r,l,angle,w}){
  const {O,A,B,k}=crankPlan({r,l,angle});
  return {svg:line(O[0]-20,O[1]+15,350,O[1]+15,MUTED,1.5)+line(...O,...A,WARM,6)+line(...A,...B,BLUE,6)+box(B[0]-15,B[1]-14,30,28)+[O,A,B].map(p=>`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="5" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`).join('')+(w===undefined?'':curl(O[0],O[1],22,-20,-250)+text(O[0]-28,O[1]-10,w,'end',WARM)),size:[380,Math.ceil(O[1]+Math.max(34,k*Number(r)+12))],label:'A crank, a rod and a piston'}},
 // A rod that slides down a wall. foot and tall in metres, v at the foot.
 slide({foot,tall,v}){
  const {A,B}=slidePlan({foot,tall});
  return {svg:line(60,212,330,212,INK,4)+line(90,20,90,212,INK,4)+line(...A,...B,BLUE,6)+arrow(...A,A[0]+58,A[1],WARM)+text(A[0]+64,A[1]-6,v,'start',WARM)+both(90,230,A[0],230)+text((90+A[0])/2,249,say(foot)+' m')+both(72,B[1],72,212)+text(64,(B[1]+212)/2,say(tall)+' m','end'),size:[380,258],label:'A ladder that slides down a wall'}},
 // A rod on a hinge at one end. angle: its place, from the right, against the clock.
 swing({L,angle='0',W}){
  const a=Number(angle)*Math.PI/180,x=180,y=Number(angle)>45?175:60,e=[x+118*Math.cos(a),y-118*Math.sin(a)],m=[(x+e[0])/2,(y+e[1])/2];
  return {svg:line(x-26,y-12,x-26,y+12,INK,4)+line(x-26,y,x,y,INK,3)+line(x,y,...e,BLUE,8)+`<circle cx="${x}" cy="${y}" r="6" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`+(W===undefined?'':arrow(...m,m[0],m[1]+50,WARM)+text(m[0]+9,m[1]+47,W,'start',WARM))+text(...(Number(angle)>45?[x+16,m[1]]:[m[0],y-14]),L,Number(angle)>45?'start':'middle'),size:[360,200],label:'A rod that can turn about a hinge at its end'}},
 // Bodies that start together at the top of equal ramps. kinds: ring, disc, ball, block.
 race({kinds,h}){
  const K=kinds.split(','),H=78;let s='';K.forEach((k,i)=>{const y=20+i*H;s+=line(40,y+22,330,y+68,INK,3)+roller(k,0,y)+(K.length>1?text(44,y+50,k,'start'):'')});
  if(h!==undefined)s+=both(28,42,28,88)+text(36,102,h,'start');
  return {svg:s,size:[360,(h?32:20)+K.length*H],label:'Bodies at the top of a ramp'}},
 // Steel part of the iron-carbon diagram. c marks an alloy, T a temperature.
 iron({c,T}){
  const {X,Y}=ironPlan;let s=line(X(0),Y(950),X(0),Y(600),INK,2)+line(X(0),Y(600),X(1.2),Y(600),INK,2);for(const v of [0,.4,.8,1.2])s+=text(X(v),Y(600)+18,v)+line(X(v),Y(600),X(v),Y(600)+4,INK,1.5);
  s+=text(X(.6),Y(600)+36,'carbon in %')+text(X(0)-6,Y(912)+5,'912','end')+text(X(0)-6,Y(727)+5,'727','end')+text(X(0)-4,Y(950)-8,'°C','end')+line(X(0),Y(912),X(.77),Y(727),BLUE,2.5)+line(X(.77),Y(727),X(1.2),Y(861),BLUE,2.5)+line(X(.02),Y(727),X(1.2),Y(727),BLUE,2.5)+text(X(.72),Y(900),'austenite')+(c===undefined?text(X(.15),Y(690),'ferrite +','start')+text(X(.15),Y(690)+16,'pearlite','start'):'');
  if(c!==undefined)s+=line(X(+c),Y(950),X(+c),Y(600),WARM,2,dash);if(T!==undefined)s+=`<circle cx="${n(X(+c))}" cy="${n(Y(+T))}" r="6" fill="${WARM}"/>`;
  return {svg:s,size:[380,244],label:'The steel part of the iron-carbon diagram'}},
 // A unit cell. kind: simple, bcc or fcc.
 cell({kind,turn='25'}){
  const t=Number(turn)*Math.PI/180,P=(x,y,z)=>{const a=x*Math.cos(t)-z*Math.sin(t),b=x*Math.sin(t)+z*Math.cos(t);return [180+a*62,112-y*58+b*20,b]},C=[-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].map(z=>[x,y,z]))),more=kind==='bcc'?[[0,0,0]]:kind==='fcc'?[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]:[];
  let s='';for(const a of C)for(const b of C)if(a.reduce((k,v,i)=>k+(v!==b[i]),0)===1&&a.join()<b.join())s+=line(...P(...a).slice(0,2),...P(...b).slice(0,2),MUTED,1.3);
  s+=[...C.map(p=>[...P(...p),0]),...more.map(p=>[...P(...p),1])].sort((a,b)=>a[2]-b[2]).map(([x,y,,m])=>`<circle cx="${n(x)}" cy="${n(y)}" r="${m?13:11}" fill="${m?WARM:BLUE}" stroke="var(--paper)" stroke-width="1.5"/>`).join('');
  return {svg:s,size:[360,225],label:{simple:'A simple cubic cell with atoms at the corners',bcc:'A cubic cell with atoms at the corners and one in the middle',fcc:'A cubic cell with atoms at the corners and in the middle of each face'}[kind]}},
 // A gas cycle on the p-v and the T-s diagram. kind: otto, diesel, dual, brayton, carnot or stirling; r, rc, ra, rp and t are its ratios.
 gas(a){
  const {pv,ts,steps,P,piston}=gasPlan({kind:a.kind,r:a.r,rc:a.rc,ra:a.ra,rp:a.rp,t:a.t,k:a.k}),mark=(f,c)=>{const used=[];return P.map((q,i)=>{const [x,y]=f(q),l=x<c?-1:1,low=P.some((o,j)=>{const [u,w]=f(o);return j!==i&&w<y&&Math.hypot(u-x,w-y)<16}),spots=[[9*l,low?15:-5],[9*l,low?-5:15],[-9*l,-7],[-9*l,15],[0,-10]],[dx,dy]=spots.find(([a,b])=>used.every(([u,w])=>Math.hypot(u-x-a,w-y-b)>12))??spots[0];used.push([x+dx,y+dy]);return `<circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="${INK}"/>`+text(x+dx,y+dy,i+1,dx<0?'end':dx?'start':'middle')}).join('')};
  const axes=(x,u,v)=>line(x,24,x,168,INK,2)+line(x,168,x+144,168,INK,2)+text(x-4,18,u)+text(x+146,184,v,'end');
  return {svg:axes(24,'p','v')+axes(214,'T','s')+steps.map(({pts})=>pathOf(pts.map(pv),BLUE,2.5)+pathOf(pts.map(ts),BLUE,2.5)).join('')+mark(pv,70)+mark(ts,285),size:[380,piston?224:194],label:'A gas cycle as a loop on a pressure-volume and a temperature-entropy diagram'}},
 // A gas in a cylinder: its way through the p-v diagram, with the piston below. p and v name the units; ticks=none hides the values.
 path(a){
  const {P,steps,S}=pathPlan(a),used=[],show=a.ticks!=='none';let o=line(52,18,52,170,INK,2)+line(52,170,300,170,INK,2)+text(56,14,a.p??'p in kPa','start')+text(318,188,a.v??'V in m³','end');
  const near=(list,x)=>list.some(y=>Math.abs(x-y)<15),px=[],vx=[];
  if(show)for(const q of P){const [x,y]=S(q);o+=line(52,y,x,y,MUTED,1,dash)+line(x,y,x,168,MUTED,1,dash);if(!near(px,y)){px.push(y);o+=text(47,y+4,Number(q[0].toPrecision(3)),'end')}if(!vx.some(z=>Math.abs(x-z)<34)&&x<250){vx.push(x);o+=text(x,185,Number(q[1].toPrecision(3)))}}
  o+=steps.map(q=>pathOf(q.pts.map(S),BLUE,3)).join('');
  P.forEach((q,i)=>{const [x,y]=S(q),spots=[[9,-7],[9,16],[-9,-7],[-9,16]],[dx,dy]=spots.find(([u,w])=>used.every(([c,d])=>Math.hypot(c-x-u,d-y-w)>13))??spots[0];used.push([x+dx,y+dy]);o+=dot(x,y,INK,4)+text(x+dx,y+dy,i+1,dx<0?'end':'start')});
  return {svg:o+cylinder(S(P[0])[0]),size:[340,230],label:'The way of a gas through a pressure-volume diagram, above a cylinder with a piston'}},
 // Entropy to the right, temperature upwards. The way of a gas or a body, with lines of constant pressure if iso is given.
 ts(a){
  const {P,steps,S,lines,t0,t1,s0,s1}=heatPlan(a),used=[],show=a.ticks!=='none',px=[],vx=[],near=(l,x,d)=>l.some(y=>Math.abs(x-y)<d);let o=line(52,18,52,170,INK,2)+line(52,170,304,170,INK,2)+text(56,14,'T in K','start')+text(318,204,a.v??'s in kJ/(kg·K)','end');
  for(const l of lines){const Q=Array.from({length:41},(_,i)=>{const t=Math.max(t0,1)+(t1-Math.max(t0,1))*i/40;return [t,l.at(t)]}).filter(q=>q[1]>=s0&&q[1]<=s1);if(Q.length>1){const e=S(Q.at(-1));o+=pathOf(Q.map(S),MUTED,1.6)+text(Math.min(e[0]+4,318),Math.max(e[1]+16,28),l.label,e[0]>262?'end':'start',MUTED)}}
  if(show)for(const q of P){const [x,y]=S(q);o+=line(52,y,x,y,MUTED,1,dash)+line(x,y,x,168,MUTED,1,dash);if(!near(px,y,15)){px.push(y);o+=text(47,y+4,Number(q[0].toPrecision(3)),'end')}if(!near(vx,x,34)){vx.push(x);o+=text(x,185,Number(q[1].toPrecision(3)))}}
  o+=steps.map(q=>`<path d="M${q.pts.map(S).map(p=>p.map(n).join(' ')).join('L')}" fill="none" stroke="${BLUE}" stroke-width="3"${q.how==='real'?' stroke-dasharray="6 4"':''}/>`).join('');
  if(a.ideal!==undefined){const [x,y]=S(P[0]),e=S([Number(a.ideal),P[0][1]]);o+=line(x,y,...e,INK,1.8,dash)+dot(...e,INK,4)+text(e[0]-9,e[1]+(e[1]<y?-4:14),'2s','end');used.push([e[0]-9,e[1]])}
  P.forEach((q,i)=>{const [x,y]=S(q),spots=[[9,-7],[9,16],[-9,-7],[-9,16]],[dx,dy]=spots.find(([u,w])=>used.every(([c,d])=>Math.hypot(c-x-u,d-y-w)>13))??spots[0];used.push([x+dx,y+dy]);o+=dot(x,y,INK,4)+text(x+dx,y+dy,i+1,dx<0?'end':'start')});
  return {svg:o,size:[340,212],label:'A temperature-entropy diagram'+(P.length>1?' with the way from state to state':'')}},
 // Heat goes from a hot body to a cold one. Ca and Cb are heat capacities in kJ/K; without them, the body keeps its temperature.
 pair({hot,cold,Ca,Cb,Q,names='Hot body / Cold body'}){
  const [a,b]=names.split(' / '),body=(x,name,T,C)=>`<rect x="${x}" y="50" width="104" height="80" rx="6" fill="${x<100?WARM:BLUE}" fill-opacity=".2" stroke="${INK}" stroke-width="2"/>`+text(x+52,38,name)+text(x+52,86,T+(/[a-zK]/.test(T)?'':' K'))+(C===undefined?'':text(x+52,110,C+' kJ/K','middle',MUTED));
  return {svg:body(24,a,hot,Ca)+body(232,b,cold,Cb)+arrow(134,90,226,90,WARM)+text(180,78,Q??'Q','middle',WARM),size:[360,146],label:`Heat goes from one body to the other: ${a}, ${b}`}},
 // The chart of moist air with the lines of 100 % and 50 %.
 air(a){
  const {P,steps,S,limit,t0,t1,w1}=airPlan(a),show=a.ticks!=='none';let o=line(40,170,294,170,INK,2)+line(290,170,290,20,INK,2)+text(290,204,'T in °C','end')+text(296,16,'water','start')+text(296,31,'in g/kg','start');
  for(const f of [1,.5]){const Q=Array.from({length:46},(_,i)=>{const t=t0+(t1-t0)*i/45;return [t,limit(t,f)]}).filter(q=>q[1]<=w1),e=S(Q.at(-1));o+=pathOf(Q.map(S),f===1?INK:MUTED,f===1?2.5:1.3)+text(e[0]+8,Math.max(e[1]-6,24),f===1?'100%':'50%','end',f===1?INK:MUTED)}
  for(let t=Math.ceil(t0/10)*10;t<=t1;t+=10)o+=text(S([t,0])[0],186,t);for(let w=10;w<=w1;w+=10)o+=text(296,S([0,w])[1]+4,w,'start')+line(286,S([0,w])[1],290,S([0,w])[1],INK,1.5);
  o+=steps.map(q=>pathOf(q.pts.map(S),BLUE,3)).join('');P.forEach((q,i)=>{const [x,y]=S(q);if(show)o+=line(x,y,x,170,MUTED,1,dash);o+=dot(x,y,INK,4)+text(x+8,y+(i%2?16:-7),i+1,'start')});
  return {svg:o,size:[345,212],label:'The chart of moist air: temperature to the right, water content upwards'}},
 // A bent tube with liquid. The higher pressure on the left pushes its level down. h in the unit of the label, full is the largest h.
 tube({h='0',full='100',left='p',right='outside air',fluid='water',unit='mm',ask}){
  const k=Number(h)/Number(full)*100,y=130,a=y+k/2,b=y-k/2,w=(x,t)=>`<rect x="${x}" y="${n(t)}" width="24" height="${n(196-t)}" fill="${BLUE}" fill-opacity=".45"/>`;
  return {svg:w(100,a)+w(200,b)+`<path d="M100 196H224V214Q224 220 218 220H106Q100 220 100 214Z" fill="${BLUE}" fill-opacity=".45"/><path d="M100 40V214Q100 220 106 220H218Q224 220 224 214V40M124 40V196H200V40" fill="none" stroke="${INK}" stroke-width="2.5"/>`+text(112,28,left)+text(212,28,right)+line(100,a,262,a,MUTED,1,dash)+line(200,b,262,b,MUTED,1,dash)+(k>14?both(256,a,256,b):'')+text(264,y+5,ask??say(h)+' '+unit,'start')+text(162,212,fluid),size:[350,232],label:'A bent tube with liquid. The levels show a difference in pressure'}},
 // A machine with flow through it. in and out are "label / label"; W and Q name what crosses the wall, with < for out of the machine.
 flow(a){
  const shape=FLOWS[a.kind];if(!shape)throw new Error('Unknown machine: '+a.kind);
  const ins=String(a.in??'').split(' | ').filter(Boolean),outs=String(a.out??'').split(' | ').filter(Boolean),ys=l=>l.length>1?[82,118]:[100];let o='';
  const labels=(t,x,y,anchor)=>t.split(' / ').map((q,i,all)=>text(x,y-12-(all.length-1-i)*17,q,anchor)).join(''),low=(t,x,y,anchor)=>t.split(' / ').map((q,i)=>text(x,y+22+i*17,q,anchor)).join('');
  ins.forEach((t,i)=>{const y=ys(ins)[i];o+=arrow(8,y,94,y,BLUE,3)+(i?low(t,8,y,'start'):labels(t,8,y,'start'))});outs.forEach((t,i)=>{const y=ys(outs)[i];o+=arrow(206,y,292,y,BLUE,3)+(i?low(t,212,y,'start'):labels(t,212,y,'start'))});
  o+=`<path d="${shape}" fill="var(--panel)"/><path d="${shape}" fill="${BLUE}" fill-opacity=".16" stroke="${INK}" stroke-width="2"/>`+text(150,a.kind==='valve'?66:104,a.name??a.kind[0].toUpperCase()+a.kind.slice(1));
  for(const [key,y1,y2,ty] of [['W',146,188,206],['Q',14,56,10]])if(a[key]){const out=a[key][0]==='<',t=a[key].replace(/^[<>] ?/,''),up=key==='Q',[f,g]=up?(out?[56,20]:[20,58]):(out?[142,184]:[186,144]);o+=arrow(150,f,150,g,WARM,3)+text(162,up?28:178,t,'start')}
  return {svg:o,size:[300,200],label:'A '+(a.kind==='device'?'machine':a.kind)+' with its flows of mass and energy'}},
 // Two heat reservoirs with an engine or a heat pump between them. Arrows are as wide as their energy.
 engine(a){
  const {pump,H,L,W,w}=enginePlan(a);let o=box(40,8,220,34)+text(150,30,a.hot??'Hot')+box(40,198,220,34)+text(150,220,a.cold??'Cold');
  const beam=(x1,y1,x2,y2,k)=>line(x1,y1,x2,y2,WARM,Math.max(3,k))+'';
  o+=(pump?beam(110,198,110,142,w(L))+beam(110,98,110,42,w(H)):beam(110,42,110,98,w(H))+beam(110,142,110,198,w(L)))+line(130,120,232,120,BLUE,Math.max(3,w(W)));
  const tip=(x,y,d,c)=>head(x,y,d*Math.PI/180,c);o+=pump?tip(110,44,-90,INK)+tip(110,146,-90,INK)+tip(136,120,180,INK):tip(110,96,90,INK)+tip(110,196,90,INK)+tip(232,120,0,INK);
  o+=`<circle cx="110" cy="120" r="24" fill="var(--panel)" stroke="${INK}" stroke-width="2"/>`+text(110,125,a.name??(pump?'HP':'E'));
  return {svg:o+text(130,74,a.QH??'','start')+text(130,178,a.QL??'','start')+text(180,120-Math.max(8,w(W)/2+6),a.W??'','start'),size:[300,240],label:(pump?'A heat pump':'A heat engine')+' between a hot and a cold reservoir'}},
 // Steam or a refrigerant under its dome in the T-s diagram, with the plant beside it.
 steam(a){
  const {P,steps,S,cold,ends,x,dome,plant:side}=steamPlan(a),used=[];let o=pathOf(dome.map(S),'var(--muted)',1.8)+line(30,20,30,170,INK,2)+line(30,170,186,170,INK,2)+text(26,16,'T')+text(186,186,a.on==='h'?'h':'s','end')+(a.kind==='line'?text(36,44,cold?'liquid':'water','start')+text(a.on==='r'?214:184,a.on==='h'?30:60,cold?'vapour':'steam','end'):'');
  if(ends){o+=line(...S(ends[0]),...S(ends[1]),BLUE,2.5);if(a.show!=='none')o+=text(S(ends[0])[0]-6,S(ends[0])[1]-6,'0','end')+text(S(ends[1])[0]+6,S(ends[1])[1]-6,'1','start');if(x!==null){const q=S([ends[0][0]+(ends[1][0]-ends[0][0])*x,ends[0][1]]);o+=dot(...q,WARM,5)}}
  o+=steps.map(q=>pathOf(q.pts.map(S),BLUE,2.5)).join('')+P.map((q,i)=>{const [x,y]=S(q),[dx,dy]=[[-8,-5],[-8,14],[8,-6],[8,14]].sort((p,r)=>(x<105?0:p[0]<0?1:0)-(x<105?0:r[0]<0?1:0)).find(([p,r])=>used.every(([u,w])=>Math.hypot(u-x-p,w-y-r)>12))??[0,-10];used.push([x+dx,y+dy]);return dot(x,y,INK,3.5)+text(x+dx,y+dy,i+1,dx<0?'end':'start')}).join('');
  return {svg:o+(side?plant(cold,a.re):''),size:[side?400:220,194],label:ends?'A line of constant temperature under the dome between water and steam':cold?'A refrigeration cycle in the temperature-entropy diagram, beside its four machines':'A steam cycle in the temperature-entropy diagram'}},
 // Any body with its supports, in its own units, y upwards. bars, ropes and solid (floors and walls): "x1 y1 x2 y2 / …"; round: "x y r / …"; wheels: the same, but not part of the body;
 // sup: "x y kind / …" with hinge, roller, pin (on a wall), wall; P: "x y angle label / …", angle counted from the right, against the clock; marks: "x y text / …"; dims: "x1 x2 text / …"; joint: "x y" of the force that is asked for.
 rig(a){
  const {bars,ropes,solid,round,wheels,sup,P,marks,dims,joint}=a,{at,k,low}=rigPlan({bars,ropes,solid,round,wheels,sup,P,joint,marks}),disc=([x,y,r])=>{const [p,q]=at(x,y);return `<circle cx="${n(p)}" cy="${n(q)}" r="${n(r*k)}" fill="${BLUE}" fill-opacity=".18" stroke="${INK}" stroke-width="2"/>`};let s=rows(wheels,3).map(disc).join('');
  for(const [x,y,u,v] of rows(solid,4))s+=line(...at(x,y),...at(u,v),INK,5);
  for(const [x,y,kind] of rows(sup,2)){const [p,q]=at(x,y);
   if(kind==='wall')s+=line(p,q-34,p,q+34,INK,5);else if(kind==='pin')s+=line(p-14,q-26,p-14,q+26,INK,5)+`<path d="M${n(p)} ${n(q)}l-14 -9v18Z" fill="${INK}" fill-opacity=".65"/>`;
   else s+=`<path d="M${n(p)} ${n(q+4)}l-11 17h22Z" fill="${INK}" fill-opacity=".65"/>`+(kind==='roller'?`<circle cx="${n(p-6)}" cy="${n(q+25)}" r="4" fill="${INK}"/><circle cx="${n(p+6)}" cy="${n(q+25)}" r="4" fill="${INK}"/>`:line(p-15,q+23,p+15,q+23,INK,2))}
  for(const [x,y,u,v] of rows(ropes,4))s+=line(...at(x,y),...at(u,v),INK,2);
  s+='<g data-body="">';
  s+=rows(round,3).map(disc).join('');
  for(const [x,y,u,v] of rows(bars,4))s+=line(...at(x,y),...at(u,v),BLUE,7);
  for(const [x,y,d,l] of rows(P,3)){const [p,q]=at(x,y),e=Math.cos(d*Math.PI/180),f=Math.sin(d*Math.PI/180);s+=arrow(p,q,p+e*48,q-f*48,WARM)+text(p+e*48+(Math.abs(e)>.5?0:9),q-f*48+(Math.abs(e)>.5?-9:f<0?2:4),l,Math.abs(e)>.5?'middle':'start',WARM)}
  s+='</g>';
  if(joint){const [p,q]=at(...rows(joint,2)[0].slice(0,2));s+=`<circle cx="${n(p)}" cy="${n(q)}" r="6" fill="var(--paper)" stroke="${INK}" stroke-width="2"/>`}
  for(const [x,y,t] of rows(marks,2)){const [p,q]=at(x,y);s+=text(p,q+5,t)}
  const y=low+60;for(const [u,v,t] of rows(dims,2)){const p=at(u,0)[0],q=at(v,0)[0];s+=both(p,y,q,y)+text((p+q)/2,y+18,t)}
  return {svg:s,size:[390,Math.ceil(low+(dims?88:70))],label:'A body with its loads and supports'}},
 // Straight S-N line on log-log paper.
 sn({s1,s2,n1='10³',n2='10⁶',ask}){
  const x=v=>90+v*62;let s=arrow(60,190,60,18,MUTED,1.5)+arrow(60,190,340,190,MUTED,1.5)+text(66,22,'amplitude (log)','start',MUTED)+text(338,232,'cycles (log)','end',MUTED)
   +line(x(0),50,x(3),140,BLUE,3)+line(x(3),140,320,140,BLUE,3)+line(x(0),50,x(0),190,MUTED,1.2,dash)+line(x(3),140,x(3),190,MUTED,1.2,dash)+text(x(0),208,n1)+text(x(3),208,n2)+text(x(0)+8,46,s1,'start')+text(x(3)+6,130,s2,'start');
  if(ask!==undefined){const k=Math.log10(1)+Number(ask)-3;s+=line(x(k),50+30*k,x(k),190,WARM,1.5,dash)+`<circle cx="${n(x(k))}" cy="${n(50+30*k)}" r="5" fill="${WARM}"/>`+text(x(k)+10,46+30*k,'?','start',WARM)}
  return {svg:s,size:[360,240],label:'A straight S-N line that becomes level'}},
 // A round bar: pull P, bending M, torque T; d is its diameter, d2 the inner one.
 bar({P,M,T,d,d2,p}){
  let s=box(90,80,180,50)+`<ellipse cx="270" cy="105" rx="11" ry="25" fill="${BLUE}" fill-opacity=".3" stroke="${INK}" stroke-width="2"/>`;
  if(d2!==undefined)s+=`<ellipse cx="270" cy="105" rx="5" ry="12" fill="var(--paper)" stroke="${INK}" stroke-width="1.5"/>`+text(180,170,'inside '+d2);
  if(P!==undefined)s+=arrow(284,105,334,105)+arrow(86,105,34,105)+text(338,110,P,'start');
  if(T!==undefined)s+=twist(300)+twist(64,true)+text(P===undefined?(M===undefined?318:332):300,P===undefined?110:164,T,P===undefined?'start':'middle',WARM);
  if(M!==undefined)s+=curl(100,105,62,215,145,BLUE)+curl(260,105,62,-35,35,BLUE)+text(290,34,M,'start',BLUE);
  if(d!==undefined)s+=both(120,82,120,128)+text(128,110,d,'start');
  if(p!==undefined)s+=text(180,60,p);
  return {svg:s,size:[400,190],label:'A round bar with its loads'}},
 // Yield limits in the σ₁-σ₂ plane. Points are given as fractions of the yield stress.
 envelope({x,y,name}){
  const X=v=>170+v*92,Y=v=>140-v*92,e=[];for(let i=0;i<=72;i++){const a=i*Math.PI/36,u=Math.SQRT2*Math.cos(a),v=Math.sqrt(2/3)*Math.sin(a);e.push([X((u-v)/Math.SQRT2),Y((u+v)/Math.SQRT2)])}
  let s=arrow(40,140,312,140,MUTED,1.5)+arrow(170,264,170,14,MUTED,1.5)+text(316,132,'σ₁','start',MUTED)+text(178,20,'σ₂','start',MUTED)+pathOf(e,BLUE,3)+pathOf([[1,0],[1,1],[0,1],[-1,0],[-1,-1],[0,-1],[1,0]].map(([u,v])=>[X(u),Y(v)]),WARM,2.5)
   +line(X(-.75),Y(.75),X(.75),Y(-.75),MUTED,1.2,dash)+text(X(.78),Y(-.86),'pure shear','start',MUTED)+text(X(1)+6,Y(1)+4,'Mises','start',BLUE)+text(X(-.5)-14,Y(.5)-4,'Tresca','end',WARM)+text(X(1)+8,Y(0)+18,'yield','start',MUTED);
  if(x!==undefined)s+=`<circle cx="${n(X(+x))}" cy="${n(Y(+y))}" r="6" fill="${INK}"/>`+text(X(+x)+10,Y(+y)-8,name,'start');
  return {svg:s,size:[360,275],label:'The ellipse of von Mises around the hexagon of Tresca'}},
 // Mean stress against amplitude with three limit lines.
 goodman({x,y,name}={}){
  const X=v=>60+v*240,Y=v=>190-v*150,g=[];for(let i=0;i<=40;i++)g.push([X(i/40),Y(1-(i/40)**2)]);
  let s=arrow(60,190,335,190,MUTED,1.5)+arrow(60,190,60,18,MUTED,1.5)+text(336,230,'mean σₘ','end',MUTED)+text(68,24,'amplitude σₐ','start',MUTED)+text(54,Y(1)+5,'Sₑ','end')+text(X(1),212-4,'Sᵤ')+text(X(.62),208,'Sᵧ')+pathOf(g,MUTED,2.5,dash)+line(X(0),Y(1),X(1),Y(0),BLUE,3)+line(X(0),Y(1),X(.62),Y(0),WARM,3)+text(336,30,'Gerber','end',MUTED)+text(336,48,'Goodman','end',BLUE)+text(336,66,'Soderberg','end',WARM);
  if(x!==undefined)s+=line(X(0),Y(0),X(+x),Y(+y),INK,1.5)+`<circle cx="${n(X(+x))}" cy="${n(Y(+y))}" r="6" fill="${INK}"/>`+text(X(+x)+10,Y(+y)+4,name,'start');
  return {svg:s,size:[360,240],label:'Three limit lines for amplitude and mean stress'}},
 crack({s,a,edge}){
  let g=box(110,50,140,130);for(const x of [130,180,230])g+=arrow(x,46,x,14)+arrow(x,184,x,216);
  g+=edge===undefined?`<path d="M150 115Q180 107 210 115Q180 123 150 115Z" fill="${WARM}"/>`+both(150,136,210,136)+text(180,154,a):`<path d="M110 109L160 115L110 121Z" fill="${WARM}"/>`+both(110,136,160,136)+text(135,154,a);
  return {svg:g+text(262,34,s,'start'),size:[360,230],label:'A plate with a '+(edge===undefined?'crack in its middle':'crack at its edge')+', pulled at both ends'}},
 // Three circles for the principal stresses, given as numbers for the scale and labels.
 circles({a,b,c,la,lb,lc}){
  const v=[+a,+b,+c],lo=Math.min(...v,0),hi=Math.max(...v,0),k=270/(hi-lo),X=t=>45+(t-lo)*k,y=120,R=(p,q,col,w)=>`<circle cx="${n((X(p)+X(q))/2)}" cy="${y}" r="${n(Math.abs(X(p)-X(q))/2)}" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-width="${w}"/>`;
  const f=Math.min(1,100/((Math.max(...v)-Math.min(...v))*k/2));
  return {svg:`<g transform="translate(${n(180*(1-f))} ${n(120*(1-f))}) scale(${n(f*100)/100})">`+R(v[0],v[2],WARM,3)+R(v[0],v[1],BLUE,2.5)+R(v[1],v[2],BLUE,2.5)+'</g>'+line(20,y,340,y,MUTED,1.5)+text(345,y-8,'σ','end',MUTED)+[[a,la],[b,lb],[c,lc]].map(([q,l])=>{const x=180+(X(+q)-180)*f,i=+q===Math.max(...v)?1:+q===Math.min(...v)?-1:0;return `<circle cx="${n(x)}" cy="${y}" r="4" fill="${INK}"/>`+text(x+(i||1)*7,y+(i?20:-9),l,i<0?'end':'start')}).join(''),size:[360,245],label:'Three Mohr circles'}}
};
export const plainDraw=(draw,args)=>draws[draw](args);
export const drawingNames=Object.keys(draws);
export function drawing({draw,args={}}){
 if(!Object.hasOwn(draws,draw))throw new Error('Unknown drawing: '+draw);
 const plain=Object.fromEntries(Object.entries(args).map(([k,v])=>[k,/^−[\d.]+$/.test(String(v))&&['hi','lo','x','y'].includes(k)?String(v).replace('−','-'):v]));
 const read=new Set(),d=draws[draw](new Proxy(plain,{get:(o,k)=>{read.add(k);return o[k]}})),lost=Object.keys(args).find(k=>!read.has(k));
 if(lost)throw new Error(`Drawing ${draw} has no option ${lost}`);
 // Drawings that are described by lists of positions name the texts that they show.
 const labels=['steps','beam','vm','section','shaft','parallel','truss','slope','rig','slide'].includes(draw)?[...d.svg.matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1].trim()).filter(Boolean):Object.entries(args).filter(([k])=>!['hi','lo','x','y','a','b','c','ask','edge','kind','turn','r','rc','ra','rp','t','k','lo','hi','re','eta','x','on','show','from','go','full','h','left','right','unit','ask','iso','ideal','tmin','tmax','smin','smax','cold','hot','Ca','Cb','vmax','pmax','ticks','p','v','in','out','name','W','Q','hot','cold','H','L','QH','QL'].includes(k)||/[^\d.-]/.test(String(args[k]))).map(([,v])=>v);
 const label=d.label+(labels.length?'. Labels: '+labels.join(', ')+'.':'.');
 return `<svg viewBox="0 0 ${d.size[0]} ${d.size[1]}" role="img" aria-label="${esc(label)}" class="drawing" style="max-width:${d.size[0]*1.15}px">${d.svg}</svg>`;
}
