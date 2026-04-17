# Handoff

## Metadata

- Item: `E02-S02 Build Staff User Management Basics`
- Status: `Done`
- Date: April 15, 2026
- Owner: Codex

## Objective

Provide a simple staff-management workflow so authorized admins can review authenticated accounts, inspect their assigned roles, and update those assignments without operating directly against the database.

## Scope Completed

- Replaced the placeholder access overview with a real staff-user roster backed by database records.
- Added a simple edit workflow for assigning or removing seeded roles from authenticated accounts.
- Kept role-to-permission editing and role-aware sidebar visibility out of scope for this story.

## What Changed

- Reworked `App\Http\Controllers\Admin\Access\StaffUserController` into `index`, `edit`, and `update` actions.
- Added `BuildStaffUserManagementData` and `SyncStaffUserRoles` to keep the controller thin and isolate the list/edit data shaping plus role syncing.
- Added `UpdateStaffUserRolesRequest` for server-side authorization and role ID validation.
- Added new access routes for `staff-users.edit` and `staff-users.update`.
- Replaced the read-only `admin/access/users` page with a real staff roster page and added `admin/access/users/edit` for role assignment.
- Expanded access TypeScript types and updated the roles reference page copy to point editors back to the staff-user workflow.
- Updated roadmap and architecture docs to reflect that staff role assignment is now operable in the UI.

## Acceptance Criteria Mapping

- `authorized admins can manage staff roles` -> **Implemented** (`proof: app/Http/Controllers/Admin/Access/StaffUserController.php, app/Http/Requests/Access/UpdateStaffUserRolesRequest.php, resources/js/pages/admin/access/users/edit.tsx, tests/Feature/Access/StaffUserManagementTest.php`)
- `unauthorized users are blocked server-side` -> **Implemented** (`proof: routes/admin.php, tests/Feature/Access/StaffUserManagementTest.php`)
- `UI reflects available capabilities clearly` -> **Implemented** (`proof: resources/js/pages/admin/access/users/index.tsx, resources/js/types/access.ts, tests/Feature/Access/StaffUserManagementTest.php`)

## Files Or Areas Changed

- `app/Actions/Access/BuildAccessBlueprintData.php`
- `app/Actions/Access/BuildStaffUserManagementData.php`
- `app/Actions/Access/SyncStaffUserRoles.php`
- `app/Http/Controllers/Admin/Access/StaffUserController.php`
- `app/Http/Requests/Access/UpdateStaffUserRolesRequest.php`
- `routes/admin.php`
- `resources/js/pages/admin/access/users/index.tsx`
- `resources/js/pages/admin/access/users/edit.tsx`
- `resources/js/pages/admin/access/roles/index.tsx`
- `resources/js/types/access.ts`
- `resources/js/actions/App/Http/Controllers/Admin/Access/StaffUserController.ts`
- `resources/js/routes/staff-users/index.ts`
- `tests/Feature/Access/StaffUserManagementTest.php`
- `tests/Feature/Admin/AdminRouteConventionTest.php`
- `docs/epics-and-stories.md`
- `docs/architecture.md`

## Data And Migration Impact

None.

## Verification

- `php artisan test --compact tests/Feature/Access/StaffUserManagementTest.php tests/Feature/Access/RolePermissionAccessTest.php tests/Feature/Access/AccessRolePageTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- `/admin/access/users` remains available to users with `access.view`, but edit and update routes now require `staff-users.manage`.
- Leaving every role unchecked is valid and removes protected admin-module access for that account on the next request.
- The staff-user pages surface capability state through `can.manageStaffUsers` and `can.manageRoles` so later stories can preserve read-only access flows without changing the prop shape.

## Known Issues Or Follow-Ups

- The sidebar is still not role-aware; `E02-S03` should now consume the existing access capabilities and hide unauthorized modules in navigation.
- Role-to-permission mapping remains read-only. Changing the role matrix itself is still deferred.
- The story does not add invite/onboarding flows or safeguards such as preventing removal of the last `Super Admin`.

## Next Recommended Item

- `E02-S03 Enforce Module Navigation By Role`
- Reuse the existing capability props and seeded permission checks instead of introducing a second navigation-authorization contract.
