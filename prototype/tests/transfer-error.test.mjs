import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(rootDir, 'index.html'), 'utf8');
const appSource = readFileSync(resolve(rootDir, 'app.mjs'), 'utf8');
const sw = readFileSync(resolve(rootDir, 'service-worker.js'), 'utf8');
const modelSource = readFileSync(resolve(rootDir, 'model.mjs'), 'utf8');

test('app and model share a cache-busted release rather than stale unversioned model', () => {
  assert.match(html, /app\.mjs\?v=skyfire-worker-review-v2/);
  assert.match(appSource, /from '\.\/model\.mjs\?v=skyfire-worker-review-v2'/);
  assert.match(sw, /'\.\/app\.mjs\?v=skyfire-worker-review-v2'/);
  assert.match(sw, /'\.\/model\.mjs\?v=skyfire-worker-review-v2'/);
  assert.match(sw, /v0\.1-worker-review-2/);
  assert.match(sw, /Code modules use network-first online/);
  assert.doesNotMatch(modelSource, /Select an eligible report and outcome\./,
    'stale model returns an obsolete outcome error for new transfer workflow');
});

test('validation failure keeps typed transfer fields and a later retry creates an OPEN action', async () => {
  const oldDocument=globalThis.document;
  const oldWindow=globalThis.window;
  const listeners=new Map();
  const root={innerHTML:'',addEventListener(type,fn){listeners.set(type,fn);}};
  const fields={
    'triage-use':{value:'unknown'},'triage-note':{value:'Fictional shop check'},
    'follow-up-owner':{value:'Demo Supervisor'},'follow-up-description':{value:'Short'},
    'close-outcome':{value:''},'closure-evidence':{value:''}
  };
  globalThis.document={getElementById(id){return id==='app'?root:(fields[id]||null);}};
  globalThis.window={scrollTo(){},requestAnimationFrame(cb){cb();},addEventListener(){},confirm(){return true;}};
  const click=(action,data={})=>listeners.get('click')({
    target:{closest(sel){return sel==='[data-action]'?{dataset:{action,...data}}:null;}}
  });
  const change=(id,value)=>listeners.get('change')({target:{id,value}});
  try {
    await import(`../app.mjs?transfer-error-test=${Date.now()}`);
    change('role-switch','admin');
    click('nav',{page:'queue'});
    click('open-queue-report',{id:'R-001'});
    click('open-queue-triage');
    click('triage-report',{id:'R-001'});
    change('closure-mode','transferred');
    click('resolve-report',{id:'R-001'}); // Too-short description is rejected.
    assert.match(root.innerHTML, /Describe the outstanding safety verification/);
    assert.match(root.innerHTML, /value="Demo Supervisor"/);
    assert.match(root.innerHTML, />Short<\/textarea>/);
    assert.match(root.innerHTML, /role="alert"/);
    fields['follow-up-description'].value=
      'Verify fictional cleaner location and use in the maintenance shop.';
    click('resolve-report',{id:'R-001'});
    assert.match(root.innerHTML, /Safety follow-up still OPEN/);
    assert.match(root.innerHTML, /A-001/);
    assert.match(root.innerHTML, /Use authorization unconfirmed/);
  } finally {
    globalThis.document=oldDocument;
    globalThis.window=oldWindow;
  }
});
