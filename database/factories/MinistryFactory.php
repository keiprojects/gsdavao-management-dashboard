<?php

namespace Database\Factories;

use App\Models\Ministry;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ministry>
 */
class MinistryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true).' Ministry',
            'description' => fake()->optional()->sentence(),
            'leader_name' => fake()->optional()->name(),
            'contact_email' => fake()->optional()->safeEmail(),
            'is_active' => true,
        ];
    }
}
