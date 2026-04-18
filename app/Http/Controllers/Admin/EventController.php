<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\EventType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Events\StoreEventRequest;
use App\Http\Requests\Events\UpdateEventRequest;
use App\Models\AttendanceSession;
use App\Models\Event;
use App\Models\Member;
use App\Models\Ministry;
use App\Models\VolunteerAssignment;
use App\VolunteerAssignmentStatus;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Event::class);

        return Inertia::render('admin/events/index', [
            'events' => Event::query()
                ->select([
                    'id',
                    'name',
                    'event_type',
                    'ministry_id',
                    'ministry',
                    'starts_at',
                    'ends_at',
                    'location',
                ])
                ->with('ministryRecord:id,name')
                ->withCount('attendanceSessions')
                ->orderBy('starts_at')
                ->orderBy('id')
                ->get()
                ->map(fn (Event $event): array => $this->eventListItem($event))
                ->values()
                ->all(),
            'counts' => [
                'events' => Event::query()->count(),
                'upcomingEvents' => Event::query()
                    ->where('starts_at', '>=', now()->startOfDay())
                    ->count(),
                'linkedAttendanceSessions' => AttendanceSession::query()
                    ->whereNotNull('event_id')
                    ->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Event::class);

        return Inertia::render('admin/events/create', [
            'event' => null,
            'eventTypes' => $this->eventTypes(),
            'ministries' => $this->ministryOptions(),
        ]);
    }

    public function store(StoreEventRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $event = Event::query()->create($this->eventPayload($request->validated()));

        $recordAuditLog->handle(
            $request->user(),
            'event.created',
            $event,
            "Created event {$event->name}.",
            [],
            $this->eventAuditValues($event),
            [],
            $request,
        );

        return to_route('events.show', $event)
            ->with('status', 'Event created.');
    }

    public function show(Event $event): Response
    {
        $this->authorize('view', $event);

        $event->load([
            'ministryRecord:id,name',
            'attendanceSessions' => fn ($query) => $query
                ->with(['memberEntries', 'guestEntries'])
                ->orderByDesc('session_date')
                ->orderByDesc('id'),
            'volunteerAssignments' => fn ($query) => $query
                ->with(['member:id,first_name,middle_name,last_name', 'ministry:id,name'])
                ->orderBy('ministry_id')
                ->orderBy('serving_role')
                ->orderBy('id'),
        ]);

        return Inertia::render('admin/events/show', [
            'event' => $this->eventDetail($event),
            'attendanceSessions' => $event->attendanceSessions
                ->map(fn (AttendanceSession $session): array => $this->attendanceSessionSummary($session))
                ->values()
                ->all(),
            'volunteerAssignments' => $event->volunteerAssignments
                ->map(fn (VolunteerAssignment $assignment): array => $this->volunteerAssignmentSummary($assignment))
                ->values()
                ->all(),
            'volunteerAssignmentGroups' => $this->volunteerAssignmentGroups($event),
            'volunteerOptions' => $this->volunteerOptions(),
            'assignmentStatuses' => $this->assignmentStatuses(),
            'status' => session('status'),
        ]);
    }

    public function edit(Event $event): Response
    {
        $this->authorize('update', $event);

        return Inertia::render('admin/events/edit', [
            'event' => $this->eventFormData($event),
            'eventTypes' => $this->eventTypes(),
            'ministries' => $this->ministryOptions(),
        ]);
    }

    public function update(
        UpdateEventRequest $request,
        Event $event,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $previousValues = $this->eventAuditValues($event);

        $event->update($this->eventPayload($request->validated()));
        $event->refresh();

        $recordAuditLog->handle(
            $request->user(),
            'event.updated',
            $event,
            "Updated event {$event->name}.",
            $previousValues,
            $this->eventAuditValues($event),
            [],
            $request,
        );

        return to_route('events.show', $event)
            ->with('status', 'Event updated.');
    }

    /**
     * @return array{id: int, name: string, eventType: string, eventTypeLabel: string, ministryId: int|null, ministry: string, startsAt: string|null, startsAtDisplay: string|null, endsAt: string|null, endsAtDisplay: string|null, location: string|null, attendanceSessionCount: int}
     */
    private function eventListItem(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
            'eventType' => $event->event_type->value,
            'eventTypeLabel' => $event->event_type->label(),
            'ministryId' => $event->ministry_id,
            'ministry' => $event->ministry,
            'startsAt' => $event->starts_at?->toDateTimeString(),
            'startsAtDisplay' => $event->starts_at?->format('M j, Y g:i A'),
            'endsAt' => $event->ends_at?->toDateTimeString(),
            'endsAtDisplay' => $event->ends_at?->format('M j, Y g:i A'),
            'location' => $event->location,
            'attendanceSessionCount' => (int) $event->attendance_sessions_count,
        ];
    }

    /**
     * @return array{id: int, name: string, eventType: string, eventTypeLabel: string, ministryId: int|null, ministry: string, startsAt: string, startsAtInput: string, startsAtDisplay: string, endsAt: string|null, endsAtInput: string|null, endsAtDisplay: string|null, location: string|null, notes: string|null, attendanceSessionCount: int, volunteerAssignmentCount: int, createdAt: string|null, updatedAt: string|null}
     */
    private function eventDetail(Event $event): array
    {
        return [
            ...$this->eventFormData($event),
            'startsAtDisplay' => $event->starts_at->format('M j, Y g:i A'),
            'endsAtDisplay' => $event->ends_at?->format('M j, Y g:i A'),
            'attendanceSessionCount' => $event->attendanceSessions->count(),
            'volunteerAssignmentCount' => $event->volunteerAssignments->count(),
            'createdAt' => $event->created_at?->toDateString(),
            'updatedAt' => $event->updated_at?->toDateString(),
        ];
    }

    /**
     * @return array{id: int, name: string, eventType: string, eventTypeLabel: string, ministryId: int|null, ministry: string, startsAt: string, startsAtInput: string, endsAt: string|null, endsAtInput: string|null, location: string|null, notes: string|null}
     */
    private function eventFormData(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
            'eventType' => $event->event_type->value,
            'eventTypeLabel' => $event->event_type->label(),
            'ministryId' => $event->ministry_id,
            'ministry' => $event->ministry,
            'startsAt' => $event->starts_at->toDateTimeString(),
            'startsAtInput' => $event->starts_at->format('Y-m-d\TH:i'),
            'endsAt' => $event->ends_at?->toDateTimeString(),
            'endsAtInput' => $event->ends_at?->format('Y-m-d\TH:i'),
            'location' => $event->location,
            'notes' => $event->notes,
        ];
    }

    /**
     * @return array{id: int, name: string, sessionTypeLabel: string, sessionDate: string|null, memberCount: int, guestCount: int, totalAttendance: int}
     */
    private function attendanceSessionSummary(AttendanceSession $session): array
    {
        $memberCount = $session->memberEntries->count();
        $guestCount = (int) $session->guestEntries->sum('guest_count');

        return [
            'id' => $session->id,
            'name' => $session->name,
            'sessionTypeLabel' => $session->session_type->label(),
            'sessionDate' => $session->session_date?->toDateString(),
            'memberCount' => $memberCount,
            'guestCount' => $guestCount,
            'totalAttendance' => $memberCount + $guestCount,
        ];
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    private function ministryOptions(): array
    {
        return Ministry::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Ministry $ministry): array => [
                'id' => $ministry->id,
                'name' => $ministry->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string, description: string}>
     */
    private function eventTypes(): array
    {
        return collect(EventType::cases())
            ->map(fn (EventType $type): array => [
                'value' => $type->value,
                'label' => $type->label(),
                'description' => $type->description(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, fullName: string, ministryId: int, ministryName: string}>
     */
    private function volunteerOptions(): array
    {
        return Ministry::query()
            ->where('is_active', true)
            ->with(['members' => fn ($query) => $query
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->select(['members.id', 'first_name', 'middle_name', 'last_name']),
            ])
            ->orderBy('name')
            ->get(['id', 'name'])
            ->flatMap(fn (Ministry $ministry) => $ministry->members->map(fn (Member $member): array => [
                'id' => $member->id,
                'fullName' => $member->fullName(),
                'ministryId' => $ministry->id,
                'ministryName' => $ministry->name,
            ]))
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, assignmentCount: int, assignments: list<array{id: int, memberId: int, memberName: string, ministryId: int, ministryName: string, servingRole: string, status: string, statusLabel: string, notes: string|null}>}>
     */
    private function volunteerAssignmentGroups(Event $event): array
    {
        return $event->volunteerAssignments
            ->groupBy('ministry_id')
            ->map(fn ($assignments): array => [
                'id' => $assignments->first()->ministry_id,
                'name' => $assignments->first()->ministry->name,
                'assignmentCount' => $assignments->count(),
                'assignments' => $assignments
                    ->map(fn (VolunteerAssignment $assignment): array => $this->volunteerAssignmentSummary($assignment))
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function assignmentStatuses(): array
    {
        return collect(VolunteerAssignmentStatus::cases())
            ->map(fn (VolunteerAssignmentStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{id: int, memberId: int, memberName: string, ministryId: int, ministryName: string, servingRole: string, status: string, statusLabel: string, notes: string|null}
     */
    private function volunteerAssignmentSummary(VolunteerAssignment $assignment): array
    {
        return [
            'id' => $assignment->id,
            'memberId' => $assignment->member_id,
            'memberName' => $assignment->member->fullName(),
            'ministryId' => $assignment->ministry_id,
            'ministryName' => $assignment->ministry->name,
            'servingRole' => $assignment->serving_role,
            'status' => $assignment->status->value,
            'statusLabel' => $assignment->status->label(),
            'notes' => $assignment->notes,
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function eventPayload(array $validated): array
    {
        $eventType = EventType::from($validated['event_type']);
        $ministryId = $validated['ministry_id'] ?? null;
        $ministry = $ministryId === null
            ? null
            : Ministry::query()->findOrFail($ministryId);

        return [
            ...$validated,
            'ministry_id' => $ministry?->id,
            'ministry' => $ministry?->name ?? $eventType->label(),
        ];
    }

    /**
     * @return array{name: string, event_type: string, ministry_id: int|null, ministry: string, starts_at: string|null, ends_at: string|null, location: string|null, notes: string|null}
     */
    private function eventAuditValues(Event $event): array
    {
        return [
            'name' => $event->name,
            'event_type' => $event->event_type->value,
            'ministry_id' => $event->ministry_id,
            'ministry' => $event->ministry,
            'starts_at' => $event->starts_at?->toDateTimeString(),
            'ends_at' => $event->ends_at?->toDateTimeString(),
            'location' => $event->location,
            'notes' => $event->notes,
        ];
    }
}
