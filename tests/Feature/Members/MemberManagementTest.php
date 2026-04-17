<?php

use App\MemberStatus;
use App\RoleName;
use App\Models\Household;
use App\Models\Member;
use App\Models\User;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('church admins can review the member directory and shared capability flags', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $household = Household::factory()->create([
        'name' => 'Garcia Household',
    ]);

    Member::factory()->active()->for($household)->create([
        'first_name' => 'Andrea',
        'middle_name' => null,
        'last_name' => 'Garcia',
        'email' => 'andrea@example.test',
    ]);

    Member::factory()->visitor()->create([
        'first_name' => 'Brian',
        'middle_name' => null,
        'last_name' => 'Lopez',
        'phone' => '09171234567',
    ]);

    $this->actingAs($admin);

    $this->get(route('members.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/members/index')
            ->has('members', 2)
            ->where('members.0.fullName', 'Andrea Garcia')
            ->where('members.0.household.name', 'Garcia Household')
            ->where('members.1.membershipStatusLabel', 'Visitor')
            ->where('counts.members', 2)
            ->where('counts.households', 1)
            ->where('counts.assignedToHouseholds', 1)
            ->where('admin.can.members', true)
            ->where('admin.can.manageMembers', true));
});

test('viewers can review member profiles but cannot access write routes', function () {
    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $member = Member::factory()->create();

    $this->actingAs($viewer);

    $this->get(route('members.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.members', true)
            ->where('admin.can.manageMembers', false));

    $this->get(route('members.show', $member))->assertSuccessful();
    $this->get(route('members.create'))->assertForbidden();
    $this->post(route('members.store'), [])->assertForbidden();
    $this->get(route('members.edit', $member))->assertForbidden();
    $this->patch(route('members.update', $member), [])->assertForbidden();
});

test('church admins can create members with household assignments', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $household = Household::factory()->create();

    $this->actingAs($admin);
    Storage::fake('public');

    $this->post(route('members.store'), [
        'first_name' => 'Leah',
        'middle_name' => 'Santos',
        'last_name' => 'Mercado',
        'preferred_name' => 'Lei',
        'profile_photo' => UploadedFile::fake()->image('leah.jpg'),
        'email' => 'leah@example.test',
        'phone' => '09170000000',
        'address' => '123 Mabini Street',
        'city_municipality' => 'Davao City',
        'province' => 'Davao del Sur',
        'zipcode' => '8000',
        'birth_date' => '2001-03-12',
        'marital_status' => 'single',
        'anniversary_date' => null,
        'membership_status' => MemberStatus::Active->value,
        'household_id' => $household->id,
    ])->assertRedirect();

    $member = Member::query()->firstOrFail();

    expect($member->household_id)->toBe($household->id);
    expect($member->membership_status)->toBe(MemberStatus::Active);
    expect($member->profile_photo)->toStartWith('profile-photos/');

    Storage::disk('public')->assertExists($member->profile_photo);

    $this->assertDatabaseHas('members', [
        'id' => $member->id,
        'first_name' => 'Leah',
        'last_name' => 'Mercado',
        'preferred_name' => 'Lei',
        'address' => '123 Mabini Street',
        'city_municipality' => 'Davao City',
        'province' => 'Davao del Sur',
        'zipcode' => '8000',
        'marital_status' => 'single',
        'household_id' => $household->id,
        'membership_status' => MemberStatus::Active->value,
    ]);
});

test('member validation errors return to the create flow', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->from(route('members.create'))
        ->post(route('members.store'), [
            'first_name' => '',
            'last_name' => '',
            'membership_status' => 'unknown',
            'birth_date' => now()->addDay()->toDateString(),
        ])
        ->assertRedirect(route('members.create'))
        ->assertSessionHasErrors([
            'first_name',
            'last_name',
            'membership_status',
            'birth_date',
        ]);
});

test('church admins can update members and the detail page reflects the assigned household', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $oldHousehold = Household::factory()->create([
        'name' => 'Old Household',
    ]);
    $newHousehold = Household::factory()->create([
        'name' => 'New Household',
        'city' => 'Davao City',
        'province' => 'Davao del Sur',
    ]);

    $member = Member::factory()->for($oldHousehold)->create([
        'first_name' => 'Marco',
        'last_name' => 'Reyes',
        'membership_status' => MemberStatus::Active,
    ]);

    $this->actingAs($admin);
    Storage::fake('public');

    $this->patch(route('members.update', $member), [
        'first_name' => 'Marco',
        'middle_name' => null,
        'last_name' => 'Reyes',
        'preferred_name' => 'Marc',
        'profile_photo' => UploadedFile::fake()->image('marco.jpg'),
        'email' => 'marco@example.test',
        'phone' => '09999999999',
        'address' => '456 Bonifacio Street',
        'city_municipality' => 'Davao City',
        'province' => 'Davao del Sur',
        'zipcode' => '8000',
        'birth_date' => '1998-09-01',
        'marital_status' => 'married',
        'anniversary_date' => '2020-06-12',
        'membership_status' => MemberStatus::Visitor->value,
        'household_id' => $newHousehold->id,
    ])->assertRedirect(route('members.show', $member));

    $member->refresh();

    expect($member->profile_photo)->toStartWith('profile-photos/');
    Storage::disk('public')->assertExists($member->profile_photo);

    $this->get(route('members.show', $member))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/members/show')
            ->where('member.preferredName', 'Marc')
            ->where('member.address', '456 Bonifacio Street')
            ->where('member.maritalStatus', 'married')
            ->where('member.anniversaryDate', '2020-06-12')
            ->where('member.membershipStatusLabel', 'Visitor')
            ->where('member.household.name', 'New Household')
            ->where('member.household.location', 'Davao City, Davao del Sur'));
});
