// Fit a single angular offset from 3D landmark residuals over the complete clip.
let cacheKey='',series,proposal,locale
function distance(A,B){
 return Object.keys(A).reduce((sum,k)=>sum+Math.hypot(...A[k].map((x,n)=>x-B[k][n])),0)*1000/Object.keys(A).length
}
function fitClip(id,j,d){
 const refs=frames.map(f=>sample(id,f))
 const curve=x=>refs.map((p,f)=>distance(p,sample(id,f,x,j)))
 const mean=y=>y.reduce((a,b)=>a+b,0)/y.length
 const initial=curve(d)
 let x=d,best=initial
 for(const step of [16,8,4,2,1]){
  const center=x
  for(const candidate of [center-step,center+step]){
   if(Math.abs(candidate)>45)continue
   const test=curve(candidate)
   if(mean(test)<mean(best)){x=candidate;best=test}
  }
 }
 proposal=x;series=[initial,best]
}
function skeleton(canvas,P,a,mode,ref){
 const c=canvas.getContext('2d'),mint='#71f3db',amber='#ffba76',tint=[mint,amber,'#9cc9ff'][mode]
 const point=([x,y,z])=>[310+232*(x*Math.cos(a)+z*Math.sin(a)),536-y*232,z*Math.cos(a)-x*Math.sin(a)]
 const q=Object.fromEntries(Object.entries(P).map(([k,p])=>[k,point(p)]))
 function line([x,y],[u,v],width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()
 }
 function dot([x,y],r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 c.clearRect(0,0,620,600)
 for(let n=0;n<10;n++)line([30,60+n*50],[590,60+n*50],1,'#193849')
 for(const r of [45,90,145]){c.beginPath();c.ellipse(310,542,r,r*.18,0,0,Math.PI*2);c.strokeStyle=tint+'66';c.lineWidth=2;c.stroke()}
 if(mode===1)for(const [p,b] of links)line(point(ref[p]),point(ref[b]),7,mint+'aa')
 for(const [p,b] of links.slice().sort(([u,v],[x,y])=>q[u][2]+q[v][2]-q[x][2]-q[y][2])){
  const m=q[p],n=q[b],w=b==='neck'?58:b.includes('knee')?30:20
  line(m,n,w+4,'#061322')
  if(!mode){
   line(m,n,w,mint+'aa');line(m,n,w*.38,'#bffff0')
   dot(n,10,mint)
  }else{
   const grad=c.createLinearGradient(m[0]-w/2,m[1],m[0]+w/2,m[1]+4)
   grad.addColorStop(0,'#527089');grad.addColorStop(.4,'#f9ffff');grad.addColorStop(1,'#8ca5c3')
   line(m,n,w,grad);dot(n,14,'#071822');dot(n,7,tint)
  }
 }
 dot(q.head,29,mode?'#dceafa':mint)
 if(mode){const [x,y]=q.head;line([x-15,y],[x+15,y],21,'#041323');line([x-9,y],[x+9,y],4,tint)}
 if(mode===1){
  const k=Object.keys(q).sort((u,v)=>distance({p:P[v]},{p:ref[v]})-distance({p:P[u]},{p:ref[u]}))[0]
  if(distance(ref,P)>.01){
   line(q[k],point(ref[k]),4,amber)
   c.beginPath();c.arc(q[k][0],q[k][1],24,0,Math.PI*2);c.strokeStyle=amber;c.lineWidth=4;c.stroke()
  }
 }
}
function twin(A,B,f,j,d,a){
 if(locale!==fr){
  locale=fr
  const labels={vtitle:['Human & humanoid','Humain et humanoïde'],intro:['Replay 16 yoga gestures. Compare a synthetic human reference with a robot and its proposed correction.','Rejouez 16 gestes de yoga. Comparez une référence humaine synthétique au robot et à sa correction proposée.'],human:['Reference','Référence'],machine:['Robot','Robot'],prediction:['Corrected','Corrigé'],overlay:['Inspect the overlay','Voir la superposition'],apply:['Apply correction','Appliquer la correction'],profile:['02 / MOTION','02 / MOUVEMENT'],lineTitle:['Error across the movement','Erreur sur le mouvement'],pair:['Export comparison · CSV','Exporter la comparaison · CSV'],key:['Amber shows the current error and blue the proposed correction. A five-step search tests smaller angle changes across all 121 frames. The vertical line tracks playback.','Orange pour l’erreur actuelle et bleu pour la correction proposée. Cinq étapes testent des changements angulaires de plus en plus fins sur 121 images. Le trait vertical suit la lecture.']}
  for(const [key,pair] of Object.entries(labels))$(key).textContent=T(...pair)
  $('human').parentElement.querySelector('canvas').setAttribute('aria-label',T('Synthetic reference','Référence synthétique'))
  $('trace').setAttribute('aria-label',T('Mean position error over five seconds','Erreur moyenne de position sur cinq secondes'))
 }
 const key=[i,j,d].join('/')
 if(key!==cacheKey){fitClip(i,j,d);cacheKey=key}
 const C=sample(i,f,proposal,j)
 skeleton($('body'),A,a,0,A);skeleton($('bot'),B,a,1,A);skeleton($('fit'),C,a,2,A)
 $('readout').textContent=T('Current frame','Image actuelle')+' · '+series.map(s=>s[f].toFixed(1)).join(' → ')+' mm   /   '+d+'° → '+proposal+'°'
 $('apply').disabled=proposal===d
 const c=$('trace').getContext('2d'),top=Math.max(1,Math.ceil(Math.max(...series.flat())))
 c.clearRect(0,0,760,230);c.font='22px system-ui';c.fillStyle='#cee2ef';c.fillText(top+' mm',12,29);c.fillText('0',64,194)
 for(let t=0;t<=5;t++)c.fillText(t+' s',97+t*120,219)
 const x=n=>110+5*n,y=v=>185-156*v/top
 series.forEach((s,index)=>{c.strokeStyle=index?'#9cc9ff':'#ffba76';c.lineWidth=5;c.beginPath();s.forEach((v,n)=>c.lineTo(x(n),y(v)));c.stroke()})
 c.beginPath();c.moveTo(x(f),12);c.lineTo(x(f),191);c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke()
}
$('apply').onclick=()=>{$('angle').value=proposal;draw()}
$('pair').onclick=()=>{
 const rows=['pose,frame,time_s,segment,initial_offset_deg,proposed_offset_deg,initial_error_mm,proposed_error_mm']
 for(const f of frames)rows.push([poses[i].name[0],f,(f/24).toFixed(5),axes[+$('joint').value],$('angle').value,proposal,...series.map(s=>s[f].toFixed(4))].join(','))
 save('robot-it-v3-'+(i+1)+'.csv',rows.join('\r\n'),'text/csv')
}
initYoga()
