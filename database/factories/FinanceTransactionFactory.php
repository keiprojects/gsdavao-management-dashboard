<?php

namespace Database\Factories;

use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Models\ExpenseCategory;
use App\Models\FinanceTransaction;
use App\Models\Fund;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FinanceTransaction>
 */
class FinanceTransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'direction' => FinanceTransactionDirection::Income->value,
            'fund_id' => Fund::factory(),
            'expense_category_id' => null,
            'recorded_by_user_id' => User::factory(),
            'amount' => fake()->randomFloat(2, 100, 25000),
            'transaction_date' => fake()->dateTimeBetween('-3 months', 'now'),
            'description' => fake()->sentence(4),
            'payment_method' => fake()->randomElement(DonationPaymentMethod::values()),
            'payment_reference' => fake()->optional()->bothify('FIN-####??'),
            'payee' => null,
            'notes' => fake()->optional()->sentence(),
        ];
    }

    public function income(): static
    {
        return $this->state(fn (): array => [
            'direction' => FinanceTransactionDirection::Income->value,
            'expense_category_id' => null,
            'payee' => null,
        ]);
    }

    public function expense(): static
    {
        return $this->state(fn (): array => [
            'direction' => FinanceTransactionDirection::Expense->value,
            'fund_id' => null,
            'expense_category_id' => ExpenseCategory::factory(),
            'payee' => fake()->company(),
        ]);
    }
}
