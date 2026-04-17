# Handoff

## Metadata

- Item: `E03-S03 Create Household Domain Model`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Add household records and member-to-household relationships so the people directory can operate at a grouped family or living-unit level.

## Scope Completed

- Added the `households` schema, model, factory, seeder, policy, and relationship wiring to members.
- Replaced the household placeholder page with an authorized listing and basic create/edit workflow.
- Kept advanced family workflows out of scope while delivering the stable relationship and core UI the roadmap called for.

## What Changed

- Added `households` table fields for name, shared contact details, and address data.
- Added `App\Models\Household` plus the reciprocal `Member::household()` / `Household::members()` relationship pair.
- Added household routes, controller actions, and Inertia pages for list/create/edit flows.

## Acceptance Criteria Mapping

- `households can group members` -> **Implemented** (`proof: database/migrations/2026_04_16_003448_create_households_table.php, database/migrations/2026_04_16_003454_create_members_table.php, app/Models/Household.php, app/Models/Member.php`)
- `household details show member associations` -> **Implemented** (`proof: app/Http/Controllers/Admin/HouseholdController.php, resources/js/pages/admin/households/show.tsx, tests/Feature/Households/HouseholdManagementTest.php`)
- `tests cover relationship integrity and authorization` -> **Implemented** (`proof: tests/Feature/Households/HouseholdManagementTest.php`)

## Files Or Areas Changed

- `app/Models/Household.php`
- `app/Models/Member.php`
- `app/Policies/HouseholdPolicy.php`
- `app/Http/Controllers/Admin/HouseholdController.php`
- `app/Http/Requests/Households/StoreHouseholdRequest.php`
- `app/Http/Requests/Households/UpdateHouseholdRequest.php`
- `database/migrations/2026_04_16_003448_create_households_table.php`
- `database/migrations/2026_04_16_003454_create_members_table.php`
- `database/factories/HouseholdFactory.php`
- `database/seeders/HouseholdSeeder.php`
- `resources/js/pages/admin/households/index.tsx`
- `resources/js/pages/admin/households/create.tsx`
- `resources/js/pages/admin/households/edit.tsx`
- `resources/js/types/households.ts`
- `tests/Feature/Households/HouseholdManagementTest.php`

## Data And Migration Impact

- Added the `households` table and the nullable `members.household_id` foreign key.
- Added `HouseholdFactory` and `HouseholdSeeder` for reusable grouped-people data.

## Verification

- `php artisan route:list --path=admin --except-vendor` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan test --compact tests/Feature/Members/MemberManagementTest.php tests/Feature/Households/HouseholdManagementTest.php tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/Access/RolePermissionAccessTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run lint:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Household membership is maintained from the member write flow and reflected back on household detail pages.
- Household create and edit routes require `households.manage`; list and detail remain available to `households.view` roles.

## Known Issues Or Follow-Ups

- Household membership reordering or bulk reassignment is not part of Epic 3.

## Next Recommended Item

- `E03-S04 Add Member Profile And Household Detail Screens`
- The household domain and relationship layer are now stable enough for final read-focused screens.
