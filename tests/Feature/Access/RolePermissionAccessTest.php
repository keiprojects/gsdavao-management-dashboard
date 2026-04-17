<?php

use App\RoleName;
use App\Models\User;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

dataset('role route matrix', [
    RoleName::SuperAdmin->value => [
        RoleName::SuperAdmin,
        ['members.index', 'households.index', 'attendance.index', 'events.index', 'donations.index', 'staff-users.index', 'roles.index'],
        [],
    ],
    RoleName::ChurchAdmin->value => [
        RoleName::ChurchAdmin,
        ['members.index', 'households.index', 'attendance.index', 'events.index', 'donations.index', 'staff-users.index', 'roles.index'],
        [],
    ],
    RoleName::Finance->value => [
        RoleName::Finance,
        ['donations.index'],
        ['members.index', 'households.index', 'attendance.index', 'events.index', 'staff-users.index', 'roles.index'],
    ],
    RoleName::MinistryLeader->value => [
        RoleName::MinistryLeader,
        ['members.index', 'households.index', 'attendance.index', 'events.index'],
        ['donations.index', 'staff-users.index', 'roles.index'],
    ],
    RoleName::Viewer->value => [
        RoleName::Viewer,
        ['members.index', 'households.index', 'attendance.index', 'events.index'],
        ['donations.index', 'staff-users.index', 'roles.index'],
    ],
]);

test('roles can only access their permitted admin modules', function (
    RoleName $role,
    array $allowedRoutes,
    array $forbiddenRoutes,
) {
    $user = User::factory()->create();
    $user->assignRole($role);

    $this->actingAs($user);

    foreach ($allowedRoutes as $routeName) {
        $this->get(route($routeName))->assertSuccessful();
    }

    foreach ($forbiddenRoutes as $routeName) {
        $this->get(route($routeName))->assertForbidden();
    }
})->with('role route matrix');

test('authenticated users without a role are forbidden from protected admin routes', function () {
    $user = User::factory()->create();

    $this->actingAs($user);

    $this->get(route('members.index'))->assertForbidden();
    $this->get(route('donations.index'))->assertForbidden();
    $this->get(route('staff-users.index'))->assertForbidden();
});
