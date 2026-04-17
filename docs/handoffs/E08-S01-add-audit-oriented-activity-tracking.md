# Handoff

## Metadata

- Item: `E08-S01 Add Audit-Oriented Activity Tracking`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Capture reviewable activity records for sensitive administrative changes now that the core operational modules are usable end to end.

## Scope Completed

- Added an audit log persistence model and migration.
- Added audit recording for staff role changes, member writes, household writes, attendance session and entry changes, event writes, and donation creation.
- Added an access-controlled audit log review page under the administration area.
- Full event sourcing and advanced audit filtering stayed out of scope.

## What Changed

- Added `audit_logs` with actor, action, auditable subject, summary, old values, new values, metadata, IP address, user agent, and timestamps.
- Added `RecordAuditLog` and `BuildAuditLogIndexData` actions.
- Added `AuditLogController` and route `GET /admin/access/audit-logs` named `audit-logs.index`.
- Added `audit-logs.view` permission and `admin.can.auditLogs` capability.
- Added the React audit log page and sidebar entry.

## Acceptance Criteria Mapping

- `sensitive admin actions leave reviewable audit records` -> **Implemented** (`proof: tests/Feature/Audit/AuditLogTest.php and /admin/access/audit-logs`)
- `tests cover audit generation for key actions` -> **Implemented** (`proof: tests/Feature/Audit/AuditLogTest.php`)

## Files Or Areas Changed

- `database/migrations/2026_04_16_134723_create_audit_logs_table.php`
- `app/Models/AuditLog.php`
- `database/factories/AuditLogFactory.php`
- `app/Actions/Audit/RecordAuditLog.php`
- `app/Actions/Audit/BuildAuditLogIndexData.php`
- `app/Http/Controllers/Admin/Access/AuditLogController.php`
- `app/PermissionName.php`
- `app/RoleName.php`
- `app/Actions/Access/BuildAdminCapabilities.php`
- `routes/admin.php`
- `resources/js/pages/admin/access/audit-logs/index.tsx`
- `resources/js/types/access.ts`
- `resources/js/types/admin.ts`
- `tests/Feature/Audit/AuditLogTest.php`

## Data And Migration Impact

- Adds `audit_logs`.
- Adds `audit-logs.view` to the seeded permission set.
- `Church Admin` receives audit log review permission through the role enum and seeder; `Super Admin` continues to receive all permissions.

## Verification

- `php artisan test --compact tests/Feature/Audit/AuditLogTest.php` -> passed
- `php artisan test --compact tests/Feature/Audit/AuditLogTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `php artisan wayfinder:generate --with-form --no-interaction` -> passed

## API Or UI Behavior Notes

- The audit page shows the latest 50 records.
- Audit records are written from server-side write workflows, not from client-side UI events.
- Audit review is intentionally under Access administration.

## Known Issues Or Follow-Ups

- Advanced audit filtering, exports, retention policy, and tamper-evident storage are not included in v1.

## Next Recommended Item

- `E08-S02 Improve Empty States, Errors, And Recovery Paths`

