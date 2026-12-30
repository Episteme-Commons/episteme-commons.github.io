// The four interactive lesson figures: known values and every slider position.
import test from 'node:test';
import assert from 'node:assert/strict';
import {figures as F,shown} from '../src/lib/figures.mjs';
const rows=(id,v)=>Object.fromEntries(F[id].draw(v).rows);
test('every slider position draws finite numbers and a caption',()=>{
 for(const [id,f] of Object.entries(F))for(let i=0;i<=Math.round((f.max-f.min)/f.step);i++){
  const v=Number((f.min+i*f.step).toFixed(3)),d=f.draw(v);
  assert.doesNotMatch(JSON.stringify(d),/NaN|undefined|Infinity|null/,id+' '+v);assert.ok(d.text.length>10);assert.ok(shown(f,v));
 }
});
test('scaling follows length, area, volume and inverse',()=>{
 assert.deepEqual(Object.values(rows('M01-03',2)),['2 ×','4 ×','8 ×','0.5 ×']);
 assert.deepEqual(Object.values(rows('M01-03',.5)),['0.5 ×','0.25 ×','0.13 ×','2 ×']);
});
test('both sides stay equal in every rearranging step',()=>{
 // v = 20, u = 5, a = 3, so t = 5.
 assert.deepEqual([0,1,2].map(i=>rows('M01-04',i)['Value of each side']),[20,20-5,(20-5)/3].map(String));
});
test('carts meet where both equations hold, and never at equal or lower speed',()=>{
 for(const a of [2.5,3,4,7]){const t=20/(a-2);assert.ok(Math.abs(a*t-(20+2*t))<1e-9);assert.equal(rows('M01-05',a)['They meet'],`${+t.toFixed(2)} s, ${+(a*t).toFixed(2)} m`)}
 for(const a of [1,1.5,2])assert.equal(rows('M01-05',a)['They meet'],'Never');
});
test('powers of ten are written out correctly',()=>{
 for(let n=-10;n<=7;n++)assert.equal(Number(rows('M01-06',n)['Written out'].replace(/ m$/,'').replaceAll(' ','')),Number('1e'+n));
});
