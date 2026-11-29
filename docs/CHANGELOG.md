## 2026-11-29 — D-069: guided workflow promoted to installed SDS demo

- Following the owner's positive initial iPhone review and explicit request to update the actual app, promoted the tested guided app/model/styles to the existing GitHub Pages root on `preview/v0.1-home-screen`. Root commit `3d0853203153222fcc5f4c8ae811ea3e6e6e62c5`; [Pages deployment 46242304370](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46242304370) succeeded.
- Preserved the original root manifest identity, Home Screen name SDS, icon and start URL. Adapted the root HTML and service worker for version-matched assets, root-specific cache namespace and independent preview scope. The preview is unchanged. Previous root preserved on `rollback/v0.1-before-guided-root`.
- Guided application source previously passed 30/30 automated tests; root shell adaptation was checked statically and Pages deployment succeeded, but installed iPhone refresh/cache behavior and independent end-to-end workflow acceptance remain pending. Issues #3/#4 stay open. This is a fictional demo release only, not operational authorization or main source merge.

## 2026-11-28 — D-068: connected guided workflow prototype implemented and deployed

- Implemented owner-approved mobile-first home/workspace navigation, connected Report → Review → Resolve → Close lifecycle with return/reopen and required-action guards, and simulated role/scoped/time-limited permissions in actual application source on `prototype/v0.1-ux-redesign`.
- Tested source commit `a147ad5311fd0fd57aebd84938ff17aaa00831f2`: [GitHub Actions run 46240015156](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46240015156), 30/30 automated tests passed. A prior regression assertion concerning escaped ampersand text was corrected. Automated model/UX tests do not substitute for independent iPhone acceptance or production security testing.
- Published only the six `ux-preview/` files in commit `b3c72a95876a2658866509f3a6f01b70555ec801`; [Pages deployment 46240097804](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46240097804) completed successfully. Root Home Screen SDS app unchanged. Preview: https://skyfireehsmining-dev.github.io/skyfire-sds/ux-preview/.
- DEMO ONLY: fictional data, simulated permissions and evidence, no production authentication, real SDS access, actual notification delivery, or offline synchronization. Issue #3/#4 remain open pending independent owner acceptance. Do not promote or use operationally without separate approval and implementation/testing.

## 2026-11-28 — iPhone transfer-form cache mismatch resolved in UX prototype (QA pending)

- Owner saw an outdated error and the transfer form emptied after a failed submit. The old-model error indicates a mixed cached JavaScript module; the model rejected the transfer before creating any action.
- Changed to release-matched versioned app/model imports and network-first preview module caching; form drafts are retained during validation failure and cleared only on successful submission/navigation.
- Full [GitHub UX tests run 46217086867](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46217086867) passed **25/25**, including failing-then-correcting a fictional transfer.
- Published source only to isolated `/ux-preview/` with commit `5c931208`; main/root SDS Home Screen app remains unchanged. [Issue #2](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/2) stays OPEN pending actual owner iPhone retest and live Pages confirmation.

# Documentation change log

## 2026-11-28 — D-056: closeout verification / open safety action guardrail

- Owner approved a high-priority change after iPhone discovery that a report with Unknown field-verification status could be closed with a defaulted Confirmed in use disposition ([Issue #1](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/1)).
- Model now rejects triage-only closeout. Verified closeout requires explicit outcome, updated non-Unknown triage and evidence; transfer requires owner plus outstanding action details and creates a distinct linked **OPEN** `A-###` record.
- UX now defaults to **Outstanding — keep In Progress**, shows no Resolve button until a deliberate pathway is selected, and keeps transferred follow-ups prominently visible in Inbox. Chemical-use authorization is never changed by report closeout.
- Protected against re-triaging an already-closed report; added/updated model and UX tests. Full GitHub [SDS UX Prototype Checks run 46212109501](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46212109501) **completed successfully**.
- Safeguard developed on `prototype/v0.1-ux-redesign` and released only to the separate `/ux-preview/` Pages folder. **Root Home Screen SDS remains unchanged**. Actual iPhone behavior and final product design acceptance are pending; no operational SDS service is approved.


## 2026-11-28 — SDS teal icon and three-app family verified on iPhone

- Owner screenshots confirm **Regulations (amber), Education (blue), SDS (teal)** Home Screen icons using the original SkyFire phoenix. All three branding colors/names **PASS** on the installed phone.
- SDS app opens and retains **SkyFire SDS** as its internal product title. The installation sheet initially proposed **SkyFire SDS**; owner manually shortened the label to **SDS**. The final displayed name passes, but automatic default-label behavior remains unverified.
- D-055 family visual acceptance complete. No real SDS, offline synchronization, reporting persistence, or safety-compliance capabilities were tested.
- Resume user comparison of the separate navigable SDS UX redesign (Admin Inbox → Report → Triage), keeping the existing live root demo unchanged.


## 2026-11-28 — Education Home Screen branding verified on iPhone

- Owner screenshot shows **Education** Home Screen title with **blue-bordered original SkyFire phoenix**, next to the previously verified amber Regulations icon. **PASS** for branding.
- SkyFire Education `v0.2 Demo` launches and displays the full **SkyFire Education** header and training dashboard. **PASS** for app launch.
- No tests of progress persistence, offline data, or LMS business logic were performed. **SDS teal icon/name remains the last family-branding device check.**


## 2026-11-28 — Regulations Home Screen branding verified on iPhone

- Owner screenshots confirm **Regulations** Home Screen label, official phoenix artwork and amber edge tint, plus successful opening of the SkyFire Safety field hub with full interior product name retained. **Brand/launch check PASS**.
- Education blue and SDS teal device appearance still unverified.
- This check did **not** test local bookmark/highlight preservation, cached data or offline use. Avoid deleting previous Safety web-app installation until any necessary local state is checked.


## 2026-11-28 — D-055: SkyFire family icon colors and short iPhone app names

- Owner retained the **unchanged official phoenix emblem** and approved distinct **amber (Regulations), blue (Education), teal (SDS)** outer-edge icon tints, with full branded titles preserved inside each application.
- Generated icon PNGs from the existing GitHub Safety source artwork, verifying that the original central emblem pixels were untouched at 512 px.
- Home Screen labels: **Regulations** (original SkyFire Safety library), **Education**, **SDS**. A separately installed UX comparison may use **SDS UX**.
- Published to SkyFire Safety `main`, Education `main` and `demo-pages`, SDS prototype branches and Pages `preview/v0.1-home-screen` (root plus `ux-preview/`). GitHub Pages builds succeeded; no regulatory, LMS, SDS reporting, authentication or underlying business-logic changes.
- Next iPhone step: reinstall each Home Screen shortcut to refresh old cached icons/labels. Actual device appearance remains unverified pending owner screenshots.
- The old ChatGPT UX preview thumbnail was a generic generated illustration; future preview materials should reference only the official logo, not search-based substitutes.


## 2026-11-28 — Functional UX redesign comparison deployed separately

- Owner approved prototyping the recommended **Inbox → Report → Triage** approach after the Admin Queue was perceived as too busy. This is not final visual-design approval.
- Implemented focused report selection, summary and triage/disposition views. Moved delegated Supervisor permission control to Admin → Settings; simplified role-specific navigation. Preserved fictional reporting, account/reporter evidence, use-authorization separation, current document UI, and non-operational disclaimers.
- Kept existing root public demo **unchanged**. Published comparison only under [`/ux-preview/`](https://skyfireehsmining-dev.github.io/skyfire-sds/ux-preview/) using source from `prototype/v0.1-ux-redesign`; [Pages run 46189923463](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46189923463) succeeded.
- V8 controlled DOM/browser-stub checks passed for admin Inbox → Report → Triage → Resolve without changing use approval, delegated permissions under Settings, worker library and fictional report submission. Added source regression test `prototype/tests/ux-workflow.test.mjs`; full Node suite execution and iPhone user review pending.
- Next gate: owner opens UX comparison in Safari and provides feedback. Do not overwrite original, merge to main, enter real chemical/worker data or claim operational SDS capabilities.

## 2026-11-28 — Auto-dismiss routine notification toasts (6 seconds)

- Owner verified the revised header and indicated remaining minor iPhone clipping can be deferred for v0.1; retained the persistent **DEMO ONLY** warning. This is not final responsive layout approval.
- User requested automatically clearing routine bottom notifications such as “Role preview changed,” while retaining the X for immediate dismissal.
- Implemented **6-second routine toast auto-dismiss**, reset-on-new-message scheduling and stale timer protection. X dismisses immediately; errors persist until acknowledged. Only notification behavior changed, not any SDS or reporting logic.
- Commits: prototype `d0b26fc`; Pages preview `a23f089`. [Deployment 46177128316](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46177128316) **successful**.
- JavaScript runtime smoke test with controlled fake timers passed behavior checks. Added Node regression test `prototype/tests/toast.test.mjs` and updated PWA asset-version assertions. **Full Node execution and iPhone acceptance pending**.
- Existing report R-002 disappeared after a browser reload because the prototype is nonpersistent; R-001 seeded report remains available for the next simulated Admin triage check.
- Next: ask owner to toggle roles and verify toast disappears without X, then test R-001 review/triage. No production hazard reporting, real SDS data, or source merge into `main`.


## 2026-11-28 — Mobile top-bar and report text clipping fix (Pages redeployed)

- Owner confirmed test 5 online fictional report receipt, then flagged clipped text/controls near top of iPhone Reports and Admin Queue screens.
- Implemented a two-row mobile topbar for brand plus role/connectivity controls; compact, wrapping **DEMO ONLY** banner remains visible to prevent misleading operational use.
- Ensured long report titles, status badges and reporter lines wrap within phone widths; no hidden overflowing content workaround. Functional workflow is unchanged.
- Committed to isolated prototype branch `847e14ea` and public Pages branch `931c28cd`; [Pages build 46176595430](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46176595430) reports success. Static source checks passed. Updated PWA/branding expectations and added mobile-layout regression tests; **full Node execution and on-device pass are pending**.
- **QA status:** simulated report submission PASS; **new mobile layout retest PENDING**. R-002 appears in admin queue but had not been selected for report-detail triage check. No real records or worker names included in public QA notes.

## 2026-11-28 — Owner v0.1 report-form QA, navigation bug and hotfix

- Owner-provided iPhone screenshots establish **PASS** for chemical selection, mock document viewer, controlled version history (latest vs superseded), and distinct SDS verification versus use-authorization. QA log lives on the `prototype/v0.1-functional-demo` branch.
- Worker report form pre-populates the fictional chemical/site and work area, distinguishes shared session from self-reported worker, and identifies notes as optional. **Form-content checks PASS.**
- **FAIL — page-change scroll position:** Tapping **Report use or discrepancy** from a scrolled detail page initially opened the new report view near its bottom.
- **Fix committed:** `app.mjs` now resets window scroll only when `ui.page` changes, with a second animation-frame reset for iPhone. Updated app-script and PWA service-worker cache versions in both prototype and `preview/v0.1-home-screen` branches. GitHub Pages build [46175448664](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46175448664) completed successfully.
- Added a Node regression test in `prototype/tests/navigation.test.mjs` (execution **not independently verified** in this QA turn); **owner iPhone retest remains pending**. Do not mark the navigation defect accepted until the new page visibly starts at the top.
- Next: confirm report-form page starts at the top, then test fictional report submission, simulated received-vs-local status and administrative review. No real hazard-reporting or security capability is implied.

## 2026-11-22 — iPhone icon QA pass and v0.1 next checkpoint

- Owner provided an Apps-folder screenshot showing SkyFire SDS now uses the **exact phoenix Home Screen icon** matching the other SkyFire apps; iPhone Home Screen icon fix **PASSED**.
- Owner previously confirmed the updated blue/white worker interior felt closer to SkyFire. This is not final design or full feature acceptance.
- Confirmed GitHub Pages deploy [45100610811](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/45100610811) succeeded on `preview/v0.1-home-screen`; no development-branch merge into `main`.
- Next: user-led functional walkthrough of worker lookup, fake SDS viewer/history, chemical reporting, role-specific admin triage, demo publication, and simulated offline/distribution behavior. Log failures and fixes before requesting v0.1 acceptance.

## 2026-11-22 — Versioned iPhone Home Screen icon refresh

- User confirmed updated worker UI branding looked closer to SkyFire, but the iPhone Home Screen retained the old orange SDS shield from the original installation.
- HTML `apple-touch-icon`, manifest 192px icon and service-worker cache now point to new `icons/skyfire-home-icon-v2.jpg`—exact, byte-identical original phoenix content—to bypass stale icon URLs. Updated the prototype branch (`759cd895`) and the Pages source branch (`8859c5cb`).
- Expected user action after successful Pages build: remove only the old Home Screen web-app icon, then open the established URL in Safari and add it again. Existing Home Screen icons are not guaranteed to refresh automatically.
- No functional code, navigation or mine-data change. Device icon confirmation pending.

## 2026-11-22 — Exact SkyFire phoenix branding brought into SDS demo

- User confirmed installation of SDS on the iPhone Home Screen and requested the **original phoenix logo** plus the same visual identity as SkyFire Safety and Education while preserving the existing SDS layout and navigation.
- Copied source Safety icon assets **without byte changes** into prototype and Pages branches, using the correct JPEG extension (source assets were JPEG-encoded despite historic `.png` filenames). Exact SHA matches verified.
- Replaced generic orange shield branding with official phoenix, adopted shared light blue-gray/white/blue palette and restrained orange safety accents, updated Home Screen icon and cache version.
- Updated [prototype development branch](https://github.com/SkyFireEHSMining-dev/skyfire-sds/commit/f1779d662eec75747079efbb0017620e8d4b9141) and [Pages source branch](https://github.com/SkyFireEHSMining-dev/skyfire-sds/commit/0b7a1da60c99667223a8b09ac089a2d248411f2d). Automated tests **15/15 pass** locally. New Pages build and owner iPhone confirmation pending at time of documentation.
- Final interface design remains **unapproved** until owner navigation review. No real SDS, accounts, or production security.

## 2026-11-22 — GitHub Pages deployed: installable fictional SDS demo

- Owner changed `SkyFireEHSMining-dev/skyfire-sds` to **public** and saved **`preview/v0.1-home-screen` at `/(root)`** as the GitHub Pages deployment source.
- [GitHub Pages build/deployment run 45098832533](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/45098832533) completed successfully; deploy log confirms the environment URL **https://skyfireehsmining-dev.github.io/skyfire-sds/**.
- Direct independent HTTP page fetch was unavailable during assistant validation; owner mobile Safari/Home Screen and real service-worker/offline checks remain **pending**.
- Public pages contain fictional demo records only; no real SDSs, personnel, mine inventories or production security. No app source merge, real HazCom use, or full product design sign-off.

## 2026-11-22 — D-054: public visibility of current repository approved; GitHub UI action pending

- **D-054 confirmed:** After seeing GitHub Free's private-Pages limitation, owner explicitly authorized the **existing** SDS repository to become public to enable free Home Screen demo hosting and later funding conversations.
- This supersedes D-053's concern over whether the owner elected to expose the repo's decision documents and history; owner accepts that whole-repository visibility. No production data, identities, passwords or operational SDS records should be committed.
- Visibility change is a user-only GitHub settings action not exposed by the connector. **Repository remains private pending the owner's action; Pages is not yet deployed.**
- After the visibility switch, publish only the fictional site from `preview/v0.1-home-screen` at Pages `/(root)`, verify HTTPS, and test on iPhone. No application merge or operational deployment authorized.

## 2026-11-22 — D-053: public fictional demo permitted, publication pending

- **D-053 confirmed:** Owner approved public web availability of the fictional SDS v0.1 app and expressed willingness to make a repo public; future operational system will use appropriately secured hosting when funded.
- Publicizing the existing private repository would also disclose internal decisions, source links and full Git history. Safer publication route is **private-repo Pages if eligible** or a new isolated **public demo-only repository** rather than exposing the full planning repo.
- No repository visibility change, Pages enablement, verified public URL, merge or production deployment has occurred. Direct GitHub connector actions cannot change visibility or Pages settings; owner must use GitHub UI for that step.
- Next: assist with GitHub Pages source configuration, verify the live site and install via Safari. All report submissions and offline states remain simulated.

## 2026-11-22 — Prepared an unpublished iPhone Home Screen PWA demo

- In response to the owner's inability to open the downloaded HTML on iPhone, added PWA manifest, iPhone Home Screen icon/metadata and static app-shell service worker to the **private prototype branch**.
- 12/12 automated Node tests pass (9 original model checks and 3 new PWA/asset checks). Real on-device service-worker behavior remains to be tested on an actual HTTPS site.
- Created isolated **unpublished** branch `preview/v0.1-home-screen` containing only static fictional demo site assets. Verified there are **no decision register, SDS source documents or private project docs in the branch's published tree**.
- **No deployment or GitHub Pages activation performed.** GitHub Pages is public even with private source repository and may require a qualifying plan. Ask for explicit public demonstration approval first.
- No real SDS documents, live reports, production accounts or persistent offline record synchronization are available.

## 2026-11-22 — D-052: separate authorization for v0.1 prototype implementation

- **D-052 confirmed:** Owner explicitly authorized development of the bounded D-051 v0.1 demo in a separate private GitHub branch, with fictional data only.
- Initial source committed to [`prototype/v0.1-functional-demo`](https://github.com/SkyFireEHSMining-dev/skyfire-sds/tree/prototype/v0.1-functional-demo). A standalone no-server preview and a local server version are included; code is not merged or deployed.
- Local validation: JavaScript syntax checks, **9/9 model tests**, and responsive phone/tablet browser smoke walkthroughs passed. See [branch implementation log](https://github.com/SkyFireEHSMining-dev/skyfire-sds/blob/prototype/v0.1-functional-demo/docs/V0_1_IMPLEMENTATION_LOG.md).
- **No approval to merge/deploy, use actual mine/personnel data, or treat the prototype as a compliant HazCom system.** Final UI review waits for hands-on testing.

## 2026-11-22 — D-051: functional v0.1 scope and acceptance approved

- **D-051 confirmed:** Owner approved the previously proposed limited v0.1 prototype scope (worker search/SDS/report/history, minimal admin triage/verification/publication, simulated offline/receipt states and representative role permissions on phone and shared tablet).
- Created [V0_1_SCOPE.md](V0_1_SCOPE.md) with explicit demonstration-only fictional data safeguards, exclusions and functional acceptance tests. The old D-050 candidate remains in history but is no longer pending scope approval.
- Final visual design awaits hands-on testing. **No code, branch, deployment, real mine data or production use authorized by D-051.** Next gate: explicit permission to build.

## 2026-11-22 — D-050: functional prototype selected as next milestone

- **D-050 confirmed:** Owner selected an integrated, navigable SkyFire SDS v0.1 prototype as the next milestone, with final visual-design decisions deferred until hands-on testing.
- Recorded an explicitly **WORKING** bounded demonstration scope: worker lookup/report/history, minimum administrator intake/verification, shared-device attribution and simulated offline/update states, all using fictional records and conspicuous demo document fixtures.
- **Milestone approval is not source-code implementation or deployment authorization.** Require a separate scope/acceptance decision and explicit build approval before changing repository into an application.
- Next step: agree v0.1 functional test boundary and criteria. No real chemical inventory, personnel data or operator HazCom policy authorized.

## 2026-11-22 — D-049: provisional integrated worker interface accepted for prototype testing

- **D-049 confirmed:** Owner accepts the integrated worker SDS screen hierarchy as a **working prototype baseline**, but intentionally postpones final design/layout decisions until hands-on navigation of the whole experience.
- Preserve prominent current SDS action, verified product identity, separate chemical-use authorization, honest offline/last-sync information, quick worker report action, and secondary version-history access; layout particulars remain **WORKING**, not final.
- Next step is to scope a small navigable v0.1 prototype using only fictional/sample data and seek separate explicit permission to implement. No application code, deployment or real mine data authorized by this decision.

## 2026-11-22 — D-048: primary current SDS and secondary version history

- **D-048 confirmed:** Give the latest verified published SDS visual/functional priority. Retain superseded manufacturer SDS versions as accessible, clearly labeled historical documents behind a secondary “Version history” control, not dominant worker-page cards.
- Offline display must identify the cached revision/last sync and avoid claiming it is the newest when server state is unavailable.
- Product owner raised an important **UX concern**: isolated discovery cards are not a reviewed full-screen design, and core field information must remain most prominent when features are assembled. A complete integrated worker view is still OPEN.
- Next step: review cohesive mobile/shared-tablet worker SDS information hierarchy. Discovery only; no implementation, deployment or operator policy authorized.

## 2026-11-22 — D-047: access to verified SDS during uncertain hazard-change review

- **D-047 confirmed:** A correctly identity-verified manufacturer SDS revision remains publishable and available to workers even if the safety significance of the revision is uncertain.
- Keep significance **unresolved/high-priority** for distribution, administrator/supervisor follow-up and possible direct hazard communication; do not represent uncertainty as confirmed safe or as authorization for use.
- Retain prior controlled SDS versions and track offline/device/binder replacement honestly. Document identity uncertainty still prevents verification/publication under D-024.
- Next discovery step: current versus superseded SDS presentation and worker visibility. Documentation only; no code or mine HazCom policy authorized.

## 2026-11-22 — D-046: documented SDS revision hazard-change classification

- **D-046 confirmed:** One authorized SDS administrator can classify an SDS revision as routine, safety-significant or uncertain/further review, with recorded reasoning and document version; a routine second review is not required.
- Significant revisions drive D-045 priority actions. Uncertain revisions must remain flagged for further review and cannot silently default to routine.
- Publication timing when significance is unclear, classification criteria and reviewer expertise remain OPEN; no mine policy or regulatory-compliance determination is implied.
- Next discovery step: worker access and cautious distribution during uncertain classification. Documentation only; no app code or deployment authorized.

## 2026-11-22 — D-045: risk-based escalation of incomplete SDS distribution

- **D-045 confirmed:** Differentiate routine document updates from material chemical hazard changes when device or binder distribution is incomplete.
- Significant changes warrant priority administrator/supervisor alerts and explicit review of direct worker hazard communication when warranted; routine gaps remain actionable at a lower priority.
- Do not claim offline recipients were notified or that an in-app alert fulfills the mine's HazCom obligations. Materiality decision ownership, escalation thresholds/timelines, and field response procedures remain OPEN.
- Next discovery step: hazard significance classification during SDS revision review. Documentation only; no app code, deployment or mine policy authorized.

## 2026-11-22 — D-044: verified SDS distribution to offline devices and binders

- **D-044 confirmed:** Publishing an approved SDS revision automatically creates update/distribution tracking for relevant managed devices and printed SDS binders, with actionable gaps for outstanding work.
- Record a digital update as complete only after successful synchronization/verification; mark binder replacement complete only after an accountable physical confirmation. Show offline/cached revision and last successful sync, never invent delivery.
- Scope of unregistered/personal devices, revision age/overdue thresholds, binder roles, notification escalation and background sync technical constraints remain OPEN. No legal compliance certification or automatic Lynx work-management integration is implied.
- Next discovery step: failed/overdue distribution alerts and safety escalation. No app code or deployment authorized.

## 2026-11-22 — D-043: offline reports retain original form version

- **D-043 confirmed:** Accept completed offline reports using their originating published form version and exact original answers when connectivity returns, without forcing worker re-entry after administrators change dropdowns or fields.
- Newly added safety questions can be resolved through administrator clarification on the received report; preserve submitted evidence and audit any amendments.
- Continue to require reliable delivery receipt, attribution, duplicate prevention and security validation; compatibility and malformed submission handling remain OPEN.
- Next discovery step: revised manufacturer SDS distribution to offline devices and printed binders. Documentation-only; no app code, deployment or operator policy authorized.

## 2026-11-22 — D-042: report form versioning and historical dropdown preservation

- **D-042 confirmed:** Administrators may revise report dropdowns and forms prospectively, but historical reports retain the exact version and designation/meaning shown at submission.
- Preserve stable internal field/option identifiers and historical mappings; do not silently repurpose old categories or overwrite older reports. Corrections remain audited amendments.
- Next discovery step: handling offline drafts composed against an older published form version. Detailed version publication and crosswalk behavior remain open.
- Documentation-only discovery; no code, deployment or mine HazCom policy authorized.

## 2026-11-22 — D-041: protected core in administrator-configurable reporting

- **D-041 confirmed:** Admins can tailor local report wording, optional questions and dropdown/category choices, while fundamental reporter/session attribution, product/location-or-unknown, traceable receipt, triage/escalation and distinct SDS verification/use authorization states remain protected.
- Configurable display labels must map to stable internal meanings. Avoid configurable mandatory fields that block genuine reports or undermine the low-friction two-action flow.
- Exact configurable field/permission matrix, history/versioning and offline configuration behavior remain OPEN.
- Next design decision: immutable version history and prospective effect for published report-form configurations. Discovery only; no code, deployment or mine-wide policy authorized.

## 2026-11-22 — D-039 and D-040: flexible reporter entry and configurable SDS forms

- **D-039 confirmed:** Ordinary reports on shared/kiosk sessions require a manually entered reporter name; individual session names are prefilled and editable. Record the actual account/session separately from the named reporter, distinguishing self-identification from authenticated identity.
- **D-040 confirmed:** Admin-configurable reporting layouts and dropdown labels/options, site-specific terminology, and single/multiple/mixed shared-device deployment arrangements, without building one-off versions per operation.
- Preserve stable internal audit/status meaning, safety/reporting access, minimal friction and verified SDS integrity. Exact mandatory fields, option types, configuration ownership and site-level inheritance remain OPEN.
- Next step: which configuration elements are adjustable versus protected core safety/traceability fields. Discovery only; no code, deployment, operator policies or real user data authorized.

## 2026-11-22 — D-038: flexible reporting identity on shared sessions

- **D-038 confirmed:** Support reports from personal devices and shared/company devices or managed shared sessions. Store account/session used separately from the self-identified reporting worker, with mismatches and verification confidence visible to reviewers; never store passwords/secrets as audit evidence.
- Explicitly clarify/supersede part of D-037: acceptance of a clearly labeled self-reported human identity does not require independent worker identity verification at submission, though authenticated session evidence and server acknowledgment still matter.
- Individual worker devices are a long-term preference, not a dependency. No assumed per-user fee requirement; actual identity and hosting costs are still open. Avoid encouraging use of someone else's private credentials.
- Next discovery step: shared-device identity entry and administrator identity evidence UI. Documentation only; no code, deployment or organizational policy authorized.

## 2026-11-22 — D-037: automatic retry for offline worker reports

- **D-037 confirmed:** Automatically retry locally saved report submissions when connectivity and app execution return, after verifying the actual reporting worker's identity.
- Prevent duplicate administrator reports using stable submission identity/idempotency. Mark a report **received** only after server acknowledgment; preserve drafts requiring sign-in or retry.
- Background execution on disconnected/suspended mobile PWAs is not assumed; identity, storage, sync retry and media handling remain open for technical discovery.
- Next design step: shared-device reporter attribution and sign-in UX. No software build or deployment authorized.

## 2026-11-22 — D-036: online admin-write authorization and offline worker access

- **D-036 confirmed:** Protected administrative record and permission changes require current online authorization; cached sessions or revoked/expired grants cannot validate offline changes.
- Previously synchronized, verified SDS reading and local search remain offline-accessible without worker login; worker reports can be saved as offline drafts, clearly marked not received until acknowledged by the server.
- Immediate hazard reporting remains a real-world Safety/supervisor responsibility. Transmission/retry rules, device identity and technical implementation remain open.
- Next discovery step: the offline report submission/retry and receipt experience. No app code, deployment, or production use authorized.

## 2026-11-22 — D-035: temporary permission expiration and permanent grants

- **D-035 confirmed:** Temporary permission grants must have explicit expiration and automatically end; administrators may also issue deliberate, justified permanent grants.
- Grants are specific to person, action(s), and location/department scope, with an auditable actor, reason, dates and changes. Expiration must not revoke unrelated existing rights.
- Former open expiration principle in D-034 is resolved; exact default duration, overlapping permission precedence, grant authority and offline revocation enforcement remain open.
- Next discovery step: online authorization for protected writes vs offline SDS reading. Documentation-only; no code, deployment or mine policy authorized.

## 2026-11-22 — D-033 and D-034: supervisor defaults and per-user permission overrides

- **D-033 confirmed:** Supervisor base role includes team/work-area visibility, targeted action alerts, report acknowledgment, contextual notes and escalation, but not default controlled SDS publishing or record editing.
- **D-034 confirmed:** Authorized administrators should be able to widen, narrow and revoke permissions for individual Field Users, Supervisors and Admin accounts, with scoped exceptions and support for temporary cross-department coverage.
- Explicitly preserve worker access to approved SDSs and safety-reporting protections. Precise privileged grant authority, user restrictions, expiration defaults and review process remain OPEN; do not establish mine discipline policy.
- Next discovery step: time-bound permissions with automatic expiry. Documentation only; no application code or deployment authorized.

## 2026-11-22 — D-032 confirmed: three roles and granular delegated supervisor permissions

- Product owner approved the three-role architecture **Field User, Supervisor, Admin** and permission-by-permission supervisor delegation instead of an all-or-nothing Admin elevation.
- Scoped, auditable and revocable delegation is confirmed as design direction; exact grantable permissions and baseline Supervisor actions are still OPEN.
- The earlier **WORKING D-032** entry below is retained as the previous status for traceability.
- Next discovery step: supervisor default visibility/action boundaries. No code, deployment, organizational assignments or operator chemical-use policy authorized.

## 2026-11-22 — Decisions D-030/D-031; working D-032: targeted notices and supervisor empowerment

- **D-030 confirmed:** Target newly published SDS and significant hazard-change notices by affected mine site/work area by default; authorized administrators can broaden audiences as safety requires.
- **D-031 confirmed:** Plan organization-aware signed-in profiles (site, department/work area, role and supervisor relationship), differentiated supervisor alerts, and administrator-delegated SDS management capabilities for supervisors. Preserve login-free approved SDS viewing.
- **D-032 working:** Owner floated three base roles (Field User, Supervisor, Admin). Proposed granular, revocable scoped permissions for selected supervisors rather than a blanket automatic admin elevation; exact permission schema and grant rules remain open.
- Advance discovery to supervisor permission delegation and notification boundaries. No code, mine-wide authority policy or deployment authorized.

## 2026-11-22 — Decision D-029: documented report closeout and worker feedback

- Product owner approved documenting a resolution outcome for worker-reported chemical use/status (verified use, not found, misidentified chemical, or further investigation needed; unresolved investigation stays open).
- Notify the reporting worker automatically upon actual resolution, without assuming notification delivery technology.
- Keep any unresolved site chemical-use authorization concern separately trackable when an observed-use report is closed; no implicit authorization or uncommitted Lynx integration.
- Next discovery step: worker notification targeting for new SDSs and significant hazard updates. Documentation-only; no application code or mine policy authorized.

## 2026-11-22 — Decision D-028: verify observed use before official status change

- Product owner approved retaining reported chemical use as **Observed use — pending verification** until an administrator verifies real-world presence/use before changing official site inventory or assignments.
- Keep verified inventory presence separate from the operator's chemical-use authorization. Record investigation and resolution history; unresolved reports remain trackable.
- Next step: agree on administrative disposition/closeout choices and worker feedback for observed-use reports.
- Documentation-only discovery; no mine use policy, code or deployment authorized.

## 2026-11-22 — Decision D-027: two-action worker status report

- Product owner approved a two-action worker flow: **Report chemical in use → Submit**, with prefilled product and known location, optional location correction, and optional notes/photos.\n- Admin receives an auditable review report only upon confirmed submission; worker reporting does not approve chemical use or silently change official statuses.\n- Individual reporting identity, shared-device attribution and offline submission/receipt semantics remain open per D-012 and D-013.\n- Next discovery step: admin review/disposition of a chemical reported in use. No code, deployment or operational policy authorized.

## 2026-11-22 — Decisions D-025 and D-026: access versus authorization; worker status reports

- **D-025 confirmed:** Keep verified SDS documents available to workers when site-specific permission to use the chemical is unconfirmed; clearly separate SDS verification/publication from chemical-use authorization.
- **D-026 confirmed:** Provide a quick worker action to report chemical use, location or status discrepancies for administrator review. Reports do not directly change use authorization; potentially unsafe situations route to safety triage and real-world escalation.
- Keep workflow details (worker sign-in, offline reporting, reviewer ownership, precise form fields and status categories) open for further design. Advance discovery to the low-friction worker reporting interaction.
- Documentation only; no code, mine-wide use policy, deployment or real mine data.

## 2026-11-22 — Decision D-024: single-administrator SDS verification

- Product owner approved one authorized administrator as sufficient to verify the correct manufacturer SDS before its publication; routine second-person approval is not required.
- Recorded traceable product/document matching and controlled revision history; unresolved matches remain pending, with discretionary review exceptions still open.
- Next discovery step is separation of worker document availability from site-specific chemical-use authorization.
- Documentation-only decision; no code, deployment, chemical-use policy or production-data approval.

## 2026-11-22 — Decision D-023: cross-site product master and assignment model

- Product owner approved a **single controlled master record per verified manufacturer/product identity**, with independent site/work-area assignments and use-authorization status.
- Require exact identity checks and cross-site duplicate review; near matches stay unresolved and must not auto-merge.
- Updated handoff to resume at correct manufacturer SDS/document verification.
- Documentation-only discovery update; no application code, hosting or operator HazCom policy authorized.

## 2026-11-22 — Decision D-022: new-chemical administrator triage

- Product owner approved **mandatory administrator safety triage** as the first review step for newly reported chemicals.
- Recorded the confirmed use-status choices and exposure/urgent-escalation considerations in the decision register; kept operator-controlled stop-work, chemical-use approval and detailed notification policy unresolved.
- Updated the dedicated-thread handoff to resume with product identification and duplicate checks for fictional report SDS-0001.
- Documentation only: no application code, deployment, real mine data or prototype authorization.

## 2026-11-22 — Repository initialization and source migration

- Product owner created the **private** `SkyFireEHSMining-dev/skyfire-sds` GitHub repository with a README. No application code exists.
- Migrated the two existing, individually grounded Google Drive documents into Markdown while preserving their substantive text, headings, status labels, original links, and the 13-section decision register's **7 explicit open questions**.
- Added a current thread handoff that reflects the repository's creation while retaining the original handoff under `docs/archive/` for historical accuracy.
- Updated README with scope, status labels, privacy boundaries, source links, and a one-step resumption plan.
- This migration does **not** approve development, settle working/open decisions, change the existing SkyFire Safety backlog, establish mine-wide policy, or publish SDS data.

**Source versions read during migration:**
- Google Drive decision register `1N-HRrLrOuaWT_Ma1rNlNss1zoTdYZtzzEzeWLQ9_5Qw`, revision `AHj4eMTY8N9HVyYjF4K6KJXc7mKM6B3LkOa-FRxJdq43GvGU5Pzk8_g-eV7yk6Y9B7sHP-RwxlYcztVlJkEeZi1dakExPjlD9jM4qq4oqnBy`
- Google Drive thread handoff `1RDhhPzMsYnklu4Ae5MzxrXyvB5J7cLV7N6P7xmu3PAs`, revision `AHj4eMQLeP4CCQe4A_yIWq5ePzuZuPBajVmGf3gWztxAcuU_ff_tTkD4SabjEj1CXXSYg9d3o2lr4nOQcMfSOpG8jyi88iaNuSgnRAWDduK8`

## Updating this register in future

Record dated decisions and their status in the decision register, list unresolved work explicitly, update this log, and keep source/history notes. If a decision changes, mark the prior decision as superseded instead of quietly erasing it.
