const studies=[
['BirdNET · Kahl et al. (2021)','https://doi.org/10.1016/j.ecoinf.2021.101236','Oiseaux · audio annoté|Birds · labeled audio','Réseau convolutif supervisé sur spectrogrammes|Supervised convolutional network on spectrograms','Identifier des espèces. Une classe ne donne pas le sens du chant.|Identify species. A class label cannot explain a song’s meaning.'],
['Allen et al. (2021)','https://doi.org/10.3389/fmars.2021.607321','Baleine à bosse · hydrophones|Humpback whale · hydrophones','Réseau convolutif entraîné à détecter le chant|Convolutional network trained to detect song','Repérer des passages chantés dans de longues archives. Vérifier les faux positifs selon le site.|Find song in long archives. Check false positives across sites.'],
['CETI · Sharma et al. (2024)','https://doi.org/10.1038/s41467-024-47221-8','Cachalots · séquences de clics|Sperm whales · click sequences','Analyse des intervalles, du tempo et du contexte des échanges|Analysis of intervals, tempo and conversational context','Décrire les variations rythmiques des codas. Le cachalot est distinct de la baleine à bosse étudiée ici.|Describe rhythmic variation in codas. Sperm whales differ from the humpbacks studied here.'],
['BEANS · Earth Species Project','https://arxiv.org/abs/2210.12300','Sons de plusieurs espèces|Multiple species','Banc d’essai de modèles de classification et de détection|Benchmark for classification and detection models','Comparer des méthodes sur les mêmes tâches. Les résultats dépendent du corpus.|Compare methods on matched tasks. Results depend on the dataset.'],
['Springer et al. (2016)','https://doi.org/10.1109/TBME.2015.2475278','Phonocardiogrammes · 112 patients|Phonocardiograms · 112 patients','Régression logistique, modèle semi-markovien caché et décodage de Viterbi|Logistic regression, hidden semi-Markov model and Viterbi decoding','Segmenter S1 et S2 en tenant compte des durées. F1 moyen publié de 95,63 % pour cette segmentation.|Segment S1 and S2 using duration constraints. Reported mean F1 of 95.63% for this segmentation.'],
['EchoNet-Dynamic · Ouyang et al. (2020)','https://doi.org/10.1038/s41586-020-2145-8','Échographies cardiaques vidéo|Cardiac ultrasound videos','Segmentation du ventricule gauche et réseau convolutif 3D sur la vidéo|Left ventricular segmentation and 3D video convolutional network','Estimer la fraction d’éjection par battement. Cette méthode nécessite des images échographiques.|Estimate ejection fraction per beat. This method requires ultrasound images.']
]
$('papers').innerHTML=studies.map(([name,url,...cells])=>'<tr><td><a href="'+url+'">'+name+'</a></td>'+cells.map((s,i)=>'<td data-label="'+T(['Signal|Signal','Stratégie|Strategy','Résultat et limite|Outcome and limit'][i])+'">'+T(s)+'</td>').join('')+'</tr>').join('')
function clocks(){
 const r=+$('path').value,b=+$('rate').value
 $('lengthVal').textContent=r+' m'
 $('rateVal').textContent=b+' bpm'
 const delay=2000*r/1500,cycle=60000/b
 $('echoTime').textContent=Math.round(delay)+' ms'
 $('beatTime').textContent=Math.round(cycle)+' ms'
 const g=$('signals').getContext('2d')
 g.clearRect(0,0,900,450)
 g.font='32px system-ui'
 for(const [y,color,title] of [[120,'#78ebd4',T('Appel et écho|Call and echo')],[320,'#ffb595',T('Bruits cardiaques|Heart sounds')]]){
 g.fillStyle=color;g.fillText(title,30,y-76)
 g.strokeStyle='#38556b';g.beginPath();g.moveTo(40,y);g.lineTo(860,y);g.stroke()
 function burst(t,h,label){
 const x=40+820*t/2400
 g.fillText(label,x-13,y+54)
 g.strokeStyle=color;g.lineWidth=3;g.beginPath()
 for(let j=0;j<=30;j++)g.lineTo(x+j,y+h*Math.sin(j*1.5)*Math.exp(-j/10))
 g.stroke()
 }
 if(y===120){burst(0,70,'1');burst(delay,36,'2')}
 else for(let t=0;t<2300;t+=cycle){burst(t,70,'S1');if(t+.36*cycle<2300)burst(t+.36*cycle,48,'S2')}
 }
 g.fillStyle='#ccdae8';g.fillText('0 s',30,434);g.fillText('1 s',374,434);g.fillText('2 s',715,434)
}
$('path').oninput=$('rate').oninput=clocks
clocks()
