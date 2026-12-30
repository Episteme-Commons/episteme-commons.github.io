// Bar forces and support forces of a plane truss, from the balance of every joint. A positive bar force is a pull.
export function solveTruss({nodes,bars,sup,loads}){
 const unknowns=[...bars.map(b=>({bar:b})),...sup.flatMap(([i,kind])=>kind==='roller'?[{at:i,d:[0,1]}]:kind==='rollerx'?[{at:i,d:[1,0]}]:[{at:i,d:[1,0]},{at:i,d:[0,1]}])],n=2*nodes.length;
 if(unknowns.length!==n)throw new Error(`${unknowns.length} unknowns for ${n} equations`);
 const A=Array.from({length:n},()=>new Float64Array(n+1));
 unknowns.forEach((u,c)=>{if(u.bar){const [i,j]=u.bar,dx=nodes[j][0]-nodes[i][0],dy=nodes[j][1]-nodes[i][1],l=Math.hypot(dx,dy);A[2*i][c]+=dx/l;A[2*i+1][c]+=dy/l;A[2*j][c]-=dx/l;A[2*j+1][c]-=dy/l}else{A[2*u.at][c]+=u.d[0];A[2*u.at+1][c]+=u.d[1]}});
 for(const [i,fx,fy] of loads){A[2*i][n]-=fx;A[2*i+1][n]-=fy}
 for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];if(Math.abs(A[i][i])<1e-9)throw new Error('The truss can move');for(let r=0;r<n;r++)if(r!==i){const g=A[r][i]/A[i][i];if(g)for(let c=i;c<=n;c++)A[r][c]-=g*A[i][c]}}
 const x=A.map((r,i)=>r[n]/r[i]);
 return {force:x.slice(0,bars.length),reactions:unknowns.slice(bars.length).map((u,k)=>({at:u.at,d:u.d,force:x[bars.length+k]}))};
}
