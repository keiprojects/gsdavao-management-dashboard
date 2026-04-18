<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\Member;
use App\Models\Ministry;
use App\Models\VolunteerAssignment;
use App\VolunteerAssignmentStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VolunteerAssignment>
 */
class VolunteerAssignmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'event_id' => Event::factory(),
            'ministry_id' => Ministry::factory(),
            'member_id' => Member::factory(),
            'serving_role' => fake()->randomElement([
                'Usher',
                'Vocalist',
                'Teacher',
                'Coordinator',
                'Greeter',
            ]),
            'status' => VolunteerAssignmentStatus::Scheduled,
            'notes' => fake()->optional()->sentence(),
        ];
    }
}
