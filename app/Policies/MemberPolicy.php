<?php

namespace App\Policies;

use App\Models\Member;
use App\Models\User;
use App\PermissionName;

class MemberPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::ViewMembers->value);
    }

    public function view(User $user, Member $member): bool
    {
        return $user->can(PermissionName::ViewMembers->value);
    }

    public function create(User $user): bool
    {
        return $user->can(PermissionName::ManageMembers->value);
    }

    public function update(User $user, Member $member): bool
    {
        return $user->can(PermissionName::ManageMembers->value);
    }

    public function delete(User $user, Member $member): bool
    {
        return false;
    }

    public function restore(User $user, Member $member): bool
    {
        return false;
    }

    public function forceDelete(User $user, Member $member): bool
    {
        return false;
    }
}
