export type DonationListItem = {
    id: number;
    fundName: string;
    donorName: string;
    memberId: number | null;
    amount: string;
    amountDisplay: string;
    givenAt: string | null;
    paymentMethod: string;
    paymentMethodLabel: string;
    paymentReference: string | null;
    recordedByName: string | null;
};

export type GivingCounts = {
    donations: number;
    offeringBatches: number;
    totalAmount: string;
    totalAmountDisplay: string;
    averageGift: string;
    averageGiftDisplay: string;
    funds: number;
};

export type GivingFundTotal = {
    id: number;
    name: string;
    donationCount: number;
    offeringBatchCount: number;
    totalAmount: string;
    totalAmountDisplay: string;
};

export type GivingDateSummary = {
    label: string;
    donationCount: number;
    offeringBatchCount: number;
    totalAmount: string;
    totalAmountDisplay: string;
};

export type DonationFundOption = {
    id: number;
    name: string;
};

export type DonationMemberOption = {
    id: number;
    fullName: string;
    email: string | null;
};

export type DonationPaymentMethodOption = {
    value: string;
    label: string;
};

export type DonationFormData = {
    id: number;
} | null;

export type DonationDetail = {
    id: number;
    fundName: string;
    donorName: string;
    member: {
        id: number;
        fullName: string;
        email: string | null;
    } | null;
    amount: string;
    amountDisplay: string;
    givenAt: string | null;
    paymentMethod: string;
    paymentMethodLabel: string;
    paymentReference: string | null;
    notes: string | null;
    recordedByName: string | null;
    createdAt: string | null;
    updatedAt: string | null;
};

export type DonationsIndexPageProps = {
    donations: DonationListItem[];
    counts: GivingCounts;
    fundTotals: GivingFundTotal[];
    dateSummaries: GivingDateSummary[];
};

export type DonationCreatePageProps = {
    donation: DonationFormData;
    funds: DonationFundOption[];
    members: DonationMemberOption[];
    paymentMethods: DonationPaymentMethodOption[];
};

export type DonationShowPageProps = {
    donation: DonationDetail;
    status?: string;
};
