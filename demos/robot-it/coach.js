const c=document.getElementById("coach").getContext("2d")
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
function figure(cx,p,col){
 const hip=515+p[2]*2.85,sy=hip-160
 c.save();c.translate(cx,0)
 const glow=c.createRadialGradient(0,470,40,0,470,400)
 glow.addColorStop(0,col+'27');glow.addColorStop(1,col+'00');c.fillStyle=glow;c.fillRect(-298,0,596,880)
 c.beginPath();c.ellipse(0,800,193,35,0,0,Math.PI*2);c.fillStyle='#061322';c.fill();c.strokeStyle=col+'77';c.lineWidth=3;c.stroke()
 for(const sign of [-1,1]){
 const dx=sign*72+p[3+Number(sign>0)],lift=p[5+Number(sign>0)],knee=(dx+sign*44)/2,ky=(hip+769-lift)/2
 limb(sign*37,hip,knee,ky,47,col);limb(knee,ky,dx,770-lift,39,col)
 joint(knee,ky,col);plate(dx-37,764-lift,74,35,14,metal);plate(dx-35,763-lift,70,23,11,white)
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
 limb(x,sy,ex,ey,32,col);limb(ex,ey,wx,wy,29,col)
 joint(x,sy,col);joint(ex,ey,col);disk(wx,wy,19,white);disk(wx,wy,11,dark);disk(wx,wy,6,col)
 }
 c.restore()
}
const $=id=>document.getElementById(id)
let fr=new URLSearchParams(location.search).get('lang')==='fr'
const T=(en,f)=>fr?f:en
const exercises=[
 [['Easy march','Marche douce'],['Stand tall. Lift each foot gently and alternate sides. Keep a chair within reach for balance.','Restez droit. Décollez doucement un pied puis l’autre. Gardez une chaise à proximité pour votre équilibre.'],3],
 [['Side raises','Élévations latérales'],['Lift both arms out to shoulder height or lower. Keep your shoulders relaxed.','Levez les bras sur les côtés sans dépasser les épaules. Gardez les épaules détendues.'],4],
 [['Mini squats','Demi-flexions'],['Keep heels down. Send your hips back slightly and bend both knees in line with your toes. Stand slowly.','Talons au sol, reculez légèrement le bassin et fléchissez les genoux dans l’axe des pieds. Remontez lentement.'],5],
 [['Side taps','Pointes latérales'],['Tap one foot to the side and return. Alternate feet without jumping.','Posez la pointe d’un pied sur le côté puis revenez. Alternez sans sauter.'],4],
 [['Arm curls','Flexions des bras'],['Keep elbows near your sides. Bend and straighten both arms slowly without weights.','Gardez les coudes près du corps. Pliez puis dépliez les bras lentement, sans charge.'],4],
 [['Alternating reaches','Extensions alternées'],['Reach out to one side, then the other. Stay upright and breathe normally.','Tendez un bras sur le côté puis l’autre. Gardez le buste droit et respirez normalement.'],5],
 [['Cool down','Retour au calme'],['Slow down. Take small steps and let your arms hang loose.','Ralentissez. Faites de petits pas en relâchant les bras.'],5]]
const courses=[['Mobility','Mobilité',[0,1,5,6],30,10],['Full body','Corps entier',[0,3,2,1,4,5,6],30,15],['Low impact','Sans sauts',[0,3,4,3,6],25,15]]
let choice=1,list=[],index=0,elapsed=0,run=false,last=0,preview=0,previewOn=!matchMedia('(prefers-reduced-motion: reduce)').matches
const clock=s=>Math.floor(s/60)+':'+String(Math.ceil(s)%60).padStart(2,'0')
function setup(){
 list=[]
 const [,,ids,duration,rest]=courses[choice]
 ids.forEach((id,j)=>{if(j)list.push({id:-1,seconds:rest});list.push({id,seconds:duration})})
 index=0;elapsed=0;run=false;preview=0;translate()
}
const name=id=>id<0?T('Rest','Repos'):T(...exercises[id][0])
function translate(){
 $('slogan').textContent=T('Even robots need to train.','Même les robots doivent s’entraîner.')
 $('previous').textContent=T('Watch the mirror drill ↗','Voir l’exercice du miroir ↗')
 $('adjust').textContent=T('Watch the robot settle into tree pose on a beachfront deck in a simulated Tel Aviv sunset. The ring follows its knee as the balance marker moves to the center of the glass display.','Sur une terrasse en bois face à la mer dans une reconstitution de Tel Aviv au coucher du soleil, le robot prend la posture de l’arbre. Le cercle suit son genou tandis que le repère d’équilibre rejoint le centre de la cible sur la vitre.')
 $('mirror').setAttribute('aria-label',$('adjust').textContent)
 $('action').href='#choice';$('action').textContent=T('Choose a routine ↓','Choisir une séance ↓')
 document.documentElement.lang=T('en','fr');document.title='Robot-it · '+T('Workout','Entraînement')
 $('back').href='../../portfolio-v2'+T('-en','')+'.html#robot-it'
 $('lab').href='index.html?lang='+document.documentElement.lang
 $('lab').textContent=T('Learning lab','Apprentissage')
 $('lang').textContent=T('FR','EN')
 $('title').textContent=T('Move with your humanoid coach','Bougez avec votre coach humanoïde')
 $('note').textContent=T('Pick a short, equipment-free routine. Follow the demonstration at your own pace.','Choisissez une courte séance sans matériel. Suivez la démonstration à votre rythme.')
 $('choice').innerHTML=courses.map((v,i)=>'<button aria-pressed="'+(choice===i)+'">'+T(v[0],v[1])+'</button>').join('')
 ;[...$('choice').children].forEach((el,i)=>el.onclick=()=>{choice=i;setup()})
 $('easier').textContent=T('Smaller, slower movements','Gestes plus petits et plus lents')
 $('reset').textContent=T('Restart','Recommencer')
 $('planTitle').textContent=T('Session','Séance')+' · '+clock(list.reduce((a,b)=>a+b.seconds,0))
 $('explain').textContent=T('Rest between exercises for ','Repos entre les exercices de ')+courses[choice][4]+' s. '+T('Switching routines resets the timer.','Changer de séance remet le compteur à zéro.')
 $('safety').textContent=T('Clear the floor and use stable support if needed. Keep movements comfortable. Stop if you feel pain, dizziness or unusual shortness of breath.','Dégagez le sol. Utilisez un appui stable si nécessaire. Respectez votre amplitude confortable. Arrêtez en cas de douleur, de vertige ou d’essoufflement inhabituel.')
 $('foot').textContent=T('Original routines for adults. The counter tracks the coach, not your body. No camera, health data or individualized medical guidance.','Séances originales pour adultes. Le compteur suit le coach, pas vos mouvements. Sans caméra, données de santé ni conseil médical personnalisé.')
 update()
}
function update(){
 const step=list[index],finish=!step,rest=step?.id===-1
 $('plan').innerHTML=list.map((v,i)=>v.id<0?'':'<li class="'+(i<index?'done':i===index?'current':'')+'"><span>'+(i<index?'✓ ':'')+name(v.id)+'</span><span>'+v.seconds+' s</span></li>').join('')
 $('movement').textContent=finish?T('Session complete','Séance terminée'):name(step.id)
 $('coach').setAttribute('aria-label',$('movement').textContent)
 $('cue').textContent=finish?T('Take a moment to recover.','Prenez un moment pour récupérer.'):rest?T('Breathe comfortably. Next up · ','Respirez tranquillement. Ensuite · ')+name(list[index+1].id):T(...exercises[step.id][1])
 $('start').textContent=run?'Pause':finish?T('Again','Refaire'):elapsed||index?T('Resume','Reprendre'):T('Start','Démarrer')
 $('skip').textContent=T('Skip','Passer');$('skip').disabled=finish
 $('stageText').textContent=finish?T('DONE','FIN'):rest?T('REST','REPOS'):run?T('MOVE','EN COURS'):!elapsed&&!index?T('PREVIEW','APERÇU'):'PAUSE'
 paint()
}
function paint(){
 const step=list[index],id=step?.id??-1,easy=$('easy').checked,scale=easy?.57:1
 const period=id<0?4:exercises[id][2]*(easy?1.35:1)
 const time=(!run&&!elapsed&&!index&&previewOn)?preview:elapsed
 const t=time/period%1,s=Math.sin(Math.PI*t)**2,a=Math.max(0,Math.sin(2*Math.PI*t))**2,b=Math.max(0,-Math.sin(2*Math.PI*t))**2
 const pose=[0,1].map(side=>{
 const u=side?b:a
 let arm=10,elbow=14
 if(id===1)arm+=64*s*scale
 if(id===2)elbow+=38*s*scale
 if(id===4)elbow+=105*s*scale
 if(id===5)arm+=72*u*scale
 if(id===0||id===3)arm+=18*(1-u)*scale
 return hand(arm*radians,elbow*radians)
 })
 const lift=id===0?48:id===6?15:0
 pose.push(id===2?23*s*scale:0,id===3?-79*a*scale:0,id===3?79*b*scale:0,lift*a*scale,lift*b*scale)
 c.clearRect(0,0,1000,880)
 for(let i=0;i<1000;i+=80)line(i,750,500+2*(i-500),880,1,'#305069')
 figure(500,pose,id<0?'#ffbf74':'#70f5d2')
 $('timer').textContent=clock(Math.ceil((step?.seconds||0)-elapsed))
 $('rep').textContent=id<0?'':T('Coach cycle ','Cycle du coach ')+(1+Math.floor(time/period))
 const total=list.reduce((a,b)=>a+b.seconds,0),now=list.slice(0,index).reduce((a,b)=>a+b.seconds,0)+elapsed
 $('progress').max=total;$('progress').value=now;$('total').textContent=clock(Math.floor(now))+' / '+clock(total)
}
function advance(dt){
 elapsed+=dt
 while(list[index]&&elapsed>=list[index].seconds){elapsed-=list[index++].seconds;if(index===list.length){run=false;elapsed=0}update()}
 paint()
}
$('skip').onclick=()=>{index++;elapsed=0;if(!list[index])run=false;update()}
$('start').onclick=()=>{if(index===list.length)setup();run=!run;if(run)$('mirror').pause();last=performance.now();update()}
$('reset').onclick=setup;$('easy').onchange=paint
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+T('en','fr'));translate()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){run=false;update()}})
function tick(now){
 const dt=Math.max(0,now-last)/1000;last=now
 if(run)advance(dt)
 else if(!index&&!elapsed&&previewOn){preview+=dt;paint()}
 requestAnimationFrame(tick)
}
setup();requestAnimationFrame(tick)
