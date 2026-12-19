/**
 * SkyFire SDS v0.1 — FICTIONAL / NON-OPERATIONAL MODEL.
 * All values are in-browser simulation data. No real SDS, server,
 * user authentication, secure sync, or compliance service exists here.
 */

export const DEMO_WARNING = 'DEMO — NOT A SAFETY DATA SHEET — DO NOT USE FOR HAZARD COMMUNICATION';
export const SITES = Object.freeze([
  { id: 'cinder', name: 'Cinder Ridge', subtitle: 'Fictional surface mine', areas: ['Maintenance Shop', 'Processing', 'Mine Operations'] },
  { id: 'silver', name: 'Silver Hollow', subtitle: 'Fictional underground mine', areas: ['Underground Maintenance', 'Development', 'Surface Services'] }
]);
export const CLASSIFICATIONS = ['routine', 'significant', 'uncertain'];
export const TRIAGE = ['in-use', 'stored', 'unknown'];
export const OUTCOMES = ['confirmed', 'not-found', 'misidentified', 'transferred'];

const initialProducts = [
  {
    id: 'chem-001', name: 'MX-42 Cleaner', manufacturer: 'ExampleWorks (fictional)', code: 'MX-42',
    versions: [
      { id: 'r1', label: 'Revision 1', published: '2026-10-12', classification: 'routine' },
      { id: 'r2', label: 'Revision 2', published: '2026-11-20', classification: 'uncertain' }
    ],
    assignments: [
      { siteId: 'cinder', area: 'Maintenance Shop', authorization: 'unconfirmed' },
      { siteId: 'silver', area: 'Underground Maintenance', authorization: 'approved' }
    ]
  },
  {
    id: 'chem-002', name: 'HX-8 Equipment Lubricant', manufacturer: 'Westhaven Demo Supply (fictional)', code: 'HX-8',
    versions: [{ id: 'r1', label: 'Revision 1', published: '2026-09-01', classification: 'routine' }],
    assignments: [{ siteId: 'cinder', area: 'Processing', authorization: 'approved' }]
  },
  {
    id: 'chem-003', name: 'AR-9 Shop Rinse', manufacturer: 'Fictional Materials Co.', code: 'AR-9',
    versions: [{ id: 'r1', label: 'Revision 1', published: '2026-10-25', classification: 'routine' }],
    assignments: [{ siteId: 'silver', area: 'Surface Services', authorization: 'unconfirmed' }]
  }
];
const initialReports = [
  {
    id: 'R-001', clientId: 'seed-r-001', productId: 'chem-001', siteId: 'cinder', area: 'Maintenance Shop',
    type: 'Observed chemical use', reporter: 'Avery Example', identity: 'self-reported', account: 'Shared Shop Tablet',
    notes: 'Fictional report: the cleaner was observed in the shop.', created: 'Nov 22, 2026', status: 'received',
    triage: null, disposition: null, receivedAt: 'Demo receipt (simulated)',
    audit: ['Demo submission received in simulated queue.']
  }
];

export function createDemoState() {
  return {
    products: structuredClone(initialProducts), reports: structuredClone(initialReports),
    nextReport: 2, nextSafetyAction: 1, safetyActions: [], role: 'field', connection: 'online', sessionMode: 'shared',
    sessionAccount: 'Shared Shop Tablet', delegated: { triageCinder: false },
    cache: { cinder: { 'chem-001': 'r1', 'chem-002': 'r1' }, silver: { 'chem-001': 'r1' } },
    lastSync: { cinder: 'Nov 20, 2026 · 09:15 (demo)', silver: 'Nov 18, 2026 · 08:45 (demo)' },
    distribution: [], eventLog: [],
  };
}

export function findProduct(state, productId) {
  return state.products.find(p => p.id === productId) || null;
}

export function currentVersion(product) {
  return product?.versions?.at(-1) || null;
}

export function versionForDisplay(state, productId, siteId = 'cinder') {
  const p = findProduct(state, productId);
  if (!p) return null;
  const current = currentVersion(p);
  const cached = p.versions.find(v => v.id === state.cache[siteId]?.[p.id]) || null;
  if (state.connection === 'online') {
    return { version: current, current, cached, source: 'online demo catalog', currentness: 'latest-known', lastSync: state.lastSync[siteId] };
  }
  return {
    version: cached, current: null, cached, source: 'simulated offline cache',
    currentness: 'unconfirmed-offline', lastSync: state.lastSync[siteId]
  };
}

export const UNKNOWN_AREA = 'Unknown area';
export function knownArea(siteId, area) {
  return Boolean(SITES.find(s => s.id === siteId)?.areas.includes(area));
}
export function authorizationAt(product, siteId, area, task) {
  const assignments = (product?.assignments || []).filter(a => a.siteId === siteId);
  if (area === undefined) { // summary only, never an approval decision
    return assignments.length === 1 ? authorizationAt(product, siteId, assignments[0].area) :
      assignments.length ? 'area-specific' : 'not-assigned';
  }
  if (!knownArea(siteId, area)) return 'unknown-area';
  const atArea = assignments.filter(a => a.area === area);
  if (!atArea.length) return 'not-assigned';
  // No inference from another area, ambiguous assignments, conditions or task scope.
  const matching = atArea.filter(a => !a.task || (task && a.task === task));
  if (matching.length !== 1 || atArea.length !== 1) return 'unconfirmed';
  const a = matching[0];
  if (a.conditions || (a.expiresAt !== undefined && (!Number.isFinite(a.expiresAt) || a.expiresAt <= Date.now()))) return 'unconfirmed';
  if(a.authorization==='approved'&&a.assessmentRevision&&a.assessmentRevision!==currentVersion(product)?.id)return 'review-required';
  return a.authorization === 'approved' ? 'approved' : a.authorization==='not-approved'?'not-approved':'unconfirmed';
}
export function searchProducts(state, query, siteId) {
  const normalize = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const q = normalize(query), terms = q.split(' ').filter(Boolean);
  const atSite = p => p.assignments.some(a => a.siteId === siteId);
  return state.products.filter(p => {
    if (!terms.length) return atSite(p);
    const fields = normalize([p.name,p.manufacturer,p.code,p.id,...(p.aliases||[])].join(' '));
    return terms.every(t => fields.includes(t)) ||
      [p.code,p.id].some(code => normalize(code).replace(/ /g,'') === q.replace(/ /g,''));
  }).sort((a,b) => Number(atSite(b))-Number(atSite(a)) ||
    Number(normalize(b.code)===q)-Number(normalize(a.code)===q) || a.name.localeCompare(b.name));
}


/** All role checks here are UX demonstrations, NOT security enforcement. */
export function canPerform(state, action, siteId = 'cinder') {
  if (action === 'read-sds' || action === 'submit-report') return true;
  if (action === 'view-queue') return state.role === 'admin' || state.role === 'supervisor';
  if (action === 'acknowledge') return state.connection === 'online' && (state.role === 'admin' || state.role === 'supervisor');
  if (state.connection !== 'online') return false;
  if (state.role === 'admin') return ['triage','resolve','publish','delegate','sync','binder'].includes(action);
  if (state.role === 'supervisor' && action === 'triage' && siteId === 'cinder') return Boolean(state.delegated.triageCinder);
  return false;
}

function nextReportId(state) {
  return `R-${String(state.nextReport).padStart(3, '0')}`;
}

/** Returns a fresh state; throws if the minimum report input is absent. */
export function submitDemoReport(state, input) {
  if (!findProduct(state, input.productId)) throw new Error('Choose a demo chemical.');
  if (!SITES.some(s => s.id === input.siteId)) throw new Error('Choose a site.');
  if (!knownArea(input.siteId,input.area) && input.area !== UNKNOWN_AREA) throw new Error('Choose a valid work area or Unknown area.');
  const reporter = String(input.reporter || '').trim();
  if (!reporter) throw new Error('Enter who is reporting this observation.');
  const s = structuredClone(state);
  const report = {
    id: nextReportId(s), clientId: `demo-client-${s.nextReport}`,
    productId: input.productId, siteId: input.siteId, area: String(input.area || 'Unknown area').trim().slice(0, 100),
    type: input.type === 'Discrepancy / missing document' ? input.type : 'Observed chemical use',
    reporter: reporter.slice(0, 100), identity: 'self-reported',
    account: s.sessionAccount, notes: String(input.notes || '').slice(0, 600),
    created: 'Demo session', status: s.connection === 'online' ? 'received' : 'local',
    triage: null, disposition: null,
    receivedAt: s.connection === 'online' ? 'Demo receipt (simulated)' : null,
    audit: [s.connection === 'online' ? 'Simulated receipt into in-memory administrator queue.' : 'Saved only in local demo session; not received.']
  };
  s.nextReport++;
  s.reports.unshift(report);
  return { state: s, report };
}

export function retryLocalReports(state) {
  const s = structuredClone(state);
  if (s.connection !== 'online') return { state: s, retried: 0 };
  let retried = 0;
  for (const r of s.reports) {
    if (r.status === 'local' && r.reporter.trim()) {
      r.status = 'received';
      r.receivedAt = 'Demo receipt after reconnect (simulated)';
      r.audit.push('Auto-retry: simulated queue receipt. Same client report ID retained.');
      retried++;
    }
  }
  return { state: s, retried };
}

export function setConnection(state, connection) {
  const s = structuredClone(state);
  if (!['online','offline'].includes(connection)) throw new Error('Unknown demo network mode.');
  s.connection = connection;
  if (connection === 'online') return retryLocalReports(s);
  return { state: s, retried: 0 };
}

export function recordTriage(state, reportId, useState, note) {
  const s = structuredClone(state);
  const report = s.reports.find(r => r.id === reportId);
  if (!report || report.status !== 'received') throw new Error('Only an open received report can be triaged.');
  if (!TRIAGE.includes(useState)) throw new Error('Select a triage use status.');
  if (!canPerform(s, 'triage', report.siteId)) throw new Error('Current demo role has no online triage permission for this site.');
  report.triage = { useState, note: String(note || '').slice(0, 500), by: s.role, at: 'Demo session' };
  report.audit.push(`Triage recorded: ${useState} (${s.role}, simulated).`);
  return s;
}

export function acknowledgeReport(state, reportId) {
  const s = structuredClone(state);
  const report = s.reports.find(r=>r.id===reportId);
  if(!report || report.status === 'local' || !canPerform(s,'acknowledge',report.siteId)) throw new Error('Cannot acknowledge that report.');
  report.audit.push(`Acknowledged by ${s.role} (simulated).`);
  return s;
}

/**
 * Explicit closeout guardrails for the fictional, nonpersistent demo.
 * A triage entry alone is never closure evidence.
 * For transferred work, create a distinct OPEN action whose ownership and
 * unresolved state remain visible after the parent report closes.
 */
export function resolveReport(state, reportId, outcome, closure = {}) {
  const s = structuredClone(state);
  const report = s.reports.find(r => r.id === reportId);
  if (!report || report.status !== 'received') throw new Error('Select an eligible received report.');
  if (!canPerform(s, 'resolve', report.siteId)) throw new Error('Only an online demo Admin can resolve the report.');
  if (!report.triage) throw new Error('Record safety triage before disposition.');
  if(report.caseFlow||CONCERN_TYPES.includes(report.type)||report.type==='Discrepancy / missing document')throw new Error('Use the guided concern workflow for this report.');
  const mode = String(closure.mode || '');
  if (!['verified','transferred'].includes(mode)) {
    throw new Error('Field verification or an accountable open follow-up is required before report closure.');
  }

  let action = null;
  if (mode === 'verified') {
    if (!OUTCOMES.includes(outcome) || outcome === 'transferred') {
      throw new Error('Select the verified field outcome. No result is selected by default.');
    }
    if (report.triage.useState === 'unknown') {
      throw new Error('Field verification remains unknown. Update triage to a verified observation before closing.');
    }
    const evidence = String(closure.evidence || '').trim();
    if (evidence.length < 12) throw new Error('Document the completed field verification evidence before closing.');
    if (outcome === 'confirmed' && report.triage.useState === 'in-use' && authorizationAt(findProduct(s,report.productId),report.siteId,report.area)!=='approved') throw new Error('Chemical-use authorization is unresolved for the verified area.');
    if (outcome === 'confirmed' && report.triage.useState !== 'in-use') {
      throw new Error('Confirmed in use requires a matching verified in-use triage status.');
    }
    if (outcome === 'not-found' && report.triage.useState === 'in-use') {
      throw new Error('Not found conflicts with in-use triage. Update the field verification record first.');
    }
    report.closure = { mode, evidence: evidence.slice(0,500), by:s.role, at:'Demo session' };
    report.audit.push('Field verification recorded for closeout (simulated); chemical-use authorization unchanged.');
  } else {
    if (outcome !== 'transferred') {
      throw new Error('A transferred concern requires the transferred-to-open-action disposition.');
    }
    const owner = String(closure.owner || '').trim();
    const description = String(closure.description || '').trim();
    if (owner.length < 3) throw new Error('Name the accountable fictional action owner.');
    if (description.length < 12) throw new Error('Describe the outstanding safety verification and follow-up action.');
    if (!Array.isArray(s.safetyActions)) s.safetyActions = [];
    if (!Number.isInteger(s.nextSafetyAction)) s.nextSafetyAction = 1;
    action = {
      id: `A-${String(s.nextSafetyAction).padStart(3,'0')}`, reportId:report.id,
      productId:report.productId, siteId:report.siteId, area:report.area,
      owner:owner.slice(0,100), description:description.slice(0,500),
      status:'open', created:'Demo session',
      audit:['Created as open follow-up from report '+report.id+' (simulation).']
    };
    s.nextSafetyAction++;
    s.safetyActions.unshift(action);
    report.closure = { mode, linkedActionId:action.id, by:s.role, at:'Demo session' };
    report.audit.push('Unresolved field verification transferred to OPEN safety action '+action.id+' (simulation).');
  }
  report.status = 'resolved';
  report.disposition = outcome;
  report.audit.push('Report administratively closed (demo); no real notification or chemical-use approval occurred.');
  return s;
}

export function publishDemoRevision(state, productId, { classifiedAs, fixtureChecked } = {}) {
  const s = structuredClone(state);
  const product = findProduct(s, productId);
  if (!product) throw new Error('Select a product.');
  if (!canPerform(s, 'publish')) throw new Error('Only an online demo Admin can publish a mock revision.');
  if (!fixtureChecked) throw new Error('Confirm the fictional document fixture has been reviewed.');
  if (!CLASSIFICATIONS.includes(classifiedAs)) throw new Error('Choose the illustrative change classification.');
  const index = product.versions.length + 1;
  const version = {id: `r${index}`, label: `Revision ${index}`, published: 'Demo session', classification: classifiedAs};
  product.versions.push(version);
  // One illustrative device pack per site, one binder per work area.
  const targets = new Map();
  for (const assignment of product.assignments) {
    const {siteId,area} = assignment;
    if (!knownArea(siteId,area)) continue;
    const device = `${siteId}:device`, binder = `${siteId}:binder:${area}`;
    targets.set(device,{siteId,type:'device',targetId:device});
    targets.set(binder,{siteId,area,type:'binder',targetId:binder});
  }
  for (const target of targets.values()) {
    for (const task of s.distribution) {
      if (task.productId===productId && task.targetId===target.targetId && task.status==='pending') {
        task.status='superseded'; task.supersededBy=version.id;
      }
    }
    s.distribution.push({id:`d-${productId}-${version.id}-${target.targetId}`,productId,versionId:version.id,...target,status:'pending'});
  }
  s.eventLog.unshift(`${product.name} ${version.label} published in simulation (${classifiedAs}); offline copies/binders remain pending.`);
  return {state:s, version};
}

export function synchronizeDemoDevice(state, productId, siteId = 'cinder') {
  const s = structuredClone(state);
  const product = findProduct(s, productId);
  if (!product) throw new Error('Unknown product.');
  if (s.connection !== 'online') throw new Error('Demo device cannot synchronize while offline.');
  if (!SITES.some(site=>site.id===siteId)) throw new Error('Unknown site.');
  if (!currentVersion(product))throw new Error('No fictional revision has been published.');
  if (!s.cache[siteId]) s.cache[siteId] = {};
  s.cache[siteId][productId] = currentVersion(product).id;
  s.lastSync[siteId] = 'Just now (simulated)';
  for (const d of s.distribution) {
    if (d.productId === productId && d.siteId === siteId && d.type === 'device' && d.status==='pending') {
      if (d.versionId===s.cache[siteId][productId]) {
        d.status='confirmed'; d.confirmedVersionId=d.versionId; d.confirmedAt=new Date().toISOString();
      } else {
        d.status='superseded'; d.supersededBy=s.cache[siteId][productId];
      }
    }
  }
  return s;
}

export function confirmDemoBinder(state, distributionId) {
  const s=structuredClone(state);
  if(!canPerform(s,'binder')) throw new Error('Online demo Admin permission required.');
  const task=s.distribution.find(t=>t.id===distributionId && t.type==='binder');
  if(!task) throw new Error('Binder task not found.');
  if(task.status!=='pending'||task.versionId!==currentVersion(findProduct(s,task.productId))?.id)
    throw new Error('Only the pending current binder revision can be confirmed.');
  task.status='confirmed'; task.confirmedVersionId=task.versionId; task.confirmedAt=new Date().toISOString();
  return s;
}

export function setDemoDelegation(state, enabled) {
  const s=structuredClone(state);
  if(!canPerform(s,'delegate')) throw new Error('Only an online demo Admin can change delegated controls.');
  s.delegated.triageCinder=Boolean(enabled);
  s.eventLog.unshift(`Cinder Ridge supervisor triage permission ${enabled?'granted':'revoked'} (simulated).`);
  return s;
}


// Connected concern lifecycle. All identities, time, permissions and data are
// simulated; these guards demonstrate product behavior, not backend security.
export const DEMO_PEOPLE = Object.freeze([
  {id:'field',name:'Demo Field User',role:'field'},
  {id:'supervisor',name:'Demo Supervisor',role:'supervisor'},
  {id:'admin',name:'Demo Administrator',role:'admin'}
]);
export const CONCERN_TYPES = Object.freeze([
  'New or Unlisted Chemical','Missing or Incorrect SDS','Chemical Use or Location','Other Chemical Concern'
]);
const CASE_ACTIONS = ['view','investigate','review','assign','close'];
const personName = id => DEMO_PEOPLE.find(p=>p.id===id)?.name || 'Unassigned';
const trim = (value, max=1000) => String(value??'').trim().slice(0,max);
const requireText = (value,label,min=3) => {
  const v=trim(value);
  if(v.length<min) throw new Error(label);
  return v;
};
const stamp = () => new Date().toISOString();
function caseRecord(s,id) {
  const r=s.reports.find(x=>x.id===id);
  if(!r) throw new Error('Concern not found.');
  return r;
}
function flow(r) {
  if(!r.caseFlow) r.caseFlow={stage:r.status==='local'?'local':r.status==='resolved'?'closed':'review',owner:null,history:[],actionId:null};
  return r.caseFlow;
}
export function concernStage(state,r) {
  if(r.status==='local') return 'local';
  if(r.caseFlow) return r.caseFlow.stage;
  if(r.status==='resolved' && state.safetyActions.some(a=>a.reportId===r.id&&a.status!=='closed'))return 'resolve';
  if(r.status==='resolved')return 'closed';
  return 'review';
}
export function concernOwner(state,r) {
  return r.caseFlow?.owner ? personName(r.caseFlow.owner) : state.safetyActions.find(a=>a.reportId===r.id&&a.status!=='closed')?.owner || 'Not yet assigned';
}
export function casePermissions(state,action,siteId,area,actor=state.role,now=Date.now()) {
  if(!DEMO_PEOPLE.some(p=>p.id===actor)||!CASE_ACTIONS.includes(action))return false;
  if(action!=='view'&&state.connection!=='online')return false;
  if(actor==='admin')return true;
  // Unknown locations require centralized review; a site-wide grant is not an area verification.
  if(!knownArea(siteId,area))return false;
  if(actor==='supervisor'&&siteId==='cinder'&&area==='Maintenance Shop'&&['view','investigate'].includes(action))return true;
  return (state.coverage||[]).some(g=>g.person===actor&&g.siteId===siteId&&(!g.area||g.area===area)&&!g.revokedAt&&g.expiresAt>now&&g.permissions.includes(action));
}
export function canSeeConcern(state,r,kind='team') {
  if(kind==='mine')return (r.submittedBy||'field')===state.role;
  return r.status!=='local'&&(casePermissions(state,'view',r.siteId,r.area)||casePermissions(state,'review',r.siteId,r.area)||casePermissions(state,'investigate',r.siteId,r.area)&&r.caseFlow?.owner===state.role);
}
export function eligibleCaseOwners(state,r) {
  return DEMO_PEOPLE.filter(p=>casePermissions(state,'investigate',r.siteId,r.area,p.id));
}
export function grantCaseCoverage(state,{person,siteId,area='',permissions,expiresAt,reason}) {
  if(state.role!=='admin'||state.connection!=='online')throw new Error('Online demo Administrator required to grant coverage.');
  if(!['field','supervisor'].includes(person))throw new Error('Choose another fictional employee; no self-elevation.');
  if(!SITES.some(s=>s.id===siteId&&(!area||s.areas.includes(area))))throw new Error('Choose a valid site and area.');
  const p=[...new Set(permissions||[])];
  if(!p.length||p.some(x=>!CASE_ACTIONS.includes(x)))throw new Error('Choose at least one permitted concern capability.');
  if(!Number.isFinite(expiresAt)||expiresAt<=Date.now())throw new Error('Coverage must have a future expiration.');
  const why=requireText(reason,'Record a reason for temporary coverage.');
  const s=structuredClone(state);
  s.coverage??=[];
  const id='G-'+String((s.nextGrant||1)).padStart(3,'0');
  s.nextGrant=(s.nextGrant||1)+1;
  s.coverage.push({id,person,siteId,area,permissions:p,expiresAt,reason:why,by:state.role,created:stamp(),revokedAt:null});
  s.eventLog.unshift('Coverage '+id+' granted to '+personName(person)+' (demo).');
  return s;
}
export function revokeCaseCoverage(state,id) {
  if(state.role!=='admin'||state.connection!=='online')throw new Error('Online demo Administrator required.');
  const s=structuredClone(state),g=s.coverage?.find(x=>x.id===id);
  if(!g||g.revokedAt)throw new Error('Choose an active or expired grant.');
  g.revokedAt=stamp();s.eventLog.unshift('Coverage '+id+' revoked (demo).');return s;
}
export function submitConcern(state,input) {
  if(!CONCERN_TYPES.includes(input.category))throw new Error('Choose a concern category.');
  if(!SITES.some(s=>s.id===input.siteId))throw new Error('Choose a fictional mine site.');
  const area = trim(input.area,100) || UNKNOWN_AREA;
  if (!knownArea(input.siteId,area) && area!==UNKNOWN_AREA) throw new Error('Choose a listed work area or Unknown area.');
  const reportedUse=input.reportedUse||'unknown';
  if(!TRIAGE.includes(reportedUse))throw new Error('Choose a valid reported use state.');
  if(!['none','attached','unavailable'].includes(input.media||'none'))throw new Error('Select a valid evidence option.');
  const reporter=requireText(input.reporter,'Enter who is reporting.',1);
  const product=findProduct(state,input.productId);
  if(input.productId&&!product)throw new Error('Choose a valid product or unidentified chemical.');
  if(input.category==='New or Unlisted Chemical'&&!['attached','unavailable'].includes(input.media))throw new Error('Attach fictional evidence or select Unable to provide media.');
  const s=structuredClone(state);
  const r={id:nextReportId(s),clientId:'demo-client-'+s.nextReport,productId:product?.id||null,
    productName:product?.name||trim(input.productName,100)||'Unidentified chemical',siteId:input.siteId,
    area,type:input.category,reporter,identity:'self-reported',
    account:s.sessionAccount,submittedBy:s.role,notes:trim(input.notes,600),reportedUse,
    media:input.media||'none',created:stamp(),status:s.connection==='online'?'received':'local',
    triage:null,disposition:null,receivedAt:s.connection==='online'?'Demo receipt (simulated)':null,
    audit:[s.connection==='online'?'Simulated receipt into the demo queue.':'Saved locally — not yet received.']};
  s.nextReport++;s.reports.unshift(r);
  return {state:s,report:r};
}
export function reviewConcern(state,id,input) {
  const s=structuredClone(state),r=caseRecord(s,id);
  if(concernStage(s,r)!=='review'||!casePermissions(s,'review',r.siteId,r.area))throw new Error('Online, scoped review permission and a received concern are required.');
  if(!TRIAGE.includes(input.useState)||!['yes','no','uncertain'].includes(input.risk))throw new Error('Select the chemical use and immediate safety assessment.');
  const note=requireText(input.note,'Document what needs to be checked or addressed.');
  const response=input.risk==='no'?trim(input.response):requireText(input.response,'Document immediate communication or requested protective action.');
  if(input.risk!=='no' && input.directContact!==true) throw new Error('Confirm direct fictional communication or requested protective action; the app does not alert anyone.');
  r.triage={useState:input.useState,risk:input.risk,note,response,directContact:input.risk!=='no'&&input.directContact===true,by:s.role,at:stamp()};
  const f=flow(r);f.stage='reviewed';f.history.push({event:'Initial safety review',by:s.role,at:stamp(),triage:structuredClone(r.triage)});
  r.audit.push('Initial safety review recorded; no use authorization changed.');return s;
}
export function assignConcern(state,id,{owner,description,due='',self=false}) {
  const s=structuredClone(state),r=caseRecord(s,id),stage=concernStage(s,r);
  if(!['reviewed','resolve'].includes(stage)||!r.triage||!casePermissions(s,'assign',r.siteId,r.area))throw new Error('Complete safety review and obtain scoped assignment permission first.');
  if(self)owner=s.role;
  if(!eligibleCaseOwners(s,r).some(p=>p.id===owner))throw new Error('Choose a person with investigation permission for this area.');
  const work=requireText(description,'Describe the required follow-up.');
  const f=flow(r);
  let a=s.safetyActions.find(x=>x.id===f.actionId&&x.status!=='closed');
  if(!a&&!self) {
    a={id:'A-'+String(s.nextSafetyAction++).padStart(3,'0'),reportId:r.id,productId:r.productId,siteId:r.siteId,area:r.area,
      owner:personName(owner),ownerId:owner,description:work,due:trim(due,40),status:'open',created:stamp(),audit:[]};
    s.safetyActions.unshift(a);f.actionId=a.id;
  }
  if(a){a.owner=personName(owner);a.ownerId=owner;a.description=work;a.due=trim(due,40);a.status='open';a.audit.push('Assigned or reassigned by '+personName(s.role));}
  f.owner=owner;f.description=work;f.due=trim(due,40);f.stage='resolve';f.history.push({event:self?'Self resolution':'Follow-up assigned',owner,description:work,by:s.role,at:stamp()});
  r.audit.push('Concern remains open; '+personName(owner)+' is responsible.');return s;
}
export function submitConcernFindings(state,id,input) {
  const s=structuredClone(state),r=caseRecord(s,id),f=flow(r);
  if(f.stage!=='resolve'||f.owner!==s.role||!casePermissions(s,'investigate',r.siteId,r.area))throw new Error('Only the authorized assigned person can submit findings.');
  const findings=requireText(input.findings,'Record investigation findings.');
  const actions=requireText(input.actions,'Record actions taken or explain why none were necessary.');
  const evidence=requireText(input.evidence,'Record supporting evidence or a controlled record reference.');
  if(!['in-use','stored','not-found','misidentified','not-applicable','unknown'].includes(input.useState))throw new Error('Select a verified observation or Unknown.');
  if(!['yes','no'].includes(input.outstanding))throw new Error('Indicate whether required follow-up remains.');
  const isUse=r.type==='Observed chemical use'||r.type==='Chemical Use or Location'||r.type==='New or Unlisted Chemical';
  if(isUse&&input.useState==='not-applicable')throw new Error('A chemical-use or unidentified-product concern requires a relevant field observation.');
  const verifiedArea=trim(input.verifiedArea)||r.area;
  if(!knownArea(r.siteId,verifiedArea)&&verifiedArea!==UNKNOWN_AREA)throw new Error('Choose a valid verified work area.');
  // Changing the investigated area is a new scope; an assigned investigator cannot silently extend coverage.
  if(verifiedArea!==r.area && !casePermissions(s,'investigate',r.siteId,verifiedArea))throw new Error('Investigation permission is required for the verified area. Ask the administrator to review.');
  const verifiedProductId=input.verifiedProductId===undefined ? r.productId||null : trim(input.verifiedProductId)||null;
  if(verifiedProductId&&!findProduct(s,verifiedProductId))throw new Error('Choose a known fictional product record.');
  const documentResolution=trim(input.documentResolution), revisionId=trim(input.revisionId);
  const unresolved=input.outstanding==='yes'||input.useState==='unknown';
  f.findings={findings,actions,evidence,useState:input.useState,verifiedArea,verifiedProductId,documentResolution,revisionId,
    outstanding:unresolved,by:s.role,at:stamp()};
  f.history.push({event:'Findings recorded',...structuredClone(f.findings)});
  const a=s.safetyActions.find(x=>x.id===f.actionId);
  if(a){a.status=unresolved?'open':'ready';a.audit.push('Findings submitted; '+(unresolved?'work remains open':'awaits authorized verification'));}
  f.stage=unresolved?'resolve':'close';r.audit.push(unresolved?'Findings saved; outstanding work remains.':'Findings submitted for verification.');return s;
}
export function returnConcern(state,id,reason) {
  const s=structuredClone(state),r=caseRecord(s,id),f=flow(r);
  if(f.stage!=='close'||!casePermissions(s,'close',r.siteId,r.area))throw new Error('An authorized reviewer must return pending findings.');
  const why=requireText(reason,'Explain what further work is required.');
  f.stage='resolve';f.returnReason=why;f.history.push({event:'Returned for follow-up',reason:why,by:s.role,at:stamp()});
  const a=s.safetyActions.find(x=>x.id===f.actionId);if(a){a.status='open';a.audit.push('Returned: '+why);}
  r.audit.push('Returned for follow-up: '+why);return s;
}
export function concernClosureBlockers(state,r) {
  const f=r.caseFlow||{}, x=f.findings;
  if(!r.triage||!x||x.outstanding||x.useState==='unknown'||!x.evidence)return ['Required verification is incomplete.'];
  const blockers=[], area=x.verifiedArea||r.area, product=findProduct(state,Object.hasOwn(x,'verifiedProductId')?x.verifiedProductId:r.productId);
  const isDocument=['Missing or Incorrect SDS','Discrepancy / missing document'].includes(r.type);
  const isNew=r.type==='New or Unlisted Chemical';
  if(r.triage.risk && r.triage.risk!=='no' && !r.triage.directContact)blockers.push('Immediate safety communication has not been documented.');
  if((r.type==='Observed chemical use'||r.type==='Chemical Use or Location'||isNew||x.useState==='in-use')&&!knownArea(r.siteId,area))
    blockers.push('Verify the actual work area before closure.');
  if(!casePermissions(state,'close',r.siteId,area))blockers.push('Closure permission is required for the verified area.');
  if(isNew && x.useState!=='not-found' && !product)blockers.push('Identify and link the actual chemical record before closing this concern.');
  if(x.useState==='in-use'&&authorizationAt(product,r.siteId,area)!=='approved')
    blockers.push('Chemical-use authorization is unresolved for the verified area. Return for required follow-up; closure does not approve use.');
  if(isDocument){
    const corrected=x.documentResolution==='current-fixture'&&product&&x.revisionId===currentVersion(product)?.id;
    const notPresent=x.documentResolution==='not-present'&&x.useState==='not-found'&&knownArea(r.siteId,area)&&!product?.assignments.some(a=>a.siteId===r.siteId);
    if(!corrected&&!notPresent)blockers.push('A document concern requires the current matching fictional revision or verified absence of an unlisted product at the work area. Return for follow-up.');
  }
  if(state.safetyActions.some(a=>a.reportId===r.id&&a.status!=='closed'&&(a.id!==f.actionId||a.status!=='ready')))
    blockers.push('Required safety follow-up remains open.');
  return blockers;
}
export function closeConcern(state,id,{checks,notes=''}) {
  const s=structuredClone(state),r=caseRecord(s,id),f=flow(r);
  if(f.stage!=='close'||!casePermissions(s,'close',r.siteId,r.area))throw new Error('Online scoped closure permission and submitted findings are required.');
  if(!Array.isArray(checks)||checks.length!==3||!checks.every(x=>x===true))throw new Error('Confirm each verification item.');
  if(!r.triage||!f.findings||f.findings.outstanding||f.findings.useState==='unknown'||!f.findings.evidence)throw new Error('Required verification is incomplete.');
  const blockers=concernClosureBlockers(s,r);
  if(blockers.length)throw new Error(blockers.join(' '));
  const actions=s.safetyActions.filter(a=>a.reportId===id&&a.status!=='closed');
  for(const a of actions){a.status='closed';a.closedBy=s.role;a.closedAt=stamp();a.audit.push('Verified and closed by '+personName(s.role));}
  f.closure={by:s.role,at:stamp(),notes:trim(notes),findings:structuredClone(f.findings)};
  f.history.push({event:'Concern closed',...structuredClone(f.closure)});
  f.stage='closed';r.status='resolved';r.disposition='guided-verified';r.audit.push('Concern verified and closed; authorization unchanged.');return s;
}
export function reopenConcern(state,id,reason) {
  const s=structuredClone(state),r=caseRecord(s,id),f=flow(r);
  if(f.stage!=='closed'||!casePermissions(s,'close',r.siteId,r.area))throw new Error('Only an authorized reviewer can reopen a closed concern.');
  const why=requireText(reason,'Record a reason to reopen.');
  f.history.push({event:'Reopened',reason:why,by:s.role,at:stamp()});f.stage='review';f.owner=null;f.actionId=null;
  f.description=null;f.findings=null;f.returnReason=null;f.closure=null;r.triage=null;r.status='received';r.disposition=null;
  r.audit.push('Reopened: '+why);return s;
}

// Browser-local catalog operations: fictional data only, no security boundary.
// A catalog identity, presence observation, and authorization decision are separate records.
export function registerDemoProduct(state,{name,manufacturer,code}) {
  if(state.role!=='admin'||state.connection!=='online')throw new Error('Online demo Administrator required.');
  const identity={name:requireText(name,'Enter a fictional product name.'),manufacturer:requireText(manufacturer,'Enter a fictional manufacturer.'),code:requireText(code,'Enter a fictional label code.',1)};
  const norm=v=>v.trim().toLowerCase();
  if(state.products.some(p=>norm(p.manufacturer)===norm(identity.manufacturer)&&norm(p.code)===norm(identity.code)))throw new Error('A product with this manufacturer and code already exists. Verify the exact identity before adding another record.');
  const s=structuredClone(state);
  let i=s.products.length+1;while(s.products.some(p=>p.id==='chem-'+String(i).padStart(3,'0')))i++;
  const product={id:'chem-'+String(i).padStart(3,'0'),...identity,versions:[],assignments:[]};
  s.products.push(product);
  s.eventLog.unshift('Fictional catalog identity '+product.id+' registered; no location, document or authorization implied.');
  return {state:s,product};
}

export function recordDemoArea(state,productId,{siteId,area,presence,authorization,note,assessmentConfirmed=false}) {
  if(state.role!=='admin'||state.connection!=='online')throw new Error('Online demo Administrator required.');
  if(!knownArea(siteId,area))throw new Error('Choose a known site and work area.');
  if(!['unknown','present','not-found'].includes(presence))throw new Error('Select the physical presence observation.');
  if(!['unconfirmed','approved','not-approved'].includes(authorization))throw new Error('Select the separate use authorization decision.');
  const evidence=requireText(note,'Record fictional evidence or a reason for this change.',5);
  const s=structuredClone(state),p=findProduct(s,productId);
  if(!p)throw new Error('Select a fictional catalog product.');
  if(authorization==='approved'&&(!currentVersion(p)||assessmentConfirmed!==true))throw new Error('An explicit fictional task/area assessment and matching mock document are required before area approval. A catalog entry alone does not approve use.');
  const old=p.assignments.find(a=>a.siteId===siteId&&a.area===area);
  const entry={siteId,area,presence,authorization,note:evidence,updatedAt:stamp(),by:s.role};
  if(authorization==='approved')entry.assessmentRevision=currentVersion(p).id;
  p.assignmentHistory??=[];
  p.assignmentHistory.push({before:old?structuredClone(old):null,after:structuredClone(entry)});
  if(old)p.assignments[p.assignments.indexOf(old)]=entry;else p.assignments.push(entry);
  // A new registered area also needs the currently published mock revision.
  // One device target per site and one physical binder target per area.
  const v=currentVersion(p);
  if(!old&&v){
    for(const target of [{siteId,type:'device',targetId:`${siteId}:device`},{siteId,area,type:'binder',targetId:`${siteId}:binder:${area}`}]){
      if(!s.distribution.some(d=>d.productId===p.id&&d.versionId===v.id&&d.targetId===target.targetId)){
        s.distribution.push({id:`d-${p.id}-${v.id}-${target.targetId}`,productId:p.id,versionId:v.id,...target,status:'pending'});
      }
    }
  }
  s.eventLog.unshift(p.name+' · '+siteId+' / '+area+' presence recorded separately from use authorization (demo).');
  return s;
}
