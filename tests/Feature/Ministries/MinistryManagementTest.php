<?php

use App\EventType;
use App\MinistryMembershipRole;
use App\Models\Event;
use App\Models\Member;
use App\Models\Ministry;
use App\Models\User;
use App\Models\VolunteerAssignment;
use App\RoleName;
use App\VolunteerAssignmentStatus;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('church admins can review ministries and shared capability flags', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $ministry = Ministry::factory()->create([
        'name' => 'Worship',
        'leader_name' => 'Mara Santos',
    ]);
    $member = Member::factory()->create();
    $ministry->members()->attach($member, [
        'role' => MinistryMembershipRole::Leader->value,
    ]);
    $event = Event::factory()->create([
        'ministry_id' => $ministry->id,
        'ministry' => $ministry->name,
    ]);
    VolunteerAssignment::factory()->create([
        'event_id' => $event->id,
        'ministry_id' => $ministry->id,
        'member_id' => $member->id,
    ]);

    $this->actingAs($admin);

    $this->get(route('ministries.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/ministries/index')
            ->has('ministries', 1)
            ->where('ministries.0.name', 'Worship')
            ->where('ministries.0.leaderName', 'Mara Santos')
            ->where('ministries.0.memberCount', 1)
            ->where('ministries.0.eventCount', 1)
            ->where('ministries.0.assignmentCount', 1)
            ->where('counts.ministries', 1)
            ->where('counts.activeMinistries', 1)
            ->where('counts.ministryMembers', 1)
            ->where('counts.scheduledAssignments', 1)
            ->where('admin.can.ministries', true)
            ->where('admin.can.manageMinistries', true));
});

test('viewers can review ministries but cannot access ministry write routes', function () {
    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $ministry = Ministry::factory()->create();

    $this->actingAs($viewer);

    $this->get(route('ministries.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.ministries', true)
            ->where('admin.can.manageMinistries', false));

    $this->get(route('ministries.show', $ministry))->assertSuccessful();
    $this->get(route('ministries.create'))->assertForbidden();
    $this->post(route('ministries.store'), [])->assertForbidden();
    $this->get(route('ministries.edit', $ministry))->assertForbidden();
    $this->patch(route('ministries.update', $ministry), [])->assertForbidden();
    $this->put(route('ministries.members.update', $ministry), [])->assertForbidden();
});

test('church admins can create and update ministries', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->post(route('ministries.store'), [
        'name' => 'Hospitality',
        'description' => 'Welcomes people during services and events.',
        'leader_name' => 'Ana Reyes',
        'contact_email' => 'hospitality@example.test',
        'is_active' => true,
    ])->assertRedirect();

    $ministry = Ministry::query()->firstOrFail();

    $this->assertDatabaseHas('ministries', [
        'id' => $ministry->id,
        'name' => 'Hospitality',
        'leader_name' => 'Ana Reyes',
        'contact_email' => 'hospitality@example.test',
        'is_active' => true,
    ]);

    $this->patch(route('ministries.update', $ministry), [
        'name' => 'Welcome Team',
        'description' => 'Sunday welcome and hospitality team.',
        'leader_name' => 'Ana Reyes',
        'contact_email' => 'welcome@example.test',
        'is_active' => false,
    ])->assertRedirect(route('ministries.show', $ministry));

    $this->get(route('ministries.show', $ministry))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/ministries/show')
            ->where('ministry.name', 'Welcome Team')
            ->where('ministry.isActive', false)
            ->where('ministry.statusLabel', 'Inactive')
            ->where('status', 'Ministry updated.'));
});

test('ministry validation returns to the create flow', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    Ministry::factory()->create(['name' => 'Youth']);

    $this->actingAs($admin);

    $this->from(route('ministries.create'))
        ->post(route('ministries.store'), [
            'name' => 'Youth',
            'contact_email' => 'not-an-email',
        ])
        ->assertRedirect(route('ministries.create'))
        ->assertSessionHasErrors([
            'name',
            'contact_email',
        ]);
});

test('church admins can sync ministry roster membership', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $ministry = Ministry::factory()->create(['name' => 'Youth']);
    $leader = Member::factory()->create([
        'first_name' => 'Leah',
        'middle_name' => null,
        'last_name' => 'Garcia',
    ]);
    $member = Member::factory()->create([
        'first_name' => 'Noel',
        'middle_name' => null,
        'last_name' => 'Cruz',
    ]);

    $this->actingAs($admin);

    $this->put(route('ministries.members.update', $ministry), [
        'members' => [
            [
                'member_id' => $leader->id,
                'role' => MinistryMembershipRole::Leader->value,
                'joined_at' => '2026-04-01',
            ],
            [
                'member_id' => $member->id,
                'role' => MinistryMembershipRole::Member->value,
                'joined_at' => null,
            ],
        ],
    ])->assertRedirect(route('ministries.show', $ministry));

    expect($ministry->members()->count())->toBe(2);

    $this->get(route('ministries.show', $ministry))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('members.0.fullName', 'Noel Cruz')
            ->where('members.0.roleLabel', 'Member')
            ->where('members.1.fullName', 'Leah Garcia')
            ->where('members.1.roleLabel', 'Leader')
            ->where('status', 'Ministry roster updated.'));

    $this->get(route('members.show', $leader))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('ministries', 1)
            ->where('ministries.0.name', 'Youth')
            ->where('ministries.0.roleLabel', 'Leader'));
});

test('ministry details include upcoming serving calendar assignments', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $ministry = Ministry::factory()->create(['name' => 'Production']);
    $streamLead = Member::factory()->create([
        'first_name' => 'Kai',
        'middle_name' => null,
        'last_name' => 'Reyes',
    ]);
    $ministry->members()->attach($streamLead, [
        'role' => MinistryMembershipRole::Member->value,
    ]);
    $event = Event::factory()->create([
        'name' => 'Sunday Service Stream',
        'ministry_id' => $ministry->id,
        'ministry' => $ministry->name,
        'starts_at' => now()->addWeek()->setTime(9, 0),
        'location' => 'Main Sanctuary',
    ]);
    VolunteerAssignment::factory()->create([
        'event_id' => $event->id,
        'ministry_id' => $ministry->id,
        'member_id' => $streamLead->id,
        'serving_role' => 'Stream Lead',
        'status' => VolunteerAssignmentStatus::Scheduled->value,
    ]);

    $this->actingAs($admin);

    $this->get(route('ministries.show', $ministry))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/ministries/show')
            ->has('schedule', 1)
            ->where('schedule.0.name', 'Sunday Service Stream')
            ->where('schedule.0.location', 'Main Sanctuary')
            ->where('schedule.0.assignmentCount', 1)
            ->has('schedule.0.assignments', 1)
            ->where('schedule.0.assignments.0.memberName', 'Kai Reyes')
            ->where('schedule.0.assignments.0.servingRole', 'Stream Lead')
            ->where('schedule.0.assignments.0.statusLabel', 'Scheduled'));
});

test('ministry serving calendar falls back to recent events and can receive assignments', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $ministry = Ministry::factory()->create(['name' => 'Production']);
    $streamLead = Member::factory()->create([
        'first_name' => 'Lia',
        'middle_name' => null,
        'last_name' => 'Cruz',
    ]);
    $ministry->members()->attach($streamLead, [
        'role' => MinistryMembershipRole::Member->value,
    ]);
    $event = Event::factory()->create([
        'name' => 'Last Sunday Service Stream',
        'ministry_id' => $ministry->id,
        'ministry' => $ministry->name,
        'starts_at' => now()->subWeek()->setTime(9, 0),
        'location' => 'Main Sanctuary',
    ]);

    $this->actingAs($admin);

    $this->get(route('ministries.show', $ministry))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('schedule', 1)
            ->where('schedule.0.name', 'Last Sunday Service Stream')
            ->where('schedule.0.assignmentCount', 0));

    $this->from(route('ministries.show', $ministry))
        ->post(route('events.volunteer-assignments.store', $event), [
            'ministry_id' => $ministry->id,
            'member_id' => $streamLead->id,
            'serving_role' => 'Stream Lead',
            'redirect_to' => 'ministry',
        ])->assertRedirect(route('ministries.show', $ministry));

    $this->assertDatabaseHas('volunteer_assignments', [
        'event_id' => $event->id,
        'ministry_id' => $ministry->id,
        'member_id' => $streamLead->id,
        'serving_role' => 'Stream Lead',
        'status' => VolunteerAssignmentStatus::Scheduled->value,
    ]);
});

test('events must reference ministry records on create and update', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $worship = Ministry::factory()->create(['name' => 'Worship']);
    $outreach = Ministry::factory()->create(['name' => 'Outreach']);

    $this->actingAs($admin);

    $this->post(route('events.store'), [
        'name' => 'Worship Night',
        'event_type' => EventType::Ministry->value,
        'ministry_id' => $worship->id,
        'starts_at' => '2026-05-03T18:00',
    ])->assertRedirect();

    $event = Event::query()->firstOrFail();

    expect($event->ministry_id)->toBe($worship->id);
    expect($event->ministry)->toBe('Worship');

    $this->patch(route('events.update', $event), [
        'name' => 'Community Outreach',
        'event_type' => EventType::Ministry->value,
        'ministry_id' => $outreach->id,
        'starts_at' => '2026-05-10T09:00',
    ])->assertRedirect(route('events.show', $event));

    $event->refresh();

    expect($event->ministry_id)->toBe($outreach->id);
    expect($event->ministry)->toBe('Outreach');
});

test('church admins can assign and update event volunteers', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $ministry = Ministry::factory()->create(['name' => 'Worship']);
    $member = Member::factory()->create([
        'first_name' => 'Mika',
        'middle_name' => null,
        'last_name' => 'Santos',
    ]);
    $ministry->members()->attach($member, [
        'role' => MinistryMembershipRole::Member->value,
    ]);
    $event = Event::factory()->create([
        'name' => 'Worship Night',
        'ministry_id' => $ministry->id,
        'ministry' => $ministry->name,
    ]);

    $this->actingAs($admin);

    $this->post(route('events.volunteer-assignments.store', $event), [
        'ministry_id' => $ministry->id,
        'member_id' => $member->id,
        'serving_role' => 'Vocalist',
    ])->assertRedirect(route('events.show', $event));

    $assignment = VolunteerAssignment::query()->firstOrFail();

    $this->assertDatabaseHas('volunteer_assignments', [
        'id' => $assignment->id,
        'event_id' => $event->id,
        'ministry_id' => $ministry->id,
        'member_id' => $member->id,
        'serving_role' => 'Vocalist',
        'status' => VolunteerAssignmentStatus::Scheduled->value,
    ]);

    $this->patch(route('events.volunteer-assignments.update', [$event, $assignment]), [
        'serving_role' => 'Coordinator',
        'status' => VolunteerAssignmentStatus::Completed->value,
    ])->assertRedirect(route('events.show', $event));

    $this->get(route('events.show', $event))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('volunteerAssignments', 1)
            ->has('volunteerAssignmentGroups', 1)
            ->where('volunteerAssignmentGroups.0.name', 'Worship')
            ->where('volunteerAssignmentGroups.0.assignments.0.memberName', 'Mika Santos')
            ->where('volunteerAssignments.0.memberName', 'Mika Santos')
            ->where('volunteerAssignments.0.servingRole', 'Coordinator')
            ->where('volunteerAssignments.0.statusLabel', 'Completed')
            ->where('status', 'Volunteer assignment updated.'));

    $this->get(route('members.show', $member))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('assignments', 1)
            ->where('assignments.0.eventName', 'Worship Night')
            ->where('assignments.0.servingRole', 'Coordinator'));
});

test('church-wide events can schedule volunteers from multiple ministries', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $production = Ministry::factory()->create(['name' => 'Production']);
    $worship = Ministry::factory()->create(['name' => 'Worship']);
    $streamLead = Member::factory()->create([
        'first_name' => 'Kai',
        'middle_name' => null,
        'last_name' => 'Reyes',
    ]);
    $vocalist = Member::factory()->create([
        'first_name' => 'Mara',
        'middle_name' => null,
        'last_name' => 'Santos',
    ]);
    $production->members()->attach($streamLead, [
        'role' => MinistryMembershipRole::Member->value,
    ]);
    $worship->members()->attach($vocalist, [
        'role' => MinistryMembershipRole::Member->value,
    ]);
    $event = Event::factory()->create([
        'name' => 'Sunday Service',
        'event_type' => EventType::ChurchWide->value,
        'ministry_id' => null,
        'ministry' => 'Church-wide',
    ]);

    $this->actingAs($admin);

    $this->post(route('events.volunteer-assignments.store', $event), [
        'ministry_id' => $production->id,
        'member_id' => $streamLead->id,
        'serving_role' => 'Stream Lead',
    ])->assertRedirect(route('events.show', $event));

    $this->post(route('events.volunteer-assignments.store', $event), [
        'ministry_id' => $worship->id,
        'member_id' => $vocalist->id,
        'serving_role' => 'Vocalist',
    ])->assertRedirect(route('events.show', $event));

    $this->assertDatabaseHas('volunteer_assignments', [
        'event_id' => $event->id,
        'ministry_id' => $production->id,
        'member_id' => $streamLead->id,
        'serving_role' => 'Stream Lead',
    ]);
    $this->assertDatabaseHas('volunteer_assignments', [
        'event_id' => $event->id,
        'ministry_id' => $worship->id,
        'member_id' => $vocalist->id,
        'serving_role' => 'Vocalist',
    ]);

    $this->get(route('events.show', $event))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('event.name', 'Sunday Service')
            ->where('event.ministryId', null)
            ->has('volunteerOptions', 2)
            ->has('volunteerAssignmentGroups', 2)
            ->where('volunteerAssignmentGroups.0.name', 'Production')
            ->where('volunteerAssignmentGroups.0.assignments.0.memberName', 'Kai Reyes')
            ->where('volunteerAssignmentGroups.1.name', 'Worship')
            ->where('volunteerAssignmentGroups.1.assignments.0.memberName', 'Mara Santos'));

    $this->get(route('ministries.show', $production))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('schedule', 1)
            ->where('schedule.0.name', 'Sunday Service')
            ->has('schedule.0.assignments', 1)
            ->where('schedule.0.assignments.0.memberName', 'Kai Reyes')
            ->where('schedule.0.assignments.0.servingRole', 'Stream Lead'));
});

test('volunteer assignment validation blocks non members and duplicates', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $ministry = Ministry::factory()->create();
    $member = Member::factory()->create();
    $nonMember = Member::factory()->create();
    $ministry->members()->attach($member, [
        'role' => MinistryMembershipRole::Member->value,
    ]);
    $event = Event::factory()->create([
        'ministry_id' => $ministry->id,
        'ministry' => $ministry->name,
    ]);

    $this->actingAs($admin);

    $this->from(route('events.show', $event))
        ->post(route('events.volunteer-assignments.store', $event), [
            'ministry_id' => $ministry->id,
            'member_id' => $nonMember->id,
            'serving_role' => 'Usher',
        ])
        ->assertRedirect(route('events.show', $event))
        ->assertSessionHasErrors('member_id');

    $this->post(route('events.volunteer-assignments.store', $event), [
        'ministry_id' => $ministry->id,
        'member_id' => $member->id,
        'serving_role' => 'Usher',
    ])->assertRedirect(route('events.show', $event));

    $this->from(route('events.show', $event))
        ->post(route('events.volunteer-assignments.store', $event), [
            'ministry_id' => $ministry->id,
            'member_id' => $member->id,
            'serving_role' => 'Greeter',
        ])
        ->assertRedirect(route('events.show', $event))
        ->assertSessionHasErrors('member_id');

    expect(VolunteerAssignment::query()->count())->toBe(1);
});
