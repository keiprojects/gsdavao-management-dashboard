<?php

namespace App\Models;

use App\PermissionName;
use App\RoleName;
// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

#[Fillable([
    'name',
    'email',
    'password',
    'profile_photo',
    'address',
    'city_municipality',
    'province',
    'zipcode',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    /**
     * @return BelongsToMany<Role, $this>
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class)
            ->withTimestamps();
    }

    /**
     * @return HasMany<Donation, $this>
     */
    public function recordedDonations(): HasMany
    {
        return $this->hasMany(Donation::class, 'recorded_by_user_id');
    }

    /**
     * @return HasMany<FinanceTransaction, $this>
     */
    public function recordedFinanceTransactions(): HasMany
    {
        return $this->hasMany(FinanceTransaction::class, 'recorded_by_user_id');
    }

    /**
     * @return HasMany<OfferingBatch, $this>
     */
    public function recordedOfferingBatches(): HasMany
    {
        return $this->hasMany(OfferingBatch::class, 'recorded_by_user_id');
    }

    /**
     * @return HasMany<AuditLog, $this>
     */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }

    public function hasRole(RoleName|string $role): bool
    {
        $roleName = $role instanceof RoleName ? $role->value : $role;

        $this->loadMissing('roles');

        /** @var Collection<int, Role> $roles */
        $roles = $this->getRelation('roles');

        return $roles->contains('name', $roleName);
    }

    public function hasPermission(PermissionName|string $permission): bool
    {
        $permissionName = $permission instanceof PermissionName
            ? $permission->value
            : $permission;

        $this->loadMissing('roles.permissions');

        /** @var Collection<int, Role> $roles */
        $roles = $this->getRelation('roles');

        return $roles->contains(
            fn (Role $role): bool => $role->permissions->contains('name', $permissionName),
        );
    }

    public function assignRole(Role|RoleName|string $role): static
    {
        $roleModel = match (true) {
            $role instanceof Role => $role,
            $role instanceof RoleName => Role::query()->where('name', $role->value)->firstOrFail(),
            default => Role::query()->where('name', $role)->firstOrFail(),
        };

        $this->roles()->syncWithoutDetaching([$roleModel->getKey()]);
        $this->unsetRelation('roles');

        return $this;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }
}
