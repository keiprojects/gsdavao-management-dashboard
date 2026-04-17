<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Actions\Donations\BuildGivingSummary;
use App\DonationPaymentMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\Donations\StoreDonationRequest;
use App\Models\Donation;
use App\Models\Fund;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DonationController extends Controller
{
    public function index(BuildGivingSummary $buildGivingSummary): Response
    {
        $this->authorize('viewAny', Donation::class);

        return Inertia::render('admin/donations/index', $buildGivingSummary->handle());
    }

    public function create(): Response
    {
        $this->authorize('create', Donation::class);

        return Inertia::render('admin/donations/create', [
            'donation' => null,
            'funds' => $this->fundOptions(),
            'members' => $this->memberOptions(),
            'paymentMethods' => $this->paymentMethods(),
        ]);
    }

    public function store(StoreDonationRequest $request, RecordAuditLog $recordAuditLog): RedirectResponse
    {
        $validated = $request->validated();
        $validated['recorded_by_user_id'] = $request->user()?->id;

        $donation = Donation::query()->create($validated);

        $recordAuditLog->handle(
            $request->user(),
            'donation.created',
            $donation,
            "Recorded donation #{$donation->id}.",
            [],
            $this->donationAuditValues($donation),
            [],
            $request,
        );

        return to_route('donations.show', $donation)
            ->with('status', 'Donation recorded.');
    }

    public function show(Donation $donation): Response
    {
        $this->authorize('view', $donation);

        $donation->load([
            'fund:id,name',
            'member:id,first_name,middle_name,last_name,email',
            'recordedBy:id,name',
        ]);

        return Inertia::render('admin/donations/show', [
            'donation' => $this->donationDetail($donation),
            'status' => session('status'),
        ]);
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    private function fundOptions(): array
    {
        return Fund::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Fund $fund): array => [
                'id' => $fund->id,
                'name' => $fund->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{id: int, fullName: string, email: string|null}>
     */
    private function memberOptions(): array
    {
        return Member::query()
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'middle_name', 'last_name', 'email'])
            ->map(fn (Member $member): array => [
                'id' => $member->id,
                'fullName' => $member->fullName(),
                'email' => $member->email,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function paymentMethods(): array
    {
        return collect(DonationPaymentMethod::cases())
            ->map(fn (DonationPaymentMethod $method): array => [
                'value' => $method->value,
                'label' => $method->label(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{id: int, fundName: string, donorName: string, member: array{id: int, fullName: string, email: string|null}|null, amount: string, amountDisplay: string, givenAt: string|null, paymentMethod: string, paymentMethodLabel: string, paymentReference: string|null, notes: string|null, recordedByName: string|null, createdAt: string|null, updatedAt: string|null}
     */
    private function donationDetail(Donation $donation): array
    {
        $amount = (float) $donation->amount;

        return [
            'id' => $donation->id,
            'fundName' => $donation->fund?->name ?? 'Removed fund',
            'donorName' => $donation->donorDisplayName(),
            'member' => $donation->member === null
                ? null
                : [
                    'id' => $donation->member->id,
                    'fullName' => $donation->member->fullName(),
                    'email' => $donation->member->email,
                ],
            'amount' => number_format($amount, 2, '.', ''),
            'amountDisplay' => 'PHP '.number_format($amount, 2),
            'givenAt' => $donation->given_at?->toDateString(),
            'paymentMethod' => $donation->payment_method->value,
            'paymentMethodLabel' => $donation->payment_method->label(),
            'paymentReference' => $donation->payment_reference,
            'notes' => $donation->notes,
            'recordedByName' => $donation->recordedBy?->name,
            'createdAt' => $donation->created_at?->toDateString(),
            'updatedAt' => $donation->updated_at?->toDateString(),
        ];
    }

    /**
     * @return array{
     *     fund_id: int,
     *     member_id: int|null,
     *     recorded_by_user_id: int|null,
     *     amount: string,
     *     given_at: string|null,
     *     donor_name: string|null,
     *     payment_method: string,
     *     payment_reference: string|null
     * }
     */
    private function donationAuditValues(Donation $donation): array
    {
        return [
            'fund_id' => $donation->fund_id,
            'member_id' => $donation->member_id,
            'recorded_by_user_id' => $donation->recorded_by_user_id,
            'amount' => (string) $donation->amount,
            'given_at' => $donation->given_at?->toDateString(),
            'donor_name' => $donation->donor_name,
            'payment_method' => $donation->payment_method->value,
            'payment_reference' => $donation->payment_reference,
        ];
    }
}
