<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\EventType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ministries\StoreMinistryRequest;
use App\Http\Requests\Ministries\UpdateMinistryRequest;
use App\MinistryMembershipRole;
use App\Models\Event;
use App\Models\Member;
use App\Models\Ministry;
use App\Models\VolunteerAssignment;
use App\VolunteerAssignmentStatus;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MinistryController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Ministry::class);

        return Inertia::render('admin/ministries/index', [
            'ministries' => Ministry::query()
                ->withCount(['members', 'events', 'volunteerAssignments'])
                ->orderBy('name')
                ->get()
                ->map(fn (Ministry $ministry): array => $this->ministryListItem($ministry))
                ->values()
                ->all(),
            'counts' => [
                'ministries' => Ministry::query()->count(),
                'activeMinistries' => Ministry::query()->where('is_active', true)->count(),
                'ministryMembers' => Member::query()->whereHas('ministries')->count(),
                'scheduledAssignments' => VolunteerAssignment::query()
                    ->where('status', VolunteerAssignmentStatus::Scheduled->value)
                    ->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Ministry::class);

        return Inertia::render('admin/ministries/create', [
            'ministry' => null,
        ]);
    }

    public function store(StoreMinistryRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $ministry = Ministry::query()->create($this->ministryPayload($request->validated()));

        $recordAuditLog->handle(
            $request->user(),
            'ministry.created',
            $ministry,
            "Created ministry {$ministry->name}.",
            [],
            $this->ministryAuditValues($ministry),
            [],
            $request,
        );

        return to_route('ministries.show', $ministry)
            ->with('status', 'Ministry created.');
    }

    public function show(Ministry $ministry): Response
    {
        $this->authorize('view', $ministry);

        $ministry->load([
            'members' => fn ($query) => $query
                ->orderBy('last_name')
                ->orderBy('first_name'),
            'events' => fn ($query) => $query
                ->orderByDesc('starts_at')
                ->limit(8),
            'volunteerAssignments' => fn ($query) => $query
                ->with(['event:id,name,starts_at', 'member:id,first_name,middle_name,last_name'])
                ->latest(),
        ]);

        return Inertia::render('admin/ministries/show', [
            'ministry' => $this->ministryDetail($ministry),
            'members' => $ministry->members
                ->map(fn (Member $member): array => $this->rosterMember($member))
                ->values()
                ->all(),
            'availableMembers' => $this->availableMembers(),
            'membershipRoles' => $this->membershipRoles(),
            'events' => $ministry->events
                ->map(fn (Event $event): array => $this->ministryEvent($event))
                ->values()
                ->all(),
            'assignments' => $ministry->volunteerAssignments
                ->map(fn (VolunteerAssignment $assignment): array => $this->assignmentSummary($assignment))
                ->values()
                ->all(),
            'schedule' => $this->servingSchedule($ministry),
            'status' => session('status'),
        ]);
    }

    public function edit(Ministry $ministry): Response
    {
        $this->authorize('update', $ministry);

        return Inertia::render('admin/ministries/edit', [
            'ministry' => $this->ministryFormData($ministry),
        ]);
    }

    public function update(
        UpdateMinistryRequest $request,
        Ministry $ministry,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $previousValues = $this->ministryAuditValues($ministry);

        $ministry->update($this->ministryPayload($request->validated()));
        $ministry->refresh();

        $recordAuditLog->handle(
            $request->user(),
            'ministry.updated',
            $ministry,
            "Updated ministry {$ministry->name}.",
            $previousValues,
            $this->ministryAuditValues($ministry),
            [],
            $request,
        );

        return to_route('ministries.show', $ministry)
            ->with('status', 'Ministry updated.');
    }

    /**
     * @return array{id: int, name: string, description: string|null, leaderName: string|null, contactEmail: string|null, isActive: bool, statusLabel: string, memberCount: int, eventCount: int, assignmentCount: int}
     */
    private function ministryListItem(Ministry $ministry): array
    {
        return [
            ...$this->ministryFormData($ministry),
            'statusLabel' => $ministry->status_label,
            'memberCount' => (int) $ministry->members_count,
            'eventCount' => (int) $ministry->events_count,
            'assignmentCount' => (int) $ministry->volunteer_assignments_count,
        ];
    }

    /**
     * @return array{id: int, name: string, description: string|null, leaderName: string|null, contactEmail: string|null, isActive: bool, statusLabel: string, memberCount: int, eventCount: int, assignmentCount: int, createdAt: string|null, updatedAt: string|null}
     */
    private function ministryDetail(Ministry $ministry): array
    {
        return [
            ...$this->ministryFormData($ministry),
            'statusLabel' => $ministry->status_label,
            'memberCount' => $ministry->members->count(),
            'eventCount' => $ministry->events->count(),
            'assignmentCount' => $ministry->volunteerAssignments->count(),
            'createdAt' => $ministry->created_at?->toDateString(),
            'updatedAt' => $ministry->updated_at?->toDateString(),
        ];
    }

    /**
     * @return array{id: int, name: string, description: string|null, leaderName: string|null, contactEmail: string|null, isActive: bool}
     */
    private function ministryFormData(Ministry $ministry): array
    {
        return [
            'id' => $ministry->id,
            'name' => $ministry->name,
            'description' => $ministry->description,
            'leaderName' => $ministry->leader_name,
            'contactEmail' => $ministry->contact_email,
            'isActive' => $ministry->is_active,
        ];
    }

    /**
     * @return list<array{id: int, fullName: string, email: string|null, membershipStatusLabel: string}>
     */
    private function availableMembers(): array
    {
        return Member::query()
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'middle_name', 'last_name', 'email', 'membership_status'])
            ->map(fn (Member $member): array => [
                'id' => $member->id,
                'fullName' => $member->fullName(),
                'email' => $member->email,
                'membershipStatusLabel' => $member->membership_status->label(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{id: int, fullName: string, role: string, roleLabel: string, joinedAt: string|null}
     */
    private function rosterMember(Member $member): array
    {
        $role = MinistryMembershipRole::tryFrom((string) $member->pivot->role)
            ?? MinistryMembershipRole::Member;

        return [
            'id' => $member->id,
            'fullName' => $member->fullName(),
            'role' => $role->value,
            'roleLabel' => $role->label(),
            'joinedAt' => $member->pivot->joined_at,
        ];
    }

    /**
     * @return array{id: int, name: string, startsAtDisplay: string|null, location: string|null}
     */
    private function ministryEvent(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
            'startsAtDisplay' => $event->starts_at?->format('M j, Y g:i A'),
            'location' => $event->location,
        ];
    }

    /**
     * @return array{id: int, eventId: int, eventName: string, memberId: int, memberName: string, servingRole: string, status: string, statusLabel: string}
     */
    private function assignmentSummary(VolunteerAssignment $assignment): array
    {
        return [
            'id' => $assignment->id,
            'eventId' => $assignment->event_id,
            'eventName' => $assignment->event->name,
            'memberId' => $assignment->member_id,
            'memberName' => $assignment->member->fullName(),
            'servingRole' => $assignment->serving_role,
            'status' => $assignment->status->value,
            'statusLabel' => $assignment->status->label(),
        ];
    }

    /**
     * @return list<array{id: int, name: string, monthLabel: string, dateLabel: string, dayLabel: string, timeLabel: string, startsAtDisplay: string, location: string|null, assignmentCount: int, assignments: list<array{id: int, memberId: int, memberName: string, servingRole: string, status: string, statusLabel: string}>}>
     */
    private function servingSchedule(Ministry $ministry): array
    {
        $scheduleQuery = Event::query()
            ->whereNotNull('starts_at')
            ->where(fn ($query) => $query
                ->where('ministry_id', $ministry->id)
                ->orWhere('event_type', EventType::ChurchWide->value))
            ->with([
                'volunteerAssignments' => fn ($query) => $query
                    ->with('member:id,first_name,middle_name,last_name')
                    ->where('ministry_id', $ministry->id)
                    ->orderBy('serving_role')
                    ->orderBy('id'),
            ]);

        $events = (clone $scheduleQuery)
            ->where('starts_at', '>=', now()->startOfDay())
            ->orderBy('starts_at')
            ->orderBy('id')
            ->limit(16)
            ->get();

        if ($events->isEmpty()) {
            $events = (clone $scheduleQuery)
                ->where('starts_at', '<', now()->startOfDay())
                ->orderByDesc('starts_at')
                ->orderByDesc('id')
                ->limit(8)
                ->get()
                ->sortBy('starts_at')
                ->values();
        }

        return $events
            ->map(fn (Event $event): array => [
                'id' => $event->id,
                'name' => $event->name,
                'monthLabel' => $event->starts_at->format('F Y'),
                'dateLabel' => $event->starts_at->format('M j'),
                'dayLabel' => $event->starts_at->format('D'),
                'timeLabel' => $event->starts_at->format('g:i A'),
                'startsAtDisplay' => $event->starts_at->format('M j, Y g:i A'),
                'location' => $event->location,
                'assignmentCount' => $event->volunteerAssignments->count(),
                'assignments' => $event->volunteerAssignments
                    ->map(fn (VolunteerAssignment $assignment): array => [
                        'id' => $assignment->id,
                        'memberId' => $assignment->member_id,
                        'memberName' => $assignment->member->fullName(),
                        'servingRole' => $assignment->serving_role,
                        'status' => $assignment->status->value,
                        'statusLabel' => $assignment->status->label(),
                    ])
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function membershipRoles(): array
    {
        return collect(MinistryMembershipRole::cases())
            ->map(fn (MinistryMembershipRole $role): array => [
                'value' => $role->value,
                'label' => $role->label(),
            ])
            ->values()
            ->all();
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function ministryPayload(array $validated): array
    {
        return [
            ...$validated,
            'is_active' => (bool) ($validated['is_active'] ?? false),
        ];
    }

    /**
     * @return array{name: string, description: string|null, leader_name: string|null, contact_email: string|null, is_active: bool}
     */
    private function ministryAuditValues(Ministry $ministry): array
    {
        return [
            'name' => $ministry->name,
            'description' => $ministry->description,
            'leader_name' => $ministry->leader_name,
            'contact_email' => $ministry->contact_email,
            'is_active' => $ministry->is_active,
        ];
    }
}
