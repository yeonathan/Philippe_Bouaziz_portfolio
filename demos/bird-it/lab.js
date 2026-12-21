let engine,runId=0
function clearID(){
 runId++;$('guess').textContent=''
 if($('identify').disabled){engine?.terminate();engine=null;$('identify').disabled=false}
}
if($('identify')) $('identify').onclick=async()=>{
 if(!buffer||duration<3){$('guess').textContent=T('Sélectionne au moins 3 secondes.|Select at least 3 seconds.');return}
 a.pause()
 const stamp=++runId,t=Math.min(duration-3,a.currentTime),time=(offset+t).toFixed(2)+' – '+(offset+t+3).toFixed(2)+' s'
 $('identify').disabled=true
 const log=s=>$('guess').textContent=time+'\n'+s
 log(T('Chargement…|Loading…'))
 const timeout=setTimeout(fail,120000)
 function fail(){clearTimeout(timeout);if(stamp!==runId)return;clearID();log(T('Modèle indisponible. Réessaie en Wi-Fi.|Model unavailable. Retry on Wi-Fi.'))}
 try{
 const ctx=new OfflineAudioContext(1,144000,48000),src=ctx.createBufferSource()
 src.buffer=buffer;src.connect(ctx.destination);src.start(0,offset+t,3)
 const data=(await ctx.startRendering()).getChannelData(0)
 if(stamp!==runId)return
 if(!engine)engine=new Worker('identify.js')
 engine.onerror=fail
 engine.onmessage=({data:d})=>{
 if(stamp!==runId)return
 if(d.error)return fail()
 if(!d.results)return log(d.progress+' %')
 clearTimeout(timeout);$('identify').disabled=false
 log(d.results[0][1]<.25?T('Signal incertain · aucune attribution|Uncertain signal · no identification'):d.results.map(([n,v])=>n+'  '+v.toFixed(3)).join('\n'))
 }
 engine.postMessage(data)
 }catch(e){fail()}
}
const examples=[]
function patterns(x,lo,hi){
 let spectra=[],series=[],max=0,steps=Array.from({length:48},(_,k)=>2*Math.cos(2*Math.PI*(lo+(hi-lo)*k/48)/22050))
 const win=Array.from({length:882},(_,i)=>.5-.5*Math.cos(i*Math.PI/441))
 for(let i=0;i<2396;i++){
 let at=Math.round(i*220.5),best=0,k=0,row=[]
 for(let j=0;j<48;j++){
 let p=0,q=0,c=steps[j]
 for(let h=0;h<882;h++){let v=(x[at+h]||0)*win[h]+c*p-q;q=p;p=v}
 let z=p*p+q*q-c*p*q
 row.push(Math.sqrt(Math.max(0,z)))
 if(z>best){best=z;k=j}
 }
 spectra.push({row,m:Math.sqrt(best)});series.push([best,k]);max=Math.max(max,best)
 }
 let out=[],group=[],last=-1,first=0
 series.forEach(([z,k],i)=>{
 if(z>max*.00630957){if(!group.length)first=i;group.push(k);last=i}
 if(i-last>=4||i===2395){
 if(group.length>=3){group.sort((a,b)=>a-b);out.push({label:'ABCD'[Math.floor(group[group.length>>1]/12)],end:last,start:first})}
 group=[]
 }
 })
 let pairs={}
 out.forEach((v,i)=>{if(i&&v.start-out[i-1].end<=80){let key=out[i-1].label+v.label;pairs[key]=(pairs[key]||0)+1}})
 const ranges={}
 out.forEach((v,i)=>{
 if(i&&v.start-out[i-1].end<=80)(ranges[out[i-1].label+v.label]??=[]).push([out[i-1].start/100,v.end/100+.04])
 })
 return {out,pairs,spectra,ranges}
}
function display(){
 $('meters').textContent=$('distance').value+' m';$('echoVal').textContent=$('reflection').value+' %'
 let r=+$('distance').value,h=+$('reflection').value/100
 examples.forEach(({box,speed,ctx,player,x},i)=>{
 let y=new Float32Array(x.length),lag=Math.round(44100*r/speed)
 for(let j=0;j<x.length;j++)y[j]=(x[j]+h*(x[j-lag]||0)/3)/Math.sqrt(r)
 if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src)
 player.src=wav(y)
 const g=ctx,grad=g.createRadialGradient(65,85,2,65,85,565)
 grad.addColorStop(0,'#83f9ce');grad.addColorStop(.21,i?'#137997':'#267857');grad.addColorStop(1,'#051325')
 g.fillStyle=grad;g.fillRect(0,0,660,170)
 for(let j=1;j<=10;j++){g.beginPath();g.arc(65,85,j*55,0,7);g.strokeStyle='#ffffff44';g.stroke()}
 g.fillStyle='white';g.fillRect(65,82,r*5.5,4);g.beginPath();g.arc(65+r*5.5,85,12,0,7);g.fillStyle='#ffcb86';g.fill()
 box.querySelector('b').textContent=speed+' m/s  ·  '+(-20*Math.log10(r)).toFixed(1)+' dB · '+T('lecture |playback ')+(-10*Math.log10(r)).toFixed(1)+' dB · '+T('écho +|echo +')+(lag/22.05).toFixed(1)+' ms'
 })
}
function wording(){
 for(let [i,e] of examples.entries()){
 const {box,out,pairs}=e
 cloudPlot(box.querySelector('.space'),e.spectra,i?100:1000,(i?1200:8000)/48,24,Object.entries(e.ranges).filter(([,v])=>v.length>1))
 box.querySelector('h2').textContent=i?T('Baleine à bosse · eau|Humpback whale · water')+' · 100–1 300 Hz':T('Rossignol · air|Nightingale · air')+' · 1–9 kHz'
 box.querySelector('p').textContent=out.length+T(' unités · Paires répétées | units · Repeated pairs ')+(Object.entries(pairs).filter(x=>x[1]>1).map(x=>x.join(' × ')).join('  ')||'—')
 box.querySelector('span').textContent=T('Après propagation simulée|After simulated propagation')
 }
 if(examples.length===2)$('shared').textContent=T('Paires relatives répétées dans les deux extraits · |Relative pairs repeated in both clips · ')+(Object.keys(examples[0].pairs).filter(k=>examples.every(e=>e.pairs[k]>1)).join(', ')||'—')
 display()
}
async function compare(){
 for(let i=0;i<2;i++){
 let data=i?Uint8Array.from(atob(songData.split(',')[1]),v=>v.charCodeAt(0)).buffer:await(await fetch('n.mp3')).arrayBuffer()
 let audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(data)
 let x=audio.getChannelData(0).slice(0,24*22050),stats=patterns(x,i?100:1000,i?1300:9000)
 let box=document.createElement('article')
 box.innerHTML='<h2></h2>Original · 24 s<audio controls></audio><div style="overflow-wrap:anywhere;letter-spacing:3px"></div><p></p><aside class="space"></aside><canvas width="660" height="170" style="height:auto"></canvas><b></b><br><span></span><audio controls></audio>'
 box.querySelector('audio').src=wav(x)
 for(const u of stats.out){let l=document.createElement('strong');l.style='display:inline;font-size:16px;color:'+colors['ABCD'.indexOf(u.label)];l.textContent=u.label;box.querySelector('div').append(l)}
 $('duo').append(box);examples.push({...stats,x,box,speed:i?1500:343,ctx:box.querySelector('canvas:last-of-type').getContext('2d'),player:box.querySelectorAll('audio')[1]});wording()
 }
}
if($('distance')) $('distance').oninput=$('reflection').oninput=display
document.addEventListener('play',e=>{if(e.target instanceof HTMLAudioElement)document.querySelectorAll('audio').forEach(p=>{if(p!==e.target)p.pause()})},true)
if($('duo')) compare().catch(()=>$('shared').textContent=T('Extrait indisponible|Clip unavailable'))

function cloudPlot(host,frames3,low,step,seconds,groups){
 host.replaceChildren()
 if(!frames3.length)return
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=1080;canvas.height=800
 canvas.style='height:auto;border-radius:14px;touch-action:pan-y'
 const slider=document.createElement('input')
 slider.type='range';slider.min=15;slider.max=67;slider.value=36
 slider.setAttribute('aria-label',T('Rotation|Rotate'))
 const label=document.createElement('label'),bar=document.createElement('div')
 label.append(T('Rotation|Rotate'),slider)
 bar.style='display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 18px'
 host.append(canvas,label,bar)
 const max=Math.max(...frames3.map(f=>f.m)),n=frames3[0].row.length-1
 const rows=frames3.map(({row},i)=>{
 let sum=0,moment=0,points=[]
 row.forEach((v,k)=>{
 sum+=v;moment+=v*k
 if(v>max*.01)points.push([k/n,1+Math.log10(v/max)/2])
 })
 return {t:i/100,z:sum?moment/sum/n:0,points}
 })
 let selected=null
 function draw(){
 const angle=slider.value*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 function xyz(t,z,f){return [170+290*(1-c)+655*c*t+380*s*(1-z),518+141*s*t+115*c*(z-.5)-380*f]}
 g.fillStyle='#040b14';g.fillRect(0,0,1080,800)
 function line(p,q,color){
 g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke()
 }
 function text3(str,x,y,align='center'){
 g.textAlign=align;g.fillStyle='#cbdfeb';g.font='40px system-ui';g.fillText(str,x,y)
 }
 for(let j=0;j<=5;j++){
 line(xyz(j/5,0,0),xyz(j/5,1,0),'#264254')
 line(xyz(0,j/5,0),xyz(1,j/5,0),'#264254')
 }
 const [x,y]=xyz(0,1,0)
 line([x,y],[x,y-380],'#80a7af')
 text3(T('FRÉQUENCE|FREQUENCY')+' · Hz',34,48,'left')
 for(let j=0;j<=3;j++)text3(Math.round(low+n*step*j/3),x-14,y-380*j/3+10,'right')
 text3(T('TEMPS|TIME')+'   0 → '+Number(seconds.toFixed(1))+' s',1040,759,'right')
 text3(T('CENTROÏDE|CENTROID')+' ↙',32,759,'left')
 g.globalCompositeOperation='lighter'
 for(const {t,z,points} of rows){
 const gold=selected?.some(([l,r])=>t>=l&&t<=r)
 if(gold)line(xyz(t/seconds,0,0),xyz(t/seconds,1,0),'#ffc76614')
 for(const [f,v] of points){
 const [px,py]=xyz(t/seconds,z,f)
 g.fillStyle=gold?'#ffb434':v>.68?'#dbff9a':'#42e4c4'
 g.globalAlpha=selected && !gold ? .055 : v*v*.9
 const size=3+v*5
 g.fillRect(px,py,size,size)
 if(v>.55&&(!selected||gold)){g.globalAlpha=v*.045;g.fillRect(px-6,py-6,17,17)}
 }
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 canvas.setAttribute('aria-label',T('Temps, fréquence et centroïde spectral|Time, frequency and spectral centroid')+' · '+groups.map(([k,r])=>k+' × '+r.length).join(', '))
 }
 for(const [key,ranges] of [[T('Tout|All'),null],...groups]){
 const btn=document.createElement('button')
 btn.textContent=key+(ranges?' × '+ranges.length:'')
 btn.onclick=()=>{
 selected=ranges
 for(const b of bar.children){b.style.color=b===btn?'#ffd18c':'white';b.setAttribute('aria-pressed',String(b===btn))}
 draw()
 }
 bar.append(btn)
 }
 slider.oninput=draw;bar.firstChild.click()
}
