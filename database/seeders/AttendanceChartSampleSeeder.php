<?php

namespace Database\Seeders;

use App\AttendanceSessionType;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Member;
use Illuminate\Database\Seeder;

class AttendanceChartSampleSeeder extends Seeder
{
    private const TARGET_MEMBERS = 64;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->ensureMembers();

        $memberIds = Member::query()
            ->orderBy('id')
            ->limit(self::TARGET_MEMBERS)
            ->pluck('id');

        foreach ($this->samples() as $sample) {
            $date = now()
                ->subWeeks($sample['weeksAgo'])
                ->startOfWeek()
                ->addDays(6)
                ->toDateString();

            $session = AttendanceSession::query()->updateOrCreate(
                ['name' => $sample['name'].' - '.$date],
                [
                    'session_type' => $sample['type']->value,
                    'session_date' => $date,
                    'notes' => 'Seeded sample data for the dashboard attendance chart.',
                ],
            );

            $session->entries()->delete();

            $memberIds
                ->shuffle()
                ->take($sample['members'])
                ->each(fn (int $memberId): AttendanceEntry => AttendanceEntry::factory()
                    ->memberEntry()
                    ->create([
                        'attendance_session_id' => $session->id,
                        'member_id' => $memberId,
                    ]));

            AttendanceEntry::factory()
                ->guestEntry($sample['guests'])
                ->create(['attendance_session_id' => $session->id]);
        }
    }

    private function ensureMembers(): void
    {
        $missingMemberCount = self::TARGET_MEMBERS - Member::query()->count();

        if ($missingMemberCount <= 0) {
            return;
        }

        Member::factory()
            ->active()
            ->count($missingMemberCount)
            ->create();
    }

    /**
     * @return list<array{name: string, weeksAgo: int, members: int, guests: int, type: AttendanceSessionType}>
     */
    private function samples(): array
    {
        return [
            [
                'name' => 'Dashboard Chart Worship',
                'weeksAgo' => 11,
                'members' => 22,
                'guests' => 5,
                'type' => AttendanceSessionType::WorshipService,
            ],
            [
                'name' => 'Dashboard Chart Prayer',
                'weeksAgo' => 10,
                'members' => 28,
                'guests' => 7,
                'type' => AttendanceSessionType::PrayerMeeting,
            ],
            [
                'name' => 'Dashboard Chart Discipleship',
                'weeksAgo' => 9,
                'members' => 25,
                'guests' => 4,
                'type' => AttendanceSessionType::BibleStudy,
            ],
            [
                'name' => 'Dashboard Chart Worship',
                'weeksAgo' => 8,
                'members' => 34,
                'guests' => 10,
                'type' => AttendanceSessionType::WorshipService,
            ],
            [
                'name' => 'Dashboard Chart Outreach',
                'weeksAgo' => 7,
                'members' => 31,
                'guests' => 8,
                'type' => AttendanceSessionType::MinistryEvent,
            ],
            [
                'name' => 'Dashboard Chart Worship',
                'weeksAgo' => 6,
                'members' => 38,
                'guests' => 12,
                'type' => AttendanceSessionType::WorshipService,
            ],
            [
                'name' => 'Dashboard Chart Prayer',
                'weeksAgo' => 5,
                'members' => 29,
                'guests' => 6,
                'type' => AttendanceSessionType::PrayerMeeting,
            ],
            [
                'name' => 'Dashboard Chart Worship',
                'weeksAgo' => 4,
                'members' => 42,
                'guests' => 14,
                'type' => AttendanceSessionType::WorshipService,
            ],
            [
                'name' => 'Dashboard Chart Discipleship',
                'weeksAgo' => 3,
                'members' => 36,
                'guests' => 9,
                'type' => AttendanceSessionType::BibleStudy,
            ],
            [
                'name' => 'Dashboard Chart Special Service',
                'weeksAgo' => 2,
                'members' => 44,
                'guests' => 16,
                'type' => AttendanceSessionType::SpecialEvent,
            ],
            [
                'name' => 'Dashboard Chart Worship',
                'weeksAgo' => 1,
                'members' => 39,
                'guests' => 11,
                'type' => AttendanceSessionType::WorshipService,
            ],
            [
                'name' => 'Dashboard Chart Celebration',
                'weeksAgo' => 0,
                'members' => 46,
                'guests' => 18,
                'type' => AttendanceSessionType::SpecialEvent,
            ],
        ];
    }
}
