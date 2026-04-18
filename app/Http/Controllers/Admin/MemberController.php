<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Members\StoreMemberRequest;
use App\Http\Requests\Members\UpdateMemberRequest;
use App\MemberStatus;
use App\MinistryMembershipRole;
use App\Models\Household;
use App\Models\Member;
use App\Models\Ministry;
use App\Models\VolunteerAssignment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class MemberController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Member::class);

        return Inertia::render('admin/members/index', [
            'members' => Member::query()
                ->with(['household:id,name'])
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get([
                    'id',
                    'first_name',
                    'middle_name',
                    'last_name',
                    'preferred_name',
                    'profile_photo',
                    'membership_status',
                    'email',
                    'phone',
                    'household_id',
                ])
                ->map(fn (Member $member): array => [
                    'id' => $member->id,
                    'fullName' => $member->fullName(),
                    'preferredName' => $member->preferred_name,
                    'profilePhoto' => $member->profile_photo,
                    'membershipStatus' => $member->membership_status->value,
                    'membershipStatusLabel' => $member->membership_status->label(),
                    'email' => $member->email,
                    'phone' => $member->phone,
                    'household' => $member->household === null
                        ? null
                        : [
                            'id' => $member->household->id,
                            'name' => $member->household->name,
                        ],
                ])
                ->values()
                ->all(),
            'counts' => [
                'members' => Member::query()->count(),
                'households' => Household::query()->count(),
                'assignedToHouseholds' => Member::query()->whereNotNull('household_id')->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Member::class);

        return Inertia::render('admin/members/create', [
            'member' => null,
            'households' => $this->householdOptions(),
            'membershipStatuses' => $this->membershipStatuses(),
        ]);
    }

    public function store(StoreMemberRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $member = Member::query()->create($this->memberPayload($request, $request->validated()));

        $recordAuditLog->handle(
            $request->user(),
            'member.created',
            $member,
            "Created member profile for {$member->fullName()}.",
            [],
            $this->memberAuditValues($member),
            [],
            $request,
        );

        return to_route('members.show', $member)
            ->with('status', 'Member created.');
    }

    public function show(Member $member): Response
    {
        $this->authorize('view', $member);

        $member->load([
            'household:id,name,city,province',
            'ministries' => fn ($query) => $query->orderBy('name'),
            'volunteerAssignments' => fn ($query) => $query
                ->with(['event:id,name,starts_at', 'ministry:id,name'])
                ->latest(),
        ]);

        return Inertia::render('admin/members/show', [
            'member' => [
                'id' => $member->id,
                'fullName' => $member->fullName(),
                'firstName' => $member->first_name,
                'middleName' => $member->middle_name,
                'lastName' => $member->last_name,
                'preferredName' => $member->preferred_name,
                'profilePhoto' => $member->profile_photo,
                'email' => $member->email,
                'phone' => $member->phone,
                'address' => $member->address,
                'cityMunicipality' => $member->city_municipality,
                'province' => $member->province,
                'zipcode' => $member->zipcode,
                'birthDate' => $member->birth_date?->toDateString(),
                'maritalStatus' => $member->marital_status,
                'anniversaryDate' => $member->anniversary_date?->toDateString(),
                'membershipStatus' => $member->membership_status->value,
                'membershipStatusLabel' => $member->membership_status->label(),
                'membershipStatusDescription' => $member->membership_status->description(),
                'household' => $member->household === null
                    ? null
                    : [
                        'id' => $member->household->id,
                        'name' => $member->household->name,
                        'location' => collect([
                            $member->household->city,
                            $member->household->province,
                        ])->filter()->join(', '),
                    ],
                'createdAt' => $member->created_at?->toDateString(),
                'updatedAt' => $member->updated_at?->toDateString(),
            ],
            'ministries' => $member->ministries
                ->map(fn (Ministry $ministry): array => $this->memberMinistry($ministry))
                ->values()
                ->all(),
            'assignments' => $member->volunteerAssignments
                ->map(fn (VolunteerAssignment $assignment): array => $this->memberAssignment($assignment))
                ->values()
                ->all(),
            'status' => session('status'),
        ]);
    }

    public function edit(Member $member): Response
    {
        $this->authorize('update', $member);

        return Inertia::render('admin/members/edit', [
            'member' => [
                'id' => $member->id,
                'firstName' => $member->first_name,
                'middleName' => $member->middle_name,
                'lastName' => $member->last_name,
                'preferredName' => $member->preferred_name,
                'profilePhoto' => $member->profile_photo,
                'email' => $member->email,
                'phone' => $member->phone,
                'address' => $member->address,
                'cityMunicipality' => $member->city_municipality,
                'province' => $member->province,
                'zipcode' => $member->zipcode,
                'birthDate' => $member->birth_date?->toDateString(),
                'maritalStatus' => $member->marital_status,
                'anniversaryDate' => $member->anniversary_date?->toDateString(),
                'membershipStatus' => $member->membership_status->value,
                'householdId' => $member->household_id,
            ],
            'households' => $this->householdOptions(),
            'membershipStatuses' => $this->membershipStatuses(),
        ]);
    }

    public function update(
        UpdateMemberRequest $request,
        Member $member,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $previousValues = $this->memberAuditValues($member);

        $payload = $this->memberPayload($request, $request->validated(), $member);

        $member->update($payload);
        $member->refresh();

        $recordAuditLog->handle(
            $request->user(),
            'member.updated',
            $member,
            "Updated member profile for {$member->fullName()}.",
            $previousValues,
            $this->memberAuditValues($member),
            [],
            $request,
        );

        return to_route('members.show', $member)
            ->with('status', 'Member updated.');
    }

    /**
     * @return list<array{id: int, name: string, memberCount: int}>
     */
    private function householdOptions(): array
    {
        return Household::query()
            ->withCount('members')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Household $household): array => [
                'id' => $household->id,
                'name' => $household->name,
                'memberCount' => $household->members_count,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string, description: string}>
     */
    private function membershipStatuses(): array
    {
        return collect(MemberStatus::cases())
            ->map(fn (MemberStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
                'description' => $status->description(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{id: int, name: string, role: string, roleLabel: string}
     */
    private function memberMinistry(Ministry $ministry): array
    {
        $role = MinistryMembershipRole::tryFrom((string) $ministry->pivot->role)
            ?? MinistryMembershipRole::Member;

        return [
            'id' => $ministry->id,
            'name' => $ministry->name,
            'role' => $role->value,
            'roleLabel' => $role->label(),
        ];
    }

    /**
     * @return array{id: int, eventId: int, eventName: string, ministryId: int, ministryName: string, servingRole: string, status: string, statusLabel: string}
     */
    private function memberAssignment(VolunteerAssignment $assignment): array
    {
        return [
            'id' => $assignment->id,
            'eventId' => $assignment->event_id,
            'eventName' => $assignment->event->name,
            'ministryId' => $assignment->ministry_id,
            'ministryName' => $assignment->ministry->name,
            'servingRole' => $assignment->serving_role,
            'status' => $assignment->status->value,
            'statusLabel' => $assignment->status->label(),
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function memberPayload(FormRequest $request, array $validated, ?Member $member = null): array
    {
        if (! $request->hasFile('profile_photo')) {
            unset($validated['profile_photo']);

            return $validated;
        }

        if ($member?->profile_photo && ! str_starts_with($member->profile_photo, 'http')) {
            Storage::disk('public')->delete($member->profile_photo);
        }

        $photo = $request->file('profile_photo');

        if ($photo instanceof UploadedFile) {
            $validated['profile_photo'] = $photo->store('profile-photos', 'public');
        }

        return $validated;
    }

    /**
     * @return array{
     *     first_name: string,
     *     middle_name: string|null,
     *     last_name: string,
     *     preferred_name: string|null,
     *     profile_photo: string|null,
     *     email: string|null,
     *     phone: string|null,
     *     address: string|null,
     *     city_municipality: string|null,
     *     province: string|null,
     *     zipcode: string|null,
     *     birth_date: string|null,
     *     marital_status: string|null,
     *     anniversary_date: string|null,
     *     membership_status: string,
     *     household_id: int|null
     * }
     */
    private function memberAuditValues(Member $member): array
    {
        return [
            'first_name' => $member->first_name,
            'middle_name' => $member->middle_name,
            'last_name' => $member->last_name,
            'preferred_name' => $member->preferred_name,
            'profile_photo' => $member->profile_photo,
            'email' => $member->email,
            'phone' => $member->phone,
            'address' => $member->address,
            'city_municipality' => $member->city_municipality,
            'province' => $member->province,
            'zipcode' => $member->zipcode,
            'birth_date' => $member->birth_date?->toDateString(),
            'marital_status' => $member->marital_status,
            'anniversary_date' => $member->anniversary_date?->toDateString(),
            'membership_status' => $member->membership_status->value,
            'household_id' => $member->household_id,
        ];
    }
}
