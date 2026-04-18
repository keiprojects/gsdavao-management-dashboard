<?php

namespace App\Policies;

use App\Models\OfferingBatch;
use App\Models\User;
use App\PermissionName;

class OfferingBatchPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::ViewFinance->value);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, OfferingBatch $offeringBatch): bool
    {
        return $user->can(PermissionName::ViewFinance->value);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->can(PermissionName::ManageFinance->value);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, OfferingBatch $offeringBatch): bool
    {
        return false;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, OfferingBatch $offeringBatch): bool
    {
        return false;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, OfferingBatch $offeringBatch): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, OfferingBatch $offeringBatch): bool
    {
        return false;
    }
}
