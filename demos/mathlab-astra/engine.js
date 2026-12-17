importScripts('math.js')
const allowed=new Set('abs acos acosh asin asinh atan atan2 atanh ceil cos cosh exp floor log log10 log2 max min mod pow round sign sin sinh sqrt tan tanh det inv transpose lusolve dot cross norm mean median std sum variance trace diag complex re im conj'.split(' '))
onmessage=({data:{code,lo,hi,fr,robot,motion}})=>{
 const say=(a,b)=>fr?a:b
 let line=0
 try{
  const scope=new Map(),output=[],series=[]
  if(motion)for(const [k,v] of Object.entries(motion))scope.set(k,math.matrix(v))
  const fail=m=>{throw Error(m)}
  const parse=text=>{
   const tree=math.parse(text)
   tree.traverse(n=>{
    if(!['SymbolNode','ConstantNode','FunctionNode','OperatorNode','ParenthesisNode','ArrayNode'].includes(n.type))fail(say('Syntaxe non prise en charge','Unsupported syntax'))
    if(n.isFunctionNode&&(!n.fn.isSymbolNode||!allowed.has(n.name)))fail(say('Fonction indisponible','Unsupported function')+' · '+n.name)
    if(n.isOperatorNode&&!['+','-','*','/','^','.*','./','.^','%'].includes(n.op))fail(n.op)
    if(n.isConstantNode&&typeof n.value!=='number')fail(say('Valeur numérique attendue','Expected a number'))
    if(n.isSymbolNode&&!scope.has(n.name)&&!allowed.has(n.name)&&!['x','y','pi','e','i'].includes(n.name))fail(say('Variable inconnue','Unknown variable')+' · '+n.name)
   })
   return tree
  }
  const real=n=>typeof n==='number'&&Number.isFinite(n)
  function plot(label,points){
   if(series.length===6)fail(say('Six courbes maximum','Six curves maximum'))
   if(points.filter(p=>real(p[1])).length<2)fail(say('Aucune courbe réelle sur cet intervalle','No real curve on this interval'))
   series.push({label,points})
  }
  for(const raw of code.split('\n')){
   line++
   let s=raw.split('#')[0].trim()
   if(!s)continue
   if(s.startsWith('robot ')){
    const name=s.slice(6).trim(),idx=['target','baseline','learned','optimized'].indexOf(name)
    if(idx<0||!robot)fail('Robot-it · target / baseline / learned / optimized')
    const rows=robot[Math.max(0,idx-1)].frames
    plot(name,rows.map(r=>[r[0],-r[idx?2:5]]))
    output.push(name+' · '+rows.length+' '+say('points · pic','samples · peak')+' '+Math.max(...rows.map(r=>-r[idx?2:5])).toFixed(2)+'°')
    continue
   }
   const cmd=s.match(/^(plot|ode|diff)\s+(.+)$/)
   if(cmd){
    const [_,op,body]=cmd,parts=body.split('|'),tree=parse(parts[0])
    if(op==='diff'){output.push('d/dx = '+math.derivative(tree,'x').toString());continue}
    const fn=tree.compile(),env=new Map(scope)
    const f=(x,y)=>{env.set('x',x);if(y!==undefined)env.set('y',y);return fn.evaluate(env)}
    const pts=[],step=(hi-lo)/600
    let y=Number(parts[1])
    if(op==='ode'&&(!real(y)||!parts[1]?.trim()))fail(say('Préciser la valeur initiale après |','Specify initial value after |'))
    for(let n=0;n<=600;n++){
     const x=lo+n*step
     if(op==='plot'){const v=f(x);pts.push([x,real(v)?v:null])}
     else{
      if(!real(y))fail(say('Divergence numérique','Numerical divergence'))
      pts.push([x,y]);if(n===600)break
      const k1=f(x,y),k2=f(x+step/2,y+step*k1/2),k3=f(x+step/2,y+step*k2/2),k4=f(x+step,y+step*k3)
      y+=step*(k1+2*k2+2*k3+k4)/6
     }
    }
    plot(op==='ode'?'RK4 · '+body:body,pts)
    if(op==='ode')output.push('y('+hi+') ≈ '+math.format(y,9))
    continue
   }
   const a=s.match(/^([A-Za-z][A-Za-z0-9_]*)\s*=\s*(.+)$/)
   if(a&&([...allowed,'pi','e','i','x','y'].includes(a[1])))fail(say('Nom réservé','Reserved name')+' · '+a[1])
   const v=parse(a?a[2]:s).compile().evaluate(scope)
   if(typeof v==='function')fail(say('Arguments manquants','Missing arguments'))
   if(a)scope.set(a[1],v)
   output.push((a?a[1]:'ans')+' = '+math.format(v,{precision:9}).slice(0,1600))
  }
  if(!output.length&&!series.length)fail(say('Saisir une expression','Enter an expression'))
  postMessage({output,series})
 }catch(e){postMessage({error:say('Ligne ','Line ')+line+' · '+e.message})}
}
