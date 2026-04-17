# Handoff

## Metadata

- Item: `E07-S03 Add Filter And Date Range Support`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Let staff review dashboard metrics and widgets by a selected date window while preserving role restrictions.

## Scope Completed

- Added `DashboardFilterRequest` validation for `start_date` and `end_date`.
- Added dashboard `filters` props with `startDate`, `endDate`, and `rangeLabel`.
- Added dashboard date inputs that submit filtered Inertia GET visits.
- Filtered member and household created counts, attendance session totals, event counts, donation totals, attendance trends, and upcoming event windows.
- Saved report presets remained out of scope.

## What Changed

- `DashboardController` now uses `DashboardFilterRequest`.
- `BuildDashboardReport` applies date windows to date and datetime columns with reusable helper methods.
- `resources/js/pages/admin/dashboard/index.tsx` renders date inputs, Apply, and Reset controls.
- `DashboardTest` covers successful filtered aggregates and invalid date windows.

## Acceptance Criteria Mapping

- `dashboard metrics respond correctly to selected date ranges` -> **Implemented** (`proof: tests/Feature/DashboardTest.php filtered aggregate assertions`)
- `role restrictions continue to apply` -> **Implemented** (`proof: tests/Feature/DashboardTest.php donation restricted and finance-authorized assertions`)
- `tests cover filter behavior` -> **Implemented** (`proof: tests/Feature/DashboardTest.php`)

## Files Or Areas Changed

- `app/Http/Requests/Dashboard/DashboardFilterRequest.php`
- `app/Actions/Dashboard/BuildDashboardReport.php`
- `app/Http/Controllers/Admin/DashboardController.php`
- `resources/js/pages/admin/dashboard/index.tsx`
- `resources/js/types/dashboard.ts`
- `tests/Feature/DashboardTest.php`
- `docs/epics-and-stories.md`
- `docs/architecture.md`

## Data And Migration Impact

- None. Filtering uses existing `created_at`, `session_date`, `starts_at`, and `given_at` columns.

## Verification

- `php artisan test --compact tests/Feature/DashboardTest.php` -> passed
- `npm run types:check` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- `GET /dashboard?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD` returns filtered dashboard props.
- Invalid date windows redirect back with validation errors.
- Empty query parameters clear the filter and return `all available data`.

## Known Issues Or Follow-Ups

- None.

## Next Recommended Item

- `E08-S01 Add Audit-Oriented Activity Tracking`
