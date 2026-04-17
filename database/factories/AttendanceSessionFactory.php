<?php

namespace Database\Factories;

use App\AttendanceSessionType;
use App\Models\AttendanceSession;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AttendanceSession>
 */
class AttendanceSessionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->randomElement([
                'Sunday Morning Worship',
                'Midweek Prayer',
                'Youth Fellowship',
                'Discipleship Class',
                'Special Outreach',
            ]),
            'session_type' => fake()->randomElement(AttendanceSessionType::values()),
            'session_date' => fake()->dateTimeBetween('-8 weeks', 'now')->format('Y-m-d'),
            'notes' => fake()->optional()->sentence(),
        ];
    }

    public function worshipService(): static
    {
        return $this->state(fn (): array => [
            'name' => 'Sunday Morning Worship',
            'session_type' => AttendanceSessionType::WorshipService->value,
        ]);
    }
}
