<?php

namespace App\Actions\Access;

use App\Models\User;
use App\PermissionName;

class BuildAdminCapabilities
{
    /**
     * @return array{
     *     members: bool,
     *     manageMembers: bool,
     *     households: bool,
     *     manageHouseholds: bool,
     *     attendance: bool,
     *     manageAttendance: bool,
     *     events: bool,
     *     manageEvents: bool,
     *     ministries: bool,
     *     manageMinistries: bool,
     *     donations: bool,
     *     manageDonations: bool,
     *     finance: bool,
     *     manageFinance: bool,
     *     access: bool,
     *     manageStaffUsers: bool,
     *     manageRoles: bool,
     *     auditLogs: bool
     * }
     */
    public function handle(?User $user): array
    {
        return [
            'members' => $user?->can(PermissionName::ViewMembers->value) ?? false,
            'manageMembers' => $user?->can(PermissionName::ManageMembers->value) ?? false,
            'households' => $user?->can(PermissionName::ViewHouseholds->value) ?? false,
            'manageHouseholds' => $user?->can(PermissionName::ManageHouseholds->value) ?? false,
            'attendance' => $user?->can(PermissionName::ViewAttendance->value) ?? false,
            'manageAttendance' => $user?->can(PermissionName::ManageAttendance->value) ?? false,
            'events' => $user?->can(PermissionName::ViewEvents->value) ?? false,
            'manageEvents' => $user?->can(PermissionName::ManageEvents->value) ?? false,
            'ministries' => $user?->can(PermissionName::ViewMinistries->value) ?? false,
            'manageMinistries' => $user?->can(PermissionName::ManageMinistries->value) ?? false,
            'donations' => $user?->can(PermissionName::ViewDonations->value) ?? false,
            'manageDonations' => $user?->can(PermissionName::ManageDonations->value) ?? false,
            'finance' => $user?->can(PermissionName::ViewFinance->value) ?? false,
            'manageFinance' => $user?->can(PermissionName::ManageFinance->value) ?? false,
            'access' => $user?->can(PermissionName::ViewAccess->value) ?? false,
            'manageStaffUsers' => $user?->can(PermissionName::ManageStaffUsers->value) ?? false,
            'manageRoles' => $user?->can(PermissionName::ManageRoles->value) ?? false,
            'auditLogs' => $user?->can(PermissionName::ViewAuditLogs->value) ?? false,
        ];
    }
}
