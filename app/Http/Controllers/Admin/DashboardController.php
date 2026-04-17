<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Dashboard\BuildDashboardReport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\DashboardFilterRequest;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(
        DashboardFilterRequest $request,
        BuildDashboardReport $buildDashboardReport,
    ): Response {
        $filters = $request->filters();

        return Inertia::render(
            'admin/dashboard/index',
            $buildDashboardReport->handle(
                $request->user(),
                $filters['startDate'],
                $filters['endDate'],
            ),
        );
    }
}
