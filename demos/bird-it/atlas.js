const field=$('field'),atlas=$('atlas'),pen=atlas.getContext('2d')
let realMode=true,advance=false
const ids=Object.keys(gps),colors=['#76fadd','#ffb46f']
const selected=()=>ids.filter((n,i)=>!$('individual').selectedIndex||$('individual').selectedIndex===i+1)
function lengthKm(a,b){
 const r=PI/180
 return 12742*Math.asin(Math.sqrt(Math.sin((a[1]-b[1])*r/2)**2+cos(a[1]*r)*cos(b[1]*r)*Math.sin((a[2]-b[2])*r/2)**2))
}
function dateAt(i){return new Date(Date.UTC(2015,0,1+i))}
function map(){
 const day=+$('day').value
 $('date').textContent=dateAt(day).toLocaleDateString(T('en-GB','fr-FR'),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
 const x=lon=>400+11*(lon+4),y=lat=>45+(55-lat)*13.7
 pen.fillStyle='#061d31';pen.fillRect(0,0,800,780)
 pen.fillStyle='#174252';pen.strokeStyle='#397081';pen.lineWidth=1.6
 for(const ring of coastline){
 pen.beginPath();for(const [lon,lat] of ring)pen.lineTo(x(lon),y(lat));pen.closePath();pen.fill();pen.stroke()
 }
 pen.fillStyle='#acd5dc';pen.font='20px system-ui'
 for(let i=10;i<=50;i+=10){pen.fillStyle='#accadd22';pen.fillRect(0,y(i),800,1);pen.fillStyle='#94bccf';pen.fillText(i+'°N',12,y(i)-6)}
 for(let i=-30;i<=20;i+=10){pen.fillStyle='#accadd22';pen.fillRect(x(i),0,1,780)}
 pen.fillStyle='#c0d8dd';pen.font='bold 22px system-ui'
 for(const [a,b,n] of [[10,47,'EUROPE'],[8,19,T('AFRICA','AFRIQUE')],[-32,30,T('ATLANTIC','ATLANTIQUE')]])pen.fillText(n,x(a),y(b))
 $('records').innerHTML=''
 selected().forEach(n=>{
 const color=colors[ids.indexOf(n)],list=gps[n],point=list[day]
 let km=0,fixes=0
 pen.strokeStyle=color
 for(let i=0;i<365;i++){
 const a=list[i-1],b=list[i]
 if(b&&i<=day)fixes++
 if(!a||!b)continue
 if(i<=day)km+=lengthKm(a,b)
 pen.globalAlpha=i>day?.19:.85;pen.lineWidth=i>day?2:4;pen.beginPath();pen.moveTo(x(a[2]),y(a[1]));pen.lineTo(x(b[2]),y(b[1]));pen.stroke()
 }
 pen.globalAlpha=1
 if(point){
 const a=x(point[2]),b=y(point[1])
 pen.beginPath();pen.arc(a,b,11,0,2*PI);pen.fillStyle=color;pen.fill();pen.lineWidth=4;pen.strokeStyle='#061627';pen.stroke()
 pen.fillStyle=color;pen.font='bold 22px system-ui';pen.fillText(n,a+16,b+(n==='William'?25:-14))
 }
 const location=point?point[0]+' UTC<br>'+point[1].toFixed(3)+'° N · '+Math.abs(point[2]).toFixed(3)+'° '+(point[2]<0?T('W','O'):'E'):T('No fix on this date','Aucune position ce jour')
 $('records').innerHTML+='<div class="box" style="border-color:'+color+'"><strong style="color:'+color+'">'+n+'</strong><br>'+location+'<br>'+Math.round(km)+' km · '+fixes+T(' fixes',' relevés')+'</div>'
 })
}
function mode(on){
 realMode=on;field.hidden=!on;$('simPanel').hidden=on
 $('real').setAttribute('aria-pressed',on);$('simulation').setAttribute('aria-pressed',!on)
 if(on){running=false;document.title='bird-it · GPS';map()}
 else{advance=false;running=!matchMedia('(prefers-reduced-motion: reduce)').matches;translate()}
}
function localize(){
 $('real').textContent=T('GPS observations','Positions GPS');$('simulation').textContent=T('Flock simulation','Simulation en groupe')
 $('gpsTitle').textContent=T('Two birds, one migration year','Deux oiseaux, une année de migration')
 $('gpsIntro').textContent=T('Follow two western marsh harriers between Europe and West Africa. Move through the year to compare their timing. Each color follows one bird. The tracks do not establish that they flew together.','Suivez deux busards des roseaux entre l’Europe et l’Afrique de l’Ouest. Parcourez l’année pour comparer leurs déplacements. Chaque couleur représente un individu. Ces données ne prouvent pas un vol en groupe.')
 $('tracked').textContent=T('TRACKED BIRDS','OISEAUX SUIVIS')
 $('lines').textContent=T('Bright lines connect successive daily fixes up to the selected date. Faint lines show later movements. Gaps are left open. Kilometers sum straight-line distances between consecutive days from January 1.','Les traits vifs relient les positions quotidiennes jusqu’à la date choisie. Les traits pâles montrent la suite. Les jours manquants interrompent la ligne. Les kilomètres cumulent les distances à vol d’oiseau entre jours consécutifs depuis le 1er janvier.')
 $('sourceText').textContent=T('705 recorded positions in 2015, one per available day closest to noon UTC. Coordinates rounded to 0.001°. Distances underestimate actual flight. The separate flock simulation uses synthetic data.','705 positions enregistrées en 2015, une par jour disponible au plus près de midi UTC. Coordonnées arrondies à 0,001°. Les distances sous-estiment le vol réel. La simulation en groupe utilise des données synthétiques.')
 $('download').textContent=T('Download GPS · CSV','Télécharger les positions · CSV')
 $('dates').innerHTML=seasons.map(a=>'<button>'+T(...a)+'</button>').join('')
 ;[...$('dates').children].forEach((el,i)=>el.onclick=()=>{advance=false;$('day').value=[84,181,260,350][i];map();playName()})
 atlas.setAttribute('aria-label',$('gpsIntro').textContent);$('day').setAttribute('aria-label',T('Day of 2015','Jour de 2015'))
 $('individual').setAttribute('aria-label',$('tracked').textContent)
 playName();if(realMode){document.title='bird-it · GPS';map()}
}
function playName(){$('animate').textContent=advance?'Pause':T('Play year','Lire l’année')}
$('real').onclick=()=>{mode(true);playName()};$('simulation').onclick=()=>mode(false)
$('lang').addEventListener('click',localize)
$('animate').onclick=()=>{if(!advance&&+$('day').value>=364)$('day').value=0;advance=!advance;playName()}
$('day').oninput=()=>{advance=false;map();playName()};$('individual').onchange=map
setInterval(()=>{if(advance){$('day').stepUp();map();if(+$('day').value===364){advance=false;playName()}}},90)
$('download').onclick=()=>{
 const rows=['bird,utc,latitude,longitude']
 for(const n of selected())gps[n].forEach((p,i)=>{if(p)rows.push([n,dateAt(i).toISOString().slice(0,10)+'T'+p[0]+'Z',p[1],p[2]].join(','))})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='bird-it-GPS-2015.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
mode(location.hash!=='#simulation');localize()
