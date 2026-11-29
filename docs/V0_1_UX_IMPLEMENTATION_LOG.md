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

## Release boundary

The current root GitHub Pages demo must remain unchanged. Publish the redesign **only as a separate `/ux-preview/` subfolder** within the preview branch and do not merge the redesign into `main` or overwrite the existing Pages root application. Public demo access is already approved, but no production SDS data or operational use is authorized.

**Decision pending:** Owner compares the old and new experiences and decides which changes to retain or revise. Final UX signoff follows that comparison, not this implementation.
