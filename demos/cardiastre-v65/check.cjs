const fs=require('fs'),assert=require('node:assert')
eval(['pinn.js','inverse.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
let tests=0,es=0,er=0
for(let s of [15,35,55,65,75,85])for(let r of [.35,.7,1,1.25])for(let seed=1;seed<=5;seed++){
 const data=observe(s,r,.02,seed)
 const a=invert(data,2,.02)
 assert(a.near.length&&Number.isFinite(a.test))
 es+=Math.abs(a.best.s-s);er+=Math.abs(a.best.r-r);tests++
 if(seed===1){
 const clean=invert(observe(s,r,0,1),2,0)
 assert.equal(clean.best.s,s);assert.equal(clean.best.r,r)
 const alt=data.map((t,i)=>i%2?{...t,q:10,d:20}:t)
 assert.deepEqual(invert(alt,2,.02).best,a.best)
 }
}
console.log(tests,es/tests,er/tests)
for(let m of [0,1,2]){let a=invert(observe(65,.85,.02,65),m,.02);console.log(a.best,a.near.length,a.test)}
`)
