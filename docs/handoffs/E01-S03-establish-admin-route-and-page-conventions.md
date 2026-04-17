# Handoff

## Metadata

- Item: `E01-S03 Establish Admin Route And Page Conventions`
- Status: `Done`
- Date: April 15, 2026
- Owner: Codex

## Objective

Introduce a predictable church-admin route structure and page placement convention so later modules can build on stable URLs, named routes, and Inertia page paths.

## Scope Completed

- Added an `/admin` route skeleton for members, households, attendance, events, donations, staff users, and roles.
- Mapped those entrypoints to predictable `resources/js/pages/admin/...` page locations.
- Regenerated Wayfinder output so frontend imports align with the new named routes.

## What Changed

- Added `routes/admin.php` and loaded it from `routes/web.php`.
- Reserved named routes that match the architecture document: `members.index`, `households.index`, `attendance.index`, `events.index`, `donations.index`, `staff-users.index`, and `roles.index`.
- Added corresponding admin page files under `resources/js/pages/admin/...`.
- Regenerated `resources/js/routes/*` and `resources/js/actions/*` through `php artisan wayfinder:generate --with-form --no-interaction`.
- Added route-focused feature coverage in `tests/Feature/Admin/AdminRouteConventionTest.php`.

## Acceptance Criteria Mapping

- `admin routes use consistent /admin/... URLs` -> **Implemented** (`proof: routes/admin.php, php artisan route:list`)
- `named-route conventions align with docs/architecture.md` -> **Implemented** (`proof: routes/admin.php, resources/js/routes/members/index.ts, resources/js/routes/staff-users/index.ts, resources/js/routes/roles/index.ts`)
- `Inertia pages are mapped to predictable admin folders` -> **Implemented** (`proof: resources/js/pages/admin/`)

## Files Or Areas Changed

- `routes/web.php`
- `routes/admin.php`
- `resources/js/pages/admin/`
- `resources/js/routes/`
- `resources/js/actions/`
- `tests/Feature/Admin/AdminRouteConventionTest.php`
- `docs/architecture.md`

## Data And Migration Impact

None.

## Verification

- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan route:list` -> passed
- `php artisan test --compact tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- `/dashboard` remains the top-level dashboard URL.
- Church-admin module entrypoints now live under `/admin/...`, while settings and auth routes remain outside that group.

## Known Issues Or Follow-Ups

- The new admin routes are currently placeholder GET entrypoints only.
- CRUD route expansion for each module remains deferred to later stories.

## Next Recommended Item

- `E01-S04 Introduce Shared Dashboard Metric Contracts`
- Keep the new route structure stable while defining the reusable dashboard prop contract on top of it.
