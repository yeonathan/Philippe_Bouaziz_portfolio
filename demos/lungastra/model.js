// One passive compartment, periodic steady state, piecewise constant pressure.
const N=300,drive=Array.from({length:N},(_,i)=>i<120?10*Math.sin(Math.PI*(i+.5)/120)**2:0)
function cycle(R,C,bpm){
 const dt=60/bpm/N,k=Math.exp(-dt/(R*C))
 let v=0
 for(const p of drive)v=k*v+(1-k)*C*p
 v/=1-k**N
 const volume=[],flow=[]
 for(const p of drive){
  volume.push(v)
  const next=k*v+(1-k)*C*p
  flow.push((next-v)/dt);v=next
 }
 return {volume,flow,vt:Math.max(...volume)-Math.min(...volume),tau:R*C}
}
function normalize(a){
 const m=Math.max(...a)
 return a.map(x=>x/m)
}
function recover(y,bpm,shape){
 const obs=shape?normalize(y):y
 let best={loss:Infinity},matches=0
 for(let r=3;r<=30;r++)for(let c=20;c<=120;c+=5){
  const sim=cycle(r,c/1000,bpm),pred=shape?normalize(sim.volume):sim.volume
  const loss=Math.sqrt(pred.reduce((sum,v,i)=>sum+(v-obs[i])**2,0)/N)
  if(loss<best.loss-1e-10){best={loss,r,c,pred,obs};matches=1}
  else if(Math.abs(loss-best.loss)<=1e-10)matches++
 }
 return {...best,matches}
}
