# SkyFire SDS — Next Prototype Development Plan

**Date:** November 28, 2026 (Pacific)
**Status:** PROPOSED implementation plan; owner-approved design direction, not yet authorized to code, deploy, merge or operate.
**Source of truth:** [Decision Register](DECISION_REGISTER.md), especially D-056 through D-067, plus D-001 through D-055. Latest UX QA is on the existing `prototype/v0.1-ux-redesign` branch. Earlier handoff instructions are historical where superseded.

## Objective and boundaries

Deliver a coherent, spacious, mobile-first fictional SDS prototype with an independently understandable Report → Review → Resolve → Close journey. Address release-blocking [#3](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/3) and [#4](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/4); regression-test [#1](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/1) and [#2](https://github.com/SkyFireEHSMining-dev/skyfire-sds/issues/2). This is not a general corrective-action system, a genuine SDS service, a production database, or mine policy. Keep all fixtures fictional and unmistakably marked DEMO ONLY; no real SDSs, identities, credentials, mine inventories or attachments in the public repo.

## Phase 1 — Shared visual shell and navigation

- Preserve the official phoenix and teal identity; implement D-058/D-059/D-062: generous spacing, large touch targets, accessible typography/color contrast, labeled status, one dominant action per task, and navigation outside the central task content.
- Home launchpad: SDS Library, Chemical Concerns, Chemical Management (role-appropriate); secondary Settings. No redundant bottom navigation on home. Consistent local/back and primary navigation on workspaces; desktop sidebar adaptation where practical. Test narrow iPhone and tablet/desktop viewports, including safe areas and scroll-to-top.
- Preserve existing worker library/document viewer, historic revision access, simulated distribution and use-authorization distinction. Give Chemical Management dedicated Inventory, SDS Documents, Management Review, Labels & Binders entry points as working design; distinguish existing functional demo features from unbuilt placeholders, never imply real printing, publishing or sync works.
- Field users: Report a Concern and My Reports. Supervisors: additional scoped Assigned to Me and Department Concerns; Admin: needs review, in progress, ready for closure (subview or filter within a dedicated workspace), closed concerns, and authorized settings. These detailed submenu names are proposed implementation defaults; do not repeat a concern in competing cards.

## Phase 2 — Connected concern model and screens

- One stable concern identity and visible overall status across roles; link original report and any required action records, preserve independent statuses and activity history. Keep an explicit stage, responsible person, next step and completion criteria. Report closure/transfer cannot hide an OPEN required action.
- Report: four approved categories D-063; compact contextual forms D-064, existing-product quick report, known product/area and reporter prefill/correction, unknown product/location, separate shared-session attribution, optional existing-product notes/media. Request photo/video for new/unidentified chemical with safe unable-to-provide exception. Simulate evidence only. Distinguish local saved from received; never claim real receipt or notification. Prompt direct contact for urgent hazards.
- Review: original observation and supporting evidence, mandatory initial safety triage for newly reported chemicals (D-022); reported use versus verified observations, immediate exposure/safety assessment including uncertainty, direct escalation/protective actions documented when needed. Reviewer records findings then chooses Resolve Myself or Assign Follow-up. No automatic confirmed-use default.
- Resolve: accountable scoped person; assignment instructions, routine due date optional (exact time/priority policy remains open); record findings, actions or reason none required, suitable evidence/linked records, explicitly identify unresolved work. Support progress, reassignment by authorized actor, submission for verification and return for additional work; maintain named responsibility. A competent field user may receive scoped assignment permissions. Unresolved risks remain visible.
- Close: reuse findings/action/evidence; authorize reviewer and enforce model-level necessary-action completion and evidence/verification guard. A single authorized reviewer may close a straightforward self-resolved concern (D-066); no routine second reviewer. Return for follow-up with reason and preserved history; successful closure records reviewer/date/outcome, shows unmistakable receipt, retains history and simulates reporter status update. Authorized reopen with reason and preserved prior closure/history. Reopened concern resumes at appropriate active stage. Do not change inventory or use authorization implicitly; verified product/use facts and document publication remain separate, and any unresolved authorization issue retains visible accountable follow-up. Keep case unresolved if that follow-up is necessary for case closure. Exceptional independent review rules remain operator-configurable/open, not decided here.
- Proposed prototype state labels: Needs review, In progress (including assigned), Ready for closure, Closed; returned/reopened cases move back to active status. Internally preserve finer report/action statuses. No duplicate concern cards for one case.
- Recommended demo-state boundary: keep fictional state across role switches and all workflow navigation. Retain explicit reset and clear indication of volatile demo storage; optional session-local fictional persistence across reload is a separate implementation choice, not real data persistence or server sync.

## Phase 3 — Role and permission UX

- Demonstrate Field User, Supervisor, Admin default access, scoped coverage, role presets and custom permissions (D-031–D-036, D-060–D-061). Grant UI in Settings → Users & Permissions, selected person, scope, expiry date/time, reason, review, extend/revoke. Keep individual baseline roles and independent grants. Use simulated time/permissions for prototype and ensure temporary coverage expiration, scope restrictions and blocked self-elevation are demonstrable; UI/model guards are not production security. A delegated user does not acquire authority to approve chemical use or operational qualifications. Do not change real users.
- Prototype includes only representative permissions needed to demonstrate workflow/coverage, not full production IAM or every form/configuration feature. Exact preset contents and grant authority rules remain open for security review. Defer nonessential admin configuration, production infrastructure, enterprise distribution and external integrations.

## Phase 4 — Regression and independent owner acceptance

Developer checks before owner testing:
1. Run existing automated model, navigation, layout, branding, PWA, toast and transfer-error checks; add regressions for the new stages.
2. Test complete self-resolution, assigned investigation, insufficient findings returned for follow-up, accepted closure, reopening, and original history retained. Reject closure on unknown/unverified relevant facts or outstanding required actions; test unauthorized user, out-of-scope grant, expired/revoked grant and unchanged chemical-use authorization.
3. Test new-chemical reporting with and without media, shared-session attribution, quick existing-chemical reporting, offline saved versus simulated receipt, no accidental submission duplicates, form validation retaining entered information, matched cache versions and failure/reload behavior.
4. Check role navigation, large touch targets, iPhone viewport widths and tablet/desktop, meaningful contrast and labels, urgent warnings, status hierarchy, no duplicate cards, visible next step and completion criteria. No claims of actual production offline/security.
5. Keep existing library and document/history viewing working; root app must remain unchanged.

Owner acceptance: offer a fictional end-to-end scenario (report observed use of MX-42 Cleaner at the fictional Maintenance Shop, review, assign, role-switch, record findings, verify, close, inspect retained record). No step-by-step button coaching unless blocked; ask whether the owner can explain current stage, next action, responsibility, and what closure means. Also test a short direct missing-SDS pathway, return/reopen, and a temporary role coverage example. Record actual iPhone results and any remaining device QA gaps, including #1/#2 untested paths. Issues #3/#4 stay open until lifecycle/independent usability acceptance; no automatic closure just because tests pass.

## Implementation and release gates

- **Before coding:** owner approves this bounded next-prototype implementation plan. Proposed sequence is one coordinated development cycle, internally incremental with tests between phases. The plan is not a commitment to full product feature completion.
- **Build:** use existing isolated UX development branch or a clearly named child branch; carry forward current decision documentation as needed without overwriting history. Do not merge into main or alter Pages root.
- **Review:** provide source/test evidence, limitations and proposed isolated preview publication; obtain explicit preview release authorization if needed, then owner tests the separate /ux-preview/ comparison only. Existing demo remains untouched.
- **Promotion:** separate explicit owner approval after UX acceptance, regression checks and documentation update; no operational use, production credentials/data, real document verification, authentication, secure sync, distribution, retention, compliance certification or actual notification delivery approved. Those require later separate architecture/security/operational readiness work.

**Next owner decision:** approve implementation of this fictional next prototype in isolation, or request scope changes. No application files were changed in preparing this plan.
