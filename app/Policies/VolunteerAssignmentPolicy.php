<?php

namespace App\Policies;

use App\Models\User;
use App\Models\VolunteerAssignment;
use App\PermissionName;

class VolunteerAssignmentPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::ViewMinistries->value);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, VolunteerAssignment $volunteerAssignment): bool
    {
        return $user->can(PermissionName::ViewMinistries->value);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->can(PermissionName::ManageMinistries->value)
            || $user->can(PermissionName::ManageEvents->value);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, VolunteerAssignment $volunteerAssignment): bool
    {
        return $user->can(PermissionName::ManageMinistries->value)
            || $user->can(PermissionName::ManageEvents->value);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, VolunteerAssignment $volunteerAssignment): bool
    {
        return false;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, VolunteerAssignment $volunteerAssignment): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, VolunteerAssignment $volunteerAssignment): bool
    {
        return false;
    }
}
