// Planar articulated kinematics. Coordinates in centimetres relative to shoulders.
const samples=160, radians=Math.PI/180
function hand(a,b){
 return [30*Math.sin(a)+28*Math.sin(a+b),30*Math.cos(a)+28*Math.cos(a+b)]
}
function targets(task,i){
 const t=i/samples, s=Math.sin(Math.PI*t)**2,w=Math.sin(4*Math.PI*t)
 const arm=(a,b)=>hand(a*radians,b*radians)
 if(task===0)return [arm(15,21),arm(15+70*s,21+86*s+26*w*s),0]
 if(task===1)return [0,1].map(side=>{
  const u=Math.sin(Math.PI*Math.min(1,Math.max(0,2*t-side)))**4
  return arm(15+64*u,21+12*u)
 }).concat(0)
 return [arm(15+56*s,21+54*s),arm(15+56*s,21+54*s),24*s]
}
function armStep(a,b,goal,rate){
 const [x,y]=hand(a,b),dx=goal[0]-x,dy=goal[1]-y
 const u=28*Math.cos(a+b),v=-28*Math.sin(a+b)
 // J^T (J J^T + lambda I)^-1
 const A=y*y+u*u+100,B=-y*x+u*v,D=x*x+v*v+100,det=A*D-B*B
 const m=(D*dx-B*dy)/det,n=(A*dy-B*dx)/det
 const step=z=>z*Math.min(rate,.65/Math.hypot(y*m-x*n,u*m+v*n))
 return [Math.max(-.4,Math.min(1.95,a+step(y*m-x*n))),Math.max(.15,Math.min(2.6,b+step(u*m+v*n)))]
}
function pose(q){return [hand(q[0],q[1]),hand(q[2],q[3]),q[4]]}
function error(q,g){
 const p=pose(q)
 return Math.hypot(p[0][0]-g[0][0],p[0][1]-g[0][1],p[1][0]-g[1][0],p[1][1]-g[1][1],p[2]-g[2])/Math.sqrt(3)
}
function student(task){
 const goals=Array.from({length:samples},(_,i)=>targets(task,i))
 const initial=goals.map((_,i)=>[.26,.37,.26,.37,0].map((x,k)=>k===4?0:x+.06*Math.sin(i*2*Math.PI/samples+k)))
 const log=[]
 let current=initial
 function record(rate){
 const rmse=Math.sqrt(current.reduce((sum,q,i)=>sum+error(q,goals[i])**2,0)/samples)
 log.push({rate,rmse})
 }
 record(0)
 function practice(rate){
 current=current.map(([a,b,c,d,h],i)=>{
 const g=goals[i]
 return [...armStep(a,b,g[0],rate),...armStep(c,d,g[1],rate),h+rate*(g[2]-h)]
 })
 record(rate)
 }
 return {goals,initial,log,practice,get current(){return current}}
}
