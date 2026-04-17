<?php

namespace App\Actions\Attendance;

use App\AttendanceSessionType;
use App\Models\AttendanceSession;
use Illuminate\Support\Collection;

class BuildAttendanceOverview
{
    /**
     * @return array{
     *     sessions: list<array{id: int, name: string, sessionType: string, sessionTypeLabel: string, sessionDate: string|null, eventName: string|null, memberCount: int, guestCount: int, totalAttendance: int}>,
     *     counts: array{sessions: int, totalAttendance: int, averageAttendance: int, largestSession: int},
     *     trend: list<array{label: string, totalAttendance: int}>,
     *     typeBreakdown: list<array{sessionType: string, sessionTypeLabel: string, sessionCount: int, totalAttendance: int}>
     * }
     */
    public function handle(int $sessionLimit = 8): array
    {
        $sessions = $this->sessionSummaries($sessionLimit);
        $allSessions = $this->sessionSummaries();
        $totalAttendance = (int) $allSessions->sum('totalAttendance');
        $largestSession = (int) ($allSessions->max('totalAttendance') ?? 0);

        return [
            'sessions' => $sessions->values()->all(),
            'counts' => [
                'sessions' => $allSessions->count(),
                'totalAttendance' => $totalAttendance,
                'averageAttendance' => $allSessions->count() === 0
                    ? 0
                    : (int) round($totalAttendance / $allSessions->count()),
                'largestSession' => $largestSession,
            ],
            'trend' => $allSessions
                ->sortBy('sessionDate')
                ->take(-6)
                ->map(fn (array $session): array => [
                    'label' => $session['sessionDate'] ?? 'Unknown',
                    'totalAttendance' => $session['totalAttendance'],
                ])
                ->values()
                ->all(),
            'typeBreakdown' => $allSessions
                ->groupBy('sessionType')
                ->map(function (Collection $sessions, string $sessionType): array {
                    $type = AttendanceSessionType::fromValue($sessionType);

                    return [
                        'sessionType' => $sessionType,
                        'sessionTypeLabel' => $type->label(),
                        'sessionCount' => $sessions->count(),
                        'totalAttendance' => (int) $sessions->sum('totalAttendance'),
                    ];
                })
                ->values()
                ->all(),
        ];
    }

    public function totalAttendance(): int
    {
        return (int) $this->sessionSummaries()->sum('totalAttendance');
    }

    public function sessionCount(): int
    {
        return AttendanceSession::query()->count();
    }

    private function sessionSummaries(?int $limit = null): Collection
    {
        $query = AttendanceSession::query()
            ->select([
                'id',
                'event_id',
                'name',
                'session_type',
                'session_date',
            ])
            ->withCount('memberEntries')
            ->withSum('guestEntries as guest_total', 'guest_count')
            ->with('event:id,name')
            ->orderByDesc('session_date')
            ->orderByDesc('id');

        if ($limit !== null) {
            $query->limit($limit);
        }

        return $query
            ->get()
            ->map(function (AttendanceSession $session): array {
                $guestCount = (int) ($session->guest_total ?? 0);
                $memberCount = (int) $session->member_entries_count;

                return [
                    'id' => $session->id,
                    'name' => $session->name,
                    'sessionType' => $session->session_type->value,
                    'sessionTypeLabel' => $session->session_type->label(),
                    'sessionDate' => $session->session_date?->toDateString(),
                    'eventName' => $session->event?->name,
                    'memberCount' => $memberCount,
                    'guestCount' => $guestCount,
                    'totalAttendance' => $memberCount + $guestCount,
                ];
            });
    }
}
