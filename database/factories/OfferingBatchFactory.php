<?php

namespace Database\Factories;

use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Models\FinanceTransaction;
use App\Models\Fund;
use App\Models\OfferingBatch;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OfferingBatch>
 */
class OfferingBatchFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $amount = fake()->randomFloat(2, 1000, 50000);

        return [
            'finance_transaction_id' => fn (array $attributes): FinanceTransactionFactory => FinanceTransaction::factory()->income()->state([
                'fund_id' => $attributes['fund_id'],
                'amount' => $amount,
                'description' => 'Sunday offering batch',
                'payment_method' => DonationPaymentMethod::Cash->value,
                'direction' => FinanceTransactionDirection::Income->value,
            ]),
            'fund_id' => Fund::factory(),
            'event_id' => null,
            'attendance_session_id' => null,
            'recorded_by_user_id' => User::factory(),
            'service_date' => fake()->dateTimeBetween('-3 months', 'now'),
            'amount' => $amount,
            'payment_method' => DonationPaymentMethod::Cash->value,
            'counted_by' => fake()->name(),
            'payment_reference' => fake()->optional()->bothify('OFF-####'),
            'notes' => fake()->optional()->sentence(),
        ];
    }
}
