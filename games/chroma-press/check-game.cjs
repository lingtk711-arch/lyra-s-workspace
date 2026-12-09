const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = fs.readFileSync(process.argv[2],'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const storage = new Map();
function launch(){
  const nodes = new Map();
  const element=()=>({style:{},append(){},replaceChildren(){},setAttribute(){},close(){},showModal(){}});
  const document={getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},createElement:element,createTextNode:String,querySelectorAll:()=>[],addEventListener(){}};
  const ctx=vm.createContext({document,structuredClone,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
  vm.runInContext(script,ctx);
  return code=>vm.runInContext(code,ctx);
}
let run=launch();
const snap=()=>run('JSON.stringify(state)');
const states=[snap()];
for(let i=0;i<7;i++){run('move(dirs.find(d=>slide(state.a,d).changed))'); states.push(snap());}
assert.equal(run('undoStack.length'),5);
run=launch();assert.equal(snap(),states[7]);
for(let i=6;i>=2;i--){run("el('undo').onclick()");assert.equal(snap(),states[i]);}
assert.equal(run("el('undo').disabled"),true);
const key=run('key'); storage.set(key,JSON.stringify({s:JSON.parse(states[1]),p:JSON.parse(states[0])}));
run=launch();run("el('undo').onclick()");assert.equal(snap(),states[0]);
run("el('reset').onclick()");assert.equal(run('undoStack.length'),0);
run("state.a=[2,...Array(15).fill(0)]; move('left')");assert.equal(run('undoStack.length'),0);
console.log('PASS: five-step cap, reload, exact snapshots including RNG, legacy save, reset and ineffective swipe.');
