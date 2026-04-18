export type MemberHouseholdReference = {
    id: number;
    name: string;
    location?: string;
};

export type MemberListItem = {
    id: number;
    fullName: string;
    preferredName: string | null;
    profilePhoto: string | null;
    membershipStatus: string;
    membershipStatusLabel: string;
    email: string | null;
    phone: string | null;
    household: Pick<MemberHouseholdReference, 'id' | 'name'> | null;
};

export type MemberFormData = {
    id: number;
    firstName: string;
    middleName: string | null;
    lastName: string;
    preferredName: string | null;
    profilePhoto: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    cityMunicipality: string | null;
    province: string | null;
    zipcode: string | null;
    birthDate: string | null;
    maritalStatus: string | null;
    anniversaryDate: string | null;
    membershipStatus: string;
    householdId: number | null;
};

export type MembershipStatusOption = {
    value: string;
    label: string;
    description: string;
};

export type HouseholdOption = {
    id: number;
    name: string;
    memberCount: number;
};

export type MemberDetail = {
    id: number;
    fullName: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    preferredName: string | null;
    profilePhoto: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    cityMunicipality: string | null;
    province: string | null;
    zipcode: string | null;
    birthDate: string | null;
    maritalStatus: string | null;
    anniversaryDate: string | null;
    membershipStatus: string;
    membershipStatusLabel: string;
    membershipStatusDescription: string;
    household: MemberHouseholdReference | null;
    createdAt: string | null;
    updatedAt: string | null;
};

export type MemberMinistrySummary = {
    id: number;
    name: string;
    role: string;
    roleLabel: string;
};

export type MemberAssignmentSummary = {
    id: number;
    eventId: number;
    eventName: string;
    ministryId: number;
    ministryName: string;
    servingRole: string;
    status: string;
    statusLabel: string;
};

export type MembersIndexPageProps = {
    members: MemberListItem[];
    counts: {
        members: number;
        households: number;
        assignedToHouseholds: number;
    };
};

export type MemberFormPageProps = {
    member: MemberFormData | null;
    households: HouseholdOption[];
    membershipStatuses: MembershipStatusOption[];
};

export type MemberShowPageProps = {
    member: MemberDetail;
    ministries: MemberMinistrySummary[];
    assignments: MemberAssignmentSummary[];
    status?: string;
};
