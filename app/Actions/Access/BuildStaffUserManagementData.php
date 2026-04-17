<?php

namespace App\Actions\Access;

use App\Models\Role;
use App\Models\User;

class BuildStaffUserManagementData
{
    /**
     * @return array{
     *     staffUsers: list<array{
     *         id: int,
     *         name: string,
     *         email: string,
     *         emailVerifiedAt: ?string,
     *         roleIds: list<int>,
     *         roleNames: list<string>
     *     }>,
     *     roles: list<array{id: int, name: string, description: string, permissionCount: int}>,
     *     counts: array{staffUsers: int, roles: int, roleAssignments: int}
     * }
     */
    public function forIndex(): array
    {
        $staffUsers = User::query()
            ->select(['id', 'name', 'email', 'email_verified_at'])
            ->with([
                'roles' => fn ($query) => $query
                    ->select(['roles.id', 'roles.name', 'roles.sort_order'])
                    ->orderBy('sort_order')
                    ->orderBy('name'),
            ])
            ->orderBy('name')
            ->orderBy('email')
            ->get();

        $roles = $this->roles();

        return [
            'staffUsers' => $staffUsers
                ->map(fn (User $staffUser): array => $this->staffUser($staffUser))
                ->all(),
            'roles' => $roles,
            'counts' => [
                'staffUsers' => $staffUsers->count(),
                'roles' => count($roles),
                'roleAssignments' => $staffUsers->sum(fn (User $staffUser): int => $staffUser->roles->count()),
            ],
        ];
    }

    /**
     * @return array{
     *     staffUser: array{
     *         id: int,
     *         name: string,
     *         email: string,
     *         emailVerifiedAt: ?string,
     *         roleIds: list<int>,
     *         roleNames: list<string>
     *     },
     *     roles: list<array{id: int, name: string, description: string, permissionCount: int}>
     * }
     */
    public function forEdit(User $staffUser): array
    {
        $staffUser = User::query()
            ->select(['id', 'name', 'email', 'email_verified_at'])
            ->with([
                'roles' => fn ($query) => $query
                    ->select(['roles.id', 'roles.name', 'roles.sort_order'])
                    ->orderBy('sort_order')
                    ->orderBy('name'),
            ])
            ->findOrFail($staffUser->getKey());

        return [
            'staffUser' => $this->staffUser($staffUser),
            'roles' => $this->roles(),
        ];
    }

    /**
     * @return list<array{id: int, name: string, description: string, permissionCount: int}>
     */
    private function roles(): array
    {
        return Role::query()
            ->select(['id', 'name', 'description', 'sort_order'])
            ->withCount('permissions')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $role): array => [
                'id' => $role->getKey(),
                'name' => $role->name,
                'description' => $role->description ?? '',
                'permissionCount' => $role->permissions_count,
            ])
            ->all();
    }

    /**
     * @return array{
     *     id: int,
     *     name: string,
     *     email: string,
     *     emailVerifiedAt: ?string,
     *     roleIds: list<int>,
     *     roleNames: list<string>
     * }
     */
    private function staffUser(User $staffUser): array
    {
        return [
            'id' => $staffUser->getKey(),
            'name' => $staffUser->name,
            'email' => $staffUser->email,
            'emailVerifiedAt' => $staffUser->email_verified_at?->toAtomString(),
            'roleIds' => $staffUser->roles
                ->pluck('id')
                ->map(fn (mixed $roleId): int => (int) $roleId)
                ->all(),
            'roleNames' => $staffUser->roles
                ->pluck('name')
                ->all(),
        ];
    }
}
