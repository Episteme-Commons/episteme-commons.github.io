import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as Q from '../src/lib/questions.mjs';
import {drawing,drawingNames} from '../src/lib/diagrams.mjs';
import {solveBeam} from '../src/lib/beam.mjs';
import {solveTruss} from '../src/lib/truss.mjs';
import {scene,sceneNames,acting,readBeam,readTruss} from '../src/lib/motion.mjs';
import {emptyStudy,addNote,validateStudy} from '../src/lib/study.mjs';
const dir=new URL('../curriculum/questions/',import.meta.url);
const banks=fs.readdirSync(dir).map(f=>JSON.parse(fs.readFileSync(new URL(f,dir),'utf8')));
const all=banks.flatMap(b=>b.questions);
const seeded=(s=1)=>()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};
const store=(raw=null)=>({getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,Q.QUESTION_KEY);raw=v}});
const goalsOf=(bank,items)=>items.map(i=>bank.questions.find(q=>q.id===i.id).outcome);
test('expressions: order, powers, signs and rejected input',()=>{
 for(const [e,x] of [['2+3*4',14],['(2+3)*4',20],['18/3*2',12],['-(3^2)',-9],['-3^2',-9],['2^-1',.5],['a*b-c',1]])assert.equal(Q.evaluate(e,{a:2,b:3,c:5}),x);
 for(const e of ['1/0','2+','alert(1)','(1','a.b','constructor','1 2'])assert.throws(()=>Q.evaluate(e,{a:1}),undefined,e);
});
test('typed numbers',()=>{
 for(const [t,x] of [['1,000',1000],['12,500.5',12500.5],['0,5',.5],['−4',-4],[' 1e3 ',1000],['3/4',.75],['1 000',1000],['.5',.5]])assert.equal(Q.parseNumber(t),x,t);
 for(const t of ['','20 m','abc','1/0','--2','1,2,3','0x10'])assert.equal(Q.parseNumber(t),null,t);
});
test('every question renders for every combination of its numbers, both ways',()=>{
 let n=0;
 for(const q of all){
  const rows=Object.values(q.vars??{}).reduce((a,v)=>a.flatMap(r=>v.map((_,i)=>[...r,i])),[[]]);
  for(const vars of rows)for(const asChoice of [false,true]){
   const v=Q.view(q,{id:q.id,vars,order:[3,1,0,2]},asChoice);n++;
   assert.doesNotMatch([v.prompt,v.working,...(v.options??v.mistakes??[]).map(o=>(o.text??'')+o.why)].join(),/[{}]|NaN/,q.id);
   if(q.figure){const svg=drawing(v.figure);assert.ok(drawingNames.includes(v.figure.draw));assert.doesNotMatch(svg,/NaN|undefined|[{}]/,q.id);assert.match(svg,/aria-label="[^"]{15,}"/)}
   if(v.kind==='sketch'){assert.equal(Q.mark(v,v.answer.join(';')).result,'right',q.id);assert.equal(Q.mark(v,v.answer.map(()=>0).join(';')).result,'wrong',q.id);assert.match(Q.rightText(v),/ at .* m/);assert.equal(Q.mark(v,null).result,'blank');continue}
   if(v.kind==='choice'){
    assert.equal(v.options.length,4);assert.equal(new Set(v.options.map(o=>o.text)).size,4,q.id+vars);assert.equal(v.options.filter(o=>o.right).length,1);
    v.options.forEach((o,i)=>assert.equal(Q.mark(v,i).result,o.right?'right':'wrong'));
   }else{
    assert.equal(Q.mark(v,Q.show(v.answer)).result,'right',q.id);
    for(const m of v.mistakes){const r=Q.mark(v,Q.show(m.value));assert.equal(r.result,'wrong',q.id);}
   }
   assert.equal(Q.mark(v,null).result,'blank');
  }
 }
 assert.ok(n>500);
});
test('moving figures and solutions in pictures draw every number set, from start to end',()=>{
 const clean=(svg,id)=>assert.doesNotMatch(svg,/NaN|undefined|Infinity|[{}]/,id);let acts=0,solutions=0;
 for(const q of all){
  const rows=Object.values(q.vars??{}).reduce((a,v)=>a.flatMap(r=>v.map((_,i)=>[...r,i])),[[]]);
  for(const vars of rows){
   const v=Q.view(q,{id:q.id,vars,order:[3,1,0,2]});
   if(q.after)assert.ok(sceneNames.includes(q.after.draw),q.id);
   const before=scene(v.figure),after=scene(v.after);
   if(before?.load)for(const u of [0,.3,1])clean(before.load(u),q.id);
   if(q.after)assert.ok(after?.steps?.length,q.id);
   for(const s of after?.steps??[]){solutions++;assert.ok(s.say.length>10,q.id);clean(s.say,q.id);for(const u of [0,.5,1])clean(s.draw(u),q.id)}
   if(v.act){acts++;for(const x of [null,v.kind==='sketch'?v.answer:v.answer])clean(acting(v.figure,v.act,x).svg,q.id)}
  }
 }
 assert.ok(acts>10);assert.ok(solutions>100);
});
test('an exam keeps figures still and asks for no sketch',()=>{
 for(const q of all.filter(q=>q.act&&q.type==='number')){const v=Q.view(q,{id:q.id,vars:[0],order:[0,1,2,3]},true);assert.equal(v.kind,'choice');assert.equal(v.act,undefined);assert.equal(v.plain,true)}
 const bank=banks.find(b=>b.questions.some(q=>q.type==='sketch'));
 for(let s=1;s<30;s++)assert.ok(Q.drawExam([bank],100,{},seeded(s),{[bank.lesson]:4}).every(i=>Q.findQuestion(banks,i.id).type!=='sketch'));
});
test('beam solver against hand results, and sketch answers against the solver',()=>{
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.01*Math.max(1,Math.abs(b)),a+' is not '+b),top=f=>Math.max(...f.map(p=>p[1])),low=f=>Math.min(...f.map(p=>p[1]));
 for(const [beam,hi,lo] of [
  [{L:4,supports:[['hinge',0],['roller',4]],P:[[2,10]]},10,0],
  [{L:4,supports:[['hinge',0],['roller',4]],q:[[0,4,3,3]]},6,0],
  [{L:3,supports:[['wall',0]],P:[[3,2]]},0,-6],
  [{L:4,supports:[['wall',0],['roller',4]],q:[[0,4,2,2]]},9*2*16/128,-4],
  [{L:6,supports:[['wall',0],['wall',6]],P:[[3,8]]},6,-6]]){const b=solveBeam(beam);near(top(b.M),hi);near(low(b.M),lo)}
 for(const q of all.filter(q=>q.act&&q.figure.draw==='beam'&&!q.figure.args.rods))for(let i=0;i<3;i++){
  const v=Q.view(q,{id:q.id,vars:[i],order:[0,1,2,3]}),b=solveBeam(readBeam(v.figure.args).model),line=q.type==='sketch'?b[q.act.shows]:null,at=x=>line.filter(p=>Math.abs(p[0]-x)<1e-6).map(p=>p[1]);
  if(line)v.act.points.forEach((p,k)=>assert.ok(at(p.x).some(y=>Math.abs(y-v.answer[k])<1e-3),q.id+' '+at(p.x)+' '+v.answer[k]));
  else{const peak=b.M.reduce((a,p)=>p[1]>a[1]?p:a);if(/largest/.test(q.prompt))near(peak[0],v.answer)}
 }
});
test('truss solver: balance of every joint, known bar forces, and the answers of the bank',()=>{
 const near=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b)),m+' '+a+' is not '+b);let n=0;
 for(const q of all.filter(q=>q.figure?.draw==='truss')){
  const v=Q.view(q,{id:q.id,vars:Object.keys(q.vars??{}).map(()=>1),order:[0,1,2,3]}),{model}=readTruss(v.figure.args),r=solveTruss(model),sum=model.nodes.map(()=>[0,0]);n++;
  for(const [i,x,y] of model.loads){sum[i][0]+=x;sum[i][1]+=y}
  for(const s of r.reactions){sum[s.at][0]+=s.force*s.d[0];sum[s.at][1]+=s.force*s.d[1]}
  model.bars.forEach(([i,j],k)=>{const d=[0,1].map(c=>model.nodes[j][c]-model.nodes[i][c]),l=Math.hypot(...d);for(const c of [0,1]){sum[i][c]+=r.force[k]*d[c]/l;sum[j][c]-=r.force[k]*d[c]/l}});
  for(const p of sum.flat())near(p,0,q.id);
  if(q.type==='number')assert.ok(r.force.some(f=>Math.abs(Math.abs(f)-v.answer)<5e-4*v.answer),q.id+' '+v.answer+' '+r.force);
 }
 assert.ok(n>5);
 assert.throws(()=>solveTruss({nodes:[[0,0],[1,0],[1,1],[0,1]],bars:[[0,1],[1,2],[2,3],[3,0]],sup:[[0,'hinge'],[1,'roller']],loads:[]}));
});
test('closing set: 10 different questions, all goals, retake shares none',()=>{
 for(const bank of banks)for(let s=1;s<40;s++){
  const rng=seeded(s),a=Q.drawClosing(bank,{},rng);
  assert.equal(new Set(a.map(i=>i.id)).size,10);assert.equal(new Set(goalsOf(bank,a)).size,3);
  assert.ok(a.every(i=>!Q.findQuestion(banks,i.id).quick));
  const b=Q.drawClosing(bank,Object.fromEntries(a.map(i=>[i.id,5])),rng);
  assert.equal(b.filter(i=>a.some(x=>x.id===i.id)).length,0,bank.lesson);
 }
});
test('exam: even split, no repeats, least recently seen first, capped by the bank',()=>{
 for(const [k,n] of [[1,10],[2,20],[3,20],[5,30],[5,100]]){
  const items=Q.drawExam(banks.slice(0,k),n,{},seeded(n+k));assert.equal(items.length,n);assert.equal(new Set(items.map(i=>i.id)).size,n);
  const per=banks.slice(0,k).map(b=>items.filter(i=>Q.lessonOf(i.id)===b.lesson).length);assert.ok(Math.max(...per)-Math.min(...per)<=1,String(per));
 }
 assert.equal(Q.drawExam(banks.slice(0,1),100).length,25);
 const first=Q.drawExam(banks,50,{},seeded(3)),seen=Object.fromEntries(first.map(i=>[i.id,9]));
 const again=Q.drawExam(banks,50,seen,seeded(4));assert.ok(again.filter(i=>seen[i.id]).length<=6);
});
const levelled=banks.filter(b=>Q.levelsIn(b).length>1),levelAt=i=>Q.levelOf(Q.findQuestion(banks,i.id));
test('levels: each check draws only from its level, all goals, and a retake shares none',()=>{
 assert.ok(levelled.length);
 for(const bank of levelled)for(const n of Q.levelsIn(bank))for(let s=1;s<20;s++){
  const {size}=Q.checkOf(n),a=Q.drawClosing(bank,{},seeded(s),n);
  assert.equal(new Set(a.map(i=>i.id)).size,size);assert.ok(a.every(i=>levelAt(i)===n));assert.equal(new Set(goalsOf(bank,a)).size,3);
  const b=Q.drawClosing(bank,Object.fromEntries(a.map(i=>[i.id,5])),seeded(s+50),n);assert.equal(b.filter(i=>a.some(x=>x.id===i.id)).length,0,bank.lesson+n);
 }
});
test('exam draws only from passed levels, mostly level 3 once it is passed',()=>{
 const bank=levelled[0],others=banks.filter(b=>b!==bank).slice(0,3);
 for(const top of [1,2,3,4]){
  const n=[0,0,0,0,0];for(let s=1;s<=100;s++)for(const i of Q.drawExam([bank,...others],20,{},seeded(s*977),{[bank.lesson]:top}))if(Q.lessonOf(i.id)===bank.lesson)n[levelAt(i)]++;
  assert.equal(n.reduce((a,b)=>a+b),500);assert.ok(n.slice(top+1).every(x=>x===0),String(n));if(top>2)assert.ok(n[3]/500>.42&&n[3]>=Math.max(...n),String(n));
 }
 assert.equal(Q.drawExam([bank],200,{},seeded(3),{[bank.lesson]:4}).length,Q.poolOf(bank).length);
});
test('levels: a higher check covers the lower ones; a completed topic keeps level 1',()=>{
 const id=levelled[0].lesson,items=Q.drawClosing(levelled[0],{},seeded(1),3),key=Q.checkKey(id,3),r=n=>items.map((_,i)=>i<n?'right':'wrong');
 let s=Q.emptyRecord();assert.equal(Q.reachOf(s,[],id),0);assert.equal(Q.reachOf(s,[id],id),1);
 s=Q.finishClosing(Q.startClosing(s,key,items,1),key,r(3),2,21000);assert.equal(Q.reachOf(s,[id],id),1);
 s=Q.finishClosing(Q.startClosing(s,key,items,3),key,r(4),4,21000);assert.equal(Q.reachOf(s,[id],id),3);assert.equal(Q.reachOf(s,[],id),0);assert.ok(Q.validateRecord(s));
});
test('roots and rounding',()=>{
 assert.ok(Math.abs(Q.evaluate('2*sqrt(a^2+9)*pi',{a:4})-10*Math.PI)<1e-9);assert.throws(()=>Q.evaluate('sqrt 4'));assert.ok(Math.abs(Q.evaluate('sin(30)+cos(60)+tan(45)+ln(exp(2))')-4)<1e-12);assert.throws(()=>Q.evaluate('sqrt(0-1)'));
 assert.equal(Q.fill('{a/3|1} and {a}',{a:10}),'3.3 and 10');
});
test('BARC marking and pace',()=>{
 assert.deepEqual(Q.examScore(['right','right','wrong','blank']),{right:2,wrong:1,blank:1,marks:5,max:12});
 assert.equal(Q.examScore(['wrong','wrong']).marks,-2);assert.equal(Q.examSeconds(100),120*60);
});
test('clock follows real time',()=>{
 const a=Q.newAttempt(Q.drawExam(banks,10),1000);assert.equal(Q.secondsLeft(a,1000),720);assert.equal(Q.secondsLeft(a,61000),660);assert.equal(Q.secondsLeft(a,9e9),0);assert.equal(Q.secondsLeft(a,0),720);
});
test('closing pass, fail and best result',()=>{
 const items=Q.drawClosing(banks[0]),id=banks[0].lesson,r=n=>items.map((_,i)=>i<n?'right':'wrong');
 let s=Q.startClosing(Q.emptyRecord(),id,items,100);assert.ok(Q.validateRecord(s));assert.equal(s.seen[items[0].id],100);
 s=Q.finishClosing(s,id,r(7),200,21000);let c=Q.closingOf(s,id);assert.equal(c.passedAt,null);assert.equal(c.best,7);assert.equal(s.missed.length,3);assert.ok(Q.validateRecord(s));
 s=Q.finishClosing(Q.startClosing(s,id,items,300),id,r(8),400,21001);assert.equal(Q.closingOf(s,id).passedAt,400);
 s=Q.finishClosing(Q.startClosing(s,id,items,500),id,r(2),600,21002);c=Q.closingOf(s,id);assert.equal(c.passedAt,400);assert.equal(c.best,8);assert.equal(c.tries,3);assert.ok(Q.validateRecord(s));
});
test('missed questions: tomorrow, three days, cleared; a new miss resets',()=>{
 let m=Q.noteResult([],'F00-01.q06',false,10);assert.deepEqual(m,[{id:'F00-01.q06',due:11,streak:0}]);
 m=Q.noteResult(m,'F00-01.q06',true,11);assert.deepEqual(m,[{id:'F00-01.q06',due:14,streak:1}]);
 assert.deepEqual(Q.noteResult(m,'F00-01.q06',true,14),[]);assert.equal(Q.noteResult(m,'F00-01.q06',false,14)[0].streak,0);
 assert.deepEqual(Q.noteResult([],'F00-01.q06',true,10),[]);
});
test('exam history is capped and stays valid',()=>{
 let s=Q.emptyRecord();for(let i=0;i<25;i++){const items=Q.drawExam(banks,10,s.seen);s=Q.finishExam(Q.startExam(s,items,1000*i),items.map(()=>'blank'),1000*i+5000,21000)}
 assert.equal(s.exams.length,20);assert.equal(s.exam,null);assert.equal(s.exams[0].seconds,5);assert.ok(Q.validateRecord(s));
});
test('damaged or blocked storage is never overwritten',()=>{
 for(const raw of ['{','null','{"version":2}',JSON.stringify({...Q.emptyRecord(),missed:[{id:'x',due:1,streak:0}]})]){const st=store(raw);assert.equal(Q.readRecord(st).ok,false);assert.equal(Q.writeRecord(st,s=>s).ok,false);assert.equal(st.getItem(),raw)}
 assert.equal(Q.writeRecord({getItem:()=>null,setItem(){throw Error()}},s=>s).ok,false);
 const st=store();assert.ok(Q.writeRecord(st,s=>Q.startExam(s,Q.drawExam(banks,10),1)).ok);assert.ok(Q.readRecord(st).ok);
});
test('journal keeps one entry per question and leaves other notes alone',()=>{
 const own={id:'n1',lesson:'F00-02',date:1,error:'mine',correction:'mine'};
 for(const q of all){
  const v=Q.view(q,Q.drawItem(q)),bad=v.kind==='number'?'99999':v.kind==='sketch'?v.answer.map(()=>1).join(';'):v.options.findIndex(o=>!o.right),e=Q.journalEntry(v,bad,21000);
  let s=Q.journalMisses(addNote(emptyStudy(),own),[e]);s=Q.journalMisses(s,[{...e,date:21005}]);
  assert.equal(s.journal.length,2);assert.equal(s.journal[0].date,21005);assert.ok(validateStudy(s),q.id);
 }
});

test('section figure: centroid and second moment of the T-section in the lesson',()=>{
 const s=scene({draw:'centre',args:{parts:'0 0 100 20 / 40 20 20 100'}});
 assert.match(s.steps[1].say,/= 80 mm above the base/);assert.match(s.steps[3].say,/I = 5\.33 × 10⁶/);
 assert.match(scene({draw:'centre',args:{parts:'0 0 60 100 / 10 20 40 60 hole'}}).steps[3].say,/no A·d² is needed.*4\.28/);
});

test('rolling wheel, crank and steel figures: known values',()=>{
 assert.match(scene({draw:'iron',args:{c:'0.32'}}).steps[2].say,/pearlite is 40%/);assert.match(scene({draw:'iron',args:{c:'1.2'}}).steps[2].say,/92\.7%/);
 assert.match(scene({draw:'race',args:{kinds:'ball,ring',steps:'1'}}).steps[1].say,/Ball: 71% forwards, Ring: 50% forwards/);
});
test('powers and indices become raised and lowered text',()=>{
 assert.equal(Q.markup(Q.fill('r^0.4 = 2^{a}, T_hot^(k−1) and 10^3. x < y',{a:2})),'r<sup>0.4</sup> = 2², T<sub>hot</sub><sup>k−1</sup> and 10³. x &lt; y');
 for(const q of all)for(const t of [q.prompt,q.working]){const plain=Q.parts(Q.fill(t.replace(/\{[^}]*\}/g,'1'),{})).filter(p=>!p.as).map(p=>p.text).join('');assert.doesNotMatch(plain,/[_^]/,q.id)}
});
test('every question of every bank can be saved in the browser record, also with a number above 99',()=>{
 const s=store();for(const b of banks){const items=b.questions.slice(-5).map(q=>Q.drawItem(q,seeded(5)));const r=Q.writeRecord(s,x=>Q.startClosing(x,b.lesson,items,100));assert.ok(r.ok,b.lesson)}
 assert.ok(Q.validateRecord({...Q.emptyRecord(),seen:Object.fromEntries(all.map(q=>[q.id,100]))}));assert.ok(Q.readRecord(s).ok);
});
