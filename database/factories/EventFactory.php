<?php

namespace Database\Factories;

use App\EventType;
use App\Models\Event;
use App\Models\Ministry;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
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
                'Youth Fellowship Night',
                'Worship Team Rehearsal',
                'Community Outreach',
                'Leadership Training',
                'Family Discipleship Workshop',
            ]),
            'event_type' => EventType::Ministry,
            'ministry_id' => Ministry::factory(),
            'ministry' => fn (array $attributes): string => Ministry::query()
                ->find($attributes['ministry_id'])
                ?->name ?? 'General',
            'starts_at' => fake()->dateTimeBetween('-2 weeks', '+8 weeks'),
            'ends_at' => fn (array $attributes) => fake()
                ->optional()
                ->dateTimeBetween($attributes['starts_at'], '+9 weeks'),
            'location' => fake()->optional()->randomElement([
                'Main Sanctuary',
                'Fellowship Hall',
                'Youth Room',
                'Community Center',
            ]),
            'notes' => fake()->optional()->sentence(),
        ];
    }

    public function upcoming(): static
    {
        return $this->state(fn (): array => [
            'starts_at' => now()->addWeek()->setTime(10, 0),
            'ends_at' => now()->addWeek()->setTime(12, 0),
        ]);
    }
}
