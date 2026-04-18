<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\FinanceTransactionDirection;
use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\StoreExpenseRequest;
use App\Models\FinanceTransaction;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class FinanceExpenseController extends Controller
{
    public function create(FinanceController $financeController): Response
    {
        $this->authorize('create', FinanceTransaction::class);

        return Inertia::render('admin/finance/expenses/create', [
            'funds' => $financeController->fundOptions(),
            'expenseCategories' => $financeController->expenseCategoryOptions(),
            'paymentMethods' => $financeController->paymentMethods(),
        ]);
    }

    public function store(StoreExpenseRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $validated = $request->validated();
        $validated['direction'] = FinanceTransactionDirection::Expense->value;
        $validated['recorded_by_user_id'] = $request->user()?->id;

        $transaction = FinanceTransaction::query()->create($validated);

        $recordAuditLog->handle(
            $request->user(),
            'finance-expense.created',
            $transaction,
            "Recorded expense transaction #{$transaction->id}.",
            [],
            [
                'expense_category_id' => $transaction->expense_category_id,
                'amount' => (string) $transaction->amount,
                'transaction_date' => $transaction->transaction_date?->toDateString(),
                'description' => $transaction->description,
                'payee' => $transaction->payee,
                'payment_method' => $transaction->payment_method->value,
                'payment_reference' => $transaction->payment_reference,
            ],
            [],
            $request,
        );

        return to_route('finance.show', $transaction)
            ->with('status', 'Expense recorded.');
    }
}
