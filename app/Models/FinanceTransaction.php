<?php

namespace App\Models;

use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use Database\Factories\FinanceTransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'direction',
    'fund_id',
    'expense_category_id',
    'recorded_by_user_id',
    'amount',
    'transaction_date',
    'description',
    'payment_method',
    'payment_reference',
    'payee',
    'notes',
])]
class FinanceTransaction extends Model
{
    /** @use HasFactory<FinanceTransactionFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Fund, $this>
     */
    public function fund(): BelongsTo
    {
        return $this->belongsTo(Fund::class);
    }

    /**
     * @return BelongsTo<ExpenseCategory, $this>
     */
    public function expenseCategory(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by_user_id');
    }

    /**
     * @return HasOne<OfferingBatch, $this>
     */
    public function offeringBatch(): HasOne
    {
        return $this->hasOne(OfferingBatch::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'direction' => FinanceTransactionDirection::class,
            'amount' => 'decimal:2',
            'transaction_date' => 'date',
            'payment_method' => DonationPaymentMethod::class,
        ];
    }
}
