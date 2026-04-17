# Handoff

## Metadata

- Item: `E03-S02 Add Member Create And Edit Flows`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Allow authorized staff to create and update member records with consistent validation, route wiring, and server-side authorization.

## Scope Completed

- Added dedicated member create and edit pages backed by form requests and policies.
- Wired member write actions through Wayfinder-generated controller forms.
- Kept household management itself in the household stories while allowing member-to-household assignment from the member form.

## What Changed

- Added `members.create`, `members.store`, `members.edit`, and `members.update` routes and controller methods.
- Added reusable member form UI, validation errors, and status-based redirects back to member detail pages.
- Extended shared `admin.can` capabilities with `manageMembers` so page actions and buttons stay aligned with backend enforcement.

## Acceptance Criteria Mapping

- `authorized staff can create and edit members` -> **Implemented** (`proof: routes/admin.php, app/Http/Controllers/Admin/MemberController.php, resources/js/pages/admin/members/create.tsx, resources/js/pages/admin/members/edit.tsx, tests/Feature/Members/MemberManagementTest.php`)
- `validation failures render correctly` -> **Implemented** (`proof: app/Http/Requests/Members/StoreMemberRequest.php, app/Http/Requests/Members/UpdateMemberRequest.php, resources/js/components/admin/members/member-form.tsx, tests/Feature/Members/MemberManagementTest.php`)
- `route and page contracts remain stable` -> **Implemented** (`proof: resources/js/routes/members/index.ts, resources/js/actions/App/Http/Controllers/Admin/MemberController.ts, resources/js/types/members.ts`)

## Files Or Areas Changed

- `app/Actions/Access/BuildAdminCapabilities.php`
- `app/Http/Controllers/Admin/MemberController.php`
- `app/Http/Requests/Members/StoreMemberRequest.php`
- `app/Http/Requests/Members/UpdateMemberRequest.php`
- `resources/js/components/admin/members/member-form.tsx`
- `resources/js/pages/admin/members/create.tsx`
- `resources/js/pages/admin/members/edit.tsx`
- `resources/js/types/admin.ts`
- `resources/js/types/members.ts`
- `tests/Feature/Members/MemberManagementTest.php`

## Data And Migration Impact

- No new tables beyond the member-domain schema added in `E03-S01`.
- Member write flows now populate the `members` table directly through validated requests.

## Verification

- `php artisan route:list --path=admin --except-vendor` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan test --compact tests/Feature/Members/MemberManagementTest.php tests/Feature/Households/HouseholdManagementTest.php tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/Access/RolePermissionAccessTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run lint:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Successful create and update requests redirect to the member detail page with a flash status.
- Member forms expose household assignment as an optional select, but the actual household records remain managed under `/admin/households`.

## Known Issues Or Follow-Ups

- Member write access is currently limited to roles that already hold `members.manage`; no ministry-leader write expansion was introduced in this epic.

## Next Recommended Item

- `E03-S03 Create Household Domain Model`
- Household records are now the remaining missing domain anchor for the people module.
