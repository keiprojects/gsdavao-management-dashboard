<?php

use App\PermissionName;
use App\RoleName;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('church admins can review the staff user roster and role options', function () {
    $admin = User::factory()->create([
        'name' => 'Access Admin',
        'email' => 'admin@example.test',
    ]);
    $admin->assignRole(RoleName::ChurchAdmin);

    $assignedStaffUser = User::factory()->create([
        'name' => 'Ministry Staff',
        'email' => 'ministry@example.test',
    ]);
    $assignedStaffUser->assignRole(RoleName::Viewer);

    User::factory()->create([
        'name' => 'No Role Staff',
        'email' => 'norole@example.test',
    ]);

    $this->actingAs($admin);

    $this->get(route('staff-users.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/access/users/index')
            ->has('staffUsers', 3)
            ->where('staffUsers.0.name', 'Access Admin')
            ->where('staffUsers.0.roleNames.0', 'Church Admin')
            ->where('staffUsers.1.name', 'Ministry Staff')
            ->where('staffUsers.1.roleNames.0', 'Viewer')
            ->where('staffUsers.2.name', 'No Role Staff')
            ->where('staffUsers.2.roleNames', [])
            ->where('roles.0.name', 'Super Admin')
            ->where('counts.staffUsers', 3)
            ->where('counts.roles', 5)
            ->where('counts.roleAssignments', 2)
            ->where('admin.can.access', true)
            ->where('admin.can.manageStaffUsers', true)
            ->where('admin.can.manageRoles', true));
});

test('admins with access visibility but without manage permission get a read-only roster', function () {
    $viewer = User::factory()->create();
    $targetStaffUser = User::factory()->create();
    $targetStaffUser->assignRole(RoleName::Viewer);

    $reviewerRole = Role::factory()->create([
        'name' => 'Access Reviewer',
        'description' => 'Can review the access roster without changing staff assignments.',
        'sort_order' => 90,
    ]);

    $reviewerRole->permissions()->sync([
        Permission::query()
            ->where('name', PermissionName::ViewAccess->value)
            ->firstOrFail()
            ->getKey(),
    ]);

    $viewer->assignRole($reviewerRole);

    $this->actingAs($viewer);

    $this->get(route('staff-users.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.access', true)
            ->where('admin.can.manageStaffUsers', false)
            ->where('admin.can.manageRoles', false));

    $this->get(route('staff-users.edit', $targetStaffUser))
        ->assertForbidden();

    $this->patch(route('staff-users.update', $targetStaffUser), [
        'roles' => [],
    ])->assertForbidden();
});

test('authorized admins can review and update assigned staff roles', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $targetStaffUser = User::factory()->create([
        'name' => 'Finance Staff',
        'email' => 'finance@example.test',
    ]);
    $targetStaffUser->assignRole(RoleName::Viewer);

    $financeRole = Role::query()->where('name', RoleName::Finance->value)->firstOrFail();
    $viewerRole = Role::query()->where('name', RoleName::Viewer->value)->firstOrFail();

    $this->actingAs($admin);

    $this->get(route('staff-users.edit', $targetStaffUser))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/access/users/edit')
            ->where('staffUser.name', 'Finance Staff')
            ->where('staffUser.roleNames.0', 'Viewer')
            ->where('roles.0.name', 'Super Admin')
            ->where('roles.2.name', 'Finance')
            ->where('admin.can.manageStaffUsers', true));

    $this->patch(route('staff-users.update', $targetStaffUser), [
        'roles' => [$financeRole->id, $viewerRole->id],
    ])
        ->assertRedirect(route('staff-users.edit', $targetStaffUser))
        ->assertSessionHas('status', 'Staff roles updated.');

    expect($targetStaffUser->fresh()->roles()->pluck('name')->all())
        ->toEqualCanonicalizing([
            RoleName::Finance->value,
            RoleName::Viewer->value,
        ]);
});
