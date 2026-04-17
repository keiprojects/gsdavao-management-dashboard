<?php

namespace Database\Factories;

use App\MemberStatus;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Member>
 */
class MemberFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'first_name' => fake()->firstName(),
            'middle_name' => fake()->boolean(40) ? fake()->firstName() : null,
            'last_name' => fake()->lastName(),
            'preferred_name' => fake()->boolean(35) ? fake()->firstName() : null,
            'profile_photo' => fake()->optional()->imageUrl(),
            'email' => fake()->optional()->safeEmail(),
            'phone' => fake()->optional()->phoneNumber(),
            'address' => fake()->optional()->streetAddress(),
            'city_municipality' => fake()->optional()->city(),
            'province' => fake()->optional()->state(),
            'zipcode' => fake()->optional()->postcode(),
            'birth_date' => fake()->optional()->dateTimeBetween('-80 years', '-10 years'),
            'marital_status' => fake()->optional()->randomElement(['single', 'married', 'widowed']),
            'anniversary_date' => fake()->optional()->dateTimeBetween('-50 years'),
            'membership_status' => fake()->randomElement([
                MemberStatus::Active->value,
                MemberStatus::Active->value,
                MemberStatus::Visitor->value,
                MemberStatus::Inactive->value,
            ]),
        ];
    }

    public function active(): static
    {
        return $this->state(fn (): array => [
            'membership_status' => MemberStatus::Active->value,
        ]);
    }

    public function visitor(): static
    {
        return $this->state(fn (): array => [
            'membership_status' => MemberStatus::Visitor->value,
        ]);
    }
}
