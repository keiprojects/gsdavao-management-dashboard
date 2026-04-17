<?php

namespace App\Actions\Access;

use App\Models\User;

class SyncStaffUserRoles
{
    /**
     * @param  list<int>  $roleIds
     */
    public function handle(User $staffUser, array $roleIds): void
    {
        $staffUser->roles()->sync($roleIds);
    }
}
