# Handoff

## Metadata

- Item: `E03 Members And Households`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Establish the people directory and household structure the rest of the dashboard depends on, with stable admin flows for storing, editing, and reviewing member and household records.

## Scope Completed

- Completed `E03-S01 Create Member Domain Model`
- Completed `E03-S02 Add Member Create And Edit Flows`
- Completed `E03-S03 Create Household Domain Model`
- Completed `E03-S04 Add Member Profile And Household Detail Screens`

## What Changed

- Added the first church-specific domain models and schema with `members` and `households`.
- Added policy-backed member and household authorization on top of the existing role-and-permission baseline.
- Replaced the member and household placeholders with real Inertia list, create, edit, and detail screens.
- Extended shared `admin.can` capabilities for people-module write actions and surfaced live member/household totals on the dashboard.
- Locked the member-to-household relationship as the core people-domain convention for later attendance, events, and giving stories.

## Epic Outcome Summary

- `Story E03-S01` -> **Completed**
- `Story E03-S02` -> **Completed**
- `Story E03-S03` -> **Completed**
- `Story E03-S04` -> **Completed**

## Files Or Areas Changed

- `app/MemberStatus.php`
- `app/Models/Member.php`
- `app/Models/Household.php`
- `app/Policies/MemberPolicy.php`
- `app/Policies/HouseholdPolicy.php`
- `app/Http/Controllers/Admin/MemberController.php`
- `app/Http/Controllers/Admin/HouseholdController.php`
- `app/Http/Requests/Members/*`
- `app/Http/Requests/Households/*`
- `database/migrations/2026_04_16_003448_create_households_table.php`
- `database/migrations/2026_04_16_003454_create_members_table.php`
- `database/factories/MemberFactory.php`
- `database/factories/HouseholdFactory.php`
- `database/seeders/MemberSeeder.php`
- `database/seeders/HouseholdSeeder.php`
- `resources/js/pages/admin/members/*`
- `resources/js/pages/admin/households/*`
- `resources/js/components/admin/members/member-form.tsx`
- `resources/js/components/admin/households/household-form.tsx`
- `resources/js/types/members.ts`
- `resources/js/types/households.ts`
- `tests/Feature/Members/MemberManagementTest.php`
- `tests/Feature/Households/HouseholdManagementTest.php`
- `docs/architecture.md`
- `docs/epics-and-stories.md`

## Data And Migration Impact

- Added `households` and `members` tables.
- Added a nullable `members.household_id` relationship.
- Added people-domain factories and seeders for local data generation.

## Verification

- `php artisan route:list --path=admin --except-vendor` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan test --compact tests/Feature/Members/MemberManagementTest.php tests/Feature/Households/HouseholdManagementTest.php tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/Access/RolePermissionAccessTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run lint:check` -> passed
- `npm run build` -> passed

## Architecture Or Process Updates

- `docs/architecture.md` now reflects that members and households are real admin modules instead of placeholders.
- Shared `admin.can` capabilities now include people-module write actions.
- The dashboard metric contract now includes live member and household totals while preserving the existing prop shape.

## Known Issues Or Follow-Ups

- People-directory pages do not yet include filters, pagination, or archive/delete workflows.
- Household membership is managed from member edit pages; there is no bulk household reassignment UI yet.

## Next Recommended Item

- `E04-S01 Create Attendance Session Model`
