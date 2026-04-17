<?php

namespace Database\Factories;

use App\DonationPaymentMethod;
use App\Models\Donation;
use App\Models\Fund;
use App\Models\Member;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Donation>
 */
class DonationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'fund_id' => Fund::factory(),
            'member_id' => fake()->boolean(75) ? Member::factory() : null,
            'recorded_by_user_id' => User::factory(),
            'amount' => fake()->randomFloat(2, 100, 25000),
            'given_at' => fake()->dateTimeBetween('-3 months', 'now'),
            'donor_name' => fn (array $attributes): ?string => $attributes['member_id'] === null
                ? fake()->name()
                : null,
            'payment_method' => fake()->randomElement(DonationPaymentMethod::values()),
            'payment_reference' => fake()->optional()->bothify('REF-####??'),
            'notes' => fake()->optional()->sentence(),
        ];
    }

    public function cash(): static
    {
        return $this->state(fn (): array => [
            'payment_method' => DonationPaymentMethod::Cash->value,
            'payment_reference' => null,
        ]);
    }
}
