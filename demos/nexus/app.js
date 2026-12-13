"use strict";
const C=NexusCore, $=id=>document.getElementById(id);
let en=new URLSearchParams(location.search).get("lang")==="en", online=false, busy=false;
const key="nexus-v2-local";
function fresh(){return {docs:C.seed.map(d=>({id:d.id,name:d.name,text:d.text})),history:[]}}
let state=fresh();try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.docs)&&saved.docs.every(d=>d&&typeof d.id==="string"&&typeof d.name==="string"&&typeof d.text==="string")&&Array.isArray(saved.history)&&saved.history.every(h=>h&&typeof h.question==="string"&&typeof h.answer==="string"&&Array.isArray(h.sources)&&h.sources.every(s=>s&&typeof s.id==="string"&&typeof s.name==="string"&&typeof s.text==="string")))state=saved;}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const tr=(fr,english)=>en?english:fr;
function node(tag,text,cls){let el=document.createElement(tag);el.textContent=text||"";if(cls)el.className=cls;return el;}
function render(){
document.documentElement.lang=en?"en":"fr";$("lang").textContent=en?"FR":"EN";$("back").href="../../"+(en?"index-en.html":"index.html")+"#demos";
$("intro").textContent=tr("Analyse documentaire, recherche sourcée et orchestration de modules.","Document intelligence, source-grounded retrieval and module orchestration.");
$("uploadHint").textContent=tr("Importez un fichier TXT ou MD, ou explorez le corpus fictif.","Import a TXT or MD file, or explore the synthetic sample corpus.");
$("uploadText").textContent=tr("Importer un document","Import document");$("docsLabel").textContent=tr("Documents","Documents");
$("disclaimer").textContent=online?tr("Serveur Python connecté ; mode signalé dans les réponses.","Python server connected; response mode is labeled."):tr("Mode public : réponses extractives, sans LLM.","Public demo: extractive answers, no LLM.");
$("networkHint").textContent=tr("Trois modules sur vos sources. Visualisation 3D décorative.","Three modules over your sources. Decorative 3D visualization.");
$("question").placeholder=tr("Quels risques pour le lancement ?","What are the launch risks?");
$("docsCount").textContent=String(state.docs.length).padStart(2,"0");$("chunksCount").textContent=String(C.passages(state.docs).length).padStart(2,"0");$("queriesCount").textContent=String(state.history.length).padStart(2,"0");
$("documents").replaceChildren(...state.docs.map(d=>{let el=node("div","","doc");el.append(node("b",d.name),node("small",d.id+" · "+C.passages([d]).length+" passages"));return el;}));
$("suggestions").replaceChildren(...[tr("Quels risques pour le lancement ?","What are the launch risks?"),tr("Quel budget Atlas ?","What is the Atlas budget?"),tr("Quel objectif support ?","What is the support target?")].map(q=>{let b=node("button",q);b.type="button";b.onclick=()=>{$("question").value=q;submitQuestion()};return b;}));
const m=$("messages");m.replaceChildren();m.append(node("div",tr("✦ Bonjour. Posez une question à votre base de connaissances. Les extraits sources sont affichés avec chaque résultat.","✦ Welcome. Ask your knowledge base a question. Source excerpts appear with each result."),"message"));
for(const h of state.history){m.append(node("div",h.question,"message user"));let el=node("div","","message");el.append(node("small",h.mode||"EXTRACTIVE"),node("p",h.answer));for(const s of h.sources||[]){let a=node("div","","source");a.append(node("b","["+s.id+"] "+s.name),node("p",s.text));el.append(a);}m.append(el);}m.scrollTop=m.scrollHeight;
$("steps").replaceChildren(...["Retriever","Analyst","Verifier"].map((n,i)=>{let e=node("div","","step"+(state.history.length?" done":""));e.append(node("span",["▤","✦","◎"][i]),node("b",n),node("span",state.history.length?"DONE":"READY","state"));return e;}));
}
$("lang").onclick=()=>{en=!en;render()};
$("reset").onclick=()=>{if(busy)return;state=fresh();save();render()};
$("file").onchange=async()=>{let f=$("file").files[0];if(!f)return;try{if(!/\.(txt|md)$/i.test(f.name)||f.size>200000)throw Error(tr("Fichier TXT/MD de 200 Ko maximum.","TXT/MD up to 200 KB."));if(state.docs.length>=20)throw Error(tr("Maximum 20 documents.","Maximum 20 documents."));let t=(await (typeof f.text==="function"?f.text():new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("File read failed"));reader.readAsText(f)}))).trim();if(!t)throw Error(tr("Fichier vide.","Empty file."));state.docs.push({id:"U"+Date.now(),name:f.name,text:t});save();render();}catch(e){alert(e.message)}finally{$("file").value=""}};
async function submitQuestion(e){if(e)e.preventDefault();if(busy)return;let q=$("question").value.trim();if(!q)return;busy=true;let button=$("ask").querySelector("button");button.disabled=true;$("question").value="";let result;
try{if(online){let r=await fetch("api/ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q,docs:state.docs,language:en?"en":"fr"})});if(!r.ok)throw Error("Server error");result=await r.json();}else result={...C.answer(state.docs,q,en),mode:"EXTRACTIVE / LOCAL"};}catch{result={...C.answer(state.docs,q,en),mode:"EXTRACTIVE / FALLBACK"};}
state.history.push({question:q,...result});state.history=state.history.slice(-30);save();busy=false;button.disabled=false;render();}
$("ask").onsubmit=submitQuestion;
$("export").onclick=()=>{let blob=new Blob([JSON.stringify(state.history,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download="nexus-report.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
render();if(location.hostname==="localhost"||location.hostname==="127.0.0.1"){fetch("api/health").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.service==="nexus-v2"){online=true;$("mode").textContent="Python server";render()}}).catch(()=>{})}