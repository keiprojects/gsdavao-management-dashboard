<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Events\StoreVolunteerAssignmentRequest;
use App\Http\Requests\Events\UpdateVolunteerAssignmentRequest;
use App\Models\Event;
use App\Models\VolunteerAssignment;
use App\VolunteerAssignmentStatus;
use Illuminate\Http\RedirectResponse;

class EventVolunteerAssignmentController extends Controller
{
    public function store(
        StoreVolunteerAssignmentRequest $request,
        Event $event,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $validated = $request->validated();
        unset($validated['redirect_to']);

        $assignment = VolunteerAssignment::query()->create([
            ...$validated,
            'event_id' => $event->id,
            'ministry_id' => $request->integer('ministry_id'),
            'status' => $request->validated('status') ?? VolunteerAssignmentStatus::Scheduled->value,
        ]);

        $recordAuditLog->handle(
            $request->user(),
            'volunteer-assignment.created',
            $assignment,
            "Assigned volunteer to {$event->name}.",
            [],
            $this->assignmentAuditValues($assignment),
            [],
            $request,
        );

        return $this->assignmentRedirect($request, $event)
            ->with('status', 'Volunteer assignment added.');
    }

    public function update(
        UpdateVolunteerAssignmentRequest $request,
        Event $event,
        VolunteerAssignment $volunteerAssignment,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        abort_unless($volunteerAssignment->event_id === $event->id, 404);

        $previousValues = $this->assignmentAuditValues($volunteerAssignment);

        $validated = $request->validated();
        unset($validated['redirect_to']);

        $volunteerAssignment->update($validated);
        $volunteerAssignment->refresh();

        $recordAuditLog->handle(
            $request->user(),
            'volunteer-assignment.updated',
            $volunteerAssignment,
            "Updated volunteer assignment for {$event->name}.",
            $previousValues,
            $this->assignmentAuditValues($volunteerAssignment),
            [],
            $request,
        );

        return $this->assignmentRedirect($request, $event)
            ->with('status', 'Volunteer assignment updated.');
    }

    private function assignmentRedirect(
        StoreVolunteerAssignmentRequest|UpdateVolunteerAssignmentRequest $request,
        Event $event,
    ): RedirectResponse {
        if ($request->input('redirect_to') === 'ministry') {
            $ministryId = $request instanceof StoreVolunteerAssignmentRequest
                ? $request->integer('ministry_id')
                : $this->assignmentMinistryId($event, $request);

            if ($ministryId > 0) {
                return to_route('ministries.show', $ministryId);
            }
        }

        return to_route('events.show', $event);
    }

    private function assignmentMinistryId(Event $event, UpdateVolunteerAssignmentRequest $request): int
    {
        $assignment = $request->route('volunteerAssignment');

        if ($assignment instanceof VolunteerAssignment && $assignment->event_id === $event->id) {
            return $assignment->ministry_id;
        }

        return 0;
    }

    /**
     * @return array{event_id: int, ministry_id: int, member_id: int, serving_role: string, status: string, notes: string|null}
     */
    private function assignmentAuditValues(VolunteerAssignment $assignment): array
    {
        return [
            'event_id' => $assignment->event_id,
            'ministry_id' => $assignment->ministry_id,
            'member_id' => $assignment->member_id,
            'serving_role' => $assignment->serving_role,
            'status' => $assignment->status->value,
            'notes' => $assignment->notes,
        ];
    }
}
