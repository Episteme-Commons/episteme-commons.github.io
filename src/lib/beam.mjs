// A small beam solver: any supports, inner hinges, point loads, couples and spread loads, with one EI.
// Signs: loads act downwards, x to the right, a moment that pulls the lower side counts as positive, and V = dM/dx.
export function solveBeam({L,supports,P=[],M=[],q=[]},pieces=80){
 const marks=[0,L,...supports.map(s=>s[1]),...P.map(p=>p[0]),...M.map(m=>m[0]),...q.flatMap(r=>[r[0],r[1]])],near=(a,b)=>Math.abs(a-b)<1e-9*L;
 for(let i=0;i<=pieces;i++)marks.push(L*i/pieces);
 const x=[...marks].sort((a,b)=>a-b).filter((v,i,a)=>!i||!near(v,a[i-1])),at=v=>x.findIndex(u=>Math.abs(u-v)<1e-6*L),N=x.length;
 // Each node has a height and a turn. A hinge has one turn per side.
 let dofs=0;const up=[],left=[],right=[];
 for(let i=0;i<N;i++){up[i]=dofs++;left[i]=right[i]=dofs++;if(supports.some(s=>s[0]==='inner'&&at(s[1])===i))right[i]=dofs++}
 const K=Array.from({length:dofs},()=>new Float64Array(dofs)),F=new Float64Array(dofs),load=v=>q.reduce((s,[a,b,qa,qb])=>v<Math.min(a,b)-1e-9*L||v>Math.max(a,b)+1e-9*L?s:s+qa+(qb-qa)*(v-a)/(b-a),0);
 const parts=[];
 for(let i=0;i<N-1;i++){
  const h=x[i+1]-x[i],e=h*1e-6,qa=load(x[i]+e),qb=load(x[i+1]-e),d=[up[i],right[i],up[i+1],left[i+1]],a=12/h**3,b=6/h**2,c=4/h,k=[[a,b,-a,b],[b,c,-b,c/2],[-a,-b,a,-b],[b,c/2,-b,c]];
  const f=[-h*(7*qa+3*qb)/20,-h*h*(3*qa+2*qb)/60,-h*(3*qa+7*qb)/20,h*h*(2*qa+3*qb)/60];
  d.forEach((r,m)=>{F[r]+=f[m];d.forEach((s,o)=>{K[r][s]+=k[m][o]})});parts.push({d,k,f});
 }
 for(const [v,p] of P)F[up[at(v)]]-=p;
 for(const [v,m] of M)F[left[at(v)]]+=m;
 const fixed=new Set();for(const [kind,v] of supports){const i=at(v);if(kind==='inner')continue;fixed.add(up[i]);if(kind==='wall'){fixed.add(left[i]);fixed.add(right[i])}}
 const free=[...Array(dofs).keys()].filter(i=>!fixed.has(i)),n=free.length,A=free.map(r=>[...free.map(c=>K[r][c]),F[r]]);
 for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];if(Math.abs(A[i][i])<1e-9)throw new Error('The beam can move');
  for(let r=i+1;r<n;r++){const g=A[r][i]/A[i][i];if(g)for(let c=i;c<=n;c++)A[r][c]-=g*A[i][c]}}
 const u=new Float64Array(dofs),s=[];for(let i=n-1;i>=0;i--){s[i]=A[i][n];for(let c=i+1;c<n;c++)s[i]-=A[i][c]*s[c];s[i]/=A[i][i];u[free[i]]=s[i]}
 const V=[],B=[];
 parts.forEach(({d,k,f},i)=>{const g=k.map((r,m)=>r.reduce((t,v,o)=>t+v*u[d[o]],0)-f[m]);const v0=g[0],v1=-g[2],h=x[i+1]-x[i],e=1e-7*Math.max(1,Math.abs(v0)+Math.abs(v1));V.push([x[i],v0]);B.push([x[i],-g[1]]);
  // A moment peaks where the shear crosses zero, so this place becomes a point of the line.
  if(v0*v1<0&&Math.abs(v0)>e&&Math.abs(v1)>e){const w=h*v0/(v0-v1);V.push([x[i]+w,0]);B.push([x[i]+w,-g[1]+v0*w/2])}
  V.push([x[i+1],v1]);B.push([x[i+1],g[3]])});
 const reactions=supports.filter(r=>r[0]!=='inner').map(([kind,v])=>{const i=at(v),sum=d=>K[d].reduce((t,k,o)=>t+k*u[o],0)-F[d];return {kind,x:v,force:sum(up[i]),moment:kind==='wall'?sum(left[i])+(left[i]===right[i]?0:sum(right[i])):0}});
 return {V,M:B,sag:x.map((v,i)=>[v,u[up[i]]]),reactions};
}
