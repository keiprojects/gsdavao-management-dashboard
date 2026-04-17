<?php

namespace App\Http\Controllers\Admin\Access;

use App\Actions\Access\BuildAccessBlueprintData;
use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(BuildAccessBlueprintData $buildAccessBlueprintData): Response
    {
        return Inertia::render('admin/access/roles/index', $buildAccessBlueprintData->handle());
    }
}
