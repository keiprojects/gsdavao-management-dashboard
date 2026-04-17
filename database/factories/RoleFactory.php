<?php

namespace Database\Factories;

use App\RoleName;
use App\Models\Role;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Role>
 */
class RoleFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->sentence(),
            'sort_order' => fake()->numberBetween(100, 999),
        ];
    }

    public function named(RoleName $role): static
    {
        return $this->state(fn (): array => [
            'name' => $role->value,
            'description' => $role->description(),
            'sort_order' => $role->sortOrder(),
        ]);
    }
}
