export type AdminCapabilities = {
    members: boolean;
    manageMembers: boolean;
    households: boolean;
    manageHouseholds: boolean;
    attendance: boolean;
    manageAttendance: boolean;
    events: boolean;
    manageEvents: boolean;
    ministries: boolean;
    manageMinistries: boolean;
    donations: boolean;
    manageDonations: boolean;
    finance: boolean;
    manageFinance: boolean;
    access: boolean;
    manageStaffUsers: boolean;
    manageRoles: boolean;
    auditLogs: boolean;
};

export type AdminSharedProps = {
    can: AdminCapabilities;
};
