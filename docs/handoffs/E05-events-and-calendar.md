# Handoff

## Metadata

- Item: `E05 Events And Calendar`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Manage church event records with ministry, schedule, and location details, then connect those events to attendance sessions where useful for staff review and dashboard visibility.

## Scope Completed

- Completed `E05-S01 Create Event Domain Model`
- Completed `E05-S02 Add Event Detail And Edit Flows`
- Completed `E05-S03 Connect Events To Attendance Sessions`
- Kept registrations and recurring-event rules out of scope.

## What Changed

- Added the event domain model, schema, factory, seeder, policy, controller, and validation requests.
- Replaced the events placeholder with real Inertia pages for event listing, creation, detail review, and editing.
- Added nullable `event_id` linkage on attendance sessions and exposed related event context on attendance forms and detail pages.
- Updated event detail pages to surface linked attendance session totals.
- Updated shared capabilities and dashboard metrics so events expose `manageEvents` and upcoming event counts.

## Epic Outcome Summary

- `Story E05-S01` -> **Completed**
- `Story E05-S02` -> **Completed**
- `Story E05-S03` -> **Completed**

## Files Or Areas Changed

- `app/Models/Event.php`
- `app/Models/AttendanceSession.php`
- `app/Policies/EventPolicy.php`
- `app/Http/Controllers/Admin/EventController.php`
- `app/Http/Controllers/Admin/AttendanceController.php`
- `app/Http/Controllers/Admin/DashboardController.php`
- `app/Http/Requests/Events/*`
- `app/Http/Requests/Attendance/StoreAttendanceSessionRequest.php`
- `app/Actions/Access/BuildAdminCapabilities.php`
- `app/Actions/Attendance/BuildAttendanceOverview.php`
- `database/migrations/2026_04_16_032128_create_events_table.php`
- `database/migrations/2026_04_16_032129_add_event_id_to_attendance_sessions_table.php`
- `database/factories/EventFactory.php`
- `database/seeders/EventSeeder.php`
- `routes/admin.php`
- `resources/js/pages/admin/events/*`
- `resources/js/components/admin/events/event-form.tsx`
- `resources/js/components/admin/attendance/attendance-session-form.tsx`
- `resources/js/types/events.ts`
- `resources/js/types/attendance.ts`
- `resources/js/types/admin.ts`
- `resources/js/actions/*`
- `resources/js/routes/*`
- `tests/Feature/Events/EventManagementTest.php`
- `tests/Feature/DashboardTest.php`
- `tests/Feature/Admin/AdminRouteConventionTest.php`
- `docs/architecture.md`
- `docs/epics-and-stories.md`

## Data And Migration Impact

- Added `events` table with name, ministry, start/end schedule, location, notes, and timestamps.
- Added nullable `attendance_sessions.event_id` foreign key with `nullOnDelete`.
- Added event factory and seeder for local data generation.
- Existing attendance sessions remain valid because the event link is nullable.

## Verification

- `php artisan route:list --except-vendor --no-interaction` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npx prettier --write resources/js/pages/admin/events resources/js/components/admin/events resources/js/pages/admin/attendance resources/js/components/admin/attendance resources/js/types` -> passed
- `php artisan test --compact tests/Feature/Events/EventManagementTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/DashboardTest.php tests/Feature/Attendance/AttendanceManagementTest.php` -> passed
- `npm run types:check` -> passed
- `npm run lint:check` -> passed
- `npm run build` -> passed

## Architecture Or Process Updates

- `docs/architecture.md` now reflects events as an implemented module rather than a placeholder.
- Shared `admin.can` capabilities now include `manageEvents`.
- Attendance sessions now use explicit nullable event linkage for cross-module context.

## Known Issues Or Follow-Ups

- Event deletion is not implemented.
- Recurring events and registrations remain out of scope.
- Attendance sessions still do not have an edit flow, so event linkage is selected when creating a session.
- Advanced dashboard filters and upcoming-event widgets remain Epic 7 scope.

## Next Recommended Item

- `E06-S01 Create Donation And Fund Models`
