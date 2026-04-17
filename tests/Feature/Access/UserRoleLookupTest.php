<?php

use App\PermissionName;
use App\RoleName;
use App\Models\User;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(AccessControlSeeder::class);
});

test('role checks load roles once per user instance', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    DB::enableQueryLog();
    DB::flushQueryLog();

    expect($user->hasRole(RoleName::SuperAdmin))->toBeTrue()
        ->and($user->hasRole(RoleName::SuperAdmin))->toBeTrue()
        ->and($user->hasRole(RoleName::SuperAdmin))->toBeTrue();

    $roleQueries = collect(DB::getQueryLog())
        ->filter(fn (array $query): bool => str_contains($query['query'], 'from "roles"'))
        ->count();

    expect($roleQueries)->toBe(1);
});

test('permission checks load role permissions once per user instance', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::Viewer);

    DB::enableQueryLog();
    DB::flushQueryLog();

    expect($user->hasPermission(PermissionName::ViewMembers))->toBeTrue()
        ->and($user->hasPermission(PermissionName::ViewHouseholds))->toBeTrue()
        ->and($user->hasPermission(PermissionName::ManageDonations))->toBeFalse();

    $permissionQueries = collect(DB::getQueryLog())
        ->filter(fn (array $query): bool => str_contains($query['query'], 'from "permissions"'))
        ->count();

    expect($permissionQueries)->toBe(1);
});

test('assigning a role refreshes previously loaded role checks', function () {
    $user = User::factory()->create();

    expect($user->hasRole(RoleName::SuperAdmin))->toBeFalse();

    $user->assignRole(RoleName::SuperAdmin);

    expect($user->hasRole(RoleName::SuperAdmin))->toBeTrue();
});
