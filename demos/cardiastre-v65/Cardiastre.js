// Cardiastre V65 — Scriptable, iPhone
// Paramètre facultatif : 42.6, 56.8 ou 71 (mL/min), ajouter en pour anglais.
const opt = String(args.widgetParameter || "").toLowerCase().replace(",", ".").split(/\s+/)
const en = opt.includes("en")
const tr = (fr,eng) => en ? eng : fr
const idx = opt.includes("42.6") ? 0 : opt.includes("71") || opt.includes("71.0") ? 2 : 1
const fmt = (n,k=2) => n.toFixed(k).replace(".",tr(",","."))
const flow = fmt([42.6,56.8,71][idx],1)
const root = "https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v65/"
const link = file => root + file + ".html?lang=" + tr("fr","en")
const lab = link("research"), cases = link("validation"), df = cases+"#define-flow"
const family = config.widgetFamily || "medium"
const small = family === "small", large = family === "large"
const w = new ListWidget()
w.setPadding(13,14,13,14)
const g = new LinearGradient()
g.colors = [new Color("#0A1830"), new Color("#123E49")]
g.locations = [0,1]
w.backgroundGradient = g
w.url = small ? link("index") : lab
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
const top=row(link("index"))
const icon=top.addImage(SFSymbol.named("heart.fill").image)
icon.imageSize=new Size(15,15)
icon.tintColor=new Color("#FF8599")
top.addSpacer(6)
txt(top,"Cardiastre",16)
top.addSpacer()
txt(top,"V65",11,mint)
w.addSpacer()
if(small){
  txt(w,"PINN 1D",21)
  txt(w,tr("34 cas publiés","34 published cases"),12,soft,false)
  w.addSpacer()
  txt(w,tr("Simulateur ↗","Simulator ↗"),13,mint)
} else {
  txt(row(cases),tr("PINN 1D  ·  Erreur absolue moyenne de CFR","1D PINN  ·  Mean absolute CFR error"),12,soft)
  w.addSpacer(5)
  const metrics=row(cases)
  txt(metrics,"Morris  "+fmt(0.5278,3),16)
  metrics.addSpacer()
  txt(metrics,"Tar  "+fmt(0.6530,3),16)
  w.addSpacer()
  const head=row(df)
  txt(head,"DEFINE-FLOW",12,mint)
  head.addSpacer()
  txt(head,tr("312 vaisseaux · 4 groupes","312 vessels · 4 groups"),11,soft)
  if(large){
    // Published group means and precomputed estimates from Cardiastre.
    const groups=[
      [tr("Fonctionnel","Functional"),1.9,1.722301,1.781977,1.844650],
      [tr("Structurel","Structural"),1.8,1.857012,1.953589,1.982072],
      [tr("Référence","Reference"),2.8,1.754414,1.816269,1.815761],
      [tr("hMR élevée","High hMR"),2.9,1.786211,1.780017,1.851065]]
    w.addSpacer(7)
    txt(row(df),tr("Débit supposé","Assumed flow")+" · "+flow+" mL/min",12,soft,false)
    w.addSpacer(6)
    const labels=row(df)
    txt(labels,tr("Groupe","Group"),11,soft)
    labels.addSpacer()
    txt(labels,tr("CFR publiée   /   PINN","Published CFR   /   PINN"),11,soft)
    for(const a of groups){
      w.addSpacer(5)
      const line=row(df)
      txt(line,a[0],13)
      line.addSpacer()
      txt(line,fmt(a[1])+"    /    "+fmt(a[2+idx]),13,mint)
    }
    w.addSpacer()
    txt(row(link("index")),tr("Ouvrir le simulateur ↗","Open simulator ↗"),13,mint)
  }
  w.addSpacer()
  const end=row(lab)
  txt(end,tr("Laboratoire ↗","Research lab ↗"),13,mint)
  end.addSpacer()
  txt(end,tr("Recherche uniquement","Research only"),10,soft,false)
}
Script.setWidget(w)
if(config.runsInApp) await w.presentMedium()
Script.complete()
