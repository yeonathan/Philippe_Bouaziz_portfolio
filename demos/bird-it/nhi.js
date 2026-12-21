const lang=en?'en':'fr',audio=$('sound'),clips=[],names=[T('Rossignol philomèle|Common nightingale'),T('Baleine à bosse|Humpback whale')]
document.documentElement.lang=lang
document.querySelectorAll('[data-l]').forEach(e=>e.textContent=T(e.dataset.l))
$('back').href='index.html?lang='+lang
$('mic').href='song.html?lang='+lang
$('mic').textContent=T('Micro et fichiers|Mic and files')
$('field').href=$('mic').href+'#comparison'
$('lang').textContent=en?'FR':'EN'
$('lang').onclick=()=>location.search='?lang='+(en?'fr':'en')
let tab=0,current,stopAt=Infinity
const sections=document.querySelectorAll('main section')
T('Écouter Découvrir Prédire Comparer Comprendre|Listen Discover Predict Compare Understand').split(' ').forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{
 tab=i
 sections.forEach((s,j)=>{s.hidden=i!==j;$('tabs').children[j].setAttribute('aria-pressed',i===j)})
 }
 $('tabs').append(b)
})
$('tabs').firstChild.click()
names.forEach((name,i)=>$('animal').add(new Option(name,i)))
T('Dialogue,Identité,Milieu|Dialogue,Identity,Environment').split(',').forEach(n=>$('question').add(new Option(n)))
$('question').onchange=()=>$('hyp').textContent=T([
 'Un autre individu répond-il ? Identifier chaque émetteur et comparer les délais de réponse aux délais obtenus en mélangeant les horaires.|Does another individual reply? Identify each caller and compare response times with those from shuffled call times.',
 'Le motif est-il propre à un individu ? Enregistrer les mêmes individus sur plusieurs jours avec différents capteurs.|Is the pattern individual-specific? Record the same individuals on multiple days with different sensors.',
 'Le motif change-t-il avec la distance ? Comparer le même appel capté simultanément à plusieurs distances et mesurer le bruit de fond.|Does distance change the pattern? Compare the same call captured simultaneously at multiple distances and measure background noise.'
][$('question').selectedIndex])
$('question').onchange()
function predict(){
 const k=+$('cut').value,s=current.seq.slice(0,k),counts=[1,1,1,1]
 for(let i=1;i<k;i++)if(s[i-1]===s[k-1])counts['ABCD'.indexOf(s[i])]++
 $('num').textContent=k+' / '+current.seq.length
 $('prefix').textContent=s+' ?'
 $('bars').innerHTML=counts.map((n,i)=>{
 const p=n/counts.reduce((x,y)=>x+y)
 return '<div>'+'ABCD'[i]+' <meter max="1" value="'+p+'"></meter> '+(100*p).toFixed(1)+' %</div>'
 }).join('')
 $('answer').textContent=''
 $('reveal').onclick=()=>{$('answer').textContent=' → '+current.seq[k];listen(k)}
}
$('cut').oninput=predict
function listen(i){
 const u=current.out[i]
 audio.currentTime=u.start/100;stopAt=u.end/100+.04
 $('stamp').textContent=u.label+' · '+audio.currentTime.toFixed(2)+' s'
 audio.play()
}
audio.onplay=()=>{function check(){if(audio.paused)return
 if(audio.currentTime>=stopAt){audio.pause();return}
 requestAnimationFrame(check)}check()}
audio.onpause=()=>stopAt=Infinity
function selectClip(){
 const i=$('animal').selectedIndex
 current=clips[i];stopAt=Infinity;audio.src=i?current.url:current.url+'#t=0,24'
 const {out,seq,spectra,ranges,lo,hi}=current
 $('band').textContent='0 – 24 s · '+lo+' – '+hi+' Hz'
 const g=$('trace').getContext('2d'),peak=Math.max(...spectra.map(f=>f.m))
 g.clearRect(0,0,1000,250)
 spectra.forEach(({row},j)=>row.forEach((v,k)=>{
 const z=1+Math.log10(v/peak)/2.5
 if(z>0){g.fillStyle='rgb('+Math.round(250*z*z)+','+Math.round(255*z)+','+Math.round(200*z)+')';g.fillRect(j*1000/spectra.length,245-k*5,1,5)}
 }))
 $('seq').replaceChildren();$('stamp').textContent=''
 out.forEach(({label},j)=>{
 const b=document.createElement('button');b.textContent=label;b.style.background=['#7debd4','#82baff','#ffd192','#eeacdf']['ABCD'.indexOf(label)]
 b.onclick=()=>listen(j);$('seq').append(b)
 })
 cloudPlot($('space'),spectra,lo,(hi-lo)/48,24,Object.entries(ranges).filter(([,r])=>r.length>1))
 $('cut').max=seq.length-1;$('cut').value=Math.floor(seq.length*.7);predict()
}
$('animal').onchange=selectClip
async function init(){
 $('state').textContent=T('Analyse des deux chants…|Analyzing both songs…')
 const ctx=new OfflineAudioContext(1,1,22050)
 for(let i=0;i<2;i++){
 const url=i?songData:'n.mp3',data=i?Uint8Array.from(atob(url.split(',')[1]),v=>v.charCodeAt(0)).buffer:await(await fetch(url)).arrayBuffer()
 const x=(await ctx.decodeAudioData(data)).getChannelData(0).slice(0,24*22050)
 const lo=i?100:1000,hi=i?1300:9000,stats=patterns(x,lo,hi),seq=stats.out.map(u=>u.label).join('')
 if(seq.length<2)throw Error()
 clips.push({...stats,url,lo,hi,seq})
 let entropy=0
 for(const l of 'ABCD'){const p=seq.split(l).length-1;if(p)entropy-=p/seq.length*Math.log2(p/seq.length)}
 $('stats').innerHTML+='<b>'+names[i]+'</b><br>'+seq.length+T(' unités| units')+' · '+entropy.toFixed(2)+' bits<br>'+Object.entries(stats.pairs).filter(([,n])=>n>1).map(([k,n])=>k+' × '+n).join(' · ')+'<hr>'
 }
 selectClip();$('state').textContent='';document.querySelector('main').hidden=false
 if(['#organs','#research'].includes(location.hash))document.querySelector(location.hash).scrollIntoView()
}
init().catch(()=>{$('state').textContent=T('Audio indisponible. Recharge la page.|Audio unavailable. Reload the page.')})
