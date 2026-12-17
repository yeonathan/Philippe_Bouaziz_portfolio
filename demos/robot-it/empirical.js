const bones=[[0,1],[0,2],[1,2],[1,3],[2,4],[3,5],[4,6],[1,7],[2,8],[7,8],[7,9],[8,10],[9,11],[10,12]]
let movie=0
function experiment(){
 const k=+$('record').value,o=observed[k],err=+$('deviation').value*Math.PI/180
 const c=$('photo').getContext('2d')
 // Orient the training example for display using landmarks, retaining all distances.
 const P=o.xy.map(([x,y])=>[x,y])
 const midpoint=(a,b)=>P[a].map((v,n)=>(v+P[b][n])/2)
 const axis=k===1||k===2?midpoint(5,6).map((v,n)=>v-midpoint(11,12)[n]):midpoint(1,2)
 let rotation=(k===1||k===2?0:-Math.PI/2)-Math.atan2(axis[1],axis[0])
 const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
 if((k===1||k===2)&&rot(midpoint(11,12),rotation)[1]<0)rotation+=Math.PI
 if(k===1)rotation=0
 const A=P.map(p=>rot(p,rotation)),B=A.map(p=>p.slice())
 for(const n of [4,6])B[n]=rot(A[n].map((x,j)=>x-A[2][j]),err).map((x,j)=>x+A[2][j])
 const center=[0,1].map(n=>(Math.min(...A.map(p=>p[n]))+Math.max(...A.map(p=>p[n])))/2)
 const draw=(pts,color,size)=>{
  const q=pts.map(([x,y])=>[310+(x-center[0])*220,285+(y-center[1])*220])
  for(const [a,b] of bones){
   c.beginPath();c.moveTo(...q[a]);c.lineTo(...q[b]);c.lineWidth=size;c.strokeStyle=color;c.lineCap='round';c.stroke()
  }
  for(const p of q){c.beginPath();c.arc(...p,size*.72,0,Math.PI*2);c.fillStyle=color;c.fill()}
 }
 c.clearRect(0,0,620,570);draw(A,'#73edd5',19);draw(B,'#ffb564',8)
 $('degs').textContent=$('deviation').value+'°'
 $('observedError').textContent=T('Right wrist gap','Écart du poignet droit')+' · '+(100*Math.hypot(...B[6].map((x,n)=>x-A[6][n]))).toFixed(1)+T('% of reference radius',' % du rayon de référence')
 const n=o.counts.reduce((a,b)=>a+b,0)
 $('recall').textContent=o.counts[k]+' / '+n+T(' recognized',' reconnus')+' · '+(100*o.counts[k]/n).toFixed(1)+' %'
 $('trainN').textContent=T('Training examples','Exemples d’entraînement')+' · '+o.n+'   /   '+T('CSV row excluding header','Ligne CSV hors en-tête')+' '+o.row
 $('mistakes').textContent=o.counts[k]===n?T('No missed examples in this test class.','Aucun exemple manqué dans cette classe de test.'):T('Confused with Chair (16), Cobra (12) and Dog (12).','Confusions avec la chaise (16), le cobra (12) et le chien (12).')
}
function observedLanguage(){
 const k=$('record').selectedIndex
 const labels={observedTitle:['From human images to a robot target','Des images humaines au geste du robot'],sourceLabel:['Training example','Exemple d’entraînement'],observedNote:['Mint shows 13 landmarks estimated by MoveNet on one training image. Orange shows a simulated arm rotation. The correction is generated, not recorded.','En vert, 13 repères estimés par MoveNet sur une image d’entraînement. En orange, la rotation simulée du bras. La correction est générée et non filmée.'],deviationLabel:['Right arm rotation','Rotation du bras droit'],alignNow:['Align the arm','Aligner le bras'],evaluate:['Recognition on the test set','Reconnaissance sur le jeu de test'],result:['455 of 495 correct · 91.9%','455 sur 495 · 91,9 %'],risk:['These results measure 2D classification on the supplied split. Independence between people is unverified. They do not measure robot control accuracy.','Ces résultats mesurent la classification 2D sur la partition fournie. L’indépendance entre personnes reste à vérifier. Ils ne mesurent pas la précision du pilotage du robot.'],method2:['Sources and reproducibility','Sources et reproductibilité'],explain2:['969 training images. Center at the hips and divide by the largest landmark distance from that center. Use all 78 pairwise distances and five nearest neighbors. Each illustrated target is the training example closest to its class mean in feature space, rotated for display. The five classes are independent of the 16 authored 3D sequences below.','969 images d’entraînement. Centrage sur les hanches puis division par la distance maximale des repères à ce centre. Le modèle utilise les 78 distances entre repères et cinq plus proches voisins. Chaque cible est l’exemple le plus proche de la moyenne de sa classe dans cet espace, réorienté pour l’affichage. Les cinq classes sont indépendantes des 16 séquences 3D créées ci-dessous.'],skip3:['16 synthetic 3D sequences ↓','16 séquences 3D synthétiques ↓'],intro:['Explore five image-based yoga targets, then compare three simulated 3D motions.','Explorez cinq postures issues d’images, puis comparez trois mouvements simulés en 3D.']}
 for(const [id,pair] of Object.entries(labels))$(id).textContent=T(...pair)
 $('record').replaceChildren(...T(['Chair','Cobra','Dog','Tree','Warrior'],['Chaise','Cobra','Chien','Arbre','Guerrier']).map((s,k)=>new Option(s,k)))
 $('record').selectedIndex=k<0?3:k
 $('photo').setAttribute('aria-label',$('observedNote').textContent)
 experiment()
}
$('record').onchange=()=>{cancelAnimationFrame(movie);$('deviation').value=35;experiment()}
$('deviation').oninput=()=>{cancelAnimationFrame(movie);experiment()}
$('alignNow').onclick=()=>{
 cancelAnimationFrame(movie)
 const from=+$('deviation').value,t=performance.now()
 function animate(now){
  const u=Math.min(1,Math.max(0,(now-t)/1300))
  $('deviation').value=Math.round(from*(1+Math.cos(u*Math.PI))/2);experiment()
  if(u<1)movie=requestAnimationFrame(animate)
 }
 movie=requestAnimationFrame(animate)
}
$('lang').addEventListener('click',observedLanguage)
observedLanguage()
