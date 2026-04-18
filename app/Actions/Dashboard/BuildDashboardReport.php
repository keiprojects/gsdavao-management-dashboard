<?php

namespace App\Actions\Dashboard;

use App\Actions\Finance\BuildFinanceSummary;
use App\Models\AttendanceSession;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Household;
use App\Models\Member;
use App\Models\User;
use App\PermissionName;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class BuildDashboardReport
{
    public function __construct(private readonly BuildFinanceSummary $buildFinanceSummary) {}

    /**
     * @return array{
     *     filters: array{startDate: string|null, endDate: string|null, rangeLabel: string},
     *     metrics: list<array{key: string, label: string, value: string, context: string, href: string, isRestricted?: bool}>,
     *     attendanceTrend: list<array{label: string, memberCount: int, guestCount: int, totalAttendance: int}>,
     *     upcomingEvents: list<array{id: int, name: string, ministry: string, startsAt: string|null, startsAtDisplay: string|null, location: string|null, attendanceSessionCount: int}>,
     *     reminders: list<array{key: string, title: string, description: string, href: string|null, tone: string}>
     * }
     */
    public function handle(?User $user, ?string $startDate, ?string $endDate): array
    {
        $start = $this->dateStart($startDate);
        $end = $this->dateEnd($endDate);
        $hasDateWindow = $this->hasDateWindow($start, $end);
        $canViewDonations = $user?->can(PermissionName::ViewDonations->value) ?? false;
        $canViewFinance = $user?->can(PermissionName::ViewFinance->value) ?? false;

        $memberCount = Member::query()->count();
        $householdCount = Household::query()->count();
        $membersInWindow = $hasDateWindow
            ? $this->countCreatedInWindow(Member::query(), $start, $end)
            : $memberCount;
        $householdsInWindow = $hasDateWindow
            ? $this->countCreatedInWindow(Household::query(), $start, $end)
            : $householdCount;
        $membersWithHouseholds = Member::query()
            ->whereNotNull('household_id')
            ->count();
        $attendanceSessions = $this->attendanceSessionSummaries($start, $end);
        $attendanceTrendSessions = $attendanceSessions
            ->filter(fn (array $session): bool => $session['totalAttendance'] > 0);
        $attendanceTotal = (int) $attendanceSessions->sum('totalAttendance');
        $upcomingEvents = $this->upcomingEvents($start, $end);
        $donationCount = $canViewDonations
            ? $this->donationsInWindow($start, $end)->count()
            : 0;
        $totalGiving = $canViewDonations
            ? (float) $this->donationsInWindow($start, $end)->sum('amount')
            : 0;
        $netFinanceMovement = $canViewFinance
            ? $this->buildFinanceSummary->netMovement($startDate, $endDate)
            : 0;

        return [
            'filters' => [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'rangeLabel' => $this->rangeLabel($start, $end),
            ],
            'metrics' => [
                [
                    'key' => 'members',
                    'label' => 'Members',
                    'value' => (string) ($hasDateWindow ? $membersInWindow : $memberCount),
                    'context' => $hasDateWindow
                        ? "{$membersInWindow} member records were added in this window; {$memberCount} total records exist."
                        : "{$membersWithHouseholds} assigned to households in the people directory.",
                    'href' => route('members.index'),
                ],
                [
                    'key' => 'households',
                    'label' => 'Households',
                    'value' => (string) ($hasDateWindow ? $householdsInWindow : $householdCount),
                    'context' => $hasDateWindow
                        ? "{$householdsInWindow} household records were added in this window; {$householdCount} total households exist."
                        : 'Shared contact records support member grouping and detail views.',
                    'href' => route('households.index'),
                ],
                [
                    'key' => 'attendance',
                    'label' => 'Attendance',
                    'value' => (string) $attendanceTotal,
                    'context' => "{$attendanceSessions->count()} attendance sessions are included in {$this->rangeLabel($start, $end)}.",
                    'href' => route('attendance.index'),
                ],
                [
                    'key' => 'donations',
                    'label' => 'Donations',
                    'value' => $canViewDonations ? $this->money($totalGiving) : 'Restricted',
                    'context' => $canViewDonations
                        ? "{$donationCount} giving records are included in {$this->rangeLabel($start, $end)}."
                        : 'Giving totals are available to donation-authorized staff.',
                    'href' => route('donations.index'),
                    'isRestricted' => ! $canViewDonations,
                ],
                [
                    'key' => 'finance',
                    'label' => 'Finance',
                    'value' => $canViewFinance ? $this->money($netFinanceMovement) : 'Restricted',
                    'context' => $canViewFinance
                        ? 'Net movement includes donation income, ledger income, offering batches, and expenses in '.$this->rangeLabel($start, $end).'.'
                        : 'Finance movement is available to finance-authorized staff.',
                    'href' => route('finance.index'),
                    'isRestricted' => ! $canViewFinance,
                ],
            ],
            'attendanceTrend' => $attendanceTrendSessions
                ->sortBy('sessionDate')
                ->take(-6)
                ->map(fn (array $session): array => [
                    'label' => $session['sessionDate'] ?? 'Unknown',
                    'memberCount' => $session['memberCount'],
                    'guestCount' => $session['guestCount'],
                    'totalAttendance' => $session['totalAttendance'],
                ])
                ->values()
                ->all(),
            'upcomingEvents' => $upcomingEvents
                ->map(fn (Event $event): array => [
                    'id' => $event->id,
                    'name' => $event->name,
                    'ministry' => $event->ministry,
                    'startsAt' => $event->starts_at?->toDateTimeString(),
                    'startsAtDisplay' => $event->starts_at?->format('M j, Y g:i A'),
                    'location' => $event->location,
                    'attendanceSessionCount' => (int) $event->attendance_sessions_count,
                ])
                ->values()
                ->all(),
            'reminders' => $this->reminders(
                $canViewDonations,
                $attendanceSessions->count(),
                $upcomingEvents->count(),
                $donationCount,
                $canViewFinance,
                $netFinanceMovement,
                $memberCount,
                $membersWithHouseholds,
            ),
        ];
    }

    private function countCreatedInWindow(Builder $query, ?CarbonImmutable $start, ?CarbonImmutable $end): int
    {
        return $this->applyDateTimeWindow($query, 'created_at', $start, $end)->count();
    }

    /**
     * @return Collection<int, array{id: int, name: string, sessionDate: string|null, memberCount: int, guestCount: int, totalAttendance: int}>
     */
    private function attendanceSessionSummaries(?CarbonImmutable $start, ?CarbonImmutable $end): Collection
    {
        return $this->applyDateWindow(
            AttendanceSession::query()
                ->select(['id', 'name', 'session_date'])
                ->withCount('memberEntries')
                ->withSum('guestEntries as guest_total', 'guest_count')
                ->orderByDesc('session_date')
                ->orderByDesc('id'),
            'session_date',
            $start,
            $end,
        )
            ->get()
            ->map(function (AttendanceSession $session): array {
                $guestCount = (int) ($session->guest_total ?? 0);
                $memberCount = (int) $session->member_entries_count;

                return [
                    'id' => $session->id,
                    'name' => $session->name,
                    'sessionDate' => $session->session_date?->toDateString(),
                    'memberCount' => $memberCount,
                    'guestCount' => $guestCount,
                    'totalAttendance' => $memberCount + $guestCount,
                ];
            });
    }

    /**
     * @return Collection<int, Event>
     */
    private function upcomingEvents(?CarbonImmutable $start, ?CarbonImmutable $end): Collection
    {
        $windowStart = $start?->greaterThan(now()->startOfDay())
            ? $start
            : CarbonImmutable::instance(now()->startOfDay());

        return $this->applyDateTimeWindow(
            Event::query()
                ->select(['id', 'name', 'ministry', 'starts_at', 'location'])
                ->withCount('attendanceSessions')
                ->where('starts_at', '>=', $windowStart)
                ->orderBy('starts_at')
                ->orderBy('id')
                ->limit(5),
            'starts_at',
            null,
            $end,
        )->get();
    }

    private function donationsInWindow(?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        return $this->applyDateWindow(Donation::query(), 'given_at', $start, $end);
    }

    /**
     * @return list<array{key: string, title: string, description: string, href: string|null, tone: string}>
     */
    private function reminders(
        bool $canViewDonations,
        int $attendanceSessionCount,
        int $upcomingEventCount,
        int $donationCount,
        bool $canViewFinance,
        float $netFinanceMovement,
        int $memberCount,
        int $membersWithHouseholds,
    ): array {
        $reminders = [];

        if ($attendanceSessionCount === 0) {
            $reminders[] = [
                'key' => 'attendance',
                'title' => 'No attendance in this window',
                'description' => 'Create or select sessions with attendance entries to populate trend data.',
                'href' => route('attendance.index'),
                'tone' => 'attention',
            ];
        }

        if ($upcomingEventCount === 0) {
            $reminders[] = [
                'key' => 'events',
                'title' => 'No upcoming events visible',
                'description' => 'Add upcoming events or expand the date window for calendar context.',
                'href' => route('events.index'),
                'tone' => 'attention',
            ];
        }

        if ($canViewDonations && $donationCount === 0) {
            $reminders[] = [
                'key' => 'donations',
                'title' => 'No giving records in this window',
                'description' => 'Record donations in the selected date window to populate finance totals.',
                'href' => route('donations.index'),
                'tone' => 'attention',
            ];
        }

        if (! $canViewDonations) {
            $reminders[] = [
                'key' => 'donations-restricted',
                'title' => 'Giving totals restricted',
                'description' => 'Donation summaries remain hidden unless this staff account has finance access.',
                'href' => null,
                'tone' => 'neutral',
            ];
        }

        if ($canViewFinance && $netFinanceMovement === 0.0) {
            $reminders[] = [
                'key' => 'finance',
                'title' => 'No finance movement in this window',
                'description' => 'Record ledger income, offerings, or expenses to populate net finance movement.',
                'href' => route('finance.index'),
                'tone' => 'neutral',
            ];
        }

        if (! $canViewFinance) {
            $reminders[] = [
                'key' => 'finance-restricted',
                'title' => 'Finance ledger restricted',
                'description' => 'Ledger income, offering batches, and expenses require finance access.',
                'href' => null,
                'tone' => 'neutral',
            ];
        }

        if ($memberCount > 0 && $membersWithHouseholds < $memberCount) {
            $reminders[] = [
                'key' => 'households',
                'title' => 'Some members are unassigned',
                'description' => ($memberCount - $membersWithHouseholds).' member records are not connected to a household.',
                'href' => route('members.index'),
                'tone' => 'neutral',
            ];
        }

        return array_slice($reminders, 0, 4);
    }

    private function applyDateWindow(Builder $query, string $column, ?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        if ($start !== null) {
            $query->whereDate($column, '>=', $start->toDateString());
        }

        if ($end !== null) {
            $query->whereDate($column, '<=', $end->toDateString());
        }

        return $query;
    }

    private function applyDateTimeWindow(Builder $query, string $column, ?CarbonImmutable $start, ?CarbonImmutable $end): Builder
    {
        if ($start !== null) {
            $query->where($column, '>=', $start);
        }

        if ($end !== null) {
            $query->where($column, '<=', $end);
        }

        return $query;
    }

    private function dateStart(?string $date): ?CarbonImmutable
    {
        return $date === null ? null : CarbonImmutable::parse($date)->startOfDay();
    }

    private function dateEnd(?string $date): ?CarbonImmutable
    {
        return $date === null ? null : CarbonImmutable::parse($date)->endOfDay();
    }

    private function hasDateWindow(?CarbonImmutable $start, ?CarbonImmutable $end): bool
    {
        return $start !== null || $end !== null;
    }

    private function rangeLabel(?CarbonImmutable $start, ?CarbonImmutable $end): string
    {
        if ($start !== null && $end !== null) {
            return $start->format('M j, Y').' to '.$end->format('M j, Y');
        }

        if ($start !== null) {
            return 'since '.$start->format('M j, Y');
        }

        if ($end !== null) {
            return 'through '.$end->format('M j, Y');
        }

        return 'all available data';
    }

    private function money(float $amount): string
    {
        return 'PHP '.number_format($amount, 2);
    }
}
