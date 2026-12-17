const $=id=>document.getElementById(id)
let fr=new URLSearchParams(location.search).get('lang')==='fr',category=new URLSearchParams(location.search).get('topic')==='Drugs'?'Drugs':'All',limit=12,results=[]
const t=(a,b)=>fr?b:a
const areas={All:['All','Tout'],Drugs:['Drug effects','Effets des médicaments'],Coronary:['Coronary flow','Débit coronaire'],Anatomy:['Vascular anatomy','Anatomie vasculaire'],Models:['Simulation','Simulation'],ECG:['ECG & rhythm','ECG et rythme'],Waves:['Waveforms','Signaux'],Imaging:['Imaging','Imagerie'],Outcomes:['Cohorts','Cohortes'],Molecular:['Molecular','Moléculaire']}
const access={All:['All access types','Tous les accès'],Open:['Open','Ouvert'],Terms:['Check terms','Conditions à vérifier'],Controlled:['Controlled','Contrôlé'],Review:['Contributor review','Examen par le déposant']}
const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-_]/g,' ')
function make(tag,txt){let e=document.createElement(tag);e.textContent=txt;return e}
function render(){
 const params=new URLSearchParams({lang:t('en','fr')})
 if(category==='Drugs')params.set('topic','Drugs')
 history.replaceState(null,'','?'+params)
 $('lead').textContent=category==='Drugs'?t('Explore cell experiments, animal tissue, human ECGs and clinical studies. These resources do not validate Cardiastre’s assumed rate change.','Explorez cellules, tissus animaux, ECG humains et études cliniques. Ces ressources ne valident pas la variation de fréquence supposée par Cardiastre.'):$('lead').dataset.default
 $('sim').href='../cardiastre-v2/index.html?lang='+t('en','fr')+(category==='Drugs'?'#drugs':'')

 const words=norm($('q').value.trim()).split(/\s+/)
 results=datasets.filter(d=>(category==='All'||category===d.category||(category==='Drugs'&&/ecgrdvq|ecgdmmld/.test(d.url)))&&($('access').value==='All'||$('access').value===d.access)&&words.every(w=>norm([d.name,d.en,d.fr,d.url,d.source,...areas[d.category]].join(' ')).includes(w)))
 $('count').textContent=results.length+' / '+datasets.length+t(' resources',' ressources')
 $('cards').replaceChildren()
 results.slice(0,limit).forEach(d=>{
 const card=make('article',''),row=make('div',''),badge=make('span',t(...access[d.access]))
 if(d.access!=='Open')badge.className='limited'
 row.className='meta';row.append(t(...areas[d.category]),badge)
 const url=make('a',d.source+' ↗');url.href=d.url;url.target='_blank';url.rel='noopener';url.setAttribute('aria-label',d.source+' · '+d.name)
 card.append(row,make('h2',d.name),make('p',fr?d.fr:d.en),url)
 $('cards').append(card)
 })
 if(!results.length)$('cards').append(make('p',t('No match. Try a broader search or clear the filters.','Aucun résultat. Essayez un terme plus général ou effacez les filtres.')))
 $('more').hidden=results.length<=limit;$('csv').disabled=!results.length
}
function reset(){limit=12;render()}
function translate(){
 document.documentElement.lang=t('en','fr');$('lang').textContent=t('FR','EN')
 const l=document.documentElement.lang
 $('sim').textContent=t('V2 simulator','Simulateur V2');$('sim').href='../cardiastre-v2/index.html?lang='+l
 $('inv').href=$('sim').href+'#v65'
 $('portfolio').href='https://yeonathan.github.io/Philippe_Bouaziz_portfolio/portfolio-v2'+t('-en','')+'.html#cardiastre'
 $('title').textContent=t('Cardiovascular data atlas','Atlas des données cardiovasculaires')
 document.title='Cardiastre · '+$('title').textContent
 $('lead').textContent=t('Find data for coronary flow, cardiac imaging and beat prediction. Start with DEFINE-FLOW for pressure and flow, or MIT-BIH to reproduce the rhythm benchmark.','Explorez les données de débit coronaire, d’imagerie et de rythme. Commencez par DEFINE-FLOW pour la pression et le débit, ou MIT-BIH pour reproduire le test de rythme.')
 $('lead').dataset.default=$('lead').textContent
 $('stats').innerHTML='<span><b>'+datasets.length+'</b> '+t('resources','ressources')+'</span><span><b>'+datasets.filter(d=>d.access==='Open').length+'</b> '+t('open','ouvertes')+'</span><span><b>'+(Object.keys(areas).length-1)+'</b> '+t('topics','thèmes')+'</span>'
 $('q').placeholder=t('Search FFR, ECG, MRI, MESA…','Rechercher FFR, ECG, IRM, MESA…');$('q').setAttribute('aria-label',$('q').placeholder)
 const chosen=$('access').value||'All';$('access').replaceChildren()
 for(const [k,v] of Object.entries(access))$('access').add(new Option(t(...v),k))
 $('access').value=chosen;$('access').setAttribute('aria-label',t('Data access','Accès aux données'))
 $('topics').replaceChildren()
 for(const [key,pair] of Object.entries(areas)){
 const b=make('button',t(...pair));b.setAttribute('aria-pressed',category===key)
 b.onclick=()=>{category=key;for(const btn of $('topics').children)btn.setAttribute('aria-pressed',btn===b);reset()}
 $('topics').append(b)
 }
 $('clear').textContent=t('Clear filters','Effacer les filtres')
 $('more').textContent=t('Show more','Afficher la suite')
 $('csv').textContent=t('Export results ↓','Exporter les résultats ↓')
 $('method').textContent=t('Coverage, access and limitations','Périmètre, accès et limites')
 $('scope').textContent=t('Selected datasets, derived subsets and research collections. We searched PhysioNet, DataCite and institutional catalogs. Records can overlap and the list is not exhaustive. Titles follow their sources.','Sélection de jeux, de sous-ensembles et de collections issus de PhysioNet, DataCite et de catalogues institutionnels. Les ressources peuvent se chevaucher. La liste est non exhaustive. Les titres restent ceux des sources.')
 $('rules').textContent=t('Open resources may still require attribution or registration. Controlled access can require training and a data agreement. Check provider terms before reuse. Export downloads metadata only.','Un accès ouvert peut exiger une attribution ou une inscription. Un accès contrôlé peut nécessiter une formation et un accord. Vérifiez les conditions de réutilisation. L’export contient uniquement les métadonnées.')
 $('limit').textContent=t('The first three Dryad file lists were checked. Signal-level contents and synchronization remain unverified. ECG timing does not validate coronary pressure or flow. Cardiastre is an educational simulator.','Les listes de fichiers des trois premières fiches Dryad ont été vérifiées. Le contenu détaillé des signaux et leur synchronisation restent à contrôler. Les intervalles ECG ne valident pas la pression ou le débit coronaire. Cardiastre est pédagogique.')
 $('notice').textContent=t('No patient records hosted here.','Aucun dossier patient hébergé ici.')
 $('top').textContent=t('Back to top ↑','Retour en haut ↑');render()
}
$('lang').onclick=()=>{fr=!fr;history.replaceState(null,'','?lang='+t('en','fr'));translate()}
$('more').onclick=()=>{limit+=12;render()}
$('clear').onclick=()=>{category='All';limit=12;$('q').value='';$('access').value='All';translate()}
$('q').oninput=reset;$('access').onchange=reset
$('csv').onclick=()=>{
 const lines=[Object.keys(datasets[0]),...results.map(d=>Object.values(d))]
 const file=lines.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',file],{type:'text/csv'}));a.download='cardiastre-catalogue.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
translate()
