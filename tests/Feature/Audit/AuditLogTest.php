<?php

use App\DonationPaymentMethod;
use App\MemberStatus;
use App\RoleName;
use App\Models\AuditLog;
use App\Models\Fund;
use App\Models\Household;
use App\Models\Member;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\AccessControlSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    $this->seed(AccessControlSeeder::class);
});

test('church admins can review recent audit logs', function () {
    $admin = User::factory()->create([
        'name' => 'Audit Admin',
        'email' => 'audit-admin@example.test',
    ]);
    $admin->assignRole(RoleName::ChurchAdmin);

    $member = Member::factory()->create([
        'first_name' => 'Lina',
        'last_name' => 'Santos',
    ]);

    AuditLog::factory()->create([
        'user_id' => $admin->id,
        'action' => 'member.updated',
        'auditable_type' => $member->getMorphClass(),
        'auditable_id' => $member->id,
        'summary' => 'Updated member profile for Lina Santos.',
        'old_values' => ['preferred_name' => null],
        'new_values' => ['preferred_name' => 'Lin'],
        'ip_address' => '127.0.0.1',
    ]);

    $this->actingAs($admin);

    $this->get(route('audit-logs.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/access/audit-logs/index')
            ->has('auditLogs', 1)
            ->where('auditLogs.0.summary', 'Updated member profile for Lina Santos.')
            ->where('auditLogs.0.actorName', 'Audit Admin')
            ->where('auditLogs.0.subjectType', 'Member')
            ->where('auditLogs.0.subjectId', $member->id)
            ->where('auditLogs.0.changes.0.field', 'Preferred Name')
            ->where('auditLogs.0.changes.0.oldValue', 'Not recorded')
            ->where('auditLogs.0.changes.0.newValue', 'Lin')
            ->where('counts.total', 1)
            ->where('admin.can.auditLogs', true));
});

test('users without audit permission cannot review audit logs', function () {
    $viewer = User::factory()->create();
    $viewer->assignRole(RoleName::Viewer);

    $this->actingAs($viewer);

    $this->get(route('audit-logs.index'))->assertForbidden();
});

test('sensitive admin workflows write audit records', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::ChurchAdmin);

    $oldHousehold = Household::factory()->create();
    $newHousehold = Household::factory()->create();
    $member = Member::factory()->for($oldHousehold)->create([
        'first_name' => 'Marco',
        'last_name' => 'Reyes',
        'preferred_name' => null,
        'membership_status' => MemberStatus::Active,
    ]);

    $fund = Fund::factory()->create();
    $targetStaffUser = User::factory()->create(['name' => 'Finance Staff']);
    $targetStaffUser->assignRole(RoleName::Viewer);
    $financeRole = Role::query()
        ->where('name', RoleName::Finance->value)
        ->firstOrFail();

    $this->actingAs($admin);

    $this->patch(route('members.update', $member), [
        'first_name' => 'Marco',
        'middle_name' => null,
        'last_name' => 'Reyes',
        'preferred_name' => 'Marc',
        'email' => 'marco@example.test',
        'phone' => '09999999999',
        'birth_date' => '1998-09-01',
        'membership_status' => MemberStatus::Visitor->value,
        'household_id' => $newHousehold->id,
    ])->assertRedirect(route('members.show', $member));

    $this->post(route('donations.store'), [
        'fund_id' => $fund->id,
        'member_id' => $member->id,
        'amount' => '1500.50',
        'given_at' => '2026-04-12',
        'donor_name' => '',
        'payment_method' => DonationPaymentMethod::Cash->value,
        'payment_reference' => 'ENV-204',
        'notes' => 'Sunday envelope.',
    ])->assertRedirect();

    $this->patch(route('staff-users.update', $targetStaffUser), [
        'roles' => [$financeRole->id],
    ])->assertRedirect(route('staff-users.edit', $targetStaffUser));

    $memberAuditLog = AuditLog::query()
        ->where('action', 'member.updated')
        ->firstOrFail();
    $donationAuditLog = AuditLog::query()
        ->where('action', 'donation.created')
        ->firstOrFail();
    $roleAuditLog = AuditLog::query()
        ->where('action', 'staff_roles.updated')
        ->firstOrFail();

    expect($memberAuditLog->old_values['preferred_name'])->toBeNull();
    expect($memberAuditLog->new_values['preferred_name'])->toBe('Marc');
    expect($memberAuditLog->old_values['household_id'])->toBe($oldHousehold->id);
    expect($memberAuditLog->new_values['household_id'])->toBe($newHousehold->id);
    expect($donationAuditLog->new_values['amount'])->toBe('1500.50');
    expect($donationAuditLog->new_values['payment_reference'])->toBe('ENV-204');
    expect($roleAuditLog->old_values['role_names'])->toBe([RoleName::Viewer->value]);
    expect($roleAuditLog->new_values['role_names'])->toBe([RoleName::Finance->value]);
});
