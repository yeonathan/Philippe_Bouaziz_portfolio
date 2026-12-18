const $=id=>document.getElementById(id)
let fr=new URLSearchParams(location.search).get('lang')==='fr'
const T=(e,f)=>fr?f:e
const labels={
lab:['NOVORALIXα / MIGRATION LAB','NOVORALIXα / MIGRATION'],
title:['How the wind shapes a flock','Comment le vent dévie le vol des oiseaux'],
intro:['Follow a flock across four seasons. Change the wind, switch to an overhead view and see how steering into a crosswind changes the route.','Suivez un groupe au fil des saisons. Changez le vent, passez en vue aérienne et observez comment les oiseaux corrigent leur trajectoire.'],
replay:['↺ Replay','↺ Rejouer'],time:['Flight time','Temps de vol'],speed:['Ground speed','Vitesse au sol'],along:['Forward travel','Progression'],offset:['East drift','Dérive est'],route:['One minute of flight','Une minute de vol'],still:['– – Calm air','– – Air calme'],windy:['━ Selected wind','━ Vent choisi'],axes:['North is up, east is right. Dots show the current moment on each full route. Distances are in meters.','Nord en haut, est à droite. Les points indiquent l’instant actuel sur les deux trajets complets. Distances en mètres.'],
csv:['Export tracks · CSV','Exporter les trajets · CSV'],settings:['FLIGHT CONDITIONS','CONDITIONS DE VOL'],formation:['Formation','Formation'],vee:['V formation','En V'],line:['Single file','File indienne'],loose:['Loose flock','Groupe dispersé'],reset:['Reset season','Réinitialiser la saison'],
why:['How does the simulation work?','Comment fonctionne la simulation ?'],
experiment:['Try autumn with no tailwind, a 6 m/s eastward wind and 0% correction. After one minute the wind adds 360 m of eastward drift. Set correction to 100% and compare the distance traveled south.','En automne, choisissez un vent arrière nul, un vent vers l’est de 6 m/s et une correction de 0 %. En une minute, le vent ajoute 360 m de dérive vers l’est. Passez à 100 % et comparez la distance parcourue vers le sud.'],
mechanics:['Ground velocity combines airspeed and wind. Turning into the wind leaves less airspeed for forward motion. A seasonal turn is added, so correction can leave some residual drift. The camera follows the group. In the landscape, right is north. The overhead view rotates with the flock and shows relative spacing.','La vitesse au sol combine la vitesse dans l’air et le vent. Corriger la dérive réduit la vitesse disponible pour avancer. Les virages saisonniers peuvent laisser une dérive résiduelle. La caméra suit le groupe. Dans le paysage, le nord est à droite. La vue aérienne suit le cap et montre les distances relatives.'],
limits:['The four scenes illustrate a Northern Hemisphere migration cycle. Summer and winter show local flights. Formation and spacing change individual positions, without aerodynamic feedback on the route. The sky and wingbeats are illustrative.','Ces quatre scènes illustrent un cycle migratoire de l’hémisphère Nord. En été et en hiver, les vols sont locaux. La formation et l’espacement modifient les positions individuelles, sans effet aérodynamique sur le trajet. Le paysage et les battements d’ailes sont illustratifs.'],
method:['Equations and source code','Équations et code source'],foot:['Synthetic flight paths · No GPS tracking or species-specific forecasts.','Trajectoires simulées · Sans données GPS ni prévision propre à une espèce.']}
const seasons=[['Spring','Printemps'],['Summer','Été'],['Autumn','Automne'],['Winter','Hiver']]
const contexts=[
['Northbound migration toward breeding grounds. Airspeed 16 m/s.','Migration vers les sites de reproduction au nord. Vitesse dans l’air de 16 m/s.'],
['Local turns near the breeding grounds. Airspeed 11 m/s.','Vols locaux près des sites de reproduction. Vitesse dans l’air de 11 m/s.'],
['Southbound migration toward wintering grounds. Airspeed 16 m/s.','Migration vers les zones d’hivernage au sud. Vitesse dans l’air de 16 m/s.'],
['Short local movements near winter feeding grounds. Airspeed 12 m/s.','Déplacements locaux près des zones de nourrissage hivernales. Vitesse dans l’air de 12 m/s.']]
const inputs=[['size',5,31,2,'',['Birds','Oiseaux']],['space',75,150,5,' %',['Spacing','Espacement']],['wind',-8,8,1,' m/s',['Tailwind (− headwind)','Vent arrière (− de face)']],['cross',-8,8,1,' m/s',['East wind drift (− west)','Vent vers l’est (− ouest)']],['comp',0,100,5,' %',['Drift correction','Correction de dérive']]]
let season=2,values,route,calm,topView=false,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=9,last=0
const sky=$('sky'),c=sky.getContext('2d'),bg=document.createElement('canvas'),g=bg.getContext('2d')
bg.width=1440;bg.height=800
const {cos,sin,PI}=Math
function scene(){
 const [a,b,d,land]=[['#244f81','#8cd5de','#ffe0be','#195566'],['#116397','#69cce6','#fff0bf','#11515b'],['#243761','#c8838c','#ffc37c','#382b4b'],['#182d58','#708db7','#ffc9b4','#1d3654']][season]
 let seed=13
 const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const gradient=g.createLinearGradient(0,0,0,800)
 ;[[0,a],[.48,b],[.76,d],[1,a]].forEach(([p,col])=>gradient.addColorStop(p,col))
 g.fillStyle=gradient;g.fillRect(0,0,1440,800)
 const sx=season<2?1080:350,sy=[290,210,432,395][season]
 const halo=g.createRadialGradient(sx,sy,45,sx,sy,410)
 halo.addColorStop(0,'#ffecafcc');halo.addColorStop(1,'#ffb17a00')
 g.fillStyle=halo;g.fillRect(0,0,1440,800)
 g.fillStyle='#ffefc8';g.beginPath();g.arc(sx,sy,66,0,7);g.fill()
 for(let j=0;j<20;j++){
 const x=random()*1600-80,y=70+random()*410
 for(let k=0;k<23;k++){
 g.fillStyle='rgba(255,235,219,.038)';g.beginPath();g.ellipse(x+random()*230,y+random()*14,10+random()*120,random()*7,-.045,0,7);g.fill()
 }}
 for(let j=0;j<4;j++){
 g.fillStyle=land;g.globalAlpha=.22+j*.14;g.beginPath();g.moveTo(0,665)
 for(let x=0;x<=1440;x+=3){
 let y=522+j*36+(50-j*9)*sin(x*.009+j*2)+18*sin(x*.02+j)+9*cos(x*.046)+random()*6
 g.lineTo(x,Math.min(y,654))
 }
 g.lineTo(1440,665);g.fill()
 }
 g.globalAlpha=1
 const water=g.createLinearGradient(0,665,0,800);water.addColorStop(0,b);water.addColorStop(1,land);g.fillStyle=water;g.fillRect(0,665,1440,135)
 for(let i=0;i<650;i++){
 const y=random()*135,x=random()*1440;g.fillStyle=Math.abs(x-sx)<random()*140?'#ffe9b791':'#c3d7fa35';g.fillRect(x,y+665,random()*49,1+random()*2)
 }
 for(let side of [0,1]){
 g.save();g.translate(side*1440,0);g.scale(side?-1:1,1);g.fillStyle='#0a1c30'
 for(let i=0;i<300;i++){
 const x=random()*630,y=699+x*.16+10*sin(x*.014),h=(1-x/650)*(random()*95+17)
 g.fillRect(x-6,y,14,180);g.beginPath();g.moveTo(x-9,y+8);g.lineTo(x,y-h);g.lineTo(x+10,y+8);g.fill()
 for(let k=1;k<6;k++){g.beginPath();g.moveTo(x,y-h+h*(k-1)/6);g.lineTo(x-k*h*.039,y-h+h*(k+1)/6);g.lineTo(x+k*h*.039,y-h+h*(k+1)/6);g.fill()}
 }g.restore()
 }
}
function bird(x,y,size,beat,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,!topView&&season>=2?-size:size)
 for(let side of [-1,1]){
 const flap=sin(beat),tip=sin(beat-.8)
 c.save()
 if(topView){c.scale(1,side*(.81+.16*flap))}
 else{c.transform(1,0,side*.26,1,0,0)}
 const bend=topView?-16:-16*flap-4,edge=topView?-36:-26*tip-5
 c.fillStyle=side<0?'#344158':'#102035'
 c.beginPath();c.moveTo(4,-1);c.quadraticCurveTo(8,bend,1,bend);c.lineTo(-13,edge);c.lineTo(-11,edge*.85);c.lineTo(-17,edge*.93);c.quadraticCurveTo(-8,bend*.55,-9,0);c.fill();c.restore()
 if(side===-1){
 c.fillStyle='#101e30';c.beginPath();c.moveTo(-21,-3);c.lineTo(-11,-2);c.quadraticCurveTo(-4,-6,5,-3);c.lineTo(17,-4);c.quadraticCurveTo(21,-8,24,-4);c.lineTo(29,-3);c.lineTo(20,-2);c.lineTo(7,1);c.quadraticCurveTo(1,6,-13,1);c.lineTo(-21,3);c.fill()
 }}
 c.restore()
}
function draw(){
 const i=Math.round(time*10),p=route[i]
 if(topView){
 c.fillStyle='#102e40';c.fillRect(0,0,1440,800);c.fillStyle='#95ebda1c'
 for(let x=0;x<1440;x+=60)c.fillRect(x,0,1,800)
 for(let y=0;y<800;y+=60)c.fillRect(0,y,1440,1)
 }else c.drawImage(bg,0,0)
 const pts=Array.from({length:values[0]},(_,j)=>flock(j,time,$('shape').selectedIndex,values[1]/100))
 const xs=pts.map(([x,z])=>topView?x:x+.27*z),ys=pts.map(([x,z,h])=>topView?z:.58*z-.14*x+h)
 const range=a=>Math.max(...a)-Math.min(...a),middle=a=>(Math.max(...a)+Math.min(...a))/2
 const zoom=Math.min(1,values[1]/110),factor=Math.min(44,1180/(range(xs)+2), (topView?550:400)/(range(ys)+2))*zoom
 const moving=75*sin(time*.23)*p.dir,midX=middle(xs),midY=middle(ys)
 for(let j=0;j<pts.length;j++){
 const dx=(xs[j]-midX)*factor,dy=(ys[j]-midY)*factor
 const turn=topView?p.angle*.14:.09*sin(time*.41)
 const x=720+moving+p.dir*(dx*cos(turn)-dy*sin(turn)),y=(topView?410:335)+dy*cos(turn)+dx*sin(turn)+20*cos(time*.33)
 bird(x,y,Math.min(1.7,factor*.037)*(topView?1:1+.08*sin(j*3)),time*12+j*1.14+(j%3)*.1*time,(p.dir<0?PI:0)+(topView?p.dir*turn:0),j)
 }
 $('seconds').textContent=time.toFixed(1)+' s';$('seek').value=i;$('clock').textContent=values[0]+T(' BIRDS',' OISEAUX')
 $('speed').textContent=Math.round(3.6*Math.hypot(p.vn,p.ve));$('along').textContent=Math.round(p.dir*p.n);$('offset').textContent=Math.round(p.e)
 plot(i)
}
let trueScale=false
function plot(i){
 const el=$('plot'),w=el.clientWidth,h=el.clientHeight
 if(w<100||h<100)return
 if(el.width!==2*w||el.height!==2*h){el.width=2*w;el.height=2*h}
 const ctx=el.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h)
 const both=route.concat(calm),es=both.map(p=>p.e),ns=both.map(p=>p.n)
 const l=Math.min(...es),r=Math.max(...es),b=Math.min(...ns),u=Math.max(...ns)
 const left=48,right=w-23,top=37,bottom=h-43
 const sx=(right-left)/Math.max(20,r-l),sy=(bottom-top)/Math.max(20,u-b)
 const x=e=>(left+right)/2+(e-(l+r)/2)*(trueScale?Math.min(sx,sy):sx)
 const y=n=>(top+bottom)/2-(n-(u+b)/2)*(trueScale?Math.min(sx,sy):sy)
 function line(a,b,c,d,col,width=1){
  ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()
 }
 ctx.font='600 13px system-ui';ctx.fillStyle='#e2f5ff'
 ctx.textAlign='left'
 ctx.fillText(T('North ↑ (m)','Nord ↑ (m)'),8,19)
 ctx.textAlign='right';ctx.fillText(T('East → (m)','Est → (m)'),w-8,h-5)
 ctx.font='12px system-ui';ctx.fillStyle='#c2dae8'
 function grid(lo,hi,scale,vertical){
  const step=Math.max(1,Math.ceil((hi-lo)/(vertical&&w<340?3:5)))
  const unit=10**Math.floor(Math.log10(step))
  const tick=[1,2,2.5,5,10].map(v=>Math.ceil(v*unit)).find(v=>v>=step)
  for(let n=Math.ceil(lo/tick)*tick;n<=hi;n+=tick){
   const p=scale(n),color=n===0?'#7491a4':'#2b495d'
   if(vertical){line(p,top-7,p,bottom+7,color);ctx.textAlign='center';ctx.fillText(n,p,bottom+24)}
   else{line(left-7,p,right+7,p,color);ctx.textAlign='right';ctx.fillText(n,left-11,p+4)}
  }
 }
 const dx=trueScale?(right-left)/Math.min(sx,sy):Math.max(20,r-l),dy=trueScale?(bottom-top)/Math.min(sx,sy):Math.max(20,u-b)
 grid((l+r-dx)/2,(l+r+dx)/2,x,true)
 grid((u+b-dy)/2,(u+b+dy)/2,y,false)
 for(const [a,col] of [[route,'#70f6dc'],[calm,'#ffc281']]){
  ctx.strokeStyle=col;ctx.lineWidth=3.5;ctx.setLineDash(a===calm?[8,6]:[]);ctx.beginPath()
  a.forEach(p=>ctx.lineTo(x(p.e),y(p.n)));ctx.stroke();ctx.setLineDash([])
 }
 for(const [a,col,size] of [[calm,'#ffc281',8],[route,'#70f6dc',5]]){
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(x(a[i].e),y(a[i].n),size,0,7);ctx.fill();ctx.strokeStyle='#041420';ctx.lineWidth=1.5;ctx.stroke()
 }
}
function graphText(){
 $('scaleMode').textContent=trueScale?T('Expand paths','Élargir les tracés'):T('Equal scales','Même échelle')
 $('graphNote').textContent=trueScale?T('Both axes use the same scale.','Les deux axes ont la même échelle.'):T('Separate scales make drift easier to see.','Échelles distinctes pour mieux voir la dérive.')
}
$('scaleMode').onclick=()=>{trueScale=!trueScale;graphText();draw()}
function refresh(){
 let [n,space,w,e,k]=values
 route=track(season,w,e,k/100);calm=track(season,0,0,0)
 $('effect').textContent=T('After 60 s the wind changes eastward displacement by ','En 60 s, le vent modifie le déplacement vers l’est de ')+Math.round(route[600].e-calm[600].e)+' m '+T('and forward travel by ','et la progression de ')+Math.round(route[0].dir*(route[600].n-calm[600].n))+' m.'
 inputs.forEach(([id,,, ,unit],i)=>{$(id).value=values[i];$(id+'Out').textContent=values[i]+unit})
 $('view').textContent=topView?T('Sky view','Vue du ciel'):T('Overhead','Vue aérienne')
 $('play').textContent=running?'Pause':T('Play','Lire')
 draw()
}
function seasonSet(i){
 season=i;values=[[15,100,3,3,65],[21,100,1,-2,40],[17,100,2,6,25],[13,100,-2,4,50]][i]
 $('shape').selectedIndex=i%2?2:0;time=9;translate()
}
function translate(){
 graphText()
 document.documentElement.lang=fr?'fr':'en';document.title='bird-it · '+T(...labels.title)
 $('lang').textContent=T('FR','EN');$('back').href='../../portfolio-v2'+T('-en','')+'.html#bird-it'
 $('whale').href='../astra-v4/index.html?lang='+document.documentElement.lang
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=T(...labels[el.dataset.t]))
 $('seasons').innerHTML=seasons.map((a,i)=>'<button aria-pressed="'+(i===season)+'">'+T(...a)+'</button>').join('')
 ;[...$('seasons').children].forEach((el,i)=>el.onclick=()=>seasonSet(i))
 $('seasonName').textContent=T(...seasons[season]);$('context').textContent=T(...contexts[season])
 $('direction').textContent=[T('NORTHBOUND →','VERS LE NORD →'),T('LOCAL →','LOCAL →'),T('← SOUTHBOUND','← VERS LE SUD'),T('← LOCAL','← LOCAL')][season]
 $('ranges').innerHTML=inputs.map(([id,min,max,step,unit,a])=>'<label><output id="'+id+'Out"></output>'+T(...a)+'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('')
 inputs.forEach(([id],j)=>$(id).oninput=()=>{values[j]=+$(id).value;refresh()})
 sky.setAttribute('aria-label',T(...contexts[season]));$('plot').setAttribute('aria-label',T(...labels.axes));scene();refresh()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+T('en','fr'));translate()}
$('seek').oninput=()=>{time=+$('seek').value/10;running=false;refresh()}
$('shape').onchange=refresh
$('reset').onclick=()=>seasonSet(season)
$('replay').onclick=()=>{time=0;running=true;refresh()}
$('play').onclick=()=>{if(time>=60)time=0;running=!running;refresh()}
$('view').onclick=()=>{topView=!topView;refresh()}
$('csv').onclick=()=>{
 const rows=['second,north_m,east_m,calm_north_m,calm_east_m,speed_m_s,season,formation,count,spacing_pct,tailwind_m_s,eastwind_m_s,correction_pct',...route.map((p,i)=>[p.t,p.n,p.e,calm[i].n,calm[i].e,Math.hypot(p.vn,p.ve),seasons[season][0],['V','line','loose'][$('shape').selectedIndex],...values].join(','))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='bird-it.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
seasonSet(2);window.onresize=draw
function tick(now){
 if(running&&now-last>=32){
 time+=Math.min(.1,(now-last)/1000);if(time>=60){time=60;running=false;$('play').textContent=T("Play","Lire")}
 last=now;draw()
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
