<?php

namespace App;

enum PermissionName: string
{
    case ViewDashboard = 'dashboard.view';
    case ViewMembers = 'members.view';
    case ManageMembers = 'members.manage';
    case ViewHouseholds = 'households.view';
    case ManageHouseholds = 'households.manage';
    case ViewAttendance = 'attendance.view';
    case ManageAttendance = 'attendance.manage';
    case ViewEvents = 'events.view';
    case ManageEvents = 'events.manage';
    case ViewMinistries = 'ministries.view';
    case ManageMinistries = 'ministries.manage';
    case ViewDonations = 'donations.view';
    case ManageDonations = 'donations.manage';
    case ViewFinance = 'finance.view';
    case ManageFinance = 'finance.manage';
    case ViewAccess = 'access.view';
    case ManageStaffUsers = 'staff-users.manage';
    case ManageRoles = 'roles.manage';
    case ViewAuditLogs = 'audit-logs.view';

    public function label(): string
    {
        return match ($this) {
            self::ViewDashboard => 'View dashboard',
            self::ViewMembers => 'View members',
            self::ManageMembers => 'Manage members',
            self::ViewHouseholds => 'View households',
            self::ManageHouseholds => 'Manage households',
            self::ViewAttendance => 'View attendance',
            self::ManageAttendance => 'Manage attendance',
            self::ViewEvents => 'View events',
            self::ManageEvents => 'Manage events',
            self::ViewMinistries => 'View ministries',
            self::ManageMinistries => 'Manage ministries',
            self::ViewDonations => 'View donations',
            self::ManageDonations => 'Manage donations',
            self::ViewFinance => 'View finance ledger',
            self::ManageFinance => 'Manage finance ledger',
            self::ViewAccess => 'View access administration',
            self::ManageStaffUsers => 'Manage staff users',
            self::ManageRoles => 'Manage roles',
            self::ViewAuditLogs => 'View audit logs',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::ViewDashboard => 'Open the admin dashboard and review role-aware summary cards.',
            self::ViewMembers => 'Open the members module and review member records.',
            self::ManageMembers => 'Create or update member records and maintain household assignments.',
            self::ViewHouseholds => 'Open the households module and review grouped family records.',
            self::ManageHouseholds => 'Create or update household records and maintain shared contact details.',
            self::ViewAttendance => 'Open attendance screens and review session history.',
            self::ManageAttendance => 'Create attendance sessions and record member or guest attendance entries.',
            self::ViewEvents => 'Open event records and review upcoming activities.',
            self::ManageEvents => 'Create or update event records in Epic 5.',
            self::ViewMinistries => 'Open ministry records and review rosters, events, and volunteer assignments.',
            self::ManageMinistries => 'Create or update ministries, ministry rosters, and event volunteer assignments.',
            self::ViewDonations => 'Open finance screens and review giving records.',
            self::ManageDonations => 'Create or update donation records in Epic 6.',
            self::ViewFinance => 'Open the finance ledger and review income, expenses, offering batches, and summaries.',
            self::ManageFinance => 'Record ledger income, Sunday offering batches, and church expenses.',
            self::ViewAccess => 'Review staff access roles, permissions, and authorization boundaries.',
            self::ManageStaffUsers => 'Assign roles to staff accounts in the access module.',
            self::ManageRoles => 'Change role-to-permission mappings when those controls are introduced.',
            self::ViewAuditLogs => 'Review audit records for sensitive administrative actions.',
        };
    }

    public function module(): string
    {
        return match ($this) {
            self::ViewDashboard => 'Dashboard',
            self::ViewMembers, self::ManageMembers => 'Members',
            self::ViewHouseholds, self::ManageHouseholds => 'Households',
            self::ViewAttendance, self::ManageAttendance => 'Attendance',
            self::ViewEvents, self::ManageEvents => 'Events',
            self::ViewMinistries, self::ManageMinistries => 'Ministries',
            self::ViewDonations, self::ManageDonations => 'Donations',
            self::ViewFinance, self::ManageFinance => 'Finance',
            self::ViewAccess, self::ManageStaffUsers, self::ManageRoles, self::ViewAuditLogs => 'Access',
        };
    }

    public function sortOrder(): int
    {
        return match ($this) {
            self::ViewDashboard => 10,
            self::ViewMembers => 20,
            self::ManageMembers => 21,
            self::ViewHouseholds => 30,
            self::ManageHouseholds => 31,
            self::ViewAttendance => 40,
            self::ManageAttendance => 41,
            self::ViewEvents => 50,
            self::ManageEvents => 51,
            self::ViewMinistries => 60,
            self::ManageMinistries => 61,
            self::ViewDonations => 70,
            self::ManageDonations => 71,
            self::ViewFinance => 80,
            self::ManageFinance => 81,
            self::ViewAccess => 90,
            self::ManageStaffUsers => 91,
            self::ManageRoles => 92,
            self::ViewAuditLogs => 93,
        };
    }
}
