# Handoff

## Metadata

- Item: `E09-S04 Assign Volunteers To Events`
- Status: `Done`
- Date: April 17, 2026
- Owner: Codex

## Objective

Schedule ministry members as volunteers for specific events with simple serving roles and assignment statuses.

## Scope Completed

- Added volunteer assignment schema, model, factory, policy, request validation, routes, and controller.
- Added event detail workflow for creating and updating volunteer assignments.
- Added assignment summaries to event, ministry, and member detail pages.
- Validated that assigned volunteers belong to the event ministry.

## What Changed

- Added `VolunteerAssignmentStatus` enum for `scheduled`, `completed`, and `cancelled`.
- Added `events.volunteer-assignments.store` and `events.volunteer-assignments.update`.
- Added duplicate protection for event/ministry/member assignment triples.

## Acceptance Criteria Mapping

- Authorized staff can assign a ministry member to an event -> **Implemented** (`EventVolunteerAssignmentController`, tests)
- Non-members of the selected ministry cannot be assigned -> **Implemented** (`StoreVolunteerAssignmentRequest::after`)
- Duplicate event-ministry-member assignments are prevented -> **Implemented** (unique index and request validation)
- Assignment status and serving role can be updated -> **Implemented** (`UpdateVolunteerAssignmentRequest`)
- Tests cover successful assignment, validation failures, duplicates, and authorization -> **Implemented** (`MinistryManagementTest`)

## Files Or Areas Changed

- `app/Models/VolunteerAssignment.php`
- `app/VolunteerAssignmentStatus.php`
- `app/Http/Controllers/Admin/EventVolunteerAssignmentController.php`
- `app/Http/Requests/Events/StoreVolunteerAssignmentRequest.php`
- `app/Http/Requests/Events/UpdateVolunteerAssignmentRequest.php`
- `app/Policies/VolunteerAssignmentPolicy.php`
- `database/migrations/*create_volunteer_assignments_table.php`
- `resources/js/pages/admin/events/show.tsx`
- `resources/js/pages/admin/ministries/show.tsx`
- `resources/js/pages/admin/members/show.tsx`

## Data And Migration Impact

- Adds `volunteer_assignments` with event, ministry, member, serving role, status, notes, and unique event/ministry/member constraint.

## Verification

- `php artisan test --compact tests/Feature/Ministries/MinistryManagementTest.php tests/Feature/Events/EventManagementTest.php tests/Feature/Members/MemberManagementTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `php artisan test --compact` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Volunteer assignment create options are limited to members already rostered in the event ministry.
- Assignment updates currently edit serving role and status.

## Known Issues Or Follow-Ups

- Availability, confirmations, rotations, non-member volunteers, and attendance-session assignment remain out of scope.

## Next Recommended Item

- Future enhancement: volunteer availability or confirmation workflow.
