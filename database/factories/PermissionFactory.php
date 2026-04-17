<?php

namespace Database\Factories;

use App\PermissionName;
use App\Models\Permission;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Permission>
 */
class PermissionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->slug().'.view',
            'label' => fake()->sentence(2),
            'module' => fake()->randomElement([
                'Dashboard',
                'Members',
                'Households',
                'Attendance',
                'Events',
                'Donations',
                'Access',
            ]),
            'description' => fake()->sentence(),
            'sort_order' => fake()->numberBetween(100, 999),
        ];
    }

    public function named(PermissionName $permission): static
    {
        return $this->state(fn (): array => [
            'name' => $permission->value,
            'label' => $permission->label(),
            'module' => $permission->module(),
            'description' => $permission->description(),
            'sort_order' => $permission->sortOrder(),
        ]);
    }
}
