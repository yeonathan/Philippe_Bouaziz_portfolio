const assert=require('node:assert')
eval(require('fs').readFileSync(__dirname+'/model.js','utf8')+`
for(const r of [3,6,12,22,30])for(const c of [20,60,120])for(const b of [8,14,30]){
 const s=cycle(r,c/1000,b)
 assert(Math.abs(s.flow.reduce((a,x)=>a+x,0))<1e-8)
 assert(s.vt>0&&s.volume.every(v=>v>=0))
 const a=recover(s.volume,b,false)
 assert(a.r===r&&a.c===c&&a.matches===1)
}
console.log('45 clean cases passed. Default shape ties:',recover(cycle(12,.06,14).volume,14,true).matches)
`)
