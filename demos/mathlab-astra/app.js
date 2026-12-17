const $=id=>document.getElementById(id),colors=['#64efcf','#b298ff','#ffba78','#75baff','#fa99cc','#cde975']
let fr=new URLSearchParams(location.search).get('lang')!=='en',chosen=0,series=[],worker,timer,token=0,scale
const T=(f,e)=>fr?f:e
const examples=[
 ['Signaux','Signals','a = 0.16\nw = 2.4\nplot exp(-a*x)*sin(w*x)\nplot exp(-a*x)*cos(w*x)\nplot exp(-a*x)\ndiff exp(-a*x)*sin(w*x)',0,12,'Deux oscillations amorties et leur enveloppe. Modifie a pour changer l’amortissement ou w pour changer la pulsation.','Two damped oscillations and their envelope. Change a for damping or w for angular frequency.'],
 ['Matrices','Matrices','A = [3, 1; 1, 2]\nb = [9; 8]\nu = lusolve(A,b)\ndet(A)\nA*u-b',0,10,'Résolution de A·u = b par factorisation LU. La dernière ligne vérifie le résidu.','Solve A·u = b with LU factorization. The last line checks the residual.'],
 ['Équations différentielles','Differential equations','r = 1.2\nK = 100\node r*y*(1-y/K) | 2\nplot K',0,9,'Croissance logistique. La courbe verte suit la solution numérique de Runge-Kutta et la ligne violette la capacité K.','Logistic growth. Green tracks the Runge–Kutta solution and purple shows capacity K.'],
 ['Robot-it','Robot-it','robot target\nrobot baseline\nrobot learned\nrobot optimized',0,8,'Flexion du genou (°) en fonction du temps (s). Données de Robot-it V4, essai MuJoCo sans poussée, cible dérivée d’OpenCap.','Knee flexion (°) over time (s). Robot-it V4 MuJoCo trial without a push, with the target derived from OpenCap.']]
function translate(){
 const l=fr?'fr':'en';document.documentElement.lang=l;$('lang').textContent=fr?'EN':'FR'
 $('back').href='../../portfolio-v2'+(fr?'':'-en')+'.html'
 const text={tag:['LABORATOIRE NUMÉRIQUE / 01','NUMERICAL LAB / 01'],subtitle:['Écris une formule, lance le calcul et explore les résultats.','Write a formula, run the calculation and explore the results.'],editor:['01 / ÉDITEUR','01 / EDITOR'],go:['▶ Exécuter','▶ Run'],consoleTitle:['02 / CONSOLE','02 / CONSOLE'],graph:['03 / RÉSULTATS','03 / RESULTS'],save:['Script ↓','Script ↓'],open:['Ouvrir','Open'],help:['Guide des commandes','Command guide'],credit:['Projet indépendant. Syntaxe math.js étendue, sans compatibilité avec les scripts MATLAB.','Independent project. Extended math.js syntax, no MATLAB script compatibility.']}
 for(const [id,p] of Object.entries(text))$(id).textContent=T(...p)
 $('code').setAttribute('aria-label',$('editor').textContent);$('canvas').setAttribute('aria-label',$('graph').textContent)
 $('presets').replaceChildren(...examples.map((e,i)=>{const b=document.createElement('button');b.textContent=T(e[0],e[1]);b.onclick=()=>load(i);return b}))
 $('docs').innerHTML='<p>'+T('Après learn, les vecteurs t (s), ref, initial, updated (angles en degrés) et rmse (erreur par répétition) restent disponibles pour la dernière articulation entraînée dans cette page. Essaie max(updated) ou norm(ref-updated)/sqrt(201).','After learn, vectors t (s), ref, initial, updated (angles in degrees) and rmse (error by repetition) remain available for the last joint trained on this page. Try max(updated) or norm(ref-updated)/sqrt(201).')+'</p>'+'<code>learn knee 0.6 8 0.12</code><p>'+T('Commande autonome · articulation (ankle, knee, hip), gain, nombre de corrections, constante de temps en secondes.','Standalone command · joint (ankle, knee, hip), gain, updates, time constant in seconds.')+'</p>'+T('<p>Une commande par ligne. Utilise le point décimal, les radians et # pour les commentaires. Chaque exécution repart de zéro. Raccourci Ctrl ou ⌘ + Entrée.</p>','<p>One command per line. Use decimal points, radians and # for comments. Each run starts fresh. Shortcut Ctrl or ⌘ + Enter.</p>')+
 '<code>a = 3<br>plot a*sin(x)<br>diff x^3 + cos(x)<br>ode -2*y | 1<br>A = [2,1;1,3]<br>inv(A)<br>lusolve(A,[1;2])<br>mean([3,5,7])<br>sqrt(-1)</code>'+
 T('<p>plot échantillonne 601 points. diff calcule une dérivée symbolique. ode résout y′ = f(x,y) avec la valeur initiale après | à x min, en 600 pas RK4 fixes. Vérifie les singularités et la convergence avant toute interprétation. Utilise x et y uniquement dans les expressions. Les scripts sont des fichiers texte. Les commandes robot utilisent le temps enregistré indépendamment des bornes.</p>','<p>plot samples 601 points. diff returns a symbolic derivative. ode solves y′ = f(x,y) with the initial value after | at x min using 600 fixed RK4 steps. Check singularities and convergence before interpreting results. Reserve x and y for expressions. Scripts are text files. Robot commands use recorded time independently of the bounds.</p>')+
 '<a href="../robot-it/v4.html?lang='+l+'">Robot-it V4 · MuJoCo ↗</a>'
}
function mark(){
 chosen=examples.findIndex(e=>e[2]===$('code').value)
 ;[...$('presets').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===chosen)))
 $('description').textContent=chosen<0?T('Script personnalisé','Custom script'):T(examples[chosen][5],examples[chosen][6])
 $('bounds').hidden=chosen===3||/^learn\s/.test($('code').value.trim())
}
function load(n){
 const e=examples[n];$('code').value=e[2];$('lo').value=e[3];$('hi').value=e[4];run()
}
function cancel(){
 motionStop();$('motion').hidden=true
 token++;clearTimeout(timer);worker?.terminate();series=[];scale=null
 for(const id of ['key','probe','empty','result','status'])$(id).textContent=''
 $('canvas').hidden=true;$('csv').disabled=$('png').disabled=true;$('result').className='';mark()
}
async function run(plan=null){
 cancel();const id=token,lo=$('lo').valueAsNumber,hi=$('hi').valueAsNumber,code=$('code').value
 const finish=({error,output,series:lines})=>{
  if(id!==token)return
  clearTimeout(timer);worker?.terminate();$('status').textContent=''
  if(error){$('result').className='bad';$('result').textContent=error;return}
  series=lines
  $('result').textContent=output.join('\n')||series.length+T(' courbe(s)',' curve(s)')
  if(!series.length){$('empty').textContent=$('result').textContent;return}
  $('key').replaceChildren(...series.map((s,k)=>{const el=document.createElement('span');el.style.color=colors[k];el.textContent='━ '+s.label;return el}))
  $('canvas').hidden=false;$('csv').disabled=$('png').disabled=false
  paint();probe(.5)
 }
 if(!plan?.filters&&!(hi>lo&&Number.isFinite(hi-lo)))return finish({error:T('Vérifie les bornes, x max doit dépasser x min.','Check bounds. x max must exceed x min.')})
 $('status').textContent=T('Calcul…','Running…')
 timer=setTimeout(()=>{finish({error:T('Temps limite atteint. Simplifie le script.','Time limit reached. Simplify the script.')});token++},8000)
 try{
  const robot=plan?.source===1?null:plan?.filters||/^\s*(robot|learn)\s/m.test(code)?(await (await fetch('../robot-it/runs.json')).json()).runs[0]:null
  if(id!==token)return
  if(plan?.filters){
   const rows=plan.source===1?Array.from({length:201}):robot[0].frames
   const cmd=['learn',['ankle','knee','hip'][plan.joint],plan.gain,plan.count,plan.tau].join(' ')
   const t=learn(cmd,[{frames:transformTargets(rows,plan)}])
   finish(showMotion(t));renderPose()
   $('description').textContent=$('selectJoint').selectedOptions[0].textContent+' · '+(plan.source===1?T('Sinusoïde','Sine'):'OpenCap')+' · '+plan.filters.length+T(' filtre(s)',' filter(s)')+' · x = s, y = °'
   return true
  }
  if(/^learn\s/.test(code.trim())){
   $('originLink').href='../robot-it/v4.html?lang='+(fr?'fr':'en')
   finish(showMotion(learn(code,robot)));renderPose();return
  }
  worker=new Worker('engine.js?v=ilc');worker.onmessage=e=>finish(e.data);worker.onerror=e=>finish({error:e.message||T('Moteur indisponible','Engine unavailable')})
  worker.postMessage({code,lo,hi,fr,robot,motion:trial?{t:trial.times,ref:trial.target.map(p=>p[trial.joint]),initial:trial.first.map(p=>p[trial.joint]),updated:trial.last.map(p=>p[trial.joint]),rmse:trial.history.map(p=>p[trial.joint])}:null})
 }catch(e){finish({error:e.message});return false}
}
const short=n=>Number(n.toPrecision(4)).toString()
function paint(cursor){
 if(!series.length)return
 const el=$('canvas'),c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight
 el.width=w*2;el.height=h*2;c.scale(2,2);c.fillStyle='#0a152b';c.fillRect(0,0,w,h)
 const pts=series.flatMap(s=>s.points),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]).filter(Number.isFinite)
 let l=Math.min(...xs),r=Math.max(...xs),m=Math.min(...ys),M=Math.max(...ys)
 const gap=(M-m)*.08||1;m-=gap;M+=gap
 const X=x=>62+(w-85)*(x-l)/(r-l),Y=y=>h-32-(h-52)*(y-m)/(M-m)
 scale={w,l,r};c.font='11px monospace'
 function line(x,y,u,v,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=1;c.stroke()}
 for(let i=0;i<=4;i++){
  const y=m+(M-m)*i/4,x=l+(r-l)*i/4
  line(62,Y(y),w-23,Y(y),'#283858');line(X(x),20,X(x),h-32,'#283858')
  c.fillStyle='#a5b6d2';c.textAlign='right';c.fillText(short(y),56,Y(y)+4,54);c.textAlign='center';c.fillText(short(x),X(x),h-12,44)
 }
 if(m<0&&M>0)line(62,Y(0),w-23,Y(0),'#596688')
 series.forEach((s,k)=>{
  c.beginPath();let pen=false
  for(const [x,y] of s.points){
   if(y===null){pen=false;continue}
   if(pen)c.lineTo(X(x),Y(y));else c.moveTo(X(x),Y(y));pen=true
  }
  c.strokeStyle=colors[k];c.lineWidth=2.2;c.stroke()
 })
 if(cursor!==undefined)line(X(cursor),20,X(cursor),h-32,'#ddeaff99')
}
function probe(f){
 if(!scale)return
 const x=scale.l+(scale.r-scale.l)*Math.min(1,Math.max(0,f))
 paint(x)
 $('probe').textContent='x ≈ '+short(x)+'   '+series.map((s,i)=>{const p=s.points.reduce((a,b)=>Math.abs(a[0]-x)<Math.abs(b[0]-x)?a:b);return '  y'+(i+1)+' = '+(p[1]===null||x<s.points[0][0]||x>s.points.at(-1)[0]?'—':short(p[1]))}).join('  ·  ')
}
$('canvas').onpointermove=e=>{if(scale)probe((e.offsetX-62)/(scale.w-85))}
window.onresize=()=>paint()
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Bionic Physio Lab.'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('csv').onclick=()=>{
 const rows=[series.map((s,k)=>'x'+(k+1)+',y'+(k+1)).join(',')]
 for(let n=0;n<Math.max(...series.map(s=>s.points.length));n++)rows.push(series.map(s=>(s.points[n]||['','']).join(',')).join(','))
 download('csv',new Blob([rows.join('\r\n')],{type:'text/csv'}))
}
$('png').onclick=()=>{$('canvas').toBlob(b=>download('png',b))}
$('save').onclick=()=>download('txt',new Blob(['# Bionic Physio Lab '+$('lo').value+' '+$('hi').value+'\n'+$('code').value],{type:'text/plain'}))
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 if(f.size>20000)return alert(T('Fichier trop volumineux','File too large'))
 const txt=await f.text(),m=txt.match(/^# (?:Bionic Physio Lab|Bionicphysiolab|modelLab|astra) (\S+) (\S+)\r?\n/)
 if(txt.length-(m?.[0].length||0)>4000)return alert('4 000 max.')
 if(m){$('lo').value=m[1];$('hi').value=m[2]}
 $('code').value=txt.slice(m?.[0].length||0);cancel()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+(fr?'fr':'en'));translate();run()}
$('go').onclick=run
for(const id of ['code','lo','hi'])$(id).oninput=cancel
$('code').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}}

