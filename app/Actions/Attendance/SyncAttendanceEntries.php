<?php

namespace App\Actions\Attendance;

use App\AttendanceEntryType;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use Illuminate\Support\Facades\DB;

class SyncAttendanceEntries
{
    /**
     * @param  list<int>  $memberIds
     */
    public function handle(AttendanceSession $attendanceSession, array $memberIds, int $guestCount): void
    {
        DB::transaction(function () use ($attendanceSession, $memberIds, $guestCount): void {
            $attendanceSession->entries()->delete();

            collect($memberIds)
                ->unique()
                ->values()
                ->each(function (int $memberId) use ($attendanceSession): void {
                    AttendanceEntry::query()->create([
                        'attendance_session_id' => $attendanceSession->id,
                        'member_id' => $memberId,
                        'entry_type' => AttendanceEntryType::Member->value,
                        'guest_count' => null,
                    ]);
                });

            if ($guestCount > 0) {
                AttendanceEntry::query()->create([
                    'attendance_session_id' => $attendanceSession->id,
                    'member_id' => null,
                    'entry_type' => AttendanceEntryType::Guest->value,
                    'guest_count' => $guestCount,
                ]);
            }
        });
    }
}
