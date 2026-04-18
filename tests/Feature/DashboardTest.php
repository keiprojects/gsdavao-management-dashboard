<?php

use App\Actions\Dashboard\BuildDashboardReport;
use App\AttendanceSessionType;
use App\DonationPaymentMethod;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Donation;
use App\Models\Event;
use App\Models\FinanceTransaction;
use App\Models\Fund;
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

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));

    $response
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard/index')
            ->has('metrics', 5)
            ->where('metrics.0.key', 'members')
            ->where('metrics.0.href', route('members.index'))
            ->where('metrics.0.value', '0')
            ->where('metrics.1.value', '0')
            ->where('metrics.3.key', 'donations')
            ->where('metrics.3.value', 'Restricted')
            ->where('metrics.3.isRestricted', true)
            ->where('metrics.4.key', 'finance')
            ->where('metrics.4.value', 'Restricted')
            ->where('metrics.4.isRestricted', true)
            ->where('filters.startDate', null)
            ->where('filters.endDate', null)
            ->where('filters.rangeLabel', 'all available data')
            ->has('attendanceTrend', 0)
            ->has('upcomingEvents', 0)
            ->has('reminders')
            ->where('admin.can.members', false)
            ->where('admin.can.manageMembers', false)
            ->where('admin.can.access', false)
            ->where('admin.can.manageDonations', false)
            ->where('admin.can.finance', false)
            ->where('admin.can.manageFinance', false)
            ->where('admin.can.manageHouseholds', false)
            ->where('admin.can.manageStaffUsers', false));
});

test('dashboard shared capability props reflect the assigned role permissions', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::Finance);

    $this->actingAs($user);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('admin.can.members', false)
            ->where('admin.can.manageMembers', false)
            ->where('admin.can.households', false)
            ->where('admin.can.manageHouseholds', false)
            ->where('admin.can.attendance', false)
            ->where('admin.can.manageAttendance', false)
            ->where('admin.can.events', false)
            ->where('admin.can.manageEvents', false)
            ->where('admin.can.donations', true)
            ->where('admin.can.manageDonations', true)
            ->where('admin.can.finance', true)
            ->where('admin.can.manageFinance', true)
            ->where('admin.can.access', false)
            ->where('admin.can.manageStaffUsers', false)
            ->where('admin.can.manageRoles', false));
});

test('dashboard uses live donation totals when giving records exist', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    $fund = Fund::factory()->create();

    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 1000,
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 250.50,
        'payment_method' => DonationPaymentMethod::Online->value,
    ]);

    $this->actingAs($user);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.3.key', 'donations')
            ->where('metrics.3.value', 'PHP 1,250.50')
            ->where('metrics.3.isRestricted', false));
});

test('dashboard uses restricted finance net movement for authorized users only', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $fund = Fund::factory()->create();

    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 500,
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    FinanceTransaction::factory()->income()->create([
        'fund_id' => $fund->id,
        'amount' => 1000,
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    FinanceTransaction::factory()->expense()->create([
        'amount' => 300,
        'payment_method' => DonationPaymentMethod::BankTransfer->value,
    ]);

    $this->actingAs($finance);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.4.key', 'finance')
            ->where('metrics.4.value', 'PHP 1,200.00')
            ->where('metrics.4.isRestricted', false));

    $this->actingAs($viewer);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.4.key', 'finance')
            ->where('metrics.4.value', 'Restricted')
            ->where('metrics.4.isRestricted', true));
});

test('dashboard uses live people totals when member and household records exist', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    $household = Household::factory()->create();
    Member::factory()->count(3)->for($household)->create();
    Member::factory()->create();

    $this->actingAs($user);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.0.value', '4')
            ->where('metrics.1.value', '1'));
});

test('dashboard report does not duplicate people total count queries without a date window', function () {
    $user = User::factory()->create();

    DB::flushQueryLog();
    DB::enableQueryLog();

    app(BuildDashboardReport::class)->handle($user, null, null);

    $queryCounts = collect(DB::getQueryLog())
        ->pluck('query')
        ->countBy();

    DB::disableQueryLog();

    expect($queryCounts->get('select count(*) as aggregate from "members"', 0))->toBe(1)
        ->and($queryCounts->get('select count(*) as aggregate from "households"', 0))->toBe(1);
});

test('dashboard uses live attendance totals when entries exist', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    $attendanceSession = AttendanceSession::factory()->create([
        'session_type' => AttendanceSessionType::WorshipService->value,
    ]);
    $members = Member::factory()->count(2)->create();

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
        ->guestEntry(4)
        ->create(['attendance_session_id' => $attendanceSession->id]);

    $this->actingAs($user);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.2.key', 'attendance')
            ->where('metrics.2.value', '6')
            ->has('attendanceTrend', 1)
            ->where('attendanceTrend.0.totalAttendance', 6)
            ->where('attendanceTrend.0.memberCount', 2)
            ->where('attendanceTrend.0.guestCount', 4));
});

test('dashboard uses live upcoming event totals when events exist', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    Event::factory()->create(['starts_at' => now()->addDay()]);
    Event::factory()->create(['starts_at' => now()->addWeek()]);
    Event::factory()->create(['starts_at' => now()->subWeek()]);

    $this->actingAs($user);

    $this->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->has('upcomingEvents', 2));
});

test('dashboard metrics and widgets respond to selected date ranges', function () {
    $this->travelTo(now()->setDate(2026, 4, 1)->startOfDay());

    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    $fund = Fund::factory()->create();
    $members = Member::factory()->count(2)->create();

    $includedSession = AttendanceSession::factory()->create([
        'name' => 'April Worship',
        'session_date' => '2026-04-12',
    ]);
    AttendanceEntry::factory()
        ->memberEntry()
        ->create([
            'attendance_session_id' => $includedSession->id,
            'member_id' => $members[0]->id,
        ]);
    AttendanceEntry::factory()
        ->guestEntry(4)
        ->create(['attendance_session_id' => $includedSession->id]);

    $excludedSession = AttendanceSession::factory()->create([
        'name' => 'March Worship',
        'session_date' => '2026-03-15',
    ]);
    AttendanceEntry::factory()
        ->memberEntry()
        ->create([
            'attendance_session_id' => $excludedSession->id,
            'member_id' => $members[1]->id,
        ]);

    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 1000,
        'given_at' => '2026-04-10',
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 999,
        'given_at' => '2026-03-10',
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);

    Event::factory()->create([
        'name' => 'April Outreach',
        'starts_at' => '2026-04-20 09:00:00',
    ]);
    Event::factory()->create([
        'name' => 'May Outreach',
        'starts_at' => '2026-05-02 09:00:00',
    ]);

    $this->actingAs($user);

    $this->get(route('dashboard', [
        'start_date' => '2026-04-01',
        'end_date' => '2026-04-30',
    ]))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.startDate', '2026-04-01')
            ->where('filters.endDate', '2026-04-30')
            ->where('filters.rangeLabel', 'Apr 1, 2026 to Apr 30, 2026')
            ->where('metrics.2.value', '5')
            ->where('metrics.3.value', 'PHP 1,000.00')
            ->where('metrics.4.value', 'PHP 1,000.00')
            ->has('attendanceTrend', 1)
            ->where('attendanceTrend.0.label', '2026-04-12')
            ->where('attendanceTrend.0.totalAttendance', 5)
            ->has('upcomingEvents', 1)
            ->where('upcomingEvents.0.name', 'April Outreach'));
});

test('dashboard date range validation rejects invalid windows', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::ChurchAdmin);

    $this->actingAs($user);

    $this->from(route('dashboard'))
        ->get(route('dashboard', [
            'start_date' => '2026-04-30',
            'end_date' => '2026-04-01',
        ]))
        ->assertRedirect(route('dashboard'))
        ->assertSessionHasErrors('end_date');
});
