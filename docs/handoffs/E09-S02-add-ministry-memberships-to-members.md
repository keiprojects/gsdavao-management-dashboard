# Handoff

## Metadata

- Item: `E09-S02 Add Ministry Memberships To Members`
- Status: `Done`
- Date: April 17, 2026
- Owner: Codex

## Objective

Allow members to belong to many ministries with simple roster roles so scheduling can validate volunteers against ministry membership.

## Scope Completed

- Added `member_ministry` pivot schema.
- Added `MinistryMembershipRole` enum with `member` and `leader`.
- Added roster sync workflow on ministry detail pages.
- Added ministry memberships and assignment summaries to member profiles.

## What Changed

- `Member` and `Ministry` now expose many-to-many relationships.
- Ministry detail pages can sync full rosters with role and joined date metadata.
- Member detail pages show ministry memberships and volunteer assignments.

## Acceptance Criteria Mapping

- Authorized staff can assign and remove ministry members -> **Implemented** (`ministries.members.update`)
- A member can belong to many ministries -> **Implemented** (`member_ministry` pivot and model relationships)
- A ministry can have many members -> **Implemented** (`Ministry::members()`)
- Duplicate member-ministry assignments are prevented -> **Implemented** (`unique(['member_id', 'ministry_id'])`)
- Tests cover relationship integrity and permissions -> **Implemented** (`MinistryManagementTest`)

## Files Or Areas Changed

- `app/MinistryMembershipRole.php`
- `app/Models/Member.php`
- `app/Models/Ministry.php`
- `app/Http/Controllers/Admin/MinistryMemberController.php`
- `app/Http/Requests/Ministries/UpdateMinistryMembersRequest.php`
- `database/migrations/*create_member_ministry_table.php`
- `resources/js/pages/admin/ministries/show.tsx`
- `resources/js/pages/admin/members/show.tsx`

## Data And Migration Impact

- Adds `member_ministry` with unique member/ministry pairing, role, joined date, and timestamps.

## Verification

- `php artisan test --compact tests/Feature/Ministries/MinistryManagementTest.php tests/Feature/Events/EventManagementTest.php tests/Feature/Members/MemberManagementTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `php artisan test --compact` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Roster updates use full sync semantics: submitted members become the complete ministry roster.
- Member profile ministry display is read-only; roster editing happens from the ministry detail page.

## Known Issues Or Follow-Ups

- None.

## Next Recommended Item

- `E09-S03 Convert Events To Ministry Relationship`
