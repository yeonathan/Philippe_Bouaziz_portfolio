const $=id=>document.getElementById(id),R=Math.PI/180
let raf=0;let fr=new URLSearchParams(location.search).get('lang')==='fr',poses,i=1,playing=false,start=0
const T=(a,b)=>fr?b:a
const axes=['trunk','left_upper_arm','left_forearm','right_upper_arm','right_forearm','left_thigh','left_shin','right_thigh','right_shin']
const parts=['Buste','Bras gauche','Avant-bras gauche','Bras droit','Avant-bras droit','Cuisse gauche','Tibia gauche','Cuisse droite','Tibia droit']
const links=[]
for(const side of ['left','right']){
 const n=key=>side+'_'+key
 links.push(['neck',n('shoulder')],[n('shoulder'),n('elbow')],[n('elbow'),n('wrist')],['pelvis',n('hip')],[n('hip'),n('knee')],[n('knee'),n('ankle')])
}
links.push(['pelvis','neck'],['neck','head'])
function sample(id,f,offset=0,j=0){
 const target=poses[id],base=poses[0],phase=Math.min(1,f/48,(120-f)/48),u=(1-Math.cos(Math.PI*phase))/2
 const mix=(a,b,k)=>a+(b-a)*u+(k===j?offset:0)
 const trunk=mix(0,target.trunk,0)*R
 const P={pelvis:[0,0,0],neck:[0,.48*Math.cos(trunk),.48*Math.sin(trunk)],head:[0,.65*Math.cos(trunk),.65*Math.sin(trunk)]}
 for(let k=0;k<2;k++){
  const side=k?'right_':'left_',sign=k?1:-1
  for(const arm of [true,false]){
   const group=arm?'arms':'legs',a=base[group][k],b=target[group][k],az=mix(a[2],b[2],-1)*R
   let [x,y,z]=arm?P.neck:P.pelvis
   x+=sign*(arm?.19:.095)
   P[side+(arm?'shoulder':'hip')]=[x,y,z]
   for(let h=0;h<2;h++){
    const angle=mix(a[h],b[h],(arm?1:5)+2*k+h)*R,l=arm?(h?.27:.30):.43,r=l*Math.sin(angle)
    x+=sign*r*Math.cos(az);z+=r*Math.sin(az);y-=l*Math.cos(angle)
    P[side+(arm?['elbow','wrist']:['knee','ankle'])[h]]=[x,y,z]
   }
  }
 }
 const floor=Math.min(...Object.values(P).map(p=>p[1]))
 for(const p of Object.values(P))p[1]-=floor
 return P
}
const ctx=$('view').getContext('2d')
function draw(){
 const f=+$('frame').value,j=+$('joint').value,offset=+$('angle').value,a=+$('camera').value*R
 const A=sample(i,f),B=sample(i,f,offset,j)
 physiology(A,B,f)
 twin(A,B,f,j,offset,a)
 const points=Object.keys(A),project=([x,y,z])=>[500+315*(x*Math.cos(a)+z*Math.sin(a)),713-315*y, z*Math.cos(a)-x*Math.sin(a)]
 const norm=p=>Math.hypot(...A[p].map((v,d)=>v-B[p][d]))
 const err=points.reduce((s,p)=>s+norm(p),0)/points.length
 $('error').textContent=(err*1000).toFixed(1)+' mm'
 $('delta').textContent=offset+'°';$('deg').textContent=$('camera').value+'°';$('time').textContent=(f/24).toFixed(2)+' / 5.00 s'
 ctx.clearRect(0,0,1000,800)
 function line(p,q,w,c){ctx.beginPath();ctx.moveTo(...p.slice(0,2));ctx.lineTo(...q.slice(0,2));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
 function dot(p,r,c){ctx.beginPath();ctx.arc(p[0],p[1],r,0,7);ctx.fillStyle=c;ctx.fill()}
 for(let k=-10;k<=10;k++)line([500+k*61,715],[500+k*110,800],2,'#204356')
 for(let y of [715,730,753,788])line([0,y],[1000,y],2,'#305064')
 for(const [key,end] of links)line(project(A[key]),project(A[end]),11,'#67f6db')
 const order=links.slice().sort(([p,q],[r,s])=>project(B[p])[2]+project(B[q])[2]-project(B[r])[2]-project(B[s])[2])
 for(const [p,q] of order){
  const m=project(B[p]),n=project(B[q]),width=p==='pelvis'&&q==='neck'?67:q.includes('knee')?36:26
  line(m,n,width+5,'#071625')
  const grad=ctx.createLinearGradient(m[0]-width*.5,m[1],m[0]+width*.5,m[1]+6)
  grad.addColorStop(0,'#607e95');grad.addColorStop(.46,'#f9ffff');grad.addColorStop(1,'#93b3cd')
  line(m,n,width,grad);dot(n,17,'#06131e');dot(n,9,'#849dac')
 }
 const h=project(B.head);dot(h,36,'#effaff');line([h[0]-20,h[1]],[h[0]+20,h[1]],27,'#06131e')
 const worst=points.reduce((p,q)=>norm(p)>norm(q)?p:q)
 if(norm(worst)>.0001){
  const p=project(A[worst]),q=project(B[worst])
  line(p,q,4,'#ffb765');dot(p,10,'#78f3d9');ctx.beginPath();ctx.arc(q[0],q[1],27,0,7);ctx.lineWidth=5;ctx.strokeStyle='#ffb765';ctx.stroke()
 }
 $('metric').textContent=T('Mean 3D position error across 15 landmarks.','Erreur 3D moyenne sur 15 repères.')+(err?' '+T('Largest gap','Écart maximal')+' · '+Math.round(norm(worst)*1000)+' mm':'')
 $('correct').disabled=offset===0
}
function stop(){cancelAnimationFrame(raf);playing=false;$('play').textContent=T('▶ Replay','▶ Rejouer')}
function loadPose(){
 stop();$('pose').value=i;$('count').textContent=String(i+1).padStart(2,'0')+' / '+poses.length
 $('cue').textContent=T(...poses[i].cue);$('camera').value=poses[i].view;$('frame').value=60;$('angle').value=24;$('joint').value=3;draw()
}
function translate(){
 document.documentElement.lang=T('en','fr');$('lang').textContent=T('FR','EN')
 const labels={lab:['Learning lab','Apprentissage'],coach:['Workouts','Séances'],intro:['16 yoga poses for humanoid motion research. Rotate the view, replay a gesture and correct the robot’s alignment.','16 postures de yoga pour étudier le mouvement humanoïde. Pivotez la vue, rejouez le geste et corrigez la posture.'],legend:['Mint · target   /   White · robot   /   Amber · largest gap','Menthe · cible   /   Blanc · robot   /   Ambre · écart maximal'],hold:['Target pose','Posture cible'],cam:['Rotate view','Rotation'],training:['01 / ALIGNMENT','01 / ALIGNEMENT'],goal:['Train the gesture','Entraîner le geste'],guide:['Introduce an angle error, then repeat the correction until the robot matches its target.','Ajoutez une erreur angulaire puis répétez la correction pour rejoindre la cible.'],jointlabel:['Segment','Segment'],offset:['Angle offset','Écart angulaire'],correct:['Correct 50%','Corriger de 50 %'],reset:['Reset','Réinitialiser'],export:['02 / SYNTHETIC DATA','02 / DONNÉES SYNTHÉTIQUES'],desc:['1,936 frames · 24 Hz · 15 landmarks. CSV pairs the selected target with your offset. JSON contains all clean sequences.','1 936 images · 24 Hz · 15 repères. Le CSV compare la cible à votre écart. Le JSON contient les séquences de référence.'],csv:['This pose · CSV','Posture · CSV'],json:['All poses · JSON','Tout · JSON'],note:['Synthetic kinematics only. No balance, collision or torque checks. Do not send these trajectories to hardware.','Cinématique synthétique. Équilibre, collisions et couples non vérifiés. Ne pas transmettre ces trajectoires à un robot réel.'],method:['Dataset and method','Données et méthode'],info:['Hand-authored segment angles interpolate from Mountain for 2 s, hold for 1 s and return for 2 s. The lowest landmark defines the floor. Coordinates in metres relative to the pelvis horizontally, with +X right, +Y up, +Z forward. Each correction halves the selected offset, rounded toward zero. The simulation uses no trained model.','Angles définis manuellement depuis la montagne, transition de 2 s, maintien de 1 s et retour de 2 s. Le point le plus bas définit le sol. Coordonnées en mètres centrées horizontalement sur le bassin, +X droite, +Y haut, +Z avant. Chaque correction divise l’écart par deux avec arrondi vers zéro. Aucun modèle entraîné.']}
 for(const [id,pair] of Object.entries(labels))$(id).textContent=T(...pair)
 $('lab').href='index.html?lang='+document.documentElement.lang;$('coach').href='workout.html?lang='+document.documentElement.lang
 for(const [id,list] of [['pose',poses.map(p=>T(...p.name))],['joint',axes.map((s,k)=>T(s.replaceAll('_',' '),parts[k]))]]){
  const old=$(id).selectedIndex;$(id).replaceChildren(...list.map((v,k)=>new Option(v,k)));$(id).selectedIndex=Math.max(old,0)
 }
 for(const [id,pair] of Object.entries({prev:['Previous','Précédente'],next:['Next','Suivante'],pose:['Yoga pose','Posture'],frame:['Frame','Image'],view:['Robot and target','Robot et cible']}))$(id).setAttribute('aria-label',T(...pair))
 $('cue').textContent=T(...poses[i].cue);stop();draw()
}
function save(name,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const frames=Array.from({length:121},(_,k)=>k)
$('json').onclick=()=>save('yoga-humanoid-training-dataset.json',JSON.stringify({name:'Yoga Humanoid Training Dataset',version:1,synthetic:true,fps:24,units:'metres',axes:['right','up','forward'],origin:'horizontal pelvis, vertical floor',links,poses:poses.map((p,id)=>({name:p.name[0],frames:frames.map(f=>sample(id,f))}))},(k,v)=>typeof v==='number'?+v.toFixed(5):v),'application/json')
$('csv').onclick=()=>{
 const rows=['pose,frame,time_s,segment,offset_deg,landmark,target_x_m,target_y_m,target_z_m,robot_x_m,robot_y_m,robot_z_m']
 const j=+$('joint').value,d=+$('angle').value
 for(const f of frames){
  const A=sample(i,f),B=sample(i,f,d,j)
  for(const p in A)rows.push([poses[i].name[0],f,(f/24).toFixed(5),axes[j],d,p,...A[p].concat(B[p]).map(x=>x.toFixed(5))].join(','))
 }
 save('yoga-'+(i+1)+'.csv',rows.join('\r\n'),'text/csv')
}
$('pose').onchange=()=>{i=+$('pose').value;loadPose()}
for(const [id,k] of [['prev',-1],['next',1]])$(id).onclick=()=>{i=(i+k+poses.length)%poses.length;loadPose()}
$('reset').onclick=loadPose
$('correct').onclick=()=>{$('angle').value=Math.trunc(+$('angle').value/2);draw()}
$('hold').onclick=()=>{stop();$('frame').value=60;draw()}
$('frame').oninput=()=>{stop();draw()}
for(const key of ['angle','joint','camera'])$(key).oninput=draw
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+T('en','fr'));translate()}
function tick(now){
 if(!playing)return
 $('frame').value=Math.min(120,Math.round((now-start)*.024));draw()
 if(+$('frame').value===120)stop();else raf=requestAnimationFrame(tick)
}
$('play').onclick=()=>{if(playing){stop();$('play').textContent=T('▶ Resume','▶ Reprendre');return}const resume=$('play').textContent===T('▶ Resume','▶ Reprendre');playing=true;start=performance.now()-(resume?+$('frame').value*1000/24:0);$('play').textContent='Pause';raf=requestAnimationFrame(tick)}
function initYoga(){return fetch('poses.json').then(r=>r.json()).then(data=>{poses=data;translate();loadPose()}).catch(e=>{$('intro').textContent=e.message})
}
