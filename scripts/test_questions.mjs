import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as Q from '../src/lib/questions.mjs';
import {drawing,drawingNames} from '../src/lib/diagrams.mjs';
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
   assert.doesNotMatch([v.prompt,v.working,...(v.options??v.mistakes).map(o=>(o.text??'')+o.why)].join(),/[{}]|NaN/,q.id);
   if(q.figure){const svg=drawing(v.figure);assert.ok(drawingNames.includes(v.figure.draw));assert.doesNotMatch(svg,/NaN|undefined|[{}]/,q.id);assert.match(svg,/aria-label="[^"]{15,}"/)}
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
  const v=Q.view(q,Q.drawItem(q)),bad=v.kind==='number'?'99999':v.options.findIndex(o=>!o.right),e=Q.journalEntry(v,bad,21000);
  let s=Q.journalMisses(addNote(emptyStudy(),own),[e]);s=Q.journalMisses(s,[{...e,date:21005}]);
  assert.equal(s.journal.length,2);assert.equal(s.journal[0].date,21005);assert.ok(validateStudy(s),q.id);
 }
});
