export type MinistryListItem = {
    id: number;
    name: string;
    description: string | null;
    leaderName: string | null;
    contactEmail: string | null;
    isActive: boolean;
    statusLabel: string;
    memberCount: number;
    eventCount: number;
    assignmentCount: number;
};

export type MinistryFormData = {
    id: number;
    name: string;
    description: string | null;
    leaderName: string | null;
    contactEmail: string | null;
    isActive: boolean;
};

export type MinistryDetail = MinistryListItem & {
    createdAt: string | null;
    updatedAt: string | null;
};

export type MinistryMemberOption = {
    id: number;
    fullName: string;
    email: string | null;
    membershipStatusLabel: string;
};

export type MinistryRosterMember = {
    id: number;
    fullName: string;
    role: string;
    roleLabel: string;
    joinedAt: string | null;
};

export type MinistryRoleOption = {
    value: string;
    label: string;
};

export type MinistryEventSummary = {
    id: number;
    name: string;
    startsAtDisplay: string | null;
    location: string | null;
};

export type MinistryAssignmentSummary = {
    id: number;
    eventId: number;
    eventName: string;
    memberId: number;
    memberName: string;
    servingRole: string;
    status: string;
    statusLabel: string;
};

export type MinistryScheduleAssignment = {
    id: number;
    memberId: number;
    memberName: string;
    servingRole: string;
    status: string;
    statusLabel: string;
};

export type MinistryScheduleEvent = {
    id: number;
    name: string;
    monthLabel: string;
    dateLabel: string;
    dayLabel: string;
    timeLabel: string;
    startsAtDisplay: string;
    location: string | null;
    assignmentCount: number;
    assignments: MinistryScheduleAssignment[];
};

export type MinistryOption = {
    id: number;
    name: string;
};

export type MinistriesIndexPageProps = {
    ministries: MinistryListItem[];
    counts: {
        ministries: number;
        activeMinistries: number;
        ministryMembers: number;
        scheduledAssignments: number;
    };
};

export type MinistryFormPageProps = {
    ministry: MinistryFormData | null;
};

export type MinistryShowPageProps = {
    ministry: MinistryDetail;
    members: MinistryRosterMember[];
    availableMembers: MinistryMemberOption[];
    membershipRoles: MinistryRoleOption[];
    events: MinistryEventSummary[];
    assignments: MinistryAssignmentSummary[];
    schedule: MinistryScheduleEvent[];
    status?: string;
};
