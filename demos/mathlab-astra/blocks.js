// Synthetic keyframes in seconds and degrees: time, ankle, knee, hip.
const poses=[
 [['Chaise','Chair'],1,[24,70,82],['Fléchir les genoux, maintenir la chaise puis se redresser. Observe le retard du genou.','Bend the knees, hold chair pose and rise. Watch the knee lag.']],
 [['Demi-flexion','Half lift'],2,[4,12,82],['Incliner le buste en gardant les genoux souples. Observe la hanche pendant le maintien.','Hinge forward with soft knees. Watch the hip during the hold.']],
 [['Pince debout','Forward fold'],2,[6,18,124],['Augmenter la flexion de hanche puis revenir à la verticale. Compare les angles au retour.','Deepen the hip bend and return upright. Compare angles on the way back.']],
 [['Enchaînement','Flow'],1,null,['Passer de la chaise à la pince, relever le buste à mi-hauteur puis revenir debout. Repère les changements de direction.','Move from chair into a fold, lift halfway and stand up. Look for changes in direction.']],
 [['Guirlande','Garland'],1,[39,115,104],['Descendre en flexion profonde, stabiliser le bassin puis remonter. Observe le genou au point bas.','Sink into a deep squat, steady the pelvis and rise. Watch the knee at the lowest point.']],
 [['Extension debout','Standing backbend'],2,[5,4,-16],['Incliner légèrement le buste vers l’arrière puis revenir à la verticale. Le modèle représente l’extension à la hanche.','Lean slightly backward and return upright. The model represents extension at the hip.']],
 [['Montagne mobile','Mountain sway'],0,null,['Déplacer le corps vers l’avant puis vers l’arrière depuis les chevilles. Compare les deux changements d’appui.','Sway forward and back from the ankles. Compare the two weight shifts.'],[[0,[0,0,0]],[2,[8,2,1]],[4,[0,0,0]],[6,[-5,2,1]],[8,[0,0,0]]]],
 [['Chaise dynamique','Dynamic chair'],1,null,['Réaliser deux flexions successives. La seconde est plus profonde. Compare les deux pics de flexion du genou.','Perform two chair dips, going deeper on the second. Compare the two knee flexion peaks.'],[[0,[0,0,0]],[2,[18,44,53]],[3.5,[6,12,13]],[5.5,[28,82,90]],[8,[0,0,0]]]],
 [['Poupée de chiffon','Ragdoll'],1,null,['Garder le buste replié et fléchir doucement les genoux avant de remonter. Observe la coordination entre hanche et genou.','Keep the torso folded and gently bend the knees before rising. Watch how hip and knee movements combine.'],[[0,[0,0,0]],[2,[5,15,116]],[4,[18,48,135]],[6,[5,15,116]],[8,[0,0,0]]]],
 [['Demi-salutation','Half sun salutation'],2,null,['Depuis la montagne, passer par la pince, relever le dos à mi-hauteur, replonger puis se redresser. Suis les deux pics de flexion de hanche.','From mountain, fold forward, lift halfway, fold again and stand. Follow the two hip flexion peaks.'],[[0,[0,0,0]],[2,[6,18,124]],[4,[4,12,82]],[6,[6,18,124]],[8,[0,0,0]]]]
]
function yogaFrame(id,t){
 const upright=[0,0,0],goal=poses[id][2]
 const frames=poses[id][4]??(goal?[[0,upright],[3,goal],[5,goal],[8,upright]]:
 [[0,upright],[2,poses[0][2]],[4,poses[2][2]],[6,poses[1][2]],[8,upright]])
 const i=frames.findIndex(([s],j)=>j>0&&s>=t)
 const [a,x]=frames[i-1],[b,y]=frames[i],w=(1-Math.cos(Math.PI*(t-a)/(b-a)))/2
 return x.map((v,j)=>v+w*(y[j]-v))
}
const visual=()=>{
 const defs={
  source:['Mouvement','Motion','#66efd0',{source:['Cible','Target',[['OpenCap','OpenCap'],['Sinusoïde','Sine'],...poses.map(p=>p[0])]],joint:['Articulation','Joint',[['Cheville','Ankle'],['Genou','Knee'],['Hanche','Hip']]]}],
  scale:['Amplitude','Amplitude','#f6bc75',{factor:['Facteur','Scale',0.2,1.5,.05]}],
  smooth:['Lissage','Smoothing','#f6bc75',{width:['Rayon (points)','Radius (samples)',1,15,1]}],
  offset:['Décalage','Offset','#f6bc75',{bias:['Angle (°)','Angle (°)',-25,25,1]}],
  learn:['Apprentissage','Learning','#b598ff',{gain:['Gain','Gain',0,1.5,.05],count:['Corrections','Updates',0,50,1]}],
  motor:['Moteur','Motor','#74bfff',{tau:['Retard (s)','Lag (s)',.04,.5,.01]}],
  sink:['Analyse','Analysis','#66efd0',{}]
 }
 const defaults={source:2,joint:1,factor:.85,width:3,bias:5,gain:.6,count:8,tau:.12}
 let list=[],pending=null,enabled=false
 const label=b=>T(...defs[b.type]),name=b=>b.id+' · '+label(b)
 function status(s,bad=false){$('feedback').textContent=s;$('feedback').className=bad?'bad':''}
 function reset(){
  list=['source','learn','motor','sink'].map((type,i)=>({id:i+1,type,from:i||null,args:args(type)}));pending=null
 }
 function args(type){return Object.fromEntries(Object.keys(defs[type][3]).map(k=>[k,defaults[k]]))}
 function changed(){cancel();status(T('Modèle modifié. Lance la simulation.','Model changed. Run the simulation.'))}
 function get(id){return list.find(b=>b.id===id)}
 function draw(){
  if(!enabled)return
  const area=$('wires').getBoundingClientRect(),vertical=matchMedia('(max-width:610px)').matches
  let paths=''
  const center=el=>{const r=el.getBoundingClientRect();return [r.x-area.x+r.width/2,r.y-area.y+r.height/2]}
  for(const block of list)if(block.from){
   const [x,y]=center($('out'+block.from)),[u,v]=center($('in'+block.id))
   let d
   if(vertical)d=v>y&&v-y<90?'M'+x+' '+y+' L'+u+' '+v:'M'+x+' '+y+' v22 H9 V'+(v-22)+' H'+u+' V'+v
   else if(u>x&&Math.abs(v-y)<4)d='M'+x+' '+y+' H'+u
   else{
    const lane=v>y?$('out'+block.from).parentNode.getBoundingClientRect().bottom-area.y+25:$('out'+block.from).parentNode.getBoundingClientRect().top-area.y-20
    d='M'+x+' '+y+' h24 V'+lane+' H'+(u-24)+' V'+v+' H'+u
   }
   paths+='<path d="'+d+'" stroke="#76e7d4" fill="none" stroke-width="2.5" stroke-linejoin="round"/>'
  }
  $('wires').innerHTML=paths
 }
 function connect(b){
  if(pending===null){
   if(b.from){b.from=null;changed();render()}
   else status(T('Sélectionne d’abord une sortie.','Select an output first.'),true)
   return
  }
  for(let n=get(pending);n;n=get(n.from))if(n===b){status(T('Boucle interdite. Choisis une autre entrée.','Cycle detected. Choose another input.'),true);return}
  for(const n of list)if(n.from===pending)n.from=null
  b.from=pending;pending=null;changed();render()
 }
 function button(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 function yogaLabels(){
  const id=list.find(b=>b.type==='source').args.source-2
  Array.from($('yModules').children).forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',String(i===id))
   btn.style.borderColor=i===id?'#66efd0':''
   btn.style.color=i===id?'#66efd0':''
  })
  $('yHint').textContent=(poses[id]?T(...poses[id][3]):T('Choisis un module ou conserve la cible actuelle.','Pick a module or keep the current target.'))+' '+T('Yoga simulé en 2D sur 8 s. Seuls les angles de cheville, genou et hanche sont modélisés. L’équilibre et les bras ne sont pas évalués.','Synthetic 8 s yoga in 2D. Only ankle, knee and hip angles are modeled. Balance and arms are not assessed.')
 }
 function render(){
  yogaLabels()
  const nodes=$('nodes');nodes.replaceChildren()
  for(const b of list){
   const node=document.createElement('div');node.className='node';node.style.setProperty('--tone',defs[b.type][2])
   if(!['source','sink'].includes(b.type)){
    const del=button('×',()=>{list=list.filter(n=>n!==b);for(const n of list)if(n.from===b.id)n.from=b.from;pending=null;changed();render()})
    del.className='del';del.setAttribute('aria-label',T('Supprimer ','Remove ')+name(b));node.append(del)
   }
   const h=document.createElement('h3');h.textContent=name(b);node.append(h)
   if(b.type==='sink'){const hint=document.createElement('p');hint.textContent=T('Trajectoires · erreur · CSV','Trajectories · error · CSV');node.append(hint)}
   for(const [k,spec] of Object.entries(defs[b.type][3])){
    const l=document.createElement('label');l.textContent=T(...spec)
    const sel=Array.isArray(spec[2]),el=document.createElement(sel?'select':'input')
    el.id='param'+b.id+k
    if(sel)spec[2].forEach((item,i)=>el.add(new Option(T(...item),i)))
    else{el.type='number';el.min=spec[2];el.max=spec[3];el.step=spec[4]}
    el.value=b.args[k];el.oninput=()=>{b.args[k]=el.value===''?null:Number(el.value);changed();if(k==="source")yogaLabels()};l.append(el);node.append(l)
   }
   for(const out of [false,true]){
    if(b.type===(out?'sink':'source'))continue
    const btn=button(out?(verticalArrow()):b.from?'●':'○',()=>{
     if(!out)return connect(b)
     pending=pending===b.id?null:b.id;render()
     status(pending?name(b)+T(' → choisis une entrée.',' → choose an input.'):T('Sélection annulée.','Selection cleared.'))
    })
    btn.id=(out?'out':'in')+b.id;btn.className='port '+(out?'out':'in')+(out&&pending===b.id?' pending':'')
    btn.title=(out?T('Sortie','Output'):T('Entrée','Input'))+' · '+name(b)+(!out&&b.from?' ← '+name(get(b.from)):'')
    btn.setAttribute('aria-label',btn.title);node.append(btn)
   }
   nodes.append(node)
  }
  draw()
 }
 function verticalArrow(){return matchMedia('(max-width:610px)').matches?'↓':'→'}
 function validate(model){
  const assert=(ok,msg)=>{if(!ok)throw Error(msg||T('Fichier de modèle invalide.','Invalid model file.'))}
  assert(Array.isArray(model)&&model.length>=2&&model.length<=10)
  const ids=new Set(),used=new Set()
  for(const b of model){
   assert(b&&Object.hasOwn(defs,b.type)&&Number.isSafeInteger(b.id)&&b.id>0&&!ids.has(b.id)&&b.args)
   ids.add(b.id)
   for(const [k,s] of Object.entries(defs[b.type][3])){
    const x=b.args[k],sel=Array.isArray(s[2]),min=sel?0:s[2],max=sel?s[2].length-1:s[3]
    assert(Number.isFinite(x)&&x>=min&&x<=max&&(!(sel||s[4]===1)||Number.isInteger(x)),name(b)+' · '+T(...s)+' ('+min+'–'+max+')')
   }
  }
  for(const kind of ['source','sink','learn','motor'])assert(model.filter(n=>n.type===kind).length===1,T('Un bloc requis : ','One block required: ')+T(...defs[kind]))
  const map=new Map(model.map(n=>[n.id,n]))
  for(const b of model){
   assert(b.type==='source'?b.from===null:map.has(b.from)&&!used.has(b.from)&&map.get(b.from).type!=='sink',T('Vérifie l’entrée du bloc ','Check the input of block ')+name(b))
   used.add(b.from)
  }
  const chain=[]
  for(let b=model.find(b=>b.type==='sink');b;b=map.get(b.from)){assert(!chain.includes(b));chain.unshift(b)}
  assert(chain.length===model.length&&chain.at(-3).type==='learn'&&chain.at(-2).type==='motor',T('Relie tous les blocs dans cet ordre : mouvement → filtres éventuels → apprentissage → moteur → analyse.','Connect all blocks in order: motion → optional filters → learning → motor → analysis.'))
  return chain
 }
 async function simulate(){
  pending=null;render()
  try{
   const chain=validate(list),source=chain[0].args,learning=chain.at(-3).args,motor=chain.at(-2).args
   const plan={title:T(...defs.source[3].source[2][source.source]),joint:source.joint,source:source.source,filters:structuredClone(chain.slice(1,-3)),gain:learning.gain,count:learning.count,tau:motor.tau}
   status(T('Calcul…','Running…'))
   const ok=await run(plan)
   if(ok===undefined)return
   if(!ok)throw Error($('result').textContent)
   status(chain.map(b=>b.id).join(' → ')+'  ·  '+$('result').textContent.split('\n')[0])
  }catch(e){status(e.message,true)}
 }
 function controls(){
  $('yTitle').textContent=T('YOGA / APPRENTISSAGE PAR IMITATION','YOGA / IMITATION LEARNING')
  $('yGoal').textContent=T('Quelle tâche apprendre au robot ?','Which task should the robot learn?')
  $('yModules').replaceChildren(...poses.map(([name,joint],i)=>button(T(...name),()=>{
   const b=list.find(b=>b.type==='source')
   b.args.source=i+2;b.args.joint=joint
   $('seek').value=poses[i][4]?Math.round(poses[i][4][1][0]*25):100
   simulate()
  })))
  $('editMotion').textContent=T('Modifier les blocs ↓','Edit blocks ↓')
  $('yPlay').textContent=T('▶ Apprendre et regarder','▶ Train and watch')
  $('yPlay').onclick=async()=>{
   $('seek').value=0
   await simulate()
   if($('feedback').classList.contains('bad')||$('motion').hidden){$('feedback').scrollIntoView({block:'center'});return}
   $('motion').scrollIntoView({block:'start'})
   $('motionPlay').click()
  }
  const labels={visualTab:['Programmation visuelle','Visual programming'],codeTab:['Console','Console'],blockTitle:['ÉDITEUR DE BLOCS','BLOCK EDITOR'],restore:['Réinitialiser','Reset'],simulate:['▶ Simuler','▶ Simulate'],guideBlocks:['Clique sur la flèche de sortie puis sur le cercle d’entrée. Clique sur une entrée pleine pour la débrancher. Insère les filtres avant l’apprentissage. Une sortie dessert un seul bloc.','Select an output arrow then an input circle. Select a filled input to disconnect it. Place filters before learning. Each output connects to one block.']}
  for(const [id,p] of Object.entries(labels))$(id).textContent=T(...p)
  $('palette').replaceChildren(...['scale','smooth','offset','learn','motor'].map(type=>button('+ '+T(...defs[type]),()=>{
   if(list.length>=10||(['learn','motor'].includes(type)&&list.some(b=>b.type===type)))return status(T('Limite atteinte ou bloc déjà présent.','Limit reached or block already present.'),true)
   const id=Math.max(...list.map(b=>b.id))+1
   const pos=list.findIndex(n=>type==='motor'?n.type==='sink':type==='learn'?['motor','sink'].includes(n.type):['learn','motor','sink'].includes(n.type))
   const next=list[pos]
   list.splice(pos,0,{id,type,args:args(type),from:next.from});next.from=id;pending=null;changed();render()
  })))
 }
 function open(flag){
  enabled=flag
  $('subtitle').textContent=flag?T('Un robot peut apprendre une tâche en répétant une démonstration. Ici, il reproduit un mouvement de yoga. À chaque essai, il compare ses angles à la cible et corrige ses commandes pour réduire l’écart.','A robot can learn a task by repeating a demonstration. Here it imitates a yoga movement. After each attempt it compares its joint angles with the target and adjusts its commands to reduce the error.'):T('Écris une formule, lance le calcul et explore les résultats.','Write a formula, run the calculation and explore the results.')
  $('tag').textContent=T('LABORATOIRE NUMÉRIQUE / 03','NUMERICAL LAB / 03')
  document.body.classList.toggle('visual',flag);$('blockLab').hidden=!flag
  $('visualTab').setAttribute('aria-pressed',String(flag));$('codeTab').setAttribute('aria-pressed',String(!flag))
  history.replaceState(null,'',location.pathname+location.search+(flag?'#blocks':'#console'))
  if(flag){cancel();render();simulate()}else run()
 }
 $('visualTab').onclick=()=>open(true);$('codeTab').onclick=()=>open(false)
 $('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+(fr?'fr':'en'));translate();controls();open(enabled)}
 $('restore').onclick=()=>{reset();simulate()}
 $('simulate').onclick=simulate
 $('exportGraph').onclick=()=>{try{validate(list);download('blocks.json',new Blob([JSON.stringify({version:1,blocks:list},null,2)],{type:'application/json'}))}catch(e){status(e.message,true)}}
 $('importGraph').onclick=()=>$('graphFile').click()
 $('graphFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return
  try{
   if(file.size>30000)throw Error('30 kB max')
   const o=JSON.parse(await file.text());if(o.version!==1)throw Error('Version 1')
   validate(o.blocks);list=o.blocks;pending=null;simulate()
  }catch(err){status(err.message,true)}
 }
 matchMedia('(max-width:610px)').addEventListener('change',render)
 new ResizeObserver(draw).observe($('board'))
 reset();controls();open(location.hash==='#blocks'||location.hash==='')
}
function transformTargets(rows,plan){
 let q=rows.map((r,n)=>plan.source>=2?yogaFrame(plan.source-2,n/25):plan.source===0?[r[4],-r[5],r[6]]:[15,55,70].map(k=>k*(1-Math.cos(n*Math.PI/20))/2))
 for(const {type,args} of plan.filters){
  if(type==='smooth'){
   const w=args.width
   q=q.map((p,n)=>{const a=q.slice(Math.max(0,n-w),n+w+1);return p.map((_,j)=>a.reduce((s,v)=>s+v[j],0)/a.length)})
  }else q=q.map(p=>p.map(x=>type==='scale'?x*args.factor:x+args.bias))
 }
 return q.map((p,n)=>[n/25,0,0,0,p[0],-p[1],p[2]])
}
visual()
