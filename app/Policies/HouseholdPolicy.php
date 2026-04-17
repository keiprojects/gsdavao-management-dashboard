<?php

namespace App\Policies;

use App\Models\Household;
use App\Models\User;
use App\PermissionName;

class HouseholdPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::ViewHouseholds->value);
    }

    public function view(User $user, Household $household): bool
    {
        return $user->can(PermissionName::ViewHouseholds->value);
    }

    public function create(User $user): bool
    {
        return $user->can(PermissionName::ManageHouseholds->value);
    }

    public function update(User $user, Household $household): bool
    {
        return $user->can(PermissionName::ManageHouseholds->value);
    }

    public function delete(User $user, Household $household): bool
    {
        return false;
    }

    public function restore(User $user, Household $household): bool
    {
        return false;
    }

    public function forceDelete(User $user, Household $household): bool
    {
        return false;
    }
}
