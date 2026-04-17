<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Actions\Attendance\BuildAttendanceOverview;
use App\Actions\Attendance\SyncAttendanceEntries;
use App\AttendanceSessionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\StoreAttendanceSessionRequest;
use App\Http\Requests\Attendance\SyncAttendanceEntriesRequest;
use App\Models\AttendanceEntry;
use App\Models\AttendanceSession;
use App\Models\Event;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(BuildAttendanceOverview $buildAttendanceOverview): Response
    {
        $this->authorize('viewAny', AttendanceSession::class);

        return Inertia::render('admin/attendance/index', $buildAttendanceOverview->handle());
    }

    public function create(): Response
    {
        $this->authorize('create', AttendanceSession::class);

        return Inertia::render('admin/attendance/create', [
            'session' => null,
            'sessionTypes' => $this->sessionTypes(),
            'events' => $this->eventOptions(),
        ]);
    }

    public function store(StoreAttendanceSessionRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $attendanceSession = AttendanceSession::query()->create($request->validated());

        $recordAuditLog->handle(
            $request->user(),
            'attendance_session.created',
            $attendanceSession,
            "Created attendance session {$attendanceSession->name}.",
            [],
            $this->attendanceSessionAuditValues($attendanceSession),
            [],
            $request,
        );

        return to_route('attendance.show', $attendanceSession)
            ->with('status', 'Attendance session created.');
    }

    public function show(AttendanceSession $attendanceSession): Response
    {
        $this->authorize('view', $attendanceSession);

        $attendanceSession->load([
            'memberEntries.member.household:id,name',
            'guestEntries',
            'event:id,name,ministry,starts_at,location',
        ]);

        $recordedMemberIds = $attendanceSession->memberEntries
            ->pluck('member_id')
            ->filter()
            ->values();

        $memberCount = $recordedMemberIds->count();
        $guestCount = (int) $attendanceSession->guestEntries->sum('guest_count');

        return Inertia::render('admin/attendance/show', [
            'session' => [
                'id' => $attendanceSession->id,
                'name' => $attendanceSession->name,
                'sessionType' => $attendanceSession->session_type->value,
                'sessionTypeLabel' => $attendanceSession->session_type->label(),
                'sessionTypeDescription' => $attendanceSession->session_type->description(),
                'sessionDate' => $attendanceSession->session_date?->toDateString(),
                'notes' => $attendanceSession->notes,
                'event' => $attendanceSession->event === null
                    ? null
                    : [
                        'id' => $attendanceSession->event->id,
                        'name' => $attendanceSession->event->name,
                        'ministry' => $attendanceSession->event->ministry,
                        'startsAtDisplay' => $attendanceSession->event->starts_at->format('M j, Y g:i A'),
                        'location' => $attendanceSession->event->location,
                    ],
                'memberCount' => $memberCount,
                'guestCount' => $guestCount,
                'totalAttendance' => $memberCount + $guestCount,
                'recordedMembers' => $attendanceSession->memberEntries
                    ->sortBy(fn (AttendanceEntry $entry): string => $entry->member?->fullName() ?? '')
                    ->map(fn (AttendanceEntry $entry): array => [
                        'id' => $entry->member?->id,
                        'fullName' => $entry->member?->fullName() ?? 'Removed member',
                        'membershipStatusLabel' => $entry->member?->membership_status->label(),
                        'householdName' => $entry->member?->household?->name,
                    ])
                    ->values()
                    ->all(),
                'createdAt' => $attendanceSession->created_at?->toDateString(),
                'updatedAt' => $attendanceSession->updated_at?->toDateString(),
            ],
            'availableMembers' => $this->memberOptions($recordedMemberIds->all()),
            'status' => session('status'),
        ]);
    }

    public function updateEntries(
        SyncAttendanceEntriesRequest $request,
        AttendanceSession $attendanceSession,
        SyncAttendanceEntries $syncAttendanceEntries,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $validated = $request->validated();
        $previousValues = $this->attendanceEntryAuditValues($attendanceSession);

        $syncAttendanceEntries->handle(
            $attendanceSession,
            $validated['member_ids'] ?? [],
            (int) $validated['guest_count'],
        );

        $recordAuditLog->handle(
            $request->user(),
            'attendance_entries.updated',
            $attendanceSession,
            "Updated attendance entries for {$attendanceSession->name}.",
            $previousValues,
            $this->attendanceEntryAuditValues($attendanceSession),
            [],
            $request,
        );

        return to_route('attendance.show', $attendanceSession)
            ->with('status', 'Attendance entries updated.');
    }

    /**
     * @return list<array{value: string, label: string, description: string}>
     */
    private function sessionTypes(): array
    {
        return collect(AttendanceSessionType::cases())
            ->map(fn (AttendanceSessionType $type): array => [
                'value' => $type->value,
                'label' => $type->label(),
                'description' => $type->description(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, ministry: string, startsAtDisplay: string}>
     */
    private function eventOptions(): array
    {
        return Event::query()
            ->orderBy('starts_at')
            ->orderBy('name')
            ->get(['id', 'name', 'ministry', 'starts_at'])
            ->map(fn (Event $event): array => [
                'id' => $event->id,
                'name' => $event->name,
                'ministry' => $event->ministry,
                'startsAtDisplay' => $event->starts_at->format('M j, Y g:i A'),
            ])
            ->values()
            ->all();
    }

    /**
     * @param  list<int>  $recordedMemberIds
     * @return list<array{id: int, fullName: string, membershipStatusLabel: string, householdName: string|null, isRecorded: bool}>
     */
    private function memberOptions(array $recordedMemberIds): array
    {
        return Member::query()
            ->with('household:id,name')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get([
                'id',
                'household_id',
                'first_name',
                'middle_name',
                'last_name',
                'membership_status',
            ])
            ->map(fn (Member $member): array => [
                'id' => $member->id,
                'fullName' => $member->fullName(),
                'membershipStatusLabel' => $member->membership_status->label(),
                'householdName' => $member->household?->name,
                'isRecorded' => in_array($member->id, $recordedMemberIds, true),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{event_id: int|null, name: string, session_type: string, session_date: string|null, notes: string|null}
     */
    private function attendanceSessionAuditValues(AttendanceSession $attendanceSession): array
    {
        return [
            'event_id' => $attendanceSession->event_id,
            'name' => $attendanceSession->name,
            'session_type' => $attendanceSession->session_type->value,
            'session_date' => $attendanceSession->session_date?->toDateString(),
            'notes' => $attendanceSession->notes,
        ];
    }

    /**
     * @return array{member_ids: list<int>, guest_count: int}
     */
    private function attendanceEntryAuditValues(AttendanceSession $attendanceSession): array
    {
        return [
            'member_ids' => $attendanceSession->memberEntries()
                ->orderBy('member_id')
                ->pluck('member_id')
                ->map(fn (mixed $memberId): int => (int) $memberId)
                ->all(),
            'guest_count' => (int) $attendanceSession->guestEntries()->sum('guest_count'),
        ];
    }
}
