<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Events\StoreEventRequest;
use App\Http\Requests\Events\UpdateEventRequest;
use App\Models\AttendanceSession;
use App\Models\Event;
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
                    'ministry',
                    'starts_at',
                    'ends_at',
                    'location',
                ])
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
        ]);
    }

    public function store(StoreEventRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $event = Event::query()->create($request->validated());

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
            'attendanceSessions' => fn ($query) => $query
                ->with(['memberEntries', 'guestEntries'])
                ->orderByDesc('session_date')
                ->orderByDesc('id'),
        ]);

        return Inertia::render('admin/events/show', [
            'event' => $this->eventDetail($event),
            'attendanceSessions' => $event->attendanceSessions
                ->map(fn (AttendanceSession $session): array => $this->attendanceSessionSummary($session))
                ->values()
                ->all(),
            'status' => session('status'),
        ]);
    }

    public function edit(Event $event): Response
    {
        $this->authorize('update', $event);

        return Inertia::render('admin/events/edit', [
            'event' => $this->eventFormData($event),
        ]);
    }

    public function update(
        UpdateEventRequest $request,
        Event $event,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse
    {
        $previousValues = $this->eventAuditValues($event);

        $event->update($request->validated());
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
     * @return array{id: int, name: string, ministry: string, startsAt: string|null, startsAtDisplay: string|null, endsAt: string|null, endsAtDisplay: string|null, location: string|null, attendanceSessionCount: int}
     */
    private function eventListItem(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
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
     * @return array{id: int, name: string, ministry: string, startsAt: string, startsAtInput: string, startsAtDisplay: string, endsAt: string|null, endsAtInput: string|null, endsAtDisplay: string|null, location: string|null, notes: string|null, attendanceSessionCount: int, createdAt: string|null, updatedAt: string|null}
     */
    private function eventDetail(Event $event): array
    {
        return [
            ...$this->eventFormData($event),
            'startsAtDisplay' => $event->starts_at->format('M j, Y g:i A'),
            'endsAtDisplay' => $event->ends_at?->format('M j, Y g:i A'),
            'attendanceSessionCount' => $event->attendanceSessions->count(),
            'createdAt' => $event->created_at?->toDateString(),
            'updatedAt' => $event->updated_at?->toDateString(),
        ];
    }

    /**
     * @return array{id: int, name: string, ministry: string, startsAt: string, startsAtInput: string, endsAt: string|null, endsAtInput: string|null, location: string|null, notes: string|null}
     */
    private function eventFormData(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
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
     * @return array{name: string, ministry: string, starts_at: string|null, ends_at: string|null, location: string|null, notes: string|null}
     */
    private function eventAuditValues(Event $event): array
    {
        return [
            'name' => $event->name,
            'ministry' => $event->ministry,
            'starts_at' => $event->starts_at?->toDateTimeString(),
            'ends_at' => $event->ends_at?->toDateTimeString(),
            'location' => $event->location,
            'notes' => $event->notes,
        ];
    }
}
