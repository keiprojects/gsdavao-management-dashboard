<?php

namespace Database\Seeders;

use App\PermissionName;
use App\RoleName;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class AccessControlSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect(PermissionName::cases())->each(function (PermissionName $permission): void {
            Permission::query()->updateOrCreate(
                ['name' => $permission->value],
                [
                    'label' => $permission->label(),
                    'module' => $permission->module(),
                    'description' => $permission->description(),
                    'sort_order' => $permission->sortOrder(),
                ],
            );
        });

        collect(RoleName::cases())->each(function (RoleName $role): void {
            $roleModel = Role::query()->updateOrCreate(
                ['name' => $role->value],
                [
                    'description' => $role->description(),
                    'sort_order' => $role->sortOrder(),
                ],
            );

            $permissionIds = Permission::query()
                ->whereIn('name', collect($role->permissions())->map->value)
                ->pluck('id');

            $roleModel->permissions()->sync($permissionIds);
        });
    }
}
