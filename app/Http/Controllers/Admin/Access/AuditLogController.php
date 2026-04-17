<?php

namespace App\Http\Controllers\Admin\Access;

use App\Actions\Audit\BuildAuditLogIndexData;
use App\Http\Controllers\Controller;
use App\PermissionName;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request, BuildAuditLogIndexData $buildAuditLogIndexData): Response
    {
        if (! ($request->user()?->can(PermissionName::ViewAuditLogs->value) ?? false)) {
            abort(403);
        }

        return Inertia::render('admin/access/audit-logs/index', $buildAuditLogIndexData->handle());
    }
}
