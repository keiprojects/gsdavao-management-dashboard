<?php

namespace App\Actions\Donations;

use App\Models\Donation;
use App\Models\Fund;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

class BuildGivingSummary
{
    /**
     * @return array{
     *     donations: list<array{id: int, fundName: string, donorName: string, memberId: int|null, amount: string, amountDisplay: string, givenAt: string|null, paymentMethod: string, paymentMethodLabel: string, paymentReference: string|null, recordedByName: string|null}>,
     *     counts: array{donations: int, totalAmount: string, totalAmountDisplay: string, averageGift: string, averageGiftDisplay: string, funds: int},
     *     fundTotals: list<array{id: int, name: string, donationCount: int, totalAmount: string, totalAmountDisplay: string}>,
     *     dateSummaries: list<array{label: string, donationCount: int, totalAmount: string, totalAmountDisplay: string}>
     * }
     */
    public function handle(int $donationLimit = 8): array
    {
        $donations = $this->recentDonations($donationLimit);
        $donationCount = Donation::query()->count();
        $totalAmount = (float) Donation::query()->sum('amount');
        $averageGift = $donationCount === 0 ? 0 : $totalAmount / $donationCount;

        return [
            'donations' => $donations
                ->map(fn (Donation $donation): array => $this->donationListItem($donation))
                ->values()
                ->all(),
            'counts' => [
                'donations' => $donationCount,
                'totalAmount' => $this->decimal($totalAmount),
                'totalAmountDisplay' => $this->money($totalAmount),
                'averageGift' => $this->decimal($averageGift),
                'averageGiftDisplay' => $this->money($averageGift),
                'funds' => Fund::query()->count(),
            ],
            'fundTotals' => $this->fundTotals(),
            'dateSummaries' => $this->dateSummaries(),
        ];
    }

    public function totalGiving(): float
    {
        return (float) Donation::query()->sum('amount');
    }

    public function donationCount(): int
    {
        return Donation::query()->count();
    }

    /**
     * @return EloquentCollection<int, Donation>
     */
    private function recentDonations(int $limit): EloquentCollection
    {
        return Donation::query()
            ->with([
                'fund:id,name',
                'member:id,first_name,middle_name,last_name',
                'recordedBy:id,name',
            ])
            ->orderByDesc('given_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    /**
     * @return array{id: int, fundName: string, donorName: string, memberId: int|null, amount: string, amountDisplay: string, givenAt: string|null, paymentMethod: string, paymentMethodLabel: string, paymentReference: string|null, recordedByName: string|null}
     */
    private function donationListItem(Donation $donation): array
    {
        $amount = (float) $donation->amount;

        return [
            'id' => $donation->id,
            'fundName' => $donation->fund?->name ?? 'Removed fund',
            'donorName' => $donation->donorDisplayName(),
            'memberId' => $donation->member_id,
            'amount' => $this->decimal($amount),
            'amountDisplay' => $this->money($amount),
            'givenAt' => $donation->given_at?->toDateString(),
            'paymentMethod' => $donation->payment_method->value,
            'paymentMethodLabel' => $donation->payment_method->label(),
            'paymentReference' => $donation->payment_reference,
            'recordedByName' => $donation->recordedBy?->name,
        ];
    }

    /**
     * @return list<array{id: int, name: string, donationCount: int, totalAmount: string, totalAmountDisplay: string}>
     */
    private function fundTotals(): array
    {
        return Fund::query()
            ->withCount('donations')
            ->withSum('donations as donation_total', 'amount')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'sort_order'])
            ->map(function (Fund $fund): array {
                $total = (float) ($fund->donation_total ?? 0);

                return [
                    'id' => $fund->id,
                    'name' => $fund->name,
                    'donationCount' => (int) $fund->donations_count,
                    'totalAmount' => $this->decimal($total),
                    'totalAmountDisplay' => $this->money($total),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array{label: string, donationCount: int, totalAmount: string, totalAmountDisplay: string}>
     */
    private function dateSummaries(): array
    {
        return Donation::query()
            ->selectRaw('given_at, count(*) as donation_count, sum(amount) as total_amount')
            ->groupBy('given_at')
            ->orderByDesc('given_at')
            ->limit(8)
            ->get()
            ->sortBy('given_at')
            ->map(function (Donation $row): array {
                $total = (float) $row->total_amount;

                return [
                    'label' => $row->given_at?->toDateString() ?? 'Unknown',
                    'donationCount' => (int) $row->donation_count,
                    'totalAmount' => $this->decimal($total),
                    'totalAmountDisplay' => $this->money($total),
                ];
            })
            ->values()
            ->all();
    }

    private function decimal(float $amount): string
    {
        return number_format($amount, 2, '.', '');
    }

    private function money(float $amount): string
    {
        return 'PHP '.number_format($amount, 2);
    }
}
