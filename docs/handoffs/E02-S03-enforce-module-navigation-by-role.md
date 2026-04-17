# Handoff

## Metadata

- Item: `E02-S03 Enforce Module Navigation By Role`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Hide or expose admin navigation by role while keeping backend route enforcement intact and making the same capability contract available to admin pages.

## Scope Completed

- Added a shared admin capability contract to Inertia props for module visibility and access-management actions.
- Updated the admin sidebar to hide modules the current user cannot access.
- Reused the shared capability contract on dashboard and access pages so role-aware UI reads from the same source as the shell.

## What Changed

- Added `App\Actions\Access\BuildAdminCapabilities` as the single backend source for shared admin capability flags.
- Updated `HandleInertiaRequests` to share `admin.can` with every Inertia page.
- Filtered sidebar groups in `resources/js/components/app-sidebar.tsx` using the shared capability contract.
- Updated dashboard and staff-user pages to consume shared capabilities instead of page-specific `can` props.
- Tightened dashboard module entry actions so restricted roles no longer see open-module links for unavailable modules.
- Updated roadmap and architecture docs to record the new shared capability and role-aware navigation behavior.

## Acceptance Criteria Mapping

- `navigation only shows modules available to the current user` -> **Implemented** (`proof: resources/js/components/app-sidebar.tsx, resources/js/hooks/use-admin-capabilities.ts`)
- `unauthorized route access is still blocked server-side` -> **Implemented** (`proof: routes/admin.php, tests/Feature/Access/RolePermissionAccessTest.php`)
- `shared capability data is available to admin pages` -> **Implemented** (`proof: app/Http/Middleware/HandleInertiaRequests.php, app/Actions/Access/BuildAdminCapabilities.php, tests/Feature/DashboardTest.php, tests/Feature/Access/StaffUserManagementTest.php`)

## Files Or Areas Changed

- `app/Actions/Access/BuildAdminCapabilities.php`
- `app/Actions/Access/BuildStaffUserManagementData.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `app/Http/Controllers/Admin/DashboardController.php`
- `app/Http/Controllers/Admin/Access/StaffUserController.php`
- `resources/js/components/app-sidebar.tsx`
- `resources/js/hooks/use-admin-capabilities.ts`
- `resources/js/pages/admin/dashboard/index.tsx`
- `resources/js/pages/admin/access/users/index.tsx`
- `resources/js/pages/admin/access/users/edit.tsx`
- `resources/js/types/admin.ts`
- `resources/js/types/access.ts`
- `resources/js/types/dashboard.ts`
- `resources/js/types/global.d.ts`
- `resources/js/types/index.ts`
- `tests/Feature/DashboardTest.php`
- `tests/Feature/Access/StaffUserManagementTest.php`
- `docs/architecture.md`
- `docs/epics-and-stories.md`

## Data And Migration Impact

None.

## Verification

- `php artisan test --compact tests/Feature/DashboardTest.php tests/Feature/Access/StaffUserManagementTest.php tests/Feature/Access/RolePermissionAccessTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Shared admin capabilities are now exposed under `admin.can` for all Inertia pages.
- The sidebar now hides unavailable modules instead of showing links that would only fail server-side.
- Dashboard summary cards still show the placeholder metric contract, but restricted roles no longer get module entry links they cannot open.

## Known Issues Or Follow-Ups

- Route protection is still primarily gate-based; future module stories should add policy coverage as write workflows land.
- Shared capability flags currently focus on module visibility and access management. Additional module-specific UI permissions can extend the same contract later.

## Next Recommended Item

- `E03-S01 Create Member Domain Model`
- The access shell is now role-aware, so the next vertical slice can start the member domain without revisiting navigation or shared capability wiring.
