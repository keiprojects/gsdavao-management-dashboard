<?php

use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Models\Donation;
use App\Models\ExpenseCategory;
use App\Models\FinanceTransaction;
use App\Models\Fund;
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

test('finance staff can review ledger entries and summary totals', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $fund = Fund::factory()->create(['name' => 'General Fund']);
    $category = ExpenseCategory::factory()->create(['name' => 'Facilities']);

    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 250,
        'given_at' => '2026-04-14',
        'payment_method' => DonationPaymentMethod::Online->value,
    ]);
    FinanceTransaction::factory()->income()->create([
        'fund_id' => $fund->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 1000,
        'transaction_date' => '2026-04-15',
        'description' => 'Facility use income',
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    FinanceTransaction::factory()->expense()->create([
        'expense_category_id' => $category->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 300,
        'transaction_date' => '2026-04-16',
        'description' => 'Light repair',
        'payee' => 'Davao Electrical',
        'payment_method' => DonationPaymentMethod::BankTransfer->value,
    ]);
    $offeringTransaction = FinanceTransaction::factory()->income()->create([
        'fund_id' => $fund->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 500,
        'transaction_date' => '2026-04-17',
        'description' => 'Sunday offering batch',
        'payment_method' => DonationPaymentMethod::Cash->value,
    ]);
    OfferingBatch::factory()->create([
        'finance_transaction_id' => $offeringTransaction->id,
        'fund_id' => $fund->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 500,
        'service_date' => '2026-04-17',
        'payment_method' => DonationPaymentMethod::Cash->value,
        'counted_by' => 'Finance Team',
    ]);

    $this->actingAs($finance);

    $this->get(route('finance.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/finance/index')
            ->has('transactions', 3)
            ->where('counts.transactions', 3)
            ->where('counts.incomeTransactions', 2)
            ->where('counts.expenseTransactions', 1)
            ->where('counts.offeringBatches', 1)
            ->where('counts.totalIncomeDisplay', 'PHP 1,750.00')
            ->where('counts.totalExpensesDisplay', 'PHP 300.00')
            ->where('counts.netMovementDisplay', 'PHP 1,450.00')
            ->where('counts.totalGivingDisplay', 'PHP 750.00')
            ->where('fundTotals.0.incomeAmountDisplay', 'PHP 1,750.00')
            ->where('fundTotals.0.offeringAmount', '500.00')
            ->where('expenseTotals.0.name', 'Facilities')
            ->where('expenseTotals.0.totalAmountDisplay', 'PHP 300.00')
            ->where('offeringBatches.0.amountDisplay', 'PHP 500.00')
            ->where('admin.can.finance', true)
            ->where('admin.can.manageFinance', true));
});

test('non finance roles are blocked from finance routes', function () {
    $leader = User::factory()->create();
    $leader->assignRole(RoleName::MinistryLeader);

    $transaction = FinanceTransaction::factory()->income()->create();

    $this->actingAs($leader);

    $this->get(route('finance.index'))->assertForbidden();
    $this->get(route('finance.create'))->assertForbidden();
    $this->post(route('finance.store'), [])->assertForbidden();
    $this->get(route('finance.offering-batches.create'))->assertForbidden();
    $this->post(route('finance.offering-batches.store'), [])->assertForbidden();
    $this->get(route('finance.expenses.create'))->assertForbidden();
    $this->post(route('finance.expenses.store'), [])->assertForbidden();
    $this->get(route('finance.expense-categories.create'))->assertForbidden();
    $this->post(route('finance.expense-categories.store'), [])->assertForbidden();
    $this->get(route('finance.show', $transaction))->assertForbidden();
});

test('finance staff can add expense categories from finance', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $this->actingAs($finance);

    $this->get(route('finance.expense-categories.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/finance/expense-categories/create'));

    $this->from(route('finance.expense-categories.create'))
        ->post(route('finance.expense-categories.store'), [
            'name' => 'Utilities',
            'description' => 'Electricity, water, and internet.',
        ])
        ->assertRedirect(route('finance.expenses.create'));

    $this->assertDatabaseHas('expense_categories', [
        'name' => 'Utilities',
        'description' => 'Electricity, water, and internet.',
        'is_active' => true,
    ]);

    $this->get(route('finance.expenses.create'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('expenseCategories.0.name', 'Utilities'));
});

test('finance staff can record income and expenses', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $fund = Fund::factory()->create(['name' => 'Missions']);
    $category = ExpenseCategory::factory()->create(['name' => 'Ministry Programs']);

    $this->actingAs($finance);

    $this->post(route('finance.store'), [
        'direction' => FinanceTransactionDirection::Income->value,
        'fund_id' => $fund->id,
        'amount' => '1250.50',
        'transaction_date' => '2026-04-12',
        'description' => 'Facility rental income',
        'payment_method' => DonationPaymentMethod::Cash->value,
        'payment_reference' => 'FIN-100',
    ])->assertRedirect();

    $income = FinanceTransaction::query()
        ->where('description', 'Facility rental income')
        ->firstOrFail();

    $this->assertDatabaseHas('finance_transactions', [
        'id' => $income->id,
        'direction' => FinanceTransactionDirection::Income->value,
        'fund_id' => $fund->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 1250.50,
        'payment_reference' => 'FIN-100',
    ]);

    $this->post(route('finance.expenses.store'), [
        'fund_id' => $fund->id,
        'expense_category_id' => $category->id,
        'amount' => '400.25',
        'transaction_date' => '2026-04-13',
        'description' => 'Youth event supplies',
        'payment_method' => DonationPaymentMethod::BankTransfer->value,
        'payment_reference' => 'EXP-220',
        'payee' => 'Supply Store',
        'notes' => 'Program materials.',
    ])->assertRedirect();

    $expense = FinanceTransaction::query()
        ->where('description', 'Youth event supplies')
        ->firstOrFail();

    $this->assertDatabaseHas('finance_transactions', [
        'id' => $expense->id,
        'direction' => FinanceTransactionDirection::Expense->value,
        'expense_category_id' => $category->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 400.25,
        'payee' => 'Supply Store',
    ]);

    $this->get(route('finance.show', $expense))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/finance/show')
            ->where('transaction.direction', 'expense')
            ->where('transaction.expenseCategoryName', 'Ministry Programs')
            ->where('transaction.signedAmountDisplay', '-PHP 400.25')
            ->where('transaction.payee', 'Supply Store')
            ->where('status', 'Expense recorded.'));
});

test('finance staff can record anonymous Sunday offering batches as ledger income', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $fund = Fund::factory()->create(['name' => 'Tithes']);

    $this->actingAs($finance);

    $this->post(route('finance.offering-batches.store'), [
        'fund_id' => $fund->id,
        'service_date' => '2026-04-19',
        'amount' => '3400.75',
        'payment_method' => DonationPaymentMethod::Cash->value,
        'counted_by' => 'Ana and Mark',
        'payment_reference' => 'SUN-0419',
    ])->assertRedirect();

    $batch = OfferingBatch::query()->firstOrFail();
    $transaction = $batch->financeTransaction;

    $this->assertDatabaseHas('offering_batches', [
        'id' => $batch->id,
        'fund_id' => $fund->id,
        'recorded_by_user_id' => $finance->id,
        'amount' => 3400.75,
        'counted_by' => 'Ana and Mark',
    ]);
    $this->assertDatabaseHas('finance_transactions', [
        'id' => $transaction->id,
        'direction' => FinanceTransactionDirection::Income->value,
        'fund_id' => $fund->id,
        'amount' => 3400.75,
        'description' => 'Sunday offering batch',
    ]);

    expect($batch->member_id ?? null)->toBeNull();

    $this->get(route('finance.show', $transaction))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('transaction.isOfferingBatch', true)
            ->where('transaction.offeringBatchServiceDate', '2026-04-19')
            ->where('status', 'Offering batch recorded.'));
});

test('finance date filters affect summary totals', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $fund = Fund::factory()->create();

    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 100,
        'given_at' => '2026-04-05',
    ]);
    Donation::factory()->create([
        'fund_id' => $fund->id,
        'amount' => 999,
        'given_at' => '2026-03-05',
    ]);
    FinanceTransaction::factory()->income()->create([
        'fund_id' => $fund->id,
        'amount' => 250,
        'transaction_date' => '2026-04-10',
    ]);
    FinanceTransaction::factory()->expense()->create([
        'amount' => 50,
        'transaction_date' => '2026-04-11',
    ]);
    FinanceTransaction::factory()->expense()->create([
        'amount' => 500,
        'transaction_date' => '2026-05-11',
    ]);

    $this->actingAs($finance);

    $this->get(route('finance.index', [
        'start_date' => '2026-04-01',
        'end_date' => '2026-04-30',
    ]))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.rangeLabel', 'Apr 1, 2026 to Apr 30, 2026')
            ->where('counts.totalIncomeDisplay', 'PHP 350.00')
            ->where('counts.totalExpensesDisplay', 'PHP 50.00')
            ->where('counts.netMovementDisplay', 'PHP 300.00')
            ->has('transactions', 2));
});

test('finance validation returns to the relevant create flow', function () {
    $finance = User::factory()->create();
    $finance->assignRole(RoleName::Finance);

    $this->actingAs($finance);

    $this->from(route('finance.create'))
        ->post(route('finance.store'), [
            'direction' => 'sideways',
            'amount' => 0,
            'transaction_date' => '',
            'description' => '',
            'payment_method' => 'crypto',
        ])
        ->assertRedirect(route('finance.create'))
        ->assertSessionHasErrors(['direction', 'amount', 'transaction_date', 'description', 'payment_method']);

    $this->from(route('finance.offering-batches.create'))
        ->post(route('finance.offering-batches.store'), [
            'fund_id' => 999,
            'service_date' => '',
            'amount' => 0,
            'payment_method' => 'crypto',
        ])
        ->assertRedirect(route('finance.offering-batches.create'))
        ->assertSessionHasErrors(['fund_id', 'service_date', 'amount', 'payment_method']);

    $this->from(route('finance.expense-categories.create'))
        ->post(route('finance.expense-categories.store'), [
            'name' => '',
            'description' => str_repeat('A', 2001),
        ])
        ->assertRedirect(route('finance.expense-categories.create'))
        ->assertSessionHasErrors(['name', 'description']);
});
