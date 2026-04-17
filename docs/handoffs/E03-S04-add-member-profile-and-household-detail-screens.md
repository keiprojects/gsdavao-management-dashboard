# Handoff

## Metadata

- Item: `E03-S04 Add Member Profile And Household Detail Screens`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Deliver usable read views for the people domain so staff can review member profiles and household details without relying on list-only screens.

## Scope Completed

- Added member and household detail pages with summary cards, contact details, and relationship previews.
- Wired flash-status redirects from create and edit flows back to the detail screens.
- Kept attendance and donation history integration out of scope for later epics.

## What Changed

- Added `members.show` and `households.show` controller/page flows.
- Member profiles now surface status, contact details, linked household context, and record dates.
- Household detail pages now surface shared contact data plus linked member previews with deep links back to each member profile.

## Acceptance Criteria Mapping

- `member and household detail pages are available` -> **Implemented** (`proof: routes/admin.php, app/Http/Controllers/Admin/MemberController.php, app/Http/Controllers/Admin/HouseholdController.php, resources/js/pages/admin/members/show.tsx, resources/js/pages/admin/households/show.tsx`)
- `key operational data is visible and navigable` -> **Implemented** (`proof: resources/js/pages/admin/members/show.tsx, resources/js/pages/admin/households/show.tsx`)
- `tests confirm authorized access and rendering` -> **Implemented** (`proof: tests/Feature/Members/MemberManagementTest.php, tests/Feature/Households/HouseholdManagementTest.php, tests/Feature/Admin/AdminRouteConventionTest.php`)

## Files Or Areas Changed

- `app/Http/Controllers/Admin/MemberController.php`
- `app/Http/Controllers/Admin/HouseholdController.php`
- `resources/js/pages/admin/members/show.tsx`
- `resources/js/pages/admin/households/show.tsx`
- `resources/js/types/members.ts`
- `resources/js/types/households.ts`
- `tests/Feature/Members/MemberManagementTest.php`
- `tests/Feature/Households/HouseholdManagementTest.php`
- `tests/Feature/Admin/AdminRouteConventionTest.php`

## Data And Migration Impact

- No additional schema changes beyond the member and household tables.
- Detail screens read from the existing Epic 3 people-domain relationships.

## Verification

- `php artisan route:list --path=admin --except-vendor` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan test --compact tests/Feature/Members/MemberManagementTest.php tests/Feature/Households/HouseholdManagementTest.php tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/Access/RolePermissionAccessTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run lint:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Member and household detail pages are now the redirect targets after successful create and update actions.
- Household detail pages show related members, but do not yet include attendance or donation previews.

## Known Issues Or Follow-Ups

- Cross-module history panels for attendance, events, and giving remain future work.

## Next Recommended Item

- `E04-S01 Create Attendance Session Model`
- Epic 3 is complete, so the next dependency-aligned slice is the first attendance story.
