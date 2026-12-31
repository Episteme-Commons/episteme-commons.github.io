// Question engine: drawing, marking and the browser-local record. No answers leave the device.
export const QUESTION_KEY='episteme.questions.v1';
export const CLOSING_SIZE=10, CLOSING_PASS=8;
// A topic is taught in up to four levels. Each level has its own check, and any check may be taken first.
export const LEVELS=Object.freeze([{n:1,name:'Foundations'},{n:2,name:'Core'},{n:3,name:'GATE and BARC'},{n:4,name:'Mastery'}]);
export const levelName=n=>LEVELS[n-1].name;
// The higher levels need several steps per question, so their checks are shorter.
export const checkOf=(n=1)=>n===1?{size:CLOSING_SIZE,pass:CLOSING_PASS}:{size:5,pass:4};
export const checkKey=(id,n=1)=>n===1?id:id+'.L'+n;
export const levelOf=q=>q.level??1;
export const levelsIn=bank=>[...new Set(bank.questions.map(levelOf))].sort();
// BARC OCES/DGFS online exam: 100 questions in 120 minutes, +3 right, −1 wrong, 0 blank.
export const EXAM=Object.freeze({correct:3,wrong:-1,blank:0,seconds:72});
export const EXAM_LENGTHS=Object.freeze([10,20,30,50,100]);
const HISTORY=20, DAY_MS=1e15;

// ---- Arithmetic in question templates. A small parser, so no code is ever evaluated.
const DEG=Math.PI/180;
// The share of a bell curve left of z, as a sum of a fast series. Angles are in degrees.
export const below=z=>{if(z<-8)return 0;if(z>8)return 1;let s=z,t=z;for(let i=3;Math.abs(t)>1e-17;i+=2){t*=z*z/i;s+=t}return .5+s*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)};
const FUNCTIONS=Object.freeze({sqrt:Math.sqrt,ln:Math.log,exp:Math.exp,sin:x=>Math.sin(x*DEG),cos:x=>Math.cos(x*DEG),tan:x=>Math.tan(x*DEG),atan:x=>Math.atan(x)/DEG,normal:below});
export function evaluate(source,vars={}){
 const tokens=source.match(/\d+(?:\.\d+)?|[a-z]+|[-+*/^()]/g)??[];
 if(tokens.join('')!==source.replace(/\s/g,''))throw new Error('Bad expression: '+source);
 let i=0;
 const sum=()=>{let x=product();while(tokens[i]==='+'||tokens[i]==='-')x=tokens[i++]==='+'?x+product():x-product();return x};
 const product=()=>{let x=unary();while(tokens[i]==='*'||tokens[i]==='/')x=tokens[i++]==='*'?x*unary():x/unary();return x};
 const unary=()=>tokens[i]==='-'?(i++,-unary()):power();
 const power=()=>{const x=atom();return tokens[i]==='^'?(i++,x**unary()):x};
 const atom=()=>{
  const t=tokens[i++];
  if(t==='('){const x=sum();if(tokens[i++]!==')')throw new Error('Unclosed bracket: '+source);return x}
  if(Object.hasOwn(FUNCTIONS,t??'')){if(tokens[i]!=='(')throw new Error('Bad function: '+source);return FUNCTIONS[t](atom())}
  if(t==='pi')return Math.PI;
  if(/^\d/.test(t??''))return Number(t);
  if(t!==undefined&&Object.hasOwn(vars,t))return vars[t];
  throw new Error('Unknown value in: '+source);
 };
 const x=sum();
 if(i!==tokens.length||!Number.isFinite(x))throw new Error('Bad expression: '+source);
 return x;
}
export const tidy=x=>Number(x.toPrecision(6));
const rounded=(x,n)=>n===undefined?x:Number(x.toFixed(n));
export const show=x=>String(tidy(x)).replace('-','−');
// {a/3|1} shows one decimal.
// Powers are written as 10^3 or 10^{a} in the banks and shown as 10³.
const raised=t=>t.replace(/\^([-−]?\d+)(?!\.?\d)/g,(_,n)=>[...n].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]??'⁻').join(''));
// T_hot, r^0.4 and e^(−3t) are kept as text and split here into plain, lowered and raised parts.
export const parts=t=>String(t).split(/(_(?:∞|[A-Za-z0-9]+)|\^\([^()]+\)|\^[-−]?(?:[\d.]*\d|[a-zµ½]))/).filter(Boolean).map((x,i,all)=>x[0]==='_'&&/[A-Za-zΑ-ω]$/.test(all[i-1]??'')?{as:'sub',text:x.slice(1)}:x[0]==='^'&&x.length>1&&i?{as:'sup',text:x.slice(1).replace(/^\((.*)\)$/,'$1')}:{text:x});
export const markup=t=>parts(t).map(({as,text})=>{const x=text.replace(/&/g,'&amp;').replace(/</g,'&lt;');return as?`<${as}>${x}</${as}>`:x}).join('');
export const fill=(text,vars)=>raised(text.replace(/\{([^}|]+)(?:\|(\d))?\}/g,(_,e,n)=>show(rounded(evaluate(e,vars),n))));
export const close=(x,answer)=>Math.abs(x-answer)<=Math.max(Math.abs(answer)*.005,1e-9);
// Accepts 1,000 · 0,5 · 1e3 · −4 · 3/4. Returns null when it is not a plain number.
export function parseNumber(text){
 let s=String(text).trim().replace(/[−–]/g,'-').replace(/[\s\u00a0\u202f]/g,'');
 s=/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)?s.replaceAll(',',''):s.replace(',','.');
 const n='[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?';
 const m=new RegExp('^('+n+')(?:/('+n+'))?$','i').exec(s);if(!m)return null;
 const x=Number(m[1])/(m[2]===undefined?1:Number(m[2]));
 return Number.isFinite(x)?x:null;
}

// ---- Drawing
export function shuffle(list,rng=Math.random){
 const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
// A drawn item stores only choices, so a reload shows the same question.
export function drawItem(q,rng=Math.random){
 return {id:q.id,vars:Object.values(q.vars??{}).map(v=>Math.floor(rng()*v.length)),order:shuffle([0,1,2,3],rng)};
}
export function valuesOf(q,item){return Object.fromEntries(Object.entries(q.vars??{}).map(([k,v],i)=>[k,v[item.vars[i]]]))}
const filled=(f,vars)=>f?{draw:f.draw,args:Object.fromEntries(Object.entries(f.args??{}).map(([k,v])=>[k,fill(String(v),vars)]))}:null;
// figure stands beside the question. after holds the numbers for the solution in pictures, and is never shown before the answer.
// act lets the reader answer on the figure itself: turn an element, place a mark, or sketch a line.
const shown=(q,vars,plain)=>({figure:filled(q.figure,vars),after:filled(q.after??q.figure,vars),plain,...(q.act&&!plain?{act:q.act}:{})});
// Returns everything needed to show and mark one drawn question.
// asChoice turns a typed-number question into four choices, because the BARC exam has only those.
export function view(q,item,asChoice=false){
 const vars=valuesOf(q,item);
 if(q.type==='sketch'){
  const answer=q.act.points.map(p=>tidy(evaluate(p.value,vars)));
  return {id:q.id,...shown(q,vars,false),kind:'sketch',prompt:fill(q.prompt,vars),working:fill(q.working,vars),unit:q.unit,answer};
 }
 if(q.type==='number'){
  const answer=tidy(rounded(evaluate(q.answer,vars),q.decimals));vars.ans=answer;
  const mistakes=[];
  for(const m of q.mistakes){
   const value=tidy(rounded(evaluate(m.value,vars),q.decimals));
   if(!close(value,answer)&&!mistakes.some(x=>show(x.value)===show(value)))mistakes.push({value,why:m.why?fill(m.why,vars):''});
  }
  const base={id:q.id,...shown(q,vars,asChoice),prompt:fill(q.prompt,vars),working:fill(q.working,vars),unit:q.unit??'',answer};
  if(!asChoice)return {...base,kind:'number',mistakes};
  const unit=base.unit?withUnit('',base.unit):'';
  const all=[{text:show(answer)+unit,right:true,why:''},...mistakes.slice(0,3).map(m=>({text:show(m.value)+unit,right:false,why:m.why}))];
  return {...base,kind:'choice',options:item.order.map(i=>all[i])};
 }
 return {id:q.id,kind:'choice',...shown(q,vars,asChoice),prompt:q.prompt,working:q.working,unit:'',options:item.order.map(i=>({text:q.options[i].text,right:i===0,why:q.options[i].why??''}))};
}
const sketched=(v,list)=>list.map((y,i)=>show(y)+' at '+show(v.act.points[i].x)+' m').join(', ')+' ('+v.unit+')';
const withUnit=(x,u)=>x+(u==='°'?u:u?(/^10/.test(u)?' × ':' ')+u:'');
export const rightText=v=>v.kind==='sketch'?sketched(v,v.answer):v.kind==='number'?withUnit(show(v.answer),v.unit):v.options.find(o=>o.right).text;
// mark → 'right' | 'wrong' | 'blank', plus the reason for a recognised mistake.
export function mark(v,answer){
 if(answer===null||answer===undefined||answer==='')return {result:'blank',why:''};
 if(v.kind==='choice'){const o=v.options[answer];return {result:o?.right?'right':'wrong',why:o?.why??''}}
 if(v.kind==='sketch'){
  const y=String(answer).split(';').map(Number),off=v.answer.findIndex((a,i)=>!(Math.abs(y[i]-a)<=v.act.tolerance+1e-9));
  return off<0?{result:'right',why:''}:{result:'wrong',why:'Look again at the value '+show(v.act.points[off].x)+' m from the left end.'};
 }
 const x=parseNumber(answer);
 if(x!==null&&(close(x,v.answer)||v.act&&Math.abs(x-v.answer)<=v.act.tolerance+1e-9))return {result:'right',why:''};
 return {result:'wrong',why:x===null?'':v.mistakes.find(m=>close(x,m.value))?.why??''};
}
// Takes questions evenly across learning goals, the least recently seen first.
export function pickFrom(pool,n,seen={},rng=Math.random,mixGoals=false){
 const goals=new Map();
 for(const q of shuffle(pool,rng))goals.set(q.outcome,[...(goals.get(q.outcome)??[]),q]);
 let groups=[...goals.values()].map(g=>g.sort((a,b)=>(seen[a.id]??0)-(seen[b.id]??0)));
 const fresh=g=>g.filter(q=>!seen[q.id]).length;
 groups=mixGoals?shuffle(groups,rng):groups.sort((a,b)=>fresh(b)-fresh(a)||b.length-a.length);
 const out=[];
 while(out.length<n&&groups.some(g=>g.length))for(const g of groups)if(g.length&&out.length<n)out.push(g.shift());
 return out;
}
export const poolOf=(bank,reach=4)=>bank.questions.filter(q=>!q.quick&&levelOf(q)<=reach);
// How often an exam asks at each level, for a reader who has passed level 1, 2, 3 or 4.
export const EXAM_MIX=Object.freeze([[1],[.3,.7],[.1,.3,.6],[.1,.2,.5,.2]]);
export function pickByLevel(pool,n,reach,seen={},rng=Math.random){
 const mix=EXAM_MIX[reach-1],left=mix.map((_,i)=>pool.filter(q=>levelOf(q)===i+1)),take=mix.map(()=>0);
 for(let k=0;k<Math.min(n,pool.length);k++){
  const open=mix.map((w,i)=>take[i]<left[i].length?w:0);let x=rng()*open.reduce((s,w)=>s+w,0),i=0;
  while(i<open.length-1&&(x>=open[i]||!open[i])){x-=open[i];i++}
  if(!open[i])i=open.findIndex(w=>w);
  take[i]++;
 }
 return left.flatMap((list,i)=>pickFrom(list,take[i],seen,rng,true));
}
export function drawClosing(bank,seen={},rng=Math.random,level=1){
 return shuffle(pickFrom(poolOf(bank).filter(q=>levelOf(q)===level),checkOf(level).size,seen,rng),rng).map(q=>drawItem(q,rng));
}
// reach: the highest passed level per topic. Topics without levels count as level 1.
export function drawExam(banks,n,seen={},rng=Math.random,reach={}){
 const topics=shuffle(banks.map(b=>({...b,questions:b.questions.filter(q=>q.type!=='sketch')})),rng),top=b=>reach[b.lesson]??1,room=topics.map(b=>poolOf(b,top(b)).length),share=topics.map(()=>0);
 let left=Math.min(n,room.reduce((s,x)=>s+x,0));
 while(left)for(let i=0;i<topics.length&&left;i++)if(share[i]<room[i]){share[i]++;left--}
 return shuffle(topics.flatMap((b,i)=>pickByLevel(poolOf(b,top(b)),share[i],top(b),seen,rng)),rng).map(q=>drawItem(q,rng));
}
export const findQuestion=(banks,id)=>banks.find(b=>id.startsWith(b.lesson+'.'))?.questions.find(q=>q.id===id);
export const lessonOf=id=>id.split('.')[0];
export function examScore(results){
 const n=k=>results.filter(r=>r===k).length,right=n('right'),wrong=n('wrong'),blank=n('blank');
 return {right,wrong,blank,marks:right*EXAM.correct+wrong*EXAM.wrong+blank*EXAM.blank,max:results.length*EXAM.correct};
}
export const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
export const examSeconds=n=>n*EXAM.seconds;
// The clock follows real time, so a reload or a sleeping tab does not add minutes.
export const secondsLeft=(a,now)=>Math.max(0,Math.min(examSeconds(a.items.length),Math.ceil((a.startedAt+examSeconds(a.items.length)*1000-now)/1000)));

// ---- Browser record
export const emptyRecord=()=>({version:1,seen:{},missed:[],closings:{},exam:null,exams:[]});
const id=x=>typeof x==='string'&&/^[A-Z]\d\d-\d\d\.q\d{2,3}$/.test(x);
const lesson=x=>typeof x==='string'&&/^[A-Z]\d\d-\d\d(\.L[2-4])?$/.test(x);
const count=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validItem=x=>plain(x)&&id(x.id)&&Array.isArray(x.vars)&&x.vars.length<=6&&x.vars.every(v=>count(v,50))&&Array.isArray(x.order)&&x.order.length===4&&[0,1,2,3].every(i=>x.order.includes(i));
const validAnswer=x=>x===null||count(x,3)||(typeof x==='string'&&x.length<=40);
const validSet=(a,time)=>plain(a)&&count(a[time],DAY_MS)&&Array.isArray(a.items)&&a.items.length>0&&a.items.length<=200&&a.items.every(validItem)&&Array.isArray(a.answers)&&a.answers.length===a.items.length&&a.answers.every(validAnswer);
const validActive=a=>a===null||(validSet(a,'startedAt')&&count(a.current,a.items.length-1)&&Array.isArray(a.marked)&&a.marked.length===a.items.length&&a.marked.every(m=>typeof m==='boolean'));
export function validateRecord(s){
 return plain(s)&&s.version===1&&plain(s.seen)&&Object.entries(s.seen).every(([k,v])=>id(k)&&count(v,DAY_MS))
 &&Array.isArray(s.missed)&&s.missed.every(m=>plain(m)&&id(m.id)&&count(m.due,1e5)&&count(m.streak,1))&&new Set(s.missed.map(m=>m.id)).size===s.missed.length
 &&plain(s.closings)&&Object.entries(s.closings).every(([k,c])=>lesson(k)&&plain(c)&&count(c.tries,1e6)&&count(c.best,CLOSING_SIZE)&&(c.passedAt===null||count(c.passedAt,DAY_MS))&&validActive(c.active)&&(c.last===null||validSet(c.last,'finishedAt')))
 &&validActive(s.exam)&&Array.isArray(s.exams)&&s.exams.length<=HISTORY&&s.exams.every(e=>validSet(e,'finishedAt')&&count(e.seconds,examSeconds(200)));
}
export function readRecord(storage){
 try{
  const raw=storage.getItem(QUESTION_KEY),state=raw===null?emptyRecord():JSON.parse(raw);
  if(!validateRecord(state))throw new Error('Unrecognized question record');
  return {state,ok:true};
 }catch{return {state:emptyRecord(),ok:false}}
}
// Reads again before writing, and never overwrites a record it cannot read.
export function writeRecord(storage,change){
 const loaded=readRecord(storage);if(!loaded.ok)return loaded;
 try{
  const state=change(loaded.state);if(!validateRecord(state))throw new Error('Invalid question record');
  storage.setItem(QUESTION_KEY,JSON.stringify(state));return {state,ok:true};
 }catch{return {state:loaded.state,ok:false}}
}
export const newAttempt=(items,now)=>({startedAt:now,items,answers:items.map(()=>null),marked:items.map(()=>false),current:0});
export const closingOf=(s,id)=>s.closings[id]??{tries:0,best:0,passedAt:null,active:null,last:null};
// The highest passed level: 0 until the topic is completed. A higher check covers the levels below it.
export const reachOf=(s,completed,id)=>!completed.includes(id)?0:Math.max(1,...LEVELS.slice(1).filter(l=>closingOf(s,checkKey(id,l.n)).passedAt!==null).map(l=>l.n));
const sawItems=(s,items,now)=>({...s.seen,...Object.fromEntries(items.map(i=>[i.id,now]))});
export const startClosing=(s,id,items,now)=>({...s,seen:sawItems(s,items,now),closings:{...s.closings,[id]:{...closingOf(s,id),active:newAttempt(items,now)}}});
export const startExam=(s,items,now)=>({...s,seen:sawItems(s,items,now),exam:newAttempt(items,now)});
// A miss returns tomorrow. A right answer moves it three days on; a second one clears it.
export function noteResult(missed,id,right,day){
 const old=missed.find(m=>m.id===id),rest=missed.filter(m=>m.id!==id);
 if(!right)return [...rest,{id,due:day+1,streak:0}];
 return !old||old.streak===1?rest:[...rest,{id,due:day+3,streak:1}];
}
const noteAll=(missed,items,results,day)=>items.reduce((m,x,i)=>noteResult(m,x.id,results[i]==='right',day),missed);
export function finishClosing(s,id,results,now,day){
 const c=closingOf(s,id),a=c.active;if(!a)return s;
 const right=results.filter(r=>r==='right').length,pass=checkOf(Number(id.split('.L')[1]??1)).pass;
 return {...s,missed:noteAll(s.missed,a.items,results,day),closings:{...s.closings,[id]:{tries:c.tries+1,best:Math.max(c.best,right),passedAt:right>=pass?now:c.passedAt,active:null,last:{finishedAt:now,items:a.items,answers:a.answers}}}};
}
export function finishExam(s,results,now,day){
 const a=s.exam;if(!a)return s;
 const seconds=examSeconds(a.items.length)-secondsLeft(a,now);
 const entry={finishedAt:Math.min(now,a.startedAt+examSeconds(a.items.length)*1000),seconds,items:a.items,answers:a.answers};
 return {...s,missed:noteAll(s.missed,a.items,results,day),exam:null,exams:[entry,...s.exams].slice(0,HISTORY)};
}
// One journal entry per question: a repeat miss replaces the earlier entry.
export function journalMisses(study,entries){
 const ids=new Set(entries.map(e=>e.id));
 return {...study,journal:[...entries,...study.journal.filter(n=>!ids.has(n.id))].slice(0,1000)};
}
export function journalEntry(v,answer,day){
 const given=v.kind==='sketch'?sketched(v,String(answer).split(';').map(Number)):v.kind==='number'?withUnit(answer,v.unit):v.options[answer].text;
 return {id:v.id,lesson:lessonOf(v.id),date:day,error:(v.prompt+' I answered: '+given).slice(0,1000),correction:('Answer: '+rightText(v)+'. '+v.working).slice(0,1000)};
}
