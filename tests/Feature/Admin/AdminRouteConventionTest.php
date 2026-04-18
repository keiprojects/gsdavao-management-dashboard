<?php

use App\Models\AttendanceSession;
use App\Models\Donation;
use App\Models\Event;
use App\Models\FinanceTransaction;
use App\Models\Household;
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

dataset('admin module pages', [
    ['members.index', '/admin/members', 'admin/members/index'],
    ['households.index', '/admin/households', 'admin/households/index'],
    ['attendance.index', '/admin/attendance', 'admin/attendance/index'],
    ['events.index', '/admin/events', 'admin/events/index'],
    ['ministries.index', '/admin/ministries', 'admin/ministries/index'],
    ['donations.index', '/admin/donations', 'admin/donations/index'],
    ['finance.index', '/admin/finance', 'admin/finance/index'],
    ['staff-users.index', '/admin/access/users', 'admin/access/users/index'],
    ['roles.index', '/admin/access/roles', 'admin/access/roles/index'],
    ['audit-logs.index', '/admin/access/audit-logs', 'admin/access/audit-logs/index'],
]);

test('guests are redirected from admin module routes', function (
    string $routeName,
) {
    $this->get(route($routeName))->assertRedirect(route('login'));
})->with('admin module pages');

test('super admins can visit admin module entrypoints', function (
    string $routeName,
    string $expectedPath,
    string $component,
) {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $this->actingAs($user);

    expect(route($routeName, absolute: false))->toBe($expectedPath);

    $this->get(route($routeName))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with('admin module pages');

test('super admins can visit the staff user edit page', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $staffUser = User::factory()->create();

    $this->actingAs($user);

    expect(route('staff-users.edit', $staffUser, absolute: false))
        ->toBe("/admin/access/users/{$staffUser->id}/edit");

    $this->get(route('staff-users.edit', $staffUser))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/access/users/edit'));
});

test('super admins can visit the full member route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $member = Member::factory()->create();

    $this->actingAs($user);

    expect(route('members.create', absolute: false))->toBe('/admin/members/create');
    expect(route('members.show', $member, absolute: false))->toBe("/admin/members/{$member->id}");
    expect(route('members.edit', $member, absolute: false))->toBe("/admin/members/{$member->id}/edit");

    $this->get(route('members.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/members/create'));
    $this->get(route('members.show', $member))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/members/show'));
    $this->get(route('members.edit', $member))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/members/edit'));
});

test('super admins can visit the full household route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $household = Household::factory()->create();

    $this->actingAs($user);

    expect(route('households.create', absolute: false))->toBe('/admin/households/create');
    expect(route('households.show', $household, absolute: false))->toBe("/admin/households/{$household->id}");
    expect(route('households.edit', $household, absolute: false))->toBe("/admin/households/{$household->id}/edit");

    $this->get(route('households.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/households/create'));
    $this->get(route('households.show', $household))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/households/show'));
    $this->get(route('households.edit', $household))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/households/edit'));
});

test('super admins can visit the attendance route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $attendanceSession = AttendanceSession::factory()->create();

    $this->actingAs($user);

    expect(route('attendance.create', absolute: false))->toBe('/admin/attendance/create');
    expect(route('attendance.show', $attendanceSession, absolute: false))->toBe("/admin/attendance/{$attendanceSession->id}");

    $this->get(route('attendance.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/attendance/create'));
    $this->get(route('attendance.show', $attendanceSession))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/attendance/show'));
});

test('super admins can visit the event route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $event = Event::factory()->create();

    $this->actingAs($user);

    expect(route('events.create', absolute: false))->toBe('/admin/events/create');
    expect(route('events.show', $event, absolute: false))->toBe("/admin/events/{$event->id}");
    expect(route('events.edit', $event, absolute: false))->toBe("/admin/events/{$event->id}/edit");

    $this->get(route('events.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/events/create'));
    $this->get(route('events.show', $event))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/events/show'));
    $this->get(route('events.edit', $event))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/events/edit'));
});

test('super admins can visit the ministry route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $ministry = Ministry::factory()->create();

    $this->actingAs($user);

    expect(route('ministries.create', absolute: false))->toBe('/admin/ministries/create');
    expect(route('ministries.show', $ministry, absolute: false))->toBe("/admin/ministries/{$ministry->id}");
    expect(route('ministries.edit', $ministry, absolute: false))->toBe("/admin/ministries/{$ministry->id}/edit");

    $this->get(route('ministries.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/ministries/create'));
    $this->get(route('ministries.show', $ministry))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/ministries/show'));
    $this->get(route('ministries.edit', $ministry))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/ministries/edit'));
});

test('super admins can visit the donation route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $donation = Donation::factory()->create();

    $this->actingAs($user);

    expect(route('donations.create', absolute: false))->toBe('/admin/donations/create');
    expect(route('donations.show', $donation, absolute: false))->toBe("/admin/donations/{$donation->id}");

    $this->get(route('donations.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/donations/create'));
    $this->get(route('donations.show', $donation))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/donations/show'));
});

test('super admins can visit the finance route set', function () {
    $user = User::factory()->create();
    $user->assignRole(RoleName::SuperAdmin);

    $transaction = FinanceTransaction::factory()->income()->create();

    $this->actingAs($user);

    expect(route('finance.create', absolute: false))->toBe('/admin/finance/create');
    expect(route('finance.offering-batches.create', absolute: false))->toBe('/admin/finance/offering-batches/create');
    expect(route('finance.expenses.create', absolute: false))->toBe('/admin/finance/expenses/create');
    expect(route('finance.expense-categories.create', absolute: false))->toBe('/admin/finance/expense-categories/create');
    expect(route('finance.show', $transaction, absolute: false))->toBe("/admin/finance/{$transaction->id}");

    $this->get(route('finance.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/finance/create'));
    $this->get(route('finance.offering-batches.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/finance/offering-batches/create'));
    $this->get(route('finance.expenses.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/finance/expenses/create'));
    $this->get(route('finance.expense-categories.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/finance/expense-categories/create'));
    $this->get(route('finance.show', $transaction))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page->component('admin/finance/show'));
});
