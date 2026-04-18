<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Actions\Finance\BuildFinanceSummary;
use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\FinanceFilterRequest;
use App\Http\Requests\Finance\StoreFinanceTransactionRequest;
use App\Models\ExpenseCategory;
use App\Models\FinanceTransaction;
use App\Models\Fund;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class FinanceController extends Controller
{
    public function index(FinanceFilterRequest $request, BuildFinanceSummary $buildFinanceSummary): Response
    {
        $filters = $request->filters();

        return Inertia::render('admin/finance/index', $buildFinanceSummary->handle(
            $filters['startDate'],
            $filters['endDate'],
        ));
    }

    public function create(): Response
    {
        $this->authorize('create', FinanceTransaction::class);

        return Inertia::render('admin/finance/create', [
            'transaction' => null,
            'funds' => $this->fundOptions(),
            'expenseCategories' => $this->expenseCategoryOptions(),
            'paymentMethods' => $this->paymentMethods(),
            'directions' => $this->directions(),
        ]);
    }

    public function store(StoreFinanceTransactionRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $validated = $request->validated();
        $validated['recorded_by_user_id'] = $request->user()?->id;

        $transaction = FinanceTransaction::query()->create($validated);

        $recordAuditLog->handle(
            $request->user(),
            'finance-transaction.created',
            $transaction,
            "Recorded {$transaction->direction->label()} finance transaction #{$transaction->id}.",
            [],
            $this->transactionAuditValues($transaction),
            [],
            $request,
        );

        return to_route('finance.show', $transaction)
            ->with('status', 'Finance transaction recorded.');
    }

    public function show(FinanceTransaction $financeTransaction): Response
    {
        $this->authorize('view', $financeTransaction);

        $financeTransaction->load([
            'fund:id,name',
            'expenseCategory:id,name',
            'recordedBy:id,name',
            'offeringBatch:id,finance_transaction_id,service_date,counted_by',
        ]);

        return Inertia::render('admin/finance/show', [
            'transaction' => $this->transactionDetail($financeTransaction),
            'status' => session('status'),
        ]);
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    public function fundOptions(): array
    {
        return Fund::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Fund $fund): array => [
                'id' => $fund->id,
                'name' => $fund->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    public function expenseCategoryOptions(): array
    {
        return ExpenseCategory::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (ExpenseCategory $category): array => [
                'id' => $category->id,
                'name' => $category->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public function paymentMethods(): array
    {
        return collect(DonationPaymentMethod::cases())
            ->map(fn (DonationPaymentMethod $method): array => [
                'value' => $method->value,
                'label' => $method->label(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public function directions(): array
    {
        return collect(FinanceTransactionDirection::cases())
            ->map(fn (FinanceTransactionDirection $direction): array => [
                'value' => $direction->value,
                'label' => $direction->label(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{id: int, direction: string, directionLabel: string, fundName: string|null, expenseCategoryName: string|null, amount: string, amountDisplay: string, signedAmountDisplay: string, transactionDate: string|null, description: string, paymentMethod: string, paymentMethodLabel: string, paymentReference: string|null, payee: string|null, notes: string|null, recordedByName: string|null, isOfferingBatch: bool, offeringBatchServiceDate: string|null, offeringBatchCountedBy: string|null, createdAt: string|null, updatedAt: string|null}
     */
    private function transactionDetail(FinanceTransaction $transaction): array
    {
        $amount = (float) $transaction->amount;
        $isExpense = $transaction->direction === FinanceTransactionDirection::Expense;

        return [
            'id' => $transaction->id,
            'direction' => $transaction->direction->value,
            'directionLabel' => $transaction->direction->label(),
            'fundName' => $transaction->fund?->name,
            'expenseCategoryName' => $transaction->expenseCategory?->name,
            'amount' => number_format($amount, 2, '.', ''),
            'amountDisplay' => 'PHP '.number_format($amount, 2),
            'signedAmountDisplay' => ($isExpense ? '-' : '+').'PHP '.number_format($amount, 2),
            'transactionDate' => $transaction->transaction_date?->toDateString(),
            'description' => $transaction->description,
            'paymentMethod' => $transaction->payment_method->value,
            'paymentMethodLabel' => $transaction->payment_method->label(),
            'paymentReference' => $transaction->payment_reference,
            'payee' => $transaction->payee,
            'notes' => $transaction->notes,
            'recordedByName' => $transaction->recordedBy?->name,
            'isOfferingBatch' => $transaction->offeringBatch !== null,
            'offeringBatchServiceDate' => $transaction->offeringBatch?->service_date?->toDateString(),
            'offeringBatchCountedBy' => $transaction->offeringBatch?->counted_by,
            'createdAt' => $transaction->created_at?->toDateString(),
            'updatedAt' => $transaction->updated_at?->toDateString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function transactionAuditValues(FinanceTransaction $transaction): array
    {
        return [
            'direction' => $transaction->direction->value,
            'fund_id' => $transaction->fund_id,
            'expense_category_id' => $transaction->expense_category_id,
            'recorded_by_user_id' => $transaction->recorded_by_user_id,
            'amount' => (string) $transaction->amount,
            'transaction_date' => $transaction->transaction_date?->toDateString(),
            'description' => $transaction->description,
            'payment_method' => $transaction->payment_method->value,
            'payment_reference' => $transaction->payment_reference,
            'payee' => $transaction->payee,
        ];
    }
}
