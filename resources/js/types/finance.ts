export type FinanceTransactionListItem = {
    id: number;
    direction: 'income' | 'expense';
    directionLabel: string;
    fundName: string | null;
    expenseCategoryName: string | null;
    amount: string;
    amountDisplay: string;
    signedAmountDisplay: string;
    transactionDate: string | null;
    description: string;
    paymentMethod: string;
    paymentMethodLabel: string;
    paymentReference: string | null;
    payee: string | null;
    recordedByName: string | null;
    isOfferingBatch: boolean;
};

export type OfferingBatchListItem = {
    id: number;
    fundName: string;
    amountDisplay: string;
    serviceDate: string | null;
    countedBy: string | null;
    paymentReference: string | null;
    recordedByName: string | null;
};

export type FinanceCounts = {
    transactions: number;
    incomeTransactions: number;
    expenseTransactions: number;
    offeringBatches: number;
    expenseCategories: number;
    totalIncome: string;
    totalIncomeDisplay: string;
    totalExpenses: string;
    totalExpensesDisplay: string;
    netMovement: string;
    netMovementDisplay: string;
    totalGiving: string;
    totalGivingDisplay: string;
};

export type FinanceFundTotal = {
    id: number;
    name: string;
    incomeAmount: string;
    incomeAmountDisplay: string;
    donationAmount: string;
    offeringAmount: string;
    ledgerAmount: string;
};

export type FinanceExpenseTotal = {
    id: number;
    name: string;
    transactionCount: number;
    totalAmount: string;
    totalAmountDisplay: string;
};

export type FinanceDateSummary = {
    label: string;
    incomeAmount: string;
    incomeAmountDisplay: string;
    expenseAmount: string;
    expenseAmountDisplay: string;
    netAmount: string;
    netAmountDisplay: string;
};

export type FinanceFilters = {
    startDate: string | null;
    endDate: string | null;
    rangeLabel: string;
};

export type FinanceOption = {
    id: number;
    name: string;
};

export type FinancePaymentMethodOption = {
    value: string;
    label: string;
};

export type FinanceDirectionOption = {
    value: string;
    label: string;
};

export type FinanceEventOption = {
    id: number;
    name: string;
    startsAt: string | null;
};

export type FinanceAttendanceSessionOption = {
    id: number;
    name: string;
    sessionDate: string | null;
};

export type FinanceTransactionDetail = FinanceTransactionListItem & {
    notes: string | null;
    offeringBatchServiceDate: string | null;
    offeringBatchCountedBy: string | null;
    createdAt: string | null;
    updatedAt: string | null;
};

export type FinanceIndexPageProps = {
    filters: FinanceFilters;
    transactions: FinanceTransactionListItem[];
    offeringBatches: OfferingBatchListItem[];
    counts: FinanceCounts;
    fundTotals: FinanceFundTotal[];
    expenseTotals: FinanceExpenseTotal[];
    dateSummaries: FinanceDateSummary[];
};

export type FinanceCreatePageProps = {
    transaction: null;
    funds: FinanceOption[];
    expenseCategories: FinanceOption[];
    paymentMethods: FinancePaymentMethodOption[];
    directions: FinanceDirectionOption[];
};

export type OfferingBatchCreatePageProps = {
    funds: FinanceOption[];
    events: FinanceEventOption[];
    attendanceSessions: FinanceAttendanceSessionOption[];
    paymentMethods: FinancePaymentMethodOption[];
};

export type ExpenseCreatePageProps = {
    funds: FinanceOption[];
    expenseCategories: FinanceOption[];
    paymentMethods: FinancePaymentMethodOption[];
};

export type ExpenseCategoryCreatePageProps = {
    category: null;
};

export type FinanceShowPageProps = {
    transaction: FinanceTransactionDetail;
    status?: string;
};
