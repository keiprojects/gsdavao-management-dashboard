<?php

namespace App\Http\Controllers\Admin\Access;

use App\Actions\Access\BuildStaffUserManagementData;
use App\Actions\Access\SyncStaffUserRoles;
use App\Actions\Audit\RecordAuditLog;
use App\Http\Controllers\Controller;
use App\Http\Requests\Access\UpdateStaffUserRolesRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StaffUserController extends Controller
{
    /**
     * @return Response
     */
    public function index(
        BuildStaffUserManagementData $buildStaffUserManagementData,
    ): Response {
        return Inertia::render(
            'admin/access/users/index',
            $buildStaffUserManagementData->forIndex(),
        );
    }

    public function edit(
        Request $request,
        User $staffUser,
        BuildStaffUserManagementData $buildStaffUserManagementData,
    ): Response {
        return Inertia::render('admin/access/users/edit', [
            ...$buildStaffUserManagementData->forEdit($staffUser),
            'status' => $request->session()->get('status'),
        ]);
    }

    public function update(
        UpdateStaffUserRolesRequest $request,
        User $staffUser,
        SyncStaffUserRoles $syncStaffUserRoles,
        RecordAuditLog $recordAuditLog,
    ): RedirectResponse {
        $previousRoleNames = $staffUser->roles()
            ->orderBy('name')
            ->pluck('name')
            ->all();

        $syncStaffUserRoles->handle($staffUser, $request->roleIds());

        $currentRoleNames = $staffUser->roles()
            ->orderBy('name')
            ->pluck('name')
            ->all();

        $recordAuditLog->handle(
            $request->user(),
            'staff_roles.updated',
            $staffUser,
            "Updated staff roles for {$staffUser->name}.",
            ['role_names' => $previousRoleNames],
            ['role_names' => $currentRoleNames],
            [],
            $request,
        );

        return to_route('staff-users.edit', $staffUser)
            ->with('status', 'Staff roles updated.');
    }
}
