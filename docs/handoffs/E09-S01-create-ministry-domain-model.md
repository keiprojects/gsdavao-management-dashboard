# Handoff

## Metadata

- Item: `E09-S01 Create Ministry Domain Model`
- Status: `Done`
- Date: April 17, 2026
- Owner: Codex

## Objective

Introduce first-class ministry records so staff can manage reusable ministry teams instead of relying on ad hoc event text.

## Scope Completed

- Added ministry schema, model, factory, seeder, policy, permissions, and admin routes.
- Added ministry list, create, detail, and edit Inertia pages.
- Added role-aware sidebar visibility and shared `admin.can` capability flags.

## What Changed

- Added `ministries.view` and `ministries.manage` permissions.
- Granted ministry permissions to Super Admin, Church Admin, Ministry Leader, and view-only ministry access to Viewer.
- Added `MinistryController` and ministry form/list/detail UI.
- Updated architecture and roadmap docs to mark the story complete.

## Acceptance Criteria Mapping

- Authorized staff can create, review, and update ministries -> **Implemented** (`tests/Feature/Ministries/MinistryManagementTest.php`)
- Unauthorized staff are blocked server-side -> **Implemented** (`tests/Feature/Ministries/MinistryManagementTest.php`)
- Ministry navigation follows existing role-aware admin patterns -> **Implemented** (`resources/js/components/app-sidebar.tsx`, `BuildAdminCapabilities`)
- Tests cover authorization, validation, and successful writes -> **Implemented** (`MinistryManagementTest`)

## Files Or Areas Changed

- `app/Models/Ministry.php`
- `app/Http/Controllers/Admin/MinistryController.php`
- `app/Http/Requests/Ministries`
- `app/Policies/MinistryPolicy.php`
- `database/migrations/*create_ministries_table.php`
- `resources/js/pages/admin/ministries`
- `resources/js/components/admin/ministries`
- `tests/Feature/Ministries/MinistryManagementTest.php`

## Data And Migration Impact

- Adds `ministries` with name, description, leader, contact email, and active status.
- Adds `MinistrySeeder` and calls it from `DatabaseSeeder`.
- Existing environments should reseed access control to add new ministry permissions.

## Verification

- `php artisan test --compact tests/Feature/Ministries/MinistryManagementTest.php tests/Feature/Events/EventManagementTest.php tests/Feature/Members/MemberManagementTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `php artisan test --compact` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed
- Laravel Boost `search-docs` -> not run (`search-docs` MCP tool was not exposed in this session)

## API Or UI Behavior Notes

- Ministry pages are under `/admin/ministries` using route names reserved in the architecture doc.
- Ministry create/edit uses Wayfinder controller form helpers.

## Known Issues Or Follow-Ups

- None.

## Next Recommended Item

- `E09-S02 Add Ministry Memberships To Members`
