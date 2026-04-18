<?php

namespace App;

enum RoleName: string
{
    case SuperAdmin = 'Super Admin';
    case ChurchAdmin = 'Church Admin';
    case Finance = 'Finance';
    case MinistryLeader = 'Ministry Leader';
    case Viewer = 'Viewer';

    public function description(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Full administrative access across every module, including role and staff access management.',
            self::ChurchAdmin => 'Operational administrator with broad module control and access-management visibility.',
            self::Finance => 'Finance-focused staff role limited to dashboard visibility and donation workflows.',
            self::MinistryLeader => 'Program leader role for people, attendance, and event coordination without finance access.',
            self::Viewer => 'Read-only operational access for staff who need visibility without write permissions.',
        };
    }

    /**
     * @return list<PermissionName>
     */
    public function permissions(): array
    {
        return match ($this) {
            self::SuperAdmin => PermissionName::cases(),
            self::ChurchAdmin => [
                PermissionName::ViewDashboard,
                PermissionName::ViewMembers,
                PermissionName::ManageMembers,
                PermissionName::ViewHouseholds,
                PermissionName::ManageHouseholds,
                PermissionName::ViewAttendance,
                PermissionName::ManageAttendance,
                PermissionName::ViewEvents,
                PermissionName::ManageEvents,
                PermissionName::ViewMinistries,
                PermissionName::ManageMinistries,
                PermissionName::ViewDonations,
                PermissionName::ManageDonations,
                PermissionName::ViewFinance,
                PermissionName::ManageFinance,
                PermissionName::ViewAccess,
                PermissionName::ManageStaffUsers,
                PermissionName::ManageRoles,
                PermissionName::ViewAuditLogs,
            ],
            self::Finance => [
                PermissionName::ViewDashboard,
                PermissionName::ViewDonations,
                PermissionName::ManageDonations,
                PermissionName::ViewFinance,
                PermissionName::ManageFinance,
            ],
            self::MinistryLeader => [
                PermissionName::ViewDashboard,
                PermissionName::ViewMembers,
                PermissionName::ViewHouseholds,
                PermissionName::ViewAttendance,
                PermissionName::ManageAttendance,
                PermissionName::ViewEvents,
                PermissionName::ManageEvents,
                PermissionName::ViewMinistries,
                PermissionName::ManageMinistries,
            ],
            self::Viewer => [
                PermissionName::ViewDashboard,
                PermissionName::ViewMembers,
                PermissionName::ViewHouseholds,
                PermissionName::ViewAttendance,
                PermissionName::ViewEvents,
                PermissionName::ViewMinistries,
            ],
        };
    }

    public function sortOrder(): int
    {
        return match ($this) {
            self::SuperAdmin => 10,
            self::ChurchAdmin => 20,
            self::Finance => 30,
            self::MinistryLeader => 40,
            self::Viewer => 50,
        };
    }
}
