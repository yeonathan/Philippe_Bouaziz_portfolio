const $=id=>document.getElementById(id)
let fr=new URLSearchParams(location.search).get('lang')==='fr'
const t=(a,b)=>fr?b:a
const labels={
prev:['V2 simulator','Simulateur V2'],
title:['Can flow reveal a hidden narrowing?','Le débit révèle-t-il une sténose cachée ?'],
intro:['Two unknowns shape this synthetic heartbeat. Try reconstructing both with fewer measurements, then reveal the original artery.','Deux paramètres cachés façonnent ce battement synthétique. Essayez de les retrouver avec moins de mesures, puis révélez les valeurs initiales.'],
signal:['01 / Virtual twin','01 / Jumeau virtuel'],obs:['Synthetic flow','Débit synthétique'],fit:['Reconstructed flow','Débit reconstruit'],phase:['Beat phase','Phase du cycle'],
scale:['Both traces use the same relative flow scale. Drag to pause. Only selected samples enter the fit.','Les deux tracés partagent la même échelle de débit relatif. Déplacez le curseur pour figer le cycle. Seuls les points sélectionnés servent au calcul.'],
give:['Measurements available to the model','Mesures fournies au modèle'],one:['One flow sample','Un seul point de débit'],flow:['Flow · 120 samples','Débit · 120 points'],both:['Flow + outlet pressure · 120 pairs','Débit + pression de sortie · 120 paires'],
noise:['Noise standard deviation','Écart-type du bruit'],next:['New hidden case','Nouveau cas caché'],reset:['Reset','Réinitialiser'],result:['02 / Inverse PINN','02 / PINN inverse'],
estimate:['Estimated artery parameters','Paramètres artériels estimés'],sten:['Diameter loss','Sténose'],res:['Resistance R','Résistance R'],ambiguity:['Which pairs fit?','Quelles solutions ?'],
axes:['Horizontal · diameter loss. Vertical · resistance. Mint cells fit nearly as well as the white ring.','Axe horizontal · sténose. Axe vertical · résistance. Les cases vertes donnent un résultat proche du meilleur ajustement, cerclé de blanc.'],
tip:['Switch to one sample. A precise fit at one instant can hide large errors across the beat.','Essayez un seul point. Un ajustement précis à un instant peut masquer de fortes erreurs sur le cycle.'],
method:['Equations, test protocol and limits','Équations, protocole et limites'],
physics:['Known inlet pressure drives Q through P = (R + F)Q + GQ². For each narrowing, a 48-unit spatial PINN fits F and G from the loss equations. We search 8,686 pairs for the smallest sum of squared measurement errors.','La pression d’entrée connue impose P = (R + F)Q + GQ². Pour chaque sténose, un PINN spatial à 48 neurones ajuste F et G à partir des équations de perte. On minimise la somme des carrés des erreurs sur 8 686 couples.'],
stats:['The simulator generates 240 points by numerical integration and bisection. The fit uses even indices or only the first. Odd indices test flow reconstruction. Near fits have excess squared error ≤ max(10⁻⁸, 5.99σ²). This sensitivity region is not a calibrated confidence interval.','Le simulateur génère 240 points par intégration numérique et dichotomie. Les indices pairs ou le premier seul servent à l’ajustement. Les indices impairs testent le débit. Les solutions proches ont un excès d’erreur quadratique cumulée ≤ max(10⁻⁸, 5,99σ²). Cette zone de sensibilité ne constitue pas un intervalle de confiance calibré.'],
tests:['On 120 synthetic paired trials at σ = 0.02, mean absolute errors were 0.33 percentage points of narrowing and 0.0068 resistance units. Both solvers share the same assumptions.','Sur 120 essais synthétiques avec deux signaux et σ = 0,02, les erreurs absolues moyennes sont de 0,33 point de sténose et 0,0068 unité de résistance. Les deux solveurs partagent les mêmes hypothèses.'],
read:['Read the protocol on GitHub','Lire le protocole sur GitHub'],
warning:['Educational simulation · Relative units · No patient data or clinical validation. These estimates cannot guide medical care.','Simulation pédagogique · Unités relatives · Aucune donnée patient ni validation clinique. Ces estimations ne permettent pas de guider des soins.']}
let s=65,r=.85,seed=65,reveal=false,data,out,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,frame=120,last=0
const fmt=(x,n=2)=>x.toFixed(n).replace('.',t('.',','))
function canvas(id){
 const el=$(id),w=el.clientWidth,h=el.clientHeight
 if(el.width!==2*w||el.height!==2*h){el.width=2*w;el.height=2*h}
 const c=el.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h);return [c,w,h]
}
function traces(){
 const k=Math.floor(frame),q=data.map(v=>v.q),max=Math.max(...q,...out.curve),min=Math.min(0,...q)
 for(const [id,a,color] of [['observed',q,'#ff998b'],['fitted',out.curve,'#78ebcb']]){
 const [c,w,h]=canvas(id),x=i=>36+i*(w-42)/239,y=v=>h-10-(v-min)/(max-min)*(h-20)
 for(let i=0;i<5;i++){
 const v=min+i*(max-min)/4;c.fillStyle='#bccada';c.fillText(fmt(v),0,y(v)+3);c.fillStyle='#ffffff15';c.fillRect(35,y(v),w-35,1)
 }
 c.strokeStyle=color;c.lineWidth=2;c.beginPath();a.forEach((v,i)=>c.lineTo(x(i),y(v)));c.stroke()
 c.fillStyle='white';c.fillRect(x(k),0,1,h);c.beginPath();c.arc(x(k),y(a[k]),4,0,7);c.fill()
 }
 $('phase').value=k;$('time').textContent=fmt(k/2.4,1)+' %';$('obsVal').textContent=fmt(q[k],3);$('fitVal').textContent=fmt(out.curve[k],3)
 $('heart').style.transform='scale('+(1-.08*Math.sin(Math.PI*Math.min(1,k/90))**2)+')'
}
function heat(){
 const [c,w,h]=canvas('map'),dx=(w-50)/86,dy=(h-36)/101,x=s=>35+s*dx,y=r=>10+(130-Math.round(100*r))*dy
 c.fillStyle='#203052';c.fillRect(35,10,86*dx,101*dy)
 c.fillStyle='#78ebcb';for(const p of out.near)c.fillRect(x(p.s),y(p.r),dx+.3,dy+.3)
 c.fillStyle='#c9d6e8';c.font='11px system-ui'
 for(const z of [.3,.8,1.3])c.fillText(fmt(z,1),6,y(z)+4)
 for(const z of [0,20,40,60,85])c.fillText(z+'%',x(z)-9,h-7)
 const a=x(out.best.s)+dx/2,b=y(out.best.r)+dy/2
 c.beginPath();c.arc(a,b,6,0,7);c.strokeStyle='#111827';c.lineWidth=4;c.stroke();c.strokeStyle='white';c.lineWidth=2;c.stroke()
}
function answer(){
 $('show').textContent=reveal?t('Hide values','Masquer les valeurs'):t('Reveal original values','Révéler les valeurs initiales')
 $('answer').hidden=!reveal
 $('answer').textContent=reveal?s+' % · R = '+fmt(r)+' · '+t('Absolute errors','Erreurs absolues')+' '+Math.abs(s-out.best.s)+' pts / '+fmt(Math.abs(r-out.best.r)):''
}
function solve(){
 const noise=+$('noise').value/100
 data=observe(s,r,noise,seed);out=invert(data,$('sensor').selectedIndex,noise)
 $('sigma').textContent='σ = '+fmt(noise)
 $('s').textContent=out.best.s+' %';$('r').textContent=fmt(out.best.r)
 $('count').textContent=t('Near fits','Solutions proches')+' · '+out.near.length+' / 8 686'
 $('rmse').textContent=t('Held-out flow RMSE','RMSE du débit sur les points réservés')+' · '+fmt(out.test,5)
 answer();traces();heat()
}
function playLabel(){$('play').textContent=playing?'Ⅱ Pause':t('▶ Play','▶ Lire')}
function translate(){
 document.documentElement.lang=t('en','fr')
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(...labels[e.dataset.i]))
 $('lang').textContent=t('FR','EN')
 $('back').href='../../portfolio-v2'+t('-en','')+'.html#cardiastre'
 $('prev').href='../cardiastre-v2/index.html?lang='+t('en','fr')
 for(const [id,key] of [['map','axes'],['observed','obs'],['fitted','fit']])$(id).setAttribute('aria-label',t(...labels[key]))
 playLabel();solve()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+t('en','fr'));translate()}
$('play').onclick=()=>{playing=!playing;playLabel()}
$('phase').oninput=()=>{playing=false;frame=+$('phase').value;playLabel();traces()}
$('next').onclick=()=>{s=10+Math.floor(Math.random()*71);r=(35+Math.floor(Math.random()*91))/100;seed++;reveal=false;solve()}
$('reset').onclick=()=>{s=65;r=.85;seed=65;reveal=false;$('noise').value=2;$('sensor').selectedIndex=2;frame=120;solve()}
$('show').onclick=()=>{reveal=!reveal;answer()}
$('noise').oninput=solve;$('sensor').onchange=solve
$('csv').onclick=()=>{
 const rows=['phase,inlet,flow_observed,outlet_observed,flow_fit,outlet_fit,role,estimated_stenosis_pct,estimated_R,sigma,seed']
 const mode=$('sensor').selectedIndex
 data.forEach((v,i)=>rows.push([i/240,v.p,v.q,v.d,out.curve[i],out.best.r*out.curve[i],i%2?'test':mode===0&&i?'unused':mode===2?'flow_pressure':'flow',out.best.s,out.best.r,+$('noise').value/100,seed].join(',')))
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='cardiastre-v65.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
translate();window.onresize=()=>{heat();traces()}
function tick(now){if(playing&&last){frame=(frame+Math.min(100,now-last)*76*240/60000)%240;traces()}last=now;requestAnimationFrame(tick)}
requestAnimationFrame(tick)
