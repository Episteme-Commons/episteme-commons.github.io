// The figures to play with inside the lessons: they stay readable at every place, and their numbers agree with formulas by hand.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {labs} from '../src/lib/labs/index.mjs';
const near=(a,b,t=.02)=>assert.ok(Math.abs(a-b)<=t,`${a} is not ${b}`),root=new URL('..',import.meta.url);
const number=t=>Number(t.replace('−','-'));

test('every lab is used once in a lesson, and every lesson names a lab that exists',()=>{
 const used=fs.readdirSync(new URL('src/lessons/',root)).flatMap(f=>[...fs.readFileSync(new URL('src/lessons/'+f,root),'utf8').matchAll(/<Lab id="([^"]+)"/g)].map(m=>m[1]));
 assert.deepEqual([...used].sort(),Object.keys(labs).sort());
});
for(const [id,lab] of Object.entries(labs)){
 test(id+' draws clean figures on a phone and on a desk, also when handles are pulled too far',()=>{
  for(const W of [300,680])for(let i=0;i<=10;i++){
   const s=lab.demo(i/10);
   const clean=q=>assert.doesNotMatch(lab.draw(q,W)+lab.says(q),/NaN|undefined|Infinity/);clean(s);
   for(const g of lab.grips(s,W)){
    assert.ok(g.x>=-1&&g.x<=W+1&&g.y>0&&g.y<lab.height(W),`${g.id} is outside at ${W} px, ${i}`);assert.ok(g.label&&g.value);
    for(const [dx,dy] of [[0,0],[900,-600],[-900,600]])clean(lab.move(s,g.id,g.x+dx,g.y+dy,W));
   }
  }
  for(const [,p] of lab.presets??[])assert.doesNotMatch(lab.draw({...lab.start,...p},300),/NaN|undefined/);
 });
 test(id+' has tasks that are open at the start and can all be reached with the handles',()=>{
  for(const g of lab.goals)assert.equal(!!g.done(lab.start),false,g.text);
  // Walk over all places the handles can reach, two handles deep, from the start and from each preset.
  const open=new Set(lab.goals.keys()),W=680,H=lab.height(W),see=s=>{for(const i of open)if(lab.goals[i].done(s))open.delete(i)};
  const spots=(s,g,n)=>Array.from({length:n+1},(_,i)=>[[W*i/n,g.y],[g.x,H*i/n]]).flat().map(([x,y])=>lab.move(s,g.id,x,y,W));
  let level=[lab.start,...(lab.presets??[]).map(([,p])=>({...lab.start,...p}))];level.forEach(see);
  for(let depth=0;depth<3&&open.size;depth++){const next=new Map();for(const s of level)for(const g of lab.grips(s,W))for(const q of spots(s,g,depth?80:240)){see(q);if(next.size<900)next.set(JSON.stringify(q),q)}level=[...next.values()]}
  assert.deepEqual([...open].map(i=>lab.goals[i].text),[]);
 });
}
test('the numbers of the labs agree with formulas by hand',()=>{
 const cut=labs['beam-cut'].facts({...labs['beam-cut'].start,P:[[2,.8]],cut:2});near(cut.M,.8);near(cut.V,.4);
 const hill=labs['beam-hill'].facts({...labs['beam-hill'].start,q:[[0,6,0,6]]});near(hill.F,18);near(hill.at,4);near(hill.top[0],6/Math.sqrt(3),.05);near(hill.top[1],6*36/(9*Math.sqrt(3)),.03);
 const feet=labs['beam-feet'].facts(10*(Math.SQRT2-1)/2);near(feet.over,feet.mid,.01);
 const [x,m]=labs['beam-crane'].best(3);near(x,5.5,.06);near(m,60*5.5*5.5/12,.1);
 const back=labs['beam-back'].facts({L:8,m:[16,24,12]});assert.deepEqual(back.V,[8,4,-6,-6]);assert.deepEqual(back.P,[4,10,0]);
 const rope=labs['beam-cable'].facts(labs['beam-cable'].start);near(rope.top[1],(10*7+5*3)/10*3,.02);near(rope.H,12.75,.02);
 const line=labs['beam-influence'];near(line.M(2.4,3),10*2.4*5/8);near(line.M(3,2.4),line.M(2.4,3));
 near(number(/= ([\d.]+) kN·m/.exec(labs['beam-spread'].says({L:4,c:2}))[1]),15);
});
