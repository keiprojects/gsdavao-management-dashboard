<?php

namespace App\Providers;

use App\PermissionName;
use App\RoleName;
use App\Models\AttendanceSession;
use App\Models\Household;
use App\Models\Member;
use App\Models\User;
use App\Policies\AttendanceSessionPolicy;
use App\Policies\HouseholdPolicy;
use App\Policies\MemberPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );

        Gate::before(function (User $user): ?bool {
            if ($user->hasRole(RoleName::SuperAdmin)) {
                return true;
            }

            return null;
        });

        Gate::policy(AttendanceSession::class, AttendanceSessionPolicy::class);
        Gate::policy(Member::class, MemberPolicy::class);
        Gate::policy(Household::class, HouseholdPolicy::class);

        foreach (PermissionName::cases() as $permission) {
            Gate::define($permission->value, fn (User $user): bool => $user->hasPermission($permission));
        }
    }
}
