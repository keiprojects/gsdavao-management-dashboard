<?php

use App\MemberStatus;
use App\RoleName;
use App\Models\Household;
use App\Models\Member;
use App\Models\User;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('church admins can review household records and relationship counts', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $householdWithMembers = Household::factory()->create([
        'name' => 'Rivera Household',
        'contact_email' => 'rivera@example.test',
    ]);
    Household::factory()->create([
        'name' => 'Tan Household',
        'contact_email' => null,
    ]);

    Member::factory()->count(2)->for($householdWithMembers)->create();

    $this->actingAs($admin);

    $this->get(route('households.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/households/index')
            ->has('households', 2)
            ->where('households.0.name', 'Rivera Household')
            ->where('households.0.memberCount', 2)
            ->where('counts.households', 2)
            ->where('counts.members', 2)
            ->where('counts.withContactEmail', 1)
            ->where('admin.can.households', true)
            ->where('admin.can.manageHouseholds', true));
});

test('viewers can review household details but cannot access write routes', function () {
    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $household = Household::factory()->create();

    $this->actingAs($viewer);

    $this->get(route('households.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.households', true)
            ->where('admin.can.manageHouseholds', false));

    $this->get(route('households.show', $household))->assertSuccessful();
    $this->get(route('households.create'))->assertForbidden();
    $this->post(route('households.store'), [])->assertForbidden();
    $this->get(route('households.edit', $household))->assertForbidden();
    $this->patch(route('households.update', $household), [])->assertForbidden();
});

test('church admins can create and update household records', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->post(route('households.store'), [
        'name' => 'Bautista Household',
        'contact_email' => 'bautista@example.test',
        'contact_phone' => '09180000000',
        'address_line_one' => '14 Hope Street',
        'address_line_two' => null,
        'city' => 'Davao City',
        'province' => 'Davao del Sur',
        'postal_code' => '8000',
    ])->assertRedirect();

    $household = Household::query()->firstOrFail();

    $this->patch(route('households.update', $household), [
        'name' => 'Updated Bautista Household',
        'contact_email' => 'updated@example.test',
        'contact_phone' => '09181111111',
        'address_line_one' => '16 Hope Street',
        'address_line_two' => 'Phase 2',
        'city' => 'Digos',
        'province' => 'Davao del Sur',
        'postal_code' => '8002',
    ])->assertRedirect(route('households.show', $household));

    $this->assertDatabaseHas('households', [
        'id' => $household->id,
        'name' => 'Updated Bautista Household',
        'contact_email' => 'updated@example.test',
        'city' => 'Digos',
    ]);
});

test('household detail pages show related member summaries', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $household = Household::factory()->create([
        'name' => 'Santiago Household',
        'city' => 'Davao City',
        'province' => 'Davao del Sur',
    ]);

    Member::factory()->for($household)->create([
        'first_name' => 'Janelle',
        'middle_name' => null,
        'last_name' => 'Santiago',
        'email' => 'janelle@example.test',
        'membership_status' => MemberStatus::Active,
    ]);

    $this->actingAs($admin);

    $this->get(route('households.show', $household))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/households/show')
            ->where('household.name', 'Santiago Household')
            ->where('household.memberCount', 1)
            ->where('household.members.0.fullName', 'Janelle Santiago')
            ->where('household.members.0.membershipStatusLabel', 'Active')
            ->where('household.city', 'Davao City'));
});
