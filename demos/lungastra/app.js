const $=id=>document.getElementById(id)
let en=new URLSearchParams(location.search).get('lang')==='en'
const t=(f,e)=>en?e:f,fmt=(x,n=2)=>x.toFixed(n).replace('.',t(',','.'))
const words={
lab:['NOVORALIXα / MÉCANIQUE RESPIRATOIRE','NOVORALIXα / RESPIRATORY MECHANICS'],
title:['Pourquoi le souffle change-t-il ?','What changes a breath?'],
intro:['À effort inspiratoire identique, comparez le passage de l’air dans des bronches rétrécies et le remplissage de poumons plus rigides. Les courbes suivent un cycle respiratoire simulé.','With the same inspiratory drive, compare narrowed airways and stiffer lungs. Follow a simulated breath through the volume and airflow curves.'],
jump:['Expérience inverse · Retrouver les paramètres ↓','Inverse experiment · Recover the parameters ↓'],
vt:['Volume courant','Tidal volume'],minute:['Ventilation minute','Minute ventilation'],tau:['Temps τ','Time τ'],vol:['Volume au-dessus du repos','Volume above resting level'],flow:['Débit d’air','Airflow'],cursor:['Instant du cycle','Time in cycle'],
legend:['Vert continu · votre scénario. Orange pointillé · référence à fréquence identique. Un débit positif indique une entrée d’air. Le curseur fige les courbes.','Solid mint · your scenario. Dashed orange · reference at the same rate. Positive flow means air enters the lungs. Drag the slider to pause.'],
controls:['01 / SIMULATION DIRECTE','01 / FORWARD MODEL'],change:['Modifier le souffle','Adjust breathing'],reset:['Réinitialiser','Reset'],
loop:['Boucle débit-volume','Flow–volume loop'],loopInfo:['Volume en abscisse et débit en ordonnée. La partie supérieure représente l’inspiration. Il s’agit de respiration calme simulée, sans manœuvre de spirométrie forcée.','Volume runs horizontally and flow vertically. The upper half represents inhalation. This simulates quiet breathing without a forced spirometry maneuver.'],
save:['Exporter le cycle · CSV','Export cycle · CSV'],inv:['02 / PROBLÈME INVERSE','02 / INVERSE PROBLEM'],unknown:['Deux poumons, une même courbe ?','Different lungs, identical curves?'],
why:['Le premier cas caché est indépendant. Commencez par la forme seule, puis ajoutez le volume en litres. Observez combien de couples résistance–compliance donnent le même ajustement.','The first hidden case is independent. Start with shape alone, then add volume in liters. See how many resistance and compliance pairs fit equally well.'],
new:['Nouveau cas caché','New hidden case'],use:['Reprendre mes réglages','Use my settings'],available:['Signal disponible','Available signal'],relative:['Forme seule · volume normalisé','Shape only · normalized volume'],absolute:['Volume en litres','Volume in liters'],noise:['Bruit maximal','Noise amplitude'],compare:['Orange · observation synthétique. Vert · reconstruction. Les courbes peuvent se superposer.','Orange · synthetic observation. Mint · reconstruction. The curves may overlap.'],
result:['03 / INTERPRÉTATION','03 / INTERPRETATION'],best:['Une solution de la grille','One grid solution'],limit:['Les ex æquo indiquent des solutions de même erreur numérique. Une solution unique sur cette grille ne garantit pas une mesure fiable.','Ties indicate equal numerical errors. A unique result on this grid does not establish reliability.'],
method:['Équations et méthode de reconstruction','Equations and reconstruction method'],
theory:['Un compartiment élastique reçoit une pression motrice synthétique de 0 à 10 cmH₂O sur les premiers 40 % du cycle. Elle revient à zéro pour la relaxation passive. La résistance R freine le débit Q. La compliance C décrit le volume gagné par unité de pression. Pendant la relaxation, environ 63 % du volume au-dessus du repos s’évacue en une constante de temps τ.','One elastic compartment receives a synthetic driving pressure peaking at 10 cmH₂O over the first 40% of the cycle. Pressure then drops to zero for passive relaxation. Resistance R opposes flow Q. Compliance C describes volume gained per unit pressure. During relaxation about 63% of the excess volume leaves in one time constant τ.'],
inverseInfo:['Le modèle teste 588 couples avec la fréquence et la pression connues. Il minimise la racine de l’erreur quadratique moyenne (RMSE) sur 300 points. La forme normalisée dépend de R × C. Conserver l’amplitude aide à séparer les deux paramètres. Le générateur et la reconstruction utilisent la même équation.','The model tests 588 pairs at known rate and pressure. It minimizes root mean square error (RMSE) over 300 samples. Normalized shape depends on R × C. Keeping amplitude helps distinguish the parameters. Generation and reconstruction use the same equation.'],
read:['Méthode et code sur GitHub','Method and code on GitHub'],disclaimer:['Simulation pédagogique sans données de patients. Les illustrations ne représentent pas une anatomie individuelle. Aucun diagnostic, calcul d’oxygénation ou réglage thérapeutique.','Educational simulation without patient data. Illustrations are schematic. No diagnosis, oxygenation estimate or treatment settings.']}
const settings=[
 ['R',3,30,1,['Résistance R','Resistance R'],['cmH₂O·s/L · Augmenter R ralentit le passage de l’air.','cmH₂O·s/L · Higher R slows airflow.']],
 ['C',20,120,5,['Compliance C','Compliance C'],['mL/cmH₂O · Une valeur basse indique un poumon plus rigide.','mL/cmH₂O · Lower values mean stiffer lungs.']],
 ['B',8,30,1,['Fréquence','Rate'],['Cycles par minute · Respirer plus vite réduit le temps disponible pour expirer.','Breaths per minute · Faster breathing leaves less time to exhale.']]]
const cases=[[6,80,14],[22,80,14],[6,35,14],[22,35,22]],titles=[['Référence','Reference'],['Bronches rétrécies','Narrowed airways'],['Poumons rigides','Stiff lungs'],['Effet combiné','Combined effects']]
let params=cases[1].slice(),hidden=[12,60,14],seed=7,reveal=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,phase=0,sim,base,fit,last=0
const mint='#76e5d0',rose='#ffa69a'
function chart(id,series,low,high,xMax,marker){
 const el=$(id),w=el.clientWidth,h=el.clientHeight
 if(!w)return
 if(el.width!==2*w||el.height!==2*h){el.width=2*w;el.height=2*h}
 const c=el.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h)
 const x=v=>43+(w-53)*v/xMax,y=v=>10+(h-32)*(high-v)/(high-low)
 c.font='11px system-ui'
 for(const z of [low,0,high]){
 c.fillStyle='#c1cde0';c.fillText(fmt(z),0,y(z)+4);c.fillStyle=z?'#ffffff26':'#ffffff65';c.fillRect(42,y(z),w-50,1)
 }
 c.fillStyle='#c1cde0';c.fillText('0',42,h-3);c.textAlign='right';c.fillText(fmt(xMax)+(id==='loop'?' L':' s'),w-6,h-3)
 for(const [a,b,color] of series){
 c.strokeStyle=color;c.lineWidth=color===mint?2.4:1.6;c.setLineDash(color===mint?[]:[5,4]);c.beginPath()
 a.forEach((v,i)=>c.lineTo(x(b?b[i]:xMax*i/N),y(v)));c.stroke()
 if(marker!=null&&color===mint){
 const xx=x(b?b[marker]:xMax*marker/N);c.fillStyle='#ffffff65';if(!b)c.fillRect(xx,5,1,h-24)
 c.fillStyle='white';c.beginPath();c.arc(xx,y(a[marker]),3.6,0,7);c.fill()
 }
 }
}
function draw(){
 const i=Math.floor(phase),q=sim.flow[i],v=sim.volume[i],b=params[2],peak=Math.max(...sim.volume,...base.volume)*1.06,lim=Math.max(...sim.flow,...base.flow,...sim.flow.map(Math.abs),...base.flow.map(Math.abs))*1.07
 $('phase').textContent=q>=0?t('INSPIRATION','INHALE'):t('EXPIRATION','EXHALE')
 $('lungs').style.transform='scale('+(0.76+.24*v/peak)+')'
 $('time').value=i;$('sec').textContent=fmt(i*60/b/N)+' s';$('v').textContent=fmt(v,3)+' L';$('q').textContent=fmt(q)+' L/s'
 chart('volume',[[base.volume,null,rose],[sim.volume,null,mint]],0,peak,60/b,i)
 chart('flow',[[base.flow,null,rose],[sim.flow,null,mint]],-lim,lim,60/b,i)
 chart('loop',[[base.flow,base.volume,rose],[sim.flow,sim.volume,mint]],-lim,lim,peak,i)
 const el=$('air'),c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight
 if(el.width!==2*w||el.height!==2*h){el.width=w*2;el.height=h*2}
 c.setTransform(2,0,0,2,w,h*.16);c.clearRect(-w/2,-h,w,h*2)
 c.fillStyle=q>=0?mint:rose
 const scale=Math.min(w/480,h/340)*(.76+.24*v/peak)
 for(let j=0;j<7;j++){
 const u=((v*2+j/7)%1)
 for(const sign of [-1,1]){
 const xx=sign*Math.max(0,u-.5)*190*scale
 c.beginPath();c.arc(xx,(15+u*186)*scale,2.4,0,7);c.fill()
 }
 }
}
function update(){
 const [r,c,b]=params;sim=cycle(r,c/1000,b);base=cycle(6,.08,b)
 settings.forEach(([id],j)=>{$(id).value=params[j];$('out'+id).textContent=params[j]})
 ;[...$('cases').children].forEach((el,j)=>el.setAttribute('aria-pressed',cases[j].every((v,k)=>v===params[k])))
 $('vt').textContent=Math.round(1000*sim.vt);$('minute').textContent=fmt(sim.vt*b,1);$('tau').textContent=fmt(sim.tau)
 $('reading').textContent=t('Volume courant par rapport à la référence à cette fréquence','Tidal volume relative to reference at this rate')+' · '+fmt(100*sim.vt/base.vt,1)+' %. '+t('Après la phase passive, il reste ','After passive expiration, ')+Math.round(1000*sim.volume[0])+t(' mL au-dessus du volume de repos.',' mL remain above resting volume.')
 $('play').textContent=playing?'Pause':t('Lire','Play');draw()
}
function solve(){
 const [r,c,b]=hidden,noise=+$('noise').value,shape=$('mode').selectedIndex===0
 let z=seed
 const y=cycle(r,c/1000,b).volume.map(v=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return v+noise/1000*(2*z/4294967296-1)})
 fit=recover(y,b,shape)
 $('rr').textContent=fit.r;$('cc').textContent=fit.c;$('error').textContent=fmt(fit.loss,4);$('noiseVal').textContent=noise+' mL'
 $('units').textContent='R · cmH₂O·s/L   C · mL/cmH₂O   RMSE · '+(shape?t('sans unité','unitless'):'L')
 $('finding').textContent=t('Solutions à égalité','Tied solutions')+' · '+fit.matches+' / 588. '+(shape?t('Passez au volume en litres pour exploiter l’amplitude.','Switch to liters to use amplitude.'):t('Le volume est comparé en valeur absolue.','The fit uses absolute volume.'))
 $('show').textContent=reveal?t('Masquer','Hide'):t('Révéler les paramètres','Reveal parameters')
 $('answer').textContent=reveal?'R = '+r+' · C = '+c+' · '+b+' / min':''
 chart('prediction',[[fit.obs,null,rose],[fit.pred,null,mint]],Math.min(0,...fit.obs),Math.max(...fit.obs,...fit.pred)*1.06,60/b)
}
function translate(){
 document.documentElement.lang=en?'en':'fr'
 document.title='Lungastra · '+t(...words.title)
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(...words[e.dataset.t]))
 $('lang').textContent=en?'FR':'EN';$('back').href='../../portfolio-v2'+(en?'-en':'')+'.html#lungastra'
 $('heart').href='../cardiastre-v2/index.html?lang='+document.documentElement.lang
 $('lungs').alt=t('Poumons et arbre bronchique','Lungs and bronchial tree')
 $('cases').innerHTML=titles.map(a=>'<button>'+t(...a)+'</button>').join('')
 ;[...$('cases').children].forEach((el,j)=>el.onclick=()=>{params=cases[j].slice();update()})
 $('sliders').innerHTML=settings.map(([id,min,max,step,label,note])=>'<label><output id="out'+id+'"></output>'+t(...label)+'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'"></label><p>'+t(...note)+'</p>').join('')
 settings.forEach(([id],j)=>$(id).oninput=()=>{params[j]=+$(id).value;update()})
 update();solve()
}
$('time').oninput=()=>{playing=false;phase=+$('time').value;update()}
$('play').onclick=()=>{playing=!playing;update()}
$('reset').onclick=()=>{params=cases[0].slice();phase=0;update()}
$('lang').onclick=()=>{en=!en;history.replaceState(null,'','?lang='+(en?'en':'fr')+location.hash);translate()}
$('mode').onchange=solve;$('noise').oninput=solve
$('show').onclick=()=>{reveal=!reveal;solve()}
$('hiddenCase').onclick=()=>{hidden=settings.map(([,min,max,step])=>min+step*Math.floor(Math.random()*(1+(max-min)/step)));seed++;reveal=false;solve()}
$('use').onclick=()=>{hidden=params.slice();reveal=false;solve()}
$('save').onclick=()=>{
 const rows=['seconds,pressure_cmH2O,volume_L,flow_L_s,reference_volume_L,reference_flow_L_s,R,C_ml,bpm',...drive.map((p,i)=>[60*i/N/params[2],p,sim.volume[i],sim.flow[i],base.volume[i],base.flow[i],...params].join(','))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='lungastra.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
translate();window.onresize=()=>{draw();solve()}
function tick(now){if(playing&&last){phase=(phase+Math.min(100,now-last)*params[2]*N/60000)%N;draw()}last=now;requestAnimationFrame(tick)}
requestAnimationFrame(tick)
