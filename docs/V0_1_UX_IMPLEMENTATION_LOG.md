# SkyFire SDS — v0.1 UX Comparison Build Log

**Status:** Functional prototype redesign implemented in an isolated branch; not final design approval.  
**Authorized by owner:** November 28, 2026 — owner approved the Inbox → Report → Triage direction and requested a navigable version for feedback.  
**Development branch:** `prototype/v0.1-ux-redesign`.  
**Review URL (after successful Pages deployment):** https://skyfireehsmining-dev.github.io/skyfire-sds/ux-preview/  
**Previous live demo remains at:** https://skyfireehsmining-dev.github.io/skyfire-sds/

## Scope completed

- Reorganized Admin queue into a **Reports Inbox**, **Report Summary**, and **focused Initial Safety Triage** screens.
- Current and closed fictional report groups have distinct filter controls; each report displays a status and work area.
- The report summary highlights the original worker observation, the reporter-versus-account distinction, and separate **site chemical-use authorization**.
- Initial triage and its notes are in a focused step. Resolution stays unavailable until triage is recorded. Resolving still does **not** authorize chemical use.
- Moved **Supervisor triage delegation** to **Admin Settings / Permissions** instead of the report detail page.
- Updated demo navigation by role: Field User has Library/Reports; Supervisor has Library/Reports/Team; Admin has Library/Inbox/SDS/Updates/Settings.
- Added a coherent SkyFire typography and responsive style layer for the new pages, while retaining original phoenix, light blue-gray palette, existing worker SDS viewer, and the **DEMO ONLY** warnings.
- Existing demo data remains fictional and volatile. No authentication, actual chemical/safety operations, persistent reporting, or genuinely delivered notifications.

## Acceptance objectives for owner review

1. On an iPhone, opening Inbox should reveal what needs review without a long scroll.
2. Tapping R-001 should open the **report summary**, which immediately shows the observed concern and use-authorization status.
3. **Review & record triage** should open its own short workflow, with clear next action.
4. Recording triage should unlock the demo disposition step. Resolution should never imply chemical-use approval.
5. **Settings** should hold delegation controls separately.
6. Role changes should not reveal admin controls to Field Users.
7. On a shared-tablet viewport, inbox and selection summary should be usable side by side.
8. Existing worker library, report creation, mock document viewer, offline simulation, and safety disclaimers should remain intact.

## Developer checks

- Parsed the transformed application JS successfully.
- Dynamic V8 DOM-stub walkthrough **passed**: field/admin nav, filtered inbox, report selection, use-authorization label, triage gate, triage recording, demo resolution without authorization change, permissions under Settings, and worker access after switching roles.
- Added `prototype/tests/ux-workflow.test.mjs` to the branch. This plus existing suite is **not a substitute for owner iPhone acceptance**; full Node suite execution is not independently confirmed in this environment.
- CSS and mobile layout require hands-on review of the published preview. Do not claim a browser/device pass before testing.

## Owner iPhone UX comparison — Inbox and report summary (November 28, 2026)

**Evidence:** Three owner-supplied iPhone screenshots from the separately hosted `/ux-preview/` site. Do not upload personal-device screenshots into the public repository.

| Acceptance area | Result | Observed evidence |
| --- | --- | --- |
| Admin Inbox renders and filters are clearly presented | PASS (screen rendering) | Needs review (1), In progress (0), Closed (0); fictional R-001 product and site/work area visible in a concise report row. |
| Selecting a report opens a separate focused summary | PASS (navigation) | R-001 opens with breadcrumb back to Reports inbox and step indicator highlighting **02 Report**. |
| Chemical-use status remains prominent | PASS (screen rendering) | Separate orange-accented **Use authorization unconfirmed** section; explicitly says manufacturer document verification or report review does not authorize use. |
| Observation and attribution are accessible | PASS (screen rendering) | Fictional worker observation, self-reported person, and Shared Shop Tablet session displayed separately. |
| Next required action is clear | PASS (screen rendering) | Standalone **Review & record triage** button under **Next action**, with separate acknowledgment and expandable audit-history control. |
| Full triage workflow and usability preference | PENDING | User has not yet opened triage or given a clear final comparison judgment. |

**Next:** User taps **Review & record triage** and shares a screenshot. Review focused form controls and prerequisite behavior; afterward ask whether navigation feels easier than the old one-page admin queue. Do not treat this as final design approval or a live safety workflow.

## Owner iPhone UX comparison — focused triage (November 28, 2026)

**Evidence:** Two owner-supplied iPhone screenshots showing Step **03 Triage** for fictional R-001, with the page's upper and lower portions visible. No screenshots or personal identifiers added to this public repository.

| Acceptance point | Result | Evidence |
| --- | --- | --- |
| Summary → focused triage screen navigation | PASS | Separate **Initial safety triage** screen opens with breadcrumb back to Report summary and step indicator highlighting **03 Triage**. |
| Product/site clearly identified | PASS (visual) | MX-42 Cleaner · Cinder Ridge shown beneath page heading. |
| Use authorization remains distinct | PASS (visual) | **Use authorization unconfirmed** remains displayed with direct field-communication reminder. |
| Triage state selection and notes | PASS (visible, input not yet exercised) | Dropdown defaults to **Unknown — field verification needed**; Follow-up notes field present. |
| Primary next action | PASS (visual) | **Record triage** button is prominent. |
| Resolution gated until triage | PASS (pre-action visibility only) | Message says disposition becomes available after triage is recorded; no disposition controls visible in pre-submit screenshot. |
| Audit history secondary | PASS (visual) | Collapsed Audit history remains accessible below. |
| Triage submission and post-triage disposition | PENDING | No submission or post-submit screenshot yet in redesigned version. |
| Final comparative UX preference | PENDING | Owner has not yet explicitly approved final design or requested rollout into root application. |

**Minor UX copy issue (WORKING, not implemented):** The section header **“Document field verification”** might suggest manufacturer SDS-document verification, while its controls ask about observed chemical use and field follow-up. Consider renaming to **“Verify reported chemical use”** after owner feedback. Preserve manufacturer document-verification workflow as a distinct control.

**Next owner action:** Select a fictional triage state, enter optional fictional follow-up notes, tap **Record triage**, and inspect the newly available disposition controls. Confirm whether this focused view is easier to navigate than the original one-page Queue. No actual chemical authorization or safety action is performed.

## Owner iPhone UX comparison — triage recorded (November 28, 2026)

**Evidence:** iPhone screenshot of fictional R-001 / MX-42 Cleaner after tapping Record triage; no personal data exported.

| Check | Result | Evidence |
| --- | --- | --- |
| Triage submission action | **PASS (simulated feedback)** | Lower toast reads **Triage recorded in this demo session; field response remains outside the app.** |
| Triage classification and notes retained in current view | **PASS (visual)** | **Unknown — field verification needed** and fictional follow-up note about verifying location/use remain visible. Reload persistence or reopened audit record not tested. |
| Disposition gated behind initial triage | **PASS (stage progression)** | **Disposition** card now appears after triage record; before submission only the prerequisite message appeared. |
| Separation from chemical-use authorization | **PASS (visual)** | **Use authorization unconfirmed** remains prominently visible; unresolved actual use requires field verification. |
| Review outcome and resolve behavior | **PENDING — do not close yet** | Lower outcome selector and button obscured/not fully visible; screenshot does not establish disposition values or actual resolution behavior. |

**Safety-logic finding — OPEN:** Inspection of current `prototype/model.mjs` shows `resolveReport()` requires **a triage record**, but does not require **completion of field verification**, even when triage is `unknown`. The preview therefore potentially allows an Admin to mark an unresolved chemical-use report resolved merely because triage was logged. The app explicitly keeps chemical-use authorization separate (correct), but this does not establish closure of an unresolved safety observation. **Proposed design safeguard (not implemented):** Do not permit resolution of an `unknown / field verification needed` report until verification is documented or responsibility is explicitly transferred to an independently tracked follow-up. If a report can be administratively closed for another reason, track the unresolved hazard separately and keep it prominent. The exact mine-wide closure policy requires mine leadership approval; this is an application design risk and is not asserted to be a verbatim MSHA button-level requirement.

**Next:** Before testing Resolve, inspect the entire **Disposition** card including the selected outcome. Do not assume report resolution means chemical-use approval or complete hazard closure. Once safe closure semantics are agreed, test appropriate simulated disposition and verify audit history and use authorization remain separate.

## Owner iPhone UX comparison — disposition controls (November 28, 2026)

**Evidence:** iPhone screenshot of the full fictional R-001 triage and disposition screen. No real mine or worker data recorded.

| Check | Result | Evidence |
| --- | --- | --- |
| Disposition appears after triage | PASS (visual) | Disposition card displays Review outcome and Resolve demo report. |
| Unknown triage blocks premature closure | **FAIL — safety workflow** | Triage still says **Unknown — field verification needed**, yet Resolve demo report is enabled. |
| Outcome requires deliberate selection | **FAIL — usability/safety** | Dropdown defaults to **Confirmed in use (authorization remains separate)**, even though no field verification has occurred. |
| Field follow-up notes retained in view | PASS (visual) | Notes state supervisor will verify chemical location and use; this alone is not evidence the action was completed. |
| Chemical-use authorization distinct | PASS (visual) | Previous screen retained **Use authorization unconfirmed**. Actual closeout behavior has not been exercised. |

**Tracked defect:** [GitHub Issue #1 — Safety control: prevent resolution of unverified chemical-use reports](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/1).

**Working recommendation:** Keep reports **In Progress** while verification is outstanding; permit full closure only after evidence of completed review or explicit transfer to another open, tracked safety action with accountable ownership. Do not default outcomes to **Confirmed in use**. Report resolution must not change chemical-use authorization. Final site-wide closure authority and follow-up rules remain configurable for mine leadership; this is not a claimed word-for-word MSHA workflow requirement.

**Testing gate:** Do **not** press Resolve in this particular unverified fictional scenario. Owner should approve the safeguard's general principle before we modify closeout logic and retest the UX. Final redesign/operational approval remains pending.

## D-056 guardrail implementation and release QA (November 28, 2026)

**Owner authorization:** The owner approved preventing premature closure while field verification remains outstanding, except by explicit transfer to a separately tracked and accountable OPEN action. Confirmed as D-056 in `main/docs/DECISION_REGISTER.md`. This is approval for **fictional prototype safety-design guardrails**, not final mine operational policy.

**Model behavior implemented in `prototype/model.mjs`:**
- A triage entry is not sufficient to resolve a report. Missing closure pathway fails.
- **Verified pathway:** A deliberate outcome and field verification evidence are required. Unknown triage cannot be verified closed until changed to a substantiated state; conflicting outcomes are rejected.
- **Transferred pathway:** A fictional accountable owner and description of outstanding verification are required. A separate `A-###` record is created with status **OPEN**, linked to the original report; report closure does not complete the safety action.
- The original product's chemical-use authorization and report audit history remain separate. Closed reports cannot be re-triaged.

**UX changes:** Default Disposition selection is **Outstanding — keep In Progress** with no enabled resolve action. Selecting Completed field verification opens evidence/outcome fields; selecting Transfer opens owner and required follow-up fields. A linked open safety action is prominently displayed in both the report summary and above Inbox filters, even when the parent report is closed. Renamed the triage section to **Verify reported chemical use** to distinguish a field-use investigation from manufacturer SDS-document verification.

**Verification:** JavaScript runtime/model checks passed for non-mutating rejection of invalid closure, unknown verification block, missing owner/action block, transfer creation and open-state visibility, verified closeout with evidence, and preserved chemical-use authorization. GitHub Actions [SDS UX Prototype Checks run 46212109501](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46212109501) completed with **23 passed / 0 failed** (including syntax and regression checks). Deployment of revised UX subfolder in [Pages run 46212159419](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46212159419) completed successfully. The existing main/root Home Screen SDS application was confirmed byte-unchanged by the preview-branch tree comparison.

**Remaining acceptance gate:** Reopen `/ux-preview/` in Safari. From Admin → Inbox → R-001 → Triage, record fictional Unknown status. Confirm Disposition initially reads **Outstanding — keep In Progress** and no Resolve button appears. Select the transfer route and verify required accountable owner/action fields; do not assume a real work order is created or a field worker informed. The original root demo remains separate. Issue #1 remains open pending owner iPhone acceptance and broader policy decisions.

## Owner iPhone retest — D-056 initial triage screen (November 28, 2026)

**Evidence:** Two owner-supplied iPhone screenshots of Admin → Inbox → R-001 → Initial safety triage in the updated separate UX preview. Screenshots are not uploaded to the public repository.

| Verification point | Result | Evidence |
| --- | --- | --- |
| New field-use wording | PASS | Heading reads **Verify reported chemical use**, distinct from manufacturer document verification. |
| Unknown selected by default | PASS | **Unknown — field verification needed** shown in dropdown. |
| Premature disposition absent before triage | PASS (pre-triage only) | Record triage button and the message **Disposition becomes available after triage is recorded**; no Resolve control appears. |
| Post-triage closeout defaults to In Progress | **PASS — owner iPhone screenshot** | After recording Unknown triage, Disposition dropdown visibly checks **Outstanding — keep In Progress**; warning states field verification remains outstanding and report stays In Progress. No Resolve action shown in this default state. |
| Transfer to accountable OPEN action | **PENDING iPhone test** | No transfer path/action screenshot yet. |
| Narrow-screen horizontal fitting | **OPEN UX observation** | Right edge of Online demo status, demo banner, authorization card and bottom navigation appears clipped in supplied screenshots. Could involve horizontal overflow or browser zoom/pan; inspect separately, do not declare root cause from screenshots alone. |

**Owner iPhone retest — D-056 post-triage default PASS (November 28, 2026):** The owner supplied a screenshot with the Disposition dropdown expanded; its selected option is **Outstanding — keep In Progress**. The explanatory card confirms the outstanding verification, and no Resolve button is visible for the selected default. This verifies the premature-closeout guard for the **default post-triage UI state**, but not all alternate paths or server-side controls (no backend exists). **Transfer to an accountable OPEN action is still untested on iPhone.** Next choose **Transfer to a tracked OPEN safety action** and inspect the newly displayed required owner/action fields before submitting. Keep Issue #1 open for full acceptance.

## Owner iPhone D-056 transfer form QA (November 28, 2026)

**Evidence:** Owner-supplied iPhone screenshot of fictional R-001 Disposition with **Transfer to a tracked OPEN safety action** selected. No personal data or screenshots uploaded to this public repo.

| Check | Result | Evidence |
| --- | --- | --- |
| Transfer option can be selected from Disposition | PASS (visual) | Dropdown shows **Transfer to a tracked OPEN safety action**. |
| Persistent action clearly distinguished from report closure | PASS (visual text) | Warning states linked safety action will remain OPEN and visible in administrator Inbox. |
| Accountability and unfinished work fields shown | PASS (visual) | **Accountable follow-up owner** and **Outstanding safety action** marked required. |
| Submission validates nonempty owner and description | PENDING iPhone | No submission yet; model runtime/CI tests previously passed. |
| OPEN action created with linked report and remains in Inbox | PENDING iPhone | No post-submit report detail or Inbox screenshot yet. |
| Continued separation of chemical-use authorization | PENDING post-submit | UX text correctly explains distinction; final state to be checked. |

**Minor UX observation:** Transfer button is visually enabled while required text fields are blank. The model validates those inputs and rejects insufficient values, but disabling the button until the fields are complete may improve clarity later. Do not treat this as proof of a bypass.

**Next:** Populate entirely fictional **Demo Supervisor** as accountable owner and describe verification of the fictional cleaner's location and use in the maintenance shop. Submit the demonstration transfer, then inspect the report summary and administrator Inbox for a linked `A-###` item remaining OPEN. The parent report may close administratively, but the safety action must remain open and chemical-use authorization unchanged.

## Owner iPhone finding — stale model cache / transfer form reset (November 28, 2026)

**Evidence:** Owner screenshot after attempting to submit fictional R-001 transfer from the `/ux-preview/` Disposition form. The error toast reads **Select an eligible report and outcome** and the owner reports both required fields were cleared. **No transfer succeeded and no OPEN safety action was created.** No screenshot or personal information placed in the public repository.

**Root-cause evidence:** The error string exists in the **superseded** `resolveReport()` model but not in the version deployed to GitHub; the browser displayed the new transfer UI but executed older model logic. The module import used an unchanged `./model.mjs` URL with cache-first service-worker handling. On validation error, the app rerendered, destroying unsaved form DOM. This strongly indicates a mixed-version cached browser module.

**Fix:** Pin model import to `./model.mjs?v=skyfire-closeout-v3`, the same release as `app.mjs?v=skyfire-closeout-v3`; version the service-worker cache as `v0.1-closeout-3`; fetch JavaScript code modules network-first when online, falling back only to exact matching cached URLs. The app now captures and locally retains entered owner, action description and verification fields before validation and restores them after a rejected attempt. Successful submission or deliberate workflow navigation clears the draft.

**Automated verification:** [GitHub Actions run 46217086867](https://github.com/SkyFireEHSMining-dev/skyfire-sds/actions/runs/46217086867) **25 passed, 0 failed**. Added regression verifying failure preserves the entered text and subsequent valid retry creates an OPEN safety action, with chemical-use authorization unchanged. Staged [preview-branch commit 5c931208](https://github.com/SkyFireEHSMining-dev/skyfire-sds/commit/5c9312085e1f09add28fd18bd364ba3dfbaedef6) affects only `/ux-preview/`; the root app is byte-unchanged. **Final deployment and owner iPhone transfer retest pending at documentation time.**

**Tracking:** [GitHub Issue #2](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/2) remains OPEN for iPhone acceptance. The demo remains nonpersistent, with no real reports, SDSs, worker identity or safety notifications.

## Owner follow-up — fresh preview and role navigation (November 28, 2026)

**Evidence:** Nine owner-provided iPhone screenshots from fresh Safari UX preview following the deployment for Issue #2. No images or private device data are uploaded to the public repository.

| Check | Result | Evidence |
| --- | --- | --- |
| Refreshed preview opens and Admin Inbox loads | PASS (visual) | Fresh session shows seeded R-001 under Needs review (1) and opens focused Report Summary. |
| Initial safety triage can be recorded | PASS (simulated feedback) | Screenshot shows `Unknown — field verification needed` selected and toast `Triage recorded in this demo session`; Disposition returns to `Outstanding — keep In Progress`. |
| Role preview changes to Supervisor and worker reports open | PASS (navigation) | App returns to Library with role Supervisor; My demo reports shows seeded R-001 and `Received (simulated)`. This is a report receipt, not a transfer confirmation. |
| Transfer to linked OPEN action after cache fix | **PENDING — not shown** | No screenshot of filled transfer owner/action, completed transfer, report-linked `A-001` or separate OPEN action in Admin Inbox. |
| Preserve entered transfer fields after invalid submission | **PENDING on device** | No new invalid-submission screenshot in this batch. Automated test previously passed. |

**Next (do not repeat already answered test):** While this demo tab remains open, switch role back to **Admin**. Triage changes R-001's bucket to **In progress**, so navigate **Inbox → In progress → R-001 → Continue to disposition**. Select `Transfer to a tracked OPEN safety action`, enter only fictional owner/action values, submit, and inspect report summary for `A-001` and OPEN status, then Inbox. Switching roles does not clear the in-memory report, but refresh/reload resets the entire fictional session. Issue #2 remains open until owner confirms the transfer works in Safari.

## Owner iPhone transfer success — R-001 linked to OPEN A-001 (November 28, 2026)

**Evidence:** Three owner-provided iPhone screenshots taken directly after submitting a fictional transfer on the refreshed `/ux-preview/` site. Screenshots contain only fictional product, site, owner and worker identities; screenshots themselves were not uploaded to this public repository.

| Check | Result | Evidence |
| --- | --- | --- |
| Transfer submission succeeds after cache/form fix | **PASS — iPhone** | Application navigates to R-001 summary; toast says the demo report was transferred to a tracked OPEN safety action. |
| Original report administratively closed | **PASS — iPhone** | R-001 summary clearly displays **Report closed · safety action OPEN**. |
| Linked safety action created | **PASS — iPhone** | Report summary displays **Safety follow-up still OPEN**, action **A-001**. |
| Accountable owner and work description retained | **PASS — iPhone** | Action shows **Demo Supervisor** and fictional instruction to verify MX-42 Cleaner location/use and document findings. |
| Chemical-use authorization still unconfirmed | **PASS — iPhone** | Separate prominent field says **Use authorization unconfirmed** after transfer. |
| Original observation and session identities still visible | **PASS — iPhone** | Worker observation remains attached; fictional self-reported reporter and Shared Shop Tablet appear separately. |
| Action visible from Admin Inbox independent of report filter | **PENDING iPhone** | These screenshots show report summary, not the Inbox's dedicated **Open safety follow-ups** section. |
| Validation rejection preserves typed fields on iPhone | **PENDING separate device check** | The successful retry does not itself exercise a rejected submission; automated regression already passed. |

**Outcome:** Owner has verified successful transfer and accountably OPEN action **on the report summary**. This closes the major user-visible transfer failure, but the final Inbox visibility check is still pending. [Issue #1](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/1) and [Issue #2](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/2) should remain open until their outstanding acceptance checks are addressed.

**Next, one step only:** Without refreshing the demo tab, tap **Reports inbox** above the report summary. Confirm **Open safety follow-ups — A-001 — OPEN** is visible even with the original report under Closed. Capture one screenshot; no further triage or report submission is needed.

## Owner iPhone Inbox — OPEN A-001 remains visible (November 28, 2026)

**Evidence:** Owner-provided iPhone screenshot from the separate fictional `/ux-preview/` administrator Reports Inbox, after successful transfer of report R-001 to safety action A-001. No screenshot or private data was committed to this public repository.

| Acceptance check | Result | Evidence |
| --- | --- | --- |
| Independently tracked safety action remains visible after administrative report closure | **PASS — owner iPhone** | **Open safety follow-ups — 1 open**, showing **A-001 · From R-001** with badge **OPEN** at top of Inbox. |
| Action retains accountable fictional owner | **PASS — owner iPhone** | **Owner: Demo Supervisor · Cinder Ridge** is visible. |
| Outstanding field verification remains recognizable | **PASS — owner iPhone** | Action describes locating/verifying use of fictional MX-42 Cleaner in Cinder Ridge Maintenance Shop and documenting findings. |
| Closed filter does not hide OPEN safety action | **PASS — owner iPhone** | Filter shows **Closed 1** and R-001 under Closed reports while A-001 remains visible above filters. |
| Chemical-use authorization not silently approved | **PASS — earlier report-summary screenshot** | Separate **Use authorization unconfirmed** was visible after transfer; this screenshot itself does not display product authorization. |
| End-to-end transfer with modeled follow-up | **PASS — fictional in-browser workflow** | Combined with earlier submission screenshot, the transferred report is closed, linked A-001 is OPEN and visible independently. |
| Operational follow-up management, persistence, real notifications | **NOT IMPLEMENTED / NOT TESTED** | Demo actions exist only in browser memory; no real work orders, evidence-backed action completion or notifications. |
| Validated rejection preserves typed fields on iPhone | **PENDING separate device acceptance** | Automated regression passed; user did not intentionally test an invalid submission after fix. |

**Result:** Owner confirmed the full **R-001 transfer → A-001 created → Inbox OPEN follow-up visible** path. The originally observed premature closeout condition is guarded for this tested route. This is not final release approval. [Issue #1](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/1) and [Issue #2](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/2) retain the remaining untested paths; [Issue #3](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/3) remains the recorded confusing navigation/step status.

**Next recommended product gap:** Define how a separately tracked OPEN safety action is updated, assigned, evidenced and ultimately completed/closed without losing unresolved hazard status. Ensure this is distinct from the original report's administrative closure and chemical-use authorization. Do not rely on demo in-memory action data operationally.

## Owner feedback — workflow comprehensibility is a release blocker (November 28, 2026)

**Owner observation:** Despite successfully following the R-001 → A-001 iPhone test, the owner cannot understand the overall workflow without verbal step-by-step direction. In particular, the app does not explain why a stage exists, where the process begins, what has been completed, or what constitutes the final end.

**Assessment:** This is a **FAIL for independent usability** despite passing individual functional checks. The app has two separate lifecycles (the original report and a linked OPEN safety action) but no understandable top-level **chemical concern / investigation case** journey. The report may say Closed while the actual safety concern remains OPEN. There is no modeled way yet to complete A-001 with verified findings, so the prototype literally lacks a complete finish state.

**Required next UX direction — working design, not yet authorized as final UI:**
1. Provide a role-aware starting point: Report chemical concern (worker) or Review assigned concern (supervisor/admin).
2. Show an always-readable overall case stage: **Reported → Reviewed → Assigned/Investigating → Verified → Completed**, with the active stage, responsible role/person and explicit next action. Only the high-level case status should communicate whether the safety concern is resolved.
3. Treat R-001 and A-001 as linked evidence objects in one coherent case history. Preserve separate administrative report status, safety-action status, chemical-use authorization and manufacturer SDS-document verification underneath.
4. After triage is recorded, make it look completed and guide to **Assign follow-up**, not another prominent Record triage button.
5. Provide a complete action evidence/verification/closeout workflow (related [Issue #4](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/4)) and an explicit **case completed** state. Keep all unresolved hazards open and visible, with configurable authorization governance.
6. Preserve the D-056 premature-closeout controls, non-operational demo banner and a role-appropriate, short next-step UI.

**Gate:** The redesigned UX is **NOT ready to replace the main SDS Home Screen app**. Do not continue owner micro-QA through disconnected buttons. First design and implement a coherent fictional start-to-finish case journey on the isolated UX branch, then ask owner to perform one complete scenario independently and explain what stage they are in and why. Issues [#3](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/3) (workflow clarity) and [#4](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/4) (action lifecycle) remain open.

## Release boundary

The current root GitHub Pages demo must remain unchanged. Publish the redesign **only as a separate `/ux-preview/` subfolder** within the preview branch and do not merge the redesign into `main` or overwrite the existing Pages root application. Public demo access is already approved, but no production SDS data or operational use is authorized.

**Decision pending:** Owner compares the old and new experiences and decides which changes to retain or revise. Final UX signoff follows that comparison, not this implementation.

## Owner iPhone review — connected workflow preview (November 29, 2026)

**Evidence:** Owner-provided screenshots in the project conversation and feedback “Looks pretty good.” The first screenshots show the unchanged root v0.1 app; subsequent screenshots positively identify the new deployed build via “Connected workflow preview · DEMO.” Do not upload screenshots to the public repository.

- PASS (observed): preview loads on iPhone; spacious Home launchpad; Field User/Supervisor home shows SDS Library and Chemical Concerns; Admin home additionally shows Chemical Management and Settings; Field User Library and Chemical Concerns open with separate bottom navigation; Admin Settings opens and shows Users & Permissions and demo-session controls. This is a positive initial visual/usability assessment, not full workflow or release acceptance.
- Polish observations: residual blue accents in Library/active navigation/secondary controls; Settings launch card narrower than primary cards; browser chrome and fixed navigation reduce visible workspace height (verify standalone/safe-area and scrolling before final layout acceptance). No changes made based on these observations; prioritize connected workflow usability.
- Next independent scenario: use fictional Cinder Ridge MX-42 Cleaner concern R-001 already in the demo queue; act as Admin to review and assign field follow-up, then as Supervisor to document a fictional label check identifying the product as misidentified, then as Admin to verify and close if required work is complete. Observe whether current stage, owner, next action and finish are apparent without button-by-button coaching. Do not refresh midway (volatile demo state), enter real records, or imply chemical-use authorization. New report entry, closure, return/reopen, delegated permissions and full independent workflow remain untested on device. Issues #3 and #4 remain open; original root app unchanged. No promotion approval.
