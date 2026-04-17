<?php

namespace Database\Factories;

use App\AttendanceEntryType;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AttendanceEntry>
 */
class AttendanceEntryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'attendance_session_id' => AttendanceSession::factory(),
            'member_id' => Member::factory(),
            'entry_type' => AttendanceEntryType::Member->value,
            'guest_count' => null,
        ];
    }

    public function memberEntry(): static
    {
        return $this->state(fn (): array => [
            'entry_type' => AttendanceEntryType::Member->value,
            'guest_count' => null,
        ]);
    }

    public function guestEntry(int $guestCount = 5): static
    {
        return $this->state(fn (): array => [
            'member_id' => null,
            'entry_type' => AttendanceEntryType::Guest->value,
            'guest_count' => $guestCount,
        ]);
    }
}
