import type { EventOption } from './events';

export type AttendanceSessionTypeOption = {
    value: string;
    label: string;
    description: string;
};

export type AttendanceSessionSummary = {
    id: number;
    name: string;
    sessionType: string;
    sessionTypeLabel: string;
    sessionDate: string | null;
    eventName: string | null;
    memberCount: number;
    guestCount: number;
    totalAttendance: number;
};

export type AttendanceOverviewCounts = {
    sessions: number;
    totalAttendance: number;
    averageAttendance: number;
    largestSession: number;
};

export type AttendanceTrendPoint = {
    label: string;
    totalAttendance: number;
};

export type AttendanceTypeBreakdown = {
    sessionType: string;
    sessionTypeLabel: string;
    sessionCount: number;
    totalAttendance: number;
};

export type AttendanceSessionFormData = {
    id: number;
    eventId: number | null;
    name: string;
    sessionType: string;
    sessionDate: string | null;
    notes: string | null;
};

export type AttendanceRecordedMember = {
    id: number | null;
    fullName: string;
    membershipStatusLabel: string | null;
    householdName: string | null;
};

export type AttendanceMemberOption = {
    id: number;
    fullName: string;
    membershipStatusLabel: string;
    householdName: string | null;
    isRecorded: boolean;
};

export type AttendanceSessionDetail = AttendanceSessionFormData & {
    sessionTypeLabel: string;
    sessionTypeDescription: string;
    event: {
        id: number;
        name: string;
        ministry: string;
        startsAtDisplay: string;
        location: string | null;
    } | null;
    memberCount: number;
    guestCount: number;
    totalAttendance: number;
    recordedMembers: AttendanceRecordedMember[];
    createdAt: string | null;
    updatedAt: string | null;
};

export type AttendanceIndexPageProps = {
    sessions: AttendanceSessionSummary[];
    counts: AttendanceOverviewCounts;
    trend: AttendanceTrendPoint[];
    typeBreakdown: AttendanceTypeBreakdown[];
};

export type AttendanceSessionFormPageProps = {
    session: AttendanceSessionFormData | null;
    sessionTypes: AttendanceSessionTypeOption[];
    events: EventOption[];
};

export type AttendanceShowPageProps = {
    session: AttendanceSessionDetail;
    availableMembers: AttendanceMemberOption[];
    status?: string;
};
