<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\StoreOfferingBatchRequest;
use App\Models\AttendanceSession;
use App\Models\Event;
use App\Models\FinanceTransaction;
use App\Models\OfferingBatch;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OfferingBatchController extends Controller
{
    public function create(FinanceController $financeController): Response
    {
        $this->authorize('create', OfferingBatch::class);

        return Inertia::render('admin/finance/offering-batches/create', [
            'funds' => $financeController->fundOptions(),
            'events' => $this->eventOptions(),
            'attendanceSessions' => $this->attendanceSessionOptions(),
            'paymentMethods' => $financeController->paymentMethods(),
        ]);
    }

    public function store(StoreOfferingBatchRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $validated = $request->validated();
        $userId = $request->user()?->id;

        $batch = DB::transaction(function () use ($validated, $userId): OfferingBatch {
            $transaction = FinanceTransaction::query()->create([
                'direction' => FinanceTransactionDirection::Income->value,
                'fund_id' => $validated['fund_id'],
                'expense_category_id' => null,
                'recorded_by_user_id' => $userId,
                'amount' => $validated['amount'],
                'transaction_date' => $validated['service_date'],
                'description' => 'Sunday offering batch',
                'payment_method' => $validated['payment_method'],
                'payment_reference' => $validated['payment_reference'] ?? null,
                'payee' => null,
                'notes' => $validated['notes'] ?? null,
            ]);

            return OfferingBatch::query()->create([
                ...$validated,
                'finance_transaction_id' => $transaction->id,
                'recorded_by_user_id' => $userId,
            ]);
        });

        $batch->load('financeTransaction');

        $recordAuditLog->handle(
            $request->user(),
            'offering-batch.created',
            $batch,
            "Recorded offering batch #{$batch->id}.",
            [],
            $this->offeringBatchAuditValues($batch),
            [],
            $request,
        );

        return to_route('finance.show', $batch->financeTransaction)
            ->with('status', 'Offering batch recorded.');
    }

    /**
     * @return list<array{id: int, name: string, startsAt: string|null}>
     */
    private function eventOptions(): array
    {
        return Event::query()
            ->orderByDesc('starts_at')
            ->limit(50)
            ->get(['id', 'name', 'starts_at'])
            ->map(fn (Event $event): array => [
                'id' => $event->id,
                'name' => $event->name,
                'startsAt' => $event->starts_at?->toDateString(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, sessionDate: string|null}>
     */
    private function attendanceSessionOptions(): array
    {
        return AttendanceSession::query()
            ->orderByDesc('session_date')
            ->limit(50)
            ->get(['id', 'name', 'session_date'])
            ->map(fn (AttendanceSession $session): array => [
                'id' => $session->id,
                'name' => $session->name,
                'sessionDate' => $session->session_date?->toDateString(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function offeringBatchAuditValues(OfferingBatch $batch): array
    {
        return [
            'finance_transaction_id' => $batch->finance_transaction_id,
            'fund_id' => $batch->fund_id,
            'event_id' => $batch->event_id,
            'attendance_session_id' => $batch->attendance_session_id,
            'recorded_by_user_id' => $batch->recorded_by_user_id,
            'service_date' => $batch->service_date?->toDateString(),
            'amount' => (string) $batch->amount,
            'payment_method' => $batch->payment_method instanceof DonationPaymentMethod
                ? $batch->payment_method->value
                : $batch->payment_method,
            'counted_by' => $batch->counted_by,
            'payment_reference' => $batch->payment_reference,
        ];
    }
}
