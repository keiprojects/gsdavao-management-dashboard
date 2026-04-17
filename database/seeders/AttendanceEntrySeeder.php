<?php

namespace Database\Seeders;

use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Household;
use App\Models\Member;
use Illuminate\Database\Seeder;

class AttendanceEntrySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $members = Member::query()->get();

        if ($members->isEmpty()) {
            $households = Household::factory()
                ->count(4)
                ->create();

            $members = Member::factory()
                ->count(25)
                ->recycle($households)
                ->create();
        }

        $sessions = AttendanceSession::query()->get();

        if ($sessions->isEmpty()) {
            $sessions = AttendanceSession::factory()
                ->count(6)
                ->create();
        }

        $sessions->each(function (AttendanceSession $session) use ($members): void {
            $memberIds = $members
                ->random(min(12, $members->count()))
                ->pluck('id');

            $memberIds->each(function (int $memberId) use ($session): void {
                AttendanceEntry::factory()
                    ->memberEntry()
                    ->create([
                        'attendance_session_id' => $session->id,
                        'member_id' => $memberId,
                    ]);
            });

            AttendanceEntry::factory()
                ->guestEntry(fake()->numberBetween(1, 8))
                ->create([
                    'attendance_session_id' => $session->id,
                ]);
        });
    }
}
