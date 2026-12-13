const assert=require("node:assert/strict");
const C=require("./core.js");
assert.equal(C.passages(C.seed).length,6);
assert.equal(C.search(C.seed,"budget Atlas")[0].id,"D1:1");
assert.equal(C.search(C.seed,"supplier delays")[0].id,"D2:2");
assert.equal(C.search(C.seed,"astronomie").length,0);
assert.equal(C.answer(C.seed,"astronomie").sources.length,0);
console.log("NEXUS core tests passed");