<?php

namespace App\Models;

use App\DonationPaymentMethod;
use Database\Factories\DonationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'fund_id',
    'member_id',
    'recorded_by_user_id',
    'amount',
    'given_at',
    'donor_name',
    'payment_method',
    'payment_reference',
    'notes',
])]
class Donation extends Model
{
    /** @use HasFactory<DonationFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Fund, $this>
     */
    public function fund(): BelongsTo
    {
        return $this->belongsTo(Fund::class);
    }

    /**
     * @return BelongsTo<Member, $this>
     */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by_user_id');
    }

    public function donorDisplayName(): string
    {
        if ($this->member !== null) {
            return $this->member->fullName();
        }

        return $this->donor_name ?: 'Anonymous donor';
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'given_at' => 'date',
            'payment_method' => DonationPaymentMethod::class,
        ];
    }
}
