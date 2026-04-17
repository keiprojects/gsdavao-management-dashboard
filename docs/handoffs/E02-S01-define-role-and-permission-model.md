# Handoff

## Metadata

- Item: `E02-S01 Define Role And Permission Model`
- Status: `Done`
- Date: April 15, 2026
- Owner: Codex

## Objective

Create the first-pass RBAC foundation for staff access so admin modules can be protected by seeded roles, permissions, and server-side authorization rules before staff-management UI work begins.

## Scope Completed

- Added a database-backed RBAC schema for roles, permissions, and their user assignments.
- Added seeded baseline roles and permissions plus default seeded `Super Admin` assignment for the local test user.
- Added gate-based module protection and access blueprint pages that document the seeded model.
- Kept staff-user editing, role assignment UI, and role-aware sidebar visibility out of scope for this story.

## What Changed

- Added `RoleName` and `PermissionName` enums as the source of truth for the initial role matrix and module capability names.
- Added `roles`, `permissions`, `permission_role`, and `role_user` migrations plus factories and seeders for the RBAC baseline.
- Extended `App\Models\User` with role assignment and permission lookup helpers.
- Registered gates for each permission in `AppServiceProvider` and protected admin module routes with permission checks.
- Replaced the access placeholder pages with read-only access blueprint pages that surface the role matrix, permission groups, and seed strategy.
- Updated the dashboard capability contract so module availability reflects the authenticated user’s assigned permissions.
- Updated `docs/architecture.md` and `docs/epics-and-stories.md` to reflect the implemented RBAC baseline.

## Acceptance Criteria Mapping

- `core roles are modeled and documented` -> **Implemented** (`proof: app/RoleName.php, app/PermissionName.php, docs/architecture.md, resources/js/pages/admin/access/roles/index.tsx`)
- `permission checks can be attached to admin modules` -> **Implemented** (`proof: app/Providers/AppServiceProvider.php, routes/admin.php, app/Http/Controllers/Admin/DashboardController.php`)
- `tests cover role-sensitive access decisions` -> **Implemented** (`proof: tests/Feature/Access/RolePermissionAccessTest.php, tests/Feature/Access/AccessRolePageTest.php, tests/Feature/DashboardTest.php`)

## Files Or Areas Changed

- `app/RoleName.php`
- `app/PermissionName.php`
- `app/Actions/Access/BuildAccessBlueprintData.php`
- `app/Models/User.php`
- `app/Models/Role.php`
- `app/Models/Permission.php`
- `app/Providers/AppServiceProvider.php`
- `app/Http/Controllers/Admin/DashboardController.php`
- `app/Http/Controllers/Admin/Access/StaffUserController.php`
- `app/Http/Controllers/Admin/Access/RoleController.php`
- `routes/admin.php`
- `database/migrations/2026_04_15_133333_create_roles_table.php`
- `database/migrations/2026_04_15_133334_create_permissions_table.php`
- `database/migrations/2026_04_15_133335_create_permission_role_table.php`
- `database/migrations/2026_04_15_133336_create_role_user_table.php`
- `database/factories/RoleFactory.php`
- `database/factories/PermissionFactory.php`
- `database/seeders/AccessControlSeeder.php`
- `database/seeders/DatabaseSeeder.php`
- `resources/js/types/access.ts`
- `resources/js/pages/admin/access/users/index.tsx`
- `resources/js/pages/admin/access/roles/index.tsx`
- `tests/Feature/Access/RolePermissionAccessTest.php`
- `tests/Feature/Access/AccessRolePageTest.php`
- `tests/Feature/Admin/AdminRouteConventionTest.php`
- `tests/Feature/DashboardTest.php`
- `docs/architecture.md`
- `docs/epics-and-stories.md`

## Data And Migration Impact

- Added new RBAC schema through:
  - `database/migrations/2026_04_15_133333_create_roles_table.php`
  - `database/migrations/2026_04_15_133334_create_permissions_table.php`
  - `database/migrations/2026_04_15_133335_create_permission_role_table.php`
  - `database/migrations/2026_04_15_133336_create_role_user_table.php`
- Added `AccessControlSeeder` and updated `DatabaseSeeder` to install baseline roles, permissions, and a seeded `Super Admin` user assignment.
- Local application data was not seeded automatically during implementation; the code path is ready and requires `php artisan migrate --seed` in the target environment.

## Verification

- `php artisan test --compact tests/Feature/Access/RolePermissionAccessTest.php tests/Feature/Access/AccessRolePageTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/DashboardTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run build` -> passed
- `npm run types:check` -> passed

## API Or UI Behavior Notes

- `/admin/members`, `/admin/households`, `/admin/attendance`, `/admin/events`, `/admin/donations`, `/admin/access/users`, and `/admin/access/roles` now require the mapped permission gate before the Inertia page is rendered.
- `/dashboard` remains accessible to authenticated verified users, but its `can` prop now reflects the assigned role permissions rather than permissive placeholders.
- The access pages are intentionally read-only in this story and serve as a blueprint for `E02-S02`.

## Known Issues Or Follow-Ups

- The sidebar is not role-aware yet; `E02-S03` still needs to hide unauthorized modules in navigation while keeping backend enforcement in place.
- Staff-user listing and role assignment workflows are not implemented yet; role changes still require direct data seeding or database updates until `E02-S02`.
- Policy classes for future write operations are not introduced in this story; current protection is gate- and route-based.

## Next Recommended Item

- `E02-S02 Build Staff User Management Basics`
- Run `php artisan migrate --seed` in the target environment before validating the new access pages with a seeded `Super Admin` login.
