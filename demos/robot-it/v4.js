const $=id=>document.getElementById(id),colors=['#73efcf','#ffb56f','#b4a1ff','#77cfff'],forces=[0,100,150]
let fr=new URLSearchParams(location.search).get('lang')!=='en',data,models,scenario=1,active=false,origin,taskId
const t=(a,b)=>fr?a:b,num=(x,n=1)=>x.toFixed(n).replace('.',fr?',':'.'),names=()=>t(['Cible OpenCap','Base','Appris','Optimisé'],['OpenCap target','Baseline','Learned','Optimized'])
const labels=()=>t(['Flexion du genou','Marge statique','Travail cumulé','Couple maximal','Réaction verticale'],['Knee flexion','Static margin','Cumulative work','Peak torque','Ground reaction'])
const papers=[
['1011.0686','DAgger · Ross et al. (2011)','Un écart change les observations suivantes. DAgger sollicite les corrections d’un expert dans les états visités par le robot. Pour Robot-it, recueillir des reprises après déséquilibre réduirait le manque d’exemples de récupération.','Errors alter subsequent observations. DAgger collects expert corrections in states visited by the learner. Robot-it would need recovery demonstrations after disturbances.'],
['1804.02717','DeepMimic · Peng et al. (2018)','Une récompense associe imitation et réussite de la tâche en simulation. Un personnage peut suivre un mouvement et apprendre à récupérer. Pour une flexion, il faut ainsi mesurer le maintien debout en plus de la fidélité des angles.','A simulation reward combines imitation and task performance. A character can learn tracking and recovery. Squat assessment should therefore include staying upright alongside tracking angles.'],
['2304.13705','ACT · Zhao et al. (2023)','Sur des tâches bimanuelles comme l’insertion d’une pile, ACT prédit des séquences d’actions depuis des démonstrations téléopérées. Ce découpage limite certaines erreurs cumulées. La manipulation nécessite aussi des observations de l’objet et des contacts.','For bimanual manipulation such as battery insertion, ACT predicts action chunks from teleoperation demonstrations. This can reduce compounding errors. Object state and contact matter for manipulation.'],
['2303.04137','Diffusion Policy · Chi et al. (2023)','Une politique de diffusion génère plusieurs gestes plausibles et replanifie à partir des images suivantes. Les auteurs évaluent douze tâches de manipulation. Une trajectoire unique ne suffit pas pour reproduire cette évaluation.','A diffusion policy can represent multiple plausible movements and replan as observations arrive. The authors evaluated twelve manipulation tasks. A single trajectory cannot reproduce this evaluation.'],
['2406.10454','HumanPlus · Fu et al. (2024)','Le suivi du corps humain permet la téléopération, puis les démonstrations servent à apprendre des tâches autonomes. Rejouer une flexion traite seulement la première partie de ce problème.','Whole-body tracking enables teleoperation, then demonstrations support autonomous skills. Replaying a squat addresses only part of that pipeline.'],
['2502.01143','ASAP · He et al. (2025)','Les auteurs utilisent des mesures du robot réel pour apprendre un résidu entre simulateur et matériel. Robot-it ne dispose pas de telles mesures. Tester des poussées virtuelles ne démontre donc aucun transfert matériel.','Physical robot measurements help learn a residual between simulation and hardware. Robot-it has no such measurements. Virtual disturbances do not demonstrate hardware transfer.'],
['2310.08864','Open X-Embodiment · RT-X (2023)','Les données de 22 robots permettent d’étudier le transfert entre morphologies. Une validation plus robuste réserverait des personnes, des charges et des tâches entières au test.','Data from 22 robots support research on transfer across embodiments. Stronger evaluation would hold out entire people, loads and tasks.']]
function drawBot(idx,r,failed){
 const c=$('b'+idx).getContext('2d'),col=colors[idx],R=Math.PI/180
 c.clearRect(0,0,420,460)
 function line(a,b,w,color){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()}
 function dot(p,r,color){c.beginPath();c.arc(...p,r,0,7);c.fillStyle=color;c.fill()}
 const floor=403,Z=206,ang=(idx?r[7]:0)*R
 const foot=[201+(idx?r[13]:0)*Z,floor-(.04+(idx?r[14]:0))*Z]
 function end(p,l,a){return [p[0]+l*Z*Math.sin(a),p[1]-l*Z*Math.cos(a)]}
 const off=idx?1:4,ankle=end(foot,.04,ang),a=ang+r[off]*R,b=a+r[off+1]*R,h=b+r[off+2]*R
 const knee=end(ankle,.42,a),hip=end(knee,.42,b),shoulder=end(hip,.47,h),head=end(shoulder,.18,h)
 for(let j=0;j<7;j++)line([30,96+j*44],[390,96+j*44],1,'#214357')
 line([16,floor],[404,floor],3,'#628095')
 line(end(foot,-.16,ang+Math.PI/2),end(foot,.24,ang+Math.PI/2),15,col)
 for(const [p,q,w] of [[ankle,knee,24],[knee,hip,32],[hip,shoulder,49],[shoulder,head,17]]){
  line(p,q,w+5,'#030e16');line(p,q,w,idx?'#b4cddd':col);line(p,q,5,idx?'#edf7ff':'#bcfff0')
  dot(p,w*.49,'#071522');dot(p,w*.25,col)
 }
 dot(head,24,idx?'white':col);line([head[0],head[1]],[head[0]+18,head[1]],13,'#0e2736')
 if(idx){
  const center=[foot[0]+r[8]*Z,floor-r[15]*Z]
  c.setLineDash([6,6]);line(center,[center[0],floor],2,col);c.setLineDash([])
  dot(center,10,'#081822');dot(center,6,col)
  if(scenario&&r[0]>=3.46&&r[0]<=3.56){line([32,shoulder[1]],[130,shoulder[1]],7,'#ff815e');for(let s of [-1,1])line([115,shoulder[1]+s*12],[130,shoulder[1]],6,'#ff815e')}
 }
 $('s'+idx).textContent=failed?t('Arrêt ','Stop ')+num(r[0],2)+' s':num(-r[off+1],0)+'°'
 $('s'+idx).className=failed?'fail':''
}
const tests=()=>data.runs[scenario]
function value(row,m,idx){return [-row[idx?2:5],row[9]*1000,row[10],row[11],row[12]][m]}
function plot(f){
 const el=$('plot'),c=el.getContext('2d'),m=$('metric').selectedIndex
 const width=Math.max(255,el.clientWidth),height=width<500?160:224
 if(el.width!==width*2){el.width=width*2;el.height=height*2;el.style.height=height+'px'}
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,width,height)
 const items=[...(!m?[data.runs[0][0]]:[]),...tests()]
 const set=items.map((s,i)=>s.frames.map(r=>[r[0],value(r,m,m?1:i)]))
 const all=set.flat().map(p=>p[1]),hi=Math.max(1,...all),lo=Math.min(0,...all)
 const x=t=>47+(width-64)*t/8,y=v=>14+(height-44)*(hi-v)/(hi-lo)
 c.font='12px system-ui';c.fillStyle='#b9ccdb'
 for(const n of [lo,(lo+hi)/2,hi]){c.fillText(Math.round(n),3,y(n)+4);c.fillRect(46,y(n),width-60,.4)}
 for(let j=0;j<=8;j+=2)c.fillText(j+' s',x(j)-10,height-6)
 if(scenario){c.fillStyle='#ff875754';c.fillRect(x(3.46),8,x(3.56)-x(3.46),height-33)}
 set.forEach((s,i)=>{c.strokeStyle=colors[i+(m?1:0)];c.lineWidth=2.3;c.beginPath();s.forEach(([u,v])=>c.lineTo(x(u),y(v)));c.stroke()})
 c.fillStyle='white';c.fillRect(x(f/25),6,1.5,height-31)
 $('units').textContent=['°','mm','J','N·m','N'][m]
 $('legend').innerHTML=names().map((n,i)=>i||!m?'<span style="color:'+colors[i]+'">━ '+n+'</span>':'').join('')
}
function draw(){
 const f=+$('frame').value
 $('clock').textContent=num(f/25,2)+' / 8 s'
 drawBot(0,data.runs[0][0].frames[f],false)
 tests().forEach((test,k)=>drawBot(k+1,test.frames[Math.min(f,test.frames.length-1)],!test.ok&&f>=test.frames.length-1))
 plot(f)
}
function stop(){active=false;cancelAnimationFrame(taskId);$('play').textContent=t('▶ Lire','▶ Play')}
function jump(f){stop();$('frame').value=f;draw()}
function tick(now){if(!active)return;const f=Math.min(200,Math.max(0,Math.floor((now-origin)/40)));$('frame').value=f;draw();if(f===200)stop();else taskId=requestAnimationFrame(tick)}
$('play').onclick=()=>{if(active)return stop();active=true;origin=performance.now()-(+$('frame').value%200)*40;$('play').textContent='Pause';taskId=requestAnimationFrame(tick)}
$('frame').oninput=()=>jump(+$('frame').value)
$('restart').onclick=()=>jump(0);$('push').onclick=()=>jump(87);$('metric').onchange=draw
$('csv').onclick=()=>{
 const lines=['force_N,controller,completed,time_s,ankle_deg,knee_signed_deg,hip_deg,target_ankle_deg,target_knee_signed_deg,target_hip_deg,foot_pitch_deg,com_x_rel_m,margin_m,work_J,max_abs_torque_Nm,ground_N,foot_x_m,foot_dz_m,com_height_m,command_ankle_deg,command_knee_deg,command_hip_deg']
 tests().forEach((s,k)=>s.frames.forEach(r=>lines.push([forces[scenario],['PD','ridge','inverse'][k],s.ok,...r].join(','))))
 const link=document.createElement('a');link.download='robot-it-'+forces[scenario]+'N.csv';link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
function refresh(){
 stop()
 const l=fr?'fr':'en';document.documentElement.lang=l
 $('lab').href='index.html?lang='+l;$('lang').textContent=fr?'EN':'FR'
 $('yoga').href='yoga.html?lang='+l;$('back').href=$('yoga').href+'#observed'
 const text={
 lab:['Robot-it','Robot-it'],lit:['Recherche','Research'],title:['Un robot peut-il répéter un geste sans tomber ?','Can a robot repeat a movement without falling?'],
 lead:['Cinq flexions humaines, trois contrôleurs et une poussée imprévue. Comparez les angles, le travail mécanique et la stabilité sur huit secondes.','Five human squats, three controllers and an unexpected push. Compare angles, mechanical work and stability over eight seconds.'],
 task:['Reproduction du squat','Squat imitation'],scope:['Relecture de calculs MuJoCo. La silhouette de gauche transpose des angles OpenCap sur un squelette simplifié. Le point indique le centre de masse du robot et le trait sa projection. Les degrés sous les silhouettes indiquent la flexion du genou.','Precomputed MuJoCo replay. The first figure maps OpenCap angles onto a simplified skeleton. The dot marks the robot’s center of mass and the line its projection. Degrees under each figure show knee flexion.'],
 push:['À 3,48 s','Go to 3.48 s'],control:['Comment le robot reproduit le geste','How the robot reproduces the movement'],
 recognition:['Reconnaître une posture','Recognizing a pose'],bench:['MoveNet · 969 images pour apprendre, 495 pour tester. Les modèles classent cinq postures à partir de 78 distances entre 13 repères.','MoveNet · 969 training images and 495 test images. Models classify five poses using 78 distances between 13 landmarks.'],
 limits:['Une image bien classée ne garantit aucun équilibre. La séparation des personnes entre les deux lots n’est pas établie. Ces scores ne concernent pas les flexions OpenCap.','Correct image classification does not establish balance. Subject independence between splits is unknown. These scores do not evaluate the OpenCap squats.'],
 back:['Explorer les postures et la physiologie →','Explore poses and physiology →'],mechanics:['Équations, hypothèses et reproduction','Equations, assumptions and reproduction'],
 research:['Ce que la recherche nous apprend sur l’imitation','What research tells us about imitation'],
 resources:['Jeux de données et outils','Datasets and tools'],other:['OpenCap et les fichiers MoveNet de TensorFlow alimentent cette version. Les autres portails sont des pistes à étudier selon leurs licences. Les projets associés restent indépendants.','This version uses OpenCap and TensorFlow MoveNet files. Other sources are candidates subject to licensing. Related projects remain independent.'],
 warning:['Les erreurs et le travail sont calculés jusqu’à l’arrêt. Ne comparez les joules que sur des durées égales. Cette expérience plane ne valide ni une prothèse ni un robot réel.','Error and work end when a run stops. Compare joules only over equal durations. This planar experiment does not validate a prosthesis or physical robot.']}
 for(const [id,p] of Object.entries(text))$(id).textContent=t(...p)
 $('forces').replaceChildren(...forces.map((x,k)=>{let b=document.createElement('button');b.textContent=x+' N';b.className=k===scenario?'active':'';b.setAttribute('aria-pressed',String(k===scenario));b.onclick=()=>{scenario=k;$('frame').value=k?87:60;refresh()};return b}))
 $('cards').innerHTML=names().map((n,k)=>'<div class="card"><b style="color:'+colors[k]+'">'+n+'</b><canvas width="420" height="460" id="b'+k+'" role="img" aria-label="'+n+'"></canvas><span id="s'+k+'"></span></div>').join('')
 const selected=Math.max(0,$('metric').selectedIndex)
 $('metric').replaceChildren(...labels().map(x=>new Option(x)));$('metric').selectedIndex=selected
 for(const [id,a] of Object.entries({metric:['Mesure','Metric'],frame:['Temps','Time'],restart:['Début','Start'],plot:['Trajectoires simulées','Simulated trajectories']}))$(id).setAttribute('aria-label',t(...a))
 $('reading').textContent=t(['Sans poussée, les trois modèles terminent. Le suivi plus précis demande ici davantage de travail mécanique.','Poussée horizontale de 100 N sur le tronc de 3,46 à 3,56 s. Le contrôleur de base franchit le seuil d’arrêt. Les deux autres terminent.','À 150 N pendant 0,10 s, les trois essais s’arrêtent. Un faible écart angulaire avant la perte d’équilibre peut être trompeur.'],['Without a push all three finish. More accurate tracking costs more mechanical work here.','A horizontal 100 N torso push from 3.46 to 3.56 s stops the baseline. Both other controllers finish.','At 150 N for 0.10 s all runs stop. Low tracking error before loss of balance can be misleading.'])[scenario]
 $('table').innerHTML='<tr>'+t(['Contrôleur','Durée','Erreur RMS','Travail','Marge min.'],['Controller','Duration','RMS error','Work','Min. margin']).map(s=>'<th>'+s+'</th>').join('')+'</tr>'+tests().map((r,k)=>'<tr><td>'+names()[k+1]+'</td><td class="'+(r.ok?'':'fail')+'">'+(r.ok?'✓ ':t('Arrêt ','Stop '))+num(r.frames.at(-1)[0],2)+' s</td><td>'+num(r.error,2)+'°</td><td>'+num(r.work)+' J</td><td>'+r.margin+' mm</td></tr>').join('')
 $('description').innerHTML=t('<p><b>Base.</b> Un correcteur proportionnel et dérivé (PD) ajuste les couples selon les erreurs d’angle et de vitesse.</p><p><b>Appris.</b> Une régression ridge apprend les couples anticipés de la dynamique inverse sur les 4,7 premières secondes. Le même PD corrige les écarts.</p><p><b>Optimisé.</b> La dynamique inverse est calculée directement. Quinze réglages sont testés sur les 4,68 premières secondes sans poussée. Le meilleur compromis ajuste le gain à 1 800 et réduit la consigne de cheville jusqu’à environ 2° en flexion.</p>','<p><b>Baseline.</b> Proportional and derivative feedback (PD) adjusts torque from angle and velocity errors.</p><p><b>Learned.</b> Ridge regression learns inverse dynamics torques from the first 4.7 seconds. The same PD loop corrects deviations.</p><p><b>Optimized.</b> Direct inverse dynamics with fifteen settings tested on the first 4.68 seconds without a push. The selected gain is 1,800 with about 2° less ankle rotation at depth.</p>')
 $('scores').innerHTML=models.map(([n,count,bal,classes],k)=>'<b>'+n+' · '+count+'/495 · '+num(100*count/495)+'%</b><div class="bar"><div style="background:'+colors[k]+';width:'+count/4.95+'%"></div></div>'+t('Rappel moyen','Mean recall')+' '+num(bal)+'% · '+t('Guerrier','Warrior')+' '+classes[4]+'/109<br><br>').join('')
 $('math').innerHTML=t('<p>OpenCap · Stanford University et auteurs, exemple Moco modifié. Filtrage gaussien σ = 30 ms, angles droits transposés, tronc estimé depuis le bassin et les lombaires. Le robot plan de 53 kg réunit les jambes en une chaîne. Seul le pied de 40 cm touche le sol. Intégration à 500 Hz, affichage à 25 Hz. Les bras sont inclus dans la masse du tronc.</p>','<p>OpenCap · Stanford University and authors, adapted Moco example. Gaussian smoothing σ = 30 ms, right leg angles and trunk estimated from pelvic and lumbar motion. A 53 kg planar robot combines both legs into one chain. Only its 40 cm foot contacts the ground. Integration at 500 Hz, display at 25 Hz. The trunk includes arm mass.</p>')+
 '<p>τ = clip(Kₚ Δq + Kᵥ Δq̇ + τff, ±230 N·m) · W = ∫ Σ |τᵢ q̇ᵢ| dt</p>'+
 t('<p>La marge vaut min(0,24 − x, 0,16 + x) en mètres, x étant la position horizontale du centre de masse par rapport au pied. Cette approximation statique ignore son inclinaison. Arrêt si le pied bascule au-delà de 0,45 rad ou si la hanche passe sous 38 cm. L’erreur quadratique moyenne porte sur trois angles. Score = erreur en degrés / 3 + W / 1 800 + max(0, 120 − marge minimale en mm) / 120 + 10 en cas d’arrêt.</p><p>Un seul enregistrement. Les mesures globales incluent l’apprentissage. Aucune validation indépendante sur une autre personne. Téléchargez les trois scripts ensemble et lancez les commandes suivantes.</p>','<p>Margin is min(0.24 − x, 0.16 + x) in meters, where x is horizontal center of mass relative to the foot. This static approximation ignores foot pitch. Stop if foot pitch exceeds 0.45 rad in magnitude or hip height drops below 38 cm. RMS spans three joint angles. Score = error in degrees / 3 + W / 1,800 + max(0, 120 − minimum margin in mm) / 120 + 10 on failure.</p><p>Single recording. Overall metrics include training time. No independent validation on another person. Download all three scripts together and run these commands.</p>')+
 '<code>python -m pip install mujoco==4.2.0 scipy numpy scikit-learn==1.8.0<br>python physics.py<br>python models.py</code><hr>'
 $('papers').innerHTML=t('<p><b>Trois questions permettent de choisir une méthode.</b> Quelle partie du geste faut-il reproduire ? Quelles erreurs le robot peut-il observer et corriger ? Comment vérifier que la tâche réussit dans une situation nouvelle ?</p><p>Pour ranger une tasse, le but peut être de la déposer debout, sans la renverser. Il faut alors varier sa position, mesurer les contacts et compter les réussites sur des objets réservés au test. Une faible erreur du poignet ne suffit pas. Pour les flexions de cette page, le premier critère est de terminer les cinq répétitions sans franchir le seuil d’arrêt.</p>','<p><b>Three questions guide method selection.</b> Which features of the demonstration matter? What errors can the robot sense and correct? How can success be verified under new conditions?</p><p>When putting away a cup, the goal may be to place it upright without spilling. Vary starting locations, measure contacts and count successes on held-out objects. Low wrist error alone is insufficient. Here, the first criterion is completing all five squats without triggering a stop.</p>')+papers.map(([id,n,f,e])=>'<h3><a href="https://arxiv.org/abs/'+id+'">'+n+' ↗</a></h3><p>'+t(f,e)+'</p>').join('')+t('<p>La V4 teste une commande assistée par régression. Elle n’entraîne pas ACT, PPO, ST-GCN, LSTM ou Transformer sur cette unique séquence.</p>','<p>V4 tests regression-assisted control. It does not train ACT, PPO, ST-GCN, LSTM or a Transformer on this single sequence.</p>')
 $('related').innerHTML=Object.entries({Cardiastre:'cardiastre-v2',Lungastra:'lungastra','Whale-it':'astra-v4','Bird-it':'bird-it'}).map(([name,path])=>'<a href="../'+path+'/index.html?lang='+l+'">'+name+' ↗</a>').join('')
 draw()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+t('fr','en')+location.hash);refresh()}
window.onresize=()=>{if(data)draw()}
Promise.all(['runs.json','benchmark.json'].map(url=>fetch(url).then(r=>r.json()))).then(arr=>{
 [data,models]=arr;$('app').hidden=false;refresh();$('msg').textContent=''
 if(location.hash==='#study')$('study').scrollIntoView()
}).catch(e=>{$('msg').textContent=t('Erreur de chargement · ','Loading error · ')+e.message})
