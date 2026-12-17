// Planar, decoupled first-order servo model. Angles in degrees, times in seconds.
const motionExample=['Apprentissage humanoïde','Humanoid learning','learn knee 0.6 8 0.12',0,8,'Angle (°) en fonction du temps (s). La cible vient des cinq flexions OpenCap adaptées dans Robot-it V4.','Angle (°) over time (s). The target comes from five OpenCap squats adapted in Robot-it V4.']
let trial,anim,playing=false,origin=0
function learn(code,robot){
 const a=code.trim().split(/\s+/),joint=['ankle','knee','hip'].indexOf(a[1]),[gain,count,tau]=a.slice(2).map(Number)
 if(a.length!==5||joint<0||!(gain>=0&&gain<=1.5)||!Number.isInteger(count)||count<0||count>50||!(tau>=.04&&tau<=.5))
 throw Error(T('Syntaxe : learn knee 0.6 8 0.12 · articulation (ankle, knee, hip), gain (0–1.5), corrections (0–50), retard (0.04–0.5 s).','Syntax: learn knee 0.6 8 0.12 · joint (ankle, knee, hip), gain (0–1.5), updates (0–50), lag (0.04–0.5 s).'))
 const target=robot[0].frames.map(r=>[r[4],-r[5],r[6]]),times=robot[0].frames.map(r=>r[0])
 const clamp=(x,j)=>Math.max([-35,-5,-25][j],Math.min([50,125,140][j],x))
 const u=target.map(p=>p.slice()),history=[]
 let first,last
 const rmse=(q,j)=>Math.sqrt(q.reduce((sum,p,n)=>sum+(p[j]-target[n][j])**2,0)/q.length)
 for(let k=0;k<=count;k++){
  const q=[target[0].slice()]
  for(let n=1;n<target.length;n++){
   const dt=times[n]-times[n-1],alpha=1-Math.exp(-dt/tau)
   q.push(q[n-1].map((x,j)=>clamp(x+Math.max(-240*dt,Math.min(240*dt,alpha*(u[n-1][j]-x))),j)))
  }
  if(k===0)first=q
  history.push([0,1,2].map(j=>rmse(q,j)))
  last=q
  if(k<count)for(let n=0;n<q.length-1;n++)for(let j=0;j<3;j++)
   u[n][j]=clamp(u[n][j]+gain*(target[n+1][j]-q[n+1][j]),j)
 }
 return {target,times,history,first,last,u,joint,gain,count,tau}
}
function motionStop(){
 cancelAnimationFrame(anim);playing=false
 $('motionPlay').textContent=T('▶ Lire','▶ Play')
}
function renderPose(){
 const f=+$('seek').value,{target,first,last,times,joint}=trial
 $('moment').textContent=times[f].toFixed(2)+' s'
 const c=$('models').getContext('2d')
 c.clearRect(0,0,960,410)
 const line=(p,q,w,col)=>{c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
 const dot=(p,r,col)=>{c.beginPath();c.arc(...p,r,0,7);c.fillStyle=col;c.fill()}
 const end=([x,y],a,len)=>[x+Math.sin(a)*len,y-Math.cos(a)*len]
 ;[target,first,last].forEach((q,k)=>{
  const x=k*320+160,col=colors[k],p=q[f],a=p[0]*Math.PI/180,b=a-p[1]*Math.PI/180,h=b+p[2]*Math.PI/180
  const foot=[x,343],knee=end(foot,a,69),hip=end(knee,b,69),chest=end(hip,h,83),head=end(chest,h,31)
  c.fillStyle='#0c172d';c.fillRect(k*320+3,0,314,410)
  for(let n=0;n<7;n++)line([x-145,76+n*46],[x+145,76+n*46],1,'#243252')
  line([x-23,351],[x+35,351],14,col)
  for(const [m,n,w] of [[foot,knee,18],[knee,hip,23],[hip,chest,37],[chest,head,13]]){
   line(m,n,w+4,'#050a18');line(m,n,w,k?'#b1c6df':col);dot(m,11,'#081225');dot(m,6,col)
  }
  dot(head,20,k?'#edf4ff':col);line([head[0],head[1]],[head[0]+15,head[1]],10,'#071323')
  const active=[foot,knee,hip][joint];c.beginPath();c.arc(...active,17,0,7);c.strokeStyle=col;c.lineWidth=3;c.stroke()
  c.textAlign='center';c.font='bold 27px system-ui';c.fillStyle=col;c.fillText(T(['Cible','Initial','Après'],['Target','Initial','Updated'])[k],x,40)
  c.font='25px monospace';c.fillText(p[joint].toFixed(1)+'°',x,393)
 })
 probe(f/(times.length-1))
}
function showMotion(t){
 trial=t;const {joint,count,gain,tau,first,last,target,times,history}=t
 const names=T(['Cheville','Genou','Hanche'],['Ankle','Knee','Hip'])
 const y=history.map(r=>r[joint]),before=y[0],after=y.at(-1)
 $('motion').hidden=false
 $('motionTitle').textContent=T('Apprentissage par répétition','Iterative learning control')
 $('selectJoint').replaceChildren(...names.map((n,j)=>new Option(n,j)));$('selectJoint').selectedIndex=joint
 for(const [id,v] of Object.entries({gain,count,tau}))$(id).value=v
 const labels={who:['Articulation','Joint'],iterations:['Corrections','Updates'],lag:['Retard (s)','Lag (s)'],train:['Réentraîner','Retrain'],gainText:['Gain','Gain'],compare:['Erreur moyenne quadratique (°)','Root mean square error (°)'],traceBtn:['Trajectoires CSV','Trajectories CSV'],historyBtn:['Erreurs CSV','Errors CSV'],methodTitle:['Comment fonctionne la correction ?','How does the update work?']}
 for(const [id,p] of Object.entries(labels))$(id).textContent=T(...p)
 $('models').setAttribute('aria-label',$('motionTitle').textContent);$('seek').setAttribute('aria-label',T('Temps','Time'))
 $('vectors').textContent=T('Analyser les vecteurs dans la console','Analyze vectors in the console')
 $('motionSource').textContent=T('Modèle pédagogique plan à trois articulations. Les mouvements initial et corrigé sont simulés ici, sans calcul de l’équilibre, des contacts ou des couples. Ne pas utiliser pour commander un robot réel.','Educational three-joint planar model. Initial and updated movements are simulated here without balance, contact or torque calculations. Do not send to hardware.')
 $('motionMath').textContent=T('À chaque répétition, on corrige la commande u au temps n avec l’erreur observée au pas suivant. Le moteur suit la commande avec une constante de temps τ. Les angles sont bornés et la vitesse limitée à 240°/s. Les trois articulations apprennent simultanément sur la même séquence de 8 s, à 25 Hz. Le score mesure la reproduction de cette séquence, sans test de généralisation.','Each pass adjusts command u at step n using the error at the next step. A first-order servo follows the command with time constant τ. Joint angles are bounded and speed is limited to 240°/s. All three joints learn together on the same 8 s sequence at 25 Hz. The score measures reproduction on that sequence only.')
 $('scores').replaceChildren(...names.map((name,j)=>{
  const p=document.createElement('p');p.textContent=name+' · '+history[0][j].toFixed(2)+'° → '+history.at(-1)[j].toFixed(2)+'°'
  if(j===joint)p.style.color=colors[0];return p
 }))
 const c=$('curve').getContext('2d');c.clearRect(0,0,600,182)
 const max=Math.max(...y,.001)
 c.strokeStyle=colors[1];c.lineWidth=4;c.beginPath();y.forEach((v,n)=>c.lineTo(15+560*n/Math.max(1,count),138-119*v/max));c.stroke()
 y.forEach((v,n)=>{c.beginPath();c.arc(15+560*n/Math.max(1,count),138-119*v/max,4,0,7);c.fillStyle=colors[0];c.fill()})
 c.font='21px monospace';c.fillText('0',10,171);if(count)c.fillText(count,558,171)
 $('curve').setAttribute('aria-label',names[joint]+' '+before.toFixed(2)+'° → '+after.toFixed(2)+'°')
 $('seek').max=times.length-1
 $('description').textContent=names[joint]+T(' · angle (°) / temps (s) · OpenCap via Robot-it V4',' · angle (°) / time (s) · OpenCap via Robot-it V4')
 motionStop()
 return {output:['RMSE · '+names[joint]+' = '+before.toFixed(3)+'° → '+after.toFixed(3)+'°',T('Variation','Change')+' = '+((after/before-1)*100).toFixed(1)+' %'],series:[target,first,last].map((p,k)=>({label:T(['Cible','Initial','Après'],['Target','Initial','Updated'])[k],points:p.map((r,n)=>[times[n],r[joint]])}))}
}
$('train').onclick=()=>{
 $('code').value=['learn',['ankle','knee','hip'][+$('selectJoint').value],$('gain').value,$('count').value,$('tau').value].join(' ');run()
}
$('selectJoint').onchange=()=>$('train').click()
$('seek').oninput=()=>{motionStop();renderPose()}
$('motionPlay').onclick=()=>{
 if(playing)return motionStop()
 playing=true;$('motionPlay').textContent='Pause'
 origin=performance.now()-(+$('seek').value%200)*40
 function tick(now){
  if(!playing)return
  $('seek').value=Math.floor((now-origin)/40);renderPose()
  if(+$('seek').value>=200)motionStop();else anim=requestAnimationFrame(tick)
 }
 anim=requestAnimationFrame(tick)
}
function csvMotion(historyOnly){
 const {times,target,first,last,u,history,gain,tau,count}=trial
 const rows=historyOnly?['iteration,ankle_rmse_deg,knee_rmse_deg,hip_rmse_deg,gain,tau_s']:['time_s,joint,target_deg,initial_deg,updated_deg,command_deg,gain,tau_s,updates']
 if(historyOnly)history.forEach((r,n)=>rows.push([n,...r,gain,tau].join(',')))
 else times.forEach((s,n)=>['ankle','knee','hip'].forEach((joint,j)=>rows.push([s,joint,target[n][j],first[n][j],last[n][j],n<200?u[n][j]:'',gain,tau,count].join(','))))
 download(historyOnly?'rmse.csv':'motion.csv',new Blob([rows.join('\r\n')],{type:'text/csv'}))
}
$('traceBtn').onclick=()=>csvMotion(false)
$('historyBtn').onclick=()=>csvMotion(true)
$('vectors').onclick=()=>{
 $('code').value='refError = norm(ref-initial)/sqrt(201)\nnewError = norm(ref-updated)/sqrt(201)\npeak = max(updated)\nbest = min(rmse)'
 run();$('code').scrollIntoView({block:'center'})
}
examples.push(motionExample)
translate();$('code').value=examples[4][2]
