const assert=require('node:assert')
eval(require('fs').readFileSync(__dirname+'/motion.js','utf8')+`
for(let j=0;j<3;j++){
 for(let gain of [.1,.45,.9]){
 const m=student(j),first=JSON.stringify(m.initial)
 for(let i=0;i<20;i++)m.practice(gain)
 assert.equal(JSON.stringify(m.initial),first)
 assert(m.log.every(e=>Number.isFinite(e.rmse))&&m.log.at(-1).rmse<m.log[0].rmse)
 if(gain===.45){console.log(j,[0,1,5,10,20].map(i=>m.log[i].rmse));assert(m.log[10].rmse<1)}
 }
}
`)
