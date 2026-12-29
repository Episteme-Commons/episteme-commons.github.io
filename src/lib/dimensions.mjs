// Exact integer dimensional algebra for the four-dimensional teaching subset.
// Each term is a product of quantity factors with signed integer powers.
// Dimension-one scalar coefficients do not change a term's vector.
export const basis = Object.freeze(['M','L','T','Θ']);
const equal = (a,b) => a.every((v,i)=>v===b[i]);
function vector(d) {
  if(!Array.isArray(d)||d.length!==basis.length||!d.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<=12))
    throw new RangeError('Invalid base-dimension vector');
  return d;
}
export function dimensionOfTerm(factors, quantities) {
  if(!Array.isArray(factors)||factors.length>8) throw new RangeError('At most eight factors per term');
  const result=basis.map(()=>0);
  for(const {quantity,power} of factors) {
    if(!Object.hasOwn(quantities,quantity)) throw new RangeError('Unknown quantity: '+quantity);
    if(!Number.isInteger(power)||Math.abs(power)>3) throw new RangeError('Power outside integer range −3…3');
    vector(quantities[quantity].dimension).forEach((value,i)=>result[i]+=power*value);
  }
  return result;
}
export function checkEquation(target, terms, quantities) {
  if(!Object.hasOwn(quantities,target)) throw new RangeError('Unknown target');
  if(!Array.isArray(terms)||terms.length<1||terms.length>4) throw new RangeError('One to four additive terms required');
  const lhs=vector(quantities[target].dimension).slice();
  const rhs=terms.map(f=>dimensionOfTerm(f,quantities));
  const homogeneous=rhs.every(d=>equal(d,rhs[0]));
  const matches=rhs.every(d=>equal(d,lhs));
  return {lhs,rhs,homogeneous,matches,status:!homogeneous?'incompatible-sum':matches?'consistent':'target-mismatch'};
}
export function dimensionText(d) {
  return d.every(x=>x===0)?'1':d.map((x,i)=>x===0?'':basis[i]+(x===1?'':'^'+x)).filter(Boolean).join(' ');
}
