# Epics And Stories

**Version:** 1.9
**Last Updated:** April 18, 2026

---

## Table Of Contents

1. [Purpose](#purpose)
2. [Status Legend](#status-legend)
3. [Roadmap Rules](#roadmap-rules)
4. [Implementation Phases](#implementation-phases)
5. [Epic 1: Foundation And Admin Shell](#epic-1-foundation-and-admin-shell)
6. [Epic 2: Access Control And Staff Roles](#epic-2-access-control-and-staff-roles)
7. [Epic 3: Members And Households](#epic-3-members-and-households)
8. [Epic 4: Attendance Tracking](#epic-4-attendance-tracking)
9. [Epic 5: Events And Calendar](#epic-5-events-and-calendar)
10. [Epic 6: Donations And Giving Records](#epic-6-donations-and-giving-records)
11. [Epic 7: Dashboard Analytics And Reporting](#epic-7-dashboard-analytics-and-reporting)
12. [Epic 8: Hardening Auditability And Operational Polish](#epic-8-hardening-auditability-and-operational-polish)
13. [Epic 9: Ministries And Volunteer Scheduling](#epic-9-ministries-and-volunteer-scheduling)
14. [Epic 10: Church Finance Ledger And Sunday Offering Tracking](#epic-10-church-finance-ledger-and-sunday-offering-tracking)
15. [Epic 11: Self-Hosted Media And Profile Photos](#epic-11-self-hosted-media-and-profile-photos)

---

## Purpose

This document is the master roadmap for implementing the church admin dashboard. It defines the build order, the dependency chain, and the expected acceptance shape of each story.

Every implementation task should map back to a story in this file. If the work does not map cleanly, this file should be updated before implementation continues.

---

## Status Legend

- `Planned`: not started
- `In Progress`: actively being implemented
- `Blocked`: cannot proceed because a dependency or decision is missing
- `Done`: implemented and documented with a handoff

---

## Roadmap Rules

- Delivery order is sequential by default.
- Stories should remain small enough to implement, verify, and hand off in one coherent cycle.
- If a story grows beyond that size, split it before continuing.
- A story cannot be marked `Done` without a handoff in `docs/handoffs/`.
- If architecture changes during a story, `docs/architecture.md` must be updated with that story.

---

## Implementation Phases

### Phase 1: Foundation

- Epic 1

### Phase 2: Access And Permissions

- Epic 2

### Phase 3: People Records

- Epic 3

### Phase 4: Attendance

- Epic 4

### Phase 5: Events

- Epic 5

### Phase 6: Giving

- Epic 6

### Phase 7: Dashboard Reporting

- Epic 7

### Phase 8: Hardening

- Epic 8

### Phase 9: Ministries And Volunteer Scheduling

- Epic 9

### Phase 10: Finance Ledger And Offering Tracking

- Epic 10

### Phase 11: Self-Hosted Media

- Epic 11

---

## Epic 1: Foundation And Admin Shell

**Goal:** turn the starter-kit baseline into a church admin shell with stable layout, navigation, route structure, and documentation discipline.

**Entry condition:** repository is still effectively starter-kit level.  
**Exit condition:** the app has a church-admin shell and stable conventions for future modules.

### E01-S01: Establish Documentation System

- Status: Done
- Objective: Create the architecture, roadmap, development-process, and handoff documentation system.
- Problem this solves: work needs a stable source of truth before domain implementation starts.
- In scope:
  - `docs` folder
  - architecture plan
  - development-process guide
  - epic and story roadmap
  - handoff template and handoff folder rules
- Out of scope:
  - church domain models
  - UI implementation
  - authorization changes
- Dependencies: none
- Acceptance criteria:
  - `docs` folder exists with core reference files
  - documentation explains architecture, roadmap, process, and handoff requirements
  - handoff storage rules are explicit
- Deliverables:
  - documentation system
- Required verification:
  - manual review of documentation completeness and path consistency

### E01-S02: Replace Starter Dashboard Shell

- Status: Done
- Objective: Replace placeholder dashboard framing with church admin branding, sidebar groups, and admin route placeholders.
- Problem this solves: the current shell still exposes starter-kit framing and does not reflect the target product.
- In scope:
  - app shell layout
  - sidebar structure
  - module navigation placeholders
  - dashboard page framing
- Out of scope:
  - real metric data
  - member or donation workflows
- Dependencies:
  - E01-S01
- Acceptance criteria:
  - admin navigation exists for dashboard, members, households, attendance, events, donations, and access
  - starter-kit repository and documentation links are removed from the admin sidebar
  - layout remains compatible with auth and settings areas
- Deliverables:
  - revised admin shell
  - placeholder module entrypoints
- Required verification:
  - targeted dashboard access test
  - `npm run build`

### E01-S03: Establish Admin Route And Page Conventions

- Status: Done
- Objective: Introduce church admin route groups and page placement conventions under `/admin`.
- Problem this solves: new features need a predictable URL and page structure before module work starts.
- In scope:
  - route organization
  - page placement conventions
  - Wayfinder alignment
  - route naming consistency
- Out of scope:
  - full module CRUD behavior
- Dependencies:
  - E01-S02
- Acceptance criteria:
  - admin routes use consistent `/admin/...` URLs
  - named-route conventions align with `docs/architecture.md`
  - Inertia pages are mapped to predictable admin folders
- Deliverables:
  - admin route skeleton
  - convention-aligned page structure
- Required verification:
  - route-focused feature tests
  - `npm run build`

### E01-S04: Introduce Shared Dashboard Metric Contracts

- Status: Done
- Objective: Define stable backend and frontend contracts for dashboard metrics and summary cards.
- Problem this solves: later dashboard stories need predictable prop contracts before real aggregates exist.
- In scope:
  - TypeScript prop shapes
  - controller and page contract structure
  - placeholder aggregate payloads
- Out of scope:
  - real attendance, event, or donation queries
- Dependencies:
  - E01-S03
- Acceptance criteria:
  - dashboard page receives a stable metric contract
  - contract names are reusable in future stories
  - tests cover authenticated dashboard rendering
- Deliverables:
  - dashboard prop contracts
  - placeholder server wiring
- Required verification:
  - targeted dashboard feature tests
  - `npm run build`

---

## Epic 2: Access Control And Staff Roles

**Goal:** establish role-based access control and staff-facing authorization boundaries.

**Entry condition:** church-admin shell and route conventions exist.  
**Exit condition:** staff access and navigation are role-aware and policy-backed.

### E02-S01: Define Role And Permission Model

- Status: Done
- Objective: Create the first-pass RBAC model for staff access.
- Problem this solves: module protection cannot scale without a stable access model.
- In scope:
  - roles
  - permission structure
  - seed strategy
  - policy integration direction
- Out of scope:
  - member-facing self-service access
- Dependencies:
  - Epic 1 complete
- Acceptance criteria:
  - core roles are modeled and documented
  - permission checks can be attached to admin modules
  - tests cover role-sensitive access decisions
- Deliverables:
  - RBAC schema
  - authorization wiring
- Required verification:
  - access-focused feature tests
  - relevant PHP verification commands

### E02-S02: Build Staff User Management Basics

- Status: Done
- Objective: Provide a simple interface to view and manage staff accounts and assigned roles.
- Problem this solves: access cannot be operated manually from the database.
- In scope:
  - staff user list
  - staff role assignment
  - simple edit workflow
- Out of scope:
  - invite-only onboarding
  - advanced approval flows
- Dependencies:
  - E02-S01
- Acceptance criteria:
  - authorized admins can manage staff roles
  - unauthorized users are blocked server-side
  - UI reflects available capabilities clearly
- Deliverables:
  - staff user management screens
  - role update actions
- Required verification:
  - feature tests for authorization and role updates
  - `npm run build`

### E02-S03: Enforce Module Navigation By Role

- Status: Done
- Objective: Hide or expose admin navigation by role while preserving backend enforcement.
- Problem this solves: the shell should reflect real permissions and reduce operator confusion.
- In scope:
  - role-aware navigation visibility
  - shared capability props
- Out of scope:
  - replacing policies with UI checks
- Dependencies:
  - E02-S02
- Acceptance criteria:
  - navigation only shows modules available to the current user
  - unauthorized route access is still blocked server-side
  - shared capability data is available to admin pages
- Deliverables:
  - role-aware navigation
  - capability prop wiring
- Required verification:
  - authorization feature tests
  - `npm run build`

---

## Epic 3: Members And Households

**Goal:** establish the people directory and household structure that the rest of the dashboard depends on.

**Entry condition:** access controls are in place.  
**Exit condition:** staff can manage member and household records through stable admin flows.

### E03-S01: Create Member Domain Model

- Status: Done
- Objective: Introduce the member record with basic identity and contact fields.
- Problem this solves: almost every future module depends on people records.
- In scope:
  - member model
  - migration
  - factory
  - listing foundation
- Out of scope:
  - household relationships
- Dependencies:
  - Epic 2 complete
- Acceptance criteria:
  - members can be stored with core profile data
  - member listing is available to authorized users
  - tests cover create and list authorization and validation
- Deliverables:
  - member schema
  - model
  - listing foundation
- Required verification:
  - member feature tests
  - Pint if PHP changed
  - frontend verification if UI changed

### E03-S02: Add Member Create And Edit Flows

- Status: Done
- Objective: Allow staff to create and update member records.
- Problem this solves: listing alone is not useful without controlled member maintenance.
- In scope:
  - create form
  - edit form
  - validation
  - policy enforcement
- Out of scope:
  - household management
- Dependencies:
  - E03-S01
- Acceptance criteria:
  - authorized staff can create and edit members
  - validation failures render correctly
  - route and page contracts remain stable
- Deliverables:
  - member form flows
- Required verification:
  - member feature tests
  - `npm run build`

### E03-S03: Create Household Domain Model

- Status: Done
- Objective: Add household records and member-to-household relationships.
- Problem this solves: church administration often operates at a family or household level, not only individual records.
- In scope:
  - household model
  - migration
  - relationship wiring
  - basic listing
- Out of scope:
  - advanced family workflows
- Dependencies:
  - E03-S02
- Acceptance criteria:
  - households can group members
  - household details show member associations
  - tests cover relationship integrity and authorization
- Deliverables:
  - household schema
  - relationships
  - core UI
- Required verification:
  - household feature tests
  - relevant backend and frontend checks

### E03-S04: Add Member Profile And Household Detail Screens

- Status: Done
- Objective: Surface member and household detail pages for operational use.
- Problem this solves: staff need usable read views, not only raw list screens.
- In scope:
  - read views
  - summary cards
  - related records previews
- Out of scope:
  - attendance history
  - donation history integration
- Dependencies:
  - E03-S03
- Acceptance criteria:
  - member and household detail pages are available
  - key operational data is visible and navigable
  - tests confirm authorized access and rendering
- Deliverables:
  - member detail page
  - household detail page
- Required verification:
  - feature tests
  - `npm run build`

---

## Epic 4: Attendance Tracking

**Goal:** record attendance by session and provide basic operational reporting.

**Entry condition:** people records and households are usable.  
**Exit condition:** staff can define sessions, record attendance, and review summaries.

### E04-S01: Create Attendance Session Model

- Status: Done
- Objective: Model a trackable service or event occurrence.
- Problem this solves: attendance needs a concrete session anchor before entries can be recorded.
- In scope:
  - attendance sessions
  - basic list flow
  - basic create flow
- Out of scope:
  - attendance entry recording
- Dependencies:
  - Epic 3 complete
- Acceptance criteria:
  - staff can create attendance sessions
  - sessions are linked to a date and type
  - tests cover creation and authorization
- Deliverables:
  - attendance session schema
  - session management basics
- Required verification:
  - attendance feature tests

### E04-S02: Record Attendance Entries

- Status: Done
- Objective: Record attendance entries for members and guests against a session.
- Problem this solves: sessions alone do not produce useful attendance data.
- In scope:
  - attendance entry creation
  - validation
  - total calculation
- Out of scope:
  - kiosk mode
  - advanced check-in flows
- Dependencies:
  - E04-S01
- Acceptance criteria:
  - attendance can be recorded against a session
  - totals are computed correctly
  - tests cover data integrity and permissions
- Deliverables:
  - attendance entry flow
- Required verification:
  - attendance feature tests

### E04-S03: Build Attendance Summary Views

- Status: Done
- Objective: Provide session and trend summaries for staff review.
- Problem this solves: recorded attendance needs operational visibility.
- In scope:
  - list views
  - totals
  - simple trends
- Out of scope:
  - advanced analytics
- Dependencies:
  - E04-S02
- Acceptance criteria:
  - staff can review recent attendance summaries
  - summary data is consistent with recorded entries
  - tests cover aggregation behavior
- Deliverables:
  - attendance summary pages
  - reusable aggregate queries
- Required verification:
  - feature tests
  - unit tests where needed
  - `npm run build`

---

## Epic 5: Events And Calendar

**Goal:** manage church events in a way that supports attendance and dashboard visibility.

**Entry condition:** attendance basics exist.  
**Exit condition:** staff can manage event records and relate them to attendance where useful.

### E05-S01: Create Event Domain Model

- Status: Done
- Objective: Introduce event records with ministry, date, and location basics.
- Problem this solves: the dashboard needs a structured source for upcoming activities.
- In scope:
  - event schema
  - model
  - list basics
  - create basics
- Out of scope:
  - registrations
- Dependencies:
  - Epic 4 complete
- Acceptance criteria:
  - events can be created and listed
  - event data is suitable for dashboard and attendance linkage later
  - tests cover authorization and validation
- Deliverables:
  - event schema
  - base management UI
- Required verification:
  - event feature tests

### E05-S02: Add Event Detail And Edit Flows

- Status: Done
- Objective: Give staff operational views for event updates and reference.
- Problem this solves: staff need to inspect and maintain events after creation.
- In scope:
  - detail page
  - edit form
  - summary metadata
- Out of scope:
  - recurring-event engine
- Dependencies:
  - E05-S01
- Acceptance criteria:
  - staff can review and update event details
  - event pages integrate with the admin shell cleanly
  - tests cover edit access and validation
- Deliverables:
  - event detail page
  - event edit flow
- Required verification:
  - event feature tests
  - `npm run build`

### E05-S03: Connect Events To Attendance Sessions

- Status: Done
- Objective: Allow attendance sessions to be associated with events where relevant.
- Problem this solves: event and attendance records should be linked when they describe the same operational activity.
- In scope:
  - relationship wiring
  - summary display
- Out of scope:
  - automatic session generation
- Dependencies:
  - E05-S02
- Acceptance criteria:
  - attendance sessions can reference events
  - event detail pages surface related attendance context
  - tests cover relationship behavior
- Deliverables:
  - event-attendance linkage
- Required verification:
  - attendance and event feature tests

---

## Epic 6: Donations And Giving Records

**Goal:** record donations and provide practical finance visibility for staff.

**Entry condition:** event and attendance basics exist and access control is stable.  
**Exit condition:** finance-authorized staff can manage donation records and see summarized giving data.

### E06-S01: Create Donation And Fund Models

- Status: Done
- Objective: Introduce the first-pass giving data model.
- Problem this solves: the dashboard needs real finance entities before summary reporting can exist.
- In scope:
  - donations
  - funds
  - payment reference fields
  - basic listing
- Out of scope:
  - payment gateway integration
- Dependencies:
  - Epic 5 complete
- Acceptance criteria:
  - donations can be stored with amount, date, and fund information
  - basic giving lists are available to authorized roles
  - tests cover validation and authorization
- Deliverables:
  - giving schema
  - base UI
- Required verification:
  - donation feature tests

### E06-S02: Add Donation Create And Review Flows

- Status: Done
- Objective: Let finance-authorized staff record and review giving.
- Problem this solves: finance records must be operable in the dashboard, not only stored.
- In scope:
  - create form
  - list and detail views
  - finance-specific access enforcement
- Out of scope:
  - receipt generation
- Dependencies:
  - E06-S01
- Acceptance criteria:
  - finance-authorized users can manage donation records
  - other roles are blocked appropriately
  - tests cover finance-specific authorization
- Deliverables:
  - donation management flows
- Required verification:
  - feature tests
  - `npm run build`

### E06-S03: Build Giving Summary Aggregates

- Status: Done
- Objective: Provide totals and grouped summaries for dashboard and finance review.
- Problem this solves: raw donation lists are not enough for decision-making or dashboard cards.
- In scope:
  - fund totals
  - date summaries
  - dashboard-ready aggregates
- Out of scope:
  - accounting exports
- Dependencies:
  - E06-S02
- Acceptance criteria:
  - giving summaries match stored donation data
  - summary contracts are ready for dashboard integration
  - tests cover aggregation accuracy
- Deliverables:
  - summary actions
  - reporting props
- Required verification:
  - feature tests
  - unit tests where needed

---

## Epic 7: Dashboard Analytics And Reporting

**Goal:** replace placeholder dashboard content with real operational metrics.

**Entry condition:** members, attendance, events, and donations all expose usable summary data.  
**Exit condition:** the dashboard is operationally useful with real data and filters.

### E07-S01: Wire Real Dashboard Summary Cards

- Status: Done
- Objective: Populate dashboard cards with member, attendance, event, and donation summaries.
- Problem this solves: placeholder cards do not provide operational value.
- In scope:
  - aggregate queries
  - page props
  - card rendering
- Out of scope:
  - advanced filtering
- Dependencies:
  - Epic 6 complete
- Acceptance criteria:
  - dashboard shows real summary values
  - metrics are role-aware where needed
  - tests cover rendering and access
- Deliverables:
  - real dashboard summary cards
- Required verification:
  - dashboard feature tests
  - `npm run build`

### E07-S02: Add Trend And Upcoming Widgets

- Status: Done
- Objective: Surface attendance trends, upcoming events, and operational reminders.
- Problem this solves: staff need context, not only totals.
- In scope:
  - widget props
  - supporting queries
  - UI composition
- Out of scope:
  - complex charting platform decisions
- Dependencies:
  - E07-S01
- Acceptance criteria:
  - dashboard shows useful operational context beyond summary cards
  - widgets degrade gracefully with no data
  - tests cover empty and populated states
- Deliverables:
  - trend widgets
  - upcoming widgets
- Required verification:
  - dashboard feature tests
  - `npm run build`

### E07-S03: Add Filter And Date Range Support

- Status: Done
- Objective: Let staff review dashboard metrics by selected date windows.
- Problem this solves: operational review requires basic time filtering.
- In scope:
  - date range inputs
  - filtered aggregates
  - stable prop contracts
- Out of scope:
  - saved report presets
- Dependencies:
  - E07-S02
- Acceptance criteria:
  - dashboard metrics respond correctly to selected date ranges
  - role restrictions continue to apply
  - tests cover filter behavior
- Deliverables:
  - dashboard filter support
- Required verification:
  - dashboard feature tests
  - relevant frontend checks

---

## Epic 8: Hardening, Auditability, And Operational Polish

**Goal:** improve confidence, traceability, and production readiness after core modules exist.

**Entry condition:** core operational modules are usable end to end.  
**Exit condition:** the system is safer to operate, easier to review, and more ready for sustained use.

### E08-S01: Add Audit-Oriented Activity Tracking

- Status: Done
- Objective: Capture useful activity records for sensitive admin actions.
- Problem this solves: the system needs reviewability for high-impact operational changes.
- In scope:
  - role changes
  - member edits
  - donation changes
  - critical admin updates
- Out of scope:
  - full event sourcing
- Dependencies:
  - Epic 7 complete
- Acceptance criteria:
  - sensitive admin actions leave reviewable audit records
  - tests cover audit generation for key actions
- Deliverables:
  - audit logging foundation
- Required verification:
  - feature tests for audited actions

### E08-S02: Improve Empty States, Errors, And Recovery Paths

- Status: Done
- Objective: Make operational pages resilient and understandable during low-data or failure scenarios.
- Problem this solves: admin users need clear recovery paths and meaningful UI states.
- In scope:
  - empty states
  - validation polish
  - error messaging
  - recovery cues
- Out of scope:
  - full redesign of stable flows
- Dependencies:
  - E08-S01
- Acceptance criteria:
  - major admin pages have deliberate empty states
  - error paths are understandable and consistent
  - tests cover key failure states where practical
- Deliverables:
  - UX hardening pass
- Required verification:
  - targeted feature tests
  - `npm run build`

### E08-S03: Final Production Readiness Pass

- Status: Done
- Objective: Align documentation, tests, and module behavior for a stable v1 handoff point.
- Problem this solves: the project needs a defined stabilization pass before considering v1 complete.
- In scope:
  - docs refresh
  - route cleanup
  - policy review
  - regression checks
- Out of scope:
  - new feature scope
- Dependencies:
  - E08-S02
- Acceptance criteria:
  - documentation matches implemented behavior
  - critical workflows are covered by tests
  - final epic handoff defines remaining post-v1 opportunities
- Deliverables:
  - production-readiness cleanup
  - final handoff
- Required verification:
  - broad regression-oriented test pass
  - build checks

---

## Epic 9: Ministries And Volunteer Scheduling

**Goal:** add first-class ministry teams and event-level volunteer assignments after the core v1 dashboard has been hardened.

**Entry condition:** Epic 8 is complete and v1 production-readiness work has a final handoff.  
**Exit condition:** staff can manage ministries, assign members to ministries, connect events to ministries, and schedule ministry volunteers for specific events.

### E09-S01: Create Ministry Domain Model

- Status: Done
- Objective: Introduce first-class ministry records that replace ad hoc ministry naming.
- Problem this solves: ministry names currently appear as event text and cannot be managed, reused, or used for team membership.
- In scope:
  - ministry model
  - migration
  - factory and seeder
  - policy and permissions
  - admin list, create, detail, and edit flows
  - sidebar and capability wiring
- Out of scope:
  - member-to-ministry assignments
  - event volunteer scheduling
  - direct attendance-session scheduling
- Dependencies:
  - Epic 8 complete
- Acceptance criteria:
  - authorized staff can create, review, and update ministries
  - unauthorized staff are blocked server-side
  - ministry navigation follows existing role-aware admin patterns
  - tests cover authorization, validation, and successful writes
- Deliverables:
  - ministry schema
  - ministry admin screens
  - ministry permissions and policy
- Required verification:
  - ministry feature tests
  - route convention checks where needed
  - `npm run build`

### E09-S02: Add Ministry Memberships To Members

- Status: Done
- Objective: Allow a member to belong to many ministries with simple membership roles.
- Problem this solves: staff need to know which members serve in which ministries before scheduling volunteers.
- In scope:
  - member-ministry pivot schema
  - membership roles for `member` and `leader`
  - ministry roster management
  - ministry membership display on member profiles
  - member roster display on ministry detail pages
- Out of scope:
  - volunteer event assignments
  - availability tracking
  - screening or onboarding workflows
- Dependencies:
  - E09-S01
- Acceptance criteria:
  - authorized staff can assign and remove ministry members
  - a member can belong to many ministries
  - a ministry can have many members
  - duplicate member-ministry assignments are prevented
  - tests cover relationship integrity and permissions
- Deliverables:
  - ministry membership schema
  - roster management workflow
  - profile and ministry detail updates
- Required verification:
  - ministry and member feature tests
  - `npm run build`

### E09-S03: Convert Events To Ministry Relationship

- Status: Done
- Objective: Replace free-text event ministry values with explicit ministry relationships.
- Problem this solves: events need stable ministry ownership before volunteer assignments can be filtered and validated.
- In scope:
  - `events.ministry_id` relationship
  - backfill from existing event ministry text into ministry records
  - event create and edit ministry selection
  - event list and detail updates
  - event factory, seeder, and tests
- Out of scope:
  - volunteer assignment management
  - recurring-event rules
  - direct attendance-session ministry ownership
- Dependencies:
  - E09-S02
- Acceptance criteria:
  - existing event ministry text is preserved through backfilled ministry records
  - new and updated events reference a ministry record
  - event pages display ministry names through the relationship
  - tests cover migration impact, validation, and page props
- Deliverables:
  - event-ministry relationship migration
  - updated event forms and summaries
  - updated event tests
- Required verification:
  - event feature tests
  - targeted migration or schema checks as needed
  - `npm run build`

### E09-S04: Assign Volunteers To Events

- Status: Done
- Objective: Schedule ministry members as volunteers for specific events.
- Problem this solves: staff need to know who is serving at a specific event or service-related activity.
- In scope:
  - volunteer assignment schema
  - event-level assignment create and update workflows
  - simple serving role text such as usher, vocalist, teacher, or coordinator
  - assignment statuses for `scheduled`, `completed`, and `cancelled`
  - validation that assigned members belong to the selected ministry
  - assignment summaries on event, ministry, and member detail pages
- Out of scope:
  - non-member volunteers
  - volunteer confirmation flows
  - availability, rotations, and automated scheduling
  - direct assignment to attendance sessions
- Dependencies:
  - E09-S03
- Acceptance criteria:
  - authorized staff can assign a ministry member to an event
  - non-members of the selected ministry cannot be assigned for that ministry
  - duplicate event-ministry-member assignments are prevented
  - assignment status and serving role can be updated
  - tests cover successful assignment, validation failures, duplicates, and authorization
- Deliverables:
  - volunteer assignment schema
  - event assignment workflow
  - related assignment summaries
- Required verification:
  - volunteer assignment feature tests
  - event, ministry, and member feature tests where affected
  - `npm run build`

---

## Epic 10: Church Finance Ledger And Sunday Offering Tracking

**Goal:** expand finance visibility beyond donations so admins can review church income, expenses, and anonymous Sunday basket giving.

**Entry condition:** Epic 9 is complete and the existing donations module is stable.  
**Exit condition:** finance-authorized staff can record income, Sunday offering batch totals, expenses, and dashboard-ready finance summaries.

### E10-S01: Create Finance Ledger Foundation

- Status: Done
- Objective: Introduce a finance ledger model that can track church income and expenses beyond donation records.
- Problem this solves: admins need to review both money coming in and money going out, not only online or member-linked donations.
- In scope:
  - finance transaction model
  - income and expense direction
  - fund or category association
  - amount, transaction date, payment method, reference, notes, and recorded-by user
  - finance authorization policy
  - basic finance list view
- Out of scope:
  - bank reconciliation
  - accounting exports
  - receipt generation
  - payroll
- Dependencies:
  - Epic 9 complete
- Acceptance criteria:
  - finance-authorized staff can view ledger entries
  - income and expense entries are clearly distinguished
  - transactions can optionally relate to existing funds
  - unauthorized staff cannot access finance ledger screens
  - tests cover authorization, validation, and listing behavior
- Deliverables:
  - finance ledger schema
  - finance model and policy
  - finance index page
  - finance feature tests
- Required verification:
  - finance feature tests
  - dashboard tests if navigation or capabilities change
  - `npm run build`

### E10-S02: Record Sunday Offering Batch Totals

- Status: Done
- Objective: Let finance staff record anonymous Sunday basket collections as counted batch totals.
- Problem this solves: church members may give tithes and offerings in a basket without envelopes or names, so the system needs a non-donor-specific way to record offline giving.
- In scope:
  - offering batch or count session model
  - service date and optional attendance or event relationship
  - batch total amount
  - allocation to funds such as Tithes, Offering, Missions, Building Fund, or Other
  - payment method defaulting to cash
  - counted-by and recorded-by staff tracking
  - notes and reference fields
- Out of scope:
  - requiring donor or member identity
  - envelope tracking
  - individual bill or coin denomination counting
  - member giving statements for anonymous gifts
- Dependencies:
  - E10-S01
- Acceptance criteria:
  - finance staff can record one or more anonymous batch totals for a service date
  - batch totals create or appear as income in the finance ledger
  - batch entries do not require a member or donor name
  - summaries include offline cash giving alongside online or member-linked donations
  - tests cover anonymous batch creation, fund allocation, and permissions
- Deliverables:
  - offering batch schema and workflow
  - finance UI for recording Sunday basket totals
  - aggregate updates for giving and finance summaries
- Required verification:
  - finance or offering feature tests
  - donation summary regression tests
  - `npm run build`

### E10-S03: Add Expense Recording And Review

- Status: Done
- Objective: Allow finance staff to record church expenses and review outgoing money.
- Problem this solves: admins need visibility into church spending, reimbursements, bills, ministry expenses, and operational costs.
- In scope:
  - expense creation flow
  - expense categories
  - payee, vendor, or source text
  - fund or category allocation
  - amount, date, payment method, reference, and notes
  - read-only expense detail page
- Out of scope:
  - approvals
  - reimbursement workflow
  - attachment uploads
  - recurring expenses
  - vendor management
- Dependencies:
  - E10-S01
- Acceptance criteria:
  - finance-authorized staff can record expense entries
  - expenses reduce net finance totals in reports
  - expenses can be grouped by category, fund, or date
  - unauthorized staff are blocked
  - tests cover validation, authorization, and summary behavior
- Deliverables:
  - expense create and review workflow
  - expense category support
  - finance summary updates
- Required verification:
  - finance feature tests
  - summary aggregate tests
  - `npm run build`

### E10-S04: Build Finance Dashboard Summaries

- Status: Done
- Objective: Show finance-authorized admins practical summaries of income, expenses, and net movement.
- Problem this solves: raw finance records are not enough for admin oversight.
- In scope:
  - total income
  - total expenses
  - net movement for selected date windows
  - giving totals including online donations and Sunday offering batches
  - expense totals by category or fund
  - dashboard finance card updates
- Out of scope:
  - formal accounting statements
  - downloadable reports
  - budget variance reporting
  - bank reconciliation
- Dependencies:
  - E10-S02
  - E10-S03
- Acceptance criteria:
  - finance summaries match stored transaction data
  - dashboard finance values remain restricted to finance-authorized staff
  - selected date windows affect income, expense, and net totals correctly
  - empty states are useful when no finance records exist
  - tests cover aggregate accuracy and role restrictions
- Deliverables:
  - finance summary action
  - finance dashboard props and types
  - dashboard and finance page summary widgets
- Required verification:
  - finance aggregate tests
  - dashboard feature tests
  - `npm run build`

---

## Epic 11: Self-Hosted Media And Profile Photos

**Goal:** make real profile photo uploads reliable for a Proxmox self-host using Laravel-managed local storage.

**Entry condition:** member profile photo uploads exist, account profile photos are stored as profile metadata, and the app is being prepared for self-hosted deployment.
**Exit condition:** account and member profile photos use one documented public-disk media pattern with deployment and backup expectations recorded.

### E11-S01: Support Real Profile Photo Uploads

- Status: Done
- Objective: Support real uploaded account avatars while preserving the existing member profile photo upload flow.
- Problem this solves: self-hosted staff need uploaded people photos to persist across deployments, render consistently, and be covered by backups on the Proxmox VM.
- In scope:
  - account avatar uploads from profile settings
  - existing member profile photo upload behavior
  - Laravel `public` disk storage under `profile-photos`
  - Proxmox VM local-disk persistence and backup expectations for uploaded photos
  - deployment notes for `php artisan storage:link`, `APP_URL`, and upload size limits
- Out of scope:
  - NAS-mounted media storage
  - S3-compatible object storage or MinIO
  - image cropping, resizing, or optimization pipelines
  - attachment uploads outside profile photos
- Dependencies:
  - E03-S02
  - existing settings profile flow
- Acceptance criteria:
  - users can upload real account avatars
  - members continue to support real profile photos
  - uploaded files are stored on the `public` disk and rendered through `/storage/...`
  - old local account photos are deleted when replaced
  - tests cover valid uploads, invalid files, oversized files, and storage assertions
- Deliverables:
  - account profile photo upload support
  - shared profile photo storage/display convention
  - self-hosted local media deployment notes
- Required verification:
  - `php artisan test --compact tests/Feature/Settings/ProfileUpdateTest.php`
  - `php artisan test --compact tests/Feature/Members/MemberManagementTest.php`
  - `vendor/bin/pint --dirty --format agent` after PHP changes
