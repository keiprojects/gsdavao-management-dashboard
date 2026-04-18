<?php

use App\AttendanceEntryType;
use App\AttendanceSessionType;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Event;
use App\Models\Household;
use App\Models\Member;
use App\Models\User;
use App\RoleName;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('church admins can review attendance sessions and summary totals', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $household = Household::factory()->create(['name' => 'Dela Cruz Household']);
    $members = Member::factory()
        ->count(2)
        ->for($household)
        ->create();

    $event = Event::factory()->create(['name' => 'April Worship Gathering']);

    $worshipSession = AttendanceSession::factory()->create([
        'event_id' => $event->id,
        'name' => 'Sunday Worship',
        'session_type' => AttendanceSessionType::WorshipService->value,
        'session_date' => '2026-04-12',
    ]);
    AttendanceEntry::factory()
        ->memberEntry()
        ->create([
            'attendance_session_id' => $worshipSession->id,
            'member_id' => $members[0]->id,
        ]);
    AttendanceEntry::factory()
        ->memberEntry()
        ->create([
            'attendance_session_id' => $worshipSession->id,
            'member_id' => $members[1]->id,
        ]);
    AttendanceEntry::factory()
        ->guestEntry(3)
        ->create(['attendance_session_id' => $worshipSession->id]);

    AttendanceSession::factory()->create([
        'event_id' => $event->id,
        'name' => 'Midweek Bible Study',
        'session_type' => AttendanceSessionType::BibleStudy->value,
        'session_date' => '2026-04-10',
    ]);

    $this->actingAs($admin);

    DB::flushQueryLog();
    DB::enableQueryLog();

    $response = $this->get(route('attendance.index'));

    $overviewSessionQueries = collect(DB::getQueryLog())
        ->pluck('query')
        ->filter(fn (string $query): bool => str_contains($query, 'from "attendance_sessions"')
            && str_contains($query, 'order by "session_date" desc'))
        ->count();

    $overviewEventQueries = collect(DB::getQueryLog())
        ->pluck('query')
        ->filter(fn (string $query): bool => str_contains($query, 'from "events"')
            && str_contains($query, 'where "events"."id" in'))
        ->count();

    expect($overviewSessionQueries)->toBe(1)
        ->and($overviewEventQueries)->toBe(1);

    $response
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/attendance/index')
            ->has('sessions', 2)
            ->where('sessions.0.name', 'Sunday Worship')
            ->where('sessions.0.eventName', 'April Worship Gathering')
            ->where('sessions.0.memberCount', 2)
            ->where('sessions.0.guestCount', 3)
            ->where('sessions.0.totalAttendance', 5)
            ->where('counts.sessions', 2)
            ->where('counts.totalAttendance', 5)
            ->where('counts.averageAttendance', 3)
            ->where('counts.largestSession', 5)
            ->has('trend', 2)
            ->has('typeBreakdown', 2)
            ->where('admin.can.attendance', true)
            ->where('admin.can.manageAttendance', true));
});

test('viewers can review attendance but cannot access write routes', function () {
    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $attendanceSession = AttendanceSession::factory()->create();

    $this->actingAs($viewer);

    $this->get(route('attendance.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.attendance', true)
            ->where('admin.can.manageAttendance', false));

    $this->get(route('attendance.show', $attendanceSession))->assertSuccessful();
    $this->get(route('attendance.create'))->assertForbidden();
    $this->post(route('attendance.store'), [])->assertForbidden();
    $this->put(route('attendance.entries.update', $attendanceSession), [
        'guest_count' => 1,
    ])->assertForbidden();
});

test('church admins can create attendance sessions', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->post(route('attendance.store'), [
        'name' => 'Sunday Morning Worship',
        'session_type' => AttendanceSessionType::WorshipService->value,
        'session_date' => '2026-04-12',
        'notes' => 'Main sanctuary service.',
    ])->assertRedirect();

    $attendanceSession = AttendanceSession::query()->firstOrFail();

    expect($attendanceSession->session_type)->toBe(AttendanceSessionType::WorshipService);

    $this->assertDatabaseHas('attendance_sessions', [
        'id' => $attendanceSession->id,
        'name' => 'Sunday Morning Worship',
        'session_type' => AttendanceSessionType::WorshipService->value,
    ]);

    $this->get(route('attendance.show', $attendanceSession))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/attendance/show')
            ->where('session.name', 'Sunday Morning Worship')
            ->where('session.totalAttendance', 0)
            ->where('status', 'Attendance session created.'));
});

test('attendance session validation returns to the create flow', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($admin);

    $this->from(route('attendance.create'))
        ->post(route('attendance.store'), [
            'name' => '',
            'session_type' => 'unknown',
            'session_date' => '',
        ])
        ->assertRedirect(route('attendance.create'))
        ->assertSessionHasErrors([
            'name',
            'session_type',
            'session_date',
        ]);
});

test('church admins can record and replace member and guest attendance entries', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $members = Member::factory()->count(3)->create();
    $attendanceSession = AttendanceSession::factory()->create([
        'name' => 'Youth Fellowship',
        'session_date' => '2026-04-09',
    ]);

    $this->actingAs($admin);

    $this->put(route('attendance.entries.update', $attendanceSession), [
        'member_ids' => [
            $members[0]->id,
            $members[1]->id,
        ],
        'guest_count' => 7,
    ])->assertRedirect(route('attendance.show', $attendanceSession));

    expect(AttendanceEntry::query()->member()->count())->toBe(2);
    expect(AttendanceEntry::query()->guest()->sum('guest_count'))->toBe(7);

    $this->get(route('attendance.show', $attendanceSession))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('session.memberCount', 2)
            ->where('session.guestCount', 7)
            ->where('session.totalAttendance', 9)
            ->has('session.recordedMembers', 2)
            ->has('availableMembers', 3));

    $this->put(route('attendance.entries.update', $attendanceSession), [
        'member_ids' => [
            $members[2]->id,
        ],
        'guest_count' => 0,
    ])->assertRedirect(route('attendance.show', $attendanceSession));

    expect(AttendanceEntry::query()->count())->toBe(1);

    $this->assertDatabaseHas('attendance_entries', [
        'attendance_session_id' => $attendanceSession->id,
        'member_id' => $members[2]->id,
        'entry_type' => AttendanceEntryType::Member->value,
        'guest_count' => null,
    ]);
});

test('attendance entry validation protects member and guest totals', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $attendanceSession = AttendanceSession::factory()->create();

    $this->actingAs($admin);

    $this->from(route('attendance.show', $attendanceSession))
        ->put(route('attendance.entries.update', $attendanceSession), [
            'member_ids' => [999],
            'guest_count' => -1,
        ])
        ->assertRedirect(route('attendance.show', $attendanceSession))
        ->assertSessionHasErrors([
            'member_ids.0',
            'guest_count',
        ]);
});
