<?php

use App\AttendanceEntryType;
use App\AttendanceSessionType;
use App\EventType;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Event;
use App\Models\Member;
use App\Models\Ministry;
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

test('church admins can review events and calendar counts', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    Event::factory()->create([
        'name' => 'Youth Fellowship Night',
        'ministry' => 'Youth',
        'starts_at' => '2026-05-01 18:30:00',
        'location' => 'Youth Room',
    ]);

    $outreach = Event::factory()->create([
        'name' => 'Community Outreach',
        'ministry' => 'Outreach',
        'starts_at' => '2026-05-08 09:00:00',
    ]);

    AttendanceSession::factory()->create(['event_id' => $outreach->id]);

    $this->actingAs($admin);

    $this->get(route('events.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/events/index')
            ->has('events', 2)
            ->where('events.0.name', 'Youth Fellowship Night')
            ->where('events.0.ministry', 'Youth')
            ->where('events.0.location', 'Youth Room')
            ->where('counts.events', 2)
            ->where('counts.upcomingEvents', 2)
            ->where('counts.linkedAttendanceSessions', 1)
            ->where('admin.can.events', true)
            ->where('admin.can.manageEvents', true));
});

test('viewers can review events but cannot access write routes', function () {
    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $event = Event::factory()->create();

    $this->actingAs($viewer);

    $this->get(route('events.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.events', true)
            ->where('admin.can.manageEvents', false));

    $this->get(route('events.show', $event))->assertSuccessful();
    $this->get(route('events.create'))->assertForbidden();
    $this->post(route('events.store'), [])->assertForbidden();
    $this->get(route('events.edit', $event))->assertForbidden();
    $this->patch(route('events.update', $event), [])->assertForbidden();
});

test('church admins can create events', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);
    $ministry = Ministry::factory()->create(['name' => 'Discipleship']);

    $this->actingAs($admin);

    $this->post(route('events.store'), [
        'name' => 'Leadership Training',
        'event_type' => EventType::Ministry->value,
        'ministry_id' => $ministry->id,
        'starts_at' => '2026-05-03T09:00',
        'ends_at' => '2026-05-03T12:00',
        'location' => 'Fellowship Hall',
        'notes' => 'Bring printed leader guides.',
    ])->assertRedirect();

    $event = Event::query()->firstOrFail();

    $this->assertDatabaseHas('events', [
        'id' => $event->id,
        'name' => 'Leadership Training',
        'event_type' => EventType::Ministry->value,
        'ministry_id' => $ministry->id,
        'ministry' => 'Discipleship',
        'location' => 'Fellowship Hall',
    ]);

    $this->get(route('events.show', $event))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/events/show')
            ->where('event.name', 'Leadership Training')
            ->where('event.eventType', EventType::Ministry->value)
            ->where('event.ministry', 'Discipleship')
            ->where('status', 'Event created.'));
});

test('church admins can create church-wide events without ministries', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->post(route('events.store'), [
        'name' => 'All Church Prayer Night',
        'event_type' => EventType::ChurchWide->value,
        'starts_at' => '2026-05-03T19:00',
        'ends_at' => null,
        'location' => 'Main Sanctuary',
        'notes' => null,
    ])->assertRedirect();

    $this->assertDatabaseHas('events', [
        'name' => 'All Church Prayer Night',
        'event_type' => EventType::ChurchWide->value,
        'ministry_id' => null,
        'ministry' => 'Church-wide',
        'location' => 'Main Sanctuary',
    ]);
});

test('event validation returns to the create flow', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->from(route('events.create'))
        ->post(route('events.store'), [
            'name' => '',
            'event_type' => '',
            'ministry_id' => '',
            'starts_at' => '',
            'ends_at' => '2026-04-01T08:00',
        ])
        ->assertRedirect(route('events.create'))
        ->assertSessionHasErrors([
            'name',
            'event_type',
            'starts_at',
        ]);
});

test('ministry events require a ministry', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->from(route('events.create'))
        ->post(route('events.store'), [
            'name' => 'Worship Night',
            'event_type' => EventType::Ministry->value,
            'ministry_id' => '',
            'starts_at' => '2026-05-03T18:00',
        ])
        ->assertRedirect(route('events.create'))
        ->assertSessionHasErrors('ministry_id');
});

test('church admins can update events', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $event = Event::factory()->create([
        'name' => 'Family Workshop',
        'ministry' => 'Families',
    ]);
    $ministry = Ministry::factory()->create(['name' => 'Families']);

    $this->actingAs($admin);

    $this->patch(route('events.update', $event), [
        'name' => 'Family Discipleship Workshop',
        'event_type' => EventType::Ministry->value,
        'ministry_id' => $ministry->id,
        'starts_at' => '2026-05-10T14:00',
        'ends_at' => '2026-05-10T16:00',
        'location' => 'Main Sanctuary',
        'notes' => 'Updated childcare notes.',
    ])->assertRedirect(route('events.show', $event));

    $this->assertDatabaseHas('events', [
        'id' => $event->id,
        'name' => 'Family Discipleship Workshop',
        'event_type' => EventType::Ministry->value,
        'ministry_id' => $ministry->id,
        'location' => 'Main Sanctuary',
    ]);
});

test('event details surface linked attendance session context', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $event = Event::factory()->create([
        'name' => 'Community Outreach',
        'ministry' => 'Outreach',
        'starts_at' => '2026-05-08 09:00:00',
    ]);
    $members = Member::factory()->count(2)->create();

    $attendanceSession = AttendanceSession::factory()->create([
        'event_id' => $event->id,
        'name' => 'Outreach Attendance',
        'session_type' => AttendanceSessionType::MinistryEvent->value,
        'session_date' => '2026-05-08',
    ]);

    AttendanceEntry::factory()
        ->memberEntry()
        ->create([
            'attendance_session_id' => $attendanceSession->id,
            'member_id' => $members[0]->id,
        ]);
    AttendanceEntry::factory()
        ->memberEntry()
        ->create([
            'attendance_session_id' => $attendanceSession->id,
            'member_id' => $members[1]->id,
        ]);
    AttendanceEntry::factory()
        ->guestEntry(5)
        ->create(['attendance_session_id' => $attendanceSession->id]);

    $this->actingAs($admin);

    $this->get(route('events.show', $event))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('event.name', 'Community Outreach')
            ->where('event.attendanceSessionCount', 1)
            ->has('attendanceSessions', 1)
            ->where('attendanceSessions.0.name', 'Outreach Attendance')
            ->where('attendanceSessions.0.memberCount', 2)
            ->where('attendanceSessions.0.guestCount', 5)
            ->where('attendanceSessions.0.totalAttendance', 7));

    expect($attendanceSession->fresh()->event->is($event))->toBeTrue();
    expect(AttendanceEntry::query()->member()->count())->toBe(2);
    expect(AttendanceEntry::query()->where('entry_type', AttendanceEntryType::Guest)->count())->toBe(1);
});
