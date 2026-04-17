# Handoff

## Metadata

- Item: `E03-S01 Create Member Domain Model`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Introduce the first real people-domain record so staff can store and review member profiles instead of working from placeholder module pages.

## Scope Completed

- Added the `members` schema, model, factory, seeder, policy, and validation layer.
- Replaced the member placeholder page with an authorized directory listing backed by live data.
- Kept household create/edit/detail behavior for later Epic 3 stories, while wiring the nullable relationship field needed by the domain model.

## What Changed

- Added `members` table fields for identity, contact, birth date, membership status, and optional `household_id`.
- Added `App\Models\Member`, `App\MemberStatus`, policy-backed authorization, and member factories/seeders.
- Replaced the `/admin/members` placeholder with a real Inertia index page and live dashboard member totals.

## Acceptance Criteria Mapping

- `members can be stored with core profile data` -> **Implemented** (`proof: database/migrations/2026_04_16_003454_create_members_table.php, app/Models/Member.php, tests/Feature/Members/MemberManagementTest.php`)
- `member listing is available to authorized users` -> **Implemented** (`proof: app/Http/Controllers/Admin/MemberController.php, resources/js/pages/admin/members/index.tsx, tests/Feature/Members/MemberManagementTest.php`)
- `tests cover create and list authorization and validation` -> **Implemented** (`proof: tests/Feature/Members/MemberManagementTest.php`)

## Files Or Areas Changed

- `app/MemberStatus.php`
- `app/Models/Member.php`
- `app/Policies/MemberPolicy.php`
- `app/Http/Controllers/Admin/MemberController.php`
- `app/Http/Requests/Members/StoreMemberRequest.php`
- `app/Http/Requests/Members/UpdateMemberRequest.php`
- `database/migrations/2026_04_16_003454_create_members_table.php`
- `database/factories/MemberFactory.php`
- `database/seeders/MemberSeeder.php`
- `resources/js/pages/admin/members/index.tsx`
- `resources/js/types/members.ts`
- `tests/Feature/Members/MemberManagementTest.php`

## Data And Migration Impact

- Added the `members` table.
- Added `MemberFactory` and `MemberSeeder` for reusable people-directory data.

## Verification

- `php artisan route:list --path=admin --except-vendor` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan test --compact tests/Feature/Members/MemberManagementTest.php tests/Feature/Households/HouseholdManagementTest.php tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/Access/RolePermissionAccessTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run lint:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Member status is now stored as a constrained enum-backed string (`active`, `inactive`, `visitor`).
- The directory list is available to view-authorized roles, while create and edit routes require `members.manage`.

## Known Issues Or Follow-Ups

- Member listing currently ships without filters, search, or pagination.

## Next Recommended Item

- `E03-S02 Add Member Create And Edit Flows`
- The member schema and authorized listing are now stable enough for full write workflows.
