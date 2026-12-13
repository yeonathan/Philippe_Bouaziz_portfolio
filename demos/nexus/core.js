/* Shared offline retrieval, no external dependencies. */
(function(root){
"use strict";
const seed=[
{id:"D1",name:"Launch brief",text:"Le lancement du produit Atlas est prévu le 18 janvier 2027. Le budget de lancement est de 120 000 CHF. L'équipe doit valider la conformité avant la mise en production.\n\nAtlas product launch is scheduled for 18 January 2027. The launch budget is CHF 120,000. Compliance must be approved before production."},
{id:"D2",name:"Risk register",text:"Les risques du lancement Atlas sont le retard du fournisseur et les incidents de sécurité. Actions : prévoir un fournisseur de secours et effectuer un audit de sécurité.\n\nAtlas launch risks are supplier delays and security incidents. Actions: prepare a backup supplier and conduct a security audit."},
{id:"D3",name:"Operations review",text:"Le délai moyen de réponse du support est de 4 heures. L'objectif est de 2 heures. La satisfaction client est de 89 %.\n\nAverage support response time is 4 hours. The target is 2 hours. Customer satisfaction is 89 percent."}
];
const stop=new Set("les des une un le la de du en et pour par sur est sont dans quel quels quelle quelles que qui au aux how what which the is are for of to and in a an with do does tell me".split(" "));
function tokens(s){return (s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z0-9]+/g)||[]).filter(x=>x.length>1&&!stop.has(x));}
function passages(docs){return docs.flatMap(d=>d.text.split(/\n\s*\n/).flatMap(p=>{let w=p.trim().split(/\s+/);return Array.from({length:Math.ceil(w.length/90)},(_,i)=>w.slice(i*90,(i+1)*90).join(" "));}).filter(Boolean).map((text,i)=>({id:d.id+":"+(i+1),name:d.name,text}))); }
function search(docs,query){let q=[...new Set(tokens(query))];return passages(docs).map(p=>{let t=tokens(p.text+" "+p.name);let set=new Set(t);let score=q.reduce((a,k)=>a+(set.has(k)?1:0),0);return {...p,score};}).filter(p=>p.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,3);}
function answer(docs,question,en=false){let sources=search(docs,question);return {sources,answer:sources.length?(en?"Relevant passages from your documents:":"Passages pertinents de vos documents :"):(en?"No matching source. Try a more specific question.":"Aucune source correspondante. Essayez une question plus précise."),steps:["Retriever","Analyst","Verifier"]};}
root.NexusCore={seed,tokens,passages,search,answer};
if(typeof module!=="undefined")module.exports=root.NexusCore;
})(typeof globalThis!=="undefined"?globalThis:this);