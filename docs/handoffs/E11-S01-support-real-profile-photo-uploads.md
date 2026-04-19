# Handoff

## Metadata

- Item: `E11-S01 Support Real Profile Photo Uploads`
- Status: `Done`
- Date: April 18, 2026
- Owner: Codex

## Objective

Support real uploaded account avatars while preserving member profile photo uploads and documenting the local Proxmox storage pattern.

## Scope Completed

- Added account avatar uploads from profile settings.
- Kept member profile photo upload behavior intact while sharing the frontend photo URL convention.
- Stored new account and member uploads under the Laravel `public` disk `profile-photos` directory.
- Kept NAS, MinIO, cropping, resizing, and non-profile attachments out of scope.

## What Changed

- Account profile updates now validate `profile_photo` as an image up to 2MB.
- Account avatar uploads are stored on `Storage::disk('public')` and old local account photos are deleted when replaced.
- Shared Inertia auth props now include an `avatar` URL derived from `profile_photo`.
- Account and member avatar UI now use a shared frontend `profilePhotoUrl` helper.
- Roadmap and architecture docs now record the implemented self-hosted profile media direction.

## Acceptance Criteria Mapping

- Users can upload real account avatars -> **Implemented** (`ProfileController`, `ProfileUpdateTest`)
- Members continue to support real profile photos -> **Implemented** (`MemberManagementTest`)
- Uploaded files are stored on the `public` disk and rendered through `/storage/...` -> **Implemented** (`ProfileUpdateTest`, `HandleInertiaRequests`)
- Old local account photos are deleted when replaced -> **Implemented** (`ProfileUpdateTest`)
- Tests cover valid uploads, invalid files, oversized files, and storage assertions -> **Implemented** (`ProfileUpdateTest`)

## Files Or Areas Changed

- `app/Http/Controllers/Settings/ProfileController.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `resources/js/components/shadcn-studio/blocks/account-settings-01/content/personal-info.tsx`
- `resources/js/lib/profile-photo.ts`
- `tests/Feature/Settings/ProfileUpdateTest.php`
- `docs/architecture.md`
- `docs/epics-and-stories.md`

## Data And Migration Impact

- No database migration was needed because `users.profile_photo` and `members.profile_photo` already exist.
- Uploaded account photos now persist as relative public-disk paths such as `profile-photos/example.jpg`.

## Verification

- `php artisan docs -- "file uploads validation storage"` -> ran
- `php artisan docs -- "filesystem public disk storage link"` -> ran
- `php artisan docs -- "Inertia React form file upload"` -> ran
- `php artisan docs -- "validation image max uploaded file"` -> ran
- `vendor/bin/pint --dirty --format agent` -> passed
- `php artisan test --compact tests/Feature/Settings/ProfileUpdateTest.php` -> passed
- `php artisan test --compact tests/Feature/Members/MemberManagementTest.php` -> passed
- `npm run types:check` -> passed
- `npm run build` -> passed
- `git diff --check` -> passed

## API Or UI Behavior Notes

- `profile_photo` should store a relative disk path.
- Shared user props expose `auth.user.avatar` as a display-ready URL.
- The Proxmox deployment must run `php artisan storage:link` and back up `storage/app/public`.

## Known Issues Or Follow-Ups

- Existing stored external photo URLs remain readable, but new account uploads use local public-disk storage.
- Avatar removal of an already stored image remains future scope; the current remove button clears only the newly selected file before saving.

## Next Recommended Item

- Future enhancement: add image cropping or optimization if the church needs tighter photo presentation controls.
