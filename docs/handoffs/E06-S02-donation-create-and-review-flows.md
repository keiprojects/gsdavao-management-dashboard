# Handoff

## Metadata

- Item: `E06-S02 Add Donation Create And Review Flows`
- Status: `Done`
- Date: April 16, 2026
- Owner: Codex

## Objective

Let finance-authorized staff record donation records and review donation details from the admin dashboard while blocking roles that do not have donation access.

## Scope Completed

- Replaced the donations placeholder with controller-backed Inertia pages.
- Added donation list, create, store, and show routes under `/admin/donations`.
- Added a donation create form and read-only donation detail page.
- Enforced finance-specific view/manage permissions server-side and in page actions.

## What Changed

- `DonationController` now renders donation index, create, and show pages and stores new donations through `StoreDonationRequest`.
- Donation index links to create and detail pages with Wayfinder route helpers.
- Donation forms use generated controller form helpers and validate fund, member, amount, date, payment method, reference, and notes.
- Shared admin capabilities now include `manageDonations`.

## Acceptance Criteria Mapping

- `finance-authorized users can manage donation records` -> **Implemented** (`proof: tests/Feature/Donations/DonationManagementTest.php`)
- `other roles are blocked appropriately` -> **Implemented** (`proof: DonationManagementTest non finance route assertions`)
- `tests cover finance-specific authorization` -> **Implemented** (`proof: tests/Feature/Donations/DonationManagementTest.php`)

## Files Or Areas Changed

- `app/Http/Controllers/Admin/DonationController.php`
- `app/Http/Requests/Donations/StoreDonationRequest.php`
- `app/Actions/Access/BuildAdminCapabilities.php`
- `routes/admin.php`
- `resources/js/pages/admin/donations/index.tsx`
- `resources/js/pages/admin/donations/create.tsx`
- `resources/js/pages/admin/donations/show.tsx`
- `resources/js/components/admin/donations/donation-form.tsx`
- `resources/js/types/admin.ts`
- `resources/js/types/donations.ts`
- `resources/js/actions/*`
- `resources/js/routes/*`
- `tests/Feature/Donations/DonationManagementTest.php`
- `tests/Feature/Admin/AdminRouteConventionTest.php`

## Data And Migration Impact

- Uses the `funds` and `donations` tables introduced in `E06-S01`.
- New donations set `recorded_by_user_id` from the authenticated staff user.

## Verification

- `php artisan wayfinder:generate --with-form --no-interaction` -> passed
- `php artisan route:list --except-vendor --no-interaction` -> passed
- `php artisan test --compact tests/Feature/Donations/DonationManagementTest.php tests/Feature/Admin/AdminRouteConventionTest.php tests/Feature/DashboardTest.php` -> passed
- `npm run lint:check` -> passed
- `npm run types:check` -> passed after normalizing `tsconfig.json` `ignoreDeprecations` from `6.0` to `5.0`
- `npm run format:check` -> passed
- `npm run build` -> passed

## API Or UI Behavior Notes

- Route names now include `donations.create`, `donations.store`, and `donations.show`.
- Donation detail pages are review-only; edit and delete remain out of scope.

## Known Issues Or Follow-Ups

- No donation edit flow, deletion flow, receipt generation, or exports yet.
- Fund CRUD remains a future enhancement.

## Next Recommended Item

- `E06-S03 Build Giving Summary Aggregates`
