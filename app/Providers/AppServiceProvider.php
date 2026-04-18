<?php

namespace App\Providers;

use App\Models\AttendanceSession;
use App\Models\Event;
use App\Models\FinanceTransaction;
use App\Models\Household;
use App\Models\Member;
use App\Models\Ministry;
use App\Models\OfferingBatch;
use App\Models\User;
use App\Models\VolunteerAssignment;
use App\PermissionName;
use App\Policies\AttendanceSessionPolicy;
use App\Policies\EventPolicy;
use App\Policies\FinanceTransactionPolicy;
use App\Policies\HouseholdPolicy;
use App\Policies\MemberPolicy;
use App\Policies\MinistryPolicy;
use App\Policies\OfferingBatchPolicy;
use App\Policies\VolunteerAssignmentPolicy;
use App\RoleName;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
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

        Model::preventLazyLoading(! app()->isProduction());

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
        Gate::policy(Event::class, EventPolicy::class);
        Gate::policy(Member::class, MemberPolicy::class);
        Gate::policy(Household::class, HouseholdPolicy::class);
        Gate::policy(Ministry::class, MinistryPolicy::class);
        Gate::policy(VolunteerAssignment::class, VolunteerAssignmentPolicy::class);
        Gate::policy(FinanceTransaction::class, FinanceTransactionPolicy::class);
        Gate::policy(OfferingBatch::class, OfferingBatchPolicy::class);

        foreach (PermissionName::cases() as $permission) {
            Gate::define($permission->value, fn (User $user): bool => $user->hasPermission($permission));
        }
    }
}
