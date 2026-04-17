export type AccessRoleSummary = {
    name: string;
    description: string;
    permissions: string[];
};

export type AccessPermissionSummary = {
    name: string;
    label: string;
    description: string;
};

export type AccessPermissionGroup = {
    module: string;
    permissions: AccessPermissionSummary[];
};

export type AccessSeedStrategy = {
    seeder: string;
    notes: string[];
};

export type AccessBlueprintPageProps = {
    roles: AccessRoleSummary[];
    permissionGroups: AccessPermissionGroup[];
    seedStrategy: AccessSeedStrategy;
    counts: {
        roles: number;
        permissions: number;
        protectedModules: number;
    };
};

export type AccessRoleOption = {
    id: number;
    name: string;
    description: string;
    permissionCount: number;
};

export type StaffUserSummary = {
    id: number;
    name: string;
    email: string;
    emailVerifiedAt: string | null;
    roleIds: number[];
    roleNames: string[];
};

export type StaffUserManagementPageProps = {
    staffUsers: StaffUserSummary[];
    roles: AccessRoleOption[];
    counts: {
        staffUsers: number;
        roles: number;
        roleAssignments: number;
    };
};

export type EditStaffUserPageProps = {
    staffUser: StaffUserSummary;
    roles: AccessRoleOption[];
    status?: string;
};

export type AuditLogChange = {
    field: string;
    oldValue: string;
    newValue: string;
};

export type AuditLogMetadataItem = {
    field: string;
    value: string;
};

export type AuditLogSummary = {
    id: number;
    action: string;
    summary: string;
    actorName: string;
    actorEmail: string | null;
    subjectType: string | null;
    subjectId: number | null;
    occurredAt: string | null;
    occurredAtDisplay: string | null;
    ipAddress: string | null;
    changes: AuditLogChange[];
    metadata: AuditLogMetadataItem[];
};

export type AuditLogIndexPageProps = {
    auditLogs: AuditLogSummary[];
    counts: {
        total: number;
        today: number;
        roleChanges: number;
        donationChanges: number;
    };
};
