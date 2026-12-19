import {
  createDemoState, findProduct, currentVersion, versionForDisplay, authorizationAt,
  canPerform, submitDemoReport, setConnection, recordTriage, acknowledgeReport,
  resolveReport, publishDemoRevision, synchronizeDemoDevice, confirmDemoBinder,
  setDemoDelegation, DEMO_WARNING, SITES, CLASSIFICATIONS,
  DEMO_PEOPLE, CONCERN_TYPES, concernStage, concernOwner, casePermissions, canSeeConcern, eligibleCaseOwners,
  grantCaseCoverage, revokeCaseCoverage, submitConcern, reviewConcern, assignConcern, submitConcernFindings, returnConcern, closeConcern, reopenConcern, concernClosureBlockers, searchProducts, knownArea, registerDemoProduct, recordDemoArea
} from './model.mjs?v=skyfire-worker-review-v2';

// Fictional demo records only. This is not a secure account, backend or real outbox.
const STORAGE_KEY='skyfire-sds-demo-review-v2:'+ (globalThis.location?.pathname||'/').replace(/index\.html$/,'');
let storageMessage='', storedSnapshot=null, storageConflict=false;
function resumeDemo(){
  try {
    if(!globalThis.localStorage)return createDemoState();
    storedSnapshot=localStorage.getItem(STORAGE_KEY);
    if(!storedSnapshot)return createDemoState();
    const envelope=JSON.parse(storedSnapshot),d=envelope.state;
    if(envelope.schema!==2||!Array.isArray(d?.products)||!Array.isArray(d?.reports)||!Array.isArray(d?.distribution)||!Array.isArray(d?.safetyActions)||!Number.isInteger(d.nextReport))throw new Error('Invalid demo snapshot');
    d.role='field'; // role preview is never an authentication session
    return d;
  }catch(e){storageMessage='Saved demo could not be restored. Review records before resetting.';storageConflict=true;return createDemoState();}
}
let demo = resumeDemo();
if(globalThis.navigator?.onLine===false)demo=setConnection(demo,'offline').state;
function saveDemo(){
  if(storageConflict)return;
  try{
    if(!globalThis.localStorage){storageMessage='Browser storage unavailable. Changes may be lost on refresh.';return;}
    const next=JSON.stringify({schema:2,state:{...demo,role:'field'}});
    if(next===storedSnapshot)return;
    if(localStorage.getItem(STORAGE_KEY)!==storedSnapshot){storageConflict=true;storageMessage='Another tab changed this demo. Refresh to load its saved records; this tab is not saving.';return;}
    localStorage.setItem(STORAGE_KEY,next);storedSnapshot=next;storageMessage='';
  }catch(e){storageMessage='Browser storage unavailable. Changes may be lost on refresh.';}
}

let ui = {
  page: 'home', guidedDraft: {}, guidedFilter:'mine', productId: 'chem-001', siteId: 'cinder', query: '', history: false,
  modalVersion: null, reportId: 'R-001', adminProductId: 'chem-001',
  fixtureChecked: false, classification: 'uncertain', toast: '', queueFilter: 'review', closureMode: 'pending',
  closureDraft: {'follow-up-owner':'', 'follow-up-description':'', 'closure-evidence':'', 'close-outcome':''},
};
const root = document.getElementById('app');
const TOAST_AUTO_DISMISS_MS = 6000;
let toastDismissTimer = null;
let toastRenderToken = 0;


// A new toast replaces the previous timer. Old timers cannot close a newer
// message, including when the same confirmation appears twice in a row.
function refreshToastTimer() {
  if (toastDismissTimer !== null) clearTimeout(toastDismissTimer);
  toastDismissTimer = null;
  const token = ++toastRenderToken;
  if (!ui.toast || ui.toastCritical) return;
  const message = ui.toast;
  toastDismissTimer = setTimeout(() => {
    if (token !== toastRenderToken || ui.toast !== message || ui.toastCritical) return;
    toastDismissTimer = null;
    ui.toast = '';
    if(root.querySelector?.('.toast'))root.querySelector('.toast').remove();else render();
  }, TOAST_AUTO_DISMISS_MS);
  // Avoid holding open Node's model/DOM regression test process.
  toastDismissTimer?.unref?.();
}

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt = escapeHTML;
const siteName = id => SITES.find(s => s.id === id)?.name || 'Unknown site';
const areaName = (product, siteId) => product?.assignments.filter(a=>a.siteId===siteId).map(a=>a.area).join(' · ') || 'Not assigned';
const labelForAuthorization = x => ({approved:'Approved for this area (demo)',unconfirmed:'Use authorization unconfirmed','not-assigned':'Not assigned to this area','area-specific':'Check each work area','unknown-area':'Work area unverified','not-approved':'Not approved for use (demo)','review-required':'Authorization review required'})[x] || 'Unknown';
const authTone = x => x === 'approved' ? 'positive' : 'amber';
const revisionLabel = x => x?.label || 'No document available';
const icon = (name, size=18) => {
  const paths={
    book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 4.5v14A2.5 2.5 0 0 1 6.5 16H20"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
    shield:'<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>',
    alert:'<path d="M10.3 3.4 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.4a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    flag:'<path d="M5 22V3m0 2c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',
    layers:'<path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    users:'<circle cx="9" cy="8" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M16 5a3 3 0 0 1 0 6m5 10v-3a7 7 0 0 0-4-6.4"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    close:'<path d="M5 5 19 19M19 5 5 19"/>',
    refresh:'<path d="M20 11a8 8 0 0 0-14.8-4L3 9m0-6v6h6M4 13a8 8 0 0 0 14.8 4L21 15m0 6v-6h-6"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    clipboard:'<path d="M9 2h6l1 2h3v18H5V4h3l1-2zM9 8h6M9 13h6M9 18h4"/>',
    info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/>'
  };
  return `<svg class="ico" width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.info}</svg>`;
};

function toast(message) { ui.toast=message; render(); }
const demoChip = text => `<span class="chip demo-chip">${escapeHTML(text)}</span>`;
const statuses = (p,siteId) => {
  const shown=versionForDisplay(demo,p.id,siteId);
  const assignments=p.assignments.filter(a=>a.siteId===siteId);
  return `<div class="status-grid"><div class="status-block"><small>Document availability</small><strong class="text-amber">${shown?.version?(demo.connection==='offline'?'Cached fixture · currentness unknown':'Mock fixture only · no real SDS'):(demo.connection==='offline'?'No cached document':'No published mock document')}</strong></div><div class="status-block"><small>Use authorization by work area</small>${assignments.length?assignments.map(a=>{const use=authorizationAt(p,siteId,a.area);return `<div class="area-status"><span>${txt(a.area)} · Presence: ${txt(a.presence||'not verified')}</span><strong class="text-${authTone(use)}">${txt(labelForAuthorization(use))}</strong></div>`;}).join(''):'<strong class="text-amber">No location assignment at this site</strong>'}</div></div>`;
};
function chemicalSearch() {
  return `<div class="hero-search"><label for="chemical-search" class="sr-only">Find chemical safety information</label>${icon('search',22)}<input id="chemical-search" type="search" autocomplete="off" placeholder="Find by name, manufacturer or product code" value="${txt(ui.query)}" /></div>`;
}
function navButton(page,name,glyph) {
  const active=ui.page===page || (page==='library' && ['detail','report'].includes(ui.page)) || (page==='concerns' && ui.page.startsWith('concern')) || (page==='management'&&['inventory','inventory-add','inventory-detail','documents','distribution','labels'].includes(ui.page)) || (page==='settings'&&ui.page==='coverage') || (page==='queue' && ['queue-detail','queue-triage'].includes(ui.page));
  return `<button type="button" class="nav-item ${active?'is-active':''}" data-action="nav" data-page="${page}" ${active?'aria-current="page"':''}>${icon(glyph)}<span>${name}</span></button>`;
}
function shell(content) {
  const online=demo.connection==='online';
  const siteOptions=SITES.map(s=>`<option value="${s.id}" ${ui.siteId===s.id?'selected':''}>${txt(s.name)}</option>`).join('');
  const links = [['home','Home','layers'],['library','Library','search'],['concerns','Concerns','clipboard'],...(demo.role==='admin'?[['management','Manage','file'],['settings','Settings','users']]:[])];
  const navigation = links.map(([page,label,glyph])=>navButton(page,label,glyph)).join('');
  return `<div class="shell ${ui.page==='home'?'g-home-shell':'g-workspace-shell'}">
    <header class="topbar">
      <div class="brand-lockup"><img class="brand-logo" src="./icons/skyfire-logo-192.jpg" alt="SkyFire phoenix logo" width="52" height="52" /><div><div class="brand">SkyFire <b>SDS</b></div><div class="brand-note">Worker-first review · DEMO</div></div></div>
      <div class="header-tools">
        <label class="header-control">Role preview <select id="role-switch" aria-label="Simulated user role"><option value="field" ${demo.role==='field'?'selected':''}>Field User</option><option value="supervisor" ${demo.role==='supervisor'?'selected':''}>Supervisor</option><option value="admin" ${demo.role==='admin'?'selected':''}>Admin</option></select></label>
        <button class="network ${online?'connected':'disconnected'}" data-action="toggle-network" type="button" aria-label="Toggle simulated connectivity">${icon('wifi',17)} ${online?'Online demo':'Offline demo'}</button>
      </div>
    </header>
    <div class="global-warning" role="note">${icon('alert',16)} <span class="demo-warning-copy"><strong>DEMO ONLY</strong><span> — Fictional records and mock documents. Not a real SDS library, reporting system, or safety control. Fictional data only.</span></span></div>
    ${storageMessage? `<div class="global-warning" role="alert">${txt(storageMessage)}</div>`: ''}
    <div class="shell-grid">
      <aside class="sidebar"><div class="side-title">${demo.role==='admin'?'ADMIN WORKSPACE':'YOUR WORK'}</div>
        ${navigation}
        <div class="sidebar-bottom"><small>Selected mine site</small><select id="site-switch" aria-label="Select fictional mine site">${siteOptions}</select>
        <div class="microcopy">No live accounts, server, or SDS documents. Browser-local demo records only.</div>
        <button type="button" class="text-button" data-action="reset">Reset fictional demo</button></div>
      </aside>
      <main class="main-content" id="main-content" tabindex="-1">${content}</main>
    </div>
    ${ui.page!=='home'?`<nav class="mobile-nav" aria-label="Demo navigation">${navigation}</nav>`:''}
    ${ui.toast?`<div class="toast" role="${ui.toastCritical?'alert':'status'}">${icon('info',18)}<span>${txt(ui.toast)}</span><button type="button" data-action="dismiss-toast" aria-label="Close message">${icon('close',16)}</button></div>`:''}
    ${ui.modalVersion?renderDocumentModal():''}
  </div>`;
}

function libraryView() {
  const q=ui.query.trim(), products=searchProducts(demo,q,ui.siteId);
  const siteOptions=SITES.map(site=>`<option value="${site.id}" ${ui.siteId===site.id?'selected':''}>${txt(site.name)}</option>`).join('');
  const entry=p=>{
    const assignments=p.assignments.filter(a=>a.siteId===ui.siteId), shown=versionForDisplay(demo,p.id,ui.siteId);
    return `<div class="field-result"><button class="product-row" type="button" data-action="product" data-id="${p.id}"><div class="product-icon">${icon('file',21)}</div><div class="product-info"><strong>${txt(p.name)}</strong><small>${txt(p.manufacturer)} · ${txt(p.code)}</small><small>${assignments.length?txt(assignments.map(a=>a.area).join(' · ')):'Other site / not assigned here'}</small></div><div class="product-end">${icon('arrow',17)}</div></button><div class="result-actions"><span>${shown?.version? (demo.connection==='offline'?'Cached fixture · currentness unknown':'Demo fixture available'):(demo.connection==='offline'?'No cached copy':'No published mock document')}</span>${shown?.version? `<button type="button" class="quiet-btn" data-action="open-document" data-id="${p.id}">Open demo document</button>`:'<span>Contact Safety / check binder</span>'}</div></div>`;
  };
  const local=products.filter(p=>p.assignments.some(a=>a.siteId===ui.siteId)), other=products.filter(p=>!local.includes(p));
  return `<div class="page-header"><h1>Find chemical safety information</h1><p>Match the product name, manufacturer and code on the label.</p></div>
    <div class="mobile-site-picker"><label for="mobile-site-switch">Fictional mine site</label><select id="mobile-site-switch">${siteOptions}</select></div>
    ${chemicalSearch()}
    <div class="section-heading"><h2>${q?'Matches at ':'Chemicals at '}${txt(siteName(ui.siteId))}</h2></div>
    <div class="product-list">${local.length?local.map(entry).join(''):'<div class="empty">No matching products assigned to this site.</div>'}</div>
    ${other.length?`<div class="section-heading other-results"><h2>Matches at other sites</h2></div><div class="product-list">${other.map(entry).join('')}</div>`:''}
    <div class="aside-tip"><div><strong>Can't find the chemical or its document?</strong><p>Do not assume a similar product is the same. Check the label, contact Safety or use the site binder.</p><button type="button" class="secondary-btn wide" data-action="g-category" data-id="New or Unlisted Chemical" data-from="search">Report missing or unidentified chemical</button></div></div>`;
}

function detailView() {
  const p=findProduct(demo,ui.productId);
  if(!p)return `<div class="empty">Product not found.</div>`;
  const shown=versionForDisplay(demo,p.id,ui.siteId);
  const offline=demo.connection==='offline';
  const other=ui.history?`<div class="history-panel"><h3>Controlled version history <span class="muted">(fictional)</span></h3>${[...p.versions].filter(v=>!offline||v.id===demo.cache[ui.siteId]?.[p.id]).reverse().map(v=>`<button type="button" class="history-row" data-action="view-revision" data-id="${p.id}" data-version="${v.id}"><span>${txt(v.label)}</span><small>${offline?'Cached copy · currentness unknown':v.id===currentVersion(p).id?'Latest demo record':'Superseded'} · ${txt(v.published)}</small>${icon('arrow',14)}</button>`).join('')}</div>`:'';
  return `<button class="breadcrumb" type="button" data-action="nav" data-page="library">← Chemical library</button>
    <div class="detail-header"><div><div class="eyebrow">FICTIONAL PRODUCT · ${txt(p.code)}</div><h1>${txt(p.name)}</h1><p>${txt(p.manufacturer)} · ${txt(siteName(ui.siteId))}</p></div>${demoChip('Demo identity')}</div>
    <div class="detail-layout"><div>
      <section class="primary-document">
        <div class="document-title"><div>${icon('file',24)}<span>Manufacturer document viewer</span></div><span class="tag warn">Mock document only</span></div>
        <div class="document-version"><strong>${txt(revisionLabel(shown?.version))}</strong><span>${offline?'Offline cache — latest version unconfirmed':shown?.version?'Latest published demo revision':'No published mock revision'}</span></div>
        <div class="document-action"><button type="button" class="primary-btn big" data-action="view-current" ${shown?.version?'':'disabled'}>${icon('file',20)} ${shown?.version?'Open demo document':offline?'No offline copy available':'No mock document published'} ${icon('arrow',18)}</button></div>
        <div class="document-disclaimer">${txt(DEMO_WARNING)}</div>
        ${!shown?.version?'<p class="g-warning">No document available. Contact Safety or locate the correct printed binder. Do not use a different product record.</p>':''}
        <div class="sync-row"><span>${icon(offline?'clock':'refresh',15)} ${txt(shown?.lastSync||'Not synchronized')}</span><span class="sync-pill ${offline?'stale':'fresh'}">${offline?'Offline — currentness unconfirmed':'Online catalog (simulated)'}</span></div>
        <div class="sync-actions"><button class="quiet-btn" type="button" data-action="sync-device" ${offline||!shown?.current?'disabled':''}>${icon('refresh',16)} Simulate device sync</button></div>
      </section>
      <div class="secondary-line"><button type="button" data-action="toggle-history" class="subtle-link" aria-expanded="${ui.history}">${icon('history',15)} Version history ${ui.history?'▴':'▾'}</button><span>Less-used archive</span></div>${other}
    </div><div class="detail-side">
      <section class="surface-card"><h2>Record status</h2>${statuses(p,ui.siteId)}<p class="helper-caption">The document status does not authorize chemical use. These statuses are fictional.</p></section>
      <section class="surface-card issue-card"><div class="issue-title">${icon('flag',21)}<h2>Notice a problem?</h2></div><p>Report observed chemical use, a mismatch, or an incorrect site status.</p><button type="button" class="secondary-btn wide" data-action="start-report" data-id="${p.id}">Report use or discrepancy ${icon('arrow',17)}</button></section>
      <div class="aside-tip compact">${icon('info',17)}<div>If a document is missing, contact Safety and use the site's verified backup process.</div></div>
    </div></div>`;
}

function reportView() {
  const p=findProduct(demo,ui.productId);if(!p)return '<div class="empty">Select a product first.</div>';
  const shared=demo.sessionMode==='shared';
  return `<button class="breadcrumb" data-action="product" data-id="${p.id}">← Back to chemical</button>
    <div class="page-header narrow"><div class="eyebrow">QUICK FIELD REPORT</div><h1>Report chemical use</h1><p>Two actions: open this form, then submit. Additional context is optional. This is a simulation.</p></div>
    <div class="form-card"><div class="form-highlight">${icon('file',18)} <div><strong>${txt(p.name)}</strong><small>${txt(p.manufacturer)} · ${txt(siteName(ui.siteId))}</small></div></div>
      <div class="field-grid"><div class="field"><label for="report-type">Report type</label><select id="report-type"><option>Observed chemical use</option><option>Discrepancy / missing document</option></select></div>
      <div class="field"><label for="session-mode">Session type <span class="field-note">(simulation)</span></label><select id="session-mode"><option value="shared" ${shared?'selected':''}>Shared shop tablet</option><option value="personal" ${!shared?'selected':''}>Individual worker session</option></select></div></div>
      <div class="field"><label for="report-name">Who is reporting? <span class="required">Required</span></label><input id="report-name" maxlength="100" placeholder="Your name" value="${shared?'':'Jordan Demo'}"/><div class="field-caption">A typed name is self-reported; it is not proof of authenticated identity.</div></div>
      <div class="field"><label for="report-area">Work area</label><input id="report-area" maxlength="100" value="${txt(areaName(p,ui.siteId)==='Not assigned'?'Unknown area':areaName(p,ui.siteId))}"/></div>
      <div class="field"><label for="report-notes">Details <span class="field-note">Optional</span></label><textarea id="report-notes" maxlength="600" rows="3" placeholder="What did you observe? Any label or SDS mismatch?"></textarea></div>
      <div class="session-facts"><div><small>Account / session used</small><strong id="session-account-text">${txt(demo.sessionAccount)}</strong></div><div><small>Person reporting</small><strong>Entered above · self-reported</strong></div></div>
      <div class="form-alert">${icon('alert',18)}<span>${demo.connection==='offline'?'OFFLINE: Submit will save locally only. No administrator is notified.':'ONLINE SIMULATION: Submit creates only an in-memory demo queue entry, not a real server report.'} For urgent hazards, contact supervision/Safety directly.</span></div>
      <button class="primary-btn wide" type="button" data-action="submit-report">${demo.connection==='offline'?'Save locally (demo)':'Submit demo report'} ${icon('arrow',18)}</button>
    </div>`;
}

function reportsView() {
  return `<div class="page-header"><div class="eyebrow">REPORT TRACKING</div><h1>My demo reports</h1><p>Local-only drafts are separate from submissions acknowledged in the simulated administrator queue.</p></div>
  <div class="report-stack">${demo.reports.length?demo.reports.map(r=>{
   const p=findProduct(demo,r.productId);const local=r.status==='local';
   return `<div class="report-card"><div class="report-card-head"><div><strong>${txt(r.id)} · ${txt(p?.name||'Unknown')}</strong><p>${txt(r.type)} · ${txt(siteName(r.siteId))}</p></div><span class="tag ${local?'warn':r.status==='resolved'?'safe':'neutral'}">${local?'Saved locally — not received':r.status==='resolved'?'Resolved (demo)':'Received (simulated)'}</span></div><div class="report-meta">Reporter: ${txt(r.reporter)} <span>·</span> Session: ${txt(r.account)}</div>${local?`<p class="local-warning">${icon('alert',15)} The administrator has NOT received this report. Reconnect with the demo open to simulate auto-retry.</p>`:`<p class="demo-receipt">${icon('check',15)} ${txt(r.receivedAt||'Simulated administrator receipt')}</p>`}</div>`;
  }).join(''):'<div class="empty">No reports yet.</div>'}</div>
  <div class="aside-tip">${icon('info',18)}<div><strong>Prototype limitation</strong><p>Reports are fictional browser-local records and are discarded by reset. No real notifications are sent.</p></div></div>`;
}


function queueBucket(report) {
  if (report.status === 'resolved') return 'closed';
  return report.triage ? 'progress' : 'review';
}
function queueBucketLabel(report) {
  if (report.status === 'resolved' && report.closure?.linkedActionId) return 'Report closed · safety action OPEN';
  return ({ review:'Needs review', progress:'In progress', closed:'Closed (demo)' })[queueBucket(report)];
}
function scopedQueueReports() {
  return demo.reports.filter(r => r.status !== 'local' &&
    (demo.role === 'admin' || r.siteId === 'cinder'));
}
function chosenQueueReport() {
  const items = scopedQueueReports();
  return items.find(r => r.id === ui.reportId) || items[0] || null;
}
function queueView() {
  if (!canPerform(demo, 'view-queue')) return noAccess('Reports inbox', 'Choose Supervisor or Admin in role preview to see fictional reports.');
  const reports = scopedQueueReports();
  const openActions = (demo.safetyActions || []).filter(item => item.status === 'open' &&
    (demo.role === 'admin' || item.siteId === 'cinder'));
  const actionNotice = openActions.length ? `<section class="ux-panel ux-safety-followups" aria-label="Outstanding safety follow-ups">
    <div class="ux-panel-heading"><h2>Open safety follow-ups</h2><span>${openActions.length} open</span></div>
    ${openActions.map(item => `<div class="ux-action-line"><div>
      <strong>${txt(item.id)} · From ${txt(item.reportId)}</strong>
      <p>${txt(item.description)}</p><small>Owner: ${txt(item.owner)} · ${txt(siteName(item.siteId))}</small>
    </div><span class="ux-status review">OPEN</span></div>`).join('')}
    <p>These safety actions remain OPEN even when a linked report was administratively closed (demo).</p>
  </section>` : '';
  const active = ui.queueFilter || 'review';
  const counts = {
    review: reports.filter(r => queueBucket(r) === 'review').length,
    progress: reports.filter(r => queueBucket(r) === 'progress').length,
    closed: reports.filter(r => queueBucket(r) === 'closed').length
  };
  const tabs = [
    ['review','Needs review'],
    ['progress','In progress'],
    ['closed','Closed']
  ].map(([key,label]) => `<button type="button" class="ux-filter ${active===key?'is-active':''}" data-action="queue-filter" data-filter="${key}" aria-pressed="${active===key}">${label} <span>${counts[key]}</span></button>`).join('');
  const visible = reports.filter(r => queueBucket(r) === active);
  const entries = visible.map(r => {
    const p = findProduct(demo,r.productId);
    return `<button type="button" class="ux-report-row" data-action="open-queue-report" data-id="${txt(r.id)}">
      <span class="ux-row-main"><strong>${txt(r.id)} · ${txt(p?.name||'Chemical')}</strong>
      <small>${txt(siteName(r.siteId))} · ${txt(r.area)}</small></span>
      <span class="ux-row-end"><span class="ux-status ${queueBucket(r)}">${queueBucketLabel(r)}</span>${icon('arrow',16)}</span>
    </button>`;
  }).join('');
  const focus = visible.find(r => r.id===ui.reportId) || visible[0];
  return `<div class="ux-queue">
    <div class="page-header ux-page-header"><div class="eyebrow">ADMIN / REPORTS</div>
      <h1>Reports inbox</h1><p>See what needs attention. Open a report to review the facts, then take action.</p></div>
     ${actionNotice}
    <div class="ux-filter-list" role="group" aria-label="Filter reports by status">${tabs}</div>
    <div class="ux-inbox-grid">
      <section class="ux-panel ux-inbox-panel" aria-label="Reports in selected category">
        <div class="ux-panel-heading"><h2>${active==='review'?'Needs review':active==='progress'?'In progress':'Closed reports'}</h2><span>${visible.length} report${visible.length===1?'':'s'}</span></div>
        ${entries || '<p class="ux-empty">No fictional reports in this category.</p>'}
      </section>
      <aside class="ux-panel ux-desktop-peek" aria-label="Selected report summary">
        <div class="ux-panel-heading"><h2>At a glance</h2><span>Selected item</span></div>
        ${focus ? `<div class="ux-peek-body"><strong>${txt(focus.id)} · ${txt(findProduct(demo,focus.productId)?.name||'Chemical')}</strong>
          <p>${txt(siteName(focus.siteId))} · ${txt(focus.area)}</p>
          <div class="ux-fact-row"><span>Status</span><strong>${queueBucketLabel(focus)}</strong></div>
          <div class="ux-fact-row"><span>Chemical use</span><strong>${txt(labelForAuthorization(authorizationAt(findProduct(demo,focus.productId),focus.siteId)))}</strong></div>
          <button type="button" class="primary-btn wide" data-action="open-queue-report" data-id="${txt(focus.id)}">Open report ${icon('arrow',16)}</button></div>` :
          '<p class="ux-empty">Select a report to see its details.</p>'}
      </aside>
    </div>
    <p class="ux-footnote">Fictional queue · No reports are delivered to a real administrator.</p>
  </div>`;
}
function queueDetailView() {
  if(!canPerform(demo,'view-queue')) return noAccess('Report detail','Select Supervisor or Admin in role preview.');
  const r = chosenQueueReport();
  if(!r) return `<button class="breadcrumb" data-action="nav" data-page="queue">← Reports inbox</button><p class="ux-empty">No received reports in scope.</p>`;
  const p = findProduct(demo,r.productId);
  const authorization = labelForAuthorization(authorizationAt(p,r.siteId));
  const state = queueBucket(r);
  const openFollowUp = (demo.safetyActions || []).find(x => x.reportId === r.id && x.status === 'open');
  return `<div class="ux-queue ux-compact-flow">
    <button type="button" class="breadcrumb" data-action="nav" data-page="queue">← Reports inbox</button>
    <div class="ux-step-line"><span>01 Inbox</span><strong>02 Report</strong><span>03 Triage</span></div>
    <header class="ux-report-heading"><div class="eyebrow">REPORT REVIEW · ${txt(r.id)}</div>
      <h1>${txt(p?.name||'Chemical')}</h1>
      <p>${txt(siteName(r.siteId))} · ${txt(r.area)}</p>
      <span class="ux-status ${state}">${queueBucketLabel(r)}</span></header>
    <section class="ux-panel ux-risk-panel" aria-label="Chemical use authorization">
      <div class="ux-panel-heading"><h2>Use authorization</h2><span>Site status</span></div>
      <strong>${txt(authorization)}</strong>
      <p>Verifying a manufacturer document or reviewing this report does not authorize chemical use.</p>
    </section>
    ${openFollowUp ? `<section class="ux-panel ux-safety-followups">
      <div class="ux-panel-heading"><h2>Safety follow-up still OPEN</h2><span>${txt(openFollowUp.id)}</span></div>
      <p><strong>Owner: ${txt(openFollowUp.owner)}</strong> · ${txt(openFollowUp.description)}</p>
      <p>Closing the original report did not complete this safety action or approve chemical use.</p>
    </section>` : ''}
    <section class="ux-panel ux-summary-panel">
      <div class="ux-panel-heading"><h2>What was reported?</h2><span>${txt(r.type)}</span></div>
      <p class="ux-observation">${txt(r.notes||'No additional details provided.')}</p>
      <div class="ux-identity-grid">
        <div><small>Person reporting</small><strong>${txt(r.reporter)}</strong><span>Self-reported, not authenticated</span></div>
        <div><small>Account / session</small><strong>${txt(r.account)}</strong><span>Actual demo session used</span></div>
      </div>
    </section>
    <section class="ux-panel ux-next-panel">
      <div class="ux-panel-heading"><h2>Next action</h2><span>${state==='closed'?'Completed (demo)':r.triage?'Continue review':'Step 3 of 3'}</span></div>
      ${state==='closed'?(openFollowUp?'<p>The original report was closed by transfer, but the linked safety action remains OPEN and accountable.</p>':'<p>Field verification was documented in this demo. Report history is available below.</p>'):
        `<p>${r.triage?'Initial triage was recorded. Review disposition or update the follow-up.':'Confirm the situation and document the initial safety triage.'}</p>
        <button type="button" class="primary-btn wide ux-large-action" data-action="open-queue-triage"> ${r.triage?'Continue to disposition':'Review & record triage'} ${icon('arrow',17)}</button>
        ${canPerform(demo,'acknowledge',r.siteId)?
          `<button type="button" class="ux-text-action" data-action="ack-report" data-id="${txt(r.id)}">Acknowledge this report</button>`:''}`}
    </section>
    <details class="ux-panel ux-disclosure"><summary>Report history and additional details</summary>
      <p>Report type: ${txt(r.type)}</p><p>Received: ${txt(r.receivedAt||'Simulated')}</p>
      <ul>${r.audit.map(event=>`<li>${txt(event)}</li>`).join('')}</ul></details>
    <p class="ux-footnote">This is a demonstration. Urgent hazards require direct contact with supervision or Safety.</p>
  </div>`;
}
function queueTriageView() {
  if(!canPerform(demo,'view-queue')) return noAccess('Safety triage','Select Supervisor or Admin in role preview.');
  const r = chosenQueueReport();
  if(!r) return `<button type="button" class="breadcrumb" data-action="nav" data-page="queue">← Reports inbox</button><p class="ux-empty">No report selected.</p>`;
  const p = findProduct(demo,r.productId);
  const canTriage = canPerform(demo,'triage',r.siteId);
  const canResolve = canPerform(demo,'resolve',r.siteId);
  const done = r.status === 'resolved';
  return `<div class="ux-queue ux-compact-flow">
    <button type="button" class="breadcrumb" data-action="nav" data-page="queue-detail">← Report summary</button>
    <div class="ux-step-line"><span>01 Inbox</span><span>02 Report</span><strong>03 Triage</strong></div>
    <header class="ux-report-heading"><div class="eyebrow">SAFETY REVIEW · ${txt(r.id)}</div>
      <h1>Initial safety triage</h1>
      <p>${txt(p?.name||'Chemical')} · ${txt(siteName(r.siteId))}</p></header>
    <section class="ux-panel ux-risk-panel ux-risk-compact">
      <div class="ux-fact-row"><span>Use authorization</span><strong>${txt(labelForAuthorization(authorizationAt(p,r.siteId)))}</strong></div>
      <p>Report observations and use authorization are separate. Field communication is still required for urgent hazards.</p>
    </section>
    <section class="ux-panel ux-triage-card">
      <div class="ux-panel-heading"><h2>Verify reported chemical use</h2><span>Demo only</span></div>
      <div class="field"><label for="triage-use">What is known about chemical use?</label>
        <select id="triage-use" ${done?'disabled':''}>
          <option value="unknown" ${r.triage?.useState==='unknown'?'selected':''}>Unknown — field verification needed</option>
          <option value="in-use" ${r.triage?.useState==='in-use'?'selected':''}>Currently reported in use</option>
          <option value="stored" ${r.triage?.useState==='stored'?'selected':''}>Stored / not known to be in use</option>
        </select></div>
      <div class="field"><label for="triage-note">Follow-up notes</label>
        <textarea id="triage-note" rows="3" placeholder="Document what must be checked and who should follow up" ${done?'disabled':''}>${txt(r.triage?.note||'')}</textarea></div>
      ${!done?`<button type="button" class="primary-btn wide ux-large-action" data-action="triage-report" data-id="${txt(r.id)}" ${canTriage?'':'disabled'}>Record triage ${icon('check',17)}</button>`:''}
      ${!canTriage&&!done?'<p class="help-warning">This role does not have permission to change the triage record.</p>':''}
    </section>
    ${r.triage?`<section class="ux-panel ux-disposition-card">
      <div class="ux-panel-heading"><h2>Disposition</h2><span>${done?'Recorded':'After triage'}</span></div>
      <p>Report closure does not authorize chemical use. Triage alone is not evidence that field verification is complete.</p>
      ${!done?`<div class="field"><label for="closure-mode">How will this concern be handled?</label>
        <select id="closure-mode">
          <option value="pending" ${(ui.closureMode||'pending')==='pending'?'selected':''}>Outstanding — keep In Progress</option>
          <option value="verified" ${ui.closureMode==='verified'?'selected':''}>Field verification completed (demo)</option>
          <option value="transferred" ${ui.closureMode==='transferred'?'selected':''}>Transfer to a tracked OPEN safety action</option>
        </select></div>
        ${ui.closureMode==='verified'?`<div class="ux-closure-fields">
          ${r.triage.useState==='unknown'?'<p class="ux-closure-warning">Field verification is still recorded as Unknown. Update triage to the verified use status before closing.</p>':''}
          <div class="field"><label for="close-outcome">Verified review outcome</label>
            <select id="close-outcome"><option value="">Select an outcome — no default</option>
              <option value="confirmed" ${ui.closureDraft?.["close-outcome"]==="confirmed"?"selected":""}>Confirmed in use (authorization remains separate)</option>
              <option value="not-found" ${ui.closureDraft?.["close-outcome"]==="not-found"?"selected":""}>Not found after field check</option>
              <option value="misidentified" ${ui.closureDraft?.["close-outcome"]==="misidentified"?"selected":""}>Different chemical identified</option>
            </select></div>
          <div class="field"><label for="closure-evidence">Field verification evidence (required)</label>
            <textarea id="closure-evidence" rows="3" maxlength="500" placeholder="Describe fictional completed checks and findings">${txt(ui.closureDraft?.["closure-evidence"]||"")}</textarea></div>
          <button class="secondary-btn wide" type="button" data-action="resolve-report" data-id="${txt(r.id)}"
            ${canResolve && r.triage.useState!=='unknown'?'':'disabled'}>Close verified demo report</button>
        </div>`:''}
        ${ui.closureMode==='transferred'?`<div class="ux-closure-fields">
          <p class="ux-closure-warning">The linked safety action will remain OPEN and visible in the administrator Inbox.</p>
          <div class="field"><label for="follow-up-owner">Accountable follow-up owner (required)</label>
            <input id="follow-up-owner" maxlength="100" placeholder="Fictional supervisor or responsible role" value="${txt(ui.closureDraft?.["follow-up-owner"]||"")}" /></div>
          <div class="field"><label for="follow-up-description">Outstanding safety action (required)</label>
            <textarea id="follow-up-description" rows="3" maxlength="500" placeholder="Describe field verification still required">${txt(ui.closureDraft?.["follow-up-description"]||"")}</textarea></div>
          <button class="secondary-btn wide" type="button" data-action="resolve-report" data-id="${txt(r.id)}"
            ${canResolve?'':'disabled'}>Transfer to OPEN action & close demo report</button>
        </div>`:''}
        ${(!ui.closureMode||ui.closureMode==='pending')?
          '<p class="ux-closure-warning">Field verification remains outstanding. This report stays In Progress.</p>':''}`:
        `<div class="ux-closure-complete">
          ${r.closure?.linkedActionId?`<p><strong>Linked open action: ${txt(r.closure.linkedActionId)}</strong>. The safety follow-up is not completed.</p>`:
            `<p><strong>Field verification recorded (demo).</strong> ${txt(r.closure?.evidence||'')}</p>`}
          <p>Chemical-use authorization remains separate and is not changed by closeout.</p>
        </div>`}
      </section>`:
      '<p class="ux-footnote">Disposition becomes available after triage is recorded.</p>'}
    <details class="ux-panel ux-disclosure"><summary>Audit history</summary>
      <ul>${r.audit.map(entry=>`<li>${txt(entry)}</li>`).join('')}</ul></details>
  </div>`;
}
function settingsView() {
  if(demo.role!=='admin') return noAccess('Admin settings','Select Admin role preview to inspect fictional permission controls.');
  return `<div class="ux-queue">
    <div class="page-header ux-page-header"><div class="eyebrow">ADMIN / SETTINGS</div>
      <h1>Permissions</h1><p>Configure who can carry out administrator tasks. This is a role preview, not real account security.</p></div>
    <section class="ux-panel ux-settings-card">
      <div class="ux-panel-heading"><h2>Delegated supervisor access</h2><span>Fictional</span></div>
      <p>Allow the Cinder Ridge supervisor to record initial safety triage for reports at that site.</p>
      <label class="ux-setting-toggle"><input id="grant-triage" type="checkbox" ${demo.delegated.triageCinder?'checked':''} ${demo.connection==='online'?'':'disabled'}/>
        <span><strong>Supervisor may record triage</strong><small>Cinder Ridge only · Can be revoked</small></span></label>
    </section>
    <p class="ux-footnote">Application permissions never grant authority to approve a chemical for use.</p>
  </div>`;
}

function documentsView() {
  if(demo.role!=='admin')return noAccess('Document review','Switch to Admin role preview to test fictional document verification and publication.');
  const p=findProduct(demo,ui.adminProductId);
  const classNames={routine:'Routine document update',significant:'Safety-significant change',uncertain:'Uncertain — further review required'};
  const online=demo.connection==='online';
  return `<button class="breadcrumb" data-action="nav" data-page="inventory-detail" type="button">← Chemical record</button><div class="page-header"><div class="eyebrow">SIMULATED DOCUMENT CONTROL</div><h1>Review & publish a demo revision</h1><p>One fictitious administrator can review a mock fixture, classify a change, and publish an illustrative revision. No real SDSs are processed.</p></div>
    <div class="review-layout"><div class="form-card">
      <div class="field"><label for="admin-product">Fictional product</label><select id="admin-product">${demo.products.map(x=>`<option value="${x.id}" ${p.id===x.id?'selected':''}>${txt(x.name)}</option>`).join('')}</select></div>
      <div class="fixture-warning">${icon('alert',20)}<div><strong>DEMO DOCUMENT FIXTURE ONLY</strong><p>${txt(DEMO_WARNING)}. This is not manufacturer SDS verification.</p></div></div>
      <div class="field checkline"><label><input type="checkbox" id="fixture-check" ${ui.fixtureChecked?'checked':''}/> I reviewed this fictional document fixture against the fictional product identity</label></div>
      <div class="field"><label for="classification">Illustrative revision classification</label><select id="classification">${CLASSIFICATIONS.map(c=>`<option value="${c}" ${ui.classification===c?'selected':''}>${txt(classNames[c])}</option>`).join('')}</select></div>
      <button type="button" class="primary-btn wide" data-action="publish-revision" ${online&&ui.fixtureChecked?'':'disabled'}>${icon('check',18)} Publish demo revision</button>
      <p class="field-caption">Publication here changes the browser-local demo catalog only. It does not change GitHub, any server, or a real SDS.</p>
    </div><div><section class="surface-card"><h2>Product / document control</h2><p class="small-muted">${txt(p.manufacturer)} · ${txt(p.code)}</p><div class="stat-row"><span>Latest demo revision</span><strong>${txt(currentVersion(p)?.label||'No published revision')}</strong></div><div class="stat-row"><span>Recorded revisions</span><strong>${p.versions.length}</strong></div><div class="stat-row"><span>Mine site assignments</span><strong>${p.assignments.length}</strong></div></section>
      <section class="surface-card"><h2>What publication demonstrates</h2><ol class="light-list"><li>Controlled revision advances.</li><li>Worker's current online document changes.</li><li>Simulated device and binder update tasks appear.</li><li>Earlier cached copy stays unchanged until a demo sync.</li></ol></section></div></div>`;
}

function distributionView() {
  if(demo.role!=='admin')return noAccess('Distribution','Switch to Admin role preview to see the fictional device and binder update queue.');
  return `<div class="page-header"><div class="eyebrow">SIMULATED DOCUMENT DELIVERY</div><h1>Distribution tracking</h1><p>Publishing a mock revision creates outstanding device and binder tasks. This panel does not track real equipment or physical binders.</p></div>
    <div class="metrics"><div><small>Pending updates</small><strong>${demo.distribution.filter(d=>d.status==='pending').length}</strong></div><div><small>Confirmed in demo</small><strong>${demo.distribution.filter(d=>d.status==='confirmed').length}</strong></div><div><small>Sites represented</small><strong>${SITES.length}</strong></div></div>
    <div class="distribution-list">${demo.distribution.length?demo.distribution.map(d=>{
      const product=findProduct(demo,d.productId), pending=d.status==='pending';
      return `<div class="distribution-row"><div class="distribution-symbol">${icon(d.type==='binder'?'book':'refresh',18)}</div><div><strong>${txt(product?.name||'Chemical')} · ${txt(d.versionId)}</strong><small>${txt(siteName(d.siteId))} · ${d.type==='binder'?txt(d.area)+' binder':'Site demo device pack'}</small></div><span class="tag ${pending?'warn':d.status==='superseded'?'neutral':'safe'}">${pending?'Pending':d.status==='superseded'?'Superseded — not delivered':'Confirmed (demo)'}</span>${d.type==='binder'&&pending?`<button class="quiet-btn" data-action="confirm-binder" data-id="${txt(d.id)}" ${demo.connection==='online'?'':'disabled'}>Confirm replacement</button>`:''}${d.type==='device'&&pending?`<button class="quiet-btn" data-action="sync-device" data-id="${d.productId}" data-site="${d.siteId}" ${demo.connection==='online'?'':'disabled'}>Simulate sync</button>`:''}</div>`;
    }).join(''):'<div class="empty">No demo revisions have been published yet. Use Document review to create a distribution example.</div>'}</div>
    ${demo.eventLog.length?`<section class="surface-card"><h2>Illustrative event history</h2><ul class="light-list">${demo.eventLog.map(e=>`<li>${txt(e)}</li>`).join('')}</ul></section>`:''}`;
}

function noAccess(title,help){return `<div class="empty-permission">${icon('lock',32)}<h1>${txt(title)}</h1><p>${txt(help)}</p><div class="microcopy">This role switch is a visual demonstration, not real authentication.</div></div>`;}

function renderDocumentModal(){
  const p=findProduct(demo,ui.productId);
  const v=p?.versions.find(v=>v.id===ui.modalVersion);
  if(!p||!v)return '';
  const latest=demo.connection==='online'&&v.id===currentVersion(p)?.id;
  const offline=demo.connection==='offline';
  return `<div class="modal-backdrop" data-action="close-modal"><section class="document-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><div class="eyebrow">FICTIONAL DOCUMENT PREVIEW</div><h2 id="modal-title">${txt(p.name)} · ${txt(v.label)}</h2></div><button class="icon-btn" type="button" data-action="close-modal" aria-label="Close document">${icon('close',22)}</button></header><div class="modal-body"><div class="fixture-masthead">${txt(DEMO_WARNING)}</div><div class="fixture-sheet"><div class="fixture-brand">MOCK DOCUMENT · DEMO FIXTURE</div><h3>${txt(p.name)}</h3><p>${txt(p.manufacturer)}</p><div class="fixture-rule"></div><strong>${txt(v.label)} ${latest&&!offline?'· Latest published demo revision':'· Historical or cached demo revision'}</strong><p>Sample screen to test navigation, revision labels and hierarchy. It intentionally contains <strong>no chemical hazards, exposure limits, protective equipment instructions or emergency procedures</strong>.</p><div class="faux-disclaimer">This preview is not a Safety Data Sheet and is not suitable for safety decisions.</div></div></div><footer><span>${txt(v.published)} · ${offline?'Offline demo cache':'Online demo catalog'}</span><button type="button" class="secondary-btn" data-action="close-modal">Close viewer</button></footer></section></div>`;
}
function render() {
  saveDemo();
  let content=gView();
  if(content===undefined) switch(ui.page){
    case 'detail':content=detailView();break;
    case 'report':content=reportView();break;
    case 'reports':content=reportsView();break;
    case 'queue':content=queueView();break;
    case 'queue-detail':content=queueDetailView();break;
    case 'queue-triage':content=queueTriageView();break;
    case 'settings':content=settingsView();break;
    case 'documents':content=documentsView();break;
    case 'distribution':content=distributionView();break;
    default:content=libraryView();
  }
  const wasModal=Boolean(root.querySelector?.('.document-modal'));
  root.innerHTML=shell(content);
  if(ui.modalVersion){
    const dialog=root.querySelector?.('.document-modal');
    dialog?.querySelector('button')?.focus();
  }else if(wasModal){
    const target=root.querySelector?.('[data-action="view-current"]')||root.querySelector?.('[data-action="open-document"][data-id="'+ui.productId+'"]');
    target?.focus();
  }
  refreshToastTimer();
}

// Route changes should never inherit scroll position from the previous screen.
// In-page changes (history expansion, demo controls) retain the current scroll.
function resetScrollOnPageChange(previousPage) {
  if (ui.page === previousPage) return;
  window.scrollTo(0, 0);
  window.requestAnimationFrame(() => window.scrollTo(0, 0));
}

function act(action,element) {
  ui.toastCritical = false;
  const previousPage = ui.page;
  const id=element.dataset.id;
  if(action.startsWith('g-') && gAct(action,element)){render();resetScrollOnPageChange(previousPage);return;}
  switch(action){
    case 'nav': gNavigate(element.dataset.page,element); break;
    case 'product': ui.productId=id;ui.page='detail';ui.history=false;ui.toast=''; break;
    case 'start-report': ui.productId=id;ui.guidedProduct=id;ui.guidedCategory=CONCERN_TYPES[2];ui.guidedDraft={};ui.page='concern-report';ui.toast=''; break;
    case 'open-document': {ui.productId=id;ui.history=false;const shown=versionForDisplay(demo,id,ui.siteId);if(shown?.version)ui.modalVersion=shown.version.id;break;}
    case 'view-current': {const shown=versionForDisplay(demo,ui.productId,ui.siteId);if(shown?.version)ui.modalVersion=shown.version.id;break;}
    case 'view-revision': {if(demo.connection==='offline'&&demo.cache[ui.siteId]?.[id]!==element.dataset.version)throw new Error('That revision is not available offline.');ui.productId=id;ui.modalVersion=element.dataset.version;break;}
    case 'close-modal': ui.modalVersion=null;break;
    case 'toggle-history': ui.history=!ui.history;break;
    case 'dismiss-toast':ui.toast='';break;
    case 'toggle-network':{
      const next=demo.connection==='online'?'offline':'online';
      if(next==='online'&&globalThis.navigator?.onLine===false)throw new Error('Device is offline. Reconnect before resuming online simulation.');
      const update=setConnection(demo,next);demo=update.state;
      ui.toast=next==='offline'?'Offline simulation: server currentness and receipt cannot be verified.':`Online simulation resumed. ${update.retried} local draft${update.retried===1?'':'s'} moved to demo queue.`;
      break;
    }
    case 'submit-report': {
      const values={productId:ui.productId,siteId:ui.siteId,
        area:document.getElementById('report-area')?.value,type:document.getElementById('report-type')?.value,
        reporter:document.getElementById('report-name')?.value,notes:document.getElementById('report-notes')?.value};
      const res=submitDemoReport(demo,values);demo=res.state;ui.page='reports';
      ui.toast=res.report.status==='local'?'Saved locally only. Not received by an administrator.':'Simulated receipt created. No real administrator or server received this.';
      break;
    }
    case 'queue-filter': ui.queueFilter=element.dataset.filter;ui.page='queue';ui.toast='';break;
    case 'open-queue-report': ui.reportId=id;ui.page='queue-detail';ui.closureMode='pending';ui.closureDraft={'follow-up-owner':'','follow-up-description':'','closure-evidence':'','close-outcome':''};ui.toast='';break;
    case 'open-queue-triage': ui.page='queue-triage';ui.closureMode='pending';ui.closureDraft={'follow-up-owner':'','follow-up-description':'','closure-evidence':'','close-outcome':''};ui.toast='';break;
    case 'select-report': ui.reportId=id;ui.page='queue-detail';break;
    case 'triage-report': {
      demo=recordTriage(demo,id,document.getElementById('triage-use')?.value,document.getElementById('triage-note')?.value);
      ui.queueFilter='progress';ui.closureMode='pending';ui.toast='Triage recorded in this demo session; field response remains outside the app.';break;
    }
    case 'ack-report':demo=acknowledgeReport(demo,id);ui.toast='Acknowledgment recorded in demo audit trail.';break;
    case 'resolve-report': {
      const mode=ui.closureMode||'pending';
      // Store the entered values BEFORE validation; a rejected submission must
      // never erase a worker/supervisor's typed follow-up details.
      for (const field of ['close-outcome','closure-evidence','follow-up-owner','follow-up-description']) {
        const value=document.getElementById(field)?.value;
        if (value !== undefined) ui.closureDraft[field]=value;
      }
      const outcome=mode==='transferred'?'transferred':ui.closureDraft['close-outcome']||'';
      const closure={mode, evidence:ui.closureDraft['closure-evidence'],
        owner:ui.closureDraft['follow-up-owner'],
        description:ui.closureDraft['follow-up-description']};
      demo=resolveReport(demo,id,outcome,closure);
      ui.closureDraft={'follow-up-owner':'','follow-up-description':'','closure-evidence':'','close-outcome':''};
      ui.closureMode='pending';ui.page='queue-detail';ui.queueFilter='closed';
      ui.toast=mode==='transferred'?'Demo report transferred to a tracked OPEN safety action. No real notification sent.':
        'Field verification recorded; demo report closed. Chemical-use authorization unchanged.';
      break;
    }
    case 'publish-revision': {
      const res=publishDemoRevision(demo,ui.adminProductId,{fixtureChecked:ui.fixtureChecked,classifiedAs:ui.classification});
      demo=res.state;ui.fixtureChecked=false;ui.toast=`${res.version.label} published in DEMO ONLY. Check Library and Distribution views.`;break;
    }
    case 'sync-device':demo=synchronizeDemoDevice(demo,id||ui.productId,element.dataset.site||ui.siteId);ui.toast='Simulated device cache updated. This does not sync a real device.';break;
    case 'confirm-binder':demo=confirmDemoBinder(demo,id);ui.toast='Simulated binder replacement confirmed. No physical binder was checked.';break;
    case 'reset':if(window.confirm('Reset the fictional demo data and discard locally saved demo reports?')){storageConflict=false;try{storedSnapshot=globalThis.localStorage?.getItem(STORAGE_KEY)??null;}catch(_){}demo=createDemoState();if(globalThis.navigator?.onLine===false)demo=setConnection(demo,'offline').state;ui={page:'home',guidedDraft:{},guidedFilter:'mine',productId:'chem-001',siteId:'cinder',query:'',history:false,modalVersion:null,reportId:'R-001',adminProductId:'chem-001',fixtureChecked:false,classification:'uncertain',toast:'Fictional demo reset.',queueFilter:'review',closureMode:'pending',closureDraft:{'follow-up-owner':'','follow-up-description':'','closure-evidence':'','close-outcome':''}};}break;
  }
  render();
  resetScrollOnPageChange(previousPage);
}
root.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el)return;
  if(el.dataset.action==='close-modal' && e.target.closest('.document-modal') && !e.target.closest('button'))return;
  try{for(const field of document.querySelectorAll?.('[id^="g-"]')||[])gCapture(field);act(el.dataset.action,el);}catch(err){ui.toast=err.message;ui.toastCritical=true;render();}
});
root.addEventListener('change',e=>{
 const el=e.target;
 if(gCapture(el)){if(el.id==='g-verified-product')delete gDraft()['g-revision'];if(['g-area-site','g-area-name'].includes(el.id)){if(el.id==='g-area-site')delete gDraft()['g-area-name'];for(const f of ['g-presence','g-authorization','g-area-note','g-assessment-confirmed'])delete gDraft()[f];}if(['g-category','g-product','g-preset','g-grant-site','g-duration','g-verified-product','g-document-resolution','g-risk','g-area-site','g-area-name','g-authorization'].includes(el.id))render();return;}
 const previousPage = ui.page;
 ui.toastCritical = false;
 try{
  switch(el.id){
   case 'role-switch':demo.role=el.value;ui.guidedDraft={};ui.page='home';ui.queueFilter='review';ui.toast='Role preview changed. No authentication occurred.';break;
   case 'mobile-site-switch':
   case 'site-switch':ui.siteId=el.value;ui.page=ui.page==='home'?'home':'library';ui.guidedDraft={};ui.query='';ui.toast='';break;
   case 'session-mode':demo.sessionMode=el.value;demo.sessionAccount=el.value==='shared'?'Shared Shop Tablet':'Jordan Demo Account';break;
   case 'admin-product':ui.adminProductId=el.value;ui.fixtureChecked=false;break;
   case 'classification':ui.classification=el.value;break;
   case 'closure-mode':ui.closureMode=el.value;break;
   case 'close-outcome':ui.closureDraft['close-outcome']=el.value;break;
   case 'fixture-check':ui.fixtureChecked=el.checked;break;
   case 'grant-triage':demo=setDemoDelegation(demo,el.checked);ui.toast='Simulated Supervisor Cinder Ridge triage permission updated.';break;
   default:return;
  }
  render();
  resetScrollOnPageChange(previousPage);
 }catch(err){ui.toast=err.message;ui.toastCritical=true;render();}
});
root.addEventListener('input',e=>{
 if(gCapture(e.target))return;
 if (['follow-up-owner','follow-up-description','closure-evidence'].includes(e.target.id)) {
   ui.closureDraft[e.target.id]=e.target.value;
   return;
 }
 if(e.target.id==='chemical-search'){
  const pos=e.target.selectionStart;
  ui.query=e.target.value;
  if(ui.page==='home')ui.page='library';
  render();const search=document.getElementById('chemical-search');
  if(search){search.focus();try{search.setSelectionRange(pos,pos);}catch(_){}}
 }
});
function gDraft(){return ui.guidedDraft??={};}

function gVal(id, fallback=''){return gDraft()[id]??fallback;}

function gRead(id,fallback=''){const el=document.getElementById(id);return el?(el.type==='checkbox'?Boolean(el.checked):el.value):gVal(id,fallback);}

function gOptions(values,selected){return values.map(v=>{const [id,label]=Array.isArray(v)?v:[v,v];return `<option value="${txt(id)}" ${String(selected)===String(id)?'selected':''}>${txt(label)}</option>`;}).join('');}

function gSelect(id,label,values,def=''){return `<div class="field"><label for="${id}">${txt(label)}</label><select id="${id}">${gOptions(values,gVal(id,def))}</select></div>`;}

function gText(id,label,def='',rows=3){return `<div class="field"><label for="${id}">${txt(label)}</label><textarea id="${id}" rows="${rows}" maxlength="1000">${txt(gVal(id,def))}</textarea></div>`;}

function gInput(id,label,def='',type='text'){return `<div class="field"><label for="${id}">${txt(label)}</label><input id="${id}" type="${type}" value="${txt(gVal(id,def))}" /></div>`;}

function gCheck(id,label,def=false){return `<label class="g-check"><input type="checkbox" id="${id}" ${gVal(id,def)?'checked':''}/> <span>${txt(label)}</span></label>`;}

function gButton(label,action,attrs='',secondary=false,disabled=false){return `<button class="${secondary?'secondary-btn':'primary-btn'} wide g-action" type="button" data-action="${action}" ${attrs} ${disabled?'disabled':''}>${txt(label)} ${secondary?'':icon('arrow',17)}</button>`;}

function gCard(title,description,page,glyph='clipboard',attrs=''){return `<button class="g-launch" type="button" data-action="nav" data-page="${page}" ${attrs}><span class="g-launch-icon">${icon(glyph,29)}</span><strong>${txt(title)}</strong><span>${txt(description)}</span><span class="g-launch-arrow">${icon('arrow',20)}</span></button>`;}

function gBack(page,label){return `<button class="breadcrumb g-back" data-action="nav" data-page="${page}" type="button">← ${txt(label)}</button>`;}

function gHead(title,sub='',back=''){return `${back}<div class="page-header g-heading"><h1>${txt(title)}</h1>${sub?`<p>${txt(sub)}</p>`:''}</div>`;}

function gStage(r){return concernStage(demo,r);}

function gLabel(stage){return ({local:'Saved locally — not yet received',review:'Needs review',reviewed:'Reviewed — choose next action',resolve:'In progress',close:'Ready for closure',closed:'Closed'})[stage]||'Unknown';}

function gName(r){return findProduct(demo,r.productId)?.name||r.productName||'Unidentified chemical';}

function gCase(){return demo.reports.find(r=>r.id===ui.reportId);}

function gCan(action,r){return Boolean(r&&casePermissions(demo,action,r.siteId,r.area));}

function gTeamAccess(){return demo.role==='admin'||SITES.some(s=>s.areas.some(a=>['view','review','investigate'].some(p=>casePermissions(demo,p,s.id,a))));}

function gAdmin(){return demo.role==='admin';}

function gUrgent(){return `<p class="g-warning">${icon('alert',17)} Immediate or uncertain safety hazards: contact supervision or Safety directly and follow site procedures. Do not rely solely on this demo.</p>`;}

function gStageBar(r){
 const stage=gStage(r),active=({local:0,review:1,reviewed:1,resolve:2,close:3,closed:4})[stage]??0;
 return `<div class="g-steps" aria-label="Concern progress">${['Report','Review','Resolve','Close'].map((s,i)=>`<span class="${i<active?'done':i===active?'active':''}">${i<active?'✓ ':''}${s}</span>`).join('')}</div>`;
}

function gCaseHeader(r,title){return `${gHead(title||gName(r),`${r.id} · ${siteName(r.siteId)} · ${r.area}`,gBack('concern-list','Concern list'))}${gStageBar(r)}<div class="g-status"><strong>${txt(gLabel(gStage(r)))}</strong></div>`;}

function gHome(){
 const role=DEMO_PEOPLE.find(p=>p.id===demo.role)?.name||'Demo Field User';
 return `${gHead('SkyFire SDS',`${role} · ${siteName(ui.siteId)}`)}<div class="mobile-site-picker"><label for="mobile-site-switch">Fictional mine site</label><select id="mobile-site-switch">${gOptions(SITES.map(s=>[s.id,s.name]),ui.siteId)}</select></div>
 ${chemicalSearch()}<div class="g-launches">${gCard('SDS Library','Find chemical safety information.','library','book')}
 ${gCard('Chemical Concerns','Report and track chemical concerns.','concerns','clipboard')}
 ${gAdmin()?gCard('Chemical Management','Manage chemical records, documents and revisions.','management','layers'):''}</div>
 ${gAdmin()?`<div class="g-secondary">${gCard('Settings','Users, permissions and demo configuration.','settings','users')}</div>`:''}
 <p class="field-caption">Fictional demo only. Submitted reports and record changes are stored in this browser when storage is available. No real SDSs, accounts or notifications.</p><button type="button" class="text-button demo-reset-mobile" data-action="reset">Reset fictional demo</button>`;
}

function gConcerns(){
 const rs=demo.reports.filter(r=>(gAdmin()||r.siteId===ui.siteId)&&canSeeConcern(demo,r));
 const n=(st)=>rs.filter(r=>st.includes(gStage(r))).length;
 return `${gHead('Chemical Concerns',gAdmin()?'All sites · admin queues':siteName(ui.siteId),gBack('home','Home'))}<div class="g-launches">
 ${gCard('Report a Concern','Submit a new chemical concern.','concern-types','flag')}
 ${gCard('My Reports','Track concerns submitted in this fictional role.','concern-list','history','data-filter="mine"')}
 ${gTeamAccess()?gCard('Assigned to Me','Investigations requiring my attention.','concern-list','users','data-filter="assigned"'):''}
 ${gAdmin()||rs.some(r=>gCan('review',r))?gCard('Needs Review',`${n(['review','reviewed'])} concerns to assess or assign.`,'concern-list','clipboard','data-filter="review"'):''}
 ${gTeamAccess()?gCard(gAdmin()?'In Progress':'Department Concerns',`${n(gAdmin()?['resolve']:['review','reviewed','resolve','close'])} active concerns within your access.`,'concern-list','clock','data-filter="progress"'):''}
 ${gAdmin()||rs.some(r=>gCan('close',r))?gCard('Ready for Closure',`${n(['close'])} awaiting verification.`,'concern-list','check','data-filter="ready"'):''}
 ${gTeamAccess()?gCard('Closed','Completed concerns and retained history.','concern-list','history','data-filter="closed"'):''}</div>`;
}

function gList(){
 const filter=ui.guidedFilter||'mine';const title=({mine:'My Reports',assigned:'Assigned to Me',review:'Needs Review',progress:gAdmin()?'In Progress':'Department Concerns',ready:'Ready for Closure',closed:'Closed Concerns'})[filter]||'Chemical Concerns';
 let rs=demo.reports.filter(r=>(gAdmin()||filter==='mine'||r.siteId===ui.siteId)&&(filter==='mine'?canSeeConcern(demo,r,'mine'):canSeeConcern(demo,r)));
 rs=rs.filter(r=>{const s=gStage(r);return filter==='mine'||(filter==='assigned'&&r.caseFlow?.owner===demo.role&&s==='resolve')||(filter==='review'&&['review','reviewed'].includes(s))||(filter==='progress'&&(gAdmin()?s==='resolve':['review','reviewed','resolve','close'].includes(s)))||(filter==='ready'&&s==='close')||(filter==='closed'&&s==='closed');});
 return `${gHead(title,`${rs.length} fictional concern${rs.length===1?'':'s'}`,gBack('concerns','Chemical Concerns'))}<div class="g-launches">${rs.map(r=>`<button class="g-case-row" data-action="g-open" data-id="${txt(r.id)}" type="button"><strong>${txt(gName(r))}</strong><span>${txt(r.id)} · ${txt(siteName(r.siteId))} · ${txt(r.area)}</span><span class="g-case-status">${txt(gLabel(gStage(r)))}</span>${r.caseFlow?.owner?`<small>Responsible: ${txt(concernOwner(demo,r))}</small>`:''}<span class="g-launch-arrow">${icon('arrow',19)}</span></button>`).join('')||'<p class="empty">No matching concerns.</p>'}</div>`;
}

function gTypes(){
 return `${gHead('Report a Concern','What would you like to report?',gBack('concerns','Chemical Concerns'))}<div class="g-launches">${CONCERN_TYPES.map((t,i)=>`<button class="g-launch" data-action="g-category" data-id="${txt(t)}" type="button"><span class="g-launch-icon">${icon(['layers','file','flag','info'][i],27)}</span><strong>${txt(t)}</strong><span>${['A chemical I cannot find in the library.','A missing or potentially incorrect document.','Use, location or status needs review.','Something else that needs attention.'][i]}</span><span class="g-launch-arrow">${icon('arrow',18)}</span></button>`).join('')}</div>${gUrgent()}`;
}

function gReport(){
 const category=gVal('g-category',ui.guidedCategory||CONCERN_TYPES[2]);
 const p=findProduct(demo,gVal('g-product',ui.guidedProduct||''));
 const site=SITES.find(s=>s.id===ui.siteId);
 return `${gHead('Report a Concern',siteName(ui.siteId),gBack(ui.guidedProduct?'detail':'concern-types','Back'))}<div class="form-card g-form">
 ${gSelect('g-category','Concern type',CONCERN_TYPES,category)}
 ${gSelect('g-product','Chemical (if known)',[['','New or unidentified chemical'],...demo.products.map(p=>[p.id,p.name])],ui.guidedProduct||'')}
 ${!p?gInput('g-product-name','Name on label, if known'):''}
 ${gSelect('g-area','Work area (choose Unknown if unsure)',[...site.areas,'Unknown area'],'Unknown area')}
 ${gSelect('g-reported-use','Is it being used?',[['unknown','Unknown'],['in-use','Observed in use'],['stored','Present / stored; use not established']],'unknown')}
 ${gSelect('g-media',category===CONCERN_TYPES[0]?'Photo or video evidence (demo)':'Supporting evidence (optional demo)',[['none','No attachment selected'],['attached','Simulate attached photo or video'],['unavailable','Unable to provide photo or video']],'none')}
 ${gText('g-notes','Additional information (optional)','',2)}
 ${gInput('g-reporter','Reported by',demo.sessionMode==='personal'?DEMO_PEOPLE.find(x=>x.id===demo.role).name:'')}
 <p class="field-caption">Account/session: ${txt(demo.sessionAccount)}. Enter a fictional reporter name. Identity is self-reported. No actual media is uploaded.</p>
 ${gUrgent()}${gButton(demo.connection==='online'?'Submit Concern (demo)':'Save locally (demo)','g-submit')}
 </div>`;
}

function gReceipt(){
 const r=gCase();if(!r)return gHome();const local=gStage(r)==='local';
 return `${gHead(local?'Saved locally — not yet received':'Report Received (simulated)',r.id)}<section class="surface-card g-receipt"><span class="g-receipt-icon">${icon(local?'clock':'check',42)}</span><h2>${local?'No administrator has received this.':'Your fictional concern is in the demo queue.'}</h2><p>${local?'Reconnect and resume online demo mode to simulate delivery. This is not a server receipt.':'An authorized reviewer would assess it. Track progress in My Reports.'}</p>${gButton('View My Report','g-open',`data-id="${txt(r.id)}"`)}${gButton('Return Home','nav','data-page="home"',true)}</section>`;
}

function gCaseDetail(){
 const r=gCase();if(!r||!canSeeConcern(demo,r)&&!canSeeConcern(demo,r,'mine'))return noAccess('Concern unavailable','This fictional role cannot view the concern.');
 const stage=gStage(r),f=r.caseFlow||{},team=canSeeConcern(demo,r),mine=canSeeConcern(demo,r,'mine');
 const next=stage==='local'?'Reconnect to simulate receipt.':stage==='review'?'Authorized reviewer assesses the concern.':stage==='reviewed'?'Resolve directly or assign necessary work.':stage==='resolve'?'Responsible person records findings and required actions.':stage==='close'?'Authorized reviewer verifies findings and outstanding actions.':'The verified record is retained.';
 let actions='';
 if(stage==='review'&&gCan('review',r))actions=gButton('Begin Safety Review','nav','data-page="concern-review"');
 if(stage==='reviewed'&&gCan('assign',r))actions=gButton('Resolve Myself','g-self')+gButton('Assign Follow-up','nav','data-page="concern-assign"',true);
 if(stage==='resolve'){
   if(f.owner===demo.role&&gCan('investigate',r))actions+=gButton('Record Investigation Findings','nav','data-page="concern-findings"');
   if(gCan('assign',r))actions+=gButton('Reassign Follow-up','nav','data-page="concern-assign"',true);
 }
 if(stage==='close'&&gCan('close',r))actions=gButton('Verify Resolution','nav','data-page="concern-close"');
 if(stage==='closed'&&gCan('close',r))actions=gButton('Reopen Concern','nav','data-page="concern-reopen"',true);
 return `${gCaseHeader(r)}<section class="surface-card g-focus">
 <h2>What was reported?</h2><p>${txt(r.type)} · ${txt(r.reportedUse||'unknown')}</p><p>${txt(r.notes||'No additional information.')}</p>
 <h2>What happens next?</h2><p>${txt(next)}</p>${f.owner?`<h2>Responsible person</h2><p>${txt(concernOwner(demo,r))}</p>`:''}
 ${f.description&&team?`<h2>Required work</h2><p>${txt(f.description)}</p>${f.due?`<p>Due: ${txt(f.due)}</p>`:''}`:''}
 ${team&&stage==='close'&&gCan('close',r)&&concernClosureBlockers(demo,r).length?`<p class="g-warning">Verification needs follow-up: ${txt(concernClosureBlockers(demo,r).join(' '))}</p>`:''}
 ${f.returnReason&&team&&stage==='resolve'?`<p class="g-warning">Returned for follow-up: ${txt(f.returnReason)}</p>`:''}
 <h2>When is this complete?</h2><p>${stage==='closed'?'Findings and necessary actions were verified in this fictional case.':'When the required work is complete, evidence is sufficient, and authorized verification is recorded.'}</p>
 ${actions||'<p class="field-caption">No action is required or permitted for the current demo role.</p>'}
 </section>${team?`<details class="surface-card g-history"><summary>Report details and activity history</summary><p>Reporter: ${txt(r.reporter)} · Session: ${txt(r.account)} · Self-reported</p><p>Reported evidence: ${txt(r.media||'none')}</p><p>${txt(labelForAuthorization(authorizationAt(findProduct(demo,r.productId),r.siteId,r.area)))}</p>${r.triage?`<p>Initial safety review: ${txt(r.triage.useState)} · ${txt(r.triage.note)}</p><p>Immediate safety assessment: ${txt(r.triage.risk||'not recorded')} ${txt(r.triage.response||'')}</p>`:''}${f.actionId?`<p>Linked follow-up: ${txt(f.actionId)}</p>`:''}<ul>${r.audit.map(a=>`<li>${txt(a)}</li>`).join('')}</ul>${(f.history||[]).map(h=>`<details><summary>${txt(h.event)} · ${txt(h.by||'')}</summary><pre>${txt(JSON.stringify(h,null,2))}</pre></details>`).join('')}</details>`:mine?'<p class="field-caption">My Reports shows your own fictional report and overall progress.</p>':''}`;
}

function gReview(){
 const r=gCase();if(!r||!gCan('review',r)||gStage(r)!=='review')return noAccess('Review unavailable','Select a received concern and an authorized role.');
 return `${gCaseHeader(r,'Initial Safety Review')}<div class="form-card g-form">
 <p><strong>Worker observation:</strong> ${txt(r.notes||r.type)}<br>Reported by ${txt(r.reporter)} · ${txt(r.account)}</p>
 ${gSelect('g-review-use','What is known about chemical use?',[['','Select'],['in-use','Currently being used'],['stored','Present or stored; use not established'],['unknown','Unknown — verification needed']],'')}
 ${gSelect('g-risk','Is immediate safety intervention needed?',[['','Select'],['yes','Yes'],['no','No, based on available information'],['uncertain','Uncertain — prompt assessment needed']],'')}
 ${gUrgent()}${['yes','uncertain'].includes(gVal('g-risk'))?gText('g-response','Immediate action taken or requested (fictional)','',2)+gCheck('g-direct-contact','I recorded direct communication or requested protective action in this fictional scenario. The app does not notify anyone.'):''}
 ${gText('g-review-note','Review notes — what needs to be checked or addressed?')}
 ${gButton('Complete Initial Review','g-review')}</div>`;
}

function gAssign(){
 const r=gCase();if(!r||!gCan('assign',r)||!['reviewed','resolve'].includes(gStage(r)))return noAccess('Assignment unavailable','An authorized reviewer must complete triage.');
 return `${gCaseHeader(r,'Assign Follow-up')}<div class="form-card g-form">${gSelect('g-owner','Assign to',[['','Choose responsible person'],...eligibleCaseOwners(demo,r).map(p=>[p.id,p.name])],r.caseFlow?.owner||'')}${gText('g-work','What needs to be done?',r.caseFlow?.description||r.triage?.note||'')}${gInput('g-due','Due date (optional routine follow-up)',r.caseFlow?.due||'','date')}${gUrgent()}${gButton('Assign Follow-up','g-assign')}</div>`;
}

function gFindings(){
 const r=gCase(),f=r?.caseFlow;if(!r||!f||f.stage!=='resolve'||f.owner!==demo.role||!gCan('investigate',r))return noAccess('Findings unavailable','Switch to the authorized assigned person.');
 const isDoc=['Missing or Incorrect SDS','Discrepancy / missing document'].includes(r.type);
 const isNew=r.type==='New or Unlisted Chemical';
 const verifiedProduct=findProduct(demo,gVal('g-verified-product',f.findings?.verifiedProductId??r.productId??''));
 const documentResolution=gVal('g-document-resolution',f.findings?.documentResolution||'');
 return `${gCaseHeader(r,'Record Investigation Findings')}<div class="form-card g-form"><h2>Your assignment</h2><p>${txt(f.description)}</p>${f.returnReason?`<p class="g-warning">${txt(f.returnReason)}</p>`:''}
 ${gText('g-findings','What did you find?',f.findings?.findings||'')}
 ${gText('g-actions','What actions did you take? Explain if none were needed.',f.findings?.actions||'')}
 ${gText('g-evidence','Supporting evidence or controlled record reference (fictional)',f.findings?.evidence||'',2)}
 ${gSelect('g-observation','Verified observation',[['','Select'],['in-use','Confirmed in use'],['stored','Present or stored; use not established'],['not-found','Not found'],['misidentified','Incorrect product identified'],['not-applicable','Not applicable — document or other concern'],['unknown','Unknown — further field verification needed']],f.findings?.useState||'')}
 ${gSelect('g-verified-area','Verified work area',[...SITES.find(s=>s.id===r.siteId).areas,'Unknown area'],f.findings?.verifiedArea||r.area)}
 ${isNew||isDoc?gSelect('g-verified-product','Actual product record',[['','Not identified / not found'],...demo.products.map(p=>[p.id,p.name])],f.findings?.verifiedProductId??r.productId??''):''}
 ${isDoc?gSelect('g-document-resolution','Document verification outcome',[['','Choose an outcome'],['current-fixture','Current matching fictional revision located'],['not-present','Unlisted product verified absent at work area'],['unresolved','Document still missing or incorrect']],documentResolution):''}
 ${isDoc&&documentResolution==='current-fixture'?gSelect('g-revision','Matching fictional revision',[['','Choose revision'],...(verifiedProduct?.versions||[]).map(v=>[v.id,v.label])],f.findings?.revisionId||''):''}
 ${gSelect('g-outstanding','Does required follow-up remain?',[['','Select'],['yes','Yes — keep concern open'],['no','No — submit for verification']],'')}
 ${gButton('Submit Findings','g-findings')}${gButton('Save draft and return','nav','data-page="concern-detail"',true)}<p class="field-caption">Draft values stay in this demo session while viewing the same case. No actual evidence is uploaded.</p></div>`;
}

function gClose(){
 const r=gCase(),f=r?.caseFlow;if(!r||!f||f.stage!=='close'||!gCan('close',r))return noAccess('Closure unavailable','An authorized reviewer must verify submitted findings.');
 const blockers=concernClosureBlockers(demo,r);
 return `${gCaseHeader(r,'Verify Resolution')}<section class="surface-card g-focus"><h2>Findings</h2><p>${txt(f.findings.findings)}</p><h2>Actions taken</h2><p>${txt(f.findings.actions)}</p><h2>Evidence</h2><p>${txt(f.findings.evidence)}</p><p>Verified observation: ${txt(f.findings.useState)} · ${txt(f.findings.verifiedArea||r.area)} · Completed by ${txt(concernOwner(demo,r))}</p>${f.findings.verifiedProductId?`<p>Verified product: ${txt(findProduct(demo,f.findings.verifiedProductId)?.name||'Unidentified')}</p>`:''}${f.findings.documentResolution?`<p>Document outcome: ${txt(({'current-fixture':'Current matching mock revision','not-present':'Unlisted product verified absent','unresolved':'Still unresolved'})[f.findings.documentResolution]||f.findings.documentResolution)} · ${txt(findProduct(demo,f.findings.verifiedProductId)?.name||'Unidentified')} ${txt(f.findings.revisionId||'')}</p>`:''}</section>
 ${blockers.length?`<div class="g-warning" role="alert"><strong>Cannot close yet</strong><ul>${blockers.map(b=>`<li>${txt(b)}</li>`).join('')}</ul></div>`:''}
 <div class="form-card g-form">${gCheck('g-check-1','Findings are sufficient')}${gCheck('g-check-2','Necessary actions are complete')}${gCheck('g-check-3','No outstanding required safety follow-up remains')}${gText('g-close-notes','Closure notes (optional)','',2)}${gButton('Close Concern','g-close','',false,blockers.length>0)}${gButton('Return for Follow-up','nav','data-page="concern-return"',true)}<p class="field-caption">Closure does not authorize chemical use. Model checks also reject unresolved required work.</p></div>`;
}

function gReason(reopen){
 const r=gCase();if(!r||!gCan('close',r))return noAccess('Action unavailable','Authorized reviewer required.');
 return `${gCaseHeader(r,reopen?'Reopen Concern':'Return for Follow-up')}<div class="form-card g-form">${gText('g-reason',reopen?'Why is this being reopened?':'What further work is required?')}${gButton(reopen?'Reopen Concern':'Return for Follow-up',reopen?'g-reopen':'g-return')}</div>`;
}

function gClosed(){
 const r=gCase();if(!r||gStage(r)!=='closed')return gCaseDetail();
 return `${gHead('Concern Closed',r.id)}<section class="surface-card g-receipt"><span class="g-receipt-icon">${icon('check',48)}</span><h2>The concern has been reviewed, addressed and verified.</h2>${gStageBar(r)}<p>Closure and history remain in this browser-local fictional record. Chemical-use authorization is unchanged. No actual notification was sent.</p>${gButton('Return to Chemical Concerns','nav','data-page="concerns"')}${gButton('View Completed Record','g-open',`data-id="${txt(r.id)}"`,true)}</section>`;
}

function gManagement(){
 if(!gAdmin())return noAccess('Chemical Management','Full document and inventory controls require the demo Admin role.');
 return `${gHead('Chemical Management',siteName(ui.siteId),gBack('home','Home'))}<div class="g-launches">${gCard('Chemical Inventory','Manage fictional identities, locations and use decisions.','inventory','layers')}${gCard('SDS Documents','Review and publish a fictional revision.','documents','file')}${gCard('Revision Distribution','Review pending device and area binder updates.','distribution','clipboard')}${gCard('Labels & Binders','Binder update tracking and future print tools.','labels','book')}</div>`;
}

function gInventory(){
 if(!gAdmin())return noAccess('Chemical Inventory','Admin role required.');
 return `${gHead('Chemical Inventory','Catalog identity, physical presence and use authorization are separate.',gBack('management','Chemical Management'))}
 ${gButton('Add Fictional Chemical','nav','data-page="inventory-add"')}
 <div class="g-launches">${demo.products.map(p=>`<button class="g-case-row" type="button" data-action="g-inventory-product" data-id="${txt(p.id)}"><strong>${txt(p.name)}</strong><span>${txt(p.manufacturer)} · ${txt(p.code)}</span><span>${p.assignments.length} area assignment(s) · ${txt(currentVersion(p)?.label||'No published mock document')}</span><span class="g-launch-arrow">${icon('arrow',19)}</span></button>`).join('')}</div>`;
}
function gInventoryAdd(){
 if(!gAdmin())return noAccess('Add chemical','Admin role required.');
 return `${gHead('Add Fictional Chemical','Match the exact label identity. Do not enter real product or mine data.',gBack('inventory','Chemical Inventory'))}<div class="form-card g-form">${gInput('g-new-name','Fictional product name')}${gInput('g-new-manufacturer','Fictional manufacturer')}${gInput('g-new-code','Fictional label / product code')}<p class="field-caption">Adding the identity does not publish an SDS, establish physical presence, or authorize use.</p>${gButton('Create Catalog Record','g-register-product')}</div>`;
}
function gInventoryDetail(){
 if(!gAdmin())return noAccess('Chemical Inventory','Admin role required.');
 const p=findProduct(demo,ui.adminProductId);if(!p)return gInventory();
 const site=SITES.find(s=>s.id===gVal('g-area-site',ui.siteId))||SITES[0];
 const area=gVal('g-area-name',''), existing=p.assignments.find(x=>x.siteId===site.id&&x.area===area);
 return `${gHead(p.name,`${p.manufacturer} · ${p.code}`,gBack('inventory','Chemical Inventory'))}
 <section class="surface-card"><h2>Document</h2><p>${txt(currentVersion(p)?.label||'No published mock document')}</p>${gButton('Review or Publish Mock Revision','nav','data-page="documents"',true)}</section>
 <section class="surface-card"><h2>Work areas</h2>${p.assignments.length?p.assignments.map(a=>`<div class="area-status"><strong>${txt(siteName(a.siteId))} · ${txt(a.area)}</strong><span>Presence: ${txt(a.presence||'not verified')}</span><span>${txt(labelForAuthorization(authorizationAt(p,a.siteId,a.area)))}</span>${a.note?`<small>${txt(a.note)}</small>`:''}</div>`).join(''):'<p>No work-area records yet.</p>'}</section>
 <div class="form-card g-form"><h2>Record or update a work area</h2>${gSelect('g-area-site','Site',SITES.map(s=>[s.id,s.name]),site.id)}${gSelect('g-area-name','Work area',[['','Select work area'],...site.areas.map(a=>[a,a])],area)}
 ${gSelect('g-presence','Physical presence observation',[['unknown','Not verified'],['present','Verified present'],['not-found','Not found during check']],existing?.presence||'unknown')}
 ${gSelect('g-authorization','Separate use authorization',[['unconfirmed','Unconfirmed'],['not-approved','Not approved'],['approved','Approved for this area (fictional)']],existing?.authorization||'unconfirmed')}
 ${gVal('g-authorization',existing?.authorization||'unconfirmed')==='approved'?gCheck('g-assessment-confirmed','A fictional assessment confirmed the task and area controls independently of the mock document.'):''}
 ${gText('g-area-note','Fictional evidence / reason for this decision',existing?.note||'',2)}
 ${gButton('Save Work-area Record','g-record-area')}${gUrgent()}</div>
 ${p.assignmentHistory?.length?`<details class="surface-card g-history"><summary>Location decision history</summary>${p.assignmentHistory.map(h=>`<p>${txt(siteName(h.after.siteId))} · ${txt(h.after.area)} · ${txt(h.after.presence)} / ${txt(h.after.authorization)} · ${txt(h.after.updatedAt)} · ${txt(h.after.note)}</p>`).join('')}</details>`:''}`;
}
function gLabels(){
 if(!gAdmin())return noAccess('Labels & Binders','Admin role required.');
 return `${gHead('Labels & Binders','Printing actual labels, SDSs and binder packages is not implemented.',gBack('management','Chemical Management'))}<div class="g-launches">${gCard('Binder Update Tracking','View fictional binder update tasks.','distribution','book')}</div>`;
}

function gSettings(){
 if(!gAdmin())return noAccess('Settings','Demo Admin role required.');
 return `${gHead('Settings','Fictional admin controls',gBack('home','Home'))}<div class="g-launches">${gCard('Users & Permissions','Grant or revoke temporary concern-workflow coverage.','coverage','users')}</div><section class="surface-card g-focus"><h2>Demo session</h2>${gSelect('g-session','Reporting session',[['shared','Shared shop tablet'],['personal','Individual fictional session']],demo.sessionMode)}${gButton('Apply Session Type','g-session-save')}${gButton('Reset Fictional Demo','reset','',true)}<p class="field-caption">Fictional records are stored only in this browser where available; there are no actual accounts.</p></section>`;
}

function gCoverage(){
 if(!gAdmin())return noAccess('Users & Permissions','Demo Admin role required.');
 const site=SITES.find(s=>s.id===gVal('g-grant-site',ui.siteId))||SITES[0];
 const preset=gVal('g-preset','supervisor');
 const perms=[['view','View scoped concerns'],['investigate','Investigate and submit findings'],['review','Record safety review'],['assign','Assign follow-up'],['close','Verify, close or reopen']];
 const grants=(demo.coverage||[]);
 return `${gHead('Users & Permissions','Temporary workflow coverage (simulated)',gBack('settings','Settings'))}<section class="surface-card g-focus"><h2>Grant Coverage</h2>${gSelect('g-person','Employee',[['field','Demo Field User'],['supervisor','Demo Supervisor']],'field')}${gSelect('g-preset','Coverage preset',[['supervisor','Supervisor'],['admin','Administrator (concern workflow)']],'supervisor')}${gSelect('g-grant-site','Site',SITES.map(s=>[s.id,s.name]),site.id)}${gSelect('g-grant-area','Area',[['','All authorized areas'],...site.areas.map(a=>[a,a])],'')}${gSelect('g-duration','Duration',[['8','One shift (8 hours in demo)'],['24','One day'],['168','One week'],['custom','Custom expiration']],'24')}${gVal('g-duration','24')==='custom'?gInput('g-expiry','Expiration date and time','','datetime-local'):''}${gText('g-grant-reason','Reason for temporary coverage','',2)}<h2>Included permissions</h2>${perms.map(([id,label])=>gCheck('g-perm-'+id,label,preset==='admin'||['view','investigate'].includes(id))).join('')}${gButton('Grant Temporary Coverage','g-grant')}<p class="field-caption">Grants expire automatically; no self-elevation. Document publishing and production IAM are not delegated in this bounded demo.</p></section><section class="surface-card g-focus"><h2>Current and past grants</h2>${grants.length?grants.map(g=>`<div class="g-grant"><strong>${txt(g.id)} · ${txt(DEMO_PEOPLE.find(p=>p.id===g.person)?.name)}</strong><p>${txt(siteName(g.siteId))} · ${txt(g.area||'All areas')} · ${txt(g.revokedAt?'Revoked':g.expiresAt<=Date.now()?'Expired':'Active')}</p><p>${txt(g.permissions.join(', '))}</p><p>Expires: ${txt(new Date(g.expiresAt).toLocaleString())}</p><p>${txt(g.reason)}</p>${!g.revokedAt?gButton('Revoke Coverage','g-revoke',`data-id="${txt(g.id)}"`,true):''}</div>`).join(''):'<p>No temporary grants.</p>'}</section>`;
}

function gView(){
 const v={home:gHome,concerns:gConcerns,'concern-list':gList,'concern-types':gTypes,'concern-report':gReport,'concern-receipt':gReceipt,'concern-detail':gCaseDetail,'concern-review':gReview,'concern-assign':gAssign,'concern-findings':gFindings,'concern-close':gClose,'concern-return':()=>gReason(false),'concern-reopen':()=>gReason(true),'concern-closed':gClosed,management:gManagement,inventory:gInventory,'inventory-add':gInventoryAdd,'inventory-detail':gInventoryDetail,labels:gLabels,settings:gSettings,coverage:gCoverage};
 return v[ui.page]?.();
}

function gNavigate(page,element){
 const preserve=['concern-detail','concern-findings','concern-close','concern-return','concern-reopen','concern-review','concern-assign'];
 if(!preserve.includes(page)&&page!=='concern-report'&&page!=='coverage')ui.guidedDraft={};
 if(page==='concern-list'&&element.dataset.filter)ui.guidedFilter=element.dataset.filter;
 ui.page=page;ui.toast='';
}

function gAct(action,element){
 const r=gCase();const id=element.dataset.id;
 const value=(k,d='')=>gRead('g-'+k,d);
 const finish=(state,page='concern-detail')=>{demo=state;ui.guidedDraft={};ui.page=page;ui.toast='Recorded in fictional demo only.';};
 switch(action){
 case 'g-inventory-product':ui.adminProductId=id;ui.guidedDraft={};ui.page='inventory-detail';break;
 case 'g-register-product':{const result=registerDemoProduct(demo,{name:value('new-name'),manufacturer:value('new-manufacturer'),code:value('new-code')});ui.adminProductId=result.product.id;finish(result.state,'inventory-detail');break;}
 case 'g-record-area':finish(recordDemoArea(demo,ui.adminProductId,{siteId:value('area-site',ui.siteId),area:value('area-name'),presence:value('presence','unknown'),authorization:value('authorization','unconfirmed'),note:value('area-note'),assessmentConfirmed:value('assessment-confirmed',false)}),'inventory-detail');break;
 case 'g-open':if(ui.reportId!==id)ui.guidedDraft={};ui.reportId=id;ui.page='concern-detail';break;
 case 'g-category':ui.guidedDraft={};ui.guidedCategory=id;ui.guidedProduct='';ui.page='concern-report';if(id===CONCERN_TYPES[0]&&ui.query.trim()&&element.dataset.from==='search')ui.guidedDraft['g-product-name']=ui.query.trim();break;
 case 'g-submit':{const result=submitConcern(demo,{category:value('category',ui.guidedCategory),productId:value('product'),productName:value('product-name'),siteId:ui.siteId,area:value('area'),reporter:value('reporter'),notes:value('notes'),reportedUse:value('reported-use','unknown'),media:value('media','none')});demo=result.state;ui.reportId=result.report.id;ui.guidedDraft={};ui.guidedFilter='mine';ui.page='concern-receipt';break;}
 case 'g-review':finish(reviewConcern(demo,r.id,{useState:value('review-use'),risk:value('risk'),response:value('response'),note:value('review-note'),directContact:value('direct-contact',false)}));break;
 case 'g-self':finish(assignConcern(demo,r.id,{self:true,description:r.triage?.note||'Resolve reported concern.'}),'concern-findings');break;
 case 'g-assign':finish(assignConcern(demo,r.id,{owner:value('owner'),description:value('work'),due:value('due')}));break;
 case 'g-findings':finish(submitConcernFindings(demo,r.id,{findings:value('findings'),actions:value('actions'),evidence:value('evidence'),useState:value('observation'),outstanding:value('outstanding'),verifiedArea:value('verified-area',r.area),verifiedProductId:value('verified-product',r.productId),documentResolution:value('document-resolution'),revisionId:value('revision')}));break;
 case 'g-close':finish(closeConcern(demo,r.id,{checks:[value('check-1',false),value('check-2',false),value('check-3',false)],notes:value('close-notes')}),'concern-closed');break;
 case 'g-return':finish(returnConcern(demo,r.id,value('reason')));break;
 case 'g-reopen':finish(reopenConcern(demo,r.id,value('reason')));break;
 case 'g-grant':{const duration=value('duration','24');const expiresAt=duration==='custom'?new Date(value('expiry')).getTime():Date.now()+Number(duration)*3600000;finish(grantCaseCoverage(demo,{person:value('person','field'),siteId:value('grant-site',ui.siteId),area:value('grant-area'),permissions:['view','investigate','review','assign','close'].filter(p=>value('perm-'+p,false)),expiresAt,reason:value('grant-reason')}),'coverage');break;}
 case 'g-revoke':finish(revokeCaseCoverage(demo,id),'coverage');break;
 case 'g-session-save':demo.sessionMode=value('session','shared');demo.sessionAccount=demo.sessionMode==='shared'?'Shared Shop Tablet':'Individual Demo Account';ui.guidedDraft={};ui.toast='Demo session changed.';break;
 default:return false;
 }
 return true;
}

function gCapture(el){if(!el.id?.startsWith('g-'))return false;gDraft()[el.id]=el.type==='checkbox'?Boolean(el.checked):el.value;if(el.id==='g-preset')for(const p of ['view','investigate','review','assign','close'])delete gDraft()['g-perm-'+p];if(el.id==='g-grant-site')delete gDraft()['g-grant-area'];return true;}

window.addEventListener('keydown',e=>{
 if(!ui.modalVersion)return;
 if(e.key==='Escape'){ui.modalVersion=null;render();return;}
 if(e.key==='Tab'){
   const controls=[...(root.querySelector?.('.document-modal')?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled])')||[])];
   if(!controls.length)return;
   const first=controls[0],last=controls.at(-1),active=document.activeElement;
   if(e.shiftKey&&(active===first||!controls.includes(active))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(active===last||!controls.includes(active))){e.preventDefault();first.focus();}
 }
});
window.addEventListener('offline',()=>{for(const field of document.querySelectorAll?.('[id^="g-"]')||[])gCapture(field);demo=setConnection(demo,'offline').state;ui.modalVersion=null;ui.toast='Device offline; demo delivery and document currentness cannot be verified.';render();});
window.addEventListener('online',()=>{ui.toast='Device reports connectivity. Resume online demo mode when ready; no real server is connected.';render();});
render();
