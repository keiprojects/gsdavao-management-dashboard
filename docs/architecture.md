# Church Admin Dashboard Architecture

**Version:** 2.2
**Last Updated:** April 18, 2026  
**Stack:** Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind 4 + Fortify + Wayfinder + Boost

---

## Table Of Contents

1. [Purpose](#purpose)
2. [Current Repo Baseline](#current-repo-baseline)
3. [Target Product Scope](#target-product-scope)
4. [Architecture Principles](#architecture-principles)
5. [System Design](#system-design)
6. [Application Boundaries](#application-boundaries)
7. [Backend Structure](#backend-structure)
8. [Frontend Structure](#frontend-structure)
9. [Module Blueprint](#module-blueprint)
10. [Routing And URL Strategy](#routing-and-url-strategy)
11. [Authorization Model](#authorization-model)
12. [Data Model Direction](#data-model-direction)
13. [Page Prop And UI Contract Standards](#page-prop-and-ui-contract-standards)
14. [Testing Strategy](#testing-strategy)
15. [Repo-Level Agent Guidance](#repo-level-agent-guidance)
16. [Local Agent Skills](#local-agent-skills)
17. [Laravel Boost Workflow](#laravel-boost-workflow)
18. [Implementation Sequence](#implementation-sequence)
19. [Non-Goals For V1](#non-goals-for-v1)
20. [Document Maintenance](#document-maintenance)

---

## Purpose

This document defines the intended architecture for the church admin dashboard being built in this repository. It exists to keep implementation decisions stable as the project moves from starter-kit state into a real operational system for one church.

The application is a **single-church admin dashboard**, not a multi-tenant SaaS platform. The architecture should be extensible enough for future campus-aware behavior, but v1 optimizes for a single organization with a clear admin workflow.

---

## Current Repo Baseline

The repository now includes the Phase 1 church-admin shell built on top of the Laravel React starter kit foundation.

### What Already Exists

- Laravel application bootstrapping
- Inertia React app shell
- Fortify-based authentication
- settings pages
- church-admin dashboard shell and grouped sidebar navigation
- admin module routes under `/admin`
- real member and household admin pages under `resources/js/pages/admin/...`
- shared dashboard report contract with live metrics, widgets, reminders, and filters
- role and permission tables with seeded baseline records
- gate-backed protection for admin module entry routes
- access module blueprint pages for staff roles and permission mapping
- staff user management screens and role assignment workflow
- role-aware admin sidebar visibility backed by shared capability props
- member and household domain models, migrations, factories, and policies
- member create, edit, list, and detail workflows
- household create, edit, list, and detail workflows with member associations
- attendance session and entry domain models, migrations, factories, seeders, and policy
- attendance session create, list, detail, entry recording, and summary workflows
- event domain model, migrations, factory, seeder, policy, and management pages
- event create, list, detail, edit, and attendance-link workflows
- live dashboard totals for members, households, attendance, and upcoming events
- donation and fund domain models, migrations, factories, seeders, policy, and management pages
- finance-authorized donation list, create, detail, fund summary, and date summary workflows
- role-aware dashboard giving metric for donation-authorized staff
- dashboard date range filters, attendance trend widget, upcoming event widget, and operational reminders
- audit log domain model, migration, factory, recorder action, and access-controlled review page
- audit records for staff role changes, member and household writes, attendance changes, event writes, and donation creation
- ministry domain model, migrations, factory, seeder, policy, admin pages, and role-aware navigation
- member-to-ministry roster memberships with leader/member roles
- event `ministry_id` relationship with backfill from legacy event ministry text
- event-level volunteer assignment model, policy, admin workflow, and member/ministry validation
- finance transaction, offering batch, and expense category domain models, migrations, factories, seeders, policies, and management pages
- finance ledger list, create, detail, Sunday offering batch, and expense recording workflows
- finance summary action with income, expense, net movement, giving, fund, category, and date-window aggregates
- role-aware finance sidebar visibility and dashboard finance metric restrictions
- account avatar uploads and member profile photos stored through the public disk media convention
- shared admin empty-state component used across major low-data module lists
- full feature test database refresh baseline with broad Pest regression coverage passing
- shared sidebar and layout components
- basic test scaffolding
- Laravel Boost installation and project guidelines

### What Does Not Exist Yet

- church-specific reporting contracts outside the people domain
- advanced volunteer availability, rotations, confirmations, and non-member volunteer records
- formal accounting exports, reconciliation, approvals, recurring expenses, and budget variance reporting

This matters because the architecture must support an **incremental migration** from starter-kit structure rather than assuming a greenfield app.

---

## Target Product Scope

V1 focuses on core church operations for staff and ministry leaders.

### Core V1 Modules

1. Access control
2. Dashboard
3. Members
4. Households
5. Attendance
6. Events
7. Donations
8. Auditability and operational hardening

### Post-V1 Planned Modules

The first post-v1 module set is now implemented:

1. Ministries
2. Volunteer scheduling

The next post-v1 module set is now implemented:

1. Finance ledger
2. Sunday offering batch tracking
3. Expense recording
4. Finance dashboard summaries

The next post-v1 feature update is now implemented:

1. Account avatar uploads
2. Member profile photo regression hardening
3. Local Proxmox media persistence and backup guidance

### Primary Users

- Super admins
- Church admins
- Finance staff
- Ministry leaders
- View-only staff

### Product Goal

Give staff one admin dashboard for managing people, services, events, giving, and operational visibility without introducing unnecessary multi-tenant or distributed-system complexity.

---

## Architecture Principles

### 1. Modular Monolith

Keep one Laravel application and one Inertia-delivered frontend. Separate features by domain module inside the same codebase rather than splitting into separate services.

### 2. Server-Driven UI

Use Laravel and Inertia to drive page data, authorization, and workflow transitions. Avoid building a disconnected client-side data layer for admin CRUD unless a real need appears.

### 3. Thin HTTP Layer

Controllers handle transport concerns. Validation belongs in form requests. Reusable or multi-step domain logic belongs in actions or focused service classes.

### 4. Stable Naming

Route names, page prop contracts, and module boundaries should be explicit and durable so stories can build on prior work without churn.

### 5. Role-Safe By Default

Navigation visibility is helpful, but all meaningful access control must be enforced server-side through policies and gates.

### 6. Story-Sized Delivery

The codebase should evolve through complete vertical slices defined in the roadmap. Avoid large parallel refactors without a matching story or epic update.

### 7. Boost-Assisted Decisions

Laravel Boost should be used to validate framework patterns, package usage, schema direction, and data assumptions before implementation decisions harden.

---

## System Design

### High-Level Shape

```text
Browser
  -> Laravel routes
    -> Controllers / Form Requests / Policies
      -> Actions / Domain logic
        -> Eloquent models / queries / aggregates
          -> Database
  -> Inertia response
    -> React page
      -> Shared admin layouts and UI components
```

### Why This Shape Fits

- Laravel already owns authentication, routing, validation, and policies well.
- Inertia avoids the duplication of a separate API app plus SPA for an admin dashboard.
- Wayfinder gives route consistency between backend and frontend.
- The current repo structure already supports this direction with minimal waste.

---

## Application Boundaries

### Laravel Owns

- routing
- authentication and session state
- validation
- authorization
- data persistence
- dashboard aggregates
- flash messages and redirects
- feature-testable workflow behavior

### React Owns

- page composition
- layout presentation
- local interaction state
- reusable admin UI composition
- tables, forms, filters, and widget rendering

### Shared Responsibility

- route naming consistency through Wayfinder
- page prop typing
- role-aware navigation and conditional rendering
- state conventions for filters, pagination, and empty states

---

## Backend Structure

Use the existing Laravel roots. Do not introduce a new top-level architectural directory unless the repo genuinely outgrows current conventions.

### Primary Directories

- `app/Http/Controllers/{Module}`
- `app/Http/Requests/{Module}`
- `app/Actions/{Module}`
- `app/Models`
- `app/Policies`
- `app/Providers`
- `database/migrations`
- `database/factories`
- `database/seeders`
- `routes/web.php` plus module-supporting route files when needed
- `tests/Feature/{Module}`
- `tests/Unit/{Module}`

### Controller Rules

- One controller should cover one coherent page or workflow area.
- Controllers should not contain validation logic inline.
- Controllers should not contain large aggregation logic inline.
- Prefer returning Inertia pages for admin screens and redirects for write operations.

### Request Rules

- Every write operation should use a form request.
- Requests should handle authorization when the rule is specific to that action.
- Validation rule names and field structures should match the eventual frontend form contract.

### Action Rules

Use actions when:

- the logic spans multiple models
- the logic will be reused by more than one controller
- the logic represents a business operation rather than simple CRUD
- aggregation, audit logging, or reporting queries would make a controller noisy

### Model Rules

- Keep models domain-oriented and explicit.
- Add relationships early when they stabilize the module.
- Avoid dumping reporting-specific helper logic into controllers if it belongs on query scopes or actions.

---

## Frontend Structure

The existing `resources/js` tree should remain the frontend root. The app should become more module-oriented within it.

### Primary Directories

- `resources/js/pages/admin/...`
- `resources/js/components/admin/...`
- `resources/js/layouts/...`
- `resources/js/types/...`
- `resources/js/hooks/...`
- `resources/js/routes/...`
- `resources/js/actions/...`

### Recommended Frontend Organization

```text
resources/js/
  pages/
    admin/
      dashboard/
      members/
      households/
      ministries/
      attendance/
      events/
      donations/
      finance/
      access/
  components/
    admin/
      dashboard/
      members/
      households/
      ministries/
      attendance/
      events/
      donations/
      finance/
      access/
  layouts/
    app/
    settings/
  types/
    dashboard.ts
    members.ts
    ministries.ts
    attendance.ts
    events.ts
    donations.ts
    finance.ts
    access.ts
```

### Frontend Rules

- Pages should compose data and sections, not bury business rules.
- Shared tables, filters, and summary cards should live in `components/admin/...` once reused.
- TypeScript page props should be named and exported, not inferred ad hoc per page.
- Empty states should be deliberate, not placeholder blank space.
- Navigation should use generated routes where available.

---

## Module Blueprint

This section defines the intended responsibility of each business module.

### Access

**Purpose:** manage staff access, role assignment, and protected areas of the dashboard.

**Includes:**

- staff users
- roles
- permission mapping
- audit log review
- capability exposure to frontend
- policy and gate registration

**Does not include:**

- public member self-service
- external identity provider complexity

### Dashboard

**Purpose:** provide daily operational visibility.

**Includes:**

- summary cards
- attendance trends
- giving summaries
- upcoming events
- alerts or pending-action widgets

**Depends on:**

- attendance aggregates
- donation aggregates
- event summaries
- member counts

### Members

**Purpose:** represent church people records.

**Includes:**

- core identity
- contact information
- membership state
- ministry affiliation markers
- profile and list screens

**Does not include initially:**

- full pastoral care workflow
- advanced communication preferences

### Ministries

**Purpose:** represent church ministry teams that members can belong to and serve through after v1 hardening is complete.

**Includes:**

- ministry records
- member ministry memberships
- simple ministry membership roles
- ministry roster and detail views
- future event ownership through explicit ministry relationships

**Does not include initially:**

- non-member volunteers
- volunteer onboarding or screening
- availability and rotation automation

### Households

**Purpose:** represent family or grouped living-unit relationships.

**Includes:**

- household identity
- household-level contact or location details
- member associations
- household detail views

### Attendance

**Purpose:** record attendance for services and events.

**Includes:**

- attendance sessions
- attendance entries
- totals and summaries
- dashboard-ready reporting inputs

### Events

**Purpose:** manage scheduled church activities.

**Includes:**

- event record
- ministry ownership, initially stored as text and later converted to a `ministry_id` relationship in Epic 9
- schedule and location
- event detail and edit flows
- optional link to attendance sessions

### Volunteer Assignments

**Purpose:** schedule ministry members to serve at specific events after ministries exist.

**Includes:**

- event-level volunteer assignments
- ministry/member validation for assignments
- simple serving role text
- scheduled, completed, and cancelled assignment status
- assignment summaries on event, ministry, and member detail pages

**Does not include initially:**

- direct attendance-session assignments
- volunteer confirmation flows
- availability tracking
- automatic rotations or scheduling

### Donations

**Purpose:** record and summarize giving.

**Includes:**

- donations
- funds
- payment references
- finance-oriented access controls
- giving summaries for dashboard and finance review

**Implemented direction:** donations remain the detailed giving workflow for online giving, donor-name gifts, and member-linked gifts. Anonymous Sunday basket collections are handled by the Finance module as offering batch income instead of forcing every cash gift into an individual donor record.

### Finance

**Purpose:** track church money in and money out for finance-authorized staff.

**Includes:**

- finance ledger entries
- income and expense direction
- anonymous Sunday offering batch totals
- expense categories
- fund allocation
- payment references
- finance summaries for dashboard and review

**Implemented boundaries:**

- use batch totals for basket tithes and offerings when donor identity is not collected
- keep donation records available for online, named, and member-linked giving
- avoid full accounting-platform scope until ledger, offering batches, expenses, and summaries are stable

### Auditability And Hardening

**Purpose:** make sensitive administrative operations reviewable and safer.

**Includes:**

- audit-oriented logging
- empty states
- error paths
- production-readiness cleanup

---

## Routing And URL Strategy

### URL Strategy

Use `/admin/...` for church operations. Keep auth and personal settings separate from admin domain pages.

### URL Shape

- `/dashboard`
- `/admin/members`
- `/admin/households`
- `/admin/attendance`
- `/admin/events`
- `/admin/donations`
- `/admin/finance`
- `/admin/ministries`
- `/admin/access/users`
- `/admin/access/roles`

### Named Routes To Reserve

- `dashboard`
- `members.index`
- `members.create`
- `members.store`
- `members.show`
- `members.edit`
- `members.update`
- `households.index`
- `households.create`
- `households.store`
- `households.show`
- `households.edit`
- `households.update`
- `attendance.index`
- `attendance.create`
- `attendance.store`
- `attendance.show`
- `attendance.entries.update`
- `events.index`
- `events.create`
- `events.store`
- `events.show`
- `events.edit`
- `events.update`
- `events.volunteer-assignments.store`
- `events.volunteer-assignments.update`
- `donations.index`
- `donations.create`
- `donations.store`
- `donations.show`
- `finance.index`
- `finance.create`
- `finance.store`
- `finance.show`
- `finance.offering-batches.create`
- `finance.offering-batches.store`
- `finance.expenses.create`
- `finance.expenses.store`
- `ministries.index`
- `ministries.create`
- `ministries.store`
- `ministries.show`
- `ministries.edit`
- `ministries.update`
- `ministries.members.update`
- `roles.index`
- `roles.update`
- `staff-users.index`
- `staff-users.edit`
- `staff-users.update`

### Routing Rules

- Use named routes everywhere practical.
- Keep admin routes grouped by module.
- Use Wayfinder output as the frontend route source instead of hard-coded strings.
- Avoid mixing personal settings routes into admin route groups.

---

## Authorization Model

### Access Strategy

Use **role-based access control first**, with gates or explicit permissions beneath it.

### Initial Roles

- `Super Admin`
- `Church Admin`
- `Finance`
- `Ministry Leader`
- `Viewer`

### Authorization Rules

- Policies should back all meaningful write operations.
- Sensitive read operations should also be policy-protected where role scoping matters.
- Navigation visibility must reflect capabilities, but cannot replace policy enforcement.
- Shared capability props can be used to simplify conditional UI.
- The current Phase 2 baseline uses seeded roles and permissions plus gates for route-level module protection before full policy coverage is introduced.
- Shared `admin.can` Inertia props now expose module visibility plus people, attendance, event, ministry, donation, access-management write, and audit-log review capabilities to every admin page.
- Donations are protected by finance-oriented view/manage permissions and expose list, create, and review flows to authorized staff.
- Planned finance ledger, offering batch, and expense workflows should use finance-oriented permissions and leave audit records for sensitive write actions.
- Audit logs are protected by `audit-logs.view`, exposed through `admin.can.auditLogs`, and reachable under `/admin/access/audit-logs` for authorized church administrators.
- Ministries are protected by `ministries.view` and `ministries.manage`, exposed through `admin.can.ministries` and `admin.can.manageMinistries`.
- Volunteer assignment writes are protected by ministry management permissions until more granular assignment permissions are justified.
- Staff-user role assignment now runs through dedicated access pages, while role-to-permission mapping remains a documented reference until a later story introduces edit controls.

### Authorization Testing Requirement

Every module story that introduces protected behavior should add feature tests for:

- authorized access
- unauthorized access
- hidden or unavailable actions where relevant

---

## Data Model Direction

This is a planning-level model outline, not final schema.

### Core Entities

- `users`: authenticated staff accounts
- `roles`: staff role definitions
- `permissions`: granular module capabilities under RBAC
- `members`: people records
- `households`: grouped member units
- `attendance_sessions`: service or event occurrences
- `attendance_entries`: attendance records for sessions
- `events`: scheduled activities
- `ministries`: ministry teams or serving groups
- `member_ministry`: member-to-ministry membership records
- `volunteer_assignments`: event-level ministry volunteer assignments
- `funds`: donation categories or allocation buckets
- `donations`: giving records
- `finance_transactions`: ledger entries for income and expenses
- `offering_batches`: counted totals for anonymous Sunday basket giving
- `expense_categories`: grouping records for church expenses
- `audit_logs`: reviewable operational history

### Important Relationship Direction

- a `user` may correspond to staff access
- a `user` may belong to many `roles`
- a `role` may have many `permissions`
- a `member` does not have to be a `user`
- a `household` can have many `members`
- an `attendance_session` can have many `attendance_entries`
- an `event` may optionally relate to one or more attendance sessions
- a `member` can belong to many ministries
- a `ministry` can have many members
- an `event` belongs to a ministry through `ministry_id` for new writes while preserving legacy `ministry` text for compatibility and backfilled records
- a volunteer assignment connects one event, one ministry, and one member
- a `fund` can have many donations
- a `member` can have many donations when giving is linked to a member record
- a `user` can record many donations through `recorded_by_user_id`
- a finance transaction belongs to the user who recorded it and may belong to a fund or category
- an offering batch records anonymous service-date giving totals and should appear as ledger income
- expenses should reduce net finance movement without changing historical donation records
- a `user` can have many `audit_logs` as the actor for sensitive administrative actions
- an `audit_log` may morph to the changed model through nullable `auditable_type` and `auditable_id`

### Modeling Guidance

- Favor simple nullable fields over premature polymorphic abstractions.
- Prefer explicit foreign keys over inferred links.
- Keep v1 schema optimized for operational clarity rather than theoretical flexibility.

### Profile Media Storage Direction

Profile photos should use Laravel-managed local storage for the Proxmox self-host. Store account and member profile photos on the `public` disk under `storage/app/public/profile-photos`, save the relative disk path in `profile_photo`, and serve files through the public `/storage/...` symlink.

Deployment must run `php artisan storage:link`, set `APP_URL` to the public application URL, and persist `storage/app/public` across releases. The Proxmox VM backup plan must include `storage/app/public` so uploaded photos survive deploys, restores, and application rebuilds.

Application validation should keep profile photos at 2MB unless a later story changes the product limit. PHP and reverse-proxy upload limits should be configured above that limit, such as 8MB, so valid requests are rejected by Laravel validation instead of infrastructure.

---

## Page Prop And UI Contract Standards

Locking prop shape conventions early reduces churn between stories.

### Shared Prop Categories

- authenticated user summary
- capability flags
- breadcrumbs
- table filters
- pagination meta
- flash/status messages

### Profile Media Contracts

- `profile_photo` stores a relative disk path such as `profile-photos/example.jpg`, not a fully qualified URL.
- Frontend account and member avatars should render through a shared avatar/photo URL convention instead of scattering raw `/storage/...` path construction across components.
- Existing external URL values may remain readable for legacy factory or seed data, but new uploads should use the local `public` disk path.

### Dashboard Prop Categories

- `filters`
- `metrics`
- `attendanceTrend`
- `upcomingEvents`
- `reminders`
- `admin.can`

### Member Module Prop Categories

- `filters`
- `members`
- `member`
- `householdSummary`
- `can`

### Attendance Module Prop Categories

- `sessions`
- `session`
- `availableMembers`
- `counts`
- `trend`
- `typeBreakdown`
- `can`

### Donation Module Prop Categories

- `filters`
- `donations`
- `funds`
- `summary`
- `counts`
- `fundTotals`
- `dateSummaries`
- `can`

### Finance Module Prop Categories

- `filters`
- `transactions`
- `offeringBatches`
- `expenses`
- `counts`
- `incomeTotals`
- `expenseTotals`
- `netMovement`
- `fundTotals`
- `can`

### Audit Log Module Prop Categories

- `auditLogs`
- `counts`
- `admin.can`

### Ministry Module Prop Categories

- `filters`
- `ministries`
- `ministry`
- `members`
- `assignments`
- `counts`
- `can`

### Prop Rules

- Use named types under `resources/js/types`.
- Keep date and money formatting conventions consistent.
- Prefer flat, predictable prop objects over deeply nested ad hoc payloads unless the nesting reflects a real UI section.
- Shared admin capability flags should come from the `admin.can` Inertia prop so sidebar and page-level conditional UI stay aligned.

---

## Testing Strategy

### Primary Testing Style

Use Pest feature tests as the default verification path for new behavior.

Feature tests use `RefreshDatabase` through `tests/Pest.php` so the in-memory sqlite database is migrated consistently for auth, settings, and admin module tests.

### Feature Tests Should Cover

- page access
- policy enforcement
- form validation
- successful writes
- expected redirects or page responses
- role-aware behavior

### Unit Tests Should Cover

- non-trivial aggregation logic
- reusable action classes
- dashboard summary builders
- finance or attendance calculations

### Verification Menu

- `php artisan test --compact --filter=...`
- `npm run lint:check`
- `npm run format:check`
- `npm run build`
- `vendor/bin/pint --dirty --format agent`

### CI Alignment

The architecture assumes local work aims to satisfy the same categories already enforced by repo workflows:

- Pint
- frontend formatting
- frontend linting
- asset build
- Pest

---

## Repo-Level Agent Guidance

This repository includes a top-level [AGENTS.md](c:\Users\kgonz\Herd\gsdavao-management-dashboard\AGENTS.md) file that acts as repo-level implementation guidance.

### What It Currently Governs

- Laravel Boost usage expectations
- `search-docs` before code changes
- Laravel and Inertia conventions
- Wayfinder route usage
- Pint formatting expectations
- Pest-first testing expectations
- application structure constraints
- documentation-creation constraints

### Relationship To Architecture

- `docs/architecture.md` defines project structure, module boundaries, and long-lived design direction
- `AGENTS.md` defines implementation-time operating rules for this repository
- if `AGENTS.md` imposes a stricter workflow requirement, implementation should follow it
- if architectural direction changes in a way that should affect repo-level rules, `AGENTS.md` should be reviewed as part of that change

---

## Local Agent Skills

This repository includes a local [.agents](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents) directory with project-relevant implementation skills. These should be treated as part of the engineering guidance for this codebase.

### Available Skills

- `fortify-development`
- `inertia-react-development`
- `laravel-best-practices`
- `pest-testing`
- `tailwindcss-development`
- `wayfinder-development`

### Expected Usage

- use `fortify-development` when working on authentication, profile, verification, password, or 2FA flows
- use `inertia-react-development` when building or modifying Inertia React pages, forms, navigation, or deferred/prefetched behavior
- use `laravel-best-practices` when changing Laravel backend PHP structure, controllers, requests, actions, models, queries, or policies
- use `pest-testing` when writing, fixing, or refactoring tests
- use `tailwindcss-development` when changing Tailwind-based UI composition or utility classes
- use `wayfinder-development` when frontend code must call backend routes or controller actions

### Relationship To Architecture

- `AGENTS.md` is the repo-level implementation rules file
- `.agents` skills do not replace this architecture document
- `.agents` skills guide implementation technique
- `docs/architecture.md` defines project structure, boundaries, and sequencing
- Laravel Boost remains the main source for version-aware framework guidance when framework behavior needs verification

### Donations

The donations module now uses explicit `funds` and `donations` tables. A donation must have a fund, amount, giving date, and payment method. It may optionally link to a member, carry a donor name, store a payment reference, and record the staff user who entered it.

Donation write behavior is intentionally limited to creation for v1 Phase 6. Detail pages are read-only review screens; edit, deletion, receipt generation, exports, and payment gateway integration remain later-scope work.

### Finance Ledger And Offering Tracking

Epic 10 expands finance from donation-only records into ledger-oriented tracking for income, expenses, and Sunday offering batches. Anonymous basket tithes and offerings are recorded as counted batch totals by service date and fund, without requiring envelopes, donor names, or member links.

Existing donations remain the source for online, named, or member-linked giving. Finance summaries combine donation income, ledger income, offering batch income, and expenses to calculate total income, total expenses, total giving, and net movement for selected date windows.

---

## Laravel Boost Workflow

Boost is part of the implementation process, not a note on the side.

### Required Boost Use Cases

- search docs before adopting Laravel or Inertia patterns
- inspect schema before migrations or model changes
- inspect data assumptions before writing reporting logic
- keep project guidance aligned to actual church-admin purpose

### Practical Expectation

Before major decisions in a story, the implementer should be able to answer:

- what Laravel or Inertia convention applies
- whether the repo already supports that pattern
- whether the planned schema fits the intended module boundary

If those answers are uncertain, Boost should be used before coding continues.

---

## Implementation Sequence

This section mirrors the roadmap at a high level.

### Phase 1: Foundation

- documentation system
- church admin shell
- admin route conventions
- dashboard prop contracts

### Phase 2: Access

- RBAC structure
- staff user management basics
- role-aware navigation

### Phase 3: People

- member model
- member CRUD
- household model
- member and household detail pages

### Phase 4: Attendance

- attendance sessions
- attendance entries
- attendance summaries

### Phase 5: Events

- event model
- event detail and edit flows
- event-attendance linkage

### Phase 6: Donations

- donation and fund models
- donation create and review flows
- giving aggregates

### Phase 7: Dashboard

- real summary cards
- trend and upcoming widgets
- date range filters

### Phase 8: Hardening

- auditability with `audit_logs`, `RecordAuditLog`, and the `/admin/access/audit-logs` review page
- shared empty-state UI for major low-data admin module pages
- production-readiness pass with broad Pest, lint, type, and build verification

### Phase 9: Ministries And Volunteer Scheduling

- ministry records
- member ministry memberships
- event ministry relationship conversion
- event-level volunteer assignments

### Phase 10: Finance Ledger And Offering Tracking

- finance ledger foundation
- anonymous Sunday offering batch totals
- expense recording and review
- finance dashboard summaries

### Phase 11: Self-Hosted Media And Profile Photos

- account avatar uploads
- member profile photo regression coverage
- Proxmox local-disk media persistence and backup notes

---

## Non-Goals For V1

- multi-tenant SaaS support
- public member portal
- native mobile app clients from this repo
- advanced workflow automation
- formal accounting platform features beyond the planned finance ledger
- complex event recurrence engine
- external payment gateway integration
- non-member volunteer records
- volunteer availability, rotations, and automated scheduling

---

## Document Maintenance

Update this document when any of the following change:

- module boundaries
- route naming strategy
- admin URL strategy
- role model direction
- data model assumptions
- delivery sequencing that affects architectural dependencies

### Required Follow-Through

- If architecture changes, update `docs/epics-and-stories.md` if story sequencing is affected.
- If completed work changes an architectural decision, capture that in the story or epic handoff.
- If route or prop conventions change, update this file before or alongside the implementation.
