export type DashboardMetricKey =
    | 'members'
    | 'households'
    | 'attendance'
    | 'donations'
    | 'finance';

export type DashboardMetric = {
    key: DashboardMetricKey;
    label: string;
    value: string;
    context: string;
    href: string;
    isRestricted?: boolean;
};

export type DashboardFilters = {
    startDate: string | null;
    endDate: string | null;
    rangeLabel: string;
};

export type DashboardAttendanceTrendPoint = {
    label: string;
    memberCount: number;
    guestCount: number;
    totalAttendance: number;
};

export type DashboardUpcomingEvent = {
    id: number;
    name: string;
    ministry: string;
    startsAt: string | null;
    startsAtDisplay: string | null;
    location: string | null;
    attendanceSessionCount: number;
};

export type DashboardReminder = {
    key: string;
    title: string;
    description: string;
    href: string | null;
    tone: string;
};

export type DashboardPageProps = {
    filters: DashboardFilters;
    metrics: DashboardMetric[];
    attendanceTrend: DashboardAttendanceTrendPoint[];
    upcomingEvents: DashboardUpcomingEvent[];
    reminders: DashboardReminder[];
};
