const $=id=>document.getElementById(id)
let fr=new URLSearchParams(location.search).get('lang')==='fr'
const T=(e,f)=>fr?f:e
const labels={
lab:['NOVORALIXα / REINFORCEMENT LEARNING','NOVORALIXα / APPRENTISSAGE PAR RENFORCEMENT'],
title:['Can a robot learn by repeating a task?','Un robot peut-il apprendre en répétant une tâche ?'],
lead:['Watch the first attempt, train for 100 more, then test the learned route. Each task keeps its own memory while this page stays open.','Regardez le premier essai, lancez 100 répétitions puis testez le trajet appris. Chaque tâche garde sa propre mémoire tant que la page reste ouverte.'],
first:['Replay first try','Revoir le début'],test:['Test learning','Tester les acquis'],stop:['Pause','Pause'],before:['First attempt','Premier essai'],after:['Test without exploration','Test sans exploration'],
curve:['Learning history','Historique des essais'],plotInfo:['Orange dots show the actions per attempt, including blocked moves. Mint shows the average over up to 20 attempts. The limit is 100. Check success alongside speed.','En orange, actions par essai, blocages compris. En vert, moyenne sur 20 essais au maximum. La limite est de 100 actions. Vérifiez aussi le taux de réussite.'],
csv:['Export training CSV','Exporter les essais CSV'],train:['TRAINING LAB','ENTRAÎNEMENT'],goal:['Choose a task','Choisir une tâche'],episodes:['Attempts','Essais'],success:['Success','Réussite'],moves:['Actions','Actions'],window:['Success and mean actions use the latest 20 training attempts or fewer.','Réussite et moyenne des actions sur les 20 derniers essais au maximum.'],
repeat:['Train on repeat','Répéter en boucle'],one:['+1 attempt','+1 essai'],many:['+100 attempts','+100 essais'],alpha:['Learning rate','Taux d’apprentissage'],alphaText:['Higher values give more weight to the newest feedback.','Une valeur élevée donne plus de poids au dernier retour.'],eps:['Exploration setting','Exploration initiale'],epsText:['Random moves help discover routes. Their probability decays with practice, with a 3% minimum while training.','Les actions aléatoires permettent de découvrir de nouveaux trajets. Leur probabilité diminue avec la pratique, avec un minimum de 3 % en entraînement.'],speed:['Playback speed','Vitesse de lecture'],reset:['Restart this task','Recommencer cette tâche'],how:['How the robot learns','Comment le robot apprend'],
method:['The robot stores a score for each direction at each square and task stage. Q-learning updates that score from the reward and the highest future score. Training computes each episode before replaying it. Testing uses the highest scores without updating memory.','Le robot mémorise une note pour chaque direction selon la case et l’étape. Le Q-learning ajuste cette note avec la récompense et la meilleure note future. Chaque essai est calculé avant sa lecture. Le test utilise les meilleures notes sans modifier la mémoire.'],
rewards:['Move −1 · blocked move −3 · checkpoint +10 · completed task +30. Entering a target square performs its action automatically. Numbers show the required order.','Déplacement −1 · blocage −3 · étape +10 · tâche finie +30. Entrer dans une case cible déclenche son action. Les numéros indiquent l’ordre des étapes.'],
limits:['The grid, tasks and obstacles stay fixed. A successful test demonstrates learning on the current layout. It does not measure transfer to unfamiliar environments.','La grille, les tâches et les obstacles restent fixes. Un test réussi montre les acquis dans cette configuration. Il ne mesure pas leur transfert à un nouvel environnement.'],
read:['Equations and reproducible tests','Équations et tests reproductibles'],foot:['Virtual robot · Tabular Q-learning · Local session only','Robot virtuel · Q-learning tabulaire · Session locale']}
const names=[['01 · Recharge','01 · Recharge'],['02 · Pick up & deliver','02 · Livraison'],['03 · Inspect stations','03 · Inspection']]
const missions=[['Reach the charging dock, avoiding the dark crates.','Rejoindre la borne en évitant les caisses sombres.'],['Collect the parcel at 1 and carry it to 2.','Prendre le colis en 1 et le déposer en 2.'],['Visit inspection stations 1, 2 and 3 in order.','Visiter les stations 1, 2 et 3 dans cet ordre.']]
let agents=jobs.map(j=>learner(j)),job=0,mode=0,active,auto=false,paused=false,frame=0,last=0
const pct=x=>Math.round(x*100)+'%',ctx=$('floor').getContext('2d')
function box(x,y,w,h,r,fill,edge){
 ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke()}
}
const xy=p=>[p%7*140+70,Math.floor(p/7)*140+70]
function paint(){
 const j=jobs[job],idx=Math.min(active.steps,Math.floor(frame)),now=active.path[idx],next=active.path[idx+1]||now
 const [x,y]=xy(now.pos),[u,v]=xy(next.pos),k=(1-Math.cos((frame-idx)*Math.PI))/2
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(let i=0;i<35;i++){
 const [a,b]=xy(i),wall=j.blocks.includes(i),n=j.goals.indexOf(i),col=n<now.stage?'#62e3cf':n===now.stage?'#ffbf72':'#9daefa'
 box(a-66,b-66,132,132,16,'#142d43','#203d56')
 if(wall){
 box(a-58,b-48,116,106,14,'#020f20')
 box(a-56,b-58,112,102,12,'#364661','#627691')
 box(a-44,b-46,88,78,6,'#283751')
 for(let h=-1;h<=1;h++)box(a-30,b+h*16-10,60,6,3,'#415574')
 }else if(n>=0){
 box(a-55,b-55,110,110,22,col+'20',col)
 ctx.fillStyle=col;ctx.font='bold 54px system-ui';ctx.fillText(n<now.stage?'✓':n+1,a,b)
 }else box(a-3,b-3,6,6,3,'#42627a')
 }
 ctx.beginPath();for(let i=0;i<=idx;i++)ctx.lineTo(...xy(active.path[i].pos))
 ctx.lineTo(x+(u-x)*k,y+(v-y)*k);ctx.strokeStyle='#72e7ce99';ctx.lineWidth=8;ctx.lineJoin='round';ctx.stroke()
 ctx.save();ctx.translate(x+(u-x)*k,y+(v-y)*k)
 ctx.shadowBlur=15;ctx.shadowColor='#050e27';box(-46,2,92,50,24,'#060f22')
 ctx.shadowBlur=0;box(-44,-22,88,70,25,'#5295bb')
 box(-51,-42,102,74,26,'#d8f6ff','#82daf6')
 box(-42,-33,84,48,19,'#09162e')
 for(let a of [-18,18])box(a-6,-21,12,23,6,now.blocked?'#ff9b72':'#59fce0')
 box(-3,-59,6,18,3,'#b3d9ee');box(-8,-64,16,16,8,'#ffb86b')
 if(job===1&&now.stage===1)box(-18,20,36,32,5,'#f3a348','#ffe8b5')
 ctx.restore()
 $('step').textContent=idx+' / '+active.steps+' · '+now.stage+' / '+j.goals.length
 $('desc').textContent=idx===active.steps?(active.success?T('Task complete','Tâche terminée'):T('Action limit reached','Limite atteinte'))+' · '+T('Reward ','Récompense ')+active.reward:now.blocked?T('Blocked · −3','Blocage · −3'):T('Next station ','Prochaine station ')+(now.stage+1)
}
function graph(){
 const el=$('chart'),w=el.clientWidth,h=170
 el.width=w*2;el.height=h*2
 const c=el.getContext('2d');c.scale(2,2)
 const a=agents[job].history.slice(-300),x=i=>32+(w-45)*i/Math.max(1,a.length-1)
 for(let m of [0,50,100]){c.fillStyle='#b8c5dd';c.fillText(m,1,145-1.3*m);c.fillStyle='#334158';c.fillRect(30,142-1.3*m,w-40,1)}
 c.beginPath()
 a.forEach((v,i)=>{c.fillStyle='#ffb579';c.fillRect(x(i)-2,140-v.steps*1.3,4,4);let arr=a.slice(Math.max(0,i-19),i+1);c.lineTo(x(i),142-1.3*arr.reduce((s,r)=>s+r.steps,0)/arr.length)})
 c.strokeStyle='#76e5d0';c.lineWidth=2;c.stroke();c.fillStyle='#c1cede';c.fillText('#'+(agents[job].history.length-a.length+1),28,164);if(a.length>1)c.fillText('#'+agents[job].history.length,w-42,164)
}
function summary(){
 const agent=agents[job],h=agent.history,a=h.slice(-20),test=agent.episode(false)
 $('num').textContent=h.length;$('rate').textContent=pct(a.filter(v=>v.success).length/a.length)
 $('avg').textContent=(a.reduce((s,r)=>s+r.steps,0)/a.length).toFixed(1)
 const describe=v=>(v.success?'✓ ':'× ')+v.steps+' '+T('actions','actions')+' · '+v.bumps+T(' blocked',' blocages')
 $('early').textContent=describe(h[0]);$('late').textContent=describe(test)
 $('status').textContent=test.success?T('The learned policy reaches the goal. Test it to watch the route.','Le trajet appris atteint le but. Lancez le test pour le voir.'):T('The robot still gets stuck without exploration. Give it more practice.','Le robot se bloque encore sans exploration. Ajoutez des essais.')
 $('state').textContent=[T('TRAINING','ENTRAÎNEMENT')+' #'+h.length,T('FIRST ATTEMPT','PREMIER ESSAI'),T('TEST','TEST')][mode]
 $('stop').textContent=paused?T('Resume','Reprendre'):T('Pause','Pause')
 $('repeat').setAttribute('aria-pressed',auto);$('repeat').textContent=auto?T('End loop','Arrêter la boucle'):T(...labels.repeat)
 $('mission').textContent=T(...missions[job]);graph();paint()
}
function run(n,type=0){
 const agent=agents[job]
 mode=type;frame=0;paused=false
 if(type===1)active=agent.history[0]
 else if(type===2)active=agent.episode(false)
 else for(let i=0;i<n;i++)active=agent.episode(true,$('learning').value/100,$('explore').value/100)
 summary()
}
function controls(){
 $('alpha').textContent=$('learning').value+'%';$('eps').textContent=$('explore').value+'%';$('mult').textContent='×'+$('speed').value
}
function translate(){
 document.documentElement.lang=T('en','fr');$('back').href='../../portfolio-v2'+T('-en','')+'.html#robot-it'
 $('lang').textContent=T('FR','EN');document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(...labels[e.dataset.t]))
 $('jobs').innerHTML=names.map((a,i)=>'<button aria-pressed="'+(i===job)+'">'+T(...a)+'</button>').join('')
 ;[...$('jobs').children].forEach((el,i)=>el.onclick=()=>{auto=false;job=i;if(!agents[i].history.length)run(1);else run(0,2);translate()})
 $('floor').setAttribute('aria-label',T(...missions[job]));$('chart').setAttribute('aria-label',T(...labels.plotInfo));summary()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+T('en','fr'));translate()}
for(let id of ['learning','explore','speed'])$(id).oninput=controls
$('reset').onclick=()=>{auto=false;agents[job]=learner(jobs[job]);run(1)}
$('repeat').onclick=()=>{auto=!auto;if(auto)run(1);else summary()}
$('one').onclick=()=>{auto=false;run(1)}
$('many').onclick=()=>{auto=false;run(100);run(0,2)}
$('first').onclick=()=>{auto=false;run(0,1)}
$('test').onclick=()=>{auto=false;run(0,2)}
$('stop').onclick=()=>{if(frame>=active.steps){frame=0;paused=false}else paused=!paused;summary()}
$('csv').onclick=()=>{
 const rows=['task,attempt,success,actions,blocked,reward,alpha,epsilon',...agents[job].history.map((v,i)=>[job+1,i+1,+v.success,v.steps,v.bumps,v.reward,v.alpha,v.eps].join(','))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='robot-it.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function tick(t){
 if(!paused&&frame<active.steps){frame=Math.min(active.steps,frame+Math.min(60,t-last)*$('speed').value/480);paint();if(frame===active.steps){paused=true;summary();$('stop').textContent=T('Replay','Rejouer')}}
 else if(paused&&frame===active.steps&&auto)run(1)
 last=t;requestAnimationFrame(tick)
}
controls();run(1);translate();window.onresize=graph;requestAnimationFrame(tick)
