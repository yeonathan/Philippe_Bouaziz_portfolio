const muscleNotes=[
['Calf and foot muscles make small adjustments to keep the body upright.','Les muscles des pieds et des mollets stabilisent la posture debout.'],
['The left gluteus medius helps keep the pelvis level over the supporting leg.','Le moyen fessier gauche stabilise le bassin sur la jambe d’appui.'],
['The deltoids lift the arms while the serratus anterior helps rotate the shoulder blades upward.','Les deltoïdes lèvent les bras et le dentelé antérieur aide les omoplates à tourner vers le haut.'],
['The quadriceps resist knee flexion while the gluteal muscles support the hips.','Les quadriceps freinent la flexion des genoux et les fessiers stabilisent les hanches.'],
['The right quadriceps supports the bent knee. The left hip flexors lengthen.','Le quadriceps droit soutient le genou fléchi. Les fléchisseurs de la hanche gauche s’allongent.'],
['The right quadriceps helps hold the bent leg while both deltoids keep the arms extended.','Le quadriceps droit maintient la jambe fléchie et les deltoïdes soutiennent les bras.'],
['The right gluteus maximus lifts the rear leg while the left hip abductors stabilize the pelvis.','Le grand fessier droit soulève la jambe arrière et les abducteurs gauches stabilisent le bassin.'],
['Deltoids hold the arms wide. Hip abductors help stabilize the wide stance.','Les deltoïdes soutiennent les bras écartés. Les abducteurs stabilisent les hanches.'],
['The quadriceps support both bent knees. Hip external rotators help maintain the open stance.','Les quadriceps soutiennent les genoux fléchis. Les rotateurs externes des hanches maintiennent l’ouverture.'],
['The hamstrings lengthen as the hips flex with nearly straight knees.','Les ischio-jambiers s’allongent lorsque les hanches fléchissent avec les genoux presque tendus.'],
['Spinal extensors help keep the back long while the hamstrings lengthen.','Les extenseurs du dos stabilisent la colonne pendant que les ischio-jambiers s’allongent.'],
['The serratus anterior supports the shoulder blades while the calves and hamstrings lengthen.','Le dentelé antérieur stabilise les omoplates. Les mollets et les ischio-jambiers s’allongent.'],
['Abdominal muscles resist sagging through the trunk. Triceps help keep the elbows extended.','Les abdominaux stabilisent le tronc. Les triceps maintiennent les coudes en extension.'],
['Shoulder stabilizers support the upper body while the abdominal muscles help steady the spine.','Les stabilisateurs des épaules soutiennent le haut du corps. Les abdominaux stabilisent la colonne.'],
['Spinal extensors support the upright trunk. Quadriceps maintain knee extension.','Les extenseurs du dos redressent le tronc. Les quadriceps maintiennent les genoux tendus.'],
['Hip flexors lift the legs while the abdominal muscles stabilize the trunk.','Les fléchisseurs des hanches soulèvent les jambes et les abdominaux stabilisent le tronc.']]
function flexion(P,side,arm){
 const [a,b,c]=(arm?['shoulder','elbow','wrist']:['hip','knee','ankle']).map(k=>P[side+'_'+k])
 const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-b[k])
 const cos=u.reduce((s,x,k)=>s+x*v[k],0)/(Math.hypot(...u)*Math.hypot(...v))
 return Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI
}
const joints=[['left',true],['right',true],['left',false],['right',false]]
function physiology(A,B,f){
 const names=T(['Left elbow','Right elbow','Left knee','Right knee'],['Coude gauche','Coude droit','Genou gauche','Genou droit'])
 $('phLink').textContent=T('Physiology ↓','Physiologie ↓')
 $('phTitle').textContent=T('Human physiology','Physiologie humaine')+' · '+T(...poses[i].name)
 $('muscle').textContent=T(...muscleNotes[i])
 $('breath').textContent=T('Breathing example','Exemple de respiration')+' · '+(f<48?T('Inhale','Inspirer'):T('Exhale','Expirer'))
 $('breathBar').value=f<48?f/48:(120-f)/72
 $('phCaveat').textContent=T('Illustrative 2 s inhale and 3 s exhale. Muscle roles describe the target posture. No breathing or muscle activity was measured.','Exemple de cycle avec 2 s d’inspiration et 3 s d’expiration. Les rôles musculaires décrivent la posture cible. Aucune mesure respiratoire ou musculaire.')
 $('angleHead').textContent=T('Segment bend · 0° is straight','Angle entre segments · 0° en extension')
 $('phRows').innerHTML='<tr><th>'+T('Joint','Articulation')+'</th><th>'+T('Target','Cible')+'</th><th>Robot</th></tr>'+joints.map(([s,a],k)=>'<tr><td>'+names[k]+'</td>'+[A,B].map(P=>'<td>'+Math.round(flexion(P,s,a))+'°</td>').join('')+'</tr>').join('')
 $('angleCSV').textContent=T('Joint angles · CSV','Angles articulaires · CSV')
}
document.getElementById('angleCSV').onclick=()=>{
 const rows=['pose,frame,time_s,segment,offset_deg,joint,target_bend_deg,robot_bend_deg,illustrative_breath']
 const j=+$('joint').value,d=+$('angle').value
 for(const f of frames){
  const A=sample(i,f),B=sample(i,f,d,j)
  for(const [s,a] of joints)rows.push([poses[i].name[0],f,(f/24).toFixed(5),axes[j],d,s+(a?'_elbow':'_knee'),flexion(A,s,a).toFixed(3),flexion(B,s,a).toFixed(3),f<48?'inhale':'exhale'].join(','))
 }
 save('yoga-angles-'+(i+1)+'.csv',rows.join('\r\n'),'text/csv')
}
