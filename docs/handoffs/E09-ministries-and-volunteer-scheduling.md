# Handoff

## Metadata

- Item: `E09 Ministries And Volunteer Scheduling`
- Status: `Done`
- Date: April 17, 2026
- Owner: Codex

## Objective

Add first-class ministry teams, ministry rosters, event ministry ownership, and event-level volunteer scheduling after the v1 hardening pass.

## Scope Completed

- `E09-S01 Create Ministry Domain Model`
- `E09-S02 Add Ministry Memberships To Members`
- `E09-S03 Convert Events To Ministry Relationship`
- `E09-S04 Assign Volunteers To Events`
- No Epic 9 stories were deferred.

## What Changed

- Added ministry, member-ministry, and volunteer assignment schemas and models.
- Added ministry permissions, policies, capability props, sidebar navigation, and admin pages.
- Updated event forms and contracts to support ministry relationships.
- Added volunteer assignment workflows and cross-page summaries.
- Updated roadmap and architecture documentation.

## Epic Outcome Summary

- `Story E09-S01` -> **Completed**
- `Story E09-S02` -> **Completed**
- `Story E09-S03` -> **Completed**
- `Story E09-S04` -> **Completed**

## Files Or Areas Changed

- `app/Models/Ministry.php`
- `app/Models/VolunteerAssignment.php`
- `app/Http/Controllers/Admin/Ministry*`
- `app/Http/Controllers/Admin/EventVolunteerAssignmentController.php`
- `database/migrations`
- `resources/js/pages/admin/ministries`
- `resources/js/pages/admin/events/show.tsx`
- `resources/js/pages/admin/members/show.tsx`
- `resources/js/types/ministries.ts`
- `routes/admin.php`
- `tests/Feature/Ministries/MinistryManagementTest.php`

## Data And Migration Impact

- Adds `ministries`, `member_ministry`, `events.ministry_id`, and `volunteer_assignments`.
- Backfills event ministry relationships from existing event text.
- Adds seeded ministry permissions and sample ministries.

## Verification

- `php artisan wayfinder:generate --with-form --no-interaction` -> passed after adding missing generated `resources/js/routes/debugbar/index.ts`
- `php artisan test --compact tests/Feature/Ministries/MinistryManagementTest.php tests/Feature/Events/EventManagementTest.php tests/Feature/Members/MemberManagementTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `php artisan test --compact` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed
- Laravel Boost `search-docs` -> not run (`search-docs` MCP tool was not exposed in this session)

## Architecture Or Process Updates

- `docs/architecture.md` now documents ministries and volunteer assignments as implemented.
- `docs/epics-and-stories.md` now marks all Epic 9 stories as `Done`.

## Known Issues Or Follow-Ups

- Advanced scheduling features remain future scope: availability, rotations, confirmations, non-member volunteers, and attendance-session assignment.
- Existing unrelated working-tree changes were present before and during this work and were left intact.

## Next Recommended Item

- Define the next post-v1 epic or split advanced volunteer scheduling into availability, confirmations, and rotation stories.
