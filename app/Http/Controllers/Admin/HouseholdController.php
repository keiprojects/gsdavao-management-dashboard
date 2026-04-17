<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Households\StoreHouseholdRequest;
use App\Http\Requests\Households\UpdateHouseholdRequest;
use App\Models\Household;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class HouseholdController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Household::class);

        return Inertia::render('admin/households/index', [
            'households' => Household::query()
                ->withCount('members')
                ->orderBy('name')
                ->get([
                    'id',
                    'name',
                    'contact_email',
                    'contact_phone',
                    'city',
                    'province',
                ])
                ->map(fn (Household $household): array => [
                    'id' => $household->id,
                    'name' => $household->name,
                    'contactEmail' => $household->contact_email,
                    'contactPhone' => $household->contact_phone,
                    'city' => $household->city,
                    'province' => $household->province,
                    'memberCount' => $household->members_count,
                ])
                ->values()
                ->all(),
            'counts' => [
                'households' => Household::query()->count(),
                'members' => Member::query()->count(),
                'withContactEmail' => Household::query()->whereNotNull('contact_email')->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Household::class);

        return Inertia::render('admin/households/create', [
            'household' => null,
        ]);
    }

    public function store(StoreHouseholdRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $household = Household::query()->create($request->validated());

        $recordAuditLog->handle(
            $request->user(),
            'household.created',
            $household,
            "Created household {$household->name}.",
            [],
            $this->householdAuditValues($household),
            [],
            $request,
        );

        return to_route('households.show', $household)
            ->with('status', 'Household created.');
    }

    public function show(Household $household): Response
    {
        $this->authorize('view', $household);

        $household->load([
            'members' => fn ($query) => $query
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->select([
                    'id',
                    'household_id',
                    'first_name',
                    'middle_name',
                    'last_name',
                    'preferred_name',
                    'membership_status',
                    'email',
                    'phone',
                ]),
        ]);

        return Inertia::render('admin/households/show', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'contactEmail' => $household->contact_email,
                'contactPhone' => $household->contact_phone,
                'addressLineOne' => $household->address_line_one,
                'addressLineTwo' => $household->address_line_two,
                'city' => $household->city,
                'province' => $household->province,
                'postalCode' => $household->postal_code,
                'members' => $household->members
                    ->map(fn (Member $member): array => [
                        'id' => $member->id,
                        'fullName' => $member->fullName(),
                        'membershipStatusLabel' => $member->membership_status->label(),
                        'email' => $member->email,
                        'phone' => $member->phone,
                    ])
                    ->values()
                    ->all(),
                'memberCount' => $household->members->count(),
                'createdAt' => $household->created_at?->toDateString(),
                'updatedAt' => $household->updated_at?->toDateString(),
            ],
            'status' => session('status'),
        ]);
    }

    public function edit(Household $household): Response
    {
        $this->authorize('update', $household);

        return Inertia::render('admin/households/edit', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'contactEmail' => $household->contact_email,
                'contactPhone' => $household->contact_phone,
                'addressLineOne' => $household->address_line_one,
                'addressLineTwo' => $household->address_line_two,
                'city' => $household->city,
                'province' => $household->province,
                'postalCode' => $household->postal_code,
            ],
        ]);
    }

    public function update(
        UpdateHouseholdRequest $request,
        Household $household,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse
    {
        $previousValues = $this->householdAuditValues($household);

        $household->update($request->validated());
        $household->refresh();

        $recordAuditLog->handle(
            $request->user(),
            'household.updated',
            $household,
            "Updated household {$household->name}.",
            $previousValues,
            $this->householdAuditValues($household),
            [],
            $request,
        );

        return to_route('households.show', $household)
            ->with('status', 'Household updated.');
    }

    /**
     * @return array{
     *     name: string,
     *     contact_email: string|null,
     *     contact_phone: string|null,
     *     address_line_one: string|null,
     *     address_line_two: string|null,
     *     city: string|null,
     *     province: string|null,
     *     postal_code: string|null
     * }
     */
    private function householdAuditValues(Household $household): array
    {
        return [
            'name' => $household->name,
            'contact_email' => $household->contact_email,
            'contact_phone' => $household->contact_phone,
            'address_line_one' => $household->address_line_one,
            'address_line_two' => $household->address_line_two,
            'city' => $household->city,
            'province' => $household->province,
            'postal_code' => $household->postal_code,
        ];
    }
}
