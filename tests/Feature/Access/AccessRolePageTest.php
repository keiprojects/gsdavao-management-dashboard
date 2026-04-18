<?php

use App\Models\User;
use App\RoleName;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('authorized staff can review the seeded role and permission blueprint', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($user);

    $this->get(route('roles.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/access/roles/index')
            ->has('roles', 5)
            ->where('roles.0.name', 'Super Admin')
            ->where('roles.1.name', 'Church Admin')
            ->where('permissionGroups.0.module', 'Dashboard')
            ->where('permissionGroups.5.module', 'Ministries')
            ->where('permissionGroups.7.module', 'Finance')
            ->where('permissionGroups.8.module', 'Access')
            ->where('counts.roles', 5)
            ->where('counts.permissions', 19)
            ->where('seedStrategy.seeder', 'DatabaseSeeder -> AccessControlSeeder'));
});
