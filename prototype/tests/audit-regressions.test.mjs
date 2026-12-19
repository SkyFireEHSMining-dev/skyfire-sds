import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createDemoState, findProduct, authorizationAt, searchProducts, submitConcern, reviewConcern,
 assignConcern, submitConcernFindings, closeConcern, concernClosureBlockers, concernStage,
 returnConcern, publishDemoRevision, synchronizeDemoDevice, confirmDemoBinder, setConnection,
 casePermissions, grantCaseCoverage
} from '../model.mjs';

const review={useState:'unknown',risk:'no',note:'Verify the actual chemical and location.'};
const findings={findings:'Fictional field investigation.',actions:'Fictional actions recorded.',evidence:'Fictional inspection record F-1.',useState:'in-use',outstanding:'no'};
const checks=[true,true,true];
const input={category:'Chemical Use or Location',siteId:'cinder',area:'Maintenance Shop',productId:'chem-002',reporter:'Demo Reporter',reportedUse:'in-use'};
function begin(data={},state=createDemoState()){
 const {state:s,report}=submitConcern(state,{...input,...data});
 let a={...s,role:'admin'};
 a=reviewConcern(a,report.id,review);a=assignConcern(a,report.id,{self:true,description:'Complete the fictional investigation.'});
 return {s:a,id:report.id};
}
const record=(s,id)=>s.reports.find(r=>r.id===id);

test('A03: authorization never crosses area or task boundaries; original reported area retained',()=>{
 let {s,id}=begin();
 const p=findProduct(s,'chem-002');
 assert.equal(authorizationAt(p,'cinder','Processing'),'approved');
 assert.equal(authorizationAt(p,'cinder','Maintenance Shop'),'not-assigned');
 assert.equal(authorizationAt(p,'cinder','Unknown area'),'unknown-area');
 s=submitConcernFindings(s,id,findings);
 assert.throws(()=>closeConcern(s,id,{checks}),/authorization is unresolved/);
 s=returnConcern(s,id,'Verify the actual location.');
 s=submitConcernFindings(s,id,{...findings,verifiedArea:'Processing'});
 assert.equal(record(s,id).area,'Maintenance Shop');
 assert.equal(record(s,id).caseFlow.findings.verifiedArea,'Processing');
 s=closeConcern(s,id,{checks});assert.equal(concernStage(s,record(s,id)),'closed');
 const scoped={...p,assignments:[{siteId:'cinder',area:'Processing',authorization:'approved',task:'task-a'}]};
 assert.equal(authorizationAt(scoped,'cinder','Processing'),'unconfirmed');
 assert.equal(authorizationAt(scoped,'cinder','Processing','task-b'),'unconfirmed');
 assert.equal(authorizationAt(scoped,'cinder','Processing','task-a'),'approved');
});
test('A04: missing document cannot close on generic checkboxes or wrong/superseded revision',()=>{
 let {s,id}=begin({category:'Missing or Incorrect SDS',area:'Processing'});
 const doc={...findings,useState:'not-applicable'};
 s=submitConcernFindings(s,id,doc);
 assert.throws(()=>closeConcern(s,id,{checks}),/current matching fictional revision/);
 s=returnConcern(s,id,'Verify the matching revision.');
 s=submitConcernFindings(s,id,{...doc,documentResolution:'current-fixture',revisionId:'r1'});
 s=publishDemoRevision(s,'chem-002',{classifiedAs:'routine',fixtureChecked:true}).state;
 assert.throws(()=>closeConcern(s,id,{checks}),/current matching fictional revision/);
 s=returnConcern(s,id,'Newer revision published.');
 s=submitConcernFindings(s,id,{...doc,documentResolution:'current-fixture',revisionId:'r2'});
 assert.deepEqual(concernClosureBlockers(s,record(s,id)),[]);
 s=closeConcern(s,id,{checks});assert.equal(record(s,id).status,'resolved');
});
test('A04: absence of an assigned chemical does not resolve missing document',()=>{
 let {s,id}=begin({category:'Missing or Incorrect SDS',area:'Processing'});
 s=submitConcernFindings(s,id,{...findings,useState:'not-found',documentResolution:'not-present'});
 assert.throws(()=>closeConcern(s,id,{checks}),/document concern/);
});
test('Unidentified chemical stays open if still present and unidentified',()=>{
 let {s,id}=begin({category:'New or Unlisted Chemical',productId:'',media:'unavailable'});
 s=submitConcernFindings(s,id,{...findings,useState:'stored'});
 assert.throws(()=>closeConcern(s,id,{checks}),/Identify and link/);
 s=returnConcern(s,id,'Identify actual product.');
 s=submitConcernFindings(s,id,{...findings,useState:'stored',verifiedProductId:'chem-001'});
 s=closeConcern(s,id,{checks});assert.equal(record(s,id).status,'resolved');
});
test('A05/A10: distribution is site device and per-area binder, exact current revision and no fabricated old receipt',()=>{
 let s=createDemoState();s.role='admin';
 findProduct(s,'chem-001').assignments.push({siteId:'cinder',area:'Processing',authorization:'unconfirmed'});
 s=publishDemoRevision(s,'chem-001',{classifiedAs:'routine',fixtureChecked:true}).state;
 const old=s.distribution.map(d=>d.id);
 assert.equal(old.length,5);assert.equal(new Set(old).size,5);
 s=publishDemoRevision(s,'chem-001',{classifiedAs:'significant',fixtureChecked:true}).state;
 assert.equal(s.distribution.filter(d=>d.status==='superseded').length,5);
 s=synchronizeDemoDevice(s,'chem-001','cinder');
 assert.equal(s.cache.cinder['chem-001'],'r4');
 assert.equal(s.distribution.filter(d=>d.status==='confirmed').length,1);
 assert.equal(s.distribution.find(d=>d.status==='confirmed').confirmedVersionId,'r4');
 const oldBinder=s.distribution.find(d=>d.type==='binder'&&d.versionId==='r3');
 assert.throws(()=>confirmDemoBinder(s,oldBinder.id),/pending current/);
 const binder=s.distribution.find(d=>d.type==='binder'&&d.versionId==='r4'&&d.siteId==='cinder'&&d.area==='Processing');
 s=confirmDemoBinder(s,binder.id);
 assert.equal(s.distribution.filter(d=>d.status==='confirmed').length,2);
 assert.equal(s.distribution.filter(d=>d.status==='pending').length,3);
 assert.throws(()=>synchronizeDemoDevice(s,'chem-001','invalid'),/Unknown site/);
});
test('A08: invalid location and use state are rejected; unknown area routed centrally',()=>{
 let s=createDemoState();
 assert.throws(()=>submitConcern(s,{...input,area:'Nonexistent Shop'}),/work area/);
 assert.throws(()=>submitConcern(s,{...input,reportedUse:'approved'}),/use state/);
 s={...s,role:'admin'};
 s=grantCaseCoverage(s,{person:'supervisor',siteId:'cinder',area:'',permissions:['review','investigate'],expiresAt:Date.now()+60000,reason:'Fictional shift coverage.'});
 assert.equal(casePermissions(s,'review','cinder','Unknown area','supervisor'),false);
 let c=begin({area:'Unknown area'},s);
 c.s=submitConcernFindings(c.s,c.id,{...findings,useState:'stored'});
 assert.throws(()=>closeConcern(c.s,c.id,{checks}),/actual work area/);
});
test('A09: urgent or uncertain review requires explicit direct communication acknowledgement',()=>{
 let {state:s,report}=submitConcern(createDemoState(),input);s.role='admin';
 const urgent={...review,risk:'uncertain',response:'Contacted fictional supervision.'};
 assert.throws(()=>reviewConcern(s,report.id,urgent),/direct fictional communication/);
 s=reviewConcern(s,report.id,{...urgent,directContact:true});
 assert.equal(record(s,report.id).triage.directContact,true);
});
test('Lookup matches punctuation-insensitive codes and multiple terms; current site first',()=>{
 const s=createDemoState();
 assert.deepEqual(searchProducts(s,'hx8','cinder').map(p=>p.id),['chem-002']);
 assert.deepEqual(searchProducts(s,'exampleworks cleaner','cinder').map(p=>p.id),['chem-001']);
 assert.deepEqual(searchProducts(s,'','silver').map(p=>p.id).sort(),['chem-001','chem-003']);
 assert.deepEqual(searchProducts(s,'AR-9','cinder').map(p=>p.id),['chem-003']);
 assert.deepEqual(searchProducts(s,'no matched chemical','cinder'),[]);
});

test('register separates identity, document, presence and approval; duplicate identity rejected',async()=>{
 const {registerDemoProduct,recordDemoArea,versionForDisplay}=await import('../model.mjs');
 let s=createDemoState();
 const identity={name:'Fictional Product',manufacturer:'Fictional Vendor',code:'F-123'};
 assert.throws(()=>registerDemoProduct(s,identity),/Administrator/);
 s.role='admin';
 const result=registerDemoProduct(s,identity);s=result.state;const id=result.product.id;
 assert.equal(findProduct(s,id).versions.length,0);
 assert.equal(findProduct(s,id).assignments.length,0);
 assert.equal(versionForDisplay(s,id).version,null);
 assert.throws(()=>registerDemoProduct(s,{...identity,name:'Fictional Duplicate'}),/already exists/);
 const area={siteId:'cinder',area:'Maintenance Shop',presence:'present',authorization:'unconfirmed',note:'Fictional label inspection.'};
 s=recordDemoArea(s,id,area);
 assert.equal(authorizationAt(findProduct(s,id),'cinder',area.area),'unconfirmed');
 assert.throws(()=>recordDemoArea(s,id,{...area,authorization:'approved',assessmentConfirmed:true}),/matching mock document/);
 s=publishDemoRevision(s,id,{classifiedAs:'routine',fixtureChecked:true}).state;
 assert.equal(authorizationAt(findProduct(s,id),'cinder',area.area),'unconfirmed');
 assert.throws(()=>recordDemoArea(s,id,{...area,authorization:'approved'}),/explicit fictional/);
 s=recordDemoArea(s,id,{...area,authorization:'approved',assessmentConfirmed:true});
 assert.equal(authorizationAt(findProduct(s,id),'cinder',area.area),'approved');
 assert.equal(authorizationAt(findProduct(s,id),'cinder','Processing'),'not-assigned');
 s=publishDemoRevision(s,id,{classifiedAs:'uncertain',fixtureChecked:true}).state;
 assert.equal(authorizationAt(findProduct(s,id),'cinder',area.area),'review-required');
 s=recordDemoArea(s,id,{...area,authorization:'not-approved'});
 assert.equal(authorizationAt(findProduct(s,id),'cinder',area.area),'not-approved');
 assert.equal(findProduct(s,id).assignmentHistory.length,3);
});
test('assigning a new area after publication creates exact device/binder tasks without duplicate records',async()=>{
 const {registerDemoProduct,recordDemoArea}=await import('../model.mjs');
 let s=createDemoState();s.role='admin';
 let result=registerDemoProduct(s,{name:'New fictional product',manufacturer:'Demo vendor',code:'DEMO-2'});s=result.state;
 s=publishDemoRevision(s,result.product.id,{classifiedAs:'routine',fixtureChecked:true}).state;
 const area={siteId:'cinder',area:'Processing',presence:'unknown',authorization:'unconfirmed',note:'Fictional area record.'};
 s=recordDemoArea(s,result.product.id,area);
 assert.equal(s.distribution.length,2);
 s=recordDemoArea(s,result.product.id,{...area,area:'Maintenance Shop'});
 assert.equal(s.distribution.length,3);
 s=recordDemoArea(s,result.product.id,{...area,presence:'present'});
 assert.equal(s.distribution.length,3);
});
