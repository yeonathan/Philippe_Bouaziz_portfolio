const assert=require("node:assert/strict"), C=require("./core.js");
assert.equal(C.seed.length,6);
assert.ok(C.search(C.seed,"budget prévisionnel",false).some(s=>s.docId==="D3"));
assert.equal(C.search(C.seed,"astronomie",false).length,0);
assert.equal(C.scenario(C.seed,false).length,4);
assert.ok(C.scenario(C.seed,false)[0].value.includes("6"));
assert.ok(C.compare(C.seed,"D1","D4",false).note.includes("validation"));
assert.ok(C.search([...C.seed,{id:"U1",name:"Orion",text:"Orion coûte 800 CHF."}],"Orion",false).some(s=>s.docId==="U1"));
console.log("NEXUS V3 tests passed");