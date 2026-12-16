const jobs=[
 {start:28,blocks:[3,8,10,12,15,19,22,23,24,26],goals:[6]},
 {start:28,blocks:[1,3,8,10,12,17,19,23,26],goals:[0,34]},
 {start:30,blocks:[2,4,9,11,15,19,22,24,26],goals:[0,6,31]}]
function learner(job,seed=65){
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const q=Array.from({length:35*job.goals.length},()=>[0,0,0,0]),history=[]
 function episode(train=true,alpha=.32,exploration=.8){
  const eps=train?Math.max(.03,exploration*Math.exp(-history.length/90)):0
  let pos=job.start,stage=0,reward=0,bumps=0
  const path=[{pos,stage}]
  for(let i=0;i<100;i++){
   const row=q[pos+stage*35]
   const action=train&&rand()<eps?Math.floor(rand()*4):row.indexOf(Math.max(...row))
   const next=pos+[-7,1,7,-1][action]
   const blocked=next<0||next>=35||Math.abs(pos%7-next%7)>1||job.blocks.includes(next)
   if(!blocked)pos=next
   else bumps++
   const passed=pos===job.goals[stage]
   if(passed)stage++
   const done=stage===job.goals.length
   const score=done?30:passed?10:blocked?-3:-1
   reward+=score
   if(train)row[action]+=alpha*(score+(done?0:.96*Math.max(...q[pos+stage*35]))-row[action])
   path.push({pos,stage,blocked,score})
   if(done)break
  }
  const result={path,steps:path.length-1,bumps,reward,success:stage===job.goals.length,eps,alpha,exploration}
  if(train)history.push(result)
  return result
 }
 return {history,episode,q}
}
