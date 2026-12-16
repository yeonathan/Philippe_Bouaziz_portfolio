const fs=require('fs'),assert=require('assert')
eval(fs.readFileSync(__dirname+'/pinn.js','utf8')+`
for(let n of [32,48,64]){
 let max=0,maxP=0,min=1,worst=0
 for(let i=0;i<=90;i++){
  const g=geometry(i/100,n)
  for(let r of [43,76,106,170])for(let a of [1,2]){
   const v=cardiac(r,i/100,a,g)
   if(v.error>max){max=v.error;worst=i}
   assert(v.curve.every(q=>q>0&&Number.isFinite(q)))
   for(let f of [0,120,190]){
    const pred=profile(v,f),truth=profile(v,f,true)
    assert(pred.every(y=>y.p>0));assert(Math.abs(pred[128].p-v.curve[f]/a)<1e-8)
    pred.forEach((y,k)=>{maxP=Math.max(maxP,Math.abs(y.p-truth[k].p)/v.inlet[f]);min=Math.min(min,y.p)})
   }
  }
 }
 console.log(n,max,worst,maxP,min)
}
`)
