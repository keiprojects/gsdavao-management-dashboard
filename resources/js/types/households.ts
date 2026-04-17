export type HouseholdListItem = {
    id: number;
    name: string;
    contactEmail: string | null;
    contactPhone: string | null;
    city: string | null;
    province: string | null;
    memberCount: number;
};

export type HouseholdFormData = {
    id: number;
    name: string;
    contactEmail: string | null;
    contactPhone: string | null;
    addressLineOne: string | null;
    addressLineTwo: string | null;
    city: string | null;
    province: string | null;
    postalCode: string | null;
};

export type HouseholdMemberReference = {
    id: number;
    fullName: string;
    membershipStatusLabel: string;
    email: string | null;
    phone: string | null;
};

export type HouseholdDetail = HouseholdFormData & {
    members: HouseholdMemberReference[];
    memberCount: number;
    createdAt: string | null;
    updatedAt: string | null;
};

export type HouseholdsIndexPageProps = {
    households: HouseholdListItem[];
    counts: {
        households: number;
        members: number;
        withContactEmail: number;
    };
};

export type HouseholdFormPageProps = {
    household: HouseholdFormData | null;
};

export type HouseholdShowPageProps = {
    household: HouseholdDetail;
    status?: string;
};
