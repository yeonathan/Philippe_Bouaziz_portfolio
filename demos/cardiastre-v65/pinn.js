// Cardiastre V2 — quasi-steady 1-D reduced model, dimensionless units.
// The neural solver and midpoint reference share only the prescribed physics.
function areaAt(x,s){
 const r=1-s*(Math.abs(x-.5)<4/15?Math.cos((x-.5)*Math.PI*15/8)**2:0)
 return r*r
}
function losses(x,s){
 const A=areaAt(x,s)
 return [.035+.03*(1/A**2-1),.1*(1/A-1)**2]
}
function pressure(t,split){
 const d=(t-split)/(1-split)
 return t<split ? .2+.13*Math.sin(Math.PI*t/split)**2:.2+1.6*(1-Math.exp(-22*d))*Math.exp(-1.45*d)*(1-d**7)
}
// Physics-informed single-hidden-layer network. Fixed hidden weights,
// two trainable readouts. Centered activations enforce both inlet conditions.
function fitPINN(s,N){
 const k=.95*N,centers=Array.from({length:N},(_,i)=>(i+.5)/N)
 const deriv=x=>[1,...centers.map(u=>k*(1-Math.tanh(k*(x-u))**2))]
 const activation=x=>[x,...centers.map(u=>Math.tanh(k*(x-u))+Math.tanh(k*u))]
 const m=N+1,rows=Array.from({length:m},()=>new Float64Array(m+2))
 for(let i=0;i<256;i++){
  const x=(i+.5)/256,d=deriv(x),[a,b]=losses(x,s)
  for(let j=0;j<m;j++){
   const r=rows[j]
   for(let h=0;h<m;h++)r[h]+=d[j]*d[h]
   r[m]+=d[j]*a;r[m+1]+=d[j]*b
  }
 }
 for(let i=0;i<m;i++)rows[i][i]+=1e-8
 for(let i=0;i<m;i++){
  let pivot=i
  for(let j=i+1;j<m;j++)if(Math.abs(rows[j][i])>Math.abs(rows[pivot][i]))pivot=j
  ;[rows[i],rows[pivot]]=[rows[pivot],rows[i]]
  const r=rows[i],diag=r[i]
  for(let j=i;j<m+2;j++)r[j]/=diag
  for(let h=0;h<m;h++)if(h!==i){
   const f=rows[h][i]
   for(let j=i;j<m+2;j++)rows[h][j]-=f*r[j]
  }
 }
 return x=>{
  const z=activation(x);let a=0,b=0
  for(let j=0;j<m;j++){a+=z[j]*rows[j][m];b+=z[j]*rows[j][m+1]}
  return [a,b]
 }
}
function geometry(s,N){
 const net=fitPINN(s,N),nn=[],ref=[]
 let a=0,b=0
 for(let j=0;j<=2048;j++){
  if(j%16===0){nn.push(net(j/2048));ref.push([a,b])}
  if(j===2048)break
  const [u,v]=losses((j+.5)/2048,s)
  a+=u/2048;b+=v/2048
 }
 return {nn,ref}
}
function cardiac(rate,s,activity,geo){
 const split=Math.min(.68,.21+.0022*rate),curve=[],refCurve=[],inlet=[]
 const [A,B]=geo.nn[128],[C,D]=geo.ref[128],R=1/activity
 for(let i=0;i<240;i++){
  const p=pressure(i/240,split)
  inlet.push(p)
  curve.push(2*p/(R+A+Math.sqrt((R+A)**2+4*B*p)))
  let lo=0,hi=p/R
  for(let k=0;k<42;k++){
   let q=(lo+hi)/2
   if((R+C)*q+D*q*q>p)hi=q;else lo=q
  }
  refCurve.push((lo+hi)/2)
 }
 const mean=a=>a.reduce((u,v)=>u+v,0)/a.length
 const error=Math.sqrt(mean(curve.map((v,i)=>(v-refCurve[i])**2))/mean(refCurve.map(v=>v*v)))
 return {rate,s,area:(1-s)**2,split,curve,refCurve,inlet,geo,mean:mean(curve),error}
}
function profile(v,i,reference=false){
 const q=(reference?v.refCurve:v.curve)[i],p=v.inlet[i]
 return (reference?v.geo.ref:v.geo.nn).map(([a,b],j)=>({x:j/128,p:p-a*q-b*q*q,speed:q/areaAt(j/128,v.s)}))
}
