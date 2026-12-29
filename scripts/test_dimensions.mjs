import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dimensionOfTerm,checkEquation,dimensionText} from '../src/lib/dimensions.mjs';
const d=JSON.parse(readFileSync(new URL('../curriculum/labs/f00-03.json',import.meta.url)));
const Q=d.quantities;
const f=(quantity,power)=>({quantity,power});
// Independently specified SI base-unit exponent vectors, order M,L,T,Θ.
// No expected output is calculated using the implementation under test.
const refs={
 F:[1,1,-2,0],m:[1,0,0,0],a:[0,1,-2,0],v:[0,1,-1,0],
 Qdot:[1,2,-3,0],mdot:[1,0,-1,0],cp:[0,2,-2,-1],dT:[0,0,0,1],
 p:[1,-1,-2,0],p0:[1,-1,-2,0],rho:[1,-3,0,0],
 u:[0,0,0,0],Kp:[0,0,0,-1],e:[0,0,0,1],E:[1,2,-2,0],
 ratio:[0,0,0,0],t:[0,0,1,0],tau:[0,0,1,0]
};
test('all displayed quantities map to independent SI reference vectors',()=>{
 assert.deepEqual(Object.keys(Q).sort(),Object.keys(refs).sort());
 for(const [key,expected] of Object.entries(refs))assert.deepEqual(Q[key].dimension,expected,key);
});
const cases={
 force:[['consistent',[[1,1,-2,0]]],['target-mismatch',[[1,1,-1,0]]],['target-mismatch',[[1,-1,2,0]]]],
 'heat-rate':[['target-mismatch',[[1,2,-3,-1]]],['consistent',[[1,2,-3,0]]],['target-mismatch',[[1,0,-1,1]]]],
 pressure:[['incompatible-sum',[[1,-1,-2,0],[0,1,-1,0]]],['consistent',[[1,-1,-2,0],[1,-1,-2,0]]],['consistent',[[1,-1,-2,0],[1,-1,-2,0]]]],
 control:[['target-mismatch',[[0,0,0,1]]],['target-mismatch',[[0,0,0,-2]]],['consistent',[[0,0,0,0]]]],
 energy:[['consistent',[[1,2,-2,0]]],['consistent',[[1,2,-2,0]]],['target-mismatch',[[1,1,-1,0]]]],
 ratio:[['target-mismatch',[[0,0,2,0]]],['consistent',[[0,0,0,0]]],['target-mismatch',[[0,0,-1,0]]]]
};
test('exactly six cases and three candidates per case',()=>{
 assert.deepEqual(d.cases.map(c=>c.id),Object.keys(cases));for(const c of d.cases)assert.equal(c.options.length,3);
});
for(const c of d.cases)for(const [i,o] of c.options.entries())test(c.id+' · '+o.expression,()=>{
 const [status,rhs]=cases[c.id][i];const r=checkEquation(c.target,o.terms,Q);
 assert.deepEqual(r.lhs,refs[c.target]);assert.deepEqual(r.rhs,rhs);assert.equal(r.status,status);
 assert.equal(r.matches,status==='consistent');assert.equal(r.homogeneous,status!=='incompatible-sum');
 const allowed=new Set(c.variables);for(const factor of o.terms.flat())assert.ok(allowed.has(factor.quantity));
});
test('integer powers, cancellation, negative and zero powers',()=>{
 assert.deepEqual(dimensionOfTerm([f('v',2),f('v',-2),f('m',0)],Q),[0,0,0,0]);
 assert.deepEqual(dimensionOfTerm([f('v',-3)],Q),[0,-3,3,0]);
 assert.deepEqual(dimensionOfTerm([],Q),[0,0,0,0]);
});
test('two equal non-target terms remain a target mismatch',()=>{
 assert.equal(checkEquation('p',[[f('v',1)],[f('v',1)]],Q).status,'target-mismatch');
});
test('input bounds reject unknown and inherited keys, noninteger powers and malformed vectors',()=>{
 for(const bad of [f('bogus',1),f('toString',1),f('v',4),f('v',.5),f('v',NaN)])assert.throws(()=>dimensionOfTerm([bad],Q),RangeError);
 assert.throws(()=>dimensionOfTerm([f('v',1)],{v:{dimension:[1,2]}}),RangeError);
 assert.throws(()=>dimensionOfTerm(Array(9).fill(f('m',1)),Q),RangeError);
 assert.throws(()=>checkEquation('p',[],Q),RangeError);
 assert.throws(()=>checkEquation('none',[[]],Q),RangeError);
 assert.throws(()=>checkEquation('p',Array(5).fill([]),Q),RangeError);
});
test('dimension-one and negative exponent display',()=>{
 assert.equal(dimensionText([0,0,0,0]),'1');assert.equal(dimensionText([1,-1,-2,0]),'M L^-1 T^-2');
});
