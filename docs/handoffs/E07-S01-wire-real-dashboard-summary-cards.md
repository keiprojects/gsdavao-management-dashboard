# Handoff

## Metadata

- Item: `E07-S01 Wire Real Dashboard Summary Cards`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Populate the dashboard summary cards with live operational values from members, households, attendance, events, donations, and access roles.

## Scope Completed

- Replaced controller-local summary logic with `App\Actions\Dashboard\BuildDashboardReport`.
- Kept the existing `metrics` prop as a flat summary-card contract.
- Made donation totals role-aware by returning `Restricted` unless the authenticated user can view donations.
- Advanced filtering UI was completed in `E07-S03`.

## What Changed

- Dashboard metrics now come from live aggregate queries in `app/Actions/Dashboard/BuildDashboardReport.php`.
- `DashboardController` now delegates report assembly to the action and returns the report props directly.
- The React dashboard page renders the refreshed card contract and preserves role-aware module links.
- `DashboardTest` covers live values, authenticated access, role-aware capability props, and restricted donation visibility.

## Acceptance Criteria Mapping

- `dashboard shows real summary values` -> **Implemented** (`proof: app/Actions/Dashboard/BuildDashboardReport.php, tests/Feature/DashboardTest.php`)
- `metrics are role-aware where needed` -> **Implemented** (`proof: tests/Feature/DashboardTest.php donation restricted and finance-authorized assertions`)
- `tests cover rendering and access` -> **Implemented** (`proof: php artisan test --compact tests/Feature/DashboardTest.php`)

## Files Or Areas Changed

- `app/Actions/Dashboard/BuildDashboardReport.php`
- `app/Http/Controllers/Admin/DashboardController.php`
- `resources/js/pages/admin/dashboard/index.tsx`
- `resources/js/types/dashboard.ts`
- `tests/Feature/DashboardTest.php`
- `docs/epics-and-stories.md`
- `docs/architecture.md`

## Data And Migration Impact

- None. No schema, factory, or seeder changes were required.

## Verification

- `php artisan test --compact tests/Feature/DashboardTest.php` -> passed
- `npm run types:check` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- The dashboard route remains `GET /dashboard`.
- `metrics.4.value` is `Restricted` for users without `donations.view`.
- Authorized finance or admin users receive formatted PHP giving totals.

## Known Issues Or Follow-Ups

- None.

## Next Recommended Item

- `E07-S02 Add Trend And Upcoming Widgets`
