const assert=require('node:assert')
eval(require('fs').readFileSync(__dirname+'/learn.js','utf8')+`
for(const j of jobs){
 const l=learner(j)
 for(let i=0;i<300;i++)l.episode()
 const before=JSON.stringify(l.q),test=l.episode(false)
 assert.equal(before,JSON.stringify(l.q));assert.equal(l.history.length,300)
 assert(test.success)
 assert(test.path.every(x=>!j.blocks.includes(x.pos)))
 console.log(l.history[0].steps,test.steps,test.bumps)
}
`)
