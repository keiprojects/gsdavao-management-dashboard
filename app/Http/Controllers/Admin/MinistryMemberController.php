<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ministries\UpdateMinistryMembersRequest;
use App\Models\Ministry;
use Illuminate\Http\RedirectResponse;

class MinistryMemberController extends Controller
{
    public function update(
        UpdateMinistryMembersRequest $request,
        Ministry $ministry,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $previousRoster = $ministry->members()
            ->pluck('members.id')
            ->all();

        $syncPayload = collect($request->validated('members', []))
            ->mapWithKeys(fn (array $member): array => [
                (int) $member['member_id'] => [
                    'role' => $member['role'],
                    'joined_at' => $member['joined_at'] ?? null,
                ],
            ])
            ->all();

        $ministry->members()->sync($syncPayload);

        $recordAuditLog->handle(
            $request->user(),
            'ministry.roster.updated',
            $ministry,
            "Updated ministry roster for {$ministry->name}.",
            ['member_ids' => $previousRoster],
            ['member_ids' => array_keys($syncPayload)],
            [],
            $request,
        );

        return to_route('ministries.show', $ministry)
            ->with('status', 'Ministry roster updated.');
    }
}
