<?php

namespace App\Actions\Audit;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class BuildAuditLogIndexData
{
    /**
     * @return array{
     *     auditLogs: list<array{
     *         id: int,
     *         action: string,
     *         summary: string,
     *         actorName: string,
     *         actorEmail: string|null,
     *         subjectType: string|null,
     *         subjectId: int|null,
     *         occurredAt: string|null,
     *         occurredAtDisplay: string|null,
     *         ipAddress: string|null,
     *         changes: list<array{field: string, oldValue: string, newValue: string}>,
     *         metadata: list<array{field: string, value: string}>
     *     }>,
     *     counts: array{total: int, today: int, roleChanges: int, donationChanges: int}
     * }
     */
    public function handle(): array
    {
        $auditLogs = AuditLog::query()
            ->with('user:id,name,email')
            ->latest()
            ->limit(50)
            ->get();

        return [
            'auditLogs' => $auditLogs
                ->map(fn (AuditLog $auditLog): array => $this->auditLog($auditLog))
                ->all(),
            'counts' => [
                'total' => AuditLog::query()->count(),
                'today' => AuditLog::query()
                    ->whereDate('created_at', today())
                    ->count(),
                'roleChanges' => AuditLog::query()
                    ->where('action', 'staff_roles.updated')
                    ->count(),
                'donationChanges' => AuditLog::query()
                    ->where('action', 'like', 'donation.%')
                    ->count(),
            ],
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     action: string,
     *     summary: string,
     *     actorName: string,
     *     actorEmail: string|null,
     *     subjectType: string|null,
     *     subjectId: int|null,
     *     occurredAt: string|null,
     *     occurredAtDisplay: string|null,
     *     ipAddress: string|null,
     *     changes: list<array{field: string, oldValue: string, newValue: string}>,
     *     metadata: list<array{field: string, value: string}>
     * }
     */
    private function auditLog(AuditLog $auditLog): array
    {
        return [
            'id' => $auditLog->getKey(),
            'action' => $auditLog->action,
            'summary' => $auditLog->summary,
            'actorName' => $auditLog->user?->name ?? 'System',
            'actorEmail' => $auditLog->user?->email,
            'subjectType' => $this->subjectType($auditLog->auditable_type),
            'subjectId' => $auditLog->auditable_id === null
                ? null
                : (int) $auditLog->auditable_id,
            'occurredAt' => $auditLog->created_at?->toAtomString(),
            'occurredAtDisplay' => $auditLog->created_at?->format('M j, Y g:i A'),
            'ipAddress' => $auditLog->ip_address,
            'changes' => $this->changes(
                Arr::wrap($auditLog->old_values),
                Arr::wrap($auditLog->new_values),
            ),
            'metadata' => $this->metadata(Arr::wrap($auditLog->metadata)),
        ];
    }

    private function subjectType(?string $auditableType): ?string
    {
        if ($auditableType === null) {
            return null;
        }

        return Str::headline(class_basename($auditableType));
    }

    /**
     * @param  array<string, mixed>  $oldValues
     * @param  array<string, mixed>  $newValues
     * @return list<array{field: string, oldValue: string, newValue: string}>
     */
    private function changes(array $oldValues, array $newValues): array
    {
        return collect(array_unique([
            ...array_keys($oldValues),
            ...array_keys($newValues),
        ]))
            ->map(fn (string $field): array => [
                'field' => Str::headline($field),
                'oldValue' => $this->formatValue($oldValues[$field] ?? null),
                'newValue' => $this->formatValue($newValues[$field] ?? null),
            ])
            ->values()
            ->all();
    }

    /**
     * @param  array<string, mixed>  $metadata
     * @return list<array{field: string, value: string}>
     */
    private function metadata(array $metadata): array
    {
        return collect($metadata)
            ->map(fn (mixed $value, string $field): array => [
                'field' => Str::headline($field),
                'value' => $this->formatValue($value),
            ])
            ->values()
            ->all();
    }

    private function formatValue(mixed $value): string
    {
        if ($value === null || $value === '') {
            return 'Not recorded';
        }

        if ($value instanceof Model) {
            return class_basename($value).' #'.$value->getKey();
        }

        if (is_bool($value)) {
            return $value ? 'Yes' : 'No';
        }

        if (is_array($value)) {
            /** @var Collection<int|string, mixed> $collection */
            $collection = collect($value);

            return $collection
                ->map(fn (mixed $item): string => $this->formatValue($item))
                ->join(', ');
        }

        return (string) $value;
    }
}
