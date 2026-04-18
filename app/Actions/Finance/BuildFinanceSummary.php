<?php

namespace App\Actions\Finance;

use App\FinanceTransactionDirection;
use App\Models\Donation;
use App\Models\ExpenseCategory;
use App\Models\FinanceTransaction;
use App\Models\Fund;
use App\Models\OfferingBatch;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class BuildFinanceSummary
{
    /**
     * @return array{
     *     filters: array{startDate: string|null, endDate: string|null, rangeLabel: string},
     *     transactions: list<array{id: int, direction: string, directionLabel: string, fundName: string|null, expenseCategoryName: string|null, amount: string, amountDisplay: string, signedAmountDisplay: string, transactionDate: string|null, description: string, paymentMethod: string, paymentMethodLabel: string, paymentReference: string|null, payee: string|null, recordedByName: string|null, isOfferingBatch: bool}>,
     *     offeringBatches: list<array{id: int, fundName: string, amountDisplay: string, serviceDate: string|null, countedBy: string|null, paymentReference: string|null, recordedByName: string|null}>,
     *     counts: array{transactions: int, incomeTransactions: int, expenseTransactions: int, offeringBatches: int, expenseCategories: int, totalIncome: string, totalIncomeDisplay: string, totalExpenses: string, totalExpensesDisplay: string, netMovement: string, netMovementDisplay: string, totalGiving: string, totalGivingDisplay: string},
     *     fundTotals: list<array{id: int, name: string, incomeAmount: string, incomeAmountDisplay: string, donationAmount: string, offeringAmount: string, ledgerAmount: string}>,
     *     expenseTotals: list<array{id: int, name: string, transactionCount: int, totalAmount: string, totalAmountDisplay: string}>,
     *     dateSummaries: list<array{label: string, incomeAmount: string, incomeAmountDisplay: string, expenseAmount: string, expenseAmountDisplay: string, netAmount: string, netAmountDisplay: string}>
     * }
     */
    public function handle(?string $startDate = null, ?string $endDate = null, int $transactionLimit = 10): array
    {
        $start = $this->dateStart($startDate);
        $end = $this->dateEnd($endDate);

        $transactions = $this->transactionsInWindow($start, $end);
        $donations = $this->donationsInWindow($start, $end);
        $offeringBatches = $this->offeringBatchesInWindow($start, $end);

        $ledgerIncome = (float) (clone $transactions)
            ->where('direction', FinanceTransactionDirection::Income->value)
            ->sum('amount');
        $ledgerExpenses = (float) (clone $transactions)
            ->where('direction', FinanceTransactionDirection::Expense->value)
            ->sum('amount');
        $donationIncome = (float) $donations->sum('amount');
        $offeringIncome = (float) $offeringBatches->sum('amount');
        $totalIncome = $donationIncome + $ledgerIncome;
        $totalGiving = $donationIncome + $offeringIncome;

        return [
            'filters' => [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'rangeLabel' => $this->rangeLabel($start, $end),
            ],
            'transactions' => (clone $transactions)
                ->with(['fund:id,name', 'expenseCategory:id,name', 'recordedBy:id,name', 'offeringBatch:id,finance_transaction_id'])
                ->orderByDesc('transaction_date')
                ->orderByDesc('id')
                ->limit($transactionLimit)
                ->get()
                ->map(fn (FinanceTransaction $transaction): array => $this->transactionListItem($transaction))
                ->values()
                ->all(),
            'offeringBatches' => (clone $offeringBatches)
                ->with(['fund:id,name', 'recordedBy:id,name'])
                ->orderByDesc('service_date')
                ->orderByDesc('id')
                ->limit(6)
                ->get()
                ->map(fn (OfferingBatch $batch): array => $this->offeringBatchListItem($batch))
                ->values()
                ->all(),
            'counts' => [
                'transactions' => (clone $transactions)->count(),
                'incomeTransactions' => (clone $transactions)->where('direction', FinanceTransactionDirection::Income->value)->count(),
                'expenseTransactions' => (clone $transactions)->where('direction', FinanceTransactionDirection::Expense->value)->count(),
                'offeringBatches' => (clone $offeringBatches)->count(),
                'expenseCategories' => ExpenseCategory::query()->count(),
                'totalIncome' => $this->decimal($totalIncome),
                'totalIncomeDisplay' => $this->money($totalIncome),
                'totalExpenses' => $this->decimal($ledgerExpenses),
                'totalExpensesDisplay' => $this->money($ledgerExpenses),
                'netMovement' => $this->decimal($totalIncome - $ledgerExpenses),
                'netMovementDisplay' => $this->money($totalIncome - $ledgerExpenses),
                'totalGiving' => $this->decimal($totalGiving),
                'totalGivingDisplay' => $this->money($totalGiving),
            ],
            'fundTotals' => $this->fundTotals($start, $end),
            'expenseTotals' => $this->expenseTotals($start, $end),
            'dateSummaries' => $this->dateSummaries($start, $end),
        ];
    }

    public function totalIncome(?string $startDate = null, ?string $endDate = null): float
    {
        $start = $this->dateStart($startDate);
        $end = $this->dateEnd($endDate);

        return (float) $this->donationsInWindow($start, $end)->sum('amount')
            + (float) $this->transactionsInWindow($start, $end)
                ->where('direction', FinanceTransactionDirection::Income->value)
                ->sum('amount');
    }

    public function totalExpenses(?string $startDate = null, ?string $endDate = null): float
    {
        return (float) $this->transactionsInWindow($this->dateStart($startDate), $this->dateEnd($endDate))
            ->where('direction', FinanceTransactionDirection::Expense->value)
            ->sum('amount');
    }

    public function netMovement(?string $startDate = null, ?string $endDate = null): float
    {
        return $this->totalIncome($startDate, $endDate) - $this->totalExpenses($startDate, $endDate);
    }

    private function transactionsInWindow(?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        return $this->applyDateWindow(FinanceTransaction::query(), 'transaction_date', $start, $end);
    }

    private function donationsInWindow(?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        return $this->applyDateWindow(Donation::query(), 'given_at', $start, $end);
    }

    private function offeringBatchesInWindow(?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        return $this->applyDateWindow(OfferingBatch::query(), 'service_date', $start, $end);
    }

    /**
     * @return array{id: int, direction: string, directionLabel: string, fundName: string|null, expenseCategoryName: string|null, amount: string, amountDisplay: string, signedAmountDisplay: string, transactionDate: string|null, description: string, paymentMethod: string, paymentMethodLabel: string, paymentReference: string|null, payee: string|null, recordedByName: string|null, isOfferingBatch: bool}
     */
    private function transactionListItem(FinanceTransaction $transaction): array
    {
        $amount = (float) $transaction->amount;
        $isExpense = $transaction->direction === FinanceTransactionDirection::Expense;

        return [
            'id' => $transaction->id,
            'direction' => $transaction->direction->value,
            'directionLabel' => $transaction->direction->label(),
            'fundName' => $transaction->fund?->name,
            'expenseCategoryName' => $transaction->expenseCategory?->name,
            'amount' => $this->decimal($amount),
            'amountDisplay' => $this->money($amount),
            'signedAmountDisplay' => ($isExpense ? '-' : '+').$this->money($amount),
            'transactionDate' => $transaction->transaction_date?->toDateString(),
            'description' => $transaction->description,
            'paymentMethod' => $transaction->payment_method->value,
            'paymentMethodLabel' => $transaction->payment_method->label(),
            'paymentReference' => $transaction->payment_reference,
            'payee' => $transaction->payee,
            'recordedByName' => $transaction->recordedBy?->name,
            'isOfferingBatch' => $transaction->offeringBatch !== null,
        ];
    }

    /**
     * @return array{id: int, fundName: string, amountDisplay: string, serviceDate: string|null, countedBy: string|null, paymentReference: string|null, recordedByName: string|null}
     */
    private function offeringBatchListItem(OfferingBatch $batch): array
    {
        return [
            'id' => $batch->id,
            'fundName' => $batch->fund?->name ?? 'Removed fund',
            'amountDisplay' => $this->money((float) $batch->amount),
            'serviceDate' => $batch->service_date?->toDateString(),
            'countedBy' => $batch->counted_by,
            'paymentReference' => $batch->payment_reference,
            'recordedByName' => $batch->recordedBy?->name,
        ];
    }

    /**
     * @return list<array{id: int, name: string, incomeAmount: string, incomeAmountDisplay: string, donationAmount: string, offeringAmount: string, ledgerAmount: string}>
     */
    private function fundTotals(?CarbonImmutable $start, ?CarbonImmutable $end): array
    {
        $donations = $this->donationsInWindow($start, $end)
            ->selectRaw('fund_id, sum(amount) as total_amount')
            ->groupBy('fund_id')
            ->pluck('total_amount', 'fund_id');
        $ledger = $this->transactionsInWindow($start, $end)
            ->where('direction', FinanceTransactionDirection::Income->value)
            ->whereNotNull('fund_id')
            ->selectRaw('fund_id, sum(amount) as total_amount')
            ->groupBy('fund_id')
            ->pluck('total_amount', 'fund_id');
        $offerings = $this->offeringBatchesInWindow($start, $end)
            ->selectRaw('fund_id, sum(amount) as total_amount')
            ->groupBy('fund_id')
            ->pluck('total_amount', 'fund_id');

        return Fund::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'sort_order'])
            ->map(function (Fund $fund) use ($donations, $ledger, $offerings): array {
                $donationTotal = (float) ($donations->get($fund->id) ?? 0);
                $ledgerTotal = (float) ($ledger->get($fund->id) ?? 0);
                $offeringTotal = (float) ($offerings->get($fund->id) ?? 0);
                $incomeTotal = $donationTotal + $ledgerTotal;

                return [
                    'id' => $fund->id,
                    'name' => $fund->name,
                    'incomeAmount' => $this->decimal($incomeTotal),
                    'incomeAmountDisplay' => $this->money($incomeTotal),
                    'donationAmount' => $this->decimal($donationTotal),
                    'offeringAmount' => $this->decimal($offeringTotal),
                    'ledgerAmount' => $this->decimal($ledgerTotal),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, transactionCount: int, totalAmount: string, totalAmountDisplay: string}>
     */
    private function expenseTotals(?CarbonImmutable $start, ?CarbonImmutable $end): array
    {
        $totals = $this->transactionsInWindow($start, $end)
            ->where('direction', FinanceTransactionDirection::Expense->value)
            ->whereNotNull('expense_category_id')
            ->selectRaw('expense_category_id, count(*) as transaction_count, sum(amount) as total_amount')
            ->groupBy('expense_category_id')
            ->get()
            ->keyBy('expense_category_id');

        return ExpenseCategory::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'sort_order'])
            ->map(function (ExpenseCategory $category) use ($totals): array {
                $row = $totals->get($category->id);
                $total = (float) ($row?->total_amount ?? 0);

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'transactionCount' => (int) ($row?->transaction_count ?? 0),
                    'totalAmount' => $this->decimal($total),
                    'totalAmountDisplay' => $this->money($total),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array{label: string, incomeAmount: string, incomeAmountDisplay: string, expenseAmount: string, expenseAmountDisplay: string, netAmount: string, netAmountDisplay: string}>
     */
    private function dateSummaries(?CarbonImmutable $start, ?CarbonImmutable $end): array
    {
        $summaries = collect();

        $this->donationsInWindow($start, $end)
            ->selectRaw('given_at as activity_date, sum(amount) as total_amount')
            ->groupBy('given_at')
            ->get()
            ->each(fn (Donation $row): Collection => $this->addDateSummary($summaries, $row->activity_date, (float) $row->total_amount, 0));

        $this->transactionsInWindow($start, $end)
            ->selectRaw('transaction_date as activity_date, direction, sum(amount) as total_amount')
            ->groupBy('transaction_date', 'direction')
            ->get()
            ->each(function (FinanceTransaction $row) use ($summaries): Collection {
                $isExpense = $row->direction === FinanceTransactionDirection::Expense;

                return $this->addDateSummary(
                    $summaries,
                    $row->activity_date,
                    $isExpense ? 0 : (float) $row->total_amount,
                    $isExpense ? (float) $row->total_amount : 0,
                );
            });

        return $summaries
            ->sortKeysDesc()
            ->take(8)
            ->sortKeys()
            ->map(function (array $summary, string $date): array {
                $income = (float) $summary['income'];
                $expense = (float) $summary['expense'];
                $net = $income - $expense;

                return [
                    'label' => $date,
                    'incomeAmount' => $this->decimal($income),
                    'incomeAmountDisplay' => $this->money($income),
                    'expenseAmount' => $this->decimal($expense),
                    'expenseAmountDisplay' => $this->money($expense),
                    'netAmount' => $this->decimal($net),
                    'netAmountDisplay' => $this->money($net),
                ];
            })
            ->values()
            ->all();
    }

    private function addDateSummary(Collection $summaries, mixed $date, float $income, float $expense): Collection
    {
        $label = CarbonImmutable::parse($date)->toDateString();
        $current = $summaries->get($label, ['income' => 0.0, 'expense' => 0.0]);

        $summaries->put($label, [
            'income' => (float) $current['income'] + $income,
            'expense' => (float) $current['expense'] + $expense,
        ]);

        return $summaries;
    }

    private function applyDateWindow(Builder $query, string $column, ?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        if ($start !== null) {
            $query->whereDate($column, '>=', $start->toDateString());
        }

        if ($end !== null) {
            $query->whereDate($column, '<=', $end->toDateString());
        }

        return $query;
    }

    private function dateStart(?string $date): ?CarbonImmutable
    {
        return $date === null ? null : CarbonImmutable::parse($date)->startOfDay();
    }

    private function dateEnd(?string $date): ?CarbonImmutable
    {
        return $date === null ? null : CarbonImmutable::parse($date)->endOfDay();
    }

    private function rangeLabel(?CarbonImmutable $start, ?CarbonImmutable $end): string
    {
        if ($start !== null && $end !== null) {
            return $start->format('M j, Y').' to '.$end->format('M j, Y');
        }

        if ($start !== null) {
            return 'since '.$start->format('M j, Y');
        }

        if ($end !== null) {
            return 'through '.$end->format('M j, Y');
        }

        return 'all available data';
    }

    private function decimal(float $amount): string
    {
        return number_format($amount, 2, '.', '');
    }

    private function money(float $amount): string
    {
        return 'PHP '.number_format($amount, 2);
    }
}
