<?php

use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Models\Donation;
use App\Models\FinanceTransaction;
use App\Models\Fund;
use App\Models\Member;
use App\Models\OfferingBatch;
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

test('finance staff can review donations and giving summaries', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $general = Fund::factory()->create([
        'name' => 'General Fund',
        'sort_order' => 10,
    ]);
    $missions = Fund::factory()->create([
        'name' => 'Missions',
        'sort_order' => 20,
    ]);
    $member = Member::factory()->create([
        'first_name' => 'Maria',
        'middle_name' => null,
        'last_name' => 'Santos',
    ]);

    Donation::factory()->create([
        'fund_id' => $general->id,
        'member_id' => $member->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 2500,
        'given_at' => '2026-04-10',
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    Donation::factory()->create([
        'fund_id' => $missions->id,
        'member_id' => null,
        'donor_name' => 'Anonymous Family',
        'recorded_by_user_id' => $finance->id,
        'amount' => 750.75,
        'given_at' => '2026-04-11',
        'payment_method' => DonationPaymentMethod::BankTransfer->value,
        'payment_reference' => 'BNK-1001',
    ]);

    $this->actingAs($finance);

    $this->get(route('donations.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/donations/index')
            ->has('donations', 2)
            ->where('donations.0.donorName', 'Anonymous Family')
            ->where('donations.0.amountDisplay', 'PHP 750.75')
            ->where('counts.donations', 2)
            ->where('counts.totalAmountDisplay', 'PHP 3,250.75')
            ->where('counts.averageGiftDisplay', 'PHP 1,625.38')
            ->has('fundTotals', 2)
            ->where('fundTotals.0.name', 'General Fund')
            ->where('fundTotals.0.totalAmountDisplay', 'PHP 2,500.00')
            ->has('dateSummaries', 2)
            ->where('admin.can.donations', true)
            ->where('admin.can.manageDonations', true));
});

test('giving summaries include anonymous offering batches', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $fund = Fund::factory()->create([
        'name' => 'Tithes',
        'sort_order' => 10,
    ]);

    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 500,
        'given_at' => '2026-04-10',
        'payment_method' => DonationPaymentMethod::Online->value,
    ]);
    $transaction = FinanceTransaction::factory()->income()->create([
        'fund_id' => $fund->id,
        'amount' => 750,
        'transaction_date' => '2026-04-10',
        'direction' => FinanceTransactionDirection::Income->value,
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    OfferingBatch::factory()->create([
        'finance_transaction_id' => $transaction->id,
        'fund_id' => $fund->id,
        'amount' => 750,
        'service_date' => '2026-04-10',
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);

    $this->actingAs($finance);

    $this->get(route('donations.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('counts.donations', 1)
            ->where('counts.offeringBatches', 1)
            ->where('counts.totalAmountDisplay', 'PHP 1,250.00')
            ->where('fundTotals.0.offeringBatchCount', 1)
            ->where('fundTotals.0.totalAmountDisplay', 'PHP 1,250.00')
            ->where('dateSummaries.0.offeringBatchCount', 1)
            ->where('dateSummaries.0.totalAmountDisplay', 'PHP 1,250.00'));
});

test('non finance roles are blocked from donation routes', function () {
    $leader = User::factory()->create();
    $leader->assignRole(RoleName::MinistryLeader);

    $donation = Donation::factory()->create();

    $this->actingAs($leader);

    $this->get(route('donations.index'))->assertForbidden();
    $this->get(route('donations.create'))->assertForbidden();
    $this->post(route('donations.store'), [])->assertForbidden();
    $this->get(route('donations.show', $donation))->assertForbidden();
});

test('finance staff can record and review donations', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $fund = Fund::factory()->create(['name' => 'Building Fund']);
    $member = Member::factory()->create([
        'first_name' => 'Jose',
        'middle_name' => null,
        'last_name' => 'Reyes',
        'email' => 'jose@example.com',
    ]);

    $this->actingAs($finance);

    $this->post(route('donations.store'), [
        'fund_id' => $fund->id,
        'member_id' => $member->id,
        'amount' => '1500.50',
        'given_at' => '2026-04-12',
        'donor_name' => '',
        'payment_method' => DonationPaymentMethod::Check->value,
        'payment_reference' => 'CHK-204',
        'notes' => 'Designated giving envelope.',
    ])->assertRedirect();

    $donation = Donation::query()->firstOrFail();

    $this->assertDatabaseHas('donations', [
        'id' => $donation->id,
        'fund_id' => $fund->id,
        'member_id' => $member->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 1500.50,
        'payment_method' => DonationPaymentMethod::Check->value,
        'payment_reference' => 'CHK-204',
    ]);

    $this->get(route('donations.show', $donation))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/donations/show')
            ->where('donation.fundName', 'Building Fund')
            ->where('donation.donorName', 'Jose Reyes')
            ->where('donation.member.email', 'jose@example.com')
            ->where('donation.amountDisplay', 'PHP 1,500.50')
            ->where('donation.paymentReference', 'CHK-204')
            ->where('status', 'Donation recorded.'));
});

test('donation validation returns to the create flow', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $this->actingAs($finance);

    $this->from(route('donations.create'))
        ->post(route('donations.store'), [
            'fund_id' => 999,
            'member_id' => 999,
            'amount' => 0,
            'given_at' => '',
            'payment_method' => 'crypto',
            'payment_reference' => str_repeat('A', 256),
        ])
        ->assertRedirect(route('donations.create'))
        ->assertSessionHasErrors([
            'fund_id',
            'member_id',
            'amount',
            'given_at',
            'payment_method',
            'payment_reference',
        ]);
});
