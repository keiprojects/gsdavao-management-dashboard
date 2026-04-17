# Handoff

## Metadata

- Item: `E01-S02 Replace Starter Dashboard Shell`
- Status: `Done`
- Date: April 15, 2026
- Owner: Codex

## Objective

Replace the remaining starter-kit dashboard framing with a church-admin shell that exposes the target module navigation and branded placeholder entrypoints.

## Scope Completed

- Replaced the starter sidebar with grouped church-admin navigation for dashboard, members, households, attendance, events, donations, and access.
- Removed the starter-kit repository and documentation links from the admin shell.
- Reframed the dashboard and module placeholders so the application reads as a church admin product instead of a starter template.

## What Changed

- Updated the sidebar branding, iconography, and grouped navigation in `resources/js/components/app-sidebar.tsx`, `resources/js/components/app-logo.tsx`, and `resources/js/components/app-logo-icon.tsx`.
- Added reusable placeholder page composition under `resources/js/components/admin/module-placeholder-page.tsx`.
- Replaced the old starter dashboard page with `resources/js/pages/admin/dashboard/index.tsx` and added placeholder module pages under `resources/js/pages/admin/...`.
- Kept auth and settings layout routing intact in `resources/js/app.tsx` while updating the default application title fallback for the new product framing.

## Acceptance Criteria Mapping

- `admin navigation exists for dashboard, members, households, attendance, events, donations, and access` -> **Implemented** (`proof: resources/js/components/app-sidebar.tsx, resources/js/pages/admin/, php artisan test --compact tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php`)
- `starter-kit repository and documentation links are removed from the admin sidebar` -> **Implemented** (`proof: resources/js/components/app-sidebar.tsx`)
- `layout remains compatible with auth and settings areas` -> **Implemented** (`proof: resources/js/app.tsx, resources/js/layouts/app-layout.tsx, resources/js/layouts/settings/layout.tsx`)

## Files Or Areas Changed

- `resources/js/components/app-sidebar.tsx`
- `resources/js/components/app-logo.tsx`
- `resources/js/components/app-logo-icon.tsx`
- `resources/js/components/nav-main.tsx`
- `resources/js/components/admin/module-placeholder-page.tsx`
- `resources/js/pages/admin/`
- `resources/js/app.tsx`

## Data And Migration Impact

None.

## Verification

- `php artisan test --compact tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- The dashboard shell now assumes all church-admin modules live under the sidebar groups defined in `resources/js/components/app-sidebar.tsx`.
- The module pages are placeholders only; they intentionally stop at framing and navigation.

## Known Issues Or Follow-Ups

- Module pages are placeholders and do not contain domain workflows yet.
- Role-aware navigation is intentionally deferred to Epic 2.

## Next Recommended Item

- `E01-S03 Establish Admin Route And Page Conventions`
- Keep the admin shell stable while moving the remaining placeholder entrypoints under `/admin/...` with named-route consistency.
