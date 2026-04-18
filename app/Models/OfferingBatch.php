<?php

namespace App\Models;

use App\DonationPaymentMethod;
use Database\Factories\OfferingBatchFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'finance_transaction_id',
    'fund_id',
    'event_id',
    'attendance_session_id',
    'recorded_by_user_id',
    'service_date',
    'amount',
    'payment_method',
    'counted_by',
    'payment_reference',
    'notes',
])]
class OfferingBatch extends Model
{
    /** @use HasFactory<OfferingBatchFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<FinanceTransaction, $this>
     */
    public function financeTransaction(): BelongsTo
    {
        return $this->belongsTo(FinanceTransaction::class);
    }

    /**
     * @return BelongsTo<Fund, $this>
     */
    public function fund(): BelongsTo
    {
        return $this->belongsTo(Fund::class);
    }

    /**
     * @return BelongsTo<Event, $this>
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * @return BelongsTo<AttendanceSession, $this>
     */
    public function attendanceSession(): BelongsTo
    {
        return $this->belongsTo(AttendanceSession::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by_user_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'service_date' => 'date',
            'amount' => 'decimal:2',
            'payment_method' => DonationPaymentMethod::class,
        ];
    }
}
