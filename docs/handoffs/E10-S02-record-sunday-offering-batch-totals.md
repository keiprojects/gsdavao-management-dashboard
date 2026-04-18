# Handoff

## Metadata

- Item: `E10-S02 Record Sunday Offering Batch Totals`
- Status: `Done`
- Date: April 18, 2026
- Owner: Codex

## Objective

Let finance staff record anonymous Sunday basket collection totals by service date and fund without requiring donor identity.

## Scope Completed

- Added offering batch schema, model, factory, policy, create route, controller workflow, and Inertia form.
- Offering batch creation creates a linked income finance transaction.
- Updated giving summaries to include anonymous offering batch totals alongside donation income.

## What Changed

- Added `offering_batches` with service date, optional event/session link, amount, fund, counted-by, recorded-by, reference, notes, and linked finance transaction.
- Added `/admin/finance/offering-batches/create` and `finance.offering-batches.store`.
- Donation/giving summary counts now include `offeringBatches` and combined total giving.

## Acceptance Criteria Mapping

- Finance staff can record anonymous batch totals for a service date -> **Implemented** (`OfferingBatchController`, tests)
- Batch totals create or appear as income in the finance ledger -> **Implemented** (linked `finance_transaction_id`, tests)
- Batch entries do not require a member or donor name -> **Implemented** (`offering_batches` schema and form)
- Summaries include offline cash giving alongside online or member-linked donations -> **Implemented** (`BuildGivingSummary`, donation regression test)
- Tests cover anonymous batch creation, fund allocation, and permissions -> **Implemented** (`FinanceManagementTest`, `DonationManagementTest`)

## Files Or Areas Changed

- `app/Models/OfferingBatch.php`
- `app/Http/Controllers/Admin/OfferingBatchController.php`
- `app/Http/Requests/Finance/StoreOfferingBatchRequest.php`
- `database/migrations/*create_offering_batches_table.php`
- `resources/js/components/admin/finance/offering-batch-form.tsx`
- `resources/js/pages/admin/finance/offering-batches/create.tsx`
- `app/Actions/Donations/BuildGivingSummary.php`

## Data And Migration Impact

- Adds `offering_batches` with a unique linked `finance_transaction_id`.
- Offering batches preserve anonymous giving as batch-level records instead of donor/member records.

## Verification

- `php artisan test --compact tests/Feature/Finance/FinanceManagementTest.php` -> passed
- `php artisan test --compact tests/Feature/Donations/DonationManagementTest.php` -> passed
- `php artisan test --compact tests/Feature/Finance/FinanceManagementTest.php tests/Feature/Donations/DonationManagementTest.php tests/Feature/DashboardTest.php tests/Feature/Admin/AdminRouteConventionTest.php` -> passed
- `vendor/bin/pint --dirty --format agent` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed
- Laravel Boost `search-docs` -> not run (`search-docs` MCP tool was not exposed in this session)

## API Or UI Behavior Notes

- Offering batch payment method defaults to `cash`.
- Optional event and attendance-session links are available for service context.

## Known Issues Or Follow-Ups

- Envelope tracking and denomination counting remain out of scope.

## Next Recommended Item

- `E10-S03 Add Expense Recording And Review`
