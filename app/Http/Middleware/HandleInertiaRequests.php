<?php

namespace App\Http\Middleware;

use App\Actions\Access\BuildAdminCapabilities;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $buildAdminCapabilities = app(BuildAdminCapabilities::class);

        return [
            ...parent::share($request),
            'name' => config('app.name') === 'Laravel'
                ? 'Church Admin Dashboard'
                : config('app.name'),
            'auth' => [
                'user' => $request->user() ? [
                    ...$request->user()->toArray(),
                    'avatar' => $this->profilePhotoUrl($request->user()->profile_photo),
                ] : null,
            ],
            'admin' => [
                'can' => $buildAdminCapabilities->handle($request->user()),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    private function profilePhotoUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http') || str_starts_with($path, '/') || str_starts_with($path, 'blob:')) {
            return $path;
        }

        return '/storage/'.$path;
    }
}
