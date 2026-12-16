// Profiled inverse PINN. Solve the spatial residual problem once per diameter.
let bank
function library(){
 if(!bank)bank=Array.from({length:86},(_,s)=>fitPINN(s/100,48)(1))
 return bank
}
function observe(s,r,noise,seed){
 const sim=cardiac(76,s/100,1/r,geometry(s/100,48))
 function uniform(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
 const jitter=()=>noise*Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform())
 return sim.inlet.map((p,i)=>({p,q:sim.refCurve[i]+jitter(),d:r*sim.refCurve[i]+jitter()}))
}
function forward(s,r,p){
 const [a,b]=library()[s],h=a+r
 return 2*p/(h+Math.sqrt(h*h+4*b*p))
}
function invert(data,mode,noise){
 const n=mode===0?1:120,paired=mode===2
 const all=[]
 let best={loss:Infinity}
 for(const [s,[a,b]] of library().entries()){
  for(let j=0;j<=100;j++){
   const r=(30+j)/100,h=a+r
   let loss=0
   for(let i=0;i<n;i++){
    const t=data[i*2],q=2*t.p/(h+Math.sqrt(h*h+4*b*t.p))
    loss+=(q-t.q)**2+(paired?(r*q-t.d)**2:0)
   }
   const point={s,r,loss}
   all.push(point)
   if(loss<best.loss)best=point
  }
 }
 const near=all.filter(t=>t.loss<=best.loss+Math.max(1e-8,5.99*noise**2))
 const curve=data.map(t=>forward(best.s,best.r,t.p))
 const test=Math.sqrt(data.reduce((v,t,i)=>v+(i%2?(t.q-curve[i])**2:0),0)/120)
 return {best,all,near,curve,test}
}
