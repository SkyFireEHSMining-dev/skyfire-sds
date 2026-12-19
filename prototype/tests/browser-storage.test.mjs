import test from 'node:test';
import assert from 'node:assert/strict';
// Use a real model with DOM and storage stubs; this is not a physical-device test.
test('submitted fictional reports survive reload; local receipt remains local until explicit retry',async()=>{
 const original={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage};
 const data=new Map(), fields={}, listeners=new Map();
 const root={innerHTML:'',addEventListener(name,fn){listeners.set(name,fn);}};
 globalThis.document={getElementById(id){return id==='app'?root:fields[id]||null;}};
 globalThis.window={scrollTo(){},requestAnimationFrame(cb){cb();},addEventListener(){},confirm(){return true;}};
 globalThis.localStorage={getItem(k){return data.get(k)??null;},setItem(k,v){data.set(k,v);}};
 const click=(action,dataset={})=>listeners.get('click')({target:{closest(sel){return sel==='[data-action]'?{dataset:{action,...dataset}}:null;}}});
 const set=(id,value)=>fields[id]={value};
 const saved=()=>JSON.parse([...data.values()][0]).state;
 try{
  await import('../app.mjs?storage-test=1');
  click('toggle-network');
  click('g-category',{id:'New or Unlisted Chemical'});
  set('g-category','New or Unlisted Chemical');set('g-area','Unknown area');set('g-media','unavailable');set('g-reporter','QA fictional worker');set('g-product-name','Fictional label 123');
  click('g-submit');
  assert.match(root.innerHTML,/Saved locally — not yet received/);
  assert.equal(saved().reports[0].status,'local');
  assert.equal(saved().reports[0].receivedAt,null);
  const clientId=saved().reports[0].clientId;
  await import('../app.mjs?storage-test=2');
  click('nav',{page:'concern-list',filter:'mine'});
  assert.match(root.innerHTML,/Fictional label 123/);
  assert.match(root.innerHTML,/Saved locally — not yet received/);
  click('toggle-network');
  assert.equal(saved().reports[0].status,'received');
  assert.equal(saved().reports.filter(r=>r.clientId===clientId).length,1);
  assert.match(saved().reports[0].receivedAt,/simulated/);
  click('reset');
  assert.equal(saved().reports.length,1);
 }finally{globalThis.document=original.document;globalThis.window=original.window;globalThis.localStorage=original.localStorage;}
});
