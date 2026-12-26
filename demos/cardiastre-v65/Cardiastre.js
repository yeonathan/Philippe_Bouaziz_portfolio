// Cardiastre · Suivi fictif · Paramètre : 1, 2 ou 3 (+ en)
const options=String(args.widgetParameter||"").toLowerCase().split(/\s+/)
const en=options.includes("en")
const tr=(a,b)=>en?b:a
const cases=[["Suivi après stent · 64 ans|Post-stent follow-up · Age 64",[[141,87,82,81],[135,82,77,80],[137,84,76,80],[131,81,73,79]]],["Suivi de la tension · 57 ans|Blood pressure monitoring · Age 57",[[145,92,76,73],[139,89,80,72],[143,91,78,73],[146,90,81,74]]],["Réadaptation cardiaque · 71 ans|Cardiac rehabilitation · Age 71",[[126,74,87,68],[130,78,83,68],[125,72,81,69],[124,76,79,69]]]]
const base="https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v2/clinical.html?v=graph1&lang="+tr("fr","en")
let id=options.includes("3")?2:options.includes("2")?1:0
const profile=i=>cases[i][0].split("|")[+en]
const url=i=>base+"&profile="+(i+1)
if(config.runsInApp){
  const menu=new Alert()
  menu.title=tr("Suivi patient · Démo","Patient follow-up · Demo")
  menu.message=tr("Patients fictifs uniquement","Fictional patients only")
  cases.forEach((_,i)=>menu.addAction(profile(i)))
  menu.addAction(tr("Aperçu du widget","Widget preview"))
  menu.addCancelAction(tr("Fermer","Close"))
  const pick=await menu.presentSheet()
  if(pick>=0 && pick<3){
    id=pick
    await Safari.openInApp(url(id)+"#carnet",false)
  }
  if(pick===3) await build().presentMedium()
}else{
  Script.setWidget(build())
}
Script.complete()
function build(){
const visits=cases[id][1]
const [sys,dia,pulse,kg]=visits[3]
const follow=url(id),log=follow+"#carnet"
const family = config.widgetFamily || "medium"
const small = family === "small", large = family === "large"
const w = new ListWidget()
w.setPadding(13,14,13,14)
const g = new LinearGradient()
g.colors = [new Color("#0A1830"), new Color("#123E49")]
g.locations = [0,1]
w.backgroundGradient = g
w.url = log
const mint="#82F2D2", soft="#C2D8E9"
function row(url){
  const s=w.addStack()
  s.centerAlignContent()
  if(url && !small) s.url=url
  return s
}
function txt(s,value,size,color="#FFFFFF",bold=true){
  const label=s.addText(value)
  label.font=bold ? Font.boldSystemFont(size) : Font.systemFont(size)
  label.textColor=new Color(color)
  label.lineLimit=1
  label.minimumScaleFactor=0.68
}

const head=row(log)
txt(head,"♥ Cardiastre",small?14:16,"#FF9CAD")
head.addSpacer()
txt(head,tr("DÉMO","DEMO"),10,mint)
w.addSpacer()
txt(row(log),small?"SIM-0"+(id+1)+" · "+tr("Fictif","Fictional"):profile(id),small?12:14,soft)
w.addSpacer(4)
const measures=row(log)
txt(measures,sys+"/"+dia,small?21:24)
measures.addSpacer(4)
txt(measures,"mmHg",10,soft)
if(!small){
  measures.addSpacer()
  txt(measures,pulse+" bpm",15,mint)
  measures.addSpacer()
  txt(measures,kg+" kg",15)
}else txt(w,pulse+" bpm · "+kg+" kg",12,mint)
w.addSpacer()
if(!small){
  const graph=new DrawContext()
  const height=large?62:28
  graph.size=new Size(270,height)
  graph.opaque=false
  graph.respectScreenScale=true
  for(let k=0;k<2;k++){
    const color=new Color(k===0?"#FF9997":mint)
    const line=new Path()
    graph.setStrokeColor(color)
    graph.setFillColor(color)
    graph.setLineWidth(1.7)
    visits.forEach((v,i)=>{
      const x=5+i*86,y=3+(150-v[k])*(height-6)/85
      const pt=new Point(x,y)
      if(i===0) line.move(pt)
      else line.addLine(pt)
      graph.fillEllipse(new Rect(x-2.4,y-2.4,4.8,4.8))
    })
    graph.addPath(line)
    graph.strokePath()
  }
  const chart=row(log).addImage(graph.getImage())
  chart.imageSize=new Size(270,height)
  chart.applyFittingContentMode()
  if(large){
    const legend=row(log)
    txt(legend,tr("● Systolique","● Systolic"),11,"#FF9997")
    legend.addSpacer()
    txt(legend,tr("● Diastolique","● Diastolic"),11,mint)
  }
  w.addSpacer()
}
if(large){
  txt(w,tr("Consultations simulées · 2026","Simulated visits · 2026"),13,mint)
  for(let i=0;i<4;i++){
    w.addSpacer(4)
    const r=row(log),v=visits[i]
    txt(r,(8+id*3).toString().padStart(2,"0")+"/0"+(i+1),12,soft)
    r.addSpacer()
    txt(r,v[0]+"/"+v[1],13)
    r.addSpacer()
    txt(r,v[2]+" bpm",12)
    r.addSpacer()
    txt(r,v[3]+" kg",12)
  }
  w.addSpacer()
}
const foot=row(log)
txt(foot,small?tr("Voir le suivi ↗","Follow-up ↗"):tr("Carnet fictif · 4 visites ↗","Demo log · 4 visits ↗"),12,mint)
if(!small){
  foot.addSpacer()
  const action=foot.addStack()
  action.url=follow
  txt(action,tr("Suivi ↗","Trends ↗"),13,mint)
}
return w
}
