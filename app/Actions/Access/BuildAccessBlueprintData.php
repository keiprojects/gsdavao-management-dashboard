<?php

namespace App\Actions\Access;

use App\PermissionName;
use App\RoleName;
use Illuminate\Support\Collection;

class BuildAccessBlueprintData
{
    /**
     * @return array{
     *     roles: list<array{name: string, description: string, permissions: list<string>}>,
     *     permissionGroups: list<array{
     *         module: string,
     *         permissions: list<array{name: string, label: string, description: string}>
     *     }>,
     *     seedStrategy: array{seeder: string, notes: list<string>},
     *     counts: array{roles: int, permissions: int, protectedModules: int}
     * }
     */
    public function handle(): array
    {
        $permissions = collect(PermissionName::cases())
            ->sortBy(fn (PermissionName $permission): int => $permission->sortOrder())
            ->values();

        return [
            'roles' => collect(RoleName::cases())
                ->sortBy(fn (RoleName $role): int => $role->sortOrder())
                ->map(fn (RoleName $role): array => [
                    'name' => $role->value,
                    'description' => $role->description(),
                    'permissions' => collect($role->permissions())
                        ->sortBy(fn (PermissionName $permission): int => $permission->sortOrder())
                        ->map(fn (PermissionName $permission): string => $permission->label())
                        ->values()
                        ->all(),
                ])
                ->all(),
            'permissionGroups' => $permissions
                ->map(fn (PermissionName $permission): array => [
                    'module' => $permission->module(),
                    'name' => $permission->value,
                    'label' => $permission->label(),
                    'description' => $permission->description(),
                ])
                ->groupBy('module')
                ->map(fn (Collection $group, string $module): array => [
                    'module' => $module,
                    'permissions' => $group
                        ->map(fn (array $permission): array => [
                            'name' => $permission['name'],
                            'label' => $permission['label'],
                            'description' => $permission['description'],
                        ])
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all(),
            'seedStrategy' => [
                'seeder' => 'DatabaseSeeder -> AccessControlSeeder',
                'notes' => [
                    'Run the database seeders after migrating to install the baseline role and permission records.',
                    'The default seeded local user is assigned the Super Admin role so the access module is reachable immediately.',
                    'Use the staff users screen to assign or remove these seeded roles from authenticated accounts.',
                ],
            ],
            'counts' => [
                'roles' => count(RoleName::cases()),
                'permissions' => count(PermissionName::cases()),
                'protectedModules' => $permissions
                    ->reject(fn (PermissionName $permission): bool => $permission->module() === 'Dashboard')
                    ->map(fn (PermissionName $permission): string => $permission->module())
                    ->unique()
                    ->count(),
            ],
        ];
    }
}
