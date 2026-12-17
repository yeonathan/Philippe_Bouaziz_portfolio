const $=id=>document.getElementById(id)
let fr=new URLSearchParams(location.search).get('lang')==='fr'
const T=(e,f)=>fr?f:e
const labels={
lab:['NOVORALIXα / HUMANOID MOTION LAB','NOVORALIXα / MOUVEMENT HUMANOÏDE'],
legacy:['Grid simulator','Simulateur sur grille'],
title:['Learning a movement by repetition','Apprendre un geste par répétition'],
intro:['Watch a humanoid copy a demonstration. Each repetition adjusts its shoulders, elbows and squat depth. Pause to compare the two poses at the same instant.','Observez un humanoïde reproduire un geste. À chaque répétition, il corrige ses épaules, ses coudes et sa flexion des jambes. Faites une pause pour comparer les deux postures au même instant.'],
demo:['DEMONSTRATION','DÉMONSTRATION'],phase:['Movement phase','Phase du mouvement'],
first:['First try','Premier essai'],test:['Learned motion','Geste appris'],info:['The rings show where the hands should be. Playback alone leaves the learned movement unchanged.','Les cercles indiquent les positions visées par les mains. La lecture seule conserve le geste appris.'],
practice:['PRACTICE','ENTRAÎNEMENT'],one:['Practise once','Répéter une fois'],ten:['+10 repetitions','+10 répétitions'],start:['Initial error','Erreur initiale'],progress:['Tracking error · cm','Erreur de suivi · cm'],
gain:['Correction gain','Gain de correction'],speed:['Playback speed','Vitesse de lecture'],reset:['Reset task','Réinitialiser la tâche'],
how:['How the humanoid learns','Comment l’humanoïde apprend'],
method:['The simulator samples 160 poses per movement. After each full attempt, iterative learning control uses hand position errors to adjust shoulder and elbow angles through damped inverse kinematics. Hip height is corrected separately. The chart shows root mean square error for the two hands relative to the shoulders and the hip height, averaged across the cycle.','Le simulateur analyse 160 postures par geste. Après chaque essai, la commande par apprentissage itératif corrige les angles des épaules et des coudes à partir des écarts des mains par cinématique inverse amortie. La hauteur du bassin est ajustée séparément. Le graphique indique la racine de l’erreur quadratique moyenne sur les deux mains par rapport aux épaules et la hauteur du bassin, sur tout le cycle.'],
limit:['The humanoid learns a trajectory for each task in this session. This simplified frontal model does not simulate force, contact, balance or transfer to a physical robot. The earlier grid simulator uses a separate Q-learning algorithm.','Chaque tâche conserve sa trajectoire pendant la session. Cette vue de face simplifiée ne simule ni les forces, ni les contacts, ni l’équilibre, ni le transfert à un robot physique. Le simulateur sur grille utilise séparément le Q-learning.'],
read:['Method and tests','Méthode et tests'],foot:['Virtual humanoid · Local learning in your browser','Humanoïde virtuel · Apprentissage local dans votre navigateur']}
const names=[['Wave hello','Faire signe'],['Alternate reaches','Pointer en alternance'],['Squat and reach','Flexion et extension']]
const instructions=[['Raise one arm, wave twice and return to rest. Look at the wrist and the bend in the elbow.','Lever un bras, saluer deux fois et revenir au repos. Observez le poignet et la flexion du coude.'],['Reach toward the left target, then the right one. Watch how the hands learn the order and timing.','Atteindre la cible à gauche puis celle de droite. Observez la synchronisation des deux mains.'],['Lower the hips while raising both hands, then stand again. The feet stay planted.','Descendre le bassin en levant les deux mains, puis se relever. Les pieds restent au sol.']]
const agents=names.map((_,i)=>student(i)),c=$('stage').getContext('2d')
let task=0,phase=0,training=!matchMedia('(prefers-reduced-motion: reduce)').matches,playing=training,first=false,last=0
const fmt=x=>x.toFixed(2).replace('.',T('.',','))
function line(x,y,u,v,w,color){
 c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function disk(x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function plate(x,y,w,h,r,fill){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
const dark='#102138',metal='#536d87',white='#e1ecf5'
function limb(x,y,u,v,w,col){
 line(x,y,u,v,w,dark)
 const dx=u-x,dy=v-y
 line(x+.2*dx,y+.2*dy,u-.2*dx,v-.2*dy,w+3,metal)
 line(x+.2*dx-2,y+.2*dy-2,u-.2*dx-2,v-.2*dy-2,w,white)
 line(x+.32*dx,y+.32*dy,x+.53*dx,y+.53*dy,5,col)
}
function joint(x,y,col){disk(x,y,17,dark);disk(x,y,11,metal);disk(x,y,7,col)}
function figure(cx,p,g,col,model){
 const hip=515+p[2]*2.85,sy=hip-160
 c.save();c.translate(cx,0)
 const glow=c.createRadialGradient(0,470,40,0,470,400)
 glow.addColorStop(0,col+'27');glow.addColorStop(1,col+'00');c.fillStyle=glow;c.fillRect(-298,0,596,880)
 c.beginPath();c.ellipse(0,800,193,35,0,0,Math.PI*2);c.fillStyle='#061322';c.fill();c.strokeStyle=col+'77';c.lineWidth=3;c.stroke()
 for(const sign of [-1,1]){
 const knee=sign*(59+p[2]*1.7),ky=(hip+769)/2
 limb(sign*37,hip,knee,ky,47,col);limb(knee,ky,sign*67,770,39,col)
 joint(knee,ky,col);plate(sign*72-37,764,74,35,14,metal);plate(sign*72-35,763,70,23,11,white)
 }
 plate(-61,hip-32,122,53,24,metal);plate(-42,hip-83,84,66,21,dark)
 for(let j=0;j<3;j++)plate(-32,hip-72+j*13,64,6,3,metal)
 plate(-22,sy-55,44,55,14,metal)
 plate(-65,sy-13,130,96,35,white);plate(-45,sy+6,90,51,19,dark)
 disk(0,sy+31,17,metal);disk(0,sy+31,11,col)
 plate(-52,sy-120,104,89,33,metal);plate(-53,sy-125,106,88,31,white)
 plate(-45,sy-109,90,53,22,'#061627')
 for(const sign of [-1,1])plate(sign*18-6,sy-94,12,22,6,col)
 for(const side of [0,1]){
 const sign=side?1:-1,x=sign*79,[dx,dy]=p[side],d=Math.hypot(dx,dy)
 const angle=Math.atan2(dx,dy)-Math.acos(Math.min(1,(d*d+30*30-28*28)/(60*d)))
 const ex=x+sign*90*Math.sin(angle),ey=sy+90*Math.cos(angle),wx=x+sign*3*dx,wy=sy+3*dy
 if(task===1){
 const tx=x+sign*3*targets(1,side?120:40)[side][0],ty=355+3*targets(1,side?120:40)[side][1]
 disk(tx,ty,24,col+'44');disk(tx,ty,10,col)
 }
 limb(x,sy,ex,ey,32,col);limb(ex,ey,wx,wy,29,col)
 joint(x,sy,col);joint(ex,ey,col);disk(wx,wy,19,white);disk(wx,wy,11,dark);disk(wx,wy,6,col)
 if(!model){c.beginPath();c.arc(x+sign*3*g[side][0],sy+3*g[side][1],25,0,Math.PI*2);c.strokeStyle='#ffbe80';c.lineWidth=3;c.stroke()}
 }
 c.restore()
}
function draw(){
 const a=agents[task],i=Math.floor(phase)%samples,g=a.goals[i],p=pose((first?a.initial:a.current)[i])
 c.fillStyle='#0b172a';c.fillRect(0,0,1200,880)
 for(let i=0;i<=1200;i+=60)line(i,30,i,860,1,'#193148')
 for(let i=20;i<880;i+=60)line(0,i,1200,i,1,'#193148')
 line(600,24,600,851,2,'#36516b')
 figure(300,g,g,'#ffb779',true);figure(900,p,g,'#72f5da',false)
 $('seek').value=i;$('pct').textContent=Math.round(100*i/159)+' %'
}
function graph(){
 const el=$('chart'),w=el.clientWidth,a=agents[task].log
 el.width=w*2;el.height=290
 const ctx=el.getContext('2d');ctx.scale(2,2);ctx.font='12px system-ui'
 const max=Math.ceil(Math.max(...a.map(v=>v.rmse)))
 for(const j of [0,.5,1]){
 ctx.fillStyle='#b8cbdd';ctx.fillText(String(max*j),0,119-j*100)
 ctx.fillStyle='#2e4960';ctx.fillRect(30,115-j*100,w-42,1)
 }
 ctx.fillStyle='#b8cbdd';ctx.fillText('0',30,139);if(a.length>1)ctx.fillText(String(a.length-1),w-36,139)
 ctx.beginPath();a.forEach((v,i)=>ctx.lineTo(32+(w-47)*i/Math.max(a.length-1,1),115-v.rmse/max*100))
 ctx.strokeStyle='#76e5d0';ctx.lineWidth=3;ctx.stroke()
 ctx.fillStyle='#ffbe80';ctx.fillRect(29,112-a[0].rmse/max*100,6,6)
}
function motionStatus(){
 const a=agents[task],n=a.log.length-1,err=a.log[n].rmse
 $('who').textContent=first?T('FIRST TRY','PREMIER ESSAI'):T('LEARNER','ÉLÈVE')
 $('state').textContent=first?T('REPLAY','RELECTURE'):training?T('TRAINING','ENTRAÎNEMENT'):T('PLAYBACK','LECTURE')
 $('count').textContent=T('After ','Après ')+n+T(' reps',' répét.')
 $('initial').textContent=fmt(a.log[0].rmse)+' cm';$('current').textContent=fmt(err)+' cm'
 $('status').textContent=T('Error reduction over the full movement','Réduction de l’erreur sur tout le geste')+' · '+fmt(100*(1-err/a.log[0].rmse))+' %'
 $('repeat').textContent=training?T('Stop training','Arrêter les répétitions'):T('Train on repeat','Répéter en boucle')
 $('play').textContent=playing?'Pause':T('Play','Lire')
 $('gain').textContent=fmt($('rate').value/100);$('mult').textContent='×'+fmt($('speed').value/100)
 graph();draw()
}
function run(n){
 for(let i=0;i<n;i++)agents[task].practice($('rate').value/100)
 first=false;phase=0;motionStatus()
}
function translate(){
 $('slogan').textContent=T('Even robots need to train.','Même les robots doivent s’entraîner.')
 $('previous').textContent=T('Watch the mirror drill ↗','Voir l’exercice du miroir ↗')
 $('adjust').textContent=T('Watch the robot settle into tree pose on a beachfront deck in a simulated Tel Aviv sunset. The ring follows its knee as the balance marker moves to the center of the glass display.','Sur une terrasse en bois face à la mer dans une reconstitution de Tel Aviv au coucher du soleil, le robot prend la posture de l’arbre. Le cercle suit son genou tandis que le repère d’équilibre rejoint le centre de la cible sur la vitre.')
 $('mirror').setAttribute('aria-label',$('adjust').textContent)
 $('action').href='workout.html?lang='+T('en','fr');$('action').textContent=T('Start a guided workout →','Choisir une séance guidée →')
 document.documentElement.lang=T('en','fr');$('lang').textContent=T('FR','EN')
 $('back').href='../../portfolio-v2'+T('-en','')+'.html#robot-it'
 $('legacy').href='grid.html?lang='+document.documentElement.lang
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(...labels[e.dataset.t]))
 $('tasks').innerHTML=names.map((a,i)=>'<button aria-pressed="'+(i===task)+'">'+T(...a)+'</button>').join('')
 ;[...$('tasks').children].forEach((el,i)=>el.onclick=()=>{task=i;phase=0;first=false;translate()})
 $('goal').textContent=T(...names[task]);$('mission').textContent=T(...instructions[task])
 $('stage').setAttribute('aria-label',T(...instructions[task]));$('chart').setAttribute('aria-label',T(...labels.progress))
 motionStatus()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+T('en','fr'));translate()}
$('seek').oninput=()=>{playing=false;phase=+$('seek').value;motionStatus()}
$('play').onclick=()=>{playing=!playing;motionStatus()}
$('repeat').onclick=()=>{training=!training;first=false;if(training){phase=0;playing=true}motionStatus()}
for(const id of ['one','ten'])$(id).onclick=()=>{training=false;playing=true;run(id==='one'?1:10)}
for(const id of ['first','test'])$(id).onclick=()=>{training=false;playing=true;phase=0;first=id==='first';motionStatus()}
$('reset').onclick=()=>{agents[task]=student(task);training=false;run(0)}
$('speed').oninput=$('rate').oninput=status
$('csv').onclick=()=>{
 const rows=['task,repetition,gain,rmse_cm',...agents[task].log.map((v,i)=>[task+1,i,v.rate,v.rmse].join(','))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='robot-it-motion.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
translate();window.onresize=graph
function tick(now){
 if(playing){
 phase+=Math.min(80,now-last)*samples/3800*$('speed').value/100
 if(phase>=samples){phase=0;if(training)run(1)}
 draw()
 }last=now;requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
